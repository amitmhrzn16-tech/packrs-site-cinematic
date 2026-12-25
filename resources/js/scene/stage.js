// The 3D scene at the top of an inner page. A picture of the scene's first moment shows first; this takes over in the
// same place, plays the page's own act, and hands back to the picture on a phone that struggles.
import { LinearSRGBColorSpace, WebGLRenderer } from 'three';
import { pacer, warmUp } from './pace.js';
import { createSet } from './set.js';

const FADE = 420; // the picture's fade in site.css, and a little more
const within = (n, a, b) => Math.min(b, Math.max(a, n));

/** A renderer that leaves the baked colours as they are. */
export function paper(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.debug.checkShaderErrors = false; // asking makes the phone wait
  renderer.setClearColor(0, 0);
  return renderer;
}

export async function startScene(top, box, onFail, signal) {
  const name = box.dataset.scene;
  const set = await createSet(name, name.startsWith('city-') ? 'city' : name, { top, word: box.dataset.word ?? '', version: box.dataset.v, signal });
  const left = () => signal.aborted || !top.isConnected;
  if (left()) { set.stop(); return null; }
  set.hold(true); // the act waits until the picture has made room
  const canvas = document.createElement('canvas');
  let renderer;
  try {
    renderer = paper(canvas);
    await warmUp(renderer, set, left);
    if (renderer.getContext().isContextLost()) throw new Error('context lost');
  } catch (e) {
    set.stop();
    renderer?.dispose();
    throw e;
  }
  if (left()) { set.stop(); renderer.dispose(); renderer.forceContextLoss(); return null; }

  const pace = pacer(matchMedia('(pointer: coarse)').matches ? 1.75 : 2);
  let region = null;
  let [width, height] = [0, 0];
  const size = () => {
    const a = top.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (!b.width || !a.width) return;
    [width, height] = [a.width, a.height];
    region = { x: b.left - a.left, y: b.top - a.top, width: b.width, height: b.height };
    renderer.setPixelRatio(pace.sharp);
    renderer.setSize(width, height, false);
    top.style.setProperty('--set-top', `${Math.round(region.y)}px`);
    top.style.setProperty('--set-left', `${Math.round(region.x)}px`);
  };
  const paint = () => { if (region) { set.aim(region, width, height); renderer.render(set.scene, set.camera); } };

  // A finger or mouse turns the scene; a tap does what the page is about.
  const ending = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: ending.signal });
  let from = null;
  on(box, 'pointerdown', (e) => { set.free(set.hand); from = { x: e.clientX, y: e.clientY, yaw: set.hand.yaw, pitch: set.hand.pitch, far: 0 }; box.setPointerCapture(e.pointerId); });
  on(box, 'pointermove', (e) => {
    if (!from) return;
    const x = e.clientX - from.x;
    from.far = Math.max(from.far, Math.hypot(x, e.clientY - from.y));
    set.hand.yaw = within(from.yaw - x * 0.006, -0.75, 0.75);
    if (e.pointerType === 'mouse') set.hand.pitch = within(from.pitch + (e.clientY - from.y) * 0.004, -0.25, 0.4);
  });
  const up = (e) => {
    if (!from) return;
    const moved = from.far;
    from = null;
    set.go(set.hand, { yaw: 0, pitch: 0 }, { stiffness: 40, damping: 12 });
    if (moved > 8 || e.type !== 'pointerup') return;
    const a = top.getBoundingClientRect();
    set.touch((e.clientX - a.left) / a.width, (e.clientY - a.top) / a.height);
  };
  on(box, 'pointerup', up);
  on(box, 'pointercancel', up);

  let [still, seen, begun, ended] = [false, true, false, false];
  let [frame, clock, gone] = [0, 0, 0];
  const resting = () => !begun || still || !seen || document.hidden;
  const wake = () => { set.hold(resting()); if (!resting() && !frame && !ended) { pace.rest(); frame = requestAnimationFrame(draw); } };
  function draw(now) {
    frame = 0;
    if (ended || resting()) return;
    const gap = pace.turn(now);
    if (gap) {
      const dt = Math.min(gap, 0.05);
      clock += dt;
      const a = top.getBoundingClientRect();
      // Someone who scrolled before the 3D came gets there gently.
      gone += (within(-a.top / Math.max(1, a.height), 0, 1) - gone) * Math.min(1, dt * 7);
      set.step(clock, dt, gone);
      const say = pace.verdict();
      if (say === 'still') { onFail(); return; }
      if (say === 'softer') size();
      paint();
    }
    frame = requestAnimationFrame(draw);
  }
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  eye.observe(top);
  on(document, 'visibilitychange', wake);
  const fit = new ResizeObserver(() => { size(); paint(); });
  fit.observe(top);
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); onFail(); });

  // The first picture here is the one already on the screen, so nobody sees the change.
  set.step(0, 0, 0);
  size();
  paint();
  canvas.className = 'live';
  canvas.setAttribute('aria-hidden', 'true');
  top.prepend(canvas);
  void canvas.offsetWidth; // lets it fade in
  top.classList.add('playing');
  const begin = setTimeout(() => { begun = true; wake(); }, FADE);
  return {
    hold(p) { still = p; wake(); },
    stop() {
      ended = true;
      clearTimeout(begin);
      cancelAnimationFrame(frame);
      ending.abort();
      eye.disconnect();
      fit.disconnect();
      set.stop();
      top.classList.remove('playing'); // the picture is back before the canvas goes
      canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
