// Prints a price estimate on a little receipt printer. Loaded on the first tap.
//
// After "Receipt Printer" by Aakash Mehra (21st.dev/@aakashmehra), rewritten without
// React so that the price pages stay light. Press PRINT and the paper rises out of the
// slot; press again to stop it, or to print another one onto the same strip. Pull the
// paper and it tears off. "Paper or PDF" prints the estimate on a real printer.

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/** One receipt. Text only, so nothing typed into the calculator can become part of the page. */
function paper({ meta, lines, total, notes }) {
  const box = el('div', 'slip');
  const row = ([l, r], cls = '') => { const p = el('p', `row ${cls}`); p.append(el('span', '', l), el('span', '', r)); return p; };
  const when = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
  box.append(
    el('p', 'shop', 'Packrs Courier'), el('p', 'mid', 'packrscourier.com.np'), el('hr'),
    el('p', 'name', 'Delivery estimate'), el('p', 'mid', when), el('hr'),
    ...meta.map((m) => row(m)), el('hr'),
    ...lines.map((m) => row(m)), row(['Total', total], 'big'), el('hr'),
    ...notes.map((n) => el('p', 'mid', n)),
    el('p', 'mid', 'This is an estimate, not a bill.'),
    el('p', 'mid', `Call ${document.querySelector('a[href^="tel:"]')?.textContent.match(/\+?[\d\s-]{8,}/)?.[0].trim() ?? ''}`),
    el('p', 'thanks', 'Thank you'),
  );
  return box;
}

let box;
let estimate;
let strip = []; // receipts still in the printer, each {el, full, shown}
let feed; // the receipt being printed now
const part = (sel) => box.querySelector(sel);

function say(text) { part('.say-so').textContent = text; }
function state() {
  box.classList.toggle('printing', Boolean(feed));
  box.classList.toggle('loaded', strip.length > 0);
  say(feed ? 'Printing… press PRINT to stop' : strip.length ? 'Pull the paper to tear it off' : 'Press PRINT');
}

function print() {
  const e = el('div', 'piece');
  e.append(paper(estimate));
  part('.strip').append(e);
  const r = { el: e, full: e.firstChild.offsetHeight, shown: 0 };
  e.style.height = '0px';
  strip.push(r);
  const seconds = calm.matches ? 0 : 0.9 + e.querySelectorAll('p').length * 0.11;
  const hush = sound.feed(seconds);
  const began = performance.now();
  const step = (now) => {
    if (feed !== r) return;
    // Eases off the line for a beat, then runs at an even speed.
    const t = seconds ? Math.min(1, Math.max(0, now - began) / 1000 / seconds) : 1;
    r.shown = t < 0.12 ? (t * t) / 0.24 / 0.94 : (t - 0.06) / 0.94;
    e.style.height = t === 1 ? '' : `${r.full * r.shown}px`;
    if (t < 1) return requestAnimationFrame(step);
    feed = null;
    sound.done();
    state();
  };
  feed = r;
  r.stop = hush;
  requestAnimationFrame(step);
  state();
}

function stop() {
  feed?.stop();
  feed = null;
  state();
}

/** Rips the strip off at the slot. It flies away the way it was pulled. */
function tear(vx, vy) {
  if (!strip.length) return;
  const most = Math.min(1100, innerHeight);
  [vx, vy] = [vx, vy].map((v) => Math.max(-most, Math.min(most, v))); // a quick flick still shows the paper flying
  feed?.stop();
  feed = null;
  const old = part('.strip');
  const fresh = old.cloneNode(false);
  fresh.removeAttribute('style');
  const at = old.style.transform || 'none';
  strip = [];
  sound.rip();
  old.removeAttribute('tabindex');
  old.classList.add('torn');
  part('.flight').append(old);
  part('.mouth').append(fresh);
  hold(fresh);
  if (calm.matches) old.remove();
  else {
    old.animate([{ transform: at, opacity: 1 }, { transform: `translate(${vx * 0.55}px, ${vy * 0.55 - 120}px) rotate(${vx * 0.03 + (vx >= 0 ? 14 : -14)}deg)`, opacity: 0 }],
      { duration: 900, easing: 'cubic-bezier(.3,.4,.5,1)', fill: 'forwards' }).finished.finally(() => old.remove());
  }
  state();
}

