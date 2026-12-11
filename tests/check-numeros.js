/* =========================================================
 * tests/check-numeros.js — ¿CUÁNTO?（numeros）の教材チェック
 *   node tests/check-numeros.js          つづりの表・問題を大量に作って確かめる
 *   node tests/check-numeros.js --dump   説明のノートと、問題の見本を書き出す（校閲用）
 * ========================================================= */
'use strict';
var path = require('path');
var NQ = require(path.join(__dirname, '..', 'numeros', 'js', 'core.js'));
var bad = 0;
function fail(m) { bad++; if (bad < 40) console.log('✗ ' + m); }

/* 1. つづりの表（辞書・文法書で確かめた形） */
var TABLE = [
  [0, null, 'cero'], [1, null, 'uno'], [1, 'm', 'un'], [1, 'f', 'una'], [15, null, 'quince'], [16, null, 'dieciséis'],
  [21, null, 'veintiuno'], [21, 'm', 'veintiún'], [21, 'f', 'veintiuna'], [22, null, 'veintidós'], [23, null, 'veintitrés'],
  [26, null, 'veintiséis'], [30, null, 'treinta'], [31, 'm', 'treinta y un'], [41, 'f', 'cuarenta y una'],
  [67, null, 'sesenta y siete'], [76, null, 'setenta y seis'], [100, null, 'cien'], [100, 'f', 'cien'],
  [101, null, 'ciento uno'], [101, 'm', 'ciento un'], [101, 'f', 'ciento una'], [155, null, 'ciento cincuenta y cinco'],
  [200, 'f', 'doscientas'], [256, null, 'doscientos cincuenta y seis'], [500, null, 'quinientos'],
  [515, 'f', 'quinientas quince'], [700, null, 'setecientos'], [900, 'f', 'novecientas'],
  [1000, null, 'mil'], [1001, null, 'mil uno'], [1500, null, 'mil quinientos'], [2000, null, 'dos mil'],
  [2024, null, 'dos mil veinticuatro'], [21000, null, 'veintiún mil'], [21000, 'm', 'veintiún mil'],
  [31000, 'm', 'treinta y un mil'], [100000, null, 'cien mil'], [101000, null, 'ciento un mil'],
  [200000, 'f', 'doscientas mil'], [550000, 'm', 'quinientos cincuenta mil'], [550000, 'f', 'quinientas cincuenta mil'],
  [348120, null, 'trescientos cuarenta y ocho mil ciento veinte'], [999999, null, 'novecientos noventa y nueve mil novecientos noventa y nueve'],
  [1000000, null, 'un millón'], [1000000, 'f', 'un millón de']
];
TABLE.forEach(function (r) { var s = NQ.spell(r[0], r[1]); if (s !== r[2]) fail('spell(' + r[0] + ',' + r[1] + ') = ' + s + '（正しくは ' + r[2] + '）'); });
[[1998, 'mil novecientos noventa y ocho'], [2026, 'dos mil veintiséis'], [1991, 'mil novecientos noventa y uno'], [2001, 'dos mil uno']]
  .forEach(function (r) { var s = NQ.spellYear(r[0]); if (s !== r[1]) fail('year ' + r[0] + ' = ' + s); });
[[[1, 0, 'now'], 'Es la una'], [[3, 15, 'now'], 'Son las tres y cuarto'], [[3, 30, 'now'], 'Son las tres y media'],
 [[3, 45, 'now'], 'Son las cuatro menos cuarto'], [[12, 45, 'now'], 'Es la una menos cuarto'], [[12, 50, 'at'], 'A la una menos diez'],
 [[8, 30, 'at'], 'A las ocho y media'], [[10, 35, 'now'], 'Son las once menos veinticinco']]
  .forEach(function (r) { var s = NQ.spellTime.apply(null, r[0]); if (s !== r[1]) fail('time ' + r[0] + ' = ' + s); });
[[[5, 3, 0], 'el cinco de marzo'], [[1, 5, 0], 'el uno de mayo'], [[13, 12, 2026], 'el trece de diciembre de dos mil veintiséis']]
  .forEach(function (r) { var s = NQ.spellDate.apply(null, r[0]); if (s !== r[1]) fail('date ' + r[0] + ' = ' + s); });

/* 2. 0〜1 000 000 のすべての数で、形がきまりに合うか */
for (var n = 0; n <= 1000000; n++) {
  ['m', 'f', null].forEach(function (g) {
    if (g && !NQ.okNum(n, g)) return;
    var s = NQ.spell(n, g);
    if (/\b(ciento|cientos|cientas|mil) y\b/.test(s)) fail(n + ' に百・千のあとの y：' + s);
    if (/ {2}|^ | $/.test(s)) fail(n + ' 空白：' + s);
    if (/\bmiles\b|^un mil\b|\buno mil|ciento mil|\bcien (?!mil)/.test(s)) fail(n + '：' + s);
    if (g === 'f' && /cientos/.test(s)) fail(n + ' 女性なのに -cientos：' + s);
    if (g !== 'f' && /cientas/.test(s)) fail(n + ' 男性なのに -cientas：' + s);
  });
}

