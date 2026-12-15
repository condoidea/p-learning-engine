/* L01〜L14.json の内容を、sentences.tsv（西語・和訳・カード）・sets.tsv（メモ1・2）・tts.tsv に書き戻す
 *  node traca/materials/L01-14/sync.js [--check]（--check は書かずに、ちがう行だけ出す） */
'use strict';
var fs = require('fs'), path = require('path'), CHECK = process.argv.indexOf('--check') >= 0, diff = 0;
var J = {}, S = {};
for (var n = 1; n <= 14; n++) { J[n] = JSON.parse(fs.readFileSync(path.join(__dirname, 'L' + String(n).padStart(2, '0') + '.json'), 'utf8')); Object.assign(S, J[n].SENT); }
function card(s) { return s.build.map(function (c, i) { return (s.pre.indexOf(i) >= 0 ? '=' : '') + c.join('|'); }).join(' / '); }
function rw(file, fn) {
  var p = path.join(__dirname, file), raw = fs.readFileSync(p, 'utf8'), nl = raw.indexOf('\r\n') >= 0 ? '\r\n' : '\n', end = /\r?\n$/.test(raw);
  var rows = raw.replace(/\r?\n$/, '').split(/\r?\n/), out = rows.map(function (l, i) { var c = l.split('\t'), d = fn(c, i); var t = d ? d.join('\t') : l; if (t !== l) { diff++; console.log(file, '\n  - ' + l + '\n  + ' + t); } return t; });
  if (!CHECK) fs.writeFileSync(p, out.join(nl) + (end ? nl : ''));
}
rw('sentences.tsv', function (c, i) { if (!i) return null; var s = S[c[0]]; c[6] = s.es; c[7] = s.ja; c[10] = card(s); return c; });
rw('tts.tsv', function (c) { return [c[0], S[c[0]].es]; });
rw('sets.tsv', function (c, i) { if (!i) return null; var p = J[+c[0]].POINTS[+c[1] - 1]; c[4] = p.note[0]; c[5] = p.note[1]; return c; });
console.log(CHECK ? 'ちがう行 ' + diff : '書き戻し ' + diff + ' 行');
