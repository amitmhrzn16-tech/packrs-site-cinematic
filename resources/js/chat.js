// The chat in the corner. Marketing's Lead agent writes the answers, and this only shows them.
// Everything is set as text, never as HTML. The talk stays in this tab and goes on from page to page.
import '../css/chat.css';

const WORDS = {
  en: {
    name: 'Packrs assistant', about: 'AI, with real people behind it', shut: 'Close the chat', field: 'Your message', send: 'Send', note: 'Our team can read this chat.',
    hello: "Namaste! 🙋 I answer faster than a rider on Ring Road.\nWhat can I do for you?", taps: ['Show me rates', 'I have an online shop', 'Where is my parcel?'],
    person: 'Our team has your message.', rest: 'The chat rests just now. Call us on {phone}.', fast: 'That was quick! Please wait a minute, then write again.',
  },
  ne: {
    name: 'Packrs सहायक', about: 'AI, पछाडि हाम्रै टोली', shut: 'च्याट बन्द गर्नुहोस्', field: 'तपाईंको सन्देश', send: 'पठाउनुहोस्', note: 'यो च्याट हाम्रो टोलीले पढ्न सक्छ।',
    hello: 'Namaste hajur! 🙋 Ring Road ko rider bhanda chhito reply dinchu.\nK help garum?', taps: ['Rate kati ho?', 'Mero online pasal cha', 'Mero parcel kaha cha?'],
    person: 'तपाईंको सन्देश हाम्रो टोलीकहाँ पुग्यो।', rest: 'च्याट अहिले बन्द छ। {phone} मा फोन गर्नुहोस्।', fast: 'एक मिनेट पर्खेर फेरि लेख्नुहोस्।',
  },
};

const el = (tag, attrs = {}, ...kids) => {
  const x = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === 'class' ? (x.className = v) : x.setAttribute(k, v);
  x.append(...kids);
  return x;
};
const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* storage is off: the talk lasts as long as the page */ } },
};
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

export default function chat(button, focus = true) {
  const w = WORDS[button.dataset.lang] ?? WORDS.en;
  const visitor = store.get('chat-id') ?? newId();
  store.set('chat-id', visitor);
  let talk = [];
  try { talk = JSON.parse(store.get('chat-talk') ?? '[]'); } catch { /* not ours: start anew */ }
  if (!Array.isArray(talk) || talk.length === 0) talk = [{ by: 'us', text: w.hello, taps: w.taps }];

  const shut = el('button', { type: 'button', class: 'shut', 'aria-label': w.shut }, '×');
  const said = el('div', { class: 'said', role: 'log', 'aria-live': 'polite', tabindex: '0', 'aria-label': w.name });
  const field = el('input', { type: 'text', maxlength: '500', 'aria-label': w.field, placeholder: w.field, autocomplete: 'off', enterkeyhint: 'send' });
  const send = el('button', { type: 'submit' }, w.send);
  const form = el('form', {}, el('div', {}, field, send), el('small', {}, w.note));
  const box = el('section', { class: 'chat', role: 'dialog', 'aria-label': w.name, hidden: '' }, el('header', {}, el('div', {}, el('b', {}, w.name), el('small', {}, w.about)), shut), said, form);
  document.body.append(box);

  let busy = false;
  const bubble = (m) => el('p', { class: m.by }, m.text);
  const keep = () => store.set('chat-talk', JSON.stringify(talk.slice(-60)));
  const down = () => { said.scrollTop = said.scrollHeight; };
  const taps = (list = []) => {
    said.querySelector('.taps')?.remove();
    if (!list.length) return;
    said.append(el('div', { class: 'taps' }, ...list.map((t) => {
      const b = el('button', { type: 'button' }, t);
      b.addEventListener('click', () => say(t));
      return b;
    })));
  };
  const add = (m) => { talk.push(m); keep(); said.querySelector('.taps')?.remove(); said.append(bubble(m)); taps(m.taps); down(); };
  const phone = (t) => t.replace('{phone}', button.dataset.phoneText || button.dataset.phone || '');

  async function say(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = send.disabled = true;
    field.value = '';
    add({ by: 'you', text });
    const wait = el('p', { class: 'us wait', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'));
    said.append(wait);
    down();
    try {
      const res = await fetch('/api/v1/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ visitor, text, page: location.pathname }) });
      wait.remove();
      if (res.status === 429) return add({ by: 'note', text: w.fast });
      if (!res.ok) throw new Error(res.status);
      const a = await res.json();
      if (a.reply) add({ by: 'us', text: a.reply, taps: a.taps });
      else if (a.stage === 'person' && talk.at(-2)?.text !== w.person) add({ by: 'note', text: w.person });
      else taps(a.taps);
    } catch {
      wait.remove();
      add({ by: 'note', text: phone(w.rest) });
    } finally {
      busy = send.disabled = false;
      if (box.contains(document.activeElement) || document.activeElement === document.body) field.focus({ preventScroll: true });
    }
  }

  const show = (open, move = true) => {
    box.hidden = !open;
    button.hidden = open;
    store.set('chat-open', open ? '1' : '0');
    if (open) { down(); if (move) field.focus({ preventScroll: true }); } else button.focus({ preventScroll: true });
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); say(field.value); });
  shut.addEventListener('click', () => show(false));
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') show(false); });
  button.addEventListener('click', () => show(true));
  said.append(...talk.map(bubble));
  taps(talk.at(-1).taps);
  show(true, focus);
}
