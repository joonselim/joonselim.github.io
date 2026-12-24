// Press W and something hand-drawn joins the sky. Pressed several times in a row,
// that many come, a moment apart, up to one of each kind.
// On a phone-sized screen, rubbing the page up and down does what W does.
// With `idle`, the next one also comes by itself after 15 quiet seconds.
import { INK, at, draw, trace } from "./ink.js";
import { balloon } from "./balloon.js";
import { cloud, moon, rocket, stars } from "./others.js";

const ORDER = [balloon, cloud, stars, moon, rocket];
const IDLE = 15000;
const PHONE = "(max-width: 560px)";
const CROWD = 3; // from this many on there is a way to turn it all off

// A hand-drawn box with "turn off" written in it, 78 by 28.
const BOX = trace([
  [0, [[2, 2], [76, 3], [75, 26], [3, 25]], true],
  [1.1, [[1, 4], [20, 2.4], [52, 3.2], [77, 2]]], [1, [[75.4, 0.8], [76.2, 14], [75, 27]]],
  [1.1, [[76.6, 25.4], [50, 26.4], [22, 25], [1.4, 26]]], [1, [[3, 27], [2, 15], [2.8, 1.4]]],
], 0.7);
const WORDS = trace([
  [[13, 7.5], [12.6, 13], [13, 18.4], [15.8, 18.6]], [[10, 11.4], [13, 11], [16.2, 11]], // t
  [[19, 11.6], [18.8, 16.4], [20.8, 18.9], [23.6, 17.4], [24.6, 14.4]], [[24.7, 11.4], [24.5, 15.6], [25.6, 18.9]], // u
  [[29, 11.6], [29.2, 15.2], [29, 19]], [[29.1, 14.6], [30.6, 12], [33, 11.8]], // r
  [[35.8, 11.8], [36, 15.4], [35.8, 19]], [[36, 14.4], [38, 11.8], [40.6, 12.8], [40.8, 19]], // n
  [[52, 11.7], [49, 12.6], [48.4, 16], [50.4, 18.9], [53.6, 17.8], [54.2, 14], [51.4, 11.6]], // o
  [[62, 8.4], [59.8, 7.4], [58.6, 10], [58.8, 19]], [[56.4, 12.6], [61.6, 12]], // f
  [[69, 8], [66.8, 7.2], [65.6, 10], [65.8, 19.2]], [[63.4, 12.4], [68.8, 12]], // f
].map((pts) => [1.25, pts]), 0.35);

const UNDER = trace([[1, [[10, 21.6], [30, 22.4], [52, 21.4], [69, 22.2]]]], 0.6);

function textLines() {
  const rects = [], range = document.createRange();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const clips = new Map(); // the part of a scrolling list that is on show
  const clip = (el) => {
    if (!el || el === document.body) return null;
    if (!clips.has(el)) {
      const scrolls = /auto|scroll|hidden/.test(getComputedStyle(el).overflowY);
      clips.set(el, scrolls ? el.getBoundingClientRect() : clip(el.parentElement));
    }
    return clips.get(el);
  };
  while (walk.nextNode()) {
    const node = walk.currentNode;
    if (!node.data.trim()) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
      const c = clip(node.parentElement);
      if (c && (r.top > c.bottom || r.bottom < c.top)) continue;
      rects.push({ left: r.left, right: r.right, top: r.top + 2, bottom: r.bottom - 3 });
    }
  }
  return rects;
}

// Three strokes in turn, down-up-down or up-down-up, within a second.
function rub(done) {
  const FAR = 28; // px; anything shorter is a shaky finger
  let dir = 0, end = null, endAt = 0, began = [];
  return {
    reset() { dir = 0; end = null; began = []; },
    move(y, now) {
      if (end === null) { end = y; endAt = now; return; }
      const by = y - end;
      if (dir && by * dir >= 0) { end = y; endAt = now; return; } // still the same way
      if (Math.abs(by) < FAR) return;
      dir = Math.sign(by);
      began = [...began.slice(-2), endAt];
      end = y; endAt = now;
      if (began.length === 3 && now - began[0] <= 1000) { began = []; done(); }
    },
  };
}

