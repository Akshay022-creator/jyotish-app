// Deterministic numerology engine (Pythagorean + Vedic mulank/bhagyank).
// Every number here is computed, never guessed. No external calls.

export type NumberInfo = {
  n: number;
  title: string;
  planet: string;
  day: string;
  colour: string;
  luckyNumbers: number[];
  keyword: string;
  meaning: string;
};

export const NUMBER_INFO: Record<number, NumberInfo> = {
  1: {
    n: 1, title: 'Surya (1)', planet: 'Sun', day: 'Sunday', colour: 'orange and gold',
    luckyNumbers: [1, 10, 19, 28], keyword: 'leadership',
    meaning:
      'The number of the Sun: authority, self-starting and a need to be seen. Such people lead naturally and dislike taking orders. Watch for pride and impatience.',
  },
  2: {
    n: 2, title: 'Chandra (2)', planet: 'Moon', day: 'Monday', colour: 'white and silver',
    luckyNumbers: [2, 11, 20, 29], keyword: 'sensitivity',
    meaning:
      'The number of the Moon: feeling, imagination and partnership. Gentle and persuasive, but moods move quickly. Watch for over-thinking and depending on others for approval.',
  },
  3: {
    n: 3, title: 'Guru (3)', planet: 'Jupiter', day: 'Thursday', colour: 'yellow',
    luckyNumbers: [3, 12, 21, 30], keyword: 'wisdom',
    meaning:
      'The number of Jupiter: learning, teaching and generosity. A natural adviser whom people trust. Watch for over-promising and scattering energy across too many things.',
  },
  4: {
    n: 4, title: 'Rahu (4)', planet: 'Rahu', day: 'Saturday', colour: 'grey and blue',
    luckyNumbers: [4, 13, 22, 31], keyword: 'unconventional',
    meaning:
      'The number of Rahu: an unusual path, sharp intuition and sudden turns. Works best outside the usual order of things. Watch for restlessness and shortcuts that cost later.',
  },
  5: {
    n: 5, title: 'Budha (5)', planet: 'Mercury', day: 'Wednesday', colour: 'green',
    luckyNumbers: [5, 14, 23, 32], keyword: 'communication',
    meaning:
      'The number of Mercury: speech, wit and quick learning. A negotiator and a traveller. Watch for changing plans too often and starting more than is finished.',
  },
  6: {
    n: 6, title: 'Shukra (6)', planet: 'Venus', day: 'Friday', colour: 'white and pink',
    luckyNumbers: [6, 15, 24, 33], keyword: 'harmony',
    meaning:
      'The number of Venus: beauty, comfort and loyalty to family. People come to you for peace. Watch for spending to feel better and carrying others\u2019 burdens.',
  },
  7: {
    n: 7, title: 'Ketu (7)', planet: 'Ketu', day: 'Monday', colour: 'sea green',
    luckyNumbers: [7, 16, 25, 34], keyword: 'introspection',
    meaning:
      'The number of Ketu: a questioning mind drawn to the unseen, research and solitude. Deep intuition, few close friends. Watch for detachment from what is practical.',
  },
  8: {
    n: 8, title: 'Shani (8)', planet: 'Saturn', day: 'Saturday', colour: 'black and deep blue',
    luckyNumbers: [8, 17, 26, 35], keyword: 'discipline',
    meaning:
      'The number of Saturn: patience, duty and slow steady gain. What is earned here lasts. Watch for self-doubt and taking on too much responsibility early.',
  },
  9: {
    n: 9, title: 'Mangal (9)', planet: 'Mars', day: 'Tuesday', colour: 'red',
    luckyNumbers: [9, 18, 27, 36], keyword: 'courage',
    meaning:
      'The number of Mars: courage, stamina and the wish to protect. Quick to act and quick to forgive. Watch for temper and rivalry.',
  },
  11: {
    n: 11, title: 'Master 11', planet: 'Sun and Moon together', day: 'Sunday and Monday', colour: 'silver and gold',
    luckyNumbers: [11, 29], keyword: 'inspiration',
    meaning:
      'A master number: high intuition and the wish to lift others up. It carries the sensitivity of 2 with the fire of 1. Watch for nervous strain and unrealistic expectations of yourself.',
  },
  22: {
    n: 22, title: 'Master 22', planet: 'Saturn and Jupiter together', day: 'Thursday and Saturday', colour: 'yellow and deep blue',
    luckyNumbers: [22], keyword: 'builder',
    meaning:
      'A master number: the builder \u2014 large, patient plans that outlive the planner. Carries 4\u2019s discipline with a big vision. Watch for pressure and for giving up close to the end.',
  },
  33: {
    n: 33, title: 'Master 33', planet: 'Jupiter and Venus together', day: 'Thursday and Friday', colour: 'yellow and white',
    luckyNumbers: [33], keyword: 'service',
    meaning:
      'A master number: teaching by example and caring for a whole group. Watch for carrying others at your own cost.',
  },
};

const PYTHAGOREAN: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9,
  j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9,
  s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

export function digitSum(n: number): number {
  let s = 0;
  while (n > 0) {
    s += n % 10;
    n = Math.floor(n / 10);
  }
  return s;
}

/** Reduce to 1-9, optionally keeping master numbers 11/22/33. */
export function reduceNumber(n: number, keepMaster = true): number {
  let v = Math.abs(Math.trunc(n));
  while (v > 9) {
    if (keepMaster && (v === 11 || v === 22 || v === 33)) return v;
    v = digitSum(v);
  }
  return v;
}

export function letterValue(ch: string): number {
  return PYTHAGOREAN[ch.toLowerCase()] ?? 0;
}

export function lettersOf(name: string): string[] {
  return name.toLowerCase().replace(/[^a-z]/g, '').split('');
}

export function sumLetters(letters: string[]): number {
  return letters.reduce((a, c) => a + letterValue(c), 0);
}

export type NameNumbers = {
  expression: number;
  soulUrge: number;
  personality: number;
  cleanName: string;
};

export function nameNumbers(name: string): NameNumbers {
  const letters = lettersOf(name);
  const expression = reduceNumber(sumLetters(letters));
  const soulUrge = reduceNumber(sumLetters(letters.filter((c) => VOWELS.has(c))));
  const personality = reduceNumber(sumLetters(letters.filter((c) => !VOWELS.has(c))));
  return { expression, soulUrge, personality, cleanName: letters.join('') };
}

export type BirthNumbers = {
  mulank: number; // root number, from the day of birth
  bhagyank: number; // destiny number, from the full date
  lifePath: number; // Pythagorean, master numbers kept
  personalYear: number;
  personalDay: number;
  masterNote: string | null;
};

export function birthNumbers(dob: Date, today: Date = new Date()): BirthNumbers {
  const day = dob.getDate();
  const month = dob.getMonth() + 1;
  const year = dob.getFullYear();

  const mulank = reduceNumber(day, false);
  const bhagyank = reduceNumber(day + month + year, false);
  const lifePath = reduceNumber(day + month + year, true);

  const personalYear = reduceNumber(
    reduceNumber(day, false) + reduceNumber(month, false) + reduceNumber(year, false),
    false
  );
  const personalDay = reduceNumber(
    personalYear + reduceNumber(today.getDate(), false) + reduceNumber(today.getMonth() + 1, false),
    false
  );

  let masterNote: string | null = null;
  if (lifePath === 11 || lifePath === 22 || lifePath === 33) {
    masterNote = `Your date of birth sums to the master number ${lifePath}.`;
  }

  return { mulank, bhagyank, lifePath, personalYear, personalDay, masterNote };
}

export const PYTHAGOREAN_TABLE = PYTHAGOREAN;
