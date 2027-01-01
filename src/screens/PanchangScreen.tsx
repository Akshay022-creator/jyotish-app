import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { panchangAt } from '../core/panchang';
import { dayTimes } from '../core/muhurat';
import { dailyRashifal } from '../core/rashifal';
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
  const rashifal = useMemo(() => dailyRashifal(today), [today]);

  const times = useMemo(() => {
    if (!profile) return null;
    try {
      return dayTimes(today, profile.lat, profile.lon, 330);
    } catch {
      return null;
    }
  }, [profile, today]);

  const transit = useMemo(() => (kundli ? transitsAt(today, kundli.moonSign, kundli.ascSign) : null), [kundli, today]);
  const saturn = transit?.find((t) => t.key === 'saturn');
  const ss = kundli && saturn ? sadeSati(kundli.moonSign, saturn.sign) : null;
  const myRashifal = kundli ? rashifal.find((r) => r.sign === kundli.moonSign) : null;

  return (
    <Screen>
      <H1>Panchang</H1>
      <P muted>
        {p.date} · {p.vara}, ruled by {p.varaLord}
      </P>

      <Card>
        <H2>Today</H2>
        <Row label="Tithi" value={p.tithi} />
        <Row label="Nakshatra" value={`${p.nakshatra} (${p.nakshatraLord})`} />
        <Row label="Yoga" value={p.yoga} />
        <Row label="Karana" value={p.karana} />
        <Row label="Moon sign" value={p.moonSign} />
        <Row label="Sun sign" value={p.sunSign} />
      </Card>

      {times && (
        <Card>
          <H2>Sun and the day's kaal</H2>
          <Row label="Sunrise" value={times.sunrise} />
          <Row label="Sunset" value={times.sunset} />
          <Row label="Day length" value={times.dayLength} />
          <Row label="Rahu kaal" value={times.rahuKaal} />
          <Row label="Yamaganda" value={times.yamaganda} />
          <Row label="Gulika kaal" value={times.gulika} />
          <Row label="Abhijit muhurat" value={times.abhijit} />
          <Text style={{ color: colors.muted, fontSize: 11, marginTop: 6 }}>
            Computed for {profile?.city} from the Sun's position. Rahu kaal, Yamaganda and Gulika are the day's
            inauspicious windows in the classical muhurta texts.
          </Text>
        </Card>
      )}

      {myRashifal && (
        <Card>
          <H2>Today for {myRashifal.signName}</H2>
          <P>{myRashifal.line}</P>
          <P muted>Driven by: {myRashifal.driver}.</P>
        </Card>
      )}

      <Card>
        <H2>Rashifal — all twelve signs</H2>
        {rashifal.map((r) => (
          <View key={r.sign} style={{ paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ color: kundli && r.sign === kundli.moonSign ? colors.gold : colors.text, fontWeight: '600' }}>
              {r.signName}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{r.line}</Text>
          </View>
        ))}
        <Text style={{ color: colors.muted, fontSize: 11, marginTop: 6 }}>
          Calculated from the day's planetary positions, not written in advance.
        </Text>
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
          <P muted>Set your birth details in Kundli to see the panchang times and transits for your own place and Moon sign.</P>
        </Card>
      )}
    </Screen>
  );
}
