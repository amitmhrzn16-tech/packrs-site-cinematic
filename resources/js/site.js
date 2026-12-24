// The public website's script. The pages work without it: it opens the phone
// menu, works out prices, moves the city cards and sends the pickup form.
const API = '/api/v1';
const $ = (id) => document.getElementById(id);
const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-IN')}`;

/** What a parcel costs. The same sum as App\Models\Rate::calculate(). */
export function price(rate, weight) {
  const base = Number(rate.base_rate);
  const extraKg = Math.ceil(Math.max(0, weight - Number(rate.base_kg_limit)));
  const perExtra = { flat: Number(rate.additional_kg_rate ?? 0), base_multiply: base, half_base: base / 2 }[rate.additional_kg_mode] ?? 0;
  return { base, baseKg: Number(rate.base_kg_limit), extraKg, perExtra, total: base + extraKg * perExtra };
}

function setText(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  el.classList.remove('go');
  void el.offsetWidth; // lets the small roll play again
  el.classList.add('roll', 'go');
}

function menu() {
  const button = document.querySelector('.menu');
  const nav = $('menu');
  const show = (open) => { nav.classList.toggle('open', open); button.setAttribute('aria-expanded', open); };
  button.addEventListener('click', () => show(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => e.target.closest('a') && show(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && show(false));
}

/** The price label on the parcel, on the home page. */
function label() {
  const form = $('price');
  if (!form) return;
  const to = $('price-to');
  const out = $('price-out');
  const valley = { base: +form.dataset.base, kg: +form.dataset.kg, extra: +form.dataset.extra };
  let kg = 1;

  const line = (amount, words) => {
    const box = document.createElement('div');
    const b = document.createElement('b');
    const span = document.createElement('span');
    b.className = 'num';
    setText(b, rs(amount));
    span.textContent = words;
    box.append(b, span);
    return box;
  };

  const show = () => {
    const d = to.selectedOptions[0].dataset;
    $('price-kg').textContent = `${kg} kg`;
    form.querySelector('[data-kg="-1"]').disabled = kg <= 1;
    form.querySelector('[data-kg="1"]').disabled = kg >= 30;
    if (to.value === 'valley') {
      const extra = Math.max(0, kg - valley.kg);
      out.replaceChildren(line(valley.base + extra * valley.extra, extra ? `delivered to the door, ${kg} kg` : `delivered to the door, for up to ${valley.kg} kg`));
    } else {
      const extra = Math.max(0, kg - d.kg);
      out.replaceChildren(
        line(+d.branch + extra * d.branchExtra, 'to the branch'),
        line(+d.home + extra * d.homeExtra, 'to the home'),
      );
    }
  };

  to.addEventListener('change', () => {
    if (to.value !== 'other') return show();
    to.value = 'valley';
    show();
    location.assign('/rates');
  });
  form.addEventListener('click', (e) => {
    const step = e.target.closest('button[data-kg]');
    if (step) { kg = Math.min(30, Math.max(1, kg + Number(step.dataset.kg))); show(); }
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  show();
}

/** Arrow buttons for the rows of cards. A finger or a trackpad needs no script. */
function sliders() {
  for (const slide of document.querySelectorAll('.slide')) {
    const track = slide.querySelector('.track');
    const arrows = slide.querySelector('.arrows');
    const [back, on] = arrows.children;
    const check = () => {
      const room = track.scrollWidth - track.clientWidth;
      arrows.hidden = room < 8;
      back.disabled = track.scrollLeft < 8;
      on.disabled = track.scrollLeft > room - 8;
    };
    arrows.addEventListener('click', (e) => {
      const go = e.target.closest('button')?.dataset.go;
      if (go) track.scrollBy({ left: go * Math.max(280, track.clientWidth * 0.8), behavior: 'smooth' });
    });
    track.addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check, { passive: true });
    check();
  }
}

// Prices that don't depend on the destination.
const FLAT = {
  inside_valley: { base_rate: 100, base_kg_limit: 3, additional_kg_mode: 'flat', additional_kg_rate: 50 },
  branch_delivery: { base_rate: 70, base_kg_limit: 1, additional_kg_mode: 'base_multiply' },
};
const WHAT = { inside_valley: 'Inside Kathmandu Valley', branch_delivery: 'Branch delivery, flat rate', express_home: 'to the home', express_branch: 'to the branch' };

/** The live prices an admin set, or the copy on file when they can't be read. */
let loading;
function loadRates() {
  const get = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((rows) => (Array.isArray(rows) && rows.length ? rows : Promise.reject(new Error('No rates'))));
  loading ??= get(`${API}/rates`).catch(() => get('/data/rates.json')).catch((e) => { loading = null; throw e; });
  return loading;
}

function rates() {
  const root = $('rates');
  if (!root) return;
  const form = root.querySelector('form');
  const to = $('rates-to');
  const list = $('rates-list');
  const kg = $('rates-kg');
  let rows = [];
  let picked = null;
  let shown = [];
  let at = 0;

  const show = () => {
    const service = form.elements.service.value;
    const flat = FLAT[service];
    const rate = flat ?? rows.find((r) => r.service_type === service && r.to_location === picked);
    const weight = Number(kg.value);
    $('rates-place').hidden = Boolean(flat);
    $('rates-areas').textContent = !flat && rate?.areas_covered?.length
      ? `Areas we reach: ${rate.areas_covered.filter((a) => a && a.toLowerCase() !== 'none').map(nice).join(', ')}` : '';
    if (!rate) {
      $('rates-what').textContent = 'Outside the valley';
      $('rates-total').textContent = 'Rs …';
      $('rates-how').textContent = 'Choose a city or area to see the price.';
      return;
    }
    $('rates-what').textContent = flat ? WHAT[service] : `Kathmandu to ${nice(rate.to_location)}, ${WHAT[service]}`;
    if (!(weight > 0)) {
      $('rates-total').textContent = 'Rs …';
      $('rates-how').textContent = 'Enter the weight.';
      return;
    }
    const p = price(rate, weight);
    setText($('rates-total'), rs(p.total));
    $('rates-how').textContent = p.extraKg
      ? `${rs(p.base)} covers up to ${p.baseKg} kg, plus ${p.extraKg} kg × ${rs(p.perExtra)}.`
      : `${rs(p.base)} covers up to ${p.baseKg} kg.`;
  };

  const close = () => { list.hidden = true; to.setAttribute('aria-expanded', 'false'); to.removeAttribute('aria-activedescendant'); };
  const mark = (i) => {
    at = Math.max(0, Math.min(shown.length - 1, i));
    [...list.children].forEach((li, n) => li.setAttribute('aria-selected', n === at));
    const li = list.children[at];
    if (li?.id) { to.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
  };
  const find = () => {
    const q = to.value.trim().toLowerCase();
    const service = form.elements.service.value;
    const match = rows.filter((r) => r.service_type === service && (!q || r.to_location.toLowerCase().includes(q) || (r.areas_covered ?? []).some((a) => a?.toLowerCase().includes(q))));
    // Names that start with the letters typed come first.
    shown = match.sort((a, b) => b.to_location.toLowerCase().startsWith(q) - a.to_location.toLowerCase().startsWith(q)).slice(0, 40);
    list.replaceChildren(...shown.map((r, i) => {
      const li = document.createElement('li');
      li.id = `rate-${i}`;
      li.setAttribute('role', 'option');
      const name = document.createElement('span');
      name.textContent = nice(r.to_location);
      const area = q && !r.to_location.toLowerCase().includes(q) && r.areas_covered.find((a) => a?.toLowerCase().includes(q));
      if (area) { const small = document.createElement('small'); small.textContent = nice(area); name.append(small); }
      const cost = document.createElement('b');
      cost.className = 'num';
      cost.textContent = rs(r.base_rate);
      li.append(name, cost);
      return li;
    }));
    if (!shown.length) {
      const li = document.createElement('li');
      li.className = 'none';
      li.textContent = rows.length ? 'We found no place with that name. Call us and we’ll check it.' : 'Loading the price list…';
      list.append(li);
    }
    list.hidden = false;
    to.setAttribute('aria-expanded', 'true');
    mark(0);
  };
  const pick = (r) => { if (!r) return; picked = r.to_location; to.value = nice(picked); close(); show(); };
  const ready = () => loadRates().then((data) => {
    rows = data.filter((r) => r.active);
    if (!list.hidden) find();
    show();
  }).catch(() => { $('rates-how').textContent = 'The price list didn’t load. Check your connection, or call us for the price.'; });

  form.addEventListener('change', (e) => { if (e.target.name === 'service') { show(); if (!FLAT[e.target.value]) ready(); } });
  form.addEventListener('submit', (e) => e.preventDefault());
  kg.addEventListener('input', show);
  to.addEventListener('focus', () => { to.select(); find(); if (!rows.length) ready(); });
  to.addEventListener('input', () => { picked = null; show(); find(); });
  to.addEventListener('blur', () => setTimeout(close, 150));
  to.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) find(); else mark(at + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (!list.hidden) pick(shown[at]); }
    else if (e.key === 'Escape') close();
  });
  list.addEventListener('mousedown', (e) => e.preventDefault()); // keeps the box focused until the tap lands
  list.addEventListener('click', (e) => pick(shown[[...list.children].indexOf(e.target.closest('li'))]));
  show();
  if (!FLAT[form.elements.service.value]) ready(); // a browser can put an earlier choice back
}

/** "POKHARA" and "bISHAL BAZZAR" as people write them. */
function nice(s) {
  return s.trim().toLowerCase().replace(/(^|[\s(/,.-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}

/** The pickup form. If it can't be sent, the details go into an email, so nobody is stuck. */
function book() {
  const form = $('book');
  if (!form) return;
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
    button.textContent = 'Sending…';
    error.hidden = true;
    try {
      const res = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        const problem = new Error(j.message || `HTTP ${res.status}`);
        problem.fixable = res.status === 422;
        throw problem;
      }
      form.hidden = true;
      $('book-done').hidden = false;
      $('book-done').focus();
    } catch (err) {
      error.hidden = false;
      if (err.fixable) {
        error.textContent = err.message;
      } else {
        error.textContent = 'We couldn’t send the form. Your email app should open with the details in it. If it doesn’t, please call us.';
        const body = [`Name: ${data.name}`, `Phone: ${data.phone}`, `Address: ${data.address}`, `Business registered: ${data.business_registered ? 'Yes' : 'No'}`, `Business type: ${data.business_type}`, `Parcels: ${data.avg_volume}`, `Notes: ${data.notes || 'none'}`].join('\n');
        location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Pickup request from ${data.name}`)}&body=${encodeURIComponent(body)}`;
      }
    } finally {
      button.disabled = false;
      button.textContent = 'Send request';
    }
  });
}

/** Everything inside <main>. */
export function page() {
  label();
  sliders();
  rates();
  book();
  if ($('intl')) import('./intl.js').then((m) => m.default());
}

menu();
page();
