# Roar AI Backend & Provider Options

The mobile app supports two AI connection modes in **Profile → AI connection**:

1. **Roar AI (Backend)** — Connects to the local or hosted Node server (`server/index.mjs`), which uses the official `openai` SDK pointed at `https://api.roar-ai.com/v1` and reads `ROAR_API_KEY` from `.env` on the server side. The key is never bundled into the mobile app.
2. **FreeModel (Direct)** — Optional direct connection where the user enters their own FreeModel API key, stored in Android encrypted storage (`expo-secure-store`).

## Running the Roar AI backend

1. Ensure `.env` contains `ROAR_API_KEY=...` (`.env` is listed in `.gitignore`).
2. Start the server:
   ```bash
   npm run server
   ```
3. Run the `llama-3.3-70b` gateway check:
   ```bash
   npm run test:roar
   ```

## Endpoints

- `GET /health` — Returns backend readiness and active Roar AI model defaults (`llama-3.3-70b` for live candle analysis, `gemini-3.8-flash` for chart screenshots).
- `GET /api/models` — Lists models from Roar AI via the server-side `openai` client.
- `POST /api/analyze` — Accepts JSON (`symbol`, `timeframe`, `indicators`, `candles`, `imageBase64`, `imageMimeType`) and returns validated probabilistic signal JSON.
