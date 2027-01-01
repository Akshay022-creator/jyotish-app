// Planetary dignity: exaltation, debilitation, own sign, moolatrikona and
// natural friendship - the classical Parashari tables.

export type Dignity = 'exalted' | 'debilitated' | 'own' | 'moolatrikona' | 'friendly' | 'neutral' | 'enemy';

const EXALT: Record<string, number> = {
  sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6,
};
const OWN: Record<string, number[]> = {
  sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5], jupiter: [8, 11], venus: [1, 6], saturn: [9, 10],
};
// [sign, from degree, to degree]
const MOOLA: Record<string, [number, number, number]> = {
  sun: [4, 0, 20], moon: [1, 4, 30], mars: [0, 0, 12], mercury: [5, 16, 20],
  jupiter: [8, 0, 10], venus: [6, 0, 15], saturn: [10, 0, 20],
};

const FRIENDS: Record<string, string[]> = {
  sun: ['moon', 'mars', 'jupiter'],
  moon: ['sun', 'mercury'],
  mars: ['sun', 'moon', 'jupiter'],
  mercury: ['sun', 'venus'],
  jupiter: ['sun', 'moon', 'mars'],
  venus: ['mercury', 'saturn'],
  saturn: ['mercury', 'venus'],
};
const ENEMIES: Record<string, string[]> = {
  sun: ['venus', 'saturn'],
  moon: [],
  mars: ['mercury'],
  mercury: ['moon'],
  jupiter: ['mercury', 'venus'],
  venus: ['sun', 'moon'],
  saturn: ['sun', 'moon', 'mars'],
};

const LORDS = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];

export function signLord(sign: number): string {
  return LORDS[sign];
}

export function dignityOf(key: string, lon: number): { dignity: Dignity; label: string } {
  const sign = Math.floor(lon / 30);
  const deg = lon - sign * 30;
  const ex = EXALT[key];
  if (ex !== undefined) {
    if (sign === ex) return { dignity: 'exalted', label: 'Exalted' };
    if (sign === (ex + 6) % 12) return { dignity: 'debilitated', label: 'Debilitated' };
  }
  const m = MOOLA[key];
  if (m && sign === m[0] && deg >= m[1] && deg <= m[2]) return { dignity: 'moolatrikona', label: 'Moolatrikona' };
  if (OWN[key]?.includes(sign)) return { dignity: 'own', label: 'Own sign' };

  const lord = signLord(sign);
  if (lord === key) return { dignity: 'own', label: 'Own sign' };
  if (FRIENDS[key]?.includes(lord)) return { dignity: 'friendly', label: 'Friendly sign' };
  if (ENEMIES[key]?.includes(lord)) return { dignity: 'enemy', label: 'Enemy sign' };
  return { dignity: 'neutral', label: 'Neutral sign' };
}

/** Natural relationship between two planets, from the first one's side. */
export function relationOf(a: string, b: string): 'friend' | 'neutral' | 'enemy' {
  if (a === b) return 'friend';
  if (FRIENDS[a]?.includes(b)) return 'friend';
  if (ENEMIES[a]?.includes(b)) return 'enemy';
  return 'neutral';
}

export const DIGNITY_ORDER: Record<Dignity, number> = {
  exalted: 5, moolatrikona: 4, own: 3, friendly: 2, neutral: 1, enemy: 0, debilitated: -1,
};
