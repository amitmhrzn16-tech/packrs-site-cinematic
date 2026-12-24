// The places the front page rides through: a Kathmandu street, the map of Nepal
// and the customer's door. Nothing here draws to the screen; ride.js does that.
import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, ExtrudeGeometry, Fog, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PerspectiveCamera, QuadraticBezierCurve3, Scene, Shape, SphereGeometry, TubeGeometry, Vector3, Float32BufferAttribute, Points, PointsMaterial,
} from 'three';
import { Shapes } from './shapes.js';
import nepal from './nepal.js';

const SUN = '#ffd91a';
const INK = '#071631';
const TEAL = '#19bdaf';
const LOOP = 240; // the street repeats after this many metres

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (n) => n * n * (3 - 2 * n);
const between = (n, a, b) => ease(clamp((n - a) / (b - a)));
const mix = (a, b, n) => a + (b - a) * n;

/** The same street for everyone: a small repeatable dice. */
function dice(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Where the road is, `s` metres along. */
const bend = (s) => 5 * Math.sin((s / LOOP) * Math.PI * 2) + 2 * Math.sin((s / LOOP) * Math.PI * 6);
const heading = (s) => -Math.atan2(bend(s + 0.5) - bend(s - 0.5), 1);

function house(b, lit, roll, w, floors, d) {
  const walls = ['#b9583b', '#c96a45', '#f3e3bf', '#e8b04a', '#a9d3c2', '#dd9480', '#f7f1e1', '#8fb9d4'];
  const wall = walls[Math.floor(roll() * walls.length)];
  const h = floors * 2.6;
  b.box(w, h, d, 0, 0, 0, wall);
  b.box(w + 0.5, 0.25, d + 0.5, 0, h, 0, '#6d4a3c');
  for (let f = 1; f < floors; f++) b.box(w + 0.18, 0.14, d + 0.18, 0, f * 2.6, 0, '#fff4da');
  // Shutters on the ground, windows above. The front faces +z.
  b.box(w * 0.7, 1.9, 0.12, 0, 0, d / 2, ['#2f6f8f', '#7d8794', '#a33d2f', TEAL][Math.floor(roll() * 4)]);
  b.box(w * 0.86, 0.5, 0.7, 0, 2.05, d / 2 + 0.3, [SUN, '#e2563b', TEAL, '#fff'][Math.floor(roll() * 4)]);
  const n = Math.max(2, Math.round(w / 1.9));
  for (let f = 1; f < floors; f++) {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (w / n);
      const y = f * 2.6 + 0.7;
      b.box(1.05, 1.5, 0.12, x, y - 0.1, d / 2, '#5b3a2c');
      if (roll() > 0.45) lit.box(0.8, 1.25, 0.16, x, y, d / 2 + 0.01, roll() > 0.5 ? '#ffd27a' : '#ffe3a3');
      else b.box(0.8, 1.25, 0.16, x, y, d / 2 + 0.01, '#3c5673');
    }
    for (const side of [-1, 1]) lit.box(0.14, 1.2, 0.8, side * (w / 2), f * 2.6 + 0.7, d * 0.12, '#ffd27a');
    if (roll() > 0.6) { b.box(w * 0.8, 0.12, 0.9, 0, f * 2.6 + 0.35, d / 2 + 0.45, '#e9ddc4'); b.box(w * 0.8, 0.5, 0.06, 0, f * 2.6 + 0.45, d / 2 + 0.88, '#4b5a70'); }
  }
  // Every roof in the valley has its water tank.
  b.round(0.55, 0.55, 1.1, 8, w * 0.22, h + 1.1, -d * 0.15, roll() > 0.5 ? '#20262f' : '#2b6aa8');
  b.box(0.1, 0.6, 0.1, w * 0.22, h + 0.2, -d * 0.15, '#444');
  if (roll() > 0.5) b.box(w * 0.4, 1.9, d * 0.4, -w * 0.2, h + 0.2, -d * 0.2, '#e4d3ae');
}

function pagoda(b, lit) {
  const steps = 4;
  for (let i = 0; i < steps; i++) b.box(13 - i * 2, 0.9, 13 - i * 2, 0, i * 0.9, 0, i % 2 ? '#b5654a' : '#a2533b');
  let y = steps * 0.9;
  for (let t = 0; t < 4; t++) {
    const w = 5.2 - t * 1.05;
    b.box(w, 1.7, w, 0, y, 0, '#8d3f2c');
    for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) b.box(0.22, 1.7, 0.22, x * w * 0.62, y, z * w * 0.62, '#5b2e20');
    lit.box(0.9, 1.1, 0.1, 0, y + 0.2, w / 2, '#ffc861');
    b.round(w * 0.42, w * 1.16, 1.25, 4, 0, y + 2.1, 0, '#6b3527', 0, Math.PI / 4);
    b.round(w * 1.18, w * 1.18, 0.12, 4, 0, y + 1.46, 0, '#e0a52f', 0, Math.PI / 4);
    y += 2.45;
  }
  b.round(0.02, 0.4, 1.8, 6, 0, y + 0.9, 0, '#f0b928');
}

