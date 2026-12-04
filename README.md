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
- Direct FreeModel vision analysis for uploaded chart screenshots and recent live Binance crypto candles.
- API keys encrypted on-device with Expo SecureStore; the build contains no provider key.
- Dynamic model discovery, restricted to the provider’s published free models that report Vision capability, with clear quota/authentication errors.
- Signal history, local profile demo, preferences, and device-local persistence.
- Reduced-motion-aware onboarding and signal entrances.
- No broker connection, order placement, or auto-trading.

## Connect free AI analysis

1. Create a FreeModel account at [freemodel.in](https://freemodel.in), complete any account verification shown in its dashboard, and create an API key with model-list and inference access.
2. In ApexPulse, open **Profile → AI connection**, paste the key into the app, and tap **Connect FreeModel**.
3. Choose one of the free vision models the app discovers. Then open **Analyze**, upload a screenshot, or analyze currently streaming BTC/ETH candles.

The key is stored in Android encrypted storage on this device. Do not send it in chat or add it to an `EXPO_PUBLIC_` variable. FreeModel currently documents a free token allowance, verification requirement, rate limits, image support and a 5 MB per-image limit; availability and allowances can change. See [FreeModel free plan](https://freemodel.in/docs/free-plan) and [vision guide](https://freemodel.in/docs/vision). Images are sent to FreeModel for analysis.

Forex, stock and index quotes in this app are sample values until a licensed live-data source is connected. For those markets, upload a real chart screenshot before requesting an analysis. The AI result is probabilistic analysis, not a guaranteed outcome or financial advice.

## Market data

Crypto uses Binance public spot klines over HTTPS and a WebSocket stream. This is a market data connection, not a trade connection. Other asset classes remain SAMPLE until an authorized market-data backend is added. Do not relabel sample quotes as live.

## Sign-in status

The profile form is a local demo profile for layout and preference testing. It does not authenticate users or transmit passwords. Connect a production authentication service before enabling real accounts or cross-device sync.

## Risk notice

All directional outputs are probabilistic analysis, not guaranteed outcomes or financial advice. Prices and analysis can be wrong or delayed. This app does not execute trades.
