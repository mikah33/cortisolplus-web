// The homepage's Flow D interactions (browser only). Each init is safe to
// run again after a client-side navigation; anything with a timer stops when
// the page is swapped out.
import { pebbleSVG, MOODS } from './pebble';
import { labScore } from './scoreLab';

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let stops: Array<() => void> = [];
const onStop = (fn: () => void) => stops.push(fn);

/** Runs `fn` once when `el` first scrolls into view. */
function whenSeen(el: Element, fn: () => void, threshold = 0.35) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { threshold });
  io.observe(el);
  onStop(() => io.disconnect());
}

/** The page glow follows the section nearest the middle of the screen. */
function initGlow() {
  const glow = document.querySelector<HTMLElement>('[data-glow]');
  const sections = [...document.querySelectorAll<HTMLElement>('[data-glow-section]')];
  if (!glow || !sections.length) return;
  const seen = new Map<Element, boolean>();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => seen.set(e.target, e.isIntersecting));
    const active = sections.filter((s) => seen.get(s)).pop();
    glow.dataset.on = active?.dataset.glowSection ?? 'intro';
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach((s) => io.observe(s));
  onStop(() => io.disconnect());
}

/** Numbers that count up when they come into view. */
function initCounts() {
  document.querySelectorAll<HTMLElement>('[data-count-to]').forEach((el) => {
    const to = Number(el.dataset.countTo);
    if (reduce()) return;
    el.textContent = '0';
    whenSeen(el, () => {
      const start = performance.now() + 3100; // after the heartbeat draws
      const tick = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - start) / 900));
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      let raf = requestAnimationFrame(tick);
      onStop(() => cancelAnimationFrame(raf));
    }, 0.3);
  });
}

/** Two-state cards (pool/storm, rough/rested week): buttons flip them, and
 *  they flip once on their own after coming into view, as in the app. */
function initFlips() {
  const cards = document.querySelectorAll<HTMLElement>('[data-weather], [data-flip]');
  cards.forEach((card) => {
    const target = card.matches('[data-weather]') ? card.querySelector<HTMLElement>('.d-weather')! : card;
    const btns = [...card.querySelectorAll<HTMLButtonElement>('[data-weather-btn], [data-flip-btn]')];
    let touched = false;
    const set = (state: string) => {
      target.dataset.state = state;
      btns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.weatherBtn ?? b.dataset.flipBtn) === state)));
    };
    btns.forEach((b) => b.addEventListener('click', () => { touched = true; set(b.dataset.weatherBtn ?? b.dataset.flipBtn!); }));
    const [, second] = btns.map((b) => b.dataset.weatherBtn ?? b.dataset.flipBtn!);
    whenSeen(card, () => {
      const t = window.setTimeout(() => { if (!touched) set(second); }, reduce() ? 0 : 2200);
      onStop(() => clearTimeout(t));
    }, 0.5);
  });
}

