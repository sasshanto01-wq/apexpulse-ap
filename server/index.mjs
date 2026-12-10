import http from 'node:http';
import {
  analyzeChartWithRoar,
  createRoarClient,
  DEFAULT_TEXT_MODEL,
  DEFAULT_VISION_MODEL,
  loadProjectEnv,
} from './roarClient.mjs';

loadProjectEnv();

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY_BYTES = 10 * 1024 * 1024;
const rateBuckets = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 12;

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body exceeds 10 MB limit.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON request body.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, {
      ok: true,
      provider: 'roar-ai',
      configured: Boolean(process.env.ROAR_API_KEY?.trim()),
      textModel: process.env.ROAR_MODEL?.trim() || DEFAULT_TEXT_MODEL,
      visionModel: process.env.ROAR_VISION_MODEL?.trim() || DEFAULT_VISION_MODEL,
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/models') {
    try {
      const client = createRoarClient();
      const list = await client.models.list();
      sendJson(res, 200, { data: list.data.map((m) => ({ id: m.id, owned_by: m.owned_by })) });
    } catch (err) {
      sendJson(res, err?.status || 502, { error: { message: err?.message || 'Failed to load models.' } });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/analyze') {
    const clientIp = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .toString()
      .split(',')[0]
      .trim();
    const now = Date.now();
    const bucket = rateBuckets.get(clientIp);
    if (!bucket || now - bucket.startedAt >= RATE_WINDOW_MS) {
      rateBuckets.set(clientIp, { startedAt: now, count: 1 });
    } else {
      bucket.count += 1;
      if (bucket.count > RATE_LIMIT) {
        sendJson(
          res,
          429,
          { error: { message: 'Too many analysis requests. Wait one minute and try again.' } },
          { 'Retry-After': '60' }
        );
        return;
      }
    }
    try {
      const body = await readJsonBody(req);
      const result = await analyzeChartWithRoar({
        symbol: body.symbol,
        timeframe: body.timeframe,
        indicators: body.indicators,
        candles: body.candles,
        imageBase64: body.imageBase64,
        imageMimeType: body.imageMimeType,
        model: body.model,
      });
      sendJson(res, 200, result);
    } catch (err) {
      const status = err?.status && Number.isInteger(err.status) ? err.status : 400;
      sendJson(res, status, { error: { message: err?.message || 'Analysis failed.' } });
    }
    return;
  }

  sendJson(res, 404, { error: { message: 'Not found' } });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ApexPulse Roar AI backend listening on http://0.0.0.0:${PORT}`);
});
