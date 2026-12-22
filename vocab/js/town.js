/* =========================================================
 * vocab/town.js — 広場の景色（スペイン語の単語アプリだけ。2026-12-22）
 *  出会った語の合計（スペイン語の全デッキ）で、広場のうしろの街が育つ。
 *  ・景色は、語やデッキごとではなく「段階」で決まる。語が何千あっても、描く量は変わらない
 *  ・dome：届くスノードームの名前（vocab/img/dome/<名前>.webp と -s.webp。作り方は tools/dome/）。ドームのない段階は dome を書かない
 *  ・段階を足すとき：STAGES に { n: 語数, name, dome, z, svg } を1行足すだけ（1万語・12段階まで広げる予定。いまは8つ）。
 *    並びは n の小さい順。z は重なりの順（小さいほど奥。1以下は手前の丘より奥）
 *  ・絵柄：絵本の挿絵ふう。濃い輪郭線は使わない。淡い色・丸い角（同じ色の太い線で角を丸める）・反った屋根・右側にうすい影
 *  ・絵の座標は 360×130。地面は y 95 から下。x の割りふり：
 *    木 0〜28｜家 30〜97｜海の見えるすき間 98〜126｜鐘の塔 128〜146｜大聖堂 154〜216｜水道橋の見えるすき間 217〜249｜家 250〜334｜木 332〜360
 *    風車は右の丘の上（丘の線 y 48 前後）。家の屋根（y 62 より下）とのあいだに丘の緑が見えるようにする
 * ========================================================= */
