# Getting Jyotish on the Play Store

Everything here is a one-time setup. Do it in this order.

## 1. Play Console account

1. Sign up at play.google.com/console — one-time **$25** (about ₹2,100) fee, paid by card.
2. Complete identity verification (Aadhaar/PAN + address) and add a payments profile with your bank account, so that
   Google can pay you ad and subscription money later.
3. If this is a new **personal** developer account, Google requires a closed test first: **12 testers for 14 days**
   before you can publish to production. Recruit classmates for this.

## 2. Create the app

- App name: **Jyotish — Vedic Astrology**
- Default language: English (India)
- App or game: App. Free.
- Category: Lifestyle (or "Books & Reference")

## 3. App content forms (Play Console -> App content)

- **Privacy policy URL**: `https://<your-site>.netlify.app/privacy.html` (the page is already in `public/privacy.html`).
- **Ads**: "Yes, my app contains ads".
- **Data safety**: say that the app collects — *Photos* (for palm/face reading, processed, not stored) and
  *Device or other IDs* (AdMob). No data is shared with third parties beyond the AI provider that processes the photo.
- **Content rating**: fill the questionnaire; astrology apps come out as "Everyone" / "Guidance".
- **Target audience**: 13+ (not children).
- **Financial features**: none.
- Add the disclaimer in the description: *For guidance and reflection only. Not medical, legal or financial advice.*

## 4. AdMob (money from ads)

1. Create an AdMob account at admob.google.com with the same Google account.
2. Add the app (Android, "not listed on a store yet").
3. Create three ad units: **Banner**, **Rewarded**, **Interstitial**. Copy each unit id.
4. Put them into `src/config.ts` (`AD_UNITS`) and put the AdMob **app id** (`ca-app-pub-...~...`) into
   `app.json` -> `expo.plugins` -> `react-native-google-mobile-ads` -> `androidAppId`.
5. The ids that ship now are Google's test ids — they show test ads and earn nothing.

## 5. A signing key (needed for the Play Store)

The APK from GitHub Actions is signed with the debug key, which is fine for sideloading but **not** for the Play Store.

On your Mac:

```bash
keytool -genkeypair -v -keystore jyotish-upload.keystore -alias jyotish \
  -keyalg RSA -keysize 2048 -validity 10000
```

Keep the keystore file and its passwords safe (you cannot re-upload the app without them). Then in GitHub ->
Settings -> Secrets and variables -> Actions, add:

- `KEYSTORE_BASE64` — `base64 -i jyotish-upload.keystore`
- `KEYSTORE_PASSWORD`
- `KEY_ALIAS` — `jyotish`
- `KEY_PASSWORD`

and add the signing config to `android/app/build.gradle` in the workflow (a small step we can add when you get here).
The Play Store wants an **AAB**: change `assembleRelease` to `bundleRelease` in `.github/workflows/android.yml`.

## 6. Play Billing (money from subscriptions)

1. Play Console -> Monetise -> Products -> Subscriptions. Create two:
   - `jyotish_monthly` — ₹99 / month
   - `jyotish_yearly` — ₹499 / year
2. Turn on "Monetisation setup" (merchant account — Google uses the same payments profile).
3. Then the app needs the purchase call: `react-native-iap` with `initConnection`, `fetchProducts`,
   `requestSubscription`, and `getAvailablePurchases` for "restore". That is the next code step — the Premium screen is
   already there, only the purchase button is not wired yet.

## 7. Upload and test

1. Play Console -> Testing -> Internal testing -> create a release -> upload the `.aab`.
2. Add yourself and a few friends as testers, install from the Play link, check that:
   - a kundli computes (check lagna and moon sign against a known chart),
   - the AI explanation comes back (this proves your Netlify function + API key work),
   - a palm photo gives a reading,
   - the banner shows and the rewarded ad gives +2 readings.
3. Then promote to Closed testing (12 testers / 14 days) and finally Production.

## Costs to expect

| Item | Cost |
| --- | --- |
| Play Console account | $25 once (~₹2,100) |
| Netlify hosting + function | free tier is enough to start |
| Sarvam API | pay per use — a reading is a few paise |
| AdMob | free |
