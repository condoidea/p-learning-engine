/* =========================================================
 * shared/cloud.js — クラウド保存（Supabase）
 *  端末の保存（localStorage）はそのまま使い、ログインした端末だけ、その中身をクラウドにも置く。
 *    ・アプリは今までどおり localStorage を読み書きするだけ（アプリ側の変更なし）
 *    ・このファイルが localStorage の変化を見つけてクラウドへ上げ、他の端末の変化を取りこむ
 *    ・ログインしていない／設定がないときは何もしない（今までどおり端末だけ）
 *  全アプリの入口の <head> の最初で読み込む（アプリが記録を読む前に）。
 *  設定・ログイン・履歴からの復元は cloud.html。Supabase の準備は docs/クラウド保存.md。
 *
 *  クラウドの単位は localStorage のキー1つ（値は文字列のまま）。
 *    cloud.auth   ログイン情報（この端末だけ）
 *    cloud.meta   キーごとに「最後にクラウドとそろえたときの中身（ハッシュ）と、クラウド側の更新時刻」
 *  両方で変わっていたら、
 *    ・単語アプリの進み具合（vocab.〜.v1・plaza.〜.v1）は、単語ごとに合わせる（どちらで覚えた語も残る）
 *    ・思い出アルバム（vocab.album〜）は、月ごとに合わせる（片方にしかない月も残る）
 *    ・ほかの記録は、あとで変えたほうを残す
 *  合わせる前・負けたほうの版は、クラウドの履歴（kv_history）に置く。
 * ========================================================= */
