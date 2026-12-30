/* Gift box · each gift throws its own kind of confetti */
(function () {
  'use strict';

  var tray = document.querySelector('.tray');
  var line = document.getElementById('gift-line');
  if (!tray || !line) return;

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  /* ---------- canvas ---------- */
  var cv = document.createElement('canvas');
  cv.className = 'gift-canvas';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, P = [], running = false;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  /* ---------- shapes, drawn around 0,0 at size s ---------- */
  var SHAPES = {
    petal: function (s) {
      ctx.beginPath(); ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * .95, -s * .4, s * .6, s * .8, 0, s);
      ctx.bezierCurveTo(-s * .6, s * .8, -s * .95, -s * .4, 0, -s);
      ctx.fill();
    },
    heart: function (s) {
      ctx.beginPath(); ctx.moveTo(0, s * .9);
      ctx.bezierCurveTo(-s * 1.5, -s * .1, -s * .7, -s * 1.15, 0, -s * .35);
      ctx.bezierCurveTo(s * .7, -s * 1.15, s * 1.5, -s * .1, 0, s * .9);
      ctx.fill();
    },
    spark: function (s) {
      ctx.beginPath(); ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill();
    },
    gem: function (s) {
      ctx.beginPath(); ctx.moveTo(-s, -s * .2); ctx.lineTo(-s * .5, -s * .8); ctx.lineTo(s * .5, -s * .8);
      ctx.lineTo(s, -s * .2); ctx.lineTo(0, s); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = '#8A6424'; ctx.stroke();
    },
    chunk: function (s) { ctx.fillRect(-s, -s * .75, s * 2, s * 1.5); },
    curl: function (s) {
      ctx.lineWidth = Math.max(1.5, s * .45); ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 1.3); ctx.stroke();
    },
    dot: function (s) { ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill(); },
    bloom: function (s) {
      for (var i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(Math.cos(i * TAU / 6) * s * .62, Math.sin(i * TAU / 6) * s * .62, s * .48, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#FBE29A'; ctx.beginPath(); ctx.arc(0, 0, s * .34, 0, TAU); ctx.fill();
    }
  };

  /* ---------- how each gift behaves ---------- */
  var GIFTS = {
    rose: {
      say: ['Roses.', 'For all the love that is already on its way to you.'],
      n: 34, shapes: ['petal'], colors: ['#A32E30', '#741B1D', '#C9534F', '#E3A99F', '#C9534F'],
      size: [6, 12], speed: [2, 8], up: 3, g: .07, drag: .972, sway: 1, life: [150, 220], spin: .08, tumble: true
    },
    diamond: {
      say: ['Diamonds.', 'May you shine all year, and may your bank app agree.'],
      n: 40, shapes: ['spark', 'spark', 'gem'], colors: ['#E5C678', '#D9B25A', '#B88A3A', '#F5E1A4'],
      size: [4, 11], speed: [3, 12], up: 1, g: .03, drag: .93, sway: 0, life: [55, 110], spin: .04, twinkle: true
    },
    chocolate: {
      say: ['Chocolate.', 'Because some days simply need it, and every one of them is allowed.'],
      n: 30, shapes: ['chunk', 'chunk', 'curl'], colors: ['#5B3320', '#7A4A2C', '#3E2115', '#A9713F'],
      size: [3.5, 8], speed: [3, 9], up: 5, g: .24, drag: .985, sway: 0, life: [120, 170], spin: .2, tumble: true
    },
    heart: {
      say: ['Love.', 'The loud kind, the quiet kind, and the kind that saves you a seat.'],
      n: 18, shapes: ['heart'], colors: ['#C9423F', '#A32E30', '#DFA283', '#741B1D'],
      size: [6, 14], speed: [.4, 1.8], up: 2.4, g: -.012, drag: .992, sway: .7, life: [110, 170], spin: 0, tilt: .35
    },
    diya: {
      say: ['Blessings.', 'May every god you believe in be firmly on your side.'],
      n: 34, shapes: ['dot'], colors: ['#E5A93A', '#F5C860', '#D9772B', '#B5403B'],
      size: [1.5, 4], speed: [.2, 1.6], up: 1.6, g: -.014, drag: .995, sway: .6, life: [90, 160], spin: 0, twinkle: true
    },
    marigold: {
      say: ['Marigolds.', 'A doorway full of them, and a house full of people.'],
      n: 26, shapes: ['bloom', 'petal', 'petal'], colors: ['#DD7F1C', '#EE9F2B', '#F7C352', '#D9772B'],
      size: [5, 10], speed: [2, 8], up: 4, g: .1, drag: .975, sway: .6, life: [140, 200], spin: .12, tumble: false
    }
  };

  function throwGift(kind, x, y) {
    var g = GIFTS[kind];
    for (var i = 0; i < g.n; i++) {
      var a = rnd(0, TAU), sp = rnd(g.speed[0], g.speed[1]);
      P.push({
        x: x + rnd(-8, 8), y: y + rnd(-8, 8),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .7 - g.up * rnd(.5, 1.2),
        g: g.g, drag: g.drag, sway: g.sway, ph: rnd(0, TAU),
        rot: g.tilt ? rnd(-g.tilt, g.tilt) : rnd(0, TAU), vr: rnd(-g.spin, g.spin),
        flip: rnd(0, TAU), vf: g.tumble ? rnd(.06, .2) : 0,
        s: rnd(g.size[0], g.size[1]), c: pick(g.colors), shape: pick(g.shapes),
        tw: !!g.twinkle, life: 0, max: rnd(g.life[0], g.life[1])
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i];
      p.life++;
      if (p.life > p.max || p.y > H + 40 || p.y < -60) { P.splice(i, 1); continue; }
      p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag;
      p.ph += .06;
      p.x += p.vx + Math.sin(p.ph) * p.sway; p.y += p.vy;
      p.rot += p.vr; p.flip += p.vf;

      var left = (p.max - p.life) / p.max;
      var s = p.s * Math.min(1, p.life / 6);
      if (p.tw) s *= .55 + .45 * Math.abs(Math.sin(p.life * .32 + p.ph));
      ctx.save();
      ctx.globalAlpha = Math.min(1, left / .3);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.vf) ctx.scale(1, .35 + .65 * Math.abs(Math.cos(p.flip)));
      ctx.fillStyle = p.c;
      SHAPES[p.shape](s);
      ctx.restore();
    }
    if (P.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, W, H); }
  }

  /* ---------- taps ---------- */
  Array.prototype.forEach.call(tray.querySelectorAll('.gift'), function (btn) {
    /* keep the page's general confetti out of it, so each gift's own effect reads clearly */
    btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

    btn.addEventListener('click', function () {
      var g = GIFTS[btn.dataset.gift];
      if (!g) return;

      btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');

      line.innerHTML = '<b></b> ';
      line.firstChild.textContent = g.say[0];
      line.appendChild(document.createTextNode(g.say[1]));
      line.classList.remove('swap'); void line.offsetWidth; line.classList.add('swap');

      if (!calm) {
        var r = btn.getBoundingClientRect();
        throwGift(btn.dataset.gift, r.left + r.width / 2, r.top + r.height / 2);
      }
    });
  });
})();
