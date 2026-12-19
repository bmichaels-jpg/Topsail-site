/* Topsail Solutions: hero search demo, live sample showcase, quiet entrances.
   Everything here is progressive: without this file the pages still read and work. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: a customer's search (made-up businesses) ---------- */
  var ss = document.querySelector('.ss');
  if (ss) {
    var SCENES = [
      { q: 'yoga studio near me', cat: 'Yoga studio', client: 'Fern Hollow Yoga',
        others: ['Willow Street Yoga', 'Sunrise Yoga Loft'], d: ['1.4 mi', '2.1 mi', '0.8 mi'], h: ['8 PM', '7 PM', '8 PM'] },
      { q: 'mobile detailing near me', cat: 'Car detailing', client: 'Northstar Mobile Detailing',
        others: ['Shine Crew Auto Spa', 'Bayside Car Care'], d: ['1.1 mi', '2.3 mi', '1.8 mi'], h: ['6 PM', '5 PM', '6 PM'] },
      { q: 'mobile blood draw near me', cat: 'Mobile lab service', client: 'Kestrel Mobile Lab',
        others: ['Metro Lab Visits', 'CareDraw at Home'], d: ['2.0 mi', '2.6 mi', '3.1 mi'], h: ['5 PM', '4 PM', '6 PM'] }
    ];
    var q = ss.querySelector('.ss-q'), cap = ss.querySelector('.ss-cap'), items = ss.querySelectorAll('.ss-item'),
        pins = ss.querySelectorAll('.ss-pin'), sheet = ss.querySelector('.ss-sheet b');
    var timers = [], running = false, visible = true, idx = 1, played = false;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function fill(s) {
      var names = [s.others[0], s.others[1], s.client];
      items.forEach(function (li, i) {
        li.querySelector('b').textContent = names[i];
        li.querySelector('.m').textContent = s.cat + ' \u00b7 ' + s.d[i];
        li.querySelector('.o').innerHTML = '<em>Open</em> \u00b7 Closes ' + s.h[i];
      });
      sheet.textContent = s.client;
    }
    function order(after) {
      /* items: 0 and 1 are other businesses, 2 is the client */
      var pos = after ? [1, 2, 0] : [0, 1, 2];
      items.forEach(function (li, i) { li.style.setProperty('--pos', pos[i]); });
      pins.forEach(function (p, i) { p.classList.toggle('on', after && i === 2); });
    }
    function setCap(after) {
      cap.innerHTML = after
        ? '<b>After:</b> a complete profile, new reviews and weekly posts'
        : '<b>Before:</b> an incomplete profile and few reviews';
    }
    function finalState(s) {
      fill(s); q.textContent = s.q; order(true); setCap(true);
      ss.classList.add('after'); ss.classList.remove('typing', 'calling', 'tap');
    }
    function play() {
      var s = SCENES[idx % SCENES.length]; idx++;
      ss.classList.remove('after', 'calling', 'tap'); ss.classList.add('typing');
      fill(s); order(false); setCap(false); q.textContent = '';
      var t = 300;
      for (var i = 1; i <= s.q.length; i++) {
        (function (n) { later(function () { q.textContent = s.q.slice(0, n); }, t + n * 65); })(i);
      }
      t += s.q.length * 65 + 350;
      later(function () { ss.classList.remove('typing'); }, t);
      later(function () { ss.classList.add('after'); order(true); setCap(true); }, t += 2200);
      later(function () { ss.classList.add('tap'); }, t += 1700);
      later(function () { ss.classList.add('calling'); }, t += 450);
      later(function () { ss.classList.remove('calling', 'tap'); }, t += 2200);
      later(next, t += 700);
    }
    function next() { if (running && visible && !document.hidden) play(); else running = false; }
    function start(first) { if (!running) { running = true; clear(); if (first) later(play, 2600); else play(); } }
    if (still) { finalState(SCENES[0]); }
    else {
      finalState(SCENES[0]);
      if ('IntersectionObserver' in window) {
        var heroObs = new IntersectionObserver(function (es) {
          visible = es[0].isIntersecting;
          if (visible) start(!played); played = true;
        }, { threshold: 0.3 });
        heroObs.observe(ss);
      } else { start(); }
      document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) start(); });
    }
  }

  /* ---------- sample sites, live in a laptop and a phone ---------- */
  var show = document.querySelector('.show');
  if (show) {
    var tabs = show.querySelectorAll('.show-tab'), panes = show.querySelectorAll('.pane'),
        capName = show.querySelector('.show-cap b'), capDesc = show.querySelector('.show-cap span'),
        open = show.querySelector('.show-open'), cur = 0, auto = !still, rot = null, seen = false, scrollAnim = null;
    function scale() {
      show.querySelectorAll('.scr').forEach(function (scr) {
        var f = scr.querySelector('iframe'); var w = scr.clientWidth;
        scr.style.setProperty('--s', (w / (scr.closest('.lap') ? 1280 : 390)).toFixed(4));
      });
    }
    function load(i) {
      show.querySelectorAll('.pane[data-i="' + i + '"]').forEach(function (p) {
        if (p.querySelector('iframe')) return;
        var f = document.createElement('iframe');
        f.src = p.getAttribute('data-src'); f.tabIndex = -1; f.title = '';
        f.setAttribute('aria-hidden', 'true');
        f.setAttribute('scrolling', 'no');
        f.addEventListener('load', function () {
          /* hide the scrollbar inside the frame so the page fills the screen edge to edge (Windows shows one) */
          try { var st = f.contentDocument.createElement('style'); st.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}'; f.contentDocument.head.appendChild(st); } catch (e) {}
          f.classList.add('ok'); if (+p.getAttribute('data-i') === cur) glide();
        });
        p.appendChild(f);
      });
    }
    function glide() {
      /* slowly scroll the laptop's page so visitors see more than the top */
      if (still) return;
      cancelAnimationFrame(scrollAnim);
      var f = show.querySelector('.lap .pane[data-i="' + cur + '"] iframe');
      try {
        var w = f && f.contentWindow; if (!w || !w.document.body) return;
        var max = Math.min(1600, w.document.documentElement.scrollHeight - 800), t0 = null;
        w.scrollTo(0, 0);
        var step = function (ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0 - 1200) / 7000);
          if (p > 0) w.scrollTo(0, max * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2));
          if (p < 1) scrollAnim = requestAnimationFrame(step);
        };
        scrollAnim = requestAnimationFrame(step);
      } catch (e) {}
    }
    function pick(i, byUser) {
      cur = i;
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      panes.forEach(function (p) { p.classList.toggle('on', +p.getAttribute('data-i') === i); });
      var t = tabs[i];
      capName.textContent = t.getAttribute('data-name'); capDesc.textContent = t.getAttribute('data-desc');
      open.href = t.getAttribute('data-href'); open.textContent = 'Open ' + t.getAttribute('data-name');
      if (seen) { load(i); glide(); }
      if (byUser) { auto = false; clearInterval(rot); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); var n = (i + k + tabs.length) % tabs.length; pick(n, true); tabs[n].focus(); }
      });
    });
    function rotate(on) {
      clearInterval(rot);
      if (on && auto) rot = setInterval(function () { pick((cur + 1) % tabs.length); }, 10000);
    }
    if ('ResizeObserver' in window) { var showRO = new ResizeObserver(scale); showRO.observe(show); }
    window.addEventListener('resize', scale); scale();
    var showObs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !seen) { seen = true; load(cur); }
      rotate(vis);
    }, { rootMargin: '200px 0px' }) : null;
    if (showObs) showObs.observe(show); else { seen = true; load(cur); }
    pick(0);
  }

  /* ---------- one quiet entrance per section ---------- */
  if (!still && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('main > section:not(.hero):not(.for) > .wrap > header, main > section:not(.hero):not(.for) > .wrap > h2, .ex-row > :last-child, .rack');
    if (targets.length) {
      document.documentElement.classList.add('rv');
      var rvObs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -12% 0px' });
      targets.forEach(function (el) { if (!el.classList.contains('rack')) el.setAttribute('data-rv', ''); rvObs.observe(el); });
    }
  }
})();
