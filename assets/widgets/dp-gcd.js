// LeetCode 3336: looping state tree + a stepper over the (g1, g2) table.
(() => {
  if (window.__dpGcdWidgets) return;
  window.__dpGcdWidgets = true;

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const PRESETS = [[2, 2], [10, 20, 30], [1, 2, 3, 4], [1, 1, 1, 1]];

  // One snapshot of dp per number, same transitions as the Python.
  function trace(nums) {
    let dp = new Map([['0,0', 1]]);
    const snaps = [new Map(dp)];
    for (const x of nums) {
      const nd = new Map(dp);
      for (const [k, v] of dp) {
        const [a, b] = k.split(',').map(Number);
        for (const nk of [`${a},${gcd(b, x)}`, `${gcd(a, x)},${b}`]) nd.set(nk, (nd.get(nk) || 0) + v);
      }
      dp = nd;
      snaps.push(new Map(dp));
    }
    const vals = new Set();
    for (const k of dp.keys()) k.split(',').forEach((g) => vals.add(+g));
    let ans = 0;
    for (const [k, v] of dp) { const [a, b] = k.split(',').map(Number); if (a && a === b) ans += v; }
    return { nums, snaps, vals: [...vals].sort((p, q) => p - q), ans };
  }

  function initStepper(root) {
    const S = { preset: 0, t: 0 };
    root.innerHTML = `
      <div class="dp-controls">
        <button class="dp-btn" data-a="step">Next</button>
        <button class="dp-btn ghost" data-a="back">Back</button>
        <button class="dp-btn ghost" data-a="reset">Reset</button>
        <div class="dp-presets">${PRESETS.map((p, i) => `<button class="dp-preset" data-p="${i}">[${p}]</button>`).join('')}</div>
      </div>
      <div class="dp-label">nums</div>
      <div class="dp-nums"></div>
      <div class="dp-label">dp[(g1, g2)], 0 = empty</div>
      <div class="gs-wrap"><div class="gs-grid"></div></div>
      <div class="dp-line"></div>
      <p class="dp-msg" aria-live="polite"></p>`;
    const $ = (s) => root.querySelector(s);

    function load(p) { S.preset = p; S.T = trace(PRESETS[p]); S.t = 0; render(); }

    function render() {
      const { nums, snaps, vals, ans } = S.T;
      const last = snaps.length; // step index of the final answer
      const end = S.t === last;
      const dp = snaps[Math.min(S.t, snaps.length - 1)];
      const prev = S.t > 0 && !end ? snaps[S.t - 1] : null;

      $('.dp-nums').innerHTML = nums.map((n, i) => {
        let c = 'dp-num';
        if (!end && i === S.t - 1) c += ' cur';
        else if (end || i < S.t - 1) c += ' done';
        return `<span class="${c}">${n}</span>`;
      }).join('');

      const grid = $('.gs-grid');
      grid.style.gridTemplateColumns = `auto repeat(${vals.length}, minmax(40px, auto))`;
      let h = `<span class="gs-k">g1 \\ g2</span>` + vals.map((v) => `<span class="gs-h">${v}</span>`).join('');
      for (const a of vals) {
        h += `<span class="gs-k">${a}</span>`;
        for (const b of vals) {
          const k = `${a},${b}`, v = dp.get(k);
          let c = 'gs-c';
          if (v === undefined) c += ' empty';
          if (prev && v !== undefined && prev.get(k) !== v) c += ' wr';
          if (end) c += a && a === b && v ? ' best' : ' mute';
          h += `<span class="${c}">${v ?? '·'}</span>`;
        }
      }
      grid.innerHTML = h;

      const line = $('.dp-line'), msg = $('.dp-msg');
      if (S.t === 0) {
        line.textContent = 'dp = {(0,0):1}';
        msg.textContent = 'Both empty.';
      } else if (!end) {
        const x = nums[S.t - 1];
        line.textContent = `number = ${x}   # skip, (g1, gcd(g2, ${x})), (gcd(g1, ${x}), g2)`;
        msg.innerHTML = `<b>number = ${x}</b>. Every state skips it, adds it to seq1, or adds it to seq2.`;
      } else {
        const parts = vals.filter((g) => g && dp.get(`${g},${g}`)).map((g) => dp.get(`${g},${g}`));
        line.textContent = parts.length > 1 ? `ans = ${parts.join(' + ')}   # ${ans}` : `ans = ${ans}`;
        msg.innerHTML = `Done. Cells where g1 = g2 ≠ 0 add up to <b>${ans}</b>.`;
      }

      root.querySelectorAll('.dp-preset').forEach((b, i) => b.classList.toggle('on', i === S.preset));
      $('[data-a="step"]').disabled = end;
      $('[data-a="back"]').disabled = S.t === 0;
    }

    $('[data-a="step"]').onclick = () => { S.t++; render(); };
    $('[data-a="back"]').onclick = () => { S.t--; render(); };
    $('[data-a="reset"]').onclick = () => { S.t = 0; render(); };
    root.querySelectorAll('.dp-preset').forEach((b) => { b.onclick = () => load(+b.dataset.p); });
    load(0);
  }

  // State tree: root, then the three choices for the first 2, then for the second 2,
  // then the leaves merge into the dict. Loops forever.
  function initTree(root) {
    const nodes = [...root.querySelectorAll('.gt-nodes > g')];
    const edges = [...root.querySelectorAll('.gt-edges > g')]; // edge k leads to node k+1
    const cells = [...root.querySelectorAll('.gt-dict .dp-col')];
    const all = [...nodes, ...edges, ...cells];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      all.forEach((el) => el.classList.add('on'));
      return;
    }
    root.classList.add('anim');
    const show = (n) => () => { nodes[n].classList.add('on'); if (n > 0) edges[n - 1].classList.add('on'); };
    const frames = [[700, show(0)]];
    for (let n = 1; n <= 3; n++) frames.push([450, show(n)]);
    frames.push([500, () => {}]);
    for (let n = 4; n <= 12; n++) frames.push([300, show(n)]);
    frames.push([800, () => {}]);
    cells.forEach((c) => frames.push([500, () => c.classList.add('on')]));
    frames.push([2200, () => {}]);
    frames.push([600, () => all.forEach((el) => el.classList.remove('on'))]);
    let i = 0;
    const tick = () => {
      const [wait, fn] = frames[i];
      fn();
      i = (i + 1) % frames.length;
      setTimeout(tick, wait);
    };
    tick();
  }

  function boot() {
    document.querySelectorAll('.dp[data-gcd-stepper]').forEach((r) => {
      if (r.dataset.ready) return;
      r.dataset.ready = '1';
      initStepper(r);
    });
    document.querySelectorAll('.dp[data-gcd-tree]').forEach((r) => {
      if (r.dataset.ready) return;
      r.dataset.ready = '1';
      initTree(r);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
