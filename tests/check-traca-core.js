/* ¡TRACA! の出題と記憶のテスト：node tests/check-traca-core.js（数十日ぶんを自動で回す） */
'use strict';
var D = require('../traca/js/data-l15.js'), make = require('../traca/js/core.js'), A = require('assert');
var DAY = 864e5, t = new Date(2027, 0, 1, 9).getTime();
function run(acc, days, label) {
  var T = t, C = make(D, { load: function () { return null; }, save: function () {} }, function () { return T; }), log = [];
  for (var d = 0; d < days; d++) {
    T = t + d * DAY;
    var pl = C.plan(), st = pl.steps, n = 0, sid = {}, seenX = [];
    while (st.length) {
      var s = st.shift();
      if (s.t === 'probe') {
        var qs = C.choose(s.p, 2, pl.used, function (q) { return q.r === 'x' && q.k !== 'ear'; });
        A.equal(qs.length, 2);
        var ok = qs.every(function (q) { n++; T += 1e4; var g = Math.random() < acc - 0.4; C.answer(q, g, { probe: 1 }); return g; });
        C.learn(s.p, ok);
        if (!ok) st = C.choose(s.p, 3, pl.used, function (q) { return q.r === 'm'; }).map(function (q) { return { t: 'q', q: q }; }).concat(st);
      } else if (s.t === 'mix') {
        s.ps.forEach(function (p) { var m = C.choose(p, 2, pl.used, function (q) { return q.r === 'x'; }); A.equal(m.length, 2, 'まぜる問題が足りない ' + p); st = st.concat(m.map(function (q) { return { t: 'q', q: q }; })); });
      } else {
        A(C.learned(s.q.p), '習っていないツボが出た'); A(!sid[s.q.s], '同じ文が2回 ' + s.q.s); sid[s.q.s] = 1;
        n++; T += 1e4; var r = C.answer(s.q, Math.random() < acc);
        if (r.lv === 3) A(C.today() > C.S.pts[s.q.p].d0, '習った日に「覚えた」になった');
      }
    }
    A(n <= 20, '1回が長すぎる ' + n); log.push(n);
    ['all', 'weak', 'today'].forEach(function (m) { C.playlist(m).forEach(function (x) { A(C.heard().indexOf(x) >= 0); }); });
  }
  console.log(label, '1日の問題数', log.join(' '), '｜覚えた', D.POINTS.filter(function (p) { return C.learned(p.id) && C.S.pts[p.id].lv === 3; }).length + '/8', '｜待ち', C.due().length);
  return C;
}
for (var i = 0; i < 200; i++) { var l = console.log; if (i) console.log = function () {}; run(0.85, 30, '正答85%'); run(0.5, 30, '正答50%'); run(1.4, 30, '全問正解'); console.log = l; }
console.log('OK');
