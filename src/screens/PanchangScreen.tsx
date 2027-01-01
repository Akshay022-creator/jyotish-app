import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { panchangAt } from '../core/panchang';
import { sadeSati, transitsAt } from '../core/transit';
import { kundliFromProfile } from './KundliScreen';
import { useStore } from '../state/store';
import { Card, H1, H2, P, Screen } from '../components/ui';
import { colors } from '../theme';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
      <Text style={{ color: colors.muted }}>{label}</Text>
      <Text style={{ color: colors.text, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

export default function PanchangScreen() {
  const { profile } = useStore();
  const today = useMemo(() => new Date(), []);
  const p = useMemo(() => panchangAt(today), [today]);
  const kundli = useMemo(() => (profile ? kundliFromProfile(profile) : null), [profile]);

  const transit = useMemo(() => {
    if (!kundli) return null;
    return transitsAt(today, kundli.moonSign, kundli.ascSign);
  }, [kundli, today]);

  const saturn = transit?.find((t) => t.key === 'saturn');
  const ss = kundli && saturn ? sadeSati(kundli.moonSign, saturn.sign) : null;

  return (
    <Screen>
      <H1>Panchang</H1>
      <P muted>{p.date} · {p.vara}, ruled by {p.varaLord}</P>

      <Card>
        <H2>Today</H2>
        <Row label="Tithi" value={p.tithi} />
        <Row label="Nakshatra" value={`${p.nakshatra} (${p.nakshatraLord})`} />
        <Row label="Yoga" value={p.yoga} />
        <Row label="Karana" value={p.karana} />
        <Row label="Moon sign" value={p.moonSign} />
        <Row label="Sun sign" value={p.sunSign} />
      </Card>

      {transit && (
        <Card>
          <H2>Gochar — transits against your Moon</H2>
          {transit.map((t) => (
            <View key={t.key} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
              <Text style={{ color: colors.text }}>{t.sanskrit}</Text>
              <Text style={{ color: colors.muted, flex: 1, textAlign: 'right' }}>
                {t.signName} · house {t.houseFromMoon} from Moon
              </Text>
            </View>
          ))}
        </Card>
      )}

      {ss && (
        <Card>
          <H2>Shani (Saturn) transit</H2>
          <P>{ss.note}</P>
          <Text style={{ color: ss.active ? colors.gold : colors.muted, fontWeight: '700' }}>{ss.phase}</Text>
        </Card>
      )}

      {!profile && (
        <Card>
          <P muted>Set your birth details in Kundli to see transits against your own Moon sign.</P>
        </Card>
      )}
    </Screen>
  );
}
