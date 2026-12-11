/* =========================================================
 * numeros/js/core.js — ¿CUÁNTO?（数字・日付・時刻）の中身
 *   数のつづり・ひっかけの作り方・問題の作り方・説明のノート。
 *   ブラウザでは window.NQ、Node では module.exports（tests/check-numeros.js）。
 *   画面は numeros/js/app.js。
 *
 *  ひっかけは「1つのきまりだけを破った形」を作って、正しい形と同じなら捨てる。
 *  正しい別の言い方（el primero de mayo・las tres y quince・veintiún personas など）は
 *  まちがいの選択肢に出さない（正解が2つになるため）。
 * ========================================================= */
(function (root) {
  'use strict';

  var U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
    'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
    'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
    'veintisiete', 'veintiocho', 'veintinueve'];
  var T = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
  var H = { 2: 'doscient', 3: 'trescient', 4: 'cuatrocient', 5: 'quinient', 6: 'seiscient', 7: 'setecient', 8: 'ochocient', 9: 'novecient' };
  var HBAD = { 5: 'cincocient', 7: 'sietecient', 9: 'nuevecient' };
  var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* 名詞（複数・単数・性・訳） */
  var NOUNS = [
    { pl: 'euros', sg: 'euro', g: 'm', ja: 'ユーロ' },
    { pl: 'yenes', sg: 'yen', g: 'm', ja: '円' },
    { pl: 'libros', sg: 'libro', g: 'm', ja: '本' },
    { pl: 'años', sg: 'año', g: 'm', ja: '年・歳' },
    { pl: 'kilómetros', sg: 'kilómetro', g: 'm', ja: 'キロメートル' },
    { pl: 'coches', sg: 'coche', g: 'm', ja: '車' },
    { pl: 'dólares', sg: 'dólar', g: 'm', ja: 'ドル' },
    { pl: 'árboles', sg: 'árbol', g: 'm', ja: '木' },
    { pl: 'personas', sg: 'persona', g: 'f', ja: '人' },
    { pl: 'casas', sg: 'casa', g: 'f', ja: '家' },
    { pl: 'páginas', sg: 'página', g: 'f', ja: 'ページ' },
    { pl: 'botellas', sg: 'botella', g: 'f', ja: 'びん' },
    { pl: 'palabras', sg: 'palabra', g: 'f', ja: '語' },
    { pl: 'entradas', sg: 'entrada', g: 'f', ja: '入場券' },
    { pl: 'sillas', sg: 'silla', g: 'f', ja: 'いす' }
  ];

  /* ---------- 数のつづり ---------- */
  /* 0〜99。one は 1 の形（uno／un／una） */
  function u100(n, one, f) {
    if (n === 1) return [one];
    if (n === 21) return [one === 'un' ? 'veintiún' : 'veinti' + one];
    if (n < 30) return [U[n]];
    var t = Math.floor(n / 10), u = n % 10;
    if (!u) return [T[t]];
    return f && f.noY ? [T[t], u === 1 ? one : U[u]] : [T[t], 'y', u === 1 ? one : U[u]];
  }
  /* 1〜999 */
  function u1000(n, g, one, f) {
    var h = Math.floor(n / 100), r = n % 100;
    if (!h) return u100(r, one, f);
    if (n === 100) return [f.c100 ? 'ciento' : 'cien'];
    var hw = h === 1 ? (f.cien1 ? 'cien' : 'ciento') : ((f.irr && HBAD[h]) || H[h]) + (g === 'f' ? 'as' : 'os');
    var w = [hw];
    if (r) { if (f.yH) w.push('y'); w = w.concat(u100(r, one, f)); }
    return w;
  }
  function stripAcc(s) { return s.replace(/[áéíóú]/g, function (c) { return { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }[c]; }); }

  /* n をつづる。g：名詞の性（'m'／'f'）、名詞なしで数えるときは null。f：わざと破るきまり（ひっかけ用） */
  function spell(n, g, f) {
    f = f || {};
    var gg = g && f.gflip ? (g === 'f' ? 'm' : 'f') : g;
    var one = !g ? 'uno' : (gg === 'f' ? 'una' : (f.noApo ? 'uno' : 'un'));
    var w;
    if (n === 0) w = ['cero'];
    else if (n === 1000000) {
      w = [f.unoMill ? 'uno' : 'un', 'millón'];
      if (g && !f.millDe) w.push('de');
    } else {
      var a = Math.floor(n / 1000), b = n % 1000;
      w = [];
      if (a) {
        if (a === 1) w = f.unMil ? ['un', 'mil'] : ['mil'];
        else w = u1000(a, gg, f.noApo ? 'uno' : (gg === 'f' ? 'una' : 'un'), f).concat([f.miles ? 'miles' : 'mil']);
      }
      if (b) {
        if (a && f.yM) w.push('y');
        w = w.concat(u1000(b, gg, one, f));
      }
    }
    if (f.noAcc) w = w.map(stripAcc);
    return w.join(' ');
  }

  /* 算用数字の書き方（5けた以上は3けたごとに空き。試験の書き方と同じ） */
  function fmt(n) {
    var s = String(n);
    if (s.length <= 4) return s;
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  /* ---------- ひっかけ ---------- */
  function hasGenderedHundreds(n) {
    var a = Math.floor(n / 1000) % 1000, b = n % 1000;
    return Math.floor(a / 100) >= 2 || Math.floor(b / 100) >= 2;
  }
  /* 女性名詞の前の 21・31・101… は veintiuna が勧められるが veintiún も使われる。
   *  ここで性を入れかえると「正解かもしれない形」になるので、-cientas がない数では使わない */
  function gflipOk(n, g) {
    if (!g) return false;
    if (g === 'm') return true;
    if (n === 1) return true;
    var x1 = n % 10 === 1 && n % 100 !== 11;
    return !x1 || hasGenderedHundreds(n);
  }

  var FAULTS = [
    { k: 'gflip', tag: 'gen', ok: function (n, g) { return gflipOk(n, g); },
      why: function (n, g, nn) {
        var p = [], f = g === 'f';
        if (hasGenderedHundreds(n)) p.push('200〜900 は <b>' + (f ? '-cientas' : '-cientos') + '</b>');
        if (n % 10 === 1 && n % 100 !== 11) p.push('1 は <b>' + (f ? 'una' : 'un') + '</b>');
        return '<b>' + nn + '</b> は' + (f ? '女性' : '男性') + '名詞。前の ' + p.join('、'); } },
    { k: 'yH', tag: 'y', why: function () { return '<b>y</b> を入れるのは 十の位と一の位のあいだだけ。<b>ciento・-cientos</b> のあとには入れない'; } },
    { k: 'noY', tag: 'y', why: function () { return '31〜99 は 十の位 <b>y</b> 一の位（treinta <b>y</b> uno）'; } },
    { k: 'yM', tag: 'y', ok: function (n) { return n % 1000 !== 1; }, why: function () { return '<b>mil</b> のあとに <b>y</b> は入れない'; } },
    { k: 'unMil', tag: 'mil', why: function () { return '1000 は <b>mil</b>。<b>un</b> はつけない'; } },
    { k: 'miles', tag: 'mil', why: function () { return '<b>mil</b> は複数にしない（dos <b>mil</b>）'; } },
    { k: 'c100', tag: 'cien', why: function () { return 'ちょうど 100 は <b>cien</b>（100 000 も <b>cien mil</b>）'; } },
    { k: 'cien1', tag: 'cien', why: function () { return '101〜199 は <b>ciento</b> ＋ 残り。<b>cien</b> はちょうど 100 のときだけ'; } },
    { k: 'irr', tag: 'irr', why: function () { return '500 <b>quinientos</b>・700 <b>setecientos</b>・900 <b>novecientos</b> は形が変わる'; } },
    { k: 'noAcc', tag: 'acc', why: function (n) { return n === 1000000 ? '<b>millón</b> は ´ がつく（複数の millones にはつかない）' : '´ がつく：<b>dieciséis・veintidós・veintitrés・veintiséis・veintiún</b>'; } },
    { k: 'noApo', tag: 'un', why: function () { return '名詞と <b>mil</b> の前の 1 は <b>un</b>（veintiún・treinta y un）'; } },
    { k: 'millDe', tag: 'millon', why: function () { return '名詞の前は <b>un millón de</b>'; } },
    { k: 'unoMill', tag: 'millon', why: function () { return '1 000 000 は <b>un millón</b>'; } }
  ];

  /* 別の数のつづり（6↔7 など読みちがえやすい数） */
  var CONF = { 6: 7, 7: 6, 5: 4, 4: 5, 2: 3, 3: 2, 9: 8, 8: 9, 1: 2 };
  function confusables(n) {
    var s = String(n), out = [];
    /* 5・15・50・25 のような、同じ数字の仲間 */
    if (n < 100) {
      var d = n < 10 ? n : (n < 20 ? n - 10 : (n % 10 === 0 ? n / 10 : (n > 20 && n < 30 ? n - 20 : 0)));
      if (n > 30 && n % 10) out.push((n % 10) * 10 + Math.floor(n / 10));
      if (d >= 2 && d <= 9) [d, 10 + d, 10 * d, 20 + d].forEach(function (m) { if (m !== n) out.push(m); });
    }
    if (n * 10 <= 1000000 && n >= 100) out.push(n * 10);
    if (n % 10 === 0 && n >= 1000) out.push(n / 10);
    for (var i = 0; i < s.length; i++) {
      var d = +s[i];
      if (!d || !CONF[d]) continue;
      var m = +(s.slice(0, i) + CONF[d] + s.slice(i + 1));
      if (m !== n && m > 0 && m <= 1000000) out.push(m);
    }
    /* 足りないときの近い数 */
    [n + 1, n - 1, n + 10, n + 2].forEach(function (m) { if (m > 0 && m <= 1000000 && m !== n) out.push(m); });
    return out;
  }

  /* 数の問いのひっかけ：[{text, why, tag}] */
  function numTraps(n, g, nounPl) {
    var right = spell(n, g), seen = {}, out = [];
    seen[right] = 1;
    FAULTS.forEach(function (F) {
      if (F.ok && !F.ok(n, g)) return;
      var o = {}; o[F.k] = true;
      var s = spell(n, g, o);
      if (seen[s]) return;
      seen[s] = 1;
      out.push({ text: s, why: F.why(n, g, nounPl), tag: F.tag });
    });
    confusables(n).forEach(function (m) {
      if (g && !okNum(m, g)) return;
      var s = spell(m, g);
      if (seen[s]) return;
      seen[s] = 1;
      out.push({ text: s, why: 'それは <b>' + fmt(m) + '</b> のつづり', tag: 'conf', conf: true, m: m });
    });
    return out;
  }

  /* ---------- 年 ---------- */
  function spellYear(y, f) {
    if (f && f.split) {
      var hi = Math.floor(y / 100), lo = y % 100;
      return [spell(hi, null), lo ? spell(lo, null) : 'cien'].join(' ');
    }
    return spell(y, null, f);
  }
  function yearTraps(y) {
    var right = spellYear(y), seen = {}, out = [];
    seen[right] = 1;
    function add(s, why, tag) { if (seen[s]) return; seen[s] = 1; out.push({ text: s, why: why, tag: tag, conf: tag === 'conf' }); }
    if (y % 100) add(spellYear(y, { split: true }), '年もふつうの数と同じに読む（2けたずつに分けない）', 'year');
    add(spellYear(y, { unMil: true }), '1000 は <b>mil</b>。<b>un</b> はつけない', 'mil');
    if (y % 1000 !== 1) add(spellYear(y, { yM: true }), '<b>mil</b> のあとに <b>y</b> は入れない', 'y');
    add(spellYear(y, { yH: true }), '<b>y</b> を入れるのは 十の位と一の位のあいだだけ', 'y');
    add(spellYear(y, { irr: true }), '900 は <b>novecientos</b>', 'irr');
    add(spellYear(y, { noAcc: true }), '´ がつく：<b>dieciséis・veintidós・veintitrés・veintiséis</b>', 'acc');
    confusables(y).forEach(function (m) { add(spellYear(m), 'それは <b>' + m + '</b> 年', 'conf'); });
    return out;
  }

  /* ---------- 日付 ---------- */
  function spellDate(d, m, y, f) {
    f = f || {};
    var day = spell(d, null), mon = MONTHS[f.mon != null ? f.mon : m - 1];
    if (f.cap) mon = mon.charAt(0).toUpperCase() + mon.slice(1);
    var s;
    if (f.order) s = 'el ' + mon + ' ' + day;
    else if (f.noDe) s = 'el ' + day + ' ' + mon;
    else s = 'el ' + day + ' de ' + mon;
    if (y) s += (f.noDe2 ? ' ' : ' de ') + (f.ysplit ? spellYear(y, { split: true }) : spellYear(y));
    return s;
  }
  var MCONF = { 1: 2, 2: 1, 3: 5, 5: 3, 6: 7, 7: 6, 4: 8, 8: 4, 9: 10, 10: 9, 11: 12, 12: 11 };
  function dateTraps(d, m, y) {
    var right = spellDate(d, m, y), seen = {}, out = [];
    seen[right] = 1;
    function add(s, why) { if (seen[s]) return; seen[s] = 1; out.push({ text: s, why: why, tag: 'date' }); }
    var w = MCONF[m];
    add(spellDate(d, m, y, { mon: w - 1 }), '<b>' + MONTHS[w - 1] + '</b> は ' + w + '月。' + m + '月は <b>' + MONTHS[m - 1] + '</b>');
    add(spellDate(d, m, y, { order: true }), '日付は <b>el ＋ 日 ＋ de ＋ 月</b> の順');
    add(spellDate(d, m, y, { noDe: true }), '日と月のあいだに <b>de</b>');
    add(spellDate(d, m, y, { cap: true }), '月の名前は小文字で書く');
    if (y && y % 100) add(spellDate(d, m, y, { ysplit: true }), '年もふつうの数と同じに読む（2けたずつに分けない）');
    if (d === 16 || d === 22 || d === 23 || d === 26) add(spellDate(d, m, y).replace(U[d], stripAcc(U[d])), '´ がつく：<b>' + U[d] + '</b>');
    return out;
  }

  /* ---------- 時刻 ---------- */
  var MINW = { 5: 'cinco', 10: 'diez', 15: 'cuarto', 20: 'veinte', 25: 'veinticinco', 30: 'media' };
  /* ctx：'now'（今〜時です）／'at'（〜時に） */
  function spellTime(h, m, ctx, f) {
    f = f || {};
    if (f.hour) h = f.hour;
    var late = m > 30, hw = late ? (f.menosHour ? h : h % 12 + 1) : h;
    var art = hw === 1 ? (f.art ? 'las' : 'la') : (f.art ? 'la' : 'las');
    var head = ctx === 'at' ? (f.en ? 'En' : 'A') : (hw === 1 ? (f.verb ? 'Son' : 'Es') : (f.verb ? 'Es' : 'Son'));
    var s = head + ' ' + art + ' ' + (hw === 1 ? 'una' : U[hw]);
    if (m) {
      if (late) s += ' menos ' + MINW[60 - m];
      else if (f.flipDir) s += ' menos ' + MINW[m];
      else if (f.medio && m === 30) s += ' y medio';
      else if (f.cuarto && m === 30) s += ' y cuarto';
      else s += ' y ' + MINW[m];
    }
    return s;
  }
  function timeTraps(h, m, ctx) {
    var right = spellTime(h, m, ctx), seen = {}, out = [];
    seen[right] = 1;
    function add(f, why) { var s = spellTime(h, m, ctx, f); if (seen[s]) return; seen[s] = 1; out.push({ text: s, why: why, tag: 'time', conf: !!f.hour }); }
    var hw = m > 30 ? h % 12 + 1 : h;
    if (ctx === 'now') add({ verb: true }, '<b>una</b> のときだけ <b>Es la una</b>。ほかは <b>Son las</b>（時間が複数）');
    add({ art: true }, hw === 1 ? '1時は <b>la una</b>（1つなので la）' : '2時からは <b>las</b>（las dos・las tres）');
    if (m > 30) add({ menosHour: true }, '<b>menos</b> は「次の時刻の〜分前」。' + h + ':' + pad(m) + ' は ' + (h % 12 + 1) + '時の ' + (60 - m) + '分前');
    if (m && m < 30) add({ flipDir: true }, '<b>menos ' + MINW[m] + '</b> は「' + m + '分前」。' + h + ':' + pad(m) + ' は <b>y ' + MINW[m] + '</b>');
    if (ctx === 'at') add({ en: true }, '「〜時に」は <b>a la・a las</b>');
    var hc = { 1: 2, 2: 3, 3: 2, 4: 5, 5: 4, 6: 7, 7: 6, 8: 9, 9: 8, 10: 11, 11: 10, 12: 11 }[h];
    add({ hour: hc }, 'それは <b>' + hc + ':' + pad(m) + '</b>');
    if (m === 30) { add({ medio: true }, '30分は <b>y media</b>（hora「時間」が女性名詞なので media）'); add({ cuarto: true }, '<b>cuarto</b> は15分、<b>media</b> は30分'); }
    return out;
  }
  function pad(m) { return m < 10 ? '0' + m : String(m); }

  /* ---------- 問題を作る ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pickOne(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nounFor(g) { return pickOne(NOUNS.filter(function (x) { return !g || x.g === g; })); }

  /* 範囲ごとの「出したい数」 */
  var RANGES = {
    L1: function () { return pickOne([ri(1, 15), ri(16, 29), ri(16, 29), pickOne([1, 21, 16, 22, 23, 26])]); },
    L2: function () { var t = ri(3, 9); return pickOne([t * 10 + ri(1, 9), t * 10 + ri(1, 9), t * 10 + 1, t * 10, pickOne([60, 70, 66, 77, 67, 76]) + 0]); },
    L3: function () { return pickOne([100, ri(101, 199), ri(2, 9) * 100 + ri(0, 99), pickOne([5, 7, 9]) * 100 + ri(0, 99), ri(2, 9) * 100]); },
    L4: function () {
      return pickOne([ri(1000, 1999), ri(2, 99) * 1000, ri(2, 99) * 1000 + ri(1, 999), 100000 + pickOne([0, 0, ri(1, 999)]),
        ri(101, 999) * 1000, ri(101, 999) * 1000 + ri(1, 999), pickOne([5, 7, 9]) * 100000 + ri(10, 99) * 1000]);
    }
  };
  /* 苦手（ひっかけの種類）に合う数 */
  var FOR_TAG = {
    acc: function () { return pickOne([16, 22, 23, 26, 21]); },
    un: function () { return pickOne([1, 21, 31, 41, 51, 61, 71, 81, 91, 101, 121]) + pickOne([0, 0, ri(2, 99) * 1000]); },
    y: function () { return pickOne([ri(101, 109), ri(2, 9) * 100 + ri(1, 9), ri(1, 9) * 1000 + ri(1, 99), ri(31, 99)]); },
    cien: function () { return pickOne([100, ri(101, 199), 100000, ri(101, 199) * 1000]); },
    irr: function () { return pickOne([5, 7, 9]) * pickOne([100, 100, 100000]) + ri(0, 99); },
    gen: function () { return pickOne([ri(2, 9) * 100 + ri(0, 99), ri(2, 9) * 100000 + ri(1, 99) * 1000]); },
    mil: function () { return pickOne([ri(1000, 1999), ri(2, 9) * 1000, ri(2, 99) * 1000 + ri(1, 999)]); },
    millon: function () { return 1000000; }
  };

  /* 数として正しく作れるか（女性名詞 × 21 000 などは作らない） */
  function okNum(n, g) {
    if (g === 'f') {
      var a = Math.floor(n / 1000);
      if (a && a % 10 === 1 && a % 100 !== 11 && a !== 1) return false;
    }
    return true;
  }

  /* 数の問い（kind：pick＝つづりを選ぶ／read＝数字を選ぶ／build＝並べる） */
  function numQ(n, kind, withNoun) {
    var nn = null, g = null;
    if (withNoun && n > 0) {
      for (var i = 0; i < 6; i++) { nn = nounFor(); if (okNum(n, nn.g)) break; nn = null; }
      if (nn) g = nn.g;
    }
    var noun = nn ? (n === 1 ? nn.sg : nn.pl) : '';
    var right = spell(n, g) + (noun ? ' ' + noun : '');
    var traps = numTraps(n, g, noun).map(function (t) {
      var nw = nn ? (t.m != null ? (t.m === 1 ? nn.sg : nn.pl) : noun) : '';
      return { text: t.text + (nw ? ' ' + nw : ''), why: t.why, tag: t.tag, conf: t.conf };
    });
    var tags = tagsOf(n, g);
    var q = { type: 'num', n: n, g: g, noun: noun, ja: nn ? nn.ja : '', digits: fmt(n), right: right, say: right, tags: tags };
    if (kind === 'read') return readQ(q);
    if (kind === 'build') return buildQ(q, traps);
    return pickQ(q, traps);
  }
  function tagsOf(n, g) {
    var t = [], s = spell(n, g);
    if (/[áéíóú]/.test(s.replace('millón', ''))) t.push('acc');
    if (g && n % 10 === 1 && n % 100 !== 11) t.push('un');
    if (/\by\b/.test(s)) t.push('y');
    if (/\bcien(to)?\b/.test(s)) t.push('cien');
    if (/quinient|setecient|novecient/.test(s)) t.push('irr');
    if (g === 'f' && hasGenderedHundreds(n)) t.push('gen');
    if (n >= 1000 && n < 1000000) t.push('mil');
    if (n === 1000000) t.push('millon');
    return t;
  }
  /* 4択（正解＋ひっかけ3つ。読みちがえの数は1つまで） */
  function pickQ(q, traps) {
    var main = shuffle(traps.filter(function (t) { return !t.conf; })), conf = shuffle(traps.filter(function (t) { return t.conf; }));
    var chosen = main.slice(0, 3);
    if (chosen.length === 3 && conf.length && Math.random() < 0.3) chosen[2] = conf[0];
    var i = 0; while (chosen.length < 3 && i < conf.length) chosen.push(conf[i++]);
    q.kind = 'pick';
    q.opts = shuffle([{ text: q.right, ok: true }].concat(chosen));
    return q;
  }
  /* つづりから数字を選ぶ */
  function readQ(q) {
    var n = q.n, seen = {}, cands = [];
    seen[n] = 1;
    function add(m) { m = Math.round(m); if (m < 0 || m > 1000000 || seen[m]) return; if (q.g && !okNum(m, q.g)) return; seen[m] = 1; cands.push(m); }
    shuffle(confusables(n)).forEach(add);
    if (n >= 1000 && n % 1000) add(Math.floor(n / 1000) * 1000 + (n % 1000) * (n % 1000 < 100 ? 10 : 1) % 1000);
    if (n >= 100000) { add(n / 10); add(Math.floor(n / 1000) * 100 + n % 100); }
    if (n >= 1000) add(Math.floor(n / 1000) * 100 + n % 100);
    if (n >= 10 && n < 100) { add(n % 10 * 10 + Math.floor(n / 10)); add(n + 10); }
    add(n * 10); add(n + 1); add(n + 100);
    q.kind = 'read';
    q.opts = shuffle([{ text: q.digits, ok: true }].concat(cands.slice(0, 3).map(function (m) {
      return { text: fmt(m), why: fmt(m) + ' は <b>' + spell(m, q.g) + '</b>' };
    })));
    return q;
  }
  /* 語を並べる（正しい語＋まぎらわしい語） */
  function buildQ(q, traps) {
    var words = spell(q.n, q.g).split(' ');
    var have = {}; words.forEach(function (w) { have[w] = 1; });
    var extra = [];
    shuffle(traps).forEach(function (t) {
      t.text.split(' ').forEach(function (w) { if (!have[w] && extra.indexOf(w) < 0 && (!q.noun || w !== q.noun)) extra.push(w); });
    });
    extra = extra.slice(0, Math.max(2, Math.min(4, 7 - words.length)));
    q.kind = 'build';
    q.words = words;
    q.tiles = shuffle(words.concat(extra));
    return q;
  }

  function yearQ(kind) {
    var y = pickOne([ri(1900, 1999), ri(2000, 2030), ri(1950, 1999), pickOne([1492, 1810, 1936, 1975, 1992, 2016, 2021, 2026])]);
    var q = { type: 'year', n: y, digits: String(y) + '年', right: spellYear(y), say: spellYear(y), tags: ['year'] };
    if (kind === 'build') { var t = yearTraps(y); q.words = q.right.split(' '); return buildQ2(q, t); }
    return pickQ(q, yearTraps(y));
  }
  function buildQ2(q, traps) {
    var have = {}; q.words.forEach(function (w) { have[w] = 1; });
    var extra = [];
    shuffle(traps).forEach(function (t) { t.text.split(' ').forEach(function (w) { if (!have[w] && extra.indexOf(w) < 0) extra.push(w); }); });
    q.kind = 'build'; q.tiles = shuffle(q.words.concat(extra.slice(0, 3)));
    return q;
  }
  function dateQ() {
    var m = ri(1, 12), d = pickOne([ri(1, 28), ri(1, 31), pickOne([1, 16, 21, 22, 23, 26, 30, 31])]);
    if ([4, 6, 9, 11].indexOf(m) >= 0 && d > 30) d = 30;
    if (m === 2 && d > 28) d = 28;
    var y = Math.random() < 0.4 ? pickOne([ri(1990, 2030), ri(1950, 1999)]) : 0;
    var q = { type: 'date', d: d, m: m, y: y, digits: (y ? y + '年' : '') + m + '月' + d + '日', right: spellDate(d, m, y), tags: ['date'] };
    q.say = q.right;
    return pickQ(q, dateTraps(d, m, y));
  }
  function timeQ() {
    var h = ri(1, 12), m = pickOne([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 15, 30, 45]);
    if (Math.random() < 0.25) h = pickOne([1, 12]);
    var ctx = Math.random() < 0.65 ? 'now' : 'at';
    var q = { type: 'time', h: h, mi: m, ctx: ctx, digits: h + ':' + pad(m), right: spellTime(h, m, ctx), tags: ['time'] };
    q.say = q.right;
    return pickQ(q, timeTraps(h, m, ctx));
  }

  /* 範囲（レッスン）から1問 */
  function questionFor(id, kindHint) {
    var kind = kindHint || pickOne(['pick', 'pick', 'pick', 'read', 'build']);
    if (id === 'L5') {
      if (Math.random() < 0.3) return numQ(1000000, kind === 'read' ? 'pick' : kind, Math.random() < 0.6);
      return yearQ(kind === 'build' ? 'build' : 'pick');
    }
    if (id === 'L6') return dateQ();
    if (id === 'L7') return timeQ();
    var n, nounP = { L1: 0.5, L2: 0.5, L3: 0.7, L4: 0.6 }[id] || 0.5;
    for (var i = 0; i < 20; i++) { n = RANGES[id](); if (n >= 0) break; }
    return numQ(n, kind, Math.random() < nounP);
  }
  function questionForTag(tag) {
    if (tag === 'year') return yearQ('pick');
    if (tag === 'date') return dateQ();
    if (tag === 'time') return timeQ();
    var gen = FOR_TAG[tag]; if (!gen) return null;
    var n = gen();
    if (tag === 'gen') { var q; for (var i = 0; i < 6; i++) { q = numQ(n, 'pick', true); if (q.g === 'f') return q; } return q; }
    return numQ(n, pickOne(['pick', 'pick', 'build']), tag !== 'mil' || Math.random() < 0.5);
  }

  /* ---------- 説明（文法書の順・箇条書き） ---------- */
  /* レッスン：notes（見出し・表・箇条）と、ノートのあとの確かめ（check：問題の作り方） */
  var LESSONS = [
    { id: 'L1', title: '0〜29', sub: '1語ずつ覚える・´ のつく数・un／una', steps: [
      { note: { h: '0〜15 は1つずつ覚える',
        table: [['0', 'cero'], ['1', 'uno'], ['2', 'dos'], ['3', 'tres'], ['4', 'cuatro'], ['5', 'cinco'], ['6', 'seis'], ['7', 'siete'], ['8', 'ocho'], ['9', 'nueve'], ['10', 'diez'], ['11', 'once'], ['12', 'doce'], ['13', 'trece'], ['14', 'catorce'], ['15', 'quince']],
        pts: ['0〜15 は、それぞれ形がちがう。そのまま覚える', '11〜15 は <b>-ce</b> で終わる：once・doce・trece・catorce・quince'] },
        check: function () { return numQ(ri(1, 15), 'pick', false); } },
      { note: { h: '16〜29 は1語につなげる',
        table: [['16', 'dieciséis'], ['17', 'diecisiete'], ['18', 'dieciocho'], ['19', 'diecinueve'], ['20', 'veinte'], ['21', 'veintiuno'], ['22', 'veintidós'], ['23', 'veintitrés'], ['26', 'veintiséis'], ['28', 'veintiocho']],
        pts: ['16〜19 は <b>dieci</b> ＋ 一の位（diecisiete）', '21〜29 は <b>veinti</b> ＋ 一の位（veinticuatro）', '16〜29 で ´ がつくのは4つ：<b>dieciséis・veintidós・veintitrés・veintiséis</b>（このあと出る veintiún も）', 'なぜ ´：dos・tres・seis は強く読むところが変わらないので、つないだ語では最後の音節を強く読む', '最後を強く読み、母音・-n・-s で終わる語には ´ をつけるきまり（diecisiete・veintiocho は後ろから2番目を強く読むので ´ なし）', '1語のときの dos・tres・seis は1音節なので ´ はいらない'] },
        check: function () { return numQ(pickOne([16, 22, 23, 26, 17, 24, 28]), 'pick', false); } },
      { note: { h: '名詞の前の 1 は un・una',
        table: [['数えるとき', 'uno・veintiuno'], ['男性名詞の前', 'un libro・veintiún libros'], ['女性名詞の前', 'una casa・veintiuna casas']],
        pts: ['数えるだけのときは <b>uno</b>', '男性名詞の前では <b>un</b>：un euro・<b>veintiún</b> euros（´ がつく）', '女性名詞の前では <b>una</b>：una persona・veintiuna personas', 'なぜ veintiún に ´：uno の o が落ちて最後の音節を強く読む語になり、-n で終わるので ´（16〜29 と同じきまり）', '1 で終わる数のほかは、名詞の性で形が変わらない（ここまでの範囲では）'] },
        check: function () { return numQ(pickOne([1, 21]), 'pick', true); } }
    ] },
    { id: 'L2', title: '30〜99', sub: '十の位 y 一の位', steps: [
      { note: { h: '十の位',
        table: [['30', 'treinta'], ['40', 'cuarenta'], ['50', 'cincuenta'], ['60', 'sesenta'], ['70', 'setenta'], ['80', 'ochenta'], ['90', 'noventa']],
        pts: ['30 は <b>treinta</b>、40〜90 は <b>-enta</b> で終わる', '<b>sesenta</b>（60）と <b>setenta</b>（70）はまちがえやすい', '覚え方：__sesenta は seis の s、setenta は siete の t__', '40 <b>cuarenta</b>・50 <b>cincuenta</b> は、cuatro・cinco と少し形がちがう'] },
        check: function () { return numQ(pickOne([60, 70, 50, 40, 90]), 'read', false); } },
      { note: { h: '31〜99 は「十の位 y 一の位」',
        table: [['31', 'treinta y uno'], ['45', 'cuarenta y cinco'], ['67', 'sesenta y siete'], ['99', 'noventa y nueve']],
        pts: ['31 からは3語に分けて、あいだに <b>y</b>：treinta <b>y</b> uno', '<b>y</b> を入れるのは、十の位と一の位のあいだだけ（このあと出る ciento・mil のあとには入れない）', '名詞の前の 1 は、ここでも <b>un・una</b>：treinta y un años・cuarenta y una personas'] },
        check: function () { return numQ(ri(3, 9) * 10 + pickOne([1, ri(2, 9)]), 'pick', true); } }
    ] },
    { id: 'L3', title: '100〜999', sub: 'cien と ciento・形が変わる3つ・-cientas', steps: [
      { note: { h: 'cien と ciento',
        table: [['100', 'cien'], ['101', 'ciento uno'], ['120', 'ciento veinte'], ['155', 'ciento cincuenta y cinco']],
        pts: ['ちょうど 100 は <b>cien</b>：cien euros・cien personas', '101〜199 は <b>ciento</b> ＋ 残り：ciento uno・ciento veinte', '<b>ciento</b> のあとに <b>y</b> は入れない（ciento y uno はまちがい）', 'cien・ciento は、名詞の性で変わらない'] },
        check: function () { return numQ(pickOne([100, ri(101, 199)]), 'pick', true); } },
      { note: { h: '200〜900',
        table: [['200', 'doscientos'], ['300', 'trescientos'], ['400', 'cuatrocientos'], ['500', 'quinientos'], ['600', 'seiscientos'], ['700', 'setecientos'], ['800', 'ochocientos'], ['900', 'novecientos']],
        pts: ['ふつうは 一の位の数 ＋ <b>cientos</b>：doscientos・seiscientos', '形が変わるのは3つ：500 <b>quinientos</b>・700 <b>setecientos</b>・900 <b>novecientos</b>', '（cincocientos・sietecientos・nuevecientos とは言わない）', '256 は doscientos cincuenta y seis。百の位のあとに y は入れない'] },
        check: function () { return numQ(pickOne([5, 7, 9]) * 100 + ri(0, 99), 'pick', false); } },
      { note: { h: '女性名詞の前では -cientas',
        table: [['男性名詞', 'doscientos euros・quinientos libros'], ['女性名詞', 'doscientas personas・quinientas casas']],
        pts: ['200〜900 は、あとの名詞の性に合わせる', '女性名詞の前では <b>-cientas</b>：trescientas páginas', '名詞がないときや男性名詞の前は <b>-cientos</b>', '1 の un・una と同じく、名詞に合わせる形'] },
        check: function () { var q; for (var i = 0; i < 8; i++) { q = numQ(ri(2, 9) * 100 + ri(0, 99), 'pick', true); if (q.g === 'f') return q; } return q; } }
    ] },
    { id: 'L4', title: '1 000〜999 999', sub: 'mil・cien mil・mil の前も性に合わせる', steps: [
      { note: { h: 'mil（1000）',
        table: [['1000', 'mil'], ['1001', 'mil uno'], ['1500', 'mil quinientos'], ['2000', 'dos mil'], ['2024', 'dos mil veinticuatro']],
        pts: ['1000 は <b>mil</b>（un mil とは言わない）', '2000 は <b>dos mil</b>。mil は複数にしない（dos miles はまちがい。名詞の miles de「何千もの」は別）', '<b>mil</b> のあとにも <b>y</b> は入れない：mil quinientos'] },
        check: function () { return numQ(pickOne([1000, ri(1001, 1999), ri(2, 9) * 1000]), 'pick', false); } },
      { note: { h: '大きな数は「mil の前」＋ mil ＋「残り」',
        table: [['25 000', 'veinticinco mil'], ['100 000', 'cien mil'], ['550 000', 'quinientos cincuenta mil'], ['348 120', 'trescientos cuarenta y ocho mil ciento veinte']],
        pts: ['千の位から上を、ふつうの数のように読んで <b>mil</b> をつける', '100 000 は <b>cien mil</b>。ちょうど 100 なので cien（ciento mil ではない）', 'mil の前の 1 も <b>un</b>：veintiún mil euros・treinta y un mil', '書き方：5けた以上は3けたごとに空き（550 000。スペインでは 550.000 も）。4けた（2024）は空けない'] },
        check: function () { return numQ(pickOne([100000, ri(10, 99) * 1000, ri(101, 999) * 1000]), 'pick', false); } },
      { note: { h: 'mil の前の 200〜900 も名詞に合わせる',
        table: [['男性名詞', 'quinientos cincuenta mil yenes'], ['女性名詞', 'doscientas mil personas']],
        pts: ['mil の前の 200〜900 も、あとの名詞の性に合わせる', '<b>quinientos</b> cincuenta mil yenes（yen は男性名詞）', '<b>doscientas</b> mil personas（persona は女性名詞）', 'mil そのものは変わらない', '話しことばでは男性形（doscientos mil personas）も聞くが、試験では -cientas'] },
        check: function () { return numQ(ri(2, 9) * 100000 + ri(1, 9) * 10000, 'pick', true); } }
    ] },
    { id: 'L5', title: '100万・年', sub: 'un millón de・年の読み方', steps: [
      { note: { h: 'un millón（100万）',
        table: [['1 000 000', 'un millón'], ['100万の人', 'un millón de personas']],
        pts: ['1 000 000 は <b>un millón</b>（uno millón ではない）', '<b>millón</b> は最後を強く読み -n で終わるので ´ がつく', 'millón は名詞。あとに名詞が来るときは <b>de</b>：un millón <b>de</b> euros', '参考：200万は dos <b>millones</b>（millón は複数になる。´ はつかない。mil は複数にならない）'] },
        check: function () { return numQ(1000000, 'pick', true); } },
      { note: { h: '年はふつうの数と同じ',
        table: [['1998年', 'mil novecientos noventa y ocho'], ['2026年', 'dos mil veintiséis'], ['1492年', 'mil cuatrocientos noventa y dos']],
        pts: ['年は、ふつうの数と同じ読み方', '英語のように2けたずつに分けない（diecinueve noventa y ocho はまちがい）', '「〜年に」は <b>en</b>：en mil novecientos noventa y ocho', '年の数は名詞の前ではないので、1 は <b>uno</b>：mil novecientos noventa y uno'] },
        check: function () { return yearQ('pick'); } }
    ] },
    { id: 'L6', title: '日付', sub: 'おまけ：el ＋ 日 ＋ de ＋ 月', steps: [
      { note: { h: '月の名前',
        table: [['1月', 'enero'], ['2月', 'febrero'], ['3月', 'marzo'], ['4月', 'abril'], ['5月', 'mayo'], ['6月', 'junio'], ['7月', 'julio'], ['8月', 'agosto'], ['9月', 'septiembre'], ['10月', 'octubre'], ['11月', 'noviembre'], ['12月', 'diciembre']],
        pts: ['月の名前は <b>小文字</b>で書く（文のはじめ以外）', '<b>marzo</b>（3月）と <b>mayo</b>（5月）、<b>junio</b>（6月）と <b>julio</b>（7月）はまちがえやすい'] },
        check: function () { return dateQ(); } },
      { note: { h: '日付は el ＋ 日 ＋ de ＋ 月',
        table: [['3月5日', 'el cinco de marzo'], ['5月1日', 'el uno de mayo（el primero de mayo）'], ['2026年12月13日', 'el trece de diciembre de dos mil veintiséis']],
        pts: ['日付は <b>el ＋ 日 ＋ de ＋ 月</b>（日が先。話しことばでは el を省くことも）', '年をつけるときは、もう一度 <b>de</b>：… de dos mil veintiséis', '1日は <b>el uno</b>。<b>el primero</b>（1番目の）も使う（中南米で多い。primero は1日だけ）', '「今日は〜日です」：Hoy es el cinco de marzo.'] },
        check: function () { return dateQ(); } }
    ] },
    { id: 'L7', title: '時刻', sub: 'おまけ：Es la una・Son las…・y／menos', steps: [
      { note: { h: '〜時です',
        table: [['1:00', 'Es la una.'], ['2:00', 'Son las dos.'], ['3:00', 'Son las tres.']],
        pts: ['時刻は、hora（時間・女性名詞）を省いた形なので <b>la・las</b>', '1時は1つなので <b>Es la una</b>', '2時からは複数なので <b>Son las dos・Son las tres</b>', '「何時ですか」は ¿Qué hora es?', '午後3時は las tres <b>de la tarde</b>（朝 de la mañana・夜 de la noche）。ちょうどは <b>en punto</b>'] },
        check: function () { return (function () { var h = pickOne([1, 2, 3, 7, 11]); var q = { type: 'time', h: h, mi: 0, ctx: 'now', digits: h + ':00', right: spellTime(h, 0, 'now'), tags: ['time'] }; q.say = q.right; return pickQ(q, timeTraps(h, 0, 'now')); })(); } },
      { note: { h: '〜分過ぎ・〜分前',
        table: [['3:10', 'Son las tres y diez.'], ['3:15', 'Son las tres y cuarto.'], ['3:30', 'Son las tres y media.'], ['3:45', 'Son las cuatro menos cuarto.'], ['3:50', 'Son las cuatro menos diez.']],
        pts: ['30分までは <b>y</b>（〜分過ぎ）：las tres y diez', '15分は <b>cuarto</b>（4分の1）、30分は <b>media</b>（半分）', '30分を過ぎたら、ふつうは次の時刻から <b>menos</b>（〜分前）：3:50 は las cuatro menos diez', '3:45 は las <b>cuatro</b> menos cuarto（時は次の時刻にする）'] },
        check: function () { return timeQ(); } },
      { note: { h: '〜時に',
        table: [['1:00 に', 'a la una'], ['8:30 に', 'a las ocho y media']],
        pts: ['「〜時に」は <b>a la・a las</b>：La clase empieza a las nueve.', '1時なら <b>a la una</b>、2時からは <b>a las</b>', '「何時に？」は ¿A qué hora…?'] },
        check: function () { return timeQ(); } }
    ] }
  ];

  /* 苦手の名前と、思い出す1行 */
  var TAGS = {
    acc: { name: '´ のつく数', rule: '´ がつく：dieciséis・veintidós・veintitrés・veintiséis・veintiún', lesson: 'L1' },
    un: { name: '名詞の前の 1', rule: '名詞と mil の前の 1 は un／una：veintiún euros・veintiuna personas・treinta y un mil', lesson: 'L1' },
    y: { name: 'y の位置', rule: 'y は十の位と一の位のあいだだけ。ciento・-cientos・mil のあとには入れない', lesson: 'L2' },
    cien: { name: 'cien と ciento', rule: 'ちょうど 100 は cien（cien mil も）、101〜199 は ciento ＋ 残り', lesson: 'L3' },
    irr: { name: 'quinientos・setecientos・novecientos', rule: '500 quinientos・700 setecientos・900 novecientos', lesson: 'L3' },
    gen: { name: '-cientos／-cientas', rule: '女性名詞の前では 200〜900 を -cientas に（mil の前も）：doscientas mil personas', lesson: 'L3' },
    mil: { name: 'mil', rule: '1000 は mil（un はつけない）。mil は複数にしない：dos mil', lesson: 'L4' },
    millon: { name: 'un millón de', rule: '1 000 000 は un millón。名詞の前は un millón de', lesson: 'L5' },
    year: { name: '年', rule: '年もふつうの数と同じに読む：mil novecientos noventa y ocho', lesson: 'L5' },
    date: { name: '日付', rule: 'el ＋ 日 ＋ de ＋ 月（月は小文字）：el cinco de marzo', lesson: 'L6' },
    time: { name: '時刻', rule: 'Es la una／Son las dos。30分までは y、過ぎたら次の時刻 menos：las cuatro menos cuarto', lesson: 'L7' },
    conf: { name: '読みちがえ', rule: '数字をけたごとに見る。sesenta（60）と setenta（70）、mil と diez mil など', lesson: 'L2' }
  };

  var NQ = {
    spell: spell, fmt: fmt, spellYear: spellYear, spellDate: spellDate, spellTime: spellTime,
    numTraps: numTraps, yearTraps: yearTraps, dateTraps: dateTraps, timeTraps: timeTraps,
    numQ: numQ, yearQ: yearQ, dateQ: dateQ, timeQ: timeQ, questionFor: questionFor, questionForTag: questionForTag,
    LESSONS: LESSONS, TAGS: TAGS, NOUNS: NOUNS, MONTHS: MONTHS, okNum: okNum, shuffle: shuffle, pickOne: pickOne
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = NQ;
  else root.NQ = NQ;
})(this);
