// What happens in each page's scene. One act for each page, and no two alike.
// t is seconds, dt the last step, gone how far the opening has scrolled away (0 to 1).
import { BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, TubeGeometry, Vector3 } from 'three';
import { places } from './places.js';

const V = (x, y, z) => new Vector3(x, y, z);
const { sin, cos, PI, abs, min, max } = Math;
const ease = (n) => n * n * (3 - 2 * n);
const spread = (n, a, b) => ease(min(1, max(0, (n - a) / (b - a))));
/** Keeps where each part started. */
const kept = (list) => list.map((o) => ({ o, at: o.position.clone(), turn: o.rotation.y }));
/** A small stamp: a thing jumps and lands with a squash. */
const rest = new WeakMap();
const jump = async (s, o, high = 0.8) => {
  // A second jump in mid-air still lands where the first one started.
  const me = { y: rest.get(o)?.y ?? o.position.y };
  rest.set(o, me);
  s.go(o.scale, { x: [1, 0.94, 1], y: [1, 1.1, 0.9, 1], z: [1, 0.94, 1] }, { type: 'tween', duration: 0.6 });
  await s.go(o.position, { y: [o.position.y, me.y + high, me.y] }, { type: 'tween', duration: 0.5, ease: ['easeOut', 'easeIn'] });
  if (rest.get(o) === me) { o.position.y = me.y; rest.delete(o); }
};

/** Three lengths of the same street, always with the view in the middle of them. */
const lay = (street, more, long, way) => {
  const x = ((way + long / 2) % long) - long / 2;
  [more[0], street, more[1]].forEach((c, i) => { c.position.x = (i - 1) * long - x; });
};

/** Services: the Packrs yard. Parcels jump into whatever leaves next, and scrolling sends them off. */
function services(s) {
  const [van, truck, scooter] = kept(['van', 'truck', 'scooter'].map(s.get));
  const loads = kept(s.all('p'));
  s.shadow(van.o, 3.1, 5.6);
  s.shadow(truck.o, 3.4, 8);
  s.shadow(scooter.o, 1.2, 2.6);
  const doors = [[van, 2.2], [truck, 2.9], [scooter, 1.3]];
  let n = 0;
  s.repeat(async () => {
    await s.wait(1.5);
    const p = loads[n % loads.length];
    const [to, high] = doors[n % 3];
    n += 1;
    await s.hop(p.o, V(to.o.position.x, high, to.o.position.z), 2.4, 0.75);
    p.o.scale.setScalar(0.001);
    jump(s, to.o, 0.16);
    await s.wait(0.5);
    s.free(p.o.position); s.free(p.o.scale); rest.delete(p.o); p.o.scale.setScalar(0.001);
    p.o.position.copy(p.at);
    await s.go(p.o.scale, { x: 1, y: 1, z: 1 }, { stiffness: 260, damping: 14 });
  });
  s.tick((t, dt, gone) => {
    [van, truck, scooter].forEach((v, i) => {
      const d = spread(gone, 0.05 + i * 0.08, 0.9) * (10 + i * 3);
      v.o.position.x = v.at.x + sin(v.turn) * d;
      v.o.position.z = v.at.z + cos(v.turn) * d;
      v.o.rotation.z = sin(t * 9 + i) * 0.004;
    });
    s.view.yaw = sin(t * 0.25) * 0.05;
  });
  return { tap: (name) => { const o = s.get(name); if (o && name !== 'static') jump(s, o, name.startsWith('p') ? 1.6 : 0.6); else for (const l of loads) jump(s, l.o, 1 + Math.random()); } };
}

/** Same-day: the street never stops, and the day turns to evening as you scroll. */
function sameDay(s) {
  const street = s.get('street');
  const rider = s.get('rider');
  const long = s.about.loop;
  const more = [-1, 1].map(() => { const c = street.clone(); s.scene.add(c); return c; });
  s.shadow(rider, 3, 1.3);
  s.end(() => s.top.style.removeProperty('--dusk'));
  let way = 0;
  let speed = 7;
  s.tick((t, dt, gone) => {
    way = (way + dt * speed) % long;
    lay(street, more, long, way);
    rider.position.y = abs(sin(t * 11)) * 0.035;
    rider.rotation.x = sin(t * 1.3) * 0.05;
    rider.position.z = sin(t * 0.6) * 0.5;
    s.tint('#6a6fae', gone * 1.1 > 1 ? 1 : gone * 1.1);
    s.top.style.setProperty('--dusk', gone.toFixed(3));
    s.view.yaw = -0.12 + sin(t * 0.3) * 0.1;
  });
  return { tap: () => { s.go(7, 22, { type: 'tween', duration: 1.4, repeat: 1, repeatType: 'reverse', onUpdate: (n) => { speed = n; } }); s.go(rider.rotation, { z: [0, 0.32, 0] }, { type: 'tween', duration: 0.9 }); } };
}

