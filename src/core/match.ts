// Kundli milan: the classical Ashtakoota (eight-koota) matching, 36 points,
// plus Mangal dosha. Tables are the common North Indian version.

import { RASHIS } from './astro';
import { relationOf, signLord } from './dignity';

const GANA = [
  'Deva', 'Manushya', 'Rakshasa', 'Manushya', 'Deva', 'Manushya', 'Deva', 'Deva', 'Rakshasa',
  'Rakshasa', 'Manushya', 'Manushya', 'Deva', 'Rakshasa', 'Deva', 'Rakshasa', 'Deva', 'Rakshasa',
  'Rakshasa', 'Manushya', 'Manushya', 'Deva', 'Rakshasa', 'Rakshasa', 'Manushya', 'Manushya', 'Deva',
];

const YONI = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat',
  'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer',
  'Dog', 'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant',
];

const NADI = [
  'Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi', 'Adi', 'Madhya', 'Antya',
  'Antya', 'Madhya', 'Adi', 'Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi',
  'Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi', 'Adi', 'Madhya', 'Antya',
];

const ENEMY_YONI: Record<string, string> = {
  Horse: 'Buffalo', Buffalo: 'Horse',
  Elephant: 'Lion', Lion: 'Elephant',
  Sheep: 'Monkey', Monkey: 'Sheep',
  Serpent: 'Mongoose', Mongoose: 'Serpent',
  Dog: 'Deer', Deer: 'Dog',
  Cat: 'Rat', Rat: 'Cat',
  Cow: 'Tiger', Tiger: 'Cow',
};

const VARNA_BY_SIGN = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'];
const VARNA_RANK: Record<string, number> = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 };

const VASHYA_BY_SIGN = ['Chatushpada', 'Chatushpada', 'Manava', 'Jalachara', 'Chatushpada', 'Manava', 'Manava', 'Keeta', 'Chatushpada', 'Jalachara', 'Manava', 'Jalachara'];

export type Person = { name: string; moonSign: number; nakshatraIndex: number };

export type Koota = { name: string; max: number; got: number; note: string };

export type MilanResult = {
  total: number;
  outOf: 36;
  verdict: string;
  kootas: Koota[];
  mangalDosha: { boy: boolean; girl: boolean; note: string };
};

function taraScore(boyNak: number, girlNak: number): { got: number; note: string } {
  const fromGirl = ((boyNak - girlNak + 27) % 27) + 1;
  const fromBoy = ((girlNak - boyNak + 27) % 27) + 1;
  const bad = (n: number) => [3, 5, 7].includes(n % 9 === 0 ? 9 : n % 9);
  const a = bad(fromGirl);
  const b = bad(fromBoy);
  if (!a && !b) return { got: 3, note: 'Both taras are favourable' };
  if (a && b) return { got: 0, note: 'Both taras fall in the difficult group' };
  return { got: 1.5, note: 'One tara is favourable' };
}

