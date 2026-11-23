import { RADIUS, SNAKE_RADIUS } from "./constants";

const MOUSE_PUSH = 9; // strength of the mouse push
const SIGNATURE_PUSH = 11; // strength of the signature push

// A particle is always in one of three states:
//   0 = at home (on the face), 1 = roaming the page, 2 = flying (back) home

// Sends a particle flying home along a curve.
export function launch(p, startTime, duration) {
  p.state = 2;
  p.sx = p.x;
  p.sy = p.y;
  const dx = p.hx - p.sx;
  const dy = p.hy - p.sy;
  const len = Math.hypot(dx, dy) || 1;
  const bend = (Math.random() - 0.5) * 0.5 * len;
  p.cx = (p.sx + p.hx) / 2 - (dy / len) * bend;
  p.cy = (p.sy + p.hy) / 2 + (dx / len) * bend;
  p.t0 = startTime;
  p.dur = duration;
  p.ez = (Math.random() * 3) | 0; // which easing this particle uses
}

function ease(kind, u) {
  if (kind === 0) return 1 - Math.pow(1 - u, 3);
  if (kind === 1) return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return 1 - Math.pow(1 - u, 4);
}

// Moves one particle one frame forward.
// `frame` holds: t, dt, f, damp, scat, w, h, mouse, reps, plus the shared sine/cosine values
// (sin08, cos08, sin05, cos05, sin07, cos07) and the box around the signature (repsOn, rx0...).
// Each particle carries sph, cph, sq, cq, s13, c13: its own sine/cosine, worked out once.
export function updateParticle(p, frame) {
  const { t } = frame;

  if (p.state === 2) {
    // flying home
    const u = (t - p.t0) / p.dur;
    if (u >= 1) {
      p.state = 0;
      p.x = p.hx;
      p.y = p.hy;
      p.vx = 0;
      p.vy = 0;
      p.until = p.trav ? t + 3 + Math.random() * 9 : Infinity;
    } else if (u > 0) {
      const e = ease(p.ez, u);
      const iu = 1 - e;
      p.x = iu * iu * p.sx + 2 * iu * e * p.cx + e * e * p.hx;
      p.y = iu * iu * p.sy + 2 * iu * e * p.cy + e * e * p.hy;
    }
    return;
  }

  if (p.state === 1) {
    // roaming the page
    const { dt, w, h } = frame;
    const m = 0.3 + 1.4 * (0.5 + 0.5 * Math.sin(t * p.sp2 + p.ph));
    p.ang += Math.sin(t * 0.6 + p.ph) * 0.6 * dt;
    p.x += Math.cos(p.ang) * p.rs * m * dt;
    p.y += Math.sin(p.ang) * p.rs * m * dt;
    if (p.x < 0) {
      p.x = 0;
      p.ang = Math.PI - p.ang;
    } else if (p.x > w) {
      p.x = w;
      p.ang = Math.PI - p.ang;
    }
    if (p.y < 0) {
      p.y = 0;
      p.ang = -p.ang;
    } else if (p.y > h) {
      p.y = h;
      p.ang = -p.ang;
    }
    if (t > p.until) launch(p, t, 0.9 + Math.random() * Math.random() * 6.5);
    return;
  }

  if (t > p.until) {
    // a traveler leaves home
    p.state = 1;
    p.ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
    p.rs = 10 + Math.random() * 60;
    p.sp2 = 0.15 + Math.random() * 0.5;
    p.until = t + 3 + Math.random() * 8;
    return;
  }

  // at home: gentle float, springs back after being pushed
  const { f, damp, scat, mouse, reps } = frame;
  // sin(a + b) = sin(a)cos(b) + cos(a)sin(b): the frame supplies sin(a), cos(a), the particle sin(b), cos(b)
  const floatX = frame.sin08 * p.cph + frame.cos08 * p.sph;
  const driftX = frame.sin05 * p.cq + frame.cos05 * p.sq;
  const floatY = frame.cos07 * p.c13 - frame.sin07 * p.s13;
  const tx = p.hx + p.dx * scat + floatX * p.amp + driftX * 0.8;
  const ty = p.hy + p.dy * scat + floatY * p.amp;

  const mx = p.x - mouse.x;
  const my = p.y - mouse.y;
  const md2 = mx * mx + my * my;
  if (md2 < RADIUS * RADIUS) {
    const d = Math.sqrt(md2) || 1;
    const fo = 1 - d / RADIUS;
    const push = fo * fo * MOUSE_PUSH * f;
    p.vx += (mx / d) * push;
    p.vy += (my / d) * push;
  }

  // the signature pushes particles away as it passes (only particles inside its box are checked)
  if (frame.repsOn && p.x > frame.rx0 && p.x < frame.rx1 && p.y > frame.ry0 && p.y < frame.ry1) {
    for (let j = 0; j < reps.length; j++) {
      const rp = reps[j];
      const rx = p.x - rp.x;
      const ry = p.y - rp.y;
      if (rx > SNAKE_RADIUS || rx < -SNAKE_RADIUS || ry > SNAKE_RADIUS || ry < -SNAKE_RADIUS) continue;
      const rd2 = rx * rx + ry * ry;
      if (rd2 < SNAKE_RADIUS * SNAKE_RADIUS) {
        const rd = Math.sqrt(rd2) || 1;
        const fo = 1 - rd / SNAKE_RADIUS;
        const push = fo * fo * SIGNATURE_PUSH * f;
        p.vx += (rx / rd) * push;
        p.vy += (ry / rd) * push;
      }
    }
  }

  p.vx += (tx - p.x) * p.k * f;
  p.vy += (ty - p.y) * p.k * f;
  p.vx *= damp;
  p.vy *= damp;
  p.x += p.vx * f;
  p.y += p.vy * f;
}