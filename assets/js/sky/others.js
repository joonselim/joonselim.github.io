// Everything else in the sky. Each thing has step(dt, env), which returns false
// once it is gone, and draw(ctx).
import { arc, at, draw, ease, fire, line, mix, smooth, trace } from "./ink.js";

const rand = (a, b) => a + Math.random() * (b - a);

// ---- Cloud: drifts from left to right, breathing, and rains a little now and then.
const PUFFS = [arc(-30, 4, 12, 110, 285), arc(-12, -7, 16, 195, 318), arc(12, -6, 14, 228, 345), arc(30, 4, 11, 262, 430)];
const CLOUD = trace([
  [0, PUFFS.flat(), true],
  ...PUFFS.map((p) => [1.1, p]),
  [1.1, [[35, 14.4], [12, 15.6], [-10, 14.8], [-35, 15.4]]],
  [0.6, arc(-14, 0, 7, 200, 300, 4)], [0.6, arc(14, 2, 6, 210, 310, 4)],
], 0.8);

export function cloud({ W, H }) {
  const scale = rand(0.85, 1.2), speed = rand(20, 28);
  let x = -50 * scale, y = rand(0.07, 0.3) * H, t = rand(0, 3);
  return {
    layer: 1,
    step(dt, env) { t += dt; x += speed * dt; return x < env.W + 50 * scale; },
    draw(ctx) {
      const breath = 0.025 * Math.sin(t * 1.6);
      ctx.translate(x, y + 3 * Math.sin(t * 0.6));
      ctx.scale(scale, scale);
      const rain = t % 9;
      if (rain > 4) {
        for (let i = 0; i < 6; i++) {
          const f = (rain - 4) * 1.5 - i * 0.27 - (i % 2) * 0.35;
          const k = f % 1;
          if (f < 0 || f > 5) continue; // drops start and stop one by one
          const dx = -26 + i * 10.5 - k * 3, dy = 19 + k * 26;
          line(ctx, 0.9, [dx, dy], [dx - 1, dy + 6 * (1 - k * 0.6)]);
        }
      }
      draw(ctx, at(CLOUD, t), ([a, b]) => [a * (1 + breath), 15 + (b - 15) * (1 - breath * 2)]);
    },
  };
}

// ---- Shooting stars: one, a long pause, then two more close together.
const STAR = trace([[1.1, Array.from({ length: 11 }, (_, i) => {
  const a = ((i * 36 - 90) * Math.PI) / 180, r = i % 2 ? 3.4 : 8;
  return [r * Math.cos(a), r * Math.sin(a)];
}), true]], 0.4).map((s) => s.map((o) => ({ ...o, pts: o.pts.filter((_, i) => i % 6 === 0) }))); // sharp corners

export function stars({ W, H }) {
  const dir = Math.random() < 0.5 ? -1 : 1;
  const all = [0, 2.8, 3.6].map((wait) => ({
    x: W * (dir > 0 ? rand(0.05, 0.6) : rand(0.4, 0.95)), y: -20, wait,
    vx: dir * rand(110, 170), vy: rand(250, 310), size: rand(0.75, 1.15), spin: rand(0, 6), shed: 0,
  }));
  let sparks = [], t = 0;
  return {
    layer: 2,
    step(dt, env) {
      t += dt;
      for (const s of all) {
        if ((s.wait -= dt) > 0 || s.y > env.H + 120) continue;
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 110 * dt; s.spin += dt * 4 * dir;
        if ((s.shed -= dt) < 0) { s.shed = 0.15; sparks.push({ x: s.x + rand(-9, 9), y: s.y + rand(-9, 9), life: 0.7 }); }
      }
      sparks = sparks.filter((p) => (p.life -= dt) > 0);
      return sparks.length > 0 || all.some((s) => s.y <= env.H + 120);
    },
    draw(ctx) {
      for (const p of sparks) { // little twinkles that shrink away
        const r = 3.6 * Math.sin((p.life / 0.7) * Math.PI);
        line(ctx, 0.8, [p.x - r, p.y], [p.x + r, p.y]);
        line(ctx, 0.8, [p.x, p.y - r], [p.x, p.y + r]);
      }
      for (const s of all) {
        if (s.wait > 0) continue;
        const v = Math.hypot(s.vx, s.vy), ux = s.vx / v, uy = s.vy / v;
        [-5, 0, 5].forEach((off, i) => { // the tail flickers
          const long = (i === 1 ? 74 : 46) * s.size * (0.8 + 0.3 * Math.sin(Math.floor(t * 20) * 2.1 + i * 2));
          const ox = s.x - uy * off - ux * 11, oy = s.y + ux * off - uy * 11;
          line(ctx, i === 1 ? 1.1 : 0.8, [ox, oy], [ox - ux * long, oy - uy * long]);
        });
        ctx.save();
        ctx.translate(s.x, s.y); ctx.rotate(s.spin); ctx.scale(s.size, s.size);
        draw(ctx, at(STAR, t));
        ctx.restore();
      }
    },
  };
}

