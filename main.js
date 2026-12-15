(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Entrances on text pages: each marked part rises in turn.
  var parts = document.querySelectorAll('[data-reveal]');
  parts.forEach(function (el, i) { el.style.setProperty('--d', (i % 6) * 80 + 'ms'); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    parts.forEach(function (el) { io.observe(el); });
  } else {
    parts.forEach(function (el) { el.classList.add('in'); });
  }

  // The plate viewer: one picture at a time, like turning the leaves of a folio.
  var viewer = document.querySelector('.viewer');
  if (!viewer) return;
  var plates = Array.prototype.slice.call(viewer.querySelectorAll('.plate'));
  var count = document.querySelector('.count');
  var indexEl = document.querySelector('.index');
  var indexBtn = document.querySelector('[data-index]');
  var n = plates.length, cur = 0;

  function load(i) {
    var img = plates[(i + n) % n].querySelector('img');
    if (img && img.loading === 'lazy') img.loading = 'eager';
  }
  function show(i, fromHash) {
    cur = (i + n) % n;
    plates.forEach(function (p, k) {
      p.classList.toggle('is-on', k === cur);
      p.setAttribute('aria-hidden', k === cur ? 'false' : 'true');
    });
    if (count) count.textContent = (cur + 1) + ' / ' + n;
    load(cur + 1); load(cur - 1);
    if (!fromHash) history.replaceState(null, '', '#' + (cur + 1));
  }
  function closeIndex() {
    if (!indexEl || indexEl.hidden) return;
    indexEl.hidden = true;
    indexBtn.textContent = 'Index';
    indexBtn.setAttribute('aria-expanded', 'false');
  }

  document.querySelector('[data-prev]').addEventListener('click', function () { closeIndex(); show(cur - 1); });
  document.querySelector('[data-next]').addEventListener('click', function () { closeIndex(); show(cur + 1); });
  plates.forEach(function (p) { p.querySelector('img').addEventListener('click', function () { show(cur + 1); }); });

  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { closeIndex(); show(cur + 1); }
    else if (e.key === 'ArrowLeft') { closeIndex(); show(cur - 1); }
    else if (e.key === 'Escape') closeIndex();
  });

  var x0 = null;
  viewer.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  });

  if (indexEl && indexBtn) {
    plates.forEach(function (p, k) {
      var src = p.querySelector('img');
      var b = document.createElement('button');
      b.type = 'button';
      var t = document.createElement('img');
      t.src = src.dataset.thumb || src.src; t.alt = ''; t.loading = 'lazy';
      var s = document.createElement('span');
      s.textContent = p.dataset.title;
      b.appendChild(t); b.appendChild(s);
      b.setAttribute('aria-label', 'Show ' + p.dataset.title);
      b.addEventListener('click', function () { closeIndex(); show(k); plates[k].querySelector('img').focus({ preventScroll: true }); });
      indexEl.appendChild(b);
    });
    indexBtn.addEventListener('click', function () {
      var open = indexEl.hidden;
      indexEl.hidden = !open;
      indexBtn.textContent = open ? 'Close index' : 'Index';
      indexBtn.setAttribute('aria-expanded', String(open));
    });
  }

  var start = parseInt(location.hash.slice(1), 10);
  show(start >= 1 && start <= n ? start - 1 : 0, true);
})();
