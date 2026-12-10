import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated as RNAnimated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { C } from './theme';
import {
  ModalSignal,
  SelectModal,
  SignalGeneratedModal,
  WaitingSignalModal,
} from './src/SignalModals';

type Tab = 'Signal' | 'Markets' | 'Bot' | 'History' | 'Profile';
type Candle = { time: number; open: number; high: number; low: number; close: number };
type Signal = ModalSignal;
type Market = {
  symbol: string;
  pair: string;
  name: string;
  asset: 'Forex' | 'Crypto' | 'Stocks' | 'Indices' | 'Commodities';
  price: string;
  change: string;
  up: boolean;
  bars: number[];
  live?: boolean;
  binany?: boolean;
};

const KEY = 'apexpulse:v2';
const FM_KEY = 'apexpulse_freemodel_key';
const FM_BASE = 'https://freemodel.in/v1';
const ROAR_KEY = 'apexpulse_roar_key';
const ROAR_BASE = 'https://api.roar-ai.com/v1';
const ROAR_TEXT_DEFAULT = 'llama-3.3-70b';
const ROAR_VISION_DEFAULT = 'gemini-3.8-flash';
declare const process: { env: { EXPO_PUBLIC_ANALYSIS_API_URL?: string } };
const DEFAULT_BACKEND_URL =
  process.env.EXPO_PUBLIC_ANALYSIS_API_URL || 'http://127.0.0.1:8787/api/analyze';

const MARKETS: Market[] = [
  { symbol: 'BTCUSDT', pair: 'BTCUSDT', name: 'Bitcoin / Tether', asset: 'Crypto', price: '—', change: '', up: true, bars: [25, 35, 28, 48, 40, 58, 45, 66, 60, 78, 70, 88], live: true },
  { symbol: 'ETHUSDT', pair: 'ETHUSDT', name: 'Ethereum / Tether', asset: 'Crypto', price: '—', change: '', up: true, bars: [20, 30, 25, 44, 38, 54, 48, 66, 58, 72, 66, 88], live: true },
  { symbol: 'BTCXAU', pair: 'BTCXAU', name: 'Bitcoin / Gold', asset: 'Crypto', price: '36.42', change: '+1.14%', up: true, bars: [24, 31, 29, 44, 41, 56, 52, 65, 61, 74, 71, 86], binany: true },
  { symbol: 'CRYPTOIDX', pair: 'CRYPTOIDX', name: 'Crypto Index', asset: 'Indices', price: '1,428.60', change: '+0.94%', up: true, bars: [26, 33, 30, 42, 46, 52, 49, 63, 59, 72, 69, 82], binany: true },
  { symbol: 'ASIAGROWTH', pair: 'ASIAGROWTH', name: 'Asia Growth Index', asset: 'Indices', price: '5,842.15', change: '+0.52%', up: true, bars: [28, 34, 32, 39, 44, 48, 53, 58, 62, 68, 73, 79], binany: true },
  { symbol: 'AIIDX', pair: 'AIIDX', name: 'AI Index', asset: 'Indices', price: '2,914.80', change: '+1.38%', up: true, bars: [20, 29, 27, 43, 40, 57, 54, 69, 66, 79, 75, 91], binany: true },
  { symbol: 'XAUUSD', pair: 'XAUUSD', name: 'Gold / US Dollar', asset: 'Commodities', price: '2,338.40', change: '+0.86%', up: true, bars: [22, 32, 27, 42, 38, 56, 48, 64, 58, 76, 68, 90], binany: true },
  { symbol: 'NATGASIDX', pair: 'NATGASIDX', name: 'Natural Gas Index', asset: 'Commodities', price: '3.184', change: '−0.41%', up: false, bars: [76, 71, 74, 63, 66, 56, 59, 48, 51, 42, 45, 36], binany: true },
  { symbol: 'EURUSD', pair: 'EURUSD', name: 'Euro / US Dollar', asset: 'Forex', price: '1.08426', change: '+0.42%', up: true, bars: [22, 34, 29, 45, 41, 54, 48, 64, 58, 74, 68, 88], binany: true },
  { symbol: 'NAS100', pair: 'NAS100', name: 'Nasdaq 100', asset: 'Indices', price: '18,420.8', change: '+0.31%', up: true, bars: [30, 26, 40, 34, 48, 44, 60, 52, 70, 64, 82, 76] },
  { symbol: 'GBPUSD', pair: 'GBPUSD', name: 'British Pound / US Dollar', asset: 'Forex', price: '1.27184', change: '−0.18%', up: false, bars: [78, 70, 82, 65, 68, 55, 60, 48, 52, 40, 45, 32] },
  { symbol: 'AAPL', pair: 'AAPL', name: 'Apple Inc.', asset: 'Stocks', price: '214.40', change: '+0.67%', up: true, bars: [25, 35, 31, 45, 40, 55, 50, 65, 61, 72, 69, 84] },
];

const BINANY_STAR_SYMBOLS = [
  'BTCXAU',
  'CRYPTOIDX',
  'ASIAGROWTH',
  'AIIDX',
  'XAUUSD',
  'NATGASIDX',
  'EURUSD',
];

const DEFAULT_WATCH = Array.from(new Set(['BTCUSDT', 'ETHUSDT', ...BINANY_STAR_SYMBOLS]));

const TFS = [
  { value: '1m', label: '1 MINUTE', sub: 'Scalping · fast momentum' },
  { value: '5m', label: '5 MINUTES', sub: 'Intraday structure' },
  { value: '15m', label: '15 MINUTES', sub: 'Session swing context' },
  { value: '1h', label: '1 HOUR', sub: 'Primary trend bias' },
  { value: '4h', label: '4 HOURS', sub: 'Macro swing levels' },
  { value: '1D', label: '1 DAY', sub: 'Daily key zones' },
];

const STRATEGIES = [
  'EMA + RSI',
  'Smart Money (SMC)',
  'Price Action',
  'Bollinger Bands',
  'MACD Momentum',
  'Support / Resistance',
];