/** Cash on delivery: the parcel goes one way, the money comes the other. */
function cod(s) {
  const [parcel] = kept([s.get('parcel')]);
  const notes = kept(s.all('note'));
  for (const n of notes) n.o.scale.setScalar(0.001);
  const show = async () => {
    parcel.o.scale.setScalar(1);
    await s.go(parcel.o.position, { x: parcel.at.x + 1.35, y: parcel.at.y + 0.1 }, { stiffness: 60, damping: 13 });
    await s.wait(0.25);
    for (const [i, n] of notes.entries()) {
      n.o.position.copy(n.at);
      n.o.scale.setScalar(1);
      s.hop(n.o, V(-1.05 + i * 0.05, 1.5 + i * 0.1, 0.42), 0.9, 0.8);
      await s.wait(0.16);
    }
    await s.wait(2.2);
    for (const n of notes) s.go(n.o.scale, { x: 0.001, y: 0.001, z: 0.001 }, { type: 'tween', duration: 0.25 });
    await s.go(parcel.o.scale, { x: 0.001, y: 0.001, z: 0.001 }, { type: 'tween', duration: 0.25 });
    parcel.o.position.copy(parcel.at);
    await s.go(parcel.o.scale, { x: 1, y: 1, z: 1 }, { stiffness: 240, damping: 14 });
    await s.wait(0.9);
  };
  s.repeat(show);
  s.tick((t, dt, gone) => { s.view.yaw = -0.1 + sin(t * 0.35) * 0.08 + gone * 0.35; s.view.zoom = 1 - gone * 0.12; });
  return { tap: () => jump(s, parcel.o, 0.5) };
}

/** E-commerce: orders drop out of the shop's screen, ride the belt and fill the van. */
function ecommerce(s) {
  const van = s.get('van');
  const loads = s.all('p');
  s.shadow(van, 3.3, 6);
  const [a, b, c, d] = [V(-3.2, 2.2, -1.4), V(-2.5, 0.95, 0.6), V(4.5, 0.95, 0.6), V(6.4, 1.3, -0.6)];
  let rate = 1;
  s.tick((t, dt, gone) => {
    loads.forEach((o, i) => {
      o.userData.u = ((o.userData.u ?? (i + 0.6) / loads.length) + dt * 0.105 * rate) % 1;
      const u = o.userData.u;
      if (u < 0.14) { const n = u / 0.14; o.position.lerpVectors(a, b, n); o.position.y += sin(n * PI) * 0.7; o.scale.setScalar(min(1, 0.05 + n * 1.2)); o.rotation.y = (1 - n) * 3; }
      else if (u < 0.86) { o.position.lerpVectors(b, c, (u - 0.14) / 0.72); o.scale.setScalar(1); o.rotation.y = 0; }
      else { const n = (u - 0.86) / 0.14; o.position.lerpVectors(c, d, n); o.position.y += sin(n * PI) * 1.1; o.scale.setScalar(max(0.001, 1 - n * n)); if (!o.userData.in && n > 0.8) { o.userData.in = true; jump(s, van, 0.1); } }
      if (u < 0.5) o.userData.in = false;
    });
    van.position.x = 7.3 + spread(gone, 0.25, 0.9) * 12;
    s.view.yaw = sin(t * 0.3) * 0.06;
  });
  return { tap: () => s.go(1, 4.5, { type: 'tween', duration: 1.1, repeat: 1, repeatType: 'reverse', onUpdate: (n) => { rate = n; } }) };
}

/** Pickup: the rider comes to the door, the parcels jump on, and off they go. */
function pickup(s) {
  const bike = s.get('scooter');
  const pin = s.get('pin');
  const loads = kept(s.all('p')).reverse();
  s.shadow(bike, 1.2, 2.8);
  const [stopAt, y] = [bike.position.x, pin.position.y - 2.3];
  s.repeat(async () => {
    await s.wait(0.7);
    for (const l of loads) {
      await s.hop(l.o, V(bike.position.x - 0.72, 1.25, bike.position.z), 1.5, 0.62);
      l.o.scale.setScalar(0.001);
      s.go(bike.position, { y: [0, -0.05, 0] }, { type: 'tween', duration: 0.25 });
    }
    await s.wait(0.35);
    await s.go(bike.position, { x: 17 }, { type: 'tween', duration: 2.1, ease: [0.5, 0, 0.9, 0.6] });
    bike.position.x = -17;
    for (const l of loads) { l.o.position.copy(l.at); s.go(l.o.scale, { x: 1, y: 1, z: 1 }, { stiffness: 260, damping: 13 }); await s.wait(0.18); }
    await s.go(bike.position, { x: stopAt }, { type: 'tween', duration: 2.2, ease: [0.1, 0.5, 0.3, 1] });
  });
  s.tick((t, dt, gone) => { pin.position.y = y + abs(sin(t * 2.4)) * 0.5; pin.rotation.y = t * 1.2; s.view.yaw = sin(t * 0.22) * 0.07 - gone * 0.4; });
  return { tap: () => jump(s, pin, 1.6) };
}

/** Intra-valley: round the ring road between the three old cities. */
function valley(s) {
  const r = s.about.ring;
  const cars = [[s.get('van'), 0, 0.24, 0], [s.get('truck'), PI, 0.17, -PI], [s.get('scooter'), -PI / 2, 0.36, PI / 2]];
  s.shadow(cars[0][0], 1.8, 3.2);
  s.shadow(cars[1][0], 1.5, 3.7);
  s.shadow(cars[2][0], 2.2, 0.9);
  let quick = 1;
  s.tick((t, dt, gone) => {
    for (const c of cars) { c[1] += dt * c[2] * quick; const lane = c === cars[2] ? r - 0.45 : r + 0.25; c[0].position.set(lane * cos(c[1]), 0, -lane * sin(c[1])); c[0].rotation.y = c[1] + c[3]; }
    s.view.yaw = sin(t * 0.16) * 0.28 + gone * 1.1;
    s.view.pitch = gone * 0.35;
  });
  return { tap: (name) => { const o = s.get(name); if (o && name !== 'static') jump(s, o, 1.2); else s.go(1, 5, { type: 'tween', duration: 1, repeat: 1, repeatType: 'reverse', onUpdate: (n) => { quick = n; } }); } };
}

