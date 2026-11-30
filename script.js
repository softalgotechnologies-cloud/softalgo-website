/* Softalgo Technologies — shared behaviour */
(function () {
  // ---- where enquiries are delivered (change to your own inbox) ----
  var DEST_EMAIL = 'softalgotechnologies@gmail.com';
  var FORM_ACTION = 'https://formsubmit.co/' + DEST_EMAIL;   // plain POST (no CORS issues, works offline/file://)
  var IFRAME = 'fsFrame';

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  var navlinks = document.getElementById('navlinks');
  var toggles = [document.getElementById('burger'), document.getElementById('navToggle')].filter(Boolean);
  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = navlinks.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  if (navlinks) {
    navlinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navlinks.classList.remove('open');
        toggles.forEach(function (btn) { btn.setAttribute('aria-expanded', 'false'); });
      });
    });
  }

  // scroll reveal (progressive enhancement)
  var els = document.querySelectorAll('.reveal');
  function revealAll() { els.forEach(function (el) { el.classList.add('in'); }); }
  if ('IntersectionObserver' in window && els.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
    window.setTimeout(revealAll, 2500);
  } else { revealAll(); }

  // show the confirmation only after the form has actually been posted
  function afterPosted(okEl, formEl) {
    var fr = document.getElementById(IFRAME);
    var done = function () {
      if (okEl) okEl.style.display = 'block';
      if (formEl) formEl.reset();
    };
    if (fr) {
      var once = function () { fr.removeEventListener('load', once); done(); };
      fr.addEventListener('load', once);
      setTimeout(function () { fr.removeEventListener('load', once); }, 12000); // safety net
    } else {
      setTimeout(done, 800);
    }
  }

  // hidden iframe so the form posts without leaving the page
  if (!document.getElementById(IFRAME)) {
    var fr = document.createElement('iframe');
    fr.name = IFRAME; fr.id = IFRAME;
    fr.style.cssText = 'display:none;width:0;height:0;border:0';
    fr.setAttribute('title', 'form target');
    document.body.appendChild(fr);
  }

  // ---- enquiry modal (opened by the green buttons) ----
  var modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'enquiryModal';
  modal.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="enqTitle">' +
      '<button class="close" type="button" aria-label="Close" id="enqClose">&times;</button>' +
      '<h3 id="enqTitle">Get a Free Quote</h3>' +
      '<p class="sub">Tell us a little about your project and we\'ll get back to you within one business day.</p>' +
      '<form id="enquiryForm" name="enquiry" method="POST" action="/" data-netlify="true" netlify-honeypot="bot-field" target="' + IFRAME + '">' +
        '<input type="hidden" name="form-name" value="enquiry">' +
        '<p hidden><label>Do not fill this in: <input name="bot-field"></label></p>' +
        '<div class="field"><label for="eq-name">Full name</label><input id="eq-name" name="name" type="text" placeholder="Your name" required></div>' +
        '<div class="field-2">' +
          '<div class="field"><label for="eq-email">Email</label><input id="eq-email" name="email" type="email" placeholder="you@company.com" required></div>' +
          '<div class="field"><label for="eq-mobile">Mobile number</label><input id="eq-mobile" name="mobile" type="tel" placeholder="+91 …" required></div>' +
        '</div>' +
        '<div class="field"><label for="eq-service">Service</label>' +
          '<select id="eq-service" name="service">' +
            '<option>Web Development</option><option>Web Applications</option><option>Custom Software</option>' +
            '<option>UI/UX Design</option><option>AI Automation</option><option>Digital Marketing</option>' +
            '<option>E-commerce</option><option>Managed IT</option><option>Not sure yet</option>' +
          '</select></div>' +
        '<div class="field"><label for="eq-msg">Message</label><textarea id="eq-msg" name="message" placeholder="Tell us what you\'re looking to build…" required></textarea></div>' +
        '<button type="submit" class="btn btn--mint btn--block">Send Enquiry' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4z"/></svg></button>' +
        '<div class="form-ok" id="enqOk">Thanks! Your enquiry has been sent — we\'ll be in touch shortly.</div>' +
        '<p class="form-alt">Nothing happen or no reply? Email us directly at <a href="mailto:' + DEST_EMAIL + '">' + DEST_EMAIL + '</a>.</p>' +
      '</form>' +
    '</div>';
  document.body.appendChild(modal);

  var lastFocus = null;
  function openModal() {
    lastFocus = document.activeElement;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    var f = document.getElementById('eq-name');
    if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.getElementById('enqClose').addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  // green link buttons -> open the form (but not buttons that go to a page, like "View demo")
  document.querySelectorAll('a.btn--mint, a.btn-primary').forEach(function (b) {
    if (b.classList.contains('role-cta')) return;
    b.addEventListener('click', function (e) { e.preventDefault(); openModal(); });
  });

  // WhatsApp buttons: open in a new tab, but fall back to the same tab if a
  // popup blocker or a sandboxed preview stops the new tab from opening.
  document.querySelectorAll('a[href*="wa.me"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var w = null;
      try { w = window.open(a.href, '_blank'); } catch (err) { w = null; }
      if (!w) { window.location.href = a.href; }
    });
  });

  // modal form: post to the iframe, then confirm (and reset)
  var enqForm = document.getElementById('enquiryForm');
  if (enqForm) {
    enqForm.addEventListener('submit', function (e) {
      if (!enqForm.name.value.trim() || !enqForm.email.value.trim() || !enqForm.mobile.value.trim()) {
        e.preventDefault();
        alert('Please fill in your name, email and mobile number.');
        return;
      }
      var ok = document.getElementById('enqOk');
      afterPosted(ok, enqForm);
    });
  }

  // contact page form: same technique
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (ev) {
      if (!form.name.value.trim() || !form.email.value.trim() || !form.msg.value.trim()) {
        ev.preventDefault();
        alert('Please fill in your name, email and message.');
        return;
      }
      var ok = document.getElementById('formOk');
      afterPosted(ok, form);
    });
  }

  // blog category filter
  var filterBar = document.getElementById('filters');
  if (filterBar) {
    var posts = Array.prototype.slice.call(document.querySelectorAll('[data-cat]'));
    filterBar.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-filter]');
      if (!btn) return;
      filterBar.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      posts.forEach(function (p) {
        p.style.display = (f === 'All' || p.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  }

  // newsletter (demo)
  var nl = document.getElementById('newsletterForm');
  if (nl) {
    nl.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = document.getElementById('nlOk');
      if (ok) ok.style.display = 'block';
      nl.reset();
    });
  }
})();