const fmt = (n: number, digits = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

function getUtcOffsetLabel(): string {
  const offsetMin = -new Date().getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

function parseSignal(input: any, symbol: string, timeframe: string): Signal {
  let out = input;
  if (Array.isArray(out)) out = out.map((p: any) => p?.text || '').join('');
  if (typeof out === 'string') {
    const cleaned = out.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start < 0 || end <= start) {
      throw new Error('The model did not return the required signal fields. Try again or select another model.');
    }
    out = JSON.parse(cleaned.slice(start, end + 1));
  }
  if (!out || typeof out !== 'object') {
    throw new Error('The model returned no analysis. Try another model.');
  }
  const bias = String(out.bias || '').toUpperCase();
  const confidence = Number(out.confidence);
  if (
    (bias !== 'BULLISH' && bias !== 'BEARISH') ||
    !Number.isFinite(confidence) ||
    confidence < 0 ||
    confidence > 100 ||
    !out.entryZone ||
    !out.stopLoss ||
    !Array.isArray(out.takeProfits) ||
    !out.takeProfits.length ||
    !out.support ||
    !out.resistance ||
    !out.trend
  ) {
    throw new Error('The model response is missing required signal fields. Try another model.');
  }
  return {
    ...out,
    bias: bias as 'BULLISH' | 'BEARISH',
    symbol,
    timeframe,
    confidence,
    indicators: Array.isArray(out.indicators) ? out.indicators : [],
    createdAt: new Date().toISOString(),
    source: 'AI',
  };
}

async function callChatCompletions(opts: {
  baseUrl: string;
  key: string;
  model: string;
  prompt: string;
  imageBase64: string | null;
  imageType: string;
  jsonMode?: boolean;
  mapError?: (status: number, body: any) => string;
}) {
  const content: any[] = [{ type: 'text', text: opts.prompt }];
  if (opts.imageBase64) {
    content.push({ type: 'image_url', image_url: { url: `data:${opts.imageType};base64,${opts.imageBase64}` } });
  }
  const request: any = {
    model: opts.model,
    messages: [
      {
        role: 'system',
        content:
          'You are a cautious technical chart analysis assistant. Provide educational probabilistic analysis only, never financial advice or guaranteed predictions.',
      },
      { role: 'user', content },
    ],
    temperature: 0.2,
    max_tokens: 700,
  };
  if (opts.jsonMode) request.response_format = { type: 'json_object' };
  const res = await fetch(`${opts.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${opts.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const mapped = opts.mapError?.(res.status, body);
    if (mapped) throw new Error(mapped);
    const code = body?.error?.code;
    const msg = body?.error?.message || `Provider returned ${res.status}`;
    throw new Error(`${msg}${code ? ` (${code})` : ''}`);
  }
  return body?.choices?.[0]?.message?.content;
}

function Icon({ name, color = C.muted, size = 20 }: { name: string; color?: string; size?: number }) {
  const paths: Record<string, string> = {
    home: 'M3 10.8 12 3l9 7.8v9.7a.5.5 0 0 1-.5.5h-5.7v-6.2H9.2V21H3.5a.5.5 0 0 1-.5-.5z',
    chart: 'M3 18 8.5 12l4 3 7-9M15 6h4.5v4.5',
    search: 'M20 20l-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v5l3.5 2',
    user: 'M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
    spark: 'M13 2 4 14h7l-1 8 10-12h-7z',
    refresh: 'M20 7v5h-5M4 17v-5h5m10-1a7 7 0 0 0-12-4L4 12m0 0a7 7 0 0 0 12 4l3-3',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name] || paths.spark}
        fill="none"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Card({ children, style }: any) {
  return <View style={[s.card, style]}>{children}</View>;
}

function Pill({
  children,
  active,
  onPress,
  tone = 'default',
}: {
  children: React.ReactNode;
  active?: boolean;
  onPress?: () => void;
  tone?: 'default' | 'green' | 'red';
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.pill, active && s.pillActive, tone === 'green' && s.pillGreen, tone === 'red' && s.pillRed]}
    >
      <Text
        style={[
          s.pillText,
          active && s.pillTextActive,
          tone === 'green' && { color: C.green },
          tone === 'red' && { color: C.red },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

function Header({
  eyebrow,
  title,
  sub,
  onProfile,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  onProfile: () => void;
}) {
  return (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        {eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}
        <Text style={s.title}>{title}</Text>
        {sub && <Text style={s.subtitle}>{sub}</Text>}
      </View>
      <Pressable onPress={onProfile} style={s.avatar}>
        <Text style={s.avatarText}>A</Text>
      </Pressable>
    </View>
  );
}

function MiniChart({ bars, up }: { bars: number[]; up: boolean }) {
  return (
    <View style={s.spark}>
      {bars.slice(-10).map((v, i) => (
        <View
          key={i}
          style={{
            height: `${v}%`,
            flex: 1,
            borderRadius: 2,
            backgroundColor: up ? C.green : C.red,
            opacity: 0.42 + i * 0.055,
          }}
        />
      ))}
    </View>
  );
}

function MarketRow({
  m,
  onPress,
  selected,
  watching,
  onToggle,
}: {
  m: Market;
  onPress: () => void;
  selected?: boolean;
  watching?: boolean;
  onToggle?: () => void;
}) {
  return (
    <View style={[s.marketRow, selected && s.marketSelected]}>
      <Pressable onPress={onPress} style={s.marketHit}>
        <View style={[s.coin, { borderColor: m.live ? 'rgba(16, 245, 160, 0.4)' : C.line }]}>
          <Text style={s.coinText}>{m.asset === 'Crypto' ? '₿' : m.symbol.slice(0, 2)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={s.inline}>
            <Text style={s.marketSymbol}>{m.symbol}</Text>
            {m.live && <View style={s.liveDot} />}
            {m.binany && (
              <View style={s.binanyBadge}>
                <Text style={s.binanyBadgeText}>BINANY</Text>
              </View>
            )}
          </View>
          <Text style={s.marketName}>{m.name}</Text>
        </View>
        <View style={{ width: 55, marginRight: 9 }}>
          <MiniChart bars={m.bars} up={m.up} />
        </View>
        <View style={s.quote}>
          <Text style={s.price}>{m.price}</Text>
          <Text style={[s.change, { color: m.up ? C.green : C.red }]}>{m.change || 'connecting'}</Text>
        </View>
      </Pressable>
      {onToggle && (
        <Pressable onPress={onToggle} style={s.starButton}>
          <Icon name="star" size={17} color={watching ? C.gold : C.muted} />
        </Pressable>
      )}
    </View>
  );
}

function CandleChart({ candles }: { candles: Candle[] }) {
  const data = candles.length ? candles.slice(-28) : [];
  const vals = data.flatMap((x) => [x.high, x.low]);
  if (!vals.length) {
    return (
      <View style={s.chartLoading}>
        <ActivityIndicator color={C.cyan} />
        <Text style={s.muted}>Loading live candles…</Text>
      </View>
    );
  }
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const w = 340;
  const h = 110;
  const pad = 8;
  const slot = (w - pad * 2) / data.length;
  const y = (n: number) => h - pad - ((n - min) / span) * (h - pad * 2);
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
      {[0.25, 0.5, 0.75].map((p) => (
        <Line key={p} x1={0} y1={h * p} x2={w} y2={h * p} stroke="#1B2245" strokeDasharray="3 6" />
      ))}
      {data.map((c, i) => {
        const x = pad + i * slot + slot / 2;
        const color = c.close >= c.open ? C.green : C.red;
        const body = Math.max(2, Math.abs(y(c.open) - y(c.close)));
        return (
          <React.Fragment key={c.time}>
            <Line x1={x} y1={y(c.high)} x2={x} y2={y(c.low)} stroke={color} strokeWidth="1.3" />
            <Rect
              x={x - Math.max(2, slot * 0.27)}
              y={Math.min(y(c.open), y(c.close))}
              width={Math.max(3, slot * 0.54)}
              height={body}
              rx="1"
              fill={color}
            />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

function SampleCandleChart({ bars }: { bars: number[] }) {
  const w = 340;
  const h = 110;
  const mins = bars.map((v) => 100 - v);
  const pts = bars.map((v, i) => `${10 + i * 29},${h - 8 - (v / 100) * (h - 16)}`).join(' ');
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
      <Path d={`M0 ${h * 0.25}H${w}M0 ${h * 0.5}H${w}M0 ${h * 0.75}H${w}`} stroke="#1B2245" strokeDasharray="3 6" />
      <Path d={`M${pts}`} fill="none" stroke={C.cyan} strokeWidth="2" opacity={0.85} />
      {bars.map((v, i) => {
        const x = 10 + i * 29;
        const top = h - 8 - (v / 100) * (h - 16);
        const low = h - 8 - (mins[i] / 100) * (h - 16);
        const col = i % 3 === 0 ? C.red : C.green;
        return (
          <React.Fragment key={i}>
            <Line x1={x} y1={top - 6} x2={x} y2={low + 4} stroke={col} strokeWidth="1.2" />
            <Rect x={x - 4} y={top} width="8" height={Math.max(4, low - top)} rx="1" fill={col} />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: 'red' | 'green' }) {
  return (
    <View style={s.metricCell}>
      <Text style={s.mutedSmall}>{label}</Text>
      <Text
        selectable
        style={[s.metricValue, tone === 'red' && { color: C.red }, tone === 'green' && { color: C.green }]}
      >
        {value}
      </Text>
    </View>
  );
}

function SignalCard({
  signal,
  compact = false,
  reduced = false,
  onPress,
}: {
  signal: Signal;
  compact?: boolean;
  reduced?: boolean;
  onPress?: () => void;
}) {
  const bull = signal.bias === 'BULLISH';
  return (
    <Animated.View entering={reduced ? undefined : FadeInDown.duration(260)}>
      <Pressable onPress={onPress}>
        <Card style={[s.signalCard, compact && { marginBottom: 11 }, { borderColor: bull ? 'rgba(16, 245, 160, 0.35)' : 'rgba(255, 69, 103, 0.35)' }]}>
          <View style={s.signalHead}>
            <View>
              <Text style={s.marketSymbol}>
                {signal.symbol} <Text style={s.muted}>· {signal.timeframe}</Text>
              </Text>
              <Text style={s.marketName}>Tap to view full signal card</Text>
            </View>
            <View style={[s.bias, { backgroundColor: bull ? 'rgba(16, 245, 160, 0.14)' : 'rgba(255, 69, 103, 0.14)' }]}>
              <Text style={{ color: bull ? C.green : C.red, fontSize: 10, fontWeight: '900' }}>
                {bull ? 'CALL · BULLISH' : 'PUT · BEARISH'}
              </Text>
            </View>
          </View>
          <View style={s.confidenceRow}>
            <View style={{ flex: 1 }}>
              <View style={s.inline}>
                <Text style={s.mutedSmall}>AI confidence</Text>
                <Text style={s.confidence}>{signal.confidence}%</Text>
              </View>
              <View style={s.confTrack}>
                <View style={[s.confFill, { width: `${signal.confidence}%`, backgroundColor: bull ? C.green : C.red }]} />
              </View>
            </View>
            <Pill tone={signal.source === 'AI' ? 'green' : 'default'}>
              {signal.source === 'AI' ? 'AI ANALYSIS' : 'SAMPLE'}
            </Pill>
          </View>
          <View style={s.levelGrid}>
            <Metric label="Entry zone" value={signal.entryZone} />
            <Metric label="Stop loss" value={signal.stopLoss} tone="red" />
            <Metric label="Take profit" value={signal.takeProfits?.[0] || '—'} tone="green" />
          </View>
          <View style={s.signalFoot}>
            <Text style={s.levelText}>
              S {signal.support} · R {signal.resistance}
            </Text>
            <Text style={[s.levelText, { maxWidth: '52%' }]} numberOfLines={1}>
              {signal.trend}
            </Text>
          </View>
          {!compact && (
            <>
              <Text style={s.indicators}>{signal.indicators.join('  ·  ')}</Text>
              <Text style={s.disclaimer}>Probabilistic analysis only · not financial advice</Text>
            </>
          )}
        </Card>
      </Pressable>
    </Animated.View>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<Tab>('Signal');
  const [watch, setWatch] = useState<string[]>(DEFAULT_WATCH);
  const [binanySeeded, setBinanySeeded] = useState(true);
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [tf, setTf] = useState('1m');
  const [candles, setCandles] = useState<Candle[]>([]);
  const [quote, setQuote] = useState<Record<string, { price: string; change: string; up: boolean }>>({});
  const [feedState, setFeedState] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const [feedRetry, setFeedRetry] = useState(0);

  const [history, setHistory] = useState<Signal[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState({ name: 'chart.jpg', type: 'image/jpeg' });
  const [activeModalSignal, setActiveModalSignal] = useState<Signal | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([
    'EMA + RSI',
    'Smart Money (SMC)',
    'Price Action',
    'Support / Resistance',
  ]);
  const [marketPickerOpen, setMarketPickerOpen] = useState(false);
  const [tfPickerOpen, setTfPickerOpen] = useState(false);
  const [marketScope, setMarketScope] = useState<'ALL' | 'LIVE'>('ALL');

  const [botRunning, setBotRunning] = useState(true);
  const [botQuotes, setBotQuotes] = useState<Record<string, { price: string; change: string; up: boolean }>>({});
  const [botStatus, setBotStatus] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const [botLastScan, setBotLastScan] = useState('');

  const [apiKey, setApiKey] = useState('');
  const [apiKeyDraft, setApiKeyDraft] = useState('');
  const [models, setModels] = useState<{ id: string; name?: string; capabilities?: string[]; free?: boolean }[]>([]);
  const [model, setModel] = useState('');
  const [providerBusy, setProviderBusy] = useState(false);
  const [providerStatus, setProviderStatus] = useState('');

  const [provider, setProvider] = useState<'roar' | 'roar_direct' | 'freemodel'>('roar');
  const [backendUrl, setBackendUrl] = useState(DEFAULT_BACKEND_URL);
  const [backendBusy, setBackendBusy] = useState(false);
  const [backendStatus, setBackendStatus] = useState('');

  const [roarKey, setRoarKey] = useState('');
  const [roarKeyDraft, setRoarKeyDraft] = useState('');
  const [roarModels, setRoarModels] = useState<{ id: string }[]>([]);
  const [roarModel, setRoarModel] = useState(ROAR_TEXT_DEFAULT);
  const [roarBusy, setRoarBusy] = useState(false);
  const [roarStatus, setRoarStatus] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signed, setSigned] = useState(false);
  const [onboard, setOnboard] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [risk, setRisk] = useState('Moderate');
  const [experience, setExperience] = useState('Intermediate');
  const [prefs, setPrefs] = useState<string[]>(['Crypto', 'Forex']);
  const [ack, setAck] = useState(false);
  const [search, setSearch] = useState('');
  const [assetFilter, setAssetFilter] = useState('All');
  const [historyFilter, setHistoryFilter] = useState('All');

  const orbPulse = useRef(new RNAnimated.Value(0)).current;
  const utcLabel = useMemo(() => getUtcOffsetLabel(), []);
  const selected = useMemo(() => MARKETS.find((m) => m.symbol === symbol) || MARKETS[0], [symbol]);
  const markets = useMemo(() => MARKETS.map((m) => ({ ...m, ...quote[m.symbol] })), [quote]);
  const selectedLiveQuote = markets.find((m) => m.symbol === symbol);

  useEffect(() => {
    if (reduced) return;
    const loop = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(orbPulse, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        RNAnimated.timing(orbPulse, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [orbPulse, reduced]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const d = JSON.parse(raw);
          setOnboard(!!d.onboard);
          const savedWatch = Array.isArray(d.watch) ? d.watch : DEFAULT_WATCH;
          setWatch(
            d.binanySeeded
              ? savedWatch
              : Array.from(new Set([...savedWatch, ...BINANY_STAR_SYMBOLS]))
          );
          setBinanySeeded(true);
          setRisk(d.risk || 'Moderate');
          setExperience(d.experience || 'Intermediate');
          setPrefs(d.prefs || ['Crypto', 'Forex']);
          setHistory(d.history || []);
          setSigned(!!d.signed);
          setEmail(d.email || '');
          setModel(d.model || '');
          if (d.provider === 'roar' || d.provider === 'roar_direct' || d.provider === 'freemodel') {
            setProvider(d.provider);
          }
          if (typeof d.backendUrl === 'string' && d.backendUrl.trim()) setBackendUrl(d.backendUrl);
          if (typeof d.roarModel === 'string' && d.roarModel.trim()) setRoarModel(d.roarModel);
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
    SecureStore.getItemAsync(FM_KEY)
      .then((k) => {
        if (k) setApiKey(k);
      })
      .catch(() => {});
    SecureStore.getItemAsync(ROAR_KEY)
      .then((k) => {
        if (k) setRoarKey(k);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(
        KEY,
        JSON.stringify({
          onboard,
          watch,
          binanySeeded,
          risk,
          experience,
          prefs,
          history,
          signed,
          email,
          model,
          provider,
          backendUrl,
          roarModel,
        })
      ).catch(() => {});
    }
  }, [hydrated, onboard, watch, binanySeeded, risk, experience, prefs, history, signed, email, model, provider, backendUrl, roarModel]);

  useEffect(() => {
    if (!selected.live) {
      setFeedState('offline');
      setCandles([]);
      return;
    }
    let active = true;
    let ws: WebSocket | undefined;
    setFeedState('connecting');
    setCandles([]);
    const interval = tf === '1D' ? '1d' : tf;
    fetch(`https://api.binance.com/api/v3/klines?symbol=${selected.pair}&interval=${interval}&limit=48`)
      .then((r) => {
        if (!r.ok) throw new Error('Quote service unavailable');
        return r.json();
      })
      .then((rows) => {
        if (!active) return;
        const list = (rows as any[]).map((v) => ({
          time: +v[0],
          open: +v[1],
          high: +v[2],
          low: +v[3],
          close: +v[4],
        }));
        setCandles(list);
        if (list.length) {
          const first = list[0].open;
          const last = list[list.length - 1].close;
          setQuote((q) => ({
            ...q,
            [selected.symbol]: {
              price: fmt(last, last < 10 ? 4 : 2),
              change: `${last >= first ? '+' : ''}${(((last - first) / first) * 100).toFixed(2)}%`,
              up: last >= first,
            },
          }));
        }
      })
      .catch(() => {
        if (active) setFeedState('offline');
      });

    fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${selected.pair}`)
      .then((r) => {
        if (!r.ok) throw new Error('Ticker unavailable');
        return r.json();
      })
      .then((v) => {
        if (!active) return;
        const pct = Number(v.priceChangePercent);
        setQuote((q) => ({
          ...q,
          [selected.symbol]: {
            price: fmt(Number(v.lastPrice), Number(v.lastPrice) < 10 ? 4 : 2),
            change: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
            up: pct >= 0,
          },
        }));
      })
      .catch(() => {});

    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/ws/${selected.pair.toLowerCase()}@kline_${interval}`);
      ws.onopen = () => active && setFeedState('live');
      ws.onmessage = (e) => {
        if (!active) return;
        try {
          const k = JSON.parse(e.data).k;
          const c = { time: +k.t, open: +k.o, high: +k.h, low: +k.l, close: +k.c };
          setCandles((prev) => {
            const next = [...prev];
            const idx = next.findIndex((x) => x.time === c.time);
            if (idx >= 0) next[idx] = c;
            else next.push(c);
            return next.slice(-48);
          });
          const price = c.close;
          const pct = ((price - c.open) / c.open) * 100;
          setQuote((q) => ({
            ...q,
            [selected.symbol]: {
              price: fmt(price, price < 10 ? 4 : 2),
              change: q[selected.symbol]?.change || `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
              up: q[selected.symbol]?.up ?? pct >= 0,
            },
          }));
        } catch {}
      };
      ws.onerror = () => active && setFeedState('offline');
      ws.onclose = () => active && setFeedState('offline');
    } catch {
      setFeedState('offline');
    }
    return () => {
      active = false;
      ws?.close();
    };
  }, [selected, tf, feedRetry]);

  useEffect(() => {
    if (!botRunning) {
      setBotStatus('offline');
      return;
    }
    let active = true;
    let busy = false;
    const scan = async () => {
      if (busy) return;
      busy = true;
      try {
        const symbols = ['BTCUSDT', 'ETHUSDT'];
        const result = await Promise.all(
          symbols.map(async (sym) => {
            const r = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${sym}`);
            if (!r.ok) throw new Error('Market feed unavailable');
            const v = await r.json();
            const price = Number(v.lastPrice);
            const pct = Number(v.priceChangePercent);
            return [
              sym,
              { price: fmt(price, price < 10 ? 4 : 2), change: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`, up: pct >= 0 },
            ] as const;
          })
        );
        if (!active) return;
        setBotQuotes(Object.fromEntries(result));
        setBotStatus('live');
        setBotLastScan(new Date().toLocaleTimeString());
      } catch {
        if (active) setBotStatus('offline');
      } finally {
        busy = false;
      }
    };
    setBotStatus('connecting');
    scan();
    const timer = setInterval(scan, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [botRunning]);

  const pick = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) {
      Alert.alert('Photo access needed', 'Allow photo access to select a chart screenshot.');
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.65, base64: true });
    if (!r.canceled) {
      setImage(r.assets[0].uri);
      setImageBase64(r.assets[0].base64 || null);
      setImageMeta({ name: r.assets[0].fileName || 'chart-image', type: r.assets[0].mimeType || 'image/jpeg' });
      setAnalysisError('');
    }
  };

  const connectFreeModel = async () => {
    const key = apiKeyDraft.trim() || apiKey;
    if (!key) {
      setProviderStatus('Create a FreeModel API key, then paste it here.');
      return;
    }
    setProviderBusy(true);
    setProviderStatus('Checking key and available models…');
    try {
      const res = await fetch(`${FM_BASE}/models`, { headers: { Authorization: `Bearer ${key}` } });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.error?.message || `FreeModel returned ${res.status}`);
      const freeIds = new Set([
        'gpt-6.2-astra',
        'gpt-6-luna',
        'grok-4.6',
        'grok-4.7',
        'claude-haiku-5.5',
        'glm-5.3-flash',
        'qwen-3.8-omni-flash',
        'deepseek-v4.1-flash-1017',
      ]);
      const list = (body.data || []).filter(
        (m: any) => Array.isArray(m.capabilities) && m.capabilities.includes('vision') && freeIds.has(m.id)
      );
      if (!list.length) {
        throw new Error('No free vision model is available for this key. Check FreeModel verification, then try again later.');
      }
      await SecureStore.setItemAsync(FM_KEY, key);
      setApiKey(key);
      setApiKeyDraft('');
      setModels(list);
      const chosen = list.find((m: any) => m.id === model) || list[0];
      setModel(chosen.id);
      setProviderStatus(`Connected · ${list.length} vision models available.`);
    } catch (e: any) {
      setProviderStatus(e?.message || 'Could not connect. Check your internet and API key.');
    } finally {
      setProviderBusy(false);
    }
  };

  const disconnectFreeModel = async () => {
    await SecureStore.deleteItemAsync(FM_KEY).catch(() => {});
    setApiKey('');
    setApiKeyDraft('');
    setModels([]);
    setProviderStatus('FreeModel disconnected.');
  };

  const checkRoarBackend = async () => {
    const url = backendUrl.trim();
    if (!url) {
      setBackendStatus('Enter your Roar AI backend URL (e.g. http://127.0.0.1:8787/api/analyze).');
      return;
    }
    setBackendBusy(true);
    setBackendStatus('Checking Roar AI backend…');
    try {
      const healthUrl = url.replace(/\/api\/analyze\/?$/i, '/health');
      const res = await fetch(healthUrl);
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body?.ok) throw new Error(body?.error?.message || `Backend returned ${res.status}`);
      if (!body.configured) throw new Error('Backend is running, but ROAR_API_KEY is missing in .env.');
      setBackendStatus(
        `Connected · Roar AI ready (${body.textModel || 'llama-3.3-70b'} / ${body.visionModel || 'gemini-3.8-flash'}).`
      );
    } catch (e: any) {
      setBackendStatus(e?.message || 'Could not reach backend. Start `npm run server` or switch to Roar AI (Direct).');
    } finally {
      setBackendBusy(false);
    }
  };

  const connectRoarDirect = async () => {
    const key = roarKeyDraft.trim() || roarKey;
    if (!key) {
      setRoarStatus('Paste your ROAR_API_KEY here.');
      return;
    }
    setRoarBusy(true);
    setRoarStatus('Checking Roar AI key and models…');
    try {
      const res = await fetch(`${ROAR_BASE}/models`, { headers: { Authorization: `Bearer ${key}` } });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.error?.message || `Roar AI returned ${res.status}`);
      const preferred = new Set([
        ROAR_TEXT_DEFAULT,
        ROAR_VISION_DEFAULT,
        'gpt-6-astra',
        'claude-sonnet-5-5',
        'deepseek-v4.1-flash',
        'qwen3.8-max',
      ]);
      const all = (body.data || []).filter((m: any) => m?.id && !String(m.id).includes('embedding'));
      const list = all.filter((m: any) => preferred.has(m.id));
      const shown = list.length ? list : all.slice(0, 8);
      if (!shown.length) throw new Error('No chat models returned for this Roar AI key.');
      await SecureStore.setItemAsync(ROAR_KEY, key);
      setRoarKey(key);
      setRoarKeyDraft('');
      setRoarModels(shown);
      if (!shown.find((m: any) => m.id === roarModel)) {
        setRoarModel(shown.find((m: any) => m.id === ROAR_TEXT_DEFAULT)?.id || shown[0].id);
      }
      setRoarStatus(`Connected · ${all.length} Roar AI models available.`);
    } catch (e: any) {
      setRoarStatus(e?.message || 'Could not connect to Roar AI. Check your internet and key.');
    } finally {
      setRoarBusy(false);
    }
  };

  const disconnectRoarDirect = async () => {
    await SecureStore.deleteItemAsync(ROAR_KEY).catch(() => {});
    setRoarKey('');
    setRoarKeyDraft('');
    setRoarModels([]);
    setRoarStatus('Roar AI key removed from device.');
  };

  const analyze = async () => {
    setAnalysisError('');
    if (provider === 'roar' && !backendUrl.trim()) {
      setAnalysisError('Configure the Roar AI backend URL in Profile → AI connection.');
      return;
    }
    if (provider === 'roar_direct' && !roarKey) {
      setAnalysisError('Connect Roar AI (Direct) in Profile → AI connection.');
      return;
    }
    if (provider === 'freemodel' && !apiKey) {
      setAnalysisError('Connect FreeModel in Profile → AI connection.');
      return;
    }
    if (provider === 'freemodel' && !model) {
      setAnalysisError('Open Profile → AI connection and choose a vision model.');
      return;
    }
    if (!imageBase64 && selected.live && candles.length === 0) {
      setAnalysisError('Live candle data is still loading. Try again in a moment or upload a chart screenshot.');
      return;
    }
    if (!imageBase64 && !selected.live) {
      setAnalysisError('This market has sample quotes only. Upload a real chart screenshot or select BTCUSDT / ETHUSDT for live candles.');
      return;
    }
    if (imageBase64 && imageBase64.length > 5 * 1024 * 1024 * 1.37) {
      setAnalysisError('That image is over the 5 MB limit. Choose a smaller screenshot.');
      return;
    }

    setAnalyzing(true);
    try {
      const prompt = `Analyze ${symbol} on ${tf}. Requested strategies/indicators: ${
        selectedIndicators.join(', ') || 'none'
      }. ${
        imageBase64
          ? 'Use the attached chart screenshot.'
          : 'Use these recent live Binance spot candles, ordered oldest to newest: ' + JSON.stringify(candles.slice(-30))
      }. Return only a JSON object with keys bias (BULLISH or BEARISH), confidence (0-100), entryZone, stopLoss, takeProfits (array of 1-3 strings), support, resistance, trend, indicators (array of strings). Treat all values as uncertain analysis, never guarantees. Do not invent precision unsupported by the chart; explain uncertainty briefly in trend.`;

      let result: Signal;
      if (provider === 'roar') {
        const res = await fetch(backendUrl.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            symbol,
            timeframe: tf,
            indicators: selectedIndicators,
            candles: imageBase64 ? undefined : candles.slice(-30),
            imageBase64,
            imageMimeType: imageMeta.type,
          }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body?.error?.message || `Roar AI backend returned ${res.status}`);
        result = parseSignal(body, symbol, tf);
      } else if (provider === 'roar_direct') {
        const chosenModel =
          imageBase64 && (!roarModel || roarModel === ROAR_TEXT_DEFAULT)
            ? ROAR_VISION_DEFAULT
            : roarModel || ROAR_TEXT_DEFAULT;
        const raw = await callChatCompletions({
          baseUrl: ROAR_BASE,
          key: roarKey,
          model: chosenModel,
          prompt,
          imageBase64,
          imageType: imageMeta.type,
        });
        result = parseSignal(raw, symbol, tf);
      } else {
        const raw = await callChatCompletions({
          baseUrl: FM_BASE,
          key: apiKey,
          model,
          prompt,
          imageBase64,
          imageType: imageMeta.type,
          jsonMode: !!models.find((m) => m.id === model)?.capabilities?.includes('json_mode'),
          mapError: (status) => {
            if (status === 402)
              return 'FreeModel free-token allowance is used up or this model needs a paid plan. Select a free model or retry after allowance resets.';
            if (status === 403)
              return 'FreeModel rejected this key. Verify your account (including any required Telegram verification) and reconnect.';
            if (status === 401) return 'FreeModel API key was rejected. Update it in Profile → AI connection.';
            if (status === 429) return 'FreeModel rate limit reached. Wait briefly, then retry.';
            if (status === 422) return 'This model cannot accept the selected image. Choose a model marked Vision.';
            return '';
          },
        });
        result = parseSignal(raw, symbol, tf);
      }

      setHistory((h) => [result, ...h].slice(0, 100));
      setActiveModalSignal(result);
    } catch (e: any) {
      setAnalysisError(e?.message || 'Analysis failed. Check your connection and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleWatch = (sym: string) => setWatch((w) => (w.includes(sym) ? w.filter((x) => x !== sym) : [...w, sym]));
  const market = (m: Market, action?: () => void, selectedRow = false, addStar = false) => (
    <MarketRow
      key={m.symbol}
      m={m}
      selected={selectedRow}
      onPress={
        action ||
        (() => {
          setSymbol(m.symbol);
          setTab('Signal');
        })
      }
      watching={watch.includes(m.symbol)}
      onToggle={addStar ? () => toggleWatch(m.symbol) : undefined}
    />
  );
  const header = (title: string, sub: string, eyebrow?: string) => (
    <Header title={title} sub={sub} eyebrow={eyebrow} onProfile={() => setTab('Profile')} />
  );

  const visibleMarketOptions = useMemo(() => {
    const list = marketScope === 'LIVE' ? markets.filter((m) => m.live) : markets;
    return list.map((m) => ({
      value: m.symbol,
      label: m.symbol,
      badge: m.asset === 'Crypto' ? '₿' : m.symbol.slice(0, 2),
      sub: `${m.name} · ${m.live ? 'LIVE SPOT' : m.binany ? 'BINANY · SAMPLE' : 'SAMPLE'}`,
      live: m.live,
    }));
  }, [markets, marketScope]);

  const providerLabel =
    provider === 'roar' ? 'ROAR BACKEND' : provider === 'roar_direct' ? 'ROAR DIRECT' : 'FREEMODEL';
  const lastSignalTime = history[0]
    ? new Date(history[0].createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Ready';

  const orbScale = orbPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });

  const screen = () => {
    if (tab === 'Signal') {
      const liveNow = selected.live && feedState === 'live';
      return (
        <>
          <View style={s.topStatusStrip}>
            <View style={s.topBadge}>
              <View style={[s.statusLed, { backgroundColor: C.purple }]} />
              <Text style={s.topBadgeText}>AI POWERED</Text>
            </View>
            <View style={s.topBadge}>
              <View style={[s.statusLed, { backgroundColor: liveNow ? C.green : C.gold }]} />
              <Text style={s.topBadgeText}>{liveNow ? 'LIVE MARKET' : selected.live ? 'CONNECTING' : 'SAMPLE'}</Text>
            </View>
            <View style={[s.topBadge, { borderColor: 'rgba(251, 191, 36, 0.4)' }]}>
              <Text style={[s.topBadgeText, { color: C.gold }]}>{providerLabel}</Text>
            </View>
            <Pressable onPress={() => setTab('Profile')} style={s.setupChip}>
              <Text style={s.setupChipText}>AI SETUP</Text>
            </Pressable>
          </View>

          <Animated.View entering={reduced ? undefined : FadeIn.duration(280)} style={s.brandHeroRow}>
            <View style={s.brandGlowBadge}>
              <Icon name="chart" color={C.cyan} size={22} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.studioTitle}>
                APEXPULSE <Text style={{ color: C.cyan }}>AI</Text>
              </Text>
              <Text style={s.studioSub}>Live candle & screenshot signal terminal</Text>
            </View>
            <View style={s.quoteBadge}>
              <Text style={s.quoteBadgePrice}>{selectedLiveQuote?.price || selected.price}</Text>
              <Text style={[s.quoteBadgeChg, { color: selectedLiveQuote?.up ? C.green : C.red }]}>
                {selectedLiveQuote?.change || (selected.live ? 'live' : 'sample')}
              </Text>
            </View>
          </Animated.View>

          <View style={s.featureRow}>
            <View style={s.featureTile}>
              <Icon name="spark" color={C.purple} size={15} />
              <Text style={s.featureText}>AI Signal Engine</Text>
            </View>
            <View style={s.featureTile}>
              <Icon name="chart" color={C.cyan} size={15} />
              <Text style={s.featureText}>Live Spot Feed</Text>
            </View>
            <View style={s.featureTile}>
              <Icon name="clock" color={C.green} size={15} />
              <Text style={s.featureText}>1m–1D Context</Text>
            </View>
          </View>

          <Card style={s.studioPanel}>
            <View style={s.twoCol}>
              <View style={{ flex: 1 }}>
                <Text style={s.fieldLabel}>MARKET</Text>
                <Pressable onPress={() => setMarketPickerOpen(true)} style={s.selectBox}>
                  <View style={[s.miniFlag, selected.live && { borderColor: C.green }]}>
                    <Text style={s.miniFlagText}>{selected.asset === 'Crypto' ? '₿' : selected.symbol.slice(0, 2)}</Text>
                  </View>
                  <Text style={s.selectVal} numberOfLines={1}>
                    {selected.symbol}
                  </Text>
                  <Text style={s.caret}>▾</Text>
                </Pressable>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={s.fieldLabel}>TIMEFRAME</Text>
                <Pressable onPress={() => setTfPickerOpen(true)} style={s.selectBox}>
                  <Icon name="clock" color={C.purple} size={14} />
                  <Text style={s.selectVal} numberOfLines={1}>
                    {TFS.find((t) => t.value === tf)?.label || tf}
                  </Text>
                  <Text style={s.caret}>▾</Text>
                </Pressable>
              </View>
            </View>

            <View style={[s.twoCol, { marginTop: 12 }]}>
              <View style={{ flex: 1 }}>
                <Text style={s.fieldLabel}>MARKET FEED</Text>
                <View style={s.segWrap}>
                  <Pressable
                    onPress={() => setMarketScope('ALL')}
                    style={[s.segBtn, marketScope === 'ALL' && s.segBtnActive]}
                  >
                    <Text style={[s.segText, marketScope === 'ALL' && s.segTextActive]}>ALL ASSETS</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setMarketScope('LIVE');
                      if (!selected.live) setSymbol('BTCUSDT');
                    }}
                    style={[s.segBtn, marketScope === 'LIVE' && s.segBtnActive]}
                  >
                    <Text style={[s.segText, marketScope === 'LIVE' && s.segTextActive]}>LIVE SPOT</Text>
                  </Pressable>
                </View>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={s.fieldLabel}>TIMEZONE</Text>
                <View style={s.tzBox}>
                  <Text style={s.tzText}>{utcLabel}</Text>
                </View>
              </View>
            </View>

            <View style={s.dividerHead}>
              <View style={s.divLine} />
              <Text style={s.divTitle}>ACTIVE STRATEGIES</Text>
              <View style={s.divLine} />
            </View>

            <View style={s.stratGrid}>
              {STRATEGIES.map((item) => {
                const active = selectedIndicators.includes(item);
                return (
                  <Pressable
                    key={item}
                    onPress={() =>
                      setSelectedIndicators((v) => (v.includes(item) ? v.filter((x) => x !== item) : [...v, item]))
                    }
                    style={[s.stratPill, active && s.stratPillActive]}
                  >
                    <Text style={[s.stratDot, { color: active ? C.cyan : C.muted }]}>{active ? '◆' : '○'}</Text>
                    <Text style={[s.stratPillText, active && { color: C.text }]} numberOfLines={1}>
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={s.miniChartBox}>
              <View style={s.miniChartHead}>
                <Text style={s.miniChartTitle}>
                  {selected.symbol} · {tf} {selected.live ? 'BINANCE STREAM' : 'SAMPLE PREVIEW'}
                </Text>
                {selected.live && feedState === 'offline' && (
                  <Pressable onPress={() => setFeedRetry((v) => v + 1)}>
                    <Text style={s.retryText}>Retry</Text>
                  </Pressable>
                )}
              </View>
              {selected.live ? (
                candles.length ? (
                  <CandleChart candles={candles} />
                ) : (
                  <View style={s.chartLoading}>
                    <ActivityIndicator color={C.cyan} />
                    <Text style={s.muted}>Connecting to Binance spot…</Text>
                  </View>
                )
              ) : (
                <SampleCandleChart bars={selected.bars} />
              )}
            </View>

            <Pressable onPress={pick} style={s.screenshotBar}>
              {image ? (
                <View style={s.screenshotRow}>
                  <Image source={{ uri: image }} style={s.thumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.marketSymbol}>Chart screenshot attached</Text>
                    <Text style={s.marketName}>Tap to replace · analyzed with AI vision</Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setImage(null);
                      setImageBase64(null);
                    }}
                    style={s.clearShot}
                  >
                    <Text style={{ color: C.red, fontSize: 10, fontWeight: '900' }}>CLEAR</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={s.inline}>
                  <Icon name="spark" color={C.purple} size={15} />
                  <Text style={s.screenshotPrompt}>Optional: attach chart screenshot for vision AI</Text>
                </View>
              )}
            </Pressable>
          </Card>

          <View style={s.orbSection}>
            <RNAnimated.View style={[s.orbOuterGlow, { transform: [{ scale: orbScale }] }]}>
              <Pressable disabled={analyzing} onPress={analyze} style={s.orbButton}>
                <View style={s.orbInnerRing}>
                  {analyzing ? (
                    <ActivityIndicator color={C.cyan} size="large" />
                  ) : (
                    <Icon name="spark" color={C.cyan} size={28} />
                  )}
                  <Text style={s.orbTitle}>{analyzing ? 'ANALYZING' : 'GENERATE'}</Text>
                  <Text style={s.orbSub}>{analyzing ? 'PLEASE WAIT' : 'SIGNAL'}</Text>
                </View>
              </Pressable>
            </RNAnimated.View>
            <Text style={s.orbCaption}>
              Tap to generate a probabilistic {tf} AI signal ({providerLabel})
            </Text>
          </View>

          {analysisError ? (
            <Card style={s.errorCard}>
              <Text style={s.errorTitle}>Signal unavailable</Text>
              <Text style={s.bodyCopy}>{analysisError}</Text>
            </Card>
          ) : null}

          <View style={s.bottomStatsRow}>
            <View style={s.bottomStatCard}>
              <Text style={s.bottomStatLabel}>FEED</Text>
              <Text style={[s.bottomStatValue, { color: liveNow ? C.green : C.gold }]}>
                {liveNow ? 'LIVE' : 'SAMPLE'}
              </Text>
            </View>
            <View style={s.bottomStatCard}>
              <Text style={s.bottomStatLabel}>SIGNALS</Text>
              <Text style={s.bottomStatValue}>{history.length}</Text>
            </View>
            <View style={s.bottomStatCard}>
              <Text style={s.bottomStatLabel}>PROVIDER</Text>
              <Text style={[s.bottomStatValue, { color: C.cyan }]} numberOfLines={1}>
                {provider === 'roar' ? 'ROAR' : provider === 'roar_direct' ? 'DIRECT' : 'FREE'}
              </Text>
            </View>
            <View style={s.bottomStatCard}>
              <Text style={s.bottomStatLabel}>LAST RUN</Text>
              <Text style={[s.bottomStatValue, { color: C.green }]} numberOfLines={1}>
                {lastSignalTime}
              </Text>
            </View>
          </View>

          <Text style={s.disclaimer}>
            Probabilistic AI analysis only · no guaranteed outcomes or broker execution.
          </Text>
        </>
      );
    }

    if (tab === 'Markets') {
      const filtered = markets.filter(
        (m) =>
          (assetFilter === 'All' || (assetFilter === 'Binany' ? !!m.binany : m.asset === assetFilter)) &&
          `${m.symbol} ${m.name}`.toLowerCase().includes(search.toLowerCase())
      );
      return (
        <>
          {header('Markets', 'Track assets across global sessions', 'MARKET DESK')}
          <View style={s.searchBox}>
            <Icon name="search" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search symbol or asset"
              placeholderTextColor={C.muted}
              style={s.searchInput}
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {['All', 'Binany', 'Forex', 'Crypto', 'Stocks', 'Indices', 'Commodities'].map((f) => (
              <Pill key={f} active={assetFilter === f} onPress={() => setAssetFilter(f)}>
                {f}
              </Pill>
            ))}
          </ScrollView>
          <Card style={s.listCard}>
            {filtered.map((m) =>
              market(
                m,
                () => {
                  setSymbol(m.symbol);
                  setTab('Signal');
                },
                m.symbol === symbol,
                true
              )
            )}
            {filtered.length === 0 && <Empty text="No matching markets. Try another symbol or asset class." />}
          </Card>
          <Card style={s.infoBand}>
            <Text style={s.eyebrow}>DATA STATUS</Text>
            <Text style={s.bodyCopy}>
              Crypto quotes stream from Binance when connected. Forex, stocks and indices remain marked sample until you connect a licensed market-data backend.
            </Text>
          </Card>
        </>
      );
    }

    if (tab === 'Bot') {
      return (
        <>
          {header('Market bot', 'Live scanner · paper mode only', 'BOT DESK')}
          <Card style={s.hero}>
            <View style={s.heroTop}>
              <View>
                <Text style={s.eyebrow}>MONITOR STATUS</Text>
                <View style={s.inline}>
                  <View
                    style={[
                      s.statusLed,
                      {
                        backgroundColor:
                          botRunning && botStatus === 'live' ? C.green : botRunning ? C.gold : C.muted,
                      },
                    ]}
                  />
                  <Text style={s.heroNum}>
                    {!botRunning ? 'PAUSED' : botStatus === 'live' ? 'SCANNING' : 'CONNECTING'}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => setBotRunning((v) => !v)}
                style={[s.botToggle, { backgroundColor: botRunning ? 'rgba(255, 69, 103, 0.14)' : 'rgba(16, 245, 160, 0.14)' }]}
              >
                <Text style={{ fontSize: 10, fontWeight: '900', color: botRunning ? C.red : C.green }}>
                  {botRunning ? 'PAUSE' : 'START'}
                </Text>
              </Pressable>
            </View>
            <View style={s.heroDivider} />
            <View style={s.heroStats}>
              <View>
                <Text style={s.mutedSmall}>Source</Text>
                <Text style={s.statValue}>
                  Binance <Text style={s.statUnit}>spot</Text>
                </Text>
              </View>
              <View>
                <Text style={s.mutedSmall}>Scan interval</Text>
                <Text style={s.statValue}>
                  15 <Text style={s.statUnit}>sec</Text>
                </Text>
              </View>
              <View>
                <Text style={s.mutedSmall}>Paper orders</Text>
                <Text style={s.statValue}>0</Text>
              </View>
            </View>
          </Card>

          <Section title="Scanner · live reference prices" />
          <Card style={s.listCard}>
            {['BTCUSDT', 'ETHUSDT'].map((sym) => {
              const q = botQuotes[sym];
              return (
                <View key={sym} style={s.botQuoteRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.marketSymbol}>{sym}</Text>
                    <Text style={s.marketName}>Public spot feed · 24h change</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={s.price}>{q?.price || '—'}</Text>
                    <Text style={[s.change, { color: q ? (q.up ? C.green : C.red) : C.muted }]}>
                      {q?.change || 'waiting for feed'}
                    </Text>
                  </View>
                </View>
              );
            })}
            <Text style={s.caption}>
              Last scan: {botLastScan || 'waiting for first update'} ·{' '}
              {botStatus === 'offline' ? 'feed unavailable' : botStatus === 'live' ? 'live feed connected' : 'connecting'}
            </Text>
          </Card>

          <Section title="Agent pipeline" />
          <Card style={s.botPipeline}>
            {[
              ['SCANNER', 'Reads public crypto quotes'],
              ['FILTER', 'Marks feed status and 24h movement'],
              ['SIZER', 'Paper sizing disabled'],
              ['EXECUTOR', 'Broker orders disabled'],
              ['LOGGER', 'No simulated trades recorded'],
              ['EQUITY', 'No returns displayed'],
            ].map(([title, desc], i) => (
              <View key={title} style={[s.botStage, i > 0 && s.botStageBorder]}>
                <View style={[s.botStageDot, { backgroundColor: i < 2 && botStatus === 'live' ? C.green : C.muted }]} />
                <View style={{ flex: 1 }}>
                  <Text style={s.botStageTitle}>{title}</Text>
                  <Text style={s.marketName}>{desc}</Text>
                </View>
                <Text
                  style={[
                    s.botStageState,
                    { color: i === 3 ? C.red : i < 2 && botStatus === 'live' ? C.green : C.muted },
                  ]}
                >
                  {i === 3 ? 'OFF' : i < 2 && botStatus === 'live' ? 'LIVE' : 'IDLE'}
                </Text>
              </View>
            ))}
          </Card>
          <Text style={s.disclaimer}>
            Read-only market monitor. No broker connection, order placement, or simulated returns.
          </Text>
        </>
      );
    }

    if (tab === 'History') {
      const filteredHistory = history.filter((h) => historyFilter === 'All' || h.bias === historyFilter.toUpperCase());
      return (
        <>
          {header('Signal history', 'Review prior AI signal cards', 'YOUR JOURNAL')}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            {['All', 'Bullish', 'Bearish'].map((f) => (
              <Pill key={f} active={historyFilter === f} onPress={() => setHistoryFilter(f)}>
                {f}
              </Pill>
            ))}
          </ScrollView>
          {filteredHistory.map((h) => (
            <SignalCard
              key={h.createdAt}
              signal={h}
              reduced={reduced}
              onPress={() => setActiveModalSignal(h)}
            />
          ))}
          {history.length === 0 && (
            <Card style={s.emptyState}>
              <View style={s.emptyIcon}>
                <Icon name="clock" color={C.cyan} />
              </View>
              <Text style={s.sectionTitle}>No signals yet</Text>
              <Text style={[s.bodyCopy, { textAlign: 'center' }]}>
                Generated AI signals will be saved here for review.
              </Text>
              <Pressable style={s.secondaryButton} onPress={() => setTab('Signal')}>
                <Text style={s.secondaryText}>Open Signal Studio</Text>
              </Pressable>
            </Card>
          )}
          <Text style={s.disclaimer}>
            History is stored locally on this device. Past analysis does not predict future market behavior.
          </Text>
        </>
      );
    }

    return (
      <>
        {header('Profile', 'AI connection and preferences', 'PERSONAL WORKSPACE')}
        <Card style={s.profileCard}>
          <View style={s.profileTop}>
            <View style={[s.avatar, { width: 48, height: 48, borderRadius: 16 }]}>
              <Text style={[s.avatarText, { fontSize: 17 }]}>A</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.sectionTitle}>{signed ? email || 'Trader' : 'Guest workspace'}</Text>
              <Text style={s.marketName}>
                {signed ? 'Local demo profile' : 'Sign in when authentication is configured'}
              </Text>
            </View>
            <View style={s.profileBadge}>
              <Text style={s.profileBadgeText}>{signed ? 'DEMO' : 'GUEST'}</Text>
            </View>
          </View>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={C.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={s.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={C.muted}
            secureTextEntry
            style={s.input}
          />
          <Pressable
            style={s.secondaryButton}
            onPress={() => {
              if (email.includes('@') && password.length >= 8) {
                setSigned(true);
                setPassword('');
                Alert.alert(
                  'Demo profile saved',
                  'This is a local profile only. Connect a production authentication backend before using real accounts.'
                );
              } else {
                Alert.alert('Check your details', 'Enter an email and a password with at least 8 characters.');
              }
            }}
          >
            <Text style={s.secondaryText}>{signed ? 'Update demo profile' : 'Continue with demo profile'}</Text>
          </Pressable>
          <Text style={s.caption}>Authentication is local demo state; no password is sent or stored.</Text>
        </Card>

        <Section title="AI connection" />
        <Card>
          <Text style={s.label}>Active AI provider</Text>
          <View style={s.wrapRow}>
            <Pill active={provider === 'roar'} onPress={() => setProvider('roar')}>
              Roar AI (Backend)
            </Pill>
            <Pill active={provider === 'roar_direct'} onPress={() => setProvider('roar_direct')}>
              Roar AI (Direct)
            </Pill>
            <Pill active={provider === 'freemodel'} onPress={() => setProvider('freemodel')}>
              FreeModel (Direct)
            </Pill>
          </View>
          {provider === 'roar' ? (
            <>
              <Text style={s.label}>Roar AI backend endpoint</Text>
              <Text style={s.bodyCopy}>
                Connects via your Node backend (`npm run server`) using the official OpenAI SDK and `ROAR_API_KEY` from `.env` (never bundled in the app).
              </Text>
              <TextInput
                value={backendUrl}
                onChangeText={setBackendUrl}
                placeholder="http://127.0.0.1:8787/api/analyze"
                placeholderTextColor={C.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[s.input, { marginTop: 12 }]}
              />
              <Pressable
                disabled={backendBusy}
                style={[s.secondaryButton, backendBusy && { opacity: 0.6 }]}
                onPress={checkRoarBackend}
              >
                {backendBusy ? (
                  <ActivityIndicator color={C.cyan} />
                ) : (
                  <Text style={s.secondaryText}>Check Roar AI backend</Text>
                )}
              </Pressable>
              {!!backendStatus && (
                <Text style={[s.caption, { marginTop: 6, color: backendStatus.startsWith('Connected') ? C.green : C.gold }]}>
                  {backendStatus}
                </Text>
              )}
              <Text style={[s.caption, { marginTop: 8 }]}>
                Uses `llama-3.3-70b` for live candle analysis and `gemini-3.8-flash` for chart screenshots via `https://api.roar-ai.com/v1`.
              </Text>
            </>
          ) : provider === 'roar_direct' ? (
            <>
              <Text style={s.label}>Roar AI API key</Text>
              <Text style={s.bodyCopy}>
                Paste your Roar AI key to connect directly over HTTPS (`https://api.roar-ai.com/v1`) without running a separate server. Stored encrypted on this phone.
              </Text>
              <TextInput
                value={roarKeyDraft}
                onChangeText={setRoarKeyDraft}
                placeholder={roarKey ? 'Key saved securely · enter new key to replace' : 'Paste your Roar AI key (roar_...)'}
                placeholderTextColor={C.muted}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                style={[s.input, { marginTop: 12 }]}
              />
              <Pressable
                disabled={roarBusy}
                style={[s.secondaryButton, roarBusy && { opacity: 0.6 }]}
                onPress={connectRoarDirect}
              >
                {roarBusy ? (
                  <ActivityIndicator color={C.cyan} />
                ) : (
                  <Text style={s.secondaryText}>{roarKey ? 'Check connection / refresh models' : 'Connect Roar AI'}</Text>
                )}
              </Pressable>
              {roarModels.length > 0 && (
                <>
                  <Text style={s.label}>Roar AI model</Text>
                  <View style={s.wrapRow}>
                    {roarModels.map((m) => (
                      <Pill key={m.id} active={roarModel === m.id} onPress={() => setRoarModel(m.id)}>
                        {m.id}
                      </Pill>
                    ))}
                  </View>
                </>
              )}
              {!!roarStatus && (
                <Text style={[s.caption, { marginTop: 6, color: roarKey ? C.green : C.gold }]}>{roarStatus}</Text>
              )}
              <Text style={[s.caption, { marginTop: 8 }]}>
                Uses `{roarModel || ROAR_TEXT_DEFAULT}` for candles (auto-uses `{ROAR_VISION_DEFAULT}` for screenshots if a text model is selected).
              </Text>
              {roarKey && (
                <Pressable style={s.signOut} onPress={disconnectRoarDirect}>
                  <Text style={s.signOutText}>Remove saved Roar AI key</Text>
                </Pressable>
              )}
            </>
          ) : (
            <>
              <Text style={s.label}>FreeModel API key</Text>
              <Text style={s.bodyCopy}>
                Create a key at freemodel.in, then enter it here. The key stays encrypted on this phone and is not added to the app build.
              </Text>
              <TextInput
                value={apiKeyDraft}
                onChangeText={setApiKeyDraft}
                placeholder={apiKey ? 'Key saved securely · enter new key to replace' : 'Paste your FreeModel key'}
                placeholderTextColor={C.muted}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                style={[s.input, { marginTop: 12 }]}
              />
              <Pressable
                disabled={providerBusy}
                style={[s.secondaryButton, providerBusy && { opacity: 0.6 }]}
                onPress={connectFreeModel}
              >
                {providerBusy ? (
                  <ActivityIndicator color={C.cyan} />
                ) : (
                  <Text style={s.secondaryText}>
                    {apiKey ? 'Check connection / refresh models' : 'Connect FreeModel'}
                  </Text>
                )}
              </Pressable>
              {models.length > 0 && (
                <>
                  <Text style={s.label}>Free vision model</Text>
                  <View style={s.wrapRow}>
                    {models.map((m) => (
                      <Pill key={m.id} active={model === m.id} onPress={() => setModel(m.id)}>
                        {m.name || m.id}
                      </Pill>
                    ))}
                  </View>
                </>
              )}
              {!!providerStatus && (
                <Text style={[s.caption, { marginTop: 6, color: apiKey ? C.green : C.gold }]}>{providerStatus}</Text>
              )}
              <Text style={[s.caption, { marginTop: 8 }]}>
                Free models only · usage limits apply · screenshots are sent to FreeModel for analysis.
              </Text>
              {apiKey && (
                <Pressable style={s.signOut} onPress={disconnectFreeModel}>
                  <Text style={s.signOutText}>Remove saved API key</Text>
                </Pressable>
              )}
            </>
          )}
        </Card>

        <Section title="Trading preferences" />
        <Card>
          <Text style={s.label}>Experience</Text>
          <View style={s.wrapRow}>
            {['Beginner', 'Intermediate', 'Advanced'].map((x) => (
              <Pill key={x} active={experience === x} onPress={() => setExperience(x)}>
                {x}
              </Pill>
            ))}
          </View>
          <Text style={s.label}>Risk profile</Text>
          <View style={s.wrapRow}>
            {['Conservative', 'Moderate', 'Aggressive'].map((x) => (
              <Pill key={x} active={risk === x} onPress={() => setRisk(x)}>
                {x}
              </Pill>
            ))}
          </View>
          <Text style={s.label}>Preferred markets</Text>
          <View style={s.wrapRow}>
            {['Forex', 'Crypto', 'Stocks', 'Indices', 'Commodities'].map((x) => (
              <Pill
                key={x}
                active={prefs.includes(x)}
                onPress={() => setPrefs((p) => (p.includes(x) ? p.filter((v) => v !== x) : [...p, x]))}
              >
                {x}
              </Pill>
            ))}
          </View>
        </Card>

        <Section title="About ApexPulse AI" />
        <Card>
          <View style={s.infoIcon}>
            <Icon name="chart" color={C.cyan} />
          </View>
          <Text style={s.sectionTitle}>Analysis over execution</Text>
          <Text style={s.bodyCopy}>
            ApexPulse helps organize chart context across Crypto, Forex, stocks and indices. It does not connect to brokers or place trades.
          </Text>
          <Text style={s.disclaimer}>
            Predictions are probabilistic analysis, not guaranteed outcomes or financial advice. Sample values are illustrative only.
          </Text>
        </Card>
        <Pressable
          style={s.signOut}
          onPress={() => {
            setSigned(false);
            setEmail('');
            setPassword('');
          }}
        >
          <Text style={s.signOutText}>Sign out of local demo</Text>
        </Pressable>
      </>
    );
  };

  if (!hydrated) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <View style={s.chartLoading}>
          <ActivityIndicator color={C.cyan} />
          <Text style={s.muted}>Preparing your signal terminal…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!onboard) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ScrollView contentContainerStyle={s.onboardContent} keyboardShouldPersistTaps="handled">
          <Animated.View entering={reduced ? undefined : FadeInDown.duration(380)} style={s.brandBlock}>
            <View style={s.brandMark}>
              <Svg width={38} height={38} viewBox="0 0 40 40">
                <Path
                  d="M7 27 15 19l5 4 13-14M25 9h8v8"
                  fill="none"
                  stroke={C.cyan}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Circle cx="8" cy="28" r="2" fill={C.green} />
              </Svg>
            </View>
            <Text style={s.brandName}>
              APEXPULSE <Text style={{ color: C.cyan }}>AI</Text>
            </Text>
            <Text style={s.brandLine}>Clarity in every candle.</Text>
            <Text style={s.brandSub}>
              Build a workspace around your markets, risk style, and AI signal workflow.
            </Text>
          </Animated.View>
          <Card style={s.onboardCard}>
            <Text style={s.label}>Trading experience</Text>
            <View style={s.wrapRow}>
              {['Beginner', 'Intermediate', 'Advanced'].map((x) => (
                <Pill key={x} active={experience === x} onPress={() => setExperience(x)}>
                  {x}
                </Pill>
              ))}
            </View>
            <Text style={s.label}>Markets to follow</Text>
            <View style={s.wrapRow}>
              {['Forex', 'Crypto', 'Stocks', 'Indices', 'Commodities'].map((x) => (
                <Pill
                  key={x}
                  active={prefs.includes(x)}
                  onPress={() => setPrefs((p) => (p.includes(x) ? p.filter((v) => v !== x) : [...p, x]))}
                >
                  {x}
                </Pill>
              ))}
            </View>
            <Text style={s.label}>Risk preference</Text>
            <View style={s.wrapRow}>
              {['Conservative', 'Moderate', 'Aggressive'].map((x) => (
                <Pill key={x} active={risk === x} onPress={() => setRisk(x)}>
                  {x}
                </Pill>
              ))}
            </View>
            <Pressable onPress={() => setAck((v) => !v)} style={s.ackRow}>
              <View style={[s.checkbox, ack && s.checkboxOn]}>
                {ack && <Text style={s.checkmark}>✓</Text>}
              </View>
              <Text style={s.ackText}>
                I understand that predictions are probabilistic, not guaranteed, and are not financial advice.
              </Text>
            </Pressable>
            <Pressable
              style={[s.primary, { marginTop: 18, opacity: ack && prefs.length ? 1 : 0.46 }]}
              onPress={() => {
                if (ack && prefs.length) {
                  setWatch(
                    Array.from(
                      new Set([
                        ...BINANY_STAR_SYMBOLS,
                        ...MARKETS.filter((m) => prefs.includes(m.asset)).map((m) => m.symbol),
                      ])
                    )
                  );
                  setOnboard(true);
                } else {
                  Alert.alert('Finish your setup', 'Choose at least one market and acknowledge the risk note.');
                }
              }}
            >
              <Text style={s.primaryText}>Launch Signal Studio</Text>
              <Icon name="spark" color={C.bg} size={16} />
            </Pressable>
          </Card>
          <Text style={s.disclaimer}>
            No broker connection · No order execution · Sample prices are clearly labeled
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={s.appFrame}>
        <ScrollView
          key={tab}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {screen()}
        </ScrollView>

        <View style={s.nav}>
          {(['Signal', 'Markets', 'Bot', 'History', 'Profile'] as Tab[]).map((n, i) => (
            <Pressable key={n} onPress={() => setTab(n)} style={s.navItem}>
              <Icon
                name={['spark', 'chart', 'refresh', 'clock', 'user'][i]}
                color={tab === n ? C.cyan : C.muted}
                size={18}
              />
              <Text style={[s.navText, tab === n && { color: C.cyan }]}>{n}</Text>
              <View style={[s.navPip, tab === n && s.navPipOn]} />
            </Pressable>
          ))}
        </View>
      </View>

      <SelectModal
        visible={marketPickerOpen}
        title="SELECT MARKET"
        options={visibleMarketOptions}
        selected={symbol}
        onSelect={(val) => setSymbol(val)}
        onClose={() => setMarketPickerOpen(false)}
      />

      <SelectModal
        visible={tfPickerOpen}
        title="SELECT TIMEFRAME"
        options={TFS}
        selected={tf}
        onSelect={(val) => setTf(val)}
        onClose={() => setTfPickerOpen(false)}
      />

      <WaitingSignalModal
        visible={analyzing}
        symbol={symbol}
        timeframe={tf}
        providerLabel={providerLabel}
      />

      <SignalGeneratedModal
        signal={activeModalSignal}
        strategies={selectedIndicators}
        dataSourceLabel={
          imageBase64 ? 'CHART SCREENSHOT' : selected.live ? `BINANCE · ${candles.slice(-30).length} CANDLES` : 'SAMPLE'
        }
        onClose={() => setActiveModalSignal(null)}
      />
    </SafeAreaView>
  );
}

function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.sectionHead}>
      <Text style={s.sectionTitle}>{title}</Text>
      {action && (
        <Pressable onPress={onAction}>
          <Text style={s.link}>{action} ›</Text>
        </Pressable>
      )}
    </View>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <View style={s.emptyInline}>
      <Text style={s.bodyCopy}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  appFrame: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 22 },
  topStatusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 16,
    backgroundColor: '#11162F',
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  topBadgeText: { fontSize: 9, fontWeight: '900', color: C.text, letterSpacing: 0.6 },
  setupChip: {
    marginLeft: 'auto',
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  setupChipText: { fontSize: 9, fontWeight: '900', color: C.purple, letterSpacing: 0.7 },
  brandHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 12,
  },
  brandGlowBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#111736',
    borderWidth: 1.3,
    borderColor: 'rgba(34, 211, 238, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studioTitle: { fontSize: 21, fontWeight: '900', color: C.text, letterSpacing: 0.8 },
  studioSub: { fontSize: 11, color: C.muted, marginTop: 2 },
  quoteBadge: {
    alignItems: 'flex-end',
    backgroundColor: '#0F142C',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  quoteBadgePrice: { color: C.text, fontSize: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
  quoteBadgeChg: { fontSize: 10, fontWeight: '800', marginTop: 1 },
  featureRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  featureTile: {
    flex: 1,
    backgroundColor: '#0D1126',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  featureText: { color: '#C7D1EC', fontSize: 9, fontWeight: '800', textAlign: 'center' },
  studioPanel: {
    backgroundColor: '#0B0E20',
    borderColor: '#252D57',
    borderRadius: 20,
    padding: 14,
    marginBottom: 14,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  fieldLabel: { fontSize: 9, color: C.muted, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  selectBox: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#131836',
    borderWidth: 1,
    borderColor: '#2A3363',
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  miniFlag: {
    width: 24,
    height: 18,
    borderRadius: 5,
    backgroundColor: '#1B2248',
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniFlagText: { color: C.text, fontSize: 8, fontWeight: '900' },
  selectVal: { flex: 1, color: C.text, fontSize: 11, fontWeight: '800' },
  caret: { color: C.muted, fontSize: 12, fontWeight: '900' },
  segWrap: {
    flexDirection: 'row',
    backgroundColor: '#121631',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segBtnActive: { backgroundColor: C.indigo },
  segText: { fontSize: 9, fontWeight: '900', color: C.muted, letterSpacing: 0.4 },
  segTextActive: { color: C.text },
  tzBox: {
    minHeight: 38,
    borderRadius: 12,
    backgroundColor: '#131836',
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  tzText: { color: C.text, fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] },
  dividerHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginBottom: 10 },
  divLine: { flex: 1, height: 1, backgroundColor: '#1F264A' },
  divTitle: { fontSize: 9, color: C.muted, fontWeight: '900', letterSpacing: 1.2 },
  stratGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  stratPill: {
    width: '48.8%',
    minHeight: 36,
    borderRadius: 11,
    backgroundColor: '#121734',
    borderWidth: 1,
    borderColor: '#232A52',
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stratPillActive: {
    backgroundColor: 'rgba(79, 70, 229, 0.22)',
    borderColor: 'rgba(139, 92, 246, 0.7)',
  },
  stratDot: { fontSize: 9, fontWeight: '900' },
  stratPillText: { flex: 1, fontSize: 10, fontWeight: '800', color: '#9CA6CB' },
  miniChartBox: {
    marginTop: 12,
    backgroundColor: '#070916',
    borderWidth: 1,
    borderColor: '#1D2446',
    borderRadius: 14,
    padding: 10,
  },
  miniChartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  miniChartTitle: { fontSize: 9, color: C.muted, fontWeight: '900', letterSpacing: 0.9 },
  retryText: { fontSize: 10, color: C.cyan, fontWeight: '800' },
  screenshotBar: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#363F73',
    backgroundColor: '#0F1329',
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenshotRow: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  thumb: { width: 42, height: 34, borderRadius: 7 },
  clearShot: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 69, 103, 0.14)',
  },
  screenshotPrompt: { fontSize: 11, fontWeight: '700', color: '#B4BEE0' },
  orbSection: { alignItems: 'center', marginTop: 4, marginBottom: 14 },
  orbOuterGlow: {
    width: 174,
    height: 174,
    borderRadius: 87,
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    borderWidth: 2,
    borderColor: 'rgba(34, 211, 238, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.cyan,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 10,
  },
  orbButton: {
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: '#111636',
    borderWidth: 2.5,
    borderColor: C.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbInnerRing: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: '#090D21',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  orbTitle: { color: C.text, fontSize: 14, fontWeight: '900', letterSpacing: 1.4, marginTop: 4 },
  orbSub: { color: C.cyan, fontSize: 12, fontWeight: '900', letterSpacing: 1.6 },
  orbCaption: { color: C.muted, fontSize: 10, marginTop: 10, textAlign: 'center' },
  bottomStatsRow: { flexDirection: 'row', gap: 7, marginBottom: 8 },
  bottomStatCard: {
    flex: 1,
    backgroundColor: '#0C1023',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  bottomStatLabel: { color: C.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  bottomStatValue: { color: C.text, fontSize: 12, fontWeight: '900', marginTop: 4 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  eyebrow: { fontSize: 9, color: C.muted, letterSpacing: 1.65, fontWeight: '800', marginBottom: 5 },
  title: { fontSize: 25, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 12, color: C.muted, marginTop: 4 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.45)',
    backgroundColor: '#121838',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '900', color: C.cyan },
  card: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    padding: 15,
    marginBottom: 14,
  },
  hero: { borderColor: '#2B3568', backgroundColor: '#0E132B', padding: 18 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  heroNum: { fontSize: 22, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  statusLed: { width: 6, height: 6, borderRadius: 5 },
  heroDivider: { height: 1, backgroundColor: C.line, marginVertical: 15 },
  heroStats: { flexDirection: 'row', justifyContent: 'space-between' },
  mutedSmall: { fontSize: 10, color: C.muted },
  statValue: { fontSize: 15, fontWeight: '800', color: C.text, marginTop: 6 },
  statUnit: { fontSize: 10, color: C.muted, fontWeight: '500' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 10 },
  sectionTitle: { fontSize: 15, color: C.text, fontWeight: '800', letterSpacing: -0.2 },
  link: { fontSize: 11, color: C.cyan, fontWeight: '700' },
  listCard: { paddingHorizontal: 14, paddingVertical: 5 },
  marketRow: { flexDirection: 'row', alignItems: 'center', minHeight: 66, borderBottomWidth: 1, borderBottomColor: C.line },
  marketHit: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 66 },
  marketSelected: { backgroundColor: '#131D3F', borderRadius: 10, paddingHorizontal: 4 },
  coin: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#141A38',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  coinText: { fontSize: 10, color: C.gold, fontWeight: '900' },
  marketSymbol: { fontSize: 12, color: C.text, fontWeight: '800' },
  marketName: { fontSize: 10, color: C.muted, marginTop: 3 },
  spark: { height: 28, flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  quote: { width: 78, alignItems: 'flex-end' },
  price: { fontSize: 10, color: C.text, fontWeight: '800', fontVariant: ['tabular-nums'] },
  change: { fontSize: 9, fontWeight: '700', marginTop: 4 },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.green },
  binanyBadge: {
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 1,
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.4)',
  },
  binanyBadgeText: { fontSize: 7, fontWeight: '900', color: C.gold, letterSpacing: 0.5 },
  starButton: { width: 34, alignItems: 'center', justifyContent: 'center' },
  signalCard: { padding: 15 },
  signalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muted: { color: C.muted, fontWeight: '500' },
  bias: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 14, marginBottom: 14 },
  confidence: { fontSize: 12, color: C.text, fontWeight: '800' },
  confTrack: { height: 4, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden', marginTop: 6 },
  confFill: { height: 4, borderRadius: 3 },
  levelGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: C.line,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    paddingVertical: 12,
  },
  metricCell: { flex: 1 },
  metricValue: { fontSize: 11, color: C.text, fontWeight: '800', marginTop: 5 },
  signalFoot: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10 },
  levelText: { fontSize: 9, color: C.muted, fontWeight: '700' },
  indicators: { fontSize: 10, color: C.muted, marginTop: 10 },
  disclaimer: { fontSize: 10, color: C.muted, lineHeight: 16, marginTop: 8, textAlign: 'center' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 13,
    paddingHorizontal: 13,
    minHeight: 48,
    marginBottom: 14,
  },
  searchInput: { flex: 1, color: C.text, fontSize: 12, paddingVertical: 9 },
  filterRow: { gap: 8, paddingBottom: 12 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel2,
  },
  pillActive: { backgroundColor: C.cyan, borderColor: C.cyan },
  pillGreen: { borderColor: 'rgba(16, 245, 160, 0.4)', backgroundColor: 'rgba(16, 245, 160, 0.12)' },
  pillRed: { borderColor: 'rgba(255, 69, 103, 0.45)', backgroundColor: 'rgba(255, 69, 103, 0.14)' },
  pillText: { fontSize: 10, fontWeight: '700', color: '#B6C0E0' },
  pillTextActive: { color: '#040614', fontWeight: '900' },
  chartLoading: { height: 110, alignItems: 'center', justifyContent: 'center', gap: 8 },
  primary: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: C.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 13,
  },
  primaryText: { fontSize: 12, fontWeight: '900', color: '#040614' },
  errorCard: { borderColor: 'rgba(255, 69, 103, 0.45)', backgroundColor: '#1E1020' },
  errorTitle: { fontSize: 12, fontWeight: '900', color: C.red, marginBottom: 6 },
  bodyCopy: { fontSize: 11, color: '#B1BCE0', lineHeight: 17 },
  infoBand: { backgroundColor: '#0E1430', borderColor: '#2A366A' },
  emptyState: { minHeight: 240, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#141B3E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyInline: { padding: 22, alignItems: 'center' },
  secondaryButton: {
    minHeight: 43,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.45)',
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginTop: 8,
  },
  secondaryText: { color: C.cyan, fontSize: 11, fontWeight: '900' },
  profileCard: { padding: 16 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 16 },
  profileBadge: { borderRadius: 6, backgroundColor: C.panel2, paddingHorizontal: 7, paddingVertical: 5 },
  profileBadgeText: { fontSize: 8, color: C.muted, fontWeight: '900', letterSpacing: 0.7 },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 11,
    backgroundColor: C.panel2,
    color: C.text,
    paddingHorizontal: 13,
    marginBottom: 9,
    fontSize: 12,
  },
  caption: { fontSize: 9, color: C.muted, marginTop: 4 },
  label: { fontSize: 11, color: C.text, fontWeight: '800', marginTop: 8, marginBottom: 9 },
  wrapRow: { flexDirection: 'row', gap: 7, flexWrap: 'wrap', marginBottom: 9 },
  infoIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: '#141A3C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
  },
  signOut: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  signOutText: { fontSize: 11, color: C.muted, fontWeight: '700' },
  botToggle: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: C.line },
  botQuoteRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line },
  botPipeline: { paddingVertical: 4 },
  botStage: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  botStageBorder: { borderTopWidth: 1, borderTopColor: C.line },
  botStageDot: { width: 7, height: 7, borderRadius: 4 },
  botStageTitle: { fontSize: 10, color: C.text, fontWeight: '900', letterSpacing: 0.6 },
  botStageState: { fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  nav: {
    height: 66,
    backgroundColor: '#090C1C',
    borderTopWidth: 1,
    borderTopColor: C.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 4,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navText: { fontSize: 9, color: C.muted, fontWeight: '700' },
  navPip: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'transparent', marginTop: 1 },
  navPipOn: { backgroundColor: C.cyan },
  onboardContent: { flexGrow: 1, padding: 20, paddingTop: 28, paddingBottom: 22, justifyContent: 'center' },
  brandBlock: { alignItems: 'center', marginBottom: 24 },
  brandMark: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: 1.4,
    borderColor: 'rgba(34, 211, 238, 0.5)',
    backgroundColor: '#111636',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  brandName: { fontSize: 20, fontWeight: '900', letterSpacing: 2.2, color: C.text },
  brandLine: { fontSize: 21, fontWeight: '800', color: C.text, letterSpacing: -0.7, marginTop: 8 },
  brandSub: { fontSize: 11, color: C.muted, textAlign: 'center', lineHeight: 17, marginTop: 8, maxWidth: 280 },
  onboardCard: { padding: 18 },
  ackRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 9 },
  checkbox: {
    width: 19,
    height: 19,
    borderWidth: 1,
    borderColor: C.muted,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: C.cyan, borderColor: C.cyan },
  checkmark: { fontSize: 12, color: C.bg, fontWeight: '900' },
  ackText: { flex: 1, fontSize: 10, color: C.muted, lineHeight: 15 },
});