/** Coverage: a parcel flies from Kathmandu to one city after another. */
function coverage(s) {
  const home = s.get('home');
  const pins = s.about.cities.map((c) => s.get(`c_${c}`)).filter(Boolean);
  const clouds = kept(s.all('cloud'));
  const box = new Mesh(new BoxGeometry(0.34, 0.28, 0.34), new MeshBasicMaterial({ color: '#c98f52' }));
  const lid = new Mesh(new BoxGeometry(0.35, 0.29, 0.07), new MeshBasicMaterial({ color: '#fff3c4' }));
  box.add(lid);
  box.visible = false;
  s.scene.add(box);
  const ink = new MeshBasicMaterial({ color: '#0b1b38' });
  let next = null;
  let trail = null;
  const clear = () => { trail?.geometry.dispose(); trail?.removeFromParent(); trail = null; };
  s.end(clear);
  s.repeat(async () => {
    const to = next ?? pins[Math.floor(Math.random() * pins.length)];
    next = null;
    const a = home.position.clone();
    const b = to.position.clone();
    const top = a.clone().lerp(b, 0.5);
    top.y += 1 + a.distanceTo(b) * 0.28;
    const way = new CatmullRomCurve3([a, top, b]);
    clear();
    trail = new Mesh(new TubeGeometry(way, 40, 0.035, 5), ink);
    trail.geometry.setDrawRange(0, 0);
    s.scene.add(trail);
    const all = trail.geometry.index.count;
    box.visible = true;
    await s.go(0, 1, { type: 'tween', duration: 0.9 + a.distanceTo(b) * 0.06, ease: 'easeInOut', onUpdate: (n) => { way.getPoint(n, box.position); box.rotation.y = n * 5; trail?.geometry.setDrawRange(0, Math.floor((all * n) / 30) * 30); } });
    box.visible = false;
    await jump(s, to, 0.7);
    await s.wait(0.5);
  });
  s.tick((t, dt, gone) => {
    clouds.forEach((c, i) => { c.o.position.x = c.at.x + sin(t * 0.12 + i * 2) * 1.8; });
    s.view.yaw = sin(t * 0.2) * 0.13;
    s.view.pitch = gone * 0.4;
    s.view.zoom = 1.08 - gone * 0.24;
  });
  return { tap: (name) => { if (name.startsWith('c_')) next = s.get(name); jump(s, s.get(name.startsWith('c_') ? name : 'home'), 0.9); } };
}

/** Delivery by city: the truck climbs the hill road, and your scroll helps it up. */
function hillRoad(s) {
  const truck = s.get('truck');
  truck.rotation.order = 'YXZ';
  const way = new CatmullRomCurve3(s.about.path.map((p) => V(...p)));
  const clouds = kept(s.all('cloud'));
  s.shadow(truck, 1.4, 3.4);
  let u = 0.06;
  let push = 1;
  s.tick((t, dt, gone) => {
    u += dt * 0.034 * push;
    if (u > 1) u = 0;
    const n = min(0.995, u + gone * 0.25 * (1 - u));
    const p = way.getPointAt(n);
    const q = way.getTangentAt(n);
    truck.position.copy(p);
    truck.rotation.y = Math.atan2(q.x, q.z);
    truck.rotation.x = -Math.asin(q.y);
    truck.scale.setScalar(max(0.001, min(1, u * 40, (1 - u) * 40)));
    clouds.forEach((c, i) => { c.o.position.x = c.at.x + sin(t * 0.18 + i * 2.2) * 1.6; });
    s.view.yaw = sin(t * 0.13) * 0.35 + gone * 0.7;
  });
  return { tap: () => s.go(1, 6, { type: 'tween', duration: 1.2, repeat: 1, repeatType: 'reverse', onUpdate: (n) => { push = n; } }) };
}

/** One city: its name on the milestone, and the parcel truck pulling in. */
function city(s) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const x = c.getContext('2d');
  const board = new CanvasTexture(c);
  const write = () => {
    x.clearRect(0, 0, 512, 256);
    x.fillStyle = '#0b1b38';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let px = 150;
    const font = () => { x.font = `800 ${px}px "Anek Latin", system-ui, sans-serif`; };
    font();
    while (x.measureText(s.word).width > 470 && px > 30) { px -= 4; font(); }
    x.fillText(s.word, 256, 132);
    board.needsUpdate = true;
  };
  write();
  document.fonts?.ready.then(write);
  const { board: b } = s.about;
  const sign = new Mesh(new PlaneGeometry(b.w, b.w / 2), new MeshBasicMaterial({ map: board, transparent: true }));
  sign.position.set(...b.at);
  s.scene.add(sign);
  const truck = s.get('truck');
  const tempo = s.get('tempo');
  const boats = kept(s.all('boat'));
  const at = truck.position.x;
  const from = (tempo?.position.x ?? 0) + 60;
  s.shadow(truck, s.file === 'city-hill' ? 4.6 : 5.4, 2.4);
  if (tempo) s.shadow(tempo, 3.6, 1.8);
  let off = 0;
  s.repeat(async () => {
    await s.wait(3.2);
    await s.go(0, 24, { type: 'tween', duration: 3, ease: [0.6, 0, 0.9, 0.7], onUpdate: (n) => { off = n; } });
    await s.go(-24, 0, { type: 'tween', duration: 3.4, ease: [0.1, 0.5, 0.3, 1], onUpdate: (n) => { off = n; } });
  });
  s.tick((t, dt, gone) => {
    truck.position.x = at + off + gone * 6;
    truck.rotation.z = sin(t * 8) * 0.004;
    if (tempo) tempo.position.x = ((t * 2.1 + from) % 40) - 20;
    boats.forEach((k, i) => { k.o.position.y = k.at.y + sin(t * 1.4 + i) * 0.03; k.o.position.x = k.at.x + sin(t * 0.25 + i * 2) * 0.9; k.o.rotation.y = sin(t * 0.3 + i) * 0.14; k.o.rotation.x = sin(t * 1.1 + i) * 0.03; });
    s.view.yaw = sin(t * 0.24) * 0.09;
  });
  return { tap: () => jump(s, truck, 0.6) };
}

