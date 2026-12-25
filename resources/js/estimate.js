// "Print this estimate" on the price pages. The printer itself loads on the first tap.
export function printable(button, get) {
  if (!button) return;
  button.disabled = false; // until now a tap would have done nothing
  button.addEventListener('click', async () => {
    const what = get();
    if (!what) return;
    button.disabled = true;
    try {
      (await import('./printer.js')).open(what);
    } catch {
      window.print(); // the page itself still prints
    } finally {
      button.disabled = false;
    }
  });
}
