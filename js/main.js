/* Portfolio behaviour: menu, section highlight, route drawing, and the reader. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var IMG = 'assets/img/';

  // Multi-page documents: images live in assets/pages/<key>/01.webp, 02.webp, ...
  function doc(title, key, pages) {
    var list = [];
    for (var i = 1; i <= pages; i++) {
      list.push({ src: 'assets/pages/' + key + '/' + (i < 10 ? '0' : '') + i + '.webp', alt: title + ', page ' + i });
    }
    return { title: title, pdf: 'assets/docs/' + key + '.pdf', items: list };
  }
  function images(title, items) {
    return { title: title, items: items.map(function (it) { return { src: IMG + it[0] + '.webp', alt: it[1], title: it[1] }; }) };
  }

  var COLLECTIONS = {
    'naaritive': doc('NaariTive', 'naaritive', 18),
    'her': doc('HER.', 'her', 12),
    'campus-edit': doc('The Campus Edit', 'campus-edit', 12),
    'loopsip': doc('LoopSip PR Campaign', 'loopsip', 7),
    'student-reporter-02': doc('Student Reporter, Vol. 65 Issue 02', 'student-reporter-02', 2),
    'student-reporter-15': doc('Student Reporter, Vol. 65 Issue 15', 'student-reporter-15', 2),
    'pgi-script': doc('PGI: Between Struggle and Hope', 'pgi-script', 16),
    'her-eyes-tell': doc('Her Eyes Tell', 'her-eyes-tell', 4),
    'jaspinder-kaur-cv': doc('Jaspinder Kaur, CV', 'jaspinder-kaur-cv', 1),
    'sleepo': images('SLEEPO', [
      ['sleepo-emotional', 'The Emotional Appeal'],
      ['sleepo-poetic', 'The Poetic Appeal'],
      ['sleepo-sensory', 'The Sensory / Lifestyle Appeal'],
      ['sleepo-humorous', 'The Humorous Appeal'],
      ['sleepo-slice-of-life', 'Slice of Life Appeal']
    ]),
    'posters': images('Miscellaneous Works', [
      ['poster-pick-speak-repeat', 'Communis Club, Session 02'],
      ['poster-activity-clubs', 'Student Activity Clubs'],
      ['poster-go-vote', 'Voter Awareness'],
      ['poster-health-check', 'Health Check Day'],
      ['poster-refusal', 'Feature Creative, NaariTive'],
      ['poster-grey-area', 'Communis Club, Session 01']
    ]),
    'press-release': images('Press Release', [['press-release', 'Department Press Release']]),
    'lead-story': images('Lead Story', [['lead-story', 'Lead Story, Student Reporter']]),
    'feature-classroom': images('Feature', [['feature-classroom', 'Choosing the Classroom Again']]),
    'instagram': images('@she._.writes13', [['instagram-profile', '@she._.writes13'], ['instagram-grid', '@she._.writes13']]),
    'tess': images('TESS', [['tess', 'TESS: The English Studio and Skills']])
  };
  // The NaariTive feature: its three magazine pages, then the plain-text version.
  COLLECTIONS['feature-refusal'] = {
    title: 'When Refusal Becomes Resistance',
    items: COLLECTIONS.naaritive.items.slice(13, 16).concat([
      { src: IMG + 'feature-naaritive-text.webp', alt: 'Text of the article When a Woman Decides to Flip the Script' }
    ])
  };

  function $(id) { return document.getElementById(id); }

  /* Reader */
  var viewer = $('viewer'), stage = $('viewer-stage'), img = $('viewer-img');
  var current = null, index = 0;

  function setZoom(on) {
    viewer.classList.toggle('zoomed', on);
    $('viewer-zoom').setAttribute('aria-pressed', String(on));
    $('viewer-zoom').textContent = on ? 'Fit page' : 'Zoom in';
    stage.scrollTo(0, 0);
  }
  function show(i) {
    index = Math.max(0, Math.min(current.items.length - 1, i));
    var item = current.items[index], many = current.items.length > 1;
    img.src = item.src;
    img.alt = item.alt;
    $('viewer-title').textContent = item.title || current.title;
    $('viewer-count').textContent = many ? (index + 1) + ' / ' + current.items.length : '';
    $('viewer-prev').hidden = index === 0;
    $('viewer-next').hidden = index === current.items.length - 1;
    stage.scrollTo(0, 0);
    [index + 1, index - 1].forEach(function (n) {
      if (current.items[n]) { new Image().src = current.items[n].src; }
    });
  }
  function open(key, start) {
    current = COLLECTIONS[key];
    $('viewer-pdf').hidden = !current.pdf;
    if (current.pdf) { $('viewer-pdf').href = current.pdf; }
    setZoom(false);
    show(start - 1);
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    stage.focus();
  }
  function step(by) { if (current.items[index + by]) { show(index + by); } }

  if (viewer && viewer.showModal) {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('[data-open]');
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button) { return; }
      if (!COLLECTIONS[link.dataset.open]) { return; }
      e.preventDefault();
      open(link.dataset.open, Number(link.dataset.start) || 1);
    });
    img.addEventListener('load', function () { viewer.style.setProperty('--natural', img.naturalWidth + 'px'); });
    img.addEventListener('click', function () { setZoom(!viewer.classList.contains('zoomed')); });
    $('viewer-zoom').addEventListener('click', function () { setZoom(!viewer.classList.contains('zoomed')); });
    $('viewer-close').addEventListener('click', function () { viewer.close(); });
    $('viewer-prev').addEventListener('click', function () { step(-1); });
    $('viewer-next').addEventListener('click', function () { step(1); });
    viewer.addEventListener('close', function () {
      if (viewer.open) { return; }
      document.documentElement.style.overflow = '';
      img.removeAttribute('src');
    });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { step(-1); }
      if (e.key === 'ArrowRight') { step(1); }
    });
    // Swipe between pages while the page is not zoomed
    var x0 = null, y0 = null;
    stage.addEventListener('touchstart', function (e) {
      x0 = e.touches.length === 1 ? e.touches[0].clientX : null;
      y0 = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (x0 === null || viewer.classList.contains('zoomed')) { return; }
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) { step(dx < 0 ? 1 : -1); }
    }, { passive: true });
  }

  /* Videos: a play button over the poster, and only one playing at a time */
  var videos = document.querySelectorAll('video');
  videos.forEach(function (v) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'player-btn';
    btn.setAttribute('aria-label', 'Play: ' + v.getAttribute('aria-label'));
    btn.innerHTML = '<span><svg aria-hidden="true"><use href="#i-play"/></svg></span>';
    v.controls = false;
    v.after(btn);
    btn.addEventListener('click', function () {
      btn.remove();
      v.controls = true;
      v.play();
      v.focus();
    });
    v.addEventListener('play', function () {
      videos.forEach(function (o) { if (o !== v) { o.pause(); } });
    });
  });

  /* Phone menu */
  var nav = $('nav'), toggle = document.querySelector('.bar-toggle');
  function menu(on) {
    nav.classList.toggle('open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.textContent = on ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) { menu(false); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); toggle.focus(); }
  });

  /* Highlight the current section, and draw the route when it comes into view */
  var route = document.querySelector('.route');
  if (!('IntersectionObserver' in window)) { route.classList.add('drawn'); return; }
  var links = {};
  nav.querySelectorAll('a').forEach(function (a) { links[a.hash.slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var a = links[en.target.id];
      if (!a) { return; }
      a.classList.toggle('here', en.isIntersecting);
      if (en.isIntersecting) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('section[id]').forEach(function (s) { spy.observe(s); });

  var draw = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { route.classList.add('drawn'); draw.disconnect(); }
  }, { threshold: 0.25 });
  draw.observe(route);
})();
