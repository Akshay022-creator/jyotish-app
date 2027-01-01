// Deterministic Vedic (sidereal, Lahiri) chart engine.
// Positions come from the standard low-precision orbital-element method
// (Schlyter / Meeus style). Accuracy is about 1 arc-minute for the Sun and
// Moon and a few arc-minutes for the planets - ample for rashi, nakshatra
// and pada, and it runs fully offline on the phone.

const RAD = Math.PI / 180;

function rev(x: number): number {
  return ((x % 360) + 360) % 360;
}
function sind(x: number): number {
  return Math.sin(x * RAD);
}
function cosd(x: number): number {
  return Math.cos(x * RAD);
}
function atan2d(y: number, x: number): number {
  return Math.atan2(y, x) / RAD;
}

export const RASHIS = [
  'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
  'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)',
];

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
  'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
  'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];

const NAK_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const DASHA_YEARS: Record<string, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};
const DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

export type GrahaKey = 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu';

export type GrahaPosition = {
  key: GrahaKey;
  name: string;
  sanskrit: string;
  lon: number;
  sign: number;
  signName: string;
  degInSign: number;
  nakshatra: string;
  pada: number;
  house: number;
  retrograde: boolean;
};

export type DashaPeriod = { lord: string; from: string; to: string; current: boolean };

export type Kundli = {
  jd: number;
  ayanamsa: number;
  ascendant: number;
  ascSign: number;
  ascSignName: string;
  ascNakshatra: string;
  moonSign: number;
  moonSignName: string;
  sunSign: number;
  sunSignName: string;
  nakshatra: string;
  nakshatraLord: string;
  pada: number;
  navamsaSign: number;
  navamsaSignName: string;
  mahadashas: DashaPeriod[];
  currentDasha: string;
  grahas: GrahaPosition[];
};

/** Julian day from a civil date/time. utHours may be fractional. */
export function julianDay(year: number, month: number, day: number, utHours: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day + B - 1524.5 +
    utHours / 24
  );
}

function sunPos(d: number) {
  const w = 282.9404 + 4.70935e-5 * d;
  const e = 0.016709 - 1.151e-9 * d;
  const M = rev(356.047 + 0.9856002585 * d);
  const E = M + (180 / Math.PI) * e * sind(M) * (1 + e * cosd(M));
  const xv = cosd(E) - e;
  const yv = Math.sqrt(1 - e * e) * sind(E);
  const v = atan2d(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);
  return { lon: rev(v + w), r, M, w };
}

function moonPos(d: number, sunM: number, sunW: number) {
  const N = rev(125.1228 - 0.0529538083 * d);
  const i = 5.1454;
  const w = rev(318.0634 + 0.1643573223 * d);
  const a = 60.2666;
  const e = 0.0549;
  const M = rev(115.3654 + 13.0649929509 * d);

  let E = M + (180 / Math.PI) * e * sind(M) * (1 + e * cosd(M));
  for (let k = 0; k < 3; k++) {
    E = E - (E - (180 / Math.PI) * e * sind(E) - M) / (1 - e * cosd(E));
  }
  const xv = a * (cosd(E) - e);
  const yv = a * Math.sqrt(1 - e * e) * sind(E);
  const v = atan2d(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);

  const xh = r * (cosd(N) * cosd(v + w) - sind(N) * sind(v + w) * cosd(i));
  const yh = r * (sind(N) * cosd(v + w) + cosd(N) * sind(v + w) * cosd(i));

  let lon = atan2d(yh, xh);

  // Main lunar perturbations (evection, variation, annual equation, ...).
  const Ls = rev(sunM + sunW);
  const Lm = rev(N + w + M);
  const D = rev(Lm - Ls);
  const F = rev(Lm - N);
  const Mm = M;
  lon +=
    -1.274 * sind(Mm - 2 * D) +
    0.658 * sind(2 * D) -
    0.186 * sind(sunM) -
    0.059 * sind(2 * Mm - 2 * D) -
    0.057 * sind(Mm - 2 * D + sunM) +
    0.053 * sind(Mm + 2 * D) +
    0.046 * sind(2 * D - sunM) +
    0.041 * sind(Mm - sunM) -
    0.035 * sind(D) -
    0.031 * sind(Mm + sunM) -
    0.015 * sind(2 * F - 2 * D) +
    0.011 * sind(Mm - 4 * D);

  return rev(lon);
}

type Elements = { N: number; i: number; w: number; a: number; e: number; M: number };

