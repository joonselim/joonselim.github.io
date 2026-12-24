// A hot-air balloon: down the middle of the window, sliding along a line of text
// now and then, until the burner lights and carries it up and away to one side.
import { at, draw, ease, fire, mix, trace } from "./ink.js";

const FOOT = 43; // from its centre to the bottom of the basket
const GAP = 85; // least fall between one slide and the next
const LOW = 0.78; // how far down the window it gets

const ENVELOPE = [
  [1.2, [[-6.6, 9.4], [-13, 2], [-22, -6.5], [-26, -17], [-23.4, -29], [-14, -38.6], [0.4, -42.2], [14.6, -38.4], [23.6, -28.6], [25.8, -16.6], [21.6, -6], [12.8, 2.4], [6.8, 9.8]], true],
  [0.7, [[-1.2, -41.8], [-12.6, -31], [-14.8, -17], [-9.4, -3], [-3.4, 8.8]]],
  [0.7, [[1, -42], [12.4, -31.4], [14.2, -17.4], [9.6, -3], [3.2, 9.2]]],
  [0.65, [[-0.2, -41.6], [-0.7, -18], [0.2, 8.8]]],
  // quick shading in two of the panels
  [0.5, [[-20.8, -29.6], [-15, -24.4]]],
  [0.5, [[-23, -25.4], [-15.8, -19]]],
  [0.5, [[-24, -20.4], [-15.6, -13.4]]],
  [0.5, [[-23.4, -14.6], [-14.2, -7.6]]],
  [0.5, [[-20.2, -8.6], [-12.2, -2.8]]],
  [0.5, [[1.8, -35.2], [6.4, -31]]],
  [0.5, [[1.4, -30], [9.8, -22.4]]],
  [0.5, [[1.2, -24.2], [12, -14.4]]],
  [0.5, [[1.4, -17.6], [11.4, -8.6]]],
  [0.5, [[1.2, -10.6], [8.6, -3.8]]],
  [0.5, [[1.2, -4], [5.6, 0.4]]],
  // the skirt
  [1, [[-7.4, 9.6], [-0.4, 11.2], [7.4, 9.4]]],
  [0.8, [[-6.8, 9.8], [-5.4, 13.2], [0.2, 14], [5.4, 13], [7, 9.6]]],
];
const ROPES = [
  [0.55, [[-5.6, 13], [-7.2, 22], [-8.6, 32.2]]],
  [0.55, [[5.6, 13], [7.4, 22], [8.8, 32]]],
];
const PERSON = [
  [0.85, [[-4.2, 34], [-4, 29], [-1.8, 26.8], [1.6, 26.8], [3.9, 29], [4.2, 34]], true], // shoulders
  [0.95, [[0.8, 17.8], [-2.8, 18.6], [-3.9, 21.8], [-2.4, 25.3], [0.6, 26.2], [3.3, 24.6], [3.9, 21.2], [2.6, 18.4], [-0.6, 17.6]], true], // head
  [0.9, [[-4, 21.6], [-3.9, 18.8], [-1.6, 17], [1.6, 16.9], [3.8, 18.7], [4, 21.4]]], // hair
  [0.85, [[-3.8, 19.8], [-1.8, 20.1], [0, 18.9], [1.8, 20], [3.8, 19.6]]], // fringe
  [1, [[-1.3, 21.6], [-1.2, 22.1]]],
  [1, [[1.6, 21.5], [1.6, 22]]],
  [0.65, [[-1.2, 23.8], [0.2, 24.5], [1.7, 23.6]]],
  [0.85, [[-3.9, 29], [-6.4, 31], [-6.2, 33.4]]], // a hand on the rim
];
const BASKET = [
  [1.1, [[-8.8, 32.6], [-8.2, 38], [-7, 42.4], [0, 42.9], [7, 42.3], [8.2, 38], [8.9, 32.4]], true],
  [1.25, [[-9.6, 32.7], [-3, 33.3], [3.4, 32.6], [9.8, 32.9]]],
  [0.5, [[-8, 36], [-2, 36.6], [3, 35.9], [8.2, 36.2]]],
  [0.5, [[-7.6, 39.4], [0, 40], [7.6, 39.3]]],
  [0.5, [[-4.4, 33.6], [-4, 42]]],
  [0.5, [[0.2, 33.4], [0, 42.4]]],
  [0.5, [[4.6, 33.4], [4.1, 42]]],
];
// The waving arm, at the two ends of the wave.
const ARM = [
  [0.85, [[3.8, 29], [7.6, 27.4], [9, 22.6]]],
  [0.85, [[3.8, 29], [8.4, 28], [12.4, 24.8]]],
];

const LOOK = {
  envelope: trace(ENVELOPE, 0.7), ropes: trace(ROPES, 0.4), person: trace(PERSON, 0.3),
  basket: trace(BASKET, 0.45), arm: trace(ARM, 0),
};

// Join the pieces of text that read as one line.
function joinLines(rects) {
  const lines = [];
  for (const r of [...rects].sort((a, b) => a.top - b.top || a.left - b.left)) {
    const l = lines.find((o) => Math.abs(o.top - r.top) < 6 && r.left - o.right < 12 && o.left - r.right < 12);
    if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); }
    else lines.push({ ...r });
  }
  return lines;
}

