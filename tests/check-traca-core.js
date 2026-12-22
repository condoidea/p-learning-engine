/* ¡TRACA! の流れと記憶のテスト：node tests/check-traca-core.js（60日ぶんを自動で40回） */
'use strict';
var D = require('../traca/js/lessons.js'), make = require('../traca/js/core.js'), A = require('assert');
var DAY = 864e5, t = new Date(2027, 0, 1, 9).getTime(), S15 = D.LESSONS[14].sets, ALL = D.LESSONS[14].core;   /* 流れは第15課で試す */
function cards(C, s, full) {
  var c = C.cards(s, full), ch = D.SENT[s].build, need = c.hide.map(function (i) { return C.bare(ch[i][0]); }).sort(), words = ch.map(function (x) { return C.bare(x[0]).toLowerCase(); });
  A.deepEqual(c.cards.filter(function (x) { return x.at >= 0; }).map(function (x) { return x.t; }).sort(), need, 'カードが足りない ' + s);
  c.cards.forEach(function (x) { if (x.at < 0) A(words.indexOf(x.t.toLowerCase()) < 0, 'まちがいの語が文にある ' + s + ' ' + x.t); });
  A(c.hide.length <= (full ? 10 : 5) && c.cards.length <= 12 && c.hide.length >= Math.min(2, ch.length), s);
  if (full) A(c.hide.every(function (i) { return D.SENT[s].pre.indexOf(i) < 0; }), '先に置く語がカードに出た ' + s);
  A(c.cards.some(function (x) { return x.at < 0; }), 'まちがいの語がない ' + s);
}
Object.keys(D.SENT).forEach(function (s) { var C = make(D, { load: function () { return null; }, save: function () {} }); for (var i = 0; i < 20; i++) { cards(C, s, true); cards(C, s, false); } });
/* 2・3・4日目まで1日1セットを自分で選んで学習し、毎日復習する人 */
function run(acc, days, label) {
  var T = t, C = make(D, { load: function () { return null; }, save: function () {} }, function () { return T; }), log = [];
  A.equal(C.review('mix').ids.length, 0); A.equal(C.review('weak').ids.length, 0);
  for (var d = 0; d < days; d++) {
    T = t + d * DAY;
    var before = Object.keys(C.S.sn).length, rv = C.review(d % 4 === 3 ? 'weak' : 'mix', d % 2 ? 15 : 0);
    A(rv.ids.length <= 8 && new Set(rv.ids).size === rv.ids.length && rv.due <= rv.ids.length);
    if (d) A(rv.ids.length >= 5, '復習が短すぎる');
    if (d % 4 !== 3) A.equal(rv.due, Math.min(8, C.due().length), '時期の来た文が抜けた');
    rv.ids.forEach(function (s) { A(C.S.sn[s], '学習していない文が復習に出た'); cards(C, s, true); T += 1e4; var r = C.built(s, Math.random() < acc, { test: 1 }); if (r.known) A(C.S.sn[s].lv === 2); });
    rv.extra.forEach(function (s) { A(ALL.indexOf(s) < 0); cards(C, s, false); C.tried(s, Math.random() < acc); A(!C.S.sn[s], '確認用の文が覚える文に入った'); });
    A.equal(Object.keys(C.S.sn).length, before, '復習で新しい文が増えた');
    if (d < 3) { C.visit(15); S15[d].ids.forEach(function (s) { cards(C, s, false); C.built(s, true); cards(C, s, true); C.built(s, true); A.equal(C.S.sn[s].lv, 1, '当日に「覚えた」になった'); }); }
    log.push(rv.ids.length + '(' + rv.due + ')');
    [['mix', 40], ['weak', 12], ['today', 400]].forEach(function (m) { var p = C.playlist(m[0]); A(p.length <= m[1] && new Set(p).size === p.length); p.forEach(function (x) { A(C.S.seen[x]); }); });
  }
  console.log(label, log.join(' '), '｜覚えた', C.known() + '/' + ALL.length, '｜待ち', C.due().length);
}
var l = console.log;
for (var i = 0; i < 40; i++) { if (i) console.log = function () {}; run(0.85, 60, '正答85%'); run(0.5, 60, '正答50%'); run(1.1, 60, '全問正解'); }
console.log = l;

