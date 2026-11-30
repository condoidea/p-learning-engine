/* =========================================================
 * vocab/decks.js — 端末に読み込んだ単語デッキ（参考書連動版など）
 *  デッキのデータは公開リポジトリに入れず、端末の保存領域（localStorage）にだけ置く。
 *    vocab.decks.v1      読み込んだデッキの一覧（id・タイトル・語数など）
 *    vocab.deck.<id>     デッキのデータ（JSON）
 *    vocab.<id>.v1       進み具合（core.js が使う。デッキを入れ直しても消えない）
 *  vocab.html?deck=<id> で開くと、そのデッキを使う（アプリに入っているデッキ、または端末に読み込んだデッキ）。
 *
 *  WORD PLAZA（plaza.html・甥や姪に渡す英単語アプリ）は、同じエンジンを別の入口で使う。
 *  入口で window.VOCAB_APP = { id: 'plaza', entry: 'plaza.html', prefix: 'plaza', def: 'plaza-sample' } を先に決めておくと、
 *  保存領域の名前（plaza.decks.v1・plaza.deck.<id>・plaza.<id>.v1）と、アプリに入っているデッキ（サンプルだけ）が切りかわる。
 *  自宅用（vocab.html）のデッキ・進み具合とは混ざらない。
 * ========================================================= */
(function () {
  'use strict';
  var A = window.VOCAB_APP || {};
  var APPINFO = { id: A.id || 'vocab', entry: A.entry || 'vocab.html', prefix: A.prefix || 'vocab', def: A.def || 'spanish' };
  var P = APPINFO.prefix;
  var IDX = P + '.decks.v1';
  function read(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function write(k, v) { localStorage.setItem(k, JSON.stringify(v)); }   // 失敗（容量不足など）は呼び出し側で受ける
  var Decks = {
    list: function () { return read(IDX) || []; },
    get: function (id) { return read(P + '.deck.' + id); },
    /* 保存（同じ id なら入れかえ。進み具合は単語の id で記録しているので引き継がれる） */
    save: function (D) {
      write(P + '.deck.' + D.id, D);
      var l = Decks.list().filter(function (x) { return x.id !== D.id; });
      l.push({ id: D.id, title: D.title, brand: D.brand, sub: D.sub || '', book: D.book || '', lang: D.lang || 'es', words: D.words.length, saved: Date.now() });
      write(IDX, l);
    },
    remove: function (id, withProgress) {
      try {
        localStorage.removeItem(P + '.deck.' + id);
        if (withProgress) localStorage.removeItem(P + '.' + id + '.v1');
        write(IDX, Decks.list().filter(function (x) { return x.id !== id; }));
      } catch (e) { /* 保存領域が使えない */ }
    },
    progressKey: function (id) { return P + '.' + id + '.v1'; },
    /* 📚 いっしょに出すデッキ（主のデッキごとに覚えておく）：<prefix>.with.<主のid> = [id, …] */
    withOf: function (id) { var l = read(P + '.with.' + id); return Array.isArray(l) ? l : []; },
    setWith: function (id, l) { if (l && l.length) write(P + '.with.' + id, l); else { try { localStorage.removeItem(P + '.with.' + id); } catch (e) { /* */ } } },
    app: APPINFO
  };
  /* アプリに入っているデッキ（app＝アプリの言語。📚 デッキの一覧は同じ app のものだけ並べる） */
  Decks.builtin = [
    { id: 'spanish', app: 'es', brand: '¡VAMOS!', title: 'スペイン語 単語', sub: '西検 5級 → 4級', words: 78, src: 'vocab/decks/spanish/deck.js' },
    { id: 'juku-1009', app: 'en', brand: 'WORD AVENUE', title: '塾プリント10月9日', sub: 'Lesson 7', words: 47, src: 'vocab/decks/english/juku-1009.js' },
    { id: 'target', app: 'en', brand: 'WORD AVENUE', title: 'ターゲット', sub: 'S1〜S5', words: 440, src: 'vocab/decks/english/target.js' }
  ];
  /* WORD PLAZA に入っているのは、お試しのサンプルだけ（自宅用のデッキは見せない） */
  if (APPINFO.id === 'plaza') Decks.builtin = [
    { id: 'plaza-sample', app: 'en', brand: 'WORD PLAZA', title: 'サンプル', sub: 'お試し用', words: 20, src: 'vocab/decks/plaza/sample.js' }
  ];
  window.VocabDecks = Decks;

  /* vocab.html・plaza.html だけ：?deck=<id> のデッキを読み込む（<script src="vocab/js/decks.js" data-load="1">）
   *  アプリに入っているデッキ → そのファイルを読み込む／端末に読み込んだデッキ → 保存領域から／ない → スペイン語（WORD PLAZA はサンプル） */
  var me = document.currentScript;
  if (!me || me.getAttribute('data-load') !== '1') return;
  var m = /[?&]deck=([a-z0-9-]+)/.exec(location.search), id = m ? m[1] : APPINFO.def;
  var b = Decks.builtin.filter(function (x) { return x.id === id; })[0];
  var v = (me.src.match(/\?v=[^&]+/) || [''])[0];
  /* いっしょに出すデッキを先に読みこんで VOCAB_WITH にためる（アプリに入っているデッキは VOCAB_DECK に入るので、読んだらすぐ移す） */
  var withIds = Decks.withOf(id).filter(function (x) { return x !== id; }), got = [];
  window.VOCAB_WITH = got; window.VOCAB_WITH_IDS = withIds;
  Decks._grab = function () { if (window.VOCAB_DECK) got.push(window.VOCAB_DECK); window.VOCAB_DECK = null; };
  withIds.forEach(function (x) {
    var bx = Decks.builtin.filter(function (y) { return y.id === x; })[0];
    if (bx) document.write('<script src="' + bx.src + v + '"><\/script><script>VocabDecks._grab()<\/script>');
    else { var dx = Decks.get(x); if (dx && dx.words) got.push(dx); }
  });
  if (!b) {
    var d = Decks.get(id);
    if (d && d.words) { Decks._main = d; window.VOCAB_DECK = d; document.write('<script>window.VOCAB_DECK = VocabDecks._main<\/script>'); return; }
    window.VOCAB_DECK_MISSING = id;
    b = Decks.builtin[0];
  }
  document.write('<script src="' + b.src + v + '"><\/script>');
})();
