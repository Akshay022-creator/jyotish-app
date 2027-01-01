import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { showRewardedAd } from '../ads';
import { Btn, Card, H1, H2, P, Pill, Screen } from '../components/ui';
import { AD_BONUS_READINGS, FREE_READINGS_PER_DAY } from '../config';
import { useStore } from '../state/store';
import { colors } from '../theme';

const PLANS = [
  { id: 'monthly', name: 'Monthly', price: '\u20B999 / month', note: 'Unlimited readings, no ads' },
  { id: 'yearly', name: 'Yearly', price: '\u20B9499 / year', note: 'Two months free' },
];

export default function PremiumScreen() {
  const { premium, credits, addCredits } = useStore();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function watchAd() {
    setBusy(true);
    setMsg('');
    const ok = await showRewardedAd();
    setBusy(false);
    if (ok) {
      addCredits(AD_BONUS_READINGS);
      setMsg(`Done \u2014 ${AD_BONUS_READINGS} more readings added.`);
    } else {
      setMsg('The ad did not finish, so nothing was added.');
    }
  }

  return (
    <Screen>
      <H1>Premium</H1>

      <Card>
        <H2>Your plan</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
          <Pill label={premium ? 'Premium' : 'Free'} />
          <Pill label={`${credits} readings left today`} tone="info" />
        </View>
        <P muted>
          Free plan: {FREE_READINGS_PER_DAY} AI readings a day. Ads help keep the app free.
        </P>
      </Card>

      <Card>
        <H2>Watch an ad</H2>
        <P>Get {AD_BONUS_READINGS} more readings today by watching one short video ad.</P>
        <Btn label={busy ? 'Loading ad...' : 'Watch ad'} onPress={watchAd} disabled={busy} />
        {!!msg && <Text style={{ color: colors.muted }}>{msg}</Text>}
      </Card>

      <Card>
        <H2>Subscription</H2>
        {PLANS.map((p) => (
          <View key={p.id} style={{ marginBottom: 10 }}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{p.name}</Text>
            <Text style={{ color: colors.gold }}>{p.price}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{p.note}</Text>
          </View>
        ))}
        <Btn label="Subscribe" onPress={() => setMsg('Subscriptions open after the Play Store release.')} />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Paid plans are billed through Google Play. Cancel any time in Play Store → Subscriptions.
        </Text>
      </Card>
    </Screen>
  );
}
