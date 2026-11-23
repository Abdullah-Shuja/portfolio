import { ROAM_TIME } from "./constants";
import { wrapPi } from "./math";

const LINE_COLOR = "rgba(243,239,230,0.6)";
const HEAD_COLOR = "rgb(224,184,92)";
const HEAD_RADIUS = 2.6;
const EDGE_MARGIN = 20; // how close to the page edge the head may go
const ARRIVE_DISTANCE = 18; // how close counts as "arrived at the start"
const RETURN_TIMEOUT = 8; // seconds, then the head stops searching for the start
const WRITE_SPEED = 150; // pixels per second while writing (bigger = slower write)
const WRITE_MIN_TIME = 2.6; // seconds
const WRITE_MAX_TIME = 4.5; // seconds
const JOIN_TIME = 0.9; // seconds the head takes to settle onto the signature path
const PUSH_FRACTIONS = [0.8, 0.6, 0.4, 0.2]; // body points that push face particles (plus the head)

// A random spot on the left or right half of the page, away from the face.
function pickWaypoint(side, w, h, face) {
  for (let i = 0; i < 10; i++) {
    const x =
      side > 0 ? w * 0.5 + Math.random() * (w * 0.5 - 40) : 40 + Math.random() * (w * 0.5 - 40);
    const y = 40 + Math.random() * (h - 80);
    if (!face || ((x - face.cx) / face.rx) ** 2 + ((y - face.cy) / face.ry) ** 2 > 1.4) {
      return { x, y };
    }
  }
  return { x: side > 0 ? w - 60 : 60, y: 60 };
}

function strokeLine(ctx, points, lineWidth) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
}

