/* Youth Sport Promoters — landing page behaviour (2026-11-20 rebuild) */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- loader: plays once per visit ---------- */
  var seen = false;
  try { seen = sessionStorage.getItem('ysp-loaded') === '1'; sessionStorage.setItem('ysp-loaded', '1'); } catch (e) {}
  // cinematic intro on every load (Ronan wants to see it); faster on repeat visits in the same tab session
  if (reduce) { doc.classList.add('no-loader'); requestAnimationFrame(function () { doc.classList.add('loaded'); }); }
  else (function () {
    var k = seen ? .55 : 1, total = 2500 * k, t0 = performance.now();
    if (seen) doc.classList.add('ld-quick');
    var bar = $('.ld-bar i'), tag = $('.ld-tag'), cv = $('.ld-warp'), ctx = cv && cv.getContext && cv.getContext('2d');
    // warp streaks: gold + white light rushing at the camera, accelerating toward the end
    var W, H, stars = [], done = false;
    function size() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    function star() { return { a: Math.random() * Math.PI * 2, r: Math.random() * 40 + 4, v: Math.random() * .6 + .4, gold: Math.random() < .45 }; }
    if (ctx) { size(); for (var i = 0; i < 200; i++) stars.push(star()); }
    (function frame(now) {
      var el = Math.max(0, now - t0), p = Math.min(1, el / total);
      if (bar) bar.style.setProperty('--p', 1 - Math.pow(1 - p, 2));
      if (ctx) {
        ctx.clearRect(0, 0, W, H);
        var cx = W / 2, cy = H * .46, speed = 2 + Math.pow(p, 2.2) * 38, maxR = Math.hypot(W, H) * .6;
        ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
        stars.forEach(function (s) {
          var r0 = s.r; s.r += s.v * speed * (1 + s.r / 220);
          if (s.r > maxR) { var n = star(); s.a = n.a; s.r = n.r; s.v = n.v; s.gold = n.gold; return; }
          var c = Math.cos(s.a), si = Math.sin(s.a), alpha = Math.max(0, Math.min(1, (s.r - 150) / 220)) * (.55 + p * .45);
          ctx.strokeStyle = s.gold ? 'rgba(255,211,77,' + alpha + ')' : 'rgba(255,255,255,' + alpha * .8 + ')';
          ctx.lineWidth = 1 + s.r / 260;
          ctx.beginPath(); ctx.moveTo(cx + c * r0, cy + si * r0); ctx.lineTo(cx + c * s.r, cy + si * s.r); ctx.stroke();
        });
      }
      if (!done) requestAnimationFrame(frame);
    })(t0);
    // tagline decodes from random glyphs into the real words
    if (tag) setTimeout(function () {
      var target = tag.getAttribute('data-decode').toUpperCase(), glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>#*', start = performance.now(), len = 650 * k;
      (function step(now) {
        var q = Math.min(1, (now - start) / len), shown = Math.floor(q * target.length), out = '';
        for (var j = 0; j < target.length; j++) {
          var ch = target[j];
          out += j < shown || ch === ' ' ? ch : (j < shown + 6 ? '<span class="g">' + glyphs[Math.floor(Math.random() * glyphs.length)] + '</span>' : '');
        }
        tag.innerHTML = out || '&nbsp;';
        if (q < 1) requestAnimationFrame(step);
      })(start);
    }, 1250 * k);
    setTimeout(function () {
      doc.classList.add('loaded');
      setTimeout(function () { done = true; doc.classList.add('gone'); }, 1000);
    }, total);
  })();

  /* ---------- nav goes solid once you scroll ---------- */
  var nav = $('.nav');
  var onScroll = function () { nav.classList.toggle('solid', window.scrollY > 40); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- hero background: cycle the three team photos ---------- */
  var slides = $$('.hero-bg img');
  if (slides.length > 1 && !reduce) {
    var cur = 0;
    setInterval(function () {
      if (document.hidden) return;
      slides[cur].classList.remove('on'); cur = (cur + 1) % slides.length; slides[cur].classList.add('on'); hud(cur);
    }, 5000);
  }
  /* slide HUD: 01 / 05 with a filling bar per photo */
  var hudN = $('[data-slide-n]'), hudBars = $$('.hud-bars i');
  function hud(i) {
    if (hudN) hudN.textContent = ('0' + (i + 1)).slice(-2);
    hudBars.forEach(function (b, k) { b.classList.remove('on'); b.classList.toggle('done', k < i); });
    if (hudBars[i]) { void hudBars[i].offsetWidth; hudBars[i].classList.add('on'); }
  }
  hud(0);

  /* hero: soft light follows the cursor */
  var hero = $('.hero');
  if (hero && !reduce) hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });

  /* ---------- hero: speed lines along the logo's cut ---------- */
  var cv = $('.hero-lines');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, lines = [], mx = 0, my = 0, tx = 0, ty = 0, raf = 0, running = true;
    var SLOPE = 0.62;
    var size = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(40, W / 36)); lines = [];
      for (var i = 0; i < n; i++) lines.push({ x: Math.random() * (W + H), y: Math.random() * H, len: 60 + Math.random() * 220, v: 0.25 + Math.random() * 1.1, w: Math.random() < 0.15 ? 2 : 1, a: 0.04 + Math.random() * 0.13, z: 0.3 + Math.random() });
    };
    var draw = function () {
      tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < lines.length; i++) {
        var L = lines[i];
        L.y -= L.v; L.x += L.v * SLOPE;
        if (L.y + L.len < 0) { L.y = H + Math.random() * 80; L.x = Math.random() * (W + H) - H * SLOPE; }
        var ox = tx * 18 * L.z, oy = ty * 12 * L.z;
        ctx.strokeStyle = 'rgba(255,255,255,' + L.a + ')'; ctx.lineWidth = L.w;
        ctx.beginPath(); ctx.moveTo(L.x + ox, L.y + oy); ctx.lineTo(L.x + ox - L.len * SLOPE, L.y + oy + L.len); ctx.stroke();
      }
      if (running) raf = requestAnimationFrame(draw);
    };
    size(); window.addEventListener('resize', size);
    window.addEventListener('pointermove', function (e) { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; }, { passive: true });
    if (reduce) { running = false; draw(); }
    else {
      draw();
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; raf = requestAnimationFrame(draw); }
        if (!vis) { running = false; cancelAnimationFrame(raf); }
      }).observe(cv);
    }
  }

  /* ---------- the 2027 venue reveal ---------- */
  var venue = $('#venue'), lastFocus = null, tick = 0;
  var START = new Date('2027-10-09T08:00:00-04:00').getTime();
  var pad = function (n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; };
  function countdown() {
    var ms = Math.max(0, START - Date.now()), s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    $('[data-cd=d]', venue).textContent = d; $('[data-cd=h]', venue).textContent = pad(h, 2);
    $('[data-cd=m]', venue).textContent = pad(m, 2); $('[data-cd=s]', venue).textContent = pad(s % 60, 2);
  }
  function openVenue(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    countdown(); clearInterval(tick); tick = setInterval(countdown, 1000);
    if (venue.showModal) venue.showModal(); else venue.setAttribute('open', '');
    document.body.classList.add('lock');
    $('.venue-x', venue).focus();
    try { history.replaceState(null, '', '#venue'); } catch (err) {}
  }
  function closeVenue() {
    clearInterval(tick);
    if (venue.open && venue.close) venue.close(); else venue.removeAttribute('open');
  }
  venue.addEventListener('close', function () {
    document.body.classList.remove('lock');
    try { history.replaceState(null, '', location.pathname); } catch (err) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });
  $$('[data-venue]').forEach(function (el) { el.addEventListener('click', openVenue); });
  $('.venue-x', venue).addEventListener('click', closeVenue);
  $$('[data-close]', venue).forEach(function (a) { a.addEventListener('click', function () { closeVenue(); }); });
  if (location.hash === '#venue') openVenue();

  /* ---------- live "days to go" in the hero chip (real number, ticks over at midnight) ---------- */
  var chipDays = $('[data-chip-days]');
  if (chipDays) {
    // calendar months + days until Oct 9, 2027 (e.g. "10 months, 19 days")
    var now = new Date(), from = new Date(now.getFullYear(), now.getMonth(), now.getDate()), to = new Date(2027, 9, 9);
    var mo = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
    if (to.getDate() < from.getDate()) mo--;
    var anchor = new Date(from.getFullYear(), from.getMonth() + mo, from.getDate());
    var dd = Math.round((to - anchor) / 86400000);
    var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
    chipDays.textContent = to <= from ? 'now' : mo > 0 ? plural(mo, 'month') + ', ' + plural(dd, 'day') : plural(dd, 'day');
  }

  /* ---------- 2027 venue announcement: confetti + fireworks, once per visit ---------- */
  var ann = $('#ann');
  if (ann) (function () {
    var cv = $('.ann-confetti', ann), ctx = cv.getContext && cv.getContext('2d'), parts = [], raf = 0, until = 0;
    var COLORS = ['#ffffff', '#ffd34d', '#e3262f', '#2f6bff', '#ff4fa3', '#25c26e'];
    function size() { var d = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    function confetti(x, y, n, spread, power) {
      for (var i = 0; i < n; i++) {
        var a = (-90 + (Math.random() - .5) * spread) * Math.PI / 180, v = power * (.55 + Math.random() * .6);
        parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .32, drag: .985, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5,
          r: Math.random() * 6.3, vr: (Math.random() - .5) * .35, c: COLORS[(Math.random() * COLORS.length) | 0], life: 260 + Math.random() * 120, kind: 'paper' });
      }
    }
    function firework(x, y) {
      var c = COLORS[1 + ((Math.random() * (COLORS.length - 1)) | 0)], n = 60;
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2, v = 4 + Math.random() * 3.5;
        parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .06, drag: .965, w: 2.6, h: 2.6, r: 0, vr: 0, c: Math.random() < .25 ? '#fff' : c, life: 70 + Math.random() * 30, kind: 'spark' });
      }
    }
    function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
        if (p.life <= 0 || p.y > innerHeight + 40) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = p.kind === 'spark' ? Math.min(1, p.life / 40) : Math.min(1, p.life / 60);
        ctx.fillStyle = p.c;
        if (p.kind === 'spark') { ctx.beginPath(); ctx.arc(p.x, p.y, p.w, 0, 6.283); ctx.fill(); }
        else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.abs(Math.cos(p.r * 1.7)) + .15); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
      }
      ctx.globalAlpha = 1;
      if (parts.length || Date.now() < until) raf = requestAnimationFrame(tick); else raf = 0;
    }
    function celebrate() {
      if (!ctx || reduce) return;
      size(); until = Date.now() + 3500;
      var W = innerWidth, H = innerHeight;
      confetti(W * .12, H + 10, 90, 50, 22); confetti(W * .88, H + 10, 90, 50, 22);         // two cannons from the bottom corners
      [[.25, .28, 450], [.75, .22, 800], [.5, .16, 1150], [.18, .2, 1600], [.82, .3, 1900]].forEach(function (f) {
        setTimeout(function () { if (ann.open) { firework(W * f[0], H * f[1]); if (!raf) raf = requestAnimationFrame(tick); } }, f[2]);
      });
      setTimeout(function () { if (ann.open) { confetti(W * .5, H + 10, 120, 70, 24); if (!raf) raf = requestAnimationFrame(tick); } }, 2300);
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function openAnn() {
      if (ann.showModal) ann.showModal(); else ann.setAttribute('open', '');
      document.body.classList.add('lock'); celebrate();
    }
    function closeAnn() { if (ann.open && ann.close) ann.close(); else { ann.removeAttribute('open'); ann.dispatchEvent(new Event('close')); } }
    ann.addEventListener('close', function () { document.body.classList.remove('lock'); parts = []; until = 0; });
    ann.addEventListener('click', function (e) { if (e.target === ann) closeAnn(); });
    $('.ann-x', ann).addEventListener('click', closeAnn);
    $('.ann-later', ann).addEventListener('click', closeAnn);
    $$('[data-ann-venue]', ann).forEach(function (el) { el.addEventListener('click', function (e) { e.preventDefault(); closeAnn(); setTimeout(function () { openVenue(); }, 60); }); });
    window.addEventListener('resize', function () { if (ann.open && ctx) size(); });
    // once per visit, a moment after the logo intro finishes
    // every time the site loads (skipped only when a link points straight at the venue or the form)
    if (location.hash !== '#venue' && location.hash !== '#partner') setTimeout(function () {
      if (venue && venue.open) return;
      openAnn();
    }, seen ? 2000 : 3000);
  })();

  /* ---------- contact form (Google Sheet via Apps Script) ---------- */
  var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyOjRZept8BuEO6j7Q1GfHlYvgUao2_G4dx4KT_CVGVmMCD873hcfjsYI-ntRMx8xUK/exec';
  var form = $('.form'), note = $('.form-note');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var local = /^(file:|http:\/\/(localhost|127\.0\.0\.1))/.test(location.href);
    var btn = $('button[type=submit]', form);
    note.className = 'form-note';
    if (local) { note.textContent = 'Preview mode: the form sends once the site is live.'; return; }
    btn.disabled = true; note.textContent = 'Sending…';
    var fd = new FormData(form), body = new URLSearchParams();
    body.set('plan', 'YSP partner form'); body.set('business', 'Youth Sport Promoters site');
    body.set('name', fd.get('name') || ''); body.set('email', fd.get('email') || '');
    body.set('message', fd.get('message') || ''); body.set('website', fd.get('company-website') || '');
    // free Google Sheet + email (same Apps Script as 978growth.com); no-cors means we can't read the reply
    fetch(FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () {
        form.reset(); note.classList.add('ok'); note.textContent = 'You\u2019re on our list. The YSP team will reach out soon.';
      })
      .catch(function () { note.classList.add('err'); note.textContent = "That didn't send. Check your connection and try again."; })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- footer year ---------- */
  var yr = $('.yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
