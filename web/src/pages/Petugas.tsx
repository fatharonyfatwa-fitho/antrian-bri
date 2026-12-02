import { useEffect, useState } from 'react';
import { api, CounterAction } from '../lib/api';
import { useQueue } from '../lib/useQueue';

const STATUS_LABEL: Record<string, string> = { CALLING: 'Dipanggil', SERVING: 'Sedang dilayani' };

export default function Petugas() {
  const { state, connected } = useQueue();
  const [counterId, setCounterId] = useState<number | null>(() => {
    const v = localStorage.getItem('counterId');
    return v ? Number(v) : null;
  });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (counterId) localStorage.setItem('counterId', String(counterId));
  }, [counterId]);

  const counter = state?.counters.find((c) => c.id === counterId);
  const service = state?.services.find((s) => s.id === counter?.serviceId);

  async function run(action: CounterAction) {
    if (!counter || busy) return;
    setBusy(true); setMsg('');
    try {
      const r = await api.counterAction(counter.id, action);
      if (action === 'call-next' && !r.called) setMsg('Tidak ada antrian yang menunggu.');
    } catch (e: any) { setMsg(e.message); }
    finally { setBusy(false); }
  }

  if (!counter) {
    return (
      <div className="h-full grid place-items-center">
        <div className="bg-white text-bri-dark rounded-2xl p-10 w-[28rem] space-y-4">
          <h1 className="text-2xl font-bold">Pilih counter Anda</h1>
          {!state && <p>Menghubungkan…</p>}
          {state?.counters.map((c) => (
            <button key={c.id} onClick={() => setCounterId(c.id)}
              className="w-full text-left rounded-xl border-2 border-bri px-5 py-4 text-xl font-semibold hover:bg-bri hover:text-white">
              {c.serviceName} — {c.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const cur = counter.current;
  const btn = 'rounded-2xl px-6 py-5 text-xl font-bold disabled:opacity-40 transition active:scale-[.98]';

  return (
    <div className="h-full flex flex-col">
      <header className="bg-white text-bri-dark flex items-center justify-between px-8 py-4">
        <img src="/logo-bri.png" alt="BRI" className="h-10" />
        <div className="text-lg font-semibold">{counter.serviceName} — {counter.name}</div>
        <div className="flex items-center gap-4">
          <span className={`text-sm font-semibold ${connected ? 'text-green-600' : 'text-red-600'}`}>
            {connected ? 'Terhubung' : 'Terputus'}
          </span>
          <button className="underline text-sm" onClick={() => { localStorage.removeItem('counterId'); setCounterId(null); }}>
            Ganti counter
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-[1fr_22rem] gap-6 p-8 overflow-auto">
        <section className="space-y-6">
          <div className="rounded-3xl bg-bri-dark border border-white/10 p-10 text-center">
            <div className="text-xl text-blue-200">{cur ? STATUS_LABEL[cur.status] : 'Belum ada nomor aktif'}</div>
            <div className="text-[9rem] leading-none font-display font-bold text-bri-gold">{cur?.code ?? '—'}</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className={`${btn} bg-bri-gold text-bri-night col-span-2 text-3xl py-8`}
              disabled={busy || !service?.waiting} onClick={() => run('call-next')}>
              Panggil berikutnya
            </button>
            <button className={`${btn} bg-bri`} disabled={busy || !cur} onClick={() => run('recall')}>Panggil ulang</button>
            <button className={`${btn} bg-bri`} disabled={busy || cur?.status !== 'CALLING'} onClick={() => run('start')}>Mulai layani</button>
            <button className={`${btn} bg-green-600`} disabled={busy || !cur} onClick={() => run('finish')}>Selesai</button>
            <button className={`${btn} bg-red-600`} disabled={busy || !cur} onClick={() => run('skip')}>Lewati</button>
          </div>
          {msg && <p className="text-bri-gold text-lg">{msg}</p>}
        </section>

        <aside className="rounded-3xl bg-white/5 border border-white/10 p-6">
          <div className="text-xl font-semibold">Menunggu: {service?.waiting ?? 0}</div>
          <ul className="mt-4 space-y-2">
            {service?.next.map((code) => (
              <li key={code} className="rounded-xl bg-white/10 px-4 py-3 text-2xl font-display font-bold">{code}</li>
            ))}
            {!service?.next.length && <li className="text-blue-200">Tidak ada antrian.</li>}
          </ul>
          {(service?.waiting ?? 0) > 8 && <p className="mt-3 text-sm text-blue-200">…dan {service!.waiting - 8} lainnya</p>}
        </aside>
      </main>
    </div>
  );
}
