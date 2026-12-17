export type Candle = { time: number; open: number; high: number; low: number; close: number };

export type MarketQuote = {
  price: string;
  change: string;
  up: boolean;
  bars?: number[];
};

export type FeedKind = 'binance_spot' | 'binance_ratio' | 'binance_index' | 'yahoo';

export type Market = {
  symbol: string;
  pair: string;
  name: string;
  asset: 'Forex' | 'Crypto' | 'Stocks' | 'Indices' | 'Commodities';
  price: string;
  change: string;
  up: boolean;
  bars: number[];
  live: boolean;
  binany?: boolean;
  feedKind: FeedKind;
  feedLabel: string;
  yahooSymbol?: string;
};

export const MARKETS: Market[] = [
  {
    symbol: 'BTCUSDT',
    pair: 'BTCUSDT',
    name: 'Bitcoin / Tether',
    asset: 'Crypto',
    price: '—',
    change: '',
    up: true,
    bars: [25, 35, 28, 48, 40, 58, 45, 66, 60, 78, 70, 88],
    live: true,
    feedKind: 'binance_spot',
    feedLabel: 'BINANCE SPOT',
  },
  {
    symbol: 'ETHUSDT',
    pair: 'ETHUSDT',
    name: 'Ethereum / Tether',
    asset: 'Crypto',
    price: '—',
    change: '',
    up: true,
    bars: [20, 30, 25, 44, 38, 54, 48, 66, 58, 72, 66, 88],
    live: true,
    feedKind: 'binance_spot',
    feedLabel: 'BINANCE SPOT',
  },
  {
    symbol: 'BTCXAU',
    pair: 'BTCXAU',
    name: 'Bitcoin / Gold',
    asset: 'Crypto',
    price: '—',
    change: '',
    up: true,
    bars: [24, 31, 29, 44, 41, 56, 52, 65, 61, 74, 71, 86],
    live: true,
    binany: true,
    feedKind: 'binance_ratio',
    feedLabel: 'BINANCE BTC/PAXG',
  },
  {
    symbol: 'CRYPTOIDX',
    pair: 'CRYPTOIDX',
    name: 'Crypto Index',
    asset: 'Indices',
    price: '—',
    change: '',
    up: true,
    bars: [26, 33, 30, 42, 46, 52, 49, 63, 59, 72, 69, 82],
    live: true,
    binany: true,
    feedKind: 'binance_index',
    feedLabel: 'BINANCE 4-COIN IDX',
  },
  {
    symbol: 'ASIAGROWTH',
    pair: 'ASIAGROWTH',
    name: 'Asia Growth Index',
    asset: 'Indices',
    price: '—',
    change: '',
    up: true,
    bars: [28, 34, 32, 39, 44, 48, 53, 58, 62, 68, 73, 79],
    live: true,
    binany: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · AAXJ',
    yahooSymbol: 'AAXJ',
  },
  {
    symbol: 'AIIDX',
    pair: 'AIIDX',
    name: 'AI Index',
    asset: 'Indices',
    price: '—',
    change: '',
    up: true,
    bars: [20, 29, 27, 43, 40, 57, 54, 69, 66, 79, 75, 91],
    live: true,
    binany: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · AIQ',
    yahooSymbol: 'AIQ',
  },
  {
    symbol: 'XAUUSD',
    pair: 'XAUUSD',
    name: 'Gold / US Dollar',
    asset: 'Commodities',
    price: '—',
    change: '',
    up: true,
    bars: [22, 32, 27, 42, 38, 56, 48, 64, 58, 76, 68, 90],
    live: true,
    binany: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · GC=F',
    yahooSymbol: 'GC=F',
  },
  {
    symbol: 'NATGASIDX',
    pair: 'NATGASIDX',
    name: 'Natural Gas Index',
    asset: 'Commodities',
    price: '—',
    change: '',
    up: true,
    bars: [76, 71, 74, 63, 66, 56, 59, 48, 51, 42, 45, 36],
    live: true,
    binany: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · NG=F',
    yahooSymbol: 'NG=F',
  },
  {
    symbol: 'EURUSD',
    pair: 'EURUSD',
    name: 'Euro / US Dollar',
    asset: 'Forex',
    price: '—',
    change: '',
    up: true,
    bars: [22, 34, 29, 45, 41, 54, 48, 64, 58, 74, 68, 88],
    live: true,
    binany: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · EURUSD=X',
    yahooSymbol: 'EURUSD=X',
  },
  {
    symbol: 'NAS100',
    pair: 'NAS100',
    name: 'Nasdaq 100',
    asset: 'Indices',
    price: '—',
    change: '',
    up: true,
    bars: [30, 26, 40, 34, 48, 44, 60, 52, 70, 64, 82, 76],
    live: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · NQ=F',
    yahooSymbol: 'NQ=F',
  },
  {
    symbol: 'GBPUSD',
    pair: 'GBPUSD',
    name: 'British Pound / US Dollar',
    asset: 'Forex',
    price: '—',
    change: '',
    up: false,
    bars: [78, 70, 82, 65, 68, 55, 60, 48, 52, 40, 45, 32],
    live: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · GBPUSD=X',
    yahooSymbol: 'GBPUSD=X',
  },
  {
    symbol: 'AAPL',
    pair: 'AAPL',
    name: 'Apple Inc.',
    asset: 'Stocks',
    price: '—',
    change: '',
    up: true,
    bars: [25, 35, 31, 45, 40, 55, 50, 65, 61, 72, 69, 84],
    live: true,
    feedKind: 'yahoo',
    feedLabel: 'LIVE · AAPL',
    yahooSymbol: 'AAPL',
  },
];

