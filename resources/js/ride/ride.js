// Draws the front page's 3D ride. site.js loads this file only on the front page,
// after the words are on the screen, and only where the phone can draw 3D.
import { Raycaster, SRGBColorSpace, Vector2, WebGLRenderer } from 'three';
import { createWorld } from './world.js';

const TAP = 6; // a finger that moved fewer pixels than this tapped, it didn't drag

/** readScroll says how far the reader is, 0 to 4.2. lost runs if the phone takes the 3D away. */
export function startRide(root, readScroll, lost) {
  const canvas = root.querySelector('canvas');
  const stage = root.querySelector('.stage');
  const tag = root.querySelector('.pin-tag');
  const cities = JSON.parse(root.dataset.cities);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  const world = createWorld(cities);

  let sharp = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.6 : 1.75);
  let width = 0;
  let height = 0;
  let drawn = false;
  const fit = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(sharp);
    renderer.setSize(width, height, false);
    if (drawn) renderer.render(world.scene, world.camera); // a new size clears the picture
  };

  // Dragging sideways turns the view; letting go brings it back.
  const turn = { x: 0, y: 0, toX: 0, toY: 0, from: null };
  let hop = 1;
  let picked = -1;
  const ray = new Raycaster();
  const spot = new Vector2();
  const over = (e) => {
    const box = canvas.getBoundingClientRect();
    spot.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(spot, world.camera);
    if (world.bike.parent && ray.intersectObject(world.bike, true).length) return 'bike';
    return null;
  };
  const nearestPin = (e) => {
    const box = canvas.getBoundingClientRect();
    let best = -1;
    let gap = 34;
    cities.forEach((c, i) => {
      const [x, y] = world.pinAt(i);
      const d = Math.hypot(box.left + x * box.width - e.clientX, box.top + y * box.height - e.clientY);
      if (d < gap) { gap = d; best = i; }
    });
    return best;
  };
  const hold = (e) => {
    if (e.target.closest('a, button, .glass') || e.button > 0) return;
    turn.from = { x: e.clientX, y: e.clientY, startX: turn.toX, startY: turn.toY, far: 0 };
  };
  const move = (e) => {
    if (turn.from) {
      const dx = e.clientX - turn.from.x;
      turn.from.far = Math.max(turn.from.far, Math.hypot(dx, e.clientY - turn.from.y));
      turn.toX = Math.max(-1.1, Math.min(1.1, turn.from.startX - dx / 260));
      if (e.pointerType === 'mouse') turn.toY = Math.max(-0.4, Math.min(0.5, turn.from.startY + (e.clientY - turn.from.y) / 420));
    } else if (e.pointerType === 'mouse') {
      turn.toX = -((e.clientX / innerWidth) - 0.5) * 0.22;
      turn.toY = ((e.clientY / innerHeight) - 0.5) * 0.1;
      root.classList.toggle('can-tap', !e.target.closest('a, button') && (state === 2 ? nearestPin(e) >= 0 : over(e) === 'bike'));
    }
  };
  const drop = (e) => {
    const tapped = turn.from && turn.from.far < TAP && e.type === 'pointerup';
    if (turn.from) { turn.toX = 0; turn.toY = 0; }
    turn.from = null;
    if (!tapped) return;
    if (state === 2) picked = nearestPin(e);
    else if (over(e) === 'bike' && hop >= 1) hop = 0;
  };

  const rs = (n) => `Rs ${Number(n).toLocaleString('en-IN')}`;
  let shown = -1;
  const showTag = () => {
    if (state !== 2) picked = -1;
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
    if (picked >= 0) {
      const [x, y] = world.pinAt(picked);
      const half = tag.offsetWidth / 2 + 8;
      tag.style.transform = `translate(${Math.max(half, Math.min(width - half, x * width)) - tag.offsetWidth / 2}px, ${Math.max(70, y * height - tag.offsetHeight - 14)}px)`;
    }
  };

  let state = 0;
  let time = 3;
  let last = 0;
  let slow = 0;
  let frame = 0;
  let onScreen = true;
  let held = false;
  let u = readScroll();
  const draw = (now) => {
    frame = requestAnimationFrame(draw);
    if (!width) return;
    const gap = (now - last) / 1000;
    const dt = Math.min(0.05, gap || 0);
    last = now;
    if (!held) time += dt;
    // A phone that can't keep up gets a softer picture, never a jerky one.
    if (gap > 0.042 && gap < 0.3) slow += 1; else slow = Math.max(0, slow - 0.5);
    if (slow > 40 && sharp > 0.8) { sharp = Math.max(0.8, sharp * 0.75); slow = 0; fit(); }

    const goal = readScroll();
    const settled = Math.abs(goal - u) < 0.0004 && Math.abs(turn.toX - turn.x) + Math.abs(turn.toY - turn.y) < 0.0004 && hop >= 1 && picked === shown;
    if (held && drawn && settled) return; // paused: nothing to draw, nothing to spend
    u += (goal - u) * (1 - Math.exp(-dt * 9));
    const follow = 1 - Math.exp(-dt * 6);
    turn.x += (turn.toX - turn.x) * follow;
    turn.y += (turn.toY - turn.y) * follow;
    hop = Math.min(1, hop + dt * 1.5);
    const tall = height > width;
    const { at, look } = world.update({
      u, dt: held ? 0 : dt, time, yaw: turn.x, pitch: turn.y, hop: hop >= 1 ? 0 : hop, width, height, pushX: tall ? 0 : 0.17, pushY: tall ? 0.2 : 0.08,
    });
    state = at;
    stage.style.setProperty('--sky', look.top.getStyle());
    stage.style.setProperty('--low', look.low.getStyle());
    renderer.render(world.scene, world.camera);
    showTag();
    if (!drawn) { drawn = true; root.classList.add('drawn'); }
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (onScreen && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(draw); }
  };

  const ending = new AbortController();
  const { signal } = ending;
  root.addEventListener('pointerdown', hold, { signal });
  addEventListener('pointermove', move, { signal, passive: true });
  addEventListener('pointerup', drop, { signal });
  addEventListener('pointercancel', drop, { signal });
  document.addEventListener('visibilitychange', run, { signal });
  const size = new ResizeObserver(fit);
  size.observe(stage);
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); });
  seen.observe(root);

  const stop = () => {
    ending.abort();
    size.disconnect();
    seen.disconnect();
    cancelAnimationFrame(frame);
    renderer.dispose();
  };
  // Some phones take the 3D away when memory runs low. The still pictures take over.
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); root.classList.remove('on', 'drawn'); lost(); }, { signal });

  fit();
  run();
  return { stop, hold: (still) => { held = still; } };
}
