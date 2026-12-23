/* ヌケアナのごほうび：火花・コイン・カットイン・金庫・ランク（音も同じ瞬間に鳴らす）。
 *  決まり：動くのは「正解した瞬間」と「終わり」だけ。まちがえた時は何も飛ばさず、理由を読ませる。
 *  コインは上の帯の報酬へ飛ぶ（目が問題文からそれない場所に、数字を固定しておく） */
(function () {
  'use strict';
  var FAST = /[?&]fast\b/.test(location.search), calm = false;
  var GOLD = ['#ffc93c', '#ffe9a8', '#ff9d2e', '#ffffff'], MIX = ['#ffc93c', '#ff6b4a', '#7fe0b8', '#8fd3ff', '#f7a8c4', '#ffffff'];
  var R = Sfx.raw, cv, cx, ps = [], raf = 0, dpr = 1;
  function h(s) { return R.hz(s); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, FAST ? 1 : ms); }); }

  /* ---- 音 ---- */
  var snd = {
    /* 正解：連続するほど音が高く、厚くなる */
    good: function (n, fever) { Sfx.correct(n - 1); R.play(function (t) {
      R.tone(150, t, .14, 'sine', .4, 55); R.noise(t, .04, .16, 5000, 2500);
      if (n >= 3) [12, 16, 19].forEach(function (s, i) { R.tone(h(s), t + .1 + i * .035, .3, 'triangle', .07); });
      if (fever) { [0, 7, 12, 16].forEach(function (s) { R.tone(h(s - 12), t + .07, .42, 'sawtooth', .045); }); R.noise(t + .05, .35, .07, 4000, 11000); }
    }); },
    coin: function () { R.play(function (t) { [0, .055, .11].forEach(function (d, i) { R.tone(1975 + i * 330, t + d, .05, 'square', .05); R.tone(2637 + i * 330, t + d + .03, .12, 'square', .045); }); }); },
    cut: function (big) { R.buzz(big ? [30, 40, 60] : [20, 30, 40]); R.play(function (t) {
      R.noise(t, .16, .22, 700, 7000); R.tone(120, t + .13, .4, 'sine', .5, 42); R.noise(t + .13, .22, .24, 2600, 300);
      [0, 4, 7, 12].forEach(function (s) { R.tone(h(s), t + .14, .6, 'sawtooth', .06); R.tone(h(s + 12), t + .14, .75, 'triangle', .07); });
      if (big) [12, 16, 19, 24, 28].forEach(function (s, i) { R.tone(h(s), t + .32 + i * .055, .4, 'square', .06); });
    }); },
    rumble: function () { R.buzz([15, 40, 15, 40, 15, 40, 25]); R.play(function (t) { for (var i = 0; i < 7; i++) { R.noise(t + i * .085, .05, .1 + i * .025, 1800 + i * 350, 700); R.tone(80 + i * 11, t + i * .085, .08, 'square', .08); } R.tone(110, t, .62, 'sawtooth', .05, 420); }); },
    unlock: function () { R.buzz([40, 40, 30, 40, 100]); R.play(function (t) {
      R.noise(t, .1, .4, 1400, 350); R.tone(130, t, .55, 'sine', .55, 38); R.noise(t + .05, 1.3, .13, 1500, 12000);
      [[0, 0], [4, .11], [7, .22], [12, .33]].forEach(function (a) { R.tone(h(a[0]), t + a[1], .22, 'square', .1); R.tone(h(a[0] - 12), t + a[1], .22, 'triangle', .12); });
      [0, 4, 7, 12, 16].forEach(function (s) { R.tone(h(s), t + .5, 1.2, 'sawtooth', .05); R.tone(h(s + 12), t + .5, 1.3, 'triangle', .06); });
      [24, 28, 31, 36].forEach(function (s, i) { R.tone(h(s), t + .62 + i * .07, .5, 'sine', .07); });
    }); },
    safe: function (tier) { Sfx.chestOpen(['common', 'epic', 'legendary'][tier]); R.buzz([30, 30, 30, 30, 90]); R.play(function (t) {
      R.tone(100, t, .45, 'sine', .45, 40);
      for (var i = 0; i < 7 + tier * 8; i++) R.tone(1900 + Math.random() * 1500, t + .2 + i * .06, .1, 'square', .035);
      if (tier === 2) [0, 4, 7, 12, 16, 19, 24].forEach(function (s) { R.tone(h(s), t + 1.1, 1.1, 'sawtooth', .035); });
    }); },
    rank: function () { Sfx.levelUp(); R.play(function (t) { R.tone(120, t + .6, .6, 'sine', .5, 45); }); },
    tick: function () { R.play(function (t) { R.tone(1700, t, .03, 'square', .035); }); }
  };

  /* ---- 粒 ---- */
  function canvas() {
    if (cv) return; cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); cx = cv.getContext('2d');
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    addEventListener('resize', size); size();
  }
  function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  var last = 0;
  function tick(now) {
    var d = last ? Math.min(3, (now - last) / 16.7) : 1; last = now;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    ps = ps.filter(function (p) {
      p.t += d; if (p.t < 0) return true; if (p.t >= p.life) { if (p.end) p.end(); return false; }
      var k = p.t / p.life;
      if (p.to) { /* コイン：ふくらんでから、報酬の数字へ吸いこまれる */
        var e = k * k * k, bx = p.x + p.vx * p.t * (1 - k), by = p.y + p.vy * p.t * (1 - k), X = bx + (p.to[0] - bx) * e, Y = by + (p.to[1] - by) * e;
        coin(X, Y, p.s, Math.cos(p.t * .35 + p.r)); return true;
      }
      p.vx *= Math.pow(p.dr, d); p.vy = p.vy * Math.pow(p.dr, d) + p.g * d; p.x += p.vx * d; p.y += p.vy * d;
      if (p.kind === 'coin') { coin(p.x, p.y, p.s, Math.cos(p.t * .3 + p.r)); return p.y < innerHeight + 30; }
      cx.globalAlpha = Math.min(1, (1 - k) * 2); cx.fillStyle = cx.strokeStyle = p.c;
      if (p.kind === 'paper') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r + p.t * .08); cx.scale(1, Math.cos(p.t * .2 + p.r)); cx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); cx.restore(); }
      else { cx.lineWidth = p.s; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); cx.stroke(); }
      cx.globalAlpha = 1; return true;
    });
    raf = ps.length ? requestAnimationFrame(tick) : 0;
    if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function coin(x, y, s, w) { w = Math.max(.18, Math.abs(w)); cx.fillStyle = '#b97a00'; cx.beginPath(); cx.ellipse(x + 1, y + 1.5, s * w, s, 0, 0, 7); cx.fill(); cx.fillStyle = '#ffc93c'; cx.beginPath(); cx.ellipse(x, y, s * w, s, 0, 0, 7); cx.fill(); cx.fillStyle = '#ffe9a8'; cx.beginPath(); cx.ellipse(x, y, s * w * .55, s * .6, 0, 0, 7); cx.fill(); }
  function add(p) { if (ps.length < 260) ps.push(p); }
  function mid(e) { var r = e && e.getBoundingClientRect && e.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height] : [innerWidth / 2, innerHeight / 2, 60, 40]; }
  /* 「演出：ひかえめ」を選んだときだけ止める。OS の「動きを減らす」には従わない（Windows の設定で全部消えていた 2026-12-23） */
  function off() { return FAST || calm; }
  function setCalm(v) { calm = !!v; document.body.classList.toggle('calm', calm); }
  function burst(e, n, sp, cols) {
    if (off()) return; canvas(); var m = mid(e); cols = cols || GOLD;
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = sp * (.35 + Math.random() * .8); add({ x: m[0] + Math.cos(a) * m[2] * .42, y: m[1] + Math.sin(a) * m[3] * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .16, dr: .93, s: 2 + Math.random() * 2.5, c: cols[i % cols.length], t: 0, life: 24 + Math.random() * 18, kind: 'spark' }); }
    kick();
  }
  function confetti(n) {
    if (off()) return; canvas();
    for (var i = 0; i < n; i++) { var L = i % 2; add({ x: L ? -8 : innerWidth + 8, y: innerHeight * (.45 + Math.random() * .4), vx: (L ? 1 : -1) * (4 + Math.random() * 9), vy: -(8 + Math.random() * 10), g: .3, dr: .985, s: 4 + Math.random() * 4, c: MIX[i % MIX.length], r: Math.random() * 6, t: -Math.random() * 10, life: 95 + Math.random() * 40, kind: 'paper' }); }
    kick();
  }
  function rain(e, n) {
    if (off()) return; canvas(); var m = mid(e);
    for (var i = 0; i < n; i++) add({ x: m[0], y: m[1], vx: (Math.random() - .5) * 13, vy: -(5 + Math.random() * 10), g: .42, dr: .99, s: 7 + Math.random() * 5, r: Math.random() * 6, t: -i * .7, life: 150, kind: 'coin' });
    kick();
  }

  /* ---- 報酬の数字（上の帯） ---- */
  var shown = 0;
  function yen(n) { return '¥' + n.toLocaleString('ja-JP'); }
  function setYen(v) { shown = v; var y = document.getElementById('yen'); if (y) y.textContent = yen(v); }
  function count(e, a, b, ms) {
    if (off()) { e.textContent = yen(b); return Promise.resolve(); }
    return new Promise(function (res) { var t0 = performance.now(), n = 0; (function f() { var k = Math.min(1, (performance.now() - t0) / ms); e.textContent = yen(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (ms > 500 && n++ % 5 === 0 && k < .9) snd.tick(); if (k < 1) setTimeout(f, 16); else res(); })(); });
  }
  /* コインを飛ばして、着いたら数字を増やす */
  function pay(from, n, total) {
    var y = document.getElementById('yen'), a = shown; shown = total;
    if (off()) { y.textContent = yen(total); return; }
    canvas(); var m = mid(from), g = mid(y), left = n;
    function land() { if (--left) return; snd.coin(); count(y, a, total, 260); y.classList.remove('bump'); void y.offsetWidth; y.classList.add('bump'); }
    for (var i = 0; i < n; i++) add({ x: m[0], y: m[1], vx: (Math.random() - .5) * 9, vy: (Math.random() - .7) * 7, to: g, s: 8, r: Math.random() * 6, t: -i * 1.6, life: 27, end: land });
    kick();
  }

  /* ---- カットイン。画面の中央を帯が横切る ---- */
  function cut(t, sub, kind, ms) {
    if (FAST) return Promise.resolve();
    var o = document.getElementById('cut'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'cut'; o.className = kind || ''; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="ray"></div><div class="band"><b>' + t + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>'; document.body.appendChild(o);
    ms = ms || 950; setTimeout(function () { o.classList.add('out'); }, ms - 160); setTimeout(function () { o.remove(); }, ms);
    return wait(ms);
  }
  function anim(e, cls) { if (off() || !e) return; e.classList.remove(cls); void e.getBoundingClientRect(); e.classList.add(cls); }
  function shake(big) { anim(document.getElementById('play'), big ? 'quake' : 'jolt'); }

  /* ---- 金庫 ---- */
  function safeSVG(open, tier, sum) {
    var pile = ''; if (open) for (var r = 0; r < 2 + tier; r++) for (var i = 0; i < 8 - r; i++) pile += '<ellipse cx="' + (125 + r * 8 + i * 16) + '" cy="' + (160 - r * 11) + '" rx="11" ry="6.5" fill="#ffc93c" stroke="#b97a00" stroke-width="2"/>';
    return '<svg viewBox="0 0 360 200" role="img" aria-label="' + (open ? '開いた金庫。中身は' + sum : '閉じた金庫') + '"><rect width="360" height="200" fill="#17233f"/>' + (open ? '<g class="glow"><circle cx="180" cy="100" r="160" fill="' + ['#2f4576', '#6b5317', '#8a3f63'][tier] + '"/></g>' : '') +
      '<g id="safe"><rect x="96" y="20" width="168" height="160" rx="12" fill="#56658a"/><path d="M112 180v10h22v-10M226 180v10h22v-10" fill="#3a4c77"/><rect x="110" y="34" width="140" height="132" rx="6" fill="' + (open ? '#0d1427' : '#7e8db3') + '"/>' + pile +
      (open ? '<text x="180" y="82" font-size="27" text-anchor="middle" fill="#ffe9a8">' + sum + '</text>' : '') +
      '<g id="door"' + (open ? ' transform="translate(110,0) scale(.16,1) translate(-110,0)"' : '') + '><rect x="110" y="34" width="140" height="132" rx="6" fill="#8fa0c8" stroke="#56658a" stroke-width="3"/><circle cx="180" cy="94" r="31" fill="#22335a" stroke="#ffc93c" stroke-width="5"/><path d="M180 70v48M156 94h48" stroke="#ffc93c" stroke-width="6" stroke-linecap="round"/><circle cx="180" cy="94" r="8" fill="#ffe9a8"/><rect x="230" y="78" width="9" height="34" rx="4" fill="#22335a"/></g></g></svg>';
  }

  /* ---- ランク ---- */
  var RANK = [[0, '見習い調査員'], [3000, '調査員'], [15000, '腕利き調査員'], [40000, '主任調査員'], [80000, '凄腕の鍵師'], [130000, '金庫破りの達人'], [200000, '伝説の調査員'], [300000, 'ヌケアナ名人']];
  function rank(y) { var i = 0; while (i < RANK.length - 1 && y >= RANK[i + 1][0]) i++; var a = RANK[i], b = RANK[i + 1]; return { i: i, name: a[1], next: b && b[1], left: b ? b[0] - y : 0, k: b ? (y - a[0]) / (b[0] - a[0]) : 1 }; }
  function rankSVG(y) {
    var r = rank(y), s = ''; for (var i = 0; i < RANK.length; i++) s += '<path transform="translate(' + (75 + i * 30) + ',34)" d="M0-11l3.2 7.2 7.8.8-5.8 5.2 1.7 7.8L0 6l-6.9 4 1.7-7.8L-11-3l7.8-.8z" fill="' + (i <= r.i ? '#ffc93c' : '#33477a') + '"/>';
    return '<svg viewBox="0 0 360 200" role="img" aria-label="いまのランクは' + r.name + '"><rect width="360" height="200" fill="#17233f"/>' + s +
      '<text class="stamp" x="180" y="88" font-size="28" text-anchor="middle" fill="#ffc93c">' + r.name + '</text><rect x="40" y="112" width="280" height="18" rx="9" fill="#33477a"/><rect x="40" y="112" width="' + Math.max(18, 280 * r.k) + '" height="18" rx="9" fill="#ffc93c"/>' +
      '<text x="180" y="160" font-size="16" text-anchor="middle" fill="#fff">' + (r.next ? 'あと ' + yen(r.left) + ' で「' + r.next + '」' : '最高のランク') + '</text></svg>';
  }

  window.SGFX = { setCalm: setCalm, snd: snd, burst: burst, confetti: confetti, rain: rain, pay: pay, setYen: setYen, count: count, yen: yen, cut: cut, shake: shake, anim: anim, safeSVG: safeSVG, rank: rank, rankSVG: rankSVG, wait: wait };
})();
