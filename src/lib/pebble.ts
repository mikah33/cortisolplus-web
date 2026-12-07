// Pebble, the Flow D companion, as an SVG string.
//
// A line-for-line port of the iOS app's code-drawn Pebble (FlowDPebble.swift,
// Flow D onboarding, Nov 30 2026): a near-perfect circle in one flat color per
// stress level, one shade crescent at the lower right, the cream "+" up top,
// big white eyes with dark pupils and light cheeks. No outline, no gloss.
// Same geometry as the app (a 100×100 frame here), so the site's Pebble is
// the app's Pebble. Used on the server (Pebble.astro) and in the browser (the
// homepage's live demos re-render it when the mood changes).

export type PebbleMood = 'calm' | 'balanced' | 'tense' | 'overloaded' | 'nodata';
export type PebbleMouth = 'smile' | 'small' | 'smirk' | 'frown' | 'wobble' | 'open' | 'flat';
export type PebbleProp = 'shades' | 'glasses' | 'sleepMask' | 'fedora' | 'sweatband' | 'helmet';

export interface PebbleFace {
  /** 0 shut … 1 open. */
  openness?: number;
  /** Where the pupils look, -1…1 on each axis. */
  look?: [number, number];
  /** Shut eyes as happy arcs (^ ^) instead of sleepy ones. */
  happyShut?: boolean;
  mouth?: PebbleMouth;
  worried?: boolean;
  sweat?: number;
  cheeks?: boolean;
  wink?: boolean;
  starEyes?: boolean;
}

export const MOODS: Record<PebbleMood, { fill: string; shade: string; cheek: string; ink: string; title: string }> = {
  calm: { fill: '#45CF91', shade: '#30B87B', cheek: '#8BE3B9', ink: '#1E9A63', title: 'Calm' },
  balanced: { fill: '#7F9BFF', shade: '#6683F0', cheek: '#B3C3FF', ink: '#4F66D8', title: 'Balanced' },
  tense: { fill: '#FFBE4D', shade: '#F2A532', cheek: '#FFD98F', ink: '#C98612', title: 'Tense' },
  overloaded: { fill: '#FF7466', shade: '#EE5949', cheek: '#FFA79D', ink: '#D9483A', title: 'Overloaded' },
  nodata: { fill: '#AEB7C2', shade: '#98A2AE', cheek: '#C8CFD7', ink: '#6B7480', title: 'No reading' },
};

const INK = '#1B2230';
const CREAM = '#FFF7E8';
const SWEAT = '#7CC7FF';

export const FACES = {
  happy: {},
  content: { mouth: 'small' },
  asleep: { openness: 0, happyShut: false, mouth: 'small' },
  blissful: { openness: 0, happyShut: true, mouth: 'smile' },
  tense: { mouth: 'wobble', worried: true, sweat: 1 },
  overloaded: { mouth: 'frown', worried: true, sweat: 2 },
  neutral: { mouth: 'small', cheeks: false },
} satisfies Record<string, PebbleFace>;

export type PebbleFaceName = keyof typeof FACES;

/** The face the app gives each stress level. */
export function faceFor(mood: PebbleMood): PebbleFace {
  return { calm: FACES.happy, balanced: FACES.content, tense: FACES.tense, overloaded: FACES.overloaded, nodata: FACES.neutral }[mood];
}

/** Stress score (0–100) → level, with the app's bands (CortisolBands.swift). */
export function moodForScore(score: number): PebbleMood {
  if (score < 31) return 'calm';
  if (score < 51) return 'balanced';
  if (score < 60) return 'tense';
  return 'overloaded';
}

let uid = 0;
const r = (n: number) => Math.round(n * 100) / 100;

// The body: a circle 78% of the frame wide, sitting on the bottom (room above
// for hats).
const S = 100;
const D = S * 0.78;
const B = { x: (S - D) / 2, y: S * 0.975 - D * 0.97, w: D, h: D * 0.97 };
const MIDX = B.x + B.w / 2;
const W = B.w;

