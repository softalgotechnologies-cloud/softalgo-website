/* Renders the parts of the site that the admin panel controls.
   If content.json can't be loaded, the static HTML stays exactly as it is. */
(function () {
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  var stars = function (n) {
    n = Math.max(1, Math.min(5, Number(n) || 5));
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  };

  function renderProjects(list) {
    var grid = document.querySelector('.proj-grid');
    if (!grid || !list || !list.length) return;
    grid.innerHTML = list.map(function (p) {
      var tech = (p.tech || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      var bullets = (p.bullets || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
      return '<article class="proj reveal">' +
        '<div class="proj-head"><h3>' + esc(p.title) + '</h3>' +
        (p.date ? '<span class="proj-date">' + esc(p.date) + '</span>' : '') + '</div>' +
        (p.context ? '<p class="proj-context">' + esc(p.context) + '</p>' : '') +
        (tech ? '<div class="proj-tech">' + tech + '</div>' : '') +
        (bullets ? '<ul class="proj-list">' + bullets + '</ul>' : '') +
        '</article>';
    }).join('');
  }

  function renderReviews(list) {
    var grid = document.querySelector('.reviews');
    if (!grid || !list || !list.length) return;
    grid.innerHTML = list.map(function (r) {
      var pending = r.pending || !r.name || /^your name$/i.test(r.name);
      return '<article class="review reveal' + (pending ? ' review--pending' : '') + '">' +
        '<div class="rv-stars" aria-hidden="true">' + stars(r.stars) + '</div>' +
        '<p class="rv-text">' + esc(r.text) + '</p>' +
        '<div class="rv-who"><span class="rv-av">' + esc((r.name || '?').trim().charAt(0).toUpperCase()) + '</span>' +
        '<span><b>' + esc(r.name) + '</b><span>' + esc(r.company) + '</span></span></div>' +
        '</article>';
    }).join('');
  }

  function renderPosts(list) {
    var grid = document.querySelector('.post-grid');
    if (!grid || !list || !list.length) return;
    grid.innerHTML = list.map(function (p) {
      var inner = '<div class="post-thumb"><img src="' + esc(p.image || 'blog-1.jpg') + '" alt="" loading="lazy"></div>' +
        (p.category ? '<span class="post-cat">' + esc(p.category) + '</span>' : '') +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p>' + esc(p.excerpt) + '</p>' +
        '<span class="post-meta">' + esc(p.date || '') + '</span>';
      return p.url
        ? '<a class="post reveal" href="' + esc(p.url) + '" style="text-decoration:none;color:inherit;display:block">' + inner + '</a>'
        : '<article class="post reveal">' + inner + '</article>';
    }).join('');
  }

  function applySite(s) {
    if (!s) return;
    var set = function (sel, text) {
      document.querySelectorAll(sel).forEach(function (el) { if (text) el.textContent = text; });
    };
    var href = function (sel, url) {
      document.querySelectorAll(sel).forEach(function (el) { if (url) el.setAttribute('href', url); });
    };
    set('[data-site="email"]', s.email);
    set('[data-site="phone1"]', s.phone1);
    set('[data-site="phone2"]', s.phone2);
    set('[data-site="office1"]', s.office1);
    set('[data-site="office2"]', s.office2);
    href('[data-site="email"]', s.email ? 'mailto:' + s.email : '');
    href('[data-site="phone1"]', s.phone1tel ? 'tel:' + s.phone1tel : '');
    href('[data-site="phone2"]', s.phone2tel ? 'tel:' + s.phone2tel : '');
    href('[data-site="linkedin"]', s.linkedin);
    href('[data-site="instagram"]', s.instagram);
    href('[data-site="x"]', s.x);
    if (s.whatsapp) href('[data-site="whatsapp"]', 'https://wa.me/' + s.whatsapp);
  }

  fetch('content.json?t=' + Date.now())
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (c) {
      if (!c) return;
      renderProjects(c.projects);
      renderReviews(c.reviews);
      renderPosts(c.posts);
      applySite(c.site);
    })
    .catch(function () { /* keep the static content */ });
})();
