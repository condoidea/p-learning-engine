/* =========================================================
 * vocab/ui.js — 画面（ホーム・ブロック・図鑑・結果）
 *
 *  ブロック（どれも単独で始められる。途中でやめても答えた分は記録ずみ）
 *    face  👀 顔見知りチェック：5級の語を素早く捕獲。答えられなければ「出会い」へ
 *    meet  🌱 出会い：予想 → 説明 → 見分ける → 捕獲
 *    wild  ⚔ 野生戦：しおれた・野生に戻りかけのカードと戦う（レベルで問い方が変わる）
 *    rescue 図鑑から1枚だけ救出
 *  おまかせ（1分・5分・10分 × 🧠しっかり／😌ゆるく）は、その日の状態からブロックを組む。
 * ========================================================= */
(function () {
  'use strict';
  var D = V.D, S = V.S;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var G = window.gsap || null;
  function tw(el, from, to) { if (!G || !el) return; G.fromTo(el, from, to); }
  var POS = { n: '名詞', v: '動詞', adj: '形容詞', adv: '副詞', phr: '表現' };

  /* =========================================================
   * 読み上げ（標準の音声合成。学ぶ言語の声を自動で選ぶ。声がなければ出さない）
   * ========================================================= */
  var Speech = (function () {
    var syn = window.speechSynthesis, voice = null, sayT = 0, sayFn = null, holdTo = 0;
    /* iPhone は、最初の読み上げを指でふれたときにしか始めさせない。読み上げを少し遅らせて始めるので、最初にふれたときに空の読み上げで許可をもらっておく */
    if (syn) document.addEventListener('pointerdown', function unlock() {
      document.removeEventListener('pointerdown', unlock, true);
      try { if (!syn.speaking) { var u = new SpeechSynthesisUtterance(''); u.volume = 0; syn.speak(u); } } catch (e) { /* 読み上げできない */ }
    }, true);
    /* cloud.js は cloud.* を同期しない。音声URIは端末・ブラウザ固有なのでここにだけ保存する。 */
    var lang = String(D.lang || 'es').toLowerCase().replace('_', '-').split('-')[0];
    var locale = String(D.voice || (lang === 'en' ? 'en-US' : 'es-ES')).toLowerCase().replace('_', '-');
    var app = (window.VocabDecks && VocabDecks.app && VocabDecks.app.prefix) || 'vocab';
    var choiceKey = 'cloud.device.voice.v1.' + app + '.' + locale;
    var choice = '';
    try { choice = localStorage.getItem(choiceKey) || ''; } catch (e) { /* 保存できなくても使える */ }
    function list() {
      try { return syn && syn.getVoices ? syn.getVoices() || [] : []; } catch (e) { return []; }
    }
    function normalized(v) { return String(v.lang || '').replace('_', '-').toLowerCase(); }
    function voiceId(v) { return JSON.stringify([String(v.voiceURI || ''), normalized(v), String(v.name || '')]); }
    function choices(vs) {
      var used = Object.create(null);
      return (vs || list()).filter(function (v) {
        var id = voiceId(v);
        if ((!v.voiceURI && !v.name) || normalized(v).split('-')[0] !== lang || used[id]) return false;
        used[id] = true;
        return true;
      });
    }
    function stop() {
      clearTimeout(sayT); sayFn = null; holdTo = 0;
      try { if (syn && (syn.speaking || syn.pending)) syn.cancel(); } catch (e) { /* 止められない */ }
    }
    function find() {
      if (!syn) return null;
      var vs = list(), L = D.lang || 'es', VL = (D.voice || (L === 'en' ? 'en-US' : 'es-ES')).toLowerCase();
      var selected = choice && choices(vs).filter(function (v) { return voiceId(v) === choice; })[0];
      voice = selected || vs.filter(function (v) { return v.lang && v.lang.replace('_', '-').toLowerCase() === VL; })[0] ||
              vs.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(L) === 0; })[0] || null;
      return voice;
    }
    if (syn) { find(); if ('onvoiceschanged' in syn) syn.onvoiceschanged = function () { find(); refreshSpeak(); }; }
    return {
      voices: function () { return choices(); },
      voiceId: voiceId,
      chosen: function () { return choice; },
      choose: function (uri) {
        if (uri && !choices().some(function (v) { return voiceId(v) === uri; })) return;
        stop(); choice = uri; find();
        try { if (choice) localStorage.setItem(choiceKey, choice); else localStorage.removeItem(choiceKey); } catch (e) { /* 保存できない */ }
      },
      stop: stop,
      can: function () { return !!(syn && (voice || find())); },   /* この端末で読み上げられるか */
      /* いま読み上げを使うか。🔇 音なしモード・読み上げオフのときは使わない（🔊 ボタンも、音だけが手がかりの「聞こえた単語の意味は？」も出さない） */
      ok: function () { return !S.settings.quiet && !!S.settings.speak && !!(syn && (voice || find())); },
      /* 読み上げは、タップの手ごたえ（色・音）が画面に出たあとに始める（30ms 後）。止めるのは、話している・待っているときだけ。
       *  iPhone の読み上げは、始める・止める瞬間に画面を一瞬止めることがあり、タップのたびに止めて話すと重く感じる（2026-12-08 依頼者「iPhone で読み上げが入る時に重くなる」。AI の推論・実機で確かめる） */
      say: function (text, slow, now) {
        if (S.settings.quiet || !S.settings.speak || !syn || !(voice || find())) return;
        /* 男女同形の名詞は「el/la estudiante」と出すが、続けて読むと聞き分けられないので「el estudiante, la estudiante」と読む */
        var t = String(text).replace(/[{}]/g, '').replace(/\b(el|los)\/(la|las) (\S+)/g, '$1 $3, $2 $3');
        if (now) holdTo = 0;   /* 🔊 を押したときは待たせない */
        clearTimeout(sayT);
        sayFn = function () {
          sayFn = null;
          if (S.settings.quiet || !S.settings.speak || !voice) return;
          try {
            if (syn.speaking || syn.pending) syn.cancel();
            var u = new SpeechSynthesisUtterance(t);
            u.voice = voice; u.lang = voice.lang; u.rate = slow ? 0.7 : 0.9;
            syn.speak(u);
          } catch (e) { /* 読み上げできない */ }
        };
        sayT = setTimeout(sayFn, Math.max(30, holdTo - Date.now()));
      },
      /* ファンファーレのあいだ、読み上げを待たせる（いま始まるところの読み上げも、あとへ回す）。
       *  iPhone は、読み上げのあいだと終わって約1秒、ほかの音を小さくするので、重なるとファンファーレが小さくなる（WebKit bug 278598。2026-12-24） */
      hold: function (ms) {
        if (!S.settings.sound || S.settings.quiet) return;
        holdTo = Date.now() + ms;
        if (sayFn) { clearTimeout(sayT); sayT = setTimeout(sayFn, ms); }
      },
      /* 次の場面へ進んだら、待たせていた読み上げはやめる（次の問題の上で、前の単語を読まない） */
      drop: function () {
        if (holdTo > Date.now() && sayFn) { clearTimeout(sayT); sayFn = null; }
        holdTo = 0;
      }
    };
  })();
  /* 🔇 音なしモード（音を出せない場所で）：効果音も読み上げも出さず、音だけが手がかりの問題（聞き取り・ビンゴの音だけのマス）を出さない。
   *  効果音・読み上げのふだんの設定はそのまま残し、モードを切ると元にもどる（2026-12-07 依頼者「音が出せない時でも勉強できるモード」） */
  function quietUi() {
    var q = !!S.settings.quiet, t = $('#tgQuiet'); if (!t) return;
    t.checked = q;
    ['#tgSound', '#tgSpeak'].forEach(function (k) { var e = $(k); e.disabled = q; e.closest('label').classList.toggle('off', q); });
  }
  function refreshVoiceControls() {
    var row = $('#tgSpeakRow'), settings = $('#voiceSettings'), select = $('#voiceSelect'), preview = $('#voicePreview');
    if (row) row.hidden = !Speech.can();
    if (!settings || !select || !preview) return;   /* WORD PLAZA の入口には選択欄がない */
    var vs = Speech.voices(), chosen = Speech.chosen(), available = false;
    settings.hidden = !vs.length;
    while (select.firstChild) select.removeChild(select.firstChild);
    function option(value, label) {
      var o = document.createElement('option'); o.value = value; o.textContent = label; select.appendChild(o);
    }
    option('', '自動（従来の音声）');
    vs.forEach(function (v) { var id = Speech.voiceId(v); option(id, v.name + ' (' + v.lang + ')'); if (id === chosen) available = true; });
    select.value = available ? chosen : '';
    $('#voiceNotice').textContent = chosen && !available ? '以前選んだ音声が利用できないため自動で読み上げます。' : 'この端末だけの設定です。';
    select.disabled = !!S.settings.quiet || !S.settings.speak;
    preview.disabled = select.disabled || !Speech.can();
  }
  function refreshSpeak() {
    $$('.say').forEach(function (b) { b.hidden = !Speech.ok(); });
    refreshVoiceControls();
  }
  function sayBtn(text, cls) { return '<button class="say ' + (cls || '') + '" data-say="' + esc(text) + '" aria-label="読み上げ"' + (Speech.ok() ? '' : ' hidden') + '>🔊</button>'; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]');
    if (b) { e.stopPropagation(); Speech.say(b.getAttribute('data-say'), b.classList.contains('slow'), true); }
  }, true);

  /* =========================================================
   * 演出（パーティクル・叩きつけ文字・浮かぶ文字）
   * ========================================================= */
  var FX = (function () {
    /* 小さな花・ハート・星・葉っぱ（白いふち付きのシールふう。大きめの子には顔がある）。2026-12-22
     *  正解の瞬間は、音・読み上げ・カードの動きと重なるので、軽くしてある：
     *  ・絵は、開いたあとに1枚の画像（ATLAS）へまとめて描いておき、飛ばすときは貼るだけ（毎コマ形を描かない・色を調べない）
     *  ・消すのは、前のコマで描いた範囲だけ　・いちどに飛ぶのは MAXP 個まで　・コマが落ちても、動きの速さは変わらない */
    var cv = $('#fx'), cx = cv.getContext('2d'), parts = [], raf = 0, last = 0, dirty = null, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var ATLAS = null, CELL = 72, MAXP = 90, SHAPES = ['flower', 'heart', 'star', 'leaf', 'smile'], VARI = 4;
    var PAL = { flower: ['#f58ea0', '#ffb59b', '#b79be0', '#7fbfd0'], heart: ['#f27d92', '#ff9f8a', '#f7a8c4', '#e88bb5'], star: ['#ffc94d', '#ffb066', '#ffd978', '#f9b7c6'],
      leaf: ['#8cc084', '#a9cf83', '#6fb3a0', '#c3d67a'] };
    var MIX = { petal: ['flower', 'flower', 'heart', 'leaf'], tile: ['star', 'star', 'heart', 'flower'], mix: ['flower', 'heart', 'star', 'leaf'] };
    function size() {
      var w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width === w && cv.height === h) return;
      cv.width = w; cv.height = h; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; dirty = null;
    }
    addEventListener('resize', size); size();
    function path(c, k) {
      var i, a;
      c.beginPath();
      if (k === 'flower') { for (i = 0; i < 5; i++) { a = i * 1.2566 - 1.5708; c.moveTo(Math.cos(a) * 11 + 8.5, Math.sin(a) * 11); c.arc(Math.cos(a) * 11, Math.sin(a) * 11, 8.5, 0, 6.283); } }
      else if (k === 'heart') { c.moveTo(0, 17); c.bezierCurveTo(-26, 0, -18, -19, -7, -16); c.quadraticCurveTo(-2, -15, 0, -9); c.quadraticCurveTo(2, -15, 7, -16); c.bezierCurveTo(18, -19, 26, 0, 0, 17); c.closePath(); }
      else if (k === 'star') { for (i = 0; i < 10; i++) { a = i * 0.62832 - 1.5708; c.lineTo(Math.cos(a) * (i % 2 ? 9.5 : 18), Math.sin(a) * (i % 2 ? 9.5 : 18)); } c.closePath(); }
      else { c.moveTo(0, 18); c.bezierCurveTo(-17, 8, -13, -10, 0, -18); c.bezierCurveTo(13, -10, 17, 8, 0, 18); c.closePath(); }
    }
    function drawOne(c, k, col, face) {
      c.lineJoin = c.lineCap = 'round';
      path(c, k); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke();
      c.strokeStyle = c.fillStyle = col; c.lineWidth = 3.5; c.stroke(); c.fill();
      if (k === 'flower') { c.beginPath(); c.arc(0, 0, 7.5, 0, 6.283); c.fillStyle = '#fff0b8'; c.fill(); }
      if (k === 'leaf') { c.beginPath(); c.moveTo(0, 13); c.lineTo(0, -8); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke(); }
      else if (!face && k !== 'flower') { c.beginPath(); c.arc(-6, -7, 2.8, 0, 6.283); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); }
      if (face) {
        var f = k === 'flower' ? 0.62 : 1, y = k === 'heart' ? -3 : 0;
        c.fillStyle = c.strokeStyle = '#6b4636';
        c.beginPath(); c.arc(-5 * f, y - 1, 1.9 * f, 0, 6.283); c.arc(5 * f, y - 1, 1.9 * f, 0, 6.283); c.fill();
        c.beginPath(); c.arc(0, y + 1, 3.2 * f, 0.35, 2.8); c.lineWidth = 1.7 * f; c.stroke();
        if (f === 1) { c.fillStyle = 'rgba(240,110,110,.4)'; c.beginPath(); c.arc(-9, y + 3, 2.2, 0, 6.283); c.moveTo(11.2, y + 3); c.arc(9, y + 3, 2.2, 0, 6.283); c.fill(); }
      }
    }
    function atlas() {
      if (ATLAS) return ATLAS;
      var a = document.createElement('canvas'); a.width = CELL * VARI; a.height = CELL * SHAPES.length;
      var c = a.getContext('2d');
      SHAPES.forEach(function (k, r) {
        for (var v = 0; v < VARI; v++) {
          c.save(); c.translate(CELL * (v + 0.5), CELL * (r + 0.5)); c.scale(1.35, 1.35);
          if (k === 'smile') { var q = ['star', 'heart', 'flower', 'star'][v]; drawOne(c, q, PAL[q][v === 3 ? 1 : v === 2 ? 0 : 0], true); } else drawOne(c, k, PAL[k][v], false);
          c.restore();
        }
      });
      return (ATLAS = a);
    }
    setTimeout(atlas, 600);
    function wipe() { if (dirty) { cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(dirty[0], dirty[1], dirty[2] - dirty[0], dirty[3] - dirty[1]); dirty = null; } }
    function tick(now) {
      var f = last ? Math.min(3, Math.max(0.2, (now - last) / 16.67)) : 1, x0 = 1e6, y0 = 1e6, x1 = -1e6, y1 = -1e6, n = 0, A = atlas();
      last = now; wipe();
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.age += f; if (p.age >= p.end || p.y > innerHeight + 30) continue;
        parts[n++] = p;
        var d = Math.pow(p.drag, f);
        p.vx *= d; p.vy = p.vy * d + p.g * f; p.x += (p.vx + Math.sin(p.age * 0.09 + p.ph) * p.sway) * f; p.y += p.vy * f;
        if (p.age < 0) continue;
        /* ぽんっと出て（少しふくらんで戻る）、ゆらゆらして、すっと消える */
        var g = p.age < 9 ? p.age / 9 : 1, s = p.s * (g < 1 ? g * (2.4 - 1.4 * g) : 1), r = Math.sin(p.age * 0.07 + p.ph) * p.tilt, h = s * dpr / CELL, o = (p.end - p.age) / 16;
        cx.globalAlpha = o < 1 ? o : 1;
        cx.setTransform(Math.cos(r) * h, Math.sin(r) * h, -Math.sin(r) * h, Math.cos(r) * h, p.x * dpr, p.y * dpr);
        cx.drawImage(A, p.v * CELL, p.k * CELL, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL);
        var e = s * 0.8 + 2;
        if (p.x - e < x0) x0 = p.x - e; if (p.y - e < y0) y0 = p.y - e; if (p.x + e > x1) x1 = p.x + e; if (p.y + e > y1) y1 = p.y + e;
      }
      parts.length = n; cx.globalAlpha = 1;
      if (x1 > x0) dirty = [x0, y0, x1, y1];
      if (n) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; wipe(); }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function add(p, kind, smile) {
      if (parts.length >= MAXP) return;
      var M = MIX[kind] || MIX.mix;
      p.k = SHAPES.indexOf(smile ? 'smile' : pick(M)); p.v = Math.floor(Math.random() * VARI);
      p.ph = Math.random() * 6.283; p.tilt = 0.25 + Math.random() * 0.35;
      parts.push(p);
    }
    function center(el) { if (!el) return [innerWidth / 2, innerHeight / 2]; var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    return {
      center: center,
      /* 物のふちから外へ、ぽんぽんっと。まんなかの文字や顔にはかぶせない */
      burst: function (el, kind, n) {
        var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 40, top: innerHeight / 2 - 40, width: 80, height: 80 };
        var c = [r.left + r.width / 2, r.top + r.height / 2], rx = Math.min(r.width / 2, innerWidth / 2 - 24), ry = r.height / 2;
        n = Math.max(6, Math.min(22, Math.round((n || 26) * 0.75)));
        for (var i = 0; i < n; i++) {
          var a = (i + Math.random() * 0.8) / n * 6.283, big = i % 6 === 0, sp = 1.6 + Math.random() * 2.6;
          add({ x: c[0] + Math.cos(a) * rx * 0.92, y: c[1] + Math.sin(a) * ry * 0.92, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.9, g: 0.055, drag: 0.955, sway: 0.35,
            s: big ? 30 + Math.random() * 6 : 15 + Math.random() * 9, age: -Math.random() * 5, end: 58 + Math.random() * 22 }, kind, big);
        }
        kick();
      },
      rain: function (kind) {
        for (var i = 0; i < 44; i++) {
          var big = i % 7 === 0;
          add({ x: Math.random() * innerWidth, y: -20 - Math.random() * 260, vx: 0, vy: 1.7 + Math.random() * 1.5, g: 0.012, drag: 0.998, sway: 0.9,
            s: big ? 32 + Math.random() * 6 : 17 + Math.random() * 10, age: 0, end: 200 + Math.random() * 80 }, kind, big);
        }
        kick();
      },
      slam: function (text, sub) {
        var box = $('#slam');
        box.innerHTML = '<div class="slam-t">' + esc(text) + '</div>' + (sub ? '<div class="slam-s">' + esc(sub) + '</div>' : '');
        box.hidden = false;
        if (!G) { setTimeout(function () { box.hidden = true; }, 1400); return; }
        G.timeline({ onComplete: function () { box.hidden = true; } })
          .fromTo(box.firstChild, { scale: 2.6, opacity: 0, rotate: -8 }, { scale: 1, opacity: 1, rotate: -4, duration: 0.45, ease: 'back.out(2.2)' })
          .fromTo(box.children[1] || {}, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 }, '-=0.15')
          .to(box, { opacity: 0, duration: 0.35, delay: 0.9 })
          .set(box, { opacity: 1 });
      },
      float: function (el, text, cls) {
        var c = center(el), d = document.createElement('div');
        d.className = 'floaty ' + (cls || ''); d.textContent = text;
        d.style.left = c[0] + 'px'; d.style.top = c[1] + 'px';
        document.body.appendChild(d);
        if (!G) { setTimeout(function () { d.remove(); }, 1000); return; }
        G.fromTo(d, { y: 0, opacity: 0, scale: 0.5 }, { y: -60, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(3)' });
        G.to(d, { y: -100, opacity: 0, duration: 0.4, delay: 0.7, onComplete: function () { d.remove(); } });
      },
      shake: function (el) { if (G && el) G.fromTo(el, { x: -10 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.2,0.3)' }); }
    };
  })();
  /* デッキの言語ごとのことば（ほめ言葉・捕獲・進化・あいさつ） */
  var T = D.lang === 'en' ? {
    praise: ['Nice!', 'Great!', 'Awesome!', 'Perfect!', 'Brilliant!', 'Outstanding!'], cap: 'Got it!', evo: ['LEVEL UP!', 'BRAVO!', 'SWEET!'],
    hi: 'Hi!', yes: 'Yes!', newForm: 'NEW FORM!', mark: 'MILESTONE!', titleA: 'Great job!', titleB: 'Nice work!', inLang: '英語では？',
    bingo: 'BINGO!', twin: 'Unmasked!', push: 'Pushed back!', pair: 'All matched!', fest: 'Happy day!', friend: 'Friends!', deco: 'Looking good!', pls: 'Help me!'
  } : {
    praise: ['¡Bien!', '¡Muy bien!', '¡Eso es!', '¡Perfecto!', '¡Olé!', '¡Genial!'], cap: '¡Capturado!', evo: ['¡EVOLUCIÓN!', '¡OLÉ!', '¡ARRIBA!'],
    hi: '¡Hola!', yes: '¡Sí!', newForm: '¡NUEVA FORMA!', mark: '¡LOGRO!', titleA: '¡Muy bien!', titleB: '¡Buen trabajo!', inLang: 'スペイン語では？',
    bingo: '¡BINGO!', twin: '¡Los distingo!', push: '¡FUERA!', pair: '¡Todo unido!', fest: '¡Felicidades!', friend: '¡Amigos!', deco: '¡Qué guapo!', pls: '¡Ayúdame!'
  };
  var PRAISE = T.praise;
  if (window.SndPacks && SndPacks[D.sound]) window.Snd = SndPacks[D.sound];

  /* =========================================================
   * 画面の切りかえ
   * ========================================================= */
  function go(id) {
    $$('.screen').forEach(function (s) { s.hidden = s.id !== id; });
    window.scrollTo(0, 0);
    if (id === 'home') renderHome();
    if (id === 'dex') {
      marksOnOpen();
      var cele = mkPop > 0;
      renderDex();
      if (cele && window.Snd && Snd.levelUp) setTimeout(function () { Snd.levelUp(2); }, 150);   /* 新しいあしあと：音はチップが出るのに合わせて1回 */
    }
    if (id === 'conj') renderConjMenu();
  }

  /* ---- カード（見出し） ---- */
  function gcls(w) { return w.pos === 'n' && w.g ? ' g-' + w.g : ''; }
  function headHtml(w) {
    var a = V.art(w);
    return (a ? '<span class="art">' + a + '</span> ' : '') + '<span class="w">' + esc(w.w) + '</span>';
  }
  /* 難しめの語（デッキの gloss にある語）に点線を付け、タップで意味をバルーンで見せる。見出し語は対象外 */
  var HEADS = {}; D.words.forEach(function (w) { HEADS[String(w.w).toLowerCase()] = 1; });
  function glossify(text) {
    var G = D.gloss;
    if (!G) return esc(text);
    return esc(text).replace(/[A-Za-zÀ-ÿ]+/g, function (m) {
      var k = m.toLowerCase();
      return G[k] && !HEADS[k] ? '<span class="gl" data-gl="' + esc(k) + '" role="button">' + m + '</span>' : m;
    });
  }
  /* 例文：{ } は印、ほかは難しめの語にバルーン。hole を渡すと { } を穴に */
  function exHtml(s, hole) {
    return String(s).split(/(\{[^}]+\})/).map(function (seg) {
      if (seg.charAt(0) === '{') return hole != null ? hole : '<mark>' + esc(seg.slice(1, -1)) + '</mark>';
      return glossify(seg);
    }).join('');
  }
  var glTip = null;
  function hideGloss() { if (glTip) { glTip.remove(); glTip = null; } }
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('.gl');
    hideGloss();
    if (!g) return;
    e.stopPropagation();
    var k = g.getAttribute('data-gl'), r = g.getBoundingClientRect();
    glTip = document.createElement('div');
    glTip.className = 'gl-tip';
    glTip.innerHTML = '<b>' + esc(g.textContent) + '</b>' + esc(D.gloss[k]);
    document.body.appendChild(glTip);
    var tw2 = glTip.offsetWidth, th = glTip.offsetHeight;
    var x = Math.max(8, Math.min(innerWidth - tw2 - 8, r.left + r.width / 2 - tw2 / 2));
    var y = r.top - th - 8 < 8 ? r.bottom + 8 : r.top - th - 8;
    glTip.style.left = x + 'px'; glTip.style.top = y + 'px';
    glTip.classList.toggle('below', y > r.top);
    if (G) G.fromTo(glTip, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18 });
  }, true);
  addEventListener('scroll', hideGloss, { passive: true });
  function rankCls(id) { var c = V.card(id); return c ? ' r-' + V.RANKS[c.lv].id : ''; }

  /* =========================================================
   * 距離感（自キャラ ← → 単語キャラ）
   *  近いほど関係が深い。ランクの目盛り：出会った／顔なじみ／仲間／相棒
   *  その日のうちに近づけるのは「出会った」まで。そこから先は日を空けて思い出すと近づく
   * ========================================================= */
  var REL_C = [0.25, 0.5, 0.75, 1];
  function tLeft(c) { return 19 + (1 - Math.max(0, Math.min(1, c))) * 69; }
  function trackHtml(w, c, mood) {
    var ticks = V.RANKS.map(function (R, i) { return '<i class="tick r-' + R.id + '" style="left:' + tLeft(REL_C[i]) + '%"><span>' + R.rel + '</span></i>'; }).join('');
    return '<div class="track"><div class="t-line"></div>' + ticks + '<span class="t-me">' + Chara.me() + '</span>' +
      '<span class="t-bud" style="left:' + tLeft(c) + '%">' + cs(w, { mood: mood || 'happy' }) + '<b class="t-say"></b></span></div>';
  }
  function moveTrack(s, w, c, mood, say) {
    var b = $('.t-bud', s); if (!b) return;
    b.style.left = tLeft(c) + '%';
    if (mood) b.firstChild.outerHTML = cs(w, { mood: mood });
    b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    var t = $('.t-say', b);
    if (t) { t.textContent = say || ''; t.classList.toggle('on', !!say); }
  }
  function nowClose(id) { var c = V.card(id); return c ? Chara.closeness(c.lv, V.condition(id)) : 0.04; }

  /* ---- 広場：自キャラのまわりに、仲間の単語キャラが関係の深さの距離で立つ ----
   *  輪（リング）を5つ：相棒・仲間・顔なじみ・出会った・離れかけ。同じ輪の子は弧の上に等間隔で並ぶ */
  var RING = [0.3, 0.48, 0.66, 0.84, 1.0], RSIZE = [52, 46, 40, 34, 30];
  function ringOf(c) { return c >= 0.85 ? 0 : c >= 0.6 ? 1 : c >= 0.36 ? 2 : c >= 0.16 ? 3 : 4; }
  /* 🏘 広場のうしろの街（town.js。街は言語ごとに別：スペイン語の街／英語の街）。出会った語の合計で段階が決まる。
   *  合計＝いま開いているデッキ＋この端末の同じ言語のほかのデッキ（ほかの分は、開いたときに1回だけ数える）。
   *  一度見えた景色はもどらない（TOWN_KEY に、いちばん進んだ段階を覚える。同期はしない：端末ごとに語数から決まる） */
  var TLANG = D.lang || 'es', TSUF = window.VocabDecks && VocabDecks.app && VocabDecks.app.id === 'plaza' ? '.plaza' : TLANG === 'es' ? '' : '.' + TLANG;   /* 覚える名前のうしろ：スペイン語はなし・WORD AVENUE は .en・WORD PLAZA は .plaza */
  if (window.Town && Town.has(TLANG)) Town.use(TLANG);
  var TOWN_OTHER = null, FLOWER_OTHER = 0, TOWN_KEY = 'vocab.townmax' + TSUF, ALBUM_KEY = 'vocab.album' + TSUF;
  function townOn() { return !!window.Town && Town.has(TLANG); }
  function townWords() {
    if (TOWN_OTHER === null) {
      TOWN_OTHER = 0;
      var skip = {}, seen = {}; skip[V.D0.id] = 1;
      (window.VOCAB_WITH || []).forEach(function (x) { if (x) skip[x.id] = 1; });
      (VocabDecks.builtin || []).filter(function (b) { return b.app === TLANG; }).concat(VocabDecks.list().filter(function (d) { return (d.lang || 'es') === TLANG; })).forEach(function (d) {
        if (skip[d.id] || seen[d.id]) return; seen[d.id] = 1;
        try { var p = JSON.parse(localStorage.getItem(VocabDecks.progressKey(d.id))); if (p && p.cards) Object.keys(p.cards).forEach(function (k) { if (k.indexOf('cj:') === 0) return; TOWN_OTHER++; if (p.cards[k].fl || p.cards[k].grad) FLOWER_OTHER++; }); } catch (e) { /* 読めないデッキは数えない */ }
      });
    }
    return TOWN_OTHER + V.caughtCount();
  }
  /* =========================================================
   * 🌼 卒業の花（2026-12-23 依頼者と決定。重くしないことを優先）
   *  ・卒業した子の花が、広場の手前の列に大きく咲く。並ぶのは新しい順に FL_N 本だけ＝何本目の卒業でも、同じ大きさで目立つ。描く量も増えない
   *  ・あと少しで卒業の相棒は、つぼみ（FL_BUD 本まで）。卒業まで2か月以上かかるので、その間の楽しみ
   *  ・積み重ねは、街の花の飾りが8段階で変わる（town.js の FNEED）。一度変わった景色はもどらない（FLMAX_KEY）
   *  ・新しく咲いた花は、次にホームを開いたとき1回だけ、ぽんと咲く（FLSEEN_KEY＝もう見せた花の時刻）
   * ========================================================= */
  var FL_N = 10, FL_BUD = 2, FLMAX_KEY = 'vocab.flmax' + TSUF, FLSEEN_KEY = 'vocab.flseen' + TSUF;
  function lsNum(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  function lsPut(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 保存領域が使えない */ } }
  /* { was 前に見せた段階, f いまの段階 }。先に townWords() で、ほかのデッキの分も数えておく */
  function flowerStage() { var was = Math.min(lsNum(FLMAX_KEY), Town.FNAME.length); return { was: was, f: Math.max(was, Town.flowerOf(FLOWER_OTHER + V.flowers().length)) }; }
  /* 手前の列：左右に分けて、自キャラとボタンをよけて並べる（left・bottom は %） */
  var FL_POS = [[40, 0], [60, 0], [31, 1], [69, 1], [22.5, 0], [77.5, 0], [35.5, 8], [64.5, 8], [26.5, 9], [73.5, 9], [18.5, 9.5], [81.5, 9.5]];
  function flowerRow() {
    if (!townOn()) return '';
    var fl = V.flowers().slice(0, FL_N), seen = lsNum(FLSEEN_KEY), k = 0, news = 0;
    var bud = Object.keys(S.cards).filter(function (id) { var c = S.cards[id]; return V.word(id) && c.lv === 3 && !c.grad && !c.fl; })
      .sort(function (a, b) { return (V.memory(b).s || 0) - (V.memory(a).s || 0); }).slice(0, FL_BUD);
    function one(id, kind) {
      var p = FL_POS[k++], c = S.cards[id], isNew = kind !== 'bud' && (c.fl || c.grad) > seen;
      return '<button type="button" class="p-fl' + (isNew ? ' new' : '') + '" data-id="' + id + '" aria-label="' + esc(V.word(id).w) + (kind === 'bud' ? 'のつぼみ' : 'の花') + '" style="left:' + p[0] + '%;bottom:' + p[1] + '%;z-index:' + (150 - Math.round(p[1])) + (isNew ? ';--d:' + (0.6 + 0.15 * news++) + 's' : '') + '">' + Chara.flower(V.word(id), kind) + '</button>';
    }
    var h = fl.map(function (id) { return one(id, ''); }).join('') + bud.map(function (id) { return one(id, 'bud'); }).join('');
    if (news) lsPut(FLSEEN_KEY, S.cards[fl[0]].fl || S.cards[fl[0]].grad);
    return h;
  }

  /* =========================================================
   * 🔮 街のスノードーム（2026-12-22 依頼者と決定。スペイン語8つ・英語8つ）
   *  ・新しい景色が建つとき、広場の絵より先に「届いた！」の場面を1回だけ見せる。タップすると、ドームが広場の左下のボタンへ飛び、
   *    そのあと広場に建つ。初めてのときは、もう過ぎた段階の分がまとめて届く（場面は、いちばん新しい1つだけ）
   *  ・棚は、広場の左下の小さなボタンから（ホームの高さは増やさない）。大きいドームは、なぞると回せる
   *  ・ドームは3Dではなく、1周60コマを1枚に並べた画像（約0.7MB）。場面と棚で、見るときだけ読み込む。手元に残すのは1つだけ（広げると約36MB）
   *  ・読み込めないとき（オフラインなど）は、場面をとばして、いつもどおり広場に建てる。次に開いたとき、もう一度ためす
   * ========================================================= */
  var DOME_KEY = 'vocab.domeseen' + TSUF, DOME_V = '?v=1', DOME_W = 360, DOME_H = 412, DOME_N = 60, DOME_IMG = null, domeWait = false, domeOff = false;
  function domeList(k) { return Town.STAGES.map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.dome && x.i < k; }); }
  function domeSeen() { try { return Math.min(+localStorage.getItem(DOME_KEY) || 0, Town.STAGES.length); } catch (e) { return Town.STAGES.length; } }
  function domeThumb(s) { return '<img src="vocab/img/dome/' + s.dome + '-s.webp' + DOME_V + '" alt="" draggable="false">'; }
  function domeBtn() { var l = domeList(domeSeen()); return l.length ? '<button type="button" class="p-dome" aria-label="街のスノードームの棚">' + domeThumb(l[l.length - 1].s) + '</button>' : ''; }
  function domeLoad(key, cb) {
    if (DOME_IMG && DOME_IMG.key === key) { if (DOME_IMG.ok) cb(DOME_IMG.im); else DOME_IMG.cbs.push(cb); return; }
    var o = DOME_IMG = { key: key, im: new Image(), ok: false, cbs: [cb] };
    function fin(im) { if (o.end) return; o.end = true; o.ok = !!im; if (!im && DOME_IMG === o) DOME_IMG = null; o.cbs.splice(0).forEach(function (f) { f(im); }); }
    o.im.onload = function () { if (o.im.decode) o.im.decode().then(function () { fin(o.im); }, function () { fin(o.im); }); else fin(o.im); };
    o.im.onerror = function () { fin(null); };
    setTimeout(function () { fin(null); }, 20000);
    o.im.src = 'vocab/img/dome/' + key + '.webp' + DOME_V;
  }
  /* 回す：画面から消えたら、ひとりでに止まる。横になぞると、その分だけ回る */
  function domeSpin(cv, im, from) {
    var c = cv.getContext('2d'), at = from || 0, last = 0, shown = -1, px = null, id = (cv._spin = (cv._spin || 0) + 1);
    function draw() { var i = ((Math.floor(at) % DOME_N) + DOME_N) % DOME_N; if (i === shown) return; shown = i; c.clearRect(0, 0, DOME_W, DOME_H); c.drawImage(im, i % 10 * DOME_W, Math.floor(i / 10) * DOME_H, DOME_W, DOME_H, 0, 0, DOME_W, DOME_H); }
    function step(now) {
      if (cv._spin !== id || !document.body.contains(cv) || cv.closest('[hidden]')) return;
      if (last && px === null) at += Math.min(100, now - last) * 0.012;
      last = now; draw(); requestAnimationFrame(step);
    }
    cv.onpointerdown = function (e) { px = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* */ } };
    cv.onpointermove = function (e) { if (px === null) return; at -= (e.clientX - px) / 4; px = e.clientX; };
    cv.onpointerup = cv.onpointercancel = function () { px = null; };
    draw(); requestAnimationFrame(step);
  }
  /* ホームを描いたとき、まだ見せていないドームがあれば：読み込んでから、ほかの窓が閉じるのを待って見せる */
  var LOADED = 0;   /* 新しいアプリのお知らせ（news.js）は、読み終えて0.9秒後に出る。それより先に場面を始めない */
  if (document.readyState === 'complete') LOADED = Date.now(); else window.addEventListener('load', function () { LOADED = Date.now(); });
  function domeSoon(k) {
    if (domeWait) return; domeWait = true;
    var s = Town.STAGES[k - 1];
    domeLoad(s.dome, function (im) {
      if (!im) { domeWait = false; domeOff = true; if (!$('#home').hidden) renderPlaza(); return; }
      setTimeout(function look() {
        if ($('#home').hidden) { domeWait = false; return; }   /* 次にホームへ戻ったとき、また */
        if (!LOADED || Date.now() - LOADED < 1500 || $('.le-news-bg') || $('.evt-stage') || !$('#sheet').hidden || document.body.classList.contains('bonding')) return setTimeout(look, 700);
        domeShow(k, im);
      }, 700);
    });
  }
  function domeShow(k, im) {
    var s = Town.STAGES[k - 1], n = domeList(k).length - domeList(domeSeen()).length, el = document.createElement('div'), canGo = false, gone = false;
    el.className = 'dome-get';
    el.innerHTML = '<div class="dm-bg"></div><p class="dm-n">出会った語が <b>' + s.n + '語</b> をこえた</p><canvas class="dm-cv" width="' + DOME_W + '" height="' + DOME_H + '"></canvas>' +
      '<h2 class="dm-t">「' + esc(s.name) + '」が 届いた！</h2><p class="dm-m">' + (n > 1 ? 'いままでの街の分も入れて、' + n + '個' : '') + '</p><p class="dm-go">タップで 広場へ</p>';
    document.body.appendChild(el); document.body.classList.add('bonding');
    var cv = $('.dm-cv', el); domeSpin(cv, im, 40);   /* 名前が出るころに、正面を向く */
    function ring() { if (window.Snd) Snd.levelUp(3); FX.burst(cv, 'petal', 28); }
    if (G) G.timeline().fromTo($('.dm-bg', el), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0).fromTo($('.dm-n', el), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 0.3)
      .fromTo(cv, { scale: 0.2, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.5)' }, 0.7).add(ring, 0.95)
      .fromTo([$('.dm-t', el), $('.dm-m', el)], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.15, ease: 'back.out(1.6)' }, 1.4)
      .fromTo($('.dm-go', el), { opacity: 0 }, { opacity: 1, duration: 0.4, onComplete: function () { canGo = true; } }, 2.8);
    else { ring(); canGo = true; }
    el.addEventListener('click', function () {
      if (!canGo || gone) return; gone = true; domeWait = false;
      try { localStorage.setItem(DOME_KEY, k); } catch (e) { domeOff = true; }
      $('#plaza').scrollIntoView({ block: 'center' });
      renderPlaza();   /* ここで、広場にも建つ */
      var b = $('.p-dome');
      function end() { el.remove(); document.body.classList.remove('bonding'); if (b) { b.style.opacity = ''; b.classList.add('got'); } if (window.Snd) Snd.capture(); }
      if (!G || !b) return end();
      var r = cv.getBoundingClientRect(), q = b.getBoundingClientRect(); b.style.opacity = 0;
      G.to([$('.dm-bg', el), $('.dm-n', el), $('.dm-t', el), $('.dm-m', el), $('.dm-go', el)], { opacity: 0, duration: 0.35 });
      G.to(cv, { x: q.left + q.width / 2 - r.left - r.width / 2, y: q.top + q.height / 2 - r.top - r.height / 2, scale: q.width / r.width, duration: 0.75, ease: 'power2.inOut', onComplete: end });
    });
  }
  /* =========================================================
   * 📖 魔法の本（2026-12-23 依頼者「デッキが増えたときの、やったるぞ感」）
   *  ・この端末のデッキ（いまの言語）の語数を BOOK_KEY に覚えておき、増えていたらホームで1回だけ。自分で読み込んだデッキも、
   *    アプリに入れたデッキも同じ（アプリに入れたデッキは decks.js の words の数で見る。語を足したら、そこも必ず直す）
   *  ・いくつ増えても本は1冊。会話アプリ CHARLA で調べた語（区間 id が charla-）は数えない（1語ごとに出ると、くどい）
   *  ・はじめての回は、いまの語数を覚えるだけ。減ったときは出さない（いちばん多かった数を覚えておく）
   *  ・本はタップで開く：自分の手で開く感じと、読み直した直後は触れるまで音が鳴らないため
   *  ・3Dではなく、30コマを1枚に並べた画像（vocab/img/book/。作り方は tools/dome/）。場面のときだけ読み込む。読み込めなければ、次に開いたときまた
   * ========================================================= */
  var BOOK_KEY = 'vocab.deckseen' + TSUF, BOOK_V = '?v=1', BK_W = 520, BK_H = 400, BK_N = 30, bookState = 0, BOOK = null;   /* bookState：0 まだ調べていない／1 見せるのを待っている／2 済み */
  function bookNews() {
    var prev = null, now = {}, news = [], ids = {};
    try { prev = JSON.parse(localStorage.getItem(BOOK_KEY)); } catch (e) { /* */ }
    Object.keys(prev || {}).forEach(function (id) { now[id] = prev[id]; });
    function see(d, n, t) {
      if (ids[d.id]) return; ids[d.id] = 1;
      var p = now[d.id], m = p ? p.n : 0;
      if (prev && n > m) news.push({ id: d.id, title: d.title, n: n - m });
      now[d.id] = { n: Math.max(n, m), t: t };
    }
    (VocabDecks.builtin || []).forEach(function (b) { if (b.app === TLANG) see(b, b.words, 0); });
    VocabDecks.list().forEach(function (d) {
      if ((d.lang || 'es') !== TLANG || /^charla/.test(d.id)) return;
      var p = now[d.id], x;
      if (p && p.t === d.saved) return see(d, p.n, p.t);   /* 前に見たときから保存されていない：中身を読まない */
      x = VocabDecks.get(d.id);
      if (x && x.words) see(d, x.words.filter(function (w) { return String(w.s).indexOf('charla-') !== 0; }).length, d.saved);
    });
    news.sort(function (a, b) { return b.n - a.n; });
    return { news: news, now: JSON.stringify(now) };
  }
  function bookSoon() {
    if (bookState || !townOn()) return;
    var q = bookNews();
    if (!q.news.length) { bookState = 2; lsPut(BOOK_KEY, q.now); return; }
    bookState = 1;
    var im = new Image();
    im.onerror = function () { bookState = 2; };
    im.onload = function () {
      BOOK = im;
      setTimeout(function look() {
        if ($('#home').hidden) { bookState = 0; return; }
        if (!LOADED || Date.now() - LOADED < 1500 || $('.le-news-bg') || $('.evt-stage') || !$('#sheet').hidden || document.body.classList.contains('bonding')) return setTimeout(look, 700);
        bookState = 2; bookShow(q, im);
      }, 500);
    };
    im.src = 'vocab/img/book/' + (TLANG === 'es' ? 'es' : 'en') + '.webp' + BOOK_V;
  }
  function bookShow(q, im) {
    var n = q.news, sum = n.reduce(function (a, x) { return a + x.n; }, 0), el = document.createElement('div'), step = 0;
    var ws = shuffle(D.words.filter(function (w) { return !V.card(w.id); }).concat(D.words.slice(0, 5))).slice(0, 5);
    el.className = 'dome-get book-get';
    el.innerHTML = '<div class="dm-bg"></div><p class="dm-n">新しい本が 届いた</p><div class="bk-stage"><div class="bk-glow"></div><div class="bk-pos"><div class="bk-fl"><canvas width="' + BK_W + '" height="' + BK_H + '"></canvas></div></div>' +
      ws.map(function (w) { return '<span class="bk-c">' + Chara.svg(w, { mood: 'none' }) + '</span>'; }).join('') + '<p class="bk-tap">タップで ひらく</p></div>' +
      '<div class="bk-t"><h2 class="dm-t">デッキに単語が<br>追加された！</h2><p class="bk-d">' + esc(n[0].title) + (n.length > 1 ? ' ほか' : '') + '</p><p class="bk-n">＋' + sum + '<small>語</small></p></div>' +
      '<p class="bk-b">タップで とじる</p>';
    document.body.appendChild(el); document.body.classList.add('bonding');
    var cv = $('canvas', el), c = cv.getContext('2d'), shown = -1, tap = $('.bk-tap', el), t = $('.bk-t', el), b = $('.bk-b', el), cs5 = $$('.bk-c', el);
    function draw(x) { var i = Math.max(0, Math.min(BK_N - 1, Math.round(x))); if (i === shown) return; shown = i; c.clearRect(0, 0, BK_W, BK_H); c.drawImage(im, i % 5 * BK_W, Math.floor(i / 5) * BK_H, BK_W, BK_H, 0, 0, BK_W, BK_H); }
    draw(0);
    var to = (window.innerHeight > 620 ? [[-128, -96], [-72, -138], [0, -152], [72, -138], [128, -96]] : [[-118, -66], [-66, -98], [0, -106], [66, -98], [118, -66]]), fl = $('.bk-fl', el), pos = $('.bk-pos', el);
    if (G) { G.set(pos, { y: 78, scale: 1.12 }); G.set($('.dm-n', el), { y: 60 }); }   /* 閉じているあいだは、画面のまんなかに大きめに */
    function pop() { if (window.Snd) Snd.levelUp(3); FX.burst(cv, 'petal', 32); }
    function open() {
      step = 2; lsPut(BOOK_KEY, q.now);
      fl.classList.remove('on');
      if (!G) { draw(BK_N - 1); cs5.forEach(function (x, i) { x.style.transform = 'translate(' + to[i][0] + 'px,' + to[i][1] + 'px)'; x.style.opacity = 1; }); [t, b].forEach(function (x) { x.style.opacity = 1; }); tap.style.opacity = 0; pop(); step = 3; return; }
      var o = { f: 0 };
      if (window.Snd) Snd.flip();
      G.timeline().to([tap, $('.dm-n', el)], { opacity: 0, duration: 0.2 }, 0)
        .to(pos, { scale: 1.04, duration: 0.18, ease: 'power2.out' }, 0).to(pos, { y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.6)' }, 0.18)
        .to(o, { f: BK_N - 1, duration: 1.6, ease: 'power1.inOut', onUpdate: function () { draw(o.f); } }, 0.2)
        .fromTo($('.bk-glow', el), { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.75)
        .add(function () { if (window.Snd) Snd.flip(); }, 0.8)
        .fromTo(cs5, { x: 0, y: 10, scale: 0.1, opacity: 0 }, { x: function (i) { return to[i][0]; }, y: function (i) { return to[i][1]; }, scale: 1, opacity: 1, duration: 0.75, stagger: 0.09, ease: 'back.out(1.5)' }, 1.15)
        .add(pop, 1.75)
        .fromTo(t, { opacity: 0, y: 16, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 1.8)
        .fromTo($('.bk-n', el), { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }, 2.1)
        .fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.35, onComplete: function () { step = 3; } }, 2.9);
    }
    if (G) G.timeline().fromTo($('.dm-bg', el), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0).fromTo($('.dm-n', el), { opacity: 0, y: 70 }, { opacity: 1, y: 60, duration: 0.4 }, 0.3)
      .fromTo(cv, { y: -480, rotation: -14 }, { y: 0, rotation: 0, duration: 1, ease: 'bounce.out' }, 0.4)
      .fromTo(tap, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.4).add(function () { step = 1; fl.classList.add('on'); }, 1.4);
    else { step = 1; }
    /* 知らせるだけ。出会いやデッキへは進めない：ふだんは「おまかせ」で、出会いと復習の割合を保つため（2026-12-23 依頼者） */
    el.addEventListener('click', function () {
      if (step === 1) return open();
      if (step !== 3) return;
      step = 4;
      function end() { el.remove(); document.body.classList.remove('bonding'); }
      if (G) G.to(el, { opacity: 0, duration: 0.25, onComplete: end }); else end();
    });
  }
  function openDomes() {
    var L = domeList(domeSeen()), all = domeList(Town.STAGES.length); if (!L.length) return;
    $('#sheetBody').innerHTML = '<p class="u-title">🔮 街のスノードーム</p><div class="dm-big"><canvas class="dm-cv" width="' + DOME_W + '" height="' + DOME_H + '"></canvas></div><p class="dm-name"></p><div class="dm-shelf">' +
      all.map(function (x) { return x.i < domeSeen() ? '<button type="button" class="dm-c" data-i="' + x.i + '" aria-label="' + esc(x.s.name) + '">' + domeThumb(x.s) + '<small>' + esc(x.s.name) + '</small></button>' : '<span class="dm-c no"><i>？</i><small>' + x.s.n + '語〜</small></span>'; }).join('') + '</div>' + (window.Album ? Album.button(ALBUM_KEY) : '');
    var al = $('#sheetBody .al-open');
    if (al) al.addEventListener('click', function () { if (window.Snd) Snd.flip(); albumNow(); Album.open(ALBUM_KEY, $('#sheetBody'), openDomes, Album.monthlyCounts ? albumCounts() : null); $('#sheet .sh').scrollTop = 0; });
    var cv = $('#sheetBody .dm-cv');
    function show(i) {
      var s = Town.STAGES[i], c = cv.getContext('2d'), th = new Image(); cv._spin = (cv._spin || 0) + 1; cv._at = i;
      $$('#sheetBody .dm-c').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === i); });
      $('#sheetBody .dm-name').innerHTML = '<b>' + esc(s.name) + '</b>' + s.n + '語';
      /* 回る絵が届くまでは、小さい絵を伸ばして見せておく */
      var big = false; th.onload = function () { if (!big && cv._at === i) { c.clearRect(0, 0, DOME_W, DOME_H); c.drawImage(th, 0, 0, DOME_W, DOME_H); } }; th.src = 'vocab/img/dome/' + s.dome + '-s.webp' + DOME_V;
      domeLoad(s.dome, function (im) { if (im && cv._at === i && document.body.contains(cv)) { big = true; domeSpin(cv, im); } });
    }
    $('#sheetBody .dm-shelf').addEventListener('click', function (e) { var b = e.target.closest('button.dm-c'); if (b) { if (window.Snd) Snd.flip(); show(+b.dataset.i); } });
    $('#sheet').hidden = false; $('#sheet .sh').scrollTop = 0;
    show(L[L.length - 1].i);
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  /* 📔 今月の1枚を残す。ドームの場面を待っている間や、花を次に回すときも、本当の段階で。
   *  広場を描くときだけでなく、結果が決まったときと、アプリを離れるときにも呼ぶ：月末に結果の画面や学習の途中で閉じても、その月に残るように（2026-12-23 Issue #16） */
  /* アルバムを開くときだけ、現在の記録と同じ言語の別デッキの記録を数える。
   * 学習中の保存待ちにも対応するため、現在のデッキ（混合を含む）は S の値を使う。
   * 別デッキはキャッシュせず読み直す。活用カードは語数から除外する。 */
  function albumCounts() {
    var cards = [], skip = Object.create(null), seen = Object.create(null);
    skip[V.D0.id] = 1;
    (V.D.with || []).forEach(function (x) { skip[x.id] = 1; });
    Object.keys(S.cards).forEach(function (k) {
      if (k.indexOf('cj:') !== 0 && V.word(k)) cards.push(S.cards[k]);
    });
    (VocabDecks.builtin || []).filter(function (b) { return b.app === TLANG; }).concat(VocabDecks.list().filter(function (d) { return (d.lang || 'es') === TLANG; })).forEach(function (d) {
      if (skip[d.id] || seen[d.id]) return; seen[d.id] = 1;
      try {
        var p = JSON.parse(localStorage.getItem(VocabDecks.progressKey(d.id)));
        if (p && p.cards && typeof p.cards === 'object' && !Array.isArray(p.cards)) Object.keys(p.cards).forEach(function (k) {
          if (k.indexOf('cj:') !== 0) cards.push(p.cards[k]);
        });
      } catch (e) { /* 読める記録だけを集計する */ }
    });
    return Album.monthlyCounts(cards);
  }
  function albumNow() {
    if (!window.Album || !townOn()) return;
    var w = townWords(), k = Math.max(Math.min(lsNum(TOWN_KEY), Town.STAGES.length), Town.stageOf(w));
    Album.record(ALBUM_KEY, { w: w, f: FLOWER_OTHER + V.flowers().length, k: k, s: Town.step(w, k), fl: flowerStage().f });
  }
  function townHtml() {
    if (!townOn()) return '';
    var was = 0; try { was = +localStorage.getItem(TOWN_KEY) || 0; } catch (e) { /* 保存領域が使えない */ }
    was = Math.min(was, Town.STAGES.length);
    var k = Math.max(was, Town.stageOf(townWords())), up = k > was, q = flowerStage(), fu = q.f > q.was, wip = Town.step(townWords(), k);
    albumNow();
    /* 新しいドームがあるときは、「届いた！」の場面が終わるまで、前の景色のまま */
    if (!domeOff && k > domeSeen() && Town.STAGES[k - 1].dome) { domeSoon(k); return Town.svg(was, null, q.was, null, Town.step(townWords(), was)) + domeBtn(); }
    if (up) { try { localStorage.setItem(TOWN_KEY, k); } catch (e) { /* */ } }
    if (up) q.f = q.was, fu = false;   /* 街と花が同時に変わるときは、1つずつ（花は次に開いたとき） */
    if (fu) lsPut(FLMAX_KEY, q.f);
    return Town.svg(k, up ? was : null, q.f, fu ? q.was : null, wip) + (q.f >= 8 ? '<span class="p-petals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : '') +
      (fu ? '<span class="p-new">🌼 広場に「' + Town.FNAME[q.f - 1][0] + '」が ' + Town.FNAME[q.f - 1][1] + '！</span>' : '') + (up ? '<span class="p-new">🏘 広場に「' + Town.STAGES[k - 1].name + '」が ' + (Town.STAGES[k - 1].verb || 'できた') + '！</span>' : '') + domeBtn();
  }
  var CROWN = '<svg class="p-crown" viewBox="0 0 40 16" aria-hidden="true"><path d="M4 11 Q20 3 36 11" stroke="#86ad78" stroke-width="4" fill="none" stroke-linecap="round"/>' + [[5, 11, '#f58ea0'], [12, 7.5, '#fff'], [20, 6, '#ffd36e'], [28, 7.5, '#c3a6e8'], [35, 11, '#f58ea0']].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4" fill="' + c[2] + '" stroke="#8a6a58" stroke-width=".8"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="1.4" fill="#fff3c4"/>'; }).join('') + '</svg>';
  function renderPlaza() {
    var box = $('#plaza'), town = townHtml(), ids = Object.keys(S.cards).filter(function (id) { return V.word(id); });
    box.classList.toggle('town', !!town);
    $('#hMore').textContent = '';
    if (!ids.length) { box.innerHTML = town + '<span class="p-me">' + Chara.me() + '</span><p class="p-empty">まだ仲間がいない。' + (V.faceList().length ? '👀 や 🌱' : '🌱 出会い') + ' で単語と出会おう</p>'; return; }
    var fest = !!town && lsNum(FLMAX_KEY) >= 8;   /* 花まつり：卒業した子が優先で集まり、花の冠をかぶる */
    var rings = [[], [], [], [], []], CAP = [6, 8, 10, 12, 12], shown = 0, ev = evtToday(), evId = ev ? ev.id : '';
    ids.map(function (id) { return { id: id, c: nowClose(id), st: shownState(id), h: Chara.hash(id) }; })
      .sort(function (a, b) { if (fest && V.grad(a.id) !== V.grad(b.id)) return V.grad(a.id) ? -1 : 1; var fa = famOf(V.word(a.id)) || '~', fb = famOf(V.word(b.id)) || '~'; return fa < fb ? -1 : fa > fb ? 1 : a.h - b.h; })
      .forEach(function (x) { var k = ringOf(x.c); if (rings[k].length < CAP[k] || x.id === evId) { rings[k].push(x); shown++; } });   /* 「！」の子は、輪がいっぱいでも必ず出す */
    var html = '';
    rings.forEach(function (list, k) {
      list.forEach(function (x, i) {
        var n = list.length, t = n === 1 ? 0.5 : i / (n - 1);
        var ang = Math.PI * (1.1 + t * 0.8) + (k % 2 ? 0.05 : -0.05);   /* 自キャラの後ろ側の弧 */
        var r = RING[k] - (n > 7 && i % 2 ? 0.07 : 0);
        var left = 50 + Math.cos(ang) * r * 46, bottom = 6 + -Math.sin(ang) * r * 74;
        var w = V.word(x.id);
        html += '<button class="p-bud st-' + x.st + '" data-id="' + x.id + '" aria-label="' + esc(w.w) + '" style="left:' + left.toFixed(1) + '%;bottom:' + bottom.toFixed(1) + '%;width:' + RSIZE[k] + 'px;z-index:' + Math.round(100 - bottom) + '">' +
          cs(w, { mood: moodOfShown(x.st), holo: V.card(x.id).lv === 3 }) + (x.st === 'nap' ? '' : x.st !== 'fresh' ? '<span class="p-st">' + (x.st === 'wild' ? '🍂' : '🥀') + '</span>' : V.grad(x.id) ? (fest ? CROWN : '<span class="p-st">🎓</span>') : '') + (x.id === evId ? '<span class="evt-bub" role="button" aria-label="ふれあい">！</span>' : '') + '</button>';
      });
    });
    var more = ids.length - shown;
    PET = null;
    box.innerHTML = town + '<div class="p-in">' + html + flowerRow() + '<span class="p-me">' + Chara.me() + '</span></div>';
    $('#hMore').textContent = more > 0 ? '　ほか ' + more + '体' : '';
  }

  /* ---- 広場の 🤚 なでなで：相棒（ホロ）・卒業の子だけ ----
   *  いちばん親しい子は、野生戦にほとんど出てこない。広場でタップすると、その場で跳ねて、吹き出しに語が出る。
   *  意味を思い浮かべてから吹き出しをタップ → 「語 ＝ 意味」と読み上げ（語だけ）。ちらっと確かめるだけ。
   *  記録には何も残さない（親密度・記憶の計算に入れない。やらなくても何も失わない）。「くわしく」でいつものシート */
  function petOk(id) { var c = V.card(id); return !!c && (c.lv === 3 || V.grad(id)); }
  var PET = null;
  function petClose() { var b = $('#plaza .pet-bub'); if (b) b.remove(); PET = null; }
  function petStart(btn) {
    var id = btn.dataset.id, w = V.word(id), box = $('#plaza');
    petClose(); PET = { id: id };
    btn.classList.remove('pet'); void btn.offsetWidth; btn.classList.add('pet');
    var h = document.createElement('span'); h.className = 'pet-heart'; h.textContent = '💛'; btn.appendChild(h);
    setTimeout(function () { h.remove(); }, 900);
    if (window.Snd && Snd.tap) Snd.tap();
    var bot = parseFloat(btn.style.bottom) || 0, left = parseFloat(btn.style.left) || 50, b = document.createElement('div');
    b.className = 'pet-bub' + (bot > 45 ? ' below' : '');
    b.style.left = Math.min(74, Math.max(26, left)) + '%';
    if (bot > 45) b.style.top = 'calc(' + (100 - bot) + '% + 4px)';   /* 上のほうの子は、吹き出しを下に */
    else b.style.bottom = 'calc(' + bot + '% + ' + (btn.offsetHeight + 4) + 'px)';
    b.innerHTML = '<button type="button" class="pet-q"><span class="pet-w">' + headHtml(w) + '</span><small>タップで意味</small></button>';
    ($('.p-in', box) || box).appendChild(b);
  }
  function petReveal() {
    var b = $('#plaza .pet-bub'); if (!b || !PET) return;
    var w = V.word(PET.id);
    b.classList.add('open');
    b.innerHTML = '<p class="pet-w">' + headHtml(w) + '</p><p class="pet-ja">＝ ' + jaHtml(w.ja) + '</p><button type="button" class="pet-more">くわしく ›</button>';
    Speech.say(V.head(w));
  }

  /* =========================================================
   * ホーム
   * ========================================================= */
  /* ☁ クラウドのログインが切れていたら、ホームで知らせる（気づかずに2台で学ぶと、同じ語がまた新しい語として出る。2026-12-17） */
  function renderCloud() { var c = window.LECloud && LECloud.state(); if ($('#hCloud')) $('#hCloud').hidden = !(c && c.email && c.broken); }
  window.addEventListener('le-cloud-broken', renderCloud);
  function renderToday() {
    $('#hExp').textContent = '+' + (S.day.date ? S.day.exp : 0);
    $('#hGrown').textContent = S.day.grown.length;
    /* 飾りがつく動きは、その日その段階を1回だけ。見せた段階は S.day.xd に残す（日付が変わると S.day ごと消える。結果の画面で閉じても、次に開いたときに見られる） */
    var cell = $('#hExp').parentNode;
    if (window.ExpDeco) ExpDeco.apply(cell, S.day.date ? S.day.exp : 0, S.day.xd, function (lv) {
      S.day.xd = lv; V.save();
      ding('back');
      setTimeout(function () { if (cell.offsetParent) FX.burst(cell, 'tile', 30); }, 350);
      if (lv >= 3) setTimeout(function () { if (cell.offsetParent) FX.burst(cell, 'petal', 20 + lv * 2); }, 850);
    });
    renderStk();
  }
  /* 🏅 連続の行：その日の EXP のメダル（銅・銀・金・ホロ）と、5日からの回る連続メダル（medal.js）。見せた段階は S.day.md／S.streak.ms */
  function renderStk() {
    if (!window.Medal) return;
    Medal.row($('#hStk'), { n: V.streak().n, days: V.streakDays(7), from: $('#hExp').parentNode, seenDay: S.day.md, seenStk: S.streak.ms,
      onDay: function (t) { S.day.md = t; V.save(); },
      onStk: function (k) { S.streak.ms = k; V.save(); },
      onLand: function (el, big) { if (big) { ding('levelUp', 3); FX.burst(el, 'mix', 30); setTimeout(function () { FX.rain('tile'); }, 300); } else { ding('stamp', 2); FX.burst(el, 'tile', 14); } } });
  }
  /* ホームのごほうびの音。開いてから一度もふれていないときは鳴らさない（たまって、あとでまとめて鳴ってしまうため） */
  var touched = false;
  document.addEventListener('pointerdown', function () { touched = true; }, { capture: true, once: true });
  function ding(k, a) { if (touched && window.Snd && Snd[k]) Snd[k](a); }
  /* アプリに戻ってきたとき：日付が変わっていたら、ホームを今日のものに（2026-12-23 Issue #16）。
   *  学習中・結果の画面ではさわらない（ホームに戻ったときに変わる）。ドームや本の場面の途中なら、数字だけ */
  function comeBack() {
    if (document.hidden || $('#home').hidden || S.day.date === V.today()) return;
    if (document.body.classList.contains('bonding')) { V.rollDay(); renderToday(); } else renderHome();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) albumNow(); else comeBack(); }, true);   /* true：クラウドへ上げる（cloud.js）より先に残す */
  window.addEventListener('pagehide', albumNow, true);
  window.addEventListener('pageshow', comeBack);
  function renderHome() {
    V.rollDay();   /* 開いたまま日付が変わっていても、次の答えを待たずに今日の数字にする */
    renderCloud();
    var soon = careAll().length;
    var total = D.words.length, got = V.caughtCount(), wild = V.wildList().length, face = V.faceList().length, meet = V.meetList().length;
    $('#hBrand').textContent = D.brand;
    var vq = myDeck() ? verbIssues(V.D0).length : 0;
    $('#hDeck').innerHTML = '📚 デッキ：<b>' + esc(deckName()) + '</b><small>' + (vq ? '🔍 動詞の確認 ' + vq + '・' : '') + '切りかえ・読み込み ›</small>';
    $('#hSub').textContent = D.sub;
    $('#hDex').textContent = got + ' / ' + total;
    var rc = V.rankCounts();
    $('#hDexBar').innerHTML = rc.map(function (n, i) { return n ? '<i class="r-' + V.RANKS[i].id + '" style="width:' + (n / total * 100) + '%"></i>' : ''; }).join('');
    var gc = V.gradCount();
    /* 内訳（2026-12-23 依頼者）。金とホロを合わせたものが「定着」 */
    $('#hRel').innerHTML = ['銅', '銀', '金', 'ホロ'].map(function (t, i) { return '<span><i class="r-' + V.RANKS[i].id + '"></i>' + t + '<b>' + rc[i] + '</b></span>'; }).join('');
    $('#hGrad').textContent = gc ? '🎓 ' + gc : '';
    refreshChunk();
    renderMorning();
    renderBossBanner();
    renderPlaza();
    bookSoon();
    renderToday();
    /* 桁が増えたら、文字を少し小さく（図鑑は4桁どうし・EXP は5桁まで） */
    [['#hDex', 10], ['#hExp', 5], ['#hGrown', 4]].forEach(function (q) { var e = $(q[0]); e.classList.toggle('long', e.textContent.length >= q[1]); });
    $$('.mood button').forEach(function (b) { b.classList.toggle('on', b.dataset.mood === S.settings.mood); });
    var nx = !meet && townOn() ? Town.STAGES.filter(function (s) { return s.dome && s.n > townWords(); })[0] : null;   /* 出会う単語がなくなったら、次に届くドームの影を見せる。押すとデッキの画面 */
    var tiles = [
      { id: 'face', ico: '👀', name: '顔見知りチェック', sub: face ? '5級の語 残り ' + face + '語' : '', off: !face, hide: !face },
      meet || !nx ? { id: 'meet', ico: '🌱', name: '出会い', sub: meet ? '新しい単語を3つ' : 'ぜんぶ出会った！', off: !meet }
        : { id: 'more', html: '<img class="nx-dome" src="vocab/img/dome/' + nx.dome + '-s.webp' + DOME_V + '" alt="">', name: 'ぜんぶ出会った！', sub: '単語を足すと、' + nx.n + '語で 次のドームが届く' },
      { id: 'wild', ico: '⚔', name: '野生戦', sub: (S.day.chunks > 0 ? '✔ 今日は済み。' : '') + (wild ? (S.day.chunks > 0 ? 'もう' : '') + 'ひと区切り ' + Math.min(wild, chunkSize()) + '体（約' + chunkMin(Math.min(wild, chunkSize())) + '分）' : untilWild()), off: !wild },
      { id: 'care', ico: '🤝', name: 'なつかせる', sub: soon ? 'もうすぐしおれる子 ' + soon + '体（しおれる前に会う）' : 'いまは大丈夫', off: !soon },
      { id: 'exfill', ico: '📝', name: '文で使う', sub: exReady() ? '応用：例文の中で単語を使う' : 'もう少し育つと遊べる', off: !exReady(), hide: !D.words.some(hasCloze) },
      { id: 'conj', ico: '🔁', name: '活用', sub: conjSub(), hide: !CU || !D.words.some(function (w) { return w.pos === 'v'; }) },
      { id: 'play', ico: '🎈', name: 'あそび場', sub: bngReady() ? '🎯 ビンゴ・🛡 おしかえせ・🔗 つないで・🎭 そっくりさん' : pshReady() ? '🛡 おしかえせ・🔗 つないで' : pairReady() ? '🔗 つないで' : 'あと少し集めると遊べる', off: !bngReady() && !pshReady() && !pairReady() },
      { id: 'dex', ico: '📖', name: '図鑑', sub: got + '枚' }
    ];
    $('#alacarte').innerHTML = tiles.filter(function (t) { return !t.hide; }).map(function (t) {
      return '<button class="tile' + (t.off ? ' off' : '') + '" data-block="' + t.id + '"' + (t.off ? ' disabled' : '') + '><span class="ti">' + (t.html || t.ico) + '</span><b>' + t.name + '</b><small>' + esc(t.sub) + '</small></button>';
    }).join('');
    var wl = CU ? wantsList() : [];
    if (S.day.learn) wl = [];   /* 新しい型は1日1つ。今日の分が済んだら知らせない */
    $('#hWant').hidden = !wl.length;
    if (wl.length) $('#hWant').innerHTML = '<span class="wb">' + cs(wl[0].w, { mood: 'wow' }) + '</span><span>💬 新しい型：<b>' + esc(typeLabel(wl[0].id)) + '</b> の <b>' + TN[wl[0].t].name + '</b>' +
      '</span>';   /* ほかに何体いるかは出さない（数で急かさない） */
    $('#hRange').hidden = D.sections.length < 2;
    $('#hRange').innerHTML = '📗 範囲：<b>' + esc(rangeText()) + '</b><small>変える ›</small>';
    renderRoad();
    /* 久しぶりのときだけ、やさしく声をかける（急かす言葉や残りの数は出さない） */
    var away = V.awayDays >= 7 && !(S.day.chunks > 0) && wild;
    $('#hWild').hidden = !away;
    $('#hWild').textContent = '👋 おかえり！ みんな待ってたよ。まずは ' + Math.min(wild, chunkSize()) + '体だけ、会いに行こう';
    $('#tgSound').checked = S.settings.sound;
    $('#tgSpeak').checked = S.settings.speak;
    quietUi();
    refreshVoiceControls();
    if (G) G.fromTo('#home .anim', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' });
    maybeNudge();
  }

  /* 連続記録の説明（ホームの1行をタップ）。数字は「来た日の数」。切れたこと・残りの時間にはふれない */
  function openStreak() {
    var sk = V.streak(), box = $('#sheetBody');
    box.innerHTML = '<p class="u-title">🔥 つづいて ' + sk.n + '日</p>' +
      Medal.sheet({ days: V.streakDays(28), best: Math.max(sk.best, sk.n) }) +
      '<p class="stk-exp">1問でも答えた日が「来た日」。<br>1日・2日休んでも続く。<br>3日あいたら、また1日目から。<br>通算の「会いに来た日」は減らない。</p>' +
      '<p class="stk-exp"><b>最長</b>　' + Math.max(sk.best, sk.n) + '日<br><b>通算</b>　' + V.cameDays() + '日</p>';
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  /* 結果の画面の1行（その日はじめて来たときの最初の結果だけ）。新しく1日目のときは、明るく「1日目」とだけ言う */
  function streakLine() {
    var p = V.streakNote(); if (!p) return null;
    if (p.n <= 1) return '🔥 つづいて <b>1日目</b>';
    return '🔥 ' + (p.rest ? '（おやすみをはさんで）' : '') + 'つづいて <b>' + p.n + '日目</b>' + (p.longest ? '　いままででいちばん長い' : '');
  }

  function conjSub() {
    if (!CU) return '';
    var got = 0, total = 0; CU.units.forEach(function (u) { var d = unitDone(u); got += d.got; total += d.total; });
    return '変化の型 ' + got + ' / ' + total + '　次：' + nextUnit().name;
  }
  function rangeText() {
    var r = S.settings.range;
    if (!r || !r.length) return 'すべて';
    var names = D.sections.filter(function (x) { return r.indexOf(x.id) >= 0; }).map(function (x) { return x.name; });
    return names.length <= 2 ? names.join('・') : names[0] + ' ほか' + (names.length - 1);
  }
  function openRange() {
    var r = (S.settings.range || []).slice(), box = $('#sheetBody');
    function draw() {
      box.innerHTML = '<p class="u-title">📗 範囲をえらぶ</p><p class="note">えらんだ範囲の単語だけで、出会い・野生戦・活用をする</p><div class="rng">' +
        D.sections.map(function (x) {
          var ws = D.words.filter(function (w) { return w.s === x.id; }), got = ws.filter(function (w) { return V.card(w.id); }).length;
          return (D.with && x.head ? '<p class="rng-h">' + esc(x.head) + '</p>' : '') + '<button class="rchip' + (r.indexOf(x.id) >= 0 ? ' on' : '') + '" data-sec="' + esc(x.id) + '"><b>' + esc(x.name) + '</b><small>' + (x.ref ? esc(x.ref) + '　' : '') + got + ' / ' + ws.length + '</small></button>';
        }).join('') + '</div><div class="d-btns"><button class="next" id="rOk">この範囲にする</button><button class="ghost" id="rAll">すべてにする</button></div>';
      $$('.rchip', box).forEach(function (b) { b.addEventListener('click', function () { var i = r.indexOf(b.dataset.sec); if (i >= 0) r.splice(i, 1); else r.push(b.dataset.sec); draw(); }); });
      $('#rOk', box).addEventListener('click', function () { S.settings.range = r.length === D.sections.length ? [] : r; V.save(); closeSheet(); renderHome(); });
      $('#rAll', box).addEventListener('click', function () { S.settings.range = []; V.save(); closeSheet(); renderHome(); });
    }
    draw();
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  /* =========================================================
   * 🗺 ロードマップ：目標の語数とゴールの日から、1日に出会う語数（ペース）を決める（2026-11-28）
   *  ・語数はデッキの語数と関係なく決める（500語を何回かに分けて読み込むため）。
   *  ・ペースは決めたときに1回だけ計算し、毎日の頑張りでは変えない。先にすすめた分は「出会いが終わる日」が早まる。
   *    （翌日の数が減る見せ方は、翌日サボる理由になる＝依頼者。気合の入る最初の数日に先取りしてほしい）
   *  ・遅れても勝手にペースを上げない。終わる日が後ろにずれたことだけ見せ、復習の日に食いこんだら、上げるかを本人がえらぶ。
   *  ・最後の数日（rest）は復習だけ。新しい語は「出会いが終わる日」まで。
   *  ・数えるのは、ロードマップを決めた日（0時）から図鑑に入った単語（活用カードは数えない）。
   *  S.road = { goal, until: 'YYYY-MM-DD', rest, pace, from }
   * ========================================================= */
  var DAYMS = 864e5;
  function dnum(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAYMS); }
  function dOf(s) { var m = /^(\d+)-(\d+)-(\d+)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function dIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dFromNum(n) { var u = new Date(n * DAYMS); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); }
  function dTxt(n) { var d = dFromNum(n); return (d.getMonth() + 1) + '月' + d.getDate() + '日（' + '日月火水木金土'.charAt(d.getDay()) + '）'; }
  function midnight() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function roadMet(since) { return Object.keys(S.cards).filter(function (id) { return !V.isCj(id) && S.cards[id].cap >= since; }).length; }
  /* ペース：残り（goal − before）を、今日から出会いの最後の日まで（今日も入れて）で割る。最後の日が過ぎていたらゴールの日まで */
  function roadPace(goal, untilN, rest, before) {
    var tN = dnum(new Date()), days = untilN - rest - tN + 1;
    if (days < 1) days = untilN - tN + 1;
    if (days < 1) return 0;
    return Math.max(1, Math.ceil(Math.max(0, goal - before) / days));
  }
  function roadInfo() {
    var R = S.road; if (!R || !dOf(R.until)) return null;
    var tN = dnum(new Date()), uN = dnum(dOf(R.until)), total = roadMet(R.from), td = roadMet(Math.max(R.from, midnight()));
    var left = Math.max(0, R.goal - total), tLeft = Math.max(0, R.pace - td);
    var fin = !left ? null : left <= tLeft ? tN : tN + Math.ceil((left - tLeft) / R.pace);
    var o = { goal: R.goal, pace: R.pace, rest: R.rest, total: total, today: td, left: left, tLeft: tLeft, fin: fin, until: uN, tN: tN,
      restDays: fin === null ? Math.max(0, uN - tN) : Math.max(0, uN - fin),
      state: !left ? 'done' : uN < tN ? 'over' : fin <= uN - R.rest ? 'ok' : fin <= uN ? 'tight' : 'late' };
    if (left && !tLeft) o.step = ((left - 1) % R.pace) + 1;   /* 今日の分のあと：あと何語で、終わる日が1日早まるか */
    if (o.state === 'tight' || o.state === 'late') o.need = roadPace(R.goal, uN, R.rest, total - td);
    return o;
  }
  /* ホームの1枚（2026-11-29 作り直し：依頼者「ダサい・日付が大きすぎる・右が空いている」）
   *  左＝出会いが終わる日（小さめ）と添え書き、右＝今日の出会いの円グラフ（100% で止める。こえた分は数字だけ）。
   *  今日の分をクリアしたら円が金色に。その日はじめてホームで見たときだけ、円から花びらがはじける（音は出さない＝ホームは静か） */
  function roadRing(today, pace) {
    var p = pace ? Math.min(1, today / pace) : 0, r = 27, c = 2 * Math.PI * r;
    return '<svg class="rd-ring" viewBox="0 0 68 68" aria-hidden="true"><circle class="rg-bg" cx="34" cy="34" r="' + r + '"/>' +
      '<circle class="rg-fg" cx="34" cy="34" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p)).toFixed(1) + '" transform="rotate(-90 34 34)"/></svg>';
  }
  function renderRoad() {
    var el = $('#hRoad'), o = roadInfo();
    if (!o) { el.className = 'road-btn anim'; el.innerHTML = '🗺 ロードマップ：<b>いつまでに何語？</b><small>決める ›</small>'; return; }
    var big, sub = [], gauge = '', clear = false;
    if (o.state === 'done') { big = '✔ ひと通り出会った'; sub.push(o.restDays ? 'ゴールまで あと ' + o.restDays + '日。あとは復習' : 'あとは復習'); }
    else if (o.state === 'over') { big = 'ゴールの日を過ぎた'; sub.push('残り ' + o.left + '語。タップして決め直そう'); }
    else {
      big = dTxt(o.fin);
      clear = !o.tLeft;
      /* 遅れたとき：「間に合わない」とは書かない（気持ちの負担になる＝依頼者 2026-11-29）。
       *  直せることだけを、落ち着いた色で1行。組み直すかは、タップした先で本人がえらぶ */
      if (o.state !== 'late') sub.push('復習だけの日 ' + o.restDays + '日');
      if (clear) sub.push('あと ' + o.step + '語で1日早まる');
      gauge = '<span class="rd-today' + (clear ? ' clear' : '') + '"><span class="rd-gauge">' + roadRing(o.today, o.pace) +
        '<span class="rd-num"><b>' + o.today + '</b><small>/' + o.pace + '</small></span></span>' +
        '<span class="rd-cap">' + (clear ? '🎉 今日の分クリア' : '今日の出会い') + '</span></span>';
    }
    var noWords = o.left && !V.meetList().length;
    el.className = 'road-card anim st-' + o.state + (clear ? ' is-clear' : '');
    el.innerHTML = '<span class="rd-h">🗺 ロードマップ<small>ゴール ' + dTxt(o.until) + '・' + o.goal + '語</small></span>' +
      '<span class="rd-body"><span class="rd-main">' +
      (o.state === 'done' || o.state === 'over' ? '' : '<span class="rd-lbl">出会いが終わる日</span>') +
      '<b class="rd-fin">' + big + '</b>' +
      '<span class="rd-sub">' + sub.map(esc).join('<br>') + '</span>' +
      (o.need ? '<span class="rd-hint">ゴールに合わせて組み直せるよ ›</span>' : '') + '</span>' + gauge + '</span>' +
      (noWords ? '<span class="rd-sub">📚 出会う単語がもうない。次の単語を読み込もう（残り ' + o.left + '語）</span>' : '');
    /* クリアした日の最初の1回だけ、はなやかに（毎回だと目線をうばう） */
    var day = dIso(new Date());
    if (clear && S.road.cheer !== day) {
      S.road.cheer = day; V.save();
      var g = $('.rd-gauge', el);
      g.classList.add('pop');
      setTimeout(function () { if (document.body.contains(g)) FX.burst(g, 'petal', 34); }, 350);
    }
  }
  /* 決める・決め直すシート */
  function openRoad() {
    var R = S.road, o = roadInfo(), box = $('#sheetBody');
    var tN = dnum(new Date()), before = o ? o.total - o.today : 0;
    var def = R ? R.until : dIso(dFromNum(tN + 14));
    box.innerHTML = '<p class="u-title">🗺 ロードマップ</p>' +
      (o && o.need ? '<div class="rd-fix"><p>' + (o.state === 'late' ? '今のペースだと、出会いが終わるのは <b>' + dTxt(o.fin) + '</b>（ゴールの日のあと）になりそうです。' : '今のペースだと、復習だけの日は ' + o.restDays + '日 になりそうです（予定 ' + o.rest + '日）。') +
        '<br>今日から組み直すと、予定どおりにできます。</p><button class="next" id="rdNeed">ゴールに間に合うように組み直す</button><small class="rd-fix-n">組み直すと 1日 ' + o.need + '語 になります</small></div>' : '') +
      '<p class="note rd-note">いつまでに、何語と出会うかを決めると、1日に出会う語数が決まります。<br>先にすすめると、<b>出会いが終わる日</b>が早まります。<br>最後の数日は、新しい語なしで復習だけにします。</p>' +
      '<div class="rd-form">' +
      '<label>目標の語数<input type="number" id="rdGoal" inputmode="numeric" min="1" max="5000" placeholder="例：500" value="' + (R ? R.goal : '') + '"></label>' +
      '<label>ゴールの日<input type="date" id="rdUntil" value="' + def + '" min="' + dIso(dFromNum(tN)) + '"></label>' +
      '<label>復習だけの日<select id="rdRest">' + [0, 1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (n === (R ? R.rest : 3) ? ' selected' : '') + '>' + n + '日</option>'; }).join('') + '</select></label>' +
      '</div>' +
      '<p class="note rd-note">数えるのは、' + (R ? '最初に決めた日' : '今日') + 'から図鑑に入った単語です。デッキに入っている語数とは関係なく決められます（何回かに分けて読み込んでも大丈夫）。</p>' +
      '<p class="rd-prev" id="rdPrev"></p>' +
      '<div class="d-btns"><button class="next" id="rdOk">このロードマップにする</button>' + (R ? '<button class="ghost" id="rdOff">ロードマップをやめる</button>' : '') + '</div>';
    function val() {
      var g = parseInt($('#rdGoal', box).value, 10), u = dOf($('#rdUntil', box).value), r = +$('#rdRest', box).value;
      if (!(g > 0) || !u) return { err: '目標の語数とゴールの日を入れてね' };
      var uN = dnum(u);
      if (uN < tN) return { err: 'ゴールの日は、今日よりあとにしてね' };
      if (uN - r < tN) return { err: '復習だけの日を入れると、出会う日がなくなります。ゴールの日をあとにするか、復習だけの日を減らしてね' };
      return { goal: g, until: dIso(u), rest: r, pace: roadPace(g, uN, r, before), days: uN - r - tN + 1 };
    }
    function prev() {
      var v = val(), el = $('#rdPrev', box);
      $('#rdOk', box).disabled = !!v.err;
      if (v.err) { el.innerHTML = esc(v.err); return; }
      var left = Math.max(0, v.goal - before);
      el.innerHTML = '1日 <b>' + v.pace + '語</b>（' + v.days + '日で ' + left + '語）' +
        '<small>おまかせ10分・じっくりなら 1日 約' + Math.ceil(v.pace / 6) + '回</small>' +
        (v.pace > 40 ? '<small>⚠ かなり多めです。ゴールの日をのばすのも手</small>' : '');
    }
    ['rdGoal', 'rdUntil', 'rdRest'].forEach(function (id) { $('#' + id, box).addEventListener('input', prev); $('#' + id, box).addEventListener('change', prev); });
    prev();
    $('#rdOk', box).addEventListener('click', function () {
      var v = val(); if (v.err) return;
      S.road = { goal: v.goal, until: v.until, rest: v.rest, pace: v.pace, from: R ? R.from : midnight() };
      V.save(); closeSheet(); renderHome();
    });
    if ($('#rdOff', box)) $('#rdOff', box).addEventListener('click', function () { delete S.road; V.save(); closeSheet(); renderHome(); });
    if ($('#rdNeed', box)) $('#rdNeed', box).addEventListener('click', function () { S.road.pace = o.need; V.save(); closeSheet(); renderHome(); });
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  /* 結果の画面の1行：終わる日が早まったら、その日付を（目線はここ）。まだなら今日の数 */
  function roadLine(fin0) {
    var o = roadInfo(); if (!o) return null;
    if (o.state === 'done') return fin0 !== undefined && fin0 !== null ? '🗺 目標の <b>' + o.goal + '語</b> と、ひと通り出会った！ あとは復習' : null;
    if (o.state === 'over') return null;
    if (fin0 && o.fin < fin0) return '🗺 出会いが終わる日　' + dTxt(fin0) + ' → <b class="rd-up">' + dTxt(o.fin) + '</b>';
    return '🗺 今日の出会い <b>' + o.today + ' / ' + o.pace + '</b>' + (o.tLeft ? '' : '　あと ' + o.step + '語で、終わる日が1日早まる');
  }
  /* 次の野生まで（再会は翌日から。出会った当日は「あと○時間」と見せる） */
  function untilWild() {
    var t = V.nextWild(); if (t === null) return 'まだカードがない';
    var h = (t - Date.now()) / 3600e3;
    return h < 1 ? 'もうすぐ野生が出る' : '次の野生まで あと ' + Math.round(h) + '時間';
  }

  /* おまかせ：その日の状態からブロックを組む */
  function makePlan(min) {
    var easy = S.settings.mood === 'easy';
    var careN = careAll().length;
    var wild = Math.min(wildAll().length, chunkSize()), face = V.faceList().length, meet = V.meetList().length, plan = [];
    function add(type, n, have) { if (have > 0) plan.push({ type: type, n: Math.min(n, have) }); }
    /* 新しい型（変化）は1日1つまで。変化の復習が3枚以上たまっている日は足さない（2026-12-14 依頼者「数のバランスが悪すぎる」） */
    var wl = CU && !easy && !S.day.learn && V.cjWildList().length < 3 ? wantsList() : [], wantN = wl.length;
    function addLearn() { plan.push({ type: 'learn', verb: wl[0].w.id, tense: wl[0].t }); }
    function addConj() { if (!easy && CU && D.words.some(function (w) { return w.pos === 'v'; })) plan.push({ type: 'conj', unit: nextUnit().id, n: 3 }); }
    if (min === 1) {
      if (wild) add('wild', 3, wild); else if (careN) add('care', 3, careN); else if (face) add('face', 5, face); else if (!easy) add('meet', 1, meet);
    } else if (min === 5) {
      add('wild', easy ? 6 : 4, wild);
      if (wild < 4) add('care', 4 - wild, careN);
      add('face', easy ? (wild ? 6 : 10) : 5, face);
      if (wantN) addLearn();
      if (!easy) add('meet', 3, meet);
      if (!plan.length) add('meet', 3, meet);
      if (!plan.length) addConj();
    } else {
      add('wild', easy ? 10 : 8, wild);
      if (wild < 8) add('care', 8 - wild, careN);
      add('face', easy ? 12 : 8, face);
      if (!easy) add('meet', 6, meet);   /* 10分・しっかりは6語（2026-11-28 3 → 6。500語を2週間で、の相談から） */
      if (wantN) addLearn();
      if (!plan.length) add('meet', 3, meet);
      if (!plan.length) addConj();
    }
    return plan;
  }

  /* =========================================================
   * セッション（ブロックを順に回す）
   * ========================================================= */
  var ses = null;
  var BNAME = { face: '👀 顔見知りチェック', meet: '🌱 出会い', wild: '⚔ 野生戦', rescue: '🚑 救出', conj: '🔁 活用', learn: '💬 新しい型', care: '🤝 なつかせる', exfill: '📝 文で使う', morning: '☀ ゆうべの3体' };
  /* again：メニューから1つのモードだけを始めたとき、そのブロックのひな形（{ type, n } など）。
   *  結果の画面の「もう1セット」で、同じモードをもう一回始める（2026-12-02 依頼者「顔見知りでもう一セットを押したら、顔見知りをもう一回」） */
  function start(plan, label, again) {
    if (!plan.length) { toast('いまは、やることがありません', '図鑑を眺めたり、別のメニューを選んだりしてみよう'); return; }
    if (window.Sfx) Sfx.unlock();
    ses = { grads: [], plan: plan, bi: -1, label: label || '', caught: [], ups: [], exp: 0, ok: 0, ng: 0, combo: 0, backs: 0, backIds: [], met: [], fixed: 0, shiny: 0, hotNew: 0, hotGrad: 0, miss: {}, hotSeen: {}, saved: {}, rescueId: '' };
    ses.road0 = (roadInfo() || {}).fin;
    ses.again = again || null;
    go('play');
    renderSteps();
    nextBlock();
  }
  function renderSteps() {
    $('#steps').innerHTML = ses.plan.map(function (b, i) { return '<i class="' + (i < ses.bi ? 'done' : i === ses.bi ? 'now' : '') + '"></i>'; }).join('');
    $('#phase').textContent = ses.bi >= 0 && ses.plan[ses.bi] ? BNAME[ses.plan[ses.bi].type] : '';
    $('#pDex').textContent = V.caughtCount();
  }
  function nextBlock() {
    ses.bi++;
    renderSteps();
    var b = ses.plan[ses.bi];
    if (!b) return finish();
    ({ face: blockFace, meet: blockMeet, wild: blockWild, rescue: blockRescue, conj: blockConj, learn: blockLearn, care: blockCare, morning: blockMorning, exfill: blockEx })[b.type](b, nextBlock);
  }
  function stage(html) { Speech.drop(); document.body.classList.remove('hot-typing'); var s = $('#stage'); s.innerHTML = html; fitCh(s); if (scrollY) window.scrollTo(0, 0);   /* 問いはいつも同じ位置から（前の説明でスクロールした分が残って、選択肢の位置が問いごとにずれないように） */ tw(s.firstElementChild, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }); return s; }

  /* ---- 選択肢 ----
   *  意味が重なる語（「すぐに・ただちに」と「すぐに・まもなく」）は、はずれに出さない（どちらも正解に見えてしまう）。
   *  訳を「・、/」で区切った言葉（かっこはそのまま）どうしが同じか、どちらも2文字以上で片方がもう片方の頭にあれば重なりとみなす（2026-12-02 依頼者「この選択肢むずかしい」） */
  var GLOSS = {};
  function glossOf(ja) {
    if (GLOSS[ja]) return GLOSS[ja];
    /* かっこの中は区切らない：「知っている（人・場所）」と「知っている（情報）」は別の意味（conocer / saber の見分けは練習したい） */
    var out = [], cur = '', d = 0;
    Array.from(String(ja || '').replace(/[〜~～\s]/g, '')).forEach(function (ch) {
      if (/[（(]/.test(ch)) d++; else if (/[）)]/.test(ch)) d = Math.max(0, d - 1);
      if (!d && /[・、,，\/／;；]/.test(ch)) { out.push(cur); cur = ''; } else cur += ch;
    });
    out.push(cur);
    return (GLOSS[ja] = out.filter(Boolean));
  }
  function meanClash(a, b) {
    var A = glossOf(a.ja), B = glossOf(b.ja);
    return A.some(function (x) { return B.some(function (y) { return x === y || (x.length >= 2 && y.length >= 2 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)); }); });
  }
  function others(w, n, key) {
    var val = function (x) { return key === 'head' ? V.head(x) : key === 'form' ? formOf(x) : key === 'def' ? x.def : x.ja; };
    var fit = function (x) { return x !== w && !sameSpell(x, w) && (key === 'ja' || x.ja !== w.ja) && (key !== 'def' || x.def) && (key !== 'form' || hasCloze(x)) && !meanClash(x, w); };
    var mine = val(w), seen = {}; seen[mine] = 1;
    var same = shuffle(D.words.filter(function (x) { return fit(x) && x.pos === w.pos; }));
    /* 穴埋め（form）：同じ品詞のなかで、名詞なら同じ性・語尾（とくに動詞は活用の語尾）が近い形を先に。文法でははずれと分からせず、意味から選ばせる */
    if (key === 'form') {
      var mf = formOf(w).toLowerCase(), sc = function (x) {
        var f = formOf(x).toLowerCase(), n = 0;
        while (n < 3 && n < f.length && n < mf.length && f.charAt(f.length - 1 - n) === mf.charAt(mf.length - 1 - n)) n++;
        return n + (Math.abs(f.length - mf.length) <= 1 ? 1 : 0) + (w.pos === 'n' && x.g && x.g === w.g ? 3 : 0);
      };
      same.sort(function (a, b) { return sc(b) - sc(a); });
    }
    var rest = shuffle(D.words.filter(function (x) { return fit(x) && x.pos !== w.pos; }));
    /* 前にこの語ととりちがえた語（まぎらわしい語）を、2つまで先に入れる＝見分ける練習 */
    var pri = shuffle(V.mixOf(w.id).filter(fit)).slice(0, 2);
    var out = [];
    pri.concat(same, rest).forEach(function (x) { var v = val(x); if (out.length < n && !seen[v]) { seen[v] = 1; out.push(v); } });
    return out;
  }
  function formOf(w) { var m = /\{([^}]+)\}/.exec(w.ex[0]); return m ? m[1] : w.w; }
  function choiceHtml(list, cls) { return '<div class="choices ' + (cls || '') + '">' + list.map(function (c, i) { return '<button class="ch" data-i="' + i + '"><span class="ch-t">' + c + '</span></button>'; }).join('') + '</div>'; }
  /* 選択肢の字：2行に入らなければ、その選択肢だけ字を小さく（行が増えて、ボタンや下の段の位置が動かないように。
   *  2026-12-08 依頼者「文字の長さでレイアウトが変わらないように、余裕を持ったレイアウトを」）。それでも入らないときだけ伸びる */
  function fitCh(root) {
    $$('.choices:not(.defs) .ch-t', root).forEach(function (t) {
      fitEl(t, t.closest('.choices').classList.contains('es') ? [17, 16, 15, 14] : [15, 14, 13], [2, 2]);
    });
  }

  /* ---- 1問（いろいろな問い方）。done(ok) ---- */
  function ask(w, type, opt, done) {
    opt = opt || {};
    var right, list, body, prompt;
    var tag = opt.tag || '';
    if (type === 'exspell' && !exOk(w)) type = 'cloze';   /* つづれない語（空白がある・13文字以上・例文なし）は4択の穴埋めに */
    if (type === 'spell') return askSpell(w, opt, done);
    if (type === 'form') return askForm(w, opt, done);
    if (type === 'exspell') return askExSpell(w, opt, done);
    if (type === 'def2w') {
      prompt = '<div class="q-card def' + rankCls(w.id) + '">' + tag + '<p class="q-def">' + glossify(w.def) + '</p><small class="pos">' + POS[w.pos] + '・📖 英英辞典の説明</small>' + sayBtn(w.def) + '</div><p class="q-ask">この説明の単語は？</p>';
      right = V.head(w); list = shuffle([right].concat(others(w, 3, 'head'))).map(esc);
    } else if (type === 'w2def') {
      prompt = '<div class="q-card' + gcls(w) + rankCls(w.id) + '">' + tag + '<div class="q-word">' + headHtml(w) + '</div>' + useHtml(w) + sayBtn(V.head(w)) + '</div><p class="q-ask">📖 英英辞典の説明は？</p>';
      right = w.def; list = shuffle([right].concat(others(w, 3, 'def'))).map(esc);
    } else if (type === 'es2ja') {
      prompt = '<div class="q-card' + gcls(w) + rankCls(w.id) + '">' + tag + '<div class="q-word">' + headHtml(w) + '</div>' + useHtml(w) + sayBtn(V.head(w)) + '</div><p class="q-ask">意味は？</p>';
      right = w.ja; list = shuffle([right].concat(others(w, 3, 'ja'))).map(esc);
    } else if (type === 'listen') {
      prompt = '<div class="q-card listen' + rankCls(w.id) + '">' + tag + '<button class="big-say" data-say="' + esc(V.head(w)) + '">🔊</button><button class="say slow" data-say="' + esc(V.head(w)) + '">🐢</button>' + homoHtml(w) + '<div class="q-word reveal ph">　</div></div><p class="q-ask">聞こえた単語の意味は？</p>';   /* 答えの語が出る場所を、はじめから取っておく（答えたあとにカードが伸びて、選択肢が下へずれないように） */
      right = w.ja; list = shuffle([right].concat(others(w, 3, 'ja'))).map(esc);
    } else if (type === 'ja2es') {
      prompt = '<div class="q-card ja' + rankCls(w.id) + '">' + tag + '<div class="q-ja">' + esc(w.ja) + '</div><small class="pos">' + POS[w.pos] + '</small></div><p class="q-ask">' + T.inLang + '</p>';
      right = V.head(w); list = shuffle([right].concat(others(w, 3, 'head'))).map(esc);
    } else if (type === 'cloze') {
      prompt = '<div class="q-card cloze' + rankCls(w.id) + '">' + tag + '<div class="q-ex">' + exHtml(w.ex[0], '<span class="blank">？</span>') + '</div><small class="q-exja">' + esc(w.ex[1]) + '</small></div><p class="q-ask">？に入るのは？</p>';
      /* 選択肢の大文字・小文字をそろえる（文頭の空欄だけ大文字、だと答えがばれる） */
      var top = /^[¿¡]?\{/.test(w.ex[0]);
      var cs = function (x) { return top ? x.charAt(0).toUpperCase() + x.slice(1) : x.charAt(0).toLowerCase() + x.slice(1); };
      right = formOf(w); list = shuffle([right].concat(others(w, 3, 'form').map(cs))).map(esc);
    }
    var s = stage('<div class="q">' + (opt.track || '') + prompt + choiceHtml(list, type === 'w2def' ? 'one defs' : type === 'ja2es' || type === 'cloze' || type === 'def2w' ? 'es' : '') + '<div class="after"></div></div>');
    if (type === 'es2ja' || type === 'listen' || type === 'w2def') setTimeout(function () { Speech.say(V.head(w)); }, 360);   /* 問題が出る動き（0.35秒）が終わってから読む（読み上げの始まりで動きがかくつかないように） */
    var answered = false, ri = list.indexOf(esc(right));
    s._mix = ''; s._exq = type === 'cloze';
    if (type === 'cloze' && window.VUI) VUI.cur = { id: w.id, type: 'cloze', right: right };
    $$('.ch', s).forEach(function (b) {
      b.addEventListener('click', function () {
        if (answered) return; answered = true;
        var ok = +b.dataset.i === ri;
        $$('.ch', s).forEach(function (x) { x.disabled = true; if (+x.dataset.i === ri) x.classList.add('right'); });
        if (!ok) { b.classList.add('wrong'); s._mix = mixHtml(w, type, list[+b.dataset.i]); }
        var card = $('.q-card', s);
        if (type === 'listen') { var ph = $('.reveal.ph', card); if (ph) ph.outerHTML = '<div class="q-word reveal' + gcls(w) + '">' + headHtml(w) + '</div>'; }
        if (type === 'cloze') { var bl = $('.blank', s); if (bl) { bl.textContent = right; bl.classList.add('filled'); } $('.q-ex', s).insertAdjacentHTML('beforeend', ' ' + sayBtn(right, 'inl')); }   /* 🔊 はその語だけ（例文の全文は読まない） */
        if (type === 'def2w') {
          Speech.say(V.head(w));
          $('.choices', s).insertAdjacentHTML('afterend', '<div class="def-after">' + (w.defJa ? '<p class="def-ja">📖 訳：' + esc(w.defJa) + '</p>' : '') +
            '<p class="def-ans">' + headHtml(w) + ' ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + '</p></div>');
        }
        if (type === 'ja2es' || type === 'cloze') Speech.say(type === 'cloze' ? right : V.head(w));   /* 文は自動で読まない（精度が低い）。答えたあとに、その語だけ */
        feedback(ok, b, card);
        done(ok, s);
      });
    });
  }
  /* まちがえて選んだ選択肢が「どの語のものか」を、正解とならべて見せる（とりちがえた相手が分かる）。
   *  とりちがえた相手は記録して、次からその語の選択肢に入れる（V.mixed → others） */
  function mixHtml(w, type, chosen) {
    var key = type === 'es2ja' || type === 'listen' ? 'ja' : type === 'cloze' ? 'form' : type === 'w2def' ? 'def' : 'head';
    var val = function (x) { return key === 'head' ? V.head(x) : key === 'form' ? formOf(x) : key === 'def' ? x.def || '' : x.ja; };
    var c = String(chosen).toLowerCase();
    var x = D.words.filter(function (o) { return o !== w && !sameSpell(o, w) && esc(val(o)).toLowerCase() === c; })[0];
    if (!x) return '';
    V.mixed(w.id, x.id);
    var row = function (cls, lab, o) { return '<div class="cmp-row ' + cls + '"><i>' + lab + '</i><span><span class="es">' + esc(V.head(o)) + '</span> ＝ <b>' + esc(o.ja) + '</b></span></div>'; };
    return '<div class="cmp mixc">' + row('ng', '✕ えらんだ', x) + row('ok', '○ 正解', w) + '</div>';
  }
  /* つづりを部品で組み立てる */
  function chunks(word) {
    var m = word.match(/[^aeiouáéíóúü]*[aeiouáéíóúü]+(?:[^aeiouáéíóúü](?![aeiouáéíóúü]))*/gi) || [word];
    var joined = m.join('');
    if (joined.length < word.length) m[m.length - 1] += word.slice(joined.length);
    return m;
  }
  function askSpell(w, opt, done) {
    var parts = chunks(w.w), other = pick(D.words.filter(function (x) { return x !== w; })).w;
    var decoy = pick(chunks(other));
    if (parts.length < 3) { parts = w.w.split(''); decoy = pick(other.split('')); }   // 短い語は1文字ずつ
    var tiles = shuffle(parts.concat(parts.indexOf(decoy) < 0 ? [decoy] : []));
    var a = V.art(w);
    var s = stage('<div class="q">' + (opt.track || '') + '<div class="q-card ja' + rankCls(w.id) + '">' + (opt.tag || '') + '<div class="q-ja">' + esc(w.ja) + '</div><small class="pos">' + POS[w.pos] + '</small></div>' +
      '<p class="q-ask">つづりを組み立てよう</p><div class="spell' + gcls(w) + '">' + (a ? '<span class="art">' + a + '</span>' : '') + '<span class="slot"></span></div>' +
      '<div class="tiles">' + tiles.map(function (t, i) { return '<button class="tl" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<div class="spell-ctl"><button class="undo">⌫ 1つ戻す</button></div><div class="after"></div></div>');
    var got = [], slot = $('.slot', s), fin = false;
    function draw() { slot.textContent = got.map(function (g) { return tiles[g]; }).join(''); $$('.tl', s).forEach(function (b) { b.disabled = fin || got.indexOf(+b.dataset.i) >= 0; }); }
    $$('.tl', s).forEach(function (b) {
      b.addEventListener('click', function () {
        if (fin) return;
        got.push(+b.dataset.i); if (window.Snd && Snd.tap) Snd.tap(); draw();
        var now = slot.textContent;
        if (now.length >= w.w.length) {
          fin = true; draw();
          var ok = now === w.w;
          if (!ok) $('.spell', s).insertAdjacentHTML('afterend', cmpHtml(now, w.w));
          Speech.say(V.head(w));
          feedback(ok, slot, $('.q-card', s));
          done(ok, s);
        }
      });
    });
    $('.undo', s).addEventListener('click', function () { if (!fin) { got.pop(); draw(); } });
  }

  /* ---- つづって完成（応用）：例文の空所に入る形を、文字の札でつづる。答える前に音は鳴らさない ---- */
  function exForm(w) { return hasCloze(w) ? formOf(w) : ''; }
  function exOk(w) { var f = exForm(w); return !!f && !/\s/.test(f) && f.length <= 12; }
  var PLAIN = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n', 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ñ': 'N' };
  /* 札：正解の部品（askSpell と同じ作り＝音のまとまり、短い語は1文字ずつ）＋まぎらわしいもの。アクセントつきの字はそのまま出し、アクセントなしの札を1枚まぜる */
  function exTiles(ans, other) {
    var parts = chunks(ans), decoy = pick(chunks(other));
    if (parts.length < 3) { parts = ans.split(''); decoy = pick(other.split('')); }
    var out = parts.slice();
    if (out.indexOf(decoy) < 0) out.push(decoy);
    for (var i = 0; i < parts.length; i++) {
      var pl = parts[i].replace(/[áéíóúüñÁÉÍÓÚÑ]/g, function (c) { return PLAIN[c]; });
      if (pl !== parts[i]) { if (out.indexOf(pl) < 0) out.push(pl); break; }
    }
    return { parts: parts, tiles: shuffle(out) };
  }
  function askExSpell(w, opt, done) {
    var ans = formOf(w), top = /^[¿¡]?\{/.test(w.ex[0]);
    var low = function (x) { return top ? x.charAt(0).toLowerCase() + x.slice(1) : x; };   /* 文頭の大文字は、大文字・小文字を区別しない */
    var disp = function (x) { return top ? x.charAt(0).toUpperCase() + x.slice(1) : x; };
    var target = low(ans), pool = D.words.filter(function (x) { return x !== w && exOk(x); });
    var oth = pool.length ? exForm(pick(pool)) : 'sol';
    if (!/[A-ZÁÉÍÓÚÑ]/.test(target)) oth = oth.toLowerCase();   /* はずれの札だけ大文字、だと見分けがつくので、そろえる */
    var tt = exTiles(target, oth), tiles = tt.tiles;
    var s = stage('<div class="q">' + (opt.track || '') + '<div class="q-card cloze exq-card' + rankCls(w.id) + '">' + (opt.tag || '') + '<div class="q-ex">' + exHtml(w.ex[0], '<span class="blank exq-blank">？</span>') + '</div><small class="q-exja">' + esc(w.ex[1]) + '</small></div>' +
      '<p class="q-ask">？に入る形をつづろう</p>' +
      '<div class="tiles exq-tiles">' + tiles.map(function (t, i) { return '<button class="tl" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<div class="spell-ctl"><button class="undo">⌫ 1つ戻す</button></div><div class="exq-cmp"></div><div class="after"></div></div>');
    s._mix = ''; s._exq = true;
    if (window.VUI) VUI.cur = { id: w.id, type: 'exspell', right: ans };
    var got = [], bl = $('.blank', s), fin = false, now = '';
    function draw() { now = got.map(function (g) { return tiles[g]; }).join(''); bl.textContent = now ? disp(now) : '？'; $$('.tl', s).forEach(function (b) { b.disabled = fin || got.indexOf(+b.dataset.i) >= 0; }); }
    $$('.tl', s).forEach(function (b) {
      b.addEventListener('click', function () {
        if (fin) return;
        got.push(+b.dataset.i); if (window.Snd && Snd.tap) Snd.tap(); draw();
        if (now.length >= target.length) {
          fin = true; draw();
          var ok = now.toLowerCase() === target.toLowerCase();
          if (!ok) $('.exq-cmp', s).innerHTML = cmpHtml(disp(now), disp(target));
          bl.textContent = ans; bl.classList.add('filled');
          $('.q-ex', s).insertAdjacentHTML('beforeend', ' ' + sayBtn(ans, 'inl'));   /* 🔊 はその語だけ（例文の全文は読まない） */
          Speech.say(ans);
          feedback(ok, bl, $('.q-card', s));
          done(ok, s);
        }
      });
    });
    $('.undo', s).addEventListener('click', function () { if (!fin) { got.pop(); draw(); } });
  }

  /* まちがえたつづり：自分の答えと正解をならべ、ちがう文字に色（文字ごとの最長共通部分列） */
  function cmpHtml(you, right) {
    var x = you.split(''), y = right.split(''), n = x.length, m = y.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var kx = {}, ky = {};
    for (i = 0, j = 0; i < n && j < m;) { if (x[i] === y[j]) { kx[i] = ky[j] = 1; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    var mark = function (a, k, cls) { return a.map(function (c, q) { return k[q] ? esc(c) : '<b class="' + cls + '">' + esc(c) + '</b>'; }).join(''); };
    return '<div class="cmp"><div class="cmp-row ng"><i>✕ あなた</i><span class="es">' + mark(x, kx, 'wrong') + '</span></div>' +
      '<div class="cmp-row ok"><i>○ 正解</i><span class="es">' + mark(y, ky, 'fix') + '</span></div></div>';
  }
  /* 読む時間が要る問題（英英の説明）は、正解しても自動で次へ進まない */
  function holdOf(s) { return !!$('.q-card.def', s); }
  function feedback(ok, el, card) {
    if (ok) {
      ses.ok++; ses.combo++;
      if (window.Snd) Snd.ok(ses.combo);
      FX.float(el, ses.combo >= 3 ? PRAISE[Math.min(PRAISE.length - 1, ses.combo - 2)] : '○', 'ok');
      FX.burst(el, null, 14);
    } else {
      ses.ng++; ses.combo = 0;
      if (window.Snd) Snd.ng();
      FX.shake(card);
    }
  }
  /* 答えのあとの「つぎへ」（まちがえたときは読む時間をとる） */
  function after(s, html, cb, auto) {
    var box = $('.after', s);
    box.innerHTML = (html || '') + '<button class="next">つぎへ ▶</button>';
    tw(box, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 });
    /* 説明が画面の下に隠れていたら見える所までスクロール */
    var r = box.getBoundingClientRect();
    if (r.bottom > innerHeight) window.scrollBy({ top: Math.min(r.top - 70, r.bottom - innerHeight + 16), behavior: 'smooth' });
    var gone = false;
    function nx() { if (gone) return; gone = true; cb(); }
    $('.next', box).addEventListener('click', nx);
    if (auto) setTimeout(nx, auto);
  }
  /* 同じつづりで意味が別の語（planta＝植物／工場）。はずれの選択肢に入れず、カードに「意味がいくつかある語」と出す */
  var SPELL = {}; D.words.forEach(function (w) { var k = String(w.w).toLowerCase(); SPELL[k] = (SPELL[k] || 0) + 1; });
  function sameSpell(a, b) { return String(a.w).toLowerCase() === String(b.w).toLowerCase(); }
  /* 説明欄：同じつづりのほかの意味（答えたあと・図鑑で。問題に答える前には出さない） */
  function otherSensesHtml(w) {
    var os = D.words.filter(function (x) { return x !== w && sameSpell(x, w); });
    if (!os.length) return '';
    return '<p class="memo">📌 ほかの意味：' + os.map(function (x) {
      return '<b>' + esc(x.ja) + '</b>' + (x.ref ? '（' + esc(x.ref) + '）' : '') + (V.card(x.id) ? '' : '<small class="muted">（まだ出会っていない）</small>');
    }).join('、') + '</p>';
  }
  /* 答えのあとだけ：CHARLA の語の訳から外したスペイン語のかっこ書き（core.js の w.jx） */
  function jxHtml(w) { return w && w.jx ? '<small class="jx">（' + esc(w.jx) + '）</small>' : ''; }
  function homoHtml(w) { return SPELL[String(w.w).toLowerCase()] > 1 ? '<small class="homo">📌 意味がいくつかある語（そのうちの1つ）</small>' : ''; }
  /* 使い方の型（例 contento de ＋ 動詞の原形） */
  /* 女性形（ingeniero → la ingeniera）も同じ場所に */
  function useHtml(w) {
    return homoHtml(w) + (w.fem ? '<small class="use">女性：la ' + esc(w.fem) + '</small>' : '') + (w.use ? '<small class="use">' + esc(w.use) + '</small>' : '');
  }
  function refHtml(w) {
    if (!(w.dk ? w.bk : D.book)) return '';
    var sec = V.SEC[w.s];
    /* CHARLA から足した語（区間 id が charla-）は、区間名が「💬 …」なので 📗 をつけない */
    var talk = String(w.s).indexOf('charla-') === 0;
    return '<small class="ref">' + (talk ? '' : '📗 ') + esc(sec ? sec.name : w.s) + (w.ref ? '・' + esc(w.ref) : '') + '</small>';
  }
  function memoHtml(w, edit, wordSay) {   /* wordSay：例文の 🔊 を、その語だけにする（文の読み上げは精度が低いので、文で使う練習では全文を読まない） */
    return '<div class="exp-box"><div class="ex">' + exHtml(w.ex[0]) + ' ' + sayBtn(wordSay && hasCloze(w) ? formOf(w) : w.ex[0]) + '</div><small>' + esc(w.ex[1]) + '</small>' + noteHtml(w, edit) +
      (w.def ? '<p class="memo">📖 <span class="q-def">' + glossify(w.def) + '</span> ' + sayBtn(w.def, 'inl') + (w.defJa ? '<span class="def-ja">訳：' + esc(w.defJa) + '</span>' : '') + '</p>' : '') +
      (w.memo ? '<p class="memo">💡 ' + esc(w.memo) + '</p>' : '') + otherSensesHtml(w) + verbHtml(w) + (CU ? famHtml(w) : '') + '</div>';
  }
  /* 動詞：活用のくせと、大事な3つの形（現在 yo・点過去 yo・過去分詞） */
  function verbHtml(w) {
    if (w.pos !== 'v' || !window.Conj || !CU) return '';
    return '<p class="memo">🔁 ' + esc(Conj.kind(w.w)) + '：' + esc(Conj.form(w.w, 'pres', 0)) + '（現在）・' + esc(Conj.form(w.w, 'pret', 0)) + '（点過去）・' + esc(Conj.form(w.w, 'perf', 0).replace(/^(me |)he /, '')) + '（過去分詞）</p>';
  }

  /* ---- 捕獲の演出：カードが図鑑（右上）へ飛ぶ ---- */
  function captureFx(w, from, known, quiet) {
    var r = V.capture(w.id, known);
    ses.caught.push(w.id); ses.exp += r.exp;
    if (quiet) { $('#pDex').textContent = V.caughtCount(); return; }   /* このあと「身に付いた瞬間」を見せるときは、ここでは飛ばさない */
    if (window.Snd) Snd.capture();
    var src = from || $('#stage');
    var fly = document.createElement('div');
    fly.className = 'fly-card' + gcls(w) + ' r-bronze';
    fly.innerHTML = cs(w, { mood: 'happy' }) + headHtml(w);
    var a = src.getBoundingClientRect(), b = $('#pDexBox').getBoundingClientRect();
    fly.style.left = (a.left + a.width / 2) + 'px'; fly.style.top = (a.top + a.height / 2) + 'px';
    document.body.appendChild(fly);
    FX.burst(src, null, 22);
    FX.float(src, T.cap, 'cap');
    var end = function () { fly.remove(); $('#pDex').textContent = V.caughtCount(); tw($('#pDexBox'), { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }); };
    if (!G) return end();
    G.timeline({ onComplete: end })
      .fromTo(fly, { xPercent: -50, yPercent: -50, scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.3, ease: 'back.out(2)' })
      .to(fly, { left: b.left + b.width / 2, top: b.top + b.height / 2, scale: 0.2, rotate: 20, duration: 0.55, ease: 'power2.in', delay: 0.25 });
  }
  function levelFx(w, up, auto) {
    ses.ups.push(w.id);
    if (!auto) Speech.hold(350 + (up >= 3 ? 1800 : 1250));   /* 読み上げは、ファンファーレの決めが鳴り終わってから。auto：1.5秒で次へ進む所は、読み上げが消えるので待たせない */
    setTimeout(function () {
      if (window.Snd) Snd.levelUp(up);
      FX.slam(pick(T.evo), w.w + ' と ' + V.RANKS[up].rel + 'に！（' + V.RANKS[up].name + '）');
      FX.rain(up >= 3 ? 'petal' : null);
    }, 350);
  }

  /* =========================================================
   * 👀 顔見知りチェック
   * ========================================================= */
  function blockFace(b, next) {
    var list = shuffle(V.faceList()).slice(0, b.n), i = 0;
    function one() {
      var w = list[i++]; if (!w) return next();
      var tag = '<span class="qtag">👀 ' + i + ' / ' + list.length + '</span>';
      var right = w.ja, opts = shuffle([right].concat(others(w, 3, 'ja')));
      var s = stage('<div class="q">' + trackHtml(w, 0.05, 'wow') + '<div class="q-card' + gcls(w) + '">' + tag + '<div class="q-word">' + headHtml(w) + '</div>' + sayBtn(V.head(w)) + '</div>' +
        '<p class="q-ask">知ってる？ 意味は？</p>' + choiceHtml(opts.map(esc)) + '<button class="dunno">🤔 わからない（出会いで覚える）</button><div class="after"></div></div>');
      setTimeout(function () { Speech.say(V.head(w)); }, 250);
      var answered = false, ri = opts.indexOf(right);
      function settle(ok, el) {
        if (answered) return; answered = true;
        $$('.ch, .dunno', s).forEach(function (x) { x.disabled = true; if (x.classList.contains('ch') && +x.dataset.i === ri) x.classList.add('right'); });
        if (ok) { feedback(true, el, $('.q-card', s)); moveTrack(s, w, REL_C[0], 'happy', T.hi); captureFx(w, $('.q-card', s), true); setTimeout(one, 1300); }
        else {
          if (el.classList.contains('ch')) { el.classList.add('wrong'); feedback(false, el, $('.q-card', s)); } else ses.combo = 0;
          V.toMeet(w.id); moveTrack(s, w, 0.02, 'meh');
          after(s, '<p class="note">「' + esc(w.ja) + '」。この単語は🌱出会いで、ゆっくり覚えよう。</p>', one);
        }
      }
      $$('.ch', s).forEach(function (x) { x.addEventListener('click', function () { settle(+x.dataset.i === ri, x); }); });
      $('.dunno', s).addEventListener('click', function (e) { settle(false, e.currentTarget); });
    }
    one();
  }

  /* =========================================================
   * 🌱 出会い：予想 → 説明 → 見分ける → 捕獲
   * ========================================================= */
  var CLUE = { def: '📖 英英辞典では', cog: '🔗 英語と似ている', trap: '⚠️ 英語と似ているけど…', parts: '🧩 部品に分けると', ctx: '🎬 こんな場面' };
  function blockMeet(b, next) {
    var words = V.meetList().slice(0, b.n), k = 0;
    function meetOne() {
      var w = words[k++];
      if (!w) return discern();
      var c = w.clue || { t: 'ctx', text: '' };
      var opts = [w.ja];
      if (c.lure) opts.push(c.lure);
      opts = shuffle(opts.concat(others(w, 3 - opts.length, 'ja').filter(function (x) { return x !== c.lure; }).slice(0, 3 - opts.length)));
      var s = stage('<div class="q meet">' + trackHtml(w, 0.04, 'wow') + '<div class="q-card big' + gcls(w) + '"><span class="qtag">🌱 出会い ' + k + ' / ' + words.length + '</span>' +
        '<div class="q-word">' + headHtml(w) + '</div>' + useHtml(w) + sayBtn(V.head(w)) + '<small class="pos">' + POS[w.pos] + (w.pos === 'n' && w.g ? (w.g === 'f' ? '・女性' : w.g === 'mf' ? '・男女同形' : w.fem ? '・男性（女性形あり）' : '・男性') : '') + '</small>' + refHtml(w) + '</div>' +
        '<div class="clue"><b>' + CLUE[c.t] + '</b>' + (c.t === 'def' ? '<p class="q-def">' + glossify(w.def || '') + ' ' + sayBtn(w.def || '', 'inl') + '</p>' : '<p>' + esc(c.text) + '</p>') + (c.t === 'ctx' ? '<div class="ex">' + exHtml(w.ex[0]) + '</div>' : '') + '</div>' +
        '<p class="q-ask">🤔 どんな意味だと思う？<small>（予想なので、まちがえても大丈夫）</small></p>' + choiceHtml(opts.map(esc)) + '<div class="after"></div></div>');
      setTimeout(function () { Speech.say(V.head(w)); }, 300);
      var done = false, ri = opts.indexOf(w.ja);
      $$('.ch', s).forEach(function (x) {
        x.addEventListener('click', function () {
          if (done) return; done = true;
          var ok = +x.dataset.i === ri;
          $$('.ch', s).forEach(function (y) { y.disabled = true; if (+y.dataset.i === ri) y.classList.add('right'); });
          if (!ok) x.classList.add('miss');
          if (window.Snd) (ok ? Snd.ok(0) : Snd.flip());
          if (ok) FX.burst(x, 'petal', 16);
          moveTrack(s, w, 0.11, 'happy', ok ? T.yes : '');
          var head = ok ? '🎯 予想的中！' : c.t === 'trap' && opts[+x.dataset.i] === c.lure ? '😆 ひっかかった！ 英語とはちがう意味' : '💡 正解は…';
          after(s, '<p class="reveal-h">' + head + '</p><div class="meaning' + gcls(w) + '">' + headHtml(w) + ' ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + useHtml(w) + '</div>' + memoHtml(w), meetOne);
          if (ses.met.indexOf(w.id) < 0) ses.met.push(w.id);
        });
      });
    }
    /* 見分ける：1語につき2問（意味を選ぶ・スペイン語を選ぶ）。まちがえたら後ろへ */
    function discern() {
      if (!words.length) return next();
      var need = {}, q = [];
      var close = {};
      words.forEach(function (w) { need[w.id] = 2; close[w.id] = 0.11; q.push([w, Speech.ok() && Math.random() < 0.5 ? 'listen' : 'es2ja']); });
      q = shuffle(q).concat(shuffle(words.map(function (w) { return [w, w.def && Math.random() < 0.5 ? 'def2w' : 'ja2es']; })));
      var total = q.length, n = 0;
      function one() {
        var it = q.shift(); if (!it) return next();
        n++;
        ask(it[0], it[1], { tag: '<span class="qtag">🌱 見分ける ' + Math.min(n, total) + ' / ' + total + '</span>', track: trackHtml(it[0], close[it[0].id], 'happy') }, function (ok, s) {
          var w = it[0];
          if (ok) {
            need[w.id]--;
            close[w.id] = need[w.id] <= 0 ? REL_C[0] : close[w.id] + 0.07;
            var hold = holdOf(s);
            if (need[w.id] <= 0) {
              moveTrack(s, w, close[w.id], 'happy', '出会った！'); captureFx(w, $('.q-card', s), false, true);
              setTimeout(function () { if (!ses.ended) bondMoment({ w: w, kind: 'meet', next: (V.memory(w.id) || {}).next }, one); }, 650);
            }
            else { moveTrack(s, w, close[w.id], 'happy'); if (hold) after(s, '', one); else setTimeout(one, 900); }
          } else { close[w.id] = Math.max(0.04, close[w.id] - 0.04); moveTrack(s, w, close[w.id], 'meh'); q.push(it); total++; after(s, s._mix || '<div class="meaning' + gcls(w) + '">' + headHtml(w) + ' ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + '</div>', one); }
        });
      }
      stage('<div class="interlude"><p class="big-t">🌱 ' + words.length + '語と出会った！</p><p>見分けられたら「出会った」の距離まで近づいて、図鑑に入るよ。<br>もっと近づく（顔なじみ・仲間）のは、日を空けて思い出せたとき</p><button class="next go">見分ける ▶</button></div>');
      $('#stage .go').addEventListener('click', one);
    }
    meetOne();
  }

  /* =========================================================
   * ⚔ 野生戦・🚑 救出
   * ========================================================= */
  function typesFor(w) {
    var c = V.card(w.id), lv = c ? c.lv : 0, easy = S.settings.mood === 'easy', t = ['es2ja'];
    var lt = V.lastMiss(w.id);
    if (lt) return hotType(w, lt, lv, easy);   /* 🌶 手ごわい子は、前回まちがえた問い方とちがう種類で出す */
    if (Speech.ok()) t.push('listen');
    if (easy) return pick(t);
    if (lv >= 1) t.push('ja2es');
    if (lv >= 1 && w.def) t.push('def2w');
    if (lv >= 2 && !/\s/.test(w.w)) t.push('spell');
    /* 単語 → 英英の説明（定義が選択肢）は、高校生には難しすぎるので出さない（2026-10-09）。英英は「説明 → 単語」で使う */   /* 2語以上の表現（contento de）はつづりの組み立てに出さない */
    /* 文のなかで使う練習（応用）：仲間から。つづり・穴埋め・つづって完成は、下で片寄らないように選ぶ。「ゆるく」の気分では出さない（上で返している） */
    if (lv >= 2 && hasCloze(w)) t.push('cloze');
    if (lv >= 2 && exOk(w)) t.push('exspell');
    if (w.pos === 'v' && CU && learned(w).length && Math.random() < 0.25) return 'form';   /* 活用した形 → 意味（意味の復習。変化は問わない） */
    /* 半分は、いまのレベルの難しい問い方。難しい問い方が3つ以上あるとき（仲間から：つづり・穴埋め・つづって完成）は、その中から選ぶ。
       「つづって完成」ばかりになるとテンポが落ちるので、1つに片寄らせない（2026-11-12 実測：11問中6問がつづって完成だった） */
    var hard = t.length >= 5 ? t.slice(-3) : [t[t.length - 1]];
    return Math.random() < 0.5 ? pick(hard) : pick(t);
  }
  function hotType(w, lt, lv, easy) {
    var p = ['es2ja', 'ja2es'];
    if (Speech.ok()) p.push('listen');
    if (!easy) {
      if (w.def) p.push('def2w');
      if (hasCloze(w)) p.push('cloze');
      if (exOk(w)) p.push('exspell');
      if (lv >= 1 && !/\s/.test(w.w)) p.push('spell');
      if (w.pos === 'v' && CU && learned(w).length) p.push('form');
    }
    var q = p.filter(function (x) { return x !== lt; });
    return pick(q.length ? q : p);
  }
  /* mode：'care'（なつかせる）／'retry'（さっき にげた子に、もう一度）／なし（野生戦・救出）
   *  cb(false)＝思い出せなかった（runFights が、ブロックの最後にもう一度出す）
   *  ✨ きらきらの子：野生戦でときどき現れる。思い出せたら長持ち＋15%（ボスに勝ったときと同じおまけ）。まちがえても何も失わない */
  var SHINY = 0.08;
  function fight(w, tagText, cb, mode) {
    var care = mode === 'care', retry = mode === 'retry', exm = mode === 'ex', st0 = V.state(w.id), wasWild = st0 === 'wild';
    var home = !care && !retry && !exm && V.home(w.id);   /* 🎓 里帰り */
    var shiny = !care && !retry && !exm && !V.grad(w.id) && Math.random() < SHINY;
    var hot0 = V.hot(w.id);
    var badge = (retry ? '🔁 もう一度' : exm ? '📝 文で使う' : home ? '🎓 里帰り' : shiny ? '✨ きらきら' : care ? '⏳ もうすぐしおれる' : wasWild ? '🍂 野生に戻りかけ' : '🥀 しおれかけ') + (hot0 ? ' 🌶' : '');
    var tag = '<span class="qtag">' + tagText + '</span><span class="wild-badge">' + badge + '</span>';
    var c0 = nowClose(w.id), m0 = Chara.moodOf(st0), mem0 = V.memory(w.id);
    stage('<div class="appear"><p>' + (retry ? 'さっき にげた' : exm ? '例文の中の' : home ? '卒業した' : care ? 'もうすぐしおれそうな' : wasWild ? '野生に戻りかけの' : 'しおれかけの') + '</p><div class="ap-bud' + (shiny ? ' shiny' : '') + '">' + cs(w, { mood: home ? 'happy' : m0 }) + '</div><p>' + (retry ? 'を 追いかけよう' : exm ? 'を 使ってみよう' : home ? 'が 里帰りしてきた！' : care ? 'に 会いに行こう' : 'が 遠くに いる！') + '</p>' +
      (shiny ? '<p class="ap-shiny">✨ きらきらの子だ！ 思い出せたら 長持ち＋15%</p>' : '') + '</div>');
    if (window.Snd) Snd.appear();
    setTimeout(function () {
      var ty = exTypes && exTypes[w.id] || typesFor(w);
      ask(w, ty, { tag: tag, track: trackHtml(w, c0, m0) }, function (ok, s) {
        var r = V.answer(w.id, ok, ty);
        if (!ok) ses.miss[w.id] = (ses.miss[w.id] || 0) + 1;
        if (hot0 || r.hotNew) ses.hotSeen[w.id] = 1;
        if (ok && (r.back || r.relearn || ses.rescueId === w.id)) ses.saved[w.id] = 1;
        if (r.hotGrad) ses.hotGrad++;
        if (ok) moveTrack(s, w, Chara.closeness(V.card(w.id).lv, 1), 'happy', r.relearn ? '取り返した！' : r.home ? 'また来るね！' : r.back ? 'おかえり！' : r.up ? V.RANKS[r.up].rel + 'に！' : T.hi);
        else moveTrack(s, w, Math.max(0.03, c0 - 0.12), 'sleep', '…');
        if (ok) {
          ses.exp += r.exp;
          FX.float($('.q-card', s), '+' + r.exp + ' EXP', 'exp');
          if (shiny) { V.bonus(w.id, 1.15); ses.shiny++; }
          if (r.relearn) ses.fixed++;
          var mem1 = V.memory(w.id);
          if (r.back) { ses.backs++; ses.backIds.push(w.id); }
          if (r.grad) ses.grads.push(w.id);
          if (r.up) levelFx(w, r.up);
          var moment = r.back && !r.grad ? 'back' : null;   /* 🎓 卒業の場面は、途中に出さず結果の前にまとめる（finish の gradScene） */
          var line = r.relearn ? '<p class="mem-line">🔁 取り返した。次に会うのは <b>' + daysText(Math.max(0, mem1.next)) + '後</b>（早めにもう一度会って、固める）</p>' : memLine(mem0, mem1);
          var go = function () { after(s, quirkLine(w) + gaugeHtml(w) + (shiny ? '<p class="mem-line shiny">✨ きらきらボーナス：長持ち ＋15%</p>' : '') + line, cb, r.up || holdOf(s) ? 0 : shiny || r.relearn ? 2400 : 1600); };
          /* 野生から取り戻したときは「身に付いた瞬間」を見せてから（その前に ✕ でやめていたら、結果の上に重ねない） */
          if (moment) setTimeout(function () { if (!ses.ended) bondMoment({ w: w, kind: moment, prev: mem0 && mem0.s * 0.415, next: mem1 && mem1.next }, go); }, 700);
          else go();
        } else {
          /* まちがえたその場で、とりちがえた相手と、覚え方（例文・💡）をもう一度見せる（読むだけにしない：このあと、もう一度出す） */
          missAfter(s, w, r, '<p class="note">' + (retry ? 'また今度。次の野生戦で、もう一度会える' : 'にげられた… このあと、もう一度追いかけよう') + '</p>', function () { cb(false); });
        }
      });
    }, 900);
  }
  /* まちがえたときの答え合わせ：とりちがえた相手（なければ意味）・例文・✍ 自分のメモ・💡 メモ。3回目のまちがい（手ごわい子になった瞬間）だけ、覚え方を書く欄を足す */
  function missAfter(s, w, r, extra, cb) {
    after(s, (s._mix || '<div class="meaning' + gcls(w) + '">' + headHtml(w) + ' ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + '</div>') + memoHtml(w, false, s._exq) + (r.hotNew ? hotBoxHtml(w) : '') + (extra || ''), cb);
    if (r.hotNew) { ses.hotNew++; bindHot(s, w); }
  }
  /* しおれた子と順に会い、思い出せなかった子には、ブロックの最後にもう一度会う（1回だけ）。
   *  答えを見て終わりにしない：少し間をおいて自分で思い出す。ここでの正解は「覚え直し」（強さは伸ばさない。core.js） */
  function fightAny(id, tg, cb, mode) { if (V.isCj(id)) fightCj(id, tg, cb, mode); else fight(V.word(id), tg, cb, mode); }
  function runFights(ids, label, mode, done) {
    var i = 0, missed = [];
    (function one() {
      var id = ids[i++];
      if (!id) return missed.length ? again() : done();
      fightAny(id, label(i, ids.length), function (ok) { if (ok === false) missed.push(id); one(); }, mode);
    })();
    function again() {
      var s = stage('<div class="interlude"><p class="big-t">🔁 にげた子に、もう一度</p><p>さっき思い出せなかった ' + missed.length + '体。<br>答えを見たばかりの今、自分で思い出すと残りやすい</p><button class="next go">追いかける ▶</button></div>');
      $('.go', s).addEventListener('click', function () {
        var j = 0;
        (function one2() { var id = missed[j++]; if (!id) return done(); fightAny(id, '🔁 ' + j + ' / ' + missed.length, function () { one2(); }, 'retry'); })();
      });
    }
  }
  /* くせのある動詞：意味を思い出せたあとに、くせの出る形を1行だけ（pensar → pienso）。どの型の動詞かを忘れないように。問題は増やさない */
  function quirkLine(w) {
    if (w.pos !== 'v' || !CU || !/(ar|er|ir|ír)(se)?$/.test(w.w) || /\s/.test(w.w)) return '';
    var f = '', only3 = !V.cjId(w.id, 'pres'), ty = function (t) { return Conj.type(w.w, t); }, has = function (t) { var k = ty(t); return k && !Conj.typeRegular(k); };
    if (has('pres')) f = Conj.form(w.w, 'pres', only3 ? 2 : 0);   /* doler → duele */
    else if (has('pret') && ty('pret') !== 'car') f = Conj.form(w.w, 'pret', 2) + '（点過去）';
    else if (has('perf')) f = Conj.part(w.w) + '（過去分詞）';
    else if (has('pret') && !only3) f = Conj.form(w.w, 'pret', 0) + '（点過去）';
    return f ? '<p class="mem-line">🔁 ' + esc(w.w) + ' → <b>' + esc(f) + '</b></p>' : '';
  }
  /* 記憶がどれだけ長持ちになったか（しおれるまでの日数：前 → いま） */
  function memLine(m0, m1) {
    if (!m1) return '';
    if (m1.grad) return '<p class="mem-line">🎓 卒業：ときどき顔を見せに来る（あそび場と、野生戦に1体ずつ。数か月に一度は里帰り）</p>';
    if (!m0) return '<p class="mem-line">🌱 次にしおれるまで：<b>' + daysText(Math.max(0, m1.next)) + '</b></p>';
    return '<p class="mem-line">🌱 長持ち：' + daysText(m0.s * 0.415) + ' → <b>' + daysText(m1.next) + '</b></p>';
  }
  function gaugeHtml(w) {
    var c = V.card(w.id), nx = V.toNext(w.id);
    return '<div class="gauge"><span class="rk r-' + V.RANKS[c.lv].id + '">' + V.RANKS[c.lv].name + '・' + V.RANKS[c.lv].rel + '</span>' +
      (nx ? '<div class="gbar"><i style="width:' + Math.min(100, Math.round(nx.now / nx.need * 100)) + '%"></i></div><small>進化まで ' + Math.max(0, nx.need - nx.now) + ' EXP</small>' : '<small>最高ランク！</small>') + '</div>';
  }
  function blockWild(b, next) {
    var list = wildQueue().slice(0, b.n || chunkSize());
    /* 🎓 卒業した子を1体だけ、途中にまぜる（前に会ってから1週間以上の子。思い出せても記憶の計算は変えない。core.js の PEEK） */
    var gp = list.length >= 4 && V.peekList().filter(function (id) { return list.indexOf(id) < 0; })[0];
    if (gp) list.splice(1 + Math.floor(Math.random() * (list.length - 1)), 0, gp);
    runFights(list, function (i, n) { return '⚔ ' + i + ' / ' + n; }, null, function () { S.day.chunks = (S.day.chunks || 0) + 1; ses.chunk = true; V.save(); next(); });
  }
  /* =========================================================
   * ひと区切り（2026-10-11）
   *  しおれた子が何体いても、見せるのは「ひと区切り」（12体・約5分。英英など読む問題もあるので1体25秒くらい）だけ。残りの総数は出さない。
   *  順番は、覚えたばかり・忘れかけの子が先。記憶の強い子（長持ち2週間以上）は少し待っても忘れにくいので後ろ（お昼寝中）。
   *  ひと区切り終わったら「今日はここまでで大丈夫」。続けたいときは「もうひと区切り」（上限ではない）。
   *  1週間以上あいたら、最初のひと区切りは半分の6体（おかえり）
   * ========================================================= */
  var CHUNK = 12, SEC_PER = 25;   /* ひと区切り＝12体・約5分（2026-10-11 ユーザーと決定。スペイン語・英語とも） */
  function chunkSize() { return V.awayDays >= 7 && !(S.day.chunks > 0) ? Math.round(CHUNK / 2) : CHUNK; }
  function chunkMin(n) { return Math.max(1, Math.round(n * SEC_PER / 60)); }
  /* 変化（型のカード）は、単語3つに1つまで＝全体の4分の1（2026-12-14。前は半分）。単語が足りないときも、変化だけで埋めない（2枚まで）。残りは次のひと区切りへ */
  function cjCap(nWords) { return Math.max(2, Math.ceil(nWords / 3)); }
  function mixCj(ws, cs) {
    var out = [], j = 0; cs = cs.slice(0, cjCap(ws.length));
    ws.forEach(function (id, i) { out.push(id); if (i % 3 === 2 && j < cs.length) out.push(cs[j++]); });
    return out.concat(cs.slice(j));
  }
  function wildQueue() {
    var q = wildAll().map(function (id) { var m = V.memory(id); return { id: id, r: V.condition(id), strong: m && m.s >= 14 }; })
      .sort(function (a, b) { return (a.strong - b.strong) || (a.r - b.r); })
      .map(function (x) { return x.id; });
    return mixCj(q.filter(function (id) { return !V.isCj(id); }), q.filter(V.isCj));
  }
  var chunkSet = {};
  function refreshChunk() { chunkSet = {}; wildQueue().slice(0, chunkSize()).forEach(function (id) { chunkSet[id] = 1; }); }
  /* 画面に出す状態：ひと区切りに入っていない、しおれた子は「お昼寝中」（🥀 を付けない） */
  function shownState(id) { var st = V.state(id); return st !== 'fresh' && !chunkSet[id] ? 'nap' : st; }
  function moodOfShown(st) { return st === 'nap' ? 'nap' : Chara.moodOf(st); }   /* お昼寝中：色はそのまま、すやすや */
  /* 単語と活用のしおれたカードを、コンディションの低い順に */
  function wildAll() {
    var ws = V.wildList().map(function (w) { return w.id; });
    return ws.concat(V.cjWildList().slice(0, cjCap(ws.length)))
      .sort(function (a, b) { return V.condition(a) - V.condition(b); });
  }
  /* =========================================================
   * 📝 文で使う（応用）：集めた語（顔なじみ以上・例文あり・卒業前）から6問。もうすぐしおれる子・しおれた子・手ごわい子が先。
   *  4択の穴埋め（cloze）とつづって完成（exspell）を交互に。思い出せなかった子は、ブロックの最後にもう一度（runFights）。答えはふだんの復習と同じに数える
   * ========================================================= */
  var exTypes = null;
  function exCands() {
    var r = S.settings.range, soon = {}, wild = {};
    careAll().forEach(function (id) { soon[id] = 1; }); wildAll().forEach(function (id) { wild[id] = 1; });
    return Object.keys(S.cards).map(function (id) { return V.isCj(id) ? null : V.word(id); }).filter(function (w) {
      var c = w && V.card(w.id);
      return c && c.lv >= 1 && !c.grad && hasCloze(w) && (!r || !r.length || r.indexOf(w.s) >= 0);
    }).map(function (w) { return { id: w.id, p: V.hot(w.id) || soon[w.id] || wild[w.id] ? 0 : 1, r: V.condition(w.id) + Math.random() * 0.02 }; })
      .sort(function (a, b) { return (a.p - b.p) || (a.r - b.r); }).map(function (x) { return x.id; });
  }
  function exReady() { return exCands().length >= 3; }
  function blockEx(b, next) {
    var ids = (b.ids || exCands()).slice(0, b.n || 6);
    exTypes = {}; ids.forEach(function (id, i) { exTypes[id] = i % 2 === 1 && exOk(V.word(id)) ? 'exspell' : 'cloze'; });
    runFights(ids, function (i, n) { return '📝 ' + i + ' / ' + n; }, 'ex', function () { exTypes = null; next(); });
  }
  function blockRescue(b, next) { ses.rescueId = b.id; runFights([b.id], function () { return '🚑 救出'; }, null, next); }

  /* =========================================================
   * 🔁 活用（動詞の形）
   *  ユニット＝1つのくせ。はじめは「お手本の表 → 予想 → 説明」、それから練習
   *  練習の問い方：組み立てる（語幹＋語尾）／形をえらぶ／誰の形？／文の手がかりから時制をえらぶ
   *  型×時制ごとにカード（cj:@型:時制。型は Conj.type）。出すたびに動詞を入れかえる。2回正解で覚えた（ブロンズ）。
   *  動詞に出会っても、変化の練習は増えない（2026-12-14 依頼者「動詞と出会うたびにすべての変化が練習対象になるのは数のバランスが悪すぎる」）
   * ========================================================= */
  var CU = (!D.lang || D.lang === 'es') && window.Conj ? window.VOCAB_CONJ || null : null, TN = window.Conj ? Conj.TENSES : {};
  /* お手本・予想の動詞（デッキになければ、活用レッスンの辞書 lex から） */
  function mw(id) { return V.word(id) || { id: 'lex-' + id, w: id, ja: (CU && CU.lex && CU.lex[id]) || '', pos: 'v', i: 0 }; }
  var PRON_SHOW = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'];
  function pronOf(p, t) { return t === 'imp' ? (p === 1 ? 'tú' : 'usted') : PRON_SHOW[p]; }
  function pjOf(p, t) { return t === 'imp' ? (p === 1 ? '君に' : 'あなたに') : Conj.PRON_JA[p]; }
  function personsOf(w, t) { return [0, 1, 2, 3, 4, 5].filter(function (p) { return Conj.form(w.w, t, p); }); }
  function typeLabel(id) { var a = id.split(':'); return Conj.typeName(a[1].slice(1), a[2]); }
  /* 型の見本の動詞：お手本に使う（出会った動詞の先頭） */
  function repVerb(id) { return V.cjPool(id)[0] || V.cj(id).verb; }
  function tBadge(t) { var L = CU.look[t]; return '<span class="tbadge" style="--tc:' + L.color + '">' + L.ico + ' ' + TN[t].name + '</span>'; }
  function unitOf(id) { return CU.units.filter(function (u) { return u.id === id; })[0]; }
  /* 型の、教えるユニット（ie の仲間は、再帰動詞でも「語幹が変わる」で教える） */
  function unitOfType(id) {
    var a = id.split(':'), w = repVerb(id);
    return a[1] === '@se' ? 'refl' : unitFor({ w: Conj.parse(w.w).base }, a[2]);
  }
  /* 並び：規則どおりの型 → くせの型（出会った動詞の多い順） */
  function typeSort(a, b) {
    var ra = Conj.typeRegular(a.split(':')[1].slice(1)), rb = Conj.typeRegular(b.split(':')[1].slice(1));
    return (rb - ra) || TSTEPS.indexOf(a.split(':')[2]) - TSTEPS.indexOf(b.split(':')[2]) || V.cjPool(b).length - V.cjPool(a).length;
  }
  function unitCards(u) { return V.cjTypes().filter(function (id) { return (u.tenses || [u.tense]).indexOf(id.split(':')[2]) >= 0 && unitOfType(id) === u.id; }).sort(typeSort); }
  function unitDone(u) { var c = unitCards(u); return { got: c.filter(function (id) { return V.card(id); }).length, total: c.length }; }
  function nextUnit() { return CU.units.filter(function (u) { var d = unitDone(u); return d.got < d.total; })[0] || CU.units[0]; }

  /* 語幹｜語尾 に分ける（組み立て問題と、表の色分けに使う）。分けられない形は null */
  function endingsFor(v, t, p) {
    var E = Conj.END, c = v.cls;
    if (t === 'fut') return Conj.FUT;
    if (t === 'cond') return Conj.COND;
    if (t === 'imp') return p === 1 ? E.pres[c] : E.subj[c];
    if (t === 'pret' && v.x.pretS) return Conj.STRONG.concat(['eron']);
    return E[t] ? E[t][c] : [];
  }
  function splitForm(inf, t, p) {
    var f = Conj.form(inf, t, p); if (!f) return null;
    var v = Conj.parse(inf), pre = '';
    if (t === 'perf') { var a = f.split(' '); if (v.refl) pre = a.shift() + ' '; return { pre: pre, a: a[0], b: a[1], perf: true, full: f }; }
    if (t === 'imp' && v.refl) return null;
    if (v.refl) { pre = f.split(' ')[0] + ' '; f = f.slice(pre.length); }
    var x = v.x;
    if ((t === 'pres' && x.pres) || (t === 'pret' && x.pret) || (t === 'impf' && x.impf) || (t === 'subj' && x.subj)) return null;
    if (t === 'imp' && (p === 1 ? x.tu : x.subj)) return null;
    if (t === 'pres' && p === 0 && x.yo) return null;
    if (t === 'pret' && x.pretS === 'hic' && p === 2) return null;
    var best = '';
    endingsFor(v, t, p).forEach(function (e) { if (e.length > best.length && f.length > e.length && f.slice(-e.length) === e) best = e; });
    if (!best) return null;
    return { pre: pre, a: f.slice(0, -best.length), b: best, full: pre + f };
  }
  /* 活用表（その人称を強調。語幹と語尾を色分け） */
  function conjTable(inf, t, hi) {
    var ps = t === 'imp' ? [1, 2] : [0, 1, 2, 3, 4, 5];
    return '<table class="ctab">' + ps.map(function (p) {
      var f = Conj.form(inf, t, p); if (!f) return '';
      var sp = splitForm(inf, t, p), cell;
      if (sp && sp.perf) cell = esc(sp.pre) + '<span class="c-aux">' + esc(sp.a) + '</span> <span class="c-st">' + esc(sp.b) + '</span>';
      else if (sp) cell = (sp.pre ? '<span class="c-pre">' + esc(sp.pre) + '</span>' : '') + '<span class="c-st">' + stemDiff(sp.a, Conj.parse(inf), t) + '</span><span class="c-end">' + esc(sp.b) + '</span>';
      else cell = '<span class="c-irr">' + esc(f) + '</span>';
      return '<tr' + (p === hi ? ' class="hi"' : '') + '><th>' + pronOf(p, t) + '</th><td>' + cell + '</td><td class="c-say">' + sayBtn(f) + '</td></tr>';
    }).join('') + '</table>';
  }
  /* 語幹の、原形から変わった所に印（pens → pi<u>e</u>ns） */
  function stemDiff(stem, v, t) {
    var base = t === 'fut' || t === 'cond' ? v.base : v.stem;
    if (stem === base) return esc(stem);
    var i = 0; while (i < stem.length && i < base.length && stem[i] === base[i]) i++;
    var j = 0; while (j < stem.length - i && j < base.length - i && stem[stem.length - 1 - j] === base[base.length - 1 - j]) j++;
    return esc(stem.slice(0, i)) + '<u class="c-chg">' + esc(stem.slice(i, stem.length - j)) + '</u>' + esc(stem.slice(stem.length - j));
  }
  function cjCard(w, t, p, tag) {
    return '<div class="q-card cj">' + (tag || '') + '<div class="cj-top">' + tBadge(t) + '</div>' +
      '<div class="cj-verb"><b>' + esc(w.w) + '</b><small>' + esc(w.ja) + '</small></div>' +
      '<div class="pchip">' + pronOf(p, t) + '<small>' + pjOf(p, t) + '</small></div></div>';
  }
  function uniq(a) { var o = []; a.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; }

  /* ---- 活用の1問。type: build | pick | which | cue。done(ok, s) ---- */
  function askConj(it, type, opt, done) {
    var w = it.w, t = it.t, p = it.p, right = Conj.form(w.w, t, p), tag = opt.tag || '';
    VUI.cur = { w: w.w, t: t, p: p, right: right };   /* 自動テスト用 */
    var sp = splitForm(w.w, t, p);
    if (type === 'build' && !sp) type = 'pick';
    if (type === 'which') {
      var same = personsOf(w, t).filter(function (q) { return Conj.form(w.w, t, q) === right; });
      if (same.length > 1 || personsOf(w, t).length < 3) type = 'pick';
    }
    var html, list, ri, isRight;
    if (type === 'build') return askBuild(it, sp, opt, done);
    if (type === 'pick') {
      var ds = [Conj.regularForm(w.w, t, p)].concat(shuffle(personsOf(w, t).map(function (q) { return Conj.form(w.w, t, q); })),
        shuffle(['pres', 'pret', 'subj', 'fut'].filter(function (x) { return x !== t; }).map(function (x) { return Conj.form(w.w, x, p); })));
      list = shuffle([right].concat(uniq(ds).filter(function (x) { return x !== right; }).slice(0, 3)));
      html = cjCard(w, t, p, tag) + '<p class="q-ask">この形は？</p>' + choiceHtml(list.map(esc), 'es');
      isRight = function (i) { return list[i] === right; };
    } else if (type === 'which') {
      var others2 = shuffle(personsOf(w, t).filter(function (q) { return q !== p && Conj.form(w.w, t, q) !== right; })).slice(0, 3);
      var ps = shuffle([p].concat(others2));
      list = ps.map(function (q) { return pronOf(q, t) + '<small>' + pjOf(q, t) + '</small>'; });
      html = '<div class="q-card cj"><div class="cj-top">' + tBadge(t) + '</div><div class="cj-form">' + esc(right) + '</div><small class="pos">' + esc(w.w) + '（' + esc(w.ja) + '）</small>' + sayBtn(right) + '</div><p class="q-ask">誰の形？</p>' + choiceHtml(list);
      isRight = function (i) { return ps[i] === p; };
    } else {
      var cue = pick(CU.cues[t]); if (t === 'subj' && p === 0) cue = ['Ojalá que', '〜だといいな'];
      var cw = '<b class="cue-w">' + esc(cue[0]) + '</b>';   /* 手がかりの言葉を太く（どこを見て時制を決めるか） */
      var sent = t === 'imp' ? cw + ' <span class="blank">？</span>!' : cw + ' (' + pronOf(p, t) + ') <span class="blank">？</span>.';
      var why = CU.cueWhy && CU.cueWhy[t];
      var ts = shuffle(['pres', 'pret', 'impf', 'fut', 'subj', 'perf', 'cond'].filter(function (x) { return x !== t; }));
      list = shuffle([right].concat(uniq(ts.map(function (x) { return Conj.form(w.w, x, p); })).filter(function (x) { return x !== right; }).slice(0, 3)));
      html = '<div class="q-card cj cue"><div class="q-ex">' + sent + '</div><small class="q-exja">' + esc(cue[0].replace(/[¡,]/g, '')) + '＝' + esc(cue[1]) + '　／　' + esc(w.w) + '（' + esc(w.ja) + '）' + (t === 'imp' ? '　／　' + pronOf(p, t) + 'に' : '') + '</small></div>' +
        '<p class="q-ask">？に入る形は？<small>（手がかりの言葉から時制を決める）</small></p>' + choiceHtml(list.map(esc), 'es');
      isRight = function (i) { return list[i] === right; };
    }
    var s = stage('<div class="q">' + (opt.track || '') + html + '<div class="after"></div></div>');
    var answered = false;
    $$('.ch', s).forEach(function (b) {
      b.addEventListener('click', function () {
        if (answered) return; answered = true;
        var i = +b.dataset.i, ok = isRight(i);
        $$('.ch', s).forEach(function (x) { x.disabled = true; if (isRight(+x.dataset.i)) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        var bl = $('.blank', s); if (bl) { bl.textContent = right; bl.classList.add('filled'); }
        /* 手がかりの問題でまちがえたら：その言葉が表す時 → 時制（見る順：言葉 → 根拠 → 時制の名前） */
        if (!ok && why) $('.q-card', s).insertAdjacentHTML('beforeend', '<p class="cue-why"><b>' + esc(cue[0].replace(/[¡,]/g, '')) + '</b>：' + esc(why) + ' → ' + tBadge(t) + '</p>');
        Speech.say(right);
        feedback(ok, b, $('.q-card', s));
        done(ok, s);
      });
    });
  }
  /* 活用の正解：短い1行（✓ comió　él・点過去）を出して、0.6秒ほどで自動で次へ。その間に画面のどこをタップしても すぐ次へ。
   *  「表」を押すと自動送りを止めて活用表を出す（つぎへ ▶ で進む）。
   *  まちがえたとき・新しく覚えた瞬間（capCj）・ランクアップ（levelFx）は、ここを使わず今までどおり（急がせない・演出の時間をとる） */
  var CJ_FAST = 600;
  function cjFast(s, w, t, p, cb) {
    var box = $('.after', s), gone = false, timer = 0, mb = $('.cjq-model', s);
    if (mb) mb.remove();
    box.innerHTML = '<div class="cjq-row"><span class="cjq-ok">✓ <b>' + esc(Conj.form(w.w, t, p)) + '</b></span><span class="cjq-who">' + pronOf(p, t) + '・' + esc(TN[t].name) + '</span><button class="cjq-tab" type="button">表</button></div>';
    function off() { clearTimeout(timer); document.removeEventListener('click', tap, true); }
    function tap(e) {
      var el = e.target;
      if (!el || !el.closest || el.closest('[data-say]') || gone) return;
      gone = true; off();
      if (el.closest('.cjq-tab')) { after(s, conjTable(w.w, t, p), cb); return; }
      if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (x) { /* 読み上げを止められない */ } }   /* 次の問題に読み上げがかぶらないように */
      cb();
    }
    timer = setTimeout(function () { if (gone) return; gone = true; off(); cb(); }, CJ_FAST);
    document.addEventListener('click', tap, true);
  }
  /* 練習の問題の画面から開く「📖 お手本」（ユニットのお手本の表と決まり） */
  function openModel(U) {
    var m = mw(U.model), tenses = U.tenses || [U.tense], box = $('#sheetBody');
    box.innerHTML = '<p class="u-title">📖 お手本：' + esc(U.name) + '</p>' + tBadge(U.tense) +
      '<div class="u-model"><p class="u-cap">お手本：<b>' + esc(m.w) + '</b>（' + esc(m.ja) + '）<small>' + esc(Conj.kind(m.w)) + '</small></p>' + conjTable(m.w, U.tense, -1) +
      (tenses.length > 1 ? '<p class="u-cap">' + TN[tenses[1]].name + '</p>' + conjTable(m.w, tenses[1], -1) : '') + '</div><div class="u-rule">💡 ' + esc(U.rule) + '</div>';
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  /* 組み立ての語尾の札：正解のほかに、まちがえやすい3つ
   *  （同じ時制のとなりの人称・別の時制の同じ人称・-ar と -er/-ir の取りちがえ。足りなければ同じ時制のほかの語尾） */
  function endDecoys(v, t, p, right) {
    var E = Conj.END, c = v.cls, list = endingsFor(v, t, p), near, conf = [], cross = [], out = [];
    var oc = c === 'ar' ? 'er' : 'ar', oc2 = c === 'er' ? 'ir' : 'er';
    if (t === 'imp') {
      near = [p === 1 ? E.subj[c][2] : E.pres[c][2]];
      conf = [E.pres[c][1], E.subj[c][1]];
      cross = [(p === 1 ? E.pres : E.subj)[oc][2]];
    } else {
      near = [list[p - 1], list[p + 1]].filter(Boolean);
      var cm = { subj: E.pres[c], pres: E.subj[c], pret: E.pres[c], cond: Conj.FUT, fut: Conj.COND, impf: E.pret[c] }[t];
      if (cm) conf = [cm[p]];
      if (E[t]) cross = [E[t][oc][p]].concat(c === 'ar' ? [] : [E[t][oc2][p]]);
    }
    function add(x) { if (x && x !== right && out.indexOf(x) < 0 && out.length < 3) out.push(x); }
    if (near.length) add(near[Math.floor(Math.random() * near.length)]);
    conf.forEach(add); cross.forEach(add); near.forEach(add); shuffle(list).forEach(add);
    return out;
  }
  /* 組み立て：① 語幹（または haber）→ ② 語尾（または過去分詞）。
   *  語幹にくせがない形（原形の語幹のまま）は、語幹を最初から入れて、語尾を1タップで選ぶ。くせがある形（tuv-・pid-・-ie-・-zc- など）は語幹も選ばせる */
  function askBuild(it, sp, opt, done) {
    var w = it.w, t = it.t, p = it.p, v = Conj.parse(w.w), A, B;
    var plain = !sp.perf && sp.a === (t === 'fut' || t === 'cond' ? v.base : v.stem);
    if (sp.perf) {
      A = shuffle(Conj.HABER.slice());
      var reg = v.cls === 'ar' ? v.stem + 'ado' : v.stem + 'ido', wrong = v.stem + (v.cls === 'ar' ? 'ido' : 'ado');
      B = shuffle(uniq([sp.b, reg, wrong, Conj.form(w.w, 'pret', 2)]));
    } else {
      var stems = [];
      if (!plain) [t, 'pres'].forEach(function (tt) { [0, 1, 2, 3, 4, 5].forEach(function (q) { var x = splitForm(w.w, tt, q); if (x && !x.perf) stems.push(x.a); }); });
      if (plain) A = [sp.a];
      else {
        stems.push(v.stem, t === 'fut' || t === 'cond' ? v.base : '');
        A = shuffle([sp.a].concat(shuffle(uniq(stems).filter(function (x) { return x !== sp.a; })).slice(0, 3)));
      }
      B = shuffle([sp.b].concat(endDecoys(v, t, p, sp.b)));   /* 語尾の札は4枚 */
    }
    var oneA = A.length === 1;
    var s = stage('<div class="q">' + (opt.track || '') + cjCard(w, t, p, opt.tag) +
      '<p class="q-ask">組み立てよう</p><div class="spell build">' + (sp.pre ? '<span class="art">' + esc(sp.pre) + '</span>' : '') + '<span class="slot sa">' + (oneA ? esc(sp.a) : '') + '</span><span class="slot sb"></span></div>' +
      (oneA ? '' : '<p class="b-lab">① ' + (sp.perf ? 'haber の形' : '語幹') + '</p><div class="tiles ta">' + A.map(function (x, i) { return '<button class="tl" data-i="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>') +
      '<p class="b-lab' + (oneA ? ' cjq-lab' : '') + '">' + (oneA ? '語尾をえらぼう' : '② ' + (sp.perf ? '過去分詞' : '語尾')) + '</p><div class="tiles tb">' + B.map(function (x, i) { return '<button class="tl" data-i="' + i + '">' + esc(x) + (sp.perf ? '' : '') + '</button>'; }).join('') + '</div><div class="after"></div></div>');
    var a = oneA ? sp.a : null, b = null, fin = false;
    function check() {
      if (a === null || b === null) return;
      fin = true; $$('.tl', s).forEach(function (x) { x.disabled = true; });
      var got = sp.pre + a + (sp.perf ? ' ' : '') + b, ok = got === sp.full;
      if (!ok) $('.spell', s).insertAdjacentHTML('afterend', cmpHtml(got, sp.full));
      Speech.say(sp.full);
      feedback(ok, $('.spell', s), $('.q-card', s));
      done(ok, s);
    }
    $$('.ta .tl', s).forEach(function (x) { x.addEventListener('click', function () { if (fin) return; a = A[+x.dataset.i]; $('.sa', s).textContent = a; $$('.ta .tl', s).forEach(function (y) { y.classList.toggle('sel', y === x); }); if (window.Snd) Snd.tap(); check(); }); });
    $$('.tb .tl', s).forEach(function (x) { x.addEventListener('click', function () { if (fin) return; b = B[+x.dataset.i]; $('.sb', s).textContent = (sp.perf ? ' ' : '') + b; $$('.tb .tl', s).forEach(function (y) { y.classList.toggle('sel', y === x); }); if (window.Snd) Snd.tap(); check(); }); });
  }

  /* ---- ユニット：お手本 → 予想 → 説明 → 練習 ---- */
  function blockConj(b, next) {
    var U = unitOf(b.unit) || nextUnit(), tenses = U.tenses || [U.tense];
    S.cjSeen = S.cjSeen || {};
    if (!S.cjSeen[U.id] || b.intro) intro(); else practice(true);   /* 見たことのあるユニットは「練習 ▶」の画面を出さず、すぐ1問目へ */
    function intro() {
      var m = mw(U.model), t = U.tense;
      var s = stage('<div class="q unit-intro"><p class="u-eyebrow">🔁 活用のくせ</p><h2 class="u-title">' + esc(U.name) + '</h2>' + tBadge(t) +
        '<div class="u-model"><p class="u-cap">お手本：<b>' + esc(m.w) + '</b>（' + esc(m.ja) + '）<small>' + esc(Conj.kind(m.w)) + '</small></p>' + conjTable(m.w, t, -1) +
        (tenses.length > 1 ? '<p class="u-cap">' + TN[tenses[1]].name + '</p>' + conjTable(m.w, tenses[1], -1) : '') + '</div>' +
        '<div class="u-rule">💡 ' + esc(U.rule) + '</div><details class="u-why"><summary>🤔 なぜ？</summary><p>' + esc(U.why) + '</p></details>' +
        '<button class="next go">予想してみる ▶</button></div>');
      $('.go', s).addEventListener('click', predict);
    }
    function predict() {
      var w = mw(U.predict.verb), p = U.predict.p, t = U.tense, right = Conj.form(w.w, t, p);
      var ds = uniq([Conj.regularForm(w.w, t, p)].concat(personsOf(w, t).map(function (q) { return Conj.form(w.w, t, q); }), [Conj.form(w.w, 'pres', p), Conj.form(w.w, 'subj', p)]));
      var list = shuffle([right].concat(shuffle(ds.filter(function (x) { return x !== right; })).slice(0, 3)));
      var s = stage('<div class="q">' + trackHtml(w, 0.06, 'wow') + cjCard(w, t, p, '<span class="qtag">🤔 予想</span>') + '<p class="q-ask">いまの決まりを使うと？<small>（予想なので、まちがえても大丈夫）</small></p>' + choiceHtml(list.map(esc), 'es') + '<div class="after"></div></div>');
      var done2 = false;
      $$('.ch', s).forEach(function (x) {
        x.addEventListener('click', function () {
          if (done2) return; done2 = true;
          var ok = list[+x.dataset.i] === right;
          $$('.ch', s).forEach(function (y) { y.disabled = true; if (list[+y.dataset.i] === right) y.classList.add('right'); });
          if (!ok) x.classList.add('miss');
          if (window.Snd) (ok ? Snd.ok(0) : Snd.flip());
          Speech.say(right);
          moveTrack(s, w, 0.11, 'happy', ok ? T.yes : '');
          S.cjSeen[U.id] = 1; V.save();
          after(s, '<p class="reveal-h">' + (ok ? '🎯 予想的中！' : '💡 正解は ' + esc(right)) + '</p><div class="u-model"><p class="u-cap"><b>' + esc(w.w) + '</b>（' + esc(w.ja) + '）<small>' + esc(Conj.kind(w.w)) + '</small></p>' + conjTable(w.w, t, p) + '</div>', practice);
        });
      });
    }
    function practice(quick) {
      /* 練習するカード：まだ覚えていない→しおれた→ほか の順に4枚。1枚につき2問（作る問題 → 見分ける問題） */
      var cards = unitCards(U);
      var fresh = shuffle(cards.filter(function (id) { return !V.card(id); }));
      var weak = cards.filter(function (id) { return V.card(id) && V.state(id) !== 'fresh'; });
      var rest = shuffle(cards.filter(function (id) { return V.card(id) && V.state(id) === 'fresh'; }));
      var pickC = fresh.concat(weak, rest).slice(0, b.n || 4), need = {}, close = {}, q = [];
      for (var k = 0, base = pickC.length; base && pickC.length < (b.n || 4); k++) pickC.push(pickC[k % base]);   /* 型が少ないユニットは、動詞をかえてもう一度 */
      pickC.forEach(function (id) { need[id] = 2; close[id] = V.card(id) ? nowClose(id) : 0.11; });
      var firstT = shuffle(pickC.map(function (id) { return [id, pick(['build', 'build', 'pick'])]; }));
      var secondT = shuffle(pickC.map(function (id) { return [id, pick(['cue', 'which', 'cue'])]; }));
      q = firstT.concat(secondT);
      var total = q.length, n = 0;
      if (quick === true) one();
      else {
        stage('<div class="interlude"><p class="big-t">🔁 ' + esc(U.name) + '</p><p>' + esc(U.rule) + '</p><button class="next go">練習 ▶</button><button class="ghost again">📖 お手本をもう一度</button></div>');
        $('#stage .go').addEventListener('click', one);
        $('#stage .again').addEventListener('click', intro);
      }
      function one() {
        var x = q.shift(); if (!x) return next();
        n++;
        var c = V.cj(x[0]), w = c.verb, t = c.tense, p = pick(personsOf(w, t));
        askConj({ w: w, t: t, p: p }, x[1], { tag: '<span class="qtag">🔁 ' + Math.min(n, total) + ' / ' + total + '</span>', track: trackHtml(w, close[x[0]], 'happy') }, function (ok, s) {
          var id = x[0], had = !!V.card(id), big = false;
          if (ok) {
            need[id]--;
            if (had) { var r = V.answer(id, true); ses.exp += r.exp; if (r.up) { levelFx({ id: id, w: typeLabel(id) + '（' + TN[t].short + '）' }, r.up, true); big = true; } }
            if (need[id] <= 0 && !had) { close[id] = REL_C[0]; moveTrack(s, w, close[id], 'happy', '覚えた！'); capCj(id, $('.q-card', s)); big = true; }
            else { close[id] = Math.min(REL_C[0], close[id] + 0.07); moveTrack(s, w, close[id], 'happy'); }
            if (big) after(s, conjTable(w.w, t, p), one, 1500);   /* 覚えた瞬間・ランクアップは演出の時間をとる */
            else cjFast(s, w, t, p, one);
          } else {
            if (had) V.answer(id, false);
            close[id] = Math.max(0.04, close[id] - 0.04); moveTrack(s, w, close[id], 'meh');
            q.push(x); total++;
            after(s, '<p class="note">型：' + esc(typeLabel(id)) + '</p>' + conjTable(w.w, t, p), one);
          }
        });
        var qc = $('#stage .q-card');
        if (qc) {
          qc.insertAdjacentHTML('beforeend', '<button class="cjq-model" type="button">📖 お手本</button>');
          $('.cjq-model', qc).addEventListener('click', function () { openModel(U); });
        }
      }
    }
  }
  function capCj(id, el) {
    var r = V.capture(id, false);
    ses.caught.push(id); ses.exp += r.exp;
    if (window.Snd) Snd.capture();
    FX.burst(el, null, 22);
    FX.float(el, T.cap, 'cap');
  }
  /* 野生戦：しおれた活用カード */
  function fightCj(id, tagText, cb, mode) {
    var c = V.cj(id), w = c.verb, t = c.tense, p = pick(personsOf(w, t)), retry = mode === 'retry';
    var c0 = nowClose(id), m0 = Chara.moodOf(V.state(id));
    stage('<div class="appear"><p>' + tBadge(t) + '</p><div class="ap-bud">' + cs(w, { mood: m0 }) + '</div><p>' + (retry ? 'さっき にげた ' + esc(w.w) + ' の' + TN[t].short + 'を 追いかけよう' : esc(w.w) + ' の' + TN[t].short + 'が 遠くに いる！') + '</p></div>');
    if (window.Snd) Snd.appear();
    setTimeout(function () {
      askConj({ w: w, t: t, p: p }, pick(['pick', 'cue', 'build', 'which']), { tag: '<span class="qtag">' + tagText + '</span>', track: trackHtml(w, c0, m0) }, function (ok, s) {
        var r = V.answer(id, ok);
        if (ok) {
          moveTrack(s, w, Chara.closeness(V.card(id).lv, 1), 'happy', r.relearn ? '取り返した！' : r.back ? 'おかえり！' : T.hi);
          ses.exp += r.exp;
          if (r.relearn) ses.fixed++;
          FX.float($('.q-card', s), '+' + r.exp + ' EXP', 'exp');
          if (r.back) { ses.backs++; ses.backIds.push(id); }
          if (r.up) levelFx({ id: id, w: typeLabel(id) + '（' + TN[t].short + '）' }, r.up);
          if (r.up) after(s, conjTable(w.w, t, p) + gaugeHtml({ id: id }), cb, 0); else cjFast(s, w, t, p, cb);
        } else {
          moveTrack(s, w, Math.max(0.03, c0 - 0.12), 'sleep', '…');
          after(s, '<p class="note">型：' + esc(typeLabel(id)) + '</p>' + conjTable(w.w, t, p) + '<p class="note">' + (retry ? 'また今度。次の野生戦で、もう一度会える' : 'このあと、もう一度追いかけよう') + '</p>', function () { cb(false); });
        }
      });
    }, 350);   /* 活用カードは「遠くにいる！」を短く（単語の野生戦 fight は変えない） */
  }

  /* =========================================================
   * ✍ 自分の覚え方メモ・🌶 手ごわい子
   *  通算3回まちがえた単語は「手ごわい子」（そのあと2回続けて正解で卒業）。なった瞬間（3回目のまちがいの答え合わせ）に、
   *  自分のことばで覚え方を1行（60字まで・書かなくても OK）。メモは答える前には見せない。
   *  まちがえたときの答え合わせ・図鑑の語の画面に「✍ 自分のメモ」を、deck の 💡 メモより先に出す
   * ========================================================= */
  var HOT_Q = D.lang === 'en' ? ['この語で、自分のことを短い文にすると？', 'ほかのどの英語に似ている？', 'どんな場面で使う？'] : ['この語で、自分のことを短い文にすると？', '英語のどの語に似ている？', 'どんな場面で使う？'];
  function noteHtml(w, edit) {
    var n = V.note(w.id);
    if (!n && !edit) return '';
    return '<p class="memo hot-mine">' + (n ? '✍ 自分のメモ：<b class="hot-txt">' + esc(n) + '</b>' : '<span class="hot-none">✍ 自分のメモ：まだない</span>') +
      (edit ? ' <button class="hot-edit" type="button">' + (n ? '書き直す' : '書く') + '</button>' : '') + '</p>';
  }
  function hotChipsHtml() {
    return '<div class="hot-chips">' + HOT_Q.map(function (q) { return '<button type="button" class="hot-chip">' + esc(q) + '</button>'; }).join('') + '</div><p class="hot-q" hidden></p>';
  }
  function hotRowHtml(v) {
    return '<div class="hot-row"><input class="hot-in" type="text" maxlength="60" enterkeyhint="done" autocomplete="off" autocapitalize="off" aria-label="自分の覚え方メモ" value="' + esc(v || '') + '"><button type="button" class="hot-save">保存</button></div>';
  }
  function hotBoxHtml(w) {
    return '<div class="hot-box"><p class="hot-h">🌶 手ごわい子になった。自分のことばで、覚え方を1行<small>（書かなくても OK）</small></p>' + hotChipsHtml() + hotRowHtml(V.note(w.id)) + '</div>';
  }
  /* 入力欄・保存・きっかけのチップをつなぐ。フォーカスしたら、キーボードで隠れないよう欄が見える位置までスクロール */
  function wireHot(root, w, onSave) {
    var inp = $('.hot-in', root), btn = $('.hot-save', root);
    if (!inp) return null;
    function save() {
      var t = V.setNote(w.id, inp.value);
      document.body.classList.remove('hot-typing');
      btn.textContent = '✔ 保存した';
      if (onSave) onSave(t);
    }
    function show() { try { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { inp.scrollIntoView(); } }
    btn.addEventListener('click', save);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); save(); } });
    inp.addEventListener('input', function () { btn.textContent = '保存'; });
    inp.addEventListener('focus', function () { document.body.classList.add('hot-typing'); setTimeout(show, 120); setTimeout(show, 450); });   /* キーボードが出きってから、もう一度 */
    $$('.hot-chip', root).forEach(function (c) {
      c.addEventListener('click', function () {
        var q = $('.hot-q', root); q.textContent = c.textContent; q.hidden = false;
        $$('.hot-chip', root).forEach(function (x) { x.classList.toggle('on', x === c); });
      });
    });
    return inp;
  }
  /* 答え合わせの画面：「つぎへ ▶」を押したとき、書きかけのメモも保存する */
  function bindHot(s, w) {
    var inp = wireHot($('.hot-box', s), w), nx = $('.after .next', s);
    if (inp && nx) nx.addEventListener('click', function () { var v = inp.value.trim(); if (v && v !== V.note(w.id)) V.setNote(w.id, v); });
  }
  /* 図鑑の語の画面：メモを書く・書き直す（手ごわい子でなくても、どの語にも書ける） */
  function bindNoteEdit(root, w) {
    $$('.hot-edit', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.closest('.hot-mine');
        p.classList.add('editing');
        p.innerHTML = '<span class="hot-lab">✍ 自分のメモ（60字まで）</span>' + hotChipsHtml() + hotRowHtml(V.note(w.id));
        var inp = wireHot(p, w, function () { p.outerHTML = noteHtml(w, true); bindNoteEdit(root, w); });
        if (inp) inp.focus();
      });
    });
  }

  /* =========================================================
   * 🌙 おやすみ前の3体 → ☀ ゆうべの3体、おぼえてる？
   *  その日の「まちがえた語・手ごわい子・救出した語」から あやしい順に最大3語。結果の画面から、1枚ずつ眺めるだけ（問題は出さない）。
   *  見た語と日付を S.nite.seen に残し、次の日にホームの一番上から1問ずつ（意味を思い出す向き）。正解なら少しボーナス（V.bonus ×1.15）。
   *  見なかった・やらなかった日は何も起きない（記録を消すだけ。催促しない）
   * ========================================================= */
  var niteIds = [];
  function niteCands() {
    var score = {};
    function add(id, n) { if (V.word(id) && V.card(id)) score[id] = (score[id] || 0) + n; }
    Object.keys(ses.miss).forEach(function (id) { add(id, ses.miss[id] * 3); });
    Object.keys(ses.hotSeen).forEach(function (id) { add(id, 2); });
    Object.keys(ses.saved).forEach(function (id) { add(id, 1); });
    return Object.keys(score).sort(function (a, b) { return score[b] - score[a] || V.condition(a) - V.condition(b); }).slice(0, 3);
  }
  function openNite(ids) {
    var list = (ids || []).filter(function (id) { return V.word(id); }).slice(0, 3), i = 0, box = $('#sheetBody');
    if (!list.length) return;
    var rec = { day: dayStr(), t: Date.now(), ids: [], res: {} };
    $('#sheet .sh').classList.add('nite');
    $('#sheet').hidden = false;
    show();
    function show() {
      var w = V.word(list[i]);
      if (rec.ids.indexOf(w.id) < 0) rec.ids.push(w.id);
      S.nite = S.nite || {}; S.nite.seen = rec; V.save();   /* 見た語と日付 */
      box.innerHTML = '<p class="nite-eye">🌙 ' + (i + 1) + ' / ' + list.length + '<small>ながめるだけ。問題は出ません</small></p>' +
        '<div class="q-card nite-card' + gcls(w) + rankCls(w.id) + '"><div class="q-word">' + headHtml(w) + '</div>' + sayBtn(V.head(w)) + useHtml(w) + '<div class="nite-ja">' + esc(w.ja) + '</div></div>' +
        '<div class="exp-box"><div class="ex">' + exHtml(w.ex[0]) + ' ' + sayBtn(w.ex[0]) + '</div><small>' + esc(w.ex[1]) + '</small>' + noteHtml(w) + (w.memo ? '<p class="memo">💡 ' + esc(w.memo) + '</p>' : '') + '</div>' +
        '<button class="next nite-next">' + (i + 1 >= list.length ? 'おやすみ 🌙' : 'つぎ ▶') + '</button>';
      $('#sheet .sh').scrollTop = 0;
      tw(box.firstElementChild, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      $('.nite-next', box).addEventListener('click', function () {
        if (++i < list.length) return show();
        closeSheet();
        var b = $('#dNite'); if (b) { b.textContent = '🌙 おやすみなさい。また明日'; b.disabled = true; }
      });
    }
  }
  /* 次の日（日付が変わってから）に、ゆうべの語を返す。それより古い記録は静かに消す */
  function morningIds() {
    var n = S.nite && S.nite.seen; if (!n || !n.ids) return [];
    var t = dayStr(); if (n.day === t) return [];
    var d = new Date(n.t); d.setDate(d.getDate() + 1);
    if (d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() !== t) { S.nite.seen = null; V.save(); return []; }
    return n.ids.filter(function (id) { return V.word(id) && V.card(id); });
  }
  function renderMorning() {
    var box = $('#hMorning'), ids = morningIds();
    box.hidden = !ids.length;
    if (ids.length) $('#hMorningGo').innerHTML = '<span class="nite-sun">☀</span><span><b>ゆうべの' + ids.length + '体、おぼえてる？</b><small>タップで はじまる</small></span>';
  }
  function startMorning() { if (morningIds().length) start([{ type: 'morning' }], '朝の3体'); }
  function blockMorning(b, next) {
    var all = morningIds(), n = S.nite && S.nite.seen;
    if (!all.length || !n) return next();
    n.res = n.res || {};
    var list = all.filter(function (id) { return !(id in n.res); }), i = 0;
    (function one() {
      var id = list[i++]; if (!id) return end();
      var w = V.word(id), ty = Speech.ok() && Math.random() < 0.5 ? 'listen' : 'es2ja';
      ask(w, ty, { tag: '<span class="qtag">☀ ' + (all.indexOf(id) + 1) + ' / ' + all.length + '</span>', track: trackHtml(w, nowClose(id), Chara.moodOf(V.state(id))) }, function (ok, s) {
        var r = V.answer(id, ok, ty);
        n.res[id] = ok ? 1 : 0;
        if (r.hotGrad) ses.hotGrad++;
        if (ok) {
          V.bonus(id, 1.15);   /* ひと晩こえて思い出せた：いつもの成長に、少しボーナス */
          ses.exp += r.exp;
          if (r.grad) ses.grads.push(id);
          if (r.up) levelFx(w, r.up);
          after(s, '<div class="meaning' + gcls(w) + '">' + headHtml(w) + ' ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + '</div>', one, r.up ? 0 : 1100);
        } else {
          missAfter(s, w, r, '', one);   /* まちがえても罰なし（ふつうのまちがいとして数えるだけ） */
        }
        V.save();
      });
    })();
    function end() {
      var good = all.filter(function (id) { return n.res[id] === 1; }).length;
      S.nite.seen = null; V.save();
      var s = stage('<div class="interlude"><p class="big-t">☀</p><p>' + (good ? all.length + '体のうち <b>' + good + '体</b>、ひと晩こえて覚えていた' : all.length + '体に、もう一度会えた。ここからまた育つ') + '</p><button class="next go">つづける ▶</button></div>');
      $('.go', s).addEventListener('click', next);
    }
  }

  /* ---- 活用のメニュー（ユニット一覧） ---- */
  function renderConjMenu() {
    var nx = nextUnit();
    $('#cjList').innerHTML = CU.units.map(function (u) {
      var d = unitDone(u), cards = unitCards(u), rc = [0, 0, 0, 0];
      cards.forEach(function (id) { var c = V.card(id); if (c) rc[c.lv]++; });
      var wilt = cards.filter(function (id) { return V.card(id) && V.state(id) !== 'fresh'; }).length;
      if (!d.total) return '<div class="cunit off">' + tBadge(u.tenses ? u.tenses[0] : u.tense) + '<b>' + esc(u.name) + '</b><small>この範囲には、このくせの動詞がない</small></div>';
      return '<button class="cunit" data-unit="' + u.id + '">' + tBadge(u.tenses ? u.tenses[0] : u.tense) + (u === nx ? '<span class="u-rec">おすすめ</span>' : '') +
        '<b>' + esc(u.name) + '</b><span class="bar stack">' + rc.map(function (n, i) { return n ? '<i class="r-' + V.RANKS[i].id + '" style="width:' + (n / d.total * 100) + '%"></i>' : ''; }).join('') + '</span>' +
        '<small>' + d.got + ' / ' + d.total + ' 型' + (wilt ? '　🥀 ' + wilt : '') + (S.cjSeen && S.cjSeen[u.id] ? '' : '　🆕') + '</small></button>';
    }).join('');
  }
  /* ---- 図鑑：変化の型（時制ごと） ---- */
  function cjMatrix() {
    var all = V.cjTypes().sort(typeSort);
    return TSTEPS.map(function (t) {
      var L = all.filter(function (id) { return id.split(':')[2] === t; }); if (!L.length) return '';
      return '<div class="forms cjt"><p class="u-cap">' + tBadge(t) + '</p><div class="fchips">' + L.map(function (id) {
        var c = V.card(id), st = c ? V.state(id) : '';
        return '<button class="fchip ' + (c ? 'on r-' + V.RANKS[c.lv].id : 'yet') + '" data-cj="' + esc(id) + '">' + esc(typeLabel(id)) + (c ? '<b>' + V.RANKS[c.lv].mark + '</b>' + (st !== 'fresh' ? (st === 'wild' ? '🍂' : '🥀') : '') : '') + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function cjMini(id) {
    var c = { verb: repVerb(id), tense: id.split(':')[2] }, k = V.card(id);
    return '<button class="mini cjmini r-' + V.RANKS[k.lv].id + '" data-id="' + id + '"><span class="no">' + CU.look[c.tense].ico + '</span>' + cs(c.verb, { mood: 'happy' }) +
      '<span class="mw">' + esc(V.isType(id) ? typeLabel(id) : c.verb.w) + '</span><span class="mj">' + TN[c.tense].name + '</span><span class="rb">' + V.RANKS[k.lv].rel + '</span></button>';
  }
  function openCjSheet(id, w0) {
    var w = w0 || repVerb(id), t = id.split(':')[2], k = V.card(id), box = $('#sheetBody');
    var mem = V.cjPool(id), ex = mem.filter(function (x) { return x.id !== w.id; }).slice(0, 8);
    var st = k ? V.state(id) : 'none';
    box.innerHTML = '<div class="q-card cj"><div class="cj-top">' + tBadge(t) + '</div><div class="cj-verb"><b>' + esc(w.w) + '</b><small>' + esc(w.ja) + '</small></div><small class="pos">型：' + esc(typeLabel(id)) + '</small></div>' +
      (ex.length ? '<p class="note">同じ型：' + ex.map(function (x) { return esc(x.w); }).join('・') + (mem.length > ex.length + 1 ? ' など' : '') + '</p>' : '') +
      (k ? trackHtml(w, nowClose(id), Chara.moodOf(st)) : '<p class="note">まだ覚えていない型。🔁 活用の練習で出てくるよ</p>') + conjTable(w.w, t, -1) +
      (k ? gaugeHtml({ id: id }) : '') + (k && st !== 'fresh' ? '<button class="next rescue">🚑 救出する</button>' : '');
    var rb = $('.rescue', box);
    if (rb) rb.addEventListener('click', function () { closeSheet(); start([{ type: 'rescue', id: id }]); });
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }

  /* =========================================================
   * 動詞の一生：出会い（意味）→ フォルム（時制の形）が増えていく
   *  A フォルム：覚えた型の時制の印（カード）としましまスカーフ（衣装）
   *  B 新しい型：出会った動詞の型で、まだ覚えていないものを1日1つ → くせの教室
   *  C 野生では活用した形で現れる（tuvimos → 元の動詞は？ 誰が・いつ？）
   *  D くせの族：同じくせの動詞のグループ（-go 族 など）
   * ========================================================= */
  var TSTEPS = ['pres', 'pret', 'impf', 'perf', 'fut', 'cond', 'subj', 'imp'];
  var NEED = { pres: null, pret: ['pres'], impf: ['pret'], perf: ['pret'], fut: ['impf', 'perf'], cond: ['impf', 'perf'], subj: ['fut', 'cond'], imp: ['subj'] };
  function hasForms(w, t) { return personsOf(w, t).length > 0; }
  function formCard(w, t) { var id = V.cjId(w.id, t); return id ? V.card(id) : null; }
  function learned(w) { return TSTEPS.filter(function (t) { return formCard(w, t); }); }
  function formColors(w) { return learned(w).map(function (t) { return CU.look[t].color; }); }
  /* 単語キャラ（動詞は衣装つき） */
  function cs(w, o) { o = o || {}; if (w.pos === 'v' && CU && window.Conj) o.forms = formColors(w); var dk = decoOf(w.id); if (dk && !o.nodeco) o.deco = dk; return Chara.svg(w, o); }
  /* その時制に進んでよいか：前の時制の型が1つでも「顔なじみ」以上（現在は、はじめからよい） */
  function tenseOpen(t) {
    var need = NEED[t]; if (!need) return true;
    return Object.keys(S.cards).some(function (id) { return V.isType(id) && need.indexOf(id.split(':')[2]) >= 0 && S.cards[id].lv >= 1; });
  }
  /* 次に覚える型：出会った動詞（顔なじみ以上）がいて、まだカードがないもの。{ id, w 例の動詞, t } */
  function wantsList() {
    var op = {}; TSTEPS.forEach(function (t) { op[t] = tenseOpen(t); });
    return V.cjTypes().filter(function (id) { return !V.card(id) && op[id.split(':')[2]]; })
      .map(function (id) { return { id: id, t: id.split(':')[2], w: V.cjPool(id).filter(function (w) { return V.card(w.id) && V.card(w.id).lv >= 1; })[0] }; })
      .filter(function (x) { return x.w; }).sort(function (a, b) { return typeSort(a.id, b.id); });
  }
  /* その動詞・時制のくせを教えるユニット */
  function unitFor(w, t) {
    var v = Conj.parse(w.w), x = v.x;
    if (t === 'pres') return v.refl ? 'refl' : x.pres ? 'pres-irr' : x.yo ? 'pres-yo' : x.stem ? 'pres-stem' : 'pres-reg';
    if (t === 'pret') return x.pretS || x.pret || x.ir ? 'pret-irr' : 'pret-reg';
    return { impf: 'impf', perf: 'perf', fut: 'fut', cond: 'fut', subj: 'subj', imp: 'imp' }[t];
  }
  /* くせの族 */
  var FAM = {
    go: { name: '-go 族', ico: '🎸', desc: 'yo が -go で終わる（tengo, pongo, salgo…）' },
    zco: { name: '-zco 族', ico: '🦓', desc: 'yo が -zco で終わる（conozco）' },
    ie: { name: 'ie 族', ico: '🌿', desc: '強く読む e が ie に（pienso, quiero）' },
    ue: { name: 'ue 族', ico: '🌊', desc: '強く読む o（u）が ue に（puedo, vuelvo, juego）' },
    i: { name: 'i 族', ico: '🕯', desc: '強く読む e が i に（pido）' },
    sp: { name: '特別な子', ico: '🎭', desc: '形ごと覚える（soy, voy, estoy, doy, veo, sé）' },
    ar: { name: '-ar 族', ico: '🍊', desc: '規則どおり（-o, -as, -a…）' },
    er: { name: '-er 族', ico: '🫒', desc: '規則どおり（-o, -es, -e…）' },
    ir: { name: '-ir 族', ico: '🌻', desc: '規則どおり（-o, -es, -e, -imos…）' }
  };
  function famOf(w) {
    if (w.pos !== 'v' || !window.Conj) return null;
    var v = Conj.parse(w.w), x = v.x;
    if (x.pres || (x.yo && !/(go|zco)$/.test(x.yo))) return 'sp';
    if (x.yo) return /zco$/.test(x.yo) ? 'zco' : 'go';
    if (x.stem) return x.stem;
    return v.cls;
  }
  function famHtml(w) {
    var f = famOf(w); if (!f) return '';
    /* 同じ族の動詞の一覧（仲間：…）は、語が増えると長くなりすぎるので出さない。族の名前と説明（例つき）だけ */
    return '<p class="fam"><span class="famb">' + FAM[f].ico + ' ' + FAM[f].name + '</span>' + esc(FAM[f].desc) + '</p>';
  }
  /* フォルムの印（カード用の小さな点・シート用の札） */
  function pipsHtml(w) {
    if (w.pos !== 'v' || !CU) return '';
    return '<span class="fpips">' + TSTEPS.filter(function (t) { return hasForms(w, t); }).map(function (t) {
      var c = formCard(w, t); return '<i style="--tc:' + CU.look[t].color + '" class="' + (c ? 'on' : '') + '"></i>';
    }).join('') + '</span>';
  }
  function formsHtml(w) {
    if (w.pos !== 'v' || !CU || !V.cjId(w.id, 'pres')) return '';
    return '<div class="forms"><p class="u-cap">🔁 変化の型（タップで活用表）</p><div class="fchips">' + TSTEPS.filter(function (t) { return hasForms(w, t) && V.cjId(w.id, t); }).map(function (t) {
      var c = formCard(w, t);
      return '<button class="fchip ' + (c ? 'on r-' + V.RANKS[c.lv].id : 'yet') + '" data-cj="' + esc(V.cjId(w.id, t)) + '">' + CU.look[t].ico + ' ' + TN[t].short + (c ? '<b>' + V.RANKS[c.lv].mark + '</b>' : '') + '</button>';
    }).join('') + '</div></div>';
  }

  /* ---- B 新しい型 → くせの教室 → 同じ型の動詞で練習 ---- */
  function blockLearn(b, next) {
    var w = V.word(b.verb), t = b.tense, id = V.cjId(w.id, t), U = unitOf(unitOfType(id)), f = famOf(w);
    S.cjSeen = S.cjSeen || {};
    var seen = !!S.cjSeen[U.id];
    var s = stage('<div class="interlude want"><div class="ap-bud">' + cs(w, { mood: 'wow' }) + '</div><p class="big-t">💬 新しい型<br>' + esc(typeLabel(id)) + '</p>' +
      tBadge(t) + (t === 'pres' && U.id !== 'refl' ? famHtml(w) : '') + '<p>くせ：<b>' + esc(U.name) + '</b>' + (seen ? '（前に習った）' : '（はじめて）') + '</p><button class="next go">' + (seen ? esc(w.w) + ' でやってみる ▶' : 'くせの教室へ ▶') + '</button></div>');
    if (window.Snd) Snd.appear();
    $('.go', s).addEventListener('click', seen ? predict : lesson);
    function lesson() {
      var m = mw(U.model), tt = U.tense;
      var s2 = stage('<div class="q unit-intro"><p class="u-eyebrow">🔁 くせの教室</p><h2 class="u-title">' + esc(U.name) + '</h2>' + tBadge(tt) +
        '<div class="u-model"><p class="u-cap">お手本：<b>' + esc(m.w) + '</b>（' + esc(m.ja) + '）<small>' + esc(Conj.kind(m.w)) + '</small></p>' + conjTable(m.w, tt, -1) + '</div>' +
        '<div class="u-rule">💡 ' + esc(U.rule) + '</div><details class="u-why"><summary>🤔 なぜ？</summary><p>' + esc(U.why) + '</p></details>' +
        '<button class="next go">' + esc(w.w) + ' で予想してみる ▶</button></div>');
      S.cjSeen[U.id] = 1; V.save();
      $('.go', s2).addEventListener('click', predict);
    }
    /* D：族の決まりを使って予想（現在形なら「この子は -go 族。yo は？」） */
    function predict() {
      var p = t === 'imp' ? 1 : t === 'pres' && (f === 'go' || f === 'zco' || f === 'sp') ? 0 : pick(personsOf(w, t).filter(function (q) { return q !== 4; }));
      var right = Conj.form(w.w, t, p);
      var ds = uniq([Conj.regularForm(w.w, t, p)].concat(personsOf(w, t).map(function (q) { return Conj.form(w.w, t, q); }), [Conj.form(w.w, 'pres', p), Conj.form(w.w, 'subj', p), Conj.form(w.w, 'pret', p)]));
      var list = shuffle([right].concat(shuffle(ds.filter(function (x) { return x !== right; })).slice(0, 3)));
      var hint = t === 'pres' && f && U.id !== 'refl' ? FAM[f].ico + ' この子は ' + FAM[f].name + '。' + FAM[f].desc : '💡 ' + U.rule;
      var s3 = stage('<div class="q">' + trackHtml(w, nowClose(w.id), 'wow') + cjCard(w, t, p, '<span class="qtag">🤔 予想</span>') + '<div class="clue"><p>' + esc(hint) + '</p></div>' +
        '<p class="q-ask">' + esc(w.w) + ' だと？<small>（予想なので、まちがえても大丈夫）</small></p>' + choiceHtml(list.map(esc), 'es') + '<div class="after"></div></div>');
      var done2 = false;
      $$('.ch', s3).forEach(function (x) {
        x.addEventListener('click', function () {
          if (done2) return; done2 = true;
          var ok = list[+x.dataset.i] === right;
          $$('.ch', s3).forEach(function (y) { y.disabled = true; if (list[+y.dataset.i] === right) y.classList.add('right'); });
          if (!ok) x.classList.add('miss');
          if (window.Snd) (ok ? Snd.ok(0) : Snd.flip());
          Speech.say(right);
          moveTrack(s3, w, nowClose(w.id), 'happy', ok ? T.yes : '');
          after(s3, '<p class="reveal-h">' + (ok ? '🎯 予想的中！' : '💡 正解は ' + esc(right)) + '</p>' + conjTable(w.w, t, p), practice);
        });
      });
    }
    function practice() {
      var q = shuffle(['build', 'pick']).slice(0, 1).concat(shuffle(['cue', 'which']).slice(0, 1), ['build']), need = 2, got = false, n = 0, total = 3;
      (function one() {
        var ty = q.shift();
        if (!ty || got) return next();
        if (n) w = V.cj(id, w.id).verb;   /* 2問目からは、同じ型のほかの動詞で（型を覚えたかを確かめる） */
        n++;
        var p = pick(personsOf(w, t));
        askConj({ w: w, t: t, p: p }, ty, { tag: '<span class="qtag">🔁 ' + esc(w.w) + ' ' + n + ' / ' + total + '</span>', track: trackHtml(w, nowClose(w.id), 'happy') }, function (ok, s4) {
          if (ok) {
            need--;
            if (need <= 0) {
              got = true; capCj(id, $('.q-card', s4)); S.day.learn = 1; V.save();
              moveTrack(s4, w, nowClose(w.id), 'happy', '新しい型！');
              var bud = $('.t-bud', s4); if (bud) bud.firstChild.outerHTML = cs(w, { mood: 'happy' });
              FX.slam(T.newForm, typeLabel(id) + ' の' + TN[t].name + 'を覚えた');
            }
            if (got) after(s4, conjTable(w.w, t, p), one, 0); else cjFast(s4, w, t, p, one);
          } else { q.push(ty); total++; after(s4, '<p class="note">' + esc(U.rule) + '</p>' + conjTable(w.w, t, p), one); }
        });
      })();
    }
  }

  /* ---- C 野生では活用した形で現れる：意味を答える（誰が・いつ の形かは、答えのあとに見せる） ---- */
  function askForm(w, opt, done) {
    var ts = learned(w), t = pick(ts), ps = personsOf(w, t), p = pick(ps), form = Conj.form(w.w, t, p);
    var list = shuffle([w.ja].concat(others(w, 3, 'ja')));
    var s = stage('<div class="q">' + (opt.track || '') + '<div class="q-card' + rankCls(w.id) + '">' + (opt.tag || '') + '<div class="q-word">' + esc(form) + '</div>' + sayBtn(form) + '<small class="pos">活用した形で現れた！</small></div>' +
      '<p class="q-ask">元の動詞の意味は？</p>' + choiceHtml(list.map(esc)) + '<div class="after"></div></div>');
    setTimeout(function () { Speech.say(form); }, 250);
    var answered = false, ri = list.indexOf(w.ja);
    $$('.choices .ch', s).forEach(function (b) {
      b.addEventListener('click', function () {
        if (answered) return; answered = true;
        var ok = +b.dataset.i === ri;
        $$('.choices .ch', s).forEach(function (x) { x.disabled = true; if (+x.dataset.i === ri) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        feedback(ok, b, $('.q-card', s));
        /* 誰が・いつ の形かは、問わずに見せるだけ（意味の復習に、変化の問題を足さない。2026-12-14） */
        var who = []; ts.forEach(function (tt) { personsOf(w, tt).forEach(function (q) { if (Conj.form(w.w, tt, q) === form) who.push(pronOf(q, tt) + '・' + TN[tt].short); }); });
        $('.q-card', s).insertAdjacentHTML('beforeend', '<small class="pos">← ' + esc(w.w) + '（' + esc(w.ja) + '）　' + esc(who.join('／')) + '</small>');
        done(ok, s);
      });
    });
  }

  /* =========================================================
   * 📚 デッキの切りかえ・読み込み（参考書連動版など）
   *  読み込んだデッキは端末の中だけに保存（vocab/js/decks.js）。公開されない。
   *  同じ id のデッキがあれば「足す（課ごとに追加）」か「全部入れかえ」を選べる。
   *  進み具合は単語の id で記録しているので、どちらでも引き継がれる。
   * ========================================================= */
  var APP = D.app || D.lang || 'es';
  /* 入口（vocab.html／WORD PLAZA の plaza.html）。デッキの切りかえは同じ入口の中で */
  var AINFO = (window.VocabDecks && VocabDecks.app) || { id: 'vocab', entry: 'vocab.html' };
  var ENTRY = AINFO.entry, PLAZA = AINFO.id === 'plaza';
  function deckName() { return D.title + (D.with ? ' ＋ ほか' + D.with.length : ''); }
  function openDecks(msg) {
    var box = $('#sheetBody'), list = (window.VocabDecks ? VocabDecks.list() : []).filter(function (d) { return (d.lang || 'es') === APP; });
    var builtin = (window.VocabDecks && VocabDecks.builtin || []).filter(function (b) { return b.app === APP; });
    var cur = D.id;
    /* 📚 いっしょに出す：いまのデッキに、ほかのデッキの単語もまぜる（右の「＋ いっしょに」で切りかえ。進み具合はそれぞれのデッキに記録） */
    var withs = window.VocabDecks && VocabDecks.withOf ? VocabDecks.withOf(cur) : [];
    var item = function (id, name, sub, href) {
      var on = withs.indexOf(id) >= 0;
      var a = '<a class="deck-item' + (id === cur ? ' cur' : on ? ' with' : '') + '" href="' + href + '">' + (id === cur ? '<span class="dcur">✔ いま使っている' + (withs.length ? '（＋ ほか' + withs.length + '）' : '') + '</span>' : on ? '<span class="dcur">＋ いっしょに出している</span>' : '') + '<b>' + esc(name) + '</b><small>' + esc(sub) + '</small></a>';   /* 札は見出しの上の行（長い名前と重ならないように） */
      return id === cur ? a : '<div class="deck-row">' + a + '<button class="dk-with' + (on ? ' on' : '') + '" data-with="' + esc(id) + '" aria-pressed="' + on + '">' + (on ? '✔' : '＋') + '<small>いっしょに</small></button></div>';
    };
    var vq = myDeck() ? verbIssues(V.D0) : null;
    box.innerHTML = '<p class="u-title">📚 デッキ</p>' +
      (window.PlazaHelp ? '<button class="ghost hp-open" id="dkHelp">❓ つかい方・デッキの作り方</button>' : '') +
      '<p class="note dk-wnote">右の「＋ いっしょに」で、ほかのデッキの単語も同時に出せます（進み具合は、それぞれのデッキに記録）</p>' +
      (vq ? '<button class="' + (vq.length ? 'next' : 'ghost') + '" id="dkVerb">🔍 動詞の活用チェック' + (vq.length ? '（確かめる動詞 ' + vq.length + '語）' : '（確かめる動詞はありません）') + '</button>' : '') +
      builtin.map(function (b) { return item(b.id, b.brand + '　' + b.title, 'アプリに入っている単語（' + b.sub + '・' + b.words + '語）', ENTRY + '?deck=' + b.id); }).join('') +
      list.map(function (d) { return item(d.id, d.brand + '　' + d.title, /^charla/.test(d.id) ? '💬 会話アプリ CHARLA で調べた語・' + d.words + '語（ダイアログごとの区間）' : (d.book ? '📗 ' + d.book + '・' : '') + d.words + '語（この端末に読み込んだデッキ）', ENTRY + '?deck=' + encodeURIComponent(d.id)); }).join('') +
      (APP === 'es' && !PLAZA ? '<button class="ghost" id="dkExp">📤 登録済みの単語を書き出す（確認用）</button>' : '') +
      (PLAZA ? '<div class="deck-imp"><p class="u-cap"><b>＋ 自分で作ったデッキを読み込む</b></p>' +
        '<p class="note">AI に作ってもらったデッキ（.json のファイル、または文字）を、この端末に読み込みます。端末の中だけに保存されます。<br>作り方は、上の「❓ つかい方・デッキの作り方」に。</p>'
      : '<div class="deck-imp"><p class="u-cap"><b>＋ 参考書のデッキを読み込む</b></p>' +
        '<p class="note">参考書に合わせて作った単語のファイル（.json）を、この端末に読み込みます。端末の中だけに保存され、公開されません。数百語でも大丈夫です。<br>同じデッキに、課ごとのファイルを足していくこともできます。</p>') +
      '<button class="next" id="dkFile">📂 ファイルをえらぶ</button>' +
      '<details><summary>テキストを貼りつける（少しのとき）</summary><textarea id="dkText" rows="5" placeholder="{ &quot;id&quot;: &quot;...&quot;, &quot;words&quot;: [ ... ] }"></textarea><button class="ghost" id="dkPaste">読み込む</button></details>' +
      '<div class="dk-msg" id="dkMsg">' + (msg || '') + '</div></div>';
    $('#dkFile', box).addEventListener('click', function () { $('#deckFile').click(); });
    if ($('#dkHelp', box)) $('#dkHelp', box).addEventListener('click', function () { PlazaHelp.open(box, function () { openDecks(); }); });
    if ($('#dkVerb', box)) $('#dkVerb', box).addEventListener('click', openVerbCheck);
    if ($('#dkExp', box)) $('#dkExp', box).addEventListener('click', openExport);
    $$('.dk-with', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.with, l = withs.filter(function (x) { return x !== id; });
        if (l.length === withs.length) l.push(id);
        try { VocabDecks.setWith(cur, l); } catch (e) { return dkMsg('✖ 保存できませんでした'); }
        location.reload();   /* 単語の読みこみからやり直す */
      });
    });
    $('#dkPaste', box).addEventListener('click', function () { importDeck($('#dkText', box).value); });
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  function dkMsg(html) { var m = $('#dkMsg'); if (m) { m.innerHTML = html; m.scrollIntoView({ block: 'nearest' }); } }
  /* 課ごとのファイルを足す：区間は後ろに追加（同じ id は新しい名前に）、単語は同じ id なら新しい内容に */
  function mergeDeck(old, add) {
    var out = JSON.parse(JSON.stringify(old));
    ['title', 'brand', 'sub', 'book', 'lang', 'skin'].forEach(function (k) { if (add[k]) out[k] = add[k]; });
    var si = {}; out.sections.forEach(function (x, i) { si[x.id] = i; });
    (add.sections || []).forEach(function (x) { if (x.id in si) out.sections[si[x.id]] = x; else { si[x.id] = out.sections.length; out.sections.push(x); } });
    var wi = {}; out.words.forEach(function (x, i) { wi[x.id] = i; });
    (add.words || []).forEach(function (x) { if (x.id in wi) out.words[wi[x.id]] = x; else { wi[x.id] = out.words.length; out.words.push(x); } });
    return out;
  }
  /* 全部入れかえても、会話アプリ CHARLA から足した語（区間 id が charla-）は残す */
  function keepTalk(old, N) {
    var secs = (old.sections || []).filter(function (s) { return String(s.id).indexOf('charla-') === 0; });
    if (!secs.length) return N;
    var out = JSON.parse(JSON.stringify(N)), has = {};
    (out.words || []).forEach(function (w) { has[w.id] = 1; });
    out.sections = (out.sections || []).filter(function (s) { return String(s.id).indexOf('charla-') !== 0; }).concat(secs);
    out.words = (out.words || []).concat(old.words.filter(function (w) { return String(w.s).indexOf('charla-') === 0 && !has[w.id]; }));
    return out;
  }
  /* 🧹 なおし表（word-fix.js）：何語直すかを見せてから反映する */
  function importFix(text) {
    var run = function () {
      if (V.flush) V.flush();   /* 読む前に、いまの記録を書いておく */
      return WordFix.plan(text, VocabDecks.list().map(function (d) { return VocabDecks.get(d.id); }).filter(function (d) { return d && d.words && (d.lang || 'es') === 'es'; }),
        function (id) { try { return JSON.parse(localStorage.getItem(VocabDecks.progressKey(id)) || 'null'); } catch (e) { return null; } });
    };
    var R = run();
    if (!R.fixed && !R.merged) return dkMsg('✔ なおし表に、いま直す語はありません（もう反映ずみか、この端末にないデッキの語です）');
    dkMsg('<p>🧹 <b>なおし表</b></p><ul class="dk-list"><li>意味を直す：' + R.fixed + '語</li><li>重複をまとめる：' + R.merged + '語</li>' + (R.done ? '<li>当てはまらない行：' + R.done + '（何もしません）</li>' : '') + '</ul>' +
      '<button class="next" id="dkFix">反映する</button><button class="ghost" id="dkNo">やめる</button><p class="note">例文はそのまま。まとめた語の育ち具合は、残す語に引き継ぎます</p>');
    $('#dkNo').addEventListener('click', function () { dkMsg(''); });
    $('#dkFix').addEventListener('click', function () {
      dkMsg('🧹 直しています…');
      /* 書いたらすぐ開き直す（画面の中の古い記録で上書きしないように） */
      setTimeout(function () {
        try {
          var X = run();
          Object.keys(X.progress).forEach(function (id) { localStorage.setItem(VocabDecks.progressKey(id), JSON.stringify(X.progress[id])); });
          X.decks.forEach(function (d) { VocabDecks.save(d); });
          sessionStorage.setItem('vocab.fixed', '✔ なおし表を反映しました（意味 ' + X.fixed + '語・まとめた語 ' + X.merged + '語）');
        } catch (e) { return dkMsg('✖ 保存できませんでした（端末の保存領域がいっぱい、またはプライベートブラウズ）'); }
        location.reload();
      }, 300);
    });
  }
  function importDeck(text) {
    var N;
    if (window.WordFix && WordFix.is(text)) return importFix(text);
    /* WORD PLAZA：AI の返事を丸ごと貼っても読めるように、前後の文やコードの囲み（```）は外す */
    if (PLAZA) { var a = text.indexOf('{'), z = text.lastIndexOf('}'); if (a >= 0 && z > a) text = text.slice(a, z + 1); }
    try { N = JSON.parse(text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text); } catch (e) { return dkMsg('✖ JSON として読めません：' + esc(e.message) + (PLAZA ? '<br>AI の返事の { から } までを、まるごとコピーしてね' : '')); }
    if (!N || !N.id) return dkMsg('✖ デッキの id がありません');
    /* WORD PLAZA は英語のアプリ：書きもれた設定を英語のものにする */
    if (PLAZA) { N.lang = N.lang || 'en'; N.app = 'en'; N.skin = N.skin || 'avenue'; N.sound = N.sound || 'us'; N.brand = N.brand || 'WORD PLAZA'; }
    var old = window.VocabDecks && VocabDecks.get(N.id);
    if (!old) return finishImport(N, '読み込みました');
    var addN = (N.words || []).filter(function (w) { return !old.words.some(function (o) { return o.id === w.id; }); }).length;
    dkMsg('<p>「' + esc(old.title) + '」（' + old.words.length + '語）はもう読み込まれています。</p>' +
      '<button class="next" id="dkAdd">足す（新しい単語 ' + addN + '語・同じ単語は新しい内容に）</button>' +
      '<button class="ghost" id="dkRep">全部入れかえる（' + (N.words || []).length + '語に）</button><button class="ghost" id="dkNo">やめる</button>' +
      '<p class="note">どちらでも、育てたカードはそのまま引き継ぎます</p>');
    $('#dkAdd').addEventListener('click', function () { finishImport(mergeDeck(old, N), addN + '語を足しました'); });
    $('#dkRep').addEventListener('click', function () { finishImport(keepTalk(old, N), '入れかえました'); });
    $('#dkNo').addEventListener('click', function () { dkMsg(''); });
  }
  function finishImport(N, done, force) {
    if (window.Conj && Array.isArray(N.words)) N.words.forEach(function (w) { if (w && w.pos === 'v' && w.cj && !Conj.checkIrr(w.cj).length) Conj.addIrr(w.w, w.cj); });
    var r = window.DeckCheck ? DeckCheck.check(N, window.Conj) : { errors: [], warnings: [] };
    if (r.errors.length) return dkMsg('<p>✖ 直してから読み込んでください（' + r.errors.length + '件）</p><ul class="dk-list">' + r.errors.slice(0, 8).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>');
    /* 活用の注意は、下の「動詞の活用チェック」の一覧にまとめて出す（その場で直せる） */
    var other = r.warnings.filter(function (e) { return !/活用形として作れない|"reg": true/.test(e); }), vq = verbIssues(N);
    if ((other.length || vq.length) && !force) {
      dkMsg((other.length ? '<p>⚠ 注意が ' + other.length + ' 件あります（読み込みはできます）</p><ul class="dk-list">' + other.slice(0, 5).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' : '') +
        (vq.length ? '<div id="dkVq"></div>' : '') + '<button class="next" id="dkGo">読み込む</button>');
      if (vq.length) verbCheckList($('#dkVq'), N, vq, null);
      $('#dkGo').addEventListener('click', function () { finishImport(N, done, true); });
      return;
    }
    try { VocabDecks.save(N); } catch (e) { return dkMsg('✖ 保存できませんでした（端末の保存領域がいっぱい、またはプライベートブラウズ）'); }
    dkMsg('✔ 「' + esc(N.title) + '」を' + esc(done) + '（' + N.words.length + '語）。開きます…');
    setTimeout(function () { location.href = ENTRY + '?deck=' + encodeURIComponent(N.id); }, 900);
  }


  /* =========================================================
   * 🔍 動詞の活用チェック（読み込むとき・読み込んだあと）
   *  アプリが知らない動詞（表にも、つづりの決まりにもなく、cj もない）は規則動詞として活用する。
   *  語幹が変わる動詞などがまぎれていると、まちがった形で練習してしまう。形を並べて見せ、その場で直せるようにする。
   *  対象：① 規則動詞として活用する動詞（まだ確かめていないもの） ② 例文の { } の形が活用から作れない動詞
   *  確かめた印：「規則でOK」→ w.reg = true ／ 語幹の変化を選ぶ → w.cj = { stem, ir }
   * ========================================================= */
  function myDeck() { return !!(D.lang === 'es' && window.Conj && window.DeckCheck && window.VocabDecks && VocabDecks.get(D.id)); }
  function verbIssues(deck) {
    if (!window.Conj || !window.DeckCheck || (deck.lang || 'es') !== 'es') return [];   /* 活用はスペイン語だけ。英語の remember・consider も -er で終わる */
    var out = [];
    (deck.words || []).forEach(function (w) {
      if (!w || w.pos !== 'v' || !w.w || !/(ar|er|ir|ír)(se)?$/.test(w.w)) return;
      var m = w.ex && typeof w.ex[0] === 'string' && w.ex[0].match(/\{([^{}]+)\}/), f = m ? m[1] : null;
      var bad = f && !DeckCheck.isFormOf(f, DeckCheck.formsOf(w.w, Conj));
      if (bad || (!w.cj && !w.reg && !Conj.known(w.w))) out.push({ w: w, f: bad ? f : null });
    });
    return out;
  }
  var VK_SNAP = {};   /* 直す前のくせ（やり直すときに戻す） */
  function vkForms(w) {
    var F = function (t, p) { var f = Conj.form(w.w, t, p); return f ? String(f).replace(/^(me|te|se|nos|os) /, '') : '−'; };
    return '<span class="vk-t">現在</span>' + [F('pres', 0), F('pres', 1), F('pres', 3)].join('・') +
      '<span class="vk-t">点過去</span>' + F('pret', 2) + '<span class="vk-t">接続法</span>' + F('subj', 0);
  }
  function vkFree(w) { return !VK_SNAP[w.id] && !Conj.known(w.w) && !w.cj; }   /* 「規則でOK」を出せる（アプリもデッキもくせを知らない） */
  function vkRow(it, done) {
    var w = it.w, v = Conj.parse(w.w);
    var ST = [['ie', 'e→ie'], ['ue', /u[^aeiou]*$/.test(v.stem) && !/o[^aeiou]*$/.test(v.stem) ? 'u→ue' : 'o→ue']];
    if (v.cls === 'ir') ST.push(['i', 'e→i']);   /* e→i は -ir 動詞だけ */
    return '<li class="vk' + (done ? ' done' : '') + '" data-id="' + esc(w.id) + '">' +
      '<p class="vk-h"><b>' + esc(w.w) + '</b><small>' + esc(w.ja || '') + '</small></p>' +
      (it.f && !done ? '<p class="vk-warn">⚠ 例文の <b>' + esc(it.f) + '</b> が、この活用から作れない</p>' : '') +
      '<p class="vk-f">' + vkForms(w) + '</p>' +
      (done ? '<p class="vk-ok">✔ ' + esc(done) + '<button class="vk-undo">やり直す</button></p>' :
        '<div class="vk-b">' + (vkFree(w) ? '<button class="vk-reg">規則でOK</button>' : '') +
        ST.map(function (x) { return '<button class="vk-st" data-st="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>') +
      '</li>';
  }
  /* 🤖 AI にまかせる：診断をテキストにしてコピー → AI に貼る → AI の答え（JSON）をアプリに貼って反映。
   *  答えの形：<<<VERBCHECK {"動詞": "reg" | {cj} | "keep"} VERBCHECK>>>（cj の項目は Conj.checkIrr で確かめる） */
  function vkPrompt(deck, items) {
    var F = function (w, t, p) { var f = Conj.form(w.w, t, p); return f ? String(f).replace(/^(me|te|se|nos|os) /, '') : '−'; };
    var rows = items.map(function (it) {
      var w = it.w, ex = w.ex && typeof w.ex[0] === 'string' ? w.ex[0] : '';
      return '- ' + w.w + '（' + (w.ja || '') + '）\n' +
        '  いまの活用：現在 ' + [0, 1, 2, 3, 4, 5].map(function (p) { return F(w, 'pres', p); }).join(', ') +
        '／点過去 ' + [0, 2, 5].map(function (p) { return F(w, 'pret', p); }).join(', ') + '（yo, él, ellos）' +
        '／接続法 ' + [0, 3].map(function (p) { return F(w, 'subj', p); }).join(', ') + '（yo, nosotros）' +
        '／過去分詞 ' + F(w, 'perf', 0).replace(/^(he) /, '') + '\n' +
        (w.cj ? '  いまの cj：' + JSON.stringify(w.cj) + '\n' : '') +
        (ex ? '  例文：' + ex + (it.f ? '　⚠ { } の形 ' + it.f + ' が、いまの活用から作れない' : '') + '\n' : '');
    }).join('');
    return '【スペイン語 動詞の活用チェック】単語アプリ「' + (deck.title || '') + '」から\n' +
      '下の動詞は、アプリが活用のくせを知らないので、規則動詞として活用しています。1語ずつ、いまの活用が正しいかを辞書の活用表で確かめて、最後の形で答えてください。\n\n' +
      '■ 答え方（1語ずつ、どれか1つ）\n' +
      '- 規則動詞（いまの活用で正しい）→ "reg"\n' +
      '- 不規則 → くせ（cj）のオブジェクト。書ける項目：\n' +
      '  stem: "ie" | "ue" | "i"（語幹の母音の変化。強く読む所だけ）\n' +
      '  ir: "i" | "u"（-ir 動詞の点過去3人称・接続法 nosotros/vosotros・現在分詞の変化）\n' +
      '  yo: 直説法現在 yo の不規則形（接続法はここから作る）\n' +
      '  pretS: 点過去の強変化の語幹（例 traer → "traj"）\n' +
      '  futS: 未来・過去未来の語幹\n' +
      '  part: 過去分詞\n' +
      '  tu: 命令 tú の不規則形\n' +
      '  pres / pret / impf / subj: その時制の6つの形の配列（yo, tú, él, nosotros, vosotros, ellos）。上の項目で表せないとき\n' +
      '  例：entender {"stem":"ie"}／preferir {"stem":"ie","ir":"i"}／traer {"yo":"traigo","pretS":"traj"}\n' +
      '- 活用は正しいが、例文の { } の書きまちがい → "keep"（アプリでは直さない。デッキのファイルを直す）\n\n' +
      '■ 返す形（この3行の形だけを返してください。説明は要りません）\n' +
      '<<<VERBCHECK\n{"perder": {"stem":"ie"}, "hablar": "reg"}\nVERBCHECK>>>\n\n' +
      '■ 動詞（' + items.length + '語）\n' + rows;
  }
  function vkParse(text) {
    var m = /<<<VERBCHECK([\s\S]*?)VERBCHECK>>>/.exec(text), body = m ? m[1] : text, a = body.indexOf('{'), b = body.lastIndexOf('}');
    if (a < 0 || b < a) return null;
    try { return JSON.parse(body.slice(a, b + 1).replace(/[“”]/g, '"')); } catch (e) { return null; }
  }
  function vkCopy(text, btn) {
    var ok = function () { btn.textContent = '✔ コピーした（AI に貼ってください）'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { window.prompt('コピーしてください', text); });
    else window.prompt('コピーしてください', text);
  }
  /* 一覧を box に出す。save(w)：1語を直したら呼ぶ（読み込み前は null：読み込むときに一緒に保存される） */
  function verbCheckList(box, deck, items, save) {
    var DONE = {}, AIMSG = '';
    function draw() {
      var rest = items.filter(function (it) { return !DONE[it.w.id] && !it.f && vkFree(it.w); });
      box.innerHTML = '<p class="vk-lead">🔍 <b>確かめる動詞 ' + items.length + '語</b>　アプリが知らない動詞は、規則動詞として活用します。形がちがっていたら、語幹の変わり方をえらんでください。' +
        (items.some(function (it) { return it.f; }) ? '<br>⚠ は例文の形が作れない動詞です（例文の書きまちがいのことも）。' : '') +
        '<br><small>ほかの不規則（yo だけ不規則など）は、ファイルに cj を書いて読み込み直すか、下の 🤖 で AI にまかせてください。</small></p>' +
        '<div class="vk-ai"><p class="vk-ai-h">🤖 AI にまかせる</p><p class="vk-ai-s">① 診断をコピーして AI に貼る　② AI の答えを下に貼って「反映する」</p>' +
        '<button class="ghost" id="vkCopy">📋 診断をコピー</button>' +
        '<textarea id="vkPaste" rows="3" placeholder="AI の答え（<<<VERBCHECK … VERBCHECK>>>）をここに貼る"></textarea>' +
        '<button class="next" id="vkApply">反映する</button>' + (AIMSG ? '<p class="vk-ai-m">' + AIMSG + '</p>' : '') + '</div>' +
        '<ul class="vk-list">' + items.map(function (it) { return vkRow(it, DONE[it.w.id]); }).join('') + '</ul>' +
        (rest.length > 1 ? '<button class="ghost" id="vkAll">残り ' + rest.length + '語は全部 規則でOK</button>' : '');
      $$('.vk', box).forEach(function (li) {
        var it = items.filter(function (x) { return x.w.id === li.dataset.id; })[0], w = it.w, base = Conj.parse(w.w).base;
        var reg = $('.vk-reg', li), undo = $('.vk-undo', li);
        if (reg) reg.addEventListener('click', function () { w.reg = true; DONE[w.id] = '規則でOK'; if (save) save(w); draw(); });
        $$('.vk-st', li).forEach(function (b) {
          b.addEventListener('click', function () {
            if (!(w.id in VK_SNAP)) VK_SNAP[w.id] = { cj: w.cj ? JSON.parse(JSON.stringify(w.cj)) : null, irr: Conj.IRR[base] };
            var st = b.dataset.st, cj = {}, k;
            if (w.cj) for (k in w.cj) cj[k] = w.cj[k];
            cj.stem = st;
            if (Conj.parse(w.w).cls === 'ir') cj.ir = st === 'ue' ? 'u' : 'i'; else delete cj.ir;
            w.cj = cj; delete w.reg; Conj.addIrr(w.w, cj);
            DONE[w.id] = '語幹 ' + b.textContent + ' にした'; if (save) save(w); draw();
          });
        });
        if (undo) undo.addEventListener('click', function () {
          var sn = VK_SNAP[w.id];
          if (sn) {
            if (sn.cj) w.cj = sn.cj; else delete w.cj;
            if (sn.irr) Conj.IRR[base] = sn.irr; else delete Conj.IRR[base];
            delete VK_SNAP[w.id];
          }
          delete w.reg; delete DONE[w.id]; if (save) save(w); draw();
        });
      });
      $('#vkCopy', box).addEventListener('click', function () {
        vkCopy(vkPrompt(deck, items.filter(function (it) { return !DONE[it.w.id]; }).length ? items.filter(function (it) { return !DONE[it.w.id]; }) : items), this);
      });
      $('#vkApply', box).addEventListener('click', function () {
        var ans = vkParse($('#vkPaste', box).value), got = [], bad = [], k;
        if (!ans || typeof ans !== 'object') { AIMSG = '✖ 答えが読めませんでした。&lt;&lt;&lt;VERBCHECK から VERBCHECK&gt;&gt;&gt; までを、そのまま貼ってください。'; return draw(); }
        var low = {}; for (k in ans) low[k.trim().toLowerCase()] = ans[k];
        items.forEach(function (it) {
          var w = it.w, a = low[w.w.toLowerCase()], base = Conj.parse(w.w).base;
          if (a === undefined) a = low[base];
          if (a === undefined) return;
          if (a === 'keep') { DONE[w.id] = 'そのまま（例文はファイルで直す）'; got.push(w.w); return; }
          if (!(w.id in VK_SNAP)) VK_SNAP[w.id] = { cj: w.cj ? JSON.parse(JSON.stringify(w.cj)) : null, irr: Conj.IRR[base] };
          if (a === 'reg') {
            if (vkFree(w) || !Conj.known(w.w)) { delete w.cj; w.reg = true; if (VK_SNAP[w.id].irr) Conj.IRR[base] = VK_SNAP[w.id].irr; else delete Conj.IRR[base]; }
            DONE[w.id] = '規則でOK（AI）'; got.push(w.w);
          } else if (a && typeof a === 'object' && !Array.isArray(a)) {
            var er = Conj.checkIrr(a);
            if (er.length) { bad.push(w.w + '（' + er.join('・') + '）'); return; }
            var cj = {}; if (w.cj) for (k in w.cj) cj[k] = w.cj[k];
            for (k in a) cj[k] = a[k];
            w.cj = cj; delete w.reg; Conj.addIrr(w.w, a);
            DONE[w.id] = 'くせ ' + JSON.stringify(a) + '（AI）'; got.push(w.w);
          } else { bad.push(w.w + '（"reg"・"keep"・{ } のどれでもない）'); return; }
          if (save) save(w);
        });
        var still = items.filter(function (it) {
          if (!it.f || !DONE[it.w.id] || /^そのまま/.test(DONE[it.w.id])) return false;
          return !DeckCheck.isFormOf(it.f, DeckCheck.formsOf(it.w.w, Conj));
        }).map(function (it) { return it.w.w + ' の ' + it.f; });
        var miss = items.filter(function (it) { return !DONE[it.w.id]; }).length;
        AIMSG = '✔ ' + got.length + '語を反映した' + (miss ? '。まだ ' + miss + '語が残っている（もう一度コピーすると、残りだけ）' : '') +
          (bad.length ? '<br>✖ 読めなかった：' + esc(bad.join('、')) : '') +
          (still.length ? '<br>⚠ 直したあとも例文の形が作れない：' + esc(still.join('、')) + '（例文の書きまちがいかも）' : '');
        draw();
      });
      var all = $('#vkAll', box);
      if (all) all.addEventListener('click', function () {
        rest.forEach(function (it) { it.w.reg = true; DONE[it.w.id] = '規則でOK'; if (save) save(it.w); });
        draw();
      });
    }
    draw();
  }
  /* 読み込んだあと：いまのデッキの動詞を確かめる。直したら、端末のデッキにもすぐ保存する */
  function openVerbCheck() {
    var box = $('#sheetBody'), items = verbIssues(V.D0);
    box.innerHTML = '<p class="u-title">🔍 動詞の活用チェック</p><p class="note">「' + esc(D.title) + '」の動詞</p><div id="vkBox"></div><button class="ghost" id="vkBack">← デッキへ</button>';
    if (!items.length) $('#vkBox', box).innerHTML = '<p class="vk-lead">✔ 確かめる動詞はありません。どの動詞も、アプリが知っている活用か、確かめ済みです。</p>';
    else verbCheckList($('#vkBox', box), V.D0, items, function (w) {
      try {
        var st = VocabDecks.get(D.id); if (!st) return;
        st.words.forEach(function (x) {
          if (x.id !== w.id) return;
          if (w.cj) x.cj = w.cj; else delete x.cj;
          if (w.reg) x.reg = true; else delete x.reg;
        });
        VocabDecks.save(st);
      } catch (e) { /* 保存できない（容量など）：アプリを開いているあいだだけ効く */ }
    });
    $('#vkBack', box).addEventListener('click', function () { openDecks(); });
    $('#sheet .sh').scrollTop = 0;
  }

  /* =========================================================
   * 📤 登録済みの単語を書き出す（スペイン語の単語アプリだけ）
   *  この端末にあるスペイン語のデッキ（アプリに入っているもの・読み込んだもの・CHARLA で調べた語）の全語を、
   *  「デッキ・区間・語・品詞・意味・状態」の表（タブ区切り）にして、コピーまたはファイルに保存する。
   *  用途：AI に貼って、初級の語彙一覧とくらべて足りない分野を確かめる。
   *  状態は、それぞれのデッキの進み具合（vocab.<id>.v1）の単語カードから：
   *    未＝まだ会っていない　B・S・G・H＝ランク（出会った・顔なじみ・仲間・相棒）　卒＝卒業　＋知＝顔見知りチェックで「知ってた」
   * ========================================================= */
  function exportDecksEs(done) {
    var decks = [], own = [], wait = 0;
    var builtin = (VocabDecks.builtin || []).filter(function (b) { return b.app === 'es'; });
    var mine = VocabDecks.list().filter(function (d) { return (d.lang || 'es') === 'es'; });
    var v = ((document.querySelector('script[src*="vocab/js/decks.js"]') || {}).src || '').match(/\?v=[^&]+/);
    function fin() { if (--wait <= 0) done(decks.concat(own)); }
    wait = builtin.length + 1;
    builtin.forEach(function (b, i) {
      /* アプリに入っているデッキはファイルを読み直す（いっしょに出しているときも、元の形で） */
      var keep = window.VOCAB_DECK, sc = document.createElement('script');
      sc.src = b.src + (v ? v[0] : '');
      sc.onload = function () { if (window.VOCAB_DECK && window.VOCAB_DECK !== keep) decks[i] = window.VOCAB_DECK; window.VOCAB_DECK = keep; sc.remove(); fin(); };
      sc.onerror = function () { sc.remove(); fin(); };
      document.head.appendChild(sc);
    });
    mine.forEach(function (d) { var x = VocabDecks.get(d.id); if (x && x.words) own.push(x); });
    fin();
  }
  function exportText(decks) {
    if (V.flush) V.flush();   /* 保存はまとめて書くので、読む前に書いておく */
    var R = V.RANKS, rows = [], spell = {}, cnt = { all: 0, met: 0, grad: 0 };
    decks = decks.filter(Boolean);
    decks.forEach(function (dk) {
      var P = null; try { P = JSON.parse(localStorage.getItem(VocabDecks.progressKey(dk.id)) || 'null'); } catch (e) { /* 読めない記録は「未」 */ }
      var cards = (P && P.cards) || {}, sec = {};
      (dk.sections || []).forEach(function (s) { sec[s.id] = s.name; });
      var name = dk.title || dk.brand || dk.id;
      dk.words.forEach(function (w) {
        var c = cards[w.id], st = !c ? '未' : c.grad ? '卒' : (R[c.lv || 0] || R[0]).mark;
        if (c && c.known) st += '＋知';
        cnt.all++; if (c) cnt.met++; if (c && c.grad) cnt.grad++;
        spell[String(w.w).toLowerCase()] = 1;
        rows.push([name, sec[w.s] || w.s, w.w, POS[w.pos] || w.pos, w.ja].map(function (t) { return String(t == null ? '' : t).replace(/[\t\r\n]+/g, ' '); }).concat(st).join('\t'));
      });
    });
    var d = new Date(), ymd = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    return {
      ymd: ymd.replace(/-/g, ''), decks: decks.length, cnt: cnt, kinds: Object.keys(spell).length,
      text: '# ¡VAMOS! スペイン語の単語アプリ：登録済みの単語（' + ymd + ' 書き出し）\n' +
        '# デッキ ' + decks.length + '・のべ ' + cnt.all + '語（つづりの種類 ' + Object.keys(spell).length + '）・会った語 ' + cnt.met + '・卒業 ' + cnt.grad + '\n' +
        '# 状態：未＝まだ会っていない／B＝出会った／S＝顔なじみ／G＝仲間／H＝相棒／卒＝卒業／＋知＝顔見知りチェックで「知ってた」\n' +
        ['デッキ', '区間', '語', '品詞', '意味', '状態'].join('\t') + '\n' + rows.join('\n') + '\n'
    };
  }
  function openExport() {
    var box = $('#sheetBody');
    box.innerHTML = '<p class="u-title">📤 登録済みの単語を書き出す</p><p class="note">読みこみ中…</p>';
    $('#sheet .sh').scrollTop = 0;
    exportDecksEs(function (decks) {
      var X = exportText(decks), c = X.cnt;
      box.innerHTML = '<p class="u-title">📤 登録済みの単語を書き出す</p>' +
        '<p class="note">この端末にあるスペイン語のデッキ（CHARLA で調べた語も）の全部の語を、表にしました。AI に貼って、足りない分野を確かめるのに使えます。</p>' +
        '<div class="ex-sum"><p><b>' + X.decks + '</b> デッキ・のべ <b>' + c.all + '</b> 語<small>（つづりの種類 ' + X.kinds + '）</small></p>' +
        '<p>会った語 <b>' + c.met + '</b>・まだ <b>' + (c.all - c.met) + '</b>・卒業 <b>' + c.grad + '</b></p></div>' +
        '<button class="next" id="exCopy">📋 コピーする</button>' +
        '<button class="ghost" id="exSave">💾 ファイルに保存（.tsv）</button>' +
        '<p class="ex-msg" id="exMsg" aria-live="polite"></p>' +
        '<details><summary>中身を見る（コピーがうまくいかないとき、ここから選んでコピー）</summary><textarea id="exText" rows="8" readonly></textarea></details>' +
        '<button class="ghost" id="exBack">← デッキへ</button>';
      $('#exText', box).value = X.text;
      var say = function (t) { $('#exMsg', box).textContent = t; };
      $('#exCopy', box).addEventListener('click', function () {
        var fb = function () { var t = $('#exText', box); t.parentNode.open = true; t.focus(); t.select(); say('自動でコピーできませんでした。下の枠が選ばれた状態なので、そのままコピーしてください'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(X.text).then(function () { say('✔ コピーしました（' + c.all + '語）'); }, fb);
        else fb();
      });
      $('#exSave', box).addEventListener('click', function () {
        try {
          var url = URL.createObjectURL(new Blob(['﻿' + X.text], { type: 'text/tab-separated-values;charset=utf-8' })), a = document.createElement('a');
          a.href = url; a.download = 'vamos-words-' + X.ymd + '.tsv'; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          say('✔ 保存しました（vamos-words-' + X.ymd + '.tsv）');
        } catch (e) { say('保存できませんでした。「コピーする」を使ってください'); }
      });
      $('#exBack', box).addEventListener('click', function () { openDecks(); });
    });
  }

  /* =========================================================
   * 💫 身に付いた瞬間（出会って捕まえたとき・野生から取り戻したとき・卒業したとき）
   *  画面いっぱいの短い場面。単語キャラが遠くから自キャラのとなりへ来て、色が戻り、言葉がゆっくり浮かぶ。
   *  「次に会うのは約○日後（前は約○日）」で、記憶が強くなったことを数字でも見せる。
   *  すぐ消えないよう、少し待ってから「タップでつづける」（読む時間・実感する時間をとる）
   * ========================================================= */
  var BOND = {
    meet: { eye: ['身に付いた！', 'あなたの言葉になった', '覚えた！'], line: ['もう、知らない単語じゃない。', 'この単語は、もうあなたのもの。', '最初の一歩。次に会えたら、もっと仲良くなれる。'] },
    back: { eye: ['おかえり！', '取り戻した！', '思い出せた！'], line: ['忘れかけても、ちゃんと戻ってきた。', '思い出せた分だけ、前より強くなった。', '一度忘れかけた言葉ほど、深く残る。'] },
    grad: { eye: ['卒業！'], line: ['何度も思い出せたから、ふだんの復習は卒業。\nこれからは、ときどき顔を見せに来る。'] }
  };
  function daysText(d) { return d < 1 ? '約' + Math.max(1, Math.round(d * 24)) + '時間' : '約' + (d < 10 ? Math.round(d * 10) / 10 : Math.round(d)) + '日'; }
  function bondMoment(o, done) {
    var w = o.w, k = BOND[o.kind], el = document.createElement('div');
    /* 🎓 2体以上の合同卒業式：卒業生が主役なので、自キャラと見送りの子は出さない。並べるのは5体まで（4体は2+2、5体は奥2＋手前3） */
    var many = o.group, shown = many ? many.slice(0, 5) : [], rows = shown.length > 3 ? [shown.slice(0, 2), shown.slice(2)] : [shown];
    var gd = o.kind === 'grad' && !o.group && V.card(w.id) && V.card(w.id).cap ? Math.round((Date.now() - V.card(w.id).cap) / 864e5) : 0;
    var mem = o.kind === 'grad' ? (gd > 0 ? '🎓 出会ってから ' + gd + '日' : '') + (townOn() ? (gd > 0 ? '　' : '') + '🌼 広場に花が咲くよ' : '')
      : o.next != null ? '🌱 次に会うのは ' + daysText(o.next) + '後' + (o.prev != null ? '（前は ' + daysText(o.prev) + '）' : '') : '';
    el.id = 'bond'; el.className = 'bond k-' + o.kind + (many ? ' k-many' : '');
    var tail = '<p class="bond-line">' + esc(pick(k.line)) + '</p>' + (mem ? '<p class="bond-mem">' + esc(mem) + '</p>' : '') + '<p class="bond-go">タップでつづける</p>';
    el.innerHTML = '<div class="bond-glow"></div>' + (many
      ? '<p class="bond-eye"><small>' + many.length + '体 そろって</small>' + esc(pick(k.eye)) + '</p><div class="bond-grads">' + rows.map(function (r) {
          return '<div class="bg-row">' + r.map(function (x) { return '<span class="bg-one"><i class="bg-cap">🎓</i><span class="bg-ch">' + cs(x, { mood: 'wow', holo: true }) + '</span><b class="bg-w">' + esc(V.head(x)) + '</b></span>'; }).join('') + '</div>';
        }).join('') + '</div>' + (many.length > shown.length ? '<p class="bond-rest">ほか ' + (many.length - shown.length) + '体</p>' : '') + tail
      : '<div class="bond-stage"><span class="bond-me">' + Chara.me({ mood: 'happy' }) + '</span><span class="bond-bud">' + cs(w, { mood: o.kind === 'back' ? 'sleep' : 'wow', holo: o.kind === 'grad' }) + '</span></div>' +
        '<p class="bond-eye">' + esc(pick(k.eye)) + '</p><div class="bond-word">' + (o.label ? esc(o.label) : headHtml(w)) + '</div><div class="bond-ja">' + esc(o.ja || w.ja) + '</div>' +
        tail + (o.kind === 'grad' ? crowdHtml(w) : ''));
    document.body.appendChild(el);
    $$('.bg-w', el).forEach(function (t) { fitEl(t, [16, 15, 14, 13], [1, 1]); });   /* 長い語は字を小さく（それでも入らなければ折り返す） */
    if (o.kind === 'grad' && !many) fitEl($('.bond-word', el), [30, 27, 24, 21], [1, 2]);   /* 1人の場面の長い語も、せまい画面からはみ出さないように */
    document.body.classList.add('bonding');   /* 花びら・紙ふぶき（#fx）を、この場面の手前に */
    if (window.Snd) { if (o.kind === 'back') Snd.back(); else if (o.kind === 'grad') (Snd.grad ? Snd.grad() : Snd.levelUp(3)); else Snd.capture(); }
    /* 合同のときは読み上げない（人数分は長く、1語だけ読むのも変） */
    var sayT = many ? 0 : setTimeout(function () { Speech.say(o.say || V.head(w)); }, 500);
    var bud = $('.bond-bud', el), canGo = false, tl = null;
    function wake() {
      if (many) {
        $$('.bg-ch', el).forEach(function (c, i) { c.innerHTML = cs(shown[i], { mood: 'happy', holo: true }); c.classList.add('joined'); });
        FX.burst($('.bond-grads', el), 'tile', 36);
        if (G) G.fromTo($$('.bg-cap', el), { y: 10, scale: 0.3, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: o.quick ? 0.3 : 0.6, stagger: o.quick ? 0 : 0.08, ease: 'back.out(3)' });
        else $$('.bg-cap', el).forEach(function (c) { c.style.opacity = 1; });
        return;
      }
      bud.innerHTML = cs(w, { mood: 'happy', holo: o.kind === 'grad' }); bud.classList.add('joined'); FX.burst(bud, o.kind === 'meet' ? 'petal' : 'tile', 36);
      var h = document.createElement('span'); h.className = 'bond-heart'; h.textContent = o.kind === 'grad' ? '🎓' : o.kind === 'back' ? '💙' : '💛';
      $('.bond-stage', el).appendChild(h);
      if (G) G.fromTo(h, { y: 10, scale: 0.3, opacity: 0 }, { y: -30, scale: 1.2, opacity: 1, duration: 0.6, ease: 'back.out(3)' });
    }
    if (G && o.quick) {
      /* 🎓 その日の2回目から：約1秒で全員が見えて、すぐ閉じられる */
      tl = G.timeline()
        .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 })
        .fromTo(many ? $$('.bg-one', el) : bud, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'back.out(1.6)' }, 0.05)
        .fromTo($$('.bond-eye, .bond-word, .bond-ja, .bond-rest, .bond-line, .bond-mem, .bond-go', el), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.2)
        .add(function () { canGo = true; }, 0.25)
        .add(wake, 0.55)
        .add(function () { FX.rain('tile'); }, 0.55);
      if (!many) tl.fromTo($$('.bond-crowd span', el), { y: 90 }, { y: 0, duration: 0.35, stagger: 0.03, ease: 'back.out(1.8)' }, 0.2);
    } else if (G) {
      var come = many ? $$('.bg-one', el) : bud;
      tl = G.timeline()
        .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 })
        .fromTo($('.bond-glow', el), { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out' }, 0)
        .fromTo(come, { x: many ? 60 : 150, scale: 0.45, opacity: many ? 0 : 1, filter: o.kind === 'back' ? 'grayscale(1)' : 'none' }, { x: 0, scale: 1, opacity: 1, filter: 'grayscale(0)', duration: many ? 0.8 : 1.1, stagger: 0.08, ease: 'power2.out' }, 0.2)
        .add(wake, 1.3)
        .fromTo(many ? $('.bond-grads', el) : bud, { y: 0 }, { y: many ? -10 : -22, duration: 0.22, yoyo: true, repeat: 1, ease: 'power1.out' }, 1.3)
        .fromTo($('.bond-eye', el), { y: 14, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 1.0)
        .fromTo($$('.bond-word', el), { opacity: 0, letterSpacing: '0.4em' }, { opacity: 1, letterSpacing: '0em', duration: 0.9, ease: 'power3.out' }, 1.2)
        .fromTo($$('.bond-ja, .bond-rest', el), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 1.7)
        .fromTo($('.bond-line', el), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 2.1)
        /* 「もう、知らない単語じゃない。」が出はじめたら、タップで先へ進める（2026-11-29 依頼者。
         *  それより前の、キャラが来て色が戻る・音が鳴る所はごほうびなので飛ばさない＝v14 の失敗） */
        .add(function () { canGo = true; }, o.kind === 'grad' ? 3 : 2.1)
        .fromTo($('.bond-mem', el) || {}, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5 }, 2.4)
        .fromTo($('.bond-go', el), { opacity: 0 }, { opacity: 1, duration: 0.4, onComplete: function () { canGo = true; } }, 2.9);
      /* 🎓 卒業だけ：仲間の子たちが下から集まって見送る・紙ふぶき2回（出会い・取り戻しの場面とのちがいを、はっきりさせる。2026-12-22） */
      if (o.kind === 'grad') tl.fromTo($$('.bond-crowd span', el), { y: 90 }, { y: 0, duration: 0.5, stagger: 0.07, ease: 'back.out(1.8)' }, 1.4)
        .add(function () { FX.rain('tile'); }, 1.3).add(function () { FX.rain('petal'); }, 2.25);
    } else { wake(); canGo = true; }
    R2 = setTimeout(function () { canGo = true; }, 3400);   /* アニメーションが止まっていても進めるように */
    el.addEventListener('click', function () {
      if (!canGo) return;
      canGo = false;
      if (tl) tl.kill();   /* 途中で飛ばしたとき：残りの文字の出方を止めて、そのまま消える */
      clearTimeout(sayT);   /* すぐ閉じたとき、あとから読み上げない */
      if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) { /* 読み上げを止められない */ } }   /* 読み上げを次の画面に残さない */
      var end = function () { el.remove(); document.body.classList.remove('bonding'); done && done(); };
      if (G) G.to(el, { opacity: 0, duration: 0.3, onComplete: end }); else end();
    });
  }
  var R2 = 0;
  /* 卒業を見送る子たち：仲間・相棒・卒業の子から7体（足りなければ、ほかの集めた子） */
  function crowdHtml(w) {
    var ids = shuffle(Object.keys(S.cards).filter(function (id) { return id !== w.id && V.word(id); }));
    ids = ids.filter(function (id) { return S.cards[id].lv >= 2; }).concat(ids.filter(function (id) { return S.cards[id].lv < 2; })).slice(0, 7);
    return '<div class="bond-crowd">' + ids.map(function (id) { return '<span>' + cs(V.word(id), { mood: 'happy' }) + '</span>'; }).join('') + '</div>';
  }
  /* 🎓 卒業した子：学習・あそび場の途中では出さず、結果の前に1回だけ場面を見せる（何体いても1回）。
   *  その日の2回目からは短く。「今日は見せた」はこの端末だけで覚える（GRADDAY_KEY。同期しない） */
  var GRADDAY_KEY = 'vocab.gradday' + TSUF;
  function gradShownToday() {
    try { var t = V.today(); if (localStorage.getItem(GRADDAY_KEY) === t) return true; localStorage.setItem(GRADDAY_KEY, t); } catch (e) { /* 保存できない：毎回ふつうの長さ */ }
    return false;
  }
  function gradScene(then, list) {
    var g = (list || ses.grads || []).map(function (id) { return V.word(id); }).filter(Boolean);
    if (!g.length) return then();
    bondMoment({ w: g[0], kind: 'grad', group: g.length > 1 ? g : null, quick: gradShownToday() }, then);
  }

  /* ---- 🤝 なつかせる：もうすぐしおれる子に、しおれる前に会いに行く ----
   *  早めに会うと記憶の伸びは小さめ（研究どおり）。でも、まとめて覚えた日のあとの「山」を自分で崩せる */
  function careAll() { var q = V.soonList(24); return mixCj(q.filter(function (id) { return !V.isCj(id); }), q.filter(V.isCj)); }   /* 変化は4分の1まで */
  function blockCare(b, next) {
    runFights(careAll().slice(0, b.n), function (i, n) { return '🤝 ' + i + ' / ' + n; }, 'care', next);
  }

  /* =========================================================
   * ⚠ 緊急事態ボス（2026-10-11 ユーザーと決定）
   *  ・3〜4日に1回、ホームを開いたときだけ現れる（学習の途中には割り込まない）。単語が10語以上そろった翌日から
   *  ・ホームでは音を出さない。赤い警報の帯が、ときどき小刻みに揺れるだけ
   *  ・その日のうちなら何度でも挑める。翌日には静かに去る（逃しても何も失わない）
   *  ・ボスの体は、もうすぐしおれる子・しおれた子・弱い子 12語でできている（＝大きな「なつかせる」）
   *  ・90秒。正解するとパーツが砕けて単語キャラを助け出す。3連続でクリティカル（＋3秒）。まちがえると反撃（−5秒）
   *  ・正解はふだんの復習と同じに数える。勝ったら正解した語に長持ち＋15%のおまけ。まちがいでは記憶を下げない
   *  ・まわりのパーツの字は「？」でふせ、砕けた瞬間に語を見せる。今の問いのパーツも光らせない
   *    （2026-12-08 依頼者「答えばれてる」：光るパーツ＝答え、まわりに残っている語＝答え、で選べてしまっていた）
   *  ・🔥 怒りモード（2026-12-08 依頼者と決定）：その日のボスを倒したあと、その日のうちだけ再戦できる。
   *    60秒・16語（ボスの12語＋手ごわい子）。問いの形はふだんのボスと同じ（2026-12-10 依頼者「出題形式はノーマルと同じで」）。勝つと S.bossRage が1つ増える
   * ========================================================= */
  var BOSS_N = 12, BOSS_SEC = 90, RAGE_N = 16, RAGE_SEC = 60;
  var BOSS_NAMES = D.lang === 'en'
    ? [['忘却の魔物', 'オブリビオン'], ['霧の魔物', 'フォッグ'], ['居眠りの魔物', 'ドーズ'], ['迷子の魔物', 'ロスト']]
    : [['忘却の魔物', 'オルビード'], ['霧の魔物', 'ニエブラ'], ['眠りの魔物', 'スエーニョ'], ['迷子の魔物', 'ペルディード']];
  function dayStr() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function bossPool() {
    var seen = {}, out = [];
    function add(id) { if (!seen[id] && V.word(id) && V.card(id) && !V.grad(id)) { seen[id] = 1; out.push(id); } }
    V.soonList(72).forEach(function (id) { if (!V.isCj(id)) add(id); });
    wildQueue().forEach(function (id) { if (!V.isCj(id)) add(id); });
    Object.keys(S.cards).filter(function (id) { return V.word(id) && !S.cards[id].grad; })
      .sort(function (a, b) { return (V.memory(a).s || 0) - (V.memory(b).s || 0); }).forEach(add);
    return out;
  }
  /* 今日のボス（いなければ null）。出す日になっていたら、ここで呼び出す */
  function todaysBoss() {
    var now = Date.now(), b = S.boss;
    if (b && b.day === dayStr()) return b;
    var eligible = Object.keys(S.cards).filter(function (id) { return V.word(id) && !S.cards[id].grad; }).length >= 10;
    if (!eligible) return null;
    if (!S.bossNext) { S.bossNext = now + 20 * 3600e3; V.save(); return null; }   /* 最初のボスは翌日 */
    if (now < S.bossNext) return null;
    var ids = bossPool().slice(0, BOSS_N);
    if (ids.length < 8) { S.bossNext = now + 24 * 3600e3; V.save(); return null; }
    var nm = pick(BOSS_NAMES);
    S.boss = { day: dayStr(), ids: ids, title: nm[0], name: nm[1], won: false, tries: 0 };
    S.bossNext = now + (Math.random() < 0.5 ? 3 : 4) * 24 * 3600e3;
    V.save();
    return S.boss;
  }
  /* ---- 気づかせる（押しつけない）----
   *  spotOn(el)：ホームのその場所までスクロールして、まわりの輪を3回だけふわっと光らせる（直接は開かない。自分で入り方が分かるように）
   *  ① あそび場のおすすめ：来た日が4日以上で、まだ遊んでいなければ 🎯 ビンゴを1回だけ。
   *     そのあと来た日が3日たっても 🛡 おしかえせ で遊んでいなければ、おしかえせを1回だけ。どちらも「またこんど」で終わり
   *  ② ボスのいない日は、ボスの帯の場所に小さな一言（ホームを開くたびに次の一言へ。動かない・色は控えめ）
   *  記録：S.pshN（おしかえせで遊んだ回数）、S.nudge = { bingo: 来た日の数, push: 来た日の数 }、S.tipI */
  /* その場所までスクロールして止まったら、まわりに枠＋吹き出し（label）を約3秒だけ。画面は暗くしない（依頼者：スクロールすれば十分）。
   *  開くのは自分で選んだとき（ボタンはそのまま押せる） */
  function spotOff() { var o = document.getElementById('spot'); if (o) o.remove(); }
  function spotOn(el, label) {
    if (!el) return;
    spotOff();
    /* 画面のまん中へ（なめらかに。効かない機種のために、0.4秒たって動いていなければ一気に） */
    var y0 = scrollY, rr = el.getBoundingClientRect(), to = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, scrollY + rr.top + rr.height / 2 - innerHeight / 2));
    try { window.scrollTo({ top: to, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, to); }
    setTimeout(function () { if (Math.abs(to - y0) > 2 && Math.abs(scrollY - y0) < 2) window.scrollTo(0, to); }, 400);
    var last = null, n = 0;
    (function wait() {   /* スクロールが止まるまで待つ（最大 約1.5秒） */
      var top = el.getBoundingClientRect().top;
      if ((last === null || n < 5 || Math.abs(top - last) > 0.5) && n++ < 20) { last = top; return setTimeout(wait, 100); }
      var r = el.getBoundingClientRect(), pad = 6, o = document.createElement('div'), below = r.top + r.height / 2 < innerHeight / 2;
      o.id = 'spot';
      o.innerHTML = '<div class="spot-hole" style="left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px"></div>' +
        '<p class="spot-lb ' + (below ? 'below' : 'above') + '" style="left:' + Math.round(Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2))) + 'px;' + (below ? 'top:' + (r.bottom + pad + 10) : 'bottom:' + (innerHeight - r.top + pad + 10)) + 'px">' + esc(label || '👆 ここ') + '</p>';
      document.body.appendChild(o);   /* 画面は暗くしない・タップはそのまま下へ通す。約3秒でふっと消える */
      setTimeout(function () { o.classList.add('out'); }, 2800);
      setTimeout(function () { o.remove(); }, 3300);
    })();
  }
  function playTile() { return $('#alacarte [data-block="play"]'); }
  function nudgeKind() {
    var n = V.cameDays(), N = S.nudge || {};
    if (!N.bingo && n >= 4 && !S.bngN && !S.pshN && bngReady()) return 'bingo';
    if (!N.push && N.bingo && n - N.bingo >= 3 && !S.pshN && pshReady()) return 'push';
    return '';
  }
  function maybeNudge() {
    var k = nudgeKind(); if (!k) return;
    setTimeout(function () {
      if ($('#home').hidden || !$('#sheet').hidden || document.querySelector('.le-news-bg') || document.getElementById('bond') || nudgeKind() !== k) return;
      S.nudge = S.nudge || {}; S.nudge[k] = V.cameDays(); V.save();
      var box = $('#sheetBody');
      box.innerHTML = '<div class="ndg">' + (k === 'bingo'
        ? '<p class="ndg-ico">🎯</p><p class="u-title">思い出しビンゴ</p><p class="ndg-t">集めた子9人で遊べるよ。呼ばれたものに合うマスをタップするだけ。時間制限も、負けもなし。</p>'
        : '<p class="ndg-ico">🛡</p><p class="u-title">おしかえせ！</p><p class="ndg-t">下りてくる「わすれんぼう」のプラカードに合う子をタップして、おし返すあそび。とおされても、何も失わない。</p>') +
        '<p class="ndg-s">ホームの「🎈 あそび場」から、いつでも遊べる</p>' +
        '<button class="next" id="ndgGo">あそび場を見る</button><button class="ghost" id="ndgNo">またこんど</button></div>';
      $('#ndgGo', box).addEventListener('click', function () { closeSheet(); spotOn(playTile(), '🎈 あそび場は ここ'); });
      $('#ndgNo', box).addEventListener('click', closeSheet);
      $('#sheet').hidden = false;
      tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
    }, 900);
  }
  /* ボスのいない日の一言。その日に意味のあるものだけを順番に（同じものが続かない） */
  function homeTips() {
    var L = [], ev = evtToday(), pet = Object.keys(S.cards).filter(function (id) { return V.word(id) && petOk(id); })[0];
    if (!(S.day.date && S.day.exp)) L.push({ k: 'min', t: '⏱ まずは 5分、やってみる？', lb: '⏱ ここから 5分', el: function () { return $('.omakase [data-min="5"]'); } });
    if (bngReady() || pshReady() || pairReady()) L.push({ k: 'play', t: '🎈 あそび場で、集めた子と遊べる', lb: '🎈 あそび場は ここ', el: playTile });
    if (ev && !ev.done) L.push({ k: 'evt', t: '！ が出ている子を、タッチしてみよう', lb: '！ この子', el: function () { var b = $('#plaza .evt-bub'); return b && b.closest('.p-bud'); } });
    if (pet) L.push({ k: 'pet', t: '🤚 相棒の子は、広場でタッチするとなでられる', lb: '🤚 この子を タッチ', el: function () { return $('#plaza .p-bud[data-id="' + pet + '"]'); } });
    if (!roadInfo()) L.push({ k: 'road', t: '🗺 ロードマップで、いつまでに何語かを決められる', lb: '🗺 ロードマップは ここ', el: function () { return $('#hRoad'); } });
    if (V.caughtCount() >= 3) L.push({ k: 'dex', t: '📖 図鑑で、集めた子をながめられる', lb: '📖 図鑑は ここ', el: function () { return $('.dex-st'); } });
    return L;
  }
  var TIP = null;
  function renderTip(box) {
    var L = homeTips();
    if (!L.length) { box.hidden = true; TIP = null; return; }
    S.tipI = ((S.tipI || 0) + 1) % 1000;
    TIP = L[S.tipI % L.length];
    box.hidden = false;
    box.className = 'home-tip anim';
    box.innerHTML = '<span>' + esc(TIP.t) + '</span><small>›</small>';
  }
  function renderBossBanner() {
    var box = $('#hBoss'), b = todaysBoss();
    if (!b) return renderTip(box);
    TIP = null;
    box.hidden = false;
    box.className = 'boss-alert anim' + (b.won ? ' won' : '');
    box.innerHTML = b.won && b.rageWon
      ? '<span class="ba-ico">🏆</span><span><b>' + esc(b.title + ' ' + b.name) + ' を倒した！</b><small>怒りモードも撃破ずみ。また数日後に…</small></span>'
      : b.won
      ? '<span class="ba-ico">🏆</span><span><b>' + esc(b.title + ' ' + b.name) + ' を倒した！</b><small>今日のうちなら、怒りモードで再戦できる（60秒・' + RAGE_N + '語）</small></span><span class="ba-go rage">🔥 再戦 ▶</span>'
      : '<span class="ba-ico">⚠</span><span><b>緊急事態！ ' + esc(b.title) + '「' + esc(b.name) + '」が現れた</b><small>あなたの単語 ' + b.ids.length + '語でできた体を、90秒で砕け（約2分）</small></span><span class="ba-go">挑む ▶</span>';
  }

  /* ボスの姿（単語のパーツは HTML で周りに並べる） */
  function bossSvg() {
    return '<svg class="boss-svg" viewBox="0 0 200 200" aria-hidden="true">' +
      '<defs><radialGradient id="bg1" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#7a4fd0"/><stop offset="1" stop-color="#2b1850"/></radialGradient></defs>' +
      '<path d="M40 70 L28 30 L62 56 Z M160 70 L172 30 L138 56 Z" fill="#2b1850"/>' +
      '<path d="M100 36 C150 36 176 70 176 112 C176 160 142 184 100 184 C58 184 24 160 24 112 C24 70 50 36 100 36Z" fill="url(#bg1)" stroke="#1a0f33" stroke-width="4"/>' +
      '<ellipse cx="74" cy="100" rx="13" ry="16" fill="#ffd84d"/><ellipse cx="126" cy="100" rx="13" ry="16" fill="#ffd84d"/>' +
      '<ellipse class="boss-pupil" cx="76" cy="103" rx="5" ry="8" fill="#1a0f33"/><ellipse class="boss-pupil" cx="128" cy="103" rx="5" ry="8" fill="#1a0f33"/>' +
      '<path d="M70 142 q30 22 60 0 l-8 8 l-8 -6 l-7 7 l-7 -7 l-7 7 l-7 -7 l-8 6z" fill="#ff8fa3" stroke="#1a0f33" stroke-width="3" stroke-linejoin="round"/></svg>';
  }
  function startBoss(rage) {
    var b = todaysBoss(); if (!b || (rage ? !b.won || b.rageWon : b.won)) return;
    if (window.Sfx) Sfx.unlock();
    if (rage && !b.rids) {   /* 怒りモードの体：ボスの12語＋手ごわい子 */
      b.rids = b.ids.slice();
      bossPool().forEach(function (id) { if (b.rids.length < RAGE_N && b.rids.indexOf(id) < 0) b.rids.push(id); });
    }
    if (rage) b.rtries = (b.rtries || 0) + 1; else b.tries++;
    V.save();
    var SEC = rage ? RAGE_SEC : BOSS_SEC;
    var words = (rage ? b.rids : b.ids).map(function (id) { return V.word(id); }).filter(Boolean);
    var queue = shuffle(words.slice()), broken = {}, okIds = [], combo = 0, left = SEC * 1000, last = Date.now(), over = false, cur = null;
    go('bossScreen');
    var scr = $('#bossScreen');
    scr.classList.toggle('rage', !!rage);
    scr.innerHTML = '<header class="bs-head"><button class="bs-quit" aria-label="やめる">✕</button><div class="bs-time"><i></i><b>' + SEC + '</b></div><span class="bs-hp"></span></header>' +
      '<div class="bs-arena"><div class="bs-boss">' + bossSvg() + '</div>' +
      words.map(function (w, i) { var a = i / words.length * 6.283 - 1.57; return '<span class="bs-part" data-id="' + w.id + '" style="left:' + (50 + Math.cos(a) * 42).toFixed(1) + '%;top:' + (50 + Math.sin(a) * 40).toFixed(1) + '%">？</span>'; }).join('') +
      '</div><div class="bs-q"></div><div class="bs-saved"></div>';
    function hp() { $('.bs-hp', scr).innerHTML = (rage ? '🔥 ' : '') + esc(b.name) + '<br>残り ' + (words.length - Object.keys(broken).length) + ' / ' + words.length; }
    hp();
    if (window.Snd) Snd.appear();
    if (G) G.fromTo($('.bs-boss', scr), { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.8)' });
    FX.slam(rage ? 'RAGE BATTLE' : 'BOSS BATTLE', rage ? '怒りの「' + b.name + '」を ' + SEC + '秒で砕け！' : b.title + '「' + b.name + '」を ' + SEC + '秒で砕け！');
    var tick = setInterval(function () {
      if (over) return;
      var t = Date.now(); left -= t - last; last = t;
      var sec = Math.max(0, Math.ceil(left / 1000));
      $('.bs-time b', scr).textContent = sec;
      $('.bs-time i', scr).style.width = Math.max(0, Math.min(100, left / (SEC * 10))) + '%';
      $('.bs-time', scr).classList.toggle('low', sec <= 15);
      if (left <= 0) end(false);
    }, 100);
    $('.bs-quit', scr).addEventListener('click', function () { end(false, true); });
    function nextQ() {
      if (over) return;
      cur = queue.shift();
      if (!cur) return end(true);
      var w = cur, types = ['es2ja', 'ja2es'];
      if (Speech.ok()) types.push('listen');
      if (w.def) types.push('def2w');
      var t = pick(types), right, list, prompt;
      if (t === 'ja2es') { prompt = '<div class="bs-p ja">' + esc(w.ja) + '</div><p class="q-ask">' + T.inLang + '</p>'; right = V.head(w); list = shuffle([right].concat(others(w, 3, 'head'))); }
      else if (t === 'def2w') { prompt = '<div class="bs-p"><span class="q-def">' + glossify(w.def) + '</span></div><p class="q-ask">この説明の単語は？</p>'; right = V.head(w); list = shuffle([right].concat(others(w, 3, 'head'))); }
      else if (t === 'listen') { prompt = '<div class="bs-p"><button class="big-say" data-say="' + esc(V.head(w)) + '">🔊</button></div><p class="q-ask">聞こえた単語の意味は？</p>'; right = w.ja; list = shuffle([right].concat(others(w, 3, 'ja'))); }
      else { prompt = '<div class="bs-p">' + headHtml(w) + homoHtml(w) + '</div><p class="q-ask">意味は？</p>'; right = w.ja; list = shuffle([right].concat(others(w, 3, 'ja'))); }
      var q = $('.bs-q', scr);
      q.innerHTML = prompt + choiceHtml(list.map(esc), t === 'ja2es' || t === 'def2w' ? 'es' : '');
      fitCh(q);
      if (t === 'listen' || t === 'es2ja') Speech.say(V.head(w));
      var done = false;
      $$('.ch', q).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (done || over) return; done = true;
          var ok = list[+btn.dataset.i] === right;
          $$('.ch', q).forEach(function (x) { x.disabled = true; if (list[+x.dataset.i] === right) x.classList.add('right'); });
          if (ok) hit(w); else { btn.classList.add('wrong'); miss(w); }
          setTimeout(nextQ, ok ? 450 : 1100);
        });
      });
    }
    function hit(w) {
      combo++;
      broken[w.id] = 1; okIds.push(w.id);
      V.answer(w.id, true);   /* ふだんの復習と同じに数える */
      var part = $('.bs-part[data-id="' + w.id + '"]', scr);
      part.textContent = w.w; part.classList.add('open');   /* 砕ける前に、その子の語を見せる */
      setTimeout(function () { part.classList.add('broken'); }, 500);
      if (window.Snd) Snd.ok(combo);
      FX.burst(part, 'tile', 18);
      if (G) G.fromTo($('.bs-boss', scr), { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1.2,0.3)' });
      $('.bs-saved', scr).insertAdjacentHTML('beforeend', '<span class="bs-buddy">' + cs(w, { mood: 'happy' }) + '</span>');
      if (combo % 3 === 0) { left += 3000; FX.float($('.bs-time', scr), 'CRITICAL! +3秒', 'ok'); }
      else FX.float(part, T.praise[Math.min(T.praise.length - 1, combo - 1)], 'ok');
      hp();
    }
    function miss(w) {
      combo = 0; left -= 5000;
      queue.push(w);   /* あとでもう一度。記憶は下げない */
      if (window.Snd) Snd.ng();
      FX.shake(scr);
      FX.float($('.bs-time', scr), '反撃！ −5秒', 'exp');
      if (G) G.fromTo($('.bs-boss', scr), { scale: 1.15 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    }
    function end(won, quit) {
      if (over) return; over = true; clearInterval(tick);
      if (won) {
        okIds.forEach(function (id) { V.bonus(id, 1.15); });   /* 勝ったおまけ：長持ち＋15% */
        if (rage) { b.rageWon = true; S.bossRage = (S.bossRage || 0) + 1; }
        else {
          b.won = true;
          S.bossWins = (S.bossWins || []).concat([{ name: b.title + ' ' + b.name, day: b.day, words: okIds.length }]);
        }
      }
      V.save();
      var nm = newMarks();
      var el = document.createElement('div');
      el.id = 'bond'; el.className = 'bond ' + (won ? 'k-grad' : 'k-back');
      el.innerHTML = '<div class="bond-glow"></div><div class="bs-end-boss">' + bossSvg() + '</div>' +
        '<p class="bond-eye">' + (won ? '🏆 撃破！' : quit ? 'ボスは去っていった' : '⏱ 時間切れ…') + '</p>' +
        '<div class="bond-ja">' + (rage ? '怒りの' : esc(b.title)) + '「' + esc(b.name) + '」' + (won ? 'を倒した' : '「また来るぞ…」') + '</div>' +
        '<p class="bond-line">' + (okIds.length ? '助け出した単語 <b>' + okIds.length + '語</b>' + (won ? '。長持ちに＋15%のおまけ' : '。助けた子は、ちゃんと長持ちになった') : '記憶はそのまま。何も失っていない') + '</p>' +
        '<div class="bs-end-saved">' + okIds.map(function (id) { return '<span>' + cs(V.word(id), { mood: 'happy' }) + '<small>' + esc(V.word(id).w) + '</small></span>'; }).join('') + '</div>' +
        (won ? '<p class="bond-mem">' + (rage ? '🔥 怒りモード撃破 ' + S.bossRage + '回目' : 'ボス図鑑 ' + S.bossWins.length + '体目') + '</p>' : '<p class="bond-mem">今日のうちなら、何度でも挑める</p>') +
        nm.map(function (m) { return '<p class="bond-mem">🏅 あしあと　' + m.ico + ' ' + esc(m.text) + '</p>'; }).join('') + '<p class="bond-go">タップでホームへ</p>';
      document.body.appendChild(el); document.body.classList.add('bonding');
      if (window.Snd) (won ? Snd.levelUp(3) : Snd.finish());
      if (won) { FX.rain(); if (G) G.to($('.bs-end-boss', el), { scale: 0, rotate: 200, opacity: 0, duration: 1.2, delay: 0.4, ease: 'back.in(1.5)' }); }
      var canGo = false; setTimeout(function () { canGo = true; }, 1400);
      el.addEventListener('click', function () { if (!canGo) return; el.remove(); document.body.classList.remove('bonding'); go('home'); });
    }
    setTimeout(nextQ, 1200);
  }

  /* =========================================================
   * 結果
   * ========================================================= */
  function finish() {
    if (ses.ended) return;   /* ✕ でやめたあと、待っていた次の問いが終わっても、場面と結果を2回出さない */
    ses.ended = true; Speech.drop();
    var did = ses.caught.length + ses.ups.length + ses.ok + ses.ng + ses.met.length;
    if (!did) { go('home'); return; }
    albumNow();
    gradScene(showResult);
  }
  function showResult() {
    if (window.Snd) Snd.finish();
    go('done');
    var grown = []; ses.caught.concat(ses.ups, ses.backIds).forEach(function (id) { if (grown.indexOf(id) < 0) grown.push(id); });
    $('#dTitle').textContent = ses.caught.length || ses.ups.length ? T.titleA : T.titleB;
    var lines = [];
    var cWords = ses.caught.filter(function (id) { return !V.isCj(id); }).length, cCj = ses.caught.length - cWords;
    if (cWords) lines.push('📖 図鑑に <b>' + cWords + '枚</b> 追加');
    if (cCj) lines.push('🔁 変化の型を <b>' + cCj + 'つ</b> 覚えた');
    if (ses.ups.length) lines.push('✨ <b>' + ses.ups.length + '枚</b> が進化');
    if (ses.grads.length) lines.push('🎓 <b>' + ses.grads.length + '体</b> が卒業（次は約4か月後に里帰り）');
    if (ses.backs) lines.push('🤝 野生から <b>' + ses.backs + '枚</b> 取り返した');
    if (ses.fixed) lines.push('🔁 にげた子を <b>' + ses.fixed + '体</b> 追いかけて取り返した');
    if (ses.hotNew) lines.push('🌶 手ごわい子が <b>' + ses.hotNew + '体</b>。次はちがう聞き方で会える');
    if (ses.hotGrad) lines.push('🎓 手ごわい子を <b>' + ses.hotGrad + '体</b>、卒業させた');
    if (ses.shiny) lines.push('✨ きらきらの子を <b>' + ses.shiny + '体</b> 思い出した（長持ち＋15%）');
    if (ses.met.length) lines.push('🌱 <b>' + ses.met.length + '語</b> と出会った');
    if (ses.met.length || ses.caught.length) { var rdl = roadLine(ses.road0); if (rdl) lines.push(rdl); }
    lines.push('⭐ <b>+' + ses.exp + ' EXP</b>（今日 +' + S.day.exp + '）');
    var rc = V.rankCounts();
    if (cWords || rc[0] + rc[1] + rc[2] + rc[3]) lines.push('🤝 単語は いま　出会い <b>' + (rc[0] + rc[1]) + '</b>・定着 <b>' + (rc[2] + rc[3]) + '</b>（仲間・相棒）');
    var skl = streakLine(); if (skl) lines.push(skl);
    if (V.cameDays()) lines.push('📅 会いに来た日　通算 <b>' + V.cameDays() + '日</b>');
    /* 🏅 あしあと（節目）：学習の途中には出さず、結果の画面でまとめて */
    var nm = newMarks();
    $('#dLines').innerHTML = nm.map(function (m) { return '<li class="mark-new">🏅 あしあと　<b>' + m.ico + ' ' + esc(m.text) + '</b></li>'; }).join('') + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    if (nm.length) setTimeout(function () { if (window.Snd) Snd.levelUp(2); FX.slam(T.mark, nm[nm.length - 1].text); }, 500);
    $('#dCards').innerHTML = grown.map(function (id) { return V.isCj(id) ? cjMini(id) : miniCard(V.word(id)); }).join('');
    /* 次回予告 */
    var soon = Object.keys(S.cards).filter(function (id) { return (!V.isCj(id) || V.cjLive(id)) && V.state(id) === 'fresh' && V.condition(id, Date.now() + 24 * 3600e3) < 0.75; }).length;
    var wilt = wildAll().length;
    var ntxt = ses.chunk ? '✔ ひと区切り、おわり。<b>今日はここまでで大丈夫。</b>' + (wilt ? '<br>まだ会いたいときは「もうひと区切り」' : '') :
      wilt ? '⚔ 野生戦の ひと区切り（' + Math.min(wilt, chunkSize()) + '体）に、いつでも会える' :
      soon ? '🔮 明日、<b>' + soon + '枚</b> がしおれ始めそう。そのときに思い出せると、大きく育つ' : '🔮 いまはみんな元気。明日また会おう';
    if (V.faceList().length) ntxt += '<br>👀 顔見知りチェックは あと ' + V.faceList().length + '語';
    $('#dNext').innerHTML = ntxt;
    $('#dMore').textContent = againOk() ? (ses.again.type === 'wild' ? 'もうひと区切り ▶' : BNAME[ses.again.type] + 'を もう1セット ▶') : minOk() ? ses.min + '分を もう1回 ▶' : wilt ? 'もうひと区切り ▶' : 'もう5分 ▶';
    niteIds = niteCands();   /* 🌙 おやすみ前の3体（控えめなボタン。1語もなければ出さない） */
    var nb = $('#dNite'); nb.hidden = !niteIds.length; nb.disabled = false; nb.textContent = '🌙 おやすみ前に、' + niteIds.length + '体だけ顔を見る';
    if (G) G.fromTo('#done .anim, #dCards .mini', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.6)' });
    if (ses.caught.length + ses.ups.length >= 3 || nm.length) FX.rain();
    twinBtn();
  }

  /* 同じモードを、もう一回できるか（やる語が残っているか）。残っていなければ、ふだんの「もうひと区切り／もう5分」 */
  function againOk() {
    var a = ses && ses.again; if (!a) return false;
    var left = { face: function () { return V.faceList().length; }, meet: function () { return V.meetList().length; }, care: function () { return careAll().length; },
      exfill: function () { return exCands().length; }, wild: function () { return wildAll().length; }, conj: function () { return true; } }[a.type];
    return !!(left && left());
  }
  function startAgain() { var a = ses.again; start([Object.assign({}, a)], ses.label, a); }
  /* おまかせ（1・5・10分）：結果の画面の「続ける」は、同じ分数でもう1回組み直す（その時の気分の設定で）。
   *  それまでは、野生が残っていると野生戦だけの「ひと区切り」になっていた（2026-12-05 依頼者「10分・しっかりで続けると、野生戦だけになってない？」） */
  function startMin(m) {
    var plan = makePlan(m);
    start(plan, m + '分');
    if (plan.length && ses) ses.min = m;
  }
  function minOk() { return !!(ses && ses.min && makePlan(ses.min).length); }

  /* =========================================================
   * 🏅 あしあと（節目のお祝い）
   *  「残り○語」のように先の数で急かさない。届いたときにだけ祝い、図鑑に残す（減らない・失わない）。
   *  会いに来た日は通算（連続記録ではないので、休んでも途切れない）
   * ========================================================= */
  function markDefs() {
    var rc = V.rankCounts(), out = [];
    function steps(key, ico, val, arr, label) { arr.forEach(function (n) { out.push({ id: key + n, ico: ico, text: label(n), ok: val >= n }); }); }
    steps('dex', '📖', V.caughtCount(), [10, 30, 50, 100, 200, 300, 500, 1000], function (n) { return '図鑑 ' + n + '語'; });
    steps('set', '🤝', rc[2] + rc[3], [5, 10, 30, 50, 100, 200, 500], function (n) { return '定着 ' + n + '語（仲間・相棒）'; });
    steps('grad', '🎓', V.gradCount(), [1, 10, 30, 50, 100, 300], function (n) { return n === 1 ? 'はじめての卒業' : '卒業 ' + n + '語'; });
    steps('day', '📅', V.cameDays(), [3, 7, 14, 30, 50, 100, 200, 365], function (n) { return '通算 ' + n + '日 会いに来た'; });
    steps('stk', '🔥', V.streak().n, [7, 14, 30, 60, 100], function (n) { return 'つづいて ' + n + '日'; });   /* 休んでも続く連続記録。「あと○日」は出さない */
    steps('boss', '🏆', (S.bossWins || []).length, [1, 5, 10, 30], function (n) { return n === 1 ? 'はじめてのボス撃破' : 'ボス撃破 ' + n + '体'; });
    steps('rage', '🔥', S.bossRage || 0, [1, 5, 10], function (n) { return n === 1 ? '怒りのボスを倒した' : '怒りのボス撃破 ' + n + '回'; });
    steps('bngH', '🎯', S.bngHard || 0, [1, 5, 10, 30], function (n) { return 'ビンゴ・ハード ' + n + '回 ぜんぶうめた'; });
    steps('pshH', '🛡', S.pshHard || 0, [1, 5, 10, 30], function (n) { return 'おしかえせ・ハード ' + n + '回 クリア'; });
    /* あとから足した遊び・できごと（2026-12-07 依頼者「追加された要素から新しい足あとを」）。すでに届いていた分は、次に図鑑を開いたときにまとめて祝う */
    steps('bng', '🎯', S.bngN || 0, [1, 10, 30, 100], function (n) { return 'ビンゴで ' + n + '回 遊んだ'; });
    steps('psh', '🛡', S.pshN || 0, [1, 10, 30, 100], function (n) { return 'おしかえせで ' + n + '回 遊んだ'; });
    steps('pair', '🔗', S.pairN || 0, [1, 10, 30, 100], function (n) { return 'つないで！で ' + n + '回 遊んだ'; });
    steps('twn', '🎭', S.twinN || 0, [1, 10, 30, 100], function (n) { return 'そっくりさんで ' + n + '回 遊んだ'; });
    steps('twk', '★', Object.keys(S.twin || {}).filter(function (k) { return S.twin[k].n >= 2; }).length, [1, 5, 10, 30, 100], function (n) { return 'そっくりさんを ' + n + '組 見分けた'; });
    var ev = S.evt || {}, hs = ev.hearts || {};
    steps('evt', '💬', (ev.log || []).length, [1, 10, 30, 100], function (n) { return 'ふれあい ' + n + '回'; });
    steps('deco', '🎀', Object.keys(hs).filter(function (k) { return hs[k] >= 3; }).length, [1, 5, 10, 30], function (n) { return 'かざりの子 ' + n + '体'; });
    if (CU) steps('cjt', '🔁', Object.keys(S.cards).filter(V.isType).length, [10, 30, 50, 100], function (n) { return '変化の型 ' + n + 'つ'; });
    if (CU) steps('cj', '🔁', Object.keys(S.cards).filter(function (id) { return V.isCj(id) && !V.isType(id); }).length, [10, 50, 100, 300, 500], function (n) { return '活用 ' + n + '形を覚えた'; });
    D.sections.forEach(function (sec) {
      var ws = D.words.filter(function (w) { return w.s === sec.id; });
      if (ws.length >= 5) out.push({ id: 'sec:' + sec.id, ico: '🗺', text: '「' + sec.name + '」をぜんぶ図鑑に', ok: ws.every(function (w) { return V.card(w.id); }) });
    });
    return out;
  }
  /* 新しく届いた節目。はじめて数えるとき（この仕組みが入る前からの記録）は、祝わずに記録だけする */
  function newMarks(silent) {
    var first = !S.marks; S.marks = S.marks || {};
    var got = markDefs().filter(function (m) { return m.ok && !S.marks[m.id]; });
    got.forEach(function (m) { S.marks[m.id] = Date.now(); });
    if (got.length || first) V.save();
    return first || silent ? [] : got;
  }
  /* 図鑑のあしあと：最近の6つ（新しいものが先）だけ。ぜんぶは「すべて見る」で、種類ごとに（2026-12-07 依頼者「増えすぎて見えづらい」）。
   *  図鑑を開いたとき、前に開いたあとに届いたあしあと（S.marksSeen より新しい）に NEW をつけ、そこだけをポンと出して祝う（動くのはそこだけ） */
  var MK_NEW = {}, mkPop = 0, MK_SHOW = 6;
  function marksOnOpen() {
    var first = !S.marks;
    if (S.marksSeen == null) S.marksSeen = Date.now() - 1;   /* はじめて：いまから届く分だけ祝う */
    newMarks(true);
    MK_NEW = {}; mkPop = 0;
    if (!first) Object.keys(S.marks).forEach(function (id) { if (S.marks[id] > S.marksSeen) { MK_NEW[id] = 1; mkPop++; } });
    S.marksSeen = Date.now(); V.save();
    if (mkPop && dexTab === 'conj') dexTab = 'words';   /* あしあとは単語のタブに出る */
  }
  function marksGot() { return markDefs().filter(function (m) { return S.marks && S.marks[m.id]; }); }
  function mkChip(m, i, pop) {
    var nw = MK_NEW[m.id];
    return '<span class="mk' + (nw ? ' new' + (pop ? ' pop' : '') : '') + '"' + (nw && pop ? ' style="animation-delay:' + (0.15 + i * 0.12).toFixed(2) + 's"' : '') + '>' + m.ico + ' ' + esc(m.text) + (nw ? '<i class="mk-nw">NEW</i>' : '') + '</span>';
  }
  function marksHtml() {
    var got = marksGot().sort(function (a, b) { return S.marks[b.id] - S.marks[a.id]; });
    if (!got.length) return '';
    var n = 0; Object.keys(MK_NEW).forEach(function () { n++; });
    var show = got.slice(0, Math.max(MK_SHOW, n)), pop = mkPop > 0;
    mkPop = 0;   /* ポンと出すのは、開いたときの1回だけ（タブを切りかえても、もう動かさない） */
    return '<div class="marks"><p class="u-cap">🏅 あしあと<small>届いた節目。減らない・なくならない</small></p>' +
      (n ? '<p class="mk-cele">🎉 新しいあしあと <b>' + n + '個</b></p>' : '') +
      '<div class="mk-list">' + show.map(function (m, i) { return mkChip(m, i, pop); }).join('') + '</div>' +
      (got.length > show.length ? '<button class="ghost mk-all" id="mkAll">すべて見る（' + got.length + '個）›</button>' : '') + '</div>';
  }
  var MK_GROUPS = [['📖 図鑑・定着・卒業', /^(dex|set|grad)\d/], ['📅 会いに来た日', /^(day|stk)\d/], ['🔁 活用', /^cj\d/], ['🎈 あそび場・ボス', /^(boss|rage|bng|psh|pair|bngH|pshH|twn|twk)\d/], ['💬 ふれあい', /^(evt|deco)\d/], ['🗺 区間をぜんぶ図鑑に', /^sec:/]];
  function openMarks() {
    var got = marksGot().sort(function (a, b) { return S.marks[a.id] - S.marks[b.id]; });
    $('#sheetBody').innerHTML = '<p class="u-title">🏅 あしあと　' + got.length + '個</p><p class="note">届いた節目。減らない・なくならない</p>' + MK_GROUPS.map(function (g) {
      var ms = got.filter(function (m) { return g[1].test(m.id); }); if (!ms.length) return '';
      return '<div class="mk-group"><p class="mk-gh">' + g[0] + '<small>' + ms.length + '</small></p><div class="mk-list">' + ms.map(function (m) {
        return g[1].source.indexOf('sec') >= 0 ? '<span class="mk' + (MK_NEW[m.id] ? ' new' : '') + '">' + esc(m.text.replace('をぜんぶ図鑑に', '')) + (MK_NEW[m.id] ? '<i class="mk-nw">NEW</i>' : '') + '</span>' : mkChip(m, 0, false);
      }).join('') + '</div></div>';
    }).join('');
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }

  /* =========================================================
   * 📖 図鑑
   * ========================================================= */
  function miniCard(w) {
    var c = V.card(w.id);
    if (!c) return '<button class="mini none" data-id="' + w.id + '"><span class="no">' + (w.i + 1) + '</span>' + cs(w, { mood: 'none' }) + '</button>';
    var st = shownState(w.id);
    return '<button class="mini' + gcls(w) + ' r-' + V.RANKS[c.lv].id + ' st-' + st + '" data-id="' + w.id + '" style="--cond:' + V.condition(w.id).toFixed(2) + '">' +
      '<span class="no">' + V.RANKS[c.lv].mark + ' ' + (w.i + 1) + '</span>' + (st !== 'fresh' ? '<span class="stb">' + (st === 'nap' ? '💤' : st === 'wild' ? '🍂' : '🥀') + '</span>' : '') + (V.hot(w.id) ? '<span class="hot-mk">🌶</span>' : '') +
      cs(w, { mood: moodOfShown(st), holo: c.lv === 3 }) + '<span class="mw">' + headHtml(w) + '</span><span class="mj">' + esc(w.ja) + '</span>' + pipsHtml(w) + '<span class="rb">' + (c.grad ? '🎓 卒業' : V.RANKS[c.lv].rel) + '</span></button>';
  }
  var dexTab = 'words';
  function renderDex() {
    refreshChunk();
    $$('.x-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === dexTab); });
    $('#xLegend').hidden = dexTab !== 'words';
    if (dexTab === 'conj') { $('#xBody').innerHTML = '<p class="x-legend">変化の型。色＝ランク（B・S・G・H）、点線＝まだ覚えていない型。タップで活用表</p>' + cjMatrix(); return; }
    var got = V.caughtCount();
    $('#xCount').textContent = got + ' / ' + D.words.length;
    /* 大きなデッキ（参考書連動版など）は課ごとにたたみ、開いた課だけカードを描く */
    var big = D.words.length > 120, r = S.settings.range || [], firstOpen = null;
    if (big && !r.length) D.sections.some(function (sec) { var ws = D.words.filter(function (w) { return w.s === sec.id; }); if (ws.some(function (w) { return !V.card(w.id); })) { firstOpen = sec.id; return true; } return false; });
    $('#xBody').innerHTML = marksHtml() + D.sections.map(function (sec) {
      var ws = D.words.filter(function (w) { return w.s === sec.id; });
      var g = ws.filter(function (w) { return V.card(w.id); }).length;
      var open = !big || r.indexOf(sec.id) >= 0 || sec.id === firstOpen;
      return (D.with && sec.head ? '<p class="x-dk">' + esc(sec.head) + '</p>' : '') + '<details class="xsec" data-sec="' + esc(sec.id) + '"' + (open ? ' open' : '') + '><summary><h3>' + esc(sec.name) + (sec.ref ? '<i>' + esc(sec.ref) + '</i>' : '') + '<small>' + g + ' / ' + ws.length + '</small></h3></summary>' +
        '<div class="grid">' + (open ? ws.map(miniCard).join('') : '') + '</div></details>';
    }).join('');
    $$('#xBody .xsec').forEach(function (d) {
      d.addEventListener('toggle', function () {
        var grid = $('.grid', d);
        if (d.open && !grid.firstChild) grid.innerHTML = D.words.filter(function (w) { return w.s === d.dataset.sec; }).map(miniCard).join('');
      });
    });
    if (G) G.fromTo($$('#xBody .mini').slice(0, 40), { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, stagger: 0.012, ease: 'back.out(2)' });
  }
  function openSheet(id) {
    if (V.isCj(id)) return openCjSheet(id);
    var w = V.word(id), c = V.card(id), box = $('#sheetBody');
    if (!c) {
      box.innerHTML = '<div class="sh-none"><div class="sh-sil">' + cs(w, { mood: 'none' }) + '</div><p>No.' + (w.i + 1) + '　まだ出会っていない単語</p><p class="note">' + (V.SEC[w.s].known ? '👀 顔見知りチェック' : '🌱 出会い') + 'で会えるよ</p></div>';
    } else {
      var st = V.state(id), cond = Math.round(V.condition(id) * 100);
      box.innerHTML = '<div class="q-card big' + gcls(w) + ' r-' + V.RANKS[c.lv].id + '"><span class="qtag">No.' + (w.i + 1) + (V.hot(id) ? ' 🌶' : '') + '</span><div class="q-word">' + headHtml(w) + '</div>' + sayBtn(V.head(w)) +
        useHtml(w) + '<small class="pos">' + POS[w.pos] + '</small>' + refHtml(w) + '</div><div class="meaning">' + esc(w.ja) + '</div>' + trackHtml(w, nowClose(id), Chara.moodOf(st)) + evtSheetHtml(id) + formsHtml(w) + memoHtml(w, true) + gaugeHtml(w) +
        memLine(null, V.memory(id)) +
        '<div class="cond"><span>コンディション</span><div class="gbar c"><i style="width:' + cond + '%"></i></div><b>' + (st === 'fresh' ? '元気' : !chunkSet[id] ? '💤 お昼寝中' : st === 'wilt' ? '🥀 しおれかけ' : '🍂 野生に戻りかけ') + '</b></div>' +
        (st !== 'fresh' && !chunkSet[id] ? '<p class="note">' + ((V.memory(id) || {}).s >= 14 ? '記憶が強い子なので、少し待っても大丈夫。' : '順番を待っている。') + 'そのうち野生戦で会える（いま会いに行ってもいい）</p>' : '') +
        (st !== 'fresh' ? '<button class="next rescue" data-id="' + id + '">🚑 救出する</button>' : '');
      var rb = $('.rescue', box);
      if (rb) rb.addEventListener('click', function () { closeSheet(); start([{ type: 'rescue', id: id }]); });
      bindNoteEdit(box, w);
      $$('.fchip[data-cj]', box).forEach(function (b) { b.addEventListener('click', function () { openCjSheet(b.dataset.cj, w); }); });
    }
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  var sheetThen = null;   /* シートを閉じたあとにすること（あそび場の「まちがえた語」→ 結果） */
  function closeSheet() { $('#sheet').hidden = true; $('#sheet .sh').classList.remove('nite', 'miss-rv'); document.body.classList.remove('hot-typing'); if (sheetThen) { var f = sheetThen; sheetThen = null; f(); } }

  function toast(t, sub) {
    var el = document.createElement('div'); el.className = 'toast'; el.innerHTML = '<b>' + esc(t) + '</b><small>' + esc(sub || '') + '</small>';
    document.body.appendChild(el);
    tw(el, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 });
    setTimeout(function () { el.remove(); }, 3000);
  }

  /* =========================================================
   * 🎈 あそび場 → 🎯 思い出しビンゴ（いつもの流れ＝出会い・野生戦には混ぜない。ホームのタイルから始める）
   *  ・集めた語（活用カードは除く）が9語以上あるときだけ。盤は3×3。もうすぐしおれる子・しおれた子・手ごわい子を先に、足りない分はほかの子から。
   *    卒業した子は入れない。同じ意味・同じつづりの語は同じ盤に入れない
   *  ・遊ぶたびに向きが交互に：A＝盤が「意味」・呼び出しが「語」／B＝盤が「語」・呼び出しが「意味」
   *  ・最初にフリーのマスを1つ（その語は、その回は答えたことにしない）。呼ばれる順はランダム
   *  ・正解＝そのマスにその子のスタンプ（V.answer(true)。ふだんの復習と同じ計算）
   *  ・まちがい＝押したマスがゆれ、正しいマスが光る。V.answer(false) は、その語につき1回のゲームで最初の1度だけ。
   *    その語はあとでもう一度呼ばれる（2度目の正解は、6時間以内なら「覚え直し」の扱い。core.js）。とりちがえた相手は V.mixed
   *  ・1列そろったら ¡BINGO!（その列だけ跳ねる）→ つづけて全部うめる／ここで終わる。時間制限・負けはなし。途中でやめても答えた分は記録ずみ
   *  ・進化・取り戻し・卒業は、遊んでいる途中では知らせず、結果の画面でまとめて
   * ========================================================= */
  var BNG_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var BNG = null;
  function isDebug() { return /[?&]debug\b/.test(location.search); }
  /* 盤に入れる9語（足りなければ 9語に満たない配列を返す）。lenient：?debug のとき、足りない分は図鑑にない語で埋める */
  function bngPick(lenient, max) {
    var out = [], sp = {}, jj = {}, N = max || 9;
    function add(w) {
      if (!w || out.length >= N) return;
      var k = String(w.w).toLowerCase(), j = String(w.ja);
      if (sp[k] || jj[j]) return;
      sp[k] = jj[j] = 1; out.push(w);
    }
    /* 🎓 卒業した子：1週間以上会っていない子を、盤の2割まで（9語なら2・18語なら4）先に入れる */
    V.peekList().slice(0, Math.max(1, Math.round(N * 0.2))).forEach(function (id) { add(V.word(id)); });
    var have = Object.keys(S.cards).filter(function (id) { var w = V.word(id); return w && V.inRange(w) && !V.grad(id); });
    /* 順番：もうしおれた子 → もうすぐしおれる子・手ごわい子 → ほか（それぞれの中はばらばら）。
     *  前は最初の2つを区別なく混ぜていたので、しおれた子が後回しになっていた（2026-12-22。復習の不足はあそび場で補う、という依頼者の使い方に合わせた） */
    var pri = {}, wl = {};
    V.soonList(72).forEach(function (id) { if (!V.isCj(id)) pri[id] = 1; });
    V.wildList().forEach(function (w) { wl[w.id] = 1; });
    have.forEach(function (id) { if (V.hot(id)) pri[id] = 1; });
    shuffle(have.filter(function (id) { return wl[id]; })).concat(shuffle(have.filter(function (id) { return !wl[id] && pri[id]; })), shuffle(have.filter(function (id) { return !wl[id] && !pri[id]; }))).forEach(function (id) { add(V.word(id)); });
    if (lenient && out.length < N) shuffle(D.words.filter(function (w) { return !V.card(w.id); })).forEach(add);
    return out;
  }
  function bngReady() { return bngPick(isDebug()).length >= 9; }
  /* =========================================================
   * 🔥 ハード（ビンゴ・おしかえせ。2026-12-08 依頼者と決定）
   *  ・ビンゴ：3×3 で、1マスに2回当てるとスタンプ（5×5 は選ぶマスが多すぎて難しすぎた。2026-12-08 依頼者）。フリーのマスはなし。
   *    1回当てると、そのマスの語は新しい子に入れかわる（18語。同じ語を2回答えるのは、お気楽さが減り、時間あたりに育つカードも減る。2026-12-08 依頼者）。
   *    向きはふだんと同じく遊ぶたびに交互（盤＝語・呼び出し＝意味／盤＝意味・呼び出し＝語。2026-12-10 依頼者）。呼び出しの形もふだんと同じ（ときどき音だけ。2026-12-10 依頼者）。1回当てたマスは枠が赤くなり、上の ◆◇ が1つ光る（あと1回が見て分かる）。
   *    盤に、前にとりちがえた子どうし（V.mixOf）を先にならべる（見分けの練習）。1列そろっても止めず、ぜんぶうめるまでのタイムを記録（S.bngBest・自己ベスト）。
   *    時間制限・負けはなし
   *  ・おしかえせ：今と同じ3ステージで、クリアすれば終わり（エンドレスにはしない：最後は必ず負けて終わる形は好まない）。
   *    向きはふだんと同じく交互。少し速い。手札は8人で、とりちがえた子どうしが手札にそろいやすい
   *  ・どちらも、まちがえても記憶の記録は下げない（ボスと同じ。急いでのまちがいは、忘れたとは限らない）。
   *    まちがえた語は、そのあと正解しても記録しない（とりちがえた相手の記録と、終わりの「まちがえた語」には出る）
   * ========================================================= */
  function hardBtn(id, ok, label) { return ok ? '<button class="ghost hard-go" id="' + id + '">🔥 ' + label + '</button>' : ''; }
  /* ハードの18語（はじめの盤9＋入れかわる9）：とりちがえた子どうしを先に（6語まで）、残りはふだんの盤と同じ選び方で */
  var BNG_HARD_N = 18;
  function bngHardPick() {
    var base = bngPick(isDebug(), 40), out = [], sp = {}, jj = {};
    function ok(w) { return w && !sp[String(w.w).toLowerCase()] && !jj[String(w.ja)]; }
    function add(w) { if (out.length >= BNG_HARD_N || !ok(w)) return false; sp[String(w.w).toLowerCase()] = jj[String(w.ja)] = 1; out.push(w); return true; }
    base.forEach(function (w) {
      if (out.length >= 6 || out.indexOf(w) >= 0) return;
      var m = V.mixOf(w.id).filter(function (x) { return base.indexOf(x) >= 0 && out.indexOf(x) < 0 && x !== w && ok(x) && x.ja !== w.ja; })[0];
      if (m && ok(w)) { add(w); add(m); }
    });
    base.forEach(function (w) { if (out.indexOf(w) < 0) add(w); });
    return out;
  }
  function mmss(ms) { var t = Math.round(ms / 1000); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }

  function openPlay() {
    var box = $('#sheetBody'), ok = bngReady();
    box.innerHTML = '<p class="u-title">🎈 あそび場</p><p class="note bng-note">いつもの流れ（出会い・野生戦）とは別の、あそびの時間。やらなくても、何も失わない</p>' +
      '<div class="bng-game"><b>🎯 思い出しビンゴ</b><p>集めた子9人を、3×3のマスにならべて遊ぶ。呼ばれたものに合うマスをタップ。時間制限も、負けもなし。</p>' +
      (ok ? '<div class="bng-btns"><button class="next" id="bngGo">はじめる ▶</button>' + hardBtn('bngHard', bngHardPick().length >= BNG_HARD_N, 'ハード（1マスに2回）') + '</div>' : '<p class="note">あと少し集めると遊べる</p>') + '</div>' + pshOpenHtml() + pairOpenHtml() + twinOpenHtml();
    if (ok) $('#bngGo', box).addEventListener('click', function () { closeSheet(); startBingo(true); });
    if ($('#bngHard', box)) $('#bngHard', box).addEventListener('click', function () { closeSheet(); startBingo(true, null, true); });
    if ($('#pshGo', box)) $('#pshGo', box).addEventListener('click', function () { closeSheet(); startPush(0); });
    if ($('#pshHard', box)) $('#pshHard', box).addEventListener('click', function () { closeSheet(); startPush(0, true); });
    if ($('#twGo', box)) $('#twGo', box).addEventListener('click', function () { closeSheet(); startTwin(); });
    $$('.pair-n', box).forEach(function (b) { b.addEventListener('click', function () { closeSheet(); startPair(+b.dataset.n); }); });
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }

  function cellEl(i) { return $$('#bngBoard .bng-cell')[i]; }
  /* 文字を切らない。入らなければ、その要素だけ字を小さく（15 → 14 → 13 → 12px）。12px でも入らないときは折り返しを許し、行の高さを中身に合わせて伸ばす（同じ行のマスもそろって伸びる）。
   *  caps：[ふつうの字の大きさでの最大行数, 小さくしたときの最大行数] */
  function fitEl(t, sizes, caps) {
    t.style.fontSize = ''; t.classList.remove('bng-brk');
    function bad(small) { var fs = parseFloat(getComputedStyle(t).fontSize); return t.scrollWidth > t.clientWidth + 1 || t.offsetHeight > fs * 1.3 * caps[small ? 1 : 0] + 2; }
    if (!bad(false)) return;
    for (var i = 0; i < sizes.length; i++) { t.style.fontSize = sizes[i] + 'px'; if (!bad(true)) return; }
    t.classList.add('bng-brk');
  }
  function fitCells(root) {
    $$('.bng-t', root).forEach(function (t) { fitEl(t, [15, 14, 13, 12], t.parentNode.classList.contains('es') ? [2, 3] : [3, 4]); });
    $$('.bng-w', root).forEach(function (t) { fitEl(t, [14, 13, 12], [2, 3]); });
    $$('.bng-j', root).forEach(function (t) { fitEl(t, [14, 13, 12], [3, 4]); });
  }
  function fitCall() {
    $$('#bngCall .bng-word').forEach(function (t) { fitEl(t, [32, 28, 24, 20, 16], [1, 2]); });
    $$('#bngCall .bng-ja').forEach(function (t) { fitEl(t, [22, 20, 18, 16], [3, 4]); });
  }
  /* 日本語の意味：「・」「、」のあと、「（」の前で折れやすくする */
  function jaHtml(s) { return esc(s).replace(/([・、])/g, '$1<wbr>').replace(/(（)/g, '<wbr>$1'); }
  function bngCell(i) {
    var B = BNG, w = B.words[i], A = B.dir === 'A';
    if (B.filled[i]) return '<button class="bng-cell done' + (B.free === i ? ' free' : '') + gcls(w) + '" data-i="' + i + '" aria-label="' + esc(w.w) + '"><span class="bng-st">' + cs(w, { mood: 'happy' }) + '</span><span class="bng-w">' + headHtml(w) + '</span><span class="bng-j">' + jaHtml(w.ja) + '</span></button>';
    var h = B.hard ? B.hits[i] || 0 : -1;   /* ハード：上の ◆◇（当てた回数）。1回当てたマスは、ひびが入る */
    return '<button class="bng-cell' + (A ? '' : ' es') + (h === 1 ? ' crack' : '') + '" data-i="' + i + '">' + (h >= 0 ? '<span class="bng-pip"><i' + (h ? ' class="on"' : '') + '></i><i></i></span>' : '') + '<span class="bng-t">' + (A ? jaHtml(w.ja) : headHtml(w)) + '</span></button>';
  }
  function bngSetCell(i, cls) {
    var old = cellEl(i); old.outerHTML = bngCell(i);
    var n = cellEl(i); if (cls) n.classList.add(cls);
    fitCells(n); return n;
  }
  function bngCall(html, cls) { var c = $('#bngCall'); c.className = 'bng-call' + (cls ? ' ' + cls : ''); c.innerHTML = html; fitCall(); }
  function bngLater(fn, ms) { var B = BNG; setTimeout(function () { if (BNG === B) fn(); }, ms); }

  /* あそび場は、遊ぶたびに音の調を変える（同じ音のくり返しで飽きないように。終わったら元の調） */
  function sndKey() { if (window.Snd && Snd.key) Snd.key([-3, -2, 0, 2, 3, 5][Math.floor(Math.random() * 6)]); }
  function startBingo(force, fixed, hard) {
    var NN = 9;
    var words = hard ? bngHardPick() : fixed && fixed.length >= 9 ? fixed : bngPick(force && isDebug());
    if (words.length < (hard ? BNG_HARD_N : NN)) { toast('あと少し集めると、遊べるよ', ''); return; }
    if (window.Sfx) Sfx.unlock();
    S.bngN = (S.bngN || 0) + 1; V.save();   /* 遊ぶたびに、盤と呼び出しの向きを入れかえる */
    sndKey();
    ses = { grads: [], plan: [], bi: 0, label: 'ビンゴ', caught: [], ups: [], exp: 0, ok: 0, ng: 0, combo: 0, backs: 0, backIds: [], met: [], fixed: 0, shiny: 0, hotNew: 0, hotGrad: 0, miss: {}, hotSeen: {}, saved: {}, rescueId: '', bingo: true, hard: !!hard };
    words = shuffle(words);
    BNG = { dir: S.bngN % 2 ? 'A' : 'B', words: words.slice(0, NN), pool: words.slice(NN), filled: [], free: -1, queue: [], cur: null, cell: -1, phase: 'free', busy: false, missed: {}, lines: {}, nLines: 0, asked: !!hard, stamped: [], audio: false,
      hard: !!hard, hits: {}, t0: 0, ms: 0 };
    for (var i = 0; i < NN; i++) BNG.filled.push(false);
    go('bingo');
    $('#bngBoard').classList.toggle('h2', !!hard);
    $('#bngBoard').innerHTML = BNG.words.map(function (w, k) { return bngCell(k); }).join('');
    fitCells($('#bngBoard'));
    bngClock();
    if (hard) {   /* はじめに、2回当てるとスタンプ、を見せてから（タイムは「はじめる」から） */
      BNG.phase = 'intro';
      bngCall('<p class="bng-lead">🔥 ハード：1マスに 2回 当てる</p><p class="bng-sub">1回当てると 枠が赤くなって <span class="bng-pip demo"><i class="on"></i><i></i></span>、新しい子に入れかわる。もう1回当てると スタンプ</p><button class="next" id="bngHardGo">はじめる ▶</button>', 'fbk');
      $('#bngHardGo').addEventListener('click', function () { BNG.phase = 'free'; bngFree(-1); });
      return;
    }
    bngCall('<p class="bng-lead">🎯 まず、フリーのマスを1つ えらぼう</p><p class="bng-sub">自信のない子を、先に外せる（そのマスは はじめからうまる）</p><button class="ghost bng-skip" id="bngSkip">えらばずに はじめる</button>', 'fbk');
    $('#bngSkip').addEventListener('click', function () { bngFree(-1); });
  }
  function bngFree(i) {
    var B = BNG; if (!B || B.phase !== 'free') return;
    B.phase = 'play';
    if (i >= 0) { B.free = i; B.filled[i] = true; bngSetCell(i, 'pop'); }
    B.queue = B.hard ? shuffle(B.words.slice()) : shuffle(B.words.filter(function (w, k) { return k !== i; }));
    bngLater(function () { if (B.hard) B.t0 = Date.now(); bngNext(); }, i >= 0 ? 600 : 0);
    B.busy = true;
  }
  /* ハードのタイム（見出しの右に。1秒ごと） */
  function bngClock() {
    var B = BNG, h = $('#bingo .bng-head'), el = $('#bngTime');
    if (!el) { el = document.createElement('small'); el.id = 'bngTime'; el.className = 'psh-stage'; h.appendChild(el); }
    el.hidden = !B.hard;
    if (!B.hard) return;
    el.textContent = '🔥 ハード　⏱ 0:00';
    (function tick() {
      if (BNG !== B || B.phase === 'end') return;
      if (B.t0) el.textContent = '🔥 ハード　⏱ ' + mmss(Date.now() - B.t0);
      setTimeout(tick, 500);
    })();
  }
  function bngNext() {
    var B = BNG; if (!B) return;
    if (B.hard) while (B.queue.length && (B.words.indexOf(B.queue[0]) < 0 || B.filled[B.words.indexOf(B.queue[0])])) B.queue.shift();   /* もう盤にいない語・埋まったマスの語は呼ばない */
    if (!B.queue.length) return bngAllDone();
    $$('#bngBoard .bng-cell').forEach(function (c) { c.classList.remove('hint', 'shake', 'hop'); });
    var w = B.queue.shift(), k = V.card(w.id);
    B.cur = w; B.cell = B.words.indexOf(w); B.busy = false;
    B.audio = B.dir === 'A' && !!k && k.lv >= 1 && Speech.ok() && Math.random() < 0.4;   /* ランクが高めの子は、ときどき音だけ（listen と同じ）。読み上げが使えない端末では必ずつづり */
    if (window.VUI) VUI.cur = { id: w.id, cell: B.cell, dir: B.dir, audio: B.audio };
    if (B.dir === 'B') bngCall('<span class="bng-lab">' + T.inLang + '</span><div class="bng-ja">' + jaHtml(w.ja) + '</div><small class="pos">' + POS[w.pos] + '</small>');
    else if (B.audio) bngCall('<button class="big-say" data-say="' + esc(V.head(w)) + '" aria-label="読み上げ">🔊</button><button class="say slow" data-say="' + esc(V.head(w)) + '" aria-label="ゆっくり読み上げ">🐢</button><span class="bng-lab">聞こえた単語の意味は？</span>', 'listen');
    else bngCall('<span class="bng-lab">この単語の意味は？</span><div class="bng-word' + gcls(w) + '">' + headHtml(w) + '</div>' + homoHtml(w) + sayBtn(V.head(w)));
    if (B.dir === 'A') setTimeout(function () { if (BNG === B && B.cur === w) Speech.say(V.head(w)); }, 250);
  }
  /* 正解の記録（ふだんの復習と同じ計算） */
  function bngRecord(w, ty) {
    var r = V.answer(w.id, true, ty);
    ses.ok++; ses.exp += r.exp;
    if (r.up && ses.ups.indexOf(w.id) < 0) ses.ups.push(w.id);
    if (r.back) { ses.backs++; ses.backIds.push(w.id); }
    if (r.grad) ses.grads.push(w.id);
    if (r.hotGrad) ses.hotGrad++;
    if (r.back || r.relearn) ses.saved[w.id] = 1;
    if (r.relearn) ses.fixed++;
  }
  function bngType() { return BNG.audio ? 'listen' : BNG.dir === 'A' ? 'es2ja' : 'ja2es'; }
  function bngTap(i) {
    var B = BNG; if (!B || B.busy) return;
    if (B.phase === 'free') return bngFree(i);
    if (B.phase !== 'play' || B.filled[i]) return;
    B.busy = true;
    if (i === B.cell) bngRight(i); else bngWrong(i);
  }
  function bngRight(i) {
    var B = BNG, w = B.cur, ty = bngType();
    if (B.stamped.indexOf(w.id) < 0) B.stamped.push(w.id);
    if (!(B.hard && B.missed[w.id])) bngRecord(w, ty);   /* ハードでまちがえた語は、あとの正解も記録しない */
    if (B.hard && !B.hits[i] && B.pool.length) {   /* ハードの1回目：ひびが入って、新しい子に入れかわる */
      B.hits[i] = 1;
      var nw = B.pool.shift();
      B.words[i] = nw;
      B.queue.splice(Math.floor(Math.random() * (B.queue.length + 1)), 0, nw);
      ses.combo++;
      var c1 = bngSetCell(i, 'hit1');
      if (window.Snd) Snd.ok(ses.combo);
      if (B.dir === 'B') Speech.say(V.head(w));
      FX.burst(c1, null, 6);
      return bngLater(bngNext, 650);
    }
    B.filled[i] = true;
    if (B.hard) B.hits[i] = 2;
    ses.combo++;
    var el = bngSetCell(i, 'pop');
    if (window.Snd) (Snd.stamp || Snd.ok)(ses.combo);
    FX.burst(el, null, 10);
    if (B.dir === 'B') Speech.say(V.head(w));
    var nl = [];
    BNG_LINES.forEach(function (l, k) { if (!B.lines[k] && l.every(function (c) { return B.filled[c]; })) { B.lines[k] = 1; B.nLines++; nl.push(l); } });
    if (B.filled.every(Boolean)) { if (nl.length) bngBingo(nl); return bngLater(bngAllDone, nl.length ? 1700 : 700); }
    if (!nl.length) return bngLater(bngNext, 700);
    bngBingo(nl);
    if (B.asked) return bngLater(bngNext, 1500);
    B.asked = true;
    bngLater(function () {
      bngCall('<p class="bng-lead">🎯 1列そろった！</p><div class="bng-btns"><button class="next" id="bngMore">つづけて全部うめる ▶</button><button class="ghost" id="bngStop">ここで終わる</button></div>', 'fbk');
      $('#bngMore').addEventListener('click', bngNext);
      $('#bngStop').addEventListener('click', bngEnd);
    }, 1300);
  }
  /* ¡BINGO!：跳ねるのは、そろった列の子だけ */
  function bngBingo(lines) {
    var cells = [];
    lines.forEach(function (l) { l.forEach(function (c) { if (cells.indexOf(c) < 0) cells.push(c); }); });
    cells.forEach(function (c) { cellEl(c).classList.add('hop'); });
    if (window.Snd) (Snd.bingo ? Snd.bingo() : Snd.levelUp(2));
    FX.slam(T.bingo, BNG.nLines + '列 そろった');
  }
  function bngWrong(i) {
    var B = BNG, w = B.cur, o = B.words[i], ty = bngType();
    if (!B.missed[w.id]) {   /* その語につき、1回のゲームで最初の1度だけ数える */
      B.missed[w.id] = 1;
      if (V.hot(w.id)) ses.hotSeen[w.id] = 1;
      ses.ng++; ses.combo = 0; ses.miss[w.id] = 1;
      if (!B.hard) { var r = V.answer(w.id, false, ty); if (r.hotNew) { ses.hotNew++; ses.hotSeen[w.id] = 1; } }   /* ハードは記憶を下げない */
    }
    V.mixed(w.id, o.id);   /* とりちがえた相手。次からその語の選択肢に入る */
    (ses.mix = ses.mix || {})[w.id] = o.id;   /* 終わりの「まちがえた語」で見せる */
    var el = cellEl(i), good = cellEl(B.cell);
    if (window.Snd) Snd.ng();
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    good.classList.add('hint');
    B.queue.splice(Math.min(B.queue.length, 2), 0, w);   /* あとでもう一度。正しいマスは開いたまま */
    bngCall('<p class="bng-ng">✕ このマスは <b>' + esc(V.head(o)) + '</b> ＝ <b>' + esc(o.ja) + '</b></p><p class="bng-ok">○ 正解のマスは ここ（<b>' + esc(V.head(w)) + '</b> ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + '）</p><button class="next bng-next">つぎへ ▶</button>', 'fbk');
    $('.bng-next').addEventListener('click', bngNext);
  }
  /* 全部うまった：盤ぜんぶの子がならぶ */
  function bngAllDone() {
    var B = BNG; if (!B) return;
    if (B.hard && B.phase !== 'end') {
      B.ms = Date.now() - B.t0;
      S.bngHard = (S.bngHard || 0) + 1;
      B.best = !S.bngBest || B.ms < S.bngBest;
      B.prev = S.bngBest || 0;
      if (B.best) S.bngBest = B.ms;
      V.save();
      $('#bngTime').textContent = '🔥 ハード　⏱ ' + mmss(B.ms);
    }
    B.phase = 'end'; B.busy = true;
    $$('#bngBoard .bng-cell').forEach(function (c, k) { c.style.setProperty('--d', (k * 0.07).toFixed(2) + 's'); c.classList.add('hop-all'); });
    bngCall('<p class="bng-lead">🎉 ぜんぶ ならんだ！</p><button class="next" id="bngRes">けっかへ ▶</button>', 'fbk');
    $('#bngRes').addEventListener('click', bngEnd);
  }
  /* あそび場の終わり：まちがえた語を、結果の前に見られる（とばしてもいい）。
   *  1語ずつ「語 🔊 ＝ 意味」と、とりちがえた相手（「えらんだのは ○○ ＝ …」）。見る → 結果へ の順。閉じても結果へ進む */
  function missReview(then) {
    var ids = Object.keys(ses.miss).filter(function (id) { return V.word(id); });
    if (!ids.length) return then();
    var mix = ses.mix || {}, box = $('#sheetBody');
    box.innerHTML = '<div class="mrv"><p class="mrv-h">🔁 まちがえた語 <b>' + ids.length + '</b><button class="ghost mrv-skip" id="mrvSkip">とばす</button></p><ul class="mrv-list">' +
      ids.map(function (id) {
        var w = V.word(id), o = mix[id] && V.word(mix[id]);
        return '<li><span class="mrv-ch">' + cs(w, { mood: 'happy' }) + '</span><div class="mrv-t"><p class="mrv-w"><b>' + headHtml(w) + '</b>' + sayBtn(V.head(w)) + '</p><p class="mrv-ja">＝ ' + jaHtml(w.ja) + '</p>' +
          (o ? '<p class="mrv-o">えらんだのは <b>' + esc(V.head(o)) + '</b> ＝ ' + jaHtml(o.ja) + '</p>' : '') + '</div></li>';
      }).join('') + '</ul><p class="note">この子たちは、次の野生戦でもう一度会える</p><button class="next" id="mrvGo">けっかへ ▶</button></div>';
    sheetThen = then;
    $('#mrvSkip', box).addEventListener('click', closeSheet);
    $('#mrvGo', box).addEventListener('click', closeSheet);
    $('#sheet .sh').classList.add('miss-rv');
    $('#sheet').hidden = false;
    tw($('#sheet .sh'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  }
  function bngEnd() {
    var B = BNG; if (!B) return go('home');
    BNG = null;
    if (window.VUI) VUI.cur = null;
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) { /* 読み上げを止められない */ } }
    if (window.Snd && Snd.key) Snd.key(0);
    if (!ses.ok && !ses.ng) return go('home');
    albumNow();
    missReview(function () { gradScene(function () { bngResult(B); }); });
  }
  /* 結果：そろった列の数、会えた子（mini カード）、まちがえた子は「次の野生戦でもう一度」。総数や点数の比較は出さない */
  function bngResult(B) {
    if (window.Snd) Snd.finish();
    go('done');
    var n = B.nLines, lines = [], missIds = Object.keys(ses.miss).filter(function (id) { return V.word(id); });
    $('#dTitle').textContent = n ? T.bingo : B.pair ? T.pair : T.titleB;
    if (B.hard && B.ms) lines.push('🔥 ハード　⏱ <b>' + mmss(B.ms) + '</b>' + (B.best ? (B.prev ? '　自己ベスト！（前は ' + mmss(B.prev) + '）' : '　はじめての記録') : '　（自己ベスト ' + mmss(S.bngBest) + '）'));
    if (n) lines.push('🎯 そろった列 <b>' + n + '</b>' + (B.hard ? ' / 8' : ''));
    if (B.pair) lines.push('🔗 つないだ組 <b>' + B.pair.done + '</b>' + (B.pair.done < B.pair.n ? ' / ' + B.pair.n : ''));
    if (ses.ups.length) lines.push('✨ <b>' + ses.ups.length + '枚</b> が進化');
    if (ses.grads.length) lines.push('🎓 <b>' + ses.grads.length + '体</b> が卒業（次は約4か月後に里帰り）');
    if (ses.backs) lines.push('🤝 野生から <b>' + ses.backs + '枚</b> 取り返した');
    if (ses.fixed) lines.push('🔁 まちがえた子を、もう一度で <b>' + ses.fixed + '体</b> 取り返した');
    if (ses.hotNew) lines.push('🌶 手ごわい子が <b>' + ses.hotNew + '体</b>。次はちがう聞き方で会える');
    if (ses.hotGrad) lines.push('🎓 手ごわい子を <b>' + ses.hotGrad + '体</b>、卒業させた');
    lines.push('⭐ <b>+' + ses.exp + ' EXP</b>（今日 +' + S.day.exp + '）');
    var skl = streakLine(); if (skl) lines.push(skl);
    if (V.cameDays()) lines.push('📅 会いに来た日　通算 <b>' + V.cameDays() + '日</b>');
    var nm = newMarks();
    $('#dLines').innerHTML = nm.map(function (m) { return '<li class="mark-new">🏅 あしあと　<b>' + m.ico + ' ' + esc(m.text) + '</b></li>'; }).join('') + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    if (nm.length) setTimeout(function () { if (window.Snd) Snd.levelUp(2); FX.slam(T.mark, nm[nm.length - 1].text); }, 500);
    $('#dCards').innerHTML = B.stamped.map(function (id) { return miniCard(V.word(id)); }).join('');
    $('#dNext').innerHTML = missIds.length
      ? '🔁 まちがえた子（' + missIds.map(function (id) { return '<b>' + esc(V.word(id).w) + '</b>'; }).join('・') + '）は、<b>次の野生戦で、もう一度会える</b>'
      : '🎈 また、ちがう盤であそぼう';
    $('#dMore').textContent = B.pair ? 'もう1回 ▶' : 'もう1枚 ▶';
    niteIds = niteCands();   /* 🌙 おやすみ前の3体：ビンゴでまちがえた語も候補に入る（ses.miss） */
    var nb = $('#dNite'); nb.hidden = !niteIds.length; nb.disabled = false; nb.textContent = '🌙 おやすみ前に、' + niteIds.length + '体だけ顔を見る';
    if (G) G.fromTo('#done .anim, #dCards .mini', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.6)' });
    if (n || nm.length || B.best) FX.rain();
    twinBtn();
  }

  /* =========================================================
   * 🎈 あそび場 → 🔗 つないで！（単語と意味のペアさがし）
   *  ・左に単語5つ、右に意味5つ（ならびはばらばら）。同じ子の単語と意味を1つずつタップ（どちらからでも）。
   *  ・正解の組は消えて、あいた所に次の組が入る（単語は左のあいた所、意味は右のあいた所＝横にならばない）。
   *    1回は 10・15・20組から選ぶ（はじめは15組。集めた子が足りない数は選べない。2026-12-05 依頼者）
   *  ・盤には、意味が重なる組（meanClash）・同じつづりの組を同時に出さない（どちらとも取れてしまうので）
   *  ・正解＝V.answer(true)（ふだんの復習と同じ計算）。まちがい＝2つがゆれて選び直し。
   *    最初にタップした側の子を、その回は1度だけ ✕ に数える（V.answer(false)）。とりちがえた相手は V.mixed。正しい相手は光らせない（当てものにしない）
   *  ・時間制限・負けはなし。途中でやめても答えた分は記録ずみ。終わりに、まちがえた語（とばせる）→ 結果
   * ========================================================= */
  var PAIR = null, PAIR_ROWS = 5, PAIR_N = [10, 15, 20];
  function pairReady() { return bngPick(isDebug(), PAIR_N[0]).length >= PAIR_N[0]; }
  function pairOpenHtml() {
    var have = bngPick(isDebug(), PAIR_N[PAIR_N.length - 1]).length, last = S.pairLen || 15;
    return '<div class="bng-game"><b>🔗 つないで！</b><p>単語と意味を、1組ずつつなぐ。2組つなぐと、新しい2組が入ってくる。時間制限も、負けもなし。</p>' +
      (have >= PAIR_N[0] ? '<div class="pair-ns">' + PAIR_N.map(function (n) {
        return '<button class="' + (n === last && have >= n ? 'next' : 'ghost') + ' pair-n" data-n="' + n + '"' + (have < n ? ' disabled' : '') + '>' + n + '組</button>';
      }).join('') + '</div>' : '<p class="note">あと少し集めると遊べる</p>') + '</div>';
  }
  function startPair(n) {
    var words = bngPick(isDebug(), n);
    if (words.length < PAIR_N[0]) { toast('あと少し集めると、遊べるよ', ''); return; }
    if (window.Sfx) Sfx.unlock();
    S.pairLen = n; S.pairN = (S.pairN || 0) + 1; V.save();
    sndKey();
    ses = { grads: [], plan: [], bi: 0, label: 'つないで', caught: [], ups: [], exp: 0, ok: 0, ng: 0, combo: 0, backs: 0, backIds: [], met: [], fixed: 0, shiny: 0, hotNew: 0, hotGrad: 0, miss: {}, hotSeen: {}, saved: {}, rescueId: '', pair: true };
    PAIR = { n: words.length, queue: shuffle(words), L: [], R: [], sel: null, busy: false, done: 0, missed: {}, stamped: [] };
    for (var i = 0; i < PAIR_ROWS; i++) { PAIR.L.push(null); PAIR.R.push(null); }
    /* はじめの5組：左右それぞれ、ばらばらの段に */
    var first = [];
    for (i = 0; i < PAIR_ROWS; i++) { var w = pairNext(first); if (w) first.push(w); }
    var ls = shuffle(first.slice()), rs = shuffle(first.slice());
    for (var tr = 0; tr < 30 && rs.some(function (w, k) { return w === ls[k]; }); tr++) rs = shuffle(first.slice());   /* はじめから横ならびの組を作らない */
    for (i = 0; i < first.length; i++) { PAIR.L[i] = ls[i]; PAIR.R[i] = rs[i]; }
    go('pair');
    var html = '';
    for (i = 0; i < PAIR_ROWS; i++) html += pairTile('L', i) + pairTile('R', i);
    $('#pairBoard').innerHTML = html;
    pairFit($('#pairBoard'));
    pairCount();
    if (G) G.fromTo('#pairBoard .pair-t', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out' });
  }
  /* 次に入れる子：盤の子と、意味・つづりが重ならない子を先に */
  function pairNext(onBoard) {
    var P = PAIR; if (!P.queue.length) return null;
    var k = P.queue.findIndex(function (w) { return !onBoard.some(function (o) { return o.ja === w.ja || sameSpell(o, w) || meanClash(o, w); }); });
    return P.queue.splice(k < 0 ? 0 : k, 1)[0];
  }
  function pairOnBoard() { var P = PAIR, a = []; P.L.forEach(function (w) { if (w) a.push(w); }); return a; }
  function pairTile(side, i) {
    var w = PAIR[side][i];
    if (!w) return '<span class="pair-t gone" data-side="' + side + '" data-i="' + i + '"></span>';
    return side === 'L'
      ? '<button class="pair-t es' + gcls(w) + '" data-side="L" data-i="' + i + '"><span class="pair-x">' + headHtml(w) + '</span></button>'
      : '<button class="pair-t" data-side="R" data-i="' + i + '"><span class="pair-x">' + jaHtml(w.ja) + '</span></button>';
  }
  function pairEl(side, i) { return $('#pairBoard .pair-t[data-side="' + side + '"][data-i="' + i + '"]'); }
  function pairFit(root) { $$('.pair-x', root).forEach(function (t) { fitEl(t, [16, 15, 14, 13, 12], [2, 3]); }); }
  function pairCount() { var P = PAIR; $('#pairCount').textContent = P.done + ' / ' + P.n; }
  function pairTap(side, i) {
    var P = PAIR; if (!P || P.busy || !P[side][i]) return;
    var el = pairEl(side, i);
    if (!P.sel || P.sel.side === side) {   /* 1つ目（同じ側の別のカードをタップしたら、選び直し。同じカードをもう一度タップしても外さない＝2度押しで外れないように） */
      if (P.sel && P.sel.i === i) return;
      if (P.sel) pairEl(P.sel.side, P.sel.i).classList.remove('sel');
      P.sel = { side: side, i: i }; el.classList.add('sel');
      return;
    }
    var a = P.sel, wa = P[a.side][a.i], wb = P[side][i], ea = pairEl(a.side, a.i);
    P.sel = null;
    if (wa === wb) pairRight(a, { side: side, i: i }, wa); else pairWrong(ea, el, wa, wb);
  }
  /* 正解の組：緑になって（0.25秒）→ 単語は左へ・意味は右へ消えていき（0.45秒）。2組つないだら、少し空いて（0.25秒）→ 新しい2組がふわっと入る（0.45秒）。
   *  一瞬で入れかわると、入れかわったことに気づかず「同じ所を続けて押している」感じになる（2026-12-05 依頼者）。
   *  そのあいだも、ほかのカードは押せる（消えていく2枚だけ押せない） */
  var PAIR_OK = 250, PAIR_OUT = 450, PAIR_GAP = 250;
  function pairRight(a, b, w) {
    var P = PAIR, ty = a.side === 'L' ? 'es2ja' : 'ja2es';
    ses.ok++; ses.combo++; P.done++;
    if (P.stamped.indexOf(w.id) < 0) P.stamped.push(w.id);
    pairLater(function () {   /* 記録は、画面が変わってから */
      var r = V.answer(w.id, true, ty);
      ses.exp += r.exp;
      if (r.up && ses.ups.indexOf(w.id) < 0) ses.ups.push(w.id);
      if (r.back) { ses.backs++; ses.backIds.push(w.id); }
      if (r.grad) ses.grads.push(w.id);
      if (r.hotGrad) ses.hotGrad++;
      if (r.back || r.relearn) ses.saved[w.id] = 1;
      if (r.relearn) ses.fixed++;
    });
    var lt = pairEl('L', a.side === 'L' ? a.i : b.i), rt = pairEl('R', a.side === 'R' ? a.i : b.i), li = +lt.dataset.i, ri = +rt.dataset.i;
    P.L[li] = null; P.R[ri] = null;   /* この2枚は、もう押せない */
    lt.classList.remove('sel'); rt.classList.remove('sel'); lt.classList.add('ok'); rt.classList.add('ok');
    if (window.Snd) (Snd.stamp || Snd.ok)(ses.combo);
    FX.burst(rt, null, 8);
    P.sayW = w;   /* つないだ語を、指を離したときに読む（iPhone は指を置いた瞬間の読み上げを許さない）。1つ目のタップでは読まない（読み上げを始めると iPhone は一瞬止まり、2つ目のタップがもったりする） */
    pairCount();
    var last = P.done >= P.n;
    setTimeout(function () { if (PAIR === P) { lt.classList.remove('in', 'shake'); rt.classList.remove('in', 'shake'); lt.classList.add('out-l'); rt.classList.add('out-r'); } }, PAIR_OK);   /* 入ってきたときの印（in）が残っていると、消える動きが上書きされていた */
    setTimeout(function () {
      if (PAIR !== P) return;
      [['L', li], ['R', ri]].forEach(function (x) { var e = pairEl(x[0], x[1]); if (e && !P[x[0]][x[1]]) e.outerHTML = pairTile(x[0], x[1]); });   /* 空き */
      if (last) pairAllDone();
    }, PAIR_OK + PAIR_OUT);
    if (last) return;
    setTimeout(function () { if (PAIR === P) pairRefill(); }, PAIR_OK + PAIR_OUT + PAIR_GAP);
  }
  /* 2組たまったら補充（2026-12-07 依頼者。Duolingo の Match Madness も、補充を時間差にして位置の法則を見えにくくしている）
   *  ・1組ごとに空いた所へ補充すると、新しく入った左右の2枚が必ず組になり、位置で答えが分かる
   *  ・5組ずつ配る形・おとり・相手待ちの子は、最初のスピード感がなくなった
   *  → 2組つないだら、新しい2組を空いた4か所に交差させて入れる（同じ段に組を作らない）。盤はいつも3組以上で、止まらずに続く。
   *  残りが3組のときは3組まとめて（1組だけ入れると、その2枚が組だと分かってしまうので） */
  function pairRefill() {
    var P = PAIR, eL = [], eR = [], i;
    for (i = 0; i < PAIR_ROWS; i++) {   /* 消える動きが終わって空いた所 */
      var a = pairEl('L', i), b = pairEl('R', i);
      if (!P.L[i] && a && a.classList.contains('gone')) eL.push(i);
      if (!P.R[i] && b && b.classList.contains('gone')) eR.push(i);
    }
    var want = P.queue.length === 3 ? 3 : Math.min(2, P.queue.length);
    if (!want || eL.length < want || eR.length < want) return;   /* まだたまっていない（次につないだときに、もう一度見る） */
    var nw = [];
    for (i = 0; i < want; i++) { var w = pairNext(pairOnBoard().concat(nw)); if (w) nw.push(w); }
    var ls = shuffle(eL).slice(0, nw.length), rs = shuffle(eR).slice(0, nw.length);
    for (var tr = 0; tr < 30 && nw.some(function (x, k) { return ls[k] === rs[k]; }); tr++) rs = shuffle(rs);   /* 同じ段に組を作らない */
    var redo = [];
    nw.forEach(function (x, k) { P.L[ls[k]] = x; P.R[rs[k]] = x; redo.push(['L', ls[k]], ['R', rs[k]]); });
    redo.forEach(function (x) {
      var old = pairEl(x[0], x[1]); old.outerHTML = pairTile(x[0], x[1]);
      var ne = pairEl(x[0], x[1]); pairFit(ne); ne.classList.add('in');
      ne.addEventListener('animationend', function () { ne.classList.remove('in'); }, { once: true });
    });
  }
  function pairWrong(ea, eb, wa, wb) {
    var P = PAIR, ty = ea.dataset.side === 'L' ? 'es2ja' : 'ja2es', first = !P.missed[wa.id];
    if (window.Snd) Snd.ng();
    [ea, eb].forEach(function (e) { e.classList.remove('sel', 'shake'); void e.offsetWidth; e.classList.add('shake'); });
    ses.combo = 0;
    if (first) { P.missed[wa.id] = 1; ses.ng++; ses.miss[wa.id] = 1; }   /* 最初にタップした側の子を、その回は1度だけ数える */
    (ses.mix = ses.mix || {})[wa.id] = wb.id;
    pairLater(function () {   /* 記録は、画面が変わってから */
      if (first) {
        if (V.hot(wa.id)) ses.hotSeen[wa.id] = 1;
        var r = V.answer(wa.id, false, ty);
        if (r.hotNew) { ses.hotNew++; ses.hotSeen[wa.id] = 1; }
      }
      V.mixed(wa.id, wb.id);
    });
  }
  /* タップの手ごたえ（色・音）を先に出し、記録（V.answer）は次の描画のあとに。終わるときは残りを先に済ませる */
  var pairJobs = [];
  function pairLater(fn) {
    pairJobs.push(fn);
    if (pairJobs.length === 1) setTimeout(pairRun, 40);   /* 40ms＝色が変わった画面が出たあと（requestAnimationFrame は画面が隠れていると動かないので使わない） */
  }
  function pairRun() { var j = pairJobs; pairJobs = []; j.forEach(function (f) { f(); }); }
  function pairAllDone() {
    var P = PAIR; if (!P) return;
    P.busy = true;
    if (window.Snd) (Snd.clear ? Snd.clear() : Snd.levelUp(2));
    FX.slam(T.pair, P.n + '組 つないだ');
    setTimeout(function () { if (PAIR === P) pairEnd(); }, 1500);
  }
  function pairEnd() {
    var P = PAIR; if (!P) return go('home');
    pairRun(); if (V.flush) V.flush();
    PAIR = null;
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) { /* 読み上げを止められない */ } }
    if (window.Snd && Snd.key) Snd.key(0);
    if (!ses.ok && !ses.ng) return go('home');
    albumNow();
    missReview(function () { gradScene(function () { bngResult({ nLines: 0, stamped: P.stamped, pair: P }); }); });
  }

  /* =========================================================
   * 🎈 あそび場 → 🎭 そっくりさん（とりちがえた2語を見分ける。2026-12-22 依頼者と決定）
   *  ・自分がとりちがえた2語（S.mix）が、同じ仮面の2人として左右に立ち、意味の札を持つ。落ちてくる単語を、合うほうへ。
   *    1組3回（どちらも1回は出る。あと1回はどちらか分からない）。5組・約30秒。時間制限・負けはなし
   *  ・とりちがえが5組に足りない間は、つづりの似た語（集めた語どうし）で補う。合わせて3組から遊べる
   *  ・ごほうび：まちがえずに見分けた語に +10 EXP（1語1日1回。ランクも上がる）。1組をまちがえずに終えると ☆、
   *    別の日にもう一度で ★ と 🤝 ともだち（ふれあいイベントの friends と同じもの）
   *  ・2択は当てずっぽうでも半分当たるので、記憶の強さ・次に会う日は変えない。まちがえても下げない
   *  ・入口は2つ：あそび場と、とりちがえが出た回の結果の画面（twinBtn）
   * ========================================================= */
  var TWIN = null, TWIN_N = 5, TWIN_MIN = 3, twShown = 0;
  function plain(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function lev(a, b) {
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var d = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = t; } }
    return p[b.length];
  }
  function lookAlike(a, b) {
    if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    return lev(a, b) <= (Math.min(a.length, b.length) >= 7 ? 2 : 1);
  }
  /* 組の候補（多くて max 組。同じ語は1回に1組だけ）。
   *  順番：まだ見分けていない（または、そのあとまたとりちがえた）組を新しい順に → 別の日に ☆ がついた組 → 似たつづりの組 → 今日やった組・★ の組 */
  function twinPairs(max) {
    var seen = {}, all = [], used = {}, out = [], t = V.today();
    function ok(a, b) { return a && b && a !== b && V.card(a.id) && V.card(b.id) && V.inRange(a) && V.inRange(b) && !sameSpell(a, b) && !meanClash(a, b); }
    function add(a, b, like) {
      var k = pairKey(a.id, b.id); if (seen[k] || !ok(a, b)) return; seen[k] = 1;
      var r = V.twinOf(a.id, b.id), mt = V.mixTime(a.id, b.id);
      all.push({ a: a, b: b, t: mt, p: r && r.t >= mt ? (r.n === 1 && r.d !== t ? 1 : 3) : like ? 2 : 0 });
    }
    function take(p0, p1) {
      all.filter(function (x) { return x.p >= p0 && x.p <= p1; }).sort(function (x, y) { return x.p - y.p || y.t - x.t; }).forEach(function (x) {
        if (out.length < max && !used[x.a.id] && !used[x.b.id] && out.indexOf(x) < 0) { used[x.a.id] = used[x.b.id] = 1; out.push(x); }
      });
    }
    Object.keys(S.mix || {}).forEach(function (id) { var w = V.word(id); if (w) V.mixOf(id).forEach(function (o) { add(w, o); }); });
    take(0, 1);
    if (out.length < max) {
      /* 似たつづり：しおれた子・もうすぐしおれる子を先に40語えらび、集めた語とくらべる（全部どうしをくらべると重い） */
      var L = Object.keys(S.cards).map(function (id) { return V.word(id); }).filter(function (w) { return w && !/\s/.test(w.w) && V.inRange(w); }).map(function (w) { return { w: w, s: plain(w.w) }; });
      var due = {}; V.wildList().forEach(function (w) { due[w.id] = 1; }); V.soonList(72).forEach(function (id) { due[id] = 1; });
      L = shuffle(L);
      L.filter(function (x) { return due[x.w.id]; }).concat(L.filter(function (x) { return !due[x.w.id]; })).slice(0, 40).forEach(function (x) {
        L.forEach(function (y) { if (y !== x && lookAlike(x.s, y.s)) add(x.w, y.w, true); });
      });
      take(2, 2); take(3, 3);
    }
    return out;
  }
  function twinOpenHtml() {
    if (!$('#twin')) return '';
    return '<div class="bng-game"><b>🎭 そっくりさん</b><p>前にとりちがえた2人が、同じ仮面で立っている。落ちてくる単語を、合うほうへ。見分けた子には EXP。別の日にもう一度見分けると ★</p>' +
      (twinPairs(TWIN_N).length >= TWIN_MIN ? '<button class="next" id="twGo">はじめる ▶</button>' : '<p class="note">とりちがえた組か、つづりの似た組が3つそろうと遊べる</p>') + '</div>';
  }
  /* 結果の画面のボタン：この回に新しくとりちがえた語があるときだけ */
  function twinBtn() {
    var b = $('#dTwin'); if (!b) return;
    var fresh = V.mixLast > twShown; twShown = V.mixLast;
    b.hidden = !(fresh && twinPairs(TWIN_N).length >= TWIN_MIN);
  }
  function startTwin(ids) {
    var ps = isDebug() && Array.isArray(ids) ? ids.map(function (x) { return { a: V.word(x[0]), b: V.word(x[1]) }; }) : twinPairs(TWIN_N);
    if (ps.length < TWIN_MIN) { toast('とりちがえた組がそろうと、遊べるよ', ''); return; }
    if (window.Sfx) Sfx.unlock();
    S.twinN = (S.twinN || 0) + 1; V.save();
    sndKey();
    ses = { grads: [], plan: [], bi: 0, label: 'そっくりさん', caught: [], ups: [], exp: 0, ok: 0, ng: 0, combo: 0, backs: 0, backIds: [], met: [], fixed: 0, shiny: 0, hotNew: 0, hotGrad: 0, miss: {}, hotSeen: {}, saved: {}, rescueId: '', twin: true };
    TWIN = { pairs: ps, k: -1, sides: [], seq: [], cur: null, busy: true, miss: {}, got: {}, res: [], jobs: [] };
    go('twin');
    twinNextPair();
  }
  function twLater(fn, ms) { var P = TWIN; setTimeout(function () { if (TWIN === P) fn(); }, ms); }
  function twMsg(html, cls) { var m = $('#twMsg'); m.className = 'tw-msg' + (cls ? ' ' + cls : ''); m.innerHTML = html; }
  function twSide(i) { return $$('#twSides .tw-side')[i]; }
  function twinNextPair() {
    var P = TWIN; P.k++;
    var p = P.pairs[P.k]; if (!p) return twinAllDone();
    P.sides = shuffle([p.a, p.b]); P.miss = {}; P.got = {};
    P.seq = shuffle([p.a, p.b, pick([p.a, p.b])]);
    $('#twCount').textContent = (P.k + 1) + ' / ' + P.pairs.length;
    $('#twSides').innerHTML = P.sides.map(function (w, i) {
      return '<button class="tw-side" data-i="' + i + '"><span class="tw-ch">' + Chara.twin() + '</span><span class="tw-name"></span><span class="tw-ja"><span class="tw-x">' + jaHtml(w.ja) + '</span></span></button>';
    }).join('');
    $$('#twSides .tw-x').forEach(function (t) { fitEl(t, [17, 15, 14, 13], [3, 4]); });
    twMsg(P.k ? '' : '合うほうを タップ');
    twinDrop();
  }
  function twinDrop() {
    var P = TWIN, w = P.seq.shift();
    if (!w) return twinPairEnd();
    P.cur = w; P.busy = false;
    $('#twDrop').innerHTML = '<div class="tw-card in">' + headHtml(w) + '</div>';
    fitEl($('#twDrop .tw-card'), [30, 26, 22, 19], [1, 2]);
  }
  function twinTap(i) {
    var P = TWIN; if (!P || P.busy || !P.cur || !P.sides[i]) return;
    P.busy = true;
    var w = P.cur, card = $('#twDrop .tw-card'), el = twSide(i), ch = $('.tw-ch', el);
    card.classList.remove('in');
    if (P.sides[i] === w) {
      ses.ok++; ses.combo++;
      if (window.Snd) (Snd.stamp || Snd.ok)(ses.combo);
      card.classList.add('to-' + i);
      ch.classList.remove('hop'); void ch.offsetWidth; ch.classList.add('hop');
      twMsg('');
      if (!P.miss[w.id] && !P.got[w.id]) { P.got[w.id] = 1; P.jobs.push(w.id); setTimeout(twinRun, 60); }   /* 記録は、画面が変わってから */
      return twLater(twinDrop, 380);
    }
    /* まちがい：正しい意味を見せて、同じ語をこの組の最後にもう一度 */
    ses.ng++; ses.combo = 0;
    if (window.Snd) Snd.ng();
    if (!P.miss[w.id]) P.seq.push(w);
    P.miss[w.id] = 1;
    V.mixed(w.id, P.sides[i].id);
    card.classList.add('shake'); el.classList.add('ng'); twSide(1 - i).classList.add('ok');
    twMsg('<span><b>' + headHtml(w) + '</b> ＝ ' + jaHtml(w.ja) + '</span>', 'ng');
    twLater(function () { el.classList.remove('ng'); twSide(1 - i).classList.remove('ok'); twMsg(''); twinDrop(); }, 1500);
  }
  function twinRun() {
    var P = TWIN; if (!P) return;
    P.jobs.splice(0).forEach(function (id) {
      var r = V.twinExp(id); ses.exp += r.exp;
      if (r.up && ses.ups.indexOf(id) < 0) ses.ups.push(id);
    });
  }
  /* 1組おわり：仮面が外れて、本来の姿と名前が出る */
  function twinPairEnd() {
    var P = TWIN, p = P.pairs[P.k], win = !Object.keys(P.miss).length, r = win ? V.twinWin(p.a.id, p.b.id) : null;
    P.busy = true; P.cur = null;
    P.res.push({ a: p.a, b: p.b, win: win, n: r ? r.n : (V.twinOf(p.a.id, p.b.id) || {}).n || 0 });
    if (r && r.n === 2 && r.up && !isFriend(p.a.id, p.b.id)) { EV().friends.push([p.a.id, p.b.id]); V.save(); }
    $('#twDrop').innerHTML = '';
    if (win) FX.burst($('#twDrop'), 'petal', 16);   /* 花びらは上の空いた所から。仮面の外れた顔にかぶせない */
    P.sides.forEach(function (w, i) {
      var el = twSide(i), ch = $('.tw-ch', el);
      ch.innerHTML = cs(w, { mood: 'happy' }); ch.classList.remove('hop'); ch.classList.add('off');
      var nm = $('.tw-name', el); nm.innerHTML = headHtml(w); fitEl(nm, [16, 14, 12], [1, 1]);
    });
    if (win && window.Snd) (r.n === 2 && r.up ? Snd.back() : Snd.capture());
    twMsg(!win ? '仮面が はずれた。また今度、見分けよう' : r.n === 2 && r.up ? '★ 見分けた！　2人は ともだちに' : (r.n === 2 ? '★' : '☆') + ' 見分けた！', win ? 'ok' : '');
    twLater(twinNextPair, r && r.n === 2 && r.up ? 1700 : 1250);
  }
  function twinAllDone() {
    var n = TWIN.res.filter(function (x) { return x.win; }).length;
    if (!n) return twinEnd();
    if (window.Snd) (Snd.clear ? Snd.clear() : Snd.levelUp(2));
    FX.slam(T.twin, n + '組 見分けた');
    twLater(twinEnd, 1500);
  }
  function twinEnd() {
    var P = TWIN; if (!P) return go('home');
    twinRun(); if (V.flush) V.flush();
    TWIN = null; twShown = V.mixLast;
    if (window.Snd && Snd.key) Snd.key(0);
    if (!ses.ok && !ses.ng) return go('home');
    albumNow();
    twinResult(P);
  }
  function twinResult(P) {
    if (window.Snd) Snd.finish();
    go('done');
    var n = P.res.filter(function (x) { return x.win; }).length, stars = P.res.filter(function (x) { return x.win && x.n === 2; }).length, lines = [];
    $('#dTitle').textContent = n ? T.twin : T.titleB;
    lines.push('🎭 見分けた組 <b>' + n + '</b>' + (stars ? '（うち ★ <b>' + stars + '</b>）' : ''));
    if (ses.ups.length) lines.push('✨ <b>' + ses.ups.length + '枚</b> が進化');
    lines.push('⭐ <b>+' + ses.exp + ' EXP</b>（今日 +' + S.day.exp + '）');
    var skl = streakLine(); if (skl) lines.push(skl);
    var nm = newMarks();
    $('#dLines').innerHTML = nm.map(function (m) { return '<li class="mark-new">🏅 あしあと　<b>' + m.ico + ' ' + esc(m.text) + '</b></li>'; }).join('') + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    if (nm.length) setTimeout(function () { if (window.Snd) Snd.levelUp(2); FX.slam(T.mark, nm[nm.length - 1].text); }, 500);
    var row = function (w) { return '<p><b>' + headHtml(w) + '</b> ＝ ' + jaHtml(w.ja) + ' ' + sayBtn(V.head(w), 'inl') + '</p>'; };
    $('#dCards').innerHTML = P.res.map(function (x) { return '<div class="tw-rec"><span class="tw-star">' + (x.n === 2 ? '★' : x.n === 1 ? '☆' : '🎭') + '</span><div class="tw-rows">' + row(x.a) + row(x.b) + '</div></div>'; }).join('') +
      ses.ups.map(function (id) { return miniCard(V.word(id)); }).join('');
    $('#dNext').innerHTML = P.res.some(function (x) { return x.win && x.n === 1; }) ? '☆ の組は、<b>別の日にもう一度</b>見分けると ★ になって、ともだちになる' : '🎭 また、とりちがえたころに会おう';
    $('#dMore').textContent = 'もう一回 ▶';
    $('#dNite').hidden = true; $('#dTwin').hidden = true;
    if (G) G.fromTo('#done .anim, #dCards .mini, #dCards .tw-rec', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.6)' });
    if (n || nm.length) FX.rain();
  }

  /* =========================================================
   * 🎈 あそび場 → 🛡 おしかえせ！（縦の押し合い）
   *  ・上から「わすれんぼう（もやもや）」がプラカードを持って下りてくる。プラカードに合う味方（下の6人）をタップすると、
   *    その子が飛んでいって体当たり → もやもやは上へはね返る。下の線（ここを守る）まで来られたら、そのステージはやり直し
   *  ・ステージ3つ。もやもやは上の線（クリアの線）より少し下から歩きはじめ、上の線まで押し返したらクリア（最初の1発でクリアにならないように）
   *  ・ゲームとしての肝は「1問考えるあいだに歩く量」と「1回のはね返り」の差。PSH_ST の数字で決める（下の表）
   *  ・連続で当てるほど強く押し返す（まちがえると勢いが半分に）。押し込まれているほど1発が大きい（逆転できる）。
   *    ピンチの知らせは守る線のそばに静かに出すだけ（画面を光らせない：プラカードから目がそれないように）
   *    1：プラカード＝語・味方＝意味（es2ja）／2：プラカード＝意味・味方＝語（ja2es）／3：1と同じ向きで、少し速い
   *  ・当てずっぽうに押す手を封じる：まちがえると、もやもやが少し前に出る（ほかの罰はなし）。正しい子が光る
   *  ・正解の記録は V.answer（ふだんの復習と同じ計算）。まちがえた語は、その回は1度だけ ✕ に数え、少しあとでもう一度出す
   *  ・正解のあと：語を読み上げ、プラカードに「語 ＝ 意味」を少し出す（このあいだ、もやもやは止まる）
   *  ・やり直しでも何も失わない（答えた分は記録ずみ）。動きは transform と opacity だけ（iPhone で固まらないように）
   * ========================================================= */
  var PSH = null;
  /* つりあい（実機で遊んでから調整する）。位置は 0＝上のクリアの線、1＝下の守る線
   *    sec：上から下まで歩ききる秒数（問いを出しているあいだだけ歩く。正解のあとの約1秒は止まる）
   *    kb ：1発目で押し返す量。連続で当てるたびに +30%（4連続まで）
   *    pinch：押し込まれたときの上乗せ。位置 0.45 から下へ行くほど大きく、守る線の手前で kb ×(1＋pinch)
   *  試算（1問を何秒で答えるか）：テンポよく2〜3秒なら 4〜6問でクリア。4秒で 5〜7問、6秒で 6〜13問。
   *    はじめにもたついて押し込まれても、そこから3秒ずつ答えれば 6〜7問で逆転クリア。
   *    3問に1回まちがえると、ステージ2・3はなかなか終わらない（負けはしない。覚えきれていない語がある目安） */
  var PSH_ST = [
    { dir: 'A', sec: 45, kb: 0.11, pinch: 1.5 },
    { dir: 'B', sec: 38, kb: 0.105, pinch: 1.5 },
    { dir: 'A', sec: 32, kb: 0.1, pinch: 1.6 }
  ];
  /* ハード：向きはふだんと同じ（語 → 意味・意味 → 語・語 → 意味。2026-12-10 依頼者）。少し速い（実機で遊んでから調整する） */
  var PSH_HARD = [
    { dir: 'A', sec: 34, kb: 0.1, pinch: 1.5 },
    { dir: 'B', sec: 29, kb: 0.095, pinch: 1.55 },
    { dir: 'A', sec: 25, kb: 0.09, pinch: 1.6 }
  ];
  var PSH_START = 0.35, PSH_NG = 0.08, PSH_HAND = 6, PSH_HAND_H = 8, PSH_PINCH = 0.45;
  function pshSt(P) { return (P.hard ? PSH_HARD : PSH_ST)[P.st]; }
  function pshKb(P) {
    var S0 = pshSt(P), c = Math.min(P.combo, 4);
    return S0.kb * (1 + 0.3 * c) * (1 + S0.pinch * Math.max(0, (P.p - PSH_PINCH) / (1 - PSH_PINCH)));
  }
  function pshPick(hard) { return bngPick(isDebug(), hard ? 24 : 18); }
  function pshReady() { return pshPick().length >= PSH_HAND + 1; }
  function pshLater(fn, ms) { var P = PSH; setTimeout(function () { if (PSH === P) fn(); }, ms); }
  /* もやもや（わすれんぼう）：このアプリの敵キャラ。単語キャラとは別の、灰むらさきの雲 */
  function pshFoeSvg() {
    return '<svg class="psh-mob" viewBox="0 0 100 80" aria-hidden="true">' +
      '<path d="M18 62 C4 62 4 42 18 40 C14 24 34 16 44 26 C50 10 74 12 76 28 C92 26 98 46 84 54 C90 66 74 70 66 64 C58 72 40 72 34 64 C28 68 20 68 18 62Z" fill="#8b7fa3" stroke="#4f4566" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="40" cy="44" r="5" fill="#2b2438"/><circle cx="62" cy="44" r="5" fill="#2b2438"/>' +
      '<circle cx="41.5" cy="42.5" r="1.6" fill="#fff"/><circle cx="63.5" cy="42.5" r="1.6" fill="#fff"/>' +
      '<path d="M44 55 Q51 51 58 55" fill="none" stroke="#2b2438" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 68 l-4 9 M46 70 l0 9 M58 70 l2 9 M72 66 l5 8" stroke="#4f4566" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  function pshOpenHtml() {
    var ok = pshReady();
    return '<div class="bng-game"><b>🛡 おしかえせ！</b><p>上から、わすれんぼうがプラカードを持って下りてくる。合う味方をタップすると、体当たりで押し返す。下の線まで来られても、何も失わない（もう一回できる）。</p>' +
      (ok ? '<div class="bng-btns"><button class="next" id="pshGo">はじめる ▶</button>' + hardBtn('pshHard', pshPick(true).length >= PSH_HAND_H + 4, 'ハード') + '</div>' : '<p class="note">あと少し集めると遊べる</p>') + '</div>';
  }

  function startPush(stage, hard) {
    var keep = PSH && stage ? PSH : null;
    hard = keep ? keep.hard : !!hard;
    var pool = pshPick(hard), HAND = hard ? PSH_HAND_H : PSH_HAND;
    if (pool.length < HAND + 1) { toast('あと少し集めると、遊べるよ', ''); return; }
    if (window.Sfx) Sfx.unlock();
    if (!keep) { S.pshN = (S.pshN || 0) + 1; V.save(); }
    sndKey();
    if (!keep) ses = { grads: [], plan: [], bi: 0, label: 'おしかえせ', caught: [], ups: [], exp: 0, ok: 0, ng: 0, combo: 0, backs: 0, backIds: [], met: [], fixed: 0, shiny: 0, hotNew: 0, hotGrad: 0, miss: {}, hotSeen: {}, saved: {}, rescueId: '', push: true, hard: hard };
    var st = stage || 0;
    PSH = { st: st, hard: hard, pool: shuffle(pool), hand: [], age: {}, round: 0, cur: null, phase: 'ask', p: PSH_START, combo: 0, missed: keep ? keep.missed : {}, wrongNow: false,
      redo: [], stamped: keep ? keep.stamped : [], cleared: keep ? keep.cleared : 0, last: 0, raf: 0, kb: null, travel: 0 };
    go('push');
    $('#pshStage').textContent = hard ? '🔥 ハード ' + (st + 1) + '/' + PSH_ST.length : 'ステージ ' + (st + 1) + ' / ' + PSH_ST.length;   /* 見出しが折り返さない長さに */
    $('#pshHand').classList.toggle('h8', hard);
    pshPanel('');
    $('#pshMe').innerHTML = Chara.me({ mood: 'happy' });
    $('#pshFoe').innerHTML = '<div class="psh-sign"><div class="psh-card" id="pshCard"></div><i class="psh-pole"></i></div>' + pshFoeSvg();
    $('#pshFoe').className = 'psh-foe';
    for (var i = 0; i < HAND; i++) PSH.hand.push(pshDraw());
    pshDrawHand();
    pshMeasure();
    pshPlace();
    pshAsk();
    PSH.last = 0;
    PSH.raf = requestAnimationFrame(pshTick);
  }
  /* 補充する1人：まちがえた語（もう一度）を先に、なければ山から。山が尽きたら、いま手にいない子をもう一度混ぜる */
  function pshDraw() {
    var P = PSH, inHand = function (w) { return P.hand.indexOf(w) >= 0; };
    var r = P.redo.filter(function (x) { return !inHand(x.w); })[0];
    if (r) { r.inAt = P.round; return r.w; }
    if (!P.pool.length) P.pool = shuffle(pshPick(P.hard).filter(function (w) { return !inHand(w) && w !== P.cur; }));
    if (P.hard && Math.random() < 0.6) {   /* ハード：手札の子ととりちがえたことのある子を、山から先に */
      var mp = null;
      P.hand.some(function (h) { mp = h && V.mixOf(h.id).filter(function (x) { return P.pool.indexOf(x) >= 0 && x.ja !== h.ja; })[0]; return !!mp; });
      if (mp) { P.pool.splice(P.pool.indexOf(mp), 1); P.age[mp.id] = P.round; return mp; }
    }
    var w = P.pool.shift() || pshPick(P.hard).filter(function (x) { return !inHand(x); })[0];
    P.age[w.id] = P.round;
    return w;
  }
  function pshHandHtml(w, i) {
    var A = pshSt(PSH).dir === 'A';
    return '<button class="psh-ally' + (A ? '' : ' es') + gcls(w) + '" data-i="' + i + '"><span class="psh-ch">' + cs(w, { mood: 'happy' }) + '</span><span class="psh-t">' + (A ? jaHtml(w.ja) : headHtml(w)) + '</span></button>';
  }
  function pshDrawHand() {
    $('#pshHand').innerHTML = PSH.hand.map(pshHandHtml).join('');
    $$('#pshHand .psh-t').forEach(function (t) { fitEl(t, [15, 14, 13, 12], t.parentNode.classList.contains('es') ? [2, 3] : [2, 3]); });
  }
  function pshAlly(i) { return $$('#pshHand .psh-ally')[i]; }
  /* 次のプラカード：もう一度の語が手にあれば、それを（2問以上あけてから）。なければ、手に長くいる子から */
  function pshAsk() {
    var P = PSH; P.round++; P.wrongNow = false; P.phase = 'ask';
    $$('#pshHand .psh-ally').forEach(function (b) { b.classList.remove('hint', 'shake'); });
    pshMsg('<p class="psh-lead">' + (pshSt(P).dir === 'A' ? 'プラカードの単語の <b>意味</b> の子をタップ' : 'プラカードの意味の <b>単語</b> の子をタップ') + '</p>');
    var due = P.redo.filter(function (x) { return P.hand.indexOf(x.w) >= 0 && P.round - (x.inAt || 0) >= 2; })[0];
    var w;
    if (due) { w = due.w; P.redo.splice(P.redo.indexOf(due), 1); }
    else {
      var old = P.hand.slice().sort(function (a, b) { return (P.age[a.id] || 0) - (P.age[b.id] || 0); }).slice(0, 3);
      w = pick(old);
    }
    P.cur = w;
    var A = pshSt(P).dir === 'A';
    $('#pshCard').className = 'psh-card' + (A ? ' es' + gcls(w) : '');
    $('#pshCard').innerHTML = A ? '<span class="psh-word">' + headHtml(w) + '</span>' : '<span class="psh-ja">' + jaHtml(w.ja) + '</span>';
    pshFitCard();
    if (window.VUI) VUI.cur = { id: w.id, push: true, ally: P.hand.indexOf(w), dir: pshSt(P).dir };
    if (A) pshLater(function () { if (PSH.cur === w) Speech.say(V.head(w)); }, 200);
  }
  function pshFitCard() {
    $$('#pshCard .psh-word').forEach(function (t) { fitEl(t, [26, 23, 20, 18, 16], [1, 2]); });
    $$('#pshCard .psh-ja').forEach(function (t) { fitEl(t, [20, 18, 16, 15], [2, 3]); });
  }
  function pshMsg(html) { $('#pshMsg').innerHTML = html; }
  /* クリア・やり直しの案内は、場の上に重ねて出す（下の欄の高さを変えない＝場が縮まない。2026-12-08 依頼者「文字の長さでレイアウトが変わらないように」） */
  function pshPanel(html) {
    var f = $('#pshField'), o = $('#pshOver');
    if (!o) { o = document.createElement('div'); o.id = 'pshOver'; o.className = 'psh-over'; f.appendChild(o); }
    o.innerHTML = html; o.hidden = !html;
  }

  /* ---- 動き：もやもやの位置 p（0＝上の陣地、1＝守る線）。歩くのは問いを出しているあいだだけ ---- */
  function pshMeasure() {
    var f = $('#pshField'), m = $('#pshFoe');
    if (!f || !m) return;
    PSH.travel = Math.max(60, f.clientHeight - m.offsetHeight - 6 - 38);   /* 上の余白 6px・下の守る線の帯 38px */
  }
  function pshPlace() {
    var m = $('#pshFoe'); if (m) m.style.transform = 'translate3d(-50%,' + Math.round(PSH.p * PSH.travel) + 'px,0)';
    var pin = PSH.p >= 0.6 && PSH.phase !== 'lose', f = $('#pshField');   /* ピンチ：守る線のそばに静かに出すだけ */
    if (f && f.classList.contains('pinch') !== pin) f.classList.toggle('pinch', pin);
  }
  function pshTick(t) {
    var P = PSH; if (!P) return;
    var dt = P.last ? Math.min(0.1, (t - P.last) / 1000) : 0; P.last = t;
    if (P.kb) {   /* はね返り（またはまちがえたときの前進）：短い時間でなめらかに */
      P.kb.t += dt;
      var k = Math.min(1, P.kb.t / P.kb.d), e = 1 - Math.pow(1 - k, 3);
      P.p = P.kb.from + (P.kb.to - P.kb.from) * e;
      if (k >= 1) P.kb = null;
    } else if (P.phase === 'ask' && !document.hidden) {
      P.p += dt / pshSt(P).sec;
    }
    if (P.p >= 1 && P.phase === 'ask') { P.p = 1; pshPlace(); return pshLose(); }
    pshPlace();
    P.raf = requestAnimationFrame(pshTick);
  }
  function pshMove(to, d) { PSH.kb = { from: PSH.p, to: Math.max(0, Math.min(1, to)), t: 0, d: d }; }

  function pshTap(i) {
    var P = PSH; if (!P || P.phase !== 'ask') return;
    var w = P.hand[i]; if (!w) return;
    if (w === P.cur) pshRight(i); else pshWrong(i);
  }
  function pshRight(i) {
    var P = PSH, w = P.cur, ty = pshSt(P).dir === 'A' ? 'es2ja' : 'ja2es';
    P.phase = 'hit';
    if (!P.wrongNow && !(P.hard && P.missed[w.id])) {   /* ハードでまちがえた語は、あとの正解も記録しない */   /* まちがえたあとの正解は記録しない（その語は、あとでもう一度出る） */
      var r = V.answer(w.id, true, ty);
      ses.ok++; ses.combo++; ses.exp += r.exp;
      if (r.up && ses.ups.indexOf(w.id) < 0) ses.ups.push(w.id);
      if (r.back) { ses.backs++; ses.backIds.push(w.id); }
      if (r.grad) ses.grads.push(w.id);
      if (r.hotGrad) ses.hotGrad++;
      if (r.back || r.relearn) ses.saved[w.id] = 1;
      if (r.relearn) ses.fixed++;
      if (P.stamped.indexOf(w.id) < 0) P.stamped.push(w.id);
    }
    var b = pshAlly(i), foe = $('#pshFoe'), field = $('#push');
    b.classList.add('gone');
    /* 味方が飛んでいく：ボタンの位置から、もやもやの位置へ */
    var fly = document.createElement('div');
    fly.className = 'psh-fly'; fly.innerHTML = cs(w, { mood: 'happy' });
    field.appendChild(fly);
    var R0 = field.getBoundingClientRect(), rb = b.getBoundingClientRect(), rf = foe.getBoundingClientRect();
    var x0 = rb.left + rb.width / 2 - R0.left - 28, y0 = rb.top - R0.top, x1 = rf.left + rf.width / 2 - R0.left - 28, y1 = rf.bottom - R0.top - 70;
    var fin = function () {
      if (PSH !== P) return;
      fly.remove();
      pshHit(w, i);
    };
    if (fly.animate) {
      var a = fly.animate([{ transform: 'translate3d(' + x0 + 'px,' + y0 + 'px,0) scale(.8)' }, { transform: 'translate3d(' + x1 + 'px,' + y1 + 'px,0) scale(1.25)' }],
        { duration: 300, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
      a.onfinish = fin;
    } else fin();
  }
  /* 体当たり：はね返す・音・読み上げ・「語＝意味」をプラカードに */
  function pshHit(w, i) {
    var P = PSH, foe = $('#pshFoe'), kb = pshKb(P) * (P.wrongNow ? 0.5 : 1);   /* まちがえたあとの正解は、半分だけ押し返す */
    if (!P.wrongNow) P.combo++;
    var won = P.p - kb <= 0.001;
    pshMove(P.p - kb, 0.35);
    foe.classList.remove('bump'); void foe.offsetWidth; foe.classList.add('bump');
    if (window.Snd) (Snd.hit ? Snd.hit(P.combo, P.p >= 0.6) : Snd.ok(ses.combo));
    FX.burst($('.psh-mob', foe), null, 10);
    Speech.say(V.head(w));
    $('#pshCard').className = 'psh-card pair';
    $('#pshCard').innerHTML = '<span class="psh-pw">' + headHtml(w) + '</span><span class="psh-pj">＝ ' + jaHtml(w.ja) + '</span>';
    if (won) return pshLater(pshWin, 500);
    /* 味方を1人補充（入れかわった子だけ、下から現れる） */
    pshLater(function () {
      P.hand[i] = pshDraw();
      var old = pshAlly(i), tmp = document.createElement('div');
      tmp.innerHTML = pshHandHtml(P.hand[i], i);
      var n = tmp.firstChild; n.classList.add('in');
      old.parentNode.replaceChild(n, old);
      fitEl($('.psh-t', n), [15, 14, 13, 12], [2, 3]);
    }, 350);
    pshLater(pshAsk, 1100);
  }
  function pshWrong(i) {
    var P = PSH, w = P.cur, o = P.hand[i], ty = pshSt(P).dir === 'A' ? 'es2ja' : 'ja2es';
    if (!P.missed[w.id]) {   /* その語につき、1回のゲームで最初の1度だけ数える */
      P.missed[w.id] = 1;
      if (V.hot(w.id)) ses.hotSeen[w.id] = 1;
      ses.ng++; ses.combo = 0; ses.miss[w.id] = 1;
      if (!P.hard) { var r = V.answer(w.id, false, ty); if (r.hotNew) { ses.hotNew++; ses.hotSeen[w.id] = 1; } }   /* ハードは記憶を下げない */
    }
    if (!P.wrongNow) { P.wrongNow = true; P.redo.push({ w: w, inAt: 0 }); P.combo = Math.floor(P.combo / 2); }
    V.mixed(w.id, o.id);
    (ses.mix = ses.mix || {})[w.id] = o.id;
    if (window.Snd) Snd.ng();
    var b = pshAlly(i), good = pshAlly(P.hand.indexOf(w));
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    good.classList.add('hint');
    pshMove(P.p + PSH_NG, 0.25);
    pshMsg('<p class="bng-ng">✕ その子は <b>' + esc(V.head(o)) + '</b> ＝ <b>' + esc(o.ja) + '</b></p>');
  }
  function pshWin() {
    var P = PSH; if (!P) return;
    P.phase = 'win'; P.cleared = Math.max(P.cleared, P.st + 1);
    if (P.hard && P.st + 1 === PSH_HARD.length) { S.pshHard = (S.pshHard || 0) + 1; V.save(); }
    var foe = $('#pshFoe');
    foe.classList.add('flee');
    if (window.Snd) (Snd.clear ? Snd.clear() : Snd.levelUp(2));
    FX.slam(T.push, 'ステージ ' + (P.st + 1) + ' クリア');
    var more = P.st + 1 < PSH_ST.length;
    pshLater(function () {
      pshMsg(''); pshPanel('<p class="psh-lead">🛡 おしかえした！</p><div class="bng-btns">' + (more ? '<button class="next" id="pshNext">ステージ ' + (P.st + 2) + ' へ ▶</button><button class="ghost" id="pshStop">ここで終わる</button>' : '<button class="next" id="pshStop">けっかへ ▶</button>') + '</div>');
      if (more) $('#pshNext').addEventListener('click', function () { cancelAnimationFrame(P.raf); startPush(P.st + 1, P.hard); });
      $('#pshStop').addEventListener('click', pshEnd);
    }, 900);
  }
  /* 守る線まで来られた：そのステージをやり直せる。何も失わない */
  function pshLose() {
    var P = PSH; P.phase = 'lose';
    $('#pshMe').classList.add('shake');
    if (window.Snd) Snd.flip();
    pshMsg(''); pshPanel('<p class="psh-lead">とおされちゃった…</p><p class="bng-sub">答えた分は、ちゃんと記録されているよ</p><div class="bng-btns"><button class="next" id="pshAgain">もう一回（ステージ ' + (P.st + 1) + '）▶</button><button class="ghost" id="pshStop">ここで終わる</button></div>');
    $('#pshAgain').addEventListener('click', function () { $('#pshMe').classList.remove('shake'); startPush(P.st, P.hard); });
    $('#pshStop').addEventListener('click', pshEnd);
  }
  function pshEnd() {
    var P = PSH; if (!P) return go('home');
    cancelAnimationFrame(P.raf);
    PSH = null;
    if (window.VUI) VUI.cur = null;
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) { /* 読み上げを止められない */ } }
    if (window.Snd && Snd.key) Snd.key(0);
    if (!ses.ok && !ses.ng) return go('home');
    albumNow();
    missReview(function () { gradScene(function () { pshResult(P); }); });
  }
  function pshResult(P) {
    if (window.Snd) Snd.finish();
    go('done');
    var n = P.cleared, lines = [], missIds = Object.keys(ses.miss).filter(function (id) { return V.word(id); });
    $('#dTitle').textContent = n ? T.push : T.titleB;
    lines.push((P.hard ? '🔥 ハード　' : '') + (n ? '🛡 おしかえした ステージ <b>' + n + '</b> / ' + PSH_ST.length : '🛡 またこんど、おしかえそう'));
    if (ses.ups.length) lines.push('✨ <b>' + ses.ups.length + '枚</b> が進化');
    if (ses.grads.length) lines.push('🎓 <b>' + ses.grads.length + '体</b> が卒業（次は約4か月後に里帰り）');
    if (ses.backs) lines.push('🤝 野生から <b>' + ses.backs + '枚</b> 取り返した');
    if (ses.fixed) lines.push('🔁 まちがえた子を、もう一度で <b>' + ses.fixed + '体</b> 取り返した');
    if (ses.hotNew) lines.push('🌶 手ごわい子が <b>' + ses.hotNew + '体</b>。次はちがう聞き方で会える');
    if (ses.hotGrad) lines.push('🎓 手ごわい子を <b>' + ses.hotGrad + '体</b>、卒業させた');
    lines.push('⭐ <b>+' + ses.exp + ' EXP</b>（今日 +' + S.day.exp + '）');
    var skl = streakLine(); if (skl) lines.push(skl);
    if (V.cameDays()) lines.push('📅 会いに来た日　通算 <b>' + V.cameDays() + '日</b>');
    var nm = newMarks();
    $('#dLines').innerHTML = nm.map(function (m) { return '<li class="mark-new">🏅 あしあと　<b>' + m.ico + ' ' + esc(m.text) + '</b></li>'; }).join('') + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    if (nm.length) setTimeout(function () { if (window.Snd) Snd.levelUp(2); FX.slam(T.mark, nm[nm.length - 1].text); }, 500);
    $('#dCards').innerHTML = P.stamped.map(function (id) { return miniCard(V.word(id)); }).join('');
    $('#dNext').innerHTML = missIds.length
      ? '🔁 まちがえた子（' + missIds.map(function (id) { return '<b>' + esc(V.word(id).w) + '</b>'; }).join('・') + '）は、<b>次の野生戦で、もう一度会える</b>'
      : '🎈 また、あそぼう';
    $('#dMore').textContent = 'もう一回 ▶';
    niteIds = niteCands();
    var nb = $('#dNite'); nb.hidden = !niteIds.length; nb.disabled = false; nb.textContent = '🌙 おやすみ前に、' + niteIds.length + '体だけ顔を見る';
    if (G) G.fromTo('#done .anim, #dCards .mini', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.6)' });
    if (n === PSH_ST.length || nm.length) FX.rain();
    twinBtn();
  }

  /* =========================================================
   * 💬 ふれあいイベント（集めた子のほうから起きる、小さな出来事）
   *  ・ホームの広場で、1体だけに「！」。1日に1つまで、その日のうちだけ。集めた語が5語以上になってから。ホームを開いても音は出さない。
   *    やらなくても何も失わない（翌日には静かに消える。催促しない・「やっていない」と出さない）
   *  ・種類：🎂 きねん日（出会って 7・30・100…日）／🤝 しょうかい（とりちがえた子を連れてくる）／✏ おねがい（例文の穴埋め）
   *    その日に条件が合うものから1つ（複数なら、最近出ていない種類を）。問いの結果は V.answer（ふだんの復習と同じ計算）
   *  ・終わるたびに、その子に 💛 が1つ（最大3つ）。3つたまると「かざり」がつく（語の id で決まる）→ chara.js の deco
   *  ・記録は S.evt = { log: [{d, t, k, id, m, p}], hearts: {id: n}, friends: [[a, b]], today: {day, k, id, p, m, done} }
   * ========================================================= */
  var EV_KINDS = ['anniv', 'intro', 'ask'], ANNIV = [7, 30, 100, 200, 365];
  function EV() {
    var e = S.evt;
    if (!e || typeof e !== 'object') e = S.evt = {};
    if (!Array.isArray(e.log)) e.log = [];
    if (!e.hearts || typeof e.hearts !== 'object') e.hearts = {};
    if (!Array.isArray(e.friends)) e.friends = [];
    return e;
  }
  function hearts(id) { return Math.max(0, Math.min(3, (EV().hearts[id] | 0))); }
  function decoOf(id) { return hearts(id) >= 3 ? Chara.decoKind(id) : 0; }
  function heartsText(n) { return '💛💛💛'.slice(0, n * 2) + '🤍🤍🤍'.slice(0, (3 - n) * 2); }
  function dayNum(t) { var d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  function isFriend(a, b) { var k = pairKey(a, b); return EV().friends.some(function (f) { return pairKey(f[0], f[1]) === k; }); }
  function friendsOf(id) { return EV().friends.filter(function (f) { return f[0] === id || f[1] === id; }).map(function (f) { return V.word(f[0] === id ? f[1] : f[0]); }).filter(Boolean); }
  function hasCloze(w) { return !!(w && w.ex && w.ex[0] && /\{[^}]+\}/.test(w.ex[0]) && w.ex[1]); }
  function evDone(k, id, m) { return EV().log.some(function (l) { return l.k === k && l.id === id && (m == null || l.m === m); }); }
  function evCands() {
    var now = Date.now(), out = { anniv: [], intro: [], ask: [] };
    Object.keys(S.cards).forEach(function (id) {
      var w = V.word(id), c = S.cards[id]; if (!w) return;
      var d = c.cap ? dayNum(now) - dayNum(c.cap) : 0, m = 0;
      ANNIV.forEach(function (x) { if (d >= x) m = x; });
      if (m && !evDone('anniv', id, m)) out.anniv.push({ id: id, m: m });
      if (hasCloze(w)) out.ask.push({ id: id });
      var p = V.mixOf(id).filter(function (x) { return V.card(x.id) && x.ja !== w.ja && !sameSpell(x, w) && !isFriend(id, x.id); })[0];
      if (p) out.intro.push({ id: id, p: p.id });
    });
    return out;
  }
  /* 今日のイベント（なければ null）。1日に1つ：決めたら記録して、その日のうちは同じ子・同じ種類 */
  function evtToday() {
    var e = EV(), t = e.today;
    if (t && t.day === dayStr()) return t.done ? null : t;
    if (V.caughtCount() < 5) return null;
    var c = evCands(), kinds = EV_KINDS.filter(function (k) { return c[k].length; });
    if (!kinds.length) return null;
    var last = {}; e.log.forEach(function (l, i) { last[l.k] = i; });
    kinds = shuffle(kinds).sort(function (a, b) { return (a in last ? last[a] : -1) - (b in last ? last[b] : -1); });   /* 最近出ていない種類を先に */
    var list = c[kinds[0]], low = list.filter(function (x) { return hearts(x.id) < 3; });
    var x = pick(low.length ? low : list);
    e.today = { day: dayStr(), k: kinds[0], id: x.id, p: x.p || '', m: x.m || 0 };
    V.save();
    return e.today;
  }
  function evtSheetHtml(id) {
    var n = hearts(id), fr = friendsOf(id), dk = decoOf(id);
    if (!n && !fr.length) return '';
    return '<p class="evt-sheet">' + (n ? '<span>' + heartsText(n) + ' なかよし' + (dk ? '　🎀 かざり：' + Chara.decoName(dk) : '') + '</span>' : '') +
      fr.map(function (x) { return '<span>🤝 ともだち：<b>' + esc(x.w) + '</b></span>'; }).join('') + '</p>';
  }
  function evStage(ws, cls) {
    return '<div class="evt-stage' + (cls ? ' ' + cls : '') + '"><span class="evt-me">' + Chara.me({ mood: 'happy' }) + '</span>' +
      ws.map(function (x) { return '<span class="evt-bud" data-id="' + esc(x.id) + '">' + cs(x, { mood: 'happy' }) + '</span>'; }).join('') + '</div>';
  }
  function clozeSet(w) {
    var top = /^[¿¡]?\{/.test(w.ex[0]);
    var fix = function (x) { return top ? x.charAt(0).toUpperCase() + x.slice(1) : x.charAt(0).toLowerCase() + x.slice(1); };
    var right = formOf(w);
    return { right: right, list: shuffle([right].concat(others(w, 3, 'form').map(fix))) };
  }

  /* 場面。o = { k, id, p, m }。途中で ✕（あとで）を押しても、何も失わない（💛 は、終わったときだけ） */
  function startEvent(o) {
    var w = V.word(o.id), k = o.k, p = o.p ? V.word(o.p) : null;
    if (!w || $('.evt-stage') || (k === 'intro' && !p)) return;
    var el = document.createElement('div'), done = false;
    el.id = 'evt'; el.className = 'evt evt-' + k;
    el.innerHTML = '<button class="evt-x" type="button" aria-label="あとで">✕</button><div class="evt-in"></div>';
    document.body.appendChild(el);
    var box = $('.evt-in', el);
    function alive() { return !!el.parentNode; }
    function later(fn, ms) { setTimeout(function () { if (alive()) fn(); }, ms); }
    function put(html) { box.classList.remove('evt-ans'); box.innerHTML = html; fitCh(box); el.scrollTop = 0; tw(box, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }); return box; }
    function close() { if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) { /* 読み上げを止められない */ } } el.remove(); go('home'); }
    $('.evt-x', el).addEventListener('click', close);
    /* 選択肢をつなぐ（まちがえても罰なし：色をつけるだけ） */
    function wire(ri, cb) {
      var got = false;
      $$('.ch', box).forEach(function (b) {
        b.addEventListener('click', function () {
          if (got) return; got = true;
          var ok = +b.dataset.i === ri;
          $$('.ch', box).forEach(function (x) { x.disabled = true; if (+x.dataset.i === ri) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          if (window.Snd) (ok ? Snd.ok(0) : Snd.flip());
          cb(ok);
        });
      });
    }
    /* 答えのあと：短い1行と「つぎへ」。正解は auto ミリ秒で自動で進む */
    function after(html, cb, auto) {
      var a = $('.evt-after', box), gone = false;
      box.classList.add('evt-ans');   /* 答えたあとは上の自キャラを畳んで、「つぎへ」が画面内に収まるように */
      a.innerHTML = html + '<button class="next evt-nx" type="button">つぎへ ▶</button>';
      tw(a, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 });
      function nx() { if (gone || !alive()) return; gone = true; cb(); }
      $('.evt-nx', a).addEventListener('click', nx);
      if (auto) later(nx, auto);
    }
    /* 終わり：💛 を1つ。3つたまったら、場面の最後に「かざり」（動かすのはその子だけ） */
    function finish(msg, ws) {
      if (done) return; done = true;
      var E = EV(), before = hearts(w.id), friend = ws && ws.length > 1;
      if (friend && !isFriend(w.id, p.id)) E.friends.push([w.id, p.id]);
      E.log.push({ d: dayStr(), t: Date.now(), k: k, id: w.id, m: o.m || 0, p: o.p || '' });
      if (E.log.length > 300) E.log = E.log.slice(-300);
      E.hearts[w.id] = Math.min(3, before + 1);
      if (E.today && E.today.day === dayStr() && E.today.k === k && E.today.id === w.id) E.today.done = true;
      V.save();
      var n = hearts(w.id), gotDeco = before < 3 && n >= 3, row = (ws || [w]);
      put('<div class="evt-end"><p class="evt-eye">' + (friend ? '🤝 ' + T.friend : '💛 なかよしの印') + '</p><div class="evt-stage">' +
        row.map(function (x) { return '<span class="evt-bud big" data-id="' + esc(x.id) + '">' + cs(x, { mood: 'happy', nodeco: gotDeco }) + '</span>'; }).join('') + '</div>' +
        '<div class="evt-hearts"><span class="evt-heart">' + heartsText(n) + '</span></div>' +
        '<p class="evt-line">' + esc(msg) + '</p>' + (gotDeco ? '<p class="evt-line evt-deco" hidden></p>' : '') +
        '<button class="next evt-ok" type="button">もどる ▶</button></div>');
      if (window.Snd) Snd.capture();
      $('.evt-ok', box).addEventListener('click', close);
      if (gotDeco) later(function () {
        var b = $('.evt-bud', box), t = $('.evt-deco', box);
        if (window.Snd) Snd.levelUp(2);
        b.innerHTML = cs(w, { mood: 'happy' });
        b.classList.remove('evt-hop'); void b.offsetWidth; b.classList.add('evt-hop');
        t.hidden = false; t.textContent = T.deco + '　かざり（' + Chara.decoName(decoOf(w.id)) + '）が ついた！';
        tw(t, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 });
      }, 900);
    }

    /* 🎂 きねん日：その子の歩みを1行ずつ（責めずに、成長として）→ 最後に自分で1回思い出す */
    function anniv() {
      var c = V.card(w.id), cd = new Date(c.cap), days = Math.max(0, dayNum(Date.now()) - dayNum(c.cap)), mem = V.memory(w.id), L = [];
      L.push('はじめて会った日は ' + (cd.getMonth() + 1) + '月' + cd.getDate() + '日。' + ((c.miss || 0) >= 2 ? 'あのころは、よくにげたね。' : c.miss ? 'あのころは、ちょっとドキドキだったね。' : 'はじめから、なかよしだったね。'));
      if (c.miss) L.push('まちがえたのは ' + c.miss + '回。そのたびに、また会いに来てくれた。');
      if (c.rb) L.push('野生から ' + c.rb + '回、取り戻してくれた。');
      if (mem) L.push(mem.grad ? 'いまは 卒業して、数か月に一度だけ里帰りする。🎓' : 'いまの長持ちは ' + daysText(mem.s * 0.415) + (mem.s > 1.5 ? '（はじめは 約12時間）' : '') + '。');
      put('<div class="evt-sc">' + evStage([w]) + '<p class="evt-eye">🎂 ' + T.fest + '</p><div class="evt-word">' + headHtml(w) + '</div><p class="evt-sub evt-days">出会って <b>' + days + '日</b></p>' +
        L.map(function (x) { return '<p class="evt-line evt-l">' + esc(x) + '</p>'; }).join('') + '<button class="next evt-go" type="button">最後に、思い出してみよう ▶</button></div>');
      if (G) G.fromTo($$('.evt-l', box), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.5, delay: 0.3 });
      $('.evt-go', box).addEventListener('click', recall);
      setTimeout(function () { if (alive()) Speech.say(V.head(w)); }, 500);
    }
    function recall() {
      var list = shuffle([w.ja].concat(others(w, 3, 'ja'))), ri = list.indexOf(w.ja);
      put('<div class="evt-sc">' + evStage([w]) + '<p class="evt-sub">いま、この子の意味を 思い出せる？<small>（まちがえても 大丈夫）</small></p><div class="evt-word">' + headHtml(w) + sayBtn(V.head(w), 'inl') + '</div>' + choiceHtml(list.map(esc)) + '<div class="evt-after"></div></div>');
      wire(ri, function (ok) {
        V.answer(w.id, ok, 'es2ja');
        after('<p class="evt-line">' + (ok ? '○ ' : '') + headHtml(w) + ' ＝ <b>' + esc(w.ja) + '</b>' + jxHtml(w) + '</p>', function () { finish(ok ? 'ちゃんと 思い出せたね。ここから また、いっしょに。' : 'また会えば、きっと もっと仲良くなれる。'); }, ok ? 900 : 0);
      });
    }

    /* 🤝 しょうかい：よくまちがえられる子を連れてくる。ふたりの語・意味・例文 → どっちがどっち？ 2問 */
    function intro() {
      var A = w, B2 = p;
      put('<div class="evt-sc">' + evStage([A, B2], 'evt-three') +
        '<p class="evt-eye">🤝 よくまちがえられる子を 連れてきたよ</p>' +
        [A, B2].map(function (x) {
          return '<div class="evt-pair"><div class="evt-pw">' + headHtml(x) + ' ＝ <b>' + esc(x.ja) + '</b> ' + sayBtn(V.head(x), 'inl') + '</div><div class="evt-ex">' + exHtml(x.ex[0]) + ' ' + sayBtn(x.ex[0], 'inl') + '<small>' + esc(x.ex[1]) + '</small></div></div>';
        }).join('') + '<button class="next evt-go" type="button">どっちがどっち？ ▶</button></div>');
      $('.evt-go', box).addEventListener('click', function () { q(0, []); });
      function q(n, res) {
        var order = n === 0 ? shuffle([A, B2]) : [res.t === A ? B2 : A], t = order[0], o2 = t === A ? B2 : A, list, right, head;
        if (n === 0) { list = shuffle([t.ja, o2.ja]); right = t.ja; head = '<div class="evt-word">' + headHtml(t) + sayBtn(V.head(t), 'inl') + '</div><p class="evt-sub">どっちの意味？</p>'; }
        else { list = shuffle([V.head(t), V.head(o2)]); right = V.head(t); head = '<div class="evt-word ja">' + esc(t.ja) + '</div><p class="evt-sub">どっちの単語？</p>'; }
        put('<div class="evt-sc">' + evStage([A, B2], 'evt-three') + head + choiceHtml(list.map(esc), n ? 'es' : '') + '<div class="evt-after"></div></div>');
        if (n === 0) Speech.say(V.head(t));
        wire(list.indexOf(right), function (ok) {
          V.answer(t.id, ok, n === 0 ? 'es2ja' : 'ja2es');
          if (n === 0 && ok) Speech.say(V.head(t));
          after('<p class="evt-line">' + (ok ? '○ ' : '') + headHtml(t) + ' ＝ <b>' + esc(t.ja) + '</b></p>', function () {
            if (n === 0) return q(1, { t: t, ok: ok });
            var both = res.ok && ok;
            finish(both ? 'ふたりは ともだちに なった！ 図鑑にも のこるよ。' : 'ちがい、もうすこしで つかめそう。また会おうね。', both ? [A, B2] : [w]);
          }, ok ? 900 : 0);
        });
      }
    }

    /* ✏ おねがい：その子の例文の穴埋め。正解したら、その子の声で例文を読む */
    function ask() {
      var cl = clozeSet(w), ri = cl.list.indexOf(cl.right);
      put('<div class="evt-sc">' + evStage([w]) + '<p class="evt-eye">✏ ' + T.pls + '</p><p class="evt-sub">ぼくの文、いっしょに作って</p>' +
        '<div class="q-card cloze evt-card"><div class="q-ex">' + exHtml(w.ex[0], '<span class="blank">？</span>') + '</div><small class="q-exja">' + esc(w.ex[1]) + '</small></div>' +
        choiceHtml(cl.list.map(esc), 'es') + '<div class="evt-after"></div></div>');
      wire(ri, function (ok) {
        var bl = $('.blank', box); if (bl) { bl.textContent = cl.right; bl.classList.add('filled'); }
        V.answer(w.id, ok, 'cloze');
        if (ok) Speech.say(cl.right);   /* その子の声で。文は自動で読まない（精度が低い）ので、その語だけ */
        after(ok ? '<p class="evt-line">ありがとう！ ぼくの声で 読むね ' + sayBtn(cl.right, 'inl') + '</p>' : '<p class="evt-line">正解は <b>' + esc(cl.right) + '</b> ' + sayBtn(cl.right, 'inl') + '</p>',
          function () { finish(ok ? 'ぼくの文が できた。ありがとう！' : 'いっしょに 読めて うれしかった。'); }, 0);
      });
    }
    ({ anniv: anniv, intro: intro, ask: ask })[k]();
  }

  /* =========================================================
   * つなぎこみ
   * ========================================================= */
  function bind() {
    if (window.VOCAB_DECK_MISSING) {
      document.getElementById('app').innerHTML = '<div class="interlude"><p class="big-t">📗 デッキが見つからない</p><p>「' + esc(window.VOCAB_DECK_MISSING) + '」は、この端末にまだ読み込まれていません。<br>アプリの「📚 デッキ」から読み込んでください。</p>' + (PLAZA ? '<a class="next" href="plaza.html">サンプルのデッキへ</a>' : '<a class="next" href="index.html">コース一覧へ</a>') + '</div>';
      return;
    }
    document.title = D.brand + '｜' + D.title;
    document.documentElement.dataset.skin = D.skin || 'espana';
    $$('[data-min]').forEach(function (b) { b.addEventListener('click', function () { startMin(+b.dataset.min); }); });
    $$('.mood button').forEach(function (b) { b.addEventListener('click', function () { S.settings.mood = b.dataset.mood; V.save(); renderHome(); if (window.Snd) Snd.tap(); }); });
    $('#alacarte').addEventListener('click', function (e) {
      var t = e.target.closest('.tile'); if (!t || t.disabled) return;
      var id = t.dataset.block;
      if (id === 'dex') return go('dex');
      if (id === 'more') return openDecks();
      if (id === 'conj') return go('conj');
      if (id === 'play') return openPlay();
      var b = id === 'care' ? { type: 'care', n: 8 } : id === 'exfill' ? { type: 'exfill', n: 6 } : { type: id, n: id === 'meet' ? 3 : id === 'face' ? 10 : id === 'wild' ? chunkSize() : 6 };
      start([Object.assign({}, b)], '', b);
    });
    $('#quit').addEventListener('click', function () { if (window.speechSynthesis) speechSynthesis.cancel(); finish(); });
    $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.go); }); });
    $('#dMore').addEventListener('click', function () { if (ses && ses.bingo) return startBingo(true, null, ses.hard); if (ses && ses.push) return startPush(0, ses.hard); if (ses && ses.twin) return startTwin(); if (ses && ses.pair) return startPair(S.pairLen || 15); if (againOk()) return startAgain(); if (minOk()) return startMin(ses.min); if (wildAll().length) start([{ type: 'wild', n: chunkSize() }], 'ひと区切り'); else start(makePlan(5), '5分'); });
    $('#hRange').addEventListener('click', openRange);
    $('#hRoad').addEventListener('click', openRoad);
    $('#hBoss').addEventListener('click', function () { if (TIP) return spotOn(TIP.el(), TIP.lb); var b = todaysBoss(); if (b && !b.won) startBoss(); else if (b && !b.rageWon) startBoss(true); });
    $('#hDeck').addEventListener('click', function () { openDecks(); });
    try { var fx = sessionStorage.getItem('vocab.fixed'); if (fx) { sessionStorage.removeItem('vocab.fixed'); openDecks(esc(fx)); } } catch (e) { /* 保存領域が使えない */ }
    $('#hMorningGo').addEventListener('click', startMorning);
    $('#hMorningLater').addEventListener('click', function () { if (S.nite) S.nite.seen = null; V.save(); renderMorning(); });
    $('#dNite').addEventListener('click', function () { openNite(niteIds); });
    $('#deckFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      dkMsg('読み込み中…（' + Math.round(f.size / 1024) + 'KB）');
      var rd = new FileReader();
      rd.onload = function () { importDeck(String(rd.result)); };
      rd.onerror = function () { dkMsg('✖ ファイルを読めませんでした'); };
      rd.readAsText(f, 'utf-8');
      e.target.value = '';
    });
    $('#hWant').addEventListener('click', function () { var wl = wantsList(); if (wl.length) start([{ type: 'learn', verb: wl[0].w.id, tense: wl[0].t }]); });
    $('#plaza').addEventListener('click', function (e) {
      if (e.target.closest('.p-dome')) return openDomes();
      if (e.target.closest('.evt-bub')) { var t = evtToday(); if (t) startEvent(t); return; }
      if (e.target.closest('.pet-more')) { var pid = PET && PET.id; petClose(); if (pid) openSheet(pid); return; }
      if (e.target.closest('.pet-q')) return petReveal();
      if (e.target.closest('.pet-bub')) return;
      var m = e.target.closest('.p-bud, .p-fl');
      if (m && petOk(m.dataset.id)) return petStart(m);   /* 相棒・卒業の子：🤚 なでなで */
      petClose();
      if (m) openSheet(m.dataset.id);
    });
    $('#bngQuit').addEventListener('click', function () { bngEnd(); });
    $('#pshQuit').addEventListener('click', function () { pshEnd(); });
    $('#pairQuit').addEventListener('click', function () { pairEnd(); });
    if ($('#twin')) {
      $('#twQuit').addEventListener('click', twinEnd);
      $('#dTwin').addEventListener('click', startTwin);
      /* 指を置いた瞬間に反応する（つないで！と同じ）。click はキーボードで押したときだけ */
      var twPtr = 0;
      $('#twSides').addEventListener('pointerdown', function (e) { var b = e.target.closest('.tw-side'); if (!b || e.button > 0) return; twPtr = Date.now(); twinTap(+b.dataset.i); });
      $('#twSides').addEventListener('click', function (e) { var b = e.target.closest('.tw-side'); if (b && Date.now() - twPtr > 1000) twinTap(+b.dataset.i); });
    }
    /* 🔗 つないで：指を置いた瞬間（pointerdown）に反応する（離したときの click だと遅く感じて、誤タップのもとになる）。
     *  click は、読み上げ（iPhone は指を離したときしか読ませない）と、キーボードで押したときだけ */
    var pairPtr = 0;
    $('#pairBoard').addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      var b = e.target.closest('button.pair-t'); if (!b) return;
      pairPtr = Date.now(); pairTap(b.dataset.side, +b.dataset.i);
    });
    $('#pairBoard').addEventListener('click', function (e) {
      if (!PAIR) return;
      var b = e.target.closest('button.pair-t');
      if (b && Date.now() - pairPtr > 1000) pairTap(b.dataset.side, +b.dataset.i);
      if (PAIR && PAIR.sayW) { Speech.say(V.head(PAIR.sayW)); PAIR.sayW = null; }   /* つないだカードは押せなくなっているので、指を離した先が盤のどこでも読む */
    });
    $('#pshHand').addEventListener('click', function (e) { var b = e.target.closest('.psh-ally'); if (b && !b.classList.contains('gone')) pshTap(+b.dataset.i); });
    window.addEventListener('resize', function () { if (PSH) { pshMeasure(); pshPlace(); } });
    $('#bngBoard').addEventListener('click', function (e) { var c = e.target.closest('.bng-cell'); if (c) bngTap(+c.dataset.i); });
    $('#xBody').addEventListener('click', function (e) {
      var m = e.target.closest('.mini'); if (m) return openSheet(m.dataset.id);
      var c = e.target.closest('[data-cj]'); if (c) openCjSheet(c.dataset.cj);
    });
    $$('.x-tabs button').forEach(function (b) { b.addEventListener('click', function () { dexTab = b.dataset.tab; renderDex(); }); });
    $('#xBody').addEventListener('click', function (e) { if (e.target.closest('#mkAll')) openMarks(); });
    $('#cjList').addEventListener('click', function (e) { var u = e.target.closest('.cunit'); if (u) { var b = { type: 'conj', unit: u.dataset.unit, n: 4 }; start([Object.assign({}, b)], '', b); } });
    $('#dCards').addEventListener('click', function (e) { var m = e.target.closest('.mini'); if (m) openSheet(m.dataset.id); });
    $('#hStk').addEventListener('click', openStreak);
    $('#sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet' || e.target.closest('.sh-close')) closeSheet(); });
    $('#tgSound').addEventListener('change', function (e) { S.settings.sound = e.target.checked; V.save(); });
    $('#tgSpeak').addEventListener('change', function (e) { S.settings.speak = e.target.checked; if (!S.settings.speak) Speech.stop(); V.save(); refreshSpeak(); });
    if ($('#voiceSelect')) $('#voiceSelect').addEventListener('change', function (e) { Speech.choose(e.target.value); refreshVoiceControls(); });
    if ($('#voicePreview')) $('#voicePreview').addEventListener('click', function () {
      Speech.say((D.lang || 'es') === 'en' ? 'Hello. Today is a beautiful day.' : 'Hola. Buenos días. Hoy vamos a aprender español.', false, true);
    });
    if ($('#tgQuiet')) $('#tgQuiet').addEventListener('change', function (e) {
      S.settings.quiet = e.target.checked; V.save();
      if (S.settings.quiet) Speech.stop();
      quietUi(); refreshSpeak();
    });
    $('#xReset').addEventListener('click', function () { if (confirm('このデッキの記録（図鑑・経験値）をすべて消します。よろしいですか？')) V.reset(); });
    if (!S.marks) newMarks(true);
    go('home');
  }
  /* 自動テスト用の入口。VUI.cur（活用の問題の正解）は askConj が書く。
   *  nite(ids)：おやすみ前を開く／morning(ids)：朝の3体を始める（記録がなければ、ゆうべ見たことにして）／hot(id, miss)：手ごわい子にする（?sandbox か ?debug のときだけ） */
  function someWords() { return Object.keys(S.cards).filter(function (id) { return V.word(id); }).slice(0, 3); }
  window.VUI = {
    go: go, start: start, makePlan: makePlan, chunks: chunks,
    nite: function (ids) { var l = (ids && ids.length ? ids : niteIds.length ? niteIds : someWords()).slice(0, 3); openNite(l); return l; },
    morning: function (ids) {
      if (!morningIds().length) {
        S.nite = S.nite || {};
        S.nite.seen = { day: 'test', t: Date.now() - 24 * 3600e3, ids: (ids && ids.length ? ids : someWords()).slice(0, 3), res: {} };
        V.save();
      }
      startMorning(); return morningIds();
    },
    /* ビンゴを始める（?debug のときは、集めた語が足りなくても遊べる）。VUI.cur ＝ { id, cell, dir, audio }：いま呼ばれている語の id と、正解のマスの番号 */
    bingo: function (ids) { startBingo(true, isDebug() && ids && ids.length >= 9 ? ids.map(function (id) { return V.word(id); }).filter(Boolean).slice(0, 9) : null); return !!BNG; },   /* ids：盤の語を指定（?debug のときだけ） */
    /* おしかえせ！を始める（?debug のときは、集めた語が足りなくても遊べる）。VUI.cur ＝ { id, push, ally：正しい味方の番号, dir }。
     *  VUI.pushP(p)：もやもやの位置を変える（?debug のときだけ。0＝クリアの線、1＝守る線） */
    push: function (stage, hard) { startPush(stage || 0, hard); return !!PSH; },
    bingoHard: function () { startBingo(true, null, true); return !!BNG; },
    rage: function () { startBoss(true); return true; },
    /* 🎓 卒業の場面だけを出す（?debug のときだけ）。ids の数で1人・合同が変わる。閉じたら VUI.bondDone が true */
    grads: function (ids) { if (!isDebug()) return false; window.VUI.bondDone = false; gradScene(function () { window.VUI.bondDone = true; }, ids || []); return true; },
    /* 💫 身に付いた瞬間を出す（?debug のときだけ）。kind：'meet' | 'back' | 'grad'。閉じたら VUI.bondDone が true */
    fx: function (el, kind, n) { if (!isDebug()) return; if (el) FX.burst(el, kind, n); else FX.rain(kind); },   /* ?debug：正解の花・星を飛ばす */
    bond: function (id, kind) { if (!isDebug()) return false; var w = V.word(id) || D.words[0]; window.VUI.bondDone = false; bondMoment({ w: w, kind: kind || 'meet', next: 1 }, function () { window.VUI.bondDone = true; }); return true; },
    pair: function (n) { if (!isDebug()) return false; startPair(n || 10); return !!PAIR; },   /* ?debug：🔗 つないで（足りない分は図鑑にない語で） */
    twin: function (ids) { if (!isDebug()) return false; startTwin(ids); return !!TWIN; },   /* ?debug：🎭 そっくりさん。ids＝[[a, b], …] */
    dome: function (k) { if (!isDebug() || !townOn()) return; domeLoad(Town.STAGES[k - 1].dome, function (im) { if (im) domeShow(k, im); }); },   /* ?debug：スノードームの「届いた！」（k＝段階 1〜8） */
    twinQ: function () { return TWIN && TWIN.cur != null && !TWIN.busy ? { side: TWIN.sides.indexOf(TWIN.cur), k: TWIN.k, n: TWIN.pairs.length } : null; },
    twinPairs: function () { return isDebug() ? twinPairs(20).map(function (p) { return p.a.id + '|' + p.b.id; }) : null; },
    pairAns: function () { return PAIR ? { L: PAIR.L.map(function (w) { return w && w.id; }), R: PAIR.R.map(function (w) { return w && w.id; }), done: PAIR.done } : null; },
    wildQ: function () { return isDebug() ? wildQueue() : null; },
    choices: function (id, key, n) { return isDebug() && V.word(id) ? others(V.word(id), n || 6, key || 'ja') : null; },   /* ?debug：はずれの選択肢 */
    cueQ: function (verbId, t) { if (!isDebug() || !V.word(verbId)) return false; go('play'); askConj({ w: V.word(verbId), t: t || 'pret', p: 0 }, 'cue', {}, function () {}); return true; },   /* ?debug：手がかりの問題を1問 */   /* ?debug：ひと区切りの並び（活用は半分まで） */
    nudge: function (k) { if (!isDebug()) return false; S.nudge = k === 'push' ? { bingo: 1 } : {}; S.bngN = 0; S.pshN = 0; return nudgeKind(); },   /* ?debug：おすすめの記録を消す */
    pushP: function (p) { if (!isDebug() || !PSH) return false; PSH.p = p; pshPlace(); return PSH.p; },
    /* ふれあいイベントを、条件を無視して始める（?debug のときだけ）。kind：'anniv' | 'intro' | 'ask' */
    event: function (kind, id) {
      if (!isDebug() || EV_KINDS.indexOf(kind) < 0) return false;
      var ids = Object.keys(S.cards).filter(function (x) { return V.word(x); }), p = '';
      id = id && V.card(id) ? id : kind === 'ask' ? ids.filter(function (x) { return hasCloze(V.word(x)); })[0] : ids[0];
      if (!id) return false;
      if (kind === 'intro') {
        var m = V.mixOf(id).filter(function (x) { return V.card(x.id) && x.ja !== V.word(id).ja; })[0];
        if (!m) { var q = ids.filter(function (x) { return x !== id && V.word(x).ja !== V.word(id).ja && !sameSpell(V.word(x), V.word(id)); })[0]; if (!q) return false; V.mixed(id, q); m = V.word(q); }
        p = m.id;
      }
      startEvent({ k: kind, id: id, p: p, m: 0 });
      return { k: kind, id: id, p: p };
    },
    /* 連続記録（?debug のときだけ）。日付の列 ['2026-11-05', …] を入れるとホームをそれで描き直す（保存はしない）。省くと、いまの計算結果を返す。2つめの引数で「今日」も差しかえられる */
    streak: function (dates, todayStr, exps) {
      if (!isDebug()) return false;
      if (dates) { V.streakOverride(dates, todayStr, exps); if (!$('#home').hidden) renderHome(); }
      return V.streak();
    },
    /* 「文で使う」を始める（?debug のときだけ）。ids を省くと自動で選ぶ（集めた語がなければ、例文のある語を仮に使う）。VUI.cur ＝ { id, type:'exspell'|'cloze', right } */
    exfill: function (ids) {
      if (!isDebug()) return false;
      var l = ids && ids.length ? ids.filter(function (id) { return V.word(id) && hasCloze(V.word(id)); }) : exCands();
      if (!l.length) l = D.words.filter(hasCloze).slice(0, 6).map(function (w) { return w.id; });
      start([{ type: 'exfill', n: 6, ids: l }]); return l.slice(0, 6);
    },
    hot: function (id, miss) { if (!/[?&](sandbox|debug)\b/.test(location.search)) return false; var ok = V.debugHot(id, miss); if (ok && !$('#home').hidden) renderHome(); return ok; }
  };
  bind();
})();
