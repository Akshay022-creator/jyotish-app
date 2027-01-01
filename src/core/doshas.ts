// Classical dosha checks from the computed chart.

import type { Kundli } from './astro';

export type Dosha = { name: string; present: boolean; text: string };

export function findDoshas(k: Kundli): Dosha[] {
  const by = (key: string) => k.grahas.find((g) => g.key === key)!;
  const sun = by('sun');
  const moon = by('moon');
  const mars = by('mars');
  const jupiter = by('jupiter');
  const saturn = by('saturn');
  const rahu = by('rahu');
  const ketu = by('ketu');

  const out: Dosha[] = [];

  const mangal = [1, 4, 7, 8, 12].includes(mars.house);
  out.push({
    name: 'Mangal dosha',
    present: mangal,
    text: mangal
      ? `Mars sits in the ${mars.house}th house — the classical Mangal dosha position. Traditional practice weighs it along with the rest of the chart, not alone.`
      : 'Mars is not in a Mangal dosha house (1, 4, 7, 8, 12) from the lagna.',
  });

  // Kaal Sarp: every planet on one side of the Rahu-Ketu axis
  const planets = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'].map(by);
  const side = (lon: number) => {
    const d = ((lon - rahu.lon) % 360 + 360) % 360;
    return d < 180 ? 1 : 2;
  };
  const sides = new Set(planets.map((p) => side(p.lon)));
  const kaalSarp = sides.size === 1;
  out.push({
    name: 'Kaal Sarp',
    present: kaalSarp,
    text: kaalSarp
      ? `All seven grahas lie on one side of the Rahu–Ketu axis (Rahu in the ${rahu.house}th house) — the classical Kaal Sarp formation.`
      : 'The grahas are spread on both sides of the Rahu–Ketu axis, so no Kaal Sarp formation.',
  });

  const grahan = [sun, moon].some((g) => g.sign === rahu.sign || g.sign === ketu.sign);
  out.push({
    name: 'Grahan dosha',
    present: grahan,
    text: grahan
      ? 'The Sun or the Moon shares a sign with Rahu or Ketu — the classical Grahan (eclipse) placement.'
      : 'Neither the Sun nor the Moon is with Rahu or Ketu.',
  });

  const chandal = jupiter.sign === rahu.sign || jupiter.sign === ketu.sign;
  out.push({
    name: 'Guru Chandal',
    present: chandal,
    text: chandal
      ? 'Jupiter shares a sign with Rahu or Ketu — the Guru Chandal yoga, classically read as a need to choose teachers carefully.'
      : 'Jupiter is clear of Rahu and Ketu.',
  });

  const shrapit = saturn.sign === rahu.sign;
  out.push({
    name: 'Shrapit dosha',
    present: shrapit,
    text: shrapit
      ? 'Saturn and Rahu share a sign — the Shrapit placement.'
      : 'Saturn and Rahu are in different signs.',
  });

  const angarak = mars.sign === rahu.sign;
  out.push({
    name: 'Angarak dosha',
    present: angarak,
    text: angarak
      ? 'Mars and Rahu share a sign — the Angarak placement, classically read as a quick temper to watch.'
      : 'Mars and Rahu are in different signs.',
  });

  const pitra = rahu.house === 9 || ketu.house === 9 || (sun.house === 9 && (sun.sign === rahu.sign || sun.sign === ketu.sign));
  out.push({
    name: 'Pitra dosha',
    present: pitra,
    text: pitra
      ? 'Rahu or Ketu occupies the 9th house — the placement traditionally called Pitra dosha.'
      : 'The 9th house is clear of Rahu and Ketu.',
  });

  return out;
}
