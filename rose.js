/* Scroll scenes · scrolling through a scene plays it (the rose opening, the teddy popping up) */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // CSS shows the finished state

  var scenes = Array.prototype.map.call(document.querySelectorAll('.rose-scene, .ted-scene'), function (el) {
    return { el: el, stage: el.firstElementChild, cur: 0, target: 0 };
  });
  if (!scenes.length) return;

  var raf = null;

  function step() {
    var moving = false;
    scenes.forEach(function (s) {
      if (s.cur === s.target) return;
      s.cur += (s.target - s.cur) * .14;                 // a little glide, so it never feels jerky
      if (Math.abs(s.target - s.cur) < .0006) s.cur = s.target; else moving = true;
      var q = Math.min(1, s.cur / .78);
      q = q * q * (3 - 2 * q);                           // ease in and out
      s.stage.style.setProperty('--p', s.cur.toFixed(4));
      s.stage.style.setProperty('--q', q.toFixed(4));
    });
    raf = moving ? requestAnimationFrame(step) : null;
  }

  function measure() {
    scenes.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      s.target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
    });
    if (!raf) raf = requestAnimationFrame(step);
  }

  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  measure();
})();
