// Movement on every page. Words are on the screen without it, and people who
// asked their phone for less movement get none.
import { blend } from './handover.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const within = (n, a, b) => Math.min(b, Math.max(a, n));
let tidy = [];

/** The rest of the movement comes from Motion, once the page itself is up. Each page has its own way in (feel.js). */
function feel(signal) {
  later(() => import('./feel.js').then(({ feelings }) => { if (!signal.aborted) tidy.push(feelings()); }).catch(() => {}));
}

/** Cards lean towards the pointer. Only with a mouse. */
function tilt(signal) {
  if (!matchMedia('(hover: hover)').matches) return;
  for (const el of document.querySelectorAll('[data-tilt], .stack li > a, .glass')) {
    el.classList.add('tilt');
    el.addEventListener('pointermove', (e) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty('--tx', `${((e.clientX - box.left) / box.width - 0.5) * 9}deg`);
      el.style.setProperty('--ty', `${(0.5 - (e.clientY - box.top) / box.height) * 7}deg`);
    }, { signal });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); }, { signal });
  }
}

const saver = () => navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
/** A probe holds on to graphics memory, so this asks once and lets go. */
let able;
const can3d = () => {
  if (able === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      able = Boolean(gl) && 'DecompressionStream' in window;
    } catch { able = false; }
  }
  return able;
};
/** Words, font and picture go first; this waits for a quiet moment after them. */
function later(fn) {
  const soon = () => { if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 1500 }); else setTimeout(fn, 300); };
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
}

/** The 3D scene at the top of an inner page. The picture stays where 3D can't run or isn't wanted. */
function scene(signal) {
  const box = document.querySelector('.set');
  if (!box || calm.matches || saver() || !can3d()) return;
  const top = box.closest('.page-top');
  const pause = top.querySelector('.pause');
  let play = null;
  const drop = () => { play?.stop(); play = null; pause.hidden = true; };
  tidy.push(drop);
  pause.addEventListener('click', () => {
    const still = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', still);
    play?.hold(still);
  }, { signal });
  later(() => import('./scene/stage.js').then(({ startScene }) => (signal.aborted ? null : startScene(top, box, drop, signal))).then((p) => {
    if (!p) return;
    if (signal.aborted) { p.stop(); return; }
    play = p;
    if (pause.getAttribute('aria-pressed') === 'true') p.hold(true);
    pause.hidden = false;
  }).catch(() => {}));
}

/** The front page: words, clock and counters follow the scroll, and the 3D ride loads behind them. */
function ride(signal) {
  const root = document.getElementById('ride');
  if (!root) return;
  const scenes = [...root.querySelectorAll('.scene')];
  const says = scenes.map((s) => s.querySelector('.say'));
  const rail = [...root.querySelectorAll('.rail a')];
  const bar = root.querySelector('.rail u');
  const clock = document.getElementById('ride-clock');
  // The page itself asks this first, so the scenes have their final height before the first look (pages/home).
  const on = !root.dataset.still && !calm.matches && !saver() && (root.classList.contains('on') || can3d());
  root.classList.toggle('on', on);
  // On a very short screen the words need the whole height. There the scenes stay pictures.
  const fits = (spare = 0) => says.every((s) => s.lastElementChild.offsetTop + s.lastElementChild.offsetHeight + spare < innerHeight - (innerWidth > 760 ? 66 : 128));
  const stage = root.querySelector('.stage');
  const pics = scenes.map((s) => s.querySelector('.still'));

  const where = () => within(-root.getBoundingClientRect().top / Math.max(1, scenes[1].offsetTop - scenes[0].offsetTop), 0, 4.4);
  let play = null;
  let queued = false;
  const follow = () => {
    queued = false;
    const top = -root.getBoundingClientRect().top;
    const long = root.offsetHeight - innerHeight;
    const u = where();
    const now = within(Math.floor(u + 0.45), 0, 4);
    rail.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
    bar.style.transform = `scaleX(${within(top / Math.max(1, long), 0, 1)})`;
    const left = `${(6 - within((u - 0.7) / 0.55, 0, 1) * 6).toFixed(1)}h`;
    if (clock.textContent !== left) clock.textContent = left;
    if (!root.classList.contains('on')) { for (const s of says) s.style.opacity = ''; return; }
    says.forEach((s, k) => { const d = u - k; s.style.opacity = within(d < 0 ? 1 + d / 0.4 : 1 - (d - 0.24) / 0.34, 0, 1).toFixed(2); });
    if (!play) blend(stage, pics, u, false);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(follow); } };
  addEventListener('scroll', ask, { signal, passive: true });
  addEventListener('resize', ask, { signal, passive: true });

  // The counters start at nothing, and count when they come into view.
  const count = [...root.querySelectorAll('[data-count]')];
  const say = (n) => { for (const b of count) b.textContent = Math.floor(b.dataset.count * n).toLocaleString('en-US'); };
  const stats = root.querySelector('.stats');
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    const began = performance.now();
    const step = (t) => {
      const n = 1 - (1 - within((t - began) / 1600, 0, 1)) ** 3;
      say(n);
      if (n < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.5 });
  if (!calm.matches && stats.getBoundingClientRect().top > innerHeight) { say(0); seen.observe(stats); }
  tidy.push(() => seen.disconnect());

  const pause = root.querySelector('.pause');
  pause.hidden = true;
  if (!on) { follow(); return; }

  /** Pictures that scroll with their words, without 3D. The reader stays at the scene they were reading. */
  const flat = () => {
    const [u, moved] = [where(), scrollY > 0];
    play?.stop();
    play = null;
    pics.forEach((p, k) => { p.removeAttribute('style'); scenes[k].prepend(p); });
    root.classList.remove('on', 'staged');
    pause.hidden = true;
    if (moved && u < 4.4) scrollTo({ top: scrollY + root.getBoundingClientRect().top + u * (scenes[1].offsetTop - scenes[0].offsetTop), behavior: 'instant' });
    follow();
  };
  let short = false;
  const check = () => {
    if (!short && !fits()) { short = true; flat(); } else if (short && fits(24)) { root.classList.add('on'); motion(); }
  };
  addEventListener('resize', check, { signal, passive: true });
  tidy.push(() => { play?.stop(); play = null; });
  check();
  if (short) return;

  // The pictures move behind the words and stay in place there, so one can turn into the next.
  stage.prepend(...pics);
  root.classList.add('staged');
  follow();
  pause.addEventListener('click', () => {
    const still = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', still);
    play?.hold(still);
  }, { signal });
  // Words, font and first picture go first. The 3D comes when the phone has a moment.
  later(() => import('./ride.js').then(({ startRide }) => {
    if (signal.aborted || short) return;
    play = startRide(root, where, pics, () => { play = null; pause.hidden = true; follow(); });
    pause.hidden = false;
    play.hold(pause.getAttribute('aria-pressed') === 'true');
  }).catch(() => {})); // the pictures stay
}

let ending;
export function motion() {
  ending?.abort();
  for (const end of tidy) end();
  tidy = [];
  ending = new AbortController();
  ride(ending.signal);
  if (calm.matches) return;
  scene(ending.signal);
  tilt(ending.signal);
  if (!saver()) feel(ending.signal);
}
