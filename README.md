# Jyotish

A real Android app for Vedic astrology, numerology, palm reading, face reading and prashna (question and answer).

Built with React Native (Expo SDK 58). No Expo Go: the APK is compiled by GitHub Actions and attached to a release.

## What is inside

| Feature | How it works |
| --- | --- |
| Kundli | Sidereal (Lahiri) chart computed on the phone: lagna, rashi, nakshatra + pada, graha positions, navamsa, Vimshottari dasha |
| Numerology | Mulank, bhagyank, life path, name / soul-urge / personality numbers, personal year and day |
| Palm reading | Photo -> vision model reports fixed observations -> classical palmistry rule table produces the reading |
| Face reading | Same design: observations from the photo, meaning from a fixed physiognomy table |
| Ask (prashna) | Question + your chart facts -> answer written from the chart only |
| Daily line | Personal day number + weekday lord |

The AI never invents numbers. It only phrases what the rule engine computed, and it is told never to predict death,
illness or accidents, never to give medical / legal / financial advice, and never to sell a remedy.

## How the AI is wired

The app never contains an API key. It calls your own Netlify function:

```
app  ->  https://<your-site>.netlify.app/api/ai  ->  Sarvam / Gemini / OpenAI
```

`netlify/functions/ai.js` tries the providers in order and falls back to the next one if a provider fails.

### 1. Deploy the server

1. Create a site on Netlify from this repo (build command: leave empty, publish directory: `public` — the
   `netlify.toml` already says so).
2. In Site settings -> Environment variables add at least one:
   - `SARVAM_API_KEY` (from dashboard.sarvam.ai) — text uses `sarvam-105b-conversations`, photos use `gemma4`
   - `GEMINI_API_KEY` — default model `gemini-3.8-flash`
   - `OPENAI_API_KEY` — default model `gpt-5.4-mini`
   - optional `APP_TOKEN` — a word you make up; the app must send the same value
   - optional model overrides: `SARVAM_MODEL`, `SARVAM_VISION_MODEL`, `GEMINI_MODEL`, `GEMINI_VISION_MODEL`, `OPENAI_MODEL`
3. Open the app -> Settings -> AI server, paste `https://<your-site>.netlify.app/api/ai` and the same app token.

Leave the AI server empty and the app still works: every screen falls back to the offline rule engine.

### 2. Build the APK

Push a tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions runs `expo prebuild` and `./gradlew assembleRelease`, uploads the APK as an artifact, and attaches it to
the release for the tag. Download it on the phone and install (allow "install unknown apps" once).

You can also run the workflow by hand from the Actions tab.

## Run it locally

```bash
npm install
npx expo start          # dev server
npx tsc --noEmit        # type check
npx expo export --platform android --output-dir dist   # check the JS bundles
```

## Ads and money

- AdMob banner + rewarded ad are wired in `src/ads.tsx` with Google's **test** unit ids in `src/config.ts`.
  Replace them with your own AdMob unit ids and the app id in `app.json` before publishing.
- Free plan: 3 AI readings a day. Watching a rewarded ad adds 2 more.
- Subscriptions: the Premium screen is built, the Play Billing purchase call is the next step once the Play Console
  products exist — see `docs/PLAY_STORE_SETUP.md`.

## Files worth knowing

- `src/core/astro.ts` — the chart engine (planetary positions, ascendant, nakshatra, dasha)
- `src/core/numerology.ts` — the number engine and the meaning table
- `src/core/palm.ts`, `src/core/face.ts` — observation types + rule tables
- `netlify/functions/ai.js` — the AI proxy with provider fallback and the guardrail prompts
- `docs/PLAY_STORE_SETUP.md` — the Play Store checklist

## Disclaimer

For guidance and reflection only. Not medical, legal or financial advice.