/* 3. 問題を大量に作って、正解が1つか・選択肢が4つか */
var ALT_RIGHT = [/veintiún (personas|casas|páginas|botellas|palabras|entradas|sillas)/, /\by un (personas|casas|páginas|botellas|palabras|entradas|sillas)/,
  /ciento un (personas|casas|páginas|botellas|palabras|entradas|sillas)/, /primero/, /y quince$/, /y treinta$/, /y (cuarenta|cincuenta)/, /setiembre/, /en punto/];
var ids = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'];
var count = 0;
ids.forEach(function (id) {
  for (var i = 0; i < 4000; i++) {
    var q = NQ.questionFor(id);
    count++;
    if (q.kind === 'build') {
      if (q.words.join(' ') !== (q.type === 'num' ? NQ.spell(q.n, q.g) : q.right)) fail(id + ' build の語：' + q.words.join(' '));
      continue;
    }
    var texts = q.opts.map(function (o) { return o.text; });
    if (q.opts.length !== 4) fail(id + ' ' + q.kind + ' 選択肢が ' + q.opts.length + '：' + q.digits + ' ' + texts.join(' / '));
    if (new Set(texts).size !== texts.length) fail(id + ' 同じ選択肢：' + texts.join(' / '));
    if (q.opts.filter(function (o) { return o.ok; }).length !== 1) fail(id + ' 正解の数');
    q.opts.forEach(function (o) {
      if (o.ok) return;
      if (!o.why) fail(id + ' why なし：' + o.text);
      if (q.kind === 'pick') ALT_RIGHT.forEach(function (re, ri) {
        if (ri >= 4 && q.type !== 'time' && q.type !== 'date') return;
        if (ri < 3 && /ientos/.test(o.text)) return;   /* 女性名詞に -cientos：ほかの理由ではっきりまちがい */
        if (re.test(o.text)) fail(id + ' 正しいかもしれないひっかけ：' + o.text + '（' + q.digits + '）'); });
    });
  }
});
/* 苦手のタグからも */
Object.keys(NQ.TAGS).forEach(function (t) { for (var i = 0; i < 500; i++) { var q = NQ.questionForTag(t); if (t !== 'conf' && !q) fail('tag ' + t + ' の問題がない'); } });
/* レッスンの確かめ */
NQ.LESSONS.forEach(function (L) { L.steps.forEach(function (st, i) { for (var k = 0; k < 300; k++) { var q = st.check(); if (!q || (q.opts && q.opts.length !== 4)) fail(L.id + ' check ' + i + ' ' + (q && q.digits)); } });
  L.steps.forEach(function (st) { if (st.note.pts.length > 7) fail(L.id + ' 箇条が多い'); }); });

/* 4. ノートの中の「数字 → つづり」の表を、つづりの関数と照らす */
NQ.LESSONS.forEach(function (L) {
  L.steps.forEach(function (st) {
    (st.note.table || []).forEach(function (r) {
      var d = r[0].replace(/[\s ]/g, '');
      if (/^\d+$/.test(d) && L.id !== 'L7') {
        var want = L.id === 'L5' && +d < 1000000 ? NQ.spellYear(+d) : NQ.spell(+d, null);
        if (r[1] !== want) fail(L.id + ' 表 ' + r[0] + '：' + r[1] + '（関数では ' + want + '）');
      }
    });
  });
});

if (process.argv.indexOf('--dump') >= 0) {
  NQ.LESSONS.forEach(function (L) {
    console.log('\n## ' + L.id + ' ' + L.title + '（' + L.sub + '）');
    L.steps.forEach(function (st) {
      console.log('\n### ' + st.note.h);
      (st.note.table || []).forEach(function (r) { console.log('| ' + r[0] + ' | ' + r[1] + ' |'); });
      st.note.pts.forEach(function (p) { console.log('- ' + p.replace(/<\/?b>/g, '')); });
    });
    console.log('\n#### 問題の見本');
    for (var i = 0; i < 8; i++) {
      var q = NQ.questionFor(L.id, i % 4 === 3 ? 'read' : 'pick');
      console.log('- ' + q.digits + (q.noun ? ' ' + q.noun + '（' + q.ja + '）' : '') + (q.ctx ? '（' + (q.ctx === 'at' ? '〜に' : '今') + '）' : '') + ' → 正解：' + q.right);
      q.opts.forEach(function (o) { if (!o.ok) console.log('    ✕ ' + o.text + ' … ' + String(o.why).replace(/<\/?b>/g, '')); });
    }
  });
  console.log('\n## 苦手の1行');
  Object.keys(NQ.TAGS).forEach(function (k) { console.log('- ' + NQ.TAGS[k].name + '：' + NQ.TAGS[k].rule); });
}

console.log((bad ? '✗ ' + bad + ' 件' : '✓ OK') + '（問題 ' + count + ' 問を作って確かめた）');
process.exit(bad ? 1 : 0);
