import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const cs = await prisma.service.upsert({
    where: { code: 'A' }, update: {}, create: { code: 'A', name: 'CS' },
  });
  const teller = await prisma.service.upsert({
    where: { code: 'B' }, update: {}, create: { code: 'B', name: 'Teller' },
  });
  if ((await prisma.counter.count()) === 0) {
    await prisma.counter.createMany({
      data: [
        { name: 'Counter 1', serviceId: cs.id },
        { name: 'Counter 1', serviceId: teller.id },
      ],
    });
  }
  console.log('Seed selesai');
}
main().finally(() => prisma.$disconnect());
