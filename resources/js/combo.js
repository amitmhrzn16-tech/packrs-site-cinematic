// A text box with a list under it: type to search, tap or press Enter to choose.
/**
 * find(typed) gives groups: [{ group, items: [{ value, text, small, side }] }], or a sentence when there is nothing.
 * pick(value) runs when one is chosen.
 */
export function combo(input, list, find, pick) {
  let shown = [];
  let at = 0;

  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const mark = (i, jump = true) => {
    at = Math.max(0, Math.min(shown.length - 1, i));
    shown.forEach(({ el }, n) => el.setAttribute('aria-selected', n === at));
    if (!shown[at]) return;
    input.setAttribute('aria-activedescendant', shown[at].el.id);
    if (jump) shown[at].el.scrollIntoView({ block: 'nearest' });
  };
  const open = (typed, start) => {
    const found = find(typed);
    shown = [];
    list.replaceChildren();
    const words = (text, name) => { const el = document.createElement('p'); el.className = name; el.textContent = text; return el; };
    if (typeof found === 'string') list.append(words(found, 'none'));
    else {
      for (const { group, items, after } of found) {
        if (group) list.append(words(group, 'group'));
        for (const item of items) {
          const el = document.createElement('div');
          el.id = `${list.id}-${shown.length}`;
          el.setAttribute('role', 'option');
          const name = document.createElement('span');
          name.textContent = item.text;
          if (item.small) { const small = document.createElement('small'); small.textContent = item.small; name.append(small); }
          el.append(name);
          if (item.side) { const side = document.createElement('b'); side.className = 'num'; side.textContent = item.side; el.append(side); }
          el.addEventListener('click', () => choose(item.value));
          list.append(el);
          shown.push({ el, value: item.value });
        }
        if (after) list.append(words(after, 'none'));
      }
    }
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    mark(Math.max(0, shown.findIndex((s) => s.value === start)));
  };
  const choose = (value) => { close(); pick(value); };

  list.addEventListener('mousedown', (e) => e.preventDefault()); // keeps the box focused until the tap lands
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) input.dispatchEvent(new Event('open')); else mark(at + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); if (shown[at]) choose(shown[at].value); }
    else if (e.key === 'Escape') close();
  });
  return { open, close };
}
