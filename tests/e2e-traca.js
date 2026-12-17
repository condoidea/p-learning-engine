/* ¡TRACA! の通しテスト（ブラウザのコンソールで。traca.html?sandbox を開いて貼る）
 *  await E2E.run(0.85, 0) … 第15課の0番のセットを、1 聞く から順に最後まで（4つ目の引数で課を変える：E2E.run(0.85, 0, 60000, 30)）。await E2E.review(0.85, 'mix'|'weak') … 復習を最後まで
 *  await E2E.deck() … 再生盤：勝手に鳴らないか・1文のくり返し・全体・2回ずつ・速さ・文間・途中からの再開（本当に鳴らすので約40秒。await せずに結果を E2E.out で見る）
 *  await E2E.pick() … 移動中：文の付け外し。E2E.many() … 30課ある状態にする（見た目の確認用。再読み込みでもどる）
 *  bad に画面の問題（はみ出し・重なり・あふれ・箱のずれ）がたまる。TR.day(n) で日付を進める。E2E.fits() … 全部の文のカードが画面に入るか */
window.E2E = (function () {
  'use strict';
  var bad = [], $ = function (i) { return document.getElementById(i); };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function all(s) { return [].slice.call(document.querySelectorAll(s)); }
  function note(t) { if (bad.indexOf(t) < 0) bad.push(t); }
  function now() { var q = $('ja').querySelector('small'), ja = $('ja').textContent.slice(q ? q.textContent.length : 0); return Object.keys(TRACA.SENT).filter(function (k) { return TRACA.SENT[k].ja === ja; })[0]; }
  function bare(t) { return t.replace(/[.,?!¿¡«»:]/g, ''); }
  function look(tag) {
    ['ask', 'ja', 'es', 'deck', 'actions', 'pbar'].forEach(function (id, i, a) {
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
  /* 1画面におさめる画面：中身が下からはみ出さない・一覧に3行ぶんの高さがある */
  function look2(id) {
    var e = $(id), kids = [].slice.call(e.children), b = kids[kids.length - 1].getBoundingClientRect(), t = $('tabs').hidden ? innerHeight : $('tabs').getBoundingClientRect().top, l = e.querySelector('.lines');
    if (b.bottom > t + 1) note(id + ' はみ出し ' + Math.round(b.bottom) + '/' + Math.round(t));
    if (l && l.clientHeight < 150) note(id + ' 一覧がせまい ' + l.clientHeight);
    all('#' + id + ' button').forEach(function (x) { var q = x.getBoundingClientRect(); if (q.width && q.height < 40) note(id + ' 小さいボタン ' + x.textContent); if (x.scrollWidth > x.clientWidth + 1 && !x.querySelector('span')) note(id + ' 文字があふれる ' + x.textContent); });
  }
  async function go(acc, ms) {
    var t0 = Date.now(), n = 0, cards = 0, seq = [];
    await wait(60);
    while (($('done').hidden || $('hm').textContent.indexOf('つぎ') === 0) && Date.now() - t0 < (ms || 28000)) {
      if (!$('done').hidden) { $('hm').click(); await wait(60); continue; }
      if (!$('learn').hidden) { seq.push('聞く'); look2('learn'); $('go2').click(); await wait(200); continue; }
      if (!$('voice').hidden) { seq.push('シャドウイング'); await wait(300); look2('voice'); $('go2').click(); await wait(60); continue; }
      if ($('said')) { look(now() + ' 正解後'); $('said').click(); await wait(40); continue; }
      if (document.querySelector('.ck.now')) { var a = $('ask').querySelector('b').textContent; if (seq[seq.length - 1] !== a) seq.push(a); cards += await place(acc); n++; }
      await wait(60);
    }
    return { done: !$('done').hidden, n: n, cards: cards, sec: Math.round((Date.now() - t0) / 1000), seq: seq.join('→'), known: TR.C.known(), sn: Object.keys(TR.C.S.sn).length, bad: bad };
  }
  return {
    /* 全部の文を、5語・全部の語の両方で出して、はみ出しを調べる */
    fits: async function (re) {   /* re＝調べる文の id（例 /^(1[6-9]|2|3)/） */
      var ids = Object.keys(TRACA.SENT).filter(function (k) { return !re || re.test(k); }), n = 0;
      for (var i = 0; i < ids.length; i++) for (var full = 0; full < 2; full++) {
        TR.cards([{ s: ids[i], full: full, ear: full ? 0 : 1 }]); await wait(15); look(ids[i] + (full ? ' 全部' : ' 5語')); n++;
        while (document.querySelector('.ck.now')) { var t = bare(TRACA.SENT[ids[i]].build[all('.ck').indexOf(document.querySelector('.ck.now'))][0]); var ng = all('#deck .op:not(.gone):not(.ng)').filter(function (b) { return TRACA.SENT[ids[i]].build.every(function (c) { return bare(c[0]) !== b.textContent; }); })[0]; if (ng) { tap(ng); look(ids[i] + ' 理由'); } tap(all('#deck .op:not(.gone):not(.ng)').filter(function (b) { return b.textContent === t; })[0]); }
        await wait(375); look(ids[i] + ' 正解後');
      }
      return { n: n, bad: bad };
    },
    bad: bad, place: place, look: look, now: now,
    run: function (acc, set, ms, n) { TR.lesson(n || 15); look2('lesson'); all('#lesson .pick button')[set || 0].click(); document.querySelector('#lesson [data-w=learn]').click(); return go(acc, ms); },
    review: function (acc, mode, ms) { TR.rev(); look2('rev'); document.querySelector('#vMode [data-m=' + mode + ']').click(); $('vStart').click(); return go(acc, ms); },
    look2: look2, out: [],
    deck: async function () {
      var out = this.out, hits = [];
      function cur() { return all('#rList .ln').indexOf(document.querySelector('#rList .on')); }
      function on() { return $('dPlay').getAttribute('aria-label') === '止める'; }
      function loop(k) { document.querySelector('#dLoop [data-l=' + k + ']').click(); }
      async function ready() { for (var i = 0; i < 100 && $('dPlay').disabled; i++) await wait(50); }
      TR.C.S.set.mix = { src: 'pick', ids: TRACA.LESSONS[14].core.slice() }; TR.C.S.set.speed = 1; TR.C.S.set.gap = 0.5; TR.C.S.set.lp = null;
      TR.ride(); await ready(); await wait(500); look2('ride');
      if (on()) note('勝手に再生した');
      loop('one'); await ready(); all('#rList .ln')[4].click(); await wait(7000);
      out.push('1文 ' + cur()); if (cur() !== 4 || !on()) note('1文のくり返しが、ほかの文に移った');
      $('dNext').click(); await wait(300); if (cur() !== 5) note('次の文へ行かない');
      loop('all'); var t0 = Date.now(); while (cur() === 5 && Date.now() - t0 < 8000) await wait(50); out.push('全体 ' + cur()); if (cur() !== 6) note('全体で次へ進まない');
      loop('two'); await ready(); await wait(300); out.push('2回ずつ ' + cur() + on()); if (cur() !== 6 || !on()) note('設定を変えたら、文か再生が変わった');
      all('#dRate button')[0].click(); await wait(100); out.push('速さ ' + document.querySelector('#dRate b').textContent);
      all('#dGap button')[1].click(); await ready(); await wait(300); if (cur() !== 6 || !on()) note('文間を変えたら止まった');
      $('dPlay').click(); await wait(200); if (on()) note('止まらない');
      look2('ride'); out.push('end'); return { out: out, bad: bad };
    },
    pick: async function () {
      var L = TRACA.LESSONS[14], n = function () { return $('sOk').textContent; }, out = [];
      TR.C.S.set.mix = { src: 'pick', ids: L.core.slice() }; TR.choose(); look2('sel'); out.push(n());
      document.querySelector('[data-k=S' + L.core[0] + ']').click(); out.push(n(), document.querySelector('.ck1.top').getAttribute('aria-checked'));
      document.querySelector('[data-k="G15-1"]').click(); out.push(n()); $('sNone').click(); out.push(n(), $('sOk').disabled);
      document.querySelector('.ck1.top').click(); document.querySelector('[data-k=S' + L.core[1] + ']').click(); $('sOk').click(); await wait(600);
      out.push(all('#rList .ln').length, TR.C.S.set.mix.ids.length);
      return { out: out, bad: bad };
    },
    many: function () {
      var L = TRACA.LESSONS[14]; for (var i = 0; i < 30; i++) { if (i === 14) continue; var t = TRACA.LESSONS[i] ? TRACA.LESSONS[i].title : '見本の題（まだ決まっていない課）'; TRACA.LESSONS[i] = { n: i + 1, title: t, ready: true, sets: L.sets, core: L.core, all: L.all }; }
      TR.home();
    }
  };
})();
