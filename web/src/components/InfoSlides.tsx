import { ReactNode, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { BRITAMA, DEPOSITO } from '../data/rates';
import {
  DOCS, DOCS_TITLE, IconName, LAYANAN, PRODUCTS, RATES_NOTE, SECURITY,
  SLIDE_ORDER, SLIDE_SECONDS, STOCK, UNIT_INFO,
} from '../data/info';

type Key = (typeof SLIDE_ORDER)[number];
const idNum = (n: number) => n.toLocaleString('id-ID');
const card = 'rounded-2xl bg-black/20 border border-white/10';

/* ============ Ikon (SVG sederhana, tanpa library tambahan) ============ */
const ICONS: Record<IconName, ReactNode> = {
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  store: <><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M3 9h18" /><path d="M10 20v-5h4v5" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /><path d="M3 13h18" /></>,
  card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /><path d="M6 15h4" /></>,
  calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3M21 14v.01M14 21h3M21 17v4" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M12 8v5M12 16v.01" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  megaphone: <><path d="M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1z" /><path d="M19 9a4 4 0 0 1 0 6" /></>,
  trending: <><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  percent: <><path d="M19 5L5 19" /><circle cx="7" cy="7" r="2.5" /><circle cx="17" cy="17" r="2.5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" /><circle cx="17.5" cy="9" r="2.5" /><path d="M17 14c2.8 0 4.5 1.8 4.5 4.5" /></>,
  call: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  check: <path d="M20 6L9 17l-5-5" />,
  idcard: <><rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="8" cy="12" r="2" /><path d="M13 10h6M13 14h4" /></>,
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  banknote: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></>,
  transfer: <path d="M7 7h13l-3-3M17 17H4l3 3" />,
};

function Icon({ name, className = 'w-7 h-7' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

function IconBox({ name, size = 'w-14 h-14', icon = 'w-7 h-7' }: { name: IconName; size?: string; icon?: string }) {
  return (
    <div className={`${size} shrink-0 rounded-2xl bg-gradient-to-br from-bri to-blue-400/80 text-white grid place-items-center shadow-lg shadow-blue-900/40`}>
      <Icon name={name} className={icon} />
    </div>
  );
}

/* ============ 1. Suku bunga ============ */
function BungaSlide() {
  const rates = BRITAMA.rows.map(([, r]) => parseFloat(r.replace(',', '.')));
  const max = Math.max(...rates, 0.01);
  return (
    <div className="h-full flex flex-col gap-4">
      <section className={`${card} p-5 flex-[5] min-h-0 flex flex-col`}>
        <h3 className="text-bri-gold text-2xl font-bold mb-2">{BRITAMA.title}
          <span className="ml-3 text-blue-200 text-base font-normal">suku bunga per tahun</span></h3>
        <div className="flex-1 flex flex-col justify-around">
          {BRITAMA.rows.map(([tier, rate], i) => (
            <div key={tier} className="grid grid-cols-[1fr_200px_90px] items-center gap-4">
              <span className="text-xl">{tier}</span>
              <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-bri-gold/70 to-bri-gold"
                  style={{ width: `${Math.max((rates[i] / max) * 100, 2)}%` }} />
              </div>
              <span className="text-right text-3xl font-display font-bold text-bri-gold tabular-nums">{rate}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={`${card} p-5 flex-[4] min-h-0 flex flex-col`}>
        <h3 className="text-bri-gold text-2xl font-bold mb-2">{DEPOSITO.title}</h3>
        <div className="grid grid-cols-[1.7fr_repeat(5,1fr)] gap-x-2 text-center text-blue-200 text-sm font-semibold">
          <span className="text-left">TIERING</span>
          {DEPOSITO.tenors.map((t) => <span key={t}>{t}</span>)}
        </div>
        <div className="flex-1 flex flex-col justify-around mt-1">
          {DEPOSITO.rows.map(([tier, ...r]) => (
            <div key={tier} className="grid grid-cols-[1.7fr_repeat(5,1fr)] gap-x-2 items-center rounded-xl bg-white/5 py-2 px-2 text-center">
              <span className="text-left text-lg">{tier}</span>
              {r.map((v, i) => <span key={i} className="text-2xl font-display font-bold text-bri-gold tabular-nums">{v}</span>)}
            </div>
          ))}
        </div>
      </section>
      <p className="text-blue-200 text-sm">{RATES_NOTE}</p>
    </div>
  );
}

/* ============ 2. Saham BBRI ============ */
/** Data saham: ambil dari server tiap 5 menit; jika gagal, pakai data cadangan di info.ts */
function useStock() {
  const [stock, setStock] = useState(STOCK);
  useEffect(() => {
    let alive = true;
    const load = () =>
      api.market()
        .then((m) => { if (alive) setStock({ ...STOCK, ...m } as typeof STOCK); })
        .catch(() => { /* tetap pakai data terakhir */ });
    load();
    const t = setInterval(load, 5 * 60_000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return stock;
}

function PriceChart({ data, up }: { data: number[]; up: boolean }) {
  const min = Math.min(...data), max = Math.max(...data);
  const span = max - min || 1;
  const n = Math.max(data.length - 1, 1);
  const pts = data.map((v, i) => ({ x: 2 + (i * 96) / n, y: 10 + (1 - (v - min) / span) * 80 }));
  const line = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const area = `${pts[0].x},100 ${line} ${pts[pts.length - 1].x},100`;
  const color = up ? '#4ade80' : '#f87171';
  const lastPt = pts[pts.length - 1];
  return (
    <div className="h-full flex gap-3">
      <div className="flex flex-col justify-between text-right text-sm text-blue-200 tabular-nums py-1">
        <span>{idNum(max)}</span><span>{idNum(min)}</span>
      </div>
      <div className="relative flex-1 min-h-[80px]">
        <div className="absolute inset-x-0 top-[10%] border-t border-dashed border-white/15" />
        <div className="absolute inset-x-0 top-[50%] border-t border-dashed border-white/10" />
        <div className="absolute inset-x-0 top-[90%] border-t border-dashed border-white/15" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          <defs>
            <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.35" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={area} fill="url(#sg)" />
          <polyline points={line} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"
            strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute w-4 h-4 rounded-full ring-4 ring-white/20"
          style={{ left: `${lastPt.x}%`, top: `${lastPt.y}%`, background: color, transform: 'translate(-50%,-50%)' }} />
      </div>
    </div>
  );
}

function SahamSlide() {
  const s = useStock();
  const change = s.price - s.prevClose;
  const pct = s.prevClose ? (change / s.prevClose) * 100 : 0;
  const up = change >= 0;
  const range = s.high - s.low;
  const pos = range > 0 ? Math.min(Math.max(((s.price - s.low) / range) * 100, 0), 100) : 50;
  const stats: [string, string][] = [
    ['Penutupan sebelumnya', idNum(s.prevClose)],
    ['Pembukaan', idNum(s.open)],
    ['Tertinggi', idNum(s.high)],
    ['Terendah', idNum(s.low)],
    ['Volume', s.volume],
  ];
  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-end justify-between gap-6">
        <div>
          <div className="text-blue-200 text-lg">{s.name} · {s.exchange}</div>
          <div className="flex items-end gap-4">
            <span className="text-7xl font-display font-bold tabular-nums leading-none">{idNum(s.price)}</span>
            <span className="text-blue-200 text-xl pb-1">IDR</span>
          </div>
        </div>
        <div className={`rounded-2xl px-5 py-3 text-3xl font-bold tabular-nums ${up ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {up ? '▲' : '▼'} {idNum(Math.abs(change))} ({up ? '+' : '-'}{Math.abs(pct).toFixed(2).replace('.', ',')}%)
        </div>
      </div>

      <div className={`${card} px-5 py-3`}>
        <div className="flex justify-between text-blue-200 text-base"><span>Terendah hari ini</span><span>Tertinggi hari ini</span></div>
        <div className="relative h-2.5 rounded-full bg-white/10 my-2">
          <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-red-400/70 via-bri-gold/70 to-green-400/70" style={{ width: '100%', opacity: 0.5 }} />
          <span className="absolute top-1/2 w-5 h-5 rounded-full bg-white ring-4 ring-bri" style={{ left: `${pos}%`, transform: 'translate(-50%,-50%)' }} />
        </div>
        <div className="flex justify-between text-xl font-bold tabular-nums"><span>{idNum(s.low)}</span><span>{idNum(s.high)}</span></div>
      </div>

      <div className={`${card} flex-1 min-h-0 p-4 flex flex-col`}>
        <div className="flex-1 min-h-0"><PriceChart data={s.history} up={up} /></div>
        <div className="mt-2 flex justify-between text-blue-200 text-sm"><span>{s.historyLabel}</span></div>
      </div>

      <div className="grid grid-cols-5 gap-3 text-center">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
            <div className="text-blue-200 text-sm">{k}</div>
            <div className="text-xl font-bold tabular-nums">{v}</div>
          </div>
        ))}
      </div>

      <div className="text-blue-200 text-xs leading-snug">
        <b className="text-white">{s.asOf} · Sumber: {s.source}.</b> {s.disclaimer}
      </div>
    </div>
  );
}

/* ============ 3. Produk ============ */
function ProdukSlide() {
  return (
    <div className="h-full grid grid-cols-3 grid-rows-2 gap-4">
      {PRODUCTS.map((p) => (
        <div key={p.name} className={`${card} p-5 flex flex-col gap-3`}>
          <IconBox name={p.icon} />
          <div>
            <div className="text-blue-200 text-sm font-semibold uppercase tracking-wider">{p.tag}</div>
            <div className="text-3xl font-display font-bold text-bri-gold">{p.name}</div>
          </div>
          <p className="text-lg text-blue-50 leading-snug">{p.desc}</p>
        </div>
      ))}
    </div>
  );
}

/* ============ 4. Layanan di loket ============ */
function LayananSlide() {
  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex-1 min-h-0 grid grid-cols-2 gap-4">
        {LAYANAN.map((l) => (
          <section key={l.code} className={`${card} p-5 flex flex-col`}>
            <div className="flex items-center gap-4 mb-3">
              <div className="w-16 h-16 rounded-2xl bg-bri-gold text-bri-night grid place-items-center text-5xl font-display font-bold">{l.code}</div>
              <div>
                <div className="text-blue-200 text-sm font-semibold uppercase tracking-wider">Nomor antrian</div>
                <div className="text-3xl font-bold">{l.title}</div>
              </div>
            </div>
            <ul className="flex-1 flex flex-col justify-around">
              {l.items.map((it) => (
                <li key={it} className="flex items-center gap-3 text-xl">
                  <span className="w-7 h-7 rounded-full bg-green-500/20 text-green-400 grid place-items-center shrink-0"><Icon name="check" className="w-4 h-4" /></span>
                  {it}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="rounded-2xl bg-bri/70 border border-white/15 px-5 py-4">
        <div className="text-lg font-semibold mb-3">{DOCS_TITLE}</div>
        <div className="grid grid-cols-3 gap-3">
          {DOCS.map((d) => (
            <div key={d.text} className="flex items-center gap-3 rounded-xl bg-black/20 px-4 py-3 text-xl">
              <Icon name={d.icon} className="w-7 h-7 text-bri-gold shrink-0" />{d.text}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============ 5. Waspada penipuan ============ */
function WaspadaSlide() {
  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xl font-semibold">{SECURITY.neverShareLabel}</span>
        {SECURITY.neverShare.map((c) => (
          <span key={c} className="rounded-full bg-red-500/20 border border-red-400/50 text-red-200 px-5 py-1.5 text-2xl font-bold">{c}</span>
        ))}
      </div>
      <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-4">
        {SECURITY.tips.map((t, i) => (
          <div key={t.title} className={`${card} p-5 flex gap-4`}>
            <span className="shrink-0 w-12 h-12 rounded-full bg-bri-gold text-bri-night text-2xl font-bold grid place-items-center">{i + 1}</span>
            <div>
              <div className="text-2xl font-bold">{t.title}</div>
              <p className="text-lg text-blue-100 leading-snug mt-1">{t.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-gradient-to-r from-bri to-blue-500 px-6 py-4 flex items-center justify-center gap-5">
        <Icon name="call" className="w-10 h-10 text-bri-gold shrink-0" />
        <div className="text-center">
          <div className="text-blue-100 text-lg">{SECURITY.contactLabel}</div>
          <div className="text-4xl font-display font-bold">{SECURITY.contact}</div>
        </div>
      </div>
    </div>
  );
}

/* ============ 6. Info unit ============ */
function openStatus(now: Date) {
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const rule = UNIT_INFO.schedule.find((r) => r.days.includes(day));
  const fmt = (t: string) => t.replace(':', '.');
  if (!rule || !rule.open || !rule.close) return { open: false, text: 'Hari ini unit tidak melayani' };
  const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  if (mins >= toMin(rule.open) && mins < toMin(rule.close)) return { open: true, text: `Melayani hingga pukul ${fmt(rule.close)} WIB` };
  if (mins < toMin(rule.open)) return { open: false, text: `Buka pukul ${fmt(rule.open)} WIB` };
  return { open: false, text: 'Layanan hari ini telah berakhir' };
}

function UnitSlide() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(t); }, []);
  const st = openStatus(now);
  return (
    <div className="h-full flex flex-col gap-4">
      <section className={`${card} p-5`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-bri-gold text-2xl font-bold">Jam Operasional</h3>
          <span className={`rounded-full px-5 py-1.5 text-xl font-bold flex items-center gap-2 ${st.open ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            <span className={`w-3 h-3 rounded-full ${st.open ? 'bg-green-400' : 'bg-red-400'}`} />
            {st.open ? 'BUKA' : 'TUTUP'} · {st.text}
          </span>
        </div>
        {UNIT_INFO.schedule.map((r) => (
          <div key={r.label} className="flex items-center justify-between border-t border-white/10 py-3 text-2xl">
            <span>{r.label}</span>
            <span className="font-bold text-bri-gold tabular-nums">
              {r.open && r.close ? `${r.open.replace(':', '.')} – ${r.close.replace(':', '.')} WIB` : 'Tutup'}
            </span>
          </div>
        ))}
        <p className="text-blue-200 text-sm mt-1">{UNIT_INFO.hoursNote}</p>
      </section>

      <section className={`${card} p-5 flex-1 min-h-0 flex flex-col`}>
        <h3 className="text-bri-gold text-2xl font-bold mb-3">Pengumuman</h3>
        <ul className="flex-1 flex flex-col justify-around">
          {UNIT_INFO.notices.map((n) => (
            <li key={n.text} className="flex items-center gap-4 text-2xl">
              <IconBox name={n.icon} size="w-12 h-12" icon="w-6 h-6" />{n.text}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ============ Bingkai & rotasi ============ */
const META: Record<Key, { icon: IconName; title: string; subtitle: string; Slide: () => JSX.Element }> = {
  bunga: { icon: 'percent', title: 'Suku Bunga Simpanan', subtitle: 'Britama dan Deposito Rupiah', Slide: BungaSlide },
  saham: { icon: 'trending', title: 'Saham BBRI', subtitle: 'Pergerakan harga saham BRI', Slide: SahamSlide },
  produk: { icon: 'store', title: 'Produk & Layanan BRI', subtitle: 'Solusi keuangan untuk setiap kebutuhan', Slide: ProdukSlide },
  layanan: { icon: 'users', title: 'Layanan di Loket Kami', subtitle: 'Nomor antrian A dan B melayani kebutuhan berbeda', Slide: LayananSlide },
  waspada: { icon: 'shield', title: 'Waspada Penipuan', subtitle: 'Lindungi data dan dana Anda', Slide: WaspadaSlide },
  unit: { icon: 'clock', title: 'Informasi Unit', subtitle: 'Jam layanan dan pengumuman', Slide: UnitSlide },
};

export default function InfoSlides() {
  const [index, setIndex] = useState(0);
  const total = SLIDE_ORDER.length;

  useEffect(() => {
    if (total < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % total), SLIDE_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [index, total]);

  const cur = META[SLIDE_ORDER[index]];

  return (
    <div className="h-full min-h-0 rounded-3xl bg-white/10 backdrop-blur border border-white/15 p-6 flex flex-col">
      {/* Header bingkai: judul di kiri, indikator slide di kanan (posisi selalu sama) */}
      <div className="flex items-center justify-between gap-6 mb-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="min-w-0">
            <div className="text-3xl font-display font-bold leading-tight truncate">{cur.title}</div>
            <div className="text-blue-200 text-lg truncate">{cur.subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {SLIDE_ORDER.map((k, i) => (
            <span key={k} className="relative h-1.5 w-9 rounded-full bg-white/20 overflow-hidden">
              {i < index && <span className="absolute inset-0 bg-bri-gold/40" />}
              {i === index && (
                <span key={index} className="absolute inset-y-0 left-0 bg-bri-gold animate-progress"
                  style={{ animationDuration: `${SLIDE_SECONDS}s` }} />
              )}
            </span>
          ))}
          <span className="ml-2 text-blue-200 text-lg tabular-nums">{index + 1}/{total}</span>
        </div>
      </div>

      {/* Isi slide */}
      <div className="relative flex-1 min-h-0">
        {SLIDE_ORDER.map((key, i) => {
          const { Slide } = META[key];
          return (
            <div key={key}
              className={`absolute inset-0 transition-all duration-700 ${i === index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}>
              <Slide />
            </div>
          );
        })}
      </div>
    </div>
  );
}
