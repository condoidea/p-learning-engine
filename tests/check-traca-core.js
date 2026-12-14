/* ¡TRACA! の流れと記憶のテスト：node tests/check-traca-core.js（60日ぶんを自動で40回） */
'use strict';
var D = require('../traca/js/build-l15.js'), make = require('../traca/js/core.js'), A = require('assert');
var DAY = 864e5, t = new Date(2027, 0, 1, 9).getTime(), ALL = [].concat.apply([], D.SETS.map(function (x) { return x.ids; }));
function cards(C, s, full) {
  var c = C.cards(s, full), ch = D.SENT[s].build, need = c.hide.map(function (i) { return C.bare(ch[i][0]); }).sort(), words = ch.map(function (x) { return C.bare(x[0]).toLowerCase(); });
  A.deepEqual(c.cards.filter(function (x) { return x.at >= 0; }).map(function (x) { return x.t; }).sort(), need, 'カードが足りない ' + s);
  c.cards.forEach(function (x) { if (x.at < 0) A(words.indexOf(x.t.toLowerCase()) < 0, 'まちがいの語が文にある ' + s + ' ' + x.t); });
  A(c.hide.length <= (full ? 10 : 5) && c.cards.length <= 12 && c.hide.length >= Math.min(2, ch.length), s);
  A(c.cards.some(function (x) { return x.at < 0; }), 'まちがいの語がない ' + s);
}
function run(acc, days, label) {
  var T = t, C = make(D, { load: function () { return null; }, save: function () {} }, function () { return T; }), log = [];
  for (var d = 0; d < days; d++) {
    T = t + d * DAY;
    var pl = C.plan();
    A(pl.review.length <= 8); A(pl.extra >= 3); A(pl.review.length + (pl.set ? pl.set.ids.length : 0) >= 5, '1回が短すぎる');
    pl.review.forEach(function (s) { cards(C, s, true); T += 1e4; var r = C.built(s, Math.random() < acc, { test: 1 }); if (r.known) A(C.S.sn[s].lv === 2); });
    if (pl.set) pl.set.ids.forEach(function (s) { var was = (C.S.sn[s] || {}).lv; cards(C, s, false); C.built(s, true); cards(C, s, true); C.built(s, true); if (was !== 2) A.equal(C.S.sn[s].lv, 1, '当日に「覚えた」になった'); });
    var ex = C.extra(pl.review.concat(pl.set ? pl.set.ids : []), 3); A.equal(new Set(ex).size, 3); ex.forEach(function (s) { A(ALL.indexOf(s) < 0); cards(C, s, false); C.tried(s, Math.random() < acc); A(!C.S.sn[s], '確認用の文が覚える文に入った'); });
    log.push(pl.review.length + (pl.set ? '+' + pl.set.ids.length : ''));
    ['all', 'weak', 'today'].forEach(function (m) { C.playlist(m).forEach(function (x) { A(C.heard().indexOf(x) >= 0); }); });
  }
  console.log(label, log.join(' '), '｜覚えた', C.known() + '/' + ALL.length, '｜待ち', C.due().length);
}
var l = console.log;
for (var i = 0; i < 40; i++) { if (i) console.log = function () {}; run(0.85, 60, '正答85%'); run(0.5, 60, '正答50%'); run(1.1, 60, '全問正解'); }
console.log = l; console.log('OK');

/* 今日、聞く・シャドウイングでふれた文は「今日の文」になる（訳から置けても、日をあけた復習に数えない判定に使う） */
(function () {
  var st = null, C = make(D, { load: function () { return st; }, save: function (x) { st = JSON.parse(JSON.stringify(x)); } }, function () { return Date.UTC(2026, 0, 5, 3); });
  C.met(D.SETS[0].ids);
  A.equal(C.S.seen[D.SETS[0].ids[0]], C.today()); A.equal(Object.keys(C.S.sn).length, 0); A.equal(C.known(), 0);
})();
