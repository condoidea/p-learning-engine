/* ¡TRACA! EXTRA — 使い分け判断（judgment.tsv の300問）の記録と、出す問題の選び方（画面なし。tests/check-traca-extra.js からも読む）
 *  記録は「答えた」という出来事（イベント）を並べるだけ：S.ev[イベントID] = [問題ID, 時刻, 正解1/0, 迷った1/0, 再挑戦1/0]
 *    ・数字（初見の正解・弱点・次に出す日）は、毎回イベントから数え直す。2台で答えても、イベントIDで重ねずに足せる（shared/cloud.js）
 *    ・初見＝その問題の、再挑戦でない最初のイベント。あとから再挑戦しても上書きしない
 *  弱点：まちがえた・迷った問題。別の日に、迷わずに2回正解すると外れる（まちがえた日のうちの正解は数えない）
 *  説明なし：弱点を解き直すとき、説明（場面・［ ］）がなくても答えが1つに決まる問題（judgment.tsv の bare が 1）は、答えるまで説明を隠す（r.hide）
 *  次に出す目安：まちがえたら翌日、迷って正解したら3日後 */
(function (root) {
  'use strict';
  var DAY = 864e5, DUE_SHARE = 0.4;

  function make(D, S, clock, save) {
    S.ev = S.ev || {};
    var J = {}, BY = {}, now = function () { return clock ? clock() : Date.now(); };
    D.J.forEach(function (j) { J[j.id] = j; });
    function dn(t) { var d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }

    /* イベントから、問題ごとのようすを作る */
    function tally() {
      BY = {};
      Object.keys(S.ev).map(function (k) { return S.ev[k]; }).filter(function (e) { return J[e[0]]; }).sort(function (a, b) { return a[1] - b[1]; }).forEach(function (e) {
        var r = BY[e[0]] || (BY[e[0]] = { n: 0, ok: 0, first: null, last: 0, bad: 0, badDay: 0, clean: [], due: 0 }), d = dn(e[1]);
        r.n++; if (e[2]) r.ok++; r.last = e[1];
        if (r.first == null && !e[4]) r.first = e[2] && !e[3] ? 1 : e[2] ? 0.5 : 0;   /* 1＝迷わずに正解・0.5＝迷って正解・0＝まちがい */
        if (!e[2] || e[3]) {   /* まちがえた・迷った：ここから数え直す */
          r.bad = 1; r.badDay = d; r.clean = []; r.due = d + (e[2] ? 3 : 1);
        } else if (r.bad && d > r.badDay && r.clean.indexOf(d) < 0) {
          r.clean.push(d); r.due = d + 3;
          if (r.clean.length >= 2) { r.bad = 0; r.due = 0; }
        }
      });
    }
    tally();

    function info(id) { return BY[id] || null; }
    function inScope(j, sc) { return !sc || sc === 'all' || sc === 'weak' || j.set === sc || j.set[0] === sc; }
    function pool(sc) { return D.J.filter(function (j) { return inScope(j, sc); }).map(function (j) { return j.id; }); }
    function weak(sc) { return pool(sc).filter(function (id) { return BY[id] && BY[id].bad; }); }
    function due(sc) { var t = dn(now()); return weak(sc).filter(function (id) { return BY[id].due <= t; }).sort(function (a, b) { return BY[a].due - BY[b].due; }); }

    /* 並べた候補から、family（同じ形の問題）・set がかたよらないように n 問をとる。足りなければ制約をゆるめる */
    function spread(cands, n, loose) {
      var out = [], fam = {}, set = {};
      [2, 1, 0].forEach(function (lv) {
        if (lv < 2 && loose === 2) return;
        cands.forEach(function (id) {
          if (out.length >= n || out.indexOf(id) >= 0) return;
          var j = J[id];
          if (lv >= 1 && fam[j.fam]) return;
          if (lv >= 2 && set[j.set] && !loose) return;
          out.push(id); fam[j.fam] = 1; set[j.set] = 1;
        });
      });
      return out.slice(0, n);
    }
    /* 1つの範囲から n 問：期限の来た弱点（最大4割）→ 未出 → 残りの弱点 → 間のあいた既出 */
    function pickFrom(sc, n, mode, taken) {
      var all = pool(sc).filter(function (id) { return taken.indexOf(id) < 0; });
      var d = due(sc).filter(function (id) { return all.indexOf(id) >= 0; }), fresh = shuffle(all.filter(function (id) { return !BY[id]; }));
      var seen = shuffle(all.filter(function (id) { return BY[id] && d.indexOf(id) < 0; })).sort(function (a, b) { return BY[a].last - BY[b].last; });
      if (mode === 'weak') {
        var w = weak(sc).filter(function (id) { return all.indexOf(id) >= 0; }).sort(function (a, b) { return BY[a].due - BY[b].due; });
        return spread(w, n, 1);
      }
      var k = Math.floor(n * DUE_SHARE), loose = sc && sc.length === 3 ? 1 : 0;   /* セット1つに絞ったときは set の分散はしない */
      var head = spread(d, k, loose), cands = head.concat(fresh, d, seen);
      return spread(cands, n, loose);
    }
    function weakCount(sc) { return weak(sc).length; }

    /* ラウンドを閉じる。閉じたラウンドの番号は S.jx に残す（同期のとき、キーがないだけだと「閉じた」ことが伝わらない。Issue #15）。番号は新しい100個まで */
    function rid(r) { return r.rid || 'o' + r.t0; }
    function end() {
      if (!S.jr) return;
      S.jx = S.jx || {}; S.jx[rid(S.jr)] = now(); delete S.jr;
      var k = Object.keys(S.jx); if (k.length > 100) k.sort(function (a, b) { return S.jx[a] - S.jx[b]; }).slice(0, k.length - 100).forEach(function (x) { delete S.jx[x]; });
    }
    var C = {
      J: J, info: info, tally: tally, weakCount: weakCount, pool: pool, today: function () { return dn(now()); },
      /* 範囲の数字：問題数・未出・初見の正解（迷って正解も正解）と分母 */
      stat: function (sc) {
        var ids = pool(sc), tried = ids.filter(function (id) { return BY[id] && BY[id].first != null; });
        return { all: ids.length, fresh: ids.filter(function (id) { return !BY[id]; }).length, tried: tried.length, firstOk: tried.filter(function (id) { return BY[id].first > 0; }).length, weak: weak(sc).length };
      },
      /* 1回分の問題。sc＝'all'（総合）・'T'・'R'・セットID・'weak'。総合は T と R をまぜる（5問：T3R2 と T4R1 を交互、10問：T7R3） */
      round: function (sc, n) {
        var ids;
        if (sc === 'all' || sc === 'weak') {
          var alt = S.jalt = (S.jalt || 0) + 1, nt = n >= 10 ? 7 : alt % 2 ? 3 : 4, mode = sc === 'weak' ? 'weak' : '';
          var t = pickFrom('T', nt, mode, []), r = pickFrom('R', n - t.length, mode, t);
          if (t.length + r.length < n) t = t.concat(pickFrom('T', n - t.length - r.length, mode, t.concat(r)));
          ids = shuffle(t.concat(r));
        } else ids = shuffle(pickFrom(sc, n, '', []));
        return C.start(ids, sc);
      },
      /* 決まった問題で始める（再挑戦・テスト）。選択肢の順は、ここで決めて保存する（中断から戻っても同じ） */
      start: function (ids, sc, retry) {
        var ord = {}, prev = [];
        ids.forEach(function (id) {
          var o, k = 0;
          /* 正解の位置が、続けて同じにならないように */
          do { o = shuffle(J[id].opts); k++; } while (k < 6 && prev.length >= 2 && prev.slice(-2).every(function (p) { return o.indexOf(J[id].key) === p; }));
          prev.push(o.indexOf(J[id].key)); ord[id] = o;
        });
        /* 説明を隠す問題：弱点の復習か、時期の来た弱点。始めるときに決めて保存する（中断から戻っても同じ） */
        var t = dn(now()), hide = {};
        ids.forEach(function (id) { if (J[id].bare && BY[id] && BY[id].bad && (sc === 'weak' || BY[id].due <= t)) hide[id] = 1; });
        end();   /* 前のラウンドは終わり（ほかの端末の記録と合わせても、もどらない） */
        S.jr = { rid: now().toString(36) + Math.random().toString(36).slice(2, 7), ids: ids, ord: ord, hide: hide, at: 0, ans: {}, sc: sc, retry: retry ? 1 : 0, fresh: ids.filter(function (id) { return !BY[id]; }), t0: now() };
        save(); return S.jr;
      },
      run: function () { return S.jr && S.jr.ids && S.jr.at < S.jr.ids.length ? S.jr : null; },
      /* 答えを確定する（1問に1回だけ）。u＝迷った */
      answer: function (id, pick, u) {
        var r = S.jr; if (!r || r.ans[id]) return null;
        var ok = J[id].key === pick ? 1 : 0, k = now().toString(36) + Math.random().toString(36).slice(2, 8);
        r.ans[id] = { p: pick, ok: ok, u: u ? 1 : 0, ev: k };
        S.ev[k] = [id, now(), ok, u ? 1 : 0, r.retry];
        tally(); save();
        return r.ans[id];
      },
      /* 答えたあとで「迷った」を付け外しした */
      unsure: function (id, u) {
        var r = S.jr, a = r && r.ans[id]; if (!a) return;
        a.u = u ? 1 : 0; S.ev[a.ev][3] = a.u; tally(); save();
      },
      next: function () { if (S.jr) { S.jr.at++; save(); } },
      quit: function () { end(); save(); }
    };
    return C;
  }
  if (typeof module !== 'undefined') module.exports = make;
  root.TracaJudge = make;
})(typeof window !== 'undefined' ? window : globalThis);