// The way down from (x, y) to `stop`.
function plan(rects, W, scale, x, y, stop) {
  const foot = FOOT * scale, mid = W / 2, reach = Math.min(95, W * 0.17);
  let dir = Math.random() < 0.5 ? -1 : 1;
  const path = [[x, y]];
  const go = (nx, ny) => {
    const n = Math.max(1, Math.round(Math.hypot(nx - x, ny - y) / 4)), x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) path.push([x0 + ((nx - x0) * i) / n, y0 + ((ny - y0) * i) / n]);
    x = nx; y = ny;
  };

  let from = y;
  for (const l of joinLines(rects)) {
    const top = l.top - foot - 1;
    if (top < from || top > stop - 20 || x < l.left - 6 || x > l.right + 6) continue;
    go(x, top);
    // Off the nearer end if it is close by, otherwise a short way along, back towards the middle.
    const far = 55 + Math.random() * 25;
    const ends = [l.left - 14, l.right + 14].filter((e) => Math.abs(e - x) < 100 && Math.abs(e - mid) < reach);
    let to = ends.sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
    if (to === undefined || Math.abs(to - x) < 25) {
      if (Math.abs(x - mid) > 15) dir = x > mid ? -1 : 1;
      to = Math.max(mid - reach, Math.min(mid + reach, x + dir * far));
      dir = -dir;
    }
    go(to, top + 1);
    from = top + GAP;
  }
  go(x, stop);

  // Round the corners a little, so it settles onto a line and slips off it.
  for (let n = 0; n < 30; n++) {
    for (let i = 1; i < path.length - 1; i++) {
      path[i] = [0, 1].map((k) => (path[i - 1][k] + path[i + 1][k]) / 2);
    }
  }
  return path;
}

export function balloon({ W, H, lines }) {
  const scale = W < 600 ? 0.75 : 1;
  let x = W / 2 + (Math.random() - 0.5) * 40, y = -(FOOT * scale) - 4;
  let path = plan(lines, W, scale, x, y, H * LOW), i = 0, px = x, py = y;
  let t = Math.random() * 6, speed = 26, vx = 0, vy = 26, angle = 0, swing = 0, burn = 0, lit = 0;
  const phase = Math.random() * 6, side = Math.random() < 0.5 ? -1 : 1;

  return {
    layer: 3,
    // The text moved: find a new way down from here.
    moved(env) {
      if (burn) return;
      path = plan(env.lines, env.W, scale, px, py, Math.max(py + 8, env.H * LOW)); i = 0;
    },
    step(dt, env) {
      t += dt;
      const x0 = x, end = path.length - 1;
      if (i < end) {
        const [ax, ay] = path[i], [cx, cy] = path[Math.min(end, i + 4)];
        const flat = Math.abs(cx - ax) / (Math.hypot(cx - ax, cy - ay) || 1);
        const slow = Math.min(1, 0.3 + (end - i) / 14);
        speed = mix(speed, (32 + 14 * flat + 3 * Math.sin(t)) * slow, ease(dt, 2));
        let left = speed * dt;
        while (left > 0 && i < end) {
          const [nx, ny] = path[i + 1], d = Math.hypot(nx - px, ny - py);
          if (d <= left) { px = nx; py = ny; i++; left -= d; }
          else { px += ((nx - px) / d) * left; py += ((ny - py) / d) * left; left = 0; }
        }
        vy = speed;
      } else {
        // The burner: hang there while it catches, then climb, in bursts.
        burn += dt;
        const go = burn > 1.4;
        vy = mix(vy, go ? -46 : -2, ease(dt, go ? 0.8 : 2.5));
        speed = mix(i > end ? speed : 0, go ? side * Math.max(62, env.W / 18) : 0, ease(dt, 0.7));
        i = end + 1;
        px += speed * dt; py += vy * dt;
      }
      lit = mix(lit, burn && (burn < 3.2 || burn % 3 < 1.9) ? 1 : 0, ease(dt, 9));
      x = px + 3 * Math.sin(phase + t * 0.7);
      y = py;
      vx = mix(vx, (x - x0) / dt, ease(dt, 3));
      angle = mix(angle, vx * 0.003, ease(dt, 2));
      swing = mix(swing, Math.max(-0.2, Math.min(0.2, -vx * 0.005)) + Math.sin(t * 1.9) * 0.03, ease(dt, 2.5));
      return !(burn && (x < -40 || x > env.W + 40 || y < -60));
    },
    draw(ctx) {
      // The basket hangs below the balloon and lags behind it.
      const hang = ([a, b]) => (b > 12 ? [a + swing * (b - 12), b] : [a, b]);
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      // Blank out the space between the ropes, so text does not show through behind the rider.
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      [[-6, 12], [6, 12], [8.8, 33], [-8.8, 33]].map(hang).forEach((p) => ctx.lineTo(p[0], p[1]));
      ctx.fill();
      draw(ctx, at(LOOK.ropes, t), hang);
      draw(ctx, at(LOOK.envelope, t), hang);
      if (lit > 0.05) fire(ctx, swing * 3, 15.5, 11 * (0.5 + 0.5 * lit), -25 * lit, t);
      draw(ctx, at(LOOK.person, t), hang);
      // Wave for two seconds out of every six.
      const wave = t % 6 < 2 ? 0.5 + 0.5 * Math.sin(t * 11) : 0;
      const [a, b] = at(LOOK.arm, t);
      draw(ctx, [{ ...a, pts: a.pts.map((p, k) => [mix(p[0], b.pts[k][0], wave), mix(p[1], b.pts[k][1], wave)]) }], hang);
      draw(ctx, at(LOOK.basket, t), hang);
    },
  };
}
