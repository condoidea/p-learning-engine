/* =========================================================
 * vocab/town.js — 広場の景色（スペイン語の単語アプリだけ。2026-12-22）
 *  出会った語の合計（スペイン語の全デッキ）で、広場のうしろの街が育つ。
 *  ・景色は、語やデッキごとではなく「段階」で決まる。語が何千あっても、描く量は変わらない
 *  ・段階を足すとき：STAGES に { n: 語数, name, svg } を1行足すだけ（1万語・12段階まで広げる予定。いまは8つ）。
 *    並びは n の小さい順。先に書いたものほど奥に描きたいときは z を小さくする（z が同じなら並び順）
 *  ・絵の座標は 360×130。空は y 0〜95、地面は 95 から下。まんなかの y 70 より下は、キャラでかくれる
 * ========================================================= */
(function () {
  'use strict';
  var K = '#6b3b1c';   /* 線の色 */
  function house(x, y, w, h, wall, roof, win) {
    var s = '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + wall + '" stroke="' + K + '" stroke-width="1.2"/>';
    s += '<path d="M' + (x - 3) + ' ' + (y - h) + ' L' + (x + w / 2) + ' ' + (y - h - 10) + ' L' + (x + w + 3) + ' ' + (y - h) + 'z" fill="' + roof + '" stroke="' + K + '" stroke-width="1.2" stroke-linejoin="round"/>';
    s += '<path d="M' + (x + w / 2 - 3.5) + ' ' + y + ' v-7 a3.5 3.5 0 0 1 7 0 v7z" fill="#1f6f8b"/>';
    for (var i = 0; i < (win || 2); i++) s += '<rect x="' + (x + 4 + i * (w - 13) / Math.max(1, (win || 2) - 1)) + '" y="' + (y - h + 5) + '" width="5" height="6" rx="1" fill="#7fb6c9" stroke="' + K + '" stroke-width=".8"/>';
    return s;
  }
  function orange(x, y, k) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M0 0 v-16" stroke="' + K + '" stroke-width="3.4"/><circle cx="0" cy="-26" r="14" fill="#5b9a55" stroke="#2f6a3a" stroke-width="1.4"/>';
    [[-6, -30], [5, -33], [7, -22], [-3, -20], [0, -27]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.5" fill="#f2912b"/>'; });
    return s + '</g>';
  }
  function mill(x, y, k) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-8 0 L-6 -26 h12 L8 0z" fill="#fffaf1" stroke="' + K + '" stroke-width="1.3"/><path d="M-8 -26 L0 -37 L8 -26z" fill="#3c4f63" stroke="' + K + '" stroke-width="1.2"/><g transform="translate(0 -27) rotate(20)">';
    for (var a = 0; a < 4; a++) s += '<g transform="rotate(' + a * 90 + ')"><path d="M0 0 V-19" stroke="' + K + '" stroke-width="1.3"/><rect x="0" y="-19" width="5" height="14" fill="#f6ead6" stroke="' + K + '" stroke-width=".8"/></g>';
    return s + '</g></g>';
  }
  function aqueduct() {
    var s = '';
    [[56, 15], [73, 18]].forEach(function (r) {
      s += '<rect x="136" y="' + r[0] + '" width="124" height="3.4" fill="#cda878" stroke="' + K + '" stroke-width=".8"/>';
      for (var i = 0; i < 9; i++) s += '<path d="M' + (138 + i * 15) + ' ' + (r[0] + 3) + ' v' + r[1] + '" stroke="#cda878" stroke-width="4"/>';
      for (i = 0; i < 8; i++) s += '<path d="M' + (140 + i * 15) + ' ' + (r[0] + 10) + ' a5.5 6 0 0 1 11 0" fill="none" stroke="#cda878" stroke-width="2.6"/>';
    });
    return s;
  }
  var STAGES = [
    { n: 30, name: 'オレンジの木', z: 9, svg: function () { return orange(13, 104, 1) + orange(347, 104, 1); } },
    { n: 100, name: '白い家', z: 6, svg: function () { return house(34, 98, 26, 24, '#fffaf1', '#c8452c') + house(64, 98, 22, 32, '#fdf0da', '#b5522f') + house(90, 98, 24, 21, '#fffaf1', '#d2603a'); } },
    { n: 300, name: '家なみ', z: 6, svg: function () { return house(240, 98, 22, 22, '#fffaf1', '#d2603a') + house(265, 98, 25, 34, '#f8dfb4', '#c8452c') + house(293, 98, 22, 25, '#fffaf1', '#b5522f') + house(317, 98, 20, 30, '#fbe3dc', '#c8452c'); } },
    { n: 600, name: '鐘の塔', z: 5, svg: function () {
      return '<rect x="118" y="36" width="19" height="62" fill="#f3d3a0" stroke="' + K + '" stroke-width="1.3"/><rect x="115" y="33" width="25" height="4" fill="#d9a767" stroke="' + K + '" stroke-width="1"/><path d="M116 33 L127.500 13 L139 33z" fill="#1f6f8b" stroke="' + K + '" stroke-width="1.3" stroke-linejoin="round"/><path d="M127.500 13 v-7 m-3 3 h6" stroke="' + K + '" stroke-width="1.4"/>' +
        '<path d="M122.500 54 v-8 a5 5 0 0 1 10 0 v8z" fill="#8a5a34"/><path d="M124.500 52 q3 -9 6 0z" fill="#ffd23f" stroke="' + K + '" stroke-width=".8"/>'; } },
    { n: 1000, name: '風車', z: 2, svg: function () { return mill(303, 62, 0.95) + mill(334, 67, 0.72); } },
    { n: 2000, name: '水道橋', z: 3, svg: aqueduct },
    { n: 3500, name: '海', z: 1, svg: function () {
      return '<path d="M0 71 H128 V88 H0z" fill="#58a9c9"/><path d="M6 77 h14 M48 75 h12 M88 78 h16 M30 82 h10" stroke="#d8f0f6" stroke-width="1.2" stroke-linecap="round"/>' +
        '<g transform="translate(20 74)"><path d="M-9 0 h18 l-4 5 h-10z" fill="#c8452c" stroke="' + K + '" stroke-width="1"/><path d="M0 -1 V-21 L10 -4z" fill="#fffaf1" stroke="' + K + '" stroke-width="1"/><path d="M-2 -3 V-16 L-9 -4z" fill="#ffe2a0" stroke="' + K + '" stroke-width="1"/></g>'; } },
    { n: 5000, name: '大聖堂', z: 4, svg: function () {
      var s = '<rect x="164" y="54" width="54" height="44" fill="#f8dfb4" stroke="' + K + '" stroke-width="1.3"/><path d="M174 54 a17 19 0 0 1 34 0z" fill="#e0a83b" stroke="' + K + '" stroke-width="1.3"/><path d="M191 35 v-10 m-3.500 4 h7" stroke="' + K + '" stroke-width="1.6"/><path d="M183 54 q-2 -11 5 -18 M199 54 q2 -11 -5 -18" stroke="#b27a1e" stroke-width="1" fill="none"/>';
      [159, 215].forEach(function (x) { s += '<rect x="' + x + '" y="40" width="9" height="58" fill="#f3d3a0" stroke="' + K + '" stroke-width="1.2"/><path d="M' + (x - 1) + ' 40 L' + (x + 4.5) + ' 23 L' + (x + 10) + ' 40z" fill="#1f6f8b" stroke="' + K + '" stroke-width="1.2" stroke-linejoin="round"/>'; });
      return s + '<circle cx="191" cy="67" r="6.500" fill="#7fb6c9" stroke="' + K + '" stroke-width="1.2"/><path d="M191 60.500 v13 M184.500 67 h13" stroke="' + K + '" stroke-width=".8"/>'; } }
    /* ここから先（1万語まで）は、まだ絵がない。足すときの目安：6000・7000・8500・10000 */
  ];
  function stageOf(words) { var k = 0; STAGES.forEach(function (s, i) { if (words >= s.n) k = i + 1; }); return k; }
  /* k＝いまの段階（0〜）、from＝前に見たときの段階（それより新しいものに .tn-new を付ける） */
  function svg(k, from) {
    var L = STAGES.slice(0, k).map(function (s, i) { return { z: s.z, i: i, h: '<g class="tn-g' + (from != null && i >= from ? ' tn-new' : '') + '">' + s.svg() + '</g>' }; });
    L.sort(function (a, b) { return a.z - b.z || a.i - b.i; });
    var back = L.filter(function (x) { return x.z <= 1; }), front = L.filter(function (x) { return x.z > 1; }), h = function (x) { return x.h; };
    return '<svg class="p-town" viewBox="0 0 360 130" aria-hidden="true">' + back.map(h).join('') +
      '<path d="M' + (k >= 7 ? '100 96 Q150 74 200 82' : '0 96 V80 Q50 62 104 78 Q150 70 200 82') + ' Q262 82 300 61 Q334 56 360 68 V130 H0 V96z" fill="#b9c98a"/><path d="M0 97 Q90 88 180 94 Q270 88 360 97 V130 H0z" fill="#e9c78c"/>' + front.map(h).join('') + '</svg>';
  }
  window.Town = { STAGES: STAGES, stageOf: stageOf, svg: svg };
})();
