/* ¡TRACA! EXTRA：sentences.tsv（本文・和訳・音声）・sets.tsv（セット・対比の組）・cards-T.txt／cards-R.txt（カード・誤答の理由・文法メモ）・judgment.tsv（使い分け判断）から
 *  traca/js/data-extra.js を作る。  node traca/materials/EXTRA/make.js
 *  教材を直すときは上のファイルを直して、これを実行する。data-extra.js を手で直さない。通常課のデータ（data-lN.js）とは別。
 *
 *  cards-*.txt の書き方は L16-30/make.js と同じ：#セット／- メモ／+ 表の題 || 見出し | 中身 || …／+3 見出し | 見出し | 見出し || …（3列の表）
 *    文は「id カード / カード / …」。カードは「正しい語|まぜる語|理由」。頭の = は「訳から」で先に置く語、* は「聞く」で目立たせる、対比の語。
 *  4セットずつを1つのまとまり（目次の1行）にする。T01〜T24 が6つ、R01〜R16 が4つ */
'use strict';
var fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '../../js/data-extra.js'), AUD = path.join(__dirname, '../../audio/'), errs = [];
function tsv(f) { return fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '').trim().split('\n').slice(1).map(function (l) { return l.split('\t'); }); }
function err(m) { errs.push(m); }
function bare(t) { return t.replace(/[.,?!¿¡«»:]/g, ''); }
var WHO = { yo: 'yo', 'tú': 'tú', 'él': 'él・ella・usted', nos: 'nosotros', vos: 'vosotros', ellos: 'ellos・ustedes' };
var COL = ['#55e3ce', '#ffbd61', '#ef9bba', '#a9b8ff'];
var COURSE = { T: '時制・法', R: '関係詞' };
var NOA = {}, S = {}, SET = {}, order = [], X = { SENT: {}, POINTS: [], QS: [], PAIRS: [], SETS: [], LESSONS: [], J: [], AUDIO: {} };

tsv('sentences.tsv').forEach(function (r) {
  S[r[0]] = { id: r[0], set: r[1], core: r[2] === 'core', es: r[3], ja: r[4], a: r[5], src: r[6] };
  if (r[5] !== r[0]) X.AUDIO[r[0]] = r[5];
  if (!fs.existsSync(AUD + r[5] + '.mp3')) (NOA[r[1]] = NOA[r[1]] || []).push(r[0]);
});
tsv('sets.tsv').forEach(function (r) {
  var x = SET[r[0]] = { id: r[0], title: r[1], note: r[2], groups: r[3].split(';').map(function (g) { return g.split(' '); }), core: r[4].split(' '), check: r[5].split(' ') };
  order.push(r[0]);
  x.core.concat(x.check).forEach(function (id) { if (!S[id] || S[id].set !== r[0]) err('セットの文がちがう: ' + r[0] + ' ' + id); });
  [].concat.apply([], x.groups).forEach(function (id) { if (x.core.indexOf(id) < 0) err('組の文が必修にない: ' + r[0] + ' ' + id); });
});