(function () {
  'use strict';
  /* Supabase のプロジェクト（Project Settings → API）。anon key は公開してよい鍵（中身は行単位の権限で守る） */
  var SB_URL = 'https://iuhgjbvlklznuhmnwsbo.supabase.co';
  var SB_ANON = 'sb_publishable_ZvJywJ40bY7E-G8ZY7300Q_Ijx4OJlj';

  var AUTH_KEY = 'cloud.auth', META_KEY = 'cloud.meta';
  var PAGE_START = Date.now();
  var LOGIN_URL = document.currentScript && document.currentScript.src ? new URL('../cloud.html', document.currentScript.src).href : 'cloud.html';
  var LS = null;
  try { LS = window.localStorage; } catch (e) { /* 保存領域が使えない環境 */ }
  var getRaw = LS ? Storage.prototype.getItem : null;
  function lsGet(k) { try { return getRaw.call(LS, k); } catch (e) { return null; } }
  function lsSet(k, v) { if (v == null) LS.removeItem(k); else LS.setItem(k, v); }
  /* start() で差しかえる前の書きこみ（取りこんだ記録を、そのまま置くとき） */
  var setRaw = LS ? Storage.prototype.setItem : null, remRaw = LS ? Storage.prototype.removeItem : null;
  function lsPut(k, v) { if (v == null) remRaw.call(LS, k); else setRaw.call(LS, k, v); }
  function readJSON(k) { try { return JSON.parse(lsGet(k)) || null; } catch (e) { return null; } }
  function writeJSON(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) { /* 容量不足 */ } }

  /* 同期するキー：テスト用・お試し用・このファイル自身・お知らせの既読・広場の街の段階（語数から計算しなおせる）・合同卒業式をもう見たか（gradday）は端末ごと */
  function tracked(k) { return !/^cloud\.|^le\.news\.|^vocab\.(townmax|domeseen|flmax|flseen|deckseen|gradday)|e2e|sandbox/.test(k); }
  function localKeys() {
    var a = [];
    try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && tracked(k)) a.push(k); } } catch (e) { /* */ }
    return a;
  }
  /* ---------- 単語アプリの進み具合を、単語ごとに合わせる（2026-12-17） ----------
   *  以前は記録を丸ごとどちらか一方にしていたので、2台で学ぶと、片方で覚えた語が消えて、また新しい語として出ていた。
   *  a・b は保存の文字列。合わせられない（形がちがう・片方がない）ときは null */
  function mergeable(k) { return /^(vocab|plaza)\.(?!deck\.|with\.|decks\.v1$).+\.v1$/.test(k) || k === 'traca.extra.v1'; }
  function uniq(a, b) { var o = {}; return (a || []).concat(b || []).filter(function (x) { if (o[x]) return false; o[x] = 1; return true; }); }
  function dayNum(d) { var m = /^(\d+)-(\d+)-(\d+)$/.exec(String(d)); return m ? m[1] * 10000 + m[2] * 100 + +m[3] : 0; }
  function maxOf(out, x, y, ks) { ks.forEach(function (k) { var n = Math.max((x || {})[k] || 0, (y || {})[k] || 0); if (n) out[k] = n; }); }
  function mergeCard(x, y) {
    if (!x || !y) return x || y;
    /* 最後に答えたほうを使う（同じ時刻なら、強いほう）。ランクと経験値は下げない */
    var n = (y.last || 0) > (x.last || 0) || (y.last || 0) === (x.last || 0) && (y.s || 0) > (x.s || 0) ? y : x, o = n === x ? y : x;
    var c = Object.assign({}, n);
    maxOf(c, x, y, ['lv', 'exp']);
    /* 同期できていない間に、もう一度「新しい語」として出会っていた：まちがえていなければ、前に育てた強さを残す */
    if (x.cap !== y.cap && !(n.miss > 0) && (o.s || 0) > (n.s || 0)) c.s = o.s;
    if (x.cap && y.cap) c.cap = Math.min(x.cap, y.cap);
    return c;
  }
  function mergeProgress(a, b) {
    var A, B;
    try { A = JSON.parse(a); B = JSON.parse(b); } catch (e) { return null; }
    if (!A || !B || !A.cards || !B.cards) return null;
    var N = (B.lastSeen || 0) > (A.lastSeen || 0) ? B : A, O = N === A ? B : A;   /* N：あとで学んだほう（設定などはこちら） */
    var R = Object.assign({}, N);
    Object.keys(O).forEach(function (k) { if (!(k in R) && k !== 'road') R[k] = O[k]; });   /* road（目標）は、やめたときに消えるので足さない */
    R.cards = {};
    Object.keys(N.cards).concat(Object.keys(O.cards)).forEach(function (id) { if (!R.cards[id]) R.cards[id] = mergeCard(N.cards[id], O.cards[id]); });
    if (N.meet || O.meet) R.meet = uniq(N.meet, O.meet).filter(function (id) { return !R.cards[id]; });
    ['notes', 'mix', 'mixT'].forEach(function (k) { if (N[k] || O[k]) R[k] = Object.assign({}, O[k], N[k]); });
    if (N.twin || O.twin) {   /* 🎭 見分けた組：星の多いほう */
      R.twin = Object.assign({}, O.twin, N.twin);
      Object.keys(O.twin || {}).forEach(function (k) { if ((O.twin[k].n || 0) > (R.twin[k].n || 0)) R.twin[k] = O.twin[k]; });
    }
    if (N.total && O.total) { R.total = Object.assign({}, N.total); maxOf(R.total, N.total, O.total, ['exp', 'answered', 'correct']); }
    if (N.day && O.day) {
      var dn = dayNum(N.day.date), od = dayNum(O.day.date);
      if (dn === od) {
        R.day = Object.assign({}, O.day, N.day, { grown: uniq(N.day.grown, O.day.grown), caught: uniq(N.day.caught, O.day.caught) });
        maxOf(R.day, N.day, O.day, ['exp', 'chunks', 'learn']);
      } else R.day = od > dn ? O.day : N.day;
    }
    if (N.streak && O.streak) {
      R.streak = Object.assign({}, N.streak, { d: uniq(N.streak.d, O.streak.d).sort(function (x, y) { return dayNum(x) - dayNum(y); }) });
      maxOf(R.streak, N.streak, O.streak, ['best']);
      if (N.streak.x || O.streak.x) {   /* 日ごとの EXP（ホームのメダル）：同じ日は多いほう */
        R.streak.x = Object.assign({}, O.streak.x, N.streak.x);
        Object.keys(O.streak.x || {}).forEach(function (k) { R.streak.x[k] = Math.max(R.streak.x[k] || 0, O.streak.x[k] || 0); });
      }
    }
    if (dayNum(O.cameDay) > dayNum(N.cameDay)) R.cameDay = O.cameDay;
    maxOf(R, N, O, ['cameN', 'lastSeen']);
    return JSON.stringify(R);
  }
  /* ¡TRACA! EXTRA（traca.extra.v1）：判断の答えはイベントIDで足し合わせる（重ならない）。例文の練習は、やった印を足し、文ごとの記録は新しいほうを使う（2026-12-18） */
  function mergeExtra(a, b) {
    var A, B;
    try { A = JSON.parse(a); B = JSON.parse(b); } catch (e) { return null; }
    if (!A || !B || typeof A !== 'object' || typeof B !== 'object') return null;
    function last(x) { var t = 0; Object.keys(x.ev || {}).forEach(function (k) { t = Math.max(t, x.ev[k][1] || 0); }); Object.keys(x.sn || {}).forEach(function (k) { t = Math.max(t, x.sn[k].ok || 0); }); return t; }
    var N = last(B) > last(A) ? B : A, O = N === A ? B : A, R = Object.assign({}, O, N);
    R.ev = Object.assign({}, O.ev, N.ev);
    ['seen', 'va', 'lit', 'done', 'at', 'save', 'miss'].forEach(function (k) { if (N[k] || O[k]) R[k] = Object.assign({}, O[k], N[k]); });
    R.sn = Object.assign({}, O.sn);
    Object.keys(N.sn || {}).forEach(function (k) { var x = N.sn[k], y = R.sn[k]; R.sn[k] = !y || (x.ok || 0) >= (y.ok || 0) ? x : y; });
    R.st = Object.assign({}, O.st);
    Object.keys(N.st || {}).forEach(function (k) { R.st[k] = (R.st[k] || 0) | N.st[k]; });
    R.days = uniq(O.days, N.days).sort(function (x, y) { return x - y; });
    /* 判断のラウンド（jr）：閉じた番号（jx）は足し合わせ、閉じたラウンドはもどさない。2台で別のラウンドなら、あとで始めたほう。
     *  同じラウンドなら、先まで進んだほう（答えは足す）。どちらの順で合わせても同じになる（Issue #15） */
    R.jx = Object.assign({}, O.jx);
    Object.keys(N.jx || {}).forEach(function (k) { R.jx[k] = Math.max(R.jx[k] || 0, N.jx[k]); });
    function rid(r) { return r.rid || 'o' + r.t0; }
    var live = [A.jr, B.jr].filter(function (r) { return r && r.ids && !R.jx[rid(r)]; });
    if (live.length === 2 && rid(live[0]) !== rid(live[1])) {
      live.sort(function (x, y) { return (y.t0 - x.t0) || (rid(y) < rid(x) ? -1 : 1); });
      R.jx[rid(live[1])] = Math.max(live[0].t0, live[1].t0); live.pop();
    }
    if (!live.length) delete R.jr;
    else if (live.length === 1) R.jr = live[0];
    else {
      var p = live[0].at >= live[1].at ? live[0] : live[1], q = p === live[0] ? live[1] : live[0];
      R.jr = Object.assign({}, p, { ans: Object.assign({}, q.ans, p.ans) });
    }
    return JSON.stringify(R);
  }
  /* 思い出アルバム（vocab.album〜。vocab/js/album.js）：記念の1枚は早いほう、月は足し合わせ。同じ月は下げない（景色と工事は組）。
   *  記念に選ばれなかったほうは、その月の1枚に合わせる（導入した月の値は first にしかないことがあるので、捨てると消える）。
   *  どちらの順で合わせても、同じ文字列になる。形がちがうときは null */
  function mergeAlbum(a, b) {
    var NUMS = ['w', 'f', 'k', 's', 'fl'];
    function entry(e) {
      if (!e || typeof e !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(e.d) || typeof e.t !== 'number' || !isFinite(e.t)) return null;
      if (!NUMS.every(function (q) { return typeof e[q] === 'number' && e[q] >= 0 && isFinite(e[q]); })) return null;
      return { d: e.d, t: e.t, w: e.w, f: e.f, k: e.k, s: e.s, fl: e.fl };
    }
    function parse(raw) {
      var o;
      try { o = JSON.parse(raw); } catch (x) { return null; }
      if (!o || o.v !== 1 || !o.m || typeof o.m !== 'object' || Array.isArray(o.m)) return null;
      var r = { first: entry(o.first), m: {} };
      return r.first && Object.keys(o.m).every(function (k) { return /^\d{4}-\d{2}$/.test(k) && (r.m[k] = entry(o.m[k])); }) ? r : null;
    }
    var A = parse(a), B = parse(b);
    if (!A || !B) return null;
    var x = A.first, y = B.first, sx = JSON.stringify(x), sy = JSON.stringify(y), R = { v: 1, first: y.t < x.t || y.t === x.t && sy < sx ? y : x, m: {} };
    function up(p, q) {
      if (!p || !q) return p || q;
      var far = q.k > p.k || q.k === p.k && q.s > p.s ? q : p, late = q.t > p.t || q.t === p.t && q.d > p.d ? q : p;
      return { d: late.d, t: late.t, w: Math.max(p.w, q.w), f: Math.max(p.f, q.f), k: far.k, s: far.s, fl: Math.max(p.fl, q.fl) };
    }
    var m = {};
    Object.keys(Object.assign({}, A.m, B.m)).forEach(function (k) { m[k] = up(A.m[k], B.m[k]); });
    if (sx !== sy) { var lose = R.first === x ? y : x, ym = lose.d.slice(0, 7); m[ym] = up(m[ym], lose); }
    Object.keys(m).sort().forEach(function (k) { R.m[k] = m[k]; });
    return JSON.stringify(R);
  }
  function merged(k, a, b) {
    if (a == null || b == null) return null;
    if (/^vocab\.album/.test(k)) return mergeAlbum(a, b);
    return mergeable(k) ? (/^traca\.extra\./.test(k) ? mergeExtra(a, b) : mergeProgress(a, b)) : null;
  }

  /* 中身の指紋（FNV-1a 32bit＋長さ）。null は「キーがない」 */
  function hv(s) {
    if (s == null) return null;
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(36) + '.' + s.length;
  }
  /* キーごとの指紋を覚えておく：中身が前と同じ文字列なら、数えなおさない（文字列の比較はブラウザの中で速い。1文字ずつの計算は iPhone で重い） */
  var HM = {};
  function hk(k, v) {
    var m = HM[k];
    if (m && m.s === v) return m.h;
    var h = hv(v); HM[k] = { s: v, h: h }; return h;
  }
  /* 書きかえのあったキー（アプリの setItem・removeItem、ほかのタブの書きかえ）。null ＝ ぜんぶ見直す。
   *  見回り・取りこみ・閉じるときは、書きかえのあったキーと、まだ上げていないキーだけを見る（2026-12-08 依頼者
   *  「全体的に動作の遅さを感じる」「あまり使ってないアプリも含めて全アプリの記録を総なめしてるの？」）。
   *  全アプリの記録の見直しは、開いて3秒たってから、少しずつ（sweep）。このファイルを通らずに書かれた記録
   *  （クラウド保存のないアプリなど）を拾うための念のため */
  var touched = null;
  function touch(k) { if (touched && k != null) touched[k] = 1; else touched = null; }

  /* 上の値を書きかえずに試すとき：localStorage 'cloud.conf' = {"url":"…","anon":"…"} */
  var conf = readJSON('cloud.conf');
  if (conf && conf.url) { SB_URL = conf.url; SB_ANON = conf.anon; }
  var auth = readJSON(AUTH_KEY);
  var meta = readJSON(META_KEY);
  function saveMeta() { writeJSON(META_KEY, meta); }
  var configured = !!(SB_URL && SB_ANON && LS);
  var testPage = /[?&](e2e|sandbox)\b/.test(location.search);
  function active() { return configured && !testPage && !!auth && !!meta && meta.user === auth.user && !!meta.linked; }

  /* ---------- 通信 ---------- */
  function req(path, opt) {
    opt = opt || {};
    var h = { apikey: SB_ANON, 'Content-Type': 'application/json' };
    if (opt.token) h.Authorization = 'Bearer ' + opt.token;
    if (opt.prefer) h.Prefer = opt.prefer;
    var body = opt.body === undefined ? undefined : JSON.stringify(opt.body);
    return fetch(SB_URL + path, { method: opt.method || 'GET', headers: h, body: body, keepalive: !!opt.keepalive && body && body.length < 60000 })
      .then(function (r) {
        if (!r.ok) return r.text().then(function (t) { var e = new Error(r.status + ' ' + t); e.status = r.status; throw e; });
        return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
      });
  }
  function setAuth(d) {
    auth = { user: d.user.id, email: d.user.email, access: d.access_token, refresh: d.refresh_token, exp: d.expires_at || (Date.now() / 1000 + d.expires_in) };
    writeJSON(AUTH_KEY, auth);
  }
  /* ログインが切れたことを、開いているアプリに知らせる（単語アプリのホームで出す） */
  function tellBroken() { try { window.dispatchEvent(new Event('le-cloud-broken')); } catch (e) { /* */ } }
  var refreshing = null;
  function token() {
    if (!auth) return Promise.reject(new Error('ログインしていません'));
    if (auth.exp * 1000 - Date.now() > 60000) return Promise.resolve(auth.access);
    if (!refreshing) {
      /* 他のタブが先に更新していればそれを使う */
      var a = readJSON(AUTH_KEY);
      if (a && a.user === auth.user && a.exp * 1000 - Date.now() > 60000) { auth = a; return Promise.resolve(auth.access); }
      refreshing = req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: auth.refresh } })
        .then(function (d) { setAuth(d); return auth.access; })
        .catch(function (e) {
          /* ほかのタブが同時に更新していたら、そちらのログイン情報を使う（ログイン切れにしない） */
          var b = readJSON(AUTH_KEY);
          if (b && b.user === auth.user && b.refresh !== auth.refresh && !b.broken) { auth = b; return auth.access; }
          if (e.status === 400 || e.status === 401) { setStatus('ログインし直してください'); auth.broken = true; writeJSON(AUTH_KEY, auth); tellBroken(); } throw e; })
        .then(function (t) { refreshing = null; return t; }, function (e) { refreshing = null; throw e; });
    }
    return refreshing;
  }
  function api(path, opt) { return token().then(function (t) { opt = opt || {}; opt.token = t; return req(path, opt); }); }
  function put(k, v, expected, keepalive) {
    return api('/rest/v1/rpc/kv_put', { method: 'POST', body: { p_key: k, p_value: v, p_expected: expected || null }, keepalive: keepalive });
  }
  function backup(list) {
    list = list.filter(function (b) { return b.value != null; });
    if (!list.length) return Promise.resolve();
    return api('/rest/v1/kv_history', { method: 'POST', body: list, prefer: 'return=minimal' });
  }
  function rowsSince(since) {
    var q = '/rest/v1/kv?select=key,value,updated_at&order=updated_at.asc';
    if (since) q += '&updated_at=gt.' + encodeURIComponent(new Date(Date.parse(since) - 60000).toISOString());
    return api(q);
  }
  function setStatus(err) {
    if (!meta) return;
    if (err) meta.err = String(err).slice(0, 200); else { delete meta.err; meta.ok = Date.now(); }
    saveMeta();
  }

  /* ---------- 同期 ---------- */
  /* 前回そろえたときから変わったキーに印を付ける。
   *    d  最初に変わったと気づいた時刻
   *    x  いま気づいている中身の指紋　　l  最後に変わった時刻（どちらがあとかは、これでくらべる。開いた直後の書きこみは数えない）
   *    p  クラウドへ送った中身の指紋（返事がまだのもの）。クラウドがこれと同じなら、ほかの端末ではなく自分が送った分 */
  function mark(k, now) {
    var m = meta.keys[k], h = hk(k, lsGet(k)), changed = false;
    if (!m) { meta.keys[k] = m = { h: null, t: null }; changed = true; }
    if (m.h !== h) {
      if (!m.d) { m.d = now; changed = true; }
      if (m.x !== h) { m.x = h; if (firstPulled || now - PAGE_START > 10000) m.l = now; changed = true; }
    } else if (m.d) { delete m.d; delete m.l; delete m.x; delete m.p; changed = true; }
    return changed;
  }
  function pending() { return Object.keys(meta.keys).filter(function (k) { return meta.keys[k].d; }); }
  function scan() {
    var now = Date.now(), seen = {}, changed = false;
    var keys = !touched ? localKeys().concat(Object.keys(meta.keys))
      : Object.keys(touched).filter(tracked).concat(pending());
    touched = {};
    keys.forEach(function (k) {
      if (seen[k]) return; seen[k] = 1;
      if (mark(k, now)) changed = true;
    });
    if (changed) saveMeta();
    return pending();
  }
  /* 全アプリの記録を少しずつ見直す（1回 8ms まで。あいだを 40ms あける）。変わっていたら上げる */
  var sweepT = 0;
  function sweep() {
    clearTimeout(sweepT);
    if (!meta) return;
    var keys = localKeys().concat(Object.keys(meta.keys)), i = 0, seen = {}, changed = false;
    (function step() {
      if (!meta) return;
      var t0 = Date.now();
      while (i < keys.length && Date.now() - t0 < 8) {
        var k = keys[i++];
        if (seen[k]) continue; seen[k] = 1;
        if (mark(k, t0)) changed = true;
      }
      if (i < keys.length) { sweepT = setTimeout(step, 40); return; }
      if (changed) saveMeta();
      if (pending().length && !document.hidden) { lastPush = Date.now(); queue(function () { return push(false); }).then(reloadIfNeeded); }
    })();
  }
  var firstPulled = false;
  /* クラウドの変化を取りこむ。取りこんだキーの一覧を返す */
  function pull() {
    scan();
    return rowsSince(meta.lastPull).then(function (rows) {
      var applied = [], losers = [];
      rows.forEach(function (r) {
        if (!meta.lastPull || Date.parse(r.updated_at) > Date.parse(meta.lastPull)) meta.lastPull = r.updated_at;
        if (!tracked(r.key)) return;
        var m = meta.keys[r.key] || (meta.keys[r.key] = { h: null, t: null });
        if (m.t === r.updated_at) return;
        var v = lsGet(r.key), h = hk(r.key, v), rh = hv(r.value);
        if (h === rh) { meta.keys[r.key] = { h: rh, t: r.updated_at }; return; }
        /* 送ったのに返事だけ届かなかった分：この端末の記録は、その続き（前は「ほかの端末の新しい記録」とまちがえて、続きを消していた） */
        if (m.p && m.p.indexOf(rh) >= 0) { meta.keys[r.key] = { h: rh, t: r.updated_at, d: m.d || Date.now(), l: m.l, x: m.x }; return; }
        var localDirty = h !== m.h;
        var mg = localDirty ? merged(r.key, v, r.value) : null;
        if (mg != null) {
          if (mg !== v) {
            losers.push({ key: r.key, value: v, reason: 'merge-device' });
            try { lsPut(r.key, mg); } catch (e) { return; }
            applied.push(r.key); stale(r.key);
          }
          if (mg !== r.value) losers.push({ key: r.key, value: r.value, reason: 'merge-cloud' });
          meta.keys[r.key] = mg === r.value ? { h: rh, t: r.updated_at } : { h: rh, t: r.updated_at, d: Date.now() };
          return;
        }
        /* ページを開いた直後にアプリが書いた分は「古い記録を読んだうえでの変化」なので、クラウドを優先 */
        var fresh = m.d && m.d >= PAGE_START && !firstPulled && !m.l;
        if (localDirty && m.d && !fresh && (m.l || m.d) > Date.parse(r.updated_at)) {
          losers.push({ key: r.key, value: r.value, reason: 'conflict-cloud' });
          m.t = r.updated_at;            // 次の push でこの端末の中身を上書きで置く
        } else {
          if (localDirty) losers.push({ key: r.key, value: v, reason: 'conflict-device' });
          try { lsPut(r.key, r.value); } catch (e) { return; }
          meta.keys[r.key] = { h: rh, t: r.updated_at };
          applied.push(r.key); stale(r.key);
        }
      });
      firstPulled = true;
      saveMeta();
      return backup(losers).then(function () { return applied; });
    });
  }
  /* 変わったキーをクラウドへ。クラウド側が先に変わっていたら、取りこんでからもう一度 */
  function push(keepalive, retried) {
    var dirty = scan();
    var conflict = false;
    return dirty.reduce(function (p, k) {
      return p.then(function () {
        var v = lsGet(k), h = hk(k, v), m = meta.keys[k];
        if (!m.p || m.p.indexOf(h) < 0) { m.p = (m.p || []).concat([h]).slice(-300); saveMeta(); }
        return put(k, v, m.t, keepalive).then(function (t) {
          if (t == null) { conflict = true; return; }
          meta.keys[k] = hk(k, lsGet(k)) === h ? { h: h, t: t } : { h: h, t: t, d: m.d, l: m.l, x: m.x };
          saveMeta();
        });
      });
    }, Promise.resolve()).then(function () {
      if (conflict && !retried) return pull().then(function (applied) { return push(keepalive, true).then(function () { return applied; }); });
      return [];
    });
  }

  var chain = Promise.resolve(), lastPush = 0;
  function queue(fn) {
    chain = chain.then(fn).then(function (r) { setStatus(null); return r; }, function (e) { setStatus(e.message || e); return []; });
    return chain;
  }
  /* アプリがすでに読んだキーが他の端末の記録で入れかわったら、読み直す（画面の中の記録と食い違わないように） */
  var readKeys = {};
  /* 画面の中の記録が古くなったキー（アプリが読んだあとで、取りこみやほかのタブで入れかわった）。
   *  読み直すまでにアプリが書いたら、丸ごと上書きせずに単語ごとに合わせる（前は、この間に1問答えると取りこんだ分が消えた） */
  var staleKeys = {};
  function stale(k) { if (readKeys[k] && mergeable(k)) staleKeys[k] = 1; }
  function reloadIfNeeded(applied) {
    if (!applied || !applied.some(function (k) { return readKeys[k]; })) return false;
    var last = 0;
    try { last = +sessionStorage.getItem('cloud.reloadAt') || 0; sessionStorage.setItem('cloud.reloadAt', Date.now()); } catch (e) { /* */ }
    if (Date.now() - last <= 15000) return false;
    location.reload(); return true;
  }
  /* auto：取りこんだら、上げるより先に読み直す（残りは meta に印があるので、読み直したあとに上がる） */
  function syncNow(auto) {
    return queue(function () { return pull().then(function (a) { if (auto && reloadIfNeeded(a)) return []; lastPush = Date.now(); return push(false).then(function (b) { return a.concat(b); }); }); });
  }

  function start() {
    /* アプリが読んだキーを覚える */
    var orig = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k) { if (this === LS) readKeys[k] = 1; return orig.apply(this, arguments); };
    /* 書きかえたキーを覚える（見回りはそのキーだけ） */
    var oSet = Storage.prototype.setItem, oRem = Storage.prototype.removeItem, oClr = Storage.prototype.clear;
    Storage.prototype.setItem = function (k, v) {
      if (this !== LS) return oSet.apply(this, arguments);
      touch(String(k));
      if (staleKeys[k]) { var m = merged(k, String(v), lsGet(k)); if (m != null) return oSet.call(this, k, m); }
      return oSet.apply(this, arguments);
    };
    Storage.prototype.removeItem = function (k) { if (this === LS) touch(String(k)); return oRem.apply(this, arguments); };
    Storage.prototype.clear = function () { if (this === LS) touch(null); return oClr.apply(this, arguments); };
    window.addEventListener('storage', function (e) { touch(e.key); if (e.key != null) stale(e.key); });   /* ほかのタブの書きかえ */
    touched = {};
    function open() { syncNow(true).then(reloadIfNeeded); clearTimeout(sweepT); sweepT = setTimeout(sweep, 3000); }
    open();
    setInterval(function () {
      if (document.hidden || Date.now() - lastPush < 15000) return;
      if (scan().length) { lastPush = Date.now(); queue(function () { return push(false); }).then(reloadIfNeeded); }
    }, 5000);
    var hiddenAt = 0;
    function leave() { hiddenAt = Date.now(); if (scan().length) { lastPush = Date.now(); queue(function () { return push(true); }); } }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) leave();
      else if (Date.now() - hiddenAt > 20000) open();
    });
    window.addEventListener('pagehide', leave);
  }

  /* ---------- 設定画面（cloud.html）から使う ---------- */
  window.LECloud = {
    configured: configured,
    active: active,
    state: function () { return { configured: configured, email: auth && auth.email, broken: !!(auth && auth.broken), linked: active(), ok: meta && meta.ok, err: meta && meta.err }; },
    login: function (email, password) {
      return req('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } }).then(function (d) {
        var same = auth && auth.user === d.user.id;
        setAuth(d);
        if (!same || !meta || meta.user !== d.user.id) { meta = { user: d.user.id, keys: {}, lastPull: null, linked: false }; saveMeta(); }
      });
    },
    logout: function () {
      var t = auth && auth.access;
      if (t) req('/auth/v1/logout', { method: 'POST', token: t }).catch(function () { /* */ });
      auth = null; meta = null;
      try { LS.removeItem(AUTH_KEY); LS.removeItem(META_KEY); } catch (e) { /* */ }
    },
    /* はじめてつなぐ前に、両方にあって中身がちがうキーを調べる */
    preview: function () {
      return rowsSince(null).then(function (rows) {
        var remote = {}, both = [];
        rows.forEach(function (r) { if (tracked(r.key)) remote[r.key] = r; });
        localKeys().forEach(function (k) { var r = remote[k]; if (r && r.value != null && hv(r.value) !== hv(lsGet(k)) && merged(k, lsGet(k), r.value) == null) both.push(k); });   /* 単語ごとに合わせられる記録は、どちらを残すか聞かない */
        return { rows: rows, cloud: Object.keys(remote).filter(function (k) { return remote[k].value != null; }).length, device: localKeys().length, differ: both };
      });
    },
    /* はじめてつなぐ。prefer：両方にあって中身がちがうとき 'cloud' か 'device' を残す（負けたほうはクラウドの履歴へ） */
    link: function (prefer) {
      return LECloud.preview().then(function (p) {
        var losers = [], now = Date.now(), remote = {};
        meta.keys = {}; meta.lastPull = null;
        p.rows.forEach(function (r) {
          if (!meta.lastPull || Date.parse(r.updated_at) > Date.parse(meta.lastPull)) meta.lastPull = r.updated_at;
          if (!tracked(r.key)) return;
          remote[r.key] = 1;
          var v = lsGet(r.key), rh = hv(r.value);
          var mg = hv(v) === rh ? null : merged(r.key, v, r.value);
          if (hv(v) === rh) meta.keys[r.key] = { h: rh, t: r.updated_at };
          else if (mg != null) {
            losers.push({ key: r.key, value: v, reason: 'merge-device' }, { key: r.key, value: r.value, reason: 'merge-cloud' });
            lsSet(r.key, mg);
            meta.keys[r.key] = { h: rh, t: r.updated_at, d: now };
          } else if (v == null || r.value != null && prefer === 'cloud') {
            if (v != null) losers.push({ key: r.key, value: v, reason: 'link-device' });
            lsSet(r.key, r.value);
            meta.keys[r.key] = { h: rh, t: r.updated_at };
          } else {
            losers.push({ key: r.key, value: r.value, reason: 'link-cloud' });
            meta.keys[r.key] = { h: rh, t: r.updated_at, d: now };
          }
        });
        localKeys().forEach(function (k) { if (!remote[k]) meta.keys[k] = { h: null, t: null, d: now }; });
        meta.linked = true; firstPulled = true;
        saveMeta();
        return backup(losers).then(function () { return push(false); }).then(function () { setStatus(null); });
      });
    },
    sync: function () { return syncNow().then(function () { if (meta && meta.err) throw new Error(meta.err); }); },
    tracked: tracked,
    keys: function () { return localKeys(); },
    /* 履歴（自動で1時間ごとに残る前の版と、同期でぶつかって負けた版） */
    history: function (k) {
      return api('/rest/v1/kv_history?select=id,key,reason,saved_at&order=saved_at.desc&limit=60&key=eq.' + encodeURIComponent(k));
    },
    mergeable: mergeable,
    /* 履歴の版をこの端末に戻し、クラウドにも置く（今の中身は履歴に残す）。
     *  add：入れかえずに、今の記録に足す（単語アプリの進み具合だけ。単語ごとに合わせる） */
    restore: function (id, add) {
      return api('/rest/v1/kv_history?select=key,value&id=eq.' + encodeURIComponent(id)).then(function (rows) {
        var r = rows[0]; if (!r) throw new Error('履歴が見つかりません');
        var cur = lsGet(r.key);
        return backup([{ key: r.key, value: cur, reason: 'before-restore' }]).then(function () {
          /* 通信の間に変わっているかもしれないので、今の中身を読み直して足す */
          var val = add ? merged(r.key, lsGet(r.key), r.value) : r.value;
          if (add && val == null) throw new Error('この記録は足せません');
          lsSet(r.key, val);
          return queue(function () { return push(false); });
        }).then(function () { if (meta && meta.err) throw new Error(meta.err); return r.key; });
      });
    }
  };

  /* ---------- ☁ ログイン切れの知らせ（全アプリ共通。2026-12-17） ----------
   *  ログインしていた端末で、知らないうちに切れていたときだけ出す（自分でログアウトした・ログインしたことがない端末には出さない）。
   *  出すのは、開いた直後で、まだ何もさわっていないときだけ（学習の途中では出さず、次に開いたときに出す）。「あとで」で、その日は出さない。
   *  ホームに自前の知らせ（#hCloud）がある単語アプリ・WORD PLAZA と、ログインの画面（cloud.html）では出さない */
  var SNOOZE_KEY = 'cloud.snooze', used = false;
  function dayStr() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function notice() {
    if (!auth || !auth.broken || testPage || used || Date.now() - PAGE_START > 15000) return;
    if (!document.body || document.getElementById('hCloud') || document.getElementById('fLogin') || document.getElementById('leCloudNote')) return;
    if (lsGet(SNOOZE_KEY) === dayStr()) return;
    var b = document.createElement('div');
    b.id = 'leCloudNote'; b.setAttribute('role', 'alert');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:99999;max-width:480px;margin:0 auto;box-sizing:border-box;padding:14px 16px;border-radius:14px;background:#fff;color:#222;border:2px solid #1f6f8b;box-shadow:0 6px 24px rgba(0,0,0,.3);font:15px/1.6 system-ui,sans-serif;text-align:left';
    b.innerHTML = '<b style="font-size:16px">☁ クラウドのログインが切れています</b><br>この端末の記録が、ほかの端末に届いていません。' +
      '<div style="display:flex;gap:10px;margin-top:10px"><a style="flex:1;padding:10px;border-radius:10px;background:#1f6f8b;color:#fff;text-align:center;font-weight:700;text-decoration:none">ログインする</a>' +
      '<button type="button" style="padding:10px 16px;border-radius:10px;border:1px solid #999;background:#fff;color:#333;font:inherit">あとで</button></div>';
    b.querySelector('a').href = LOGIN_URL;
    b.querySelector('button').addEventListener('click', function () { try { LS.setItem(SNOOZE_KEY, dayStr()); } catch (e) { /* */ } b.remove(); });
    document.body.appendChild(b);
  }
  if (configured && auth) {
    window.addEventListener('pointerdown', function () { used = true; }, true);
    window.addEventListener('keydown', function () { used = true; }, true);
    window.addEventListener('le-cloud-broken', notice);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notice); else notice();
  }

  if (active() && !auth.broken) start();
})();
