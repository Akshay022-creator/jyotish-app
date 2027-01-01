// Face-reading (physiognomy) rule table. Same design as palm: the vision
// model reports observations only, the meaning comes from this table.

export type FaceObs = {
  faceShape: 'round' | 'oval' | 'square' | 'heart' | 'diamond' | 'oblong' | 'triangle' | 'unclear';
  forehead: 'broad' | 'narrow' | 'high' | 'low' | 'unclear';
  eyebrows: 'thick' | 'thin' | 'arched' | 'straight' | 'unclear';
  eyes: 'large' | 'small' | 'almond' | 'deep' | 'unclear';
  nose: 'long' | 'short' | 'broad' | 'sharp' | 'unclear';
  lips: 'full' | 'thin' | 'balanced' | 'unclear';
  chin: 'pointed' | 'square' | 'round' | 'unclear';
  ears: 'large' | 'small' | 'unclear';
};

export type FaceSection = { title: string; text: string };

const SHAPE: Record<string, string> = {
  round: 'A round face: sociable, easy-going, likes comfort and company. Moves on from conflict quickly.',
  oval: 'An oval face: balanced temperament, adaptable, gets along across groups.',
  square: 'A square face: practical, firm, dependable under pressure. Decides slowly and holds the line.',
  heart: 'A heart-shaped face: warm and expressive, strong imagination, leads with feeling.',
  diamond: 'A diamond face: sharp-minded, sees patterns quickly, prefers to work independently.',
  oblong: 'A long face: thoughtful, patient, plans before acting.',
  triangle: 'A triangular face: ambitious, quick to act, strong drive to be seen.',
};

const FOREHEAD: Record<string, string> = {
  broad: 'A broad forehead: wide interests, good memory, learns by reading and listening.',
  narrow: 'A narrow forehead: focused attention, single-minded on the task in hand.',
  high: 'A high forehead: a thinker and planner, comfortable with ideas and detail.',
  low: 'A low forehead: practical and quick to act rather than to deliberate.',
};

const BROWS: Record<string, string> = {
  thick: 'Thick eyebrows: strong will, loyal, sometimes blunt.',
  thin: 'Thin eyebrows: gentle, diplomatic, careful in speech.',
  arched: 'Arched eyebrows: expressive and ambitious, aware of appearance.',
  straight: 'Straight eyebrows: level-headed and direct, dislikes drama.',
};

const EYES: Record<string, string> = {
  large: 'Large eyes: open and expressive, feels things strongly, trusts easily.',
  small: 'Small eyes: observant and careful, notices detail others miss.',
  almond: 'Almond eyes: alert and balanced, steady under pressure.',
  deep: 'Deep-set eyes: reserved, private, thinks before speaking.',
};

const NOSE: Record<string, string> = {
  long: 'A long nose: methodical and careful, takes pride in work.',
  short: 'A short nose: spontaneous and cheerful, acts on the moment.',
  broad: 'A broad nose: grounded and generous, values stability.',
  sharp: 'A sharp nose: quick judgement, strong opinions, decisive.',
};

const LIPS: Record<string, string> = {
  full: 'Full lips: generous, warm-hearted, enjoys good food and company.',
  thin: 'Thin lips: self-controlled and reserved, precise in words.',
  balanced: 'Balanced lips: even temper, fair in dealings.',
};

const CHIN: Record<string, string> = {
  pointed: 'A pointed chin: sensitive and intuitive, artistic streak.',
  square: 'A square chin: firm willpower and a stubborn streak.',
  round: 'A round chin: easy-going, kind, fond of comfort.',
};

const EARS: Record<string, string> = {
  large: 'Large ears: good listener, takes in advice, steady memory.',
  small: 'Small ears: independent, decides alone.',
};

export function readFace(obs: FaceObs): FaceSection[] {
  const out: FaceSection[] = [];
  if (obs.faceShape !== 'unclear') out.push({ title: 'Face shape', text: SHAPE[obs.faceShape] });
  if (obs.forehead !== 'unclear') out.push({ title: 'Forehead', text: FOREHEAD[obs.forehead] });
  if (obs.eyebrows !== 'unclear') out.push({ title: 'Eyebrows', text: BROWS[obs.eyebrows] });
  if (obs.eyes !== 'unclear') out.push({ title: 'Eyes', text: EYES[obs.eyes] });
  if (obs.nose !== 'unclear') out.push({ title: 'Nose', text: NOSE[obs.nose] });
  if (obs.lips !== 'unclear') out.push({ title: 'Lips', text: LIPS[obs.lips] });
  if (obs.chin !== 'unclear') out.push({ title: 'Chin', text: CHIN[obs.chin] });
  if (obs.ears !== 'unclear') out.push({ title: 'Ears', text: EARS[obs.ears] });
  return out;
}

function pickValue(v: unknown, allowed: string[], fallback: string): string {
  if (typeof v === 'string' && allowed.includes(v.toLowerCase().trim())) return v.toLowerCase().trim();
  return fallback;
}

/** Coerce whatever the vision model returned into a safe FaceObs. */
export function normalizeFace(raw: Record<string, unknown>): FaceObs {
  return {
    faceShape: pickValue(raw.faceShape, ['round', 'oval', 'square', 'heart', 'diamond', 'oblong', 'triangle', 'unclear'], 'unclear') as FaceObs['faceShape'],
    forehead: pickValue(raw.forehead, ['broad', 'narrow', 'high', 'low', 'unclear'], 'unclear') as FaceObs['forehead'],
    eyebrows: pickValue(raw.eyebrows, ['thick', 'thin', 'arched', 'straight', 'unclear'], 'unclear') as FaceObs['eyebrows'],
    eyes: pickValue(raw.eyes, ['large', 'small', 'almond', 'deep', 'unclear'], 'unclear') as FaceObs['eyes'],
    nose: pickValue(raw.nose, ['long', 'short', 'broad', 'sharp', 'unclear'], 'unclear') as FaceObs['nose'],
    lips: pickValue(raw.lips, ['full', 'thin', 'balanced', 'unclear'], 'unclear') as FaceObs['lips'],
    chin: pickValue(raw.chin, ['pointed', 'square', 'round', 'unclear'], 'unclear') as FaceObs['chin'],
    ears: pickValue(raw.ears, ['large', 'small', 'unclear'], 'unclear') as FaceObs['ears'],
  };
}

export const FACE_PROMPT = `You are looking at a photograph of a human face, front-facing. Report ONLY what is visible, using exactly this JSON shape and only the allowed values. If something cannot be seen clearly, use "unclear". Never estimate age, identity, ethnicity, health or attractiveness.

{"faceShape":"round|oval|square|heart|diamond|oblong|triangle|unclear","forehead":"broad|narrow|high|low|unclear","eyebrows":"thick|thin|arched|straight|unclear","eyes":"large|small|almond|deep|unclear","nose":"long|short|broad|sharp|unclear","lips":"full|thin|balanced|unclear","chin":"pointed|square|round|unclear","ears":"large|small|unclear"}

Answer with the JSON only, no other text.`;
