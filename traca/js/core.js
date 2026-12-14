/* ¡TRACA! — 記憶と出題（画面なし。tests/check-traca-core.js からも読む）
 *  復習の単位は「ツボ」。文を増やしても復習は増えず、出る文が入れかわる。
 *  強さ s の考え方は単語アプリ（vocab/js/core.js）と同じ：日をあけて思い出せたら ×2.5、まちがえたら ×0.4〔数値は推論〕
 *  lv：1 習った／2 別の文で正解した／3 覚えた＝習った日の翌日以降に、別の文2つで正解した */
(function (root) {
  'use strict';
  var DAY = 864e5, S0 = 1.2, SKIP = 6, GROW = 2.5, MAX = 240, DUE = 0.7, REVIEW_MAX = 8;

  function make(D, store, clock) {
    var S = store.load() || {}, QB = {}, PB = {};
    ['pts', 'q', 'lit', 'done', 'weak', 'save', 'seen', 'lessons'].forEach(function (k) { S[k] = S[k] || {}; });
    S.days = S.days || []; S.set = S.set || { snd: 1 };
    D.QS.forEach(function (q) { QB[q.id] = q; }); D.POINTS.forEach(function (p) { PB[p.id] = p; });
    function now() { return clock ? clock() : Date.now(); }
    function dn(t) { var d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
    /* lessons は、コース一覧（courses/registry.js）の進み具合用 */
    function save() { D.POINTS.forEach(function (p) { if (S.pts[p.id] && S.pts[p.id].lv === 3) S.lessons[p.id] = { done: 1 }; }); store.save(S); }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

    function learned(p) { return !!S.pts[p]; }
    function dueDay(p) { var c = S.pts[p]; return Math.max(dn(c.ok) + 1, dn(c.ok + c.s * DUE * DAY)); }
    function due() { return D.POINTS.filter(function (p) { return learned(p.id) && dueDay(p.id) <= dn(now()); }).map(function (p) { return p.id; }).sort(function (a, b) { return dueDay(a) - dueDay(b); }); }
    function fresh() { return D.POINTS.filter(function (p) { return !learned(p.id); }).map(function (p) { return p.id; }); }
    function weakList() { return Object.keys(S.weak).filter(function (id) { return QB[id] && learned(QB[id].p) && S.weak[id] < dn(now()); }); }
    function petals(sid) { var o = []; D.QS.forEach(function (q) { if (q.s === sid && o.indexOf(q.p) < 0) o.push(q.p); }); return o; }

    /* 使っていない文の中から、いちばん前に出た（まだ出ていない）問題を選ぶ */
    function choose(p, n, used, f) {
      var out = [];
      shuffle(D.QS.filter(function (q) { return q.p === p && f(q); })).sort(function (a, b) { return ((S.q[a.id] || {}).t || 0) - ((S.q[b.id] || {}).t || 0); })
        .forEach(function (q) { if (out.length < n && !used[q.s]) { used[q.s] = 1; out.push(q); } });
      return out;
    }
    /* 同じツボが続かないように並べる */
    function spread(qs) {
      var rest = shuffle(qs), out = [];
      while (rest.length) {
        var last = out.length ? out[out.length - 1].p : '', i = rest.findIndex(function (q) { return q.p !== last; });
        out.push(rest.splice(i < 0 ? 0 : i, 1)[0]);
      }
      return out;
    }

    var C = {
      S: S, D: D, QB: QB, PB: PB, save: save, learned: learned, due: due, fresh: fresh, petals: petals, weakList: weakList, spread: spread, choose: choose,
      /* 1回分の流れ。steps：{t:'q', q} ／ {t:'probe', p}（腕試し）／ {t:'mix', ps}（新しいツボを、別の文で混ぜて） */
      plan: function (o) {
        o = o || {};
        var used = {}, ear = function (q) { return o.sound !== false || q.k !== 'ear'; }, rev = [], d = due();
        weakList().slice(0, 4).forEach(function (id) { var q = QB[id]; if (ear(q) && !used[q.s]) { used[q.s] = 1; rev.push(q); } });
        d.forEach(function (p) { if (rev.length < REVIEW_MAX) rev = rev.concat(choose(p, Math.min(2, REVIEW_MAX - rev.length), used, function (q) { return q.r === 'x' && ear(q); })); });
        var nf = rev.length <= 4 ? 2 : rev.length <= 6 ? 1 : 0, news = fresh().slice(0, nf), FILL = 12 - news.length * 7;
        /* 問題が少ない日は、弱いツボから足して12問ほどに（早めに会った分は、強さが少しだけ伸びる） */
        D.POINTS.map(function (p) { return p.id; }).filter(learned).sort(function (a, b) { return S.pts[a].s - S.pts[b].s; })
          .forEach(function (p) { if (rev.length < FILL) rev = rev.concat(choose(p, Math.min(2, FILL - rev.length), used, function (q) { return q.r === 'x' && ear(q); })); });
        var steps = spread(rev).map(function (q) { return { t: 'q', q: q }; });
        news.forEach(function (p) { steps.push({ t: 'probe', p: p }); });
        if (news.length) steps.push({ t: 'mix', ps: news });
        return { steps: steps, used: used, news: news, total: rev.length + news.length * 7 };
      },
      learn: function (p, skip) { if (!S.pts[p]) S.pts[p] = { s: skip ? SKIP : S0, ok: now(), d0: dn(now()), lv: skip ? 2 : 1, xs: {}, skip: skip ? 1 : 0 }; save(); },
      /* 答えた。retry＝まちがえたあとの再挑戦、probe＝腕試し（どちらも記憶の強さは変えない）。戻り値：{lv: 上がった段, full: 完成した文の形} */
      answer: function (q, ok, o) {
        o = o || {};
        var t = now(), c = S.pts[q.p], r = {}, e = S.q[q.id] || { c: 0, w: 0 };
        e.t = t; if (ok) e.c++; else e.w++; S.q[q.id] = e; S.seen[q.s] = dn(t);
        if (S.days[S.days.length - 1] !== dn(t)) { S.days.push(dn(t)); if (S.days.length > 400) S.days.shift(); }
        if (ok && !o.retry) {
          S.lit[q.s] = S.lit[q.s] || {}; S.lit[q.s][q.p] = 1;
          if (!S.done[q.s] && petals(q.s).every(function (p) { return S.lit[q.s][p]; })) { S.done[q.s] = o.shape || 'peony'; r.full = S.done[q.s]; }
        }
        if (o.probe || o.retry || !c) { save(); return r; }
        if (ok) {
          delete S.weak[q.id]; if (S.save[q.s]) delete S.save[q.s];
          var ratio = (t - c.ok) / (c.s * DUE * DAY);
          if (!(c.lapse && t - c.lapse < 6 * 36e5)) c.s = Math.min(MAX, c.s * (dueDay(q.p) <= dn(t) ? GROW : 1 + (GROW - 1) * 0.5 * Math.max(0, Math.min(1, ratio))));
          c.ok = t;
          if (q.r === 'x') {
            var lv = c.lv;
            c.lv = Math.max(c.lv, 2);
            if (dn(t) > c.d0) { c.xs[q.s] = 1; if (Object.keys(c.xs).length >= 2) c.lv = 3; }
            if (c.lv > lv) r.lv = c.lv;
          }
        } else {
          S.weak[q.id] = dn(t); c.s = Math.max(S0, Math.min(6, c.s * 0.4)); c.ok = t; c.lapse = t; c.xs = {};
        }
        save(); return r;
      },
      /* 来た日が続いている数（2日までの休みは続きとみなす） */
      streak: function () { var a = S.days, n = a.length ? 1 : 0; if (!n || dn(now()) - a[a.length - 1] > 3) return 0; for (var i = a.length - 1; i > 0 && a[i] - a[i - 1] <= 3; i--) n++; return n; },
      /* 移動中モードで流せる文（習ったツボの見本・仲間の文と、もう答えた文だけ） */
      heard: function () {
        var o = {};
        D.POINTS.forEach(function (p) { if (learned(p.id)) { p.see.concat(p.ex).forEach(function (s) { o[s] = 1; }); D.QS.forEach(function (q) { if (q.p === p.id && (q.r === 'm' || S.q[q.id])) o[q.s] = 1; }); } });
        D.PAIRS.forEach(function (p) { if (o[p[1]]) o[p[0]] = 1; });
        return Object.keys(D.SENT).filter(function (s) { return o[s]; });
      },
      /* mode：today／weak／all。対になる文は続けてならべる */
      playlist: function (mode) {
        var h = C.heard(), t = dn(now()), ps = {}, pick = h;
        if (mode === 'today') pick = h.filter(function (s) { return S.seen[s] === t; });
        if (mode === 'weak') {
          Object.keys(S.weak).forEach(function (id) { if (QB[id]) ps[QB[id].p] = 1; });
          D.POINTS.filter(function (p) { return learned(p.id); }).sort(function (a, b) { return S.pts[a.id].s - S.pts[b.id].s; }).slice(0, 2).forEach(function (p) { ps[p.id] = 1; });
          pick = h.filter(function (s) { return S.save[s] || petals(s).some(function (p) { return ps[p]; }); });
        }
        var out = [], put = {};
        pick.forEach(function (s) {
          var pair = D.PAIRS.filter(function (p) { return p.indexOf(s) >= 0; })[0];
          (pair || [s]).forEach(function (x) { if (!put[x] && h.indexOf(x) >= 0) { put[x] = 1; out.push(x); } });
        });
        return out;
      },
      today: function () { return dn(now()); }
    };
    return C;
  }
  if (typeof module !== 'undefined') module.exports = make;
  root.TracaCore = make;
})(typeof window !== 'undefined' ? window : globalThis);
