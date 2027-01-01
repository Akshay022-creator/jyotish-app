// Daily panchang computed from the Sun and Moon longitudes.

import { NAKSHATRAS, jdFromDate, snapshotAt } from './astro';

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami',
  'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
];

const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti',
  'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata',
  'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const KARANA_MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];
const VARAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const VARA_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

export type Panchang = {
  date: string;
  vara: string;
  varaLord: string;
  tithi: string;
  tithiNumber: number;
  paksha: 'Shukla' | 'Krishna';
  nakshatra: string;
  nakshatraLord: string;
  yoga: string;
  karana: string;
  moonSign: string;
  sunSign: string;
};

export function panchangAt(date: Date): Panchang {
  const jd = jdFromDate(date);
  const snap = snapshotAt(jd);
  const sun = snap.lon.sun;
  const moon = snap.lon.moon;

  const diff = ((moon - sun) % 360 + 360) % 360;
  const tithiNumber = Math.floor(diff / 12) + 1; // 1..30
  const paksha: 'Shukla' | 'Krishna' = tithiNumber <= 15 ? 'Shukla' : 'Krishna';
  const tithiName =
    tithiNumber === 15 ? 'Purnima' : tithiNumber === 30 ? 'Amavasya' : TITHI_NAMES[(tithiNumber - 1) % 15];

  const nakIdx = Math.min(26, Math.floor(moon / (360 / 27)));
  const yogaIdx = Math.min(26, Math.floor((((sun + moon) % 360) / (360 / 27))));
  const k = Math.min(59, Math.floor(diff / 6));
  const karana =
    k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : KARANA_MOVABLE[(k - 1) % 7];

  return {
    date: date.toISOString().slice(0, 10),
    vara: VARAS[date.getDay()],
    varaLord: VARA_LORD[date.getDay()],
    tithi: `${paksha} ${tithiName}`,
    tithiNumber,
    paksha,
    nakshatra: NAKSHATRAS[nakIdx],
    nakshatraLord: ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'][nakIdx % 9],
    yoga: YOGAS[yogaIdx],
    karana,
    moonSign: signNameOf(moon),
    sunSign: signNameOf(sun),
  };
}

function signNameOf(lon: number): string {
  const names = [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
    'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
  ];
  return names[Math.floor(lon / 30) % 12];
}
