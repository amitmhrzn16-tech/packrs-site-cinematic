// The rate calculator on /rates.
import { combo } from './combo.js';
import { printable } from './estimate.js';

const API = '/api/v1';
const $ = (id) => document.getElementById(id);
const rs = (n) => `Rs ${Number(n).toFixed(0)}`;

// Prices that don't depend on the destination, and what each service is called.
const FLAT = {
  inside_valley: { base_rate: 100, base_kg_limit: 3, additional_kg_mode: 'flat', additional_kg_rate: 50 },
  branch_delivery: { base_rate: 70, base_kg_limit: 1, additional_kg_mode: 'base_multiply' },
};
const ABOUT = {
  inside_valley: 'Flat rate — Rs 100 up to 3 kg, Rs 50 per extra kg',
  branch_delivery: 'Flat rate — Rs 70 up to 1 kg, additional kg = base rate',
  express_home: 'Per-destination pricing — door-to-door',
  express_branch: 'Per-destination pricing — pickup at branch',
};
const MODE = { flat: 'flat per kg', base_multiply: 'base × extra kg', half_base: 'half base per kg' };

/** What a parcel costs. The same sum as App\Models\Rate::calculate(). */
function price(rate, weight) {
  const w = Math.max(0, Number(weight) || 0);
  if (!rate || !w) return null;
  const base = Number(rate.base_rate);
  const baseKg = Number(rate.base_kg_limit);
  const extraKg = Math.ceil(Math.max(0, w - baseKg));
  const per = { flat: Number(rate.additional_kg_rate ?? 0), base_multiply: base, half_base: base / 2 }[rate.additional_kg_mode] ?? 0;
  return { base, baseKg, extraKg, per, extra: extraKg * per, total: base + extraKg * per };
}

/** The live prices an admin set, or the copy on file when they can't be read. */
let loading;
function loadRates() {
  const get = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))));
  loading ??= get(`${API}/rates`).catch(() => get('/data/rates.json')).catch((e) => { loading = null; throw e; });
  return loading;
}

export function rates(roll) {
  if (!$('rates')) return;
  const form = document.querySelector('#rates form');
  const [service, to, kg] = [$('rates-service'), $('rates-to'), $('rates-kg')];
  let rows = [];
  let slip = null; // what the printer prints: the sum on the screen

  const mine = () => rows.filter((r) => r.service_type === service.value && r.active);
  const show = () => {
    if (!form.isConnected) return; // the prices came after the page was left
    const flat = FLAT[service.value];
    const typed = to.value.trim().toLowerCase();
    const rate = flat ?? mine().find((r) => r.to_location.toLowerCase() === typed);
    $('rates-about').textContent = ABOUT[service.value];
    $('rates-place').hidden = Boolean(flat);
    $('rates-miss').hidden = Boolean(flat || rate || !typed || !rows.length);
    const areas = (!flat && rate?.areas_covered) || [];
    $('rates-areas').hidden = !areas.length;
    $('rates-areas').firstElementChild.textContent = `Areas covered (${areas.length})`;
    $('rates-areas').lastElementChild.replaceChildren(...areas.map((a) => { const li = document.createElement('li'); li.textContent = String(a).toLowerCase(); return li; }));
    const phone = !flat && rate?.contact_number;
    $('rates-contact').hidden = !phone;
    if (phone) { $('rates-contact').lastElementChild.textContent = phone; $('rates-contact').lastElementChild.href = `tel:${phone}`; }

    const some = mine().length > 0;
    to.disabled = !some;
    to.placeholder = some ? to.dataset.hint : 'No locations loaded yet…';

    const p = price(rate, kg.value);
    $('rates-result').hidden = !p;
    $('rates-ask').hidden = Boolean(rate);
    slip = null;
    if (!p) return;
    roll($('rates-total'), rs(p.total));
    $('rates-base').textContent = rs(p.base);
    $('rates-upto').textContent = `${p.baseKg} kg`;
    $('rates-extra-kg').textContent = p.extraKg;
    $('rates-per').textContent = `${rs(p.per)} (${MODE[rate.additional_kg_mode]})`;
    $('rates-extra').textContent = rs(p.extra);
    $('rates-how').hidden = Boolean(flat);
    if (!flat) $('rates-how').textContent = `Delivering to ${rate.to_location} as a ${service.selectedOptions[0].text.toLowerCase()}.`;
    slip = {
      meta: [['From', 'Chabahil, Kathmandu'], ...(flat ? [] : [['To', rate.to_location]]), ['Service', service.selectedOptions[0].text], ['Weight', `${Number(kg.value)} kg`]],
      lines: [[`Base rate, up to ${p.baseKg} kg`, rs(p.base)], ...(p.extraKg ? [[`Extra ${p.extraKg} kg x ${rs(p.per)}`, rs(p.extra)]] : [])],
      total: rs(p.total),
      notes: [],
    };
  };

  const find = (typed) => {
    const q = typed.trim().toLowerCase();
    const all = mine();
    const hit = all.filter((r) => !q || r.to_location.toLowerCase().includes(q) || (r.areas_covered || []).some((a) => String(a).toLowerCase().includes(q)));
    if (!hit.length) return `No matches for “${typed}”.`;
    // The place with that very name first, then names that start with it, then areas.
    const rank = (r) => { const n = r.to_location.toLowerCase(); return n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3; };
    if (q) hit.sort((a, b) => rank(a) - rank(b));
    const items = hit.slice(0, 200).map((r) => {
      const areas = r.areas_covered || [];
      return { value: r.to_location, text: r.to_location, side: rs(r.base_rate), small: areas.slice(0, 4).join(', ') + (areas.length > 4 ? '…' : '') };
    });
    return [{ items, after: hit.length >= 200 && all.length > 200 ? 'Showing first 200 — keep typing to narrow down.' : '' }];
  };
  const box = combo(to, $('rates-list'), find, (name) => { to.value = name; to.blur(); show(); });
  const open = () => rows.length && box.open(to.value);
  to.addEventListener('focus', open);
  to.addEventListener('open', open);
  to.addEventListener('click', () => $('rates-list').hidden && open());
  to.addEventListener('input', () => { show(); open(); });
  kg.addEventListener('input', show);
  service.addEventListener('change', () => { if (!FLAT[service.value]) to.value = ''; show(); });
  form.addEventListener('submit', (e) => e.preventDefault());

  printable($('rates-print'), () => slip);

  to.dataset.hint = to.placeholder;
  loadRates().then((data) => {
    if (!form.isConnected) return;
    rows = data;
    $('rates-count').textContent = `${rows.length.toLocaleString('en-US')} live rates loaded`;
    show();
  }).catch(() => { if (form.isConnected) $('rates-count').textContent = 'Using flat-rate defaults'; });
  show();
}
