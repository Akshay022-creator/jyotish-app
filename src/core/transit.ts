// Gochar (transits): where the grahas are right now, against the birth chart.

import { RASHIS, jdFromDate, snapshotAt, type GrahaKey } from './astro';

const ORDER: { key: GrahaKey; name: string; sanskrit: string }[] = [
  { key: 'sun', name: 'Sun', sanskrit: 'Surya' },
  { key: 'moon', name: 'Moon', sanskrit: 'Chandra' },
  { key: 'mars', name: 'Mars', sanskrit: 'Mangal' },
  { key: 'mercury', name: 'Mercury', sanskrit: 'Budha' },
  { key: 'jupiter', name: 'Jupiter', sanskrit: 'Guru' },
  { key: 'venus', name: 'Venus', sanskrit: 'Shukra' },
  { key: 'saturn', name: 'Saturn', sanskrit: 'Shani' },
  { key: 'rahu', name: 'Rahu', sanskrit: 'Rahu' },
  { key: 'ketu', name: 'Ketu', sanskrit: 'Ketu' },
];

export type Transit = {
  key: GrahaKey;
  name: string;
  sanskrit: string;
  sign: number;
  signName: string;
  houseFromMoon: number;
  houseFromLagna: number | null;
};

export function transitsAt(date: Date, natalMoonSign: number, natalLagna: number | null): Transit[] {
  const snap = snapshotAt(jdFromDate(date));
  return ORDER.map((g) => {
    const lon = snap.lon[g.key];
    const sign = Math.floor(lon / 30) % 12;
    return {
      key: g.key,
      name: g.name,
      sanskrit: g.sanskrit,
      sign,
      signName: RASHIS[sign],
      houseFromMoon: ((sign - natalMoonSign + 12) % 12) + 1,
      houseFromLagna: natalLagna === null ? null : ((sign - natalLagna + 12) % 12) + 1,
    };
  });
}

export type SadeSati = { active: boolean; phase: string; note: string };

/** Sade Sati is Saturn crossing the 12th, 1st and 2nd from the natal Moon. */
export function sadeSati(natalMoonSign: number, saturnSign: number): SadeSati {
  const from = ((saturnSign - natalMoonSign + 12) % 12) + 1;
  if (from === 12) return { active: true, phase: 'First phase', note: 'Saturn is in the 12th from your Moon — the opening phase of Sade Sati.' };
  if (from === 1) return { active: true, phase: 'Peak phase', note: 'Saturn is on your Moon sign — the middle, heaviest phase of Sade Sati.' };
  if (from === 2) return { active: true, phase: 'Last phase', note: 'Saturn is in the 2nd from your Moon — the closing phase of Sade Sati.' };
  if (from === 4) return { active: false, phase: 'Ardha Kantak', note: 'Saturn is in the 4th from your Moon — the shorter Saturn transit.' };
  if (from === 8) return { active: false, phase: 'Ashtama Shani', note: 'Saturn is in the 8th from your Moon — the eight-house Saturn transit.' };
  return { active: false, phase: 'Not running', note: 'Saturn is not in a Sade Sati position for your Moon right now.' };
}
