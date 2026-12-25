// The front page's scenes follow each other in one place: a picture of each scene lies under the canvas, and this
// fades them and the sky by how far the reader is. The 3D (ride.js) uses the same numbers for its canvas.
const SKIES = [['#7ccbe9', '#d9f0f7'], ['#ffb050', '#ffe0ae'], ['#ffd91a', '#ffe768'], ['#14234a', '#1b2f62'], ['#0b1c3f', '#24417c']];
const LAST = SKIES.length - 1;
const ramp = (n, a, b) => Math.min(1, Math.max(0, (n - a) / (b - a)));
const mix = (a, b, n) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - n) + parseInt(b.slice(i, i + 2), 16) * n)).join(' ')})`;

/** u: how far the reader is, 0 to 4.4. at: the scene that rules there. shade: how much of it still shows. */
export function place(u) {
  const at = Math.min(LAST, Math.max(0, Math.floor(u + 0.45)));
  const turn = u - at + 0.45; // 0 as this scene takes over, 1 as the next one does
  return { at, shade: at < LAST ? 1 - ramp(turn, 0.82, 1) : 1, next: at < LAST ? ramp(turn, 0.76, 0.96) : 0 };
}

/** covered: the canvas hides the ruling scene's picture completely. */
export function blend(stage, pics, u, covered) {
  const { at, shade, next } = place(u);
  pics.forEach((p, k) => {
    const near = Math.abs(k - u) < 1.4; // a picture far away isn't fetched yet
    const show = k === at ? (covered ? 0 : shade) : k === at + 1 ? next : 0;
    p.style.display = near || show ? '' : 'none';
    p.style.opacity = show.toFixed(3);
  });
  const [a, b] = [SKIES[at], SKIES[Math.min(LAST, at + 1)]];
  const n = 1 - shade;
  stage.style.setProperty('--sky', mix(a[0], b[0], n));
  stage.style.setProperty('--low', mix(a[1], b[1], n));
}
