// One 3D set and its act. The inner pages play one (stage.js); the front page plays five (../ride.js).
import { animate } from 'motion';
import { CanvasTexture, Color, ColorManagement, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, Vector2, Vector3 } from 'three';
import { model } from './model.js';
import { acts } from './acts.js';

// Colours are already as they should look, light included, so three.js passes them through.
ColorManagement.enabled = false;

const within = (n, a, b) => Math.min(b, Math.max(a, n));

/** A soft round shadow for things that move. */
function softSpot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(20,28,50,.62)');
  g.addColorStop(0.55, 'rgba(20,28,50,.34)');
  g.addColorStop(1, 'rgba(20,28,50,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

/** file: the scene in public/scenes. act: what plays in it. more: what the act needs from the page, the file's version,
 *  and a signal that calls the load off. */
export async function createSet(file, act, more = {}) {
  const f = await model(`/scenes/${file}.bin${more.version ? `?v=${more.version}` : ''}`, more.signal);
  const scene = new Scene();
  scene.add(...f.roots);
  const eye = f.about.cam;
  const camera = new PerspectiveCamera(eye.fov, 1.25, 0.3, 400);
  const target = new Vector3(...eye.to);
  const away = new Vector3(...eye.at).sub(target);
  const base = { far: away.length(), yaw: Math.atan2(away.x, away.z), pitch: Math.asin(away.y / away.length()) };
  const view = { yaw: 0, pitch: 0, zoom: 1, lift: 0, x: 0, z: 0 };
  const hand = { yaw: 0, pitch: 0 };

  // What an act can use.
  const running = new Set();
  const busy = new WeakMap();
  const ticks = [];
  const ends = [];
  let paused = false;
  let ended = false;
  const spots = softSpot();
  const s = {
    scene, view, camera, about: f.about, file, word: '', ...more,
    get: (n) => f.parts[n],
    all: (start) => Object.keys(f.parts).filter((k) => k.startsWith(start) && /\d$/.test(k)).sort((a, b) => a.length - b.length || (a > b ? 1 : -1)).map((k) => f.parts[k]),
    tick: (fn) => ticks.push(fn),
    end: (fn) => ends.push(fn),
    /** Motion moves it; the act can wait for it. A new move on the same thing replaces the old one. */
    go(what, to, how = {}) {
      return new Promise((done) => {
        if (ended) return;
        const move = { type: 'spring', stiffness: 120, damping: 17, ...how };
        let thing = what;
        const mine = typeof what === 'object' ? busy.get(what) ?? {} : null;
        if (mine) {
          busy.set(what, mine);
          thing = {};
          for (const k of Object.keys(to)) {
            mine[k]?.();
            Object.defineProperty(thing, k, { enumerable: true, get: () => what[k], set: (v) => { what[k] = v; } });
          }
        }
        const a = animate(thing, to, move);
        let over = false;
        const finish = () => { if (over) return; over = true; running.delete(a); if (!ended) done(); };
        if (mine) { const stopIt = () => { a.stop(); finish(); }; for (const k of Object.keys(to)) mine[k] = stopIt; }
        running.add(a);
        if (paused) a.pause();
        a.then(finish);
      });
    },
    /** Stops whatever moves this thing. */
    free(what) { for (const end of Object.values(busy.get(what) ?? {})) end(); },
    wait: (seconds) => s.go({ n: 0 }, { n: 1 }, { type: 'tween', duration: seconds, ease: 'linear' }),
    /** Through the air, from where it is to a point. */
    hop(o, to, high = 1.6, duration = 0.8) {
      const from = o.position.clone();
      return s.go(0, 1, { type: 'tween', duration, ease: 'linear', onUpdate: (n) => { o.position.lerpVectors(from, to, n); o.position.y += 4 * high * n * (1 - n); o.rotation.x = n < 1 ? Math.sin(n * Math.PI) * 0.35 : 0; } });
    },
    repeat(fn) { (async () => { while (!ended) await fn(); })(); },
    shadow(o, w, d, turn = 0) {
      const m = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: spots, transparent: true, depthWrite: false }));
      m.position.y = 0.035;
      m.rotation.y = turn;
      m.renderOrder = -1;
      const holder = new Group();
      holder.add(m);
      o.add(holder);
      return holder;
    },
    /** Colours the whole set, for dusk. */
    tint: (hex, n) => { const c = new Color('#ffffff').lerp(new Color(hex), n); for (const p of f.paints) p.color.copy(c); },
  };
  const playing = acts[act]?.(s) ?? {};

  const ray = new Raycaster();
  return {
    scene, camera, view, hand, go: s.go, free: s.free, parts: f.parts,
    /** One step of the act. gone: how far the reader has scrolled past, 0 to 1. */
    step(t, dt, gone) { for (const k of ticks) k(t, dt, gone); },
    /** region: the part of the canvas the picture fills. The canvas around it shows more of the same world. */
    aim(region, width, height) {
      const y = base.yaw + view.yaw + hand.yaw;
      const p = within(base.pitch + view.pitch + hand.pitch, 0.04, 1.45);
      const r = base.far * view.zoom;
      const t = target.clone();
      t.x += view.x;
      t.y += view.lift;
      t.z += view.z;
      camera.position.set(t.x + r * Math.cos(p) * Math.sin(y), t.y + r * Math.sin(p), t.z + r * Math.cos(p) * Math.cos(y));
      camera.lookAt(t);
      camera.aspect = region.width / region.height;
      // A region narrower than the picture shows its whole width.
      camera.fov = camera.aspect < 1.25 ? (Math.atan(Math.tan((eye.fov * Math.PI) / 360) * (1.25 / camera.aspect)) * 360) / Math.PI : eye.fov;
      camera.setViewOffset(region.width, region.height, -region.x, -region.y, width, height);
    },
    /** x and y: where on the canvas, 0 to 1. Returns the name of the part that was touched. */
    touch(x, y) {
      ray.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera);
      let hit = ray.intersectObjects(f.roots, true)[0]?.object;
      while (hit && !hit.name) hit = hit.parent;
      const name = hit?.name ?? '';
      playing.tap?.(name);
      return name;
    },
    /** Chooses a part by name, as a tap on it would. */
    choose: (name) => playing.tap?.(name),
    hold(still) { paused = still; for (const a of running) { if (still) a.pause(); else a.play(); } },
    stop() {
      ended = true;
      for (const a of running) a.stop();
      for (const e of ends) e();
      scene.traverse((o) => o.geometry?.dispose());
      for (const p of f.paints) p.dispose();
      for (const p of f.pictures) { p.image.close?.(); p.dispose(); }
      spots.dispose();
    },
  };
}