/* portfolio filter (home page) */
(function () {
  var btns = document.querySelectorAll('.filter');
  if (!btns.length) return;
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(btns, function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      var f = b.getAttribute('data-f');
      Array.prototype.forEach.call(document.querySelectorAll('.pf'), function (c) {
        c.style.display = (f === 'all' || c.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  });
})();

/* ================= UX extras: mobile action bar, back-to-top, skip link ================= */
(function () {
  // 1. skip link + main landmark
  var main = document.querySelector('main') || document.querySelector('section');
  if (main) {
    if (!main.id) main.id = 'main';
    var skip = document.createElement('a');
    skip.className = 'skip-link'; skip.href = '#main'; skip.textContent = 'Skip to content';
    document.body.insertBefore(skip, document.body.firstChild);
  }
  // 2. mobile action bar
  var wa = document.querySelector('a[href*="wa.me"]');
  var waHref = wa ? wa.getAttribute('href') : '#';
  var bar = document.createElement('div');
  bar.className = 'mobile-cta';
  bar.innerHTML =
    '<a class="mc-btn mc-primary" href="contact.html">Get Free Quote</a>' +
    '<a class="mc-btn mc-form" href="contact.html#enquiry">Enquiry Form</a>';
  document.body.appendChild(bar);
  // 3. back to top
  var top = document.createElement('button');
  top.className = 'to-top'; top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(top);
  var onScroll = function () { top.classList.toggle('show', window.scrollY > 600); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

/* ================= sticky header state ================= */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var mark = nav.querySelector('.logo-mark, .brand .mark img');
  var darkTop = !!document.querySelector('.hero2, .banner, .page-hero');
  function isMob() { return window.matchMedia('(max-width:1200px)').matches; }
  function st() {
    var solid = window.scrollY > 20 || isMob() || !darkTop;
    nav.classList.toggle('scrolled', solid);
    if (mark) mark.src = 'logo-mark.png';   // one mark works on both header states
  }
  window.addEventListener('scroll', st, { passive: true });
  window.addEventListener('resize', st);
  st();
})();

/* ================= staggered reveals ================= */
(function () {
  var groups = document.querySelectorAll('.grid-3,.grid-4,.steps,.vs-row,.pf-grid');
  Array.prototype.forEach.call(groups, function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) {
      if (c.classList && c.classList.contains('reveal')) c.style.transitionDelay = (i * 70) + 'ms';
    });
  });
})();

