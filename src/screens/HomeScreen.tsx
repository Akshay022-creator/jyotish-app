import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AdBanner } from '../ads';
import { useNav, type Route } from '../nav';
import { birthNumbers } from '../core/numerology';
import { dailyLine } from '../core/daily';
import { dateFromIso } from '../core/util';
import { useStore } from '../state/store';
import { colors, radius } from '../theme';
import { Card, H1, H2, P, Screen } from '../components/ui';

const FEATURES: { route: Route; title: string; blurb: string; glyph: string }[] = [
  { route: 'kundli', title: 'Kundli', blurb: 'Chart, yogas, vargas, dasha, transits', glyph: '\u2609' },
  { route: 'milan', title: 'Kundli Milan', blurb: 'Ashtakoota matching, 36 points', glyph: '\u2764' },
  { route: 'panchang', title: 'Panchang', blurb: 'Tithi, nakshatra, transits today', glyph: '\u263D' },
  { route: 'numerology', title: 'Numerology', blurb: 'Mulank, bhagyank, name numbers', glyph: '\u2460' },
  { route: 'palm', title: 'Palm reading', blurb: 'Photograph your palm', glyph: '\u270B' },
  { route: 'face', title: 'Face reading', blurb: 'Photograph your face', glyph: '\u263A' },
  { route: 'ask', title: 'Ask a question', blurb: 'Prashna, answered from your chart', glyph: '?' },
  { route: 'premium', title: 'Premium', blurb: 'More readings, no ads', glyph: '\u2726' },
];

export default function HomeScreen() {
  const { go } = useNav();
  const { profile, credits, premium } = useStore();

  const today = useMemo(() => new Date(), []);
  const daily = useMemo(() => {
    if (!profile) return null;
    const dob = dateFromIso(profile.dob);
    if (!dob) return null;
    const b = birthNumbers(dob, today);
    return { n: b.personalDay, line: dailyLine(b.personalDay, today) };
  }, [profile, today]);

  return (
    <Screen>
      <H1>Jyotish</H1>
      <P muted>
        {profile ? `Namaste, ${profile.name}.` : 'Set your birth details in Kundli to unlock the full chart.'}
      </P>

      {daily && (
        <Card>
          <H2>Today</H2>
          <P>{daily.line}</P>
        </Card>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {FEATURES.map((f) => (
          <Pressable
            key={f.route}
            onPress={() => go(f.route)}
            style={{
              width: '48%',
              backgroundColor: colors.card,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 14,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: colors.gold, fontSize: 22, marginBottom: 6 }}>{f.glyph}</Text>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{f.title}</Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{f.blurb}</Text>
          </Pressable>
        ))}
      </View>

      <Card>
        <H2>Readings left today</H2>
        <P>{premium ? 'Premium: unlimited AI readings.' : `${credits} of your free AI readings are left. They reset every day.`}</P>
        {!premium && (
          <Pressable onPress={() => go('premium')}>
            <Text style={{ color: colors.gold, fontWeight: '700' }}>Get more readings</Text>
          </Pressable>
        )}
      </Card>

      <AdBanner />

      <Text style={{ color: colors.muted, fontSize: 11, marginTop: 8 }}>
        For guidance and reflection. Jyotish does not replace medical, legal or financial advice.
      </Text>
    </Screen>
  );
}
