// Tuning values for the particle portrait. Change numbers here, not in the engine.

// How many face particles to use. The engine picks one of these after a quick speed test.
export const MAX_PARTICLES = 14000; // fast computers
export const MEDIUM_PARTICLES = 9000; // average computers
export const SLOW_PARTICLES = 6000; // slow computers
export const MOBILE_PARTICLES = 7000; // touch devices never use more than this

// Speed test limits in milliseconds (smaller time = faster computer)
export const BENCH_FAST_MS = 6;
export const BENCH_OK_MS = 12;

export const MIN_STEP = 3; // smallest pixel gap between sampled particles

export const RADIUS = 110; // how far the mouse pushes particles
export const TRAVELER_RATIO = 0.12; // share of face particles that wander the page

export const DUST = ["243,239,230", "224,184,92", "130,150,230"]; // background dust colours (rgb)

export const ROAM_TIME = 12; // seconds the signature wanders before it comes back
export const SNAKE_RADIUS = 80; // how far the signature pushes face particles