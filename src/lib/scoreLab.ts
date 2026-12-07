// The homepage's "what moves your stress" demo. Illustrative weights only:
// the app's real score compares your own HRV, resting heart rate and sleep
// with your baseline. Shared by the server render and the browser.
import { moodForScore, type PebbleMood, type PebbleFace, type PebbleProp } from './pebble';

export const LAB_GROUPS = [
  {
    id: 'sleep', legend: 'Sleep last night',
    options: [
      { id: '5', label: '5 h', points: 18, why: '5 hours of sleep' },
      { id: '6', label: '6 h', points: 9, why: '6 hours of sleep' },
      { id: '7', label: '7 h', points: 0, why: '' },
      { id: '8', label: '8 h+', points: -8, why: 'A full night of sleep' },
    ],
  },
  {
    id: 'hrv', legend: 'HRV vs your normal',
    options: [
      { id: 'low', label: 'Lower', points: 16, why: 'HRV below your normal' },
      { id: 'normal', label: 'Normal', points: 0, why: '' },
      { id: 'high', label: 'Higher', points: -12, why: 'HRV above your normal' },
    ],
  },
  {
    id: 'move', legend: 'Movement today',
    options: [
      { id: 'barely', label: 'Barely moved', points: 6, why: 'Barely moved today' },
      { id: 'walk', label: 'A walk', points: -4, why: 'A walk' },
      { id: 'workout', label: 'A workout', points: -7, why: 'A workout' },
    ],
  },
] as const;

export const LAB_BREATHER = { id: 'breather', label: 'Took a 1-minute breather', points: -6, why: 'A 1-minute breather' };
export const LAB_BASE = 40;
export const LAB_DEFAULTS: Record<string, string> = { sleep: '6', hrv: 'normal', move: 'barely' };

export interface LabResult {
  score: number;
  mood: PebbleMood;
  face: PebbleFace;
  props: PebbleProp[];
  reasons: { why: string; points: number }[];
}

export function labScore(choice: Record<string, string>, breather: boolean): LabResult {
  let score = LAB_BASE;
  const reasons: { why: string; points: number }[] = [];
  for (const g of LAB_GROUPS) {
    const o = g.options.find((x) => x.id === choice[g.id]) ?? g.options[0];
    score += o.points;
    if (o.points) reasons.push({ why: o.why, points: o.points });
  }
  if (breather) {
    score += LAB_BREATHER.points;
    reasons.push({ why: LAB_BREATHER.why, points: LAB_BREATHER.points });
  }
  score = Math.max(4, Math.min(96, score));
  const mood = moodForScore(score);
  const face: PebbleFace = {
    calm: score < 15 ? { mouth: 'smirk' } : {},
    balanced: { mouth: 'small' },
    tense: { mouth: 'wobble', worried: true, sweat: 1 },
    overloaded: { mouth: 'frown', worried: true, sweat: 2 },
    nodata: { mouth: 'small', cheeks: false },
  }[mood] as PebbleFace;
  const props: PebbleProp[] = mood === 'calm' && score < 15 ? ['shades'] : [];
  reasons.sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  return { score, mood, face, props, reasons };
}
