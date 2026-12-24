// Pen strokes on a canvas. Every shape is kept as a few slightly different
// tracings, and cycling through them makes the line tremble as if redrawn by hand.
const PEN = 0.7;
export const INK = "#262624";

export const mix = (a, b, k) => a + (b - a) * k;
export const ease = (dt, rate) => 1 - Math.exp(-dt * rate);

export function smooth(pts, per = 6) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts.at(-1));
  return out;
}

export function arc(cx, cy, r, from, to, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

function random(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

// parts: [weight, points, filled]. A weight of 0 fills without an outline.
export function trace(parts, wobble) {
  return [11, 47, 83].map((seed) => {
    const r = random(seed), j = () => (r() - 0.5) * wobble;
    return parts.map(([w, pts, fill]) => ({
      pts: smooth(pts.map(([x, y]) => [x + j(), y + j()])),
      w: w * (0.92 + r() * 0.16), a: r() * 6, b: 0.25 + r() * 0.2, fill,
    }));
  });
}

export const at = (tracings, t) => tracings[Math.floor(t * 5) % tracings.length];

const shape = (ctx, pts) => {
  ctx.beginPath();
  pts.forEach((p) => ctx.lineTo(p[0], p[1]));
  ctx.closePath();
};

// `move` bends the points; `upto` (0 to 1) draws only the first part of each stroke.
export function draw(ctx, strokes, move, upto = 1) {
  for (const s of strokes) {
    const pts = move ? s.pts.map(move) : s.pts;
    if (s.fill && upto === 1) { shape(ctx, pts); ctx.fillStyle = "#fff"; ctx.fill(); }
    if (!s.w) continue;
    const n = Math.round((pts.length - 1) * upto);
    for (let i = 1; i <= n; i++) {
      ctx.lineWidth = PEN * s.w * (0.88 + 0.22 * Math.sin(s.a + i * s.b)); // pen pressure
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  }
}

export function line(ctx, w, ...pts) {
  ctx.lineWidth = PEN * w;
  ctx.beginPath();
  pts.forEach((p) => ctx.lineTo(p[0], p[1]));
  ctx.stroke();
}

// Black fire from (x, y): `long` is negative to burn upwards.
export function fire(ctx, x, y, wide, long, t) {
  const f = Math.floor(t * 14), lick = (n) => Math.sin(f * 2.4 + n * 1.9) * 0.5 + Math.sin(f * 1.3 + n * 4.1) * 0.5;
  const l = long * (0.9 + 0.14 * lick(1)), w = wide / 2;
  const flame = (k, tongues) => smooth([
    [-w * 0.55 * k, 0], [-w * k, l * 0.24 * k], [-w * (0.8 + 0.15 * lick(2)) * k, l * 0.5 * k],
    ...(tongues ? [[-w * (0.95 + 0.2 * lick(3)), l * (0.72 + 0.08 * lick(4))], [-w * 0.4, l * 0.62]] : []),
    [w * 0.22 * lick(5) * k, l * k],
    ...(tongues ? [[w * 0.45, l * 0.6], [w * (1 + 0.2 * lick(6)), l * (0.66 + 0.08 * lick(7))]] : []),
    [w * (0.85 + 0.12 * lick(8)) * k, l * 0.42 * k], [w * 0.95 * k, l * 0.2 * k], [w * 0.55 * k, 0],
  ], 4).map((p) => [x + p[0], y + p[1]]);
  shape(ctx, flame(1, true)); ctx.fillStyle = INK; ctx.fill();
  shape(ctx, flame(0.42, false)); ctx.fillStyle = "#fff"; ctx.fill();
}
