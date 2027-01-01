// The public website's script. Every page reads and links without it. It opens the
// phone menu, works out prices, sends the pickup form and adds the movement.
import { motion } from './motion.js';
import { rates } from './rates.js';
import { track } from './track.js';

const $ = (id) => document.getElementById(id);

/** Changes a number with a small roll. */
export function roll(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  el.classList.remove('go');
  void el.offsetWidth; // lets the roll play again
  el.classList.add('roll', 'go');
}

function menu() {
  const button = document.querySelector('.menu');
  const nav = $('menu');
  const show = (open) => { nav.classList.toggle('open', open); button.setAttribute('aria-expanded', open); };
  button.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    show(open);
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  });
  nav.addEventListener('click', (e) => e.target.closest('a') && show(false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
    show(false);
    button.focus();
  });
}

/** The pickup form. If it can't be sent, the details go into an email, so nobody is stuck. */
function book() {
  const form = $('book');
  if (!form) return;
  form.querySelector('[type=submit]').disabled = false; // until now a tap would have sent nothing
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = form.querySelector('[type=submit]');
    const error = $('book-error');
    const get = (k) => (form.elements[k].value || '').trim();
    const data = {
      name: get('name'),
      phone: get('phone'),
      address: get('address'),
      business_registered: get('business_registered') === 'yes',
      business_type: get('business_type'),
      avg_volume: get('volume'),
      notes: get('notes') || null,
    };
    button.disabled = true;
    button.textContent = 'Submitting…';
    error.hidden = true;
    try {
      const res = await fetch('/api/v1/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.message || `HTTP ${res.status}`);
      form.hidden = true;
      $('book-done').hidden = false;
      $('book-done').focus();
    } catch (err) {
      error.hidden = false;
      error.textContent = `${err.message}. Opening email as fallback…`;
      const body = [
        `Name: ${data.name}`, `Phone: ${data.phone}`, `Address: ${data.address}`, `Business registered: ${data.business_registered ? 'Yes' : 'No'}`,
        `Business type: ${data.business_type}`, `Avg volume: ${data.avg_volume}`, `Notes: ${data.notes || '—'}`,
      ].join('\n');
      location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Pickup partner request — ${data.name}`)}&body=${encodeURIComponent(body)}`;
    } finally {
      button.disabled = false;
      button.textContent = 'Submit request';
    }
  });
}

/** Everything inside <main>. */
export function page() {
  rates(roll);
  book();
  track();
  if ($('intl')) import('./intl.js').then((m) => m.default()).catch(() => {}); // the price list below still reads
  motion();
}

/** The chat in the corner. Its script loads on the first tap, or when a talk goes on from another page. */
function chat() {
  const button = $('chat-open');
  if (!button) return;
  const open = (focus) => import('./chat.js').then((m) => m.default(button, focus)).catch(() => { location.href = '/contact'; });
  button.hidden = false;
  let moved = true;
  button.addEventListener('click', () => open(moved), { once: true });
  try { if (sessionStorage.getItem('chat-open') === '1') { moved = false; button.click(); } } catch { /* storage is off: it opens on a tap */ }
}

menu();
chat();
page();