/** Rates: the parcels on the scale follow the weight in the calculator. */
function rates(s) {
  const needle = s.get('needle');
  const loads = kept(s.all('p'));
  const plate = s.get('plate');
  const plateY = plate.position.y;
  const steps = [0, 3, 8, 15];
  const state = { kg: 0 };
  const field = document.getElementById('rates-kg');
  let mine = false;
  const weigh = (kg) => {
    s.go(state, { kg }, { stiffness: 70, damping: 7 });
    loads.forEach((l, i) => {
      const on = kg > steps[i];
      if (on === l.on) return;
      l.on = on;
      if (on) { s.go(l.o.scale, { x: 1, y: 1, z: 1 }, { type: 'tween', duration: 0.05 }); l.o.position.y = l.at.y + 4.5; s.go(l.o.position, { y: l.at.y }, { type: 'spring', stiffness: 170, damping: 26, delay: i * 0.12 }); } else s.go(l.o.scale, { x: 0.001, y: 0.001, z: 0.001 }, { type: 'tween', duration: 0.2 });
    });
    s.go(plate.position, { y: [plateY, plateY - 0.07, plateY] }, { type: 'tween', duration: 0.5, delay: 0.3 });
  };
  const typed = () => { mine = true; weigh(Number(field.value) || 0); };
  field?.addEventListener('input', typed);
  s.end(() => field?.removeEventListener('input', typed));
  loads.forEach((l) => { l.on = true; });
  state.kg = 12.5;
  const show = [18, 2, 6, 11];
  let n = 0;
  s.repeat(async () => { await s.wait(2.6); if (!mine) weigh(show[n % show.length]); n += 1; });
  s.tick((t, dt, gone) => {
    needle.rotation.z = -((-135 + 270 * min(1, max(0, state.kg / 25))) * PI) / 180;
    s.view.yaw = sin(t * 0.3) * 0.12 + gone * 0.4;
  });
  return { tap: () => { mine = false; weigh(show[n % show.length]); n += 1; } };
}