// ---- Moon: drawn in place, stays put, blinks, and nods off.
const MOON = trace([
  [1.15, [...arc(0, 0, 23, -58, -302, 13), [4, 14], [-1.5, 6.5], [-2.8, -1], [0.5, -10], [12.2, -19.5]], true],
  [0.6, arc(-15, -9, 2.6, 0, 330, 6)], [0.6, arc(-6, 15.5, 1.9, 20, 350, 6)], [0.5, arc(-18, 6, 1.4, 0, 340, 5)],
], 0.5);
const MOUTH = trace([[0.8, [[-9.4, 5.4], [-7, 7.4], [-4, 6]]]], 0.3);

export function moon({ W, H, lines }) {
  // The first empty spot near the top, trying the right-hand side first.
  let x = W - 60, y = 80, scale = 1;
  search: for (const s of [1.15, 0.9, 0.65]) {
    const r = 30 * s;
    for (let b = r + 14; b < H * 0.6; b += 12) {
      for (let a = W - r - (W > 800 ? 40 : 14); a > r; a -= 12) {
        if (!lines.some((l) => a > l.left - r && a < l.right + r && b > l.top - r && b < l.bottom + r)) { x = a; y = b; scale = s; break search; }
      }
    }
  }
  let t = 0;
  const STAY = 45;
  return {
    layer: 0,
    step(dt) { t += dt; return t < STAY; },
    draw(ctx) {
      const upto = Math.min(1, t / 1.4, (STAY - t) / 1.4); // pencilled in, and rubbed out again
      ctx.translate(x, y);
      ctx.rotate(0.07 * Math.sin(t * 0.8));
      ctx.scale(scale, scale);
      draw(ctx, at(MOON, t), null, upto);
      if (upto < 1) return;
      draw(ctx, at(MOUTH, t));
      const asleep = t % 14 > 7, shut = asleep || t % 3.1 < 0.14;
      if (shut) line(ctx, 0.9, [-10.4, -3.6], [-8.6, -2.6], [-6.8, -3.4]);
      else line(ctx, 1.7, [-8.6, -4.6], [-8.5, -3]);
      if (!asleep) return;
      for (let i = 0; i < 3; i++) { // z z z
        const k = ((t % 14) - 7 - i * 0.8) / 2.6;
        if (k < 0) continue;
        const f = k % 1, r = 1.6 + f * 2.4, zx = 7 + f * 23 + 1.5 * Math.sin(f * 7), zy = -2 - f * 20;
        if (t % 14 > 12 && f < 0.3) continue;
        line(ctx, 0.9, [zx - r, zy - r], [zx + r, zy - r], [zx - r, zy + r], [zx + r, zy + r]);
      }
    },
  };
}

// ---- Rocket: rumbles in from the bottom, then blasts off with someone on board.
const HULL = trace([
  [1, [[-9.6, 6], [-16, 13], [-18.4, 21], [-17.6, 27.6], [-12.6, 22.6], [-7.6, 20]], true],
  [1, [[9.6, 6], [16, 13], [18.4, 21], [17.6, 27.6], [12.6, 22.6], [7.6, 20]], true],
  [0.9, [[-4.6, 20], [-5.8, 25], [0, 25.8], [5.8, 25], [4.6, 20]], true],
  [1.2, [[-7, 20.4], [-10.6, 8], [-10.8, -8], [-7, -23], [0.2, -36], [7.2, -23], [10.8, -8], [10.6, 8], [6.8, 20.6]], true],
  [1.1, [[-7.2, 20.2], [0, 21.2], [7.2, 20.2]]],
  [0.8, [[-8, -19.6], [0, -17.8], [8, -19.6]]],
  [0.5, [[-3.4, -26.4], [1.8, -20]]], [0.5, [[-1.4, -29.6], [4.6, -21.4]]],
  [0.7, [[-0.2, 9], [0.2, 16], [0, 24]]],
  [1, arc(0, -6, 7, -80, 290, 12), true],
], 0.5);
const PILOT = trace([
  [0.85, [[-4.8, -6.4], [-4.4, -10], [-1.4, -11.8], [2, -11.6], [4.6, -9.6], [4.8, -6.4]]],
  [0.75, [[-4.5, -8.4], [-2, -7.9], [0, -9.2], [2.2, -8], [4.5, -8.6]]],
  [0.65, [[-1.6, -2.8], [0, -2], [1.7, -2.9]]],
], 0.25);

