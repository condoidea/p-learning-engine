/* =========================================================
 * medal.js — ホームのメダル（2026-12-29）
 *  ・毎日のメダル：その日の EXP で 銅（1問でも）→ 銀 → 金 → ホロ。数字は「今日 EXP」の飾り（exp-deco.js）の段階と同じ
 *  ・連続メダル：つづいて 5・14・30・60・100日。立体のコインが回る
 *  今日のメダルは、EXP の枠から今日の場所へ飛んでくる。連続メダルは、画面の中ほどで回ってから、いつもの場所へ。
 *  どちらも1回だけで、何もさえぎらない（出ているあいだも、下のボタンを押せる）。見た目は medal.css
 * ========================================================= */
(function () {
  var STEPS = [5, 14, 30, 60, 100], NAMES = ['', '銅', '銀', '金', 'ホロ'], FROM = ['', '1問でも', '75 EXP〜', '113 EXP〜', '338 EXP〜'], DOW = '日月火水木金土';
  var STAR = 'M0-7L1.9-2.5 6.7-2.2 3 1 4.1 5.7 0 3.2-4.1 5.7-3 1-6.7-2.2-1.9-2.5Z';

  function tier(exp) { var l = ExpDeco.level(exp || 0); return l >= 5 ? 4 : l >= 3 ? 3 : l >= 2 ? 2 : 1; }
  function step(n) { var k = 0; while (k < STEPS.length && n >= STEPS[k]) k++; return k; }

  function star() { return '<svg viewBox="-9 -9 18 18" focusable="false"><path d="' + STAR + '"/></svg>'; }
  function coin(t) { return '<i class="md md-' + t + '">' + star() + '</i>'; }
  /* 1日分。shown：今日だけ、まだ見せていないメダルを出さないための段階 */
  function cell(d, today, shown) {
    var t = d.st !== 'on' ? 0 : d.exp === null ? -1 : tier(d.exp);
    if (today && t) t = shown;
    var body = t > 0 ? coin(t) : t < 0 ? '<i class="md md-x"></i>' : d.st === 'rest' ? '<i class="md-z">💤</i>' : '<i class="md-e' + (today ? ' now' : '') + '"></i>';
    return '<span class="md-c' + (today ? ' is-today' : '') + '">' + body + '</span>';
  }
  /* 連続メダル（k：1〜5）。厚みは、同じ円を少しずつ奥へ重ねて出す */
  function big(k, spin) {
    var mid = '';
    for (var z = -2; z <= 2; z++) mid += '<i class="sm-e" style="transform:translateZ(calc(var(--k) * ' + z * .7 + 'px))"></i>';
    return '<span class="sm sm-' + k + (spin ? ' spin' : '') + '"><i class="sm-rib"></i><span class="sm-coin">' + mid +
      '<i class="sm-f"><b>' + STEPS[k - 1] + '</b></i><i class="sm-f sm-b">' + star() + '</i></span>' + (spin ? '<i class="sm-t"></i><i class="sm-t"></i><i class="sm-t"></i>' : '') + '</span>';
  }

  function draw(el, o, dayTier, stk) {
    el.innerHTML = '<span class="stk-m">' + (stk ? big(stk, true) : '<span class="stk-fire">🔥</span>') + '</span><span class="stk-r"><span class="stk-t">つづいて <b>' + o.n + '日</b></span>' +
      '<span class="stk-dots" aria-hidden="true">' + o.days.map(function (d, i) { return cell(d, i === o.days.length - 1, dayTier); }).join('') + '</span></span>';
  }
  function mid(e) { var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function calm() { return !window.gsap || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* o：{ n, days, from: EXP の枠, seenDay, seenStk, onDay(t), onStk(k), onLand(el, 連続メダルか) } */
  function row(el, o) {
    (el._mdA || []).forEach(function (x) { x.kill(); }); el._mdA = [];   /* 途中で描き直されたら、前の動きの続きが古い内容で上書きしないように止める */
    clearTimeout(el._mdT); if (el._mdO) { el._mdO.remove(); el._mdO = null; }
    el.hidden = !o.n;   /* 0日（まだ・3日以上あいた）のときは何も出さない。「切れた」とは言わない */
    if (!o.n) return;
    var last = o.days[o.days.length - 1], t = last.st === 'on' ? tier(last.exp) : 0, k = step(o.n);
    var d0 = Math.min(o.seenDay || 0, t), k0 = Math.min(o.seenStk || 0, k);
    if (k < (o.seenStk || 0)) o.onStk(k);   /* 1日目から数えなおしたら、次の5日目でまたお祝いする */
    draw(el, o, d0, k0);
    if (d0 === t && k0 === k) return;
    /* EXP の枠の動きが先。終わって、この行が見えていたら */
    el._mdT = setTimeout(function look() {
      if (!el.offsetParent) return;   /* 見る前にほかの画面へ：次にホームへ戻ったときに */
      if (ExpDeco.busy(o.from) || !ExpDeco.clear(el)) { el._mdT = setTimeout(look, 300); return; }
      if (d0 !== t) dayMedal(); else stkMedal();
    }, 1000);

    function dayMedal() {
      draw(el, o, t, k0); o.onDay(t);
      var m = el.querySelector('.is-today .md');
      function land() { if (el.offsetParent) o.onLand(m, false); if (k0 !== k) el._mdT = setTimeout(stkMedal, 900); }
      if (calm()) { land(); return; }
      /* 飛んでくる分は、大きく描いた別の1枚（着いたら、もとのメダルに入れかわる） */
      var a = mid(o.from), b = mid(m), w = m.offsetWidth / 84, box = document.createElement('div');
      box.setAttribute('aria-hidden', 'true'); box.innerHTML = coin(t); el.parentNode.appendChild(box); el._mdO = box;
      var f = box.firstChild; f.classList.add('md-fly'); m.style.opacity = 0;
      el._mdA.push(gsap.timeline()
        .fromTo(f, { x: a[0], y: a[1], scale: 0, rotationY: -900, transformPerspective: 600 }, { y: a[1] - 26, scale: 1, duration: .4, ease: 'back.out(1.8)' })
        .to(f, { rotationY: 0, duration: .95, ease: 'power2.out' }, 0)
        .to(f, { x: b[0], y: b[1], scale: w, duration: .5, ease: 'power2.in' }, .5)
        .add(function () { box.remove(); if (el._mdO === box) el._mdO = null; m.style.opacity = ''; land(); }, 1)
        .to(m, { scale: 1.4, duration: .12, ease: 'power2.out' }, 1).to(m, { scale: 1, duration: .5, ease: 'elastic.out(1, .45)', clearProps: 'all' }, 1.12));
    }
    function stkMedal() {
      if (!el.offsetParent) return;
      if (!ExpDeco.clear(el)) { el._mdT = setTimeout(stkMedal, 400); return; }
      o.onStk(k);
      if (calm()) { draw(el, o, t, k); o.onLand(el.querySelector('.sm'), true); return; }
      var box = document.createElement('div'); box.className = 'sm-get'; box.setAttribute('aria-hidden', 'true');
      box.innerHTML = '<i class="sm-rays"></i><span class="sm-big">' + big(k) + '</span><p>' + STEPS[k - 1] + '日 つづいた！</p>';
      el.parentNode.appendChild(box); el._mdO = box;
      var g = box.querySelector('.sm-big'), c = box.querySelector('.sm-coin'), p = box.querySelector('p'), r = box.querySelector('.sm-rays');
      el._mdA.push(gsap.timeline()
        .fromTo(g, { scale: 0, y: 60 }, { scale: 1, y: 0, duration: .7, ease: 'back.out(1.7)' })
        .fromTo(c, { rotationY: -1080 }, { rotationY: 0, duration: 1.7, ease: 'power3.out' }, 0)
        .fromTo(r, { scale: .2, opacity: 0, rotation: 0 }, { scale: 1, opacity: 1, duration: .6, ease: 'power2.out' }, .15).to(r, { rotation: 70, duration: 2.6, ease: 'none' }, .15)
        .fromTo(p, { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2)' }, .5)
        .add(function () { if (box.offsetParent !== null || el.offsetParent) o.onLand(g, true); }, .45)
        .to([p, r], { opacity: 0, duration: .3 }, 2.35)
        .add(function () {
          function done() { box.remove(); if (el._mdO === box) el._mdO = null; if (el.offsetParent) draw(el, o, t, k); }   /* 着いてから入れかえる（重い端末で、途中の影が残らないように） */
          if (!el.offsetParent) { done(); return; }
          var a = mid(g), b = mid(el.querySelector('.stk-m'));
          el._mdA.push(gsap.to(g, { x: b[0] - a[0], y: b[1] - a[1], scale: .3125, duration: .5, ease: 'power2.in', onComplete: done }));
        }, 2.4));
    }
  }

  /* 行をタップしたとき：4週間のメダル・メダルの決まり・連続メダルの棚。「あと○日」は出さない */
  function sheet(o) {
    while (o.days.length > 7 && o.days.slice(0, 7).every(function (d) { return d.st === 'off'; })) o.days = o.days.slice(7);   /* はじめたばかりのとき、空の週は出さない */
    var had = step(o.best), plain = o.days.some(function (d) { return d.st === 'on' && d.exp === null; });
    return '<p class="md-h">毎日のメダル</p><div class="md-cal">' + o.days.slice(0, 7).map(function (d) { return '<small>' + DOW[d.dow] + '</small>'; }).join('') +
        o.days.map(function (d, i) { return cell(d, i === o.days.length - 1, d.st === 'on' ? tier(d.exp) : 0); }).join('') + '</div>' +
      '<div class="md-key">' + [1, 2, 3, 4].map(function (t) { return '<span>' + coin(t) + '<b>' + NAMES[t] + '</b><small>' + FROM[t] + '</small></span>'; }).join('') + '</div>' +
      (plain ? '<p class="md-n"><i class="md md-x"></i>は、EXP を日ごとに残す前の「来た日」</p>' : '') +
      '<p class="md-h">つづいた日のメダル</p><div class="md-shelf">' + STEPS.map(function (s, i) { return '<span class="' + (i < had ? 'on' : 'no') + '">' + big(i + 1) + '<small>' + s + '日</small></span>'; }).join('') + '</div>';
  }

  window.Medal = { tier: tier, step: step, row: row, sheet: sheet };
})();
