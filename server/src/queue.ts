import { prisma } from './db.js';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const pad = (n: number) => String(n).padStart(2, '0');
export const todayStr = () => {
  const d = new Date(); // pakai zona waktu komputer server (set ke WIB)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const formatCode = (code: string, n: number) => `${code}${String(n).padStart(3, '0')}`;

const ACTIVE = ['CALLING', 'SERVING'] as const;

export async function createTicket(serviceId: number) {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) throw new HttpError(404, 'Layanan tidak ditemukan');
  const queueDate = todayStr();

  // Retry jika dua kiosk menekan tombol di milidetik yang sama (unique constraint)
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const last = await prisma.ticket.aggregate({
        where: { serviceId, queueDate }, _max: { number: true },
      });
      const number = (last._max.number ?? 0) + 1;
      const ticket = await prisma.ticket.create({ data: { serviceId, queueDate, number } });
      const waiting = await prisma.ticket.count({ where: { serviceId, queueDate, status: 'WAITING' } });
      return {
        ticket: {
          id: ticket.id,
          code: formatCode(service.code, number),
          serviceName: service.name,
          createdAt: ticket.createdAt.toISOString(),
        },
        waiting,
      };
    } catch (e: any) {
      if (e.code === 'P2002') continue;
      throw e;
    }
  }
  throw new HttpError(500, 'Gagal membuat nomor antrian, coba lagi');
}

export async function getSnapshot() {
  const queueDate = todayStr();
  const [services, counters, waiting, called] = await Promise.all([
    prisma.service.findMany({ orderBy: { code: 'asc' } }),
    prisma.counter.findMany({ orderBy: { id: 'asc' }, include: { service: true } }),
    prisma.ticket.findMany({
      where: { queueDate, status: 'WAITING' },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    }),
    prisma.ticket.findMany({
      where: { queueDate, counterId: { not: null } },
      orderBy: { calledAt: 'desc' },
      include: { service: true },
    }),
  ]);

  return {
    date: queueDate,
    services: services.map((s) => {
      const w = waiting.filter((t) => t.serviceId === s.id);
      return {
        id: s.id, code: s.code, name: s.name, waiting: w.length,
        next: w.slice(0, 8).map((t) => formatCode(s.code, t.number)),
      };
    }),
    counters: counters.map((c) => {
      const mine = called.filter((t) => t.counterId === c.id);
      const cur = mine.find((t) => (ACTIVE as readonly string[]).includes(t.status));
      const last = mine[0];
      const view = (t: typeof cur) =>
        t ? { id: t.id, code: formatCode(t.service.code, t.number), status: t.status } : null;
      return {
        id: c.id, name: c.name, serviceId: c.serviceId, serviceName: c.service.name,
        current: view(cur), last: view(last),
      };
    }),
  };
}

async function getCounter(id: number) {
  const counter = await prisma.counter.findUnique({ where: { id }, include: { service: true } });
  if (!counter) throw new HttpError(404, 'Counter tidak ditemukan');
  return counter;
}

function callPayload(counter: Awaited<ReturnType<typeof getCounter>>, number: number) {
  return {
    code: formatCode(counter.service.code, number),
    counterId: counter.id,
    counterName: counter.name,
    serviceName: counter.service.name,
  };
}

export async function callNext(counterId: number): Promise<ReturnType<typeof callPayload> | null> {
  const counter = await getCounter(counterId);
  const queueDate = todayStr();

  // Nomor yang sedang dilayani otomatis dianggap selesai
  await prisma.ticket.updateMany({
    where: { counterId, queueDate, status: { in: [...ACTIVE] } },
    data: { status: 'DONE', finishedAt: new Date() },
  });

  const next = await prisma.ticket.findFirst({
    where: { serviceId: counter.serviceId, queueDate, status: 'WAITING' },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  if (!next) return null;

  // Klaim atomik: jika loket lain sudah mengambil nomor ini, cari nomor berikutnya
  const claimed = await prisma.ticket.updateMany({
    where: { id: next.id, status: 'WAITING' },
    data: { status: 'CALLING', counterId, calledAt: new Date() },
  });
  if (claimed.count === 0) return callNext(counterId);
  return callPayload(counter, next.number);
}

async function activeTicket(counterId: number) {
  return prisma.ticket.findFirst({
    where: { counterId, queueDate: todayStr(), status: { in: [...ACTIVE] } },
    orderBy: { calledAt: 'desc' },
  });
}

export async function recall(counterId: number) {
  const counter = await getCounter(counterId);
  const t = await activeTicket(counterId);
  if (!t) throw new HttpError(409, 'Tidak ada nomor yang sedang dipanggil');
  return callPayload(counter, t.number);
}

export async function startServing(counterId: number) {
  const t = await activeTicket(counterId);
  if (!t) throw new HttpError(409, 'Tidak ada nomor aktif');
  await prisma.ticket.update({ where: { id: t.id }, data: { status: 'SERVING', servedAt: new Date() } });
}

export async function finish(counterId: number, status: 'DONE' | 'SKIPPED') {
  const t = await activeTicket(counterId);
  if (!t) throw new HttpError(409, 'Tidak ada nomor aktif');
  await prisma.ticket.update({ where: { id: t.id }, data: { status, finishedAt: new Date() } });
}

export async function dailyReport(date: string) {
  const [services, tickets] = await Promise.all([
    prisma.service.findMany({ orderBy: { code: 'asc' } }),
    prisma.ticket.findMany({ where: { queueDate: date } }),
  ]);
  const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) / 600) / 10 : 0);
  return {
    date,
    services: services.map((s) => {
      const t = tickets.filter((x) => x.serviceId === s.id);
      const waits = t.filter((x) => x.calledAt).map((x) => x.calledAt!.getTime() - x.createdAt.getTime());
      const durs = t.filter((x) => x.finishedAt && x.status === 'DONE')
        .map((x) => x.finishedAt!.getTime() - (x.servedAt ?? x.calledAt ?? x.createdAt).getTime());
      return {
        code: s.code, name: s.name, total: t.length,
        done: t.filter((x) => x.status === 'DONE').length,
        skipped: t.filter((x) => x.status === 'SKIPPED').length,
        waiting: t.filter((x) => x.status === 'WAITING').length,
        avgWaitMinutes: avg(waits),
        avgServiceMinutes: avg(durs),
      };
    }),
  };
}
