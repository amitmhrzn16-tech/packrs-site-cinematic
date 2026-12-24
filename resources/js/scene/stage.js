// The 3D scene at the top of an inner page. The picture made in Blender shows first; this takes over in the
// same place, plays the page's own act, and hands back to the picture on a phone that struggles.
import { LinearSRGBColorSpace, WebGLRenderer } from 'three';
import { createSet } from './set.js';

const within = (n, a, b) => Math.min(b, Math.max(a, n));

/** A renderer that leaves the baked colours as they are. */
export function paper(canvas, more) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', ...more });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  return renderer;
}

export async function startScene(top, box, onFail) {
  const name = box.dataset.scene;
  const set = await createSet(name, name.startsWith('city-') ? 'city' : name, { top, word: box.dataset.word ?? '' });
  const canvas = document.createElement('canvas');
  const renderer = paper(canvas, { alpha: true });
  renderer.setClearColor(0, 0);

  let sharp = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.75 : 2);
  let region = null;
  let [width, height] = [0, 0];
  const size = () => {
    const a = top.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (!b.width || !a.width) return;
    [width, height] = [a.width, a.height];
    region = { x: b.left - a.left, y: b.top - a.top, width: b.width, height: b.height };
    renderer.setPixelRatio(sharp);
    renderer.setSize(width, height, false);
    top.style.setProperty('--set-top', `${Math.round(region.y)}px`);
    top.style.setProperty('--set-left', `${Math.round(region.x)}px`);
  };
  const paint = () => { if (region) { set.aim(region, width, height); renderer.render(set.scene, set.camera); } };

  // A finger or mouse turns the scene; a tap does what the page is about.
  const ending = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: ending.signal });
  let from = null;
  on(box, 'pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, yaw: set.hand.yaw, pitch: set.hand.pitch, far: 0 }; box.setPointerCapture(e.pointerId); });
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

  let [still, seen, ended] = [false, true, false];
  let [frame, last, clock, spent, counted] = [0, 0, 0, 0, 0];
  const resting = () => still || !seen || document.hidden;
  const wake = () => { set.hold(resting()); if (!resting() && !frame && !ended) { last = 0; frame = requestAnimationFrame(draw); } };
  function draw(now) {
    frame = 0;
    if (ended || resting()) return;
    const gap = last ? now - last : 16;
    last = now;
    const dt = Math.min(gap / 1000, 0.05);
    clock += dt;
    const a = top.getBoundingClientRect();
    set.step(clock, dt, within(-a.top / Math.max(1, a.height), 0, 1));
    paint();
    // A phone that can't keep up gets a softer picture first, and then the still one.
    if (gap < 400) { counted += 1; spent += gap; }
    if (counted === 50) {
      const mean = spent / counted;
      [spent, counted] = [0, 0];
      if (mean > 40 && sharp > 1) { sharp = Math.max(1, sharp * 0.72); size(); } else if (mean > 55) { onFail(); return; }
    }
    frame = requestAnimationFrame(draw);
  }
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  eye.observe(top);
  on(document, 'visibilitychange', wake);
  const fit = new ResizeObserver(() => { size(); paint(); });
  fit.observe(top);
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); onFail(); });

  size();
  paint();
  canvas.className = 'live';
  canvas.setAttribute('aria-hidden', 'true');
  top.prepend(canvas);
  void canvas.offsetWidth; // lets it fade in
  top.classList.add('playing');
  frame = requestAnimationFrame(draw);
  return {
    hold(p) { still = p; wake(); },
    stop() {
      ended = true;
      cancelAnimationFrame(frame);
      ending.abort();
      eye.disconnect();
      fit.disconnect();
      set.stop();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      top.classList.remove('playing');
    },
  };
}
