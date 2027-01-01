export const APP_NAME = 'Jyotish';
export const APP_VERSION = '1.0.0';

/**
 * The AI proxy (netlify/functions/ai.js). Leave empty to run the app on the
 * offline rule engine only. You can also set this inside the app:
 * Settings -> AI server.
 */
export const DEFAULT_API_BASE = 'https://jyotish-ai-uk83.netlify.app/api/ai';

/** Optional shared secret that your proxy checks (env APP_TOKEN on Netlify). */
export const DEFAULT_APP_TOKEN = '';

export const FREE_READINGS_PER_DAY = 3;
export const AD_BONUS_READINGS = 2;

export const PRIVACY_URL = 'https://jyotish-app.netlify.app/privacy.html';

/** AdMob unit ids. These are Google's TEST ids - replace before publishing. */
export const AD_UNITS = {
  banner: 'ca-app-pub-3940256099942544/6300978111',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
};
