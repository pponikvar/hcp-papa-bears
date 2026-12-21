// Papa Bears site: scroll reveals, count-up stats, growing chart, nav highlight and photo lightbox.
// Everything is progressive: without JavaScript the page shows in full.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var root = document.documentElement;
  root.classList.add('js');

  function onVisible(els, cb, opts) {
    if (!hasIO) { els.forEach(cb); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); }
      });
    }, opts || { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // 1. Fade sections in as they scroll into view.
  if (!reduce && hasIO) {
    var items = all('.section h2, .section .eyebrow, .section .section-lead, .section .lead, .gallery figure, .stat, .chart, .event, .news, .year li, .steps li, #faq details, .thanks li, .meet-cta, .chat-cta, .quote-band blockquote');
    items.forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (i % 4) * 70 + 'ms'); });
    onVisible(items, function (el) { el.classList.add('in'); });
  }

  // 2. Count the impact numbers up from zero.
  var nums = all('.stat strong');
  nums.forEach(function (el) {
    var target = parseInt(el.textContent.replace(/[^0-9]/g, ''), 10);
    if (!target || reduce) return;
    el.setAttribute('aria-label', el.textContent);
    el.textContent = '0';
    el.dataset.target = target;
  });
  onVisible(nums, function (el) {
    var target = +el.dataset.target;
    if (!target) return;
    var start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, { threshold: 0.6 });

  // 3. Grow the chart bars when the chart comes into view.
  var chart = document.querySelector('.chart');
  if (chart && !reduce && hasIO) {
    chart.classList.add('pre');
    onVisible([chart], function (el) { el.classList.remove('pre'); }, { threshold: 0.35 });
  }

  // 4. Highlight the menu link for the section on screen.
  var links = all('.nav nav a[href^="#"]:not(.btn)');
  if (hasIO && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = byId[e.target.id];
        links.forEach(function (l) { l.classList.remove('active'); l.removeAttribute('aria-current'); });
        if (a) {
          a.classList.add('active'); a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    all('main > section').forEach(function (s) { spy.observe(s); });
  }

  // 5. Photo lightbox: tap a photo to see it large, then swipe or use the arrow keys.
  var shots = all('.gallery figure img');
  if (!shots.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.hidden = true;
  box.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button>' +
    '<button class="lb-prev" aria-label="Previous photo">&#8249;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="lb-next" aria-label="Next photo">&#8250;</button>' +
    '<span class="lb-count" aria-live="polite"></span>';
  document.body.appendChild(box);
  var big = box.querySelector('img'), cap = box.querySelector('figcaption'), count = box.querySelector('.lb-count');
  var idx = 0, lastFocus = null;

  function show(i) {
    idx = (i + shots.length) % shots.length;
    var s = shots[idx];
    big.src = s.currentSrc || s.src;
    big.alt = s.alt;
    var fc = s.closest('figure').querySelector('figcaption');
    cap.textContent = fc ? fc.textContent : '';
    count.textContent = (idx + 1) + ' / ' + shots.length;
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove('lb-open');
    if (lastFocus) lastFocus.focus();
  }
  shots.forEach(function (img, i) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Open photo: ' + img.alt);
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Tab') {
      var f = all('button', box), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