export const BINANY_STAR_SYMBOLS = [
  'BTCXAU',
  'CRYPTOIDX',
  'ASIAGROWTH',
  'AIIDX',
  'XAUUSD',
  'NATGASIDX',
  'EURUSD',
];

export const DEFAULT_WATCH = Array.from(new Set(['BTCUSDT', 'ETHUSDT', ...BINANY_STAR_SYMBOLS]));

const CRYPTO_INDEX_WEIGHTS = [
  { symbol: 'BTCUSDT', ref: 46000 },
  { symbol: 'ETHUSDT', ref: 1500 },
  { symbol: 'BNBUSDT', ref: 440 },
  { symbol: 'SOLUSDT', ref: 58 },
] as const;

const BINANCE_BATCH_SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'PAXGUSDT', 'BNBUSDT', 'SOLUSDT'];
const YAHOO_HEADERS = { Accept: 'application/json' };

export const fmt = (n: number, digits = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function fmtPrice(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const digits = value < 10 ? 4 : value < 50 ? 3 : 2;
  return fmt(value, digits);
}

export function fmtChange(pct: number): { change: string; up: boolean } {
  const safe = Number.isFinite(pct) ? pct : 0;
  return {
    change: `${safe >= 0 ? '+' : ''}${safe.toFixed(2)}%`,
    up: safe >= 0,
  };
}

export function toSparkBars(closes: number[]): number[] | undefined {
  const slice = closes.slice(-12);
  if (slice.length < 2) return undefined;
  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const span = max - min;
  if (span <= 0) return slice.map(() => 55);
  return slice.map((v) => Math.round(18 + ((v - min) / span) * 76));
}

function toBinanceInterval(tf: string): string {
  return tf === '1D' ? '1d' : tf;
}

async function fetchBinanceKlines(symbol: string, tf: string, limit = 48): Promise<Candle[]> {
  const interval = toBinanceInterval(tf);
  const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`);
  if (!res.ok) throw new Error(`Binance returned ${res.status}`);
  const rows = (await res.json()) as any[];
  return rows.map((v) => ({
    time: +v[0],
    open: +v[1],
    high: +v[2],
    low: +v[3],
    close: +v[4],
  }));
}

type BinanceTicker24 = { symbol: string; lastPrice: string; priceChangePercent: string };

async function fetchBinanceTickers(symbols: string[]): Promise<Record<string, { last: number; pct: number; prev24: number }>> {
  const qs = encodeURIComponent(JSON.stringify(symbols));
  const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${qs}`);
  if (!res.ok) throw new Error(`Binance ticker returned ${res.status}`);
  const rows = (await res.json()) as BinanceTicker24[];
  const out: Record<string, { last: number; pct: number; prev24: number }> = {};
  for (const row of rows) {
    const last = Number(row.lastPrice);
    const pct = Number(row.priceChangePercent);
    const denom = 1 + pct / 100;
    const prev24 = denom > 0 ? last / denom : last;
    out[row.symbol] = { last, pct, prev24 };
  }
  return out;
}

