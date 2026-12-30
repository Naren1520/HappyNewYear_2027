/* The rose · scrolling through the scene brings the rose toward you and opens it */
(function () {
  'use strict';

  var scene = document.getElementById('rose-scene');
  if (!scene) return;
  var stage = scene.querySelector('.rose-stage');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // CSS shows it fully open

  var cur = 0, target = 0, raf = null;

  function paint() {
    var q = Math.min(1, cur / .78);
    q = q * q * (3 - 2 * q);                      // ease in and out
    stage.style.setProperty('--p', cur.toFixed(4));
    stage.style.setProperty('--q', q.toFixed(4));
  }

  function step() {
    cur += (target - cur) * .14;                  // a little glide, so it never feels jerky
    if (Math.abs(target - cur) < .0006) cur = target;
    paint();
    raf = cur === target ? null : requestAnimationFrame(step);
  }

  function measure() {
    var r = scene.getBoundingClientRect();
    var span = r.height - window.innerHeight;
    target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
    if (!raf) raf = requestAnimationFrame(step);
  }

  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  measure();
})();
