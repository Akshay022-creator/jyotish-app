import React from 'react';
import { Text, View } from 'react-native';

import { colors } from '../theme';

export const SHORT: Record<string, string> = {
  sun: 'Su', moon: 'Mo', mars: 'Ma', mercury: 'Me', jupiter: 'Ju',
  venus: 'Ve', saturn: 'Sa', rahu: 'Ra', ketu: 'Ke',
};

const SIGN_ORDER = [11, 0, 1, 2, 10, -1, -1, 3, 9, -1, -1, 4, 8, 7, 6, 5];

const SIGN_LABEL = ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];

/** South-Indian style rashi chart: signs in fixed cells, planets in their sign. */
export function KundliChart({
  ascSign,
  grahas,
}: {
  ascSign: number;
  grahas: { key: string; sign: number }[];
}) {
  return (
    <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {SIGN_ORDER.map((sign, i) => {
          if (sign === -1) {
            return <View key={i} style={{ width: '25%', aspectRatio: 1 }} />;
          }
          const planets = grahas.filter((g) => g.sign === sign).map((g) => SHORT[g.key] ?? g.key);
          const isAsc = sign === ascSign;
          return (
            <View
              key={i}
              style={{
                width: '25%',
                aspectRatio: 1,
                borderWidth: 0.5,
                borderColor: colors.border,
                padding: 4,
                backgroundColor: isAsc ? 'rgba(232,184,75,0.10)' : 'transparent',
              }}
            >
              <Text style={{ color: isAsc ? colors.gold : colors.muted, fontSize: 10 }}>
                {SIGN_LABEL[sign]} {sign + 1}
                {isAsc ? ' · Lagna' : ''}
              </Text>
              <Text style={{ color: colors.text, fontSize: 11, marginTop: 2, lineHeight: 14 }}>
                {planets.join(' ')}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