const ellipse = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<ellipse cx="${r(x + w / 2)}" cy="${r(y + h / 2)}" rx="${r(w / 2)}" ry="${r(h / 2)}" fill="${fill}"${extra}/>`;
const stroke = (d: string, color: string, width: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${r(width)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const P = (x: number, y: number) => `${r(x)} ${r(y)}`;

function eyeCenter(side: number) {
  return { x: MIDX + side * W * 0.14, y: B.y + B.h * 0.47 };
}

function star(cx: number, cy: number, rad: number, points: number) {
  const inner = rad * 0.16;
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const rr = i % 2 === 0 ? rad : inner;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (i === 0) d += `M${P(x, y)}`;
    else {
      const mid = a - Math.PI / points / 2;
      d += `Q${P(cx + Math.cos(mid) * inner * 0.6, cy + Math.sin(mid) * inner * 0.6)} ${P(x, y)}`;
    }
  }
  // Close back to the first point with the same curve.
  const mid = -Math.PI / 2 - Math.PI / points / 2;
  d += `Q${P(cx + Math.cos(mid) * inner * 0.6, cy + Math.sin(mid) * inner * 0.6)} ${P(cx, cy - rad)}Z`;
  return d;
}

function drop(cx: number, cy: number, s: number) {
  return `M${P(cx, cy - s * 0.6)}C${P(cx + s * 0.5, cy)} ${P(cx + s * 0.42, cy + s * 0.4)} ${P(cx, cy + s * 0.4)}C${P(cx - s * 0.42, cy + s * 0.4)} ${P(cx - s * 0.5, cy)} ${P(cx, cy - s * 0.6)}Z`;
}

function plus(cx: number, cy: number, s: number) {
  const rr = r(s * 0.17);
  return `<rect x="${r(cx - s * 0.17)}" y="${r(cy - s / 2)}" width="${r(s * 0.34)}" height="${r(s)}" rx="${rr}" fill="${CREAM}"/>` +
    `<rect x="${r(cx - s / 2)}" y="${r(cy - s * 0.17)}" width="${r(s)}" height="${r(s * 0.34)}" rx="${rr}" fill="${CREAM}"/>`;
}

function face(mood: PebbleMood, f: Required<PebbleFace>, props: Set<PebbleProp>, id: string) {
  const m = MOODS[mood];
  const lw = W * 0.021;
  const hidesEyes = props.has('shades') || props.has('sleepMask');
  let out = '';
  let eyes = '';
  for (const side of [-1, 1]) {
    const c = eyeCenter(side);
    if (f.cheeks) out += ellipse(MIDX + side * W * 0.255 - W * 0.055, c.y + W * 0.07, W * 0.11, W * 0.065, m.cheek);
    if (f.worried) {
      const by = c.y - W * 0.15;
      out += stroke(`M${P(c.x - side * W * 0.05, by - W * 0.02)}L${P(c.x + side * W * 0.045, by + W * 0.014)}`, INK, lw);
    }
    if (hidesEyes) continue;
    const shut = f.openness < 0.1 || (f.wink && side > 0);
    if (shut) {
      const half = W * 0.055;
      const d = f.happyShut
        ? `M${P(c.x - half, c.y + W * 0.01)}Q${P(c.x, c.y - W * 0.055)} ${P(c.x + half, c.y + W * 0.01)}`
        : `M${P(c.x - half, c.y)}Q${P(c.x, c.y + W * 0.05)} ${P(c.x + half, c.y)}`;
      eyes += stroke(d, INK, lw);
    } else {
      const ew = W * 0.18, eh = W * 0.205 * Math.min(f.openness, 1.15);
      const clip = `${id}e${side > 0 ? 'r' : 'l'}`;
      const pw = ew * 0.66, ph = W * 0.205 * 0.7;
      const pc = { x: c.x + f.look[0] * ew * 0.16, y: c.y + W * 0.205 * 0.06 + f.look[1] * W * 0.205 * 0.12 };
      let pupil;
      if (f.starEyes) {
        pupil = `<path d="${star(pc.x, pc.y, pw * 0.62, 4)}" fill="#FFC733"/>` + ellipse(pc.x - pw * 0.12, pc.y - pw * 0.12, pw * 0.24, pw * 0.24, '#fff');
      } else {
        pupil = ellipse(pc.x - pw / 2, pc.y - ph / 2, pw, ph, INK) +
          ellipse(pc.x + pw * 0.02, pc.y - ph * 0.38, pw * 0.38, pw * 0.38, '#fff') +
          ellipse(pc.x - pw * 0.3, pc.y + ph * 0.12, pw * 0.16, pw * 0.16, 'rgba(255,255,255,0.7)');
      }
      eyes += `<g class="pb-eye"><clipPath id="${clip}">${ellipse(c.x - ew / 2, c.y - eh / 2, ew, eh, '#fff')}</clipPath>` +
        ellipse(c.x - ew / 2, c.y - eh / 2, ew, eh, '#fff') +
        `<g clip-path="url(#${clip})"><g class="pb-pupil">${pupil}</g></g></g>`;
    }
  }
  out += `<g class="pb-eyes">${eyes}</g>`;

  // Mouth.
  const my = B.y + B.h * 0.47 + W * 0.135, mw = W * 0.055, cx = MIDX;
  let d = '';
  switch (f.mouth) {
    case 'smile': d = `M${P(cx - mw, my - mw * 0.2)}Q${P(cx, my + mw)} ${P(cx + mw, my - mw * 0.2)}`; break;
    case 'small': d = `M${P(cx - mw * 0.55, my)}Q${P(cx, my + mw * 0.55)} ${P(cx + mw * 0.55, my)}`; break;
    case 'smirk': d = `M${P(cx - mw * 0.5, my + mw * 0.1)}Q${P(cx + mw * 0.2, my + mw * 0.6)} ${P(cx + mw * 0.8, my - mw * 0.35)}`; break;
    case 'frown': d = `M${P(cx - mw * 0.65, my + mw * 0.35)}Q${P(cx, my - mw * 0.45)} ${P(cx + mw * 0.65, my + mw * 0.35)}`; break;
    case 'wobble': d = `M${P(cx - mw * 0.8, my + mw * 0.1)}C${P(cx - mw * 0.3, my - mw * 0.45)} ${P(cx + mw * 0.3, my + mw * 0.6)} ${P(cx + mw * 0.8, my + mw * 0.1)}`; break;
    case 'flat': d = `M${P(cx - mw * 0.5, my + mw * 0.15)}L${P(cx + mw * 0.5, my + mw * 0.15)}`; break;
    case 'open':
      out += ellipse(cx - mw * 0.42, my - mw * 0.35, mw * 0.84, mw * 1.05, INK) + ellipse(cx - mw * 0.25, my + mw * 0.22, mw * 0.5, mw * 0.38, '#FF7380');
      break;
  }
  if (d) out += `<g class="pb-mouth">${stroke(d, INK, lw)}</g>`;

  // Sweat drops.
  for (let i = 0; i < Math.min(f.sweat, 2); i++) {
    const x = i === 0 ? B.x + W * 0.86 : B.x + W * 0.13;
    const y = B.y + B.h * (i === 0 ? 0.36 : 0.42);
    out += `<g class="pb-sweat"><path d="${drop(x, y, W * 0.075)}" fill="${SWEAT}"/>${ellipse(x - W * 0.012, y + W * 0.004, W * 0.014, W * 0.02, 'rgba(255,255,255,0.7)')}</g>`;
  }
  return out;
}

function shades(id: string) {
  const y = eyeCenter(0).y;
  let out = '';
  for (const side of [-1, 1]) {
    const cx = MIDX + side * W * 0.15;
    const x = cx - W * 0.135, yy = y - W * 0.075, w = W * 0.27, h = W * 0.16;
    const t = W * 0.025, b = W * 0.075;
    const lens = `M${P(x + t, yy)}H${r(x + w - t)}Q${P(x + w, yy)} ${P(x + w, yy + t)}V${r(yy + h - b)}Q${P(x + w, yy + h)} ${P(x + w - b, yy + h)}H${r(x + b)}Q${P(x, yy + h)} ${P(x, yy + h - b)}V${r(yy + t)}Q${P(x, yy)} ${P(x + t, yy)}Z`;
    const clip = `${id}l${side > 0 ? 'r' : 'l'}`;
    out += `<clipPath id="${clip}"><path d="${lens}"/></clipPath><path d="${lens}" fill="${INK}"/>`;
    // A soft reflection band across each lens.
    out += `<path clip-path="url(#${clip})" d="M${P(x + w * 0.25, yy)}L${P(x + w * 0.45, yy)}L${P(x + w * 0.12, yy + h)}L${P(x - w * 0.08, yy + h)}Z" fill="rgba(255,255,255,0.13)"/>`;
  }
  out += `<rect x="${r(MIDX - W * 0.3)}" y="${r(y - W * 0.08)}" width="${r(W * 0.6)}" height="${r(W * 0.038)}" rx="${r(W * 0.019)}" fill="${INK}"/>`;
  out += `<path d="${star(MIDX + W * 0.21, y - W * 0.005, W * 0.05, 4)}" fill="#fff"/>`;
  return out;
}

function glasses() {
  const frame = '#291F1A';
  let out = '';
  for (const side of [-1, 1]) {
    const c = eyeCenter(side);
    out += `<circle cx="${r(c.x)}" cy="${r(c.y)}" r="${r(W * 0.12)}" fill="rgba(255,255,255,0.16)" stroke="${frame}" stroke-width="${r(W * 0.021)}"/>`;
    const a0 = (200 * Math.PI) / 180, a1 = (250 * Math.PI) / 180, gr = W * 0.09;
    out += stroke(`M${P(c.x + Math.cos(a0) * gr, c.y + Math.sin(a0) * gr)}A${r(gr)} ${r(gr)} 0 0 1 ${P(c.x + Math.cos(a1) * gr, c.y + Math.sin(a1) * gr)}`, 'rgba(255,255,255,0.85)', W * 0.014);
  }
  const y = eyeCenter(0).y;
  out += stroke(`M${P(MIDX - W * 0.025, y - W * 0.015)}Q${P(MIDX, y - W * 0.05)} ${P(MIDX + W * 0.025, y - W * 0.015)}`, frame, W * 0.02);
  return out;
}

function sleepMask(id: string) {
  const y = eyeCenter(0).y;
  const navy = '#2E3554';
  let out = `<clipPath id="${id}b">${ellipse(B.x, B.y, B.w, B.h, '#fff')}</clipPath>`;
  out += `<rect x="${r(B.x)}" y="${r(y - W * 0.035)}" width="${r(W)}" height="${r(W * 0.04)}" fill="${navy}" clip-path="url(#${id}b)"/>`;
  out += `<rect x="${r(MIDX - W * 0.34)}" y="${r(y - W * 0.105)}" width="${r(W * 0.68)}" height="${r(W * 0.2)}" rx="${r(W * 0.1)}" fill="${navy}"/>`;
  for (const side of [-1, 1]) {
    const c = { x: MIDX + side * W * 0.15, y: y + W * 0.005 };
    out += stroke(`M${P(c.x - W * 0.05, c.y - W * 0.008)}Q${P(c.x, c.y + W * 0.035)} ${P(c.x + W * 0.05, c.y - W * 0.008)}`, 'rgba(255,255,255,0.9)', W * 0.014);
    for (const k of [-1, 0, 1]) {
      const a = { x: c.x + k * W * 0.028, y: c.y + W * 0.012 - Math.abs(k) * W * 0.006 };
      out += stroke(`M${P(a.x, a.y)}L${P(a.x + k * W * 0.01, a.y + W * 0.02)}`, 'rgba(255,255,255,0.9)', W * 0.01);
    }
  }
  return out;
}

function sweatband(id: string) {
  const y = B.y + B.h * 0.17;
  const mint = '#2ED4B5';
  return `<clipPath id="${id}s">${ellipse(B.x, B.y, B.w, B.h, '#fff')}</clipPath><g clip-path="url(#${id}s)">` +
    `<path d="M${P(B.x, y)}Q${P(MIDX, y + W * 0.06)} ${P(B.x + B.w, y)}L${P(B.x + B.w, y + W * 0.13)}Q${P(MIDX, y + W * 0.19)} ${P(B.x, y + W * 0.13)}Z" fill="${mint}"/>` +
    stroke(`M${P(B.x, y + W * 0.06)}Q${P(MIDX, y + W * 0.12)} ${P(B.x + B.w, y + W * 0.06)}`, 'rgba(255,255,255,0.9)', W * 0.018) +
    `</g>`;
}

function fedora() {
  const w = W;
  const base = B.y + B.h * 0.16;
  const crown = `M${P(-w * 0.3, 0)}C${P(-w * 0.3, -w * 0.14)} ${P(-w * 0.27, -w * 0.25)} ${P(-w * 0.2, -w * 0.27)}Q${P(-w * 0.1, -w * 0.3)} ${P(0, -w * 0.24)}Q${P(w * 0.1, -w * 0.3)} ${P(w * 0.2, -w * 0.27)}C${P(w * 0.27, -w * 0.25)} ${P(w * 0.3, -w * 0.14)} ${P(w * 0.3, 0)}Z`;
  const brim = `M${P(-w * 0.5, w * 0.005)}Q${P(0, -w * 0.06)} ${P(w * 0.5, w * 0.005)}Q${P(w * 0.53, w * 0.05)} ${P(w * 0.42, w * 0.06)}Q${P(0, w * 0.02)} ${P(-w * 0.42, w * 0.06)}Q${P(-w * 0.53, w * 0.05)} ${P(-w * 0.5, w * 0.005)}Z`;
  return `<g transform="translate(${r(MIDX + w * 0.02)} ${r(base)}) rotate(-8) scale(0.9)">` +
    `<path d="${crown}" fill="#737A8C"/>` +
    stroke(`M${P(0, -w * 0.235)}Q${P(w * 0.03, -w * 0.18)} ${P(w * 0.02, -w * 0.1)}`, '#545A6B', w * 0.018) +
    `<rect x="${r(-w * 0.3)}" y="${r(-w * 0.085)}" width="${r(w * 0.6)}" height="${r(w * 0.07)}" fill="#292E3D"/>` +
    `<path d="${brim}" fill="#545A6B"/></g>`;
}

function helmetBack() {
  const rad = W * 0.64, cy = B.y + B.h / 2 - W * 0.02;
  return `<circle cx="${r(MIDX)}" cy="${r(cy)}" r="${r(rad)}" fill="rgba(219,237,255,0.35)"/>`;
}

function helmetFront() {
  const rad = W * 0.64, c = { x: MIDX, y: B.y + B.h / 2 - W * 0.02 };
  const a0 = (198 * Math.PI) / 180, a1 = (240 * Math.PI) / 180, sr = rad * 0.84;
  return `<circle cx="${r(c.x)}" cy="${r(c.y)}" r="${r(rad)}" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="${r(W * 0.028)}"/>` +
    `<circle cx="${r(c.x)}" cy="${r(c.y)}" r="${r(rad)}" fill="none" stroke="rgba(184,199,242,0.7)" stroke-width="${r(W * 0.01)}"/>` +
    stroke(`M${P(c.x + Math.cos(a0) * sr, c.y + Math.sin(a0) * sr)}A${r(sr)} ${r(sr)} 0 0 1 ${P(c.x + Math.cos(a1) * sr, c.y + Math.sin(a1) * sr)}`, 'rgba(255,255,255,0.9)', W * 0.04) +
    ellipse(c.x + rad * 0.42, c.y - rad * 0.62, W * 0.06, W * 0.06, 'rgba(255,255,255,0.9)') +
    stroke(`M${P(c.x + rad * 0.3, c.y - rad * 0.95)}L${P(c.x + rad * 0.4, c.y - rad * 1.18)}`, '#B8C7F2', W * 0.025) +
    `<circle cx="${r(c.x + rad * 0.4)}" cy="${r(c.y - rad * 1.18)}" r="${r(W * 0.045)}" fill="#FF7380"/>`;
}

export interface PebbleOptions {
  mood?: PebbleMood;
  face?: PebbleFace | PebbleFaceName;
  props?: PebbleProp[];
  /** Extra classes on the <svg>. */
  className?: string;
  /** An accessible name; Pebble is decorative (aria-hidden) without one. */
  label?: string;
  /** Extra attributes, e.g. x/y/width/height to place it inside another SVG. */
  attrs?: string;
}

/** Pebble as an SVG string (100×100 frame, body on the bottom). */
export function pebbleSVG({ mood = 'calm', face: faceIn, props: propsIn = [], className = '', label, attrs = '' }: PebbleOptions = {}): string {
  const id = `pb${(uid++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const base = typeof faceIn === 'string' ? FACES[faceIn] : faceIn ?? faceFor(mood);
  const f: Required<PebbleFace> = {
    openness: 1, look: [0, 0], happyShut: true, mouth: 'smile', worried: false, sweat: 0, cheeks: true, wink: false, starEyes: false,
    ...(base as PebbleFace),
  };
  const props = new Set(propsIn);
  const m = MOODS[mood];

  let svg = '';
  if (props.has('helmet')) svg += helmetBack();
  // Body: the shade, with the lit body offset up-left on top (the shade shows
  // as a crescent at the lower right).
  svg += `<g class="pb-body"><clipPath id="${id}c">${ellipse(B.x, B.y, B.w, B.h, '#fff')}</clipPath>`;
  svg += ellipse(B.x, B.y, B.w, B.h, m.shade);
  svg += `<g clip-path="url(#${id}c)">${ellipse(B.x - W * 0.045, B.y - W * 0.055, B.w, B.h, m.fill)}</g></g>`;
  if (!props.has('fedora') && !props.has('sweatband')) svg += plus(B.x + W * 0.77, B.y + B.h * 0.23, W * 0.11);
  svg += face(mood, f, props, id);
  if (props.has('sweatband')) svg += sweatband(id);
  if (props.has('sleepMask')) svg += sleepMask(id);
  if (props.has('glasses')) svg += glasses();
  if (props.has('shades')) svg += shades(id);
  if (props.has('fedora')) svg += fedora();
  if (props.has('helmet')) svg += helmetFront();

  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="pebble ${className}" data-mood="${mood}" viewBox="0 0 100 100" ${attrs} ${a11y}>${svg}</svg>`;
}