/** International: choose a country and the plane flies there. */
function international(s) {
  const globe = s.get('globe');
  globe.rotation.order = 'XYZ';
  globe.traverse((o) => {
    if (!o.isMesh) return;
    o.material = new ShaderMaterial({
      uniforms: { map: { value: o.material.map } },
      vertexShader: 'varying vec2 u; varying vec3 n; void main() { u = uv; n = normalize(normalMatrix * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 u; varying vec3 n; void main() { vec3 m = normalize(n); float l = clamp(dot(m, normalize(vec3(-.45, .6, .66))) * .52 + .58, .32, 1.12); float r = pow(1. - max(m.z, 0.), 3.); gl_FragColor = vec4(texture2D(map, u).rgb * l * 1.1 + vec3(.55, .78, 1.) * r * .38, 1.); }',
    });
  });
  const plane = s.get('plane');
  plane.rotation.order = 'YXZ';
  const loads = kept(s.all('p'));
  const clouds = kept(s.all('cloud'));
  const R = 3;
  const on = (lon, lat, r) => { const a = ((lon - 85) * PI) / 180; const b = (lat * PI) / 180; return V(r * cos(b) * sin(a), r * sin(b), r * cos(b) * cos(a)); };
  const dot = (at, colour) => { const m = new Mesh(new BoxGeometry(0.13, 0.13, 0.13), new MeshBasicMaterial({ color: colour })); m.position.copy(at); m.lookAt(0, 0, 0); globe.add(m); return m; };
  const ktm = on(85.3, 27.7, R);
  dot(ktm, '#e5383b');
  const there = dot(ktm, '#ffc90e');
  const ink = new MeshBasicMaterial({ color: '#ffffff' });
  let trail = null;
  const clear = () => { trail?.geometry.dispose(); trail?.removeFromParent(); trail = null; };
  s.end(clear);
  globe.add(plane);
  plane.scale.setScalar(0.52);
  const names = Object.keys(places);
  const label = document.getElementById('intl-what');
  const asked = () => { const n = label?.textContent.split('→')[1]?.trim(); return places[n] ? n : null; };
  let next = asked();
  const watch = label && new MutationObserver(() => { next = asked(); });
  watch?.observe(label, { childList: true, characterData: true, subtree: true });
  s.end(() => watch?.disconnect());
  const face = (lon, lat, how) => { const y = (-(lon - 85) * PI) / 180; const now = globe.rotation.y; const turn = now + ((((y - now + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI; return s.go(globe.rotation, { x: (lat * PI) / 230, y: turn }, how); };
  globe.rotation.x = 0.35;
  let done = 0.4; // the opening picture has the plane on its way already
  s.repeat(async () => {
    const name = next ?? names[Math.floor(Math.random() * names.length)];
    next = null;
    const [lat, lon] = places[name];
    const b = on(lon, lat, R);
    const angle = ktm.angleTo(b);
    const high = R + 0.35 + angle * 0.42;
    const path = new CatmullRomCurve3([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map((n) => {
      const p = angle < 0.02 ? ktm.clone() : ktm.clone().multiplyScalar(sin((1 - n) * angle) / sin(angle)).add(b.clone().multiplyScalar(sin(n * angle) / sin(angle)));
      return p.setLength(R + 0.06 + (high - R) * sin(n * PI) ** 0.7);
    }));
    there.position.copy(b);
    clear();
    trail = new Mesh(new TubeGeometry(path, 60, 0.02, 5), ink);
    trail.geometry.setDrawRange(0, 0);
    globe.add(trail);
    const all = trail.geometry.index.count;
    const fly = (n) => {
      const k = min(0.999, n);
      const p = path.getPointAt(k);
      const q = path.getTangentAt(k);
      plane.position.copy(p);
      plane.up.copy(p).normalize();
      // The model's nose points along +x.
      const nose = p.clone().add(V().crossVectors(q, plane.up));
      plane.matrix.lookAt(p, nose, plane.up);
      plane.quaternion.setFromRotationMatrix(plane.matrix);
      plane.scale.setScalar(0.52 * min(1, 0.15 + n * 8, 0.15 + (1 - n) * 8));
      trail?.geometry.setDrawRange(0, Math.floor((all * n) / 30) * 30);
    };
    if (done) globe.rotation.set(0.35, (-(lon - 85) * PI * done) / 180, 0);
    fly(done);
    face(lon, lat, { type: 'tween', duration: 2.8, ease: 'easeInOut' });
    await s.go(done, 1, { type: 'tween', duration: 3, ease: 'easeInOut', onUpdate: fly });
    done = 0;
    await s.go(there.scale, { x: [1, 2.6, 1], y: [1, 2.6, 1], z: [1, 2.6, 1] }, { type: 'tween', duration: 0.6 });
    for (let i = 0; i < 6 && !next; i += 1) await s.wait(0.3);
    if (!next) await face(85, 24, { type: 'tween', duration: 1.4, ease: 'easeInOut' });
  });
  s.tick((t, dt, gone) => {
    loads.forEach((l, i) => { l.o.position.y = l.at.y + sin(t * 1.2 + i * 2) * 0.22; l.o.rotation.y = t * 0.5 + i; l.o.rotation.x = 0.35; });
    clouds.forEach((c, i) => { c.o.position.x = c.at.x + sin(t * 0.3 + i) * 0.35; });
    s.view.zoom = 1 - gone * 0.15;
  });
  return { tap: (name) => { const l = loads.find((k) => k.o.name === name); if (l) jump(s, l.o, 0.8); else next = names[Math.floor(Math.random() * names.length)]; } };
}

/** Booking: the box packs itself as the form fills up. */
function book(s) {
  // Hinge, how far each flap was drawn open, and which way it folds.
  const flaps = { flapE: ['z', 8, 1], flapW: ['z', 14, -1], flapN: ['x', 58, 1], flapS: ['x', -14, -1] };
  // The two that close last lie on top of the others.
  for (const k of ['flapN', 'flapS']) s.get(k).position.y += 0.025;
  const things = kept(s.all('i'));
  const tape = s.get('tape');
  tape.scale.setScalar(0.001);
  const shut = { flapE: 0, flapW: 0, flapN: 0, flapS: 0 };
  const inside = [V(-0.75, 0.75, 0), V(0.75, 0.6, -0.1), V(0.1, 0.75, 0.55)];
  let level = 0;
  let busy = Promise.resolve();
  // Seven steps: three things go in, four flaps close; the last one brings the tape.
  const to = (want) => {
    busy = busy.then(async () => {
      while (level < want) {
        if (level < 3) await s.hop(things[level].o, inside[level], 0.9, 0.55);
        else { const k = Object.keys(shut)[level - 3]; shut[k] = 1; const [axis, open, side] = flaps[k]; await s.go(s.get(k).rotation, { [axis]: (side * (180 - open) * PI) / 180 }, { stiffness: 150, damping: 14 }); }
        level += 1;
        if (level === 7) { tape.scale.setScalar(1); s.go(tape.scale, { z: [0.02, 1] }, { type: 'tween', duration: 0.35 }); }
      }
      while (level > want) {
        level -= 1;
        if (level === 6) tape.scale.setScalar(0.001);
        if (level < 3) await s.hop(things[level].o, things[level].at, 0.5, 0.4);
        else { const k = Object.keys(shut)[level - 3]; await s.go(s.get(k).rotation, { [flaps[k][0]]: 0 }, { stiffness: 190, damping: 13 }); }
      }
    });
    return busy;
  };
  const form = document.getElementById('book');
  let mine = false;
  const filled = () => {
    const names = [...new Set([...form.elements].filter((e) => e.required).map((e) => e.name))];
    const n = names.filter((k) => String(form.elements[k].value ?? '').trim()).length;
    mine = n > 0;
    to(Math.round((n / names.length) * 7));
  };
  form?.addEventListener('input', filled);
  s.end(() => form?.removeEventListener('input', filled));
  s.repeat(async () => {
    await s.wait(1.6);
    if (mine) return;
    await to(7);
    await s.wait(1.8);
    if (!mine) await to(0);
  });
  s.tick((t, dt, gone) => {
    things.forEach((k, i) => { if (level <= i && k.o.position.y > 2) k.o.rotation.y = sin(t * 0.9 + i) * 0.35; });
    s.view.yaw = sin(t * 0.3) * 0.14 + gone * 0.5;
  });
  return { tap: () => { mine = false; to(level === 7 ? 0 : 7); } };
}

/** Tracking: follow the scooter through the evening streets, past every checkpoint. */
function track(s) {
  const bike = s.get('scooter');
  const at = s.about.path.map((p) => V(...p));
  const stops = kept(s.all('cp'));
  const turns = [1, 2, 3, 4, 6];
  const legs = at.slice(1).map((p, i) => p.distanceTo(at[i]));
  const all = legs.reduce((a, b) => a + b, 0);
  s.shadow(bike, 3, 1.4);
  const glow = new MeshBasicMaterial({ color: '#19e0cf' });
  const line = legs.map((l, i) => {
    const flat = abs(at[i + 1].x - at[i].x) > 0.1;
    const m = new Mesh(new BoxGeometry(flat ? 1 : 0.2, 0.03, flat ? 0.2 : 1), glow);
    s.scene.add(m);
    return { m, flat };
  });
  let went = 1.6;
  let quick = 1;
  let turn = 0;
  s.tick((t, dt, gone) => {
    went += dt * 2.6 * quick;
    if (went > all + 5) went = 0;
    bike.scale.setScalar(max(0.001, min(1, went * 1.5, (all + 5 - went) * 1.5)));
    let left = min(all, went + gone * 4);
    const done = left;
    let k = 0;
    while (k < legs.length - 1 && left > legs[k]) { left -= legs[k]; k += 1; }
    const way = at[k + 1].clone().sub(at[k]).normalize();
    bike.position.copy(at[k]).addScaledVector(way, min(left, legs[k]));
    const want = Math.atan2(way.x, way.z) - PI / 2;
    turn += (want - turn) * (dt ? min(1, dt * 9) : 1);
    bike.rotation.y = turn;
    let sum = 0;
    line.forEach(({ m, flat }, i) => {
      const n = min(legs[i], max(0, done - sum));
      m.visible = n > 0.01;
      const d = at[i + 1].clone().sub(at[i]).normalize();
      m.scale.set(flat ? n + 0.2 : 1, 1, flat ? 1 : n + 0.2);
      m.position.copy(at[i]).addScaledVector(d, n / 2);
      m.position.y = 0.06;
      sum += legs[i];
      const c = stops[turns.indexOf(i + 1)];
      if (!c) return;
      const hit = done >= sum - 0.2;
      if (hit && !c.on) { c.on = true; jump(s, c.o, 1); }
      if (!hit) c.on = false;
    });
    s.view.yaw = sin(t * 0.17) * 0.12;
    s.view.x += (bike.position.x * 0.98 - s.view.x) * (dt ? 1 - Math.exp(-dt * 1.2) : 1);
  });
  return { tap: () => s.go(1, 5, { type: 'tween', duration: 0.9, repeat: 1, repeatType: 'reverse', onUpdate: (n) => { quick = n; } }) };
}

/** About: sunrise over Kathmandu. */
function about(s) {
  const sun = s.get('sun');
  const [y, x] = [sun.position.y, sun.position.x];
  const clouds = kept(s.all('cloud'));
  const birds = kept(s.all('bird'));
  const rider = s.get('rider');
  const up = { n: 1 };
  s.tick((t, dt, gone) => {
    sun.position.y = y - 7 + up.n * 7 + gone * 4;
    sun.position.x = x - (1 - up.n) * 3;
    clouds.forEach((c, i) => { c.o.position.x = c.at.x + (sin(t * 0.1 + i) - sin(i)) * 2; });
    birds.forEach((b, i) => { const a = t * 0.45 + i * 0.5; b.o.position.set(b.at.x + (sin(a) - sin(i * 0.5)) * 5, b.at.y + sin(a * 2.1) * 0.5, b.at.z + (cos(a) - cos(i * 0.5)) * 2); b.o.rotation.y = a; b.o.scale.y = 0.4 + abs(sin(t * 7 + i)) * 2; });
    rider.rotation.y = sin(t * 0.6) * 0.06;
    s.tint('#c79bb0', 0.5 * (1 - up.n));
    s.view.yaw = sin(t * 0.2) * 0.05;
    s.view.lift = gone * 2.5;
  });
  return { tap: () => { jump(s, s.get('scooter'), 0.6); up.n = 0; s.go(up, { n: 1 }, { type: 'tween', duration: 4, ease: 'easeOut' }); } };
}

/** Contact: a word at the support desk, and a phone that rings. */
function contact(s) {
  const talk = kept(s.all('b'));
  const phone = s.get('phone');
  const ear = s.get('handset');
  const y = ear.position.y;
  const ring = async () => {
    for (let i = 0; i < 2; i += 1) {
      s.go(ear.position, { y: [y, y + 0.32, y] }, { type: 'tween', duration: 0.5 });
      await s.go(phone.rotation, { z: [0, 0.09, -0.09, 0.09, -0.09, 0.05, 0] }, { type: 'tween', duration: 0.55 });
      ear.position.y = y;
      await s.wait(0.2);
    }
  };
  s.repeat(async () => {
    await s.wait(1.2);
    await Promise.all(talk.map((b) => s.go(b.o.scale, { x: 0.001, y: 0.001, z: 0.001 }, { type: 'tween', duration: 0.2 })));
    for (const [i, b] of talk.entries()) {
      if (i === 2) await ring();
      await s.go(b.o.scale, { x: 1, y: 1, z: 1 }, { stiffness: 320, damping: 15 });
      await s.wait(0.7);
    }
    await s.wait(1.6);
  });
  s.tick((t, dt, gone) => {
    talk.forEach((b, i) => { b.o.position.y = b.at.y + sin(t * 1.7 + i * 1.4) * 0.07; });
    s.view.yaw = sin(t * 0.26) * 0.1 - gone * 0.35;
  });
  return { tap: ring };
}

/** Vacancies: notices on the board, and a scooter that waits for its rider. */
function vacancies(s) {
  const notes = kept(s.all('note'));
  const [free, pin, rider] = [s.get('scooter'), s.get('pin'), s.get('rider')];
  const y = pin.position.y;
  const turn = pin.rotation.y;
  s.shadow(free, 1.5, 2.9);
  const call = () => jump(s, free, 0.55);
  s.repeat(async () => {
    await s.wait(1.6);
    for (const n of notes) {
      s.go(n.o.rotation, { x: [0, -0.5, 0, -0.14, 0] }, { type: 'tween', duration: 0.9 });
      await s.wait(0.28);
    }
    await s.wait(1.2);
    await call();
  });
  s.tick((t, dt, gone) => {
    pin.position.y = y + abs(sin(t * 2.2)) * 0.35;
    pin.rotation.y = turn + sin(t * 0.9) * 0.5;
    rider.rotation.z = sin(t * 2.4) * 0.025;
    s.view.yaw = sin(t * 0.24) * 0.08 + gone * 0.3;
  });
  return { tap: (name) => { const n = notes.find((k) => k.o.name === name); if (n) s.go(n.o.rotation, { x: [0, -0.9, 0, -0.3, 0] }, { type: 'tween', duration: 1 }); else call(); } };
}

/** Online shops: more orders every day, until the van comes. */
function online(s) {
  const van = s.get('van');
  const loads = kept(s.all('p'));
  const at = van.position.x;
  s.shadow(van, 5.2, 2.7);
  s.repeat(async () => {
    await s.wait(2);
    for (const l of [...loads].reverse()) {
      s.hop(l.o, V(van.position.x + 0.6, 1.5, van.position.z), 1.8, 0.6).then(() => { l.o.scale.setScalar(0.001); s.go(van.position, { y: [0, -0.05, 0] }, { type: 'tween', duration: 0.16 }); });
      await s.wait(0.24);
    }
    await s.wait(0.7);
    await s.go(van.position, { x: at + 24 }, { type: 'tween', duration: 2.6, ease: [0.5, 0, 0.9, 0.6] });
    van.position.x = at - 14;
    for (const l of loads) {
      l.o.position.set(l.at.x, l.at.y + 3.5, l.at.z);
      l.o.scale.setScalar(1);
      s.go(l.o.position, { y: l.at.y }, { stiffness: 210, damping: 29 });
      await s.wait(0.22);
    }
    await s.go(van.position, { x: at }, { type: 'tween', duration: 2, ease: [0.1, 0.5, 0.3, 1] });
  });
  s.tick((t, dt, gone) => { s.view.yaw = sin(t * 0.22) * 0.08 + gone * 0.3; });
  return { tap: (name) => { if (/^p\d/.test(name)) jump(s, s.get(name), 1.2); else jump(s, van, 0.5); } };
}

/** Nepali page: a temple square. Tap, and the pigeons fly. */
function temple(s) {
  const birds = kept(s.all('bird'));
  const fly = { n: 0 };
  let flying = false;
  const up = async () => {
    if (flying) return;
    flying = true;
    await s.go(fly, { n: 1 }, { type: 'tween', duration: 6.5, ease: 'linear' });
    fly.n = 0;
    flying = false;
  };
  s.repeat(async () => { await s.wait(5); await up(); });
  s.tick((t, dt, gone) => {
    birds.forEach((b, i) => {
      const n = min(1, max(0, fly.n * 1.25 - i * 0.025));
      const h = sin(n * PI);
      const a = n * PI * 2 * (i % 2 ? 1 : -1) + i;
      const out = h * (4 + (i % 3) * 1.4);
      b.o.position.set(b.at.x + (sin(a) - sin(i)) * out, b.at.y + h * (6 + (i % 4)), b.at.z - h * 3 + (cos(a) - cos(i)) * out * 0.5);
      b.o.rotation.y = b.turn + (n > 0 && n < 1 ? a : sin(t * 0.7 + i * 2) * 0.4);
      b.o.rotation.x = n > 0 && n < 1 ? 0 : max(0, sin(t * 3 + i * 1.7)) * 0.35;
      b.o.scale.x = n > 0.01 && n < 0.99 ? 1 + abs(sin(t * 16 + i)) * 2.2 : 1;
    });
    s.view.yaw = sin(t * 0.18) * 0.12 + gone * 0.3;
    s.view.lift = gone * 1.6;
  });
  return { tap: up };
}

/** Privacy: what's inside stays inside. */
function safe(s) {
  const door = s.get('door');
  const lock = s.get('lock');
  // Drawn open; this much turn shuts it.
  const shut = (74 * PI) / 180;
  s.shadow(lock, 1.9, 1.2).position.y = -0.7;
  const close = async () => {
    await s.go(door.rotation, { y: shut }, { stiffness: 55, damping: 11 });
    await s.go(lock.rotation, { z: [0, 0.22, -0.18, 0.1, 0] }, { type: 'tween', duration: 0.6 });
  };
  s.repeat(async () => { await s.wait(1.4); await close(); await s.wait(2.4); await s.go(door.rotation, { y: 0 }, { stiffness: 45, damping: 12 }); await s.wait(0.6); });
  s.tick((t, dt, gone) => { s.view.yaw = sin(t * 0.3) * 0.12 + gone * 0.4; });
  return { tap: close };
}

/** Page not found: a lost parcel, looking for its way. */
function lost(s) {
  const p = s.get('parcel');
  const at = p.position.clone();
  let step = 0;
  s.repeat(async () => {
    step += 1;
    const a = step * 1.15;
    const to = V(at.x + 1.4 + cos(a + 2.5) * 2.4, at.y, at.z - 0.6 + sin(a + 2.5) * 1.3);
    s.go(p.rotation, { y: Math.atan2(to.x - p.position.x, to.z - p.position.z) }, { stiffness: 140, damping: 14 });
    await s.hop(p, to, 0.7, 0.5);
    s.go(p.scale, { y: [1, 0.86, 1] }, { type: 'tween', duration: 0.25 });
    await s.wait(step % 4 ? 0.25 : 1.4);
  });
  s.tick((t) => { s.view.yaw = sin(t * 0.25) * 0.1; });
  return { tap: () => s.go(p.rotation, { y: p.rotation.y + PI * 2 }, { stiffness: 90, damping: 13 }) };
}

/** Front page, first look: the rider comes up the street at sunrise. Scrolling walks you in. */
function morning(s) {
  const [bike, taxi] = [s.get('scooter'), s.get('taxi')];
  const [x, z] = [bike.position.x, taxi.position.z];
  const turns = [bike.rotation.y, taxi.rotation.y];
  const clouds = kept(s.all('cloud'));
  s.shadow(bike, 1.3, 3);
  s.shadow(taxi, 2.4, 5);
  const here = bike.position.z;
  const pace = { n: 0 };
  let first = true;
  s.repeat(async () => {
    if (!first) {
      bike.position.z = here - 46;
      pace.n = 1;
      s.go(pace, { n: 0 }, { type: 'tween', duration: 4.2, ease: [0.7, 0, 1, 1] });
      await s.go(bike.position, { z: here }, { type: 'tween', duration: 4.2, ease: [0.25, 0.55, 0.4, 1] });
      await jump(s, bike, 0.25);
    }
    first = false;
    await s.wait(3.6);
    s.go(pace, { n: 1 }, { type: 'tween', duration: 0.6 });
    await s.go(bike.position, { z: here + 14 }, { type: 'tween', duration: 1.7, ease: [0.6, 0, 1, 1] });
  });
  s.tick((t, dt, gone) => {
    taxi.position.z = z - 46 + ((t * 5) % 90);
    bike.position.x = x + sin(t * 1.6) * 0.3 * pace.n;
    bike.rotation.z = -cos(t * 1.6) * 0.09 * pace.n;
    clouds.forEach((c, i) => { c.o.position.x = c.at.x + sin(t * 0.07 + i * 3) * 4; });
    s.view.yaw = sin(t * 0.23) * 0.05 - gone * 0.12;
    s.view.zoom = 1 - gone * 0.3;
  });
  return { tap: (name) => { const o = name === 'taxi' ? taxi : bike; const at = o === taxi ? turns[1] : turns[0]; o.rotation.y = at; s.go(o.rotation, { y: at + PI * 2 }, { stiffness: 70, damping: 13 }); } };
}

/** Front page, rush hour: the traffic crawls and the rider doesn't. */
function rush(s) {
  const street = s.get('street');
  const long = s.about.loop;
  const more = [-1, 1].map(() => { const c = street.clone(); s.scene.add(c); return c; });
  const bike = s.get('scooter');
  const cars = [['bus', 3.1, 10.8], ['taxi', 4.4, 4.6], ['van', -12, 5.2], ['tempo', -10.5, 4.5], ['truck', -13, 8.9], ['micro', -14.5, 5.8]].map(([n, pace, size]) => ({ o: s.get(n), pace, size, x: s.get(n).position.x }));
  for (const { o, size } of cars) s.shadow(o, size, size > 8 ? 3.5 : 2.5);
  s.shadow(bike, 3, 1.3);
  let way = 0;
  let pace = 8;
  s.tick((t, dt, gone) => {
    way = (way + dt * pace) % long;
    lay(street, more, long, way);
    for (const c of cars) { c.x += dt * (c.pace - pace); c.o.position.x = ((((c.x + 26) % 52) + 52) % 52) - 26; c.o.position.y = abs(sin(t * 7 + c.pace)) * 0.02; }
    bike.position.y = abs(sin(t * 11)) * 0.035;
    bike.position.z += (0.35 * sin(t * 0.9) + 5.3 - bike.position.z) * min(1, dt * 3);
    bike.rotation.x = cos(t * 0.9) * 0.07;
    s.view.yaw = sin(t * 0.3) * 0.07 - gone * 0.25;
    s.view.zoom = 1 - gone * 0.15;
  });
  return { tap: () => { s.go(8, 20, { type: 'tween', duration: 1.3, repeat: 1, repeatType: 'reverse', onUpdate: (n) => { pace = n; } }); s.go(bike.rotation, { z: [0, 0.32, 0] }, { type: 'tween', duration: 0.9 }); } };
}

/** Front page, last look: evening, a lit door, and the parcel changes hands. */
function door(s) {
  const p = s.get('parcel');
  const at = p.position.clone();
  s.repeat(async () => {
    await s.wait(1);
    await s.go(p.position, { x: at.x + 1.1, y: at.y + 0.08 }, { stiffness: 55, damping: 12 });
    await s.wait(2.4);
    await s.go(p.scale, { x: 0.001, y: 0.001, z: 0.001 }, { type: 'tween', duration: 0.25 });
    p.position.copy(at);
    await s.go(p.scale, { x: 1, y: 1, z: 1 }, { stiffness: 240, damping: 14 });
  });
  s.tick((t, dt, gone) => { s.view.yaw = -0.05 + sin(t * 0.3) * 0.08; s.view.zoom = 1.06 - min(1, t / 6) * 0.06 - gone * 0.1; });
  return { tap: () => jump(s, p, 0.6) };
}

export const acts = {
  morning, rush, door,
  services, 'same-day-delivery': sameDay, 'cash-on-delivery': cod, 'ecommerce-fulfillment': ecommerce, 'door-to-door-pickup': pickup, 'intra-valley-transport': valley,
  coverage, delivery: hillRoad, city, rates, 'rates-international': international, book, track, about, contact, vacancies, 'online-business-delivery': online, ne: temple, 'privacy-policy': safe, lost,
};
