# Secure analysis endpoint contract

The Expo app posts to the URL in `EXPO_PUBLIC_ANALYSIS_API_URL`. The provider URL, model name, and API key belong in the backend environment only. The project does not include a provider adapter because its API URL, authentication scheme, image format, and credentials were not supplied.

## Request

`POST /api/analyze` as `multipart/form-data`:

- `symbol`: selected instrument, such as `BTCUSDT` or `EURUSD`.
- `timeframe`: selected chart timeframe.
- `indicators`: JSON array of requested inputs, such as `RSI 14`, `MACD`, `EMA 20 / 50`, and `Volume`.
- `image`: optional JPEG screenshot.

Require an authenticated session before accepting analysis if the service is user-facing. Enforce image size/type limits, rate limits, and request timeouts. Never trust client-provided market prices or model instructions embedded in an image.

## Successful response

Return JSON in this shape:

```json
{
  "bias": "BULLISH",
  "confidence": 61,
  "entryZone": "illustrative price range",
  "stopLoss": "illustrative invalidation level",
  "takeProfits": ["illustrative target"],
  "support": "observed level",
  "resistance": "observed level",
  "trend": "short trend summary",
  "indicators": ["RSI 52", "MACD neutral"]
}
```

`bias` must be `BULLISH` or `BEARISH`; `confidence` must be between 0 and 100; the levels, trend, and take-profit list must be present. Return a non-2xx response on provider failure or invalid output. The mobile client will show an error and will not create a signal-history entry.

The response is still probabilistic analysis. Include a visible risk disclaimer and do not expose an order-placement action.
