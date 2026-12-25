// Keeps the 3D within what the phone can draw. It lowers the resolution first, then the frame rate,
// and says so when only the still picture is left.
export function pacer(sharpest) {
  const own = Math.min(devicePixelRatio || 1, sharpest);
  let [least, last, spent, counted, warm] = [10.5, 0, 0, 0, 0]; // a 120 Hz screen gets 60 pictures a second
  return {
    sharp: own,
    /** Is it time for a new picture? Gives the seconds since the last one, or 0 for not yet. */
    turn(now) {
      const gap = last ? now - last : 16;
      if (gap < least) return 0;
      last = now;
      warm += 1;
      // The first second is still busy with loading, and a long gap is a hidden tab, not a slow phone.
      if (warm > 40 && gap < 1000) { spent += gap; counted += 1; }
      return gap / 1000;
    },
    /** After a rest, the clock starts again. */
    rest() { last = 0; },
    /** 'softer': draw at the new `sharp`. 'still': give up. Otherwise nothing to do. */
    verdict() {
      if (counted < 45) return '';
      const mean = spent / counted;
      [spent, counted] = [0, 0];
      if (mean > 24 && least < 20) {
        if (this.sharp > 1.25) { this.sharp = Math.max(1.2, this.sharp * 0.75); return 'softer'; }
        least = 28; // an even 30 looks calmer than an uneven 40
        return '';
      }
      if (mean > 45 && this.sharp > 0.8) { this.sharp = Math.max(0.8, this.sharp * 0.75); return 'softer'; }
      return mean > 140 ? 'still' : '';
    },
  };
}

/** Sends textures and shaders to the graphics chip a little at a time, before the scene is shown. */
export async function warmUp(renderer, set, gone) {
  const maps = new Set();
  set.scene.traverse((o) => { const m = o.material?.map; if (m) maps.add(m); });
  for (const m of maps) {
    if (gone()) return;
    renderer.initTexture(m);
    await new Promise(requestAnimationFrame);
  }
  if (!gone()) await renderer.compileAsync(set.scene, set.camera);
}
