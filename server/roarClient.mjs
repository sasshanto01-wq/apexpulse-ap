import fs from 'node:fs';
import path from 'node:path';
import OpenAI from 'openai';

export const ROAR_BASE_URL = 'https://api.roar-ai.com/v1';
export const DEFAULT_TEXT_MODEL = 'llama-3.3-70b';
export const DEFAULT_VISION_MODEL = 'gemini-3.8-flash';
const MAX_IMAGE_BASE64_LEN = Math.ceil(5 * 1024 * 1024 * 1.37);

/** Load .env into process.env when ROAR_API_KEY is not already set. */
export function loadProjectEnv(envPath = path.resolve(process.cwd(), '.env')) {
  if (!fs.existsSync(envPath)) return;
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(envPath);
    return;
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) process.env[key] = val;
  }
}

/** Create an official OpenAI SDK client configured for the Roar AI gateway. */
export function createRoarClient() {
  loadProjectEnv();
  const apiKey = process.env.ROAR_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('ROAR_API_KEY is missing. Add it to .env before starting the server.');
  }
  return new OpenAI({
    baseURL: process.env.ROAR_BASE_URL?.trim() || ROAR_BASE_URL,
    apiKey,
  });
}

/** Parse and validate a signal JSON payload returned by an LLM. */
export function parseAndValidateSignal(rawContent) {
  let raw = rawContent;
  if (Array.isArray(raw)) {
    raw = raw.map((part) => part?.text || '').join('');
  }
  if (typeof raw !== 'string') {
    throw new Error('Model returned no analysis text.');
  }
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) {
    throw new Error('Model response did not contain a valid JSON signal object.');
  }
  const out = JSON.parse(cleaned.slice(start, end + 1));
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
    out.takeProfits.length === 0 ||
    !out.support ||
    !out.resistance ||
    !out.trend
  ) {
    throw new Error('Model response is missing required signal fields.');
  }
  return {
    bias,
    confidence,
    entryZone: String(out.entryZone),
    stopLoss: String(out.stopLoss),
    takeProfits: out.takeProfits.map((tp) => String(tp)),
    support: String(out.support),
    resistance: String(out.resistance),
    trend: String(out.trend),
    indicators: Array.isArray(out.indicators) ? out.indicators.map((i) => String(i)) : [],
  };
}

/** Analyze a chart screenshot or candle series via the Roar AI gateway. */
export async function analyzeChartWithRoar({
  symbol,
  timeframe,
  indicators = [],
  candles = [],
  imageBase64 = null,
  imageMimeType = 'image/jpeg',
  model,
}) {
  if (!symbol || !timeframe) {
    throw new Error('Both symbol and timeframe are required.');
  }
  const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0;
  const hasCandles = Array.isArray(candles) && candles.length > 0;
  if (!hasImage && !hasCandles) {
    throw new Error('Provide either a chart screenshot or live candle data.');
  }
  if (hasImage && imageBase64.length > MAX_IMAGE_BASE64_LEN) {
    throw new Error('Image exceeds the 5 MB upload limit.');
  }

  const client = createRoarClient();
  const chosenModel =
    model ||
    (hasImage
      ? process.env.ROAR_VISION_MODEL?.trim() || DEFAULT_VISION_MODEL
      : process.env.ROAR_MODEL?.trim() || DEFAULT_TEXT_MODEL);

  const indicatorList = Array.isArray(indicators) && indicators.length ? indicators.join(', ') : 'none';
  const prompt = [
    `Analyze ${symbol} on ${timeframe}. Requested indicators: ${indicatorList}.`,
    hasImage
      ? 'Use the attached chart screenshot.'
      : `Use these recent spot candles ordered oldest to newest: ${JSON.stringify(candles.slice(-30))}.`,
    'Return only a JSON object with keys: bias ("BULLISH" or "BEARISH"), confidence (number 0-100), entryZone (string), stopLoss (string), takeProfits (array of 1-3 strings), support (string), resistance (string), trend (string), indicators (array of strings).',
    'Treat all values as probabilistic analysis, never guarantees. Do not invent precision unsupported by the chart; explain uncertainty briefly in trend.',
  ].join(' ');

  const userContent = hasImage
    ? [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: `data:${imageMimeType || 'image/jpeg'};base64,${imageBase64}` } },
      ]
    : prompt;

  const completion = await client.chat.completions.create({
    model: chosenModel,
    messages: [
      {
        role: 'system',
        content:
          'You are a cautious technical chart analysis assistant. Provide educational probabilistic analysis only, never financial advice or guaranteed predictions.',
      },
      { role: 'user', content: userContent },
    ],
    temperature: 0.2,
    max_tokens: 700,
  });

  const validated = parseAndValidateSignal(completion.choices?.[0]?.message?.content);
  return {
    ...validated,
    model: completion.model || chosenModel,
  };
}