// Smoke: one plume, narrow at the nozzle and billowing out below. Each edge is a
// run of uneven lumps, and the older ones break up into wisps.
const LIFE = 1.6;
const bud = (x, y) => ({
  x, y, t: 0, wide: rand(0.5, 1.45), out: rand(0.36, 0.7), lean: rand(0.3, 0.7), next: rand(12, 40), tuck: rand(-1, 5),
  curl: Math.random() < 0.3 ? rand(0.2, 0.75) : 0, a: rand(0, 6), w: rand(0.8, 1.1),
  shake: [0, 1, 2].map(() => [rand(-0.5, 0.5), rand(-0.5, 0.5)]),
});

function drawPlume(ctx, sides, t) {
  const f = Math.floor(t * 5) % 3, strokes = [], edges = [];
  sides.forEach((buds, i) => {
    const side = i ? 1 : -1, edge = [];
    const spot = (o) => {
      const r = mix(2, 22, 1 - (1 - Math.min(1, o.t / LIFE)) ** 2.2) * o.wide;
      return [o.x + side * r + o.shake[f][0], o.y + o.shake[f][1], r];
    };
    for (let k = 1; k < buds.length; k++) {
      const o = buds[k], p = spot(buds[k - 1]), q = spot(o), long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const lump = (k1, h) => [mix(p[0], q[0], k1) + side * h * o.out * long * mix(0.35, 1, Math.min(1, o.t * 1.6)), mix(p[1], q[1], k1)];
      const pts = smooth([p, lump(-0.03, 0.55), lump(o.lean, 1), lump(1.04, 0.6), [q[0] - side * o.tuck, q[1] + o.tuck * 0.5]], 5);
      const old = buds[k - 1].t / LIFE, left = old < 0.62 ? 1 : Math.max(0, (1 - old) / 0.38);
      if (left > 0.75) edge.push(...pts);
      strokes.push([{ pts, w: o.w, a: o.a, b: 0.3 }, left]);
      if (o.curl && o.t > 0.25) { // a loose hook inside the billow
        const r = q[2] * 0.36, cx = o.x + side * q[2] * o.curl, cy = q[1];
        const hook = [0, 1, 2, 3, 4].map((n) => {
          const an = o.a + side * n * 0.95, rr = r * (1 - n * 0.13);
          return [cx + rr * Math.cos(an), cy + rr * 0.8 * Math.sin(an)];
        });
        strokes.push([{ pts: smooth(hook, 4), w: 0.7, a: o.a, b: 0.3 }, left]);
      }
    }
    edges.push(edge);
  });
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  [...edges[0], ...edges[1].reverse()].forEach((p) => ctx.lineTo(p[0], p[1]));
  ctx.fill();
  for (const [stroke, left] of strokes) draw(ctx, [stroke], null, left);
}

export function rocket({ W, H }) {
  const drift = rand(-14, 14);
  let x = W * (Math.random() < 0.5 ? rand(0.14, 0.38) : rand(0.62, 0.86)), y = H + 60;
  let t = 0, vy = -70;
  const plume = [[], []]; // left and right edge, oldest first
  return {
    layer: 2,
    step(dt, env) {
      t += dt;
      const off = t > 2.6; // up to there it only shudders
      vy = mix(vy, off ? -480 : t > 1.2 ? -8 : -80, ease(dt, off ? 0.7 : 3));
      y += vy * dt;
      if (off) x += drift * dt;
      for (const buds of plume) {
        const last = buds.at(-1);
        if (y > -120 && (!last || last.y - (y + 40) > last.next)) buds.push(bud(x, y + 40));
        for (const o of buds) { o.t += dt; o.y += 10 * dt; }
        while (buds.length && buds[0].t > LIFE + 0.3) buds.shift();
      }
      return y > -80 || plume.some((buds) => buds.length > 1);
    },
    draw(ctx) {
      drawPlume(ctx, plume, t);
      const shake = t < 2.6 ? 0.9 : 0.35, f = Math.floor(t * 24);
      ctx.translate(x + shake * Math.sin(f * 2.3), y + shake * Math.sin(f * 3.7));
      ctx.rotate(0.03 * Math.sin(t * 2.2) + drift * 0.002);
      fire(ctx, 0, 25, 13, t < 2.6 ? 20 : 34, t);
      draw(ctx, at(HULL, t));
      draw(ctx, at(PILOT, t));
      const look = 0.9 * Math.sin(t * 2.4); // glancing from side to side
      if (t % 2.3 < 0.12) { line(ctx, 0.8, [-2.6, -5.4], [-1, -5.4]); line(ctx, 0.8, [1, -5.4], [2.6, -5.4]); }
      else { line(ctx, 1.2, [-1.8 + look, -6], [-1.8 + look, -5]); line(ctx, 1.2, [1.8 + look, -6], [1.8 + look, -5]); }
    },
  };
}
