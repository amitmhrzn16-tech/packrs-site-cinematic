// Tracking by mobile number on /track.
const $ = (id) => document.getElementById(id);

// Each status shows in the DMS's own words. These are for a step that has none, and say why a parcel at it isn't delivered yet.
const STEPS = {
  booked: ['Booked', 'The shop has booked it, and we haven’t picked it up yet.'],
  picked_up: ['Picked up', 'We have picked it up, and it still has to be sorted.'],
  at_office: ['At our office', 'It is being sorted before it goes out.'],
  on_the_way: ['On the way', 'It is still travelling to your area.'],
  at_branch: ['At the branch near you', 'It has reached your area and goes out for delivery next.'],
  with_rider: ['Ready for delivery', 'It goes out for delivery next. Please keep your phone on.'],
  out: ['Out for delivery', 'The rider has it now. Please keep your phone on.'],
  no_answer: ['We couldn’t reach you', 'We called and got no answer.'],
  postponed: ['Postponed', 'The delivery was moved to another day.'],
  address_change: ['Address change', 'The delivery address is being changed.'],
  cancelled: ['Cancelled', 'This delivery was cancelled.'],
  returning: ['Going back to the shop', 'Ask the shop if you still want it.'],
  delivered: ['Delivered', ''],
  with_us: ['With Packrs', 'We have it, and it isn’t out for delivery yet.'],
};
const WHY = {
  no_answer: 'We called and got no answer.',
  phone_off: 'The phone was switched off.',
  wrong_number: 'The phone number didn’t work. Please ask the shop to correct it.',
  address: 'The address has to be corrected.',
  shop_hold: 'The shop asked us to hold it.',
  away: 'Nobody was there to receive it.',
  road: 'The road was blocked.',
  on_hold: 'It was put on hold.',
  by_shop: 'The shop cancelled it.',
  by_customer: 'The customer cancelled it.',
};
// What the courier we pass far parcels to knows, while our own status stays In Transit.
const PARTNER = {
  on_the_way: 'Our partner courier is bringing it to your area.',
  at_branch: 'Our partner courier has it at the branch near you.',
  out: 'Our partner courier has it out for delivery. Please keep your phone on.',
  returning: 'Our partner courier is sending it back to the shop.',
  delivered: 'Our partner courier says it has been delivered.',
};
const CALL = ['no_answer', 'postponed', 'address_change', 'cancelled'];
const OVER = ['delivered', 'cancelled', 'returning'];

/** "2026-12-25" as "25 Dec", with no clock involved. */
const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
/** "2026-12-25T13:10", already Nepal's clock, as "25 Dec, 1:10 PM"; a day alone stays a day. */
const moment = (at) => {
  const [, h, m] = at.match(/T(\d\d):(\d\d)/) || [];
  return day(at.slice(0, 10)) + (h ? `, ${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}` : '');
};
const time = (iso) => new Date(iso).toLocaleString('en-US', { timeZone: 'Asia/Kathmandu', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text; // never HTML: a shop's name is somebody else's text
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}

const called = ({ status, step }) => status || (STEPS[step] || STEPS.with_us)[0];

/** "ILAM BAZAR", as Nepal Can Move writes it, as "Ilam Bazar". */
const place = (name) => name.toLowerCase().replace(/(^|[\s(-])\p{L}/gu, (c) => c.toUpperCase());

/** Outside the valley Nepal Can Move carries it: its own number for the parcel, its status there, and the branch to call. */
function ncm(li, p) {
  if (!p.ncm_id) return;
  const box = add(li, 'dl', '', 'ncm');
  const row = (name, value) => { const r = add(box, 'div'); add(r, 'dt', name); return add(r, 'dd', value); };
  row('NCM parcel ID', p.ncm_id);
  if (p.ncm_status) row('NCM status', p.ncm_on ? `${p.ncm_status}, ${day(p.ncm_on)}` : p.ncm_status);
  if (!p.ncm_branch) return;
  const at = row('NCM branch', place(p.ncm_branch));
  if (!p.ncm_phone) return;
  at.append(', ');
  add(at, 'a', p.ncm_phone, 'link').href = `tel:+977${p.ncm_phone.replace(/\D/g, '').slice(-10)}`;
}

/** The reason in our words, and the new day when there is one. */
const reason = ({ why, until }) => [WHY[why], until && `Moved to ${day(until)}.`].filter(Boolean).join(' ');

function journey(li, steps) {
  const way = add(li, 'ol', '', 'way');
  for (const s of steps) {
    const at = add(way, 'li');
    add(at, 'strong', called(s));
    if (s.at) add(at, 'time', moment(s.at));
    const note = reason(s);
    if (note) add(at, 'span', note);
  }
}

function show(answer, { parcels, read_at: readAt }) {
  if (!parcels.length) return answer.append($('track-none').content.cloneNode(true));
  const list = add(answer, 'ul', '', 'parcels');
  for (const p of parcels) {
    const title = called(p);
    const now = p.partner || p.step;
    const more = PARTNER[p.partner] ?? (STEPS[p.step] || STEPS.with_us)[1];
    const li = add(list, 'li');
    li.dataset.step = now;
    add(li, 'b', p.since ? `${title}, ${day(p.since)}` : title);
    add(li, 'span', [`From ${p.shop}`, p.booked_on && `booked ${day(p.booked_on)}`].filter(Boolean).join(', '), 'from');
    const text = p.until && !p.why ? `The delivery was moved to ${day(p.until)}.` : reason(p) || more;
    if (text) {
      const line = add(li, 'p', '', 'why');
      if (!OVER.includes(now)) add(line, 'strong', 'Why it isn’t delivered yet: ');
      line.append(text);
    }
    ncm(li, p);
    if (CALL.includes(p.step)) li.append($('track-call').content.cloneNode(true));
    if (p.journey?.length) journey(li, p.journey);
  }
  if (readAt) add(answer, 'p', `Updated ${time(readAt)}. New steps can take about an hour to show.`, 'small');
}

export function track() {
  const box = $('track');
  if (!box) return;
  const form = box.querySelector('form');
  const button = form.querySelector('button');
  const answer = $('track-answer');
  button.disabled = false; // until now a tap would have sent nothing
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    button.textContent = 'Looking…';
    answer.replaceChildren();
    try {
      const res = await fetch('/api/v1/track/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ phone: form.elements.phone.value }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok) show(answer, j);
      else if (res.status === 422) add(answer, 'p', j.message);
      else if (res.status === 429) add(answer, 'p', 'That was a lot of tries. Please wait a minute and try again.');
      else throw new Error();
    } catch {
      add(answer, 'p', 'We can’t look up parcels right now. Please try again soon. ').append($('track-call').content.cloneNode(true));
    } finally {
      button.disabled = false;
      button.textContent = 'Find my parcel';
      answer.focus({ preventScroll: true });
      answer.scrollIntoView({ block: 'nearest' });
    }
  });
}