/** "See what moves your stress": recompute on every change. */
function initLab() {
  const root = document.querySelector<HTMLElement>('[data-lab]');
  if (!root) return;
  const form = root.querySelector<HTMLFormElement>('[data-lab-form]')!;
  const stage = root.querySelector<HTMLElement>('[data-lab-stage]')!;
  const holder = root.querySelector<HTMLElement>('[data-lab-pebble]')!;
  const scoreEl = root.querySelector<HTMLElement>('[data-lab-score]')!;
  const bandEl = root.querySelector<HTMLElement>('[data-lab-band]')!;
  const marker = root.querySelector<HTMLElement>('[data-lab-marker]')!;
  const why = root.querySelector<HTMLElement>('[data-lab-why]')!;
  let shown = Number(scoreEl.textContent);
  let mood = '';
  let raf = 0;
  onStop(() => cancelAnimationFrame(raf));

  const render = () => {
    const data = new FormData(form);
    const choice = Object.fromEntries([...data.entries()].map(([k, v]) => [k, String(v)]));
    const r = labScore(choice, data.has('breather'));
    const m = MOODS[r.mood];
    stage.style.setProperty('--m', m.fill);
    stage.style.setProperty('--mi', m.ink);
    bandEl.textContent = m.title;
    marker.style.left = `${r.score}%`;
    const key = `${r.mood}|${r.props.join()}`;
    if (key !== mood) {
      mood = key;
      holder.innerHTML = pebbleSVG({ mood: r.mood, face: r.face, props: r.props });
      holder.classList.toggle('is-shiver', r.mood === 'overloaded' && !reduce());
      const svg = holder.firstElementChild as HTMLElement;
      if (!reduce()) svg.classList.add('d-squash');
    }
    // Count from the shown score to the new one.
    cancelAnimationFrame(raf);
    const from = shown, to = r.score, t0 = performance.now();
    const tick = (t: number) => {
      const k = reduce() ? 1 : Math.min(1, (t - t0) / 450);
      shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      scoreEl.textContent = String(shown);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    why.innerHTML = r.reasons.length
      ? r.reasons.map((x) => `<li class="${x.points > 0 ? 'is-up' : 'is-down'}"><b>${x.points > 0 ? '+' : '−'}${Math.abs(x.points)}</b>${x.why}</li>`).join('')
      : '<li class="is-down">Nothing pushing it up today</li>';
  };
  mood = `${root.querySelector('.pebble')?.getAttribute('data-mood')}|`;
  form.addEventListener('change', render);
}

/** The energy chart: drag (or hover) across the day to read the level. */
function initEnergy() {
  const card = document.querySelector<HTMLElement>('[data-energy]');
  if (!card) return;
  const svg = card.querySelector<SVGSVGElement>('[data-energy-plot]')!;
  const scrub = card.querySelector<SVGGElement>('[data-energy-scrub]')!;
  const timeEl = card.querySelector<HTMLElement>('[data-energy-time]')!;
  const valEl = card.querySelector<HTMLElement>('[data-energy-val]')!;
  const { energy } = JSON.parse(card.querySelector('[data-energy-data]')!.textContent!) as { energy: number[] };
  const EX = (h: number) => 22 + (h / 23) * 290;
  const EY = (v: number) => 150 - v * 1.3;
  const at = (h: number) => {
    const i = Math.min(22, Math.floor(h)), f = h - i;
    return energy[i] + (energy[i + 1] - energy[i]) * f;
  };
  const show = (h: number) => {
    h = Math.max(0, Math.min(23, h));
    const v = at(h);
    scrub.setAttribute('transform', `translate(${EX(h).toFixed(1)} 0)`);
    scrub.querySelector('circle')!.setAttribute('cy', EY(v).toFixed(1));
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 15) * 15;
    timeEl.textContent = `${String(hh + (mm === 60 ? 1 : 0)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
    valEl.textContent = String(Math.round(v));
  };
  const fromEvent = (e: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 320;
    show(((x - 22) / 290) * 23);
  };
  svg.addEventListener('pointermove', fromEvent);
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); fromEvent(e); });
  show(10);
}

/** The wrist: the watch and the widget step through the watch pages. */
function initWatch() {
  const root = document.querySelector<HTMLElement>('[data-watch]');
  if (!root || reduce()) return;
  const pages = [...root.querySelectorAll<HTMLElement>('[data-watch-page]')];
  const widgets = [...root.querySelectorAll<HTMLElement>('[data-watch-widget]')];
  let i = 0, timer = 0, visible = false;
  const step = () => {
    i = (i + 1) % pages.length;
    pages.forEach((p, j) => p.classList.toggle('is-on', j === i));
    widgets.forEach((w, j) => w.classList.toggle('is-on', j === i));
  };
  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    clearInterval(timer);
    if (visible) timer = window.setInterval(step, 1900);
  });
  io.observe(root);
  onStop(() => { io.disconnect(); clearInterval(timer); });
}

export function initFlowD() {
  stops.forEach((fn) => fn());
  stops = [];
  initGlow();
  initCounts();
  initFlips();
  initLab();
  initEnergy();
  initWatch();
}

export function stopFlowD() {
  stops.forEach((fn) => fn());
  stops = [];
}