function computeRatioCandles(btc: Candle[], paxg: Candle[]): Candle[] {
  const goldMap = new Map(paxg.map((c) => [c.time, c]));
  const out: Candle[] = [];
  for (const b of btc) {
    const g = goldMap.get(b.time);
    if (!g || g.open <= 0 || g.close <= 0) continue;
    const open = b.open / g.open;
    const close = b.close / g.close;
    const midG = (g.open + g.close) / 2 || g.close;
    const high = Math.max(open, close, b.high / midG);
    const low = Math.min(open, close, b.low / midG);
    out.push({ time: b.time, open, high, low, close });
  }
  return out;
}

function computeCryptoIndexValue(prices: Record<string, number>): number {
  let sum = 0;
  for (const { symbol, ref } of CRYPTO_INDEX_WEIGHTS) {
    sum += (prices[symbol] || 0) / ref;
  }
  return 250 * sum;
}

function computeIndexCandles(series: Candle[][]): Candle[] {
  if (series.length !== CRYPTO_INDEX_WEIGHTS.length) return [];
  const maps = series.map((list) => new Map(list.map((c) => [c.time, c])));
  const out: Candle[] = [];
  for (const base of series[0]) {
    const aligned = maps.map((m) => m.get(base.time));
    if (aligned.some((c) => !c)) continue;
    const open = 250 * aligned.reduce((acc, c, i) => acc + c!.open / CRYPTO_INDEX_WEIGHTS[i].ref, 0);
    const close = 250 * aligned.reduce((acc, c, i) => acc + c!.close / CRYPTO_INDEX_WEIGHTS[i].ref, 0);
    const rawHigh = 250 * aligned.reduce((acc, c, i) => acc + c!.high / CRYPTO_INDEX_WEIGHTS[i].ref, 0);
    const rawLow = 250 * aligned.reduce((acc, c, i) => acc + c!.low / CRYPTO_INDEX_WEIGHTS[i].ref, 0);
    out.push({
      time: base.time,
      open,
      high: Math.max(open, close, rawHigh),
      low: Math.min(open, close, rawLow),
      close,
    });
  }
  return out;
}

function getYahooQueryParams(tf: string): { interval: string; range: string; aggregate4h: boolean } {
  switch (tf) {
    case '1m':
      return { interval: '1m', range: '1d', aggregate4h: false };
    case '5m':
      return { interval: '5m', range: '5d', aggregate4h: false };
    case '15m':
      return { interval: '15m', range: '5d', aggregate4h: false };
    case '1h':
      return { interval: '1h', range: '1mo', aggregate4h: false };
    case '4h':
      return { interval: '1h', range: '1mo', aggregate4h: true };
    case '1D':
      return { interval: '1d', range: '3mo', aggregate4h: false };
    default:
      return { interval: '5m', range: '5d', aggregate4h: false };
  }
}

function aggregateCandles4h(candles: Candle[]): Candle[] {
  const bucketMs = 4 * 60 * 60 * 1000;
  const buckets = new Map<number, Candle>();
  for (const c of candles) {
    const key = Math.floor(c.time / bucketMs) * bucketMs;
    const prev = buckets.get(key);
    if (!prev) {
      buckets.set(key, { ...c, time: key });
    } else {
      prev.high = Math.max(prev.high, c.high);
      prev.low = Math.min(prev.low, c.low);
      prev.close = c.close;
    }
  }
  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
}