function stupa(b, lit) {
  for (let i = 0; i < 3; i++) b.box(17 - i * 3, 0.8, 17 - i * 3, 0, i * 0.8, 0, '#fdf8ea', 0, i * 0.0);
  b.ball(6, 4.6, 6, 0, 2.4, 0, '#fffdf5');
  b.round(5.6, 6.1, 0.4, 20, 0, 2.7, 0, '#f1c84b');
  b.box(2.6, 2, 2.6, 0, 6.4, 0, '#f0b928');
  lit.box(1.5, 0.4, 0.05, 0, 7.4, 1.31, INK);
  for (let i = 0; i < 9; i++) b.round(1.45 - i * 0.14, 1.55 - i * 0.14, 0.34, 10, 0, 8.6 + i * 0.36, 0, i % 2 ? '#d99a1c' : '#f6c63a');
  b.round(1, 1, 0.12, 10, 0, 11.9, 0, '#e2563b');
  b.round(0.02, 0.35, 1.1, 8, 0, 12.5, 0, '#f0b928');
  // Prayer flags: blue, white, red, green, yellow.
  const flags = ['#2f7fc2', '#ffffff', '#d8432e', '#2f9a5b', SUN];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2;
    const [ex, ez] = [Math.cos(a) * 12, Math.sin(a) * 12];
    for (let i = 1; i < 16; i++) {
      const n = i / 16;
      const y = mix(12, 1.6, n) - Math.sin(n * Math.PI) * 1.6;
      b.within(ex * n, y, ez * n, -a, () => b.flat([[-0.3, 0, 0], [0.3, 0, 0], [0.3, -0.55, 0.05], [-0.3, -0.55, 0.05]], flags[i % 5]));
      b.within(ex * n, y, ez * n, -a, () => b.flat([[0.3, 0, 0], [-0.3, 0, 0], [-0.3, -0.55, 0.05], [0.3, -0.55, 0.05]], flags[i % 5]));
    }
  }
}

function tree(b, x, z, size) {
  b.round(0.14 * size, 0.2 * size, 1.4 * size, 5, x, 0.7 * size, z, '#6b4630');
  b.ball(1.1 * size, 1.25 * size, 1.1 * size, x, 2.2 * size, z, '#3f9a63');
  b.ball(0.8 * size, 0.8 * size, 0.8 * size, x + 0.6 * size, 1.8 * size, z + 0.3 * size, '#57b375');
}

