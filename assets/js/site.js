/* Ziprion Tech — shared behaviour for every page (homepage + service pages).
   Plain JavaScript, no dependencies. */

// Mobile menu (called from onclick attributes in the markup)
function toggleMenu(force) {
  var menu = document.getElementById('mobileMenu');
  if (!menu) return;
  var open = typeof force === 'boolean' ? force : !menu.classList.contains('open');
  menu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open); // stop the page behind from scrolling
  var burger = document.getElementById('hamburger');
  if (burger) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
}
document.querySelectorAll('[data-menu-toggle]').forEach(function (b) { b.addEventListener('click', function () { toggleMenu(); }); });
document.querySelectorAll('[data-menu-close]').forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
document.addEventListener('keydown', function (e) {
  var menu = document.getElementById('mobileMenu');
  if (e.key === 'Escape' && menu && menu.classList.contains('open')) toggleMenu(false);
});

(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var contactHref = document.body.getAttribute('data-contact') || '#contact';

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Nav background on scroll
  var nav = document.getElementById('navbar');

  // Scroll progress bar
  var pb = document.createElement('div');
  pb.className = 'scroll-progress';
  document.body.appendChild(pb);

  // Mobile sticky call-to-action
  var sc = document.createElement('div');
  sc.className = 'mobile-sticky-cta';
  var scText = document.createElement('span');
  scText.className = 'cta-text';
  scText.textContent = 'Ready to build?';
  var scBtn = document.createElement('a');
  scBtn.className = 'cta-btn';
  scBtn.href = contactHref;
  scBtn.textContent = 'Get a Quote';
  sc.appendChild(scText);
  sc.appendChild(scBtn);
  document.body.appendChild(sc);

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    var dh = document.documentElement.scrollHeight - window.innerHeight;
    pb.style.width = (dh > 0 ? (y / dh) * 100 : 0) + '%';
    var show = y > 400;
    sc.classList.toggle('visible', show);
    document.body.classList.toggle('cta-visible', show);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal-on-scroll animations
  document.querySelectorAll('.port-grid, .srv-grid, .tier-grid, .founder-grid, .sp-deliver-grid, .sp-cases').forEach(function (g) {
    g.classList.add('stagger-reveal');
  });
  var targets = document.querySelectorAll('.reveal, .reveal-grid, .stagger-reveal, .section-title');
  // Photos with the wipe-in effect are fully clipped before they reveal, and the browser reports a
  // clipped element as "not visible" — so we watch each photo's (unclipped) parent instead.
  var wipes = document.querySelectorAll('.img-reveal');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('vis'); });
    wipes.forEach(function (el) { el.classList.add('vis'); });
  } else {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        if (t._wipes) t._wipes.forEach(function (w) { w.classList.add('vis'); });
        else t.classList.add('vis');
        obs.unobserve(t);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { obs.observe(el); });
    wipes.forEach(function (el) {
      var watch = el.parentElement;
      if (watch.classList.contains('vis') && !watch._wipes) { el.classList.add('vis'); return; }
      if (!watch._wipes) {
        watch._wipes = [];
        if (watch.matches('.reveal, .reveal-grid, .stagger-reveal, .section-title')) {
          // parent is already observed for its own reveal: reveal it together with the photo
          watch._wipes.push(watch);
        }
        obs.observe(watch);
      }
      watch._wipes.push(el);
    });
  }


  // Gentle parallax on photos marked with data-parallax
  var px = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (px.length && !reduceMotion) {
    var ticking = false;
    var updateParallax = function () {
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.getAttribute('data-parallax'));
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }

  // "Live" telemetry value in the homepage hero card
  var live = document.getElementById('hv-live');
  if (live) {
    setInterval(function () {
      live.textContent = (40 + Math.random() * 5).toFixed(1);
      live.classList.add('tick');
      setTimeout(function () { live.classList.remove('tick'); }, 300);
    }, 1800);
  }
})();

/* ======================================================================
   ANIMATION PACK — page transitions, rotating words, count-ups,
   card spotlight, tag pop-ins, back-to-top ring
   ====================================================================== */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --- Second glow orb behind sub-pages ---
  var bg = document.querySelector('.sp-bg');
  if (bg) {
    var orb = document.createElement('span');
    orb.className = 'orb2';
    bg.appendChild(orb);
  }

  // --- Back-to-top button with progress ring ---
  var top = document.createElement('button');
  top.className = 'to-top';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg class="ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="track" cx="26" cy="26" r="24"/><circle class="bar" cx="26" cy="26" r="24"/></svg>' +
    '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(top);
  var bar = top.querySelector('.bar');
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  function ring() {
    var dh = document.documentElement.scrollHeight - window.innerHeight;
    var p = dh > 0 ? window.scrollY / dh : 0;
    bar.style.strokeDashoffset = (150.8 * (1 - p)).toFixed(1);
    top.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', ring, { passive: true });
  ring();

  // --- Tags pop in one by one ---
  var popGroups = document.querySelectorAll('.sp-stack, .founder-tags');
  popGroups.forEach(function (g) {
    g.classList.add('pop-in');
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', i); });
  });


  // --- Page transitions: fade out before going to another page of this site ---
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page (e.g. #anchor)
    e.preventDefault();
    document.body.classList.add('page-leaving');
    setTimeout(function () { location.href = url.href; }, 260);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) document.body.classList.remove('page-leaving'); // back/forward cache
  });

  // --- Observer for pop-ins and count-ups ---
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      if (en.target.classList.contains('pop-in')) en.target.classList.add('vis');
      if (en.target.hasAttribute('data-count')) countUp(en.target);
    });
  }, { threshold: 0.3 });
  popGroups.forEach(function (g) { io.observe(g); });

  // --- Count-up numbers (e.g. "100%" and "24/7" in the Home hero) ---
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start = performance.now(), dur = 1600;
    el.classList.add('counting');
    (function step(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step); else el.classList.remove('counting');
    })(start);
  }
  document.querySelectorAll('.stat-num').forEach(function (el) {
    var m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m || parseInt(m[1], 10) < 5) return; // skip small numbers like "1 Team"
    el.setAttribute('data-count', m[1]);
    el.setAttribute('data-suffix', m[2]);
    el.textContent = '0' + m[2];
    io.observe(el);
  });

  // --- Rotating headline words ---
  document.querySelectorAll('.word-rotator').forEach(function (rot) {
    var words = (rot.getAttribute('data-words') || '').split('|').filter(Boolean);
    var w = rot.querySelector('.wr-word');
    if (!w || words.length < 2) return;
    var i = 0;
    setInterval(function () {
      w.classList.add('out');
      setTimeout(function () {
        i = (i + 1) % words.length;
        w.textContent = words[i];
        w.classList.remove('out');
        w.classList.add('in-start');
        void w.offsetWidth; // restart transition
        w.classList.remove('in-start');
      }, 450);
    }, 2800);
  });

  // --- Mouse-follow spotlight on cards ---
  if (finePointer) {
    document.querySelectorAll('.tier, .srv, .port-card, .founder, .sp-deliver, .sp-case, .pl-node, .sp-rel, .belief').forEach(function (card) {
      card.classList.add('spot');
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
})();
