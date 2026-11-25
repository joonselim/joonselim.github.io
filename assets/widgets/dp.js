// Step through the DP for LeetCode 3041, one line of the loop at a time.
(() => {
  if (window.__dpWidgets) return;
  window.__dpWidgets = true;

  const PRESETS = [[2, 1, 5, 1, 1], [1, 4, 7, 10], [8, 10, 6, 12, 9, 12]];

  // Precompute every step: the two updates per x, then the final max.
  function trace(input) {
    const nums = [...input].sort((a, b) => a - b);
    const dp = {}, steps = [];
    nums.forEach((x, i) => {
      const a = (dp[x] || 0) + 1;
      dp[x + 1] = a;
      steps.push({ i, x, kind: 'raise', read: [x], write: x + 1, val: a, dp: { ...dp } });
      const b = (dp[x - 1] || 0) + 1;
      dp[x] = b;
      steps.push({ i, x, kind: 'keep', read: [x - 1], write: x, val: b, dp: { ...dp } });
    });
    const best = Math.max(...Object.values(dp));
    steps.push({ kind: 'end', dp: { ...dp }, best });
    return { nums, steps, lo: nums[0] - 1, hi: nums[nums.length - 1] + 1 };
  }

  function init(root) {
    const S = { preset: 0, t: -1 };
    root.innerHTML = `
      <div class="dp-controls">
        <button class="dp-btn" data-a="step">Next</button>
        <button class="dp-btn ghost" data-a="back">Back</button>
        <button class="dp-btn ghost" data-a="reset">Reset</button>
        <div class="dp-presets">${PRESETS.map((p, i) => `<button class="dp-preset" data-p="${i}">[${p}]</button>`).join('')}</div>
      </div>
      <div class="dp-label">nums, sorted</div>
      <div class="dp-nums"></div>
      <div class="dp-label">dp[v] = longest run ending at v</div>
      <div class="dp-row dp-table"></div>
      <div class="dp-line"></div>
      <p class="dp-msg" aria-live="polite"></p>
      <div class="dp-legend">
        <span><i class="cur"></i>current x</span>
        <span><i class="rd"></i>read</span>
        <span><i class="wr"></i>written</span>
      </div>`;
    const $ = (s) => root.querySelector(s);

    function load(p) { S.preset = p; S.T = trace(PRESETS[p]); S.t = -1; render(); }

    function render() {
      const { nums, steps, lo, hi } = S.T;
      const st = steps[S.t];
      const dp = st ? st.dp : {};

      $('.dp-nums').innerHTML = nums.map((n, i) => {
        let c = 'dp-num';
        if (st && st.kind !== 'end' && i === st.i) c += ' cur';
        else if (st && (st.kind === 'end' || i < st.i)) c += ' done';
        return `<span class="${c}">${n}</span>`;
      }).join('');

      let cells = '';
      for (let v = lo; v <= hi; v++) {
        let c = 'dp-col';
        if (dp[v] === undefined) c += ' empty';
        if (st && st.kind !== 'end') {
          if (st.read.includes(v)) c += ' rd';
          if (st.write === v) c += ' wr';
        }
        if (st && st.kind === 'end' && dp[v] === st.best) c += ' best';
        cells += `<div class="${c}"><span>${v}</span><b>${dp[v] ?? '·'}</b></div>`;
      }
      $('.dp-table').innerHTML = cells;

      const line = $('.dp-line'), msg = $('.dp-msg');
      msg.className = 'dp-msg';
      if (!st) {
        line.textContent = 'nums.sort(); dp = {}';
        msg.innerHTML = 'Sorted.';
      } else if (st.kind === 'raise') {
        const old = st.val - 1;
        line.textContent = `dp[${st.x}+1] = dp.get(${st.x}, 0) + 1   # ${old} + 1 = ${st.val}`;
        msg.innerHTML = `<b>x = ${st.x}</b>, choice 1: raise it to <b>${st.x + 1}</b>. `
          + (old ? `It extends the run ending at ${st.x} (length ${old}).` : `No run ends at ${st.x} yet, so it starts a new one.`)
          + ` <b>dp[${st.x + 1}] = ${st.val}</b>`;
      } else if (st.kind === 'keep') {
        const old = st.val - 1;
        line.textContent = `dp[${st.x}] = dp.get(${st.x}-1, 0) + 1   # ${old} + 1 = ${st.val}`;
        msg.innerHTML = `<b>x = ${st.x}</b>, choice 2: keep it as <b>${st.x}</b>. `
          + (old ? `It extends the run ending at ${st.x - 1} (length ${old}).` : `No run ends at ${st.x - 1}, so it starts a new one.`)
          + ` <b>dp[${st.x}] = ${st.val}</b>`;
      } else {
        line.textContent = `return max(dp.values())   # ${st.best}`;
        msg.className = 'dp-msg ok';
        msg.innerHTML = `Done. The largest value in <b>dp</b> is <b>${st.best}</b>, so the longest run has ${st.best} element${st.best > 1 ? 's' : ''}.`;
      }

      root.querySelectorAll('.dp-preset').forEach((b, i) => b.classList.toggle('on', i === S.preset));
      $('[data-a="step"]').disabled = S.t >= steps.length - 1;
      $('[data-a="back"]').disabled = S.t < 0;
    }

    $('[data-a="step"]').onclick = () => { S.t++; render(); };
    $('[data-a="back"]').onclick = () => { S.t--; render(); };
    $('[data-a="reset"]').onclick = () => { S.t = -1; render(); };
    root.querySelectorAll('.dp-preset').forEach((b) => { b.onclick = () => load(+b.dataset.p); });
    load(0);
  }

  // Fib tree: replay the recursive calls one by one, then fill the DP table. Loops forever.
  // Node indexes follow the markup; edge k connects to node k+1.
  const CALL_ORDER = [0, 1, 3, 7, 13, 14, 8, 4, 9, 10, 2, 5, 11, 12, 6];
  function initFib(root) {
    const nodes = [...root.querySelectorAll('.dp-nodes > g')];
    const edges = [...root.querySelectorAll('.dp-edges line')];
    const cells = [...root.querySelectorAll('.dp-col')];
    const all = [...nodes, ...edges, ...cells];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      all.forEach((el) => el.classList.add('on'));
      return;
    }
    root.classList.add('anim');
    const frames = [];
    CALL_ORDER.forEach((n) => frames.push([350, () => {
      nodes[n].classList.add('on');
      if (n > 0) edges[n - 1].classList.add('on');
    }]));
    frames.push([900, () => {}]);
    cells.forEach((c) => frames.push([400, () => c.classList.add('on')]));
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
    document.querySelectorAll('.dp[data-dp-consecutive]').forEach((root) => {
      if (root.dataset.ready) return;
      root.dataset.ready = '1';
      init(root);
    });
    document.querySelectorAll('.dp[data-dp-fib]').forEach((root) => {
      if (root.dataset.ready) return;
      root.dataset.ready = '1';
      initFib(root);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
