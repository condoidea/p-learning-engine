/* =========================================================
 * exp-deco.js — ホームの「今日 EXP」の枠の飾り（段階0〜5）
 *  数字が主役なので、飾りは枠の線の上に置く（文字に重ねない・枠の大きさを変えない）。段階ごとに、枠の色と光も変わる（2026-12-29 依頼者「地味」）
 *   1 顔つきの星 → 2 金の枠と花 → 3 月桂樹とリボン → 4 宝石・金の数字・走る光 → 5 虹の枠・またたく星
 *  ExpDeco.level(exp) / ExpDeco.apply(cell, exp, seen, onShow)   見た目は exp-deco.css
 *   seen：今日もう見せた段階（なければ 0）。それより上がっていたら、枠が見えるようになってから1回だけ動いてつく。
 *   onShow(段階)：動きはじめたとき（見せた段階を残す・星を散らす）
 * ========================================================= */
(function () {
  var MIN = [38, 75, 113, 225, 338];   /* 段階1〜5の下限 */

  function level(exp) {
    var n = 0;
    if (typeof exp === 'number') while (n < MIN.length && exp >= MIN[n]) n++;
    return n;
  }

  var STAR = 'M0-7L1.9-2.5 6.7-2.2 3 1 4.1 5.7 0 3.2-4.1 5.7-3 1-6.7-2.2-1.9-2.5Z';
  var SPARK = 'M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z';
  var GEM = 'M-2.5-4H2.5L5-1 0 5-5-1Z';
  var SPRIG = '<path class="xd-stem" d="M-2 1Q-13 3-23-4"/>' +
    [[-7, 3.6, 24], [-9, -1.2, 52], [-14, 2.6, 12], [-16, -2.8, 46], [-20.5, -.2, 6], [-23, -5, 44]].map(function (p) {
      return '<ellipse class="xd-leaf" rx="3.7" ry="1.7" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"/>';
    }).join('');

  /* 枠の角や辺（％）を基準に置くと、枠の幅が変わってもずれない */
  function at(x, y, dx, dy, body, wait, cls) {
    return '<svg x="' + x + '" y="' + y + '" overflow="visible"><g transform="translate(' + dx + ' ' + dy + ')"><g' +
      (wait >= 0 ? ' class="xd-new' + (cls || '') + '" style="animation-delay:' + wait.toFixed(2) + 's"' : '') + '>' + body + '</g></g></svg>';
  }
  function path(cls, d, size) {
    return '<path class="' + cls + '" d="' + d + '"' + (size ? ' transform="scale(' + size + ')"' : '') + '/>';
  }
  function gem(cls, size) {
    return '<g transform="scale(' + size + ')">' + path(cls, GEM) + '<path class="xd-shine" d="M-2.2-3H.2L-1.6-1H-3.8Z"/></g>';
  }

  var FACE = '<g class="xd-face"><circle cx="-2.1" cy="-.3" r=".8"/><circle cx="2.1" cy="-.3" r=".8"/><path d="M-1.5 1.3Q0 2.8 1.5 1.3"/></g>';
  function flower(cls, x, y, r) {
    var p = '';
    for (var i = 0; i < 5; i++) p += '<circle cx="' + (Math.sin(i * 1.2566) * 3).toFixed(1) + '" cy="' + (-Math.cos(i * 1.2566) * 3).toFixed(1) + '" r="2.7"/>';
    return '<g class="xd-fl ' + cls + '" transform="translate(' + x + ' ' + y + ') scale(' + r + ')">' + p + '<circle class="xd-fc" r="2"/></g>';
  }
  var BOW = '<path class="xd-bow" d="M-1 0Q-9-7-10-1T-1 1ZM1 0Q9-7 10-1T1 1ZM-1 1L-5 7-2 6 0 2 2 6 5 7 1 1Z"/><circle class="xd-bow" r="2.3"/>';
  function twinkle(size, delay) { return '<g class="xd-tw" style="animation-delay:' + delay + 's">' + path('xd-spark', SPARK, size) + '</g>'; }

  function art(lv, from) {
    /* 新しい飾りは、枠がはずんだあとに1つずつ */
    function add(need, x, y, dx, dy, body) { if (lv >= need) s += at(x, y, dx, dy, body, need > from ? .3 + .13 * n++ : -1, need === 3 ? ' xd-rise' : ''); }   /* 葉は大きいので、数字に重ならないよう下から */
    var s = '', n = 0;
    add(3, '50%', '100%', 0, 0, '<g transform="scale(1.4 1.3)">' + SPRIG + '<g transform="scale(-1 1)">' + SPRIG + '</g></g>' + BOW);
    add(1, '100%', 0, -13, 1, '<g transform="scale(1.75) rotate(10)">' + path('xd-star', STAR) + FACE + '</g>');
    add(2, 0, 0, 12, 1, flower('f2', 9.5, 1, 1.05) + flower('f3', -4, 7, .95) + flower('f1', 0, -1, 1.45));
    add(4, '50%', 0, 0, 0, '<g transform="rotate(-24) translate(-13 1)">' + gem('xd-gem3', 1) + '</g><g transform="rotate(24) translate(13 1)">' + gem('xd-gem2', 1) + '</g>' + gem('xd-gem1', 1.75));
    add(4, 0, '100%', 11, -3, gem('xd-gem2', 1.35));
    add(4, '100%', '100%', -11, -3, gem('xd-gem3', 1.35));
    add(5, 0, '50%', 0, 6, twinkle(1.5, 0));
    add(5, '100%', '50%', 0, 6, twinkle(1.6, -.7));
    add(5, '100%', 0, -37, -3, twinkle(1.1, -1.3));
    add(5, 0, 0, 38, -3, twinkle(1.2, -1.9));
    return (lv >= 4 ? '<i class="xd-sw"></i>' : '') + '<svg width="100%" height="100%" overflow="visible" focusable="false">' + s + '</svg>';
  }

  function draw(cell, lv, from) {
    var el = cell.querySelector('.xd');
    if (el) cell.removeChild(el);
    cell.classList.remove('xd-hop');
    if (!lv) { cell.removeAttribute('data-xd'); return null; }
    el = document.createElement('span');
    el.className = 'xd' + (lv > from ? ' xd-up' : '') + (from < 2 && lv >= 2 ? ' xd-new2' : '') + (from < 5 && lv === 5 ? ' xd-new5' : '');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = (lv > from ? '<i class="xd-rays"></i>' : '') + art(lv, from);
    cell.setAttribute('data-xd', lv);
    cell.appendChild(el);
    return el;
  }

  /* いま枠が見えているか（お知らせ・本・ドームの場面・シートが重なっていない、画面の中にある） */
  function clear(cell) {
    var sh = document.getElementById('sheet'), r = cell.getBoundingClientRect();
    return !document.hidden && !document.body.classList.contains('bonding') && !document.querySelector('.le-news-bg, .evt-stage') && !(sh && !sh.hidden) &&
      r.top >= 0 && r.bottom <= innerHeight;
  }

  function apply(cell, exp, seen, onShow) {
    if (!cell) return;
    var lv = level(exp), from = Math.min(seen || 0, lv);
    if (cell._xdTo === lv) return;   /* 同じ段階なら作り直さない（ホームを描き直すたびに動かないように） */
    clearTimeout(cell._xdT);
    cell._xdTo = lv; cell._xdB = lv !== from;
    draw(cell, from, from);
    if (lv === from) return;
    /* ホームがふわっと出てくる動き（0.45秒＋順番待ち）が終わってから。その中で動かすと、枠がまだ薄くて気づかない */
    cell._xdT = setTimeout(function look() {
      if (!cell.offsetParent) { cell._xdTo = -1; cell._xdB = false; return; }   /* 見る前にほかの画面へ：次にホームへ戻ったときに */
      if (!clear(cell)) { cell._xdT = setTimeout(look, 400); return; }
      var el = draw(cell, lv, from);
      cell.classList.add('xd-hop');
      if (onShow) onShow(lv);
      /* 動きの印は1回で外す。残すと、画面を切りかえて戻るたびに CSS の動きがやり直される */
      cell._xdT = setTimeout(function () {
        cell._xdB = false;
        cell.classList.remove('xd-hop'); el.className = 'xd';
        var ry = el.querySelector('.xd-rays'); if (ry) el.removeChild(ry);
        [].forEach.call(el.querySelectorAll('.xd-new'), function (a) { a.removeAttribute('class'); a.removeAttribute('style'); });
      }, 2400);
    }, 900);
  }

  /* busy：これから動く・動いているあいだ（メダルは、このあとに動く） */
  window.ExpDeco = { level: level, apply: apply, clear: clear, busy: function (cell) { return !!(cell && cell._xdB); } };
})();
