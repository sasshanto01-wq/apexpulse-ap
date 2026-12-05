import http from "node:http";
import OpenAI from "openai";

const PORT = Number(process.env.PORT || 8787);
const HOST = "0.0.0.0";
const DEFAULT_MODEL = process.env.ROAR_MODEL || "qwen3.8-omni-flash";
const MAX_BODY_BYTES = 12 * 1024 * 1024;
const rateBuckets = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 12;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && ["/health", "/api/health"].includes(url.pathname)) {
    return send(res, 200, {
      ok: true,
      service: "ApexPulse AI backend",
      provider: "Roar AI",
      configured: Boolean(process.env.ROAR_API_KEY && process.env.ROAR_BASE_URL),
      model: DEFAULT_MODEL
    });
  }

  if (req.method !== "POST" || url.pathname !== "/api/analyze") {
    return send(res, 404, { error: { message: "Route not found" } });
  }

  const clientIp = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").toString().split(",")[0].trim();
  const now = Date.now();
  const bucket = rateBuckets.get(clientIp);
  if (!bucket || now - bucket.startedAt >= RATE_WINDOW_MS) {
    rateBuckets.set(clientIp, { startedAt: now, count: 1 });
  } else {
    bucket.count += 1;
    if (bucket.count > RATE_LIMIT) {
      res.setHeader("Retry-After", "60");
      return send(res, 429, { error: { message: "Too many analysis requests. Wait one minute and try again." } });
    }
  }

  if (!process.env.ROAR_API_KEY || !process.env.ROAR_BASE_URL) {
    return send(res, 503, { error: { message: "Roar AI credentials are not configured on the server" } });
  }

  try {
    const body = await readJson(req);
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return send(res, 400, { error: { message: "messages must be a non-empty array" } });
    }

    const allowedModels = new Set([
      "qwen3.8-omni-flash",
      "glm-5.3-flash",
      "qwen3.8-flash",
      "deepseek-v4.1-flash"
    ]);
    const requestedModel = typeof body.model === "string" ? body.model : DEFAULT_MODEL;
    const model = allowedModels.has(requestedModel) ? requestedModel : DEFAULT_MODEL;

    const client = new OpenAI({
      apiKey: process.env.ROAR_API_KEY,
      baseURL: process.env.ROAR_BASE_URL
    });

    const completion = await client.chat.completions.create({
      model,
      messages: body.messages,
      temperature: Number.isFinite(body.temperature) ? body.temperature : 0.2,
      max_tokens: Math.min(Number(body.max_tokens) || 900, 1600),
      ...(body.response_format ? { response_format: body.response_format } : {})
    });

    return send(res, 200, completion);
  } catch (error) {
    const status = Number(error?.status) >= 400 && Number(error?.status) < 600 ? Number(error.status) : 500;
    const message = status === 401 || status === 403
      ? "Roar AI rejected the server credentials or model access."
      : status === 429
        ? "Roar AI rate limit or account budget reached. Try again later."
        : status === 400
          ? (error?.message || "Invalid analysis request.")
          : "Analysis request failed. Check the backend logs and Roar AI configuration.";
    console.error("ApexPulse analysis error:", status, error?.message || error);
    return send(res, status, { error: { message } });
  }
});

function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(Object.assign(new Error("Request body must be valid JSON"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

server.listen(PORT, HOST, () => {
  console.log(`ApexPulse Roar backend listening on ${HOST}:${PORT}`);
});
