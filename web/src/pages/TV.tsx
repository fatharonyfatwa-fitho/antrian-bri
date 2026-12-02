import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { speakCall } from '../lib/speech';
import { useQueue } from '../lib/useQueue';
import { KURS } from '../data/rates';
import InfoSlides from '../components/InfoSlides';

function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return now;
}

export default function TV() {
  const now = useNow();
  const [unitName, setUnitName] = useState('BRI Unit');
  const [flashId, setFlashId] = useState<number | null>(null);
  const [voiceOn, setVoiceOn] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [videoOk, setVideoOk] = useState(true);

  const { state, connected } = useQueue((c) => {
    setFlashId(c.counterId);
    setTimeout(() => setFlashId((id) => (id === c.counterId ? null : id)), 10000);
    if (voiceOn) speakCall(c.code, c.counterName, volume);
  });

  useEffect(() => { api.config().then((c) => setUnitName(c.unitName)).catch(() => {}); }, []);

  const date = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = now.toLocaleTimeString('en-GB');

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-bri-night via-bri-dark to-bri-night">
      <header className="flex items-center justify-between px-8 py-4 border-b-2 border-bri-gold/60">
        <div className="flex items-center gap-6">
          <img src="/logo-bri-putih.png" alt="BRI" className="h-14" />
          <div>
            <div className="text-3xl font-display font-bold">Bank Rakyat Indonesia, Tbk <span className="text-blue-300 font-normal">— {unitName}</span></div>
            <div className="italic text-blue-200">Melayani dengan sepenuh hati</div>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-3 justify-end">
            <span className={`w-3 h-3 rounded-full ${connected ? 'bg-green-400' : 'bg-red-500'}`} />
            <span className="text-6xl font-display font-bold text-bri-gold tabular-nums">{time}</span>
          </div>
          <div className="text-blue-200 text-lg">{date}</div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-[1.1fr_1fr] gap-6 p-6 min-h-0">
        <InfoSlides />

        <div className="flex flex-col gap-6 min-h-0">
          <div className="flex-1 rounded-2xl overflow-hidden bg-black border-2 border-white/20 grid place-items-center min-h-0">
            {videoOk ? (
              <video src="/media/promo.mp4" autoPlay loop muted playsInline
                className="w-full h-full object-cover" onError={() => setVideoOk(false)} />
            ) : (
              <img src="/logo-bri.png" alt="" className="w-1/2 bg-white rounded-2xl p-6" />
            )}
          </div>

          <div className="grid auto-cols-fr grid-flow-col gap-6">
            {state?.counters.map((c) => {
              const calling = flashId === c.id;
              return (
                <div key={c.id}
                  className={`rounded-2xl text-center py-4 border-2 ${calling ? 'animate-flash border-bri-gold bg-bri' : 'border-white/20 bg-bri/70'}`}>
                  <div className="text-7xl font-display font-bold tracking-wider">{c.last?.code ?? '---'}</div>
                  <div className="mt-3 bg-bri-dark/80 py-2">
                    <div className="text-2xl font-bold">{c.serviceName}</div>
                    <div className="text-blue-200">{c.name}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="flex items-stretch bg-black/60 border-t border-white/10 text-xl">
        <div className="bg-bri-gold text-bri-night font-bold px-6 flex items-center">KURS BI</div>
        <div className="flex-1 overflow-hidden py-3">
          <div className="flex w-max animate-marquee gap-16 whitespace-nowrap">
            {[...KURS, ...KURS].map((k, i) => (
              <span key={i}>
                <b>{k.cur}</b> <span className="text-blue-200">{k.name}</span>{' '}
                JUAL <span className="text-red-400 font-bold">{k.sell}</span>{' '}
                BELI <span className="text-green-400 font-bold">{k.buy}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 px-4">
          {voiceOn ? (
            <>
              <input type="range" min={0} max={1} step={0.05} value={volume}
                onChange={(e) => setVolume(Number(e.target.value))} className="accent-bri-gold" />
              <span className="w-12 text-right">{Math.round(volume * 100)}%</span>
            </>
          ) : (
            <button className="bg-bri px-4 py-2 rounded-lg font-semibold"
              onClick={() => { setVoiceOn(true); speakCall('A000', 'counter 1', 0.01); }}>
              Aktifkan suara
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
