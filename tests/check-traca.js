/* ¡TRACA! の教材チェック：node tests/check-traca.js [--words]（単語帳にない語）[--dump]（校閲用の全文）
 *  音声がある／空所が文に1回だけある／選択肢が重ならない／理由がある／ツボごとに見本・別の文・判断の問題がそろう／
 *  線過去の形が規則と合う */
'use strict';
var fs = require('fs'), path = require('path'), D = require('../traca/js/lessons.js');
global.window = {};
require('../shared/es-words.js');
var EW = window.ES_WORDS, DICT = {}, errs = [], ids = {}, missing = {};
var DUMP = process.argv.indexOf('--dump') >= 0;
EW.words.forEach(function (e) { if (e.pos === 'bad') return; [e.w].concat(e.f).forEach(function (f) { DICT[f.toLowerCase()] = e; }); });
function err(m) { errs.push(m); }
function words(s) { return s.replace(/<[^>]+>/g, ' ').match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || []; }
var P = {};
D.POINTS.forEach(function (p) {
  P[p.id] = p;
  p.see.concat(p.ex).forEach(function (s) { if (!D.SENT[s]) err(p.id + ' の見本がない: ' + s); });
});
Object.keys(D.SENT).forEach(function (id) {
  var s = D.SENT[id];
  if (!fs.existsSync(path.join(__dirname, '../traca/audio', id + '.mp3'))) err('音声がない: ' + id);
  if (!s.es || !s.ja) err('文がない: ' + id);
  /* 組み立ての2択：つなぐと元の文になる・2つが別の語・文の頭と記号の形がそろう（形で答えが分からないように） */
  var b = s.build || [], mark = function (x) { return x.replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, '') + (/^[¿¡]?[A-ZÁÉÍÓÚÑ]/.test(x) ? 'A' : 'a'); };
  if (b.map(function (c) { return c[0]; }).join(' ') !== s.es) err('組み立てが文と合わない: ' + id);
  b.forEach(function (c) { if (c.length > 2 || !c[0] || c.length === 2 && (c[0] === c[1] || mark(c[0]) !== mark(c[1]))) err('組み立ての2択: ' + id + ' ' + c.join('|')); });
  words(s.es).forEach(function (w) { if (EW.names.indexOf(w) < 0 && !DICT[w.toLowerCase()]) missing[w] = id; });
});
function count(es, w) { return (' ' + words(es).join(' ') + ' ').split(' ' + w + ' ').length - 1; }
var inSet = [].concat.apply([], D.SETS.map(function (x) { return x.ids; }));
if (new Set(inSet).size !== inSet.length || inSet.some(function (x) { return !D.SENT[x]; })) err('セットの文が重なる・ない');
/* 覚える文だけで、どの文法も1回は出る。確認用の文も、文法ごとに3つ以上ある */
D.POINTS.forEach(function (p) {
  var ss = p.see.concat(p.ex, D.QS.filter(function (q) { return q.p === p.id; }).map(function (q) { return q.s; })).filter(function (x, i, a) { return a.indexOf(x) === i; });
  if (!ss.some(function (x) { return inSet.indexOf(x) >= 0; })) err('覚える文にない文法: ' + p.id);
  if (ss.filter(function (x) { return inSet.indexOf(x) < 0; }).length < 3) err('確認用の文が少ない: ' + p.id);
});
D.QS.forEach(function (q) {
  var s = D.SENT[q.s];
  if (ids[q.id]) err('id が重なる: ' + q.id);
  ids[q.id] = 1;
  if (!s || !P[q.p]) { err('文・ツボがない: ' + q.id); return; }
  /* 第16課から：カードごとの誤答と理由 */
  if (q.k === 'card') {
    if (!q.bl.length) err('誤答がない: ' + q.id);
    q.bl.forEach(function (b) { if (!b[0] || !b[1] || b[0] === b[1] || !b[2] || s.es.indexOf(b[0]) < 0) err('選択肢・理由: ' + q.id + ' ' + b.join('|')); });
    return;
  }
  if (q.k === 'two') {
    q.bl.forEach(function (b) {
      if (count(s.es, b[0]) !== 1) err('空所が1つに決まらない: ' + q.id + ' ' + b[0]);
      if (b[0] === b[1] || !b[2]) err('選択肢・理由: ' + q.id);
    });
    if (s.es.indexOf(q.bl[0][0]) > s.es.indexOf(q.bl[1][0])) err('空所の順: ' + q.id);
    return;
  }
  if (q.k === 'gap' && count(s.es, q.opts[0][0]) !== 1) err('空所が1つに決まらない: ' + q.id);
  if (q.opts.length < 3 || new Set(q.opts.map(function (o) { return o[0]; })).size !== q.opts.length) err('選択肢: ' + q.id);
  q.opts.slice(1).forEach(function (o) { if (!o[1]) err('理由がない: ' + q.id + ' ' + o[0]); });
  if (q.k === 'ear' && !q.q) err('問いがない: ' + q.id);
});
D.POINTS.forEach(function (p) {
  var m = D.QS.filter(function (q) { return q.p === p.id && q.r === 'm'; }), x = D.QS.filter(function (q) { return q.p === p.id && q.r === 'x'; });
  var ms = m.map(function (q) { return q.s; });
  if (m.length < 2) err(p.id + ' 見本の問題が2つない');
  if (new Set(x.map(function (q) { return q.s; })).size < 4) err(p.id + ' 別の文が4つない');
  x.forEach(function (q) { if (ms.indexOf(q.s) >= 0) err(q.id + ' 見本と同じ文'); });
  if (!DUMP) console.log(p.id, '見本', m.length, '別の文', x.length);
});
D.PAIRS.forEach(function (p) { p.forEach(function (s) { if (!D.SENT[s]) err('対の文がない: ' + s); }); });
/* 目次：30課が番号順。データのある課は、覚える文が15まで。読み込みが traca.html にある */
var HTML = fs.readFileSync(path.join(__dirname, '../traca.html'), 'utf8');
if (D.LESSONS.length !== 30) err('目次が30課でない');
D.LESSONS.forEach(function (L, i) {
  if (L.intro && !fs.existsSync(path.join(__dirname, '../traca/audio', L.intro.id + '.mp3'))) err('見本の音声がない: 第' + L.n + '課');
  if (L.n !== i + 1 || !L.title) err('目次の番号・名前: ' + L.n);
  if (L.ready && (!L.core.length || L.core.length > 15)) err('覚える文の数: 第' + L.n + '課');
  if ((HTML.indexOf('traca/js/data-l' + L.n + '.js') >= 0) !== L.ready) err('traca.html の読み込み: 第' + L.n + '課');
});
/* 表の形を規則から作り直して照らす */
var END = { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] };
[['aba', 'trabaj', 'ar'], ['ia', 'viv', 'er']].forEach(function (c) {
  var t = P[c[0]].note.filter(function (n) { return n.t; })[0].t[1];
  t.forEach(function (r, i) { if (words(r[1].replace(/<\/?b>/g, ''))[0] !== c[1] + END[c[2]][i]) err('表の形: ' + r[1]); });
});
if (process.argv.indexOf('--words') >= 0) console.log(Object.keys(missing).map(function (w) { return w + '(' + missing[w] + ')'; }).join(' '));
else if (Object.keys(missing).length) err('単語帳にない語: ' + Object.keys(missing).join(' '));
if (DUMP) D.POINTS.forEach(function (p) {
  console.log('\n=== ' + p.name + '（' + p.short + '）\n見本: ' + p.see.map(function (s) { return D.SENT[s].es + ' ' + D.SENT[s].ja; }).join(' / '));
  p.note.forEach(function (n) { console.log('- ' + (typeof n === 'string' ? n : JSON.stringify(n))); });
  D.QS.filter(function (q) { return q.p === p.id; }).forEach(function (q) {
    console.log('[' + q.id + ' ' + (q.r === 'm' ? '見本' : '別の文') + '・' + q.k + '] ' + D.SENT[q.s].es + '｜' + D.SENT[q.s].ja + (q.q ? '｜問い: ' + q.q : ''));
    (q.opts || []).forEach(function (o, i) { console.log('    ' + (i ? '✕ ' + o[0] + ' … ' + o[1] : '○ ' + o[0])); });
    (q.bl || []).forEach(function (b) { console.log('    ○ ' + b[0] + '  ✕ ' + b[1] + ' … ' + b[2]); });
  });
});
if (errs.length) { console.error('\n✕ ' + errs.length + '件\n' + errs.join('\n')); process.exitCode = 1; }
else if (!DUMP) console.log('OK 例文 ' + Object.keys(D.SENT).length + '・問題 ' + D.QS.length);