/* ================= company intro video ================= */
(function () {
  var v = document.getElementById('introVideo');
  var b = document.getElementById('videoPlay');
  if (!v || !b) return;
  b.addEventListener('click', function () {
    if (v.paused) { v.play(); } else { v.pause(); }
  });
  v.addEventListener('play', function () { b.classList.add('hide'); });
  v.addEventListener('pause', function () { if (!v.ended) b.classList.remove('hide'); });
  v.addEventListener('ended', function () { b.classList.remove('hide'); v.currentTime = 0; });
})();

/* ================= company intro video: autoplay + sound ================= */
(function () {
  var v = document.getElementById('introVideo');
  if (!v) return;
  var play = document.getElementById('videoPlay');
  var snd = document.getElementById('videoSound');

  // try to autoplay (browsers only allow autoplay while muted)
  var p = v.play();
  if (p && p.catch) {
    p.catch(function () { if (play) play.classList.remove('hide'); });
  }
  // fallback button if the browser blocked autoplay
  if (play) {
    play.addEventListener('click', function () {
      v.muted = false; v.play(); play.classList.add('hide'); syncSound();
    });
  }
  function syncSound() {
    if (!snd) return;
    if (v.muted) {
      snd.classList.remove('on');
      snd.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m17 9 4 6M21 9l-4 6"/></svg><span>Sound on</span>';
      snd.setAttribute('aria-label', 'Turn sound on');
    } else {
      snd.classList.add('on');
      snd.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a9 9 0 0 1 0 12"/></svg><span>Sound off</span>';
      snd.setAttribute('aria-label', 'Turn sound off');
    }
  }
  if (snd) {
    snd.addEventListener('click', function () {
      v.muted = !v.muted;
      if (!v.muted) { v.play(); if (play) play.classList.add('hide'); }
      syncSound();
    });
  }
  v.addEventListener('play', function () { if (!v.muted && play) play.classList.add('hide'); });
  syncSound();
})();

