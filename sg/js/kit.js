/* ヌケアナの共通部品：絵（文字つきの箱・動かす・はんこ）と、短い問題の台本の組み立て。
 *  SG.kit.add({ …, draw, play:[場面…], q, stem, opt:{ア…エ}, ok, why, pins, memo, askWhy, back }) で、
 *  場面のあとに「本番の問題 → ピン4本 → 思い出す」と「確かめ（復習）」が付く。opt と q は原文のまま（check-sg.js が照らす） */
(function () {
  'use strict';
  var INK = '#1d2333';
  function txt(x, y, s, o) { o = o || {}; return '<text' + (o.id ? ' id="' + o.id + '"' : '') + ' x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || INK) + '">' + s + '</text>'; }
  /* 箱。文字は | で改行。o: id, size, c（文字の色）, r（角）, s（枠の色） */
  function box(x, y, w, h, fill, label, o) {
    o = o || {}; var L = label ? String(label).split('|') : [], z = o.size || 13;
    return '<g' + (o.id ? ' id="' + o.id + '"' : '') + ' data-x="' + x + '" data-y="' + y + '" transform="translate(' + x + ',' + y + ')"' + (o.hide ? ' style="display:none"' : '') + '><rect width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 5 : o.r) + '" fill="' + fill + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="2.5"' : '') + '/>' +
      L.map(function (l, i) { return txt(w / 2, h / 2 + z * .36 + (i - (L.length - 1) / 2) * z * 1.3, l, { size: z, c: o.c }); }).join('') + '</g>';
  }
  function me(P, x, y, k) { return '<g id="me" data-x="' + x + '" data-y="' + y + '" transform="translate(' + x + ',' + y + ')"><g transform="scale(' + (k || 1.2) + ')">' + P.mouse('meIn') + '</g></g>'; }
  function scene(P, label, inner, bg) {
    P.stage.innerHTML = '<svg viewBox="0 0 360 200" role="img" aria-label="' + label + '"><rect width="360" height="200" fill="' + (bg || '#22335a') + '"/>' + inner + '<g id="kStamp"></g></svg>';
    var pos = {};
    var S = {
      q: function (id) { return P.stage.querySelector('#' + id); },
      show: function (id, on) { S.q(id).style.display = on === false ? 'none' : ''; },
      fill: function (id, c) { P.stage.querySelector('#' + id + ' rect').setAttribute('fill', c); },
      text: function (id, t) { P.stage.querySelector('#' + id + ' text').textContent = t; },
      set: function (id, t) { S.q(id).textContent = t; },
      move: async function (id, x, y, ms) {
        var g = S.q(id), a = pos[id] || [+g.getAttribute('data-x'), +g.getAttribute('data-y')]; pos[id] = [x, y];
        await P.tween(ms || 500, function (k) { g.setAttribute('transform', 'translate(' + (a[0] + (x - a[0]) * k) + ',' + (a[1] + (y - a[1]) * k) + ')'); });
      },
      stamp: function (t, ok, x, y) {
        var c = ok ? '#1c8a68' : '#d8412f', w = t ? t.length * 21 + 26 : 0;
        S.q('kStamp').innerHTML = t ? '<g transform="translate(' + (x || 180) + ',' + (y || 100) + ') rotate(-5)"><rect x="' + (-w / 2) + '" y="-23" width="' + w + '" height="42" rx="5" fill="#fff" stroke="' + c + '" stroke-width="4"/><text class="stamp" y="7" font-size="20" text-anchor="middle" fill="' + c + '">' + t + '</text></g>' : '';
        if (t) { if (ok) P.snd.open(); else P.snd.shut(); }
      }
    };
    return S;
  }
  function add(d) {
    function exam(P, next) {
      if (d.paper) P.showPaper();
      return P.ask({ tag: '令和8年度 問' + d.n, exam: true, orig: true, keep: true, cls: d.cls, q: d.q + (d.stem || ''), next: next, o: Object.keys(d.opt).map(function (k) { return { k: k, t: d.opt[k], ok: k === d.ok, why: d.why[k] }; }) });
    }
    SG.add({
      id: d.id, n: d.n, no: '問' + d.n + '　' + d.field, title: d.title, min: d.min || 4, bye: d.bye, paper: d.paper, src: { q: d.q, opt: d.opt, ok: d.ok },
      phases: d.play.concat([async function (P) {
        d.draw(P); await exam(P, 'ピンを上げにいく');
        await P.pins(d.pins.map(function (x) { return { k: x.k, tag: x.tag || '選択肢' + x.k + (x.k === d.ok ? '（正解）' : ''), orig: x.orig || d.opt[x.k], q: x.q, o: x.o }; }));
        return P.recall(d.memo.slice(), '最後に思い出す');
      }]),
      review: async function (P) {
        d.draw(P); var f = await exam(P, '理由を思い出す');
        var s = await P.recall(Object.keys(d.back).map(function (k) { return { q: d.backQ ? d.backQ[k] : '選択肢' + k + '：' + d.opt[k] + '<br>' + d.askWhy, a: d.back[k] }; }).concat(d.memo.slice(0, d.backQ ? 1 : 2)), '理由を思い出す');
        return s + (f.ok ? 0 : 1);
      }
    });
  }
  SG.kit = { txt: txt, box: box, me: me, scene: scene, add: add, INK: INK };
})();
