// Classical yogas, detected from the computed chart.
// These are standard Parashari combinations, checked as simple rules.

import type { Kundli } from './astro';
import { DIGNITY_ORDER, dignityOf, signLord } from './dignity';

export type Yoga = { name: string; text: string };

const BENEFICS = ['jupiter', 'venus', 'mercury', 'moon'];
const KENDRA = [1, 4, 7, 10];
const TRIKONA = [1, 5, 9];

function houseLord(k: Kundli, house: number): string {
  return signLord((k.ascSign + house - 1) % 12);
}

export function findYogas(k: Kundli): Yoga[] {
  const out: Yoga[] = [];
  const by = (key: string) => k.grahas.find((g) => g.key === key)!;
  const moon = by('moon');
  const sun = by('sun');
  const jupiter = by('jupiter');
  const mercury = by('mercury');
  const mars = by('mars');
  const venus = by('venus');
  const saturn = by('saturn');

  // Gajakesari
  const fromMoonJup = ((jupiter.sign - moon.sign + 12) % 12) + 1;
  if ([1, 4, 7, 10].includes(fromMoonJup)) {
    out.push({ name: 'Gajakesari Yoga', text: 'Jupiter stands in a kendra from the Moon — the classical sign of steady judgement and people who help you along.' });
  }

  // Budhaditya
  if (sun.sign === mercury.sign) {
    out.push({ name: 'Budhaditya Yoga', text: 'Sun and Mercury share a sign — quick grasp, good expression, a mind that explains things well.' });
  }

  // Chandra-Mangala
  const fromMoonMars = ((mars.sign - moon.sign + 12) % 12) + 1;
  if (mars.sign === moon.sign || fromMoonMars === 7) {
    out.push({ name: 'Chandra-Mangala Yoga', text: 'Moon and Mars link up — drive with feeling; earns through effort and can be short-tempered about money.' });
  }

  // Kemadruma
  const second = ((moon.sign + 1) % 12);
  const twelfth = ((moon.sign + 11) % 12);
  const neighbours = k.grahas.filter((g) => g.key !== 'moon' && g.key !== 'sun' && (g.sign === second || g.sign === twelfth || g.sign === moon.sign));
  if (neighbours.length === 0) {
    out.push({ name: 'Kemadruma Yoga', text: 'No planet stands beside the Moon — an independent mind that prefers to work alone; classical texts ask for patience with moods.' });
  }

  // Pancha Mahapurusha
  const mahapurusha: [string, string, string][] = [
    ['mars', 'Ruchaka', 'courage and command'],
    ['mercury', 'Bhadra', 'learning and speech'],
    ['jupiter', 'Hamsa', 'wisdom and good conduct'],
    ['venus', 'Malavya', 'charm and comfort'],
    ['saturn', 'Sasa', 'discipline and lasting gain'],
  ];
  for (const [key, name, quality] of mahapurusha) {
    const g = by(key);
    const d = dignityOf(key, g.lon).dignity;
    const strong = d === 'exalted' || d === 'own' || d === 'moolatrikona';
    if (strong && KENDRA.includes(g.house)) {
      out.push({ name: `${name} Yoga`, text: `${key[0].toUpperCase()}${key.slice(1)} sits strong in a kendra — the classical Mahapurusha yoga of ${quality}.` });
    }
  }

  // Raja yoga: kendra lord and trikona lord together
  const kendraLords = new Set(KENDRA.map((h) => houseLord(k, h)));
  const trikonaLords = new Set(TRIKONA.map((h) => houseLord(k, h)));
  let rajaFound = false;
  for (const a of kendraLords) {
    for (const b of trikonaLords) {
      if (a !== b) {
        const ga = by(a);
        const gb = by(b);
        if (ga.sign === gb.sign) rajaFound = true;
      }
    }
  }
  if (rajaFound) {
    out.push({ name: 'Raja Yoga', text: 'A kendra lord and a trikona lord share a sign — the classical combination for rise in standing.' });
  }

  // Dhana yoga: 2nd and 11th lords together
  const l2 = houseLord(k, 2);
  const l11 = houseLord(k, 11);
  if (l2 !== l11 && by(l2).sign === by(l11).sign) {
    out.push({ name: 'Dhana Yoga', text: 'The lords of the 2nd and the 11th sit together — the classical wealth combination.' });
  }

  // Vipareeta Raja yoga
  for (const h of [6, 8, 12]) {
    const lord = houseLord(k, h);
    const g = by(lord);
    if ([6, 8, 12].includes(g.house)) {
      out.push({ name: 'Vipareeta Raja Yoga', text: `The lord of the ${h}th sits in the ${g.house}th — the reversal yoga: difficulties tend to turn into gain.` });
      break;
    }
  }

  // Amala
  const tenth = k.grahas.filter((g) => g.house === 10 && BENEFICS.includes(g.key));
  if (tenth.length) {
    out.push({ name: 'Amala Yoga', text: 'A natural benefic occupies the 10th house — a clean reputation in work.' });
  }

  // Vesi / Vasi (planet beside the Sun)
  const sunNeighbour = k.grahas.some((g) => g.key !== 'sun' && g.key !== 'moon' && (g.sign === ((sun.sign + 1) % 12) || g.sign === ((sun.sign + 11) % 12)));
  if (sunNeighbour) {
    out.push({ name: 'Vesi / Vasi Yoga', text: 'A planet stands next to the Sun — the classical sign of visible effort and recognition.' });
  }

  return out.slice(0, 8);
}

export function strongestPlanet(k: Kundli): { key: string; label: string } | null {
  let best: { key: string; score: number; label: string } | null = null;
  for (const g of k.grahas) {
    if (g.key === 'rahu' || g.key === 'ketu') continue;
    const d = dignityOf(g.key, g.lon);
    const score = DIGNITY_ORDER[d.dignity] + (KENDRA.includes(g.house) || TRIKONA.includes(g.house) ? 1 : 0);
    if (!best || score > best.score) best = { key: g.key, score, label: d.label };
  }
  return best ? { key: best.key, label: best.label } : null;
}
