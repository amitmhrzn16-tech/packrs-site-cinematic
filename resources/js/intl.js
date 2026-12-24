// The international price calculator, loaded only on /rates/international.
import { ZONES, MAX_WEIGHT_KG, calcIntlRate } from './lib/internationalRates.js';
import { ECON_COUNTRIES, ECON_MAX_KG, ECON_ROUTES, calcEconomyRate } from './lib/economyRates.js';

const npr = (n) => `Rs ${Math.round(n).toLocaleString('en-IN')}`;
const EXPRESS = Object.values(ZONES).flat().sort();
const ECONOMY = Object.keys(ECON_COUNTRIES).sort();

const options = (select, values, chosen) => {
  select.replaceChildren(...values.map(([value, text]) => new Option(text, value, false, value === chosen)));
};

export default function intl() {
  const form = document.querySelector('#intl form');
  const $ = (id) => document.getElementById(id);
  const [to, route, kg] = [$('intl-to'), $('intl-route'), $('intl-kg')];
  const economy = () => form.elements.level.value === 'economy';

  const countries = () => {
    const list = economy() ? ECONOMY : EXPRESS;
    options(to, list.map((c) => [c, c]), list.includes(to.value) ? to.value : 'USA');
  };
  const routes = () => options(route, (ECON_COUNTRIES[to.value] ?? []).map((code) => [code, ECON_ROUTES[code].name]));

  const show = () => {
    const eco = economy();
    $('intl-kind').hidden = eco;
    $('intl-route-box').hidden = !eco;
    kg.max = eco ? ECON_MAX_KG : MAX_WEIGHT_KG;
    $('intl-what').textContent = `Kathmandu to ${to.value}`;
    const r = eco ? calcEconomyRate(to.value, kg.value, route.value) : calcIntlRate(to.value, kg.value, form.elements.kind.value);
    $('intl-total').textContent = r.error ? 'Rs …' : npr(r.rate);
    $('intl-how').textContent = r.error ?? [
      r.mode === 'perkg' ? `${r.billedKg} kg × ${npr(r.perKg)} per kg.` : `Priced as ${r.slab} kg.`,
      eco ? 'Nepal customs (Rs 1,500 per box) and TIA (Rs 12 per kg) come on top.' : 'Takes 3 to 5 working days.',
    ].join(' ');
  };

  form.addEventListener('input', (e) => {
    if (e.target.name === 'level') countries();
    if (e.target.name === 'level' || e.target === to) routes();
    show();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  countries();
  routes();
  show();
}
