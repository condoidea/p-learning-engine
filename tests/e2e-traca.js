/* ¡TRACA! の通しテスト（ブラウザのコンソールで。traca.html?sandbox を開いて貼る）
 *  await E2E.run(0.85, 0) … 第15課の0番のセットを「通して学習」で最後まで。await E2E.review(0.85, 'mix'|'weak') … 復習を最後まで
 *  await E2E.ride() … 移動中：勝手に鳴らないか・流れる文の一覧・切り替え
 *  bad に画面の問題（はみ出し・重なり・あふれ・箱のずれ）がたまる。TR.day(n) で日付を進める。E2E.fits() … 全部の文のカードが画面に入るか */
window.E2E = (function () {
  'use strict';
  var bad = [], $ = function (i) { return document.getElementById(i); };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function all(s) { return [].slice.call(document.querySelectorAll(s)); }
  function note(t) { if (bad.indexOf(t) < 0) bad.push(t); }
  function now() { var ja = $('ja').textContent; return Object.keys(TRACA.SENT).filter(function (k) { return TRACA.SENT[k].ja === ja; })[0]; }
  function bare(t) { return t.replace(/[.,?!¿¡]/g, ''); }
  function look(tag) {
    ['ask', 'ja', 'es', 'deck', 'actions'].forEach(function (id, i, a) {
      var e = $(id), r = e.getBoundingClientRect();
      if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) note(tag + ' はみ出し ' + id + ' ' + Math.round(r.bottom) + '/' + innerHeight);
      if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) note(tag + ' あふれ ' + id + ' ' + e.scrollHeight + '/' + e.clientHeight);
      if (i && $(a[i - 1]).getBoundingClientRect().bottom > r.top + 1) note(tag + ' 重なり ' + id);
    });
  }
  function tap(b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isPrimary: true })); }
  /* いまの文を置く。acc＝1枚ごとの正答率。戻り値：かかった枚数 */
  async function place(acc, gap) {
    var id = now(), ch = TRACA.SENT[id].build, tops = [], y = $('deck').getBoundingClientRect().top, k = 0;
    look(id);
    while (document.querySelector('.ck.now')) {
      var i = all('.ck').indexOf(document.querySelector('.ck.now')), t = bare(ch[i][0]), ops = all('#deck .op:not(.gone):not(.ng)');
      var good = ops.filter(function (b) { return b.textContent === t; })[0], ng = ops.filter(function (b) { return ch.every(function (c) { return bare(c[0]) !== b.textContent; }); })[0];
      if (!good) { note(id + ' 正しいカードがない ' + t); return; }
      if (ng && Math.random() > acc) { tap(ng); look(id + ' 誤答'); await wait(30); }
      tap(good); k++; await wait(gap || 30);
      if (Math.abs($('deck').getBoundingClientRect().top - y) > 1) note(id + ' カードの位置がずれた');
    }
    return k;
  }
  async function go(acc, ms) {
    var t0 = Date.now(), n = 0, cards = 0, seq = [];
    await wait(60);
    while ($('done').hidden && Date.now() - t0 < (ms || 28000)) {
      if (!$('learn').hidden) { seq.push('聞く'); $('lGo').click(); await wait(200); continue; }
      if (!$('voice').hidden) { seq.push('シャドウイング'); await wait(300); $('vGo').click(); await wait(60); continue; }
      if ($('said')) { look(now() + ' 正解後'); $('said').click(); await wait(40); continue; }
      if (document.querySelector('.ck.now')) { var a = $('ask').querySelector('b').textContent; if (seq[seq.length - 1] !== a) seq.push(a); cards += await place(acc); n++; }
      await wait(60);
    }
    return { done: !$('done').hidden, n: n, cards: cards, sec: Math.round((Date.now() - t0) / 1000), seq: seq.join('→'), known: TR.C.known(), sn: Object.keys(TR.C.S.sn).length, bad: bad };
  }
  return {
    /* 全部の文を、5語・全部の語の両方で出して、はみ出しを調べる */
    fits: async function () {
      var ids = Object.keys(TRACA.SENT), n = 0;
      for (var i = 0; i < ids.length; i++) for (var full = 0; full < 2; full++) {
        TR.cards([{ s: ids[i], full: full, ear: full ? 0 : 1 }]); await wait(15); look(ids[i] + (full ? ' 全部' : ' 5語')); n++;
        while (document.querySelector('.ck.now')) { var t = bare(TRACA.SENT[ids[i]].build[all('.ck').indexOf(document.querySelector('.ck.now'))][0]); var ng = all('#deck .op:not(.gone):not(.ng)').filter(function (b) { return TRACA.SENT[ids[i]].build.every(function (c) { return bare(c[0]) !== b.textContent; }); })[0]; if (ng) { tap(ng); look(ids[i] + ' 理由'); } tap(all('#deck .op:not(.gone):not(.ng)').filter(function (b) { return b.textContent === t; })[0]); }
        await wait(375); look(ids[i] + ' 正解後');
      }
      return { n: n, bad: bad };
    },
    bad: bad, place: place, look: look, now: now,
    run: function (acc, set, ms) { TR.lesson(15); all('#lesson .sets button')[set || 0].click(); document.querySelector('#lesson [data-w=all]').click(); return go(acc, ms); },
    review: function (acc, mode, ms) { TR.rev(); document.querySelector('#vMode [data-m=' + mode + ']').click(); $('vStart').click(); return go(acc, ms); },
    ride: async function () {
      var out = [];
      function st() { return $('rPlay').textContent.indexOf('一時停止') >= 0; }
      async function ready() { for (var i = 0; i < 200 && $('rPlay').disabled; i++) await wait(50); await wait(250); if (st()) note('勝手に再生した'); out.push($('rSt').textContent + ' 一覧' + all('.rw').length); if ($('rList').getBoundingClientRect().height < 120) note('一覧がせまい'); if (document.querySelector('#ride .foot').getBoundingClientRect().bottom > innerHeight + 1) note('移動中のはみ出し'); }
      TR.ride({ from: 'lesson', what: 'core', rep: 2 }); await ready();
      document.querySelector('#rWhat [data-m=all]').click(); await ready();
      for (var m of ['mix', 'weak', 'today']) { document.querySelector('#rFrom [data-m=review]').click(); if (m !== 'mix') document.querySelector('#rMode [data-m=' + m + ']').click(); await ready(); }
      /* 文をタップすると、その文から流れ、一覧もそこへ動く */
      TR.ride({ from: 'lesson', what: 'all' }); await ready(); all('.rw')[30].click(); await wait(1800);
      var a = document.querySelector('.rw.on').getBoundingClientRect(), l = $('rList').getBoundingClientRect();
      if (!st() || document.querySelector('.rw.on').dataset.i !== '30') note('タップした文が流れない'); if (a.top < l.top || a.bottom > l.bottom) note('流れている文が一覧に見えない');
      document.querySelector('#rFrom [data-m=review]').click(); await ready();
      return { out: out, bad: bad };
    }
  };
})();
