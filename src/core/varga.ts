// Divisional charts (vargas) - standard Parashari rules.

export type VargaKey = 'D2' | 'D3' | 'D7' | 'D9' | 'D10' | 'D12' | 'D16' | 'D20' | 'D24' | 'D27' | 'D30' | 'D60';

export const VARGA_INFO: { key: VargaKey; name: string; use: string }[] = [
  { key: 'D9', name: 'Navamsa (D9)', use: 'Marriage, dharma, inner strength' },
  { key: 'D10', name: 'Dashamsa (D10)', use: 'Career and standing in work' },
  { key: 'D7', name: 'Saptamsa (D7)', use: 'Children and lineage' },
  { key: 'D12', name: 'Dwadashamsa (D12)', use: 'Parents and ancestry' },
  { key: 'D2', name: 'Hora (D2)', use: 'Wealth and resources' },
  { key: 'D3', name: 'Drekkana (D3)', use: 'Siblings and courage' },
  { key: 'D16', name: 'Shodasamsa (D16)', use: 'Vehicles and comforts' },
  { key: 'D20', name: 'Vimsamsa (D20)', use: 'Spiritual practice' },
  { key: 'D24', name: 'Chaturvimsamsa (D24)', use: 'Education and learning' },
  { key: 'D27', name: 'Bhamsa (D27)', use: 'Strengths and weaknesses' },
  { key: 'D30', name: 'Trimsamsa (D30)', use: 'Misfortunes and health' },
  { key: 'D60', name: 'Shashtiamsa (D60)', use: 'The finest karmic reading' },
];

const N: Record<VargaKey, number> = {
  D2: 2, D3: 3, D7: 7, D9: 9, D10: 10, D12: 12, D16: 16, D20: 20, D24: 24, D27: 27, D30: 30, D60: 60,
};

function norm(lon: number): number {
  return ((lon % 360) + 360) % 360;
}

function modalityStart(sign: number, movable: number, fixed: number, dual: number): number {
  const m = sign % 3; // 0 movable, 1 fixed, 2 dual
  return m === 0 ? movable : m === 1 ? fixed : dual;
}

function trimsamsa(sign: number, degInSign: number, odd: boolean): number {
  if (odd) {
    if (degInSign < 5) return 0; // Aries - Mars
    if (degInSign < 10) return 10; // Aquarius - Saturn
    if (degInSign < 18) return 8; // Sagittarius - Jupiter
    if (degInSign < 25) return 2; // Gemini - Mercury
    return 6; // Libra - Venus
  }
  if (degInSign < 5) return 1; // Taurus - Venus
  if (degInSign < 12) return 5; // Virgo - Mercury
  if (degInSign < 20) return 11; // Pisces - Jupiter
  if (degInSign < 25) return 9; // Capricorn - Saturn
  return 7; // Scorpio - Mars
}

/** Sign (0 = Aries) of a longitude inside a given divisional chart. */
export function vargaSign(lon: number, v: VargaKey): number {
  const L = norm(lon);
  const sign = Math.floor(L / 30);
  const degInSign = L - sign * 30;
  const odd = sign % 2 === 0; // Aries, Gemini, ... are odd signs
  const n = N[v];
  const p = Math.min(n - 1, Math.floor(degInSign / (30 / n)));

  switch (v) {
    case 'D2':
      return odd ? (p === 0 ? 4 : 3) : p === 0 ? 3 : 4;
    case 'D3':
      return (sign + 4 * p) % 12;
    case 'D7':
      return (sign + (odd ? p : 6 + p)) % 12;
    case 'D9':
      return (sign * 9 + p) % 12;
    case 'D10':
      return (sign + (odd ? p : 8 + p)) % 12;
    case 'D12':
      return (sign + p) % 12;
    case 'D16':
      return (modalityStart(sign, 0, 4, 8) + p) % 12;
    case 'D20':
      return (modalityStart(sign, 0, 8, 4) + p) % 12;
    case 'D24':
      return ((odd ? 4 : 3) + p) % 12;
    case 'D27':
      return ((sign % 4) * 3 + p) % 12; // fire->Aries, earth->Cancer, air->Libra, water->Capricorn
    case 'D30':
      return trimsamsa(sign, degInSign, odd);
    case 'D60':
      return (sign + p) % 12;
    default:
      return sign;
  }
}