/** The paper gives a little while it is still attached, then rips. */
function hold(s) {
  let d;
  s.addEventListener('pointerdown', (e) => {
    sound.wake();
    s.setPointerCapture(e.pointerId);
    d = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0 };
  });
  s.addEventListener('pointermove', (e) => {
    if (!d) return;
    const dt = Math.max(1, e.timeStamp - d.t);
    d = { ...d, vx: ((e.clientX - d.x) / dt) * 1000, vy: ((e.clientY - d.y) / dt) * 1000, x: e.clientX, y: e.clientY, t: e.timeStamp };
    const dx = e.clientX - d.x0;
    const dy = Math.min(0, e.clientY - d.y0); // pushing it back into the printer does nothing
    s.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px) rotate(${dx * 0.012}deg)`;
    if (Math.hypot(dx, dy) > 80) { const { vx, vy } = d; d = null; tear(vx || dx * 8, Math.min(vy, -300)); }
  });
  const back = () => {
    if (!d) return;
    d = null;
    const from = s.style.transform || 'none';
    s.style.transform = '';
    if (!calm.matches) s.animate([{ transform: from }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  };
  s.addEventListener('pointerup', back);
  s.addEventListener('pointercancel', back);
  s.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    part('.press').focus();
    tear(0, -900);
  });
}

/** The estimate alone, on paper or as a PDF. */
function onPaper() {
  document.querySelector('.sheet')?.remove(); // a browser that never said it was done
  const sheet = el('div', 'sheet');
  sheet.append(paper(estimate));
  document.body.append(sheet);
  document.documentElement.classList.add('to-paper');
  const tidy = () => { document.documentElement.classList.remove('to-paper'); sheet.remove(); };
  addEventListener('afterprint', tidy, { once: true });
  window.print();
}

function build() {
  box = el('dialog', 'printer');
  box.setAttribute('aria-label', 'Print your estimate');
  box.innerHTML = `
    <div class="desk">
      <div class="flight"></div>
      <div class="mouth"><div class="strip" role="button" tabindex="0" aria-label="Your estimate. Pull it, or press Enter, to tear it off."></div></div>
      <div class="machine"><i class="seam"></i><i class="slot"></i><i class="lip"></i><i class="lamp"></i>
        <button class="press" type="button" aria-label="Print the estimate"><span>PRINT</span></button><b aria-hidden="true">packrs</b></div>
      <i class="teeth"></i>
    </div>
    <p class="say-so" role="status"></p>
    <p class="acts"><button class="btn" type="button" data-act="paper">Paper or PDF</button><button class="btn line" type="button" data-act="sound" aria-pressed="false">Sound off</button><button class="btn line" type="button" data-act="close">Close</button></p>`;
  document.body.append(box);
  hold(part('.strip'));
  part('.press').addEventListener('click', () => {
    sound.wake();
    sound.button();
    if (feed) stop(); else print();
  });
  box.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'paper') onPaper();
    if (act === 'close') box.close();
    if (act === 'sound') {
      const off = sound.mute();
      e.target.setAttribute('aria-pressed', off);
      e.target.textContent = off ? 'Sound on' : 'Sound off';
    }
  });
  box.addEventListener('close', () => {
    feed?.stop();
    feed = null;
    strip = [];
    part('.strip').replaceChildren();
    part('.flight').replaceChildren();
  });
}

export function open(what) {
  if (!box?.isConnected) build();
  estimate = what;
  strip = [];
  box.showModal();
  state();
  sound.wake();
  setTimeout(() => { if (box.open && !feed && !strip.length) print(); }, calm.matches ? 0 : 450);
}

/* Sounds are made on the spot, so there is no file to load. */
let audio;
let out;
let muted = false;
const ready = () => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  if (!audio) { audio = new Audio(); out = audio.createGain(); out.gain.value = muted ? 0 : 1; out.connect(audio.destination); }
  return audio;
};
function hiss(seconds) {
  const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audio.createBufferSource();
  src.buffer = buf;
  return src;
}
function noise(seconds, freq, type, gain, at = 0) {
  if (!ready()) return;
  const t = audio.currentTime + at;
  const src = hiss(seconds);
  const f = audio.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = audio.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(f).connect(g).connect(out);
  src.start(t);
}
function tone(freq, seconds, gain, at = 0) {
  if (!ready()) return;
  const t = audio.currentTime + at;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + seconds + 0.02);
}
const sound = {
  wake: () => { ready()?.resume().catch(() => {}); },
  mute: () => { muted = !muted; if (out) out.gain.value = muted ? 0 : 1; return muted; },
  button: () => { noise(0.02, 1300, 'bandpass', 0.6); tone(210, 0.05, 0.08); },
  done: () => { tone(1568, 0.09, 0.03); tone(2093, 0.14, 0.025, 0.08); },
  rip: () => { for (let i = 0; i < 12; i++) noise(0.018 + Math.random() * 0.02, 2200 + Math.random() * 3000, 'highpass', 0.25 + Math.random() * 0.3, i * 0.02 + Math.random() * 0.01); },
  /** The motor: a whine chopped at the line rate, with a little paper hiss. Returns its stop. */
  feed(seconds) {
    if (!seconds || !ready()) return () => {};
    const t = audio.currentTime;
    const level = audio.createGain();
    level.gain.setValueAtTime(0.0001, t);
    level.gain.exponentialRampToValueAtTime(0.06, t + 0.06);
    level.gain.setValueAtTime(0.06, t + Math.max(0.07, seconds - 0.1));
    level.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    level.connect(out);
    const chop = audio.createGain();
    chop.gain.value = 0.58;
    chop.connect(level);
    const beat = audio.createOscillator();
    beat.type = 'square';
    beat.frequency.value = 34;
    const depth = audio.createGain();
    depth.gain.value = 0.42;
    beat.connect(depth).connect(chop.gain);
    const motor = audio.createOscillator();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(290, t);
    motor.frequency.linearRampToValueAtTime(320, t + seconds);
    const body = audio.createBiquadFilter();
    body.type = 'bandpass';
    body.frequency.value = 1300;
    body.Q.value = 1.4;
    motor.connect(body).connect(chop);
    const air = audio.createBiquadFilter();
    air.type = 'bandpass';
    air.frequency.value = 5200;
    const thin = audio.createGain();
    thin.gain.value = 0.35;
    const wind = hiss(seconds);
    wind.connect(air).connect(thin).connect(chop);
    for (const n of [beat, motor, wind]) { n.start(t); n.stop(t + seconds + 0.05); }
    return () => {
      const now = audio.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setValueAtTime(Math.max(level.gain.value, 0.0001), now);
      level.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    };
  },
};
