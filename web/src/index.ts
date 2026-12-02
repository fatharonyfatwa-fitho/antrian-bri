import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { Server } from 'socket.io';
import { prisma } from './db.js';
import * as q from './queue.js';
import { getMarket, startMarketPoller } from './market.js';

const PORT = Number(process.env.PORT ?? 3000);
const UNIT_NAME = process.env.UNIT_NAME ?? 'BRI UNIT';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

async function broadcast() {
  io.emit('state', await q.getSnapshot());
}

io.on('connection', async (socket) => {
  socket.emit('state', await q.getSnapshot());
});

const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

// ---------- API ----------
app.get('/api/config', (_req, res) => res.json({ unitName: UNIT_NAME }));

app.get('/api/state', wrap(async (_req, res) => res.json(await q.getSnapshot())));

// Kiosk: ambil nomor antrian
app.post('/api/tickets', wrap(async (req, res) => {
  const serviceId = Number(req.body?.serviceId);
  if (!serviceId) throw new q.HttpError(400, 'serviceId wajib diisi');
  const result = await q.createTicket(serviceId);
  res.status(201).json(result);
  broadcast();
}));

// Petugas: call-next | recall | start | finish | skip
app.post('/api/counters/:id/:action', wrap(async (req, res) => {
  const id = Number(req.params.id);
  switch (req.params.action) {
    case 'call-next': {
      const call = await q.callNext(id);
      if (call) io.emit('call', call);
      res.json({ called: call });
      break;
    }
    case 'recall': {
      const call = await q.recall(id);
      io.emit('call', call);
      res.json({ called: call });
      break;
    }
    case 'start':  await q.startServing(id); res.json({ ok: true }); break;
    case 'finish': await q.finish(id, 'DONE'); res.json({ ok: true }); break;
    case 'skip':   await q.finish(id, 'SKIPPED'); res.json({ ok: true }); break;
    default: throw new q.HttpError(404, 'Aksi tidak dikenal');
  }
  broadcast();
}));

app.get('/api/report/daily', wrap(async (req, res) => {
  const date = typeof req.query.date === 'string' ? req.query.date : q.todayStr();
  res.json(await q.dailyReport(date));
}));

// Data saham BBRI untuk slide TV (diambil otomatis oleh server)
app.get('/api/market/bbri', (_req, res) => {
  const m = getMarket();
  if (!m) return res.status(503).json({ error: 'Data pasar belum tersedia' });
  res.json(m);
});

// ---------- Sajikan hasil build web (opsional, untuk produksi) ----------
const dist = path.resolve(process.cwd(), '../web/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|socket\.io).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof q.HttpError) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Kesalahan server' });
});

server.listen(PORT, '0.0.0.0', () => console.log(`Server antrian berjalan di http://0.0.0.0:${PORT}`));
startMarketPoller();

process.on('SIGINT', async () => { await prisma.$disconnect(); process.exit(0); });
