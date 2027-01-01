// Palmistry rule table. The vision model only reports WHAT IT SEES
// (a fixed set of observations below); the meaning comes from these
// classical palmistry rules, so the reading is reproducible.

export type PalmObs = {
  hand: 'left' | 'right' | 'unclear';
  handShape: 'earth' | 'air' | 'fire' | 'water' | 'unclear';
  heartLine: 'short' | 'medium' | 'long' | 'unclear';
  heartCurve: 'straight' | 'curved' | 'unclear';
  headLine: 'short' | 'medium' | 'long' | 'unclear';
  headSlope: 'straight' | 'sloping' | 'unclear';
  lifeLine: 'short' | 'medium' | 'long' | 'unclear';
  lifeLineDeep: boolean;
  fateLine: 'absent' | 'faint' | 'clear' | 'unclear';
  thumb: 'short' | 'medium' | 'long' | 'unclear';
  mountVenus: 'flat' | 'normal' | 'prominent' | 'unclear';
};

export type ReadingSection = { title: string; text: string };

const SHAPE: Record<string, string> = {
  earth: 'An earth hand: square palm, short fingers. Practical, steady, good with things and money, slow to change a decision once made.',
  air: 'An air hand: square palm, long fingers. Curious, talkative, quick to learn; happiest when the mind is busy.',
  fire: 'A fire hand: long palm, short fingers. Energetic and impulsive, leads from the front, needs a physical outlet.',
  water: 'A water hand: long palm, long fingers. Sensitive and imaginative, reads people well, needs quiet time to recover.',
};

const HEART: Record<string, string> = {
  short: 'Heart line short: feelings are kept private and shown only to a few; warms up slowly, then completely.',
  medium: 'Heart line of medium length: balances feeling and caution in relationships.',
  long: 'Heart line long: loves deeply and remembers long; gives more than it asks.',
};

const HEART_CURVE: Record<string, string> = {
  straight: 'A straight heart line keeps emotion under control and speaks plainly rather than dramatically.',
  curved: 'A curved heart line shows warmth that is openly expressed and a romantic streak.',
};

const HEAD: Record<string, string> = {
  short: 'Head line short: decides fast and acts on the first clear idea.',
  medium: 'Head line of medium length: practical thinking with room for imagination.',
  long: 'Head line long: analyses deeply and plans far ahead; can over-think.',
};

const HEAD_SLOPE: Record<string, string> = {
  straight: 'A straight head line: logical, literal, good with facts and rules.',
  sloping: 'A sloping head line: creative, intuitive, good with ideas and people.',
};

const LIFE: Record<string, string> = {
  short: 'Life line short: builds energy in bursts and rests in between; pace matters more than endurance.',
  medium: 'Life line of medium length: steady stamina and a balanced routine suits best.',
  long: 'Life line long: strong constitution and patience for long games.',
};

const FATE: Record<string, string> = {
  absent: 'Fate line absent: the path is self-made and changes direction more than once.',
  faint: 'Fate line faint: a career takes shape later and grows by choice rather than by circumstance.',
  clear: 'Fate line clear: a strong sense of duty and a recognisable path from early on.',
};

const THUMB: Record<string, string> = {
  short: 'A short thumb: stubborn in a quiet way, decides by instinct.',
  medium: 'A balanced thumb: will and flexibility in equal measure.',
  long: 'A long thumb: strong willpower and clear opinions.',
};

const VENUS: Record<string, string> = {
  flat: 'A flat mount of Venus: restrained in pleasure, content with simple comforts.',
  normal: 'A normal mount of Venus: warm, sociable, values family and good food.',
  prominent: 'A prominent mount of Venus: affectionate, loves comfort, music and company.',
};