// The signature as a living line: it leaves its place, wanders the page,
// comes back, writes itself again along its own path and stays.
// `getSpace` returns the current { w, h, face } of the canvas.
export function createSignature(getSpace) {
  let snake = null; // while it moves
  let finished = null; // once it has written itself
  const reps = []; // points that push face particles away
  const pathPoint = { x: 0, y: 0 };

  // Starts the movement from the signature points (screen coordinates).
  const start = (points, lineWidth, origin) => {
    const home = points.map((q) => ({ x: q.x - origin.left, y: q.y - origin.top }));
    const n = home.length;
    const pathDistance = [0]; // distance from the start of the signature to each point
    const restLength = []; // original gap between neighbouring points
    for (let i = 1; i < n; i++) {
      const gap = Math.hypot(home[i].x - home[i - 1].x, home[i].y - home[i - 1].y);
      restLength.push(gap);
      pathDistance.push(pathDistance[i - 1] + gap);
    }
    const tip = home[n - 1];
    const before = home[n - 3];
    snake = {
      home,
      pathDistance,
      pathLength: pathDistance[n - 1],
      restLength,
      pts: home.map((q) => ({ x: q.x, y: q.y })),
      lineWidth: Math.max(1, lineWidth),
      angle: Math.atan2(tip.y - before.y, tip.x - before.x), // leaves the way its tail was heading
      waypoint: null,
      side: -1,
      phase: "roam",
      roamStart: performance.now() / 1000,
      returnStart: 0,
      writeStart: 0,
      headStart: null,
    };
  };

  // Point on the signature path at a given distance from its start.
  const pointOnPath = (S, distance) => {
    const count = S.home.length;
    let k = 1;
    while (k < count - 1 && S.pathDistance[k] < distance) k++;
    const segLength = S.pathDistance[k] - S.pathDistance[k - 1] || 1;
    const frac = Math.min(1, Math.max(0, (distance - S.pathDistance[k - 1]) / segLength));
    pathPoint.x = S.home[k - 1].x + (S.home[k].x - S.home[k - 1].x) * frac;
    pathPoint.y = S.home[k - 1].y + (S.home[k].y - S.home[k - 1].y) * frac;
  };

  // The body follows the head, so the line takes the shape of the path.
  const followBody = (S) => {
    const n = S.pts.length;
    for (let i = n - 2; i >= 0; i--) {
      const a = S.pts[i];
      const b = S.pts[i + 1];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      a.x = b.x + (dx / d) * S.restLength[i];
      a.y = b.y + (dy / d) * S.restLength[i];
    }
    reps.push(S.pts[n - 1]);
    for (const f of PUSH_FRACTIONS) reps.push(S.pts[Math.floor(n * f)]);
  };

  // The head bounces off the page edges and off the face.
  const bounce = (S, head, w, h, face) => {
    if (head.x < EDGE_MARGIN) {
      head.x = EDGE_MARGIN;
      S.angle = Math.PI - S.angle;
    } else if (head.x > w - EDGE_MARGIN) {
      head.x = w - EDGE_MARGIN;
      S.angle = Math.PI - S.angle;
    }
    if (head.y < EDGE_MARGIN) {
      head.y = EDGE_MARGIN;
      S.angle = -S.angle;
    } else if (head.y > h - EDGE_MARGIN) {
      head.y = h - EDGE_MARGIN;
      S.angle = -S.angle;
    }
    if (!face) return;
    const ex = (head.x - face.cx) / face.rx;
    const ey = (head.y - face.cy) / face.ry;
    const d2 = ex * ex + ey * ey;
    if (d2 >= 1) return;
    const k = 1.03 / (Math.sqrt(d2) || 0.001);
    head.x = face.cx + (head.x - face.cx) * k;
    head.y = face.cy + (head.y - face.cy) * k;
    let nx = ex / face.rx;
    let ny = ey / face.ry;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl;
    ny /= nl;
    const vx = Math.cos(S.angle);
    const vy = Math.sin(S.angle);
    const dot = vx * nx + vy * ny;
    if (dot < 0) {
      S.angle = Math.atan2(vy - 2 * dot * ny, vx - 2 * dot * nx) + (Math.random() - 0.5) * 0.4;
      S.waypoint = pickWaypoint(S.side, w, h, face);
    }
  };

  // Moves everything one frame forward. Fills `reps` for the particle loop.
  const step = (t, dt) => {
    reps.length = 0;
    const S = snake;
    if (!S) return;
    const { w, h, face } = getSpace();
    const n = S.pts.length;
    const head = S.pts[n - 1];
    const roamTime = t - S.roamStart;

    if (S.phase === "roam" || S.phase === "return") {
      let speed;
      if (S.phase === "roam") {
        const ramp = Math.min(1, roamTime / 1.2);
        speed =
          (80 +
            200 *
              (0.5 + 0.5 * Math.sin(roamTime * 0.7 + 1)) *
              (0.55 + 0.45 * Math.sin(roamTime * 0.23 + 0.5))) *
          (0.25 + 0.75 * ramp);
        // the head goes to a spot on one half of the page, then the other, and so on
        if (!S.waypoint || Math.hypot(S.waypoint.x - head.x, S.waypoint.y - head.y) < 70) {
          S.side = -S.side;
          S.waypoint = pickWaypoint(S.side, w, h, face);
        }
        const want = Math.atan2(S.waypoint.y - head.y, S.waypoint.x - head.x);
        S.angle += wrapPi(want + Math.sin(roamTime * 0.9) * 0.6 - S.angle) * 1.6 * dt;
      } else {
        // the head flies to the START of the signature, then writes it
        const target = S.home[0];
        const dx = target.x - head.x;
        const dy = target.y - head.y;
        const diff = wrapPi(Math.atan2(dy, dx) - S.angle);
        const maxTurn = 3.4 * dt;
        S.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));
        speed = 160 + 120 * Math.min(1, (t - S.returnStart) / 3);
        if (Math.hypot(dx, dy) < ARRIVE_DISTANCE || t - S.returnStart > RETURN_TIMEOUT) {
          S.phase = "write";
          S.writeStart = t;
          S.headStart = { x: head.x, y: head.y };
          return;
        }
      }

      head.x += Math.cos(S.angle) * speed * dt;
      head.y += Math.sin(S.angle) * speed * dt;

      if (S.phase === "roam") {
        bounce(S, head, w, h, face);
        if (roamTime > ROAM_TIME) {
          S.phase = "return";
          S.returnStart = t;
        }
      }
      followBody(S);
    } else if (S.phase === "write") {
      // the head travels along the real signature path, the line is drawn behind it
      const writeTime = t - S.writeStart;
      const writeDuration = Math.min(
        WRITE_MAX_TIME,
        Math.max(WRITE_MIN_TIME, S.pathLength / WRITE_SPEED)
      );
      const progress = Math.min(1, writeTime / writeDuration);
      const headDistance = (0.5 - 0.5 * Math.cos(Math.PI * progress)) * S.pathLength;
      const joinRaw = Math.min(1, writeTime / JOIN_TIME);
      const join = joinRaw * joinRaw * (3 - 2 * joinRaw);

      pointOnPath(S, headDistance);
      head.x = S.headStart.x + (pathPoint.x - S.headStart.x) * join;
      head.y = S.headStart.y + (pathPoint.y - S.headStart.y) * join;
      followBody(S);

      for (let i = 0; i < n - 1; i++) {
        const pointDistance = headDistance - (S.pathLength - S.pathDistance[i]);
        if (pointDistance < 0) continue;
        pointOnPath(S, pointDistance);
        const p = S.pts[i];
        p.x += (pathPoint.x - p.x) * join;
        p.y += (pathPoint.y - p.y) * join;
      }

      if (progress >= 1 && join >= 1) {
        finished = { pts: S.home, lineWidth: S.lineWidth };
        snake = null;
        window.dispatchEvent(new Event("signature-settled"));
      }
    }
  };

  // Draws the moving line, or the finished signature (faded by `finishedAlpha`).
  const draw = (ctx, finishedAlpha) => {
    if (snake) {
      strokeLine(ctx, snake.pts, snake.lineWidth);
      const hd = snake.pts[snake.pts.length - 1];
      ctx.fillStyle = HEAD_COLOR;
      ctx.beginPath();
      ctx.arc(hd.x, hd.y, HEAD_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
    if (finished && finishedAlpha > 0.01) {
      ctx.globalAlpha = finishedAlpha;
      strokeLine(ctx, finished.pts, finished.lineWidth);
      ctx.globalAlpha = 1;
    }
  };

  // Keeps the finished signature in the same place when the page is resized.
  const scaleFinished = (sx, sy) => {
    if (!finished) return;
    for (const q of finished.pts) {
      q.x *= sx;
      q.y *= sy;
    }
  };

  const stop = () => {
    snake = null;
  };

  return { reps, start, step, draw, scaleFinished, stop };
}