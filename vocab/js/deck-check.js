/* =========================================================
 * vocab/deck-check.js — 単語デッキのデータを確かめる
 *  ブラウザ（読み込み画面）と node（tests/check-vocab-deck.js）の両方で使う。
 *  形式の説明は docs/vocab/単語データの作り方.md
 *    errors   直さないと使えない
 *    warnings 直したほうがよい（答えがばれる手がかり、例文の { } の形が活用と合わない など）
 *    verbs    くせ（cj）が書かれていない動詞は規則動詞として活用する → その結果を見て確かめる
 * ========================================================= */
(function (root) {
  'use strict';
  var POS = ['n', 'v', 'adj', 'adv', 'phr'];
  var CLUE = ['def', 'cog', 'trap', 'parts', 'ctx'];
  var TENSES = ['pres', 'pret', 'impf', 'perf', 'fut', 'cond', 'subj', 'imp'];
  var BUILTIN = ['spanish', 'juku-1009', 'target', 'plaza-sample'];

  function check(D, Conj, opt) {
    opt = opt || {};
    var E = [], Wn = [], verbs = [];
    function err(where, msg) { E.push(where + '：' + msg); }
    function warn(where, msg) { Wn.push(where + '：' + msg); }
    if (!D || typeof D !== 'object') return { errors: ['データが読めない（JSON のオブジェクトではない）'], warnings: [], verbs: [] };
    if (!/^[a-z0-9-]{2,40}$/.test(D.id || '')) err('id', '英小文字・数字・ハイフンで2〜40文字（例 spanish-nuevo1）');
    if (!opt.builtin && BUILTIN.indexOf(D.id) >= 0) err('id', '「' + D.id + '」はアプリに入っているデッキと同じ。別の id にする');
    ['title', 'brand'].forEach(function (k) { if (typeof D[k] !== 'string' || !D[k]) err(k, '文字列で必須'); });
    var ES = !D.lang || D.lang === 'es';
    if (D.lang && ['es', 'en'].indexOf(D.lang) < 0) warn('lang', 'いまは es（スペイン語）と en（英語）だけ');
    if (D.gloss != null) {
      if (typeof D.gloss !== 'object' || Array.isArray(D.gloss)) err('gloss', '{ "語": "意味" } の形');
      else Object.keys(D.gloss).forEach(function (k) { if (k !== k.toLowerCase() || typeof D.gloss[k] !== 'string' || !D.gloss[k]) err('gloss', '「' + k + '」：語は小文字、意味は文字列'); });
    }
    var secs = {};
    if (!Array.isArray(D.sections) || !D.sections.length) err('sections', '区間（参考書の課）を1つ以上');
    else D.sections.forEach(function (s, i) {
      var at = 'sections[' + i + ']';
      if (!s || !/^[A-Za-z0-9_-]+$/.test(s.id || '')) err(at, 'id は英数字・_・-');
      else if (secs[s.id]) err(at, 'id「' + s.id + '」が重複');
      else secs[s.id] = 0;
      if (!s || typeof s.name !== 'string' || !s.name) err(at, 'name（例「第3課 家族」）が必須');
    });
    if (!Array.isArray(D.words) || !D.words.length) { err('words', '単語が1つもない'); return { errors: E, warnings: Wn, verbs: verbs }; }
    var ids = {}, spell = {};
    D.words.forEach(function (w, i) {
      var at = 'words[' + i + ']' + (w && w.w ? '（' + w.w + '）' : '');
      if (!w || typeof w !== 'object') return err(at, 'オブジェクトではない');
      if (!/^[a-z0-9_-]+$/.test(w.id || '')) err(at, 'id は英小文字・数字・_・-（アクセント記号やñは使わない：niño → nino）');
      else if (ids[w.id]) err(at, 'id「' + w.id + '」が重複（' + ids[w.id] + ' と）');
      else ids[w.id] = at;
      if (!(w.s in secs)) err(at, 's「' + w.s + '」が sections にない');
      else secs[w.s]++;
      if (typeof w.w !== 'string' || !w.w) err(at, 'w（つづり）が必須');
      else if (!/^(algo|alguien|tomar algo|o algo así)$/.test(w.w) && /[～〜~＋+…()（）]|動詞|原形|不定詞|algo|alguien/.test(w.w)) warn(at, 'w には、そのまま言う形だけを書く（例 "contento de"）。「＋動詞の原形」などの型は use に書く');
      if (w.use != null && (typeof w.use !== 'string' || !w.use)) err(at, 'use は文字列（例 "estar contento de ＋ 動詞の原形"）');
      if (POS.indexOf(w.pos) < 0) err(at, 'pos は ' + POS.join('/') + ' のどれか');
      if (ES && w.pos === 'n' && ['m', 'f', 'mf'].indexOf(w.g) < 0) err(at, '名詞は g（m＝男性・f＝女性・mf＝el/la どちらも同じ形）が必須');
      if (!ES && w.w && /\s(A|B|do|sb|sth|\.\.\.|…)$/.test(w.w)) warn(at, 'w には、そのまま言う形だけを書く（"look into"）。「A」「do」「…」などの型は use に（"look into A"）');
      if (w.def != null && (typeof w.def !== 'string' || !w.def)) err(at, 'def は英英定義の文字列');
      if (w.defJa != null && (typeof w.defJa !== 'string' || !w.defJa)) err(at, 'defJa は英英定義の日本語訳（文字列）');
      if (w.def && !w.defJa) warn(at, 'defJa（英英定義の日本語訳）があると、答えたあとに訳を読める');
      if (w.w && /,\s*-|\/\s*-|\(-/.test(w.w)) warn(at, 'w には男性形だけを書く（例 "ingeniero"）。女性形は fem に（"ingeniera"）。形容詞の「-ta」などは書かなくてよい');
      if (w.fem != null) { if (typeof w.fem !== 'string' || !w.fem || /\s|-/.test(w.fem)) err(at, 'fem は女性形のつづり（例 "ingeniera"）'); else if (w.pos !== 'n') warn(at, 'fem は名詞だけ（形容詞の女性形は書かなくてよい）'); }
      if (w.art && ['el', 'la', 'los', 'las'].indexOf(w.art) < 0) err(at, 'art は el/la/los/las');
      if (typeof w.ja !== 'string' || !w.ja) err(at, 'ja（意味）が必須');
      /* 同じつづり。id に _1・_2 をつけて意味（ja）も別なら、わざと分けた語なので注意しない */
      var sp = w.w && spell[w.w];
      if (sp && !(sp.ja !== w.ja && (/_\d+$/.test(sp.id) || /_\d+$/.test(w.id || '')))) warn(at, '同じつづりが ' + sp.at + ' にもある。同じ意味なら1つにまとめ、ref に両方のページを書く。意味が別なら、id を planta_1＝植物／planta_2＝工場 のように分ける（アプリが取り違えないように扱う）');
      else if (w.w && !sp) spell[w.w] = { at: at, id: w.id, ja: w.ja };
      /* 例文 */
      if (!Array.isArray(w.ex) || w.ex.length !== 2 || typeof w.ex[0] !== 'string' || typeof w.ex[1] !== 'string') err(at, 'ex は ["スペイン語の例文", "日本語訳"]');
      else {
        var m = w.ex[0].match(/\{([^{}]+)\}/g);
        if (!m) err(at, '例文に { } がない（この単語の所を { } で囲む）');
        else if (m.length > 1) err(at, '例文の { } は1か所だけ');
        else if (ES && w.pos === 'v' && Conj && w.w && !/(ar|er|ir|ír)(se)?$/.test(w.w)) err(at, '動詞の w は原形（-ar・-er・-ir、再帰動詞は -se）で書く');
        else if (ES && w.pos === 'v' && Conj && w.w) {
          var f = m[0].slice(1, -1), forms = formsOf(w.w, Conj);
          if (!isFormOf(f, forms)) warn(at, '例文の {' + f + '} が ' + w.w + ' の活用形として作れない（活用のまちがい、または cj が必要）');
        } else if (w.w && w.pos !== 'phr') {
          var f2 = m[0].slice(1, -1).toLowerCase(), base = w.w.toLowerCase();
          if (f2.slice(0, 3) !== base.slice(0, 3)) warn(at, '例文の {' + m[0].slice(1, -1) + '} が単語「' + w.w + '」と形がかなりちがう');
        }
      }
      /* 予想の手がかり */
      if (!w.clue || CLUE.indexOf(w.clue.t) < 0) err(at, 'clue.t は ' + CLUE.join('/') + ' のどれか');
      else {
        if (w.clue.t === 'def') { if (!w.def) err(at, 'clue.t が def なら、def（英英定義）が必須'); }
        else if (typeof w.clue.text !== 'string' || !w.clue.text) err(at, 'clue.text が必須');
        if (w.clue.t === 'trap' && !w.clue.lure) err(at, 'trap には lure（思わず選んでしまう意味）が必須');
        if (w.clue.text && w.ja && w.ja.split(/[・、（）()]/).some(function (j) { return j.length >= 2 && w.clue.text.indexOf(j) >= 0; })) warn(at, '手がかりに意味（' + w.ja + '）がそのまま書いてある（答えがばれる）');
      }
      if (w.memo != null && typeof w.memo !== 'string') err(at, 'memo は文字列');
      if (w.ref != null && typeof w.ref !== 'string') err(at, 'ref は文字列（例 "p.42"）');
      /* 動詞のくせ */
      if (w.cj != null) {
        if (w.pos !== 'v') err(at, 'cj は動詞だけ');
        else if (Conj) Conj.checkIrr(w.cj).forEach(function (b) { err(at, 'cj：' + b); });
      }
      /* reg：アプリの「動詞の活用チェック」で「規則でOK」と確かめた印 */
      if (w.reg != null && typeof w.reg !== 'boolean') err(at, 'reg は true/false（規則動詞と確かめた印）');
      if (ES && w.pos === 'v' && Conj && w.w && /(ar|er|ir|ír)(se)?$/.test(w.w) && !w.cj && !w.reg && !Conj.known(w.w)) {
        warn(at, '動詞は cj（不規則のくせ）か "reg": true（規則動詞と確かめた）のどちらかを書く。' + w.w + ' はいま規則動詞として活用する');
        verbs.push({ w: w.w, at: at, sample: ['pres', 'pret', 'subj'].map(function (t) { return Conj.table(w.w, t).join(', '); }).concat(['未来 ' + Conj.form(w.w, 'fut', 0), '過去分詞 ' + Conj.part(w.w)]) });
      }
    });
    Object.keys(secs).forEach(function (k) { if (!secs[k]) warn('sections', '「' + k + '」に単語が1つもない'); });
    return { errors: E, warnings: Wn, verbs: verbs };
  }
  /* その動詞の作れる形（例文の { } と比べる） */
  function formsOf(inf, Conj) {
    var out = [inf.toLowerCase()], v = Conj.parse(inf), pt = Conj.part(inf);
    out.push(v.base, pt, gerund(v));
    if (/o$/.test(pt)) out.push(pt.replace(/o$/, 'a'), pt.replace(/o$/, 'os'), pt.replace(/o$/, 'as'));   /* 形容詞として使う過去分詞（cambiada, pintados） */
    if (v.base === 'haber') out.push('hay');
    TENSES.forEach(function (t) { [0, 1, 2, 3, 4, 5].forEach(function (p) {
      var f; try { f = Conj.form(inf, t, p); } catch (e) { f = null; } if (!f) return;
      f = f.toLowerCase(); out.push(f);
      var parts = f.split(' '); if (parts.length > 1) out.push(parts[parts.length - 1], parts.slice(1).join(' '));
    }); });
    return out;
  }
  /* 現在分詞：-ir の語幹が変わる動詞は diciendo・durmiendo、母音のあとは leyendo、reír は riendo */
  function gerund(v) {
    if (v.base === 'ir') return 'yendo';
    if (/eír$/.test(v.base)) return v.base.slice(0, -3) + 'iendo';
    if (v.cls === 'ar') return v.stem + 'ando';
    var st = v.stem, k = v.cls === 'ir' ? (v.x.ir || { i: 'i', ie: 'i', ue: 'u' }[v.x.stem]) : null;
    var gu = /[gq]u$/.test(st) ? st.slice(-1) : ''; if (gu) st = st.slice(0, -1);   /* seguir：segu → sigu */
    if (k === 'i') st = st.replace(/e([^aeiou]*)$/, 'i$1');
    if (k === 'u') st = st.replace(/o([^aeiou]*)$/, 'u$1');
    st += gu;
    return /[aeiou]$/.test(st) && !/[gq]u$/.test(st) ? st + 'yendo' : st + 'iendo';
  }
  /* 例文の形が活用形か。後ろに代名詞がつく形（contarte, prométeme, devuélvemelo, levantándose）も認める */
  function plain(s) { return String(s).toLowerCase().replace(/[áéíóú]/g, function (c) { return 'aeiou'.charAt('áéíóú'.indexOf(c)); }); }
  function isFormOf(f, forms) {
    var lf = f.toLowerCase();
    if (forms.indexOf(lf) >= 0) return true;
    var P = forms.map(plain), s = plain(f);
    for (var i = 0; i < 2; i++) {
      var t = s.replace(/(me|te|se|nos|os|lo|la|los|las|le|les)$/, '');
      if (t === s) break;
      s = t; if (P.indexOf(s) >= 0) return true;
    }
    return false;
  }
  var api = { check: check, formsOf: formsOf, isFormOf: isFormOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DeckCheck = api;
})(typeof window !== 'undefined' ? window : this);
