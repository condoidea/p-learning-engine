/* ¡TRACA! の通しテスト（ブラウザのコンソールで。traca.html?e2e を開いて貼る）
 *  E2E.run(0.85) … 1回分を最後まで。戻り値に画面の問題（はみ出し・重なり・文の箱のずれ）がたまる。TR.day(n) で日付を進める */
window.E2E = (function () {
  'use strict';
  var bad = [], seen = {}, $ = function (i) { return document.getElementById(i); };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function ops() { return [].slice.call(document.querySelectorAll('#deck .op')); }
  function q() {           /* いま出ている問題を、画面の文字から見つける */
    var t = ops().map(function (b) { return b.textContent; }), ja = $('ja').textContent, ask = $('ask').textContent;
    for (var i = 0; i < TRACA.QS.length; i++) {
      var x = TRACA.QS[i], ls = x.k === 'two' ? x.bl.map(function (b) { return [b[0], b[1]]; }) : [x.opts.map(function (o) { return o[0]; })];
      if (x.k === 'ear' ? ask.indexOf(x.q) < 0 : TRACA.SENT[x.s].ja !== ja) continue;
      for (var j = 0; j < ls.length; j++) if (ls[j].length === t.length && ls[j].every(function (o) { return t.indexOf(o) >= 0; })) return { q: x, right: ops()[t.indexOf(ls[j][0])] };
    }
    return null;
  }
  function look(tag) {
    var W = innerWidth, H = innerHeight;
    ['ask', 'ja', 'es', 'deck'].forEach(function (id, i, a) {
      var e = $(id), r = e.getBoundingClientRect();
      if (r.right > W + 1 || r.bottom > H + 1) bad.push(tag + ' はみ出し ' + id + ' ' + Math.round(r.bottom) + '/' + H);
      if (e.scrollWidth > e.clientWidth + 1) bad.push(tag + ' 横あふれ ' + id);
      if (id === 'es' && e.scrollHeight > e.clientHeight + 1) bad.push(tag + ' 縦あふれ es');
      if (i && $(a[i - 1]).getBoundingClientRect().bottom > r.top + 1) bad.push(tag + ' 重なり ' + id);
    });
    var actions = $('actions').getBoundingClientRect();
    if (actions.bottom > H + 1) bad.push(tag + ' 進むボタンのはみ出し');
    ops().forEach(function (b) {
      if (b.getBoundingClientRect().bottom > actions.top - 8) bad.push(tag + ' 進むボタンと選択肢の間隔不足');
      if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) bad.push(tag + ' 選択肢あふれ ' + b.textContent); });
    var w = document.querySelector('.why'); if (w && w.scrollHeight > w.clientHeight + 2) bad.push(tag + ' 理由が入りきらない ' + w.textContent);
  }
  return {
    bad: bad, seen: seen, q: q,
    run: async function (acc, ms) {
      var n = 0, fever = 0, t0 = Date.now(), top = {};
      if ($('home').hidden) TR.home();
      $('go').click();
      while ($('done').hidden && Date.now() - t0 < (ms || 25000)) {
        if (!$('note').hidden) { $('nn').click(); await wait(30); continue; }
        if ($('nx')) { look('誤答'); $('nx').click(); await wait(30); continue; }
        if (document.body.classList.contains('fever')) fever = 1;
        var k = TR.R && TR.R.tk, o = !document.querySelector('#deck .op.ok, #deck .op.ng') && q();
        if (!o) { if ($('advance')) $('advance').click(); await wait(40); continue; }
        look(o.q.id); var y = $('es').getBoundingClientRect().top; top[Math.round(y)] = 1;
        seen[o.q.id] = (seen[o.q.id] || 0) + 1; n++;
        (Math.random() < acc ? o.right : ops().filter(function (b) { return b !== o.right; })[0]).click();
        await wait(o.q.k === 'two' ? 30 : 480);
        if (document.querySelector('#deck .op.ok')) look(o.q.id + ' 正解後');
      }
      return { done: !$('done').hidden, n: n, fever: fever, sec: Math.round((Date.now() - t0) / 1000), tops: Object.keys(top), bad: bad.slice(0, 20), badN: bad.length, seen: Object.keys(seen).length, lv: TRACA.POINTS.map(function (p) { return (TR.C.S.pts[p.id] || {}).lv || 0; }).join('') };
    }
  };
})();