export function sky({ idle = false } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9";
  const off = document.createElement("button");
  off.type = "button";
  off.setAttribute("aria-label", "Turn off");
  off.style.cssText = "position:fixed;left:14px;width:78px;height:28px;padding:0;border:0;background:none;cursor:pointer;z-index:10";
  off.hidden = true;
  document.body.append(canvas, off);

  let things = [], env, frame = null, last = 0, turn = 0, queued = 0, gap = null, quiet, settle, mouse, hover = false;

  const measure = () => { env = { W: innerWidth, H: innerHeight, lines: textLines() }; };
  const size = () => {
    const dpr = devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
  };

  const tick = (now) => {
    const dt = Math.max(0.001, Math.min((now - last) / 1000, 1 / 30));
    last = now;
    ctx.clearRect(0, 0, env.W, env.H);
    things = things.filter((o) => o.step(dt, env) && !(o.leaving && (o.alpha -= dt * 1.8) <= 0));
    for (const o of things) {
      ctx.save();
      ctx.globalAlpha = o.alpha;
      o.draw(ctx);
      ctx.restore();
    }
    if (things.length >= CROWD && off.hidden) {
      // Clear of any text in the corner, on a narrow window.
      const taken = env.lines.some((l) => l.left < 96 && l.top < 46 && l.bottom > 12);
      off.style.top = `${taken ? 0 : 14}px`;
      off.hidden = false;
    }
    if (!things.length) off.hidden = true; // stays put until the sky is empty
    if (!off.hidden) {
      ctx.save();
      ctx.translate(14, parseFloat(off.style.top));
      draw(ctx, at(BOX, now / 1000));
      draw(ctx, at(WORDS, now / 1000 + 0.1), hover ? ([a, b]) => [a, b - 1] : null);
      if (hover) draw(ctx, at(UNDER, now / 1000));
      ctx.restore();
    }
    frame = things.length ? requestAnimationFrame(tick) : null;
    if (!frame) { ctx.clearRect(0, 0, env.W, env.H); wait(6000); }
  };

  const add = (make, own) => {
    measure();
    things.push(Object.assign(make(env), { alpha: 1, own, make }));
    things.sort((a, b) => a.layer - b.layer);
    if (frame === null) { size(); last = performance.now(); frame = requestAnimationFrame(tick); }
  };

  // W and the quiet both go through ORDER, from wherever the other left off.
  const next = (own) => {
    while (things.some((o) => o.make === ORDER[turn])) turn = (turn + 1) % ORDER.length;
    add(ORDER[turn], own);
    turn = (turn + 1) % ORDER.length;
  };

  // Something that came by itself; it leaves as soon as the visitor is back.
  const wait = (ms = IDLE) => {
    if (!idle) return;
    clearTimeout(quiet);
    quiet = setTimeout(() => { if (!things.length) next(true); }, ms);
  };

  // Let the next one in, then hold the rest back for a moment.
  const release = () => {
    gap = null;
    if (!queued) return;
    queued--;
    next(false);
    gap = setTimeout(release, 700 + Math.random() * 800);
  };

  const ask = () => {
    if (things.length + queued >= ORDER.length) return;
    queued++;
    if (gap === null) release();
  };

  const onKey = (e) => {
    // e.code, so it also works with a Korean keyboard layout.
    if (e.code !== "KeyW" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    ask();
  };

  // Both the finger and what it scrolls are watched, since some phones report
  // the finger only now and then while the page is scrolling.
  const rubbed = () => { finger.reset(); page.reset(); ask(); };
  const finger = rub(rubbed), page = rub(rubbed);
  let touching = false;
  const onTouch = (e) => {
    const one = e.touches.length === 1 && matchMedia(PHONE).matches;
    if (!one || e.type === "touchstart") { finger.reset(); page.reset(); }
    touching = one;
    if (one) finger.move(e.touches[0].clientY, e.timeStamp);
  };
  const onScroll = (e) => {
    if (!touching) return;
    const el = e.target === document ? document.scrollingElement : e.target;
    page.move(el.scrollTop, e.timeStamp);
  };
  const onActive = (e) => {
    if (e.type === "mousemove") {
      if (mouse && Math.hypot(e.clientX - mouse[0], e.clientY - mouse[1]) < 4) return;
      const first = !mouse;
      mouse = [e.clientX, e.clientY];
      if (first) return;
    }
    if (e.code !== "KeyW") for (const o of things) if (o.own) o.leaving = true;
    wait();
  };
  off.onmouseenter = () => { hover = true; };
  off.onmouseleave = () => { hover = false; };
  off.onclick = () => {
    cancelAnimationFrame(frame);
    clearTimeout(quiet); clearTimeout(gap);
    gap = null; queued = 0;
    frame = null; things = []; turn = 0; hover = false; idle = false; // and none by itself after this
    off.hidden = true;
    ctx.clearRect(0, 0, env.W, env.H);
  };
  // The text moved under the balloon.
  const onMove = (e) => {
    if (e.type === "resize" && frame !== null) { size(); env.W = innerWidth; env.H = innerHeight; }
    clearTimeout(settle);
    if (frame !== null) settle = setTimeout(() => { measure(); things.forEach((o) => o.moved?.(env)); }, 150);
  };

  const opts = { passive: true, capture: true };
  const on = [["keydown", onKey], ...["mousemove", "pointerdown", "keydown", "wheel", "touchstart", "scroll", "resize"].map((n) => [n, onActive]), ["scroll", onMove], ["resize", onMove],
    ...["touchstart", "touchmove", "touchend", "touchcancel"].map((n) => [n, onTouch]), ["scroll", onScroll]];
  on.forEach(([n, f]) => addEventListener(n, f, opts));
  wait();
  return () => {
    on.forEach(([n, f]) => removeEventListener(n, f, opts));
    clearTimeout(quiet); clearTimeout(settle); clearTimeout(gap); cancelAnimationFrame(frame);
    canvas.remove(); off.remove();
  };
}
