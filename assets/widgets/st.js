// LeetCode 3501 post: segment tree loop, trade loop, and a three-step query stepper.
(() => {
  if (window.__stWidgets) return;
  window.__stWidgets = true;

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

  // Build the tree bottom-up, then light the three nodes that cover arr[1..5].
  function initTree(root) {
    const lv = (k) => [...root.querySelectorAll(`.l${k}`)];
    const hits = [...root.querySelectorAll('.st-nodes .hit')];
    const q = root.querySelector('.st-q'), res = root.querySelector('.st-res');
    const all = [...root.querySelectorAll('.st-nodes > g, .st-edges line'), q, res];
    if (reduced()) { all.forEach((e) => e.classList.add('on')); hits.forEach((h) => h.classList.add('lit')); return; }
    root.classList.add('anim');
    loop([
      [900, () => lv(0).forEach((e) => e.classList.add('on'))],
      [900, () => lv(1).forEach((e) => e.classList.add('on'))],
      [900, () => lv(2).forEach((e) => e.classList.add('on'))],
      [1300, () => lv(3).forEach((e) => e.classList.add('on'))],
      [1000, () => q.classList.add('on')],
      ...hits.map((h) => [600, () => h.classList.add('lit')]),
      [2600, () => res.classList.add('on')],
      [700, () => { all.forEach((e) => e.classList.remove('on')); hits.forEach((h) => h.classList.remove('lit')); }],
    ]);
  }

  // 110001001: mark the two 0 blocks, turn the 1 between them off, then turn all six on.
  function initTrade(root) {
    const cells = [...root.querySelectorAll('.tc')];
    const zeros = [2, 3, 4, 6, 7], mid = 5;
    zeros.forEach((i) => cells[i].classList.add('z'));
    const reset = () => {
      root.classList.remove('s1', 's4');
      cells.forEach((c) => c.classList.remove('off', 'won'));
      cells[mid].textContent = '1';
      zeros.forEach((i) => { cells[i].textContent = '0'; });
    };
    const off = () => { cells[mid].textContent = '0'; cells[mid].classList.add('off'); };
    const on = () => [...zeros, mid].forEach((i) => { cells[i].textContent = '1'; cells[i].classList.remove('off'); cells[i].classList.add('won'); });
    if (reduced()) { root.classList.add('s1', 's4'); return; }
    loop([
      [1000, reset],
      [1400, () => root.classList.add('s1')],
      [1200, off],
      [1000, on],
      [2600, () => root.classList.add('s4')],
    ]);
  }

  const PRESETS = [
    { s: '1000100', queries: [[1, 5], [0, 6], [0, 4]] },
    { s: '0100', queries: [[0, 3], [0, 2], [1, 3]] },
    { s: '0010001101000110', queries: [[0, 15], [2, 12], [4, 9]] },
  ];

  // Same steps as the Python, recorded per query.
  function trace({ s, queries }) {
    const t = '1' + s + '1';
    const arr = [1];
    let ones = -1;
    for (let i = 1; i < t.length; i++) {
      if (t[i] === '1') ones++;
      if (t[i] === t[i - 1]) arr[arr.length - 1]++; else arr.push(1);
    }
    const stacked = [...arr];
    for (let i = 1; i < arr.length; i++) stacked[i] += stacked[i - 1];
    const size = arr.length;
    const tree = Array(2 * size).fill(0);
    const leaves = {};
    for (let i = 1; i < size - 2; i += 2) { tree[size + i] = arr[i] + arr[i + 2]; leaves[i] = tree[size + i]; }
    for (let i = size - 1; i > 0; i--) tree[i] = Math.max(tree[2 * i], tree[2 * i + 1]);
    const bisect = (x) => {
      let lo = 0, hi = stacked.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (stacked[m] <= x) lo = m + 1; else hi = m; }
      return lo;
    };

    const steps = [{ line: `ones = ${ones}`, msg: 'Blocks counted.' }];
    const ans = [];
    for (const [ql, qr] of queries) {
      const begin = ql + 1, end = qr + 1;
      const a1 = bisect(begin), a2 = bisect(end);
      const range = { begin, end };
      steps.push({ ...range, rd: [a1, a2], line: `ans1 = ${a1}, ans2 = ${a2}`, msg: `<b>[${ql}, ${qr}]</b>. Starts in block ${a1}, ends in block ${a2}.` });

      let mx = 0, l = a1 + 1 + size, r = a2 - 2 + size;
      const inside = Object.keys(leaves).map(Number).filter((i) => i >= a1 + 1 && i < a2 - 2);
      while (l < r) {
        if (l % 2 === 1) { mx = Math.max(mx, tree[l]); l++; }
        if (r % 2 === 1) { r--; mx = Math.max(mx, tree[r]); }
        l >>= 1; r >>= 1;
      }
      steps.push({
        ...range, rd: [a1, a2], wr: inside,
        line: inside.length ? `tree max over pairs ${inside.join(', ')} = ${mx}` : 'no pair fully inside   # 0',
        msg: `Best pair fully inside: <b>${mx}</b>.`,
      });

      const edges = {};
      for (const i of new Set([a1, a2 - 2])) {
        if (i % 2 !== 0 && a1 <= i && i + 2 <= a2) {
          let a = arr[i], b = arr[i + 2];
          if (i === a1) a = stacked[a1] - begin;
          if (i + 2 === a2) b = end - stacked[a2 - 1] + 1;
          edges[i] = a + b;
          mx = Math.max(mx, a + b);
        }
      }
      ans.push(mx + ones);
      const ev = Object.entries(edges).map(([i, v]) => `pair ${i}: ${v}`);
      steps.push({
        ...range, rd: [a1, a2], wr: inside, edges,
        line: `${ev.length ? ev.join(', ') + '   ' : ''}mx + ones = ${mx} + ${ones} = ${mx + ones}`,
        msg: `<b>${mx + ones}</b>`,
      });
    }
    steps.push({ line: `return [${ans}]`, msg: `Answer: <b>[${ans}]</b>` });
    return { t, arr, stacked, leaves, steps };
  }

  function initQuery(root) {
    const S = { preset: 0, k: 0 };
    root.innerHTML = `
      <div class="dp-controls">
        <button class="dp-btn" data-a="step">Next</button>
        <button class="dp-btn ghost" data-a="back">Back</button>
        <button class="dp-btn ghost" data-a="reset">Reset</button>
        <div class="dp-presets">${PRESETS.map((p, i) => `<button class="dp-preset" data-p="${i}">"${p.s}"</button>`).join('')}</div>
      </div>
      <div class="dp-label sq-q"></div>
      <div class="sq-wrap"><div class="sq-grid"></div></div>
      <div class="dp-line"></div>
      <p class="dp-msg" aria-live="polite"></p>`;
    const $ = (s) => root.querySelector(s);

    function load(p) { S.preset = p; S.T = trace(PRESETS[p]); S.k = 0; render(); }

    function render() {
      const { t, arr, stacked, leaves, steps } = S.T;
      const st = steps[S.k];
      const p = PRESETS[S.preset];
      $('.sq-q').textContent = `queries ${JSON.stringify(p.queries)}`;
      const grid = $('.sq-grid');
      grid.style.gridTemplateColumns = `auto repeat(${t.length}, 26px)`;

      let h = '<span class="sq-k" style="grid-row:1">t</span>';
      [...t].forEach((c, i) => {
        let cls = 'sq-t';
        if (i === 0 || i === t.length - 1) cls += ' aug';
        if (st.begin !== undefined) cls += i >= st.begin && i <= st.end ? ' in' : ' out';
        h += `<span class="${cls}" style="grid-row:1;grid-column:${i + 2}">${c}</span>`;
      });
      h += '<span class="sq-k" style="grid-row:2">block</span>';
      arr.forEach((len, b) => {
        const start = stacked[b] - len;
        let cls = 'sq-b' + (b % 2 ? ' zero' : '');
        if (st.rd && st.rd.includes(b)) cls += ' rd';
        h += `<span class="${cls}" style="grid-row:2;grid-column:${start + 2} / span ${len}">${len}</span>`;
      });
      h += '<span class="sq-k" style="grid-row:3">gain</span>';
      for (const [k, v] of Object.entries(leaves)) {
        const i = +k, b = i + 1, start = stacked[b] - arr[b];
        let cls = 'sq-g', val = v;
        if (st.wr && st.wr.includes(i)) cls += ' wr';
        if (st.edges && st.edges[i] !== undefined) { cls += ' edge'; val = st.edges[i]; }
        h += `<span class="${cls}" style="grid-row:3;grid-column:${start + 2} / span ${arr[b]}">${val}</span>`;
      }
      grid.innerHTML = h;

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
    run('[data-st-tree]', initTree);
    run('[data-st-trade]', initTrade);
    run('[data-st-query]', initQuery);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
