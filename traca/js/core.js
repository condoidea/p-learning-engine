/* ¡TRACA! — 記憶と、出す文の選び方（画面なし。tests/check-traca-core.js からも読む）
 *  新しい文は、学習者が課とセットを選んだときだけ出す。アプリが選ぶのは復習だけ：review('mix'＝課をまたいでまぜる／'weak'＝苦手から, 課)。
 *  覚える文（D.SETS）のほかに、確認用の文がある：同じ文法の「初めて聞く文」をディクテーションに少しだけ出す。覚える対象にも「覚えた」の数にも入れない。
 *  別の日に、訳だけを見てまちがえずに置けて「覚えた」。その日のうちに何回できても「覚えた」にしない（練習中の成績は当てにならない：L15 L32）。
 *  強さ s の考え方は単語アプリ（vocab/js/core.js）と同じ：日をあけて思い出せたら ×2.5、まちがえたら ×0.4〔数値は推論〕 */
(function (root) {
  'use strict';
  var DAY = 864e5, S0 = 1.2, GROW = 2.5, MAX = 240, DUE = 0.7, REVIEW = 8, FEW = 5, MANY = 10;

  function make(D, store, clock) {
    var S = store.load() || {}, PB = {};
    ['lit', 'done', 'save', 'seen', 'sn', 'va', 'miss', 'at', 'st'].forEach(function (k) { S[k] = S[k] || {}; });
    S.days = S.days || []; S.set = S.set || { snd: 1 };
    D.POINTS.forEach(function (p) { PB[p.id] = p; });
    function now() { return clock ? clock() : Date.now(); }
    function dn(t) { var d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
    /* lessons は、コース一覧（courses/registry.js）の進み具合用：覚えた文 */
    function save() { S.lessons = {}; Object.keys(S.sn).forEach(function (s) { if (S.sn[s].lv === 2) S.lessons[s] = { done: 1 }; }); store.save(S); }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function uniq(a) { return a.filter(function (s, i) { return a.indexOf(s) === i; }); }
    var CORE = [].concat.apply([], D.SETS.map(function (x) { return x.ids; }));
    function has(s) { return CORE.indexOf(s) >= 0; }

    function dueOf(c) { return Math.max(dn(c.ok) + 1, dn(c.ok + c.s * DUE * DAY)); }
    /* 期限の早い順。同じ期限なら今日まだ見ていない文、苦手な文の順 */
    function due() {
      var today = dn(now()), rank = {};
      return shuffle(Object.keys(S.sn)).filter(function (s) {
        if (!has(s) || S.sn[s].reviewDay === today) return false;
        var day = dueOf(S.sn[s]);
        if (day > today) return false;
        rank[s] = { day: day, seen: +(S.seen[s] === today), weak: bad(s) };
        return true;
      }).sort(function (a, b) {
        return rank[a].day - rank[b].day || rank[a].seen - rank[b].seen || rank[b].weak - rank[a].weak;
      });
    }
    function inL(s, n) { return !n || D.SENT[s].n === +n; }
    /* 苦手の度合い：その文をまちがえた分 ＋ その文の文法をまちがえた分 */
    function bad(s) { var ps = petals(s); return ((S.sn[s] || {}).w || 0) * 2 + (ps.length ? Math.max.apply(null, ps.map(function (p) { return S.miss[p] || 0; })) : 0); }
    function mark(s, ok) { petals(s).forEach(function (p) { S.miss[p] = Math.max(0, (S.miss[p] || 0) + (ok ? -1 : 2)); }); }
    /* その文の文法（ツボ）。色と文法メモに使う */
    function petals(sid) {
      var o = [];
      D.QS.forEach(function (q) { if (q.s === sid && o.indexOf(q.p) < 0) o.push(q.p); });
      D.POINTS.forEach(function (p) { if (o.indexOf(p.id) < 0 && p.see.concat(p.ex).indexOf(sid) >= 0) o.push(p.id); });
      if (!o.length) D.PAIRS.forEach(function (p) { if (p[0] === sid) o = petals(p[1]); else if (p[1] === sid) o = petals(p[0]); });
      return o;
    }
    function bare(t) { return t.replace(/[.,?!¿¡«»:]/g, ''); }
    /* 文法の形をまちがえたときの理由（問題データから） */
    function why(sid, t) {
      var w = ''; t = bare(t).toLowerCase();
      D.QS.forEach(function (q) {
        if (q.s !== sid || q.k === 'ear') return;
        (q.bl ? q.bl.map(function (b) { return [b[1], b[2]]; }) : q.opts.slice(1)).forEach(function (o) { if (o[0].toLowerCase() === t) w = w || o[1]; });
      });
      return w;
    }
    /* 要のカード（その文の文法が問われる所）。通常課は focus.js の印、EXTRA は hot。誤答のないカードは除く */
    function focus(sid) { var x = D.SENT[sid]; return (x.foc || x.hot || []).filter(function (i) { return x.build[i][1]; }); }
    /* 動詞など、意味の中心になる語か（短い働きの語は後回し） */
    function heavy(c) { return bare(c[0]).length > 4; }

    // 訳からの別解。表示済みの句を除いた、元のカード位置。
    var alternatives = {
      '03t18': [1,2,0], '05t03': [2,3,1], '06t10': [1,2,0],
      '08t01': [1,2,0], '09b05': [3,4,2], '09t12': [1,2,0],
      '09t14': [1,2,0], '09t17': [1,2,0], '09t18': [1,2,0],
      '09t20': [1,2,0], '09t21': [2,3,0], '10t17': [2,3,1],
      '12b05': [2,3,0,1], '13t01': [2,1], '13t07': [2,1],
      '13b02': [2,3,4,0,1], '13t20': [2,3,0,1], '13t21': [2,3,0,1],
      '13t22': [1,2,0], '14b02': [2,3,0]
    };
    var C = {
      S: S, D: D, PB: PB, save: save, petals: petals, focus: focus, bare: bare, why: why, bad: bad, isCore: has,
      due: function (n) { return due().filter(function (s) { return inL(s, n); }); },
      known: function (n) { return Object.keys(S.sn).filter(function (s) { return has(s) && inL(s, n) && S.sn[s].lv === 2; }).length; },
      /* 一度でもカードで置いた、覚える文 */
      learned: function (n) { return CORE.filter(function (s) { return S.sn[s] && inL(s, n); }); },
      /* その課を開いて練習した日（記録がなければ、その課の文にふれた日） */
      visit: function (n) { S.at[n] = dn(now()); save(); },
      last: function (n) { return S.at[n] || CORE.reduce(function (m, s) { return inL(s, n) ? Math.max(m, S.seen[s] || 0) : m; }, 0); },
      CORE: CORE,
      /* 確認用の文を n 個：まちがえた文法を先に、会っていない文を先に。ids＝いま練習している文（その文法から選ぶ） */
      extra: function (ids, n) {
        var ps = {}; ids.forEach(function (s) { petals(s).forEach(function (p) { ps[p] = 1; }); });
        var cnt = {}, pool = shuffle(Object.keys(D.SENT)).filter(function (s) { return !has(s) && petals(s).some(function (p) { return ps[p]; }); });
        function rank(s) { return Math.max.apply(null, petals(s).map(function (p) { return ps[p] ? S.miss[p] || 0 : 0; })); }
        pool.sort(function (a, b) { return (S.va[a] || 0) - (S.va[b] || 0) || rank(b) - rank(a); });
        /* 同じ文法ばかりにならないように1つずつ */
        return pool.filter(function (s) { var p = petals(s).filter(function (x) { return ps[x]; })[0]; return (cnt[p] = (cnt[p] || 0) + 1) === 1; }).concat(pool).filter(function (s, i, a) { return a.indexOf(s) === i; }).slice(0, n);
      },
      /* 確認用の文を置いた */
      tried: function (sid, ok) { S.va[sid] = now(); S.seen[sid] = dn(now()); delete S.save[sid]; mark(sid, ok); save(); },
      /* 復習の1回分。n＝課（なければ全部の課）。ids＝訳だけを見て置く文、due＝そのうち時期が来ている数、extra＝確認用の文
       *  どちらも「あとで復習」を付けた文が先。mix：時期の来た文。5文に足りなければ、間のあいた文で足す。weak：苦手の度合いの順 */
      review: function (mode, n) {
        var all = C.learned(n), keep = Object.keys(S.save).filter(function (s) { return D.SENT[s] && inL(s, n); }), d = C.due(n), ids;
        if (mode === 'weak') ids = shuffle(all).sort(function (a, b) { return bad(b) - bad(a) || S.sn[a].s - S.sn[b].s; });
        else { ids = d.slice(0, REVIEW); ids = ids.concat(shuffle(all).filter(function (s) { return ids.indexOf(s) < 0; }).sort(function (a, b) { return (S.seen[a] || 0) - (S.seen[b] || 0) || S.sn[a].ok - S.sn[b].ok; }).slice(0, Math.max(0, 5 - ids.length))); }
        ids = uniq(keep.concat(ids)).slice(0, REVIEW);
        return { ids: shuffle(ids), due: ids.filter(function (s) { return d.indexOf(s) >= 0; }).length, extra: ids.length ? C.extra(ids, 3).filter(function (s) { return ids.indexOf(s) < 0; }) : [] };
      },
      /* カードの用意。full＝訳から：動かせる句（pre＝主語、時・場所の句）は最初から置き、残りの語を全部（長い文は10まで）、でなければポイントの5語だけ。
       *  要のカード（focus）は、かならず空欄にして、その誤答を先に出す（誤答は2枚までなので、選ばないと要の文法が問われないことがある）。
       *  何番目を抜くかは、その文に会った回数 n でずらす（同じ文でも、回ごとに抜く所が変わる） */
      cards: function (sid, full) {
        var ch = D.SENT[sid].build, idx = ch.map(function (_, i) { return i; }).filter(function (i) { return !full || (D.SENT[sid].pre || []).indexOf(i) < 0; }), max = full ? MANY : FEW, n = (S.sn[sid] || {}).n || 0, foc = focus(sid).filter(function (i) { return idx.indexOf(i) >= 0; });
        if (idx.length > max) {
          var key = idx.filter(function (i) { return foc.indexOf(i) < 0 && ch[i][1] && why(sid, ch[i][1]); }), rest = idx.filter(function (i) { return key.indexOf(i) < 0 && foc.indexOf(i) < 0; });
          rest = rest.filter(function (i) { return heavy(ch[i]); }).concat(rest.filter(function (i) { return !heavy(ch[i]); }));
          var k = rest.length ? n * 2 % rest.length : 0;
          /* 文法の形だけで入りきらないときは、そこも回ごとにずらす */
          if (foc.length + key.length > max && key.length) { var j = n * 2 % key.length; key = key.slice(j).concat(key.slice(0, j)); }
          idx = uniq(foc.concat(key, rest.slice(k), rest.slice(0, k))).slice(0, max).sort(function (a, b) { return a - b; });
        }
        /* まぜる「まちがいの語」：要のカード、理由のある文法の形、ほか、の順。文にある語と同じつづりは使わない */
        var words = ch.map(function (c) { return bare(c[0]).toLowerCase(); }), bad = shuffle(idx).filter(function (i) { return ch[i][1] && words.indexOf(bare(ch[i][1]).toLowerCase()) < 0; });
        function turn(i) { return foc.indexOf(i) >= 0 ? 0 : why(sid, ch[i][1]) ? 1 : 2; }
        bad = [0, 1, 2].reduce(function (o, k) { return o.concat(bad.filter(function (i) { return turn(i) === k; })); }, []).slice(0, idx.length > 8 ? 1 : 2);
        return { hide: idx, alternative: full && alternatives[sid], cards: shuffle(idx.map(function (i) { return { t: bare(ch[i][0]), at: i }; }).concat(bad.map(function (i) { return { t: bare(ch[i][1]), at: -1, target: i }; }))) };
      },
      /* 文を置き終えた。test＝訳だけを見て置いた復習。戻り値 known：いま「覚えた」になった */
      built: function (sid, ok, o) {
        o = o || {};
        var t = now(), c = S.sn[sid], r = {}, fresh = S.seen[sid] !== dn(t);
        if (S.days[S.days.length - 1] !== dn(t)) { S.days.push(dn(t)); if (S.days.length > 400) S.days.shift(); }
        S.seen[sid] = dn(t); mark(sid, ok);
        if (!c) c = S.sn[sid] = { s: S0, ok: t, lv: 1, n: 0 };
        c.n = (c.n || 0) + 1; c.w = Math.max(0, (c.w || 0) + (ok ? -1 : 2));
        S.lit[sid] = S.lit[sid] || {}; petals(sid).forEach(function (p) { S.lit[sid][p] = 1; });
        if (!S.done[sid]) S.done[sid] = o.shape || 'peony';
        if (o.test) {
          c.reviewDay = dn(t);
          delete S.save[sid];
          if (!ok) { c.s = Math.max(S0, Math.min(6, c.s * 0.4)); c.ok = t; }
          else if (fresh && dn(t) > dn(c.ok)) {
            c.s = Math.min(MAX, c.s * (dueOf(c) <= dn(t) ? GROW : 1 + (GROW - 1) * 0.5 * Math.min(1, (t - c.ok) / (c.s * DUE * DAY)))); c.ok = t;
            if (c.lv < 2) { c.lv = 2; r.known = 1; }
          }
        }
        save(); return r;
      },
      /* 聞く・シャドウイングで今日ふれた文。すぐあとに訳から置けても「日をあけて思い出せた」には数えない */
      met: function (ids) { ids.forEach(function (s) { S.seen[s] = dn(now()); }); save(); },
      /* 来た日が続いている数（2日までの休みは続きとみなす） */
      streak: function () { var a = S.days, n = a.length ? 1 : 0; if (!n || dn(now()) - a[a.length - 1] > 3) return 0; for (var i = a.length - 1; i > 0 && a[i] - a[i - 1] <= 3; i--) n++; return n; },
      /* 移動中モードで、アプリが選ぶ文：mix（まぜて）／weak（苦手）／today（今日ふれた文） */
      playlist: function (mode) {
        var t = dn(now());
        if (mode === 'today') return Object.keys(D.SENT).filter(function (s) { return S.seen[s] === t; });
        var met = CORE.filter(function (s) { return S.sn[s] || S.seen[s]; }), keep = Object.keys(S.save).filter(function (s) { return D.SENT[s]; });
        if (mode === 'weak') return uniq(keep.concat(met.filter(function (s) { return S.sn[s]; }).sort(function (a, b) { return bad(b) - bad(a) || S.sn[a].s - S.sn[b].s; }))).slice(0, 12);
        /* 対になる文・問いと答え（PAIRS）は、はなさずに順番どおり続けて流す */
        var unit = {};
        D.PAIRS.forEach(function (p) { var a = p.filter(function (s) { return met.indexOf(s) >= 0; }); if (a.length > 1 && !a.some(function (s) { return unit[s]; })) a.forEach(function (s) { unit[s] = a; }); });
        var out = []; shuffle(met).forEach(function (s) { if (out.indexOf(s) < 0) out = out.concat(unit[s] || [s]); });
        return out.slice(0, 40);
      },
      today: function () { return dn(now()); },
      /* やった練習。S.st['課:セット'] のビット（1 聞く・2 シャドウイング・4 ディクテーション・8 訳から）。
       *  最後の番号のセットは「まとめて全部」：まとめてやれば各セットも、各セットをみなやればまとめても、やったことになる */
      tick: function (n, i, w) { var k = n + ':' + i; S.st[k] = (S.st[k] || 0) | 1 << w; save(); },
      did: function (n, i) {
        var k = D.LESSONS[n - 1].sets.length, whole = S.st[n + ':' + k] || 0, and = 15;
        if (i < k) return (S.st[n + ':' + i] || 0) | whole;
        for (var j = 0; j < k; j++) and &= S.st[n + ':' + j] || 0;
        return whole | and;
      },
      /* 課のうち、やった練習の割合（0〜1） */
      part: function (n) {
        var k = D.LESSONS[n - 1].sets.length, c = 0;
        for (var i = 0; i < k; i++) for (var w = 0; w < 4; w++) c += C.did(n, i) >> w & 1;
        return c / (k * 4);
      }
    };
    return C;
  }
  if (typeof module !== 'undefined') module.exports = make;
  root.TracaCore = make;
})(typeof window !== 'undefined' ? window : globalThis);
