/* Happy New Year 2027 · Naren S J */
(function () {
  'use strict';

  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- paper confetti ---------- */
  var cv = $('#confetti'), ctx = cv.getContext('2d');
  var W = 0, H = 0, bits = [], running = false;
  var COLORS = ['#B88A3A', '#E5C678', '#741B1D', '#22392B', '#DFA283', '#F6EEDF', '#A9651F'];

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function piece(x, y, vx, vy) {
    var kind = Math.random();
    return {
      x: x, y: y, vx: vx, vy: vy,
      w: rnd(6, 13), h: rnd(4, 9),
      rot: rnd(0, 6.28), vr: rnd(-.2, .2),
      flip: rnd(0, 6.28), vf: rnd(.08, .26),
      sway: rnd(0, 6.28),
      c: COLORS[(Math.random() * COLORS.length) | 0],
      k: kind < .6 ? 0 : kind < .85 ? 1 : 2
    };
  }

  function burst(x, y, n, power) {
    if (calm) return;
    for (var i = 0; i < n; i++) {
      var a = rnd(-Math.PI, 0), sp = rnd(2, 11) * power;
      bits.push(piece(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 2 * power));
    }
    go();
  }

  function shower(n) {
    if (calm) return;
    for (var i = 0; i < n; i++) bits.push(piece(rnd(0, W), rnd(-H * .6, -10), rnd(-1, 1), rnd(1, 4)));
    go();
  }

  function go() { if (!running) { running = true; requestAnimationFrame(tick); } }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = bits.length - 1; i >= 0; i--) {
      var p = bits[i];
      p.vy += .14; p.vx *= .985; p.vy *= .985;
      p.sway += .05;
      p.x += p.vx + Math.sin(p.sway) * .7; p.y += p.vy;
      p.rot += p.vr; p.flip += p.vf;
      if (p.y > H + 30) { bits.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.flip));
      ctx.fillStyle = p.c;
      if (p.k === 0) ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      else if (p.k === 1) { ctx.beginPath(); ctx.arc(0, 0, p.h * .7, 0, 6.29); ctx.fill(); }
      else ctx.fillRect(-p.w, -1.5, p.w * 2, 3);
      ctx.restore();
    }
    if (bits.length) requestAnimationFrame(tick); else running = false;
  }

  /* ---------- envelope ---------- */
  var intro = $('#intro'), env = $('#envelope'), opened = false;

  function reveal() {
    intro.classList.add('gone');
    root.classList.remove('locked');
    document.body.classList.add('ready');
    setTimeout(function () {
      shower(150);
      burst(W * .18, H * .75, 60, 1.5);
      burst(W * .82, H * .75, 60, 1.5);
    }, 500);
    setTimeout(function () { intro.remove(); }, 1400);
  }

  env.addEventListener('click', function () {
    if (opened) return;
    opened = true;
    intro.classList.add('opening');
    var r = env.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * .57, 24, .6);
    setTimeout(reveal, calm ? 200 : 2350);
  });

  /* tiny pop of confetti wherever you tap */
  document.addEventListener('pointerdown', function (e) {
    if (!opened || e.target.closest('.push')) return;
    burst(e.clientX, e.clientY, 14, .55);
  });

  /* ---------- scroll reveals ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: .18, rootMargin: '0px 0px -6% 0px' }) : null;

  function watch(el) { if (io) io.observe(el); else el.classList.add('in'); }

  /* ---------- twelve months ---------- */
  var MONTHS = [
    ['January', 'A slow, kind beginning.'],
    ['February', 'Someone who saves you the last bite.'],
    ['March', 'Courage for the thing you keep postponing.'],
    ['April', 'Rain on the window, something hot in your hands.'],
    ['May', 'A raise, a bonus, or at the very least great mangoes.'],
    ['June', 'Eight hours of sleep, most nights.'],
    ['July', 'A trip you will retell for years.'],
    ['August', 'Old friends and very long phone calls.'],
    ['September', 'Work that feels a little like play.'],
    ['October', 'Lights, sweets and a full house.'],
    ['November', 'A quiet heart and a loud bank balance.'],
    ['December', 'Looking back and grinning at all of it.']
  ];
  var tilts = [-1.6, 1.1, -.6, 1.8, .9, -1.4, 1.5, -.9, .5, -1.8, 1.2, -.7];
  var leaves = $('#leaves');
  MONTHS.forEach(function (m, i) {
    var n = (i + 1 < 10 ? '0' : '') + (i + 1);
    var el = document.createElement('article');
    el.className = 'leaf reveal';
    el.style.setProperty('--r', tilts[i] + 'deg');
    el.style.setProperty('--d', (i % 4) * .08 + 's');
    el.innerHTML = '<div class="leaf-head"><span>' + m[0] + '</span><span>2027</span></div>' +
      '<div class="leaf-body"><div class="leaf-num">' + n + '</div><p class="leaf-wish">' + m[1] + '</p></div>';
    leaves.appendChild(el);
  });

  $$('.reveal').forEach(watch);

  /* ---------- flip clock ---------- */
  var TARGET = new Date(2027, 0, 1, 0, 0, 0).getTime();
  var units = {};
  $$('.flip').forEach(function (el) { units[el.dataset.u] = el; });
  var arrived = false;

  function setUnit(el, val) {
    if (el.dataset.v === val) return;
    var old = el.dataset.v;
    el.dataset.v = val;
    var h = el.children; // top, bottom, flapTop, flapBottom
    if (old === undefined || calm || document.hidden) {
      h[0].textContent = h[1].textContent = h[2].textContent = h[3].textContent = val;
      return;
    }
    h[0].textContent = val; h[1].textContent = old;
    h[2].textContent = old; h[3].textContent = val;
    el.classList.remove('flipping'); void el.offsetWidth; el.classList.add('flipping');
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      h[1].textContent = h[2].textContent = val;
      el.classList.remove('flipping');
    }, 620);
  }

  function two(n) { return (n < 10 ? '0' : '') + n; }

  function clock() {
    var left = Math.max(0, TARGET - Date.now());
    var s = Math.floor(left / 1000);
    setUnit(units.d, two(Math.floor(s / 86400)));
    setUnit(units.h, two(Math.floor(s % 86400 / 3600)));
    setUnit(units.m, two(Math.floor(s % 3600 / 60)));
    setUnit(units.s, two(s % 60));
    if (left === 0 && !arrived) {
      arrived = true;
      $('#count-label').textContent = 'The wait is over';
      $('#count-title').innerHTML = '2027 is <em>here.</em>';
      $('#count-note').textContent = 'Go hug someone. Then come back and print a wish.';
      if (opened) { shower(220); burst(W / 2, H * .7, 120, 1.7); }
    }
  }
  clock();
  setInterval(clock, 250);

  /* ---------- card tilt (mouse only) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
    $$('.card').forEach(function (card) {
      var inner = $('.card-in', card);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        inner.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        inner.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        inner.style.setProperty('--ry', '0deg'); inner.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- ticket printer ---------- */
  var WISHES = [
    'May your tea always be the right temperature.',
    'A year of yes to dessert and no to drama.',
    'May your salary arrive before your bills do.',
    'More naps. Better naps. Guilt-free naps.',
    'May every queue you join be the fast one.',
    'Good knees, good news, good food.',
    'A phone full of photos you actually love.',
    'May your people be close and your worries far.',
    'Clear skin, clear inbox, clear conscience.',
    'May you find money in an old jacket. Twice.',
    'The window seat. Every single time.',
    'A home that is loud at dinner and quiet at night.',
    'May the good days outnumber the laundry.',
    'A heart that stays soft and a spine that stays straight.'
  ];
  var push = $('#push'), wrap = $('#ticket-wrap'), tText = $('#ticket-text'), tNo = $('#ticket-no');
  var bag = [], count = 0, busy = false;

  function nextWish() {
    if (!bag.length) bag = WISHES.slice().sort(function () { return Math.random() - .5; });
    return bag.pop();
  }

  function print() {
    if (busy) return;
    busy = true;
    count++;
    wrap.classList.remove('out');
    void wrap.offsetWidth;
    tText.textContent = nextWish();
    tNo.textContent = '\u2116 ' + ('000' + (2026 + count)).slice(-4);
    setTimeout(function () { wrap.classList.add('out'); }, 180);
    setTimeout(function () {
      busy = false;
      var r = wrap.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 10, 22, .6);
    }, calm ? 250 : 1750);
  }

  push.addEventListener('click', print);
  push.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') push.classList.add('down'); });
  push.addEventListener('keyup', function () { push.classList.remove('down'); });

  /* print the first ticket on its own once the machine scrolls into view */
  if (io) {
    var once = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { once.disconnect(); setTimeout(print, 700); }
    }, { threshold: .6 });
    once.observe($('.machine'));
  } else print();
})();
