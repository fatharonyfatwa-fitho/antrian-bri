import fs from 'fs';
import path from 'path';

/**
 * Data saham BBRI otomatis (Yahoo Finance, endpoint publik tidak resmi).
 * - Server mengambil data tiap beberapa menit lalu menyimpannya di memori + file cache.
 * - Layar TV hanya membaca dari server (GET /api/market/bbri), jadi hanya SERVER yang butuh internet.
 * - Jika pengambilan gagal, data terakhir yang berhasil tetap dipakai (tanggalnya ikut tampil di slide).
 */

export interface MarketData {
  price: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  volume: string;
  asOf: string;
  source: string;
  history: number[];
  historyLabel: string;
  live: boolean;
  fetchedAt: string;
}

const SYMBOL = process.env.MARKET_SYMBOL ?? 'BBRI.JK';
const TZ = 'Asia/Jakarta';
const CACHE_FILE = path.resolve(process.cwd(), 'data/market-bbri.json');
let cache: MarketData | null = null;

const dayKey = (sec: number) =>
  new Date(sec * 1000).toLocaleDateString('en-CA', { timeZone: TZ }); // YYYY-MM-DD
const longDate = (sec: number) =>
  new Date(sec * 1000).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
const shortDate = (sec: number) =>
  new Date(sec * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: TZ });
const clock = (sec: number) =>
  new Date(sec * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ });

/** Mengubah respons Yahoo (chart v8) menjadi data siap tampil. Dipisah agar mudah diuji. */
export function parseYahoo(json: any, nowMs = Date.now()): MarketData {
  const r = json?.chart?.result?.[0];
  if (!r) throw new Error('Respons Yahoo tidak valid');
  const meta = r.meta ?? {};
  const ts: number[] = r.timestamp ?? [];
  const q = r.indicators?.quote?.[0] ?? {};

  const bars = ts
    .map((t, i) => ({ t, o: q.open?.[i], h: q.high?.[i], l: q.low?.[i], c: q.close?.[i], v: q.volume?.[i] }))
    .filter((b) => typeof b.c === 'number');
  if (bars.length < 2) throw new Error('Data harga tidak cukup');

  const last = bars[bars.length - 1];
  const prev = bars[bars.length - 2];
  const nowSec = nowMs / 1000;
  const reg = meta.currentTradingPeriod?.regular;
  const inSession = !!reg && nowSec >= reg.start && nowSec <= reg.end;
  const live = inSession && dayKey(last.t) === dayKey(nowSec);

  const price = Math.round(meta.regularMarketPrice ?? last.c);
  const volumeRaw: number = meta.regularMarketVolume ?? last.v ?? 0;
  const hist = bars.slice(-7);
  const refTime: number = live ? (meta.regularMarketTime ?? last.t) : last.t;

  return {
    price,
    prevClose: Math.round(prev.c),
    open: Math.round(last.o ?? last.c),
    high: Math.round(last.h ?? meta.regularMarketDayHigh ?? last.c),
    low: Math.round(last.l ?? meta.regularMarketDayLow ?? last.c),
    volume: `${(volumeRaw / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} juta lembar`,
    asOf: live
      ? `${longDate(refTime)} pukul ${clock(refTime)} WIB (data dapat tertunda)`
      : `Penutupan ${longDate(last.t)}`,
    source: 'Yahoo Finance',
    history: hist.map((b) => Math.round(b.c)),
    historyLabel: `Harga ${live ? '' : 'penutupan '}${hist.length} hari bursa terakhir (${shortDate(hist[0].t)} – ${shortDate(hist[hist.length - 1].t)} ${new Date(last.t * 1000).toLocaleDateString('id-ID', { year: 'numeric', timeZone: TZ })})`,
    live,
    fetchedAt: new Date(nowMs).toISOString(),
  };
}

async function fetchYahoo(): Promise<MarketData> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(SYMBOL)}?range=1mo&interval=1d`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseYahoo(await res.json());
}

function inTradingHours() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  if (['Sat', 'Sun'].includes(get('weekday'))) return false;
  const mins = Number(get('hour')) * 60 + Number(get('minute'));
  return mins >= 8 * 60 + 30 && mins <= 16 * 60 + 45;
}

export const getMarket = () => cache;

export function startMarketPoller() {
  if (process.env.MARKET_ENABLED === 'false') {
    console.log('[market] dimatikan (MARKET_ENABLED=false)');
    return;
  }
  try {
    cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  } catch { /* belum ada cache */ }

  const everyMs = Math.max(1, Number(process.env.MARKET_REFRESH_MINUTES ?? 5)) * 60_000;
  const tick = async () => {
    // Di luar jam bursa cukup sesekali (cache dianggap segar 6 jam)
    const fresh = cache && Date.now() - new Date(cache.fetchedAt).getTime() < 6 * 3600_000;
    if (!inTradingHours() && fresh) return;
    try {
      cache = await fetchYahoo();
      fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
      fs.writeFileSync(CACHE_FILE, JSON.stringify(cache));
      console.log(`[market] BBRI ${cache.price} (${cache.asOf})`);
    } catch (e: any) {
      console.warn(`[market] gagal mengambil data: ${e.message} — memakai data terakhir`);
    }
  };
  tick();
  setInterval(tick, everyMs);
}
