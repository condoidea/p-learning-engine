/* ¡TRACA! — 夜空の花火と、花火・正解の音。Three.js は対応端末のみ
 *  Sky.shoot({x0, x, y, cols, size, shape}) … 打ち上げて開く（開くまで約0.36秒）。shape を省くとおまかせ
 *  Sky.crackle(x, y, col) … 爆竹が1つはじける
 *  Snd … engine/js/audio.js の出口（Sfx.raw）を使う。iPhone の消音モードでも鳴る */
(function () {
  'use strict';
  /* 端末が「動きを減らす」設定なら、飛ばさずに、開いた形がその場で光って消える（?motion で動くほうを確かめられる） */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]motion\b/.test(location.search);
  var cv = document.getElementById('sky'), cx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, parts = [], shells = [], raf = 0, last = 0, idle = 0;
  function size() { if (innerWidth === W && innerHeight === H) return; W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  var SHAPES = ['peony', 'kiku', 'ring', 'palm', 'double', 'willow'], RARE = ['heart', 'star', 'smile'];
  function add(x, y, vx, vy, c, o) {
    if (parts.length > 1400) return;
    parts.push({ x: x, y: y, px: x, py: y, vx: vx, vy: vy, c: c, g: o.g == null ? 0.045 : o.g, d: o.d || 0.962, life: o.life || 60, max: o.life || 60, w: o.w || 2, tw: o.tw });
  }
  var glow;
  function prepare() {
    if (RM || navigator.connection?.saveData || navigator.deviceMemory < 4 || !window.WebGL2RenderingContext) return;
    var layer = document.createElement('canvas');
    var gl = layer.getContext('webgl2', { alpha:true, antialias:false, powerPreference:'low-power', failIfMajorPerformanceCaveat:true });
    if (!gl) return;
    import('./glow.js?v=1').then(function (m) {
      glow = m.createGlow(layer, gl);
      layer.id = 'glow';
      layer.setAttribute('aria-hidden', 'true');
      cv.after(layer);
    }).catch(function () { layer.remove(); });
  }
  window.addEventListener('load', function () { (window.requestIdleCallback || setTimeout)(prepare); });
  function boom(s) {
    if (glow && ['peony','double','kiku'].includes(s.shape)) glow.burst(s);
    var from = parts.length, n = Math.round(46 * s.size), v = 2.6 * Math.sqrt(s.size), cols = s.cols, i, a, sp, k = s.shape;
    function col(j) { return cols[j % cols.length]; }
    add(s.x, s.y, 0, 0, '#ffffff', { life: 9, w: 26 * s.size, g: 0 });
    if (k === 'ring' || k === 'double') for (i = 0; i < n; i++) { a = i / n * 6.283; add(s.x, s.y, Math.cos(a) * v * 1.5, Math.sin(a) * v * 1.5, col(i), { life: 58 }); }
    if (k === 'double' || k === 'peony') for (i = 0; i < n * 1.5; i++) { a = rnd(0, 6.283); sp = v * Math.sqrt(Math.random()) * (k === 'double' ? 0.8 : 1.5); add(s.x, s.y, Math.cos(a) * sp, Math.sin(a) * sp, col(i), { life: rnd(46, 74), tw: i % 4 === 0 }); }
    if (k === 'kiku') for (i = 0; i < n * 1.4; i++) { a = rnd(0, 6.283); sp = v * rnd(1.2, 1.6); add(s.x, s.y, Math.cos(a) * sp, Math.sin(a) * sp, i % 3 ? col(i) : '#fff3c4', { life: rnd(60, 86), w: 1.7, d: 0.968 }); }
    if (k === 'willow') for (i = 0; i < n * 1.2; i++) { a = rnd(0, 6.283); sp = v * rnd(0.5, 1.3); add(s.x, s.y, Math.cos(a) * sp, Math.sin(a) * sp - 0.6, i % 2 ? '#ffd98a' : col(i), { life: rnd(80, 120), g: 0.05, d: 0.957, w: 1.6 }); }
    if (k === 'palm') for (i = 0; i < 11; i++) { a = i / 11 * 6.283 + rnd(-0.1, 0.1); for (var j = 0; j < 7; j++) add(s.x, s.y, Math.cos(a) * v * (1 + j * 0.11), Math.sin(a) * v * (1 + j * 0.11), col(i), { life: 70 + j * 3, w: 2.4 }); }
    if (RARE.indexOf(k) >= 0) outline(k).forEach(function (p, i) { add(s.x, s.y, p[0] * v * 1.55, p[1] * v * 1.55, col(i), { life: 84, g: 0.016, w: 2.6 }); });
    if (RM) parts.slice(from).forEach(function (p) { for (var m = 0; m < 26; m++) { p.x += p.vx; p.y += p.vy; p.vx *= p.d; p.vy = p.vy * p.d + p.g; } p.vx = p.vy = p.g = 0; p.w *= 1.5; });
  }
  function outline(k) {
    var out = [], i, a;
    if (k === 'heart') for (i = 0; i < 64; i++) { a = i / 64 * 6.283; out.push([Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); }
    if (k === 'star') for (i = 0; i < 70; i++) { var t = i / 7, e = Math.floor(t), f = t - e, p = pt(e), q = pt(e + 1); out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); }
    if (k === 'smile') { for (i = 0; i < 48; i++) { a = i / 48 * 6.283; out.push([Math.cos(a), Math.sin(a)]); } for (i = 0; i <= 14; i++) { a = 0.5 + i / 14 * 2.14; out.push([Math.cos(a) * 0.58, Math.sin(a) * 0.58]); } for (i = 0; i < 5; i++) { out.push([-0.34, -0.36 + i * 0.05]); out.push([0.34, -0.36 + i * 0.05]); } }
    return out;
    function pt(e) { var r = e % 2 ? 0.45 : 1.05, an = e * Math.PI / 5 - Math.PI / 2; return [Math.cos(an) * r, Math.sin(an) * r]; }
  }
  function loop(now) {
    var dt = Math.min(3, (now - last) / 16.7 || 1); last = now;
    /* 前のコマを少しずつ消す＝光の尾 */
    cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = 1; cx.fillStyle = 'rgba(0,0,0,' + (1 - Math.pow(0.84, dt)) + ')'; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
    for (var i = shells.length - 1; i >= 0; i--) {
      var s = shells[i]; s.t += dt * 16.7;
      var k = Math.min(1, s.t / s.dur), e = 1 - Math.pow(1 - k, 2.2), x = s.x0 + (s.x - s.x0) * e, y = s.y0 + (s.y - s.y0) * e;
      if (s.t > 0 && !RM) { cx.globalAlpha = 1; cx.strokeStyle = '#ffe9b0'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(s.px, s.py); cx.lineTo(x, y); cx.stroke(); }
      s.px = x; s.py = y;
      if (k >= 1) { shells.splice(i, 1); boom(s); }
    }
    for (i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
      var dr = Math.pow(p.d, dt); p.vx *= dr; p.vy = p.vy * dr + p.g * dt;
      cx.globalAlpha = Math.min(1, p.life / p.max * 1.7) * (p.tw && Math.random() < 0.4 ? 0.2 : 1);
      cx.strokeStyle = p.c; cx.lineWidth = p.w; cx.beginPath(); cx.moveTo(p.px, p.py); cx.lineTo(p.x + 0.01, p.y); cx.stroke();
    }
    if (glow) glow.tick(dt);
    idle = parts.length || shells.length ? 0 : idle + dt;
    if (idle > 45) { raf = 0; cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, H); return; }
    raf = requestAnimationFrame(loop);
  }
  function kick() { size(); idle = 0; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  window.Sky = {
    SHAPES: SHAPES, RARE: RARE,
    shoot: function (o) {
      size();
      var x = o.x == null ? rnd(W * 0.22, W * 0.78) : o.x, y = o.y == null ? rnd(H * 0.1, H * 0.22) : o.y;
      var x0 = o.x0 == null ? x + rnd(-30, 30) : o.x0, y0 = o.y0 == null ? H : o.y0;
      shells.push({ x0: x0, y0: y0, px: x0, py: y0, x: x, y: y, t: -(o.delay || 0), dur: o.dur || 360, cols: o.cols || ['#ffd98a', '#ff5d73'], size: o.size || 1, shape: o.shape || pick(SHAPES) });
      kick();
    },
    crackle: function (x, y, col) { if (RM) return; size(); for (var i = 0; i < 14; i++) { var a = rnd(0, 6.283), v = rnd(1, 3.6); add(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? col : '#fff3c4', { life: rnd(14, 28), w: 1.8 }); } kick(); },
    clear: function () { shells = []; parts = []; if (glow) glow.clear(); }
  };

  /* ---------- 音 ---------- */
  var R = Sfx.raw, PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
  function bang(t, v, size) {                     /* ドン（低い胴鳴り）＋バッ（空気）＋パラパラ */
    R.tone(150, t, 0.5, 'sine', 0.75 * v, 38);
    R.tone(84, t, 0.75, 'sine', 0.5 * v, 30);
    R.noise(t, 0.16, 1.1 * v, 1400, 180);
    R.noise(t + 0.03, 0.7, 0.34 * v, 700, 110);
    if (size >= 1.3) for (var i = 0; i < 9; i++) R.noise(t + 0.2 + i * 0.045 + Math.random() * 0.03, 0.03, 0.16 * v, 5200, 2800);
  }
  var Snd = window.Snd = {
    tap: function () { R.play(function (t) { R.tone(880, t, 0.05, 'triangle', 0.14); }); },
    next: function () { R.play(function (t) { R.tone(660, t, 0.07, 'triangle', 0.13); R.tone(990, t + 0.05, 0.08, 'triangle', 0.1); }); },
    /* 正解：すぐ鳴る音（連続で上がる）→ 打ち上げ → 0.36秒後に開く */
    ok: function (combo, size) {
      R.buzz(combo >= 5 ? [14, 30, 18] : 14);
      R.play(function (t) {
        var k = PENTA[Math.min(PENTA.length - 3, combo)], j = PENTA[Math.min(PENTA.length - 1, combo + 2)];
        R.tone(R.hz(k), t, 0.16, 'triangle', 0.3); R.tone(R.hz(j), t + 0.06, 0.3, 'triangle', 0.26); R.tone(R.hz(j + 12), t + 0.06, 0.34, 'sine', 0.1);
        R.tone(500, t + 0.04, 0.3, 'sine', 0.07, 1900);
        bang(t + 0.36, 0.55 + 0.25 * Math.min(1, size - 0.8), size);
      });
    },
    half: function () { R.buzz(10); R.play(function (t) { R.tone(R.hz(4), t, 0.12, 'triangle', 0.28); }); },
    ng: function () { R.buzz([30, 40, 30]); R.play(function (t) { R.tone(210, t, 0.2, 'triangle', 0.3, 120); R.noise(t, 0.25, 0.16, 900, 200); }); },
    pop: function () { R.play(function (t) { R.noise(t, 0.05, 0.6, 3200, 900); R.tone(300, t, 0.06, 'square', 0.12, 90); }); },
    boom: function (size, delay) { R.play(function (t) { bang(t + (delay || 0), Math.min(1, 0.6 * size), size); }); },
    fever: function () { R.buzz([20, 40, 20, 40, 80]); R.play(function (t) { for (var i = 0; i < 12; i++) R.noise(t + i * 0.055, 0.045, 0.5, 3400, 900); [0, 4, 7, 12, 16, 19].forEach(function (s, i) { R.tone(R.hz(s), t + 0.1 + i * 0.07, 0.4, 'sawtooth', 0.1); }); bang(t + 0.68, 1, 1.6); }); },
    /* 覚えた・完成：和音 */
    grand: function () { R.buzz([20, 40, 20, 40, 80]); R.play(function (t) { [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { R.tone(R.hz(s), t + i * 0.055, 0.7, 'triangle', 0.18); }); bang(t + 0.36, 1, 1.7); }); }
  };
})();
