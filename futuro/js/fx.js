/* =========================================================
 * ¿QUÉ SERÁ? — 演出（パーティクル・叩きつけ文字・ゆれ・浮かぶ文字・光の柱・師匠の黒ネコ ルナ）
 *  アニメーションは canvas と Web Animations（element.animate）だけ。外部ライブラリなし。
 * ========================================================= */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.getElementById('fx'), cx = cv.getContext('2d'), parts = [], raf = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  /* iPhone の Safari は、スクロールでアドレスバーが出入りするたびに resize が来る。そのたびに大きなキャンバスを作り直すと
   *  画面が固まるので、大きさが本当に変わったときだけ、演出を始めるときに作り直す。演出がないときは、キャンバスごと隠す */
  var cw = 0, ch = 0;
  function size() { if (innerWidth === cw && innerHeight === ch) return; cw = innerWidth; ch = innerHeight; cv.width = cw * dpr; cv.height = ch * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  cv.style.display = 'none';

  var PAL = {
    ok: ['#7be0c0', '#9be7ff', '#ffffff', '#f0d98a'],
    rel: ['#e0607a', '#ff9fb0', '#ffffff', '#f0d98a'],
    gold: ['#f0d98a', '#d4a94a', '#fff3c4', '#ffffff'],
    rainbow: ['#e0607a', '#f0d98a', '#7be0c0', '#9be7ff', '#b9a4ff', '#ffae6b'],
    divine: ['#fff3c4', '#f0d98a', '#ffffff', '#cfeee6', '#9be7ff'],
    ng: ['#e0607a', '#ff9a9a', '#5a2030']
  };
  function loop() {
    try { draw(); } catch (e) { parts = []; cx.clearRect(0, 0, innerWidth, innerHeight); }   // 描画で何か起きても、紙吹雪が止まったまま残らないように
    raf = parts.length ? requestAnimationFrame(loop) : 0;
    if (!raf) cv.style.display = 'none';
  }
  function draw() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= 1; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.rot += p.vr;
      if (p.life <= 0 || p.y > innerHeight + 40) { parts.splice(i, 1); continue; }
      var a = Math.min(1, p.life / 25);
      cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c;
      if (p.s === 'star') { star(p.r); }
      else if (p.s === 'rect') { cx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); }
      else if (p.s === 'ring') { cx.strokeStyle = p.c; cx.lineWidth = 3 * a; cx.beginPath(); cx.arc(0, 0, p.r * (1 + (60 - p.life) / 8), 0, 7); cx.stroke(); }
      else { cx.beginPath(); cx.arc(0, 0, p.r, 0, 7); cx.fill(); }
      cx.restore();
    }
  }
  function star(r) {
    cx.beginPath();
    for (var k = 0; k < 10; k++) { var rr = k % 2 ? r * 0.45 : r, an = k * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    cx.closePath(); cx.fill();
  }
  function kick() { if (raf) return; size(); cv.style.display = ''; raf = requestAnimationFrame(loop); }

  function burst(x, y, o) {
    if (RM) return;
    o = o || {};
    var cols = PAL[o.pal || 'ok'], n = o.n || 26, sp = o.sp || 7;
    for (var i = 0; i < n; i++) {
      var an = Math.random() * Math.PI * 2, v = sp * (0.35 + Math.random());
      parts.push({ x: x, y: y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 2, g: 0.18, drag: 0.97, r: 2 + Math.random() * 4,
        c: cols[i % cols.length], life: 40 + Math.random() * 30, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        s: o.shape || (i % 3 === 0 ? 'star' : i % 3 === 1 ? 'rect' : 'dot') });
    }
    if (o.ring) parts.push({ x: x, y: y, vx: 0, vy: 0, g: 0, drag: 1, r: 14, c: cols[0], life: 60, rot: 0, vr: 0, s: 'ring' });
    kick();
  }
  function confetti(n, pal) {
    if (RM) return;
    var cols = PAL[pal || 'rainbow'];
    for (var i = 0; i < (n || 120); i++) {
      parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3,
        g: 0.05, drag: 0.995, r: 3 + Math.random() * 4, c: cols[i % cols.length], life: 160 + Math.random() * 80,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: i % 2 ? 'rect' : 'star' });
    }
    kick();
  }
  function at(el) {
    if (!el || !el.getBoundingClientRect) return { x: innerWidth / 2, y: innerHeight / 2 };
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* 叩きつけ文字（画面のまん中にドン） */
  var slamEl = document.getElementById('slam');
  function slam(text, cls, sub) {
    var d = document.createElement('div');
    d.className = 'sl ' + (cls || '');
    d.innerHTML = '<b>' + text + '</b>' + (sub ? '<small>' + sub + '</small>' : '');
    slamEl.appendChild(d);
    /* 長い文字（SET COMPLETE!! など）は画面の幅に収まるまで小さくする */
    var bEl = d.querySelector('b'), bw = bEl.scrollWidth, max = innerWidth - 24;
    if (bw > max) bEl.style.fontSize = Math.floor(parseFloat(getComputedStyle(bEl).fontSize) * max / bw) + 'px';
    if (RM || !d.animate) { setTimeout(function () { d.remove(); }, 1100); return; }
    d.animate([
      { transform: 'scale(3.2) rotate(-12deg)', opacity: 0 },
      { transform: 'scale(.9) rotate(-4deg)', opacity: 1, offset: 0.22 },
      { transform: 'scale(1.05) rotate(-4deg)', opacity: 1, offset: 0.32 },
      { transform: 'scale(1) rotate(-4deg)', opacity: 1, offset: 0.75 },
      { transform: 'scale(1.4) rotate(-4deg)', opacity: 0 }
    ], { duration: 1150, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
    setTimeout(function () { d.remove(); }, 1250);
  }
  /* 浮かぶ文字（+10 XP など） */
  function floatText(x, y, text, color) {
    var d = document.createElement('div');
    d.className = 'flt'; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
    if (color) d.style.color = color;
    document.body.appendChild(d);
    if (!d.animate) { setTimeout(function () { d.remove(); }, 900); return; }
    d.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-26px) scale(1.15)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-70px) scale(1)', opacity: 0 }],
      { duration: 950, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { d.remove(); }, 1050);
  }
  function shake(el, big) {
    el = el || document.getElementById('app');
    if (RM || !el.animate) return;
    var a = big ? 12 : 6;
    el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + -a + 'px,' + a / 3 + 'px)' }, { transform: 'translate(' + a + 'px,' + -a / 3 + 'px)' },
      { transform: 'translate(' + -a / 2 + 'px,0)' }, { transform: 'translate(' + a / 2 + 'px,0)' }, { transform: 'translate(0,0)' }], { duration: big ? 420 : 300 });
  }
  function pop(el, s) {
    if (RM || !el || !el.animate) return;
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (s || 1.18) + ')' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  }
  function flash(color) {
    var d = document.createElement('div');
    d.className = 'flash'; d.style.background = color || '#fff';
    document.body.appendChild(d);
    if (!d.animate) { d.remove(); return; }
    d.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
    setTimeout(function () { d.remove(); }, 450);
  }
  /* コンボ表示（上の帯の XP の左でポンッ） */
  var comboEl = document.getElementById('combo');
  function combo(n, fever) {
    if (n < 2) { comboEl.className = ''; comboEl.innerHTML = ''; return; }
    /* 見えている画面の上の帯（XP の左）に置く。画面の中に浮かせると、文や選択肢に重なる */
    var bar = Array.prototype.filter.call(document.querySelectorAll('.pbar'), function (b) { return b.offsetParent !== null; })[0];
    if (!bar) { comboEl.className = ''; return; }
    if (comboEl.parentNode !== bar) bar.insertBefore(comboEl, bar.querySelector('.pxp'));
    comboEl.className = 'on' + (fever ? ' fever' : '');
    comboEl.innerHTML = '<b>' + n + '</b><small>COMBO' + (fever ? ' ×2' : '') + '</small>';
    pop(comboEl, 1.35);
  }

  /* 光の柱（命令が届いたとき・奇跡の祈り）。x,y のまわりに放射状の光 */
  function rays(x, y, color) {
    if (RM) return;
    var d = document.createElement('div');
    d.className = 'rays'; d.style.left = x + 'px'; d.style.top = y + 'px';
    if (color) d.style.setProperty('--rc', color);
    document.body.appendChild(d);
    if (!d.animate) { setTimeout(function () { d.remove(); }, 900); return; }
    d.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1) rotate(25deg)', opacity: 1, offset: 0.3 },
      { transform: 'translate(-50%,-50%) scale(1.3) rotate(50deg)', opacity: 0 }], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { d.remove(); }, 1050);
  }

  /* 師匠の黒ネコ ルナ。mood: '' / 'happy' / 'wow' / 'sad' */
  function cat(mood) {
    var eyes = {
      '': '<ellipse cx="36" cy="52" rx="6" ry="7.5" fill="#f0d98a"/><ellipse cx="64" cy="52" rx="6" ry="7.5" fill="#f0d98a"/><ellipse cx="36" cy="52" rx="1.8" ry="6" fill="#06201f"/><ellipse cx="64" cy="52" rx="1.8" ry="6" fill="#06201f"/>',
      happy: '<path d="M29 55 q7 -9 14 0 M57 55 q7 -9 14 0" stroke="#f0d98a" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
      wow: '<ellipse cx="36" cy="52" rx="8" ry="9" fill="#f0d98a"/><ellipse cx="64" cy="52" rx="8" ry="9" fill="#f0d98a"/><ellipse cx="36" cy="52" rx="4" ry="7" fill="#06201f"/><ellipse cx="64" cy="52" rx="4" ry="7" fill="#06201f"/>',
      sad: '<path d="M29 48 l13 5 M71 48 l-13 5" stroke="#f0d98a" stroke-width="4" stroke-linecap="round"/><ellipse cx="36" cy="57" rx="5" ry="5.5" fill="#f0d98a"/><ellipse cx="64" cy="57" rx="5" ry="5.5" fill="#f0d98a"/><ellipse cx="36" cy="58" rx="1.6" ry="4" fill="#06201f"/><ellipse cx="64" cy="58" rx="1.6" ry="4" fill="#06201f"/>'
    }[mood || ''];
    return '<svg viewBox="0 0 100 100" class="cat ' + (mood || '') + '" aria-hidden="true">' +
      '<path d="M18 46 L20 12 L42 32 M82 46 L80 12 L58 32" fill="#1c2b33" stroke="#0a1418" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M23 34 L24 20 L34 30 M77 34 L76 20 L66 30" fill="#8a3a4a" opacity=".7"/>' +
      '<ellipse cx="50" cy="58" rx="36" ry="34" fill="#1c2b33" stroke="#0a1418" stroke-width="3"/>' +
      eyes +
      '<path d="M46 66 L54 66 L50 71 Z" fill="#d86a7a"/>' +
      '<path d="M50 71 q-5 6 -11 3 M50 71 q5 6 11 3" stroke="#9aa8ae" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M12 64 L28 67 M12 72 L28 71 M88 64 L72 67 M88 72 L72 71" stroke="#9aa8ae" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="50" cy="12" r="4" fill="#f0d98a" class="cat-star"/>' +
      '</svg>';
  }

  window.FX = { burst: burst, confetti: confetti, at: at, slam: slam, floatText: floatText, shake: shake, pop: pop, flash: flash, combo: combo, cat: cat, rays: rays, RM: RM };
})();