/** One stretch of street, LOOP metres long, running towards -z. */
function street() {
  const b = new Shapes();
  const lit = new Shapes();
  const roll = dice(77);
  const step = 4;
  const across = (s, x) => { const a = heading(s); return [bend(s) + Math.cos(a) * x, -s - Math.sin(a) * x]; };
  const strip = (s, l, r, y, color) => {
    const [a, bb, cc, d] = [across(s, l), across(s, r), across(s + step, r), across(s + step, l)];
    b.flat([[a[0], y, a[1]], [bb[0], y, bb[1]], [cc[0], y, cc[1]], [d[0], y, d[1]]], color);
  };
  for (let s = 0; s < LOOP; s += step) {
    strip(s, -70, 70, -0.06, (s / step) % 2 ? '#a9c97c' : '#b2cf85');
    strip(s, -6.2, 6.2, 0.0, '#d9c7a0');
    strip(s, -4, 4, 0.03, '#4c566b');
    if ((s / step) % 2 === 0) strip(s, -0.09, 0.09, 0.05, '#fff');
  }
  const place = (s, side, off, draw, turn = 0) => {
    const [x, z] = across(s, side * off);
    b.within(x, 0, z, heading(s) - side * Math.PI / 2 + turn, () => { lit.base = b.base; draw(); });
  };
  for (const side of [-1, 1]) {
    let s = side < 0 ? 0 : 3;
    while (s < LOOP - 7) {
      const w = 5.5 + roll() * 3;
      const mid = s + w / 2;
      if (side > 0 && mid > 22 && mid < 46) { place(34, side, 19, () => stupa(b, lit)); s = 47; continue; }
      if (side < 0 && mid > 88 && mid < 106) { place(97, side, 15, () => pagoda(b, lit)); s = 107; continue; }
      if (side > 0 && mid > 150 && mid < 168) { place(159, side, 15, () => pagoda(b, lit)); s = 169; continue; }
      const floors = 2 + Math.floor(roll() * 3.4);
      const d = 6 + roll() * 2;
      place(mid, side, 6.6 + d / 2, () => house(b, lit, roll, w, floors, d));
      if (roll() > 0.55) place(mid, side, 16.5 + d / 2, () => house(b, lit, roll, w, floors + 1, d));
      s += w + (roll() > 0.7 ? 3.2 : 0.35);
    }
    // Power poles, with the wires everyone in Kathmandu knows.
    for (let p = 6; p < LOOP; p += 24) {
      const [x, z] = across(p, side * 5.3);
      b.box(0.2, 7, 0.2, x, 0, z, '#8b8f98');
      b.box(1.5, 0.12, 0.12, x, 6.4, z, '#6b6f78');
      const [nx, nz] = across(p + 24, side * 5.3);
      for (const o of [-0.5, 0, 0.5]) {
        const m = [(x + nx) / 2 + o, 5.5, (z + nz) / 2];
        b.bar([x + o, 6.5, z], m, 0.05, '#2a3142');
        b.bar(m, [nx + o, 6.5, nz], 0.05, '#2a3142');
      }
    }
    for (let t = 0; t < 14; t++) { const [x, z] = across(roll() * LOOP, side * (27 + roll() * 22)); tree(b, x, z, 1 + roll()); }
  }
  // Traffic, parked close to the kerb.
  const car = (s, side, color, tall) => place(s, side, side > 0 ? 4.1 : 3, () => {
    b.box(1.6, tall ? 1.5 : 0.7, 3.6, 0, 0.35, 0, color);
    b.box(1.45, 0.65, 2, 0, tall ? 1.2 : 1.05, -0.1, '#27405f');
    b.box(1.5, 0.12, tall ? 3.5 : 1.7, 0, tall ? 1.85 : 1.7, tall ? 0 : -0.1, color);
    for (const x of [-0.75, 0.75]) for (const z of [-1.1, 1.1]) b.round(0.36, 0.36, 0.25, 10, x, 0.36, z, '#14181f', 0, 0, Math.PI / 2);
    lit.box(1.2, 0.18, 0.05, 0, 0.7, 1.82, '#fff3c4');
  }, side * Math.PI / 2 + (side > 0 ? Math.PI : 0));
  car(62, -1, '#ffffff'); car(74, -1, '#3f8ccc', true); car(118, 1, '#e2563b'); car(133, -1, '#2f9a5b', true); car(186, -1, '#ffffff'); car(214, 1, '#3f8ccc', true);
  return [b.geometry(), lit.geometry()];
}

function hills() {
  const b = new Shapes();
  const roll = dice(9);
  // The far wall of snow, a row of green hills in front of it.
  for (let i = -9; i <= 9; i++) {
    const h = 42 + roll() * 34;
    const r = 34 + roll() * 12;
    const [x, z] = [i * 26 + roll() * 9, -250 - Math.abs(i) * 3];
    b.round(0, r, h, 5, x, h / 2 - 6, z, '#8fb0cf', 0, roll() * 3);
    b.round(0, r * 0.52, h * 0.52, 5, x, h * 0.74 - 5.8, z + 1.5, '#ffffff', 0, roll() * 3);
  }
  for (let i = -10; i <= 10; i++) {
    const h = 14 + roll() * 16;
    b.round(0, 30 + roll() * 10, h, 7, i * 21 + roll() * 8, h / 2 - 3, -168 - roll() * 24, i % 2 ? '#6ea36a' : '#84b577', 0, roll() * 3);
  }
  return b.geometry();
}

