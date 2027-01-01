import React from 'react';
import { View } from 'react-native';
import mobileAds, {
  AdEventType,
  BannerAd,
  BannerAdSize,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';

import { AD_UNITS } from './config';

let started = false;

export function initAds(): void {
  if (started) return;
  started = true;
  mobileAds()
    .initialize()
    .catch((e: unknown) => console.warn('AdMob init failed', e));
}

export function AdBanner() {
  return (
    <View style={{ alignItems: 'center', marginVertical: 8 }}>
      <BannerAd
        unitId={AD_UNITS.banner}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={(e) => console.warn('Banner failed', e)}
      />
    </View>
  );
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
      const ad = RewardedAd.createForAdRequest(AD_UNITS.rewarded, {
        requestNonPersonalizedAdsOnly: true,
      });
      let earned = false;
      const unsubs: (() => void)[] = [];
      unsubs.push(
        ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
          ad.show().catch(() => finish(false));
        })
      );
      unsubs.push(
        ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
          earned = true;
        })
      );
      unsubs.push(
        ad.addAdEventListener(AdEventType.CLOSED, () => {
          unsubs.forEach((u) => u());
          finish(earned);
        })
      );
      unsubs.push(
        ad.addAdEventListener(AdEventType.ERROR, () => {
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
