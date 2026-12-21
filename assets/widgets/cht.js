// LeetCode 3500 post: convex hull trick loop and a DP + deque stepper.
(() => {
  if (window.__chtWidgets) return;
  window.__chtWidgets = true;

  const NS = 'http://www.w3.org/2000/svg';
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(frames) {
    let i = 0;
    const tick = () => {
      const [wait, fn] = frames[i];
      fn();
      i = (i + 1) % frames.length;
      setTimeout(tick, wait);
    };
    tick();
  }
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  // A small plot: lines over [0, X], y clipped to [Y0, Y1].
  function plot(svg, { X, Y0, Y1, W = 520, H = 230, pad = 14 }) {
    const sx = (x) => pad + (x / X) * (W - 2 * pad);
    const sy = (y) => H - pad - ((y - Y0) / (Y1 - Y0)) * (H - 2 * pad);
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    const clip = el('clipPath', { id }, el('defs', {}, svg));
    el('rect', { x: pad, y: pad, width: W - 2 * pad, height: H - 2 * pad }, clip);
    el('line', { class: 'ch-axis', x1: pad, y1: H - pad, x2: W - pad, y2: H - pad }, svg);
    const g = el('g', { 'clip-path': `url(#${id})` }, svg);
    const line = (m, b, cls) => el('line', { class: cls, x1: sx(0), y1: sy(b), x2: sx(X), y2: sy(m * X + b) }, g);
    return { sx, sy, g, line, H, pad };
  }

  // Four lines, steep to flat. x sweeps right to left; the front line drops once it loses.
  function initLines(root) {
    const svg = root.querySelector('svg');
    const L = [[-2, 21], [-1, 12], [-0.5, 9], [0, 7.5]];
    const P = plot(svg, { X: 12, Y0: -3, Y1: 22 });
    const lines = L.map(([m, b]) => P.line(m, b, 'ch-l'));
    const mark = el('line', { class: 'ch-x', y1: P.pad, y2: P.H - P.pad }, svg);
    const dot = el('circle', { class: 'ch-dot', r: 5 }, svg);
    const xs = [10.5, 7.5, 4.5, 1.5];
    const at = (k) => {
      const x = xs[k], w = k;
      const [m, b] = L[w];
      mark.setAttribute('x1', P.sx(x)); mark.setAttribute('x2', P.sx(x));
      dot.setAttribute('cx', P.sx(x)); dot.setAttribute('cy', P.sy(m * x + b));
      lines.forEach((ln, i) => { ln.classList.toggle('win', i === w); ln.classList.toggle('gone', i < w); });
      mark.classList.add('on'); dot.classList.add('on');
    };
    if (reduced()) { lines.forEach((l) => l.classList.add('on')); at(1); return; }
    root.classList.add('anim');
    loop([
      ...lines.map((l) => [600, () => l.classList.add('on')]),
      [600, () => {}],
      ...xs.map((_, k) => [1500, () => at(k)]),
      [1200, () => {}],
      [600, () => {
        lines.forEach((l) => l.classList.remove('on', 'win', 'gone'));
        mark.classList.remove('on'); dot.classList.remove('on');
      }],
    ]);
  }

  const PRESETS = [
    { nums: [3, 1, 4], cost: [4, 6, 6], k: 1 },
    { nums: [4, 8, 5, 1, 14, 2, 2, 12, 1], cost: [7, 2, 8, 4, 2, 2, 1, 1, 2], k: 7 },
  ];

  const fmt = ([m, b]) => `y = ${m === 0 ? '' : (m === -1 ? '-' : m) + 'x'}${m === 0 ? b : (b < 0 ? ' - ' + -b : ' + ' + b)}`;

  // Same steps as the Python, recorded per l.
  function trace({ nums, cost, k }) {
    const n = nums.length, P = [0], C = [0];
    nums.forEach((v, i) => { P.push(P[i] + v); C.push(C[i] + cost[i]); });
    const dp = Array(n + 1).fill(null);
    dp[n] = 0;
    const q = [[-P[n], P[n] * C[n]]];
    const snap = () => q.map((l) => [...l]);
    const steps = [{ q: snap(), dp: [...dp], line: `q = [${fmt(q[0])}]   # line for r = ${n}`, msg: `dp[${n}] = 0. The first line is r = ${n}.` }];
    for (let l = n - 1; l >= 0; l--) {
      const x = C[l], gone = [];
      const val = (ln) => ln[0] * x + ln[1];
      while (q.length > 1 && val(q[0]) >= val(q[1])) gone.push(q.shift());
      steps.push({
        l, x, q: snap(), gone, dp: [...dp], win: 0,
        line: `x = prefix_cost[${l}] = ${x}`,
        msg: gone.length ? `Front line <b>${fmt(gone[0])}</b> lost at x = ${x}, so it's dropped.` : `x = ${x}. The front line is still the lowest.`,
      });
      const y = val(q[0]), kp = k * (C[n] - C[l]);
      dp[l] = y + kp;
      steps.push({
        l, x, q: snap(), dp: [...dp], win: 0, cur: l,
        line: `dp[${l}] = (${q[0][0]}·${x} + ${q[0][1]}) + ${k}·(${C[n]} - ${x}) = ${y} + ${kp} = ${dp[l]}`,
        msg: `dp[${l}] = <b>${dp[l]}</b>`,
      });
      const nl = [-P[l], dp[l] + P[l] * C[l]], back = [];
      while (q.length > 1) {
        const [m1, b1] = q[q.length - 2], [m2, b2] = q[q.length - 1], [m3, b3] = nl;
        if ((b3 - b2) * (m1 - m2) >= (b2 - b1) * (m2 - m3)) back.push(q.pop()); else break;
      }
      q.push(nl);
      steps.push({
        l, x, q: snap(), gone: back, dp: [...dp], add: true, cur: l,
        line: `q.append([${nl}])   # line for r = ${l}`,
        msg: back.length ? `New line <b>${fmt(nl)}</b>. ${back.map(fmt).join(', ')} can never be the lowest, so ${back.length > 1 ? "they're" : "it's"} dropped.` : `New line <b>${fmt(nl)}</b>.`,
      });
    }
    steps.push({ q: snap(), dp: [...dp], cur: 0, line: `return dp[0]`, msg: `Answer: <b>${dp[0]}</b>` });

    return { steps };
  }

  function initDp(root) {
    const S = { preset: 0, k: 0 };
    root.innerHTML = `
      <div class="dp-controls">
        <button class="dp-btn" data-a="step">Next</button>
        <button class="dp-btn ghost" data-a="back">Back</button>
        <button class="dp-btn ghost" data-a="reset">Reset</button>
        <div class="dp-presets">${PRESETS.map((p, i) => `<button class="dp-preset" data-p="${i}">[${p.nums}]</button>`).join('')}</div>
      </div>
      <div class="dp-label cd-in"></div>
      <div class="dp-label">dp</div>
      <div class="dp-row cd-dp"></div>
      <div class="dp-label">q</div>
      <div class="cd-q"></div>
      <div class="dp-line"></div>
      <p class="dp-msg" aria-live="polite"></p>`;
    const $ = (s) => root.querySelector(s);

    function load(p) { S.preset = p; S.T = trace(PRESETS[p]); S.k = 0; render(); }

    function render() {
      const { steps } = S.T;
      const st = steps[S.k];
      const p = PRESETS[S.preset];
      $('.cd-in').textContent = `cost [${p.cost}], k = ${p.k}`;
      $('.cd-dp').innerHTML = st.dp.map((v, i) => {
        let cls = 'dp-col';
        if (i === st.cur) cls += ' wr';
        else if (i === st.l) cls += ' rd';
        else if (v === null) cls += ' empty';
        return `<div class="${cls}"><span>${i}</span><b>${v === null ? '·' : v}</b></div>`;
      }).join('');

      $('.cd-q').innerHTML = (st.gone || []).map((ln) => `<span class="cd-ln gone">${fmt(ln)}</span>`).join('')
        + st.q.map((ln, i) => `<span class="cd-ln${i === st.win ? ' win' : ''}${st.add && i === st.q.length - 1 ? ' new' : ''}">${fmt(ln)}</span>`).join('');
      $('.dp-line').textContent = st.line;
      $('.dp-msg').innerHTML = st.msg;
      root.querySelectorAll('.dp-preset').forEach((b, i) => b.classList.toggle('on', i === S.preset));
      $('[data-a="step"]').disabled = S.k === steps.length - 1;
      $('[data-a="back"]').disabled = S.k === 0;
    }

    $('[data-a="step"]').onclick = () => { S.k++; render(); };
    $('[data-a="back"]').onclick = () => { S.k--; render(); };
    $('[data-a="reset"]').onclick = () => { S.k = 0; render(); };
    root.querySelectorAll('.dp-preset').forEach((b) => { b.onclick = () => load(+b.dataset.p); });
    load(0);
  }

  function boot() {
    const run = (sel, fn) => document.querySelectorAll(sel).forEach((r) => {
      if (r.dataset.ready) return;
      r.dataset.ready = '1';
      fn(r);
    });
    run('[data-cht-lines]', initLines);
    run('[data-cht-dp]', initDp);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
