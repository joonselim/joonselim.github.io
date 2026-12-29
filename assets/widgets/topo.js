// LeetCode 3530 post: greedy vs best order loop.
(() => {
  if (window.__topoWidgets) return;
  window.__topoWidgets = true;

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

  const CASE = {
    edges: [[1, 2], [0, 3], [1, 4], [2, 3], [1, 3]], score: [50913, 47946, 97391, 27488, 69147],
    at: [[60, 180], [60, 90], [250, 66], [440, 130], [250, 20]], h: 205,
  };
  const HW = 52, HH = 16;

  // Point where the segment from b to a leaves b's box.
  const border = ([ax, ay], [bx, by]) => {
    const dx = ax - bx, dy = ay - by;
    const t = Math.min(HW / Math.abs(dx || 1e-9), HH / Math.abs(dy || 1e-9));
    return [bx + dx * t, by + dy * t];
  };
  function graph({ edges, score, at, h }) {
    const lines = edges.map(([u, v]) => {
      const [x1, y1] = border(at[v], at[u]), [x2, y2] = border(at[u], at[v]);
      const a = Math.atan2(y2 - y1, x2 - x1);
      const p = (d) => `${x2 - 8 * Math.cos(a + d)},${y2 - 8 * Math.sin(a + d)}`;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polygon class="tp-head" points="${x2},${y2} ${p(0.4)} ${p(-0.4)}"/>`;
    }).join('');
    const nodes = at.map(([x, y], i) => `<g data-n="${i}"><rect x="${x - HW}" y="${y - HH}" width="${2 * HW}" height="${2 * HH}" rx="4"/><text class="id" x="${x - HW + 10}" y="${y}">${i}</text><text class="sc" x="${x + HW - 10}" y="${y}">${score[i]}</text></g>`).join('');
    const label = `Graph with edges ${edges.map(([u, v]) => `${u} to ${v}`).join(', ')}. Scores: ${score.join(', ')}.`;
    return `<svg class="tp-graph" viewBox="0 0 500 ${h}" role="img" aria-label="${label}">${lines}${nodes}</svg>`;
  }

  function initGreedy(root) {
    const c = CASE;
    const rows = [['greedy', [1, 0, 4, 2, 3]], ['best', [1, 0, 2, 3, 4]]];
    root.innerHTML = graph(c) + rows.map(([name, order]) => {
      const total = order.reduce((s, x, i) => s + c.score[x] * (i + 1), 0);
      return `<div class="tp-head-row"><span>${name}</span><span class="tp-total">${total}</span></div>
        <div class="tp-order">${order.map((x, i) => `<div class="tp-cell${x === 3 ? ' three' : ''}"><b>${x}</b><small>${c.score[x]}×${i + 1}</small></div>`).join('')}</div>`;
    }).join('');
    const nodes = [...root.querySelectorAll('[data-n]')];
    const totals = [...root.querySelectorAll('.tp-total')];
    const cells = [...root.querySelectorAll('.tp-order')].map((o) => [...o.children]);
    if (reduced()) { cells.flat().forEach((e) => e.classList.add('on')); return; }
    const clear = () => nodes.forEach((n) => n.classList.remove('done'));
    const reset = () => { clear(); cells.flat().forEach((e) => e.classList.remove('on')); totals.forEach((t) => t.classList.add('tp-hide')); };
    loop([
      [800, reset],
      ...rows.flatMap(([, order], r) => [
        [500, clear],
        ...order.map((x, i) => [800, () => { nodes[x].classList.add('done'); cells[r][i].classList.add('on'); }]),
        [r ? 3500 : 1200, () => totals[r].classList.remove('tp-hide')],
      ]),
    ]);
  }

  function boot() {
    const run = (sel, fn) => document.querySelectorAll(sel).forEach((r) => {
      if (r.dataset.ready) return;
      r.dataset.ready = '1';
      fn(r);
    });
    run('[data-topo-greedy]', initGreedy);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
