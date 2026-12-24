// Plays the front page's five scenes on one canvas that stays behind the words. motion.js loads this file only on
// the front page, after the words are on the screen, and only where the phone can draw 3D.
import { Vector3 } from 'three';
import { createSet } from './scene/set.js';
import { paper } from './scene/stage.js';

const TAP = 6; // a finger that moved fewer pixels than this tapped, it didn't drag
const NEPAL = 2;
// File in public/scenes, act, and the sky above and at the horizon.
const LOOKS = [
  ['home-1', 'morning', '#7ccbe9', '#d9f0f7'],
  ['home-2', 'rush', '#ffb050', '#ffe0ae'],
  ['home-3', 'coverage', '#ffd91a', '#ffe768'],
  ['track', 'track', '#14234a', '#1b2f62'],
  ['home-5', 'door', '#0b1c3f', '#24417c'],
];
const within = (n, a, b) => Math.min(b, Math.max(a, n));
const mix = (a, b, n) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - n) + parseInt(b.slice(i, i + 2), 16) * n)).join(' ')})`;

/** Where the picture sits: under the words on a phone, beside them on a wide screen. */
export const regionFor = (width, height) => (height > width
  ? { x: 0, y: height * 0.4, width, height: height * 0.52 }
  : { x: width * 0.4, y: height * 0.13, width: width * 0.6, height: height * 0.8 });

/** readScroll says how far the reader is, 0 to 4.2. lost runs if the phone takes the 3D away. */
export function startRide(root, readScroll, lost) {
  const canvas = root.querySelector('canvas');
  const stage = root.querySelector('.stage');
  const tag = root.querySelector('.pin-tag');
  const scenes = [...root.querySelectorAll('.scene')];
  const cities = JSON.parse(root.dataset.cities);
  const renderer = paper(canvas, { alpha: true });
  renderer.setClearColor(0, 0);

  const sets = []; // one place for each scene: undefined, 'coming', or the set
  let ended = false;
  let held = false;
  const need = (k) => {
    if (sets[k] || !LOOKS[k]) return;
    sets[k] = 'coming';
    createSet(LOOKS[k][0], LOOKS[k][1]).then((set) => {
      if (ended) { set.stop(); return; }
      if (innerWidth < 900 && Math.abs(k - state) > 1) { set.stop(); sets[k] = undefined; return; } // the reader went past
      set.hold(true);
      set.clock = 0;
      sets[k] = set;
    }).catch(() => { sets[k] = 'failed'; }); // its picture stays
  };
  const ready = (k) => (typeof sets[k] === 'object' ? sets[k] : null);
  /** A phone keeps two scenes at a time, not five. */
  const drop = (at) => {
    if (innerWidth >= 900) return;
    sets.forEach((set, k) => { if (Math.abs(k - at) > 1 && ready(k)) { set.stop(); sets[k] = undefined; scenes[k].classList.remove('live'); } });
  };

  let sharp = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.6 : 1.75);
  let [width, height] = [0, 0];
  let region = null;
  const fit = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    region = regionFor(width, height);
    renderer.setPixelRatio(sharp);
    renderer.setSize(width, height, false);
    const set = ready(state);
    if (set?.shown) renderer.render(set.scene, set.camera); // a new size clears the picture
  };

  let state = 0;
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

  let [frame, last, slow] = [0, 0, 0];
  let onScreen = true;
  let u = readScroll();
  const draw = (now) => {
    frame = requestAnimationFrame(draw);
    if (!width) return;
    const gap = (now - last) / 1000;
    const dt = Math.min(0.05, gap || 0);
    last = now;
    // A phone that can't keep up gets a softer picture, never a jerky one.
    if (gap > 0.042 && gap < 0.3) slow += 1; else slow = Math.max(0, slow - 0.5);
    if (slow > 40 && sharp > 0.8) { sharp = Math.max(0.8, sharp * 0.75); slow = 0; fit(); }

    const goal = readScroll();
    // Paused, and nobody scrolling or dragging: nothing to draw, nothing to spend.
    if (held && ready(state)?.shown && !from && picked === shown && Math.abs(goal - u) < 0.0004) return;
    u += (goal - u) * (1 - Math.exp(-dt * 9));
    const k = within(Math.floor(u + 0.45), 0, LOOKS.length - 1);
    if (k !== state) {
      const old = ready(state);
      if (old) { old.hold(true); old.playing = false; }
      state = k;
      from = null;
      root.classList.remove('can-tap');
      drop(k);
    }
    const set = ready(k);
    if (set && set.playing !== !held) { set.playing = !held; set.hold(held); }
    // The sky of one scene turns into the next; the picture fades through it.
    const turn = u - k + 0.45; // 0 as this scene takes over, 1 as the next one does
    const [a, b, n] = turn < 0.12 && k ? [LOOKS[k - 1], LOOKS[k], 0.5 + turn / 0.24] : [LOOKS[k], LOOKS[Math.min(k + 1, LOOKS.length - 1)], within((turn - 0.88) / 0.24, 0, 0.5)];
    stage.style.setProperty('--sky', mix(a[2], b[2], n));
    stage.style.setProperty('--low', mix(a[3], b[3], n));
    if (!set) { canvas.style.opacity = 0; need(k); showTag(); return; }
    if (!held) set.clock += dt;
    set.step(set.clock, held ? 0 : dt, within((u - k) / 0.55, 0, 1));
    set.aim(region, width, height);
    renderer.render(set.scene, set.camera);
    canvas.style.opacity = within(Math.min(k ? turn / 0.12 : 1, k < LOOKS.length - 1 ? (1 - turn) / 0.12 : 1), 0, 1).toFixed(2);
    showTag();
    if (!set.shown) {
      set.shown = true;
      scenes[k].classList.add('live');
      root.classList.add('drawn');
      need(k + 1); // the next one is ready before the reader is
    } else if (u - k > 0.1) need(k + 1);
    else if (u - k < -0.2) need(k - 1);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    const on = onScreen && !document.hidden;
    ready(state)?.hold(held || !on);
    if (on) { last = performance.now(); frame = requestAnimationFrame(draw); }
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
    ended = true;
    ending.abort();
    size.disconnect();
    seen.disconnect();
    cancelAnimationFrame(frame);
    sets.forEach((set, k) => ready(k)?.stop());
    for (const s of scenes) s.classList.remove('live');
    renderer.dispose();
  };
  // Some phones take the 3D away when memory runs low. The still pictures take over.
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); root.classList.remove('on', 'drawn'); lost(); }, { signal });

  fit();
  run();
  return { stop, hold: (still) => { held = still; } };
}
