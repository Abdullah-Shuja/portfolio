// Brightness (0 to 1) -> a blue-to-cream shade.
// Only a few shades exist, so the canvas can draw particles of one colour in a batch.

export const SHADE_LAST = 23; // shades are numbered 0 to 23

const shade = (l) => {
  const q = Math.round(l * SHADE_LAST) / SHADE_LAST;
  const r = 38 + (243 - 38) * q;
  const g = 52 + (239 - 52) * q;
  const b = 98 + (230 - 98) * q;
  return `rgb(${r | 0},${g | 0},${b | 0})`;
};

export const SHADES = Array.from({ length: SHADE_LAST + 1 }, (_, i) => shade(i / SHADE_LAST));