function planetElements(key: string, d: number): Elements {
  switch (key) {
    case 'mercury':
      return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: rev(168.6562 + 4.0923344368 * d) };
    case 'venus':
      return { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: rev(48.0052 + 1.6021302244 * d) };
    case 'mars':
      return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: rev(18.6021 + 0.5240207766 * d) };
    case 'jupiter':
      return { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: rev(19.895 + 0.0830853001 * d) };
    default: // saturn
      return { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: rev(316.967 + 0.0334442282 * d) };
  }
}

function planetGeoLon(key: string, d: number, sunLon: number, sunR: number): number {
  const el = planetElements(key, d);
  const E = el.M + (180 / Math.PI) * el.e * sind(el.M) * (1 + el.e * cosd(el.M));
  const xv = el.a * (cosd(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * sind(E);
  const v = atan2d(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);

  const xh = r * (cosd(el.N) * cosd(v + el.w) - sind(el.N) * sind(v + el.w) * cosd(el.i));
  const yh = r * (sind(el.N) * cosd(v + el.w) + cosd(el.N) * sind(v + el.w) * cosd(el.i));
  const zh = r * sind(v + el.w) * sind(el.i);

  const xs = sunR * cosd(sunLon);
  const ys = sunR * sind(sunLon);

  let lon = atan2d(yh + ys, xh + xs);

  if (key === 'jupiter' || key === 'saturn') {
    const Mj = rev(19.895 + 0.0830853001 * d);
    const Ms = rev(316.967 + 0.0334442282 * d);
    if (key === 'jupiter') {
      lon +=
        -0.332 * sind(2 * Mj - 5 * Ms - 67.6) -
        0.056 * sind(2 * Mj - 2 * Ms + 21) +
        0.042 * sind(3 * Mj - 5 * Ms + 21) -
        0.036 * sind(Mj - 2 * Ms) +
        0.022 * cosd(Mj - Ms) +
        0.023 * sind(2 * Mj - 3 * Ms + 52) -
        0.016 * sind(Mj - 5 * Ms - 69);
    } else {
      lon +=
        0.812 * sind(2 * Mj - 5 * Ms - 67.6) -
        0.229 * cosd(2 * Mj - 4 * Ms - 2) +
        0.119 * sind(Mj - 2 * Ms - 3) +
        0.046 * sind(2 * Mj - 6 * Ms - 69) +
        0.014 * sind(Mj - 3 * Ms + 32);
    }
  }
  return rev(lon);
}

function meanNode(d: number): number {
  return rev(125.1228 - 0.0529538083 * d);
}

export function ayanamsaFor(jd: number): number {
  // Lahiri (Chitrapaksha): 23°51'11" at J2000, drifting 50.29" per year.
  return 23.8531 + ((jd - 2451545.0) / 365.25) * 0.0139694;
}

function ascendantTropical(jd: number, latDeg: number, lonEastDeg: number): number {
  const T = (jd - 2451545.0) / 36525;
  const gmst = rev(
    280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000
  );
  const ramc = rev(gmst + lonEastDeg);
  const eps = 23.4392911 - 0.0130042 * T;
  const asc = atan2d(cosd(ramc), -(sind(ramc) * cosd(eps) + Math.tan(latDeg * RAD) * sind(eps)));
  return rev(asc);
}

export function nakshatraOf(lon: number): { index: number; name: string; pada: number; lord: string } {
  const span = 360 / 27;
  const index = Math.min(26, Math.floor(rev(lon) / span));
  const within = rev(lon) - index * span;
  const pada = Math.min(4, Math.floor(within / (span / 4)) + 1);
  return { index, name: NAKSHATRAS[index], pada, lord: NAK_LORDS[index % 9] };
}

export function navamsaSign(lon: number): number {
  const sign = Math.floor(rev(lon) / 30);
  const degInSign = rev(lon) - sign * 30;
  const part = Math.floor(degInSign / (30 / 9));
  return (sign * 9 + part) % 12;
}

function addYears(date: Date, years: number): Date {
  return new Date(date.getTime() + years * 365.2425 * 24 * 3600 * 1000);
}

function vimshottari(moonLon: number, birth: Date): DashaPeriod[] {
  const span = 360 / 27;
  const idx = Math.floor(rev(moonLon) / span);
  const lord = NAK_LORDS[idx % 9];
  const elapsed = (rev(moonLon) - idx * span) / span; // 0..1 of the nakshatra done
  const balance = (1 - elapsed) * DASHA_YEARS[lord];

  const start = addYears(birth, -elapsed * DASHA_YEARS[lord]);
  const out: DashaPeriod[] = [];
  let cursor = start;
  let orderIndex = DASHA_ORDER.indexOf(lord);
  let first = true;
  const now = Date.now();

  for (let k = 0; k < 9; k++) {
    const l = DASHA_ORDER[orderIndex % 9];
    const spanYears = first ? balance : DASHA_YEARS[l];
    const end = addYears(cursor, spanYears);
    out.push({
      lord: l,
      from: cursor.toISOString().slice(0, 10),
      to: end.toISOString().slice(0, 10),
      current: now >= cursor.getTime() && now < end.getTime(),
    });
    cursor = end;
    orderIndex += 1;
    first = false;
  }
  return out;
}

export type BirthInput = {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number; // 0-23 local
  minute: number;
  tzOffsetMinutes: number; // IST = 330
  lat: number;
  lon: number; // east positive
};

const GRAHA_META: { key: GrahaKey; name: string; sanskrit: string }[] = [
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

function tropicalLongitudes(jd: number): Record<GrahaKey, number> {
  const d = jd - 2451543.5;
  const sun = sunPos(d);
  const moon = moonPos(d, sun.M, sun.w);
  return {
    sun: sun.lon,
    moon,
    mercury: planetGeoLon('mercury', d, sun.lon, sun.r),
    venus: planetGeoLon('venus', d, sun.lon, sun.r),
    mars: planetGeoLon('mars', d, sun.lon, sun.r),
    jupiter: planetGeoLon('jupiter', d, sun.lon, sun.r),
    saturn: planetGeoLon('saturn', d, sun.lon, sun.r),
    rahu: meanNode(d),
    ketu: rev(meanNode(d) + 180),
  };
}

export function computeKundli(input: BirthInput): Kundli {
  const utHours = input.hour + input.minute / 60 - input.tzOffsetMinutes / 60;
  const jd = julianDay(input.year, input.month, input.day, utHours);
  const ayan = ayanamsaFor(jd);

  const trop = tropicalLongitudes(jd);
  const tropNext = tropicalLongitudes(jd + 1);

  const ascTrop = ascendantTropical(jd, input.lat, input.lon);
  const asc = rev(ascTrop - ayan);
  const ascSign = Math.floor(asc / 30);

  const grahas: GrahaPosition[] = GRAHA_META.map((m) => {
    const lon = rev(trop[m.key] - ayan);
    const sign = Math.floor(lon / 30);
    const nak = nakshatraOf(lon);
    const house = ((sign - ascSign + 12) % 12) + 1;
    const delta = rev(tropNext[m.key] - trop[m.key]);
    const retro = m.key === 'rahu' || m.key === 'ketu' ? true : delta > 180;
    return {
      key: m.key,
      name: m.name,
      sanskrit: m.sanskrit,
      lon,
      sign,
      signName: RASHIS[sign],
      degInSign: lon - sign * 30,
      nakshatra: nak.name,
      pada: nak.pada,
      house,
      retrograde: retro,
    };
  });

  const moon = grahas.find((g) => g.key === 'moon')!;
  const sun = grahas.find((g) => g.key === 'sun')!;
  const moonNak = nakshatraOf(moon.lon);

  const birth = new Date(Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute));

  return {
    jd,
    ayanamsa: ayan,
    ascendant: asc,
    ascSign,
    ascSignName: RASHIS[ascSign],
    ascNakshatra: nakshatraOf(asc).name,
    moonSign: moon.sign,
    moonSignName: moon.signName,
    sunSign: sun.sign,
    sunSignName: sun.signName,
    nakshatra: moonNak.name,
    nakshatraLord: moonNak.lord,
    pada: moonNak.pada,
    navamsaSign: navamsaSign(moon.lon),
    navamsaSignName: RASHIS[navamsaSign(moon.lon)],
    mahadashas: vimshottari(moon.lon, birth),
    currentDasha: vimshottari(moon.lon, birth).find((d) => d.current)?.lord ?? moonNak.lord,
    grahas,
  };
}

/** A short plain-text summary of the chart, used as context for the AI. */
export function kundliSummary(k: Kundli): string {
  const lines: string[] = [];
  lines.push(`Lagna (ascendant): ${k.ascSignName}, nakshatra ${k.ascNakshatra}`);
  lines.push(`Moon sign: ${k.moonSignName}; birth nakshatra: ${k.nakshatra} (pada ${k.pada}), lord ${k.nakshatraLord}`);
  lines.push(`Sun sign: ${k.sunSignName}`);
  lines.push(`Navamsa (D9) Moon: ${k.navamsaSignName}`);
  lines.push(`Current mahadasha: ${k.currentDasha}`);
  lines.push('Graha positions (sidereal):');
  for (const g of k.grahas) {
    lines.push(
      `  ${g.sanskrit} (${g.name}): ${g.signName} ${g.degInSign.toFixed(2)}deg, house ${g.house}, nakshatra ${g.nakshatra} pada ${g.pada}${g.retrograde ? ', retrograde' : ''}`
    );
  }
  lines.push('Mahadasha periods: ' + k.mahadashas.map((m) => `${m.lord} ${m.from} to ${m.to}${m.current ? ' (now)' : ''}`).join('; '));
  return lines.join('\n');
}

// ---------------------------------------------------------------- transits

export type Snapshot = { jd: number; ayanamsa: number; lon: Record<GrahaKey, number> };

/** Sidereal positions of every graha at a moment in time (for transits and panchang). */
export function snapshotAt(jd: number): Snapshot {
  const ayan = ayanamsaFor(jd);
  const trop = tropicalLongitudes(jd);
  const lon = {} as Record<GrahaKey, number>;
  (Object.keys(trop) as GrahaKey[]).forEach((k) => {
    lon[k] = rev(trop[k] - ayan);
  });
  return { jd, ayanamsa: ayan, lon };
}

export function jdFromDate(date: Date): number {
  // A JS Date is an absolute instant, so its UTC fields are Universal Time.
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  return julianDay(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), hours);
}

// ---------------------------------------------------------------- antardasha

export type Antardasha = { lord: string; from: string; to: string; current: boolean };

/** The antardashas (sub-periods) inside the mahadasha running right now. */
export function currentAntardashas(k: Kundli): { maha: string; items: Antardasha[] } {
  const maha = k.mahadashas.find((m) => m.current) ?? k.mahadashas[0];
  const mahaLord = maha.lord;
  const mahaStart = new Date(maha.from + 'T00:00:00Z');
  const mahaYears = DASHA_YEARS[mahaLord];

  const items: Antardasha[] = [];
  let cursor = mahaStart;
  let orderIndex = DASHA_ORDER.indexOf(mahaLord);
  for (let i = 0; i < 9; i++) {
    const sub = DASHA_ORDER[orderIndex % 9];
    const years = (mahaYears * DASHA_YEARS[sub]) / 120;
    const end = addYears(cursor, years);
    const now = Date.now();
    items.push({
      lord: sub,
      from: cursor.toISOString().slice(0, 10),
      to: end.toISOString().slice(0, 10),
      current: now >= cursor.getTime() && now < end.getTime(),
    });
    cursor = end;
    orderIndex += 1;
  }
  return { maha: mahaLord, items };
}

// ------------------------------------------------------- pratyantar dasha

export type Pratyantar = { lord: string; from: string; to: string; current: boolean };

/** The pratyantardashas inside the antardasha that is running now. */
export function currentPratyantars(k: Kundli): { maha: string; antar: string; items: Pratyantar[] } | null {
  const maha = k.mahadashas.find((m) => m.current) ?? k.mahadashas[0];
  const mahaYears = DASHA_YEARS[maha.lord];
  let cursor = new Date(maha.from + 'T00:00:00Z');
  let orderIndex = DASHA_ORDER.indexOf(maha.lord);
  const now = Date.now();

  for (let i = 0; i < 9; i++) {
    const antarLord = DASHA_ORDER[orderIndex % 9];
    const antarYears = (mahaYears * DASHA_YEARS[antarLord]) / 120;
    const antarEnd = addYears(cursor, antarYears);
    if (now >= cursor.getTime() && now < antarEnd.getTime()) {
      const items: Pratyantar[] = [];
      let pc = cursor;
      let pi = DASHA_ORDER.indexOf(antarLord);
      for (let j = 0; j < 9; j++) {
        const pl = DASHA_ORDER[pi % 9];
        const years = (antarYears * DASHA_YEARS[pl]) / 120;
        const end = addYears(pc, years);
        items.push({
          lord: pl,
          from: pc.toISOString().slice(0, 10),
          to: end.toISOString().slice(0, 10),
          current: now >= pc.getTime() && now < end.getTime(),
        });
        pc = end;
        pi += 1;
      }
      return { maha: maha.lord, antar: antarLord, items };
    }
    cursor = antarEnd;
    orderIndex += 1;
  }
  return null;
}

// ------------------------------------------------------------ bhava table

export type Bhava = { house: number; sign: number; signName: string; planets: string[] };

export function bhavaTable(k: Kundli): Bhava[] {
  const out: Bhava[] = [];
  for (let h = 1; h <= 12; h++) {
    const sign = (k.ascSign + h - 1) % 12;
    out.push({
      house: h,
      sign,
      signName: RASHIS[sign],
      planets: k.grahas.filter((g) => g.house === h).map((g) => g.sanskrit),
    });
  }
  return out;
}