(function () {
  'use strict';
  function P(d, fill, o) { return '<path d="' + d + '" fill="' + fill + '"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
  /* 角の丸い面 */
  function B(d, fill, w) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + fill + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"/>'; }
  function S(d, c, w, o) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
  function C(x, y, r, fill, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (o != null ? ' opacity="' + o + '"' : '') + '/>'; }
  function arch(x, y, w, h) { return 'M' + (x - w / 2) + ' ' + y + ' v' + -(h - w / 2) + ' a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0 v' + (h - w / 2) + 'z'; }
  /* 窓：白い枠・あかり・よろい戸・花の箱 */
  function win(x, y, shut, box) {
    var s = P(arch(x, y, 5.6, 7.8), '#fffaf0') + P(arch(x, y - 0.7, 4, 6.3), '#ffdf9a') + S('M' + x + ' ' + (y - 6.6) + ' v5.9 M' + (x - 1.8) + ' ' + (y - 3.4) + ' h3.6', '#fffaf0', 0.6);
    if (shut) s += B('M' + (x - 4.6) + ' ' + (y - 0.8) + ' v-4.6 M' + (x + 4.6) + ' ' + (y - 0.8) + ' v-4.6', shut, 1.9);
    if (box) s += S('M' + (x - 3.2) + ' ' + (y + 0.7) + ' h6.4', '#b98560', 1.5) + C(x - 2.6, y - 0.4, 1.2, '#86ad78') + C(x + 2.5, y - 0.4, 1.2, '#86ad78') + C(x - 1.3, y - 0.7, 1.15, '#f08f98') + C(x + 1.1, y - 0.8, 1.15, '#f7b0a8') + C(x + 3.2, y - 0.9, 0.9, '#f08f98');
    return s;
  }
  function door(x, y, w, h, c) { return P(arch(x, y, w + 1.8, h + 1), '#fffaf0', 0.85) + P(arch(x, y, w, h), c) + S('M' + x + ' ' + (y - h + 1.6) + ' V' + (y - 0.6), '#fff', 0.5, 0.35) + C(x + w / 2 - 1.3, y - h * 0.42, 0.5, '#ffe3a0'); }
  /* うろこ瓦：屋根の中に、うすい波を並べる */
  function tiles(x, y, w, c) { var s = '', n = Math.round(w / 3.4), u = w / n; for (var i = 0; i < n; i++) s += (i ? ' ' : 'M' + x + ' ' + y + ' ') + 'q' + u / 2 + ' 1.9 ' + u + ' 0'; return S(s, c, 0.75, 0.55); }
  /* 家：o = { x, w, h, wall, roof, dark（瓦の色）, rh（屋根の高さ）, shut, door, wins:[[x, 上がり, 花]], dx, chim } */
  function house(o) {
    var y = 98, x = o.x, w = o.w, t = y - o.h, m = x + w / 2 + (o.lean || 0), r = o.rh || 11, s = '';
    if (o.chim) s += B('M' + (x + w * 0.72) + ' ' + (t - 3) + ' v-6.500 h3.400 v6.500z', '#e6c3a4', 1) + S('M' + (x + w * 0.72 + 1.7) + ' ' + (t - 12) + ' q-2.500 -2.500 0 -4.500 q2.500 -2 .5 -4.500', '#fff', 1.8, 0.75);
    s += B('M' + x + ' ' + y + ' L' + (x + 0.6) + ' ' + t + ' H' + (x + w - 0.6) + ' L' + (x + w) + ' ' + y + 'z', o.wall);
    s += P('M' + (x + w * 0.7) + ' ' + y + ' V' + t + ' H' + (x + w) + ' V' + y + 'z', '#b9785a', 0.12) + P('M' + x + ' ' + (t + 3.4) + ' q' + w / 2 + ' 2.500 ' + w + ' 0 V' + (t - 1) + ' H' + x + 'z', '#9a5f4a', 0.14);
    s += S('M' + (x + 2) + ' ' + (y - 4) + ' h2.500 M' + (x + w - 5) + ' ' + (y - 10) + ' h2.500 M' + (x + 1.5) + ' ' + (y - o.h * 0.62) + ' h2', '#c99c78', 0.8, 0.45);
    /* 反った屋根 */
    var d = 'M' + (x - 3) + ' ' + (t + 1) + ' Q' + (x + w * 0.26) + ' ' + (t - r * 0.36) + ' ' + m + ' ' + (t - r) + ' Q' + (x + w * 0.74) + ' ' + (t - r * 0.36) + ' ' + (x + w + 3) + ' ' + (t + 1) + ' Q' + (x + w / 2) + ' ' + (t + 2.6) + ' ' + (x - 3) + ' ' + (t + 1) + 'z';
    s += B(d, o.roof, 1.8) + P('M' + m + ' ' + (t - r) + ' Q' + (x + w * 0.74) + ' ' + (t - r * 0.36) + ' ' + (x + w + 3) + ' ' + (t + 1) + ' Q' + (x + w * 0.7) + ' ' + (t + 2) + ' ' + (x + w * 0.62) + ' ' + (t + 1.6) + 'z', o.dark, 0.3);
    s += tiles(x + 0.5, t - 1.2, w - 1, o.dark) + tiles(x + w * 0.24, t - r * 0.36 - 1, w * 0.52, o.dark);
    (o.wins || []).forEach(function (q) { s += win(x + q[0], y - q[1], o.shut, q[2]); });
    s += door(x + o.dx, y, 5.6, 9, o.door);
    return s;
  }
  function tuft(x, y) { return S('M' + x + ' ' + y + ' q-1 -3 -2.500 -4 M' + x + ' ' + y + ' v-5 M' + x + ' ' + y + ' q1 -3 2.500 -4', '#8fb27c', 1.1); }
  function flower(x, y, c) { return S('M' + x + ' ' + y + ' v-3.500', '#8fb27c', 0.9) + C(x, y - 4.4, 1.7, c) + C(x, y - 4.4, 0.7, '#fff3c4'); }
  function cypress(x, y, h) { return S('M' + x + ' ' + y + ' v-4', '#a9805f', 1.6) + P('M' + x + ' ' + (y - h) + ' C' + (x + 5.5) + ' ' + (y - h * 0.5) + ' ' + (x + 5) + ' ' + (y - 3) + ' ' + x + ' ' + (y - 2.5) + ' C' + (x - 5) + ' ' + (y - 3) + ' ' + (x - 5.5) + ' ' + (y - h * 0.5) + ' ' + x + ' ' + (y - h) + 'z', '#7fa587') + P('M' + x + ' ' + (y - h + 2) + ' C' + (x - 4) + ' ' + (y - h * 0.5) + ' ' + (x - 4) + ' ' + (y - 6) + ' ' + (x - 1) + ' ' + (y - 4) + ' Q' + (x - 1.5) + ' ' + (y - h * 0.5) + ' ' + x + ' ' + (y - h + 2) + 'z', '#a3c3a0', 0.8); }
  function orange(x, y, f) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + f + ' 1)"><ellipse cx="0" cy="0" rx="13" ry="2.200" fill="#a9805f" opacity=".18"/>' + P('M-2.600 0 Q-1.200 -7 -2 -15 H2 Q1.400 -7 3 0 Q0 1 -2.600 0z', '#b48a68') + S('M0 -11 Q3 -14 6 -17 M0 -13 Q-3 -16 -6 -18', '#b48a68', 1.6);
    [[-9, -21, 8, '#86ad78'], [9, -20, 8, '#7ca271'], [0, -19, 9, '#7ca271'], [-6, -30, 8.5, '#9cbf87'], [6, -30, 8.5, '#8fb57d'], [0, -36, 7.5, '#abca92'], [-9, -27, 3.5, '#b7d39d'], [-2, -38, 3, '#c3dba8']].forEach(function (c) { s += C(c[0], c[1], c[2], c[3]); });
    [[-10, -20], [-3, -26], [6, -22], [10, -28], [1, -34], [-7, -33], [2, -17]].forEach(function (c) { s += C(c[0], c[1], 2.3, '#f6a55c') + C(c[0] - 0.7, c[1] - 0.8, 0.75, '#ffe0b5'); });
    [[4, -39], [-12, -27], [12, -20]].forEach(function (c) { s += C(c[0], c[1], 1.2, '#fffaf0'); });
    return s + tuft(-7, 1) + flower(8, 1, '#f7b0a8') + flower(-11, 1.5, '#fff') + '</g>';
  }
  function mill(x, y, k, a) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="1" cy="0" rx="13" ry="2.200" fill="#6f8a5c" opacity=".25"/>' + B('M-8.500 0 Q-7.200 -13 -6.500 -24 H6.500 Q7.200 -13 8.500 0z', '#fffaf0') + P('M2.500 0 V-24 H6.500 Q7.200 -13 8.500 0z', '#b9a08c', 0.2) + B('M-8.400 -.2 L-8.100 -3.600 H8.100 L8.400 -.2z', '#9dbccb', 0.8);
    s += B('M-8 -24 Q-3.500 -28 0 -35 Q3.500 -28 8 -24 Q0 -22 -8 -24z', '#8a9fb5') + P('M0 -35 Q3.500 -28 8 -24 Q4 -23 1.500 -23z', '#5f7690', 0.35) + door(0, 0, 4.6, 8, '#8fb0bf') + C(0, -14, 1.5, '#ffdf9a');
    s += '<g transform="translate(0 -25) rotate(' + a + ')">';
    for (var i = 0; i < 4; i++) s += '<g transform="rotate(' + i * 90 + ')">' + S('M0 0 V-19', '#b48a68', 1.3) + B('M1 -18.500 h4.600 v13 h-4.600z', '#fff1d8', 1) + S('M1.200 -15 h4.200 M1.200 -11.700 h4.200 M1.200 -8.400 h4.200', '#d9b48c', 0.6) + '</g>';
    return s + C(0, 0, 1.9, '#c99c78') + '</g></g>';
  }
  function aqueduct() {
    var x0 = 140, u = 13.5, n = 9, w = u * n, i, top = 'M' + x0 + ' 51 h' + w + ' v17 h' + -w + 'z', low = 'M' + x0 + ' 67 h' + w + ' v29 h' + -w + 'z';
    for (i = 0; i < n; i++) { top += ' ' + arch(x0 + u * (i + 0.5), 68, 8.5, 12.5); low += ' ' + arch(x0 + u * (i + 0.5), 97, 8.5, 25); }
    var s = '<path d="' + top + '" fill="#ecd2b0" fill-rule="evenodd"/><path d="' + low + '" fill="#e6c8a3" fill-rule="evenodd"/>';
    s += S('M' + (x0 - 1) + ' 51 h' + (w + 2), '#f6e3c8', 2.4) + S('M' + (x0 - 1) + ' 67.500 h' + (w + 2), '#f3dcbc', 2);
    for (i = 0; i < n; i++) s += S('M' + (x0 + u * i + 0.8) + ' ' + (75 + i % 3 * 4) + ' h2 M' + (x0 + u * i + 0.6) + ' ' + (60 + i % 2 * 3) + ' h2', '#c9a27c', 0.8, 0.5);
    return s + C(152, 52, 1.8, '#9cbf87') + C(155, 51, 1.4, '#86ad78') + C(236, 52, 1.8, '#9cbf87') + C(233, 51.5, 1.3, '#86ad78');
  }
  function tower() {
    var s = B('M128.600 98 L129.400 44 H144.600 L145.400 98z', '#f9e4c4') + P('M139.500 98 V44 H144.600 L145.400 98z', '#b9785a', 0.13);
    s += B('M127.800 44.500 h18.400 M128 64 h18', '#fff3de', 2) + B('M130 44 V33 H144 V44z', '#fdeed4') + P(arch(137, 44, 8, 10), '#d9ab86') + P('M133.800 42.400 Q134.500 41.800 134.700 39.500 Q135 36.800 137 36.800 Q139 36.800 139.300 39.500 Q139.500 41.800 140.200 42.400z', '#f3c767') + C(137, 43, 0.9, '#c98f45');
    s += B('M127.500 32.500 Q134 26 137 13 Q140 26 146.500 32.500 Q137 34.500 127.500 32.500z', '#7fb0b2') + P('M137 13 Q140 26 146.500 32.500 Q142 33.600 138.500 33.600z', '#4d7f8a', 0.3) + tiles(131, 29.5, 12, '#5a8d95') + S('M137 12.500 V6.500', '#c99c5a', 1.1) + C(137, 6, 1.5, '#f3c767');
    s += C(137, 54.5, 5.2, '#fffaf0') + C(137, 54.5, 4, '#fff1d0') + S('M137 54.500 V51.800 M137 54.500 l2 1.200', '#a9805f', 0.9) + win(137, 78, '', true) + door(137, 98, 6, 10, '#c98a6b');
    [[129.5, 96], [130.5, 92], [129, 88], [130.4, 84], [129.4, 80], [131, 76.5]].forEach(function (c, i) { s += C(c[0], c[1], 2 - i * 0.12, i % 2 ? '#9cbf87' : '#86ad78'); });
    return s;
  }
  function church() {
    var s = '', m = 185;
    /* 丸屋根 */
    s += B('M173 48 h24 v8 h-24z', '#fdeed4') + P('M171 48.500 Q170.500 28 ' + m + ' 25 Q199.500 28 199 48.500 Q185 51 171 48.500z', '#f0c987') + P('M' + m + ' 25 Q199.500 28 199 48.500 Q194 49.700 189.500 50 Q194 34 ' + m + ' 25z', '#c98f55', 0.28) + P('M176 45 Q175 33 181.500 28.500 Q178 36 179 46z', '#fff6dd', 0.7);
    s += S('M185 25.500 V50 M179.500 49.500 Q177 34 184 26 M190.500 49.500 Q193 34 186 26', '#d6a562', 0.8, 0.7) + B('M182.800 25 v-4 h4.400 v4z', '#fdeed4', 1) + P('M181.500 21 Q185 19.500 185 15.500 Q185 19.500 188.500 21z', '#e2ae66') + S('M185 16.500 v-5.500 M183.200 12.800 h3.600', '#c99c5a', 1);
    [177, 185, 193].forEach(function (x) { s += P(arch(x, 55, 3, 5), '#ffdf9a'); });
    /* 正面 */
    s += B('M164 98 V63 Q175 60 185 52.500 Q195 60 206 63 V98z', '#fbe9d0') + S('M163 63.500 Q175 60.500 185 53 Q195 60.500 207 63.500', '#fffaf0', 2);
    s += C(185, 70, 6.2, '#fffaf0') + C(185, 70, 5, '#a9cfd6');
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += C((185 + Math.cos(a) * 3).toFixed(2), (70 + Math.sin(a) * 3).toFixed(2), 1.25, ['#f7b0a8', '#ffdf9a'][i % 2]); }
    s += C(185, 70, 1.3, '#fffaf0') + P(arch(185, 98, 13, 16.5), '#fffaf0') + P(arch(185, 98, 10.4, 15), '#e9b98f') + P(arch(185, 98, 7.6, 13), '#b9785a') + S('M185 85.500 V97', '#e9b98f', 0.7) + win(171.5, 90, '', true) + win(198.5, 90, '', true);
    /* 左右の塔 */
    [[156, 0], [205, 1]].forEach(function (q) {
      var x = q[0], c = x + 4.5;
      s += B('M' + x + ' 98 L' + (x + 0.5) + ' 47 h8 L' + (x + 9) + ' 98z', '#fdeed4') + P('M' + (x + 6) + ' 98 V47 h2.500 L' + (x + 9) + ' 98z', '#b9785a', 0.14) + B('M' + (x - 0.8) + ' 47 h10.600 M' + (x - 0.4) + ' 62 h9.800', '#fffaf0', 1.7);
      s += P(arch(c, 58, 4.2, 8), '#d9ab86') + C(c, 55.6, 1.3, '#f3c767') + P(arch(c, 77, 3.2, 7), '#ffdf9a') + B('M' + (x - 0.8) + ' 46 Q' + (x + 3.4) + ' 41 ' + c + ' 32 Q' + (x + 5.6) + ' 41 ' + (x + 9.8) + ' 46 Q' + c + ' 47.500 ' + (x - 0.8) + ' 46z', '#e3a08c') + tiles(x + 1.4, 43.6, 6.2, '#b8705e') + C(c, 31, 1.2, '#f3c767');
    });
    return s + S('M176 98.500 h18', '#f6e3c8', 2.2);
  }
  function sea() {
    var s = '<path d="M0 58 H134 V92 H0z" fill="url(#tnSea)"/>' + S('M4 63 q3 -1.500 6 0 M40 61.500 q3 -1.500 6 0 M70 63 q3 -1.500 6 0 M100 72 q3 -1.500 6 0 M118 67 q3 -1.500 6 0 M108 79 q3 -1.500 6 0 M56 60.500 h5 M88 61 h6', '#fff', 1, 0.75);
    return s + '<g transform="translate(112 66)">' + P('M-9 3.500 q9 2.500 18 0', '#fff', 0.5) + B('M-8 0 Q0 1.200 8 -.6 Q6.500 4 4 4.200 H-4.500 Q-7 3.600 -8 0z', '#e3917c', 1) + S('M0 0 V-19', '#b48a68', 1.1) + P('M1 -18.500 Q9 -10 8.500 -2.500 Q4.500 -1.500 1 -2z', '#fffaf0') + P('M-1 -15.500 Q-7 -8.500 -6.500 -2.500 Q-3.500 -1.800 -1 -2z', '#ffe0a8') + '</g>' + S('M92 48 q2 -2.500 4 0 q2 -2.500 4 0 M103 43 q1.600 -2 3.200 0 q1.600 -2 3.200 0', '#8a9fb5', 0.9, 0.8);
  }
  var STAGES = [
    { n: 30, name: 'オレンジの木', dome: 'orange', z: 9, svg: function () { return orange(14, 104, 1) + orange(346, 104, -1); } },
    { n: 100, name: '白い家', dome: 'house', z: 6, svg: function () {
      return house({ x: 32, w: 21, h: 23, wall: '#fffaf0', roof: '#e39a80', dark: '#b8654e', shut: '#8fb8b5', door: '#8fb0bf', wins: [[5.8, 12, 1], [15.2, 12, 1]], dx: 10.5, chim: 1 }) +
        house({ x: 57, w: 16, h: 16, rh: 9, wall: '#fdeccb', roof: '#dba08d', dark: '#a9604f', shut: '', door: '#c98a6b', wins: [[11.8, 5]], dx: 4.6 }) +
        house({ x: 77, w: 19, h: 21, wall: '#fff6ea', roof: '#e8ab84', dark: '#bb7650', shut: '#a9bfe0', door: '#9db78c', wins: [[9.5, 12, 1]], dx: 9.5 }) + flower(54.5, 99, '#f08f98') + flower(75, 99, '#fff') + tuft(98.5, 99); } },
    { n: 300, name: '家なみ', dome: 'street', z: 6, svg: function () {
      return cypress(248, 98, 25) + house({ x: 253, w: 18, h: 19, wall: '#fbe0d6', roof: '#d9937f', dark: '#a85f4e', shut: '#fffaf0', door: '#8fb0bf', wins: [[9, 11, 1]], dx: 9 }) +
        house({ x: 275, w: 20, h: 23, rh: 10, wall: '#fdeec0', roof: '#e5a27e', dark: '#b56c4c', shut: '#9db78c', door: '#c98a6b', wins: [[5.5, 12, 1], [14.5, 12, 1]], dx: 10 }) +
        house({ x: 299, w: 15, h: 16, rh: 9, wall: '#fffaf0', roof: '#e0a48f', dark: '#ae6653', shut: '', door: '#a9bfe0', wins: [[11, 5]], dx: 4.4 }) +
        house({ x: 317, w: 16, h: 21, wall: '#e3efe4', roof: '#e39a80', dark: '#b8654e', shut: '#e3a08c', door: '#b48a68', wins: [[8, 11.5, 1]], dx: 8 }) +
        /* 家と家のあいだの、小さな旗 */
        S('M271 80 Q273 84 275 78', '#c99c78', 0.6) + S('M53 78 Q55 84 57 84', '#c99c78', 0.6) + flower(273, 99, '#f7b0a8') + flower(296.8, 99, '#f08f98') + tuft(315.5, 99); } },
    { n: 600, name: '鐘の塔', dome: 'tower', z: 5, svg: tower },
    { n: 1000, name: '風車', dome: 'mill', z: 2, svg: function () { return mill(277, 52, 0.72, 22) + mill(313, 48, 0.82, 52); } },
    { n: 2000, name: '水道橋', dome: 'aqueduct', z: 3, svg: aqueduct },
    { n: 3500, name: '海', dome: 'sea', z: 1, svg: sea },
    { n: 5000, name: '大聖堂', dome: 'church', z: 4, svg: church }
    /* ここから先（1万語まで）は、まだ絵がない。足すときの目安：6000・7000・8500・10000 */
  ];
  function stageOf(words) { var k = 0; STAGES.forEach(function (s, i) { if (words >= s.n) k = i + 1; }); return k; }
  function cloud(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="#fff" opacity=".8"><circle cx="-9" cy="0" r="5"/><circle cx="-2" cy="-4" r="7"/><circle cx="7" cy="-1" r="5.500"/><rect x="-14" y="-1" width="27" height="6" rx="3"/></g>'; }
  /* k＝いまの段階（0〜）、from＝前に見たときの段階（それより新しいものに .tn-new を付ける） */
  function svg(k, from) {
    var L = STAGES.slice(0, k).map(function (s, i) { return { z: s.z, i: i, h: '<g class="tn-g' + (from != null && i >= from ? ' tn-new' : '') + '">' + s.svg() + '</g>' }; });
    L.sort(function (a, b) { return a.z - b.z || a.i - b.i; });
    var back = L.filter(function (x) { return x.z <= 1; }), front = L.filter(function (x) { return x.z > 1; }), h = function (x) { return x.h; };
    var sea = k >= 7, bush = '';
    [[232, 68, 3], [238, 66, 2.4], [254, 60, 2.6], [345, 62, 3], [352, 64, 2.4], [336, 58, 2.2]].concat(sea ? [] : [[52, 78, 3], [60, 77, 2.4], [112, 82, 2.8]]).forEach(function (b) { bush += C(b[0], b[1], b[2], '#a3c08a') + C(b[0] - 0.8, b[1] - 0.9, b[2] * 0.55, '#bcd3a0'); });
    return '<svg class="p-town" viewBox="0 0 360 130" aria-hidden="true"><defs>' +
      '<linearGradient id="tnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ec"/><stop offset=".6" stop-color="#f6ecdc"/><stop offset="1" stop-color="#fbe3cb"/></linearGradient>' +
      '<linearGradient id="tnSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d5dd"/><stop offset="1" stop-color="#7fbccb"/></linearGradient>' +
      '<linearGradient id="tnHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cddcae"/><stop offset="1" stop-color="#b3ca92"/></linearGradient>' +
      '<linearGradient id="tnGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dcb0"/><stop offset="1" stop-color="#e9c78c"/></linearGradient></defs>' +
      '<rect width="360" height="100" fill="url(#tnSky)"/>' + cloud(62, 24, 1) + cloud(218, 20, 0.8) + cloud(338, 13, 0.6) +
      P('M0 74 Q40 56 92 68 Q150 48 214 64 Q270 46 360 58 V100 H0z', '#cfdccf', 0.85) + back.map(h).join('') +
      '<path d="M' + (sea ? '118 98 Q140 76 196 77' : '0 98 V83 Q56 70 112 84 Q150 74 196 77') + ' Q236 74 262 56 Q300 40 332 50 Q348 55 360 62 V130 H0 V98z" fill="url(#tnHill)"/>' + bush +
      '<path d="M0 97 Q90 90 180 95 Q270 90 360 97 V130 H0z" fill="url(#tnGr)"/>' + front.map(h).join('') + '</svg>';
  }
  window.Town = { STAGES: STAGES, stageOf: stageOf, svg: svg };
})();