/** The rider and the scooter face -z. The wheels and the parcel are parts of their own. */
function rider(solid) {
  const all = new Group();
  const b = new Shapes();
  b.box(0.42, 0.14, 1.1, 0, 0.42, 0.05, TEAL); // floor
  b.box(0.5, 0.55, 0.85, 0, 0.5, 0.55, TEAL); // body under the seat
  b.box(0.44, 0.14, 0.95, 0, 1.04, 0.5, INK); // seat
  b.box(0.5, 0.85, 0.16, 0, 0.45, -0.5, TEAL, 0.22); // front shield
  b.box(0.3, 0.34, 0.12, 0, 0.74, -0.62, '#ffffff', 0.22);
  b.round(0.05, 0.05, 0.9, 6, 0, 0.85, -0.68, '#cfd6e2', 0.3);
  b.box(0.84, 0.07, 0.07, 0, 1.24, -0.6, INK);
  b.box(0.3, 0.24, 0.24, 0, 1.18, -0.68, TEAL);
  b.box(0.2, 0.1, 0.5, 0, 0.62, -0.88, TEAL, -0.1); // mudguard
  b.box(0.2, 0.1, 0.45, 0, 0.66, 1.02, INK, 0.12);
  for (const x of [-0.15, 0.15]) { // legs
    b.bar([x, 1.2, 0.35], [x * 1.3, 1.02, -0.12], 0.21, '#22355c');
    b.bar([x * 1.3, 1.02, -0.12], [x * 1.3, 0.6, -0.16], 0.17, '#22355c');
    b.box(0.17, 0.12, 0.34, x * 1.3, 0.5, -0.22, '#fff');
  }
  b.box(0.5, 0.74, 0.32, 0, 1.12, 0.36, SUN, -0.1); // jacket
  b.box(0.52, 0.12, 0.34, 0, 1.38, 0.34, INK, -0.1);
  for (const x of [-1, 1]) { b.bar([x * 0.3, 1.72, 0.26], [x * 0.42, 1.42, -0.12], 0.17, SUN); b.bar([x * 0.42, 1.42, -0.12], [x * 0.36, 1.3, -0.52], 0.14, SUN); b.box(0.13, 0.13, 0.14, x * 0.36, 1.24, -0.56, '#a86b45'); }
  b.ball(0.22, 0.25, 0.23, 0, 2.05, 0.22, '#a86b45');
  b.ball(0.29, 0.29, 0.31, 0, 2.13, 0.25, INK); // helmet
  b.box(0.42, 0.14, 0.1, 0, 2.02, -0.03, '#9fe7f2', -0.1);
  b.box(0.09, 0.05, 0.5, 0, 2.39, 0.25, SUN);
  const body = new Mesh(b.geometry(), solid);
  all.add(body);

  const p = new Shapes();
  p.box(0.78, 0.7, 0.74, 0, 0, 0, SUN);
  p.box(0.8, 0.72, 0.16, 0, -0.01, 0, '#fff6c9');
  p.box(0.34, 0.26, 0.02, 0.0, 0.24, 0.375, '#ffffff');
  p.box(0.24, 0.05, 0.02, 0.0, 0.38, 0.385, INK);
  p.box(0.16, 0.05, 0.02, -0.04, 0.29, 0.385, INK);
  for (const x of [-0.4, 0.4]) p.box(0.02, 0.26, 0.34, x, 0.22, -0.18, '#fff');
  const parcel = new Mesh(p.geometry(), solid);
  parcel.position.set(0, 1.16, 1.0);
  all.add(parcel);

  const w = new Shapes();
  w.round(0.36, 0.36, 0.15, 14, 0, 0, 0, '#161b26', 0, 0, Math.PI / 2);
  w.round(0.2, 0.2, 0.17, 6, 0, 0, 0, '#dfe5ef', 0, 0, Math.PI / 2);
  const wheels = [-0.92, 0.82].map((z) => { const m = new Mesh(w.geometry(), solid); m.position.set(0, 0.36, z); all.add(m); return m; });
  return { all, body, parcel, wheels };
}

function person(b, jacket, hair) {
  for (const x of [-0.13, 0.13]) { b.box(0.2, 0.85, 0.22, x, 0.08, 0, '#22355c'); b.box(0.2, 0.1, 0.34, x, 0, 0.05, '#7a3b2c'); }
  b.box(0.56, 0.72, 0.34, 0, 0.9, 0, jacket);
  b.ball(0.23, 0.26, 0.23, 0, 1.92, 0, '#b67a52');
  b.ball(0.26, 0.24, 0.26, 0, 2.02, -0.05, hair);
}

