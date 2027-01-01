import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { CITIES, findCity } from '../core/cities';
import { isoFromParts, pad2, parseDateInput, parseTimeInput, partsFromIso } from '../core/util';
import type { Profile } from '../state/store';
import { colors } from '../theme';
import { Btn, Field, styles } from './ui';

function toDisplayDate(iso: string): string {
  const p = partsFromIso(iso);
  if (!p) return '';
  return `${pad2(p.d)}/${pad2(p.m)}/${p.y}`;
}

export function BirthForm({ initial, onSave }: { initial?: Profile | null; onSave: (p: Profile) => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [dob, setDob] = useState(initial ? toDisplayDate(initial.dob) : '');
  const [time, setTime] = useState(initial?.time ?? '');
  const [city, setCity] = useState(initial?.city ?? '');
  const [error, setError] = useState('');

  const suggestions = useMemo(() => {
    const q = city.trim().toLowerCase();
    if (q.length < 2) return [];
    return CITIES.filter((c) => c.name.toLowerCase().startsWith(q)).slice(0, 6);
  }, [city]);

  function save() {
    const d = parseDateInput(dob);
    if (!d) return setError('Enter the date of birth as DD/MM/YYYY.');
    const t = parseTimeInput(time);
    if (!t) return setError('Enter the birth time as HH:MM (24 hour), e.g. 06:45.');
    const c = findCity(city);
    if (!c) return setError('Pick a city from the list that appears when you type.');
    if (!name.trim()) return setError('Enter a name.');
    setError('');
    onSave({
      name: name.trim(),
      dob: isoFromParts(d.y, d.m, d.d),
      time: `${pad2(t.h)}:${pad2(t.min)}`,
      city: c.name,
      lat: c.lat,
      lon: c.lon,
    });
  }

  return (
    <View>
      <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
      <Field label="Date of birth (DD/MM/YYYY)" value={dob} onChangeText={setDob} placeholder="22/09/2006" keyboardType="numbers-and-punctuation" />
      <Field label="Time of birth (24 hour)" value={time} onChangeText={setTime} placeholder="06:45" keyboardType="numbers-and-punctuation" />
      <Field label="Place of birth" value={city} onChangeText={setCity} placeholder="Start typing a city" autoCapitalize="words" />
      {suggestions.length > 0 && (
        <View style={{ marginBottom: 12, flexDirection: 'row', flexWrap: 'wrap' }}>
          {suggestions.map((s) => (
            <Pressable
              key={s.name}
              onPress={() => setCity(s.name)}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 6,
                marginRight: 8,
                marginBottom: 8,
                backgroundColor: colors.cardAlt,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>{s.name}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {!!error && <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>}
      <Btn label="Save details" onPress={save} />
      <Text style={[styles.p, { color: colors.muted, fontSize: 12 }]}>
        The place sets the latitude and longitude used for the lagna (ascendant). Time of birth matters for the lagna and the dasha.
      </Text>
    </View>
  );
}
