// Plays the front page's five scenes on one canvas that stays behind the words. motion.js loads this file only on
// the front page, after the words are on the screen, and only where the phone can draw 3D.
import { Vector3 } from 'three';
import { blend, place } from './handover.js';
import { pacer, warmUp } from './scene/pace.js';
import { createSet } from './scene/set.js';
import { paper } from './scene/stage.js';

const TAP = 6; // a finger that moved fewer pixels than this tapped, it didn't drag
const NEPAL = 2;
const FADE = 0.3; // seconds the canvas takes to cover the picture
// File in public/scenes, and the act that plays in it.
const SCENES = [['home-1', 'morning'], ['home-2', 'rush'], ['home-3', 'coverage'], ['track', 'track'], ['home-5', 'door']];
const within = (n, a, b) => Math.min(b, Math.max(a, n));

/** Where the picture sits: under the words on a phone, beside them on a wide screen. site.css puts the stills there too. */
export const regionFor = (width, height) => (height > width
  ? { x: 0, y: height * 0.4, width, height: height * 0.52 }
  : { x: width * 0.4, y: height * 0.13, width: width * 0.6, height: height * 0.8 });

/** readScroll says how far the reader is, 0 to 4.4. pics: the stills under the canvas. lost runs if the phone takes the 3D away. */
export function startRide(root, readScroll, pics, lost) {
  const canvas = root.querySelector('canvas');
  const stage = root.querySelector('.stage');
  const over = root.querySelector('.over');
  const tag = root.querySelector('.pin-tag');
  const cities = JSON.parse(root.dataset.cities);
  const renderer = paper(canvas);

  const sets = []; // one place for each scene: undefined, a load on its way, or the set
  let ended = false;
  let held = false;
  let state = 0;
  const ready = (k) => (sets[k]?.step ? sets[k] : null);
  const need = (k) => {
    if (sets[k] || !SCENES[k]) return;
    const stop = new AbortController();
    const load = { stop: () => stop.abort() };
    sets[k] = load;
    const gone = () => ended || sets[k] !== load;
    createSet(...SCENES[k], { version: root.dataset.v, signal: stop.signal }).then(async (set) => {
      set.hold(true);
      if (!gone()) await warmUp(renderer, set, gone);
      if (gone()) { set.stop(); return; }
      Object.assign(set, { clock: 0, cover: 0, playing: false });
      set.step(0, 0, 0); // its first moment is the picture that already shows
      sets[k] = set;
    }).catch(() => {
      // The picture stays. Half a minute later it may try again.
      if (sets[k] === load) setTimeout(() => { if (sets[k] === load) sets[k] = undefined; }, 30000);
    });
  };
  /** A phone keeps the scenes next to the reader, not all five. */
  const tidy = () => {
    const far = innerWidth < 900 ? 1 : 4;
    sets.forEach((set, k) => { if (set && Math.abs(k - state) > far) { set.stop(); sets[k] = undefined; } });
  };

  const pace = pacer(innerWidth < 900 ? 1.6 : 1.75);
  let [width, height] = [0, 0];
  let region = null;
  const paint = (set) => { set.aim(region, width, height); renderer.render(set.scene, set.camera); };
  const fit = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    // The browser's bars come and go; the scene keeps to the part that always shows.
    region = regionFor(width, Math.min(height, over.clientHeight || height));
    renderer.setPixelRatio(pace.sharp);
    renderer.setSize(width, height, false);
    if (ready(state)) paint(ready(state)); // a new size clears the picture
  };

  let from = null;
  let picked = -1;
  let shown = -1;
  const spot = new Vector3();
  const pins = cities.map((c) => `c_${c.path.split('-to-').pop()}`);
  const pinAt = (i) => {
    const pin = ready(NEPAL)?.parts[pins[i]];
    if (!pin) return null;
    pin.getWorldPosition(spot).project(ready(NEPAL).camera);
    return [((spot.x + 1) / 2) * width, ((1 - spot.y) / 2) * height];
  };
  const nearestPin = (e) => {
    const box = canvas.getBoundingClientRect();
    let best = -1;
    let gap = 34;
    cities.forEach((c, i) => {
      const at = pinAt(i);
      const d = at ? Math.hypot(box.left + at[0] - e.clientX, box.top + at[1] - e.clientY) : 99;
      if (d < gap) { gap = d; best = i; }
    });
    return best;
  };

  // Dragging sideways turns the scene; letting go brings it back.
  const hold = (e) => {
    const set = ready(state);
    if (!set || e.target.closest('a, button, .glass') || e.button > 0) return;
    set.free(set.hand);
    from = { x: e.clientX, y: e.clientY, yaw: set.hand.yaw, pitch: set.hand.pitch, far: 0, set };
  };
  const move = (e) => {
    if (from) {
      const x = e.clientX - from.x;
      from.far = Math.max(from.far, Math.hypot(x, e.clientY - from.y));
      from.set.hand.yaw = within(from.yaw - x / 260, -0.8, 0.8);
      if (e.pointerType === 'mouse') from.set.hand.pitch = within(from.pitch + (e.clientY - from.y) / 420, -0.2, 0.45);
    } else if (e.pointerType === 'mouse' && state === NEPAL) root.classList.toggle('can-tap', !e.target.closest('a, button') && nearestPin(e) >= 0);
  };
  const release = (e) => {
    if (!from) return;
    const { far, set } = from;
    from = null;
    set.go(set.hand, { yaw: 0, pitch: 0 }, { stiffness: 40, damping: 12 });
    if (far >= TAP || e.type !== 'pointerup' || set !== ready(state)) return;
    if (state === NEPAL) { picked = nearestPin(e); if (picked >= 0) { set.choose(pins[picked]); return; } }
    const box = canvas.getBoundingClientRect();
    set.touch((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  };

  const rs = (n) => `Rs ${Number(n).toLocaleString('en-IN')}`;
  const showTag = () => {
    if (state !== NEPAL) picked = -1;
    if (picked !== shown) {
      shown = picked;
      tag.hidden = picked < 0;
      if (picked >= 0) {
        const c = cities[picked];
        tag.href = c.path;
        tag.querySelector('b').textContent = c.name;
        const [branch, home] = tag.querySelectorAll('dd');
        branch.textContent = rs(c.branch);
        home.textContent = rs(c.home);
      }
    }
    const at = picked >= 0 && pinAt(picked);
    if (!at) return;
    const half = tag.offsetWidth / 2 + 8;
    tag.style.transform = `translate(${within(at[0], half, width - half) - tag.offsetWidth / 2}px, ${Math.max(70, at[1] - tag.offsetHeight - 14)}px)`;
  };

  let frame = 0;
  let onScreen = true;
  let before = readScroll();
  let u = before; // follows the reader a little softly
  const draw = (now) => {
    frame = requestAnimationFrame(draw);
    if (!width) return;
    const gap = pace.turn(now);
    if (!gap) return;
    const dt = Math.min(0.05, gap);
    const goal = readScroll();
    const speed = Math.abs(goal - before) / dt;
    before = goal;
    // Paused, and nobody scrolling or dragging: nothing to draw, nothing to spend.
    if (held && ready(state)?.cover >= 1 && !from && picked === shown && Math.abs(goal - u) < 0.0004) return;
    u += (goal - u) * (1 - Math.exp(-dt * 9));

    const { at, shade } = place(goal);
    if (at !== state) {
      const old = ready(state);
      if (old) { old.hold(true); old.playing = false; }
      state = at;
      if (ready(at)) ready(at).cover = 0; // its picture shows first
      from = null;
      root.classList.remove('can-tap');
      tidy();
    }
    // Someone flying past a scene doesn't need it.
    if (speed < 2.5) { need(at); if (ready(at)) need(goal - at < -0.2 ? at - 1 : at + 1); }
    const set = ready(at);
    if (!set) { canvas.style.opacity = 0; blend(stage, pics, goal, false); showTag(); return; }

    // The canvas covers the picture first, and then the act begins.
    const going = !held && set.cover >= 1;
    if (set.playing !== going) { set.playing = going; set.hold(!going); }
    if (going) set.clock += dt;
    set.step(set.clock, going ? dt : 0, within((u - at) / 0.55, 0, 1));
    if (pace.verdict() === 'softer') fit(); else paint(set);
    set.cover = Math.min(1, set.cover + dt / FADE);
    canvas.style.opacity = (shade * set.cover).toFixed(3);
    blend(stage, pics, goal, set.cover >= 1);
    showTag();
  };
  const run = () => {
    cancelAnimationFrame(frame);
    const on = onScreen && !document.hidden;
    const set = ready(state);
    if (set) { set.playing = on && !held && set.cover >= 1; set.hold(!set.playing); }
    if (on) { pace.rest(); frame = requestAnimationFrame(draw); }
  };

  const ending = new AbortController();
  const { signal } = ending;
  root.addEventListener('pointerdown', hold, { signal });
  addEventListener('pointermove', move, { signal, passive: true });
  addEventListener('pointerup', release, { signal });
  addEventListener('pointercancel', release, { signal });
  document.addEventListener('visibilitychange', run, { signal });
  const size = new ResizeObserver(fit);
  size.observe(stage);
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); });
  seen.observe(root);

  const stop = () => {
    if (ended) return;
    ended = true;
    ending.abort();
    size.disconnect();
    seen.disconnect();
    cancelAnimationFrame(frame);
    for (const set of sets) set?.stop();
    tag.hidden = true;
    renderer.dispose();
    renderer.forceContextLoss();
    // A canvas gives one context only. The next start gets a fresh one.
    const next = canvas.cloneNode();
    next.removeAttribute('style');
    canvas.replaceWith(next);
  };
  // Some phones take the 3D away when memory runs low. The pictures take over in the same place.
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); lost(); }, { signal });

  fit();
  run();
  return { stop, hold: (still) => { held = still; run(); } };
}
