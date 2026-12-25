// Tracking by mobile number on /track.
const $ = (id) => document.getElementById(id);

const STEPS = {
  booked: ['Booked', 'Waiting to be picked up from the shop.'],
  picked_up: ['Picked up', 'We have it from the shop.'],
  at_office: ['At our office', 'It is being sorted.'],
  on_the_way: ['On the way', 'It is moving towards you.'],
  with_rider: ['Ready for delivery', 'It goes out for delivery next. Please keep your phone on.'],
  no_answer: ['We couldn’t reach you', 'We called and got no answer. Please call us to set a time.'],
  postponed: ['Postponed', 'The delivery was moved to another day.'],
  address_change: ['Address change', 'The delivery address is being changed.'],
  cancelled: ['Cancelled', 'This delivery was cancelled.'],
  returning: ['Going back to the shop', 'Ask the shop if you still want it.'],
  delivered: ['Delivered', ''],
  with_us: ['With Packrs', 'We have the parcel.'],
};
const CALL = ['no_answer', 'postponed', 'cancelled'];

/** "2026-12-25" as "25 Dec", with no clock involved. */
const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const time = (iso) => new Date(iso).toLocaleString('en-US', { timeZone: 'Asia/Kathmandu', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text; // never HTML: a shop's name is somebody else's text
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}

function show(answer, { parcels, read_at: readAt }) {
  if (!parcels.length) return answer.append($('track-none').content.cloneNode(true));
  const list = add(answer, 'ul', '', 'parcels');
  for (const p of parcels) {
    const [title, more] = STEPS[p.step] || STEPS.with_us;
    const li = add(list, 'li');
    li.dataset.step = p.step;
    add(li, 'b', p.since ? `${title}, ${day(p.since)}` : title);
    if (more) add(li, 'span', more);
    add(li, 'span', [`From ${p.shop}`, p.booked_on && `booked ${day(p.booked_on)}`].filter(Boolean).join(', '), 'from');
    if (CALL.includes(p.step)) li.append($('track-call').content.cloneNode(true));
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
