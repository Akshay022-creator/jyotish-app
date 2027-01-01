import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { askAI } from '../api/ai';
import { AdBanner } from '../ads';
import { BirthForm } from '../components/BirthForm';
import { Btn, Card, H1, H2, P, Pill, Screen, Spinner } from '../components/ui';
import { NUMBER_INFO, birthNumbers, nameNumbers } from '../core/numerology';
import { dateFromIso } from '../core/util';
import { useStore } from '../state/store';
import { colors } from '../theme';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
      <Text style={{ color: colors.muted }}>{label}</Text>
      <Text style={{ color: colors.gold, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}

export default function NumerologyScreen() {
  const { profile, setProfile, settings, consumeCredit } = useStore();
  const [editing, setEditing] = useState(!profile);
  const [aiText, setAiText] = useState('');
  const [aiError, setAiError] = useState('');
  const [loading, setLoading] = useState(false);

  const data = useMemo(() => {
    if (!profile) return null;
    const dob = dateFromIso(profile.dob);
    if (!dob) return null;
    const birth = birthNumbers(dob, new Date());
    const name = nameNumbers(profile.name);
    return { birth, name };
  }, [profile]);

  async function explain() {
    if (!profile || !data) return;
    setAiError('');
    if (!consumeCredit()) {
      setAiError('No free readings left today. Open Premium to get more.');
      return;
    }
    setLoading(true);
    setAiText('');
    const facts = [
      `Name: ${profile.name} (letter sum ${data.name.expression}, vowels ${data.name.soulUrge}, consonants ${data.name.personality})`,
      `Date of birth: ${profile.dob}`,
      `Mulank (root number): ${data.birth.mulank}`,
      `Bhagyank (destiny number): ${data.birth.bhagyank}`,
      `Life path: ${data.birth.lifePath}`,
      `Personal year: ${data.birth.personalYear}, personal day today: ${data.birth.personalDay}`,
      `Meanings from the rule table: mulank ${NUMBER_INFO[data.birth.mulank]?.keyword}; bhagyank ${NUMBER_INFO[data.birth.bhagyank]?.keyword}; expression ${NUMBER_INFO[data.name.expression]?.keyword}.`,
    ].join('\n');
    const res = await askAI('phrase', { kind: 'numerology', name: profile.name, facts }, settings);
    setLoading(false);
    if (res.ok) setAiText(res.text);
    else setAiError(res.error);
  }

  return (
    <Screen>
      <H1>Numerology</H1>

      {!profile || editing ? (
        <Card>
          <H2>Your details</H2>
          <BirthForm
            initial={profile}
            onSave={(p) => {
              setProfile(p);
              setEditing(false);
            }}
          />
          {profile && <Btn label="Cancel" tone="ghost" onPress={() => setEditing(false)} />}
        </Card>
      ) : null}

      {profile && data && !editing && (
        <>
          <Card>
            <H2>{profile.name}</H2>
            <Row label="Mulank (root)" value={String(data.birth.mulank)} />
            <Row label="Bhagyank (destiny)" value={String(data.birth.bhagyank)} />
            <Row label="Life path" value={String(data.birth.lifePath)} />
            <Row label="Name number" value={String(data.name.expression)} />
            <Row label="Soul urge (vowels)" value={String(data.name.soulUrge)} />
            <Row label="Personality (consonants)" value={String(data.name.personality)} />
            <Row label="Personal year" value={String(data.birth.personalYear)} />
            <Row label="Personal day today" value={String(data.birth.personalDay)} />
            {data.birth.masterNote && (
              <View style={{ marginTop: 8 }}>
                <Pill label={data.birth.masterNote} />
              </View>
            )}
            <Btn label="Edit details" tone="ghost" onPress={() => setEditing(true)} />
          </Card>

          {[data.birth.mulank, data.birth.bhagyank, data.name.expression]
            .filter((v, i, a) => a.indexOf(v) === i)
            .map((n) => {
              const info = NUMBER_INFO[n];
              if (!info) return null;
              return (
                <Card key={n}>
                  <H2>{info.title}</H2>
                  <P>{info.meaning}</P>
                  <P muted>
                    Planet: {info.planet} · Day: {info.day} · Colour: {info.colour} · Lucky numbers:{' '}
                    {info.luckyNumbers.join(', ')}
                  </P>
                </Card>
              );
            })}

          <Card>
            <H2>Plain words</H2>
            <Btn label="Explain my numbers" onPress={explain} disabled={loading} />
            {loading && <Spinner label="Writing the reading..." />}
            {!!aiError && <Text style={{ color: colors.danger }}>{aiError}</Text>}
            {!!aiText && <P>{aiText}</P>}
          </Card>

          <AdBanner />
        </>
      )}
    </Screen>
  );
}
