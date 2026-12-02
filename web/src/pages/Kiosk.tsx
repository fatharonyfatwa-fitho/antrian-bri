import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { printTicket } from '../lib/print';
import { useQueue } from '../lib/useQueue';

export default function Kiosk() {
  const { state, connected } = useQueue();
  const [unitName, setUnitName] = useState('BRI UNIT');
  const [busy, setBusy] = useState(false);
  const [issued, setIssued] = useState<{ code: string; serviceName: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { api.config().then((c) => setUnitName(c.unitName)).catch(() => {}); }, []);

  async function take(serviceId: number) {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const { ticket, waiting } = await api.createTicket(serviceId);
      setIssued({ code: ticket.code, serviceName: ticket.serviceName });
      setTimeout(() => setIssued(null), 4000);
      await printTicket({
        code: ticket.code, serviceName: ticket.serviceName, unitName,
        waiting, createdAt: ticket.createdAt,
      });
    } catch (e: any) {
      setError(e.message || 'Gagal mengambil nomor. Hubungi petugas.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-bri-dark to-bri-night">
      <header className="bg-white flex items-center justify-between px-12 py-6">
        <img src="/logo-bri.png" alt="BRI" className="h-14" />
        <div className="text-right text-bri-dark">
          <div className="text-2xl font-bold">{unitName}</div>
          <div className="text-base">Melayani dengan sepenuh hati</div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-10 px-12">
        <h1 className="text-5xl font-display font-bold text-center">Pilih layanan untuk mengambil nomor antrian</h1>
        <div className="grid gap-8 w-full max-w-5xl" style={{ gridTemplateColumns: `repeat(${Math.max(state?.services.length ?? 1, 1)}, minmax(0, 1fr))` }}>
          {state?.services.map((s) => (
            <button
              key={s.id}
              disabled={busy || !connected}
              onClick={() => take(s.id)}
              className="rounded-3xl bg-bri hover:bg-blue-600 active:scale-[.98] disabled:opacity-50 transition border-4 border-bri-gold/80 py-16 px-6 flex flex-col items-center gap-4 shadow-2xl"
            >
              <span className="text-8xl font-display font-bold text-bri-gold">{s.code}</span>
              <span className="text-5xl font-bold">{s.name}</span>
              <span className="text-2xl text-blue-100">Antrian menunggu: {s.waiting}</span>
            </button>
          ))}
        </div>
        {!connected && <p className="text-2xl text-bri-gold">Menghubungkan ke server…</p>}
        {error && <p className="text-2xl bg-red-600 rounded-xl px-6 py-3">{error}</p>}
      </main>

      {issued && (
        <div className="absolute inset-0 bg-black/70 grid place-items-center">
          <div className="bg-white text-bri-dark rounded-3xl px-24 py-16 text-center shadow-2xl">
            <div className="text-3xl">Nomor antrian Anda</div>
            <div className="text-[10rem] leading-none font-display font-bold text-bri">{issued.code}</div>
            <div className="text-4xl font-semibold">{issued.serviceName}</div>
            <div className="text-2xl mt-6">Silakan ambil struk dan tunggu panggilan</div>
          </div>
        </div>
      )}
    </div>
  );
}