export function readPalm(obs: PalmObs): ReadingSection[] {
  const out: ReadingSection[] = [];

  if (obs.handShape !== 'unclear') {
    out.push({ title: 'Hand shape', text: SHAPE[obs.handShape] });
  }
  const heartBits = [
    obs.heartLine !== 'unclear' ? HEART[obs.heartLine] : null,
    obs.heartCurve !== 'unclear' ? HEART_CURVE[obs.heartCurve] : null,
  ].filter(Boolean);
  if (heartBits.length) out.push({ title: 'Heart line', text: heartBits.join(' ') });

  const headBits = [
    obs.headLine !== 'unclear' ? HEAD[obs.headLine] : null,
    obs.headSlope !== 'unclear' ? HEAD_SLOPE[obs.headSlope] : null,
  ].filter(Boolean);
  if (headBits.length) out.push({ title: 'Head line', text: headBits.join(' ') });

  if (obs.lifeLine !== 'unclear') {
    out.push({
      title: 'Life line',
      text: LIFE[obs.lifeLine] + (obs.lifeLineDeep ? ' The line is deep and clear, which points to good reserves of energy.' : ''),
    });
  }
  if (obs.fateLine !== 'unclear') out.push({ title: 'Fate line', text: FATE[obs.fateLine] });
  if (obs.thumb !== 'unclear') out.push({ title: 'Thumb', text: THUMB[obs.thumb] });
  if (obs.mountVenus !== 'unclear') out.push({ title: 'Mount of Venus', text: VENUS[obs.mountVenus] });

  return out;
}

function pickValue(v: unknown, allowed: string[], fallback: string): string {
  if (typeof v === 'string' && allowed.includes(v.toLowerCase().trim())) return v.toLowerCase().trim();
  return fallback;
}

/** Coerce whatever the vision model returned into a safe PalmObs. */
export function normalizePalm(raw: Record<string, unknown>): PalmObs {
  return {
    hand: pickValue(raw.hand, ['left', 'right', 'unclear'], 'unclear') as PalmObs['hand'],
    handShape: pickValue(raw.handShape, ['earth', 'air', 'fire', 'water', 'unclear'], 'unclear') as PalmObs['handShape'],
    heartLine: pickValue(raw.heartLine, ['short', 'medium', 'long', 'unclear'], 'unclear') as PalmObs['heartLine'],
    heartCurve: pickValue(raw.heartCurve, ['straight', 'curved', 'unclear'], 'unclear') as PalmObs['heartCurve'],
    headLine: pickValue(raw.headLine, ['short', 'medium', 'long', 'unclear'], 'unclear') as PalmObs['headLine'],
    headSlope: pickValue(raw.headSlope, ['straight', 'sloping', 'unclear'], 'unclear') as PalmObs['headSlope'],
    lifeLine: pickValue(raw.lifeLine, ['short', 'medium', 'long', 'unclear'], 'unclear') as PalmObs['lifeLine'],
    lifeLineDeep: raw.lifeLineDeep === true,
    fateLine: pickValue(raw.fateLine, ['absent', 'faint', 'clear', 'unclear'], 'unclear') as PalmObs['fateLine'],
    thumb: pickValue(raw.thumb, ['short', 'medium', 'long', 'unclear'], 'unclear') as PalmObs['thumb'],
    mountVenus: pickValue(raw.mountVenus, ['flat', 'normal', 'prominent', 'unclear'], 'unclear') as PalmObs['mountVenus'],
  };
}

export const PALM_PROMPT = `You are looking at a photograph of a human palm. Report ONLY what is visible, using exactly this JSON shape and only the allowed values. If something cannot be seen clearly, use "unclear".

{"hand":"left|right|unclear","handShape":"earth|air|fire|water|unclear","heartLine":"short|medium|long|unclear","heartCurve":"straight|curved|unclear","headLine":"short|medium|long|unclear","headSlope":"straight|sloping|unclear","lifeLine":"short|medium|long|unclear","lifeLineDeep":true|false,"fateLine":"absent|faint|clear|unclear","thumb":"short|medium|long|unclear","mountVenus":"flat|normal|prominent|unclear"}

Answer with the JSON only, no other text.`;
