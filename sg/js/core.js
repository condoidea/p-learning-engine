/* =========================================================
 * ヌケアナ（情報セキュリティマネジメント試験）の土台
 *  1問＝1件の調査。台本は「場面（phase）」の配列で、場面ごとに途中から再開できる。
 *  台本が使う道具 P：say（1つずつ出す説明）／act（自分で押す）／ask（問い）／num（数字）／
 *                   pins（選択肢ごとの理由。1本ずつピンが上がる）／recall（思い出す）
 *  ?sandbox … 別の保存先。?mute … 音を出さない。?fast … 動きを縮める（通しテスト用）
 * ========================================================= */
(function () {
  'use strict';
  var Q = location.search, KEY = 'nukeana.v1' + (/[?&](sandbox|e2e)\b/.test(Q) ? '.sandbox' : '');
  var MUTE = /[?&]mute\b/.test(Q), FAST = /[?&]fast\b/.test(Q), DAY = 864e5, GAP = [7, 14, 30];
  var S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  S = S || { v: 1, sound: true, lessons: {} };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 保存できない環境 */ } }
  window.SfxOn = function () { return S.sound && !MUTE; };
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(s) { return s.replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>'); }
  function link(s, skip) { return SG.words.link(s, skip); }   /* 略語を押せるようにする。問いと選択肢には付けない（答えが見えてしまう） */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- 音（audio.js の部品で作る） ---- */
  var R = Sfx.raw, FX = SGFX, LV = ['', '銅', '銀', '金', '虹'];
  function lv(r) { return r.lv || (r.done ? 1 : 0); }
  var snd = {
    tap: Sfx.tap, ok: Sfx.correct, ng: Sfx.wrong, whoosh: Sfx.whoosh,
    grab: function () { R.play(function (t) { R.tone(520, t, .07, 'triangle', .2, 1100); R.noise(t, .06, .1, 3000, 1200); }); },
    open: function () { R.buzz(15); R.play(function (t) { [0, 5, 9].forEach(function (s, i) { R.tone(R.hz(s), t + i * .06, .3, 'triangle', .14); }); R.noise(t, .25, .1, 400, 3000); }); },
    shut: function () { R.buzz([25, 30, 25]); R.play(function (t) { R.tone(140, t, .22, 'square', .14, 70); R.noise(t, .12, .22, 900, 200); }); },
    pin: function (n) { R.buzz(18); R.play(function (t) { R.noise(t, .035, .3, 5000, 2500); R.tone(R.hz([0, 4, 7, 12][n]), t + .03, .45, 'triangle', .2); R.tone(R.hz([0, 4, 7, 12][n] + 12), t + .03, .3, 'sine', .08); }); },
    unlock: function () { R.buzz([20, 40, 20, 40, 70]); R.play(function (t) {
      R.noise(t, .09, .3, 1200, 400); R.noise(t + .14, .06, .35, 4000, 1500);
      [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { R.tone(R.hz(s), t + .22 + i * .065, .7, 'triangle', .13); R.tone(R.hz(s - 12), t + .22 + i * .065, .5, 'sine', .1); });
      R.noise(t + .6, .9, .12, 2000, 11000); }); }
  };

  /* ---- 動き：画面が裏にあっても必ず終わる ---- */
  function tween(ms, fn) {
    if (FAST) ms = 1;
    return new Promise(function (res) {
      var t0 = performance.now(), end = false;
      function fin() { if (end) return; end = true; fn(1); res(); }
      function f(now) { if (end) return; var k = Math.max(0, Math.min(1, (now - t0) / ms)); if (k >= 1) return fin(); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); requestAnimationFrame(f); }
      requestAnimationFrame(f); setTimeout(fin, ms + 120);
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, FAST ? 1 : ms); }); }

  /* ---- 錠：説明できた数だけピンが上がる ---- */
  function lockSVG(n, labels, open) {
    var s = '<svg viewBox="0 0 360 200" role="img" aria-label="錠。4本のうち' + n + '本のピンが上がっている"><rect width="360" height="200" fill="#17233f"/><g transform="translate(28.8,32) scale(.84)">' +
      '<path class="shk" d="M128 84V52a52 44 0 0 1 104 0v32" fill="none" stroke="#c9d1e3" stroke-width="15" ' + (open ? 'transform="translate(0,-14) rotate(-16 128 84)"' : '') + '/>' +
      '<rect x="84" y="78" width="192" height="112" rx="14" fill="' + (open ? '#ffc93c' : '#e0a526') + '"/><rect x="102" y="98" width="156" height="74" rx="7" fill="#33260a"/>' +
      '<path d="M102 134H258" stroke="#ffe9a8" stroke-width="2" stroke-dasharray="5 5"/>';
    for (var i = 0; i < 4; i++) {
      var up = labels[i].on;
      s += '<g class="pin" data-i="' + i + '" transform="translate(' + (121 + i * 39.3) + ',' + (up ? 104 : 136) + ')"><rect x="-14" y="0" width="28" height="29" rx="5" fill="' + (up ? '#7fe0b8' : '#8d97ae') + '"/><text x="0" y="20" font-size="15" text-anchor="middle" fill="#1d2333">' + labels[i].t + '</text></g>';
    }
    return s + '</g></svg>';
  }

  /* ---- 調査員（ねずみ）。x,y は足もと ---- */
  function mouse(id) {
    return '<g id="' + id + '"><path d="M-13 -5q-13 2 -12 -9" fill="none" stroke="#e8b7ae" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-2" cy="-9" rx="13" ry="9" fill="#aab4c9"/>' +
      '<circle cx="9" cy="-15" r="8" fill="#bcc5d8"/><circle cx="4" cy="-23" r="5.5" fill="#bcc5d8"/><circle cx="4" cy="-23" r="3" fill="#e8b7ae"/>' +
      '<circle cx="12" cy="-16" r="1.7" fill="#17233f"/><circle cx="17" cy="-13" r="1.8" fill="#e8b7ae"/><path d="M1 -10q7 5 13 1l-1 5q-7 2 -12 -2z" fill="#ffc93c"/><path d="M-9 -1h6M3 -1h6" stroke="#8792aa" stroke-width="3" stroke-linecap="round"/></g>';
  }

  /* ---- 台本の道具 ---- */
  var gen = 0;
  function Player(kase) {
    var me = ++gen, panel = $('panel'), foot = $('foot'), stage = $('stage'), P = { snd: snd, tween: null, stage: stage, mouse: mouse, run: 0, miss: 0, best: 0 };
    /* やめたあとは、待っている台本をそのまま止める */
    function live(pr) { return new Promise(function (res) { pr.then(function (v) { if (me === gen) res(v); }); }); }
    P.tween = function (ms, fn) { return live(tween(ms, function (k) { if (me === gen) fn(k); })); };
    P.wait = function (ms) { return live(wait(ms)); };
    P.clear = function () { panel.innerHTML = ''; panel.scrollTop = 0; foot.innerHTML = ''; };
    function add(e) { panel.appendChild(e); return e; }
    function show(e) { /* 新しく出したものが必ず見えるように */ var b = e.offsetTop - panel.offsetTop + e.offsetHeight + 12; if (b > panel.scrollTop + panel.clientHeight) panel.scrollTo({ top: Math.min(b - panel.clientHeight, e.offsetTop - panel.offsetTop - 8), behavior: FAST ? 'auto' : 'smooth' }); }
    P.act = function (label, kind) {
      return live(new Promise(function (res) {
        foot.innerHTML = ''; var b = el('button', 'go' + (kind === 'plain' ? '' : ' act'), label); foot.appendChild(b); var li = panel.querySelectorAll('.pts li'), nw = li.length ? li[li.length - 1] : panel.lastElementChild; if (nw) show(nw);
        b.onclick = function () { b.onclick = null; foot.innerHTML = ''; snd.tap(); res(); };
      }));
    };
    P.next = function (l) { return P.act(l || '次へ', 'plain'); };
    P.letter = async function (text, from, label) { P.clear(); add(el('div', 'letter', '<p>' + link(fmt(text)) + '</p><small>' + from + '</small>')); await P.act(label || '引き受ける'); };
    /* 説明：見出し＋箇条書き。1つずつ、自分のタップで出す。lines の要素は 文 か [文, 動き] */
    P.say = async function (title, lines, last) {
      P.clear(); if (title) add(el('h3', '', fmt(title)));
      var ul = add(el('ul', 'pts'));
      for (var i = 0; i < lines.length; i++) {
        var L = lines[i], li = el('li', '', link(fmt(Array.isArray(L) ? L[0] : L))); ul.appendChild(li); show(li);
        if (Array.isArray(L)) await L[1]();
        if (i < lines.length - 1) await P.next('つづき'); else await P.next(last);
      }
    };
    P.note = function (html) { P.clear(); return add(el('p', 'q', link(fmt(html)))); };
    /* 略語・団体名のカード。頭文字を開いて見せ、意味と手がかりを1つずつ足す */
    P.abbr = async function (ids, last) {
      $('play').classList.add('reading');
      ids = ids.filter(function (x) { return !(S.seen || {})[x]; });   /* カードは最初の1回だけ。次からは、下線のバルーンで思い出す */
      if (!ids.length) { $('play').classList.remove('reading'); return; }
      for (var n = 0; n < ids.length; n++) {
        var w = SG.words.all[ids[n]], L = [w.to].concat(w.more); P.clear(); add(el('div', '', SG.words.card(ids[n]))); await P.next('つなげると');
        var ul = add(el('ul', 'pts'));
        for (var i = 0; i < L.length; i++) { var li = el('li', '', link(fmt(L[i]), ids[n])); ul.appendChild(li); await P.next(i < L.length - 1 ? 'つづき' : n < ids.length - 1 ? '次の言葉へ' : last); }
        S.seen = S.seen || {}; S.seen[ids[n]] = 1; save();
      }
      $('play').classList.remove('reading');
    };
    /* 報酬：連続するほど増え、5連続からは FEVER で2倍 */
    function earn(n, from, coins) { S.yen = (S.yen || 0) + n; save(); FX.pay(from, coins, S.yen); }
    function streak() { $('run').textContent = P.run > 1 ? P.run + '連続' : ''; $('play').classList.toggle('fever', P.run >= 5); }
    P.earn = earn;
    /* 答えた瞬間。from＝押したボタン。大きな節目のときだけカットインが入るので、解説は await のあとに出す */
    function hit(ok, from, exam) {
      if (!ok) { P.run = 0; P.miss++; snd.ng(); streak(); return Promise.resolve(); }
      P.run++; P.best = Math.max(P.best, P.run); var fv = P.run >= 5, n = P.run, big = exam || n % 5 === 0; streak();
      FX.snd.good(n, fv); FX.anim(from, 'pop'); FX.burst(from, 16 + Math.min(n, 10) * 4, 6 + Math.min(n, 10) * .7);
      earn((100 + 20 * Math.min(n - 1, 10)) * (fv ? 2 : 1) + (exam ? 1000 : 0), from, exam ? 10 : fv ? 6 : 3);
      if (!big) return Promise.resolve();
      return live((async function () {
        await FX.wait(220); if (me !== gen) return; FX.snd.cut(exam); FX.shake(); if (exam) FX.confetti(70);
        await (exam ? FX.cut('一発正解！', '本番の問題で ＋¥1,000', 'gold', 1150) : n === 5 ? FX.cut('FEVER', '5連続！ ここから報酬が2倍', 'hot', 1100) : FX.cut(n + '連続！', '報酬2倍が続いている', 'hot', 850));
      })());
    }
    P.hit = hit;
    /* 問い。o:[{t,ok,why}]。まちがえたら理由を読んで、正解するまで。guess:true は採点しない予想（すぐあとで試す） */
    P.ask = async function (c) {
      P.clear(); $('play').classList.toggle('reading', !!c.exam);   /* 本番の問題は、絵をたたんで文を広く見せる */
      if (c.tag) add(el('span', 'tag', c.tag));
      var qe = add(el('p', c.orig ? 'orig' : 'q', fmt(c.q)));
      var opts = c.keep ? c.o : shuffle(c.o), box = add(el('div', 'opts ' + (c.cls || (c.o.length === 2 ? 'two' : '')))), fb = null, first = null;
      opts.forEach(function (o) { o.b = el('button', 'opt', (o.k ? '<i>' + o.k + '</i>' : '') + '<span>' + fmt(o.t) + '</span>'); box.appendChild(o.b); });
      for (;;) {
        var pick = await live(new Promise(function (res) { opts.forEach(function (o) { o.b.onclick = function () { if (!o.b.classList.contains('ng')) res(o); }; }); }));
        opts.forEach(function (o) { o.b.onclick = null; });
        if (first === null) first = pick;
        if (c.guess) { snd.tap(); pick.b.style.borderColor = '#1d2333'; opts.forEach(function (o) { if (o !== pick) o.b.classList.add('off'); }); await P.wait(260); return pick; }
        if (c.run) { opts.forEach(function (o) { if (o !== pick) o.b.classList.add('off'); }); snd.tap(); await c.run(pick); opts.forEach(function (o) { o.b.classList.remove('off'); }); }
        pick.b.classList.add(pick.ok ? 'ok' : 'ng'); if (fb) fb.remove(); if (pick.ok) opts.forEach(function (o) { if (o !== pick) o.b.classList.add('off'); });
        await hit(!!pick.ok, pick.b, c.exam && first === pick);
        fb = add(el('div', 'fb' + (pick.ok ? '' : ' ng'), (pick.ok ? '<b class="h">正解</b>' : '<b class="h">ここが違う</b>') + link(fmt(pick.why || c.why || ''))));
        if (pick.ok) { /* 答えたあとは、問いと選択肢の言葉も調べられる */ qe.innerHTML = link(fmt(c.q)); opts.forEach(function (o) { var sp = o.b.querySelector('span'); sp.innerHTML = link(fmt(o.t)); }); show(fb); if (!c.auto) await P.next(c.next); $('play').classList.remove('reading'); return first; }
        show(fb);
      }
    };
    /* 数字を打つ。a は 1けたでも、それより長くてもよい */
    P.num = async function (c) {
      var A = String(c.a), fb; P.clear(); add(el('p', 'q', fmt(c.q))); var cal = add(el('p', 'calc')), box = add(el('div', 'keys'));
      function draw(v) { cal.textContent = c.calc + ' ' + (A.length === 1 ? v || '？' : v + '□□□□□□'.slice(0, A.length - v.length)) + (c.unit || ''); }
      if (FAST) box.dataset.a = A;
      for (;;) {
        var v = ''; draw(v); if (FAST) box.dataset.i = 0;
        while (v.length < A.length) {
          box.innerHTML = '';
          v += await live(new Promise(function (res) { [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (d) { var b = el('button', '', d); b.onclick = function () { res(d); }; box.appendChild(b); }); }));
          if (A.length > 1) snd.tap(); draw(v); if (FAST) box.dataset.i = v.length;
        }
        var ok = v === A; if (fb) fb.remove(); var h = hit(ok, cal);
        if (ok) { Array.from(box.children).forEach(function (b) { b.onclick = null; b.className = A.length === 1 && b.textContent === A ? 'ok' : 'ng'; }); await h; return; }
        fb = add(el('div', 'fb ng', '<b class="h">ここが違う</b>' + link(fmt(c.hint)))); show(fb);
      }
    };
    /* あてはまるものを全部見つける。o:[{t,hit,why}] */
    P.mark = async function (c) {
      P.clear(); if (c.tag) add(el('span', 'tag', c.tag)); add(el('p', 'q', fmt(c.q)));
      var box = add(el('div', 'opts')), left = c.o.filter(function (o) { return o.hit; }).length, cnt = add(el('p', 'cnt')), fb;
      var opts = shuffle(c.o); opts.forEach(function (o) { o.b = el('button', 'opt', '<span>' + fmt(o.t) + '</span>'); box.appendChild(o.b); });
      while (left) {
        cnt.textContent = 'あと' + left + 'つ';
        var o = await live(new Promise(function (res) { opts.forEach(function (x) { x.b.onclick = x.done ? null : function () { res(x); }; }); }));
        opts.forEach(function (x) { x.b.onclick = null; }); o.done = true; o.b.classList.add(o.hit ? 'ok' : 'ng'); if (c.each) c.each(o); if (o.hit) left--;
        if (fb) fb.remove(); await hit(!!o.hit, o.b); fb = add(el('div', 'fb' + (o.hit ? '' : ' ng'), '<b class="h">' + (o.hit ? '正解' : 'ここが違う') + '</b>' + link(fmt(o.why)))); show(fb);
      }
      cnt.textContent = '全部見つけた'; opts.forEach(function (x) { x.b.onclick = null; x.done = false; if (!x.hit) x.b.classList.add('off'); }); await P.next(c.next);
    };
    /* 8ビットを左から1つずつ決める。mask・ip は '11110000' の形。on(i, v) は決まるたびに呼ぶ */
    P.bits = async function (c) {
      P.clear(); add(el('p', 'q', fmt(c.q))); var box = add(el('div', 'keys bits')), fb;
      for (var i = 0; i < 8; i++) {
        var a = c.mask[i] === '1' ? c.ip[i] : '0'; c.at(i); if (FAST) { box.dataset.a = a; box.dataset.i = 0; }
        for (;;) {
          box.innerHTML = '';
          var v = await live(new Promise(function (res) { ['0', '1'].forEach(function (d) { var b = el('button', '', d); b.onclick = function () { res(d); }; box.appendChild(b); }); }));
          if (fb) { fb.remove(); fb = null; } Array.from(box.children).forEach(function (b) { b.onclick = null; }); if (v === a) c.on(i, a);
          await hit(v === a, Array.from(box.children).filter(function (b) { return b.textContent === v; })[0]);
          if (v === a) break;
          fb = add(el('div', 'fb ng', '<b class="h">ここが違う</b>' + (c.mask[i] === '1' ? 'マスクが 1 の位なので、IPアドレスの数字をそのまま残す。' : 'マスクが 0 の位なので、IPアドレスの数字に関係なく 0 にする。'))); show(fb);
        }
      }
      Array.from(box.children).forEach(function (b) { b.onclick = null; b.className = 'ng'; });
    };
    /* 錠のピン：選択肢ごとに理由を言い当てる */
    P.pins = async function (list) {
      var L = list.map(function (x) { return { t: x.k, on: false }; }), n = 0;
      function draw(open) { stage.innerHTML = lockSVG(n, L, open); }
      draw();
      for (var i = 0; i < list.length; i++) {
        var x = list[i];
        await P.ask({ tag: x.tag, q: (x.orig ? '<span class="orig">' + x.orig + '</span>' : '') + x.q, o: x.o, next: i < 3 ? '次のピンへ' : '錠を回す', auto: true });
        var g = stage.querySelectorAll('.pin')[i], X = 121 + i * 39.3; await P.wait(260); snd.pin(n);
        await P.tween(240, function (k) { g.setAttribute('transform', 'translate(' + X + ',' + (136 - 32 * k) + ')'); });
        L[i].on = true; n++; draw(); FX.burst(stage.querySelectorAll('.pin')[i], 22, 7, ['#7fe0b8', '#ffffff', '#ffc93c']); FX.anim(stage.firstElementChild, 'jolt');
        await P.next(i < 3 ? '次のピンへ' : '錠を回す');
      }
      /* 錠が開く：ためてから、音・光・紙ふぶきを同時に */
      P.clear(); FX.snd.rumble(); FX.anim(stage.firstElementChild, 'rumble'); await P.wait(640);
      draw(true); FX.snd.unlock(); FX.shake(true); FX.confetti(130); FX.burst(stage, 60, 12); var cutin = live(FX.cut('解錠！', '4つの理由が、全部そろった', 'gold big', 1700));
      var sh = stage.querySelector('.shk'); await P.tween(420, function (k) { sh.setAttribute('transform', 'translate(0,' + (-14 * k) + ') rotate(' + (-16 * k) + ' 128 84)'); });
      await cutin; await P.safe();
    };
    /* 金庫：中身は3段階。一度もまちがえていなければ、必ず¥3,000以上 */
    P.safe = async function () {
      stage.innerHTML = FX.safeSVG(false); P.clear(); var clean = !P.miss, r = Math.random();
      add(el('div', 'end', '<h3>奥に、金庫があった</h3><p>' + (clean ? '一度もまちがえずにここまで来た。中身は、必ず¥3,000以上。' : '中の報酬は、開けるまでわからない。') + '</p>')); await P.act('金庫を開ける');
      var tier = clean ? (r < .5 ? 2 : 1) : r < .12 ? 2 : r < .5 ? 1 : 0, sum = [1000, 3000, 10000][tier];
      FX.snd.rumble(); FX.anim(stage.querySelector('#safe'), 'rumble'); await P.wait(640);
      FX.snd.safe(tier); FX.shake(tier > 0); var dr = stage.querySelector('#door');
      await P.tween(200, function (k) { dr.setAttribute('transform', 'translate(110,0) scale(' + (1 - .84 * k) + ',1) translate(-110,0)'); });
      stage.innerHTML = FX.safeSVG(true, tier, FX.yen(sum)); FX.rain(stage, [14, 32, 60][tier]); if (tier) FX.confetti(tier * 60);
      if (tier === 2) await live(FX.cut('大当たり！', '金庫の中に ¥10,000', 'jack', 1500)); else await P.wait(350);
      earn(sum, stage, 6 + tier * 5);
      P.clear(); add(el('div', 'end', '<h3>' + ['報酬 ¥1,000', '当たり！ ¥3,000', '大当たり！ ¥10,000'][tier] + '</h3><p>最後に、理由を思い出してみよう。</p>')); await P.next();
    };
    /* 思い出す：問いは見せて、答えだけぼかす */
    P.recall = async function (list, intro) {
      var shaky = 0;
      for (var i = 0; i < list.length; i++) {
        P.clear(); add(el('span', 'tag', (intro || '思い出す') + '　' + (i + 1) + '／' + list.length)); add(el('p', 'q', fmt(list[i].q)));
        var a = add(el('div', 'ans hide', link(fmt(list[i].a)))); a.setAttribute('aria-hidden', 'true');
        await P.act('答えを見る', 'plain'); a.className = 'ans'; a.removeAttribute('aria-hidden'); show(a);
        var ok = await live(new Promise(function (res) {
          var d = el('div', 'pair'), n = el('button', 'go', 'あやしい'), y = el('button', 'go act', '思い出せた'); d.appendChild(n); d.appendChild(y); foot.appendChild(d); show(a);
          n.onclick = function () { res(false); }; y.onclick = function () { res(true); };
        }));
        /* 自分で決める問いなので、どちらを選んでも報酬は同じ（正直に答えて損をしない） */
        earn(100, foot, 3);
        if (ok) { FX.snd.good(Math.min(8, i + 2)); FX.burst(a, 20, 7); } else { shaky++; snd.tap(); list.length < 12 && !list[i].re && list.push({ q: list[i].q, a: list[i].a, re: 1 }); }
      }
      return shaky;
    };
    /* 終わり：ランク → 今回の報酬 → 次の錠。続けるか戻るかを選ぶ（返り値＝続けるなら true） */
    P.end = async function (c) {
      P.clear(); $('play').classList.remove('fever'); $('run').textContent = '';
      var a = FX.rank(c.y0), b = FX.rank(S.yen), e = add(el('div', 'end', '<h3>' + c.title + '</h3><p class="sum">¥0</p><p>' + (P.best > 1 ? '最高' + P.best + '連続' : '') + '</p>'));
      stage.innerHTML = FX.rankSVG(a.i === b.i ? S.yen : c.y0);
      await live(FX.count(e.querySelector('.sum'), 0, S.yen - c.y0, 750)); FX.snd.coin(); FX.burst(e.querySelector('.sum'), 30, 8);
      if (c.lv) { FX.snd.cut(true); FX.confetti(90); await live(FX.cut(LV[c.lv] + 'の錠', '理由を、日をあけても思い出せた', 'l' + c.lv, 1500)); }
      if (b.i > a.i) { FX.snd.rank(); FX.confetti(120); stage.innerHTML = FX.rankSVG(S.yen); await live(FX.cut('昇格！', b.name, 'gold big', 1700)); }
      c.lines.forEach(function (l) { e.appendChild(el('p', '', fmt(l))); });
      return live(new Promise(function (res) {
        var d = el('div', c.next ? 'pair' : ''), h = el('button', 'go' + (c.next ? '' : ' act'), '一覧へ'); h.id = 'goHome'; d.appendChild(h); h.onclick = function () { snd.tap(); res(false); };
        if (c.next) { var n = el('button', 'go act', '次の錠へ'); d.appendChild(n); n.onclick = function () { snd.tap(); res(true); }; }
        foot.innerHTML = ''; foot.appendChild(d);
      }));
    };
    return P;
  }

  /* ---- 進行 ---- */
  var cases = [];
  function rec(id) { return S.lessons[id] || (S.lessons[id] = {}); }
  function days(ts) { return Math.max(1, Math.ceil((ts - Date.now()) / DAY)); }
  async function play(k, mode) {
    var P = Player(k), r = rec(k.id), list = mode === 'review' ? [k.review] : k.phases, from = mode === 'go' && r.at && r.at < list.length ? r.at : 0;
    $('home').hidden = true; $('play').hidden = false; $('play').classList.remove('reading'); $('run').textContent = ''; $('paper').hidden = true;
    $('paper').onclick = function () { $('sbody').innerHTML = k.paper; $('sheet').hidden = false; $('sheet').querySelector('.sbox').scrollTop = 0; };
    P.showPaper = function () { $('paper').hidden = !k.paper; };
    var shaky = 0, y0 = S.yen || 0, wasDue = due(k), up = 0; FX.setYen(y0); $('play').classList.remove('fever');
    for (var i = from; i < list.length; i++) {
      $('prog').innerHTML = list.map(function (_, n) { return '<i class="' + (n <= i ? 'on' : '') + '"></i>'; }).join('');
      if (mode !== 'review') { r.at = i; save(); }
      shaky += (await list[i](P)) || 0;
    }
    if (mode === 'review') r.rev = shaky ? 0 : Math.min(2, (r.rev || 0) + 1);
    else { r.rev = 0; r.at = 0; }
    if (!lv(r)) r.lv = 1; else if (mode === 'review' && wasDue && !shaky && lv(r) < 4) up = r.lv = lv(r) + 1;
    r.done = true; r.next = Date.now() + GAP[r.rev] * DAY; save();
    var c = lv(r), rest = cases.filter(function (x) { return x !== k && (due(x) || !(S.lessons[x.id] || {}).done); }).sort(function (a, b) { return due(b) - due(a) || (b.n > k.n) - (a.n > k.n) || a.n - b.n; }), nx = rest[0];
    var go = await P.end({ title: mode === 'review' ? '復習おわり' : '調査おわり', y0: y0, lv: up, next: nx, lines: [
      '次の復習は**' + GAP[r.rev] + '日後**。' + (c < 4 ? 'その日に全部思い出せたら、この錠は' + LV[c] + 'から**' + LV[c + 1] + '**に変わる。' : 'この錠は、いちばん上の虹になっている。'), k.bye].concat(nx ? ['次の錠：' + nx.title] : []) });
    if (go) return play(nx, due(nx) ? 'review' : 'go');
    home();
  }
  function home() {
    gen++; var ct = $('cut'); if (ct) ct.remove(); $('play').hidden = true; $('sheet').hidden = true; var h = $('home'); h.hidden = false; h.innerHTML = '';
    var top = el('div', 'htop', '<a href="index.html">← コース一覧</a>'), sb = el('button', '', S.sound ? '音：あり' : '音：なし');
    sb.onclick = function () { S.sound = !S.sound; save(); sb.textContent = S.sound ? '音：あり' : '音：なし'; snd.tap(); };
    var fb = el('button', '', S.calm ? '演出：ひかえめ' : '演出：全開'), sp = el('span'); fb.onclick = function () { S.calm = !S.calm; save(); FX.setCalm(S.calm); fb.textContent = S.calm ? '演出：ひかえめ' : '演出：全開'; snd.tap(); if (!S.calm) FX.confetti(60); };
    sp.appendChild(fb); sp.appendChild(sb); top.appendChild(sp); h.appendChild(top);
    h.appendChild(el('h1', 'logo', 'ヌケアナ'));
    var rk = FX.rank(S.yen || 0);
    if (S.yen) h.appendChild(el('div', 'rank', '<span><b>' + rk.name + '</b><i>' + FX.yen(S.yen) + '</i></span><div class="gauge"><i style="width:' + Math.max(4, rk.k * 100) + '%"></i></div><small>' + (rk.next ? 'あと ' + FX.yen(rk.left) + ' で「' + rk.next + '」' : '最高のランク') + '</small>'));
    else h.appendChild(el('p', 'lead', 'あなたは、会社に頼まれて「本当に入れないか」を試す調査員。抜け穴を見つけて、ふさぎ方を考える。最後に、試験の問題の選択肢について、正しい理由や違う理由を4つ答えられたら、錠が開く。'));
    var got = cases.filter(function (k) { return (S.lessons[k.id] || {}).done; }).length;
    var w = el('div', 'wall', '<h2>2026年度の公開問題　' + got + '／' + cases.length + '</h2>'), g = el('div', 'locks');
    cases.sort(function (a, b) { return a.n - b.n; }).forEach(function (k) { g.appendChild(el('span', 'l' + lv(S.lessons[k.id] || {}), k.n)); });
    w.appendChild(g); if (got) w.appendChild(el('p', 'lvs', '錠の色は 銅 → 銀 → 金 → 虹。復習の日に全部思い出せると、1つ上がる。')); h.appendChild(w);
    var ws = el('button', 'words', '略語と団体名の一覧'); ws.onclick = function () { snd.tap(); wordList(); }; h.appendChild(ws);
    function group(t, sub, list) {
      if (!list.length) return; h.appendChild(el('h2', 'grp', t + (sub ? '<small>' + sub + '</small>' : '')));
      list.forEach(function (k) {
        var r = S.lessons[k.id] || {}, d = due(k), b = el('button', 'case' + (d ? ' due' : ''));
        var st = d ? '今日は復習の日' : r.done ? 'あと' + days(r.next) + '日で復習の日' : r.at ? 'つづきから（' + (r.at + 1) + '／' + k.phases.length + '）' : 'はじめから・約' + k.min + '分';
        b.innerHTML = icon(lv(r)) + '<span><small>' + k.no + '</small><strong>' + k.title + '</strong><span class="st">' + st + '</span></span>';
        b.onclick = function () { Sfx.unlock(); snd.tap(); play(k, r.done ? 'review' : 'go'); }; h.appendChild(b);
        if (r.done) { var ag = el('div', 'again'), a1 = el('button', '', 'はじめから調査する'); a1.onclick = function () { snd.tap(); r.at = 0; play(k, 'again'); }; ag.appendChild(a1); h.appendChild(ag); }
      });
    }
    function rest(a, b) { return cases.filter(function (k) { return !due(k) && k.n >= a && k.n <= b; }); }
    group('今日の復習', '理由をまだ思い出せるか、確かめよう', cases.filter(due));
    group('短い問題（問1〜問12）', 'どれから始めてもいい', rest(1, 12)); group('事例問題（問13〜問15）', '場面を読んで答える、長い問題', rest(13, 15));
    h.appendChild(el('p', 'src', '問題文の出典：令和8年度 情報セキュリティマネジメント試験 公開問題 科目A・B 問1〜問15（IPA）。解説・図・依頼の会話は、このアプリで作ったものです。'));
    scrollTo(0, 0);
  }
  /* 略語のカードを、下からの紙で出す */
  function wordSheet(id, back) {
    var w = SG.words.all[id], b = $('sbody'); b.innerHTML = SG.words.card(id) + '<ul class="pts">' + [w.to].concat(w.more).map(function (l) { return '<li>' + link(fmt(l), id) + '</li>'; }).join('') + '</ul>' + (back ? '<button class="words" id="wBack">一覧へ戻る</button>' : '');
    if (back) $('wBack').onclick = wordList; openSheet();
  }
  function wordList() { $('pop').hidden = true;
    var b = $('sbody'); b.innerHTML = '<div class="wd"><h3>略語と団体名</h3></div>'; var g = el('div', 'wl');
    Object.keys(SG.words.all).sort().forEach(function (id) { var x = el('button', '', id); x.onclick = function () { wordSheet(id, true); }; g.appendChild(x); }); b.appendChild(g); openSheet();
  }
  /* 下線の言葉を押すと、その場にバルーンで意味を出す（スペイン語アプリと同じ） */
  function balloon(e) {
    var p = $('pop'), a = e.target.closest && e.target.closest('.ab'); if (e.target.closest && e.target.closest('#pop')) return; p.hidden = true;
    if (!a || a.closest('.hide')) return; e.stopPropagation(); e.preventDefault(); snd.tap();
    var id = a.dataset.w; p.innerHTML = SG.words.pop(id); p.hidden = false; var m = p.querySelector('button'); if (m) m.onclick = function () { p.hidden = true; snd.tap(); wordSheet(id); };
    var r = a.getClientRects()[0], w = p.offsetWidth, h = p.offsetHeight; p.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; p.style.top = (r.top > h + 14 ? r.top - h - 8 : r.bottom + 8) + 'px';
  }
  function openSheet() { $('sheet').hidden = false; $('sheet').querySelector('.sbox').scrollTop = 0; }
  function due(k) { var r = S.lessons[k.id]; return r && r.done && r.next <= Date.now() ? 1 : 0; }
  function icon(on) { return '<svg viewBox="0 0 74 84" aria-hidden="true"><path d="M20 38V25a17 17 0 0 1 34 0v13" fill="none" stroke="#7d879d" stroke-width="7"' + (on ? ' transform="translate(0,-5) rotate(-18 20 38)"' : '') + '/><rect x="9" y="35" width="56" height="44" rx="8" fill="' + ['#22335a', '#d08a52', '#c3cee4', '#ffc93c', 'url(#rb)'][on] + '"/>' + (on === 4 ? '<defs><linearGradient id="rb" x2="1" y2="1"><stop stop-color="#ff9aa8"/><stop offset=".35" stop-color="#ffd75e"/><stop offset=".7" stop-color="#7fe0b8"/><stop offset="1" stop-color="#8fb8ff"/></linearGradient></defs>' : '') + '<path d="M37 50a5 5 0 0 1 3 9l2 9h-10l2-9a5 5 0 0 1 3-9z" fill="' + (on ? '#1d2333' : '#ffc93c') + '"/></svg>'; }

  window.SG = {
    add: function (k) { cases.push(k); }, cases: cases, state: function () { return S; }, home: home,
    boot: function () { document.addEventListener('click', balloon, true);
      FX.setCalm(S.calm); $('quit').onclick = function () { snd.tap(); home(); }; $('sclose').onclick = function () { $('sheet').hidden = true; }; $('sheet').onclick = function (e) { if (e.target === $('sheet')) $('sheet').hidden = true; }; home(); }
  };
})();