var pt;
['cards-T.txt', 'cards-R.txt'].forEach(function (f) {
  fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '').split('\n').forEach(function (l) {
    if (!l.trim()) return;
    var m;
    if ((m = l.match(/^#([TR]\d\d)$/))) {
      var x = SET[m[1]], i = order.indexOf(m[1]);
      if (!x) return err('セットがない: ' + l);
      pt = { id: m[1], name: m[1] + '　' + x.title, see: x.groups[0], ex: x.core.filter(function (s) { return x.groups[0].indexOf(s) < 0; }), note: [], col: COL[i % 4], lead: x.note };
      X.POINTS.push(pt); return;
    }
    if (l.slice(0, 2) === '- ') { pt.note.push(l.slice(2)); return; }
    if (l.slice(0, 3) === '+3 ') { pt.note.push({ t3: l.slice(3).split(' || ').map(function (r) { return r.split(' | '); }) }); return; }
    if (l.slice(0, 2) === '+ ') { var p = l.slice(2).split(' || '); pt.note.push({ t: [p[0], p.slice(1).map(function (c) { return c.split(' | '); })] }); return; }
    if (!(m = l.match(/^(X[TR]\d\d[MC]\d) (.+)/))) return err('読めない行: ' + l);
    var s = S[m[1]], pre = [], hot = [], bl = [], seen = {};
    if (!s) return err('教材表にない: ' + m[1]);
    if (s.build) err('カードが2つ: ' + s.id);
    if (s.set !== pt.id) err('セットがちがう: ' + s.id);
    s.build = m[2].split(' / ').map(function (c, i) {
      if (c[0] === '=') { pre.push(i); c = c.slice(1); }
      if (c[0] === '*') { hot.push(i); c = c.slice(1); }
      c = c.split('|');
      if (c.length === 1) return [c[0]];
      if (c.length !== 3) err('カードの書き方: ' + s.id + ' ' + c.join('|'));
      var a = c[0], head = a.match(/^[¿¡«]*/)[0], tail = a.match(/[.,?!»:]*$/)[0], w = c[1].replace(/^[¿¡]/, ''), up = /^[A-ZÁÉÍÓÚÑ]/.test(bare(a));
      if (up) w = w[0].toUpperCase() + w.slice(1); else if (/^[A-ZÁÉÍÓÚÑ]/.test(w)) err('大文字: ' + s.id + ' ' + w);
      if (/^~/.test(c[2])) { var q = c[2].slice(1).split('/'); if (!WHO[q[0]] || !WHO[q[1]]) err('人称: ' + s.id + ' ' + c[2]); c[2] = bare(a) + ' は ' + WHO[q[0]] + '、' + bare(w) + ' は ' + WHO[q[1]] + ' の形。'; }
      if (seen[w] && seen[w] !== c[2]) err('同じ誤答に理由が2つ: ' + s.id + ' ' + w);
      seen[w] = c[2]; bl.push([bare(a), w, c[2]]);
      return [a, head + w + tail];
    });
    if (s.build.map(function (c) { return c[0]; }).join(' ') !== s.es) err('本文と合わない: ' + s.id + '\n   ' + s.build.map(function (c) { return c[0]; }).join(' ') + '\n   ' + s.es);
    var ws = s.build.map(function (c) { return bare(c[0]).toLowerCase(); });
    bl.forEach(function (b) { if (ws.indexOf(b[1].toLowerCase()) >= 0) err('誤答が文の中にある: ' + s.id + ' ' + b[1]); });
    if (s.build.length - pre.length < 2) err('訳からで置く語が少ない: ' + s.id);
    if (s.build.filter(function (c, i) { return c[1] && pre.indexOf(i) < 0; }).length < 1) err('訳からに誤答がない: ' + s.id);
    if (s.core && !hot.length && s.set !== 'R08') err('必修文に * がない: ' + s.id);   /* R08 はコンマに印を付ける（画面で） */
    X.SENT[s.id] = { id: s.id, es: s.es, ja: s.ja, src: s.src, build: s.build, pre: pre };
    if (hot.length) X.SENT[s.id].hot = hot;
    X.QS.push({ id: pt.id + '.' + s.id, k: 'card', p: pt.id, r: s.core ? 'm' : 'x', s: s.id, bl: bl });
  });
});
Object.keys(S).forEach(function (id) { if (!S[id].build) err('カードがない: ' + id); });

/* コンマだけがちがう文（R08）：訳からで、どちらの文かも選ぶ */
Object.keys(S).forEach(function (a) { Object.keys(S).forEach(function (b) { if (a < b && S[a].es.replace(/,/g, '') === S[b].es.replace(/,/g, '')) { X.SENT[a].tw = b; X.SENT[b].tw = a; } }); });

/* 4セットずつのまとまり */
order.forEach(function (id, i) {
  var x = SET[id], c = id[0], k = order.filter(function (o) { return o[0] === c; }).indexOf(id), n;
  if (k % 4 === 0) {
    var first = id, last = order[i + 3];
    X.LESSONS.push({ n: X.LESSONS.length + 1, c: c, title: COURSE[c] + ' ' + (k / 4 + 1), label: first + '〜' + last, ready: true, sets: [], core: [], all: [] });
  }
  var L = X.LESSONS[X.LESSONS.length - 1]; n = L.n;
  L.sets.push({ id: id, name: id + '　' + x.title, ids: x.core, check: x.check, note: x.note });
  if (NOA[id]) L.sets[L.sets.length - 1].wait = 1;   /* 音声がそろっていない：例文の練習はまだ。判断だけできる */
  L.core = L.core.concat(x.core); L.all = L.all.concat(x.core, x.check);
  x.core.concat(x.check).forEach(function (s) { X.SENT[s].n = n; });
  X.POINTS.filter(function (p) { return p.id === id; })[0].n = n;
  X.SETS.push({ id: id, name: id + '　' + x.title, ids: x.core });
  x.groups.forEach(function (g) { if (g.length > 1) X.PAIRS.push(g); });
});

var seenJ = {};
tsv('judgment.tsv').forEach(function (r) {
  var j = { id: r[0], set: r[1], fam: r[2], mode: r[3], ctx: r[4], stem: r[5], opts: JSON.parse(r[6]), key: r[7], why: r[8] };
  if (r[9] === '1') j.bare = 1;   /* 説明（context・［ ］）がなくても答えが1つに決まる */
  if (seenJ[j.id]) err('判断の id が重なる: ' + j.id); seenJ[j.id] = 1;
  if (!SET[j.set]) err('判断のセットがない: ' + j.id);
  if (j.opts.indexOf(j.key) < 0) err('判断の答えが選択肢にない: ' + j.id);
  if (j.opts.length < 2 || j.opts.length > 4) err('判断の選択肢の数: ' + j.id);
  if ((j.mode === 'interpret') === /#/.test(j.stem)) err('判断の空欄: ' + j.id);
  if (['choose', 'exclude', 'interpret'].indexOf(j.mode) < 0) err('判断の形式: ' + j.id);
  X.J.push(j);
});

if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
fs.writeFileSync(OUT, '/* ¡TRACA! EXTRA（まとめと弱点補強）。traca/materials/EXTRA/ から make.js で作ったもの（手で直さない）。初めて EXTRA を開いたときに読む */\n' +
  '(function (root) {\n  \'use strict\';\n  var D = ' + JSON.stringify(X) + ';\n  if (typeof module !== \'undefined\') module.exports = D;\n  root.TRACA_EXTRA = D;\n})(typeof window !== \'undefined\' ? window : globalThis);\n');
if (Object.keys(NOA).length) console.log('音声がないセット', Object.keys(NOA).join(' '), Object.keys(NOA).reduce(function (n, k) { return n + NOA[k].length; }, 0) + '本');
console.log('OK', X.LESSONS.length + 'まとまり', order.length + 'セット', Object.keys(X.SENT).length + '文', X.J.length + '問', Object.keys(X.AUDIO).length + '本は通常課の音声', (fs.statSync(OUT).size / 1024).toFixed(0) + 'KB');
