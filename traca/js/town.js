/* ¡TRACA! — 花火の下の街。解いているとき・終わりの画面・私の夜空で、同じ街を使う（課の画面の絵と同じ valencia.webp）。
 *  light(0〜1)＝街の明かり。まちがえずに続けるほど、一度に多く灯る。灯った明かりは、まちがえても消さない */
(function () {
  'use strict';
  /* 明かりの位置は、絵（960×960）の座標。灯る順：街灯 → 川ぞいの電飾 → 橋 → 丸屋根 → 塔 */
  var L = [], C = ['#ffd35c', '#ff9985', '#fff1b9', '#a1efc6'];
  function add(x, y, c, r) { L.push([Math.round(x), Math.round(y), c, r || 5]); }
  [[82, 719], [374, 728], [658, 722], [540, 750], [727, 712], [771, 712], [829, 704], [886, 700], [952, 694]].forEach(function (p) { add(p[0], p[1], '#ffd98a', 8); });
  function swag(x0, y0, x1, y1, sag, n) { for (var i = 1; i < n; i++) { var t = i / n; add(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t), C[i % 4]); } }
  swag(-60, 716, 82, 722, 26, 8); swag(82, 722, 228, 722, 26, 8); swag(228, 722, 374, 730, 26, 8); swag(374, 730, 516, 726, 26, 8); swag(516, 726, 658, 724, 26, 8);
  L = L.filter(function (p) { return p[0] > 0; });
  for (var i = 0; i < 12; i++) add(664 + i * 26, 752 - Math.sin(i / 11 * 1.57) * 18, C[i % 4]);
  for (i = 0; i <= 10; i++) add(634 - Math.cos(i / 10 * Math.PI) * 53, 663 - Math.sin(i / 10 * Math.PI) * 38, i % 2 ? '#fff1b9' : '#ffd35c');
  for (i = 0; i < 8; i++) { add(440, 700 - i * 18, '#ffd35c'); add(507, 700 - i * 18, '#ffd35c'); }
  [[457, 566], [489, 566], [460, 548], [486, 548], [466, 530], [480, 530], [473, 508]].forEach(function (p) { add(p[0], p[1], '#fff1b9'); });

  var el = document.createElement('div'), box = null, lit = -1;
  el.id = 'town';
  el.innerHTML = '<div class="im"><svg viewBox="0 0 960 960" preserveAspectRatio="none"><defs><radialGradient id="tg"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset=".4" stop-color="#ffb84d" stop-opacity=".24"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient><linearGradient id="tr" x2="0" y2="1"><stop offset="0" stop-color="#ffd06a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd06a" stop-opacity="0"/></linearGradient></defs>' + L.map(function (p) {
    return '<g fill="' + p[2] + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[3] * 4.6 + '" fill="url(#tg)"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[3] + '"/>' +
      '<rect x="' + (p[0] - 3) + '" y="' + (792 + p[0] * 7 % 13) + '" width="6" height="' + (34 + p[0] * 11 % 40) + '" rx="3" fill="url(#tr)"/></g>'; }).join('') + '</svg></div>';
  document.getElementById('night').appendChild(el);
  var gs = el.querySelectorAll('g'), im = el.firstChild;

  function light(f) {
    f = Math.max(0, Math.min(1, f || 0));
    var n = Math.round(f * L.length), from = Math.max(0, lit);
    if (n === lit) return;
    for (var i = 0; i < L.length; i++) { gs[i].style.transitionDelay = i >= from && i < n ? (i - from) * 45 + 'ms' : '0ms'; gs[i].classList.toggle('on', i < n); }
    im.style.filter = 'brightness(' + (0.74 + 0.26 * f).toFixed(2) + ')';
    lit = n;
  }
  /* b＝空の箱。街を箱の底に合わせ、川の位置を花火に知らせる（映り込み）。箱がなければ CSS の位置（解いているとき） */
  function at(b) {
    box = b || null;
    el.classList.toggle('fit', !!box);
    if (!box) { el.style.cssText = ''; Sky.river(null); return null; }
    var r = box.getBoundingClientRect(), w = Math.min(innerWidth, 480), h = Math.min(w * 0.48, r.height * 0.56), k = h / (460 / 960);
    el.style.height = h + 'px'; el.style.bottom = innerHeight - r.bottom + 'px';
    var x0 = (innerWidth - w) / 2;   /* 見せるのは、絵の y＝440〜900（岸は 786） */
    Sky.river({ x0: x0, x1: x0 + w, y: r.bottom - h + k * 346 / 960, h: k * 0.1 });
    return { top: r.top, tip: r.bottom - h * 0.86, left: r.left, width: r.width, bottom: r.bottom };
  }
  window.addEventListener('resize', function () { if (box && box.isConnected) at(box); });
  window.Town = { light: light, at: at };
})();
