// Page transitions. The outgoing and incoming content get different names, so
// the old page fades where it is even if it was scrolled.
(function () {
  function name(value) {
    var el = document.querySelector('.content');
    if (el) el.style.viewTransitionName = value;
  }
  addEventListener('pageswap', function (e) { if (e.viewTransition) name('page-out'); });
  addEventListener('pagereveal', function () { name(''); });
  addEventListener('pageshow', function () { name(''); });

  // Same fade for changes within a page, like the category filter.
  window.fadeContent = function (update) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
    name('page-out');
    document.startViewTransition(function () { update(); name(''); });
  };

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.post-body > h2[id]').forEach(function (h) {
      var a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + h.id;
      a.textContent = '#';
      a.setAttribute('aria-label', 'Link to this section');
      h.prepend(a);
    });
    document.querySelectorAll('.content a[href^="http"]').forEach(function (a) {
      if (a.host !== location.host) { a.target = '_blank'; a.rel = 'noopener'; }
    });
  });
})();
