/* =========================================================
 * vocab/core.js — カードの成長（レベル・経験値・コンディション）と保存
 *
 *  レベル     0 ブロンズ → 1 シルバー → 2 ゴールド → 3 ホロ。最高到達なので下がらない
 *  経験値     間を空けて思い出せたときにたくさん入る（同じ日の連打ではほとんど入らない）
 *  コンディション  いまの定着度（0〜1）。時間で下がる。下がると「しおれ」→「野生に戻りかけ」
 *  記憶の強さ s（コンディションが半分になるまでの日数）
 *    思い出せるたびに約2.5倍（SM-2 の標準 2.5 と同じ）。遅れて思い出せたら少し多め、早めに会えば（なつかせる）少なめ
 *    s が 240日 を超えたら「卒業」：もう野生に出ない（WaniKani の burned と同じ考え方。たまり続けないように）
 *    次にしおれる日は、少し前後（0.85〜1.25倍）の中で「いちばん空いている日」にずらす（Anki の load balancer と同じ）
 *  設計の考え方は docs/vocab/設計.md、経緯は docs/vocab/履歴.md（v6）
 * ========================================================= */
(function () {
  'use strict';
  var D0 = window.VOCAB_DECK, D = D0;
  var PKEY = function (id) { return window.VocabDecks ? VocabDecks.progressKey(id) : 'vocab.' + id + '.v1'; };
  var KEY = PKEY(D.id);   /* WORD PLAZA は plaza.<id>.v1 */
  var HOUR = 3600e3, DAY = 24 * HOUR;

  /* ---- 📚 いっしょに出すデッキ（window.VOCAB_WITH。decks.js が読み込む） ----
   *  いまのデッキ（主）に、ほかのデッキの単語をまぜて1つのデッキとして使う。進み具合はそれぞれのデッキに書き戻す（単独で開いても続きから）。
   *  ・区間の id は「id~デッキid」にする（課の名前 L01 などが重ならないように）。各デッキの最初の区間に head（デッキ名）
   *  ・単語の id が同じでつづりも同じ → 同じ語として1枚にまとめる（記録は育っているほうを使い、両方のデッキに書く）
   *    id が同じでつづりがちがう → 「id~デッキid」にする
   *  ・主のデッキの記録（S）には、主の単語の分だけを書く。連続記録・経験値・範囲などは主のデッキに記録する */
  var EXS = [];
  (function () {
    var L = (window.VOCAB_WITH || []).filter(function (X) { return X && X.words && X.sections && X.id !== D0.id && (X.lang || 'es') === (D0.lang || 'es'); });
    var ord = window.VOCAB_WITH_IDS || [];
    L.sort(function (a, b) { return ord.indexOf(a.id) - ord.indexOf(b.id); });
    if (!L.length) return;
    var have = {}, mine = {};
    D0.words.forEach(function (w) { have[w.id] = w; mine[w.id] = 1; });
    D = Object.assign({}, D0, { words: D0.words.slice(), sections: D0.sections.map(function (x, i) { return i ? x : Object.assign({}, x, { head: D0.brand || D0.title }); }) });
    L.forEach(function (X) {
      var E = { id: X.id, key: PKEY(X.id), fwd: {}, back: {} };
      var sid = function (id) { return id + '~' + X.id; };
      X.sections.forEach(function (x, i) { D.sections.push(Object.assign({}, x, { id: sid(x.id), head: i ? '' : (X.brand || X.title), dk: X.id })); });
      X.words.forEach(function (w) {
        var h = have[w.id], m = w.id;
        if (!h || h.w !== w.w) {
          if (h) m = sid(w.id);
          if (have[m]) return;
          have[m] = Object.assign({}, w, { id: m, s: sid(w.s), dk: X.id, bk: X.book || '' });
          D.words.push(have[m]);
        }
        E.fwd[w.id] = m; E.back[m] = w.id;
      });
      EXS.push(E);
    });
    /* 主のデッキにない（ほかのデッキだけの）語 */
    D.only = {}; D.words.forEach(function (w) { if (!mine[w.id]) D.only[w.id] = 1; });
    D.with = L.map(function (X) { return { id: X.id, brand: X.brand || '', title: X.title || '' }; });
  })();
  /* 記録の id（活用カード cj:動詞:時制 は動詞の部分）を、デッキの id ⇔ まぜたデッキの id で読みかえる */
  function baseId(id) { return id.indexOf('cj:') === 0 ? id.split(':')[1] : id; }
  function mapId(id, M) {
    if (id.indexOf('cj:') !== 0) return M[id] || null;
    var a = id.split(':'), v = M[a[1]]; return v ? 'cj:' + v + ':' + a[2] : null;
  }
  /* 🔁 型のカード（cj:@型:時制。2026-12-14）：変化の練習は動詞ごとではなく型ごとに1枚。デッキに関係なく1つの記録（<prefix>.cj.v1）に置く。
   *  以前の動詞ごとのカード（cj:動詞:時制）は記録に残すだけで、出題しない。はじめて開いたときに、型の中でいちばん育っているものを引き継ぐ */
  var CJKEY = (D0.lang || 'es') === 'es' ? PKEY('cj') : null;
  function isType(id) { return id.indexOf('cj:@') === 0; }
  function onlyEx(id) { return !!(D.only && D.only[baseId(id)]); }

  var RANKS = [
    /* rel：単語キャラとの関係（＝距離）。ゴールド以上を「定着」とよぶ */
    { id: 'bronze', name: 'ブロンズ', rel: '出会った', mark: 'B', need: 0 },
    { id: 'silver', name: 'シルバー', rel: '顔なじみ', mark: 'S', need: 30 },
    { id: 'gold', name: 'ゴールド', rel: '仲間', mark: 'G', need: 80 },
    { id: 'holo', name: 'ホロ', rel: '相棒', mark: 'H', need: 160 }
  ];
  /* 以前の仕組み（ランクごとの長持ち日数）。古い記録を新しい s に移すときだけ使う */
  var KEEP = [1.2, 3.2, 7, 16];
  var FRESH = 0.75, WILD = 0.45;    // これ未満で「しおれ」、さらに未満で「野生に戻りかけ」
  var S0 = 1.2;                     // 出会ったばかりの s（約12時間でしおれ始める）
  /* 👀 顔見知りチェックで「知ってた」語の s。約2週間（34 × 0.415 日）でしおれ始める。思い出せたら 85 → 212 → 530（卒業）。
   *  出会ったばかりの語（S0）と同じにすると、知っている語が毎日の野生戦にまざって、新しい語の復習の枠を取ってしまう
   *  （2026-12-03 依頼者「知ってる語ばかりが復習に出てくると無駄」）。まちがえたら、ふだんどおり強さが下がって復習に戻る */
  var KNOWN_S = 34;
  var GROW = 2.5;                   // 思い出せたときの基本の倍率
  /* 型のカードは卒業させない（1枚がたくさんの動詞を代表しているので）。強さは CJ_MAX 日まで＝長くても約50日に1回は、ちがう動詞で確かめる〔推論〕 */
  var CJ_MAX = 120;
  var GRAD = 240;                   // これを超えたら卒業（ふだんの野生戦には出ない。数か月に一度だけ里帰り）
  /* ランクは、経験値のほかに記憶の強さ s でも上がる（どちらか高いほう。下がらない）。
   *  時期どおりに思い出せたとき、s は 3 → 7.5 → 19 → 47 → 117 → 293（卒業）と伸びる。
   *  顔なじみ＝2回目の復習（約2日目）、仲間＝4回目（約1週間あけて思い出せた・約2週間目）、相棒＝5回目（約3週間あけて・約1か月目）。
   *  経験値だけだと、相棒（160）に届く前に卒業していた（2026-11-28 依頼者「ホロまで到達するのが大変」） */
  var RANK_S = [0, 6, 40, 100];
  /* 🎓 里帰り：卒業した子は、HOME 日ごとに1回だけ野生戦にまざる（里帰りのたびに 1.5倍あく）。同時に出すのは HOME_MAX 体まで。
   *  思い出せたら卒業のまま。まちがえたら卒業を取り消して、ふつうの復習に戻す（受験まで1〜2年あるような使い方のため。
   *  間隔の目安：覚えていたい期間の1〜2割ごとに思い出すのがよい（Cepeda ら 2008）） */
  var HOME = 120, HOME_MAX = 3;
  /* 🎈 あそび場（ビンゴ・おしかえせ・つないで）と、野生戦のひと区切りに1体だけ、卒業した子に PEEK 日ごとに会える（里帰りより短い間隔）。
   *  2026-12-08 依頼者「卒業した子が出るまでの時間が長すぎ。多くなくていいので、ある程度の割合で出したい」で 30日 → 7日、野生戦にも1体。
   *  ゲームで思い出せても、記憶の計算・里帰りの予定は変えない。まちがえたら、PEEK_MISS 日後に里帰りを早める
   *  （そこで野生戦として確かめ、またまちがえたら卒業取り消し。ゲームの1回だけで取り消さない＝出しすぎない） */
  var PEEK = 7, PEEK_MIN = 1, PEEK_MISS = 3;   /* 1週間会っていない子がいなければ、1日以上あいた子でもよい（2026-12-08 依頼者） */
  var DUE = Math.log(1 / FRESH) / Math.LN2;   // s のうち、しおれ始めるまでの割合（約0.415）
  var RELEARN = 6;                  // まちがえてからこの時間（h）以内の正解は「覚え直し」（強さは伸ばさない）
  var TWIN_EXP = 10;                // 🎭 そっくりさんで見分けた語の経験値
  var HOT_MISS = 3, HOT_OK = 2;     // 🌶 手ごわい子：通算3回まちがえたらなる／そのあと2回続けて正解で卒業（単語のカードだけ）

  function fresh() {
    return { cards: {}, meet: [], day: { date: '', exp: 0, grown: [], caught: [] }, total: { exp: 0, answered: 0, correct: 0 },
      settings: { sound: true, speak: true, mood: 'firm' }, notes: {} };
  }
  function load(key) {
    try { var s = JSON.parse(localStorage.getItem(key || KEY)); if (s && s.cards) { var f = fresh(); for (var k in f) if (!(k in s)) s[k] = f[k]; return s; } } catch (e) { /* 保存領域が使えない */ }
    return fresh();
  }
  var S = load();
  /* いっしょに出すデッキの記録を読みこむ（同じ語は、育っているほうを使う） */
  EXS.forEach(function (E) {
    var T = E.S = load(E.key);
    Object.keys(T.cards).forEach(function (o) {
      var m = mapId(o, E.fwd), c = T.cards[o], a = m && S.cards[m]; if (!m) return;
      if (!a || (c.lv || 0) > (a.lv || 0) || ((c.lv || 0) === (a.lv || 0) && (c.s || 0) > (a.s || 0))) S.cards[m] = c;
    });
    Object.keys(T.notes || {}).forEach(function (o) { var m = E.fwd[o]; if (m && !S.notes[m]) S.notes[m] = T.notes[o]; });
    (T.meet || []).forEach(function (o) { var m = E.fwd[o]; if (m && S.meet.indexOf(m) < 0) S.meet.push(m); });
    Object.keys(T.mix || {}).forEach(function (o) {
      var m = E.fwd[o]; if (!m) return;
      S.mix = S.mix || {}; if (!S.mix[m]) S.mix[m] = T.mix[o].map(function (x) { return E.fwd[x]; }).filter(Boolean);
    });
  });
  if (CJKEY) { var TC = null; try { TC = JSON.parse(localStorage.getItem(CJKEY)); } catch (e) { /* 保存領域が使えない */ }
    Object.keys(S.cards).forEach(function (k) { if (isType(k)) delete S.cards[k]; });
    if (TC && TC.cards) Object.keys(TC.cards).forEach(function (k) { S.cards[k] = TC.cards[k]; }); }
  /* 前からの「知ってた」語（まちがえたことがなく、まだ KNOWN_S に届いていない）も、同じ強さに。しおれ始める時刻は捕獲の時から数える */
  Object.keys(S.cards).forEach(function (k) { var c = S.cards[k]; if (c.known && !c.grad && !(c.miss > 0) && (c.s || 0) < KNOWN_S) { c.s = KNOWN_S; c.j = 1; } });
  Object.keys(S.cards).forEach(function (k) { var c = S.cards[k], l = rankS(c); if (l > (c.lv || 0)) c.lv = l; });   /* 記憶の強さのランク（前からの記録にも） */
  /* 久しぶりに開いたか（最後に答えてから何日か）。開いた時点で決める */
  var AWAY = S.lastSeen ? (Date.now() - S.lastSeen) / (24 * 3600e3) : 0;
  /* 保存はまとめて（0.5秒に1回まで）。答えるたびに大きな記録を書くと、あそび場のタップがもったりする（2026-12-05）。
   *  画面を離れるとき（隠れる・閉じる）は、すぐ書く */
  var saveT = 0;
  function save() { if (!saveT) saveT = setTimeout(saveNow, 500); }
  function flush() { if (saveT) { clearTimeout(saveT); saveNow(); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
  function saveNow() {
    saveT = 0;
    try {
      if (CJKEY) { var ty = {}; Object.keys(S.cards).forEach(function (k) { if (isType(k)) ty[k] = S.cards[k]; }); localStorage.setItem(CJKEY, JSON.stringify({ cards: ty })); }
      if (!EXS.length) {
        var A = Object.assign({}, S, { cards: {} });
        Object.keys(S.cards).forEach(function (k) { if (!isType(k)) A.cards[k] = S.cards[k]; });
        localStorage.setItem(KEY, JSON.stringify(A)); return;
      }
      /* 主のデッキには、主の単語の分だけ */
      var P = Object.assign({}, S), pick = function (o) { var r = {}; Object.keys(o || {}).forEach(function (k) { if (!onlyEx(k) && !isType(k)) r[k] = o[k]; }); return r; };
      P.cards = pick(S.cards); P.notes = pick(S.notes); P.mix = pick(S.mix);
      P.meet = S.meet.filter(function (k) { return !onlyEx(k); });
      P.day = Object.assign({}, S.day, { grown: S.day.grown.filter(function (k) { return !onlyEx(k); }), caught: S.day.caught.filter(function (k) { return !onlyEx(k); }) });
      localStorage.setItem(KEY, JSON.stringify(P));
      /* いっしょに出しているデッキには、そのデッキの単語の分を書き戻す */
      EXS.forEach(function (E) {
        var T = E.S;
        Object.keys(S.cards).forEach(function (k) { var o = mapId(k, E.back); if (o) T.cards[o] = S.cards[k]; });
        Object.keys(S.notes || {}).forEach(function (k) { var o = E.back[k]; if (o) T.notes[o] = S.notes[k]; });
        Object.keys(E.back).forEach(function (k) { if (T.notes && !(S.notes || {})[k]) delete T.notes[E.back[k]]; });
        T.meet = (T.meet || []).filter(function (o) { return !E.fwd[o]; }).concat(S.meet.map(function (k) { return E.back[k]; }).filter(Boolean));
        Object.keys(S.mix || {}).forEach(function (k) { var o = E.back[k]; if (o) { T.mix = T.mix || {}; T.mix[o] = S.mix[k].map(function (x) { return E.back[x]; }).filter(Boolean); } });
        T.lastSeen = S.lastSeen;
        localStorage.setItem(E.key, JSON.stringify(T));
      });
    } catch (e) { /* 保存できなくても学習は続ける */ }
  }

  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function rollDay() { var t = today(); if (S.day.date !== t) { keepExp(); S.day = { date: t, exp: 0, grown: [], caught: [] }; } }
  /* 🏅 その日の EXP を日ごとに残す（ホームのメダル。直近60日。2026-12-29）。S.streak.x = { 日付: EXP }。これより前の日は分からないので、作らない */
  function keepExp() {
    var d = S.day, st = S.streak; if (!st || !st.d || !d.date || !(d.exp > 0)) return;
    st.x = st.x || {}; st.x[d.date] = Math.max(st.x[d.date] || 0, d.exp);
  }
  rollDay();
  /* 会いに来た日（通算）。連続記録ではないので、休んでも減らない・途切れない。その日に1問でも答えたら数える */
  function came() {
    var t = today();
    if (S.cameDay !== t) { S.cameDay = t; S.cameN = (S.cameN || 0) + 1; }
    streakAdd(t);
  }

  /* ---- 休んでも切れにくい連続記録 ----
   *  「来た日」（came() と同じきっかけ）の並びから計算する。来た日どうしが 3日以内（あいた日が 0〜2日）なら続く。まる3日あいたら、新しく1日目から。
   *  あいた日は「おやすみ」として自動であつかう（券も操作もない）。数字は「来た日の数」。S.streak = { d: [日付…直近400日], best, pend }
   *  streakCalc は純粋な関数（引数：日付の列と今日。'2026-11-05' のゼロ埋めなしでも可） */
  var STK_GAP = 3, STK_KEEP = 400, STK_XKEEP = 60;   /* 日付は400日分（60日分だと、連続100日に届かなかった。2026-12-29）。日ごとの EXP は60日分 */
  function dayNo(s) { var m = /^(\d+)-(\d+)-(\d+)$/.exec(String(s)); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : NaN; }
  function streakCalc(dates, todayStr, span) {   /* span：さかのぼる日数（省くと直近7日） */
    var T = dayNo(todayStr), seen = {}, ds = [];
    (dates || []).forEach(function (s) { var n = dayNo(s); if (!isNaN(n) && n <= T && !seen[n]) { seen[n] = 1; ds.push(n); } });
    ds.sort(function (a, b) { return a - b; });
    var best = 0, run = 0, i;
    for (i = 0; i < ds.length; i++) { run = i && ds[i] - ds[i - 1] <= STK_GAP ? run + 1 : 1; if (run > best) best = run; }
    var L = ds.length ? ds[ds.length - 1] : null, came = L === T, alive = L !== null && T - L <= STK_GAP;
    var n = alive ? run : 0;
    var week = [];
    for (var d = T - (span || 7) + 1; d <= T; d++) {
      var st = 'off';
      if (seen[d]) st = 'on';
      else if (d === T) st = 'today';
      else {
        var prev = null, next = null;
        for (i = 0; i < ds.length; i++) { if (ds[i] < d) prev = ds[i]; else if (ds[i] > d && next === null) next = ds[i]; }
        if (prev !== null && (next !== null ? next - prev <= STK_GAP : T - prev <= STK_GAP)) st = 'rest';
      }
      week.push(st);
    }
    return { n: n, alive: alive, today: came, best: best, week: week };
  }
  (function streakInit() {
    if (S.streak && S.streak.d) return;
    /* この仕組みが入る前からの人：最後に来た日が今日か直近3日以内なら 1日目として始める（過去の日付は分からないので作らない） */
    var d = [], c = S.cameDay ? dayNo(S.cameDay) : NaN, T = dayNo(today());
    if (!isNaN(c) && T - c >= 0 && T - c <= STK_GAP) d.push(S.cameDay);
    S.streak = { d: d, best: d.length };
  })();
  function streakAdd(t) {
    var st = S.streak;
    if (st.d.indexOf(t) >= 0) return;
    var before = streakCalc(st.d, t), L = st.d.length ? dayNo(st.d[st.d.length - 1]) : NaN, T = dayNo(t);
    st.d.push(t);
    var after = streakCalc(st.d, t), prevBest = Math.max(st.best || 0, before.best);
    st.best = Math.max(prevBest, after.best);
    st.pend = { day: t, n: after.n, rest: before.alive && !isNaN(L) && T - L > 1, longest: after.n >= 2 && after.n > prevBest };
    var lim = T - STK_KEEP;
    st.d = st.d.filter(function (s) { return dayNo(s) >= lim; });
    Object.keys(st.x || {}).forEach(function (s) { if (dayNo(s) < T - STK_XKEEP) delete st.x[s]; });
  }
  var STK_OV = null;   /* テスト用：?debug のとき VUI.streak(dates) が日付の列を差しかえる（保存はしない） */

  function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  var W = {}; D.words.forEach(function (w, i) { w.i = i; W[w.id] = w; });
  /* 💬 会話アプリ CHARLA から足した語（区間 id が charla-）の訳に、スペイン語のかっこ書き（「くたくただ（estar hecho/a polvo）」）があると、
   *  問題の訳・選択肢に答えが見えてしまう。問うときの訳（w.ja）からは外し、外した分は w.jx に（答えのあとの「＝ 訳」に小さく出す）。
   *  デッキのデータは変えない（スペイン語のデッキだけ。英語のアプリには関係しない。2026-12-05 依頼者） */
  if ((D.lang || 'es') === 'es') D.words.forEach(function (w) {
    if (String(w.s).indexOf('charla-') !== 0 || !w.ja) return;
    var jx = [], t = String(w.ja).replace(/[（(][^（）()]*[A-Za-zñÑáéíóúüÁÉÍÓÚ][^（）()]*[）)]/g, function (m) { jx.push(m.slice(1, -1).trim()); return ''; });
    t = t.replace(/・{2,}/g, '・').replace(/^[・、\s]+|[・、\s]+$/g, '').trim();
    if (jx.length && t) { w.ja = t; w.jx = jx.join('／'); }
  });
  /* 動詞のくせ（cj）がデッキに書かれていれば、活用エンジンに足す */
  if (window.Conj) D.words.forEach(function (w) { if (w.pos === 'v' && w.cj) Conj.addIrr(w.w, w.cj); });
  var SEC = {}; D.sections.forEach(function (s) { SEC[s.id] = s; });
  /* 範囲に、いまはない区間（いっしょに出すのをやめたデッキの課など）が残っていたら外す（全部なくなったら「すべて」） */
  if (S.settings.range && S.settings.range.length) S.settings.range = S.settings.range.filter(function (id) { return SEC[id]; });

  /* 冠詞：g が mf（el/la estudiante のように男女で形が同じ）なら el/la */
  function art(w) {
    if (D.lang && D.lang !== 'es') return w.art || '';   /* 冠詞を自動でつけるのはスペイン語だけ */
    return w.art || (w.pos === 'n' ? (w.g === 'f' ? 'la' : w.g === 'mf' ? 'el/la' : 'el') : '');
  }
  function card(id) { return S.cards[id] || null; }
  function rankOf(exp) { var r = 0; RANKS.forEach(function (R, i) { if (exp >= R.need) r = i; }); return r; }
  function rankS(c) { var r = 0; RANK_S.forEach(function (n, i) { if ((c.s || 0) >= n) r = i; }); return r; }
  /* 里帰りの時刻（卒業した子だけ） */
  function homeAt(c) { var t = c.ok + HOME * Math.pow(1.5, c.rc || 0) * DAY; return c.hm ? Math.min(t, c.hm + PEEK_MISS * DAY) : t; }
  function homeList(now) {
    return Object.keys(S.cards).filter(function (id) { var c = S.cards[id]; return c.grad && W[id] && inRange(W[id]) && homeAt(c) <= now; })
      .sort(function (a, b) { return homeAt(S.cards[a]) - homeAt(S.cards[b]); }).slice(0, HOME_MAX);
  }

  /* 記憶の強さ（古い記録は、以前の長持ち日数から移す） */
  function strength(c) {
    if (c.s == null) c.s = KEEP[c.lv] * (1 + 0.4 * Math.min(c.streak || 0, 4));
    return c.s * (c.j || 1);
  }
  /* いまのコンディション（0〜1）。卒業した子はずっと1 */
  function condition(id, now) {
    var c = card(id); if (!c) return 0;
    if (c.grad) return 1;
    var days = ((now || Date.now()) - c.ok) / DAY;
    return Math.pow(0.5, days / strength(c));
  }
  /* しおれ始める時刻 */
  function wiltAt(c) { return c.ok + strength(c) * DUE * DAY; }
  function wiltDay(t) { var d = new Date(t); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); }
  /* 次にしおれる日を、0.85〜1.25倍の中でいちばん空いている日に（2日以上先のときだけ） */
  function balance(id, c) {
    c.j = 1;
    if (c.s * DUE < 2) return;
    var load = {};
    Object.keys(S.cards).forEach(function (k) { var o = S.cards[k]; if (k === id || o.grad || isCj(k) && !cjLive(k)) return; var d = wiltDay(wiltAt(o)); load[d] = (load[d] || 0) + 1; });
    var best = 1, bestN = Infinity;
    [1, 0.95, 1.05, 0.9, 1.1, 0.85, 1.15, 1.2, 1.25].forEach(function (j) {
      var n = load[wiltDay(c.ok + c.s * j * DUE * DAY)] || 0;
      if (n < bestN) { bestN = n; best = j; }
    });
    c.j = best;
  }
  function state(id) {
    var c = card(id); if (!c) return 'none';
    var r = condition(id);
    return r >= FRESH ? 'fresh' : r >= WILD ? 'wilt' : 'wild';
  }

  /* 間の空き具合で経験値を決める */
  function expFor(gapH) { return gapH < 0.5 ? 1 : gapH < 6 ? 3 : gapH < 20 ? 8 : gapH < 72 ? 15 : 25; }

  function gain(id, n) {
    var c = S.cards[id], before = c.lv;
    c.exp += n; S.day.exp += n; S.total.exp += n; keepExp();
    var lv = rankOf(c.exp);
    if (lv > c.lv) c.lv = lv;
    if (S.day.grown.indexOf(id) < 0) S.day.grown.push(id);
    return { exp: n, up: c.lv > before ? c.lv : 0 };
  }

  /* 範囲（参考書の課など）。settings.range が空なら全部 */
  function inRange(w) { var r = S.settings.range; return !w || !r || !r.length || r.indexOf(w.s) >= 0; }
  function isCj(id) { return id.indexOf('cj:') === 0; }
  /* 型のカード：cj(id).verb は、その型の動詞（出会った動詞から、続けて同じにならないように入れかえる） */
  var POOL = null, LASTV = {};
  /* ふつう3人称だけで使う動詞は、型の例に出さない（llover の「私は」など、言わない形を練習しないように） */
  var ONLY3 = ['ocurrir', 'suceder', 'llover', 'nevar', 'doler', 'amanecer', 'anochecer', 'atardecer', 'consistir'];
  function pools() {
    if (POOL) return POOL;
    POOL = {};
    if (CJKEY && window.Conj) D.words.forEach(function (w) {
      if (w.pos !== 'v' || !/(ar|er|ir|ír)(se)?$/.test(w.w) || /\s/.test(w.w)) return;
      Object.keys(Conj.TENSES).forEach(function (t) { var k = Conj.type(w.w, t); if (k) { var id = 'cj:@' + k + ':' + t; (POOL[id] = POOL[id] || []).push(w); } });
    });
    return POOL;
  }
  function cjPool(id) {
    var a = (pools()[id] || []).filter(inRange), met = a.filter(function (w) { return S.cards[w.id]; });
    if (!met.length) met = a;
    var p = met.filter(function (w) { return ONLY3.indexOf(w.w) < 0; });
    return p;
  }
  function cjLive(id) { return isType(id) && cjPool(id).length > 0; }
  /* not：この動詞は避ける（直前に出した動詞の id。ほかになければそれを返す） */
  function cj(id, not) {
    var a = id.split(':');
    if (!isType(id)) return { id: id, verb: W[a[1]], tense: a[2] };
    var L = cjPool(id), M = L.length > 1 ? L.filter(function (w) { return w.id !== (not || LASTV[id]); }) : L;
    var v = M[Math.floor(Math.random() * M.length)] || (pools()[id] || [])[0];
    if (v) LASTV[id] = v.id;
    return { id: id, verb: v, tense: a[2], type: a[1].slice(1) };
  }
  function typeId(w, t) { if (ONLY3.indexOf(w.w) >= 0) return null; var k = window.Conj && Conj.type(w.w, t); return k ? 'cj:@' + k + ':' + t : null; }
  /* 動詞ごとの記録 → 型の記録（デッキごとに1回だけ）。同じ型の中で、いちばん育っているものを使う */
  (function seedTypes() {
    if (!CJKEY || !window.Conj) return;
    var todo = !S.cjT || EXS.some(function (E) { return !E.S.cjT; });
    if (!todo) return;
    Object.keys(S.cards).forEach(function (o) {
      if (!isCj(o) || isType(o)) return;
      var a = o.split(':'), w = W[a[1]], c = S.cards[o], id = w && typeId(w, a[2]); if (!id) return;
      var s = Math.min(strength(c), CJ_MAX), n = S.cards[id];
      if (n && (n.s || 0) >= s) { n.lv = Math.max(n.lv || 0, c.lv || 0); n.exp = Math.max(n.exp || 0, c.exp || 0); return; }
      S.cards[id] = { lv: Math.max(c.lv || 0, n ? n.lv || 0 : 0), exp: Math.max(c.exp || 0, n ? n.exp || 0 : 0), cap: c.cap, ok: c.ok, last: c.last, streak: c.streak || 0, miss: 0, s: s, j: 1 };
    });
    S.cjT = 1; EXS.forEach(function (E) { E.S.cjT = 1; });
    saveNow();
  })();

  var V = {
    D: D, D0: D0, S: S, W: W, SEC: SEC, RANKS: RANKS, save: save, art: art, card: card, condition: condition, state: state,
    word: function (id) { return W[id]; },
    /* 冠詞つきの見出し */
    head: function (w) { var a = art(w); return (a ? a + ' ' : '') + w.w; },

    /* 捕獲（ブロンズで図鑑へ） */
    capture: function (id, known) {
      rollDay();
      var now = Date.now();
      if (!S.cards[id]) S.cards[id] = { lv: 0, exp: 0, cap: now, ok: now, last: now, streak: 0, known: !!known, miss: 0, s: known ? KNOWN_S : S0, j: 1 };
      var i = S.meet.indexOf(id); if (i >= 0) S.meet.splice(i, 1);
      if (S.day.caught.indexOf(id) < 0) S.day.caught.push(id);
      var r = gain(id, known ? 10 : 5);
      var ls = rankS(S.cards[id]); if (ls > S.cards[id].lv) S.cards[id].lv = ls;   /* 「知ってた」語は s が大きいので、はじめから顔なじみ（読み直したときと同じに） */
      S.lastSeen = now; came();
      save();
      return r;
    },
    /* 野生戦・救出などの答え。正解なら経験値、まちがいならコンディションを下げる（レベルは下げない） */
    answer: function (id, ok, type) {
      rollDay();
      var c = S.cards[id], now = Date.now(), r = { exp: 0, up: 0, back: false, grad: false };
      S.total.answered++;
      if (!c) { save(); return r; }
      if (c.grad && homeAt(c) > now) {
        /* 🎓 卒業した子に、あそび場で会った（里帰りの日ではない）：記憶の計算は変えない */
        c.gp = now; c.last = now; S.lastSeen = now; came();
        if (ok) { S.total.correct++; r = Object.assign(r, gain(id, 3)); }
        else { c.miss = (c.miss || 0) + 1; if (!c.hm) c.hm = now; r.homeSoon = true; }
        save(); return r;
      }
      var st = strength(c), ratio = (now - c.ok) / (st * DUE * DAY);   // 1＝ちょうどしおれ始め。1未満は早め（なつかせる）
      if (ok) {
        S.total.correct++;
        var gapH = (now - c.last) / HOUR;
        r.back = state(id) === 'wild';
        r = Object.assign(r, gain(id, expFor(gapH)));
        if (gapH >= 6) c.streak = (c.streak || 0) + 1;
        if (c.lapse && now - c.lapse < RELEARN * HOUR) {
          /* 覚え直し：まちがえた直後（答えを見たあと）の正解。元気には戻るが、強さは下がったまま（すぐ次の再会が来る）。
             ここで ×2.5 すると、まちがえた分が帳消しになってしまう（Anki の relearning と同じ考え方） */
          r.relearn = true; r.back = false;
          c.ok = now; c.j = 1;
        } else {
          /* 記憶の強さ：しおれてから思い出せたら ×2.5（遅いほど少し多め、最大×2.9）。早めに会ったら、その早さに応じて少なめ */
          var G = GROW;
          var mult = ratio >= 1 ? G * (0.85 + 0.15 * Math.min(2, ratio)) : 1 + (G - 1) * Math.max(0, ratio);
          c.s = Math.max(S0, c.s * mult);
          if (isCj(id)) c.s = Math.min(c.s, CJ_MAX);
          c.ok = now;
          if (c.grad) { c.rc = (c.rc || 0) + 1; delete c.hm; r.home = true; c.j = 1; }   /* 🎓 里帰りで思い出せた：次の里帰りは、もっと先 */
          else if (c.s >= GRAD) { c.grad = now; c.fl = c.fl || now; r.grad = true; }   /* fl＝🌼 広場に花が咲いた時刻（卒業が取り消されても、花は消さない） */
          else balance(id, c);
        }
        var ls = rankS(c); if (ls > c.lv) { c.lv = ls; r.up = ls; }
        delete c.lapse;
        if (r.back) c.rb = (c.rb || 0) + 1;   /* 野生から取り戻した回数（💬 きねん日で「取り戻した回数」に使う） */
        /* 🌶 手ごわい子：そのあと2回続けて正解したら卒業（印を外す。まちがえた回数は残す＝hb に基準を移す） */
        /* 数えるのは1日1回・まちがえた日とは別の日だけ（hd）。まちがえた直後の正解2回で、数分のうちに外れていた（2026-12-22） */
        if (!isCj(id) && c.hot && c.hd !== today()) { c.hd = today(); c.hs = (c.hs || 0) + 1; if (c.hs >= HOT_OK) { c.hot = 0; c.hs = 0; c.hb = c.miss || 0; r.hotGrad = true; } }
      } else {
        /* 🎓 里帰りでまちがえた：卒業を取り消して、ふつうの復習に（約1週間の強さから積み直す。ランクは下げない） */
        if (c.grad) { delete c.grad; delete c.hm; c.rc = 0; c.s = Math.min(c.s, 45); r.ungrad = true; }
        c.streak = 0; c.miss = (c.miss || 0) + 1;
        if (type) c.lt = type;                                           // 前回まちがえた問い方（手ごわい子は、次はちがう聞き方で出す）
        if (!isCj(id)) {
          c.hd = today();
          if (c.hot) c.hs = 0;
          else if (c.miss - (c.hb || 0) >= HOT_MISS) { c.hot = 1; c.hs = 0; r.hotNew = true; }
        }
        c.s = Math.max(S0, c.s * 0.4); c.j = 1;                          // 忘れていたら、強さを4割に
        c.ok = Math.min(c.ok, now - c.s * DAY);                          // コンディションを半分に（まだ敵として残る）
        c.lapse = now;
      }
      c.last = now; S.lastSeen = now; came();
      save();
      return r;
    },
    /* 🌶 手ごわい子（通算3回まちがえた語）。前回まちがえた問い方・自分の覚え方メモ（最大60字）も持つ */
    hot: function (id) { var c = card(id); return !!(c && c.hot && !isCj(id)); },
    lastMiss: function (id) { var c = card(id); return c && c.hot ? (c.lt || '') : ''; },
    note: function (id) { return (S.notes || {})[id] || ''; },
    setNote: function (id, t) {
      t = Array.from(String(t || '').replace(/\s+/g, ' ').trim()).slice(0, 60).join('');
      S.notes = S.notes || {};
      if (t) S.notes[id] = t; else delete S.notes[id];
      save(); return t;
    },
    /* 動作確認用：その語を手ごわい子にする（miss を渡すと「あと1回まちがえたらなる」状態にする） */
    debugHot: function (id, miss) {
      var c = card(id); if (!c || isCj(id)) return false;
      c.hb = 0; c.hs = 0;
      if (miss == null) { c.hot = 1; c.miss = Math.max(c.miss || 0, HOT_MISS); } else { c.hot = 0; c.miss = miss; }
      save(); return true;
    },
    /* 顔見知りチェックで答えられなかった語 → 出会いへ */
    toMeet: function (id) { if (S.meet.indexOf(id) < 0 && !S.cards[id]) S.meet.push(id); save(); },

    /* ---- 出題の候補 ---- */
    faceList: function () {
      return D.words.filter(function (w) { return SEC[w.s].known && !S.cards[w.id] && S.meet.indexOf(w.id) < 0 && inRange(w); });
    },
    meetList: function () {
      var first = S.meet.map(function (id) { return W[id]; }).filter(function (w) { return w && inRange(w); });
      var rest = D.words.filter(function (w) { return !SEC[w.s].known && !S.cards[w.id] && inRange(w); });
      return first.concat(rest);
    },
    /* しおれた・野生に戻りかけのカード（コンディションの低い順） */
    wildList: function () {
      var now = Date.now();
      return Object.keys(S.cards).map(function (id) { return { w: W[id], r: condition(id, now) }; })
        .filter(function (x) { return x.w && x.r < FRESH && inRange(x.w); })   /* 卒業した子は condition＝1 なので、ここには出ない */
        .sort(function (a, b) { return a.r - b.r; })
        .map(function (x) { return x.w; })
        .concat(homeList(now).map(function (id) { return W[id]; }));   /* 🎓 里帰りの子は最後に（多くても HOME_MAX 体） */
    },
    /* 次にしおれ始めるカードの時刻（なければ null） */
    nextWild: function () {
      var t = null;
      Object.keys(S.cards).forEach(function (id) {
        var c = S.cards[id]; if (!W[id] && !cjLive(id)) return;
        if (c.grad) return;
        var at = wiltAt(c);
        if (t === null || at < t) t = at;
      });
      return t;
    },
    /* ランクごとの枚数 [ブロンズ, シルバー, ゴールド, ホロ] */
    rankCounts: function () { var n = [0, 0, 0, 0]; Object.keys(S.cards).forEach(function (id) { if (W[id]) n[S.cards[id].lv]++; }); return n; },
    isCj: isCj, cj: cj, inRange: inRange,
    /* 動詞の、その時制の型のカードの id（その形がなければ null） */
    cjId: function (verbId, tense) { return W[verbId] ? typeId(W[verbId], tense) : null; },
    isType: isType, cjPool: cjPool, cjLive: cjLive, cjTypes: function () { return Object.keys(pools()).filter(cjLive); },
    /* しおれた活用カード（コンディションの低い順） */
    cjWildList: function () {
      var now = Date.now();
      return Object.keys(S.cards).filter(function (id) { return cjLive(id); })
        .map(function (id) { return { id: id, r: condition(id, now) }; })
        .filter(function (x) { return x.r < FRESH; }).sort(function (a, b) { return a.r - b.r; })
        .map(function (x) { return x.id; });
    },
    /* もうすぐしおれる子（hours 時間以内）。いま会いに行けば「なつかせる」（しおれる前のケア） */
    soonList: function (hours) {
      var now = Date.now(), lim = now + (hours || 24) * HOUR;
      return Object.keys(S.cards).filter(function (id) {
        var c = S.cards[id], w = W[id];
        if (isCj(id) ? !cjLive(id) : !w || !inRange(w)) return false;
        if (c.grad || condition(id, now) < FRESH) return false;
        return wiltAt(c) <= lim && now - c.last > HOUR;     // さっき会ったばかりの子は除く
      }).sort(function (a, b) { return wiltAt(S.cards[a]) - wiltAt(S.cards[b]); });
    },
    awayDays: AWAY,
    cameDays: function () { return S.cameN || 0; },
    /* 連続記録：{ n, alive, today, best, week }。dates を渡すとその列で計算（テスト用。渡した列は streakOverride で画面にも使える） */
    streakCalc: streakCalc,
    streak: function (dates, todayStr) {
      if (dates) return streakCalc(dates, todayStr || today());
      var r = streakCalc(STK_OV ? STK_OV.d : S.streak.d, STK_OV && STK_OV.t || today());
      if (!STK_OV) r.best = Math.max(r.best, S.streak.best || 0);
      return r;
    },
    streakOverride: function (dates, todayStr, exps) { STK_OV = dates ? { d: dates, t: todayStr, x: exps } : null; },
    /* 直近 span 日を古い順に：{ st: on／rest／today／off, exp: その日の EXP（記録がなければ null）, dow: 曜日 0〜6 } */
    streakDays: function (span) {
      var t = STK_OV && STK_OV.t || today(), T = dayNo(t), x = {}, src = STK_OV ? STK_OV.x || {} : S.streak.x || {};
      Object.keys(src).forEach(function (k) { x[dayNo(k)] = src[k]; });
      if (!STK_OV && S.day.date === t) x[T] = S.day.exp;
      return streakCalc(STK_OV ? STK_OV.d : S.streak.d, t, span).week.map(function (st, i) {
        var n = T - span + 1 + i;
        return { st: st, exp: n in x ? x[n] : null, dow: new Date(n * 864e5).getUTCDay() };
      });
    },
    /* その日はじめて来たときの最初の結果で、一度だけ返す：{ n, rest, longest }。なければ null */
    streakNote: function () {
      var p = S.streak.pend; if (!p) return null;
      delete S.streak.pend; save();
      return p.day === today() ? p : null;
    },
    /* まぎらわしい語：id の問題で other を選んでまちがえた（新しい順に3つまで）。次からは選択肢に入れて、見分ける練習にする */
    mixed: function (id, other) {
      S.mix = S.mix || {};
      var a = (S.mix[id] || []).filter(function (x) { return x !== other; });
      a.unshift(other); S.mix[id] = a.slice(0, 3);
      S.mixT = S.mixT || {}; S.mixT[pairKey(id, other)] = V.mixLast = Date.now();   /* 🎭 そっくりさん：いつとりちがえたか */
      save();
    },
    /* 🎭 そっくりさん（あそび場）：見分けられた語に経験値（1語につき1日1回）。ランクは上がるが、
     *  2つから選ぶ問いは当てずっぽうでも半分当たるので、記憶の強さ・次に会う日は変えない（2026-12-22 依頼者と決定） */
    twinExp: function (id) {
      rollDay();
      var c = S.cards[id], t = today(); S.lastSeen = Date.now(); came();
      if (!c || c.tx === t) { save(); return { exp: 0, up: 0 }; }
      c.tx = t; var r = gain(id, TWIN_EXP); save(); return r;
    },
    /* 1組をまちがえずに見分けた。☆（1）→ 別の日にもう一度で ★（2）。S.twin[a|b] = { n, d: 日, t }。下がらない */
    twinWin: function (a, b) {
      S.twin = S.twin || {};
      var k = pairKey(a, b), r = S.twin[k], t = today(), n0 = r ? r.n : 0, n = !r ? 1 : r.n === 1 && r.d !== t ? 2 : r.n;
      S.twin[k] = { n: n, d: t, t: Date.now() }; save();
      return { n: n, up: n > n0 };
    },
    twinOf: function (a, b) { return (S.twin || {})[pairKey(a, b)] || null; },
    mixTime: function (a, b) { return (S.mixT || {})[pairKey(a, b)] || 0; },
    mixLast: 0, today: today, rollDay: rollDay,
    mixOf: function (id) { return ((S.mix || {})[id] || []).map(function (x) { return W[x]; }).filter(Boolean); },
    /* ボス戦で勝ったおまけ：記憶の強さを少しだけ足す（卒業の手前まで） */
    bonus: function (id, f) { var c = card(id); if (!c || c.grad) return; c.s = Math.min(c.s * f, 239); save(); },
    grad: function (id) { var c = card(id); return !!(c && c.grad); },
    /* あそび場に出してよい卒業した子（前に会ってから PEEK 日以上。久しぶりの順） */
    peekList: function () {
      var now = Date.now(), at = function (c) { return Math.max(c.ok, c.gp || 0); };
      var all = Object.keys(S.cards).filter(function (id) { var c = S.cards[id]; return c.grad && W[id] && inRange(W[id]) && homeAt(c) > now && now - at(c) >= PEEK_MIN * DAY; })
        .sort(function (a, b) { return at(S.cards[a]) - at(S.cards[b]); });
      /* ① 卒業してから一度も確かめていない子を先に（短い期間にたくさん学ぶと、たまたま当たり続けて卒業した子がいる。2026-12-08 依頼者）
         ② 1週間会っていない子。③ いなければ、もっと最近の子（1日以上あいた子）。それぞれ久しぶりの順 */
      var fresh = all.filter(function (id) { var c = S.cards[id]; return !(c.gp > c.ok); });
      var rest = all.filter(function (id) { return fresh.indexOf(id) < 0; });
      var due = rest.filter(function (id) { return now - at(S.cards[id]) >= PEEK * DAY; });
      return fresh.concat(due.length ? due : rest);
    },
    home: function (id) { var c = card(id); return !!(c && c.grad && homeAt(c) <= Date.now()); },   /* いま里帰り中か */
    /* 🌼 花を咲かせた子（新しい順） */
    flowers: function () { return Object.keys(S.cards).filter(function (id) { return W[id] && (S.cards[id].fl || S.cards[id].grad); }).sort(function (a, b) { return (S.cards[b].fl || S.cards[b].grad) - (S.cards[a].fl || S.cards[a].grad); }); },
    gradCount: function () { return Object.keys(S.cards).filter(function (id) { return W[id] && S.cards[id].grad; }).length; },
    /* 記憶の強さ（日）と、次にしおれるまでの日数（表示用） */
    memory: function (id) { var c = card(id); if (!c) return null; return { s: strength(c), grad: !!c.grad, next: c.grad ? null : (wiltAt(c) - Date.now()) / DAY }; },
    caughtCount: function () { return Object.keys(S.cards).filter(function (id) { return W[id]; }).length; },
    /* 次の進化まで */
    toNext: function (id) { var c = card(id); if (!c || c.lv >= 3) return null; return { now: c.exp - RANKS[c.lv].need, need: RANKS[c.lv + 1].need - RANKS[c.lv].need }; },
    flush: flush,
    reset: function () { clearTimeout(saveT); saveT = 0; try { localStorage.removeItem(KEY); } catch (e) { /* */ } location.reload(); }
  };
  window.V = V;
  /* 共通の効果音（engine/js/audio.js）に、音のオン・オフを伝える */
  window.SfxOn = function () { return S.settings.sound && !S.settings.quiet; };   /* 🔇 音なしモードでは鳴らさない */
})();