/* 課が2つあるとき：復習はまざる・課でしぼれる・まちがえた文が苦手の先頭に来る・移動中は選んだ課だけ */
(function () {
  var D2 = JSON.parse(JSON.stringify(D)), L = D2.LESSONS[13], T = t;
  D2.LESSONS[14].sets[0].ids.concat(D2.LESSONS[14].sets[1].ids).forEach(function (s) { D2.SENT[s].n = 14; });
  L.ready = true; L.core = D2.LESSONS[14].sets[0].ids.concat(D2.LESSONS[14].sets[1].ids); L.all = L.core; D2.LESSONS[14].core = D2.LESSONS[14].sets[2].ids;
  var C = make(D2, { load: function () { return null; }, save: function () {} }, function () { return T; });
  L.core.concat(D2.LESSONS[14].core).forEach(function (s) { C.built(s, true); });
  T += 3 * DAY; A.equal(C.due().length, 15); A.equal(C.due(14).length, 10); A.equal(C.due(15).length, 5);
  A(C.review('mix', 14).ids.every(function (s) { return D2.SENT[s].n === 14; })); A.equal(C.review('mix', 15).ids.length, 5);
  var mixed = 0; for (var i = 0; i < 30; i++) { var ns = C.review('mix').ids.map(function (s) { return D2.SENT[s].n; }); if (new Set(ns).size > 1) mixed++; }
  A(mixed > 20, '課がまざらない ' + mixed);
  var ng = D2.LESSONS[14].sets[2].ids[1]; C.built(ng, false, { test: 1 }); C.built(ng, false, { test: 1 });
  A(C.review('weak').ids.indexOf(ng) >= 0); A.equal(C.playlist('weak')[0], ng);
  /* 「あとで復習」：確認用の文も、次の復習に1度だけ出る */
  var x = C.extra(L.core, 1)[0]; C.S.save[x] = 1; A(C.review('mix').ids.indexOf(x) >= 0); C.tried(x, true); A(C.review('mix').ids.indexOf(x) < 0);
})();
console.log('OK');

/* 今日、聞く・シャドウイングでふれた文は「今日の文」になる（訳から置けても、日をあけた復習に数えない判定に使う） */
(function () {
  var st = null, C = make(D, { load: function () { return st; }, save: function (x) { st = JSON.parse(JSON.stringify(x)); } }, function () { return Date.UTC(2026, 0, 5, 3); });
  C.met(S15[0].ids);
  A.equal(C.S.seen[S15[0].ids[0]], C.today()); A.equal(Object.keys(C.S.sn).length, 0); A.equal(C.known(), 0);
})();

(function () {
  var T = t, C = make(D, { load: function () {}, save: function () {} }, function () { return T; });
  Object.keys(D.SENT).forEach(function (s) {
    var v = C.cards(s, true);
    if (v.alternative) {
      A.deepStrictEqual(v.alternative.slice().sort(), v.hide.slice().sort(), s);
      A(!C.cards(s, false).alternative);
    }
    v.cards.filter(function (c) { return c.at < 0; }).forEach(function (c) {
      A.equal(c.t, C.bare(D.SENT[s].build[c.target][1]));
    });
  });
  A.deepStrictEqual(C.cards('13t07', true).alternative, [2, 1]);
  var x = ALL[0], y = ALL[1];
  C.built(x, true); C.built(y, false); T += 3 * DAY;
  A.equal(C.due()[0], y);
  C.met([y]); A.equal(C.due()[0], x);
  var before = C.S.sn[y].s;
  C.built(y, true, { test: 1 });
  A.equal(C.S.sn[y].s, before); A.equal(C.known(), 0); A(!C.due().includes(y));
  T += DAY; A(C.due().includes(y)); A(C.built(y, true, { test: 1 }).known);
})();

/* やった練習の記録：まとめて全部と各セットは、たがいに反映する */
(function () {
  var C = make(D, { load: function () {}, save: function () {} });
  A.equal(C.part(3), 0); C.tick(3, 0, 0); A.equal(C.did(3, 0), 1); A.equal(C.did(3, 1), 0); A.equal(C.did(3, 3), 0); A.equal(C.part(3), 1 / 12);
  C.tick(3, 1, 0); C.tick(3, 2, 0); A.equal(C.did(3, 3), 1);
  C.tick(3, 3, 1); A.equal(C.did(3, 1), 3); A.equal(C.part(3), 0.5);
  C.tick(3, 3, 2); C.tick(3, 3, 3); A.equal(C.part(3), 1); A.equal(C.part(4), 0);
})();

/* 要のカード（focus.js）：誤答が3枚以上ある文にはかならず印がある。要の誤答がかならず出る（3つ以上なら2枚とも要のもの） */
(function () {
  var F = require('../traca/js/focus.js'), X = require('../traca/js/data-extra.js');
  Object.keys(F).forEach(function (s) { A(D.SENT[s], '文がない ' + s); });
  function check(D, marked) {
    var C = make(D, { load: function () {}, save: function () {} });
    Object.keys(D.SENT).forEach(function (s) {
      var b = D.SENT[s].build, words = b.map(function (c) { return C.bare(c[0]).toLowerCase(); }), pre = D.SENT[s].pre || [];
      function use(i) { return b[i][1] && words.indexOf(C.bare(b[i][1]).toLowerCase()) < 0; }
      var all = b.map(function (_, i) { return i; }).filter(use), foc = C.focus(s);
      if (marked && all.length > 2) A(foc.length, '要の印がない ' + s);
      if (marked) foc.forEach(function (i) { A(use(i), '要のカードの誤答が使えない ' + s); });
      [0, 1].forEach(function (full) {
        var can = foc.filter(function (i) { return use(i) && !(full && pre.indexOf(i) >= 0); });
        for (var k = 0; k < 20; k++) {
          var v = C.cards(s, full), ng = v.cards.filter(function (c) { return c.at < 0; }), hit = ng.filter(function (c) { return can.indexOf(c.target) >= 0; }).length;
          A.equal(hit, Math.min(can.length, ng.length), '要の誤答が出ない ' + s);
        }
      });
    });
  }
  check(D, true); check(X, false);
  console.log('OK 要のカード', Object.keys(F).length + '文');
})();
