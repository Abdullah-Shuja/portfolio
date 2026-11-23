import { DUST } from "./constants";

const MAX_DUST = 520; // most dust specks on screen
const AREA_PER_SPECK = 2600; // one speck for this many square pixels

// Soft specks that drift across the whole hero, behind the face.
export function makeDust(w, h) {
  const count = Math.min(MAX_DUST, Math.round((w * h) / AREA_PER_SPECK));
  return Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.1 + Math.random() * 0.4;
    return {
      x: Math.random() * w,
      y: Math.pow(Math.random(), 1.4) * h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      s: 1 + Math.random() * 2.2,
      ph: Math.random() * Math.PI * 2,
      sp: 0.6 + Math.random() * 1.8,
      sp2: 0.1 + Math.random() * 0.5,
      a: 0.2 + Math.random() * 0.5,
      c: `rgb(${DUST[(Math.random() * DUST.length) | 0]})`,
    };
  });
}
// Moves and draws the dust. `f` is the frame speed (1 = 60 fps).
export function drawDust(ctx, dust, t, f, w, h) {
  for (let i = 0; i < dust.length; i++) {
    const d = dust[i];
    const m = 0.35 + 1.5 * (0.5 + 0.5 * Math.sin(t * d.sp2 + d.ph));
    d.x += d.vx * m * f;
    d.y += d.vy * m * f;
    if (d.x < 0) d.x = w;
    else if (d.x > w) d.x = 0;
    if (d.y < 0) d.y = h;
    else if (d.y > h) d.y = 0;
    ctx.globalAlpha = d.a * (0.5 + 0.5 * Math.sin(t * d.sp + d.ph));
    ctx.fillStyle = d.c;
    ctx.fillRect(d.x, d.y, d.s, d.s);
  }
  ctx.globalAlpha = 1;
}