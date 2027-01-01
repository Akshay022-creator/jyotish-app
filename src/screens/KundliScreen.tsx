import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { askAI } from '../api/ai';
import { AdBanner } from '../ads';
import { BirthForm } from '../components/BirthForm';
import { KundliChart, SHORT } from '../components/KundliChart';
import { Btn, Card, H1, H2, P, Pill, Screen, Spinner } from '../components/ui';
import { computeKundli, currentAntardashas, kundliSummary, type Kundli } from '../core/astro';
import { dignityOf, signLord } from '../core/dignity';
import { HOUSE_MEANING, HOUSE_NOTE } from '../core/houses';
import { findYogas } from '../core/yogas';
import { sadeSati, transitsAt } from '../core/transit';
import { VARGA_INFO, vargaSign } from '../core/varga';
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

function VargaBlock({ k, varga }: { k: Kundli; varga: 'D9' | 'D10' }) {
  const info = VARGA_INFO.find((v) => v.key === varga)!;
  const grahas = k.grahas.map((g) => ({ key: g.key, sign: vargaSign(g.lon, varga) }));
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: colors.gold, fontWeight: '700', marginBottom: 6 }}>{info.name}</Text>
      <Text style={{ color: colors.muted, fontSize: 12, marginBottom: 6 }}>{info.use}</Text>
      <KundliChart ascSign={vargaSign(k.ascendant, varga)} grahas={grahas} />
    </View>
  );
}

export default function KundliScreen() {
  const { profile, setProfile, settings, consumeCredit } = useStore();
  const [editing, setEditing] = useState(!profile);
  const [aiText, setAiText] = useState('');
  const [aiError, setAiError] = useState('');
  const [loading, setLoading] = useState(false);

  const kundli = useMemo(() => (profile ? kundliFromProfile(profile) : null), [profile]);
  const yogas = useMemo(() => (kundli ? findYogas(kundli) : []), [kundli]);
  const antardasha = useMemo(() => (kundli ? currentAntardashas(kundli) : null), [kundli]);
  const transits = useMemo(() => (kundli ? transitsAt(new Date(), kundli.moonSign, kundli.ascSign) : []), [kundli]);
  const saturn = transits.find((t) => t.key === 'saturn');
  const ss = kundli && saturn ? sadeSati(kundli.moonSign, saturn.sign) : null;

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
        facts: kundliSummary(kundli) + (yogas.length ? '\nYogas: ' + yogas.map((y) => y.name).join(', ') : ''),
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
          {profile && <Btn label="Cancel" tone="ghost" onPress={() => setEditing(false)} />}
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
              Sun sign (sidereal): {kundli.sunSignName}. Navamsa Moon: {kundli.navamsaSignName}. Lagna lord:{' '}
              {signLord(kundli.ascSign)}. Ayanamsa (Lahiri): {kundli.ayanamsa.toFixed(2)}°.
            </P>
            <Btn label="Edit birth details" tone="ghost" onPress={() => setEditing(true)} />
          </Card>

          <Card>
            <H2>Rashi chart</H2>
            <KundliChart ascSign={kundli.ascSign} grahas={kundli.grahas} />
            <Text style={{ color: colors.muted, fontSize: 11, marginTop: 8 }}>
              South-Indian style: signs sit in fixed cells, planets are shown by abbreviation (Su, Mo, Ma, Me, Ju, Ve, Sa, Ra, Ke).
            </Text>
          </Card>

          <Card>
            <H2>Graha positions</H2>
            {kundli.grahas.map((g) => {
              const d = dignityOf(g.key, g.lon);
              return (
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
                      {g.nakshatra} pada {g.pada} · {d.label}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: colors.gold }}>{g.signName}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>
                      {g.degInSign.toFixed(1)}° · house {g.house}
                    </Text>
                  </View>
                </View>
              );
            })}
          </Card>

          <Card>
            <H2>Yogas in the chart</H2>
            {yogas.length === 0 ? (
              <P muted>No classical yoga from the checked list forms in this chart.</P>
            ) : (
              yogas.map((y) => (
                <View key={y.name} style={{ marginBottom: 10 }}>
                  <Text style={{ color: colors.gold, fontWeight: '700' }}>{y.name}</Text>
                  <Text style={{ color: colors.text, fontSize: 13 }}>{y.text}</Text>
                </View>
              ))
            )}
          </Card>

          <Card>
            <H2>Divisional charts</H2>
            <VargaBlock k={kundli} varga="D9" />
            <VargaBlock k={kundli} varga="D10" />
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
            {antardasha && (
              <View style={{ marginTop: 12 }}>
                <Text style={{ color: colors.gold, fontWeight: '700' }}>
                  Antardasha inside {antardasha.maha}
                </Text>
                {antardasha.items.map((a) => (
                  <Text
                    key={a.lord}
                    style={{
                      color: a.current ? colors.gold : colors.muted,
                      fontWeight: a.current ? '700' : '400',
                      paddingVertical: 2,
                      fontSize: 13,
                    }}
                  >
                    {a.lord}: {a.from} → {a.to}
                    {a.current ? '  (now)' : ''}
                  </Text>
                ))}
              </View>
            )}
          </Card>

          <Card>
            <H2>Transits today (gochar)</H2>
            {transits.map((t) => (
              <Text key={t.key} style={{ color: colors.text, paddingVertical: 2, fontSize: 13 }}>
                {t.sanskrit}: {t.signName} · house {t.houseFromMoon} from Moon
              </Text>
            ))}
            {ss && (
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: ss.active ? colors.gold : colors.muted, fontWeight: '700' }}>{ss.phase}</Text>
                <Text style={{ color: colors.text, fontSize: 13 }}>{ss.note}</Text>
              </View>
            )}
          </Card>

          <Card>
            <H2>Houses</H2>
            {HOUSE_MEANING.map((h) => (
              <View key={h.house} style={{ marginBottom: 8 }}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>
                  {h.house}. {h.name}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{h.text}</Text>
              </View>
            ))}
            <Text style={{ color: colors.muted, fontSize: 11 }}>{HOUSE_NOTE}</Text>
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
