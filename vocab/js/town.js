/* =========================================================
 * vocab/town.js — 広場の景色（2026-12-22）
 *  出会った語の合計（同じ言語の全デッキ）で、広場のうしろの街が育つ。
 *  ・街は言語ごと：ES＝スペインの街（5000語まで8つ）、EN＝英語の街（WORD AVENUE・WORD PLAZA。4000語まで8つ）。ui.js が Town.use(言語) でえらぶ
 *  ・景色は、語やデッキごとではなく「段階」で決まる。語が何千あっても、描く量は変わらない
 *  ・dome：届くスノードームの名前（vocab/img/dome/<名前>.webp と -s.webp。作り方は tools/dome/）。ドームのない段階は dome を書かない
 *  ・段階を足すとき：STAGES に { n: 語数, name, dome, z, svg } を1行足すだけ（1万語・12段階まで広げる予定。いまは8つ）。
 *    並びは n の小さい順。z は重なりの順（小さいほど奥。1以下は手前の丘より奥）
 *  ・🏗 工事中：次の景色は、そこまでの区間の 20・40・60・80% で少しずつできる（Town.step → svg の step）。
 *    段階ごとの wip(p)（p＝1〜4）が、いまの部品をクリップ・拡縮して、共通の小物を添える（画像や別の絵は持たない）。p=4 でも全景は見せない。wip がなければ工事の絵は出ない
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
  function orange(x, y, f, bare) {   /* bare＝育ちかけ：1は実も花もなし・2は花だけ */
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + f + ' 1)"><ellipse cx="0" cy="0" rx="13" ry="2.200" fill="#a9805f" opacity=".18"/>' + P('M-2.600 0 Q-1.200 -7 -2 -15 H2 Q1.400 -7 3 0 Q0 1 -2.600 0z', '#b48a68') + S('M0 -11 Q3 -14 6 -17 M0 -13 Q-3 -16 -6 -18', '#b48a68', 1.6);
    [[-9, -21, 8, '#86ad78'], [9, -20, 8, '#7ca271'], [0, -19, 9, '#7ca271'], [-6, -30, 8.5, '#9cbf87'], [6, -30, 8.5, '#8fb57d'], [0, -36, 7.5, '#abca92'], [-9, -27, 3.5, '#b7d39d'], [-2, -38, 3, '#c3dba8']].forEach(function (c) { s += C(c[0], c[1], c[2], c[3]); });
    if (!bare) [[-10, -20], [-3, -26], [6, -22], [10, -28], [1, -34], [-7, -33], [2, -17]].forEach(function (c) { s += C(c[0], c[1], 2.3, '#f6a55c') + C(c[0] - 0.7, c[1] - 0.8, 0.75, '#ffe0b5'); });
    if (bare !== 1) [[4, -39], [-12, -27], [12, -20]].forEach(function (c) { s += C(c[0], c[1], 1.2, '#fffaf0'); });
    return s + tuft(-7, 1) + flower(8, 1, '#f7b0a8') + flower(-11, 1.5, '#fff') + '</g>';
  }
  function mill(x, y, k, a, n) {   /* n＝付いた羽根の数（省くと4枚） */
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="1" cy="0" rx="13" ry="2.200" fill="#6f8a5c" opacity=".25"/>' + B('M-8.500 0 Q-7.200 -13 -6.500 -24 H6.500 Q7.200 -13 8.500 0z', '#fffaf0') + P('M2.500 0 V-24 H6.500 Q7.200 -13 8.500 0z', '#b9a08c', 0.2) + B('M-8.400 -.2 L-8.100 -3.600 H8.100 L8.400 -.2z', '#9dbccb', 0.8);
    s += B('M-8 -24 Q-3.500 -28 0 -35 Q3.500 -28 8 -24 Q0 -22 -8 -24z', '#8a9fb5') + P('M0 -35 Q3.500 -28 8 -24 Q4 -23 1.500 -23z', '#5f7690', 0.35) + door(0, 0, 4.6, 8, '#8fb0bf') + C(0, -14, 1.5, '#ffdf9a');
    s += '<g transform="translate(0 -25) rotate(' + a + ')">';
    for (var i = 0; i < (n == null ? 4 : n); i++) s += '<g transform="rotate(' + i * 90 + ')">' + S('M0 0 V-19', '#b48a68', 1.3) + B('M1 -18.500 h4.600 v13 h-4.600z', '#fff1d8', 1) + S('M1.200 -15 h4.200 M1.200 -11.700 h4.200 M1.200 -8.400 h4.200', '#d9b48c', 0.6) + '</g>';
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
  /* ---------- 🏗 工事中の小物（どの景色でも同じものを使う） ---------- */
  var CID = 0;   /* clipPath の名前は1枚ごとに変える：隠れている別の SVG を指すと、切り抜きが効かないことがある */
  /* rects＝[左, 上, 右] の並び。その中の、上より下だけを見せる */
  function rise(rects, h) {
    var id = 'tnc' + (++CID);
    return '<clipPath id="' + id + '">' + rects.map(function (r) { return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + (r[2] - r[0]) + '" height="' + (130 - r[1]) + '"/>'; }).join('') + '</clipPath><g clip-path="url(#' + id + ')">' + h + '</g>';
  }
  /* 足場：柱と板。いちばん上の板で、切り口をかくす */
  function scaf(x0, x1, top, base) {
    var s = S('M' + x0 + ' ' + base + ' V' + (top - 5) + ' M' + x1 + ' ' + base + ' V' + (top - 5), '#a9805f', 1.1), y;
    for (y = top + 15; y < base - 6; y += 15) s += S('M' + x0 + ' ' + y + ' H' + x1, '#b48a68', 0.9, 0.85);
    if (base - top > 12) s += S('M' + x0 + ' ' + Math.min(base, top + 15) + ' L' + x1 + ' ' + top, '#b48a68', 0.7, 0.7);
    return s + S('M' + (x0 - 1.5) + ' ' + top + ' H' + (x1 + 1.5), '#c99468', 2.4);
  }
  /* 上の端にかけた布（屋根に見えないように、たいらに垂らす） */
  function tarp(x0, x1, y, c) {
    var u = (x1 - x0) / 3, d = 'M' + x0 + ' ' + (y - 1) + ' Q' + (x0 + x1) / 2 + ' ' + (y + 1) + ' ' + x1 + ' ' + (y - 1) + ' V' + (y + 6) + ' q' + -u / 2 + ' -3 ' + -u + ' 0 q' + -u / 2 + ' -3 ' + -u + ' 0 q' + -u / 2 + ' -3 ' + -u + ' 0z';
    return B(d, c, 1) + S('M' + (x0 + u * 0.5) + ' ' + (y + 0.5) + ' v3.500 M' + (x0 + u * 1.5) + ' ' + (y + 1) + ' v3.500 M' + (x0 + u * 2.5) + ' ' + (y + 0.5) + ' v3.500', '#fffaf0', 1.3, 0.8) + S('M' + (x0 - 1.5) + ' ' + (y - 1.5) + ' H' + (x1 + 1.5), '#c99468', 1.4);
  }
  function fence(x, y, n) { var d = '', i; for (i = 0; i < n; i++) d += 'M' + (x + i * 3.6) + ' ' + y + ' v-5.500 '; return S(d, '#b98560', 1.7) + S('M' + (x - 1) + ' ' + (y - 3.4) + ' h' + ((n - 1) * 3.6 + 2), '#d9a877', 1.2); }
  function crate(x, y) { return B('M' + x + ' ' + y + ' v-6 h7 v6z', '#d9a877', 1.2) + S('M' + (x + 0.6) + ' ' + (y - 5.4) + ' l5.800 4.800 M' + x + ' ' + (y - 6) + ' h7', '#a9805f', 0.9); }
  function stones(x, y) { return B('M' + x + ' ' + y + ' v-3 h5 v3z M' + (x + 6) + ' ' + y + ' v-3 h5 v3z', '#c9b59a', 1.6) + B('M' + (x + 3) + ' ' + (y - 4.2) + ' v-2.600 h5 v2.600z', '#dccbb0', 1.6); }
  function ladder(x, y, h) { var d = 'M' + x + ' ' + y + ' l3 ' + -h + ' M' + (x + 4.5) + ' ' + y + ' l3 ' + -h, i; for (i = 3; i < h - 1; i += 3.4) d += ' M' + (x + 3 * i / h).toFixed(1) + ' ' + (y - i).toFixed(1) + ' h4.500'; return S(d, '#a9805f', 0.9); }
  /* 小さなクレーン：(x, y) に立てて、d の向きに石をつる */
  function crane(x, y, h, d) { return S('M' + x + ' ' + y + ' v' + -h + ' l' + 11 * d + ' 2 M' + x + ' ' + (y - h + 6) + ' l' + 5 * d + ' -5', '#a9805f', 1.3) + S('M' + (x + 11 * d) + ' ' + (y - h + 2) + ' v6', '#8a6a58', 0.6) + B('M' + (x + 11 * d - 2.5) + ' ' + (y - h + 8) + ' h5 v3.500 h-5z', '#dccbb0', 1); }
  /* 土台から建つもの：blocks＝[左, 右, [p=1〜4 の高さ（y）]]。pad＝足場を内側に寄せる幅 */
  function build(p, h, blocks, base, pad, cloth) {
    var s = rise(blocks.map(function (b) { return [b[0], b[2][p - 1], b[1]]; }), h);
    blocks.forEach(function (b) { var y = b[2][p - 1]; s += scaf(b[0] + pad, b[1] - pad, y, base); if (p === 4) s += tarp(b[0] + pad, b[1] - pad, y, cloth); });
    return s;
  }
  /* 苗木と、育つ木（根元を中心に拡大する） */
  function sapling(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="2.200" fill="#b98f6a"/>' + S('M' + (x + 3.5) + ' ' + y + ' v-11', '#c99468', 1.3) + S('M' + x + ' ' + y + ' q-1 -5 0 -10', '#8a9a5f', 1.4) + C(x - 3, y - 9, 3, '#86ad78') + C(x + 2.6, y - 11, 3.2, '#9cbf87') + C(x - 0.5, y - 13.5, 2.6, '#abca92') + S('M' + x + ' ' + (y - 6) + ' h3.500', '#fffaf0', 0.9); }
  function trees(p, tree) {
    var z = [0, 0.5, 0.66, 0.82][p - 1];
    return [[14, 1], [346, -1]].map(function (q) {
      var x = q[0];
      return p === 1 ? sapling(x, 104) + fence(x - 9, 106, 3) : '<g transform="translate(' + x + ' 104) scale(' + z + ') translate(' + -x + ' -104)">' + tree(x, q[1]) + '</g>' + fence(x + 6 * q[1] - 4, 106, 3);
    }).join('');
  }
  /* 霧：x0 から右の海をおおう */
  function mist(p, x0, x1) {
    var a = '', b = '', x, i = 0;
    for (x = x0; x <= x1; x += 13, i++) a += '<ellipse cx="' + x + '" cy="' + (66 + i % 2 * 5) + '" rx="14" ry="' + (8 - i % 3) + '"/>';
    for (x = x0 - 14, i = 0; x <= x1; x += 29, i++) b += '<ellipse cx="' + x + '" cy="' + (62 + i % 2 * 12) + '" rx="17" ry="4.500"/>';
    return '<g fill="#f4f8f8" opacity="' + [0.95, 0.9, 0.86, 0.82][p - 1] + '">' + a + '</g><g fill="#fff" opacity=".6">' + b + '</g>';
  }
  var ES = [
    { n: 30, name: 'オレンジの木', dome: 'orange', z: 9, wip: function (p) { return trees(p, function (x, d) { return orange(x, 104, d, p < 4 ? 1 : 2); }); },
      svg: function () { return orange(14, 104, 1) + orange(346, 104, -1); } },
    { n: 100, name: '白い家', dome: 'house', z: 6, wip: function (p) {
      return build(p, this.svg(), [[28, 55.5, [91, 84, 76, 69]], [55.5, 75.5, [92, 87, 81, 76]], [75.5, 101, [93, 86, 79, 71]]], 99, 3, '#8fb8b5') +
        (p < 3 ? stones(100, 100) : crate(100, 100)) + ladder(20, 100, p < 3 ? 12 : 22) + fence(33, 102, 5); },
      svg: function () {
      return house({ x: 32, w: 21, h: 23, wall: '#fffaf0', roof: '#e39a80', dark: '#b8654e', shut: '#8fb8b5', door: '#8fb0bf', wins: [[5.8, 12, 1], [15.2, 12, 1]], dx: 10.5, chim: 1 }) +
        house({ x: 57, w: 16, h: 16, rh: 9, wall: '#fdeccb', roof: '#dba08d', dark: '#a9604f', shut: '', door: '#c98a6b', wins: [[11.8, 5]], dx: 4.6 }) +
        house({ x: 77, w: 19, h: 21, wall: '#fff6ea', roof: '#e8ab84', dark: '#bb7650', shut: '#a9bfe0', door: '#9db78c', wins: [[9.5, 12, 1]], dx: 9.5 }) + flower(54.5, 99, '#f08f98') + flower(75, 99, '#fff') + tuft(98.5, 99); } },
    { n: 300, name: '家なみ', dome: 'street', z: 6, wip: function (p) {
      return cypress(248, 98, [9, 13, 17, 21][p - 1]) + build(p, this.svg(), [[250, 273.5, [90, 84, 79, 72]], [273.5, 297, [93, 86, 78, 70]], [297, 315.5, [93, 88, 83, 77]], [315.5, 337, [94, 89, 82, 72]]], 99, 3.5, '#8fb8b5') +
        (p < 3 ? stones(236, 100) : crate(237, 100)) + ladder(334, 100, p < 3 ? 12 : 22) + fence(283, 102, 5); },
      svg: function () {
      return cypress(248, 98, 25) + house({ x: 253, w: 18, h: 19, wall: '#fbe0d6', roof: '#d9937f', dark: '#a85f4e', shut: '#fffaf0', door: '#8fb0bf', wins: [[9, 11, 1]], dx: 9 }) +
        house({ x: 275, w: 20, h: 23, rh: 10, wall: '#fdeec0', roof: '#e5a27e', dark: '#b56c4c', shut: '#9db78c', door: '#c98a6b', wins: [[5.5, 12, 1], [14.5, 12, 1]], dx: 10 }) +
        house({ x: 299, w: 15, h: 16, rh: 9, wall: '#fffaf0', roof: '#e0a48f', dark: '#ae6653', shut: '', door: '#a9bfe0', wins: [[11, 5]], dx: 4.4 }) +
        house({ x: 317, w: 16, h: 21, wall: '#e3efe4', roof: '#e39a80', dark: '#b8654e', shut: '#e3a08c', door: '#b48a68', wins: [[8, 11.5, 1]], dx: 8 }) +
        /* 家と家のあいだの、小さな旗 */
        S('M271 80 Q273 84 275 78', '#c99c78', 0.6) + S('M53 78 Q55 84 57 84', '#c99c78', 0.6) + flower(273, 99, '#f7b0a8') + flower(296.8, 99, '#f08f98') + tuft(315.5, 99); } },
    { n: 600, name: '鐘の塔', dome: 'tower', z: 5, wip: function (p) { return build(p, tower(), [[123, 151, [80, 62, 43, 25]]], 99, 2, '#eda58d') + stones(99, 100) + crate(151, 100) + fence(160, 101, 3); },
      svg: tower },
    { n: 1000, name: '風車', dome: 'mill', z: 2, wip: function (p) {
      var s = '';
      if (p === 1) s += rise([[260, 43, 294]], mill(277, 52, 0.72, 22)) + scaf(269, 285, 43, 53) + stones(292, 52) + crate(259, 54);
      if (p === 2) s += rise([[260, 34.8, 294]], mill(277, 52, 0.72, 22)) + scaf(269, 285, 35, 53) + rise([[296, 39, 330]], mill(313, 48, 0.82, 52)) + scaf(304, 322, 39, 49) + stones(287, 54);
      if (p === 3) s += mill(277, 52, 0.72, 22, 0) + ladder(283, 53, 20) + rise([[296, 28.4, 330]], mill(313, 48, 0.82, 52)) + scaf(304, 322, 28.5, 49) + crate(324, 51);
      if (p === 4) s += mill(277, 52, 0.72, 22, 2) + ladder(262, 54, 17) + mill(313, 48, 0.82, 52, 0) + scaf(303, 323, 30, 49) + crate(324, 51);
      return s; },
      svg: function () { return mill(277, 52, 0.72, 22) + mill(313, 48, 0.82, 52); } },
    { n: 2000, name: '水道橋', dome: 'aqueduct', z: 3, wip: function (p) {
      /* 下の段を左から → 上の段を左から。右はしは完成まで空けておく */
      var low = [194, 263, 263, 263][p - 1], up = [0, 0, 194, 234.5][p - 1], r = [[136, 66.2, low]];
      if (up) r.push([136, 46, up]);
      var x = up || (p === 1 ? low : 248), y = up ? 51 : 66.5;
      return rise(r, aqueduct()) + (p === 1 ? scaf(x - 3, x + 11, 80, 98) : p === 2 ? '' : scaf(x - 2, x + 11, 57, 67)) + crane(x - 5, y, p === 2 ? 16 : 14, 1) + (p < 3 ? stones(p === 1 ? 214 : 238, 100) : stones(246, 100)); },
      svg: aqueduct },
    { n: 3500, name: '海', dome: 'sea', z: 1, wip: function (p) { return sea() + mist(p, [2, 40, 72, 98][p - 1], 132); },
      svg: sea },
    { n: 5000, name: '大聖堂', dome: 'church', z: 4, wip: function (p) {
      return build(p, church(), [[152.5, 168, [80, 66, 50, 39]], [168, 202, [84, 68, 48, 29]], [202, 217.5, [82, 69, 53, 41]]], 99, 2, '#b7a8d8') +
        (p < 3 ? stones(219, 100) + stones(140, 100) : crate(219, 100)) + fence(177, 102, 5); },
      svg: church }
    /* ここから先（1万語まで）は、まだ絵がない。足すときの目安：6000・7000・8500・10000 */
  ];
  /* ---------- 英語の街 ----------
   *  x の割りふり：木 0〜28｜れんがの家 30〜72｜バス 75〜108（うしろに海と灯台）｜時計塔 112〜130｜観覧車 134〜192｜つり橋と川 194〜264｜れんがの家 268〜334｜木 332〜360
   *  お城は右の丘の上（土台 y 55）。家の屋根とのあいだに丘の緑を見せる */
  function sash(x, y, w, h) { return B('M' + (x - w / 2) + ' ' + y + ' v' + -h + ' h' + w + ' v' + h + 'z', '#fffaf0', 1) + P('M' + (x - w / 2 + 0.4) + ' ' + (y - 0.4) + ' v' + -(h - 0.8) + ' h' + (w - 0.8) + ' v' + (h - 0.8) + 'z', '#ffe2a4') + S('M' + x + ' ' + (y - 0.4) + ' v' + -(h - 0.8) + ' M' + (x - w / 2 + 0.4) + ' ' + (y - h / 2) + ' h' + (w - 0.8), '#fffaf0', 0.7); }
  /* れんがの家：とがった正面・えんとつ・白い窓。o = { x, w, h, wall, dark, roof, door, f（花） } */
  function terr(o) {
    var y = 98, x = o.x, w = o.w, t = y - o.h, m = x + w / 2, g = w * 0.62, s = '', i;
    s += B('M' + (x + w * 0.74) + ' ' + (t - 2) + ' v' + -(g * 0.8) + ' h4 v' + g * 0.8 + 'z', o.dark, 1) + S('M' + (x + w * 0.74 + 0.8) + ' ' + (t - 3 - g * 0.8) + ' v-2 M' + (x + w * 0.74 + 3.2) + ' ' + (t - 3 - g * 0.8) + ' v-2', '#eec3a4', 1.5);
    s += B('M' + x + ' ' + y + ' V' + t + ' L' + m + ' ' + (t - g) + ' L' + (x + w) + ' ' + t + ' V' + y + 'z', o.wall) + P('M' + (x + w * 0.72) + ' ' + y + ' V' + (t - g * 0.5) + ' L' + (x + w) + ' ' + t + ' V' + y + 'z', '#8f5a50', 0.13);
    for (i = 0; i < 5; i++) s += S('M' + (x + 1.6 + i * 7 % (w - 5)) + ' ' + (y - 4 - i * o.h / 5.2) + ' h2.600', o.dark, 0.9, 0.55);
    s += S('M' + (x - 1.8) + ' ' + (t + 1.2) + ' L' + m + ' ' + (t - g - 0.6) + ' L' + (x + w + 1.8) + ' ' + (t + 1.2), o.roof, 3.2) + S('M' + (x - 1.4) + ' ' + (t + 2.9) + ' L' + m + ' ' + (t - g + 1.4) + ' L' + (x + w + 1.4) + ' ' + (t + 2.9), '#fffaf0', 0.9, 0.9);
    s += C(m, t - 0.6, 1.9, '#fffaf0') + C(m, t - 0.6, 1.2, '#ffe2a4') + sash(x + w * 0.27, y - 11.5, 4.2, 6) + sash(x + w * 0.73, y - 11.5, 4.2, 6) + sash(x + w * 0.73, y - 3, 4.2, 5.4) + door(x + w * 0.27, y, 4.8, 8.4, o.door);
    if (o.f) s += S('M' + (x + w * 0.73 - 2.6) + ' ' + (y - 2) + ' h5.200', '#a9805f', 1.3) + C(x + w * 0.73 - 1.6, y - 3.2, 1.1, '#f7b0c0') + C(x + w * 0.73 + 0.2, y - 3.4, 1.1, '#fffaf0') + C(x + w * 0.73 + 1.9, y - 3.2, 1.1, '#f58ea0');
    return s;
  }
  function oak(x, y, f) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + f + ' 1)"><ellipse cx="0" cy="0" rx="14" ry="2.300" fill="#6f8a5c" opacity=".25"/>' + P('M-4 0 Q-2 -8 -2.600 -16 H2.600 Q2 -8 4 0 Q0 1.200 -4 0z', '#b08d70') + S('M0 -12 Q5 -16 9 -20 M0 -14 Q-5 -17 -8 -21', '#b08d70', 2);
    [[-11, -25, 9, '#86b184'], [11, -24, 9, '#7ba67b'], [0, -23, 10, '#7ba67b'], [-8, -35, 9.5, '#9cc292'], [8, -35, 9.5, '#8fb98a'], [0, -42, 9, '#accd9c'], [-11, -31, 4, '#b7d6a8'], [-3, -45, 3.6, '#c6e0b4']].forEach(function (c) { s += C(c[0], c[1], c[2], c[3]); });
    [[-12, -23], [5, -27], [11, -33], [-3, -35], [2, -20]].forEach(function (c) { s += S('M' + c[0] + ' ' + c[1] + ' q1.600 1.600 3.200 0', '#fff', 0.9, 0.45); });
    return s + tuft(-8, 1) + flower(9, 1, '#f7b0c0') + flower(-12, 1.5, '#fff') + '</g>';
  }
  function busCar() {
    var s = '<g transform="translate(76 101)"><ellipse cx="16" cy="0" rx="18" ry="2" fill="#6f8a5c" opacity=".28"/>' + B('M0 -2 V-23 Q0 -25.500 2.500 -25.500 H29 Q32 -25.500 32 -22.500 V-2z', '#ee9088', 1.4) + P('M0 -13 H32.400 V-10.800 H0z', '#fff3de') + P('M24 -2 V-25.500 H29 Q32 -25.500 32 -22.500 V-2z', '#a94f52', 0.14);
    [3.5, 10, 16.5, 23].forEach(function (x) { s += B('M' + x + ' -16 v-4.600 h4.300 v4.600z', '#fff1c8', 0.9); });
    [3.5, 10].forEach(function (x) { s += B('M' + x + ' -5 v-3.800 h4.300 v3.800z', '#fff1c8', 0.9); });
    s += B('M17 -2.400 v-7.200 h4 v7.200z', '#fff6e4', 0.8) + B('M25 -5 v-4 h5.400 v4z', '#d5ebee', 0.9) + S('M2 -23.700 H29', '#f9b9b0', 1);
    [7, 25].forEach(function (x) { s += C(x, -1.6, 3.2, '#6f6470') + C(x, -1.6, 1.4, '#f3e6d6'); });
    return s + C(31.6, -3.6, 0.9, '#ffe2a4') + '</g>';
  }
  function busStop() { return S('M111 100 V84', '#7f8794', 1.1) + C(111, 82.6, 2, '#ffe2a4') + S('M109 80.200 h4', '#7f8794', 1.1); }
  function bus() { return busCar() + busStop(); }
  function clock() {
    var x = 121, s = B('M113.500 98 L114.300 38 H127.700 L128.500 98z', '#f3dfb8') + P('M123.600 98 V38 H127.700 L128.500 98z', '#a9805f', 0.15);
    for (var i = 0; i < 3; i++) s += S('M' + (117 + i * 4) + ' 92 V60', '#dcc193', 0.9, 0.8);
    s += B('M112.300 57.500 h17.400 M112.800 38 h16.400', '#fff6e0', 2) + C(x, 47.6, 6.6, '#fffaf0') + C(x, 47.6, 5.3, '#fff6dc') + S('M121 47.600 V43.800 M121 47.600 l2.700 1.500', '#7d6a5c', 1);
    for (i = 0; i < 12; i++) s += C((x + Math.sin(i * Math.PI / 6) * 4.4).toFixed(2), (47.6 - Math.cos(i * Math.PI / 6) * 4.4).toFixed(2), i % 3 ? 0.3 : 0.55, '#b8976c');
    s += B('M114.500 37 V31 H127.500 V37z', '#f9ecd0') + P(arch(117.8, 37, 3, 5), '#c9a57c') + P(arch(124.2, 37, 3, 5), '#c9a57c') + B('M112.800 30.500 Q119 25 121 9 Q123 25 129.200 30.500 Q121 32.300 112.800 30.500z', '#8fa9bd') + P('M121 9 Q123 25 129.200 30.500 Q125 31.400 122.500 31.400z', '#5b7690', 0.32) + S('M121 8.500 V4', '#c99c5a', 1) + C(x, 3.6, 1.3, '#f3c767');
    [113.6, 128.4].forEach(function (a) { s += B('M' + (a - 1) + ' 37 v-4 l1 -3.500 l1 3.500 v4z', '#fff6e0', 0.8); });
    return s + door(121, 98, 5.6, 9.5, '#8a9fb5') + win(121, 86, '', false);
  }
  function light() {
    var s = '<path d="M0 58 H118 V92 H0z" fill="url(#tnSea)"/>' + S('M4 63 q3 -1.500 6 0 M36 61.500 q3 -1.500 6 0 M60 64 q3 -1.500 6 0 M104 69 q3 -1.500 6 0 M74 72 q3 -1.500 6 0 M50 60.500 h5', '#fff', 1, 0.75);
    /* 島は、手前のバスの屋根とのあいだに海が見えるように、遠く小さく */
    s += '<g transform="translate(24.800 11) scale(.72)">';
    s += P('M78 80 Q80 68 88 66 Q96 64 102 69 Q107 73 108 80z', '#dfe3cf') + P('M80 71 Q88 63.500 101 68.500 Q95 71.500 80 71z', '#b9d3a0');
    s += P('M92 31 L52 22 V37z', '#fff3c4', 0.6) + B('M87.500 67 L89 36 H95 L96.500 67z', '#fffaf0') + B('M88 59 L88.400 52 H95.600 L96 59z M88.800 45 L89 39.500 H95 L95.200 45z', '#ee9f94', 0.8) + P('M93.400 67 V36 H95 L96.500 67z', '#8f5a50', 0.13);
    return s + B('M87.300 35.500 h9.400', '#fffaf0', 2) + B('M89.700 34 v-5.500 h4.600 v5.500z', '#ffe2a4', 1) + B('M88 28 Q92 26 92 22.500 Q92 26 96 28z', '#e58a80', 1.4) + P(arch(92, 67, 3, 5), '#8a9fb5') + '</g>' + S('M66 48 q2 -2.500 4 0 q2 -2.500 4 0 M108 44 q1.600 -2 3.200 0 q1.600 -2 3.200 0', '#8a9fb5', 0.9, 0.8);
  }
  function bridge() {
    var s = P('M190 98 Q196 84 214 84 H250 Q264 84 268 98z', '#a9d5dd') + S('M204 91 q3 -1.500 6 0 M226 88.500 q3 -1.500 6 0 M240 94 q3 -1.500 6 0', '#fff', 1, 0.8), i, x;
    for (i = 0; i <= 14; i++) { x = 194 + i * 5; var y = x < 212 ? 76 - (x - 194) * 1.6 : x > 246 ? 76 - (264 - x) * 1.6 : 48 + 22 * (1 - Math.pow((x - 229) / 17, 2)); s += S('M' + x + ' ' + y.toFixed(1) + ' V77', '#fffaf0', 0.8, 0.9); }
    [212, 246].forEach(function (c) { s += B('M' + (c - 3.4) + ' 92 V46 h6.800 V92z', '#bfd2dc') + P('M' + (c + 1) + ' 92 V46 h2.400 V92z', '#5b7690', 0.2) + P(arch(c, 73, 3.4, 12), '#93abba') + P(arch(c, 57.5, 3, 6), '#93abba') + B('M' + (c - 4.2) + ' 45.500 h8.400', '#fffaf0', 1.6) + B('M' + (c - 3) + ' 44 L' + c + ' 37 L' + (c + 3) + ' 44z', '#8fa9bd', 1.2); });
    return s + S('M193 77 L212 46.500 Q229 93 246 46.500 L265 77', '#f0a59a', 1.5) + S('M191 78 H267', '#f6e6cb', 3.4) + S('M191 80 H267', '#c9ab86', 1);
  }
  function wheel(p) {   /* p＝組み立ての途中 1〜4（省くと完成） */
    var x = 163, y = 50, r = 25, s = S('M163 50 L150 97 M163 50 L176 97', '#c3cfe0', 2.4) + S('M154.500 82 H171.500', '#c3cfe0', 1.6), i, a, q, w, c = ['#f7a8b4', '#ffd58a', '#a9d3c0', '#b9c6ec'];
    var base = B('M156 98 v-6 h14 v6z', '#f7c6c0', 1.4) + S('M155 91.500 h16', '#fffaf0', 1.8);
    if (p === 1) return s + base;
    if (p === 2) { for (i = 0; i < 12; i += 2) { a = i * Math.PI / 6 + 0.26; s += S('M163 50 L' + (x + Math.cos(a) * 15).toFixed(1) + ' ' + (y + Math.sin(a) * 15).toFixed(1), '#b9c6ec', 1.1); } return s + C(163, 50, 3.4, '#ffd58a') + base; }
    if (p === 3) s += S('M138 50 A25 25 0 0 0 188 50', '#fffaf0', 2.6) + S('M138 50 A25 25 0 0 0 188 50', '#b9c6ec', 1.1) + '<circle cx="163" cy="50" r="15" fill="none" stroke="#fffaf0" stroke-width="1.200"/>';
    else s += '<circle cx="163" cy="50" r="25" fill="none" stroke="#fffaf0" stroke-width="2.600"/><circle cx="163" cy="50" r="25" fill="none" stroke="#b9c6ec" stroke-width="1.100"/><circle cx="163" cy="50" r="15" fill="none" stroke="#fffaf0" stroke-width="1.200"/>';
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6 + 0.26; if (p === 3 && Math.sin(a) < 0) continue; q = (x + Math.cos(a) * r).toFixed(1); w = (y + Math.sin(a) * r).toFixed(1); s += S('M163 50 L' + q + ' ' + w, '#fffaf0', 0.9); }
    for (i = 0; i < 12; i++) { if (p === 3 || (p === 4 && (i < 1 || i > 4))) continue; a = i * Math.PI / 6 + 0.26; q = +(x + Math.cos(a) * r).toFixed(1); w = +(y + Math.sin(a) * r).toFixed(1); s += B('M' + (q - 2.6) + ' ' + (w + 1.6) + ' h5.200 v2.200 q0 2 -2 2 h-1.200 q-2 0 -2 -2z', c[i % 4], 1.2) + S('M' + (q - 2.4) + ' ' + (w + 1.4) + ' Q' + q + ' ' + (w - 2) + ' ' + (q + 2.4) + ' ' + (w + 1.4), c[i % 4], 1.2); }
    return s + C(163, 50, 3.4, '#ffd58a') + C(163, 50, 1.5, '#fffaf0') + base;
  }
  function castle() {
    function tw(x, y, w, h, c) { var m = x + w / 2; return B('M' + x + ' ' + y + ' v' + -h + ' h' + w + ' v' + h + 'z', '#efe6dc') + P('M' + (x + w * 0.64) + ' ' + y + ' v' + -h + ' h' + w * 0.36 + ' v' + h + 'z', '#7d6f8a', 0.14) + S('M' + (x - 0.8) + ' ' + (y - h) + ' h' + (w + 1.6), '#fffaf0', 1.6) + B('M' + (x - 1.4) + ' ' + (y - h - 1) + ' Q' + (m - 1.4) + ' ' + (y - h - 4.5) + ' ' + m + ' ' + (y - h - w * 1.35) + ' Q' + (m + 1.4) + ' ' + (y - h - 4.5) + ' ' + (x + w + 1.4) + ' ' + (y - h - 1) + 'z', c, 1.2) + P(arch(m, y - h * 0.5, 2, 4), '#ffdf9a'); }
    function flag(x, y, c) { return S('M' + x + ' ' + y + ' v-5', '#a9805f', 0.8) + P('M' + (x + 0.3) + ' ' + (y - 5) + ' l5 1.500 l-5 1.500z', c); }
    var s = tw(301, 54, 10, 25, '#b7a8d8') + flag(306, 14.5, '#f58ea0') + tw(289, 55, 7, 15, '#a9b9e0') + tw(316, 54, 7, 18, '#a9b9e0') + flag(319.5, 26, '#ffd58a');
    s += B('M288 56 V44 h3 v2 h3 v-2 h3 v2 h3 v-2 h3 v2 h3 v-2 h3 v2 h3 v-2 h3 v2 h3 v-2 h3 V56z', '#f6eee4', 1.2) + tw(282.5, 57, 8, 14, '#b7a8d8') + tw(318, 57, 8, 14, '#b7a8d8');
    return s + P(arch(304.5, 56.6, 7.4, 9), '#fffaf0') + P(arch(304.5, 56.6, 5.4, 7.6), '#a98a78') + S('M304.500 50 V56 M302.500 53 h4', '#e6cdb0', 0.6) + P(arch(296, 53.5, 1.8, 3.6), '#ffdf9a') + P(arch(313, 53.5, 1.8, 3.6), '#ffdf9a') + C(284, 57.5, 2.4, '#a3c08a') + C(325.5, 57.5, 2.6, '#a3c08a') + C(324.8, 56.7, 1.3, '#bcd3a0');
  }
  var EN = [
    { n: 30, name: '大きな木', dome: 'oak', z: 9, wip: function (p) { return trees(p, function (x, d) { return oak(x, 104, d); }); },
      svg: function () { return oak(14, 104, 1) + oak(346, 104, -1); } },
    { n: 100, name: 'れんがの家', dome: 'brick', z: 6, wip: function (p) {
      return build(p, this.svg(), [[29, 51.5, [92, 86, 79, 71]], [51.5, 72.5, [91, 84, 76, 68]], [265.5, 287, [93, 87, 80, 73]], [287, 307, [93, 89, 84, 77]], [307, 330, [92, 86, 80, 70]]], 99, 3, '#9db78c') +
        (p < 3 ? stones(73, 100) + stones(253, 100) : crate(73, 100) + crate(257, 100)) + ladder(334, 100, p < 3 ? 12 : 22) + fence(36, 102, 5); },
      svg: function () {
      return terr({ x: 32, w: 18, h: 20, wall: '#eab7a4', dark: '#cf8d7c', roof: '#a5b2c4', door: '#8fb0bf', f: 1 }) + terr({ x: 52, w: 18, h: 23, wall: '#f1cdb0', dark: '#d8a487', roof: '#98a7bb', door: '#9db78c', f: 1 }) +
        terr({ x: 268, w: 18, h: 21, wall: '#f1cdb0', dark: '#d8a487', roof: '#a5b2c4', door: '#b7a8d8', f: 1 }) + terr({ x: 288, w: 18, h: 18, wall: '#eab7a4', dark: '#cf8d7c', roof: '#98a7bb', door: '#e58a80' }) + terr({ x: 308, w: 19, h: 21, wall: '#f3dcc6', dark: '#dcb596', roof: '#a5b2c4', door: '#8fb0bf', f: 1 }) +
        flower(51, 99.5, '#fff') + flower(287, 99.5, '#f7b0c0') + tuft(72, 99) + tuft(266, 99); } },
    { n: 250, name: '赤いバス', dome: 'bus', z: 8, verb: 'やって来た', wip: function (p) {
      /* 停留所ができて、待つ支度がととのい、左の木のかげからバスが近づいてくる */
      var s = busStop() + (p === 1 ? fence(89, 101, 4) + stones(76, 101) : S('M90 96 h13 M92 96 v5 M101 96 v5', '#a9805f', 1.5) + S('M90 92 h13', '#d9a877', 2) + S('M91.500 92 v4 M101.500 92 v4', '#a9805f', 0.9));
      if (p >= 2) s += crate(79, 101);
      if (p >= 3) { var x = p === 3 ? -70 : -55; s += '<g transform="translate(' + x + ' 0)">' + busCar() + '</g>' + C(x + 72, 98, 2.6, '#fffaf0', 0.9) + C(x + 67.5, 96, 1.8, '#fffaf0', 0.8); }
      return s; },
      svg: bus },
    { n: 500, name: '時計塔', dome: 'clock', z: 5, wip: function (p) { return build(p, clock(), [[107, 135, [79, 61, 42, 24]]], 99, 2, '#eda58d') + stones(94, 100) + crate(135, 100) + fence(101, 100, 3); },
      svg: clock },
    { n: 1000, name: '灯台', dome: 'light', z: 1, wip: function (p) {
      /* 霧が晴れながら、島の灯台が下から建つ */
      var y = [56, 50, 43, 36][p - 1];
      return rise([[0, 57.5, 130], [83, y, 99]], light()) + (p < 4 ? mist(p, 2, [66, 50, 34][p - 1]) : '') + (p > 1 ? scaf(85, 97, y, 62) : crane(85, 62, 13, 1)) + (p === 4 ? tarp(85, 97, y, '#8fb8b5') : ''); },
      svg: light },
    { n: 1800, name: 'つり橋', dome: 'bridge', z: 3, wip: function (p) {
      /* 川 → 橋の柱 → 両岸から道 → 両はしの綱（まんなかの綱は完成まで） */
      var y = p === 1 ? 68 : 36, r = [[186, 84, 272], [206.5, y, 217.5], [240.5, y, 251.5]];
      if (p === 3) r.push([186, 76, 217], [241, 76, 272]);
      if (p === 4) r.push([186, 76, 272], [186, 44, 217], [241, 44, 272]);
      var s = rise(r, bridge());
      if (p === 1) s += scaf(207, 217, 68, 92) + scaf(241, 251, 68, 92) + stones(188, 100);
      if (p === 2) s += scaf(207, 217, 58, 92) + crane(246, 37, 9, -1) + stones(188, 100);
      if (p === 3) s += crane(216, 77, 16, 1) + crate(186, 100);
      if (p === 4) s += crane(222, 77, 15, 1);
      return s; },
      svg: bridge },
    { n: 2800, name: '観覧車', dome: 'wheel', z: 4, wip: function (p) {
      return wheel(p) + (p === 1 ? scaf(154, 172, 66, 97) + crane(184, 98, 30, -1) : p === 2 ? scaf(154, 172, 60, 97) + crane(186, 98, 52, -1) : p === 3 ? crane(192, 98, 52, -1) : ladder(178, 99, 22)) + crate(137, 100) + (p < 4 ? stones(178, 100) : ''); },
      svg: wheel },
    { n: 4000, name: 'お城', dome: 'castle', z: 2, wip: function (p) {
      return build(p, castle(), [[280, 299.5, [53, 48, 41, 36]], [299.5, 312.5, [52, 44, 34, 26]], [312.5, 329, [53, 48, 41, 36]]], 58, 2, '#8fb8b5') +
        (p < 3 ? stones(268, 59) + crate(331, 58) : crate(272, 59) + ladder(330, 59, 16)); },
      svg: castle }
  ];
  /* 街ごとの下地の色。sea：海の見える段階（そこから、手前の丘の左側をあける）。left：あけたときの丘の始まり */
  var SETS = {
    es: { st: ES, sea: 7, sky: ['#cfe6ec', '#f6ecdc', '#fbe3cb'], far: '#cfdccf', hill: ['#cddcae', '#b3ca92'], gr: ['#f3dcb0', '#e9c78c'], left: '118 98 Q140 76 196 77' },
    en: { st: EN, sea: 5, sky: ['#c9e2f1', '#e9f1ee', '#fbeedd'], far: '#cbdcd6', hill: ['#c6dcae', '#abc992'], gr: ['#dbe7bd', '#c9d8a8'], left: '104 98 Q130 78 196 77' }
  };
  var CUR = SETS.es, STAGES = ES;
  /* ---------- 🌼 花の景色（2026-12-23） ----------
   *  卒業した子の数（同じ言語の全デッキ）で、街の花の飾りが8段階に変わる。1本ずつは増やさない（増えるほど重く・目立たなくなるため）。
   *  いま卒業した子の1本は、広場の手前の列（ui.js の flowerRow）に大きく咲く。
   *  場所は地面（y 98 から下）と空なので、どの街の段階とも重ならない。点々の花は、色ごとに1本の線（丸い点）で描くので、数が多くても軽い */
  function dots(list, c, w) { return '<path d="' + list.map(function (p) { return 'M' + p[0] + ' ' + p[1] + 'h0'; }).join('') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  var FC = ['#f58ea0', '#fffaf0', '#ffd36e', '#c3a6e8', '#ffb08a'];
  /* 花を集まりで描く：葉 → 花 → まんなか */
  function blooms(list, w, leaf) {
    var s = leaf ? dots(list.map(function (p) { return [p[0], +(p[1] + w * 0.55).toFixed(1)]; }), '#86ad78', w * 1.15) : '';
    FC.forEach(function (c, i) { s += dots(list.filter(function (p, j) { return j % 5 === i; }), c, w); });
    return s + dots(list, '#fff3c4', +(w * 0.36).toFixed(2));
  }
  function bed(x) { var l = [], i; for (i = 0; i < 9; i++) l.push([x - 20 + i * 5, 109 + i % 2 * 3.4]); return '<ellipse cx="' + x + '" cy="114.500" rx="26" ry="5" fill="#b98f6a" opacity=".55"/>' + '<ellipse cx="' + x + '" cy="113.500" rx="24.500" ry="4.200" fill="#8fb57d"/>' + blooms(l, 4.4, true); }
  function farch() {
    var l = [], i, a;   /* まんなかは単語の子たちで隠れるので、左寄りに */
    for (i = 0; i <= 14; i++) { a = Math.PI * (1 + i / 14); l.push([+(180 + Math.cos(a) * 13).toFixed(1), +(112 + Math.sin(a) * 14).toFixed(1)]); }
    return '<g transform="translate(-62 0)">' + S('M167 126 V112 A13 14 0 0 1 193 112 V126', '#fffaf0', 2.6) + S('M167 126 V112 A13 14 0 0 1 193 112 V126', '#86ad78', 1.4) + blooms(l.concat([[167, 117], [193, 117], [167, 122], [193, 122]]), 4.6, true) + '</g>';
  }
  function vines(k) {
    var s = '', X = [[31.5, 1], [CUR === SETS.es ? 97 : 71, -1]].concat(k >= 3 ? [[CUR === SETS.es ? 252 : 267, 1], [CUR === SETS.es ? 334 : 328, -1]] : []), l = [];
    X.forEach(function (q) { var x = q[0], d = q[1]; s += S('M' + x + ' 98 q' + 2.4 * d + ' -6 0 -11 q' + -1.6 * d + ' -4 ' + 2 * d + ' -8', '#86ad78', 1.8); l.push([x + d, 94], [x + d * 1.2, 89], [x - d * 0.2, 84.5], [x + d * 2, 79.5]); });
    return s + blooms(l, 3, false);
  }
  function lane() {
    var l = [], i, y; for (i = 0; i < 3; i++) { y = 127 - i * 3.4; l.push([+(162 - i * 0.2 - (i < 4 ? 3 - i : 0) * 3).toFixed(1), +y.toFixed(1)], [+(198 + i * 0.2 + (i < 4 ? 3 - i : 0) * 3).toFixed(1), +y.toFixed(1)]); }
    return '<g transform="translate(-62 0)">' + P('M150 130 Q166 118 169 100 H191 Q194 118 210 130z', '#fff3dc', 0.9) + blooms(l, 3.6, true) + '</g>';
  }
  function meadow() {
    var l = [], i, x, y, r = 9; function R() { r = r * 16807 % 2147483647; return r / 2147483647; }
    for (i = 0; i < 90; i++) { x = 200 + R() * 158; y = (x < 262 ? 78 - (x - 200) * 0.3 : 60 + Math.abs(x - 305) * 0.06) + R() * 24; l.push([+x.toFixed(1), +y.toFixed(1)]); }
    for (i = 0; i < 26; i++) l.push([+(134 + R() * 66).toFixed(1), +(82 + R() * 10).toFixed(1)]);
    return blooms(l, 2.5, false);
  }
  function fly(x, y, c, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' + P('M0 0 Q-6 -6 -6.500 -1 Q-6 2 0 .5 Q-4.500 4.500 -2 5 Q0 4.500 0 .5 Q0 4.500 2 5 Q4.500 4.500 0 .5 Q6 2 6.500 -1 Q6 -6 0 0z', c) + S('M0 -1 V4', '#8a6a58', 0.9) + '</g>'; }
  function garland() {
    var s = '', l = [], i, j, t, x0, x1;
    for (i = 0; i < 4; i++) { x0 = i * 90; x1 = x0 + 90; s += S('M' + x0 + ' 3 Q' + (x0 + 45) + ' 19 ' + x1 + ' 3', '#86ad78', 1.3); for (j = 1; j < 9; j++) { t = j / 9; l.push([+(x0 + 90 * t).toFixed(1), +(3 + 32 * t * (1 - t)).toFixed(1)]); } }
    return s + blooms(l, 4, false) + fly(232, 104, '#ffd36e', 18) + fly(336, 112, '#c3a6e8', -16);
  }
  function balloon() {
    var l = [], i, a; for (i = 0; i < 12; i++) { a = i * 2.4; l.push([+(88 + Math.cos(a) * 1.05 * Math.sqrt(i) * 2.5).toFixed(1), +(31 + Math.sin(a) * Math.sqrt(i) * 2.7).toFixed(1)]); }
    return (CUR === SETS.es ? '<g>' : '<g transform="translate(158 -5) scale(.8)">') + S('M81 40 L85 50 M95 40 L91 50', '#b48a68', 0.8) + P('M88 18 C99 18 101 30 98 36 Q95 42 92 45 H84 Q81 42 78 36 C75 30 77 18 88 18z', '#ffd9d0') + P('M92 19 C99 21 101 30 98 36 Q95 42 92 45 Q96 32 92 19z', '#e58a80', 0.2) + blooms(l, 4.2, false) + B('M84.500 50 h7 l-.8 5 h-5.400z', '#c99a78', 1) + '</g>';
  }
  function fest() {
    var l = [], i, r = 5; function R() { r = r * 16807 % 2147483647; return r / 2147483647; }
    for (i = 0; i < 80; i++) { var x = 4 + R() * 352, y = 101 + R() * 27; if (x > 84 && x < 152) continue; l.push([+x.toFixed(1), +y.toFixed(1)]); }
    return blooms(l, 3.8, true);
  }
  var FNAME = [['花壇', 'できた'], ['花のアーチ', '立った'], ['つる花', '咲いた'], ['花の小道', '通った'], ['丘の花畑', '広がった'], ['花かざり', 'かかった'], ['花の気球', '上がった'], ['花まつり', 'はじまった']];
  var FNEED = { es: [10, 50, 150, 400, 1000, 2000, 3500, 5000], en: [10, 50, 150, 400, 1000, 1800, 2800, 4000] };
  function flowerOf(n) { var f = 0; (CUR === SETS.es ? FNEED.es : FNEED.en).forEach(function (q, i) { if (n >= q) f = i + 1; }); return f; }

  function stageOf(words) { var k = 0; STAGES.forEach(function (s, i) { if (words >= s.n) k = i + 1; }); return k; }
  /* 次の景色の工事の進み 0〜4：いまの段階 k の語数から次の語数までを、5つに分ける */
  function step(words, k) {
    var nx = STAGES[k], lo = k ? STAGES[k - 1] && STAGES[k - 1].n : 0;
    if (!nx || words < lo) return 0;
    return Math.min(4, Math.floor((words - lo) * 5 / (nx.n - lo)));
  }
  function cloud(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="#fff" opacity=".8"><circle cx="-9" cy="0" r="5"/><circle cx="-2" cy="-4" r="7"/><circle cx="7" cy="-1" r="5.500"/><rect x="-14" y="-1" width="27" height="6" rx="3"/></g>'; }
  /* k＝いまの段階（0〜）、from＝前に見たときの段階（それより新しいものに .tn-new を付ける）。f・ffrom＝花の段階も同じ */
  function svg(k, from, f, ffrom, step) {
    f = f || 0;
    function F(i, h) { return f >= i ? '<g class="' + (ffrom != null && i > ffrom ? 'tn-new' : '') + '">' + h() + '</g>' : ''; }
    var L = STAGES.slice(0, k).map(function (s, i) { return { z: s.z, i: i, h: '<g class="tn-g' + (from != null && i >= from ? ' tn-new' : '') + '">' + s.svg() + '</g>' }; });
    var nx = STAGES[k], p = Math.min(4, Math.floor(step || 0));
    if (p >= 1 && nx && nx.wip) L.push({ z: nx.z, i: k, h: '<g class="tn-wip">' + nx.wip(p) + '</g>' });
    L.sort(function (a, b) { return a.z - b.z || a.i - b.i; });
    var back = L.filter(function (x) { return x.z <= 1; }), front = L.filter(function (x) { return x.z > 1; }), h = function (x) { return x.h; };
    var sea = k >= CUR.sea, bush = '';
    [[232, 68, 3], [238, 66, 2.4], [254, 60, 2.6], [345, 62, 3], [352, 64, 2.4], [336, 58, 2.2]].concat(sea ? [] : [[52, 78, 3], [60, 77, 2.4], [112, 82, 2.8]]).forEach(function (b) { bush += C(b[0], b[1], b[2], '#a3c08a') + C(b[0] - 0.8, b[1] - 0.9, b[2] * 0.55, '#bcd3a0'); });
    return '<svg class="p-town" viewBox="0 0 360 130" aria-hidden="true"><defs>' +
      '<linearGradient id="tnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + CUR.sky[0] + '"/><stop offset=".6" stop-color="' + CUR.sky[1] + '"/><stop offset="1" stop-color="' + CUR.sky[2] + '"/></linearGradient>' +
      '<linearGradient id="tnSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d5dd"/><stop offset="1" stop-color="#7fbccb"/></linearGradient>' +
      '<linearGradient id="tnHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + CUR.hill[0] + '"/><stop offset="1" stop-color="' + CUR.hill[1] + '"/></linearGradient>' +
      '<linearGradient id="tnGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + CUR.gr[0] + '"/><stop offset="1" stop-color="' + CUR.gr[1] + '"/></linearGradient></defs>' +
      '<rect width="360" height="100" fill="url(#tnSky)"/>' + cloud(62, 24, 1) + cloud(218, 20, 0.8) + cloud(338, 13, 0.6) +
      P('M0 74 Q40 56 92 68 Q150 48 214 64 Q270 46 360 58 V100 H0z', CUR.far, 0.85) + back.map(h).join('') +
      '<path d="M' + (sea ? CUR.left : '0 98 V83 Q56 70 112 84 Q150 74 196 77') + ' Q236 74 262 56 Q300 40 332 50 Q348 55 360 62 V130 H0 V98z" fill="url(#tnHill)"/>' + F(5, meadow) + bush +
      '<path d="M0 97 Q90 90 180 95 Q270 90 360 97 V130 H0z" fill="url(#tnGr)"/>' + F(4, lane) + front.map(h).join('') + (k >= 2 ? F(3, function () { return vines(k); }) : '') + F(8, fest) + F(1, function () { return bed(62) + bed(298); }) + F(2, farch) + F(7, balloon) + F(6, garland) + '</svg>';
  }
  window.Town = { STAGES: STAGES, stageOf: stageOf, step: step, svg: svg, flowerOf: flowerOf, FNAME: FNAME, has: function (lang) { return !!SETS[lang]; },
    use: function (lang) { CUR = SETS[lang] || SETS.es; STAGES = Town.STAGES = CUR.st; } };
})();
