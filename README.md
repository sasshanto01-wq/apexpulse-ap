# ApexPulse AI

A mobile-first Expo / React Native trading analysis workspace for iOS and Android. The project is based on the supplied ApexPulse starter and keeps its original ZIP unchanged.

## Run the app

1. Install Node.js and Expo Go.
2. In this directory, run `npm install`.
3. Run `npx expo start`.
4. Open the QR code in Expo Go on Android or iOS.

## Build an installable Android APK

The `preview` EAS profile is configured for an internal APK. After signing in to an Expo account and linking this app once, run `npx --yes eas-cli@latest build --platform android --profile preview`. The build page provides the APK download when it completes. EAS Build has a free monthly quota; paid plans can incur usage-based charges after included credits are exhausted.

## Included

- First-run onboarding for experience, market interests, and risk preference.
- Dark trading dashboard with concise quote rows and signal history.
- Searchable Forex, crypto, stocks, indices, and commodity watchlist.
- Live Binance spot candles and streaming price updates for BTCUSDT and ETHUSDT when the device is online.
- Explicit SAMPLE labels for Forex, stocks, and indices, which need a configured licensed data provider.
- Screenshot upload from the photo library.
- A backend analysis client that validates a structured result before displaying and saving it.
- Signal history, local profile demo, preferences, and device-local persistence.
- Reduced-motion-aware onboarding and signal entrances.
- No broker connection, order placement, or auto-trading.

## Configure AI analysis

The mobile client never contains model credentials. Configure `EXPO_PUBLIC_ANALYSIS_API_URL` as the URL of your authenticated HTTPS backend, then restart Expo. See [`server/README.md`](server/README.md) for the request and response contract. The backend should keep provider keys on the server, authenticate users, validate model output, and rate limit uploads.

Without this endpoint configured, the Analyze screen explains that AI is unavailable and displays no fabricated prediction. The client accepts optional screenshot input; without an image, the backend can analyze the selected symbol and timeframe from its own market data.

## Market data

Crypto uses Binance public spot klines over HTTPS and a WebSocket stream. This is a market data connection, not a trade connection. Other asset classes remain SAMPLE until an authorized market-data backend is added. Do not relabel sample quotes as live.

## Sign-in status

The profile form is a local demo profile for layout and preference testing. It does not authenticate users or transmit passwords. Connect a production authentication service before enabling real accounts or cross-device sync.

## Risk notice

All directional outputs are probabilistic analysis, not guaranteed outcomes or financial advice. Prices and analysis can be wrong or delayed. This app does not execute trades.
