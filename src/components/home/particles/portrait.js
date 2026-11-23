import { MIN_STEP, TRAVELER_RATIO } from "./constants";
import { SHADES, SHADE_LAST } from "./color";

const ALPHA_VISIBLE = 140; // pixels fainter than this become no particle
const ALPHA_EDGE = 20; // alpha used to find the edge of the portrait
const BOUNDS_SCAN_SIZE = 400; // the edge search runs on a small copy of the image

// Finds the area of the image that is not transparent (so empty margins are ignored).
export function findBounds(img) {
  const scale = Math.min(1, BOUNDS_SCAN_SIZE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

  let minX = canvas.width,
    minY = canvas.height,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] > ALPHA_EDGE) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const x = Math.max(0, Math.floor(minX / scale));
  const y = Math.max(0, Math.floor(minY / scale));
  return {
    x,
    y,
    w: Math.min(img.naturalWidth - x, Math.ceil((maxX - minX + 1) / scale)),
    h: Math.min(img.naturalHeight - y, Math.ceil((maxY - minY + 1) / scale)),
  };
}

// Turns pixels into particles. One particle per `step` pixels.
function sample(data, width, height, step, x0, y0, w, h) {
  const list = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < ALPHA_VISIBLE) continue;

      let l = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
      l = Math.min(1, Math.max(0, (l - 0.04) / 0.8));
      l = Math.pow(l, 0.85);
      if (l < 0.03) continue;

      const shadeIndex = Math.round(l * SHADE_LAST);
      const hx = x0 + x + step / 2;
      const hy = y0 + y + step / 2;
      list.push({
        hx,
        hy,
        x: hx + (Math.random() - 0.5) * w * 0.6,
        y: hy + h * (0.3 + Math.random() * 0.9),
        vx: 0,
        vy: 0,
        s: step * (0.6 + 0.45 * l),
        k: 0.03 + Math.random() * 0.035,
        ph: Math.random() * Math.PI * 2,
        sp: 1 + Math.random() * 2,
        amp: 0.25 + Math.random() * 0.45,
        trav: Math.random() < TRAVELER_RATIO,
        dx: (Math.random() - 0.5) * 1400,
        dy: -80 - Math.random() * 520,
        state: 2,
        until: Infinity,
        c: SHADES[shadeIndex],
        ci: shadeIndex,
      });
    }
  }
  return list;
}

// Draws the portrait at the right size and returns its particles and a face ellipse.
export function sampleParticles({ img, bbox, w, h, heightRatio, anchorX, maxParticles }) {
  const drawH = h * heightRatio;
  const drawW = drawH * (bbox.w / bbox.h);
  const x0 = w * anchorX - drawW / 2;
  const y0 = h - drawH;
  const face = { cx: x0 + drawW / 2, cy: y0 + drawH * 0.42, rx: drawW * 0.34, ry: drawH * 0.42 };

  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.round(drawW));
  off.height = Math.max(1, Math.round(drawH));
  const ctx = off.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, bbox.x, bbox.y, bbox.w, bbox.h, 0, 0, off.width, off.height);
  const data = ctx.getImageData(0, 0, off.width, off.height).data;

  // pick the smallest step that keeps the particle count under the limit
  const countAt = (step) => {
    let n = 0;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] >= ALPHA_VISIBLE) n++;
      }
    }
    return n;
  };
  let step = MIN_STEP;
  while (countAt(step) > maxParticles) step += 1;

  const particles = sample(data, off.width, off.height, step, x0, y0, w, h);
  particles.sort((a, b) => a.ci - b.ci); // same colour together, so drawing is faster
  return { particles, face };
}