async function fetchYahooChart(
  yahooSymbol: string,
  interval: string,
  range: string
): Promise<{ candles: Candle[]; price: number; prevClose: number }> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    yahooSymbol
  )}?interval=${interval}&range=${range}&includePrePost=true`;
  const res = await fetch(url, { headers: YAHOO_HEADERS });
  if (!res.ok) throw new Error(`Yahoo Finance returned ${res.status}`);
  const body = await res.json();
  const result = body?.chart?.result?.[0];
  if (!result) throw new Error('Market feed unavailable');

  const ts: number[] = Array.isArray(result.timestamp) ? result.timestamp : [];
  const q = result.indicators?.quote?.[0] || {};
  const candles: Candle[] = [];
  for (let i = 0; i < ts.length; i++) {
    const o = q.open?.[i];
    const h = q.high?.[i];
    const l = q.low?.[i];
    const c = q.close?.[i];
    if (
      typeof o === 'number' &&
      typeof h === 'number' &&
      typeof l === 'number' &&
      typeof c === 'number' &&
      Number.isFinite(o) &&
      Number.isFinite(h) &&
      Number.isFinite(l) &&
      Number.isFinite(c)
    ) {
      candles.push({ time: ts[i] * 1000, open: o, high: h, low: l, close: c });
    }
  }

  const meta = result.meta || {};
  const lastCandleClose = candles.length ? candles[candles.length - 1].close : NaN;
  const price = Number.isFinite(Number(meta.regularMarketPrice))
    ? Number(meta.regularMarketPrice)
    : lastCandleClose;
  const prevClose = Number.isFinite(Number(meta.previousClose))
    ? Number(meta.previousClose)
    : Number.isFinite(Number(meta.chartPreviousClose))
      ? Number(meta.chartPreviousClose)
      : candles[0]?.open || price;

  return { candles, price, prevClose };
}

export async function fetchMarketSnapshot(
  market: Market,
  tf: string
): Promise<{ candles: Candle[]; quote?: MarketQuote; prevClose?: number }> {
  if (market.feedKind === 'binance_spot') {
    const [candles, tickers] = await Promise.all([
      fetchBinanceKlines(market.pair, tf, 48),
      fetchBinanceTickers([market.pair]),
    ]);
    const t = tickers[market.pair];
    const last = t?.last ?? candles[candles.length - 1]?.close;
    const pct = t?.pct ?? (candles.length ? ((last - candles[0].open) / candles[0].open) * 100 : 0);
    const bars = toSparkBars(candles.map((c) => c.close));
    return {
      candles,
      prevClose: t?.prev24,
      quote: Number.isFinite(last) ? { price: fmtPrice(last), ...fmtChange(pct), ...(bars ? { bars } : {}) } : undefined,
    };
  }

  if (market.feedKind === 'binance_ratio') {
    const [btc, paxg, tickers] = await Promise.all([
      fetchBinanceKlines('BTCUSDT', tf, 48),
      fetchBinanceKlines('PAXGUSDT', tf, 48),
      fetchBinanceTickers(['BTCUSDT', 'PAXGUSDT']),
    ]);
    const candles = computeRatioCandles(btc, paxg).slice(-48);
    const b = tickers.BTCUSDT;
    const g = tickers.PAXGUSDT;
    const last = b && g && g.last > 0 ? b.last / g.last : candles[candles.length - 1]?.close;
    const prevClose = b && g && g.prev24 > 0 ? b.prev24 / g.prev24 : candles[0]?.open || last;
    const pct = prevClose > 0 ? ((last - prevClose) / prevClose) * 100 : 0;
    const bars = toSparkBars(candles.map((c) => c.close));
    return {
      candles,
      prevClose,
      quote: Number.isFinite(last) ? { price: fmtPrice(last), ...fmtChange(pct), ...(bars ? { bars } : {}) } : undefined,
    };
  }

  if (market.feedKind === 'binance_index') {
    const symbols = CRYPTO_INDEX_WEIGHTS.map((w) => w.symbol);
    const [series, tickers] = await Promise.all([
      Promise.all(symbols.map((s) => fetchBinanceKlines(s, tf, 48))),
      fetchBinanceTickers(symbols),
    ]);
    const candles = computeIndexCandles(series).slice(-48);
    const lastMap = Object.fromEntries(symbols.map((s) => [s, tickers[s]?.last || 0]));
    const prevMap = Object.fromEntries(symbols.map((s) => [s, tickers[s]?.prev24 || 0]));
    const last = computeCryptoIndexValue(lastMap) || candles[candles.length - 1]?.close;
    const prevClose = computeCryptoIndexValue(prevMap) || candles[0]?.open || last;
    const pct = prevClose > 0 ? ((last - prevClose) / prevClose) * 100 : 0;
    const bars = toSparkBars(candles.map((c) => c.close));
    return {
      candles,
      prevClose,
      quote: Number.isFinite(last) ? { price: fmtPrice(last), ...fmtChange(pct), ...(bars ? { bars } : {}) } : undefined,
    };
  }

  const yahooSymbol = market.yahooSymbol || market.symbol;
  const { interval, range, aggregate4h } = getYahooQueryParams(tf);
  let chart = await fetchYahooChart(yahooSymbol, interval, range);
  if (tf === '1m' && chart.candles.length < 4) {
    chart = await fetchYahooChart(yahooSymbol, '5m', '5d');
  }
  const candles = (aggregate4h ? aggregateCandles4h(chart.candles) : chart.candles).slice(-48);
  const pct = chart.prevClose > 0 ? ((chart.price - chart.prevClose) / chart.prevClose) * 100 : 0;
  const bars = toSparkBars(candles.map((c) => c.close));
  return {
    candles,
    prevClose: chart.prevClose,
    quote: Number.isFinite(chart.price)
      ? { price: fmtPrice(chart.price), ...fmtChange(pct), ...(bars ? { bars } : {}) }
      : undefined,
  };
}

export async function fetchAllMarketQuotes(): Promise<Record<string, MarketQuote>> {
  const quotes: Record<string, MarketQuote> = {};

  const binancePromise = fetchBinanceTickers(BINANCE_BATCH_SYMBOLS)
    .then((tickers) => {
      for (const sym of ['BTCUSDT', 'ETHUSDT'] as const) {
        const t = tickers[sym];
        if (t && Number.isFinite(t.last)) {
          quotes[sym] = { price: fmtPrice(t.last), ...fmtChange(t.pct) };
        }
      }
      const b = tickers.BTCUSDT;
      const g = tickers.PAXGUSDT;
      if (b && g && g.last > 0 && g.prev24 > 0) {
        const ratio = b.last / g.last;
        const prevRatio = b.prev24 / g.prev24;
        const pct = ((ratio - prevRatio) / prevRatio) * 100;
        quotes.BTCXAU = { price: fmtPrice(ratio), ...fmtChange(pct) };
      }
      if (CRYPTO_INDEX_WEIGHTS.every((w) => tickers[w.symbol]?.last > 0)) {
        const lastMap = Object.fromEntries(CRYPTO_INDEX_WEIGHTS.map((w) => [w.symbol, tickers[w.symbol].last]));
        const prevMap = Object.fromEntries(CRYPTO_INDEX_WEIGHTS.map((w) => [w.symbol, tickers[w.symbol].prev24]));
        const idx = computeCryptoIndexValue(lastMap);
        const prevIdx = computeCryptoIndexValue(prevMap);
        const pct = prevIdx > 0 ? ((idx - prevIdx) / prevIdx) * 100 : 0;
        quotes.CRYPTOIDX = { price: fmtPrice(idx), ...fmtChange(pct) };
      }
    })
    .catch(() => {});

  const yahooMarkets = MARKETS.filter((m) => m.feedKind === 'yahoo' && m.yahooSymbol);
  const yahooPromise = Promise.allSettled(
    yahooMarkets.map(async (m) => {
      const chart = await fetchYahooChart(m.yahooSymbol!, '15m', '5d');
      if (!Number.isFinite(chart.price)) return;
      const pct = chart.prevClose > 0 ? ((chart.price - chart.prevClose) / chart.prevClose) * 100 : 0;
      const bars = toSparkBars(chart.candles.map((c) => c.close));
      quotes[m.symbol] = {
        price: fmtPrice(chart.price),
        ...fmtChange(pct),
        ...(bars ? { bars } : {}),
      };
    })
  );

  await Promise.all([binancePromise, yahooPromise]);
  return quotes;
}

export function subscribeBinanceMarket(
  market: Market,
  tf: string,
  prevCloseRef: { current?: number },
  callbacks: {
    onOpen: () => void;
    onCandle: (candle: Candle, quote: { price: string; change?: string; up?: boolean }) => void;
    onError: () => void;
  }
): () => void {
  const interval = toBinanceInterval(tf);
  let ws: WebSocket | undefined;
  let closed = false;

  try {
    if (market.feedKind === 'binance_spot') {
      ws = new WebSocket(`wss://stream.binance.com:9443/ws/${market.pair.toLowerCase()}@kline_${interval}`);
      ws.onopen = () => !closed && callbacks.onOpen();
      ws.onmessage = (e) => {
        if (closed) return;
        try {
          const k = JSON.parse(e.data).k;
          const candle: Candle = { time: +k.t, open: +k.o, high: +k.h, low: +k.l, close: +k.c };
          const prev = prevCloseRef.current;
          const pct = prev && prev > 0 ? ((candle.close - prev) / prev) * 100 : ((candle.close - candle.open) / candle.open) * 100;
          callbacks.onCandle(candle, {
            price: fmtPrice(candle.close),
            ...(prev ? fmtChange(pct) : {}),
          });
        } catch {}
      };
    } else if (market.feedKind === 'binance_ratio') {
      const latest: Record<string, Candle> = {};
      ws = new WebSocket(
        `wss://stream.binance.com:9443/stream?streams=btcusdt@kline_${interval}/paxgusdt@kline_${interval}`
      );
      ws.onopen = () => !closed && callbacks.onOpen();
      ws.onmessage = (e) => {
        if (closed) return;
        try {
          const msg = JSON.parse(e.data);
          const k = msg?.data?.k;
          if (!k?.s) return;
          latest[k.s] = { time: +k.t, open: +k.o, high: +k.h, low: +k.l, close: +k.c };
          const b = latest.BTCUSDT;
          const g = latest.PAXGUSDT;
          if (!b || !g || g.close <= 0 || g.open <= 0) return;
          const open = b.open / g.open;
          const close = b.close / g.close;
          const midG = (g.open + g.close) / 2 || g.close;
          const candle: Candle = {
            time: Math.max(b.time, g.time),
            open,
            high: Math.max(open, close, b.high / midG),
            low: Math.min(open, close, b.low / midG),
            close,
          };
          const prev = prevCloseRef.current;
          callbacks.onCandle(candle, {
            price: fmtPrice(candle.close),
            ...(prev && prev > 0 ? fmtChange(((candle.close - prev) / prev) * 100) : {}),
          });
        } catch {}
      };
    } else if (market.feedKind === 'binance_index') {
      const latest: Record<string, Candle> = {};
      const streams = CRYPTO_INDEX_WEIGHTS.map((w) => `${w.symbol.toLowerCase()}@kline_${interval}`).join('/');
      ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
      ws.onopen = () => !closed && callbacks.onOpen();
      ws.onmessage = (e) => {
        if (closed) return;
        try {
          const msg = JSON.parse(e.data);
          const k = msg?.data?.k;
          if (!k?.s) return;
          latest[k.s] = { time: +k.t, open: +k.o, high: +k.h, low: +k.l, close: +k.c };
          if (CRYPTO_INDEX_WEIGHTS.some((w) => !latest[w.symbol])) return;
          const open = 250 * CRYPTO_INDEX_WEIGHTS.reduce((a, w) => a + latest[w.symbol].open / w.ref, 0);
          const close = 250 * CRYPTO_INDEX_WEIGHTS.reduce((a, w) => a + latest[w.symbol].close / w.ref, 0);
          const rawHigh = 250 * CRYPTO_INDEX_WEIGHTS.reduce((a, w) => a + latest[w.symbol].high / w.ref, 0);
          const rawLow = 250 * CRYPTO_INDEX_WEIGHTS.reduce((a, w) => a + latest[w.symbol].low / w.ref, 0);
          const candle: Candle = {
            time: Math.max(...CRYPTO_INDEX_WEIGHTS.map((w) => latest[w.symbol].time)),
            open,
            high: Math.max(open, close, rawHigh),
            low: Math.min(open, close, rawLow),
            close,
          };
          const prev = prevCloseRef.current;
          callbacks.onCandle(candle, {
            price: fmtPrice(candle.close),
            ...(prev && prev > 0 ? fmtChange(((candle.close - prev) / prev) * 100) : {}),
          });
        } catch {}
      };
    }

    if (ws) {
      ws.onerror = () => !closed && callbacks.onError();
      ws.onclose = () => !closed && callbacks.onError();
    }
  } catch {
    callbacks.onError();
  }

  return () => {
    closed = true;
    ws?.close();
  };
}
