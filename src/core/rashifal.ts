// Daily rashifal (horoscope) for the twelve Moon signs, computed from the
// transits of the day - not hand-written and not from the AI.

import { RASHIS, jdFromDate, snapshotAt } from './astro';

const BENEFIC = ['jupiter', 'venus', 'mercury', 'moon'];
const MALEFIC = ['saturn', 'rahu', 'ketu', 'sun', 'mars'];

const GOOD_HOUSES = [1, 2, 3, 5, 9, 10, 11];
const HARD_HOUSES = [4, 6, 8, 12];

const LINES = [
  'A steady day: keep to the routine and let small things pass.',
  'A mixed day: one useful opening, one delay. Take the opening early.',
  'A favourable day: people respond well and pending work moves.',
  'A strong day: push the thing you have been postponing.',
  'A demanding day: go slow, double-check money and avoid arguments.',
];

export type Rashifal = { sign: number; signName: string; score: number; line: string; driver: string };

export function dailyRashifal(date: Date): Rashifal[] {
  const snap = snapshotAt(jdFromDate(date));
  const out: Rashifal[] = [];

  for (let sign = 0; sign < 12; sign++) {
    let score = 0;
    let driver = '';
    let best = -99;

    for (const key of ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu'] as const) {
      const lon = snap.lon[key];
      const s = Math.floor(lon / 30) % 12;
      const house = ((s - sign + 12) % 12) + 1;
      let points = 0;
      if (BENEFIC.includes(key)) {
        if (GOOD_HOUSES.includes(house)) points = 2;
        else if (HARD_HOUSES.includes(house)) points = -1;
      } else if (MALEFIC.includes(key)) {
        if (HARD_HOUSES.includes(house)) points = -2;
        else if (house === 1 || house === 4 || house === 7 || house === 10) points = -1;
        else points = 1;
      }
      score += points;
      if (points > best) {
        best = points;
        driver = `${key} in the ${house}${house === 1 ? 'st' : house === 2 ? 'nd' : house === 3 ? 'rd' : 'th'} from your sign`;
      }
    }

    const idx =
      score >= 6 ? 3 : score >= 2 ? 2 : score >= -2 ? 1 : score >= -6 ? 0 : 4;

    out.push({
      sign,
      signName: RASHIS[sign],
      score,
      line: LINES[idx],
      driver,
    });
  }
  return out;
}
