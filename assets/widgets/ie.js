// LeetCode 3312 post: two looping figures and a stepper over freq / gcds.
(() => {
  if (window.__ieWidgets) return;
  window.__ieWidgets = true;

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Run frames [waitMs, fn] in a loop forever.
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

  // 1..12: multiples of 2, then of 3, then the ones counted twice, then the total.
  function initVenn(root) {
    const st = ['st2', 'st3', 'stb', 'stt'];
    if (reduced()) { root.classList.add(...st); return; }
    loop([
      [1200, () => root.classList.add('st2')],
      [1400, () => root.classList.add('st3')],
      [1300, () => root.classList.add('stb')],
      [2600, () => root.classList.add('stt')],
      [900, () => root.classList.remove(...st)],
    ]);
  }

  // nums = [4,4,2,1], g = 2: multiples light up, 3 pairs appear, the gcd-4 pair is crossed out.
  function initPairs(root) {
    const hits = [...root.querySelectorAll('[data-m]')];
    const out = root.querySelector('.gp-out');
    const pairs = [...root.querySelectorAll('.gp-pair')];
    const big = root.querySelector('.gp-big'), note = root.querySelector('.gp-note'), sum = root.querySelector('.gp-sum');
    const on = () => { hits.forEach((h) => h.classList.add('hit')); out.classList.add('dim'); };
    if (reduced()) { on(); [...pairs, note, sum].forEach((e) => e.classList.add('on')); big.classList.add('cut'); return; }
    root.classList.add('anim');
    loop([
      [900, () => {}],
      [1000, on],
      ...pairs.map((p) => [600, () => p.classList.add('on')]),
      [900, () => {}],
      [1100, () => { big.classList.add('cut'); note.classList.add('on'); }],
      [2600, () => sum.classList.add('on')],
      [700, () => {
        hits.forEach((h) => h.classList.remove('hit')); out.classList.remove('dim');
        [...pairs, note, sum].forEach((e) => e.classList.remove('on')); big.classList.remove('cut');
      }],
    ]);
  }

  const PRESETS = [
    { nums: [2, 3, 4], queries: [0, 2, 2] },
    { nums: [4, 4, 2, 1], queries: [5, 3, 1, 0] },
    { nums: [2, 2], queries: [0, 0] },
    { nums: [6, 4, 3, 2], queries: [0, 3, 5] },
  ];
  const comb2 = (n) => (n * (n - 1)) / 2;

  // Same three loops as the Python, one snapshot per pass.
  function trace({ nums, queries }) {
    const mx = Math.max(...nums);
    const freq = Array(mx + 1).fill(0);
    nums.forEach((x) => freq[x]++);
    const gcds = Array(mx + 1).fill(0);
    const steps = [];
    const snap = (s) => steps.push({ gcds: [...gcds], rdF: [], rdG: [], ...s });
    snap({ line: 'freq[number] += 1', msg: 'Counted.' });

    for (let i = mx; i >= 1; i--) {
      const js = [];
      for (let j = i; j <= mx; j += i) js.push(j);
      const cm = js.reduce((a, j) => a + freq[j], 0);
      const cg = js.reduce((a, j) => a + gcds[j], 0);
      gcds[i] = comb2(cm) - cg;
      snap({
        rdF: js, rdG: js.filter((j) => j !== i), wr: i,
        line: `gcds[${i}] = comb(${cm}, 2) - ${cg}   # ${gcds[i]}`,
        msg: `<b>i = ${i}</b>. ${cm} number${cm === 1 ? '' : 's'} divisible by ${i}, ${cg} pair${cg === 1 ? '' : 's'} with a bigger gcd.`,
      });
    }

    const pairs = [];
    for (let g = 1; g <= mx; g++) for (let k = 0; k < gcds[g]; k++) pairs.push(g);

    for (let i = 2; i <= mx; i++) {
      gcds[i] += gcds[i - 1];
      snap({
        rdG: [i - 1], wr: i, pairs,
        line: `gcds[${i}] += gcds[${i - 1}]   # ${gcds[i]}`,
        msg: `<b>i = ${i}</b>. Pairs with gcd ≤ ${i}.`,
      });
    }

    const ans = [];
    for (const q of queries) {
      let c = 0, lo = 0, hi = mx;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (gcds[mid] > q) { c = mid; hi = mid - 1; } else lo = mid + 1;
      }
      ans.push(c);
      snap({
        rdG: c > 1 ? [c - 1] : [], wr: c, pairs, q,
        line: `query ${q}: smallest i with gcds[i] > ${q}   # ${c}`,
        msg: `<b>gcdPairs[${q}] = ${c}</b>`,
      });
    }
    snap({ pairs, line: `return [${ans}]`, msg: `Answer: <b>[${ans}]</b>` });
    return { mx, freq, steps };
  }

  function initStepper(root) {
    const S = { preset: 0, t: 0 };
    root.innerHTML = `
      <div class="dp-controls">
        <button class="dp-btn" data-a="step">Next</button>
        <button class="dp-btn ghost" data-a="back">Back</button>
        <button class="dp-btn ghost" data-a="reset">Reset</button>
        <div class="dp-presets">${PRESETS.map((p, i) => `<button class="dp-preset" data-p="${i}">[${p.nums}]</button>`).join('')}</div>
      </div>
      <div class="dp-label is-q"></div>
      <div class="is-wrap"><div class="is-grid"></div></div>
      <div class="dp-label">sorted gcdPairs</div>
      <div class="dp-row is-pairs"></div>
      <div class="dp-line"></div>
      <p class="dp-msg" aria-live="polite"></p>`;
    const $ = (s) => root.querySelector(s);

    function load(p) { S.preset = p; S.T = trace(PRESETS[p]); S.t = 0; render(); }

    function render() {
      const { mx, freq, steps } = S.T;
      const st = steps[S.t];
      const p = PRESETS[S.preset];
      $('.is-q').textContent = `nums [${p.nums}], queries [${p.queries}]`;

      const grid = $('.is-grid');
      grid.style.gridTemplateColumns = `auto repeat(${mx}, minmax(40px, auto))`;
      const cell = (v, cls) => `<span class="is-c${v === 0 ? ' zero' : ''}${cls}">${v}</span>`;
      let h = '<span class="is-k">i</span>';
      for (let i = 1; i <= mx; i++) h += `<span class="is-h">${i}</span>`;
      h += '<span class="is-k">freq</span>';
      for (let i = 1; i <= mx; i++) h += cell(freq[i], st.rdF.includes(i) ? ' rd' : '');
      h += '<span class="is-k">gcds</span>';
      for (let i = 1; i <= mx; i++) h += cell(st.gcds[i], (st.rdG.includes(i) ? ' rd' : '') + (st.wr === i ? ' wr' : ''));
      grid.innerHTML = h;

      $('.is-pairs').innerHTML = st.pairs
        ? st.pairs.map((g, k) => `<div class="dp-col${k === st.q ? ' q' : ''}"><span>${k}</span><b>${g}</b></div>`).join('')
        : '';
      $('.dp-line').textContent = st.line;
      $('.dp-msg').innerHTML = st.msg;

      root.querySelectorAll('.dp-preset').forEach((b, i) => b.classList.toggle('on', i === S.preset));
      $('[data-a="step"]').disabled = S.t === steps.length - 1;
      $('[data-a="back"]').disabled = S.t === 0;
    }

    $('[data-a="step"]').onclick = () => { S.t++; render(); };
    $('[data-a="back"]').onclick = () => { S.t--; render(); };
    $('[data-a="reset"]').onclick = () => { S.t = 0; render(); };
    root.querySelectorAll('.dp-preset').forEach((b) => { b.onclick = () => load(+b.dataset.p); });
    load(0);
  }

  function boot() {
    const run = (sel, fn) => document.querySelectorAll(sel).forEach((r) => {
      if (r.dataset.ready) return;
      r.dataset.ready = '1';
      fn(r);
    });
    run('[data-ie-venn]', initVenn);
    run('[data-ie-pairs]', initPairs);
    run('[data-ie-stepper]', initStepper);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
