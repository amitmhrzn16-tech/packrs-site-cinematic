// How the parts of a page come in, and what they do under a finger. Every page has its own way,
// so a price page doesn't move like a map page. Motion (motion.dev) does the moving.
import { animate, inView, press, stagger } from 'motion';

const spring = (stiffness, damping) => ({ type: 'spring', stiffness, damping });
// from: where a part starts. how: the way it gets there. gap: seconds between neighbours.
const WAYS = {
  // Parcels on two belts, from both sides.
  services: { from: (i) => ({ x: i % 2 ? 140 : -140, rotate: i % 2 ? 4 : -4 }), how: spring(110, 17), gap: 0.1 },
  // Racing in with a lean.
  'same-day-delivery': { from: () => ({ x: -180, skewX: 14 }), how: spring(230, 21), gap: 0.05 },
  // Dealt out like notes.
  'cash-on-delivery': { from: (i) => ({ y: -70, rotate: (i % 3 - 1) * 12 }), how: spring(170, 15), gap: 0.09 },
  // Dropped on the packing table.
  'ecommerce-fulfillment': { from: () => ({ y: -90, scale: 1.12 }), how: spring(260, 14), gap: 0.07 },
  // A door that opens.
  'door-to-door-pickup': { from: () => ({ rotateY: -80, transformPerspective: 900, originX: 0 }), how: spring(90, 14), gap: 0.1 },
  // Round a bend.
  'intra-valley-transport': { from: (i) => ({ x: 90, y: 60, rotate: 7 + i }), how: spring(80, 13), gap: 0.09 },
  // Pins pushed into a map.
  coverage: { from: () => ({ scale: 0.55, y: -36 }), how: spring(380, 17), gap: 0.05 },
  // Down the hill road, one behind the other.
  delivery: { from: (i) => ({ x: i % 2 ? 90 : -90 }), how: spring(70, 15), gap: 0.06 },
  // Turned like the boards at a bus park.
  city: { from: () => ({ rotateX: -88, transformPerspective: 700, originY: 0 }), how: spring(120, 13), gap: 0.05 },
  // Set down with some weight.
  rates: { from: () => ({ y: -54 }), how: spring(420, 12), gap: 0.08 },
  // Long, level, from far off.
  'rates-international': { from: () => ({ x: 220, scale: 0.9 }), how: spring(48, 14), gap: 0.08 },
  book: { from: () => ({ scale: 0.86, y: 24 }), how: spring(300, 18), gap: 0.05 },
  // Drawn in along the route.
  track: { clip: true, gap: 0.1 },
  // Slow, like the sun.
  about: { from: () => ({ y: 90 }), how: { duration: 1.2, ease: [0.16, 1, 0.3, 1] }, gap: 0.14 },
  // Popping up like messages.
  contact: { from: () => ({ scale: 0.3, originX: 0, originY: 1 }), how: spring(340, 19), gap: 0.12 },
  // Stacked from the floor up.
  'online-business-delivery': { from: () => ({ y: 120, scaleY: 0.8, originY: 1 }), how: spring(200, 16), gap: 0.09 },
  // A flag in light wind.
  ne: { from: (i) => ({ y: 50, rotate: i % 2 ? 3 : -3, originY: 0 }), how: spring(60, 7), gap: 0.1 },
  home: { from: () => ({ y: 40 }), how: spring(130, 18), gap: 0.07 },
};

const clean = (el) => { for (const k of ['transform', 'transform-origin', 'opacity', 'clip-path', 'will-change']) el.style.removeProperty(k); };

export function feelings() {
  const name = document.querySelector('.page-top')?.dataset.scene ?? 'home';
  const way = WAYS[name.startsWith('city-') ? 'city' : name] ?? WAYS.home;
  const ends = [];
  // Parts next to each other come in together, one after another.
  const groups = new Map();
  for (const el of document.querySelectorAll('[data-rise]')) {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) continue;
    groups.set(el.parentElement, [...(groups.get(el.parentElement) ?? []), el]);
  }
  for (const list of groups.values()) {
    list.forEach((el, i) => {
      if (way.clip) el.style.clipPath = 'inset(0 100% 0 0)';
      else { el.style.opacity = 0; }
      let going = null;
      ends.push(inView(el, () => {
        const delay = list.length > 1 ? stagger(way.gap)(i % 4, 4) : 0;
        going = way.clip
          ? animate(el, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration: 0.8, delay, ease: [0.6, 0, 0.2, 1] })
          : animate(el, { opacity: [0, 1], ...Object.fromEntries(Object.entries(way.from(i)).map(([k, v]) => [k, k.startsWith('origin') || k === 'transformPerspective' ? v : [v, /scale/i.test(k) ? 1 : 0]])) }, { ...way.how, delay, opacity: { duration: 0.25, delay } });
        // Hand the card back to the style sheet, so it can lean and stack again.
        going.then(() => clean(el));
      }, { amount: 0.12 }));
      ends.push(() => { going?.stop(); clean(el); });
    });
  }
  ends.push(press('.btn, .thumb a, .chips a', (el) => {
    animate(el, { scale: 0.93 }, spring(700, 30));
    return () => { animate(el, { scale: 1 }, spring(500, 12)); };
  }));
  return () => { for (const end of ends) end(); };
}
