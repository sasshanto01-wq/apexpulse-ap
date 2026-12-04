# Optional secure-backend path

The current mobile app can connect directly to FreeModel from Profile → AI connection. A separate backend is not required for personal use. The user supplies their own FreeModel key, which is stored in Android encrypted storage and is never bundled in the APK.

For a public multi-user release, use a secured HTTPS backend instead of collecting and storing a separate provider key on every phone. Keep provider credentials server-side, authenticate users, validate model output, and rate limit uploads. The mobile app currently integrates directly with FreeModel; this document is guidance for a future backend, not a configuration step required to use the current build.