/* ================= premium mega menu behaviour ================= */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.nav-item'));
  if (!items.length) return;
  function isMobile() { return window.matchMedia('(max-width:1200px)').matches; }
  function closeAll(except) {
    items.forEach(function (it) {
      if (it === except) return;
      it.classList.remove('open');
      var b = it.querySelector('.nav-link'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  items.forEach(function (it) {
    var btn = it.querySelector('.nav-link');
    if (!btn) return;
    var timer;
    btn.addEventListener('click', function (e) {
      if (!isMobile()) return;                 // desktop uses hover
      e.preventDefault();
      var open = !it.classList.contains('open');
      closeAll(it);
      it.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    it.addEventListener('mouseenter', function () {
      if (isMobile()) return;
      clearTimeout(timer);
      it.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    });
    it.addEventListener('mouseleave', function () {
      if (isMobile()) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        it.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }, 150);                                  // hover-intent: no flicker
    });
    it.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { it.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-item')) closeAll(null);
  });
  var panel = document.getElementById('navlinks');
  if (panel) {
    Array.prototype.forEach.call(panel.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () {
        if (!isMobile()) return;
        panel.classList.remove('open');
        var t = document.getElementById('burger') || document.getElementById('navToggle');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    });
  }
})();

/* ================= "Write a review" modal ================= */
(function () {
  var openBtn = document.getElementById('openReview');
  if (!openBtn) return;

  var starsHtml = '';
  for (var i = 1; i <= 5; i++) {
    starsHtml += '<button type="button" class="star on" data-v="' + i + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">&#9733;</button>';
  }

  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'reviewModal';
  overlay.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="rvTitle">' +
      '<button class="close" type="button" aria-label="Close" id="rvClose">&times;</button>' +
      '<h3 id="rvTitle">Write a review</h3>' +
      '<p class="sub">Tell others about your experience with Softalgo Technologies. We publish only genuine reviews.</p>' +
      '<form id="reviewForm" name="review" method="POST" action="/" data-netlify="true" netlify-honeypot="bot-field" target="fsFrame">' +
        '<input type="hidden" name="form-name" value="review">' +
        '<p hidden><label>Do not fill this in: <input name="bot-field"></label></p>' +
        '<div class="field"><label for="rv-name">Your name</label><input id="rv-name" name="name" type="text" placeholder="Your name" required></div>' +
        '<div class="field"><label for="rv-role">Role and company (optional)</label><input id="rv-role" name="role" type="text" placeholder="e.g. Owner, ABC Traders"></div>' +
        '<div class="field"><label id="rvRateLbl">Your rating</label>' +
          '<div class="stars" id="rvStars" role="radiogroup" aria-labelledby="rvRateLbl">' + starsHtml + '</div>' +
          '<input type="hidden" name="rating" id="rvRating" value="5">' +
        '</div>' +
        '<div class="field"><label for="rv-text">Your review</label><textarea id="rv-text" name="review" placeholder="What did we build for you, and how did it go?" required></textarea></div>' +
        '<button type="submit" class="btn btn--mint btn--block">Send review' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4z"/></svg></button>' +
        '<div class="form-ok" id="rvOk">Thank you! Your review has been sent. We will publish it after a quick check.</div>' +
      '</form>' +
    '</div>';
  document.body.appendChild(overlay);

  var form = overlay.querySelector('#reviewForm');
  var rating = overlay.querySelector('#rvRating');
  var starBtns = overlay.querySelectorAll('.stars .star');
  var ok = overlay.querySelector('#rvOk');

  function paint(v) {
    Array.prototype.forEach.call(starBtns, function (b) {
      b.classList.toggle('on', parseInt(b.getAttribute('data-v'), 10) <= v);
    });
  }
  Array.prototype.forEach.call(starBtns, function (b) {
    b.addEventListener('click', function () {
      var v = parseInt(b.getAttribute('data-v'), 10);
      rating.value = v; paint(v);
    });
  });

  function open() { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; var f = overlay.querySelector('input,textarea'); if (f) setTimeout(function(){f.focus();},60); }
  function close() { overlay.classList.remove('open'); document.body.style.overflow = ''; }

  openBtn.addEventListener('click', open);
  overlay.querySelector('#rvClose').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) close(); });

  form.addEventListener('submit', function (e) {
    if (!form.name.value.trim() || !form.review.value.trim()) {
      e.preventDefault();
      alert('Please add your name and your review.');
      return;
    }
    var fr = document.getElementById('fsFrame');
    var done = function () { ok.style.display = 'block'; form.reset(); rating.value = 5; paint(5); setTimeout(close, 2600); };
    if (fr) {
      var once = function () { fr.removeEventListener('load', once); done(); };
      fr.addEventListener('load', once);
      setTimeout(function () { fr.removeEventListener('load', once); }, 12000);
    } else { setTimeout(done, 900); }
  });
})();

/* images: keep working whether they sit in an "images" folder or at the top level */
(function () {
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || t.dataset.retry) return;
    var s = t.getAttribute('src') || '';
    if (!s || s.indexOf('://') > -1 || s.indexOf('data:') > -1) return;
    t.dataset.retry = '1';
    t.src = (s.indexOf('images/') === 0) ? s.replace(/^images\//, '') : 'images/' + s;
  }, true);
})();