function door(solid, glow) {
  const all = new Group();
  const b = new Shapes();
  const lit = new Shapes();
  b.flat([[-60, 0, 30], [60, 0, 30], [60, 0, -40], [-60, 0, -40]], '#8a9a72');
  b.flat([[-60, 0.02, 9], [60, 0.02, 9], [60, 0.02, 2.4], [-60, 0.02, 2.4]], '#4c566b');
  b.flat([[-2.6, 0.03, 2.4], [2.6, 0.03, 2.4], [2.6, 0.03, -4], [-2.6, 0.03, -4]], '#d9c7a0');
  for (const [x, w, c] of [[0, 9, '#b9583b'], [-10.4, 10, '#f3e3bf'], [10.6, 10, '#a9d3c2'], [-21, 9, '#dd9480'], [21, 9, '#e8b04a']]) {
    const tall = x ? 7.4 + Math.abs(x % 3) : 9;
    b.box(w, tall, 7, x, 0, -7.5, c);
    b.box(w + 0.5, 0.3, 7.5, x, tall, -7.5, '#6d4a3c');
    b.box(w + 0.16, 0.16, 7.16, x, 3.5, -7.5, '#fff4da');
    for (let i = -1; i <= 1; i++) { b.box(1.7, 2, 0.14, x + i * 2.9, 4.5, -4, '#5b3a2c'); if (i) lit.box(1.3, 1.6, 0.18, x + i * 2.9, 4.7, -4, '#ffd27a'); else b.box(1.3, 1.6, 0.18, x, 4.7, -4, '#3c5673'); }
    if (x) { lit.box(2.4, 1.6, 0.18, x - 2, 1.2, -4, '#ffe3a3'); b.box(1.5, 2.6, 0.16, x + 2.4, 0, -4, '#5b3a2c'); }
  }
  // The open door, light spilling out.
  b.box(2.5, 3.1, 0.2, 0, 0, -3.95, '#5b2e20');
  lit.box(1.9, 2.75, 0.24, 0, 0.1, -3.92, '#ffd98a');
  b.within(-0.95, 0.1, -3.75, -2.1, () => b.box(1.8, 2.7, 0.1, 0.9, 0, 0, '#7b4028'));
  b.box(3, 0.24, 1, 0, 0, -3.4, '#e9ddc4');
  for (const x of [-1.9, 1.9]) { b.round(0.34, 0.24, 0.6, 8, x, 0.33, -3.3, '#b5573a'); b.ball(0.5, 0.6, 0.5, x, 1, -3.3, '#3f9a63'); b.ball(0.16, 0.16, 0.16, x + 0.2, 1.4, -3, '#f28c1d'); }
  b.box(0.18, 5.6, 0.18, 5.6, 0, 1.9, '#39445c');
  b.box(1.2, 0.14, 0.18, 5.1, 5.5, 1.9, '#39445c');
  lit.box(0.6, 0.14, 0.3, 4.7, 5.36, 1.9, '#fff3c4');
  tree(b, -7, 1, 1.5);
  b.within(0.25, 0.24, -3.05, 0.15, () => person(b, '#d8432e', '#1d1512'));
  b.bar([0.02, 1.75, -2.95], [-0.15, 1.42, -2.45], 0.15, '#d8432e');
  b.bar([0.55, 1.75, -2.95], [0.6, 1.42, -2.45], 0.15, '#d8432e');
  all.add(new Mesh(b.geometry(), solid), new Mesh(lit.geometry(), glow));
  return all;
}

const money = () => {
  const b = new Shapes();
  b.box(0.62, 0.03, 0.3, 0, 0, 0, '#7fd0a4');
  b.box(0.5, 0.04, 0.2, 0, 0, 0, '#d9f5e4');
  b.round(0.08, 0.08, 0.05, 10, 0, 0.03, 0, '#19805a');
  return b.geometry();
};

/** Places on the map, from the drawing in nepal.js (1000 by 580) to the table it stands on. */
const onMap = (x, y, h = 0) => new Vector3((x - 500) / 50, h, (y - 300) / 50);

function map(solid, cities) {
  const all = new Group();
  const shape = new Shape();
  nepal.forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo']((x - 500) / 50, -(y - 300) / 50));
  const land = new ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: false });
  land.rotateX(-Math.PI / 2);
  land.translate(0, -0.6, 0);
  all.add(new Mesh(land, [new MeshLambertMaterial({ color: '#fffdf2' }), new MeshLambertMaterial({ color: '#19bdaf' })]));
  const b = new Shapes();
  const roll = dice(5);
  // Snow along the north, where the high peaks are.
  for (let i = 0; i < 26; i++) {
    const x = 90 + i * 33;
    const y = 62 + (x - 90) * 0.325 + (roll() - 0.5) * 24;
    const h = 0.5 + roll() * 0.7;
    const p = onMap(x + 20, y + 40);
    b.round(0, 0.42 + roll() * 0.2, h, 5, p.x, h / 2, p.z, '#8fb0cf', 0, roll());
    b.round(0, 0.2, h * 0.45, 5, p.x, h * 0.8, p.z + 0.02, '#fff', 0, roll());
  }
  const home = onMap(642, 383);
  b.round(0.34, 0.34, 0.2, 18, home.x, 0.1, home.z, TEAL);
  b.box(0.42, 0.36, 0.42, home.x, 0.2, home.z, SUN);
  all.add(new Mesh(b.geometry(), solid));

  const line = new MeshBasicMaterial({ color: INK });
  const box = new Shapes();
  box.box(0.26, 0.22, 0.26, 0, 0, 0, SUN);
  box.box(0.27, 0.225, 0.07, 0, 0, 0, '#fff');
  const boxes = box.geometry();
  const pinShape = new Shapes();
  pinShape.round(0.02, 0.02, 0.4, 5, 0, 0.2, 0, INK);
  pinShape.ball(0.15, 0.15, 0.15, 0, 0.5, 0, '#e2563b');
  const pins = pinShape.geometry();
  const routes = cities.map((c, i) => {
    const end = onMap(c.x, c.y);
    const top = home.clone().add(end).multiplyScalar(0.5);
    top.y = 0.9 + home.distanceTo(end) * 0.34;
    const curve = new QuadraticBezierCurve3(home.clone().setY(0.3), top, end);
    const road = new Mesh(new TubeGeometry(curve, 28, 0.028, 4), line);
    const pin = new Mesh(pins, solid);
    pin.position.copy(end);
    const parcel = new Mesh(boxes, solid);
    all.add(road, pin, parcel);
    return { curve, road, pin, parcel, late: (i % 6) * 0.05, corners: road.geometry.index.count };
  });
  return { all, routes };
}

