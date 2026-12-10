import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated as RNAnimated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { C } from '../theme';

export type ModalSignal = {
  symbol: string;
  timeframe: string;
  bias: 'BULLISH' | 'BEARISH';
  confidence: number;
  entryZone: string;
  stopLoss: string;
  takeProfits: string[];
  support: string;
  resistance: string;
  trend: string;
  indicators: string[];
  createdAt: string;
  source: 'AI' | 'SAMPLE';
};

export type SelectOption = {
  value: string;
  label: string;
  badge?: string;
  sub?: string;
  live?: boolean;
};

/** Dark glassmorphic dropdown modal for selecting markets or timeframes. */
export function SelectModal({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selected: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={m.backdrop} onPress={onClose}>
        <Pressable style={m.dropdownCard} onPress={() => {}}>
          <View style={m.dropdownHead}>
            <Text style={m.dropdownTitle}>{title}</Text>
            <Pressable onPress={onClose} style={m.closeChip}>
              <Text style={m.closeText}>✕</Text>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
            {options.map((opt) => {
              const active = opt.value === selected;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    onSelect(opt.value);
                    onClose();
                  }}
                  style={[m.optRow, active && m.optRowActive]}
                >
                  {opt.badge && (
                    <View style={[m.optBadge, opt.live && { borderColor: C.green }]}>
                      <Text style={m.optBadgeText}>{opt.badge}</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <View style={m.inline}>
                      <Text style={[m.optLabel, active && { color: C.cyan }]}>{opt.label}</Text>
                      {opt.live && <View style={m.liveDot} />}
                    </View>
                    {!!opt.sub && <Text style={m.optSub}>{opt.sub}</Text>}
                  </View>
                  {active && <Text style={{ color: C.cyan, fontWeight: '900', fontSize: 13 }}>✓</Text>}
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const WAIT_STEPS = [
  ['Scanning Market Data', 'Reading live price action & candles…'],
  ['Analyzing Indicators', 'Evaluating EMA, RSI, MACD & structure…'],
  ['Detecting Price Patterns', 'Identifying trend & liquidity zones…'],
  ['Validating Signal Strength', 'Calculating entry, stop & targets…'],
  ['Generating AI Signal', 'Finalizing probabilistic setup…'],
] as const;

/** Cyber radar scan overlay displayed while the AI model is analyzing. */
export function WaitingSignalModal({
  visible,
  symbol,
  timeframe,
  providerLabel,
}: {
  visible: boolean;
  symbol: string;
  timeframe: string;
  providerLabel: string;
}) {
  const [step, setStep] = useState(0);
  const pulse = useRef(new RNAnimated.Value(0)).current;
  const spin = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      setStep(0);
      return;
    }
    const stepTimer = setInterval(() => {
      setStep((prev) => (prev < WAIT_STEPS.length - 1 ? prev + 1 : prev));
    }, 950);

    const pulseAnim = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        RNAnimated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    const spinAnim = RNAnimated.loop(
      RNAnimated.timing(spin, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true })
    );
    pulseAnim.start();
    spinAnim.start();

    return () => {
      clearInterval(stepTimer);
      pulseAnim.stop();
      spinAnim.stop();
    };
  }, [visible, pulse, spin]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.07] });
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={m.waitOverlay}>
        <View style={m.waitCard}>
          <View style={m.radarWrap}>
            <RNAnimated.View style={[m.radarOuter, { transform: [{ scale }, { rotate }] }]} />
            <View style={m.radarInner}>
              <Svg width={44} height={44} viewBox="0 0 48 48">
                <Path
                  d="M4 25h10l4-12 6 22 5-16 4 6h11"
                  fill="none"
                  stroke={C.cyan}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          </View>

          <Text style={m.waitEyebrow}>WAITING FOR</Text>
          <Text style={m.waitTitle}>SIGNAL</Text>
          <Text style={m.waitSub}>
            {providerLabel} is analyzing {symbol} ({timeframe})
          </Text>

          <View style={m.stepCard}>
            {WAIT_STEPS.map(([label, desc], i) => {
              const done = i < step;
              const active = i === step;
              return (
                <View key={label} style={[m.stepRow, i > 0 && m.stepBorder]}>
                  <View style={[m.stepIcon, done && m.stepIconDone, active && m.stepIconActive]}>
                    <Text style={{ color: done ? C.bg : active ? C.cyan : C.muted, fontSize: 10, fontWeight: '900' }}>
                      {done ? '✓' : `${i + 1}`}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[m.stepTitle, (done || active) && { color: C.text }]}>{label}</Text>
                    <Text style={m.stepDesc}>{desc}</Text>
                  </View>
                  {done ? (
                    <View style={m.checkCircle}>
                      <Text style={{ color: C.purple, fontSize: 11, fontWeight: '900' }}>✓</Text>
                    </View>
                  ) : active ? (
                    <ActivityIndicator size="small" color={C.cyan} />
                  ) : (
                    <View style={m.pendingDot} />
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function tfSeconds(tf: string): number {
  if (tf === '1m') return 60;
  if (tf === '5m') return 300;
  if (tf === '15m') return 900;
  if (tf === '1h') return 3600;
  if (tf === '4h') return 14400;
  return 86400;
}

function formatCountdown(sec: number): string {
  const mPart = Math.floor(sec / 60);
  const sPart = sec % 60;
  return `${String(mPart).padStart(2, '0')}:${String(sPart).padStart(2, '0')}`;
}

/** Full-screen neon result card matching the cyber signal-generated layout. */
export function SignalGeneratedModal({
  signal,
  strategies,
  dataSourceLabel,
  onClose,
}: {
  signal: ModalSignal | null;
  strategies: string[];
  dataSourceLabel: string;
  onClose: () => void;
}) {
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (!signal) return;
    const period = tfSeconds(signal.timeframe);
    const update = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      const rem = period - (nowSec % period);
      setCountdown(rem === 0 ? period : rem);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [signal]);

  if (!signal) return null;
  const bull = signal.bias === 'BULLISH';
  const accent = bull ? C.green : C.red;
  const accentDim = bull ? 'rgba(16, 245, 160, 0.14)' : 'rgba(255, 69, 103, 0.15)';
  const accentBorder = bull ? 'rgba(16, 245, 160, 0.45)' : 'rgba(255, 69, 103, 0.45)';
  const conf = Math.max(0, Math.min(100, Math.round(signal.confidence)));
  const r = 24;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - conf / 100);
  const tradeTime = new Date(signal.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return (
    <Modal visible={!!signal} transparent animationType="slide" onRequestClose={onClose}>
      <View style={m.resultBackdrop}>
        <View style={[m.resultCard, { borderColor: accentBorder }]}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 6 }}>
            <View style={m.resultTop}>
              <View style={{ width: 32 }} />
              <View style={[m.resultBadge, { backgroundColor: accentDim, borderColor: accentBorder }]}>
                <Text style={{ color: accent, fontSize: 16, fontWeight: '900' }}>✓</Text>
              </View>
              <Pressable onPress={onClose} style={m.closeChip}>
                <Text style={m.closeText}>✕</Text>
              </Pressable>
            </View>

            <Text style={m.resultTitle}>SIGNAL GENERATED</Text>
            <Text style={[m.resultSub, { color: accent }]}>
              {signal.timeframe.toUpperCase()} · {signal.source === 'AI' ? 'AI ANALYSIS' : 'SAMPLE'}
            </Text>

            <View style={m.metaBox}>
              <View style={m.metaRow}>
                <Text style={m.metaLabel}>NEXT CANDLE IN</Text>
                <Text style={[m.metaVal, { color: accent }]}>{formatCountdown(countdown)}</Text>
              </View>
              <View style={m.metaDivider} />
              <View style={m.metaRow}>
                <Text style={m.metaLabel}>GENERATED AT</Text>
                <Text style={m.metaVal}>{tradeTime}</Text>
              </View>
            </View>

            <View style={[m.arrowHero, { borderColor: accentBorder, backgroundColor: '#090D1C' }]}>
              <Svg width="100%" height={135} viewBox="0 0 300 135" style={StyleSheet.absoluteFill}>
                {[18, 36, 54, 72, 90, 108, 126, 144, 162, 180, 198, 216, 234, 252, 270, 286].map((x, idx) => {
                  const top = 28 + ((idx * 17) % 42);
                  const h = 14 + ((idx * 11) % 24);
                  const col = idx % 3 === 0 ? 'rgba(255,69,103,0.22)' : 'rgba(16,245,160,0.22)';
                  return (
                    <React.Fragment key={x}>
                      <Line x1={x} y1={top - 8} x2={x} y2={top + h + 8} stroke={col} strokeWidth="1.5" />
                      <Rect x={x - 3} y={top} width="6" height={h} rx="1" fill={col} />
                    </React.Fragment>
                  );
                })}
              </Svg>
              <Text style={m.dirLabel}>DIRECTION</Text>
              <Text style={[m.dirValue, { color: accent }]}>
                » {bull ? 'CALL · BULLISH' : 'PUT · BEARISH'} «
              </Text>
              <Svg width={78} height={78} viewBox="0 0 64 64" style={{ marginTop: 4 }}>
                {bull ? (
                  <Path
                    d="M32 8 14 28h11v26h14V28h11z"
                    fill={accent}
                  />
                ) : (
                  <Path
                    d="M25 10h14v26h11L32 56 14 36h11z"
                    fill={accent}
                  />
                )}
              </Svg>
              <View style={[m.floorGlow, { backgroundColor: accentDim, borderColor: accentBorder }]} />
            </View>

            <View style={m.twoCol}>
              <View style={m.subPanel}>
                <Text style={m.subLabel}>MARKET TREND</Text>
                <Svg width={90} height={32} viewBox="0 0 90 32" style={{ marginVertical: 4 }}>
                  <Path
                    d={bull ? 'M4 26 24 20 42 23 64 11 86 5' : 'M4 6 24 12 42 9 64 21 86 27'}
                    fill="none"
                    stroke={accent}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </Svg>
                <Text style={[m.trendTag, { color: accent }]}>{signal.bias}</Text>
              </View>

              <View style={[m.subPanel, { alignItems: 'center' }]}>
                <Text style={m.subLabel}>AI CONFIDENCE</Text>
                <View style={m.ringWrap}>
                  <Svg width={60} height={60} viewBox="0 0 60 60">
                    <Circle cx="30" cy="30" r={r} stroke={C.line} strokeWidth="5" fill="none" />
                    <Circle
                      cx="30"
                      cy="30"
                      r={r}
                      stroke={accent}
                      strokeWidth="5"
                      fill="none"
                      strokeDasharray={`${circ} ${circ}`}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      transform="rotate(-90 30 30)"
                    />
                  </Svg>
                  <Text style={m.ringText}>{conf}%</Text>
                </View>
              </View>
            </View>

            <View style={m.threeCol}>
              <View style={m.miniTile}>
                <Text style={m.subLabel}>ASSET</Text>
                <Text style={m.miniVal}>{signal.symbol}</Text>
              </View>
              <View style={m.miniTile}>
                <Text style={m.subLabel}>ENTRY ZONE</Text>
                <Text selectable style={m.miniVal} numberOfLines={1}>
                  {signal.entryZone}
                </Text>
              </View>
              <View style={m.miniTile}>
                <Text style={m.subLabel}>TARGET 1</Text>
                <Text selectable style={[m.miniVal, { color: C.green }]} numberOfLines={1}>
                  {signal.takeProfits?.[0] || '—'}
                </Text>
              </View>
            </View>

            <View style={m.twoCol}>
              <View style={m.subPanel}>
                <Text style={m.subLabel}>KEY LEVELS</Text>
                <Text selectable style={m.levelLine}>SL: {signal.stopLoss}</Text>
                <Text selectable style={m.levelLine}>S: {signal.support}</Text>
                <Text selectable style={m.levelLine}>R: {signal.resistance}</Text>
                <Text style={[m.stepDesc, { marginTop: 6 }]}>{dataSourceLabel}</Text>
              </View>

              <View style={m.subPanel}>
                <Text style={m.subLabel}>STRATEGY USED</Text>
                {(signal.indicators.length ? signal.indicators : strategies).slice(0, 5).map((item) => (
                  <View key={item} style={m.stratItem}>
                    <Text style={{ color: accent, fontSize: 10, fontWeight: '900' }}>✓</Text>
                    <Text style={m.stratText} numberOfLines={1}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>

            <Text style={m.trendNote}>{signal.trend}</Text>

            <Pressable
              onPress={onClose}
              style={[m.gotItBtn, { backgroundColor: accent }]}
            >
              <Text style={m.gotItText}>⚡  GOT IT  ››</Text>
            </Pressable>

            <Text style={m.disclaimer}>
              Probabilistic AI analysis only · not financial advice or a guaranteed outcome.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const m = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 5, 13, 0.82)',
    justifyContent: 'center',
    padding: 20,
  },
  dropdownCard: {
    backgroundColor: '#0E1228',
    borderWidth: 1,
    borderColor: '#2D3663',
    borderRadius: 18,
    padding: 16,
  },
  dropdownHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dropdownTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: C.text,
    letterSpacing: 1,
  },
  closeChip: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.panel2,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: C.muted, fontSize: 12, fontWeight: '900' },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: '#121733',
  },
  optRowActive: {
    borderColor: C.cyan,
    backgroundColor: '#13223F',
  },
  optBadge: {
    width: 34,
    height: 24,
    borderRadius: 7,
    backgroundColor: '#192042',
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optBadgeText: { color: C.text, fontSize: 9, fontWeight: '900' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.green },
  optLabel: { color: C.text, fontSize: 12, fontWeight: '800' },
  optSub: { color: C.muted, fontSize: 10, marginTop: 2 },
  waitOverlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 5, 13, 0.94)',
    justifyContent: 'center',
    padding: 20,
  },
  waitCard: {
    backgroundColor: '#0A0D1E',
    borderWidth: 1,
    borderColor: '#272F5A',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  radarWrap: {
    width: 116,
    height: 116,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  radarOuter: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 3,
    borderColor: C.purple,
    borderTopColor: C.cyan,
    borderRightColor: 'transparent',
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
  },
  radarInner: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#121735',
    borderWidth: 1,
    borderColor: '#2B3566',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitEyebrow: {
    color: C.text,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  waitTitle: {
    color: C.cyan,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 2,
  },
  waitSub: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
    marginBottom: 18,
    textAlign: 'center',
  },
  stepCard: {
    width: '100%',
    backgroundColor: '#0F142C',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
  },
  stepBorder: {
    borderTopWidth: 1,
    borderTopColor: '#1B2142',
  },
  stepIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#161C3B',
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconDone: {
    backgroundColor: C.cyan,
    borderColor: C.cyan,
  },
  stepIconActive: {
    borderColor: C.purple,
    backgroundColor: '#1E1A45',
  },
  stepTitle: { color: '#9BA5C9', fontSize: 12, fontWeight: '800' },
  stepDesc: { color: C.muted, fontSize: 10, marginTop: 2 },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: C.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#2A315A',
  },
  resultBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 4, 10, 0.94)',
    justifyContent: 'center',
    padding: 14,
  },
  resultCard: {
    maxHeight: '94%',
    backgroundColor: '#0A0D1D',
    borderWidth: 1.4,
    borderRadius: 24,
    padding: 16,
  },
  resultTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.2,
    textAlign: 'center',
    marginTop: 8,
  },
  resultSub: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.3,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 12,
  },
  metaBox: {
    backgroundColor: '#0F142B',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaDivider: {
    height: 1,
    backgroundColor: '#1B2142',
    marginVertical: 8,
  },
  metaLabel: { color: C.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  metaVal: { color: C.text, fontSize: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
  arrowHero: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 12,
  },
  dirLabel: { color: C.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  dirValue: { fontSize: 18, fontWeight: '900', letterSpacing: 1, marginTop: 2 },
  floorGlow: {
    width: 72,
    height: 16,
    borderRadius: 36,
    borderWidth: 1,
    marginTop: 2,
  },
  twoCol: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  threeCol: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  subPanel: {
    flex: 1,
    backgroundColor: '#0F142B',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 14,
    padding: 12,
  },
  subLabel: { color: C.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.9, marginBottom: 6 },
  trendTag: { fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
  ringWrap: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  ringText: { position: 'absolute', color: C.text, fontSize: 12, fontWeight: '900' },
  miniTile: {
    flex: 1,
    backgroundColor: '#0F142B',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 10,
  },
  miniVal: { color: C.text, fontSize: 11, fontWeight: '900' },
  levelLine: { color: C.text, fontSize: 10, fontWeight: '700', marginTop: 3 },
  stratItem: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  stratText: { color: '#C6D0EB', fontSize: 10, fontWeight: '700', flex: 1 },
  trendNote: {
    color: '#AAB5D6',
    fontSize: 11,
    lineHeight: 16,
    backgroundColor: '#0F142B',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  gotItBtn: {
    minHeight: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  gotItText: { color: '#050814', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  disclaimer: { color: C.muted, fontSize: 9, textAlign: 'center', lineHeight: 14 },
});