export function matchKundli(boy: Person, girl: Person, boyMarsHouse: number | null, girlMarsHouse: number | null): MilanResult {
  const kootas: Koota[] = [];

  // 1. Varna - 1 point
  const bv = VARNA_BY_SIGN[boy.moonSign];
  const gv = VARNA_BY_SIGN[girl.moonSign];
  const varnaGot = VARNA_RANK[bv] >= VARNA_RANK[gv] ? 1 : 0;
  kootas.push({
    name: 'Varna', max: 1, got: varnaGot,
    note: `${bv} and ${gv} — ${varnaGot ? 'the order is acceptable' : 'the groom\u2019s varna is lower than the bride\u2019s'}`,
  });

  // 2. Vashya - 2 points
  const bva = VASHYA_BY_SIGN[boy.moonSign];
  const gva = VASHYA_BY_SIGN[girl.moonSign];
  let vashyaGot = 1;
  if (bva === gva) vashyaGot = 2;
  if (bva === 'Keeta' || gva === 'Keeta') vashyaGot = 0;
  kootas.push({ name: 'Vashya', max: 2, got: vashyaGot, note: `${bva} and ${gva}` });

  // 3. Tara - 3 points
  const tara = taraScore(boy.nakshatraIndex, girl.nakshatraIndex);
  kootas.push({ name: 'Tara', max: 3, got: tara.got, note: tara.note });

  // 4. Yoni - 4 points
  const by = YONI[boy.nakshatraIndex];
  const gy = YONI[girl.nakshatraIndex];
  let yoniGot = 2;
  if (by === gy) yoniGot = 4;
  else if (ENEMY_YONI[by] === gy) yoniGot = 0;
  kootas.push({
    name: 'Yoni', max: 4, got: yoniGot,
    note: `${by} and ${gy}${yoniGot === 2 ? ' (different, not enemies)' : ''}`,
  });

  // 5. Graha Maitri - 5 points
  const bl = signLord(boy.moonSign);
  const gl = signLord(girl.moonSign);
  let maitriGot = 3;
  let maitriNote = 'Neutral lords';
  if (bl === gl) {
    maitriGot = 5;
    maitriNote = 'Same sign lord';
  } else {
    const r1 = relationOf(bl, gl);
    const r2 = relationOf(gl, bl);
    if (r1 === 'friend' && r2 === 'friend') {
      maitriGot = 5;
      maitriNote = 'Mutual friends';
    } else if (r1 === 'enemy' && r2 === 'enemy') {
      maitriGot = 0;
      maitriNote = 'Mutual enemies';
    } else if (r1 === 'enemy' || r2 === 'enemy') {
      maitriGot = 1;
      maitriNote = 'One lord is an enemy';
    } else if (r1 === 'friend' || r2 === 'friend') {
      maitriGot = 4;
      maitriNote = 'One lord is a friend';
    }
  }
  kootas.push({ name: 'Graha Maitri', max: 5, got: maitriGot, note: maitriNote });

  // 6. Gana - 6 points
  const bg = GANA[boy.nakshatraIndex];
  const gg = GANA[girl.nakshatraIndex];
  let ganaGot = 5;
  let ganaNote = `${bg} and ${gg}`;
  if (bg === gg) ganaGot = 6;
  else if ((bg === 'Deva' && gg === 'Rakshasa') || (bg === 'Rakshasa' && gg === 'Deva')) ganaGot = 1;
  else if ((bg === 'Manushya' && gg === 'Rakshasa') || (bg === 'Rakshasa' && gg === 'Manushya')) ganaGot = 0;
  else ganaGot = 5;
  kootas.push({ name: 'Gana', max: 6, got: ganaGot, note: ganaNote });

  // 7. Bhakoot - 7 points
  const d = ((boy.moonSign - girl.moonSign + 12) % 12) + 1;
  const badBhakoot = [2, 5, 6, 8, 9, 12].includes(d);
  const bhakootGot = badBhakoot ? 0 : 7;
  kootas.push({
    name: 'Bhakoot', max: 7, got: bhakootGot,
    note: badBhakoot ? `Moon signs fall in the ${d}/${14 - d} position` : `Moon signs are ${d}/${14 - d} apart`,
  });

  // 8. Nadi - 8 points
  const bn = NADI[boy.nakshatraIndex];
  const gn = NADI[girl.nakshatraIndex];
  const nadiGot = bn === gn ? 0 : 8;
  kootas.push({
    name: 'Nadi', max: 8, got: nadiGot,
    note: nadiGot ? `${bn} and ${gn} — different nadis` : `Both are ${bn} nadi`,
  });

  const total = kootas.reduce((a, k) => a + k.got, 0);
  const verdict =
    total >= 32 ? 'Very good match' : total >= 25 ? 'Good match' : total >= 18 ? 'Average match' : 'Not recommended';

  const boyDosha = boyMarsHouse !== null && [1, 4, 7, 8, 12].includes(boyMarsHouse);
  const girlDosha = girlMarsHouse !== null && [1, 4, 7, 8, 12].includes(girlMarsHouse);
  const mangalNote =
    boyDosha && girlDosha
      ? 'Both have Mangal dosha — the doshas cancel each other.'
      : boyDosha || girlDosha
        ? `Mangal dosha in the ${boyDosha ? 'groom' : 'bride'}\u2019s chart (Mars in a dosha house from the lagna).`
        : 'No Mangal dosha in either chart.';

  return {
    total,
    outOf: 36,
    verdict,
    kootas,
    mangalDosha: { boy: boyDosha, girl: girlDosha, note: mangalNote },
  };
}

export function signName(i: number): string {
  return RASHIS[i] ?? '';
}
