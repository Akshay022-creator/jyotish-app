import React from 'react';
import { View } from 'react-native';

import { AD_UNITS } from './config';

// The ads SDK is loaded lazily and behind try/catch: if the native module is
// missing or the SDK refuses to start, the app must still open.
let adsModule: any = null;

function getAds(): any {
  if (adsModule !== null) return adsModule;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    adsModule = require('react-native-google-mobile-ads');
  } catch (e) {
    console.warn('Ads module not available', e);
    adsModule = false;
  }
  return adsModule;
}

let started = false;

export function initAds(): void {
  if (started) return;
  started = true;
  try {
    const ads = getAds();
    if (!ads) return;
    ads
      .default()
      .initialize()
      .catch((e: unknown) => console.warn('AdMob init failed', e));
  } catch (e) {
    console.warn('AdMob init threw', e);
  }
}

export function AdBanner() {
  const ads = getAds();
  if (!ads) return null;
  try {
    const Banner = ads.BannerAd;
    return (
      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <Banner
          unitId={AD_UNITS.banner}
          size={ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdFailedToLoad={(e: unknown) => console.warn('Banner failed', e)}
        />
      </View>
    );
  } catch (e) {
    console.warn('Banner render failed', e);
    return null;
  }
}

/** Shows a rewarded ad. Resolves true only if the user watched it to the end. */
export function showRewardedAd(): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    try {
      const ads = getAds();
      if (!ads) {
        finish(false);
        return;
      }
      const ad = ads.RewardedAd.createForAdRequest(AD_UNITS.rewarded, {
        requestNonPersonalizedAdsOnly: true,
      });
      let earned = false;
      const unsubs: (() => void)[] = [];
      unsubs.push(
        ad.addAdEventListener(ads.RewardedAdEventType.LOADED, () => {
          ad.show().catch(() => finish(false));
        })
      );
      unsubs.push(
        ad.addAdEventListener(ads.RewardedAdEventType.EARNED_REWARD, () => {
          earned = true;
        })
      );
      unsubs.push(
        ad.addAdEventListener(ads.AdEventType.CLOSED, () => {
          unsubs.forEach((u) => u());
          finish(earned);
        })
      );
      unsubs.push(
        ad.addAdEventListener(ads.AdEventType.ERROR, () => {
          unsubs.forEach((u) => u());
          finish(false);
        })
      );
      ad.load();
      setTimeout(() => finish(earned), 45000);
    } catch (e) {
      console.warn('Rewarded ad failed', e);
      finish(false);
    }
  });
}