const LOOKS = {
  morning: ['#58bfe8', '#fdf3cf', 2.1, 1.75, '#ffffff', 0],
  rush: ['#ff9d3c', '#ffe9ad', 1.9, 2, '#fff0d0', 0.1],
  map: ['#ffd91a', '#ffe97a', 2.2, 1.7, '#ffffff', 0],
  night: ['#071631', '#234a7d', 0.85, 0.75, '#9fc0ff', 1],
  door: ['#0b1c3f', '#33517f', 1.15, 1.1, '#ffd9a0', 1],
};
const colors = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { top: new Color(l[0]), low: new Color(l[1]), soft: l[2], sun: l[3], tint: new Color(l[4]), night: l[5] }]));

export function createWorld(cities) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.3, 420);
  const solid = new MeshLambertMaterial({ vertexColors: true });
  const glow = new MeshBasicMaterial({ vertexColors: true });
  const soft = new AmbientLight('#fff', 2);
  const sun = new DirectionalLight('#fff', 1.8);
  scene.fog = new Fog('#fff', 60, 260);
  scene.add(soft, sun, sun.target);

  const town = new Group();
  const [walls, windows] = street();
  const stretches = [0, 1].map(() => { const g = new Group(); g.add(new Mesh(walls, solid), new Mesh(windows, glow)); town.add(g); return g; });
  const far = new Mesh(hills(), solid);
  const starSpots = [];
  const roll = dice(31);
  for (let i = 0; i < 260; i++) { const a = roll() * 6.28; const h = 0.25 + roll() * 1.1; starSpots.push(Math.cos(a) * Math.cos(h) * 300, Math.sin(h) * 300, Math.sin(a) * Math.cos(h) * 300); }
  const stars = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(starSpots, 3)), new PointsMaterial({ color: '#fff', size: 1.6, fog: false, transparent: true }));
  const bike = rider(solid);
  const shade = new Mesh(new SphereGeometry(1, 14, 6), new MeshBasicMaterial({ color: '#0a1226', transparent: true, opacity: 0.28 }));
  shade.scale.set(0.55, 0.02, 1.35);
  shade.position.set(0, 0.07, 0.05);
  const trip = new Group();
  trip.add(bike.all, shade);
  // Night: the road to the customer, and the pin that waits at the end of it.
  const trail = new Mesh(new SphereGeometry(0.16, 6, 4), new MeshBasicMaterial({ color: '#3df0dd' }));
  const dots = Array.from({ length: 22 }, () => { const m = trail.clone(); town.add(m); return m; });
  const pinShapes = new Shapes();
  pinShapes.round(0.9, 0.05, 1.9, 12, 0, 1, 0, '#3df0dd');
  pinShapes.ball(1, 1, 1, 0, 2.2, 0, '#3df0dd');
  pinShapes.ball(0.45, 0.45, 0.7, 0, 2.25, 0.5, '#ffffff');
  const pin = new Mesh(pinShapes.geometry(), glow);
  town.add(far, trip, pin);
  scene.add(town, stars);

  const nepalMap = map(solid, cities);
  const porch = door(solid, glow);
  const note = new Mesh(money(), solid);
  porch.add(note);
  scene.add(nepalMap.all, porch);

  const look = { top: new Color(), low: new Color() };
  const eye = new Vector3();
  const aim = new Vector3();
  const local = new Vector3();
  let along = 12;

  const pickLook = (a, b, n) => {
    const [p, q] = [colors[a], colors[b]];
    look.top.lerpColors(p.top, q.top, n);
    look.low.lerpColors(p.low, q.low, n);
    soft.intensity = mix(p.soft, q.soft, n);
    sun.intensity = mix(p.sun, q.sun, n);
    sun.color.lerpColors(p.tint, q.tint, n);
    return mix(p.night, q.night, n);
  };

  /**
   * u: how far the reader has scrolled, 0 to 4.2, one per scene.
   * dt: seconds since the last picture. time: seconds in all. yaw, pitch: how far they turned the view.
   */
  function update({ u, dt, time, yaw = 0, pitch = 0, hop = 0, width, height, pushX = 0, pushY = 0 }) {
    const wide = width / height;
    const slim = clamp((1.15 - wide) / 0.6); // 1 on a phone held upright
    const at = u < 1.62 ? (u < 0.62 ? 0 : 1) : u < 2.62 ? 2 : u < 3.62 ? 3 : 4;
    const inTown = at < 2 || at === 3;
    town.visible = inTown;
    nepalMap.all.visible = at === 2;
    porch.visible = at === 4;

    // Mist closes just before the place changes and opens after it.
    const mist = Math.max(...[1.62, 2.62, 3.62].map((k) => 1 - clamp(Math.abs(u - k) / 0.2)));
    const clear = 1 - ease(clamp(mist * 1.15));
    let night = 0;
    if (u < 1) night = pickLook('morning', 'rush', between(u, 0.45, 0.95));
    else if (u < 2.1) night = pickLook('rush', 'map', between(u, 1.35, 1.62));
    else if (u < 3.1) night = pickLook('map', 'night', between(u, 2.42, 2.62));
    else night = pickLook('night', 'door', between(u, 3.42, 3.7));
    scene.fog.color.copy(look.low);
    const back = Math.max(1, 1.62 / wide); // how far the map steps back to fit a narrow screen
    const deep = at === 2 ? 80 * back : at === 4 ? 90 : 300;
    scene.fog.near = mix(0.5, deep * 0.22, clear);
    scene.fog.far = mix(1.5, deep, clear);
    // By day the same windows are blue glass.
    glow.color.setRGB(mix(0.06, 1, night), mix(0.2, 1, night), 1);
    stars.material.opacity = night * clear * 0.9;
    stars.visible = night > 0.05;

    const hopUp = Math.sin(hop * Math.PI);
    const bump = Math.sin(time * 17) * 0.012 + Math.sin(time * 6.3) * 0.02;

    if (inTown) {
      const speed = at === 3 ? 7 : mix(6, 21, between(u, 0.4, 1));
      along += dt * speed;
      const s = ((along % LOOP) + LOOP) % LOOP;
      stretches[0].position.z = 0;
      stretches[1].position.z = s > LOOP / 2 ? -LOOP : LOOP;
      const x = bend(s) + Math.cos(heading(s)) * -1.4;
      trip.position.set(x, 0, -s);
      trip.rotation.set(0, heading(s), 0);
      bike.all.position.set(0, bump + hopUp * 0.95, 0);
      bike.all.rotation.set(hopUp * 0.28, 0, (heading(s + 6) - heading(s)) * 0.8);
      bike.parcel.position.set(0, 1.16 + Math.abs(Math.sin(time * 8.5)) * 0.025 + hopUp * 0.4, 1.0);
      bike.parcel.rotation.set(0, hopUp * 1.4, 0);
      for (const w of bike.wheels) w.rotation.x -= (dt * speed) / 0.36;
      far.position.set(x * 0.6, 0, -s);
      stars.position.set(x, 0, -s);

      const rush = between(u, 0.4, 1);
      if (at === 3) {
        const down = between(u, 2.65, 3.05);
        eye.set(mix(12, 7, down), mix(30, 11, down), mix(18, 11, down)).multiplyScalar(mix(1, 1.18, slim));
        aim.set(mix(-3.4, -2, slim), 0.5, -10);
      } else {
        eye.set(mix(4.6, 3.4, rush), mix(2.9, 1.25, rush), mix(7.4, -6.6, rush));
        eye.x += Math.sin(rush * Math.PI) * 4.5;
        aim.set(mix(mix(-1.5, 0.2, slim), 0.1, rush), mix(1.5, 1.35, rush), mix(-1.5, 0.8, rush));
        const up = between(u, 1.38, 1.62);
        eye.y += up * 16;
        aim.y += up * 4;
        eye.multiplyScalar(mix(1, 1.06, slim));
      }
      dots.forEach((d, i) => {
        d.visible = at === 3;
        const p = s + 4 + i * 2.6 - ((time * 3) % 2.6);
        d.position.set(bend(p) + Math.cos(heading(p)) * -1.4, 0.2, -p);
      });
      pin.visible = at === 3;
      const goal = s + 61;
      pin.position.set(bend(goal) - 1.4, 0.4 + Math.abs(Math.sin(time * 2.4)) * 0.9, -goal);
      pin.rotation.y = time * 1.2;
    }

    if (at === 2) {
      const n = between(u, 1.68, 2.15);
      nepalMap.all.rotation.y = mix(-0.5, 0, n);
      nepalMap.all.position.y = Math.sin(time * 0.9) * 0.12;
      eye.set(0, mix(6, 13.5, n), mix(15, 12.5, n)).multiplyScalar(back * mix(1.45, 0.94, slim));
      aim.set(0, 0, 0.2);
      for (const r of nepalMap.routes) {
        const grown = between(u, 1.7 + r.late, 2 + r.late);
        r.road.geometry.setDrawRange(0, Math.floor((r.corners * grown) / 24) * 24);
        r.pin.scale.setScalar(Math.max(0.001, between(grown, 0.8, 1)));
        const t = (time * 0.16 + r.late * 7) % 1;
        r.parcel.visible = grown > 0.98;
        r.curve.getPoint(ease(t), r.parcel.position);
        r.parcel.rotation.y = time * 1.4 + r.late * 30;
        r.parcel.scale.setScalar(Math.min(1, Math.sin(t * Math.PI) * 4));
      }
    }

    if (at === 4) {
      // The rider rolls up, then the parcel goes one way and the cash the other.
      if (trip.parent !== porch) porch.add(trip);
      const come = between(u, 3.6, 3.92);
      trip.position.set(mix(11, 2.5, come), 0, mix(3.6, -0.9, come));
      trip.rotation.set(0, mix(1.45, 1.05, come), 0);
      bike.all.position.set(0, bump * 0.4 + hopUp * 0.95, 0);
      bike.all.rotation.set(hopUp * 0.28, 0, 0);
      bike.wheels.forEach((w) => { w.rotation.x = come * 24; });
      const give = between(u, 3.9, 4.12);
      local.set(-0.15 - trip.position.x, 1.35, -2.4 - trip.position.z).applyAxisAngle(aim.set(0, 1, 0), -trip.rotation.y);
      bike.parcel.position.set(mix(0, local.x, give), mix(1.16, 1.3, give) + Math.sin(give * Math.PI) * 1.1 + hopUp * 0.4, mix(1, local.z, give));
      bike.parcel.rotation.set(0, give * 3.6 - 0.6 * give + hopUp * 1.4, 0);
      const pay = between(u, 4.0, 4.2);
      note.visible = give > 0.3;
      note.position.set(mix(0.6, 1.75, pay), mix(1.5, 1.75, pay) + Math.sin(pay * Math.PI) * 0.9 + Math.sin(time * 3) * 0.04, mix(-2.4, -1.1, pay));
      note.rotation.set(0.5, pay * 6 + Math.sin(time * 1.6) * 0.3, 0.2);
      eye.set(mix(5, 1.4, come), 2.9, mix(9, 6.4, come)).multiplyScalar(mix(1, 1.3, slim));
      aim.set(mix(mix(1, 1.05, come), 1.5, slim), mix(1.35, 2, slim), -2);
      stars.position.set(0, 0, 0);
    } else if (trip.parent !== town) town.add(trip);

    // Let the reader look around the thing in the middle.
    local.copy(eye).sub(aim);
    local.applyAxisAngle(camera.up, at === 3 ? yaw * 0.3 : yaw);
    local.y = Math.max(0.4, local.y + pitch * local.length() * 0.5);
    eye.copy(aim).add(local);
    if (at < 2) eye.x = clamp(eye.x, -3.8, 6.4); // in the street, never inside a shop
    if (inTown) { eye.applyAxisAngle(camera.up, trip.rotation.y).add(trip.position); aim.applyAxisAngle(camera.up, trip.rotation.y).add(trip.position); }
    camera.position.copy(eye);
    camera.lookAt(aim);
    sun.position.copy(aim).add(local.set(18, 30, 14));
    sun.target.position.copy(aim);
    if (camera.aspect !== wide || camera.userData.pushX !== pushX || camera.userData.pushY !== pushY) {
      camera.aspect = wide;
      Object.assign(camera.userData, { pushX, pushY });
      camera.fov = mix(42, 50, slim);
      camera.setViewOffset(width, height, -pushX * width, -pushY * height, width, height);
      camera.updateProjectionMatrix();
    }
    return { at, look };
  }

  const spot = new Vector3();
  /** Where a city's pin is on the screen, 0 to 1 each way. */
  const pinAt = (i) => {
    spot.copy(nepalMap.routes[i].pin.position).setY(0.5).applyEuler(nepalMap.all.rotation).project(camera);
    return [(spot.x + 1) / 2, (1 - spot.y) / 2];
  };
  return { scene, camera, update, pinAt, bike: bike.all, set along(v) { along = v; } };
}
