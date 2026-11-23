import {
  BENCH_FAST_MS,
  BENCH_OK_MS,
  MAX_PARTICLES,
  MEDIUM_PARTICLES,
  SLOW_PARTICLES,
} from "./constants";

const STORAGE_KEY = "portrait-speed-ms";
const TEST_RECTS = 4000;

// Draws a few thousand small squares and measures how long it takes.
function runSpeedTest() {
  const test = document.createElement("canvas");
  test.width = 600;
  test.height = 600;
  const ctx = test.getContext("2d");
  const start = performance.now();
  let sum = 0;
  for (let n = 0; n < TEST_RECTS; n++) {
    const x = (n * 37) % 590;
    const y = (n * 91) % 590;
    sum += Math.sin(x * 0.01) * Math.cos(y * 0.01);
    ctx.fillStyle = n % 24 < 12 ? "#d8d4c8" : "#9aa4d8";
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.getImageData(0, 0, 1, 1); // makes the browser finish drawing, so the time is real
  return performance.now() - start + (sum > 1e9 ? 1 : 0);
}

// Chooses how many particles this computer can handle. The result is kept for the session.
export function pickParticleCount() {
  let ms = NaN;
  try {
    ms = Number(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    // storage can be blocked, then the test simply runs again
  }
  if (!Number.isFinite(ms) || ms <= 0) {
    ms = runSpeedTest();
    try {
      sessionStorage.setItem(STORAGE_KEY, String(ms));
    } catch {
      // ignore
    }
  }

  const count = ms < BENCH_FAST_MS ? MAX_PARTICLES : ms < BENCH_OK_MS ? MEDIUM_PARTICLES : SLOW_PARTICLES;
//   console.info(`[portrait] speed test ${ms.toFixed(1)} ms, using ${count} particles`);               
  return count;
}