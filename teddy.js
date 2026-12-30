/* Teddy · tap the bear and a kiss lands right where you tapped */
(function () {
  'use strict';

  var wrap = document.querySelector('.ted-wrap');
  var bear = wrap && wrap.querySelector('.teddy');
  if (!bear) return;

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var shy = null;

  var LIPS =
    '<path d="M2 18C10 6 22 2 32 9C42 2 54 6 62 18C50 15 40 17 32 19C24 17 14 15 2 18Z" fill="#D2304A"/>' +
    '<path d="M2 18C14 21 24 22 32 22C40 22 50 21 62 18C54 34 42 38 32 38C22 38 10 34 2 18Z" fill="#C02340"/>' +
    '<path d="M12 12C18 8 24 7 29 10M40 9C45 7 50 9 53 12" fill="none" stroke="#F58CA0" stroke-width="1.600" stroke-linecap="round"/>' +
    '<path d="M16 26v5M24 27v7M32 27v8M40 27v7M48 26v5" fill="none" stroke="#F3DCCD" stroke-width="1" stroke-linecap="round" opacity=".45"/>';

  function kiss(e) {
    if (e.target === bear) return;                 // tapped the empty space around the bear
    var r = wrap.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * 100;
    var y = (e.clientY - r.top) / r.height * 100;

    var spot = document.createElement('span');
    spot.className = 'kiss';
    spot.style.left = x + '%';
    spot.style.top = y + '%';
    spot.style.setProperty('--tilt', (Math.random() * 44 - 22).toFixed(1) + 'deg');

    var lips = document.createElementNS(NS, 'svg');
    lips.setAttribute('viewBox', '0 0 64 40');
    lips.setAttribute('class', 'kiss-lips');
    lips.innerHTML = LIPS;
    spot.appendChild(lips);

    if (!calm) {
      for (var i = 0; i < 4; i++) {
        var h = document.createElementNS(NS, 'svg');
        h.setAttribute('viewBox', '0 0 60 60');
        h.setAttribute('class', 'kiss-heart');
        h.style.setProperty('--dx', (Math.random() * 90 - 45).toFixed(0) + 'px');
        h.style.setProperty('--dy', (-60 - Math.random() * 70).toFixed(0) + 'px');
        h.style.setProperty('--s', (.5 + Math.random() * .7).toFixed(2));
        h.style.animationDelay = (i * 70) + 'ms';
        h.innerHTML = '<use href="#' + (i % 2 ? 'th-pink' : 'th-red') + '"/>';
        spot.appendChild(h);
      }
    }

    wrap.appendChild(spot);
    setTimeout(function () { spot.remove(); }, 2300);

    /* the bear goes shy: eyes squeeze shut, cheeks glow, a happy little wiggle */
    bear.classList.remove('kissed'); void bear.getBoundingClientRect(); bear.classList.add('kissed');
    clearTimeout(shy);
    shy = setTimeout(function () { bear.classList.remove('kissed'); }, 1100);
  }

  bear.addEventListener('click', kiss);
  /* keep the page's general confetti out of it */
  bear.addEventListener('pointerdown', function (e) { if (e.target !== bear) e.stopPropagation(); });
})();
