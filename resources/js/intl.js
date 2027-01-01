// The international price calculator, loaded only on /rates/international.
import { DELIVERY_TERMS, DOC_MAX_KG, INTL_META, MAX_WEIGHT_KG, SURCHARGES, ZONES, calcIntlRate } from './lib/internationalRates.js';
import { ECON_COUNTRIES, ECON_COUNTRY_GROUPS, ECON_MAX_KG, ECON_META, ECON_ROUTES, ECON_SLAB_MAX_KG, ECON_TERMS, calcEconomyRate } from './lib/economyRates.js';
import { combo } from './combo.js';
import { printable } from './estimate.js';

const npr = (n) => `NPR ${Math.round(n).toLocaleString('en-IN')}`;
const ROUTES = Object.keys(ECON_ROUTES).length;
const GROUPS = {
  economy: ECON_COUNTRY_GROUPS.map(({ group, countries }) => ({ group, names: Object.keys(countries).sort() })),
  express: Object.keys(ZONES).map((zone) => ({ group: `Zone ${zone}`, names: [...ZONES[zone]].sort() })),
};

export default function intl() {
  const $ = (id) => document.getElementById(id);
  const form = document.querySelector('#intl form');
  const [to, route, kg] = [$('intl-to'), $('intl-route'), $('intl-kg')];
  const chosen = { express: 'USA', economy: 'USA' };
  const level = () => form.elements.level.value;
  let slip = null; // what the printer prints: the sum on the screen

  const facts = (list) => $('intl-facts').replaceChildren(...list.map(([k, v]) => {
    const box = document.createElement('div');
    const [dt, dd] = [document.createElement('dt'), document.createElement('dd')];
    dt.textContent = k;
    dd.textContent = v;
    box.append(dt, dd);
    return box;
  }));

  const routes = () => {
    const codes = ECON_COUNTRIES[chosen.economy] ?? [];
    route.replaceChildren(...codes.map((code) => new Option(`${ECON_ROUTES[code].name} — ${ECON_ROUTES[code].covers}`, code)));
    $('intl-route-hint').textContent = codes.length > 1 ? `${codes.length} services available` : 'One service';
  };

  const show = () => {
    const eco = level() === 'economy';
    const country = chosen[level()];
    const kind = form.elements.kind.value;
    to.value = country;
    $('intl-kind').hidden = eco;
    $('intl-route-box').hidden = !eco;
    $('intl-about').textContent = eco
      ? `Economy network · ${Object.keys(ECON_COUNTRIES).length} countries · rates effective ${ECON_META.effectiveFrom}`
      : `DHL Express · 7 zones · rates effective ${INTL_META.effectiveFrom}`;
    $('intl-range').textContent = eco
      ? `One price per parcel to ${ECON_SLAB_MAX_KG} kg · per kg above · max ${ECON_MAX_KG} kg`
      : `Range: 0.5 – ${kind === 'Document' ? DOC_MAX_KG : MAX_WEIGHT_KG} kg`;
    for (const part of document.querySelectorAll('[data-level]')) part.hidden = part.dataset.level !== level();

    const r = eco ? calcEconomyRate(country, kg.value, route.value) : calcIntlRate(country, kg.value, kind);
    $('intl-what').textContent = `Kathmandu → ${country}`;
    $('intl-total').hidden = Boolean(r.error);
    if (!r.error) $('intl-total').textContent = npr(r.rate);
    const what = eco ? ECON_ROUTES[r.route]?.name : kind;
    const billed = r.mode === 'perkg' ? `billed ${r.billedKg} kg × ${npr(r.perKg)}/kg${eco ? '' : ` (${r.tier})`}` : `${parseFloat(kg.value)} kg (billed at ${r.slab} kg slab)`;
    const customs = npr(ECON_ROUTES[r.route]?.customsPerBox ?? ECON_TERMS.nepalCustomsPerBoxNpr);
    const extras = ECON_ROUTES[r.route]?.covers.includes('tax included') ? '' : ' Destination duty and tax, fuel and other surcharges are extra.';
    const better = r.better ? ` Booking it as ${r.better.kg} kg costs less: ${npr(r.better.rate)}.` : '';
    $('intl-how').textContent = r.error ?? [what, billed, eco
      ? `Nepal customs ${customs}/box and TIA ${npr(ECON_TERMS.tiaPerKgNpr)}/kg are charged on top.${extras}${better}`
      : `Zone ${r.zone}`].join(' · ');
    $('intl-print').hidden = Boolean(r.error);
    slip = r.error ? null : {
      meta: [['From', 'Kathmandu, Nepal'], ['To', country], ['Service', eco ? 'Economy' : `Express, ${kind.toLowerCase()}`], ...(eco ? [['Service type', what]] : []), ['Weight', `${parseFloat(kg.value)} kg`]],
      lines: [[r.mode === 'perkg' ? `${r.billedKg} kg x ${npr(r.perKg)}` : `Billed at the ${r.slab} kg slab`, npr(r.rate)]],
      total: npr(r.rate),
      notes: eco ? [`Charged on top: Nepal customs ${customs} a box and TIA ${npr(ECON_TERMS.tiaPerKgNpr)} a kg.${extras}`] : [`Above 10 kg, customs is ${npr(SURCHARGES.customsPerBoxAbove10kg)} a box on top.`],
    };
    facts(eco
      ? [['Chargeable weight', `L×B×H ÷ ${ECON_TERMS.volumetricDivisor.toLocaleString('en-IN')}`], ['Nepal customs', `${customs}/box`], ['TIA charge', `${npr(ECON_TERMS.tiaPerKgNpr)}/kg`]]
      : [['Delivery time', DELIVERY_TERMS.deliveryTime], ['Packing', 'Free'], ['Customs above 10 kg', `${npr(SURCHARGES.customsPerBoxAbove10kg)}/box`]]);
  };

  const find = (typed) => {
    const q = typed.trim().toLowerCase();
    const groups = GROUPS[level()]
      .map(({ group, names }) => ({ group, items: names.filter((n) => n.toLowerCase().includes(q)).map((n) => ({ value: n, text: n })) }))
      .filter((g) => g.items.length);
    return groups.length ? groups : `No destinations match “${typed}”.`;
  };
  const box = combo(to, $('intl-list'), find, (name) => {
    chosen[level()] = name;
    if (level() === 'economy') routes();
    to.blur();
    show();
  });
  const start = () => { to.placeholder = `Type to search — ${chosen[level()]}`; to.value = ''; box.open('', chosen[level()]); };
  to.addEventListener('focus', start);
  to.addEventListener('open', start);
  to.addEventListener('click', () => $('intl-list').hidden && start());
  to.addEventListener('input', () => box.open(to.value));
  to.addEventListener('blur', () => { to.placeholder = 'Type a country…'; to.value = chosen[level()]; });

  form.addEventListener('input', (e) => { if (e.target !== to) show(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  printable($('intl-print'), () => slip);
  $('intl-routes').textContent = `${ROUTES} services · NPR`;
  routes();
  show();
}