/* ================= redesign: rotating hero word + service finder ================= */
(function () {
  var rot = document.getElementById('rot');
  if (rot) {
    var words = ['websites', 'web apps', 'custom software', 'mobile apps', 'AI automation', 'online stores'];
    var i = 0;
    setInterval(function () {
      i = (i + 1) % words.length;
      rot.style.opacity = '0';
      rot.style.transform = 'translateY(8px)';
      setTimeout(function () {
        rot.textContent = words[i];
        rot.style.opacity = '1';
        rot.style.transform = 'none';
      }, 220);
    }, 2400);
    rot.style.transition = 'opacity .22s ease, transform .22s ease';
    rot.style.display = 'inline-block';
  }

  var tabs = document.getElementById('svcTabs');
  var grid = document.getElementById('prodGrid');
  if (tabs && grid) {
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-f]');
      if (!b) return;
      tabs.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      var f = b.getAttribute('data-f');
      grid.querySelectorAll('.prod').forEach(function (c) {
        c.style.display = (f === 'all' || c.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  }
})();

/* ==========================================================================
   DARK THEME LAYER — original code, no external libraries
   1. particle field   2. scroll reveals   3. counters   4. card glow
   ========================================================================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.remove('no-js');

  /* ---------- 1. particle field ---------- */
  var canvas = document.getElementById('particles');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d'), pts = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), raf = null;
    function size() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function build() {
      var n = Math.min(70, Math.round((w * h) / 26000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * w, y: Math.random() * h,
                   vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
                   r: Math.random() * 1.6 + .6 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(120,200,255,.55)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < 16000) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(90,160,255,' + (0.14 * (1 - d2 / 16000)).toFixed(3) + ')';
            ctx.lineWidth = 1; ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }
    size(); build(); draw();
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t); t = setTimeout(function () { size(); build(); }, 200);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
      else if (!raf) draw();
    });
  }

  /* ---------- 2. scroll reveals ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    Array.prototype.forEach.call(items, function (el, i) {
      el.style.transitionDelay = Math.min(i % 6 * 70, 350) + 'ms';
      io.observe(el);
    });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
  }

  /* ---------- 3. number counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, target = parseInt(el.getAttribute('data-count'), 10), start = null;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1100, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: .5 });
    Array.prototype.forEach.call(counters, function (el) { co.observe(el); });
  } else {
    Array.prototype.forEach.call(counters, function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ---------- 4. cursor glow on cards ---------- */
  if (!reduce) {
    document.querySelectorAll('[data-glow], .card, .prod, .sc-card, .plan').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }
})();

/* ---------- 5. hero mouse parallax (subtle, pointer-capable devices only) ---------- */
(function () {
  var v = document.getElementById('heroVisual');
  if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var raf = null, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) {
    tx = (e.clientX / window.innerWidth - .5) * 2;
    ty = (e.clientY / window.innerHeight - .5) * 2;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      v.style.setProperty('--px', tx.toFixed(3));
      v.style.setProperty('--py', ty.toFixed(3));
    });
  }, { passive: true });
})();

/* ---------- v2: animate inner-page hero headlines word by word ---------- */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.querySelectorAll('.banner h1').forEach(function (h) {
    if (h.dataset.split) return;
    if (h.children.length) return;            // leave markup with inline spans alone
    var words = (h.textContent || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    h.innerHTML = words.map(function (w, i) {
      return '<span class="w" style="--i:' + i + '">' + w + '</span>';
    }).join(' ');
    h.dataset.split = '1';
  });
})();

/* ---------- day / night theme ---------- */
(function () {
  var KEY = 'softalgo-theme';
  var root = document.documentElement;

  function paint(t) {
    if (t === 'light') root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
    var b = document.getElementById('themeToggle');
    if (b) {
      var light = t === 'light';
      b.setAttribute('aria-label', light ? 'Switch to night mode' : 'Switch to day mode');
      b.setAttribute('aria-pressed', light ? 'true' : 'false');
      b.setAttribute('title', light ? 'Switch to night mode' : 'Switch to day mode');
    }
  }

  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

  // apply whatever the head script already decided
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  paint(saved === 'light' ? 'light' : 'dark');

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('#themeToggle');
    if (!btn) return;
    var next = current() === 'light' ? 'dark' : 'light';
    paint(next);
    try { localStorage.setItem(KEY, next); } catch (err) {}
  });

  // follow the OS only if the visitor has never chosen
  if (!saved && window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    if (mq.matches) paint('light');
    if (mq.addEventListener) mq.addEventListener('change', function (ev) {
      try { if (!localStorage.getItem(KEY)) paint(ev.matches ? 'light' : 'dark'); } catch (e) {}
    });
  }
})();
