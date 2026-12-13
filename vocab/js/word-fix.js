/* =========================================================
 * vocab/word-fix.js — 🧹 なおし表（登録済みの単語の意味を直す・重複をまとめる）
 *  📤 で書き出した一覧を AI などで見直して作った表（タブ区切り）を、端末のデッキに反映する。
 *    1行目  # ¡VAMOS! なおし表（この言葉で始まるファイルだけを、なおし表として読む）
 *    .json でもよい（端末によっては .tsv を選べないため）：{ "type": "vamos-naoshi", "rows": [[操作, デッキ, 語, …], …] }。列は同じ
 *    列     操作（直す／まとめる）・デッキ（題名）・語・いまの意味・新しい意味・まとめ先（デッキの題名）・理由
 *  直す    ：その語の意味（ja）だけを入れかえる。例文・手がかり・記録はそのまま
 *  まとめる：その語をデッキから消し、まとめ先の同じ語に記録（単語・活用・メモ）を引き継ぐ。育っているほうを残す
 *  「いまの意味」が端末のデッキと同じ語だけに効く（もう直した語・別の語には何もしない。何度読み込んでもよい）。
 *  アプリに入っているデッキは対象にしない。ブラウザと node の両方で使う
 * ========================================================= */
(function (root) {
  'use strict';
  var HEAD = /^[\uFEFF\s]*# ¡VAMOS! なおし表/;
  function json(t) { if (!/^[\uFEFF\s]*\{/.test(t)) return null; try { var o = JSON.parse(t.replace(/^\uFEFF/, '')); return o && o.type === 'vamos-naoshi' && Array.isArray(o.rows) ? o.rows : null; } catch (e) { return null; } }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function parse(text) {
    return (json(text) || text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (l) { return l && l.charAt(0) !== '#'; }).map(function (l) { return l.split('\t'); }))
      .map(function (c) { return c.map(function (t) { return String(t).trim(); }); })
      .filter(function (c) { return (c[0] === '直す' || c[0] === 'まとめる') && c[1] && c[2] && c[3] && (c[0] === '直す' ? c[4] : c[5]); })
      .map(function (c) { return { op: c[0], deck: c[1], w: c[2], ja: c[3], to: c[4], into: c[5] }; });
  }
  function stronger(a, b) { return !b || (a.lv || 0) > (b.lv || 0) || ((a.lv || 0) === (b.lv || 0) && (a.s || 0) > (b.s || 0)); }   /* core.js と同じくらべ方 */
  /* 記録の引き継ぎ：from の単語 a → to の単語 b（from の記録は残しておく） */
  function carry(from, a, to, b) {
    var n = 0;
    Object.keys(from.cards || {}).forEach(function (k) {
      var p = k.split(':'), key = k === a ? b : p[0] === 'cj' && p[1] === a ? 'cj:' + b + ':' + p[2] : null;
      if (key && stronger(from.cards[k], to.cards[key])) { to.cards[key] = copy(from.cards[k]); n++; }
    });
    var m = (from.notes || {})[a];
    if (m) { to.notes = to.notes || {}; if (!to.notes[b]) { to.notes[b] = m; n++; } }
    if (to.cards[b] && to.meet) to.meet = to.meet.filter(function (x) { return x !== b; });
    return n;
  }
  /* decks：端末のデッキの配列、prog(id)：そのデッキの記録（なければ null）。元のデータは変えず、変わった分だけを返す */
  function plan(text, decks, prog) {
    var R = { fixed: 0, merged: 0, done: 0, decks: [], progress: {} }, D = {}, P = {}, hit = {}, moved = {};
    decks.forEach(function (d) { if (!D[d.title]) D[d.title] = copy(d); });
    var pr = function (id) { if (!P[id]) { P[id] = copy(prog(id) || {}); P[id].cards = P[id].cards || {}; } return P[id]; };
    var find = function (t, w, ja) { return ((D[t] || {}).words || []).filter(function (x) { return x.w === w && (ja == null || x.ja === ja); })[0]; };
    var rows = parse(text);
    rows.filter(function (r) { return r.op === 'まとめる'; }).forEach(function (r) {
      var a = find(r.deck, r.w, r.ja), b = find(r.into, r.w);
      if (!a || !b || r.deck === r.into) { R.done++; return; }   /* まとめ先がないのに消さない */
      var A = D[r.deck], B = D[r.into];
      if (carry(pr(A.id), a.id, pr(B.id), b.id)) moved[B.id] = 1;
      A.words = A.words.filter(function (x) { return x !== a; });
      hit[r.deck] = 1; R.merged++;
    });
    rows.filter(function (r) { return r.op === '直す'; }).forEach(function (r) {
      var a = find(r.deck, r.w, r.ja);
      if (!a) { R.done++; return; }
      a.ja = r.to; hit[r.deck] = 1; R.fixed++;
    });
    Object.keys(hit).forEach(function (t) {
      var d = D[t], use = {}; d.words.forEach(function (w) { use[w.s] = 1; });
      d.sections = d.sections.filter(function (s) { return use[s.id]; });   /* 語がなくなった区間は出さない */
      R.decks.push(d);
    });
    Object.keys(moved).forEach(function (id) { R.progress[id] = P[id]; });
    R.rows = rows.length;
    return R;
  }
  var api = { is: function (t) { return HEAD.test(t) || !!json(t); }, parse: parse, plan: plan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WordFix = api;
})(this);
