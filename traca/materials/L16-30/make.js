/* ¡TRACA! 第16〜30課：sentences.tsv（本文・和訳）・sets.tsv（場面とセット）・gloss.tsv（その文だけの語の意味）・pairs.tsv（続けて流す文）・cards-*.txt（カード・誤答の理由・文法メモ）から
 *  traca/js/data-l16.js〜data-l30.js を作る。  node traca/materials/L16-30/make.js
 *  教材を直すときは上の4つを直して、これを実行する。data-lN.js を手で直さない。
 *
 *  cards-*.txt の書き方：@課 題／#セット 文法の名前／- メモ／+ 表の題 || 見出し | 中身 || …
 *    文は「id カード / カード / …」。カードは「正しい語|まぜる語|理由」（まぜる語はなくてよい）。頭の = は「訳から」で先に置く語。
 *    理由の ~él/yo は「X は él・ella・usted、Y は yo の形。」になる。まぜる語の記号（¿ . , など）は正しい語に合わせて付く */
'use strict';
var fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '../../js'), errs = [];
function tsv(f) { return fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '').trim().split('\n').slice(1).map(function (l) { return l.split('\t'); }); }
function err(m) { errs.push(m); }
function bare(t) { return t.replace(/[.,?!¿¡«»:]/g, ''); }
var WHO = { yo: 'yo', 'tú': 'tú', 'él': 'él・ella・usted', nos: 'nosotros', vos: 'vosotros', ellos: 'ellos・ustedes' };
var COL = ['#55e3ce', '#ffbd61', '#ef9bba'], ICO = ['✦', '✧', '✺'];
var S = {}, L = {}, cur, pt;
tsv('sentences.tsv').forEach(function (r) { S[r[0]] = { id: r[0], n: +r[1], set: +r[2], core: r[3] === '必修', es: r[6], ja: r[7], src: r[8] }; });
fs.readdirSync(__dirname).filter(function (f) { return /^cards-.*\.txt$/.test(f); }).sort().forEach(function (f) {
  fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '').split('\n').forEach(function (l) {
    if (!l.trim()) return;
    var m;
    if ((m = l.match(/^@(\d+) (.+)/))) { cur = L[m[1]] = { lesson: +m[1], title: m[2], POINTS: [], SENT: {}, QS: [], PAIRS: [], SETS: [] }; return; }
    if ((m = l.match(/^#(\d) (.+)/))) { pt = { id: 'L' + cur.lesson + 'p' + m[1], name: m[2], see: [], ex: [], note: [], col: COL[m[1] - 1], ico: ICO[m[1] - 1] }; cur.POINTS.push(pt); return; }
    if (l.slice(0, 2) === '- ') { pt.note.push(l.slice(2)); return; }
    if (l.slice(0, 2) === '+ ') { var p = l.slice(2).split(' || '); pt.note.push({ t: [p[0], p.slice(1).map(function (c) { return c.split(' | '); })] }); return; }
    if (!(m = l.match(/^(\d\d[bt]\d\d) (.+)/))) return err('読めない行: ' + l);
    var s = S[m[1]], pre = [], bl = [], seen = {};
    if (!s) return err('教材表にない: ' + m[1]);
    if (s.n !== cur.lesson || 'L' + s.n + 'p' + s.set !== pt.id) err('課・セットがちがう: ' + s.id);
    s.build = m[2].split(' / ').map(function (c, i) {
      if (c[0] === '=') { pre.push(i); c = c.slice(1); }
      c = c.split('|');
      if (c.length === 1) return [c[0]];
      if (c.length !== 3) err('カードの書き方: ' + s.id + ' ' + c.join('|'));
      var a = c[0], head = a.match(/^[¿¡«]*/)[0], tail = a.match(/[.,?!»:]*$/)[0], w = c[1], up = /^[A-ZÁÉÍÓÚÑ]/.test(bare(a));
      if (up) w = w[0].toUpperCase() + w.slice(1); else if (/^[A-ZÁÉÍÓÚÑ]/.test(w)) err('大文字: ' + s.id + ' ' + w);
      if (/^~/.test(c[2])) { var q = c[2].slice(1).split('/'); if (!WHO[q[0]] || !WHO[q[1]]) err('人称: ' + s.id + ' ' + c[2]); c[2] = bare(a) + ' は ' + WHO[q[0]] + '、' + bare(w) + ' は ' + WHO[q[1]] + ' の形。'; }
      if (seen[w] && seen[w] !== c[2]) err('同じ誤答に理由が2つ: ' + s.id + ' ' + w);
      seen[w] = c[2]; bl.push([bare(a), w, c[2]]);
      return [a, head + w + tail];
    });
    s.pre = pre;
    if (s.build.map(function (c) { return c[0]; }).join(' ') !== s.es) err('本文と合わない: ' + s.id + '\n   ' + s.build.map(function (c) { return c[0]; }).join(' ') + '\n   ' + s.es);
    var ws = s.build.map(function (c) { return bare(c[0]).toLowerCase(); });
    bl.forEach(function (b) { if (ws.indexOf(b[1].toLowerCase()) >= 0) err('誤答が文の中にある: ' + s.id + ' ' + b[1]); });
    if (s.build.length - pre.length < 2) err('訳からで置く語が少ない: ' + s.id);
    if (s.build.filter(function (c, i) { return c[1] && pre.indexOf(i) < 0; }).length < 1) err('訳からに誤答がない: ' + s.id);
    cur.SENT[s.id] = { id: s.id, es: s.es, ja: s.ja, src: s.src, build: s.build, pre: pre };
    cur.QS.push({ id: pt.id + '.' + s.id, k: 'card', p: pt.id, r: s.core ? 'm' : 'x', s: s.id, bl: bl });
  });
});
Object.keys(S).forEach(function (id) { if (!S[id].build) err('カードがない: ' + id); });
tsv('sets.tsv').forEach(function (r) {
  var D = L[r[0]], p = D.POINTS[r[1] - 1], ids = r[6].split(' ');
  D.SETS.push({ name: r[2], ids: ids }); p.see = ids.slice(0, 2); p.ex = ids.slice(2); p.short = S[ids[0]].es;
});
tsv('pairs.tsv').forEach(function (r) {
  var ids = r[2].split(' '), D = L[r[0]]; D.PAIRS.push(ids);
  /* 問いと答えの組：答えだけが出るとき、問いを添える（短い答えだけ。長い文は、それだけで分かる） */
  if (ids.length === 2 && /\?$/.test(S[ids[0]].es) && S[ids[1]].es.indexOf('?') < 0 && S[ids[1]].es.length <= 50 && !(S[ids[0]].es.length > 38 && S[ids[1]].ja.length > 20)) D.SENT[ids[1]].q = ids[0];
});
/* 同じつづりでも、その文では意味がちがう語：id・語・見出し・意味 */
tsv('gloss.tsv').forEach(function (r) {
  var s = S[r[0]] && L[S[r[0]].n].SENT[r[0]], ws = s ? s.es.toLowerCase().match(/[a-záéíóúüñ]+/g) : [];
  if (ws.indexOf(r[1]) < 0) return err('意味の指定が文と合わない: ' + r.join(' '));
  (s.gl = s.gl || {})[r[1]] = [r[2], r[3]];
});
tsv('sources.tsv').forEach(function (r) { if (/intro$/.test(r[1])) L[r[1].slice(0, 2)].intro = { id: r[1], es: r[5], ja: r[6] }; });
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
Object.keys(L).forEach(function (n) {
  fs.writeFileSync(path.join(OUT, 'data-l' + n + '.js'), '/* ¡TRACA! 第' + n + '課：' + L[n].title + '。traca/materials/L16-30/ から make.js で作ったもの（手で直さない） */\n' +
    '(function (root) {\n  \'use strict\';\n  var D = ' + JSON.stringify(L[n]) + ';\n  if (typeof module !== \'undefined\') module.exports = D;\n  (root.TRACA_LESSONS = root.TRACA_LESSONS || {})[' + n + '] = D;\n})(typeof window !== \'undefined\' ? window : globalThis);\n');
});
console.log('OK', Object.keys(L).length + '課', Object.keys(S).length + '文');
