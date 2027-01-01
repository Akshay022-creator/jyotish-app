import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { askAI } from '../api/ai';
import { AdBanner } from '../ads';
import { BirthForm } from '../components/BirthForm';
import { Btn, Card, H1, H2, P, Screen, Spinner } from '../components/ui';
import { NAKSHATRAS } from '../core/astro';
import { matchKundli } from '../core/match';
import { kundliFromProfile } from './KundliScreen';
import { useStore, type Profile } from '../state/store';
import { colors } from '../theme';

export default function MilanScreen() {
  const { profile, settings, consumeCredit } = useStore();
  const [partner, setPartner] = useState<Profile | null>(null);
  const [aiText, setAiText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const result = useMemo(() => {
    if (!profile || !partner) return null;
    const a = kundliFromProfile(profile);
    const b = kundliFromProfile(partner);
    if (!a || !b) return null;
    const aMars = a.grahas.find((g) => g.key === 'mars')?.house ?? null;
    const bMars = b.grahas.find((g) => g.key === 'mars')?.house ?? null;
    return matchKundli(
      { name: profile.name, moonSign: a.moonSign, nakshatraIndex: NAKSHATRAS.indexOf(a.nakshatra) },
      { name: partner.name, moonSign: b.moonSign, nakshatraIndex: NAKSHATRAS.indexOf(b.nakshatra) },
      aMars,
      bMars
    );
  }, [profile, partner]);

  async function explain() {
    if (!result || !profile || !partner) return;
    setError('');
    if (!consumeCredit()) {
      setError('No free readings left today. Open Premium to get more.');
      return;
    }
    setLoading(true);
    const facts = [
      `Match between ${profile.name} and ${partner.name}.`,
      `Ashtakoota total ${result.total} of 36 — ${result.verdict}.`,
      ...result.kootas.map((k) => `${k.name}: ${k.got}/${k.max} — ${k.note}`),
      result.mangalDosha.note,
    ].join('\n');
    const res = await askAI('phrase', { kind: 'matching', facts }, settings);
    setLoading(false);
    if (res.ok) setAiText(res.text);
    else setError(res.error);
  }

  return (
    <Screen>
      <H1>Kundli Milan</H1>
      <P muted>The classical Ashtakoota matching — eight kootas, 36 points — plus Mangal dosha.</P>

      {!profile && (
        <Card>
          <P>Set your own birth details first (Kundli screen), then come back here.</P>
        </Card>
      )}

      {profile && (
        <Card>
          <H2>Your partner</H2>
          <BirthForm initial={partner} onSave={(p) => setPartner(p)} />
        </Card>
      )}

      {result && (
        <>
          <Card>
            <H2>{result.total} / 36 — {result.verdict}</H2>
            {result.kootas.map((k) => (
              <View key={k.name} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: colors.text, fontWeight: '600' }}>{k.name}</Text>
                  <Text style={{ color: k.got === 0 ? colors.danger : colors.gold, fontWeight: '700' }}>
                    {k.got} / {k.max}
                  </Text>
                </View>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{k.note}</Text>
              </View>
            ))}
            <P muted>{result.mangalDosha.note}</P>
          </Card>

          <Card>
            <H2>Plain words</H2>
            <Btn label="Explain this match" onPress={explain} disabled={loading} />
            {loading && <Spinner label="Writing..." />}
            {!!error && <Text style={{ color: colors.danger }}>{error}</Text>}
            {!!aiText && <P>{aiText}</P>}
          </Card>

          <AdBanner />
        </>
      )}
    </Screen>
  );
}
