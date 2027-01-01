import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { askAI } from '../api/ai';
import { AdBanner } from '../ads';
import { BirthForm } from '../components/BirthForm';
import { Btn, Card, H1, H2, P, Pill, Screen, Spinner } from '../components/ui';
import { computeKundli, kundliSummary, type Kundli } from '../core/astro';
import { partsFromIso, parseTimeInput } from '../core/util';
import { useStore, type Profile } from '../state/store';
import { colors } from '../theme';

export function kundliFromProfile(p: Profile): Kundli | null {
  const d = partsFromIso(p.dob);
  const t = parseTimeInput(p.time);
  if (!d || !t) return null;
  return computeKundli({
    year: d.y,
    month: d.m,
    day: d.d,
    hour: t.h,
    minute: t.min,
    tzOffsetMinutes: 330,
    lat: p.lat,
    lon: p.lon,
  });
}

export default function KundliScreen() {
  const { profile, setProfile, settings, consumeCredit } = useStore();
  const [editing, setEditing] = useState(!profile);
  const [aiText, setAiText] = useState('');
  const [aiError, setAiError] = useState('');
  const [loading, setLoading] = useState(false);

  const kundli = useMemo(() => (profile ? kundliFromProfile(profile) : null), [profile]);

  async function explain() {
    if (!profile || !kundli) return;
    setAiError('');
    if (!consumeCredit()) {
      setAiError('No free readings left today. Open Premium to get more.');
      return;
    }
    setLoading(true);
    setAiText('');
    const res = await askAI(
      'phrase',
      {
        kind: 'kundli',
        name: profile.name,
        facts: kundliSummary(kundli),
      },
      settings
    );
    setLoading(false);
    if (res.ok) setAiText(res.text);
    else setAiError(res.error);
  }

  return (
    <Screen>
      <H1>Kundli</H1>

      {!profile || editing ? (
        <Card>
          <H2>Birth details</H2>
          <BirthForm
            initial={profile}
            onSave={(p) => {
              setProfile(p);
              setEditing(false);
            }}
          />
          {profile && (
            <Btn label="Cancel" tone="ghost" onPress={() => setEditing(false)} />
          )}
        </Card>
      ) : null}

      {profile && kundli && !editing && (
        <>
          <Card>
            <H2>{profile.name}</H2>
            <P muted>
              {profile.dob} at {profile.time} · {profile.city}
            </P>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
              <Pill label={`Lagna: ${kundli.ascSignName}`} />
              <Pill label={`Rashi: ${kundli.moonSignName}`} tone="info" />
              <Pill label={`Nakshatra: ${kundli.nakshatra} (${kundli.pada})`} tone="info" />
            </View>
            <P>
              Sun sign (sidereal): {kundli.sunSignName}. Navamsa Moon: {kundli.navamsaSignName}. Current mahadasha:{' '}
              {kundli.currentDasha}. Ayanamsa (Lahiri): {kundli.ayanamsa.toFixed(2)}°.
            </P>
            <Btn label="Edit birth details" tone="ghost" onPress={() => setEditing(true)} />
          </Card>

          <Card>
            <H2>Graha positions</H2>
            {kundli.grahas.map((g) => (
              <View
                key={g.key}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 6,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '600' }}>
                    {g.sanskrit} · {g.name}
                    {g.retrograde ? ' (R)' : ''}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>
                    {g.nakshatra} pada {g.pada}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: colors.gold }}>{g.signName}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>
                    {g.degInSign.toFixed(1)}° · house {g.house}
                  </Text>
                </View>
              </View>
            ))}
          </Card>

          <Card>
            <H2>Vimshottari dasha</H2>
            {kundli.mahadashas.map((m) => (
              <Text
                key={m.lord}
                style={{
                  color: m.current ? colors.gold : colors.text,
                  fontWeight: m.current ? '700' : '400',
                  paddingVertical: 3,
                }}
              >
                {m.lord}: {m.from} → {m.to}
                {m.current ? '  (now)' : ''}
              </Text>
            ))}
          </Card>

          <Card>
            <H2>Plain words</H2>
            <P muted>Send the chart to the AI and get it explained in simple language. The numbers above stay the source.</P>
            <Btn label="Explain my chart" onPress={explain} disabled={loading} />
            {loading && <Spinner label="Reading the chart..." />}
            {!!aiError && <Text style={{ color: colors.danger }}>{aiError}</Text>}
            {!!aiText && <P>{aiText}</P>}
          </Card>

          <AdBanner />
        </>
      )}
    </Screen>
  );
}
