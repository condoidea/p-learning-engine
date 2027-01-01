/* =========================================================
 * vocab/album.js — 月ごとの思い出アルバム（2026-12-23）
 *  ・残すのは、月に1枚分の小さな値だけ（語数・花数・景色と工事の段階・花飾り）。画像も単語の一覧も残さず、開くときに town.js で描きなおす
 *  ・最初の1回だけ「はじまりの記念」（first）を残し、以後は当月分（m[年-月]）を書きかえる。前の月にはさわらない。過去の月を推測で作らない
 *  ・保存は localStorage 'vocab.album'＋言語（ui.js の TSUF）。端末どうしの足し合わせは shared/cloud.js の mergeAlbum（決まりを変えるときは両方）
 * ========================================================= */
(function () {
  'use strict';
  var NUMS = ['w', 'f', 'k', 's', 'fl'];
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { n = Math.floor(+n); return n > 0 && isFinite(n) ? n : 0; }
  /* 1枚分。項目の順をそろえて、どの端末でも同じ文字列になるようにする（無駄な同期を出さない） */
  function entry(e) {
    if (!e || typeof e !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(e.d) || typeof e.t !== 'number' || !isFinite(e.t)) return null;
    for (var i = 0; i < NUMS.length; i++) if (typeof e[NUMS[i]] !== 'number' || !(e[NUMS[i]] >= 0) || !isFinite(e[NUMS[i]])) return null;
    return { d: e.d, t: e.t, w: e.w, f: e.f, k: e.k, s: e.s, fl: e.fl };
  }
  /* 少しでも読めないところがあれば null（読めない記録は、上書きせずにそのまま置いておく） */
  function parse(raw) {
    var o, m = {}, first, keys, i, e;
    try { o = JSON.parse(raw); } catch (x) { return null; }
    if (!o || o.v !== 1 || !o.m || typeof o.m !== 'object' || Array.isArray(o.m)) return null;
    first = entry(o.first); if (!first) return null;
    keys = Object.keys(o.m).sort();
    for (i = 0; i < keys.length; i++) {
      e = entry(o.m[keys[i]]);
      if (!/^\d{4}-\d{2}$/.test(keys[i]) || !e) return null;
      m[keys[i]] = e;
    }
    return { v: 1, first: first, m: m };
  }
  /* { raw 保存の文字列（なければ null）, data 読めた中身（読めなければ null） }。保存領域が使えないときは null */
  function read(key) {
    var raw;
    try { raw = window.localStorage.getItem(key); } catch (x) { return null; }
    return { raw: raw, data: raw == null ? null : parse(raw) };
  }
  /* 同じ月の中では下げない。景色と工事は組（景色が先なら、その工事の進みを使う） */
  function up(a, b) {
    var p = b.k > a.k || b.k === a.k && b.s > a.s ? b : a;
    return { w: Math.max(a.w, b.w), f: Math.max(a.f, b.f), k: p.k, s: p.s, fl: Math.max(a.fl, b.fl) };
  }

  /* now：{ w 語数, f 花数, k 景色の段階, s 工事の進み0〜4, fl 花飾りの段階 }。毎回 localStorage を読みなおす（同期で取りこんだ月を消さない） */
  function record(key, now) {
    if (!now || !num(now.w)) return false;   /* まだ始めていない */
    var r = read(key);
    if (!r || r.raw != null && !r.data) return false;
    var date = new Date(), ym = date.getFullYear() + '-' + pad(date.getMonth() + 1), d = ym + '-' + pad(date.getDate());
    var v = { w: num(now.w), f: num(now.f), k: num(now.k), s: Math.min(num(now.s), 4), fl: num(now.fl) };
    var data = r.data, old, n;
    function page(x) { return { d: d, t: date.getTime(), w: x.w, f: x.f, k: x.k, s: x.s, fl: x.fl }; }
    function same(a, b) { return NUMS.every(function (q) { return a[q] === b[q]; }); }
    if (!data) data = { v: 1, first: page(v), m: {} };   /* 初めては記念の1枚だけ */
    else {
      old = has(data.m, ym) ? data.m[ym] : null;
      /* 導入した月：記念と同じうちは、同じ写真を2枚にしない */
      if (!old && data.first.d.slice(0, 7) === ym && same(data.first, up(data.first, v))) return false;
      n = old ? up(old, v) : v;
      if (old && same(old, n)) return false;
      data.m[ym] = page(n);
    }
    var out = { v: 1, first: data.first, m: {} };
    Object.keys(data.m).sort().forEach(function (k) { out.m[k] = data.m[k]; });
    try { window.localStorage.setItem(key, JSON.stringify(out)); } catch (x) { return false; }
    return true;
  }

  /* はじまりの記念と月を、古い順に */
  function pages(key) {
    var r = read(key), data = r && r.data;
    if (!data) return [];
    function pg(e, ym, first) { return { first: first, ym: ym, d: e.d, w: e.w, f: e.f, k: e.k, s: e.s, fl: e.fl }; }
    return [pg(data.first, data.first.d.slice(0, 7), true)].concat(Object.keys(data.m).sort().map(function (k) { return pg(data.m[k], k, false); }));
  }

  /* 当月に出会った語・初めて咲いた花。街の写真（v1）とは分け、残っているカードの時刻だけから集計する。
   * 月の境界は record と today と同じ端末の現地日付。未知・不正・未来の時刻は数えない。
   * fl は最初の開花。旧記録に fl がない場合にだけ grad を使う。 */
  function monthlyCounts(cards, now) {
    var m = Object.create(null), cutoff = now == null ? Date.now() : now;
    function add(t, k) {
      if (typeof t !== 'number' || !isFinite(t) || t <= 0 || t > cutoff) return;
      var d = new Date(t);
      if (!isFinite(d.getTime())) return;
      var ym = d.getFullYear() + '-' + pad(d.getMonth() + 1);
      if (!m[ym]) m[ym] = { w: 0, f: 0 };
      m[ym][k]++;
    }
    (cards || []).forEach(function (c) {
      if (!c || typeof c !== 'object') return;
      add(c.cap, 'w');
      add(c.fl == null || c.fl === 0 ? c.grad : c.fl, 'f');
    });
    return m;
  }

  /* 棚の小さな写真帳 */
  var BOOK = '<svg viewBox="0 0 44 40" aria-hidden="true">' +
    '<rect x="6" y="5" width="34" height="32" rx="5" fill="#fffaf0"/><rect x="4" y="2" width="34" height="33" rx="5" fill="#f58ea0"/><rect x="4" y="2" width="7" height="33" rx="3.500" fill="#e07489"/>' +
    '<rect x="14" y="9" width="20" height="17" rx="2.500" fill="#fffaf0"/><rect x="16" y="11" width="16" height="11" rx="1.500" fill="#a9d5dd"/><circle cx="28" cy="14.500" r="2.200" fill="#f3c767"/>' +
    '<path d="M16 19 Q21 14.500 26 19 Q29 17 32 19 V20.500 Q32 22 30.500 22 H17.500 Q16 22 16 20.500z" fill="#86ad78"/><path d="M24 31 h9" stroke="#fff3c4" stroke-width="2.400" stroke-linecap="round"/></svg>';
  function button(key) {
    return pages(key).length ? '<button type="button" class="al-open">' + BOOK + '<span>思い出アルバム</span></button>' : '';
  }

  /* そのページの街を1枚だけ描く */
  function town(p) {
    var T = window.Town;
    if (!T) return '';
    /* 広場の街も後ろに残っているので、色の名前（id）が重ならないように付けかえる */
    return T.svg(Math.min(p.k, T.STAGES.length), null, p.fl, null, p.s).replace(/id="tn/g, 'id="al-tn').replace(/url\(#tn/g, 'url(#al-tn');
  }
  function ymText(ym) { return +ym.slice(0, 4) + '年' + +ym.slice(5, 7) + '月'; }

  /* body（棚のシートの中身）に描く。1度に1か月。開いたときは最新 */
  function open(key, body, onBack, counts) {
    var list = pages(key), at = list.length - 1, from = null;
    body.innerHTML = '<p class="u-title al-title">' + BOOK + '思い出アルバム</p>' +
      '<div class="al-book"><div class="al-page"></div></div>' +
      '<div class="al-nav"><button type="button" class="al-arrow al-prev" aria-label="前のページ">◀</button><button type="button" class="al-arrow al-next" aria-label="次のページ">▶</button></div>' +
      '<button type="button" class="ghost al-back">← 棚にもどる</button>';
    var book = body.querySelector('.al-book'), page = body.querySelector('.al-page'), prev = body.querySelector('.al-prev'), next = body.querySelector('.al-next');
    function show(dir) {
      var p = list[at];
      prev.disabled = at <= 0; next.disabled = at >= list.length - 1;
      if (!p) { page.innerHTML = '<p class="al-none">まだ写真がありません</p>'; return; }
      var n = p.first ? p : counts ? counts[p.ym] || { w: 0, f: 0 } : { w: '—', f: '—' };
      page.innerHTML = '<p class="al-date"><b>' + (p.first ? 'はじまりの記念' : ymText(p.ym)) + '</b><small>' + (p.first ? ymText(p.ym) + +p.d.slice(8) + '日・記念時点' : '当月分（現存する記録）') + '</small></p>' +
        '<div class="al-photo"><div class="al-town">' + town(p) + '</div><i></i><i></i><i></i><i></i></div>' +
        '<p class="al-count"><span>出会った語 <b>' + n.w + '</b></span><span>咲いた花 <b>' + n.f + '</b></span></p>';
      page.className = 'al-page';
      if (dir) { void page.offsetWidth; page.className = 'al-page ' + (dir > 0 ? 'al-from-r' : 'al-from-l'); }   /* 続けてめくっても、毎回すべる */
    }
    function turn(dir) {
      var to = at + dir;
      if (to < 0 || to >= list.length) return;
      at = to; if (window.Snd) window.Snd.flip(); show(dir);
    }
    prev.addEventListener('click', function () { turn(-1); });
    next.addEventListener('click', function () { turn(1); });
    book.addEventListener('pointerdown', function (e) { from = { x: e.clientX, y: e.clientY }; });
    book.addEventListener('pointerup', function (e) {
      if (!from) return;
      var dx = e.clientX - from.x, dy = e.clientY - from.y; from = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) turn(dx < 0 ? 1 : -1);
    });
    book.addEventListener('pointercancel', function () { from = null; });
    body.querySelector('.al-back').addEventListener('click', function () { if (onBack) onBack(); });
    show(0);
  }

  window.Album = { record: record, pages: pages, button: button, open: open, monthlyCounts: monthlyCounts };
})();
