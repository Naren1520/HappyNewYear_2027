/* Music box · Auld Lang Syne (traditional), played live with the Web Audio API.
   No audio file: every note is made in the browser. */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var btn = document.getElementById('music');
  var env = document.getElementById('envelope');
  if (!btn) return;
  if (!AC) { btn.hidden = true; return; }

  var BEAT = 0.74;            // seconds per beat (about 81 bpm)
  var LOOP_BEATS = 70;        // pickup + 16 bars + a breath before it comes round again

  /* melody: [midi note, beats] in F major, one octave up for the music-box register */
  var C = 72, D = 74, F = 77, G = 79, A = 81, c = 84, d = 86, f = 89;
  var MELODY = [
    [C, 1],
    [F, 1.5], [F, .5], [F, 1], [A, 1],   [G, 1.5], [F, .5], [G, 1], [A, 1],
    [F, 1.5], [F, .5], [A, 1], [c, 1],   [d, 3], [d, 1],
    [c, 1.5], [A, .5], [A, 1], [F, 1],   [G, 1.5], [F, .5], [G, 1], [A, 1],
    [F, 1.5], [D, .5], [D, 1], [C, 1],   [F, 3], [d, 1],
    [c, 1.5], [A, .5], [A, 1], [F, 1],   [G, 1.5], [F, .5], [G, 1], [d, 1],
    [c, 1.5], [A, .5], [A, 1], [c, 1],   [d, 3], [f, 1],
    [c, 1.5], [A, .5], [A, 1], [F, 1],   [G, 1.5], [F, .5], [G, 1], [A, 1],
    [F, 1.5], [D, .5], [D, 1], [C, 1],   [F, 4]
  ];
  /* a quiet broken chord under each bar */
  var CH_F = [65, 69, 72, 69], CH_C = [60, 64, 67, 64], CH_B = [58, 62, 65, 62], CH_BC = [58, 62, 65, 60];
  var BARS = [CH_F, CH_C, CH_F, CH_B, CH_F, CH_C, CH_BC, CH_F, CH_F, CH_C, CH_F, CH_B, CH_F, CH_C, CH_BC, CH_F];

  var ctx, master, echoIn, nextLoop = 0, timer = null, on = false;

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function pluck(midi, t, vol, ring) {
    var freq = hz(midi);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    g.connect(master); g.connect(echoIn);

    var o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.value = freq;
    o.connect(g); o.start(t); o.stop(t + ring + 0.05);

    /* the little metallic "ting" on top of each comb tooth */
    var tg = ctx.createGain();
    tg.gain.setValueAtTime(vol * 0.22, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    tg.connect(g);
    var o2 = ctx.createOscillator();
    o2.type = 'sine'; o2.frequency.value = freq * 3.01;
    o2.connect(tg); o2.start(t); o2.stop(t + 0.4);
  }

  function scheduleLoop(start) {
    var t = start, i, b;
    for (i = 0; i < MELODY.length; i++) {
      pluck(MELODY[i][0], t, 0.3, Math.min(2.6, MELODY[i][1] * BEAT + 1.3));
      t += MELODY[i][1] * BEAT;
    }
    for (b = 0; b < BARS.length; b++) {
      for (i = 0; i < 4; i++) {
        if (b === BARS.length - 1 && i > 1) break;      // let the last bar ring out
        pluck(BARS[b][i], start + (1 + b * 4 + i) * BEAT, i === 0 ? 0.13 : 0.08, 1.6);
      }
    }
  }

  function pump() {
    if (!on || !ctx) return;
    if (ctx.currentTime > nextLoop - 2) {
      scheduleLoop(Math.max(nextLoop, ctx.currentTime + 0.1));
      nextLoop = Math.max(nextLoop, ctx.currentTime + 0.1) + LOOP_BEATS * BEAT;
    }
  }

  function build() {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    echoIn = ctx.createGain(); echoIn.gain.value = 0.2;
    var delay = ctx.createDelay(1); delay.delayTime.value = 0.31;
    var fb = ctx.createGain(); fb.gain.value = 0.3;
    var soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2600;
    echoIn.connect(delay); delay.connect(soft); soft.connect(fb); fb.connect(delay);
    soft.connect(master);
  }

  function play(delaySec) {
    if (!ctx) { build(); nextLoop = ctx.currentTime + (delaySec || 0.2); }
    on = true;
    ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 1.2);
    pump();
    if (!timer) timer = setInterval(pump, 500);
    paint();
  }

  function pause() {
    on = false;
    if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      setTimeout(function () { if (!on && ctx) ctx.suspend(); }, 600);
    }
    paint();
  }

  function paint() {
    btn.classList.toggle('playing', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on');
  }

  btn.addEventListener('click', function () { if (on) pause(); else play(); });

  /* the tap that breaks the seal also winds up the music box */
  if (env) env.addEventListener('click', function () { if (!ctx) play(2.5); }, { once: true });

  /* go quiet when the tab is hidden, pick up again when it is back */
  document.addEventListener('visibilitychange', function () {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
})();
