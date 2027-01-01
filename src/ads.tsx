// Ads are switched off in this build: the AdMob native module is being kept
// out while we find out why the app was crashing on start.
// The full implementation is kept in src/ads_real.tsx.bak for when it returns.

export function initAds(): void {
  // no-op
}

export function AdBanner() {
  return null;
}

export function showRewardedAd(): Promise<boolean> {
  return Promise.resolve(false);
}
