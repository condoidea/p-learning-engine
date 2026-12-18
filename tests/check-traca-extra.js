/* ¡TRACA! EXTRA の確認：データ（traca/js/data-extra.js）と、使い分け判断の記録・出題（traca/js/judge.js）。  node tests/check-traca-extra.js */
'use strict';
var assert = require('assert'), path = require('path');
var D = require(path.join(__dirname, '../traca/js/data-extra.js')), Judge = require(path.join(__dirname, '../traca/js/judge.js')), Core = require(path.join(__dirname, '../traca/js/core.js'));
var n = 0; function ok(c, m) { assert(c, m); n++; }

/* データ */
ok(Object.keys(D.SENT).length === 400, '例文は400');
ok(D.J.length === 300, '判断は300');
ok(D.LESSONS.length === 10 && D.LESSONS.every(function (L) { return L.sets.length === 4; }), '4セットずつ10のまとまり');
D.J.forEach(function (j) { ok(j.opts.indexOf(j.key) >= 0, '答えが選択肢にある ' + j.id); });
D.SETS.forEach(function (x) { ok(x.ids.length === 5, '必修5 ' + x.id); });
var C = Core(D, { load: function () { return null; }, save: function () {} });
Object.keys(D.SENT).forEach(function (s) {
  [0, 1].forEach(function (full) {
    var c = C.cards(s, full);
    ok(c.hide.length >= 1 && c.cards.length > c.hide.length, 'カードと誤答がある ' + s);
  });
  ok(C.petals(s).length === 1, '文法（セット）が1つ ' + s);
});
ok(C.extra(D.SETS[0].ids, 3).every(function (s) { return D.SENT[s].n === 1 && /C/.test(s); }), 'ディクテーションの確認文は同じセットから');

/* 判断：時計を進めながら */
var t = Date.UTC(2026, 11, 18, 3), S = {}, J = Judge(D, S, function () { return t; }, function () {});
function day(k) { t += k * 864e5; }
var r = J.round('all', 5), T = r.ids.filter(function (id) { return J.J[id].set[0] === 'T'; }).length;
ok(r.ids.length === 5 && (T === 3 || T === 4), '総合5問は T3R2 か T4R1');
var r2 = J.round('all', 5), T2 = r2.ids.filter(function (id) { return J.J[id].set[0] === 'T'; }).length;
ok(T + T2 === 7, '交互になる');
var r3 = J.round('all', 10); ok(r3.ids.filter(function (id) { return J.J[id].set[0] === 'T'; }).length === 7, '10問は T7R3');
ok(new Set(r3.ids).size === 10, '同じ問題を重ねない');
ok(new Set(r3.ids.map(function (id) { return J.J[id].fam; })).size === 10, 'family がかぶらない');
r3.ids.forEach(function (id) { ok(r3.ord[id].slice().sort().join() === J.J[id].opts.slice().sort().join(), '選択肢の並びは同じ中身'); });

var s1 = J.round('T01', 5); ok(s1.ids.every(function (id) { return J.J[id].set === 'T01'; }), 'セットで判断');
var id = s1.ids[0], j = J.J[id], wrong = j.opts.filter(function (o) { return o !== j.key; })[0];
J.answer(id, wrong, 0);
ok(J.answer(id, j.key, 0) === null, '1問に1回だけ');
ok(J.info(id).first === 0 && J.info(id).bad === 1, 'まちがえると弱点');
J.start([id], 'T01', true); J.answer(id, j.key, 0);
ok(J.info(id).first === 0, '再挑戦で初見を上書きしない');
ok(J.info(id).bad === 1, '同じ日の正解では弱点から外れない');
ok(J.round('weak', 5).ids.indexOf(id) >= 0, '弱点から出る');
day(1); J.start([id], 'all'); J.answer(id, j.key, 0); ok(J.info(id).bad === 1, '別の日の正解1回ではまだ弱点');
day(1); J.start([id], 'all'); J.answer(id, j.key, 0); ok(!J.info(id).bad, '別の日に2回正解で外れる');
var id2 = s1.ids[1], j2 = J.J[id2]; J.start([id2], 'T01'); J.answer(id2, j2.key, 1);
ok(J.info(id2).first === 0.5 && J.info(id2).bad && J.info(id2).due === J.today() + 3, '迷って正解は3日後');
ok(J.stat('T01').firstOk >= 1, '迷って正解は初見の正解に数える');
J.unsure(id2, 0); ok(!J.info(id2).bad, '迷ったを外せる');
/* 2台のイベントを足しても重ならない */
var ev = Object.assign({}, S.ev), k0 = Object.keys(ev).length, S2 = { ev: Object.assign({}, ev) }, J2 = Judge(D, S2, function () { return t; }, function () {});
J2.start([s1.ids[2]], 'T01'); J2.answer(s1.ids[2], J.J[s1.ids[2]].key, 0);
S.ev = Object.assign({}, S.ev, S2.ev); J.tally();
ok(Object.keys(S.ev).length === k0 + 1 && J.info(s1.ids[2]).first === 1, 'イベントで合わせる');
console.log('OK', n + '件');
