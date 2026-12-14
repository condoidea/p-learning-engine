/* ¡TRACA! — 画面。?sandbox＝別の保存先（本物の記録に触れない） */
(function () {
  'use strict';
  var D = window.TRACA, KEY = 'traca' + (/[?&](sandbox|e2e)\b/.test(location.search) ? '.sandbox' : '') + '.v1';
  var off = 0;   /* 動作確認用：日付を進める */
  var C = TracaCore(D, {
    load: function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } },
    save: function (s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 容量不足 */ } }
  }, function () { return Date.now() + off; });
  var S = C.S, DICT = {}, R = null;   /* R＝いまの回 */
  ES_WORDS.words.forEach(function (e) { if (e.pos !== 'bad') [e.w].concat(e.f).forEach(function (f) { if (!DICT[f.toLowerCase()]) DICT[f.toLowerCase()] = e; }); });

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // 遷移前からの押しっぱなしと連打を除外。キーボード・支援技術の click は通す。
  var readyAt = 0, pressed = null;
  function guard() { readyAt = performance.now() + 320; pressed = null; }
  document.addEventListener('pointerdown', function (e) {
    pressed = performance.now() >= readyAt ? e.target.closest('button') : null;
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#app button');
    if (b && e.detail && (performance.now() < readyAt || (window.PointerEvent && pressed !== b))) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
    pressed = null;
  }, true);
  function show(id) {
    if (document.body.className && !document.body.classList.contains('at-' + id)) guard();
    $('actions').replaceChildren();
    $(id).scrollTop = 0;
    ['home', 'learn', 'voice', 'play', 'note', 'done', 'book', 'ride', 'lesson', 'rev'].forEach(function (s) { $(s).hidden = s !== id; });
    document.body.className = 'at-' + id; $('pop').hidden = true; window.scrollTo(0, 0);
  }
  function col(p) { return C.PB[p].col; }

  /* 文の語は、タップで意味が出る（4級以上は点線） */
  function words(t) {
    return t.split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)/).map(function (p, i) {
      var e = i % 2 && ES_WORDS.names.indexOf(p) < 0 && DICT[p.toLowerCase()];
      return e ? '<span class="w' + (e.lv === 3 || e.lv === 4 ? ' dot' : '') + '" data-w="' + esc(p.toLowerCase()) + '">' + esc(p) + '</span>' : esc(p);
    }).join('');
  }
  /* ================= ホーム：課の目次 ================= */
  function ago(d) { if (!d) return ''; var k = C.today() - d; return k <= 0 ? '今日' : k === 1 ? '昨日' : k + '日前'; }
  function home() {
    Sky.clear();
    Voice.stop(); Ride.stop(); R = null; show('home');
    var full = Object.keys(S.done), due = C.due().length;
    $('home').innerHTML = '<div id="garden">' + full.slice(-40).map(function (s, i) {
      var ps = C.petals(s), x = 6 + (i * 37 + 11) % 88, y = 4 + (i * 53 + 7) % 56;
      return '<i style="left:' + x + '%;top:' + y + '%;--a:' + col(ps[0]) + ';--b:' + col(ps[ps.length - 1]) + ';--z:' + (Sky.RARE.indexOf(S.done[s]) >= 0 ? 1.5 : 1) + '"></i>'; }).join('') +
      '<h1>¡TRACA!</h1></div>' +
      '<div class="pair top"><button class="sub" id="toRev">復習<small>' + (due ? '時期が来た文 ' + due : C.learned().length ? 'まぜて・苦手から' : '学習した文から') + '</small></button><button class="sub" id="toRide">移動中<small>聞き流す</small></button></div>' +
      '<h2>課をえらぶ</h2><div class="toc">' + D.LESSONS.slice().reverse().map(function (L) {
        if (!L.ready) return '<button disabled><b>' + L.n + '</b><span>' + esc(L.title) + '<small>準備中</small></span></button>';
        var k = C.known(L.n), a = ago(C.last(L.n));
        return '<button data-n="' + L.n + '"><b>' + L.n + '</b><span>' + esc(L.title) + '<small>' + (a ? '前回 ' + a : 'まだ') + '</small></span><em>覚えた ' + k + '<i>／' + L.core.length + '</i></em></button>'; }).join('') + '</div>' +
      '<footer><button id="toBook">私の夜空</button><button id="motion" aria-pressed="' + !!S.set.calm + '">花火：' + (S.set.calm ? '控えめ' : '通常') + '</button><button id="snd" aria-label="' + (S.set.snd ? '音あり' : '音なし') + '">' + (S.set.snd ? '🔊' : '🔇') + '</button></footer>';
    $('toRev').onclick = function () { Snd.tap(); rev(); }; $('toRide').onclick = function () { ride(); }; $('toBook').onclick = book;
    each('home', '.toc [data-n]', function (b) { b.onclick = function () { Snd.tap(); lesson(+b.dataset.n); }; });
    $('motion').onclick = function () {
      S.set.calm = !S.set.calm; C.save();
      this.textContent = S.set.calm ? '花火：控えめ' : '花火：通常';
      this.setAttribute('aria-pressed', String(S.set.calm));
    };
    $('snd').onclick = function () { S.set.snd = S.set.snd ? 0 : 1; C.save(); home(); if (S.set.snd) Snd.next(); };
  }
  function each(id, sel, fn) { Array.prototype.forEach.call($(id).querySelectorAll(sel), fn); }

  /* 練習の1回分。back＝やめたとき・終わったときにもどる画面 */
  function fresh(back) {
    R = { steps: [], n: 0, total: 0, combo: 0, best: 0, pops: 0, sents: [], known: 0, tk: 0, shot: 0, back: back };
  }
  function leave() { if (R && R.back) R.back(); else home(); }

  /* ================= 課のページ：セットと練習法を自分で選ぶ =================
   *  通して学習＝覚える → シャドウイング → ディクテーション（5語＋確認用の文）→ 訳だけ見て続けて置く。1つだけの練習もできる */
  var PICK = {};
  function lesson(n) {
    Voice.stop(); Ride.stop(); Sky.clear(); R = null; show('lesson');
    var L = D.LESSONS[n - 1], sets = L.sets.map(function (x) { return { name: x.name, ids: x.ids }; });
    sets.push({ name: 'この課を全部', sub: L.core.length + '文', ids: L.core }, { name: '確認用の文', sub: '別の文で8文', ids: C.extra(L.core, 8), extra: 1 });
    if (PICK[n] == null) PICK[n] = Math.max(0, L.sets.map(function (x) { return x.ids.some(function (s) { return !S.sn[s]; }); }).indexOf(true));
    $('lesson').innerHTML = bar('第' + n + '課　' + L.title) + '<div class="scroll"><div class="sets">' + sets.map(function (x, i) {
      var k = x.ids.filter(function (s) { return S.sn[s] && S.sn[s].lv === 2; }).length, m = x.ids.some(function (s) { return S.sn[s]; });
      return '<button data-i="' + i + '">' + esc(x.name) + '<small>' + (x.sub || (k ? '覚えた ' + k + '／' + x.ids.length : m ? '練習中' : x.ids.length + '文')) + '</small></button>'; }).join('') + '</div></div>' +
      '<button class="go" data-w="all">▶　通して学習</button>' +
      '<div class="ways"><button class="sub" data-w="learn">聞く</button><button class="sub" data-w="voice">シャドウイング</button><button class="sub" data-w="ear">ディクテーション</button><button class="sub" data-w="full">訳から</button></div>' +
      '<div class="foot links"><button class="quiet" id="lRide">移動中で聞く</button><button class="quiet" id="lMemo">文法メモ</button></div>';
    $('lesson').querySelector('.x').onclick = home;
    function face() {
      var x = sets[PICK[n]];
      each('lesson', '.sets button', function (b) { b.setAttribute('aria-pressed', String(+b.dataset.i === PICK[n])); });
      /* 確認用の文は、先に文を見せない：ディクテーションだけ */
      each('lesson', '[data-w]', function (b) { b.disabled = (!S.set.snd && /voice|ear/.test(b.dataset.w)) || (!!x.extra && b.dataset.w !== 'ear'); });
    }
    each('lesson', '.sets button', function (b) { b.onclick = function () { PICK[n] = +b.dataset.i; Snd.tap(); face(); }; });
    each('lesson', '[data-w]', function (b) {
      b.onclick = function () {
        var x = sets[PICK[n]], w = b.dataset.w;
        Snd.next(); fresh(function () { lesson(n); }); R.set = x; R.n0 = n; R.free = w !== 'all'; C.visit(n);
        R.more = w === 'all' && S.set.snd ? C.extra(x.ids, 3) : [];
        Voice.preload(x.ids.concat(R.more));
        ({ all: learn, learn: learn, voice: voice, ear: toCards, full: burst })[w]();
      };
    });
    $('lRide').onclick = function () { ride({ from: 'lesson', n: n }, function () { lesson(n); }); };
    $('lMemo').onclick = function () { memo(n); };
    face();
  }

  /* ================= 復習：課をまたいで、まぜて／苦手から ================= */
  function rev() {
    Voice.stop(); Ride.stop(); Sky.clear(); R = null; show('rev');
    var o = S.set.rev = S.set.rev || { mode: 'mix', n: 0 }, ls = D.LESSONS.filter(function (L) { return L.ready && C.learned(L.n).length; });
    if (!ls.some(function (L) { return L.n === o.n; })) o.n = 0;
    var p = C.review(o.mode, o.n), ex = S.set.snd ? p.extra : [];
    $('rev').innerHTML = bar('復習') + '<div class="seg two" id="vMode"><button data-m="mix">まぜて</button><button data-m="weak">苦手優先</button></div>' +
      '<label class="sel"><span>範囲</span><select id="vL"><option value="0">全部の課</option>' + ls.map(function (L) { return '<option value="' + L.n + '">第' + L.n + '課　' + esc(L.title) + '</option>'; }).join('') + '</select></label>' +
      '<div class="sum">' + (p.ids.length ? '<p><b>' + p.ids.length + '</b>文を、訳から</p><small>' + (o.mode === 'weak' ? 'まちがえた文と、まちがえた文法の文から' : p.due ? '復習の時期の文 ' + p.due + (p.due < p.ids.length ? '・間のあいた文 ' + (p.ids.length - p.due) : '') : '時期の来た文はまだないので、間のあいた文から') + '</small>' +
        (ex.length ? '<p><b>' + ex.length + '</b>文を、ディクテーション</p><small>同じ文法の、確認用の文</small>' : '') : '<p>まだありません</p><small>課で学習した文が、ここに出ます</small>') + '</div>' +
      '<button class="go" id="vStart"' + (p.ids.length ? '' : ' disabled') + '>▶　始める</button>';
    $('rev').querySelector('.x').onclick = home;
    each('rev', '#vMode button', function (b) { b.className = b.dataset.m === o.mode ? 'on' : ''; b.onclick = function () { o.mode = b.dataset.m; C.save(); Snd.tap(); rev(); }; });
    $('vL').value = String(o.n); $('vL').onchange = function () { o.n = +this.value; C.save(); rev(); };
    $('vStart').onclick = function () {
      Snd.next(); fresh(rev); R.rev = 1; Voice.preload(p.ids.concat(ex));
      run(p.ids.map(function (s) { return C.isCore(s) ? { s: s, full: 1, test: 1 } : { s: s, full: 1, extra: 1 }; }).concat(ex.map(function (s) { return { s: s, ear: 1, extra: 1 }; })), finish);
    };
  }
  /* カードの並びを1つ流す */
  function run(steps, then) { R.steps = steps; R.then = then; R.total = steps.length; R.n = 0; rope(); step(); }
  function rope() { $('rope').innerHTML = Array.apply(null, Array(R.total)).map(function () { return '<i></i>'; }).join(''); combo(); }
  function step() { var s = R.steps.shift(); if (s) place(s); else R.then(); }
  function combo() { var e = $('combo'); e.textContent = R.combo > 1 ? R.combo : ''; e.className = R.combo > 1 ? 'on' : ''; if (R.combo > 1) e.animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' }); }
  function fuse() { var i = $('rope').children[R.n++]; if (i) i.className = 'out'; }
  function skyY() { var a = $('air').getBoundingClientRect(); return Math.max(47, a.top + a.height * 0.42); }
  function launch(x0, y0, cols, size, shape, y) {
    R.shot = performance.now(); R.pops++;
    Sky.shoot({ x0: x0, y0: y0, x: innerWidth * (0.28 + Math.random() * 0.44), y: y || skyY(), cols: cols.concat('#fff3c4'), size: size, shape: shape || pick(Sky.SOLO) });
  }
  function cols(sid) { return C.petals(sid).map(col); }
  function bar(t) { return '<header class="bar"><button class="x" aria-label="やめる">✕</button><b class="nt">' + esc(t) + '</b></header>'; }
  function slam(t, sub) {
    var e = $('slam'); e.innerHTML = '<b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    e.getAnimations().forEach(function (a) { a.cancel(); });
    e.animate([{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 1, transform: 'scale(1.05)', offset: 0.78 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 1150, easing: 'ease-out' });
  }

  /* ---------- 1. 覚える：5文を好きなだけ聞く。語をタップすると意味。自分で次へ ---------- */
  function learn() {
    var ids = R.set.ids, run = R, my = ++R.tk, hide = false, on = 0;
    C.met(ids);
    show('learn');
    $('learn').innerHTML = bar(R.set.name) + '<div class="seg two"><button id="lAll">▶ 続けて聞く</button><button id="lJa">訳をかくす</button></div>' +
      '<div class="scroll">' + ids.map(function (id) { var e = D.SENT[id];
        return '<div class="ex" data-s="' + id + '" style="--c:' + col(C.petals(id)[0]) + '"><button class="sp" aria-label="聞く">🔊</button><div><p lang="es">' + words(e.es) + '</p><small>' + esc(e.ja) + '</small></div><button class="mm" aria-label="文法メモ">?</button></div>'; }).join('') + '</div>' +
      '<div class="foot"><button class="cta" id="lGo">シャドウイング</button><button class="sub" id="lSkip">ディクテーション</button></div>';
    function mark(id) { each('learn', '.ex', function (e) { e.classList.toggle('on', e.dataset.s === id); if (e.dataset.s === id && on) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); }
    function stop() { on++; Voice.stop(); mark(''); $('lAll').textContent = '▶ 続けて聞く'; $('lAll').className = ''; }
    function live(k) { return R === run && R.tk === my && on === k && !$('learn').hidden; }
    each('learn', '.ex', function (e) {
      var id = e.dataset.s;
      e.querySelector('.sp').onclick = function () { stop(); var k = on; mark(id); Voice.play(id).then(function () { if (live(k)) mark(''); }); };
      e.querySelector('.mm').onclick = function () { stop(); Snd.tap(); note(C.petals(id)[0]); };
    });
    $('lAll').onclick = function () {
      if (this.className) return stop();
      stop(); var k = on; this.className = 'on'; this.textContent = '❚❚ 止める';
      (function go(i) {
        if (!live(k)) return;
        if (i >= ids.length) return stop();
        mark(ids[i]); Voice.play(ids[i]).then(function () { return wait(800); }).then(function () { go(i + 1); });
      })(0);
    };
    $('lJa').onclick = function () { hide = !hide; $('learn').classList.toggle('noja', hide); this.textContent = hide ? '訳を出す' : '訳をかくす'; this.className = hide ? 'on' : ''; };
    $('learn').classList.remove('noja');
    $('learn').querySelector('.x').onclick = leave;
    $('lGo').onclick = function () { stop(); Snd.next(); voice(); };
    $('lSkip').onclick = function () { stop(); Snd.next(); toCards(); };
    if (!S.set.snd) { $('lAll').disabled = $('lGo').disabled = true; }
  }

  /* ---------- 2. シャドウイング：文と文の間を少しだけ空けて流す。手は使わない ---------- */
  var GAPS = [0.5, 1, 1.5];
  function voice() {
    var ids = R.set.ids, run = R, my = ++R.tk, i = 0, k = 0, playing = false, laps = 0;
    C.met(ids);
    if (GAPS.indexOf(S.set.gap) < 0) S.set.gap = 1;
    if (S.set.text == null) S.set.text = 1;
    show('voice');
    $('voice').innerHTML = bar('シャドウイング') + '<div class="line"><p class="cue" id="vCue" role="status"></p><p lang="es" id="vEs"></p><p id="vJa"></p></div>' +
      '<div class="dotsline" id="vDots">' + ids.map(function (id) { return '<i style="--c:' + col(C.petals(id)[0]) + '"></i>'; }).join('') + '</div>' +
      '<div class="rb"><button id="vBack"><b>↺</b>いまの文</button><button id="vPlay" class="pl"></button><button id="vText"></button></div>' +
      '<div class="gap"><span>文間</span><div class="seg" id="vGap">' + GAPS.map(function (g) { return '<button data-g="' + g + '">' + g + '秒</button>'; }).join('') + '</div></div>' +
      '<div class="foot"><button class="cta" id="vGo">ディクテーションへ</button></div>';
    function live(x) { return R === run && R.tk === my && k === x; }
    function face() {
      $('vPlay').innerHTML = '<b>' + (playing ? '❚❚' : '▶') + '</b>' + (playing ? '一時停止' : '再生');
      $('vText').innerHTML = '<b>Aa</b>' + (S.set.text ? '文字なし' : '文字あり');
      each('voice', '#vGap button', function (b) { b.className = +b.dataset.g === S.set.gap ? 'on' : ''; });
      each('voice', '#vDots i', function (d, n) { d.className = n === i ? 'now' : n < i ? 'in' : ''; });
      var e = D.SENT[ids[i]]; $('vEs').innerHTML = words(e.es); $('vJa').textContent = e.ja; $('vEs').style.visibility = $('vJa').style.visibility = S.set.text ? '' : 'hidden';
      $('vCue').textContent = laps ? laps + '周' : '';
    }
    function halt() { k++; playing = false; Voice.stop(); face(); }
    /* 止めるまで、セットをくり返し流す。文が終わるごとに1発（声と重ならないよう、音は鳴らさない） */
    function one(x) {
      if (!live(x)) return;
      face();
      Voice.play(ids[i]).then(function (ok) {
        if (!live(x)) return;
        if (!ok) return halt();
        var b = $('vPlay').getBoundingClientRect();
        R.pops++; Sky.shoot({ quick: true, x0: b.left + b.width / 2, y0: b.top, x: innerWidth * (0.2 + Math.random() * 0.6), y: innerHeight * (0.14 + Math.random() * 0.08), cols: cols(ids[i]).concat('#fff3c4'), size: 0.9, shape: pick(Sky.SOLO) });
        i++; if (i >= ids.length) { i = 0; laps++; }
        wait(S.set.gap * 1000).then(function () { one(x); });
      });
    }
    function go() { k++; playing = true; one(k); }
    $('vPlay').onclick = function () { if (playing) halt(); else go(); };
    $('vBack').onclick = function () { Voice.stop(); go(); };
    $('vText').onclick = function () { S.set.text = S.set.text ? 0 : 1; C.save(); face(); };
    each('voice', '#vGap button', function (b) { b.onclick = function () { S.set.gap = +b.dataset.g; C.save(); face(); }; });
    $('voice').querySelector('.x').onclick = leave;
    $('vGo').onclick = function () { halt(); Snd.next(); toCards(); };
    face(); if (S.set.snd) wait(600).then(function () { if (live(0)) go(); });
  }

  /* ---------- 3. 聞いてカードを置く → 4. 訳だけ見て、続けて置く ---------- */
  function toCards() {
    run(shuffle(R.set.ids).map(function (s) { return { s: s, ear: S.set.snd ? 1 : 0, extra: R.set.extra }; }).concat((R.more || []).map(function (s) { return { s: s, ear: 1, extra: 1 }; })), R.free ? finish : burst);
  }
  function burst() {
      var my = ++R.tk, r = R, old = {};
      show('play'); $('ask').innerHTML = ''; $('ja').textContent = ''; $('es').innerHTML = ''; $('deck').innerHTML = '';
      R.set.ids.forEach(function (s) { old[s] = S.sn[s] && S.seen[s] !== C.today(); });   /* 今日まだ会っていない文なら、日をあけた復習として記憶に入れる */
      slam('¡TRACA!', '訳だけ見て、' + R.set.ids.length + '文を連発'); Snd.fever();
      wait(1000).then(function () { if (R === r && R.tk === my) run(shuffle(r.set.ids).map(function (s) { return { s: s, full: 1, fast: 1, test: old[s] }; }), finish); });
  }
  /*  s.ear＝音声を聞いて／s.full＝全部の語／s.test＝別の日の復習（記憶に入れる）／s.fast＝まちがえなければ止まらず次へ
   *  文の中の語を置く順だけがちがうときは、3回まではまちがいに数えない（語順を変えても正しい文があるため） */
  function place(s) {
    var run = R, my = ++R.tk, se = D.SENT[s.s], ch = se.build, set = C.cards(s.s, s.full), q = set.hide.slice(), miss = 0, order = 0, over = false, put = 0, cs = cols(s.s), errs = [], hue = Math.floor(Math.random() * 8);
    show('play'); if (s.fast) document.body.classList.add('fever');
    var late = performance.now() - R.shot < 900;
    $('play').style.setProperty('--c', cs[0]);
    $('ask').innerHTML = s.ear ? '<b>' + (s.extra && !S.va[s.s] ? '初めて聞く文' : 'ディクテーション') + '</b><button class="listen" id="again">🔊 もう一回</button>' : '<b>' + (s.again ? 'もう一度' : '訳から') + '</b>文になるように、順にタップ';
    if (s.ear) $('again').onclick = function () { Voice.play(s.s); };
    $('ja').textContent = se.ja;
    $('es').className = 'build' + (se.es.length > 80 ? ' long' : '');
    $('es').innerHTML = '<p>' + ch.map(function (c, i) { return '<span class="ck' + (q.indexOf(i) < 0 ? ' in' : '') + '"><span>' + words(c[0]) + '</span></span>'; }).join(' ') + '</p>';
    $('deck').className = 'cards' + (set.cards.length > 9 ? ' many' : '');
    $('deck').innerHTML = set.cards.map(function (c, i) { return '<button class="op" data-i="' + i + '" lang="es">' + esc(c.t) + '</button>'; }).join('');
    each('deck', '.op', function (b) {
      /* 指がふれた瞬間に反応する。キーボード・支援技術の操作は click で受ける */
      b.onpointerdown = function (e) { if (e.isPrimary !== false) tap(b); };
      b.onclick = function (e) { if (!e.detail) tap(b); };
    });
    cursor();
    if (s.ear) Voice.play(s.s, late ? 0.6 : 0.25); else if (!s.fast) Voice.stop();
    function slot(i) { return $('es').querySelectorAll('.ck')[i]; }
    function cursor() { each('es', '.now', function (c) { c.classList.remove('now'); }); if (q.length) slot(q[0]).classList.add('now'); }
    function tap(b) {
      if (over || R !== run || R.tk !== my || b.disabled) return;
      var c = set.cards[b.dataset.i];
      if (c.t !== C.bare(ch[q[0]][0])) {
        b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 160 });
        if (c.at >= 0) { Snd.half(); if (++order < 4) return hint('この文では、先に別の語が来ます'); }
        else { b.disabled = true; b.classList.add('ng'); }
        if (c.at < 0) errs.push('<span class="you">✕ ' + esc(c.t) + '</span> → <span class="it">○ ' + esc(C.bare(ch[q[0]][0])) + '</span><br>' + C.why(s.s, c.t));
        miss++; Snd.ng(); R.combo = 0; combo();
        return hint(c.at < 0 ? C.why(s.s, c.t) || '「' + esc(c.t) + '」は、この文には入りません' : 'この文では、先に別の語が来ます');
      }
      var r = b.getBoundingClientRect();
      b.disabled = true; b.classList.add('gone'); slot(q.shift()).classList.add('in');
      R.combo++; R.best = Math.max(R.best, R.combo); combo(); hint('');
      if (!q.length) return win(r);
      Snd.word(put++); R.pops++;
      Sky.shoot({ quick: true, x0: r.left + r.width / 2, y0: r.top, x: innerWidth * (0.1 + 0.8 * Math.random()), y: skyY() * (0.7 + Math.random() * 0.6), cols: [D.POINTS[(hue + put) % D.POINTS.length].col, '#fff3c4'], size: 0.34 + 0.02 * put, shape: put % 3 === 2 ? 'double' : 'ring' });
      cursor();
    }
    function hint(t) { $('actions').innerHTML = t ? '<p class="hint">' + t + '</p>' : ''; }
    function win(r) {
      over = true; cursor();
      var shape = Math.random() < 0.12 ? pick(Sky.RARE) : pick(Sky.SOLO), res = s.again ? {} : s.extra ? C.tried(s.s, !miss) || {} : C.built(s.s, !miss, { test: s.test, shape: shape });
      if (R.sents.indexOf(s.s) < 0) R.sents.push(s.s);
      if (!s.again) fuse();
      /* まちがえた文は、その回のうちにもう一度（正解するまで。3回まで） */
      if (miss && (s.full || s.extra) && (s.again || 0) < 2) R.steps.push({ s: s.s, full: s.full, ear: s.ear, extra: s.extra, again: (s.again || 0) + 1 });
      if (res.known) { R.known++; Snd.grand(); $('ask').innerHTML = '<b>覚えた！</b>日をあけても、組み立てられました'; } else Snd.ok(6);
      launch(r.left + r.width / 2, r.top, cs, res.known ? 1.7 : 1.25, shape);
      if (s.fast && !miss) return wait(520).then(function () { if (R === run && R.tk === my) step(); });
      /* 置けたら終わりではなく、ここで覚える：できた文を聞く。くり返し聞けて、自分で次へ */
      wait(360).then(function () {
        if (R !== run || R.tk !== my) return;
        $('deck').className = 'duo';
        $('deck').innerHTML = '<button class="op" id="rep"' + (S.set.snd ? '' : ' disabled') + '>🔊<small>もう一回</small></button><button class="op said" id="said">つぎへ</button>';
        if (errs.length) hint(errs[0]);   /* まちがえた語は、文ができたあとにもう一度、正しい語と理由を見せる */
        else $('actions').innerHTML = '<button class="quiet" id="mem">文法メモ</button>';
        guard();
        if ($('mem')) $('mem').onclick = function () { Snd.tap(); Voice.stop(); note(C.petals(s.s)[0]); };
        $('rep').onclick = function () { Voice.play(s.s); };
        $('said').onclick = function () {
          if (R !== run || R.tk !== my) return;
          R.tk++; Voice.stop(); Snd.next(); step();
        };
        Voice.play(s.s, 0.35);
      });
    }
  }

  /* ---------- 文法メモ（見たいときだけ開く） ---------- */
  function table(n) {
    if (n.t3) return '<table class="t3">' + n.t3.map(function (r, i) { return '<tr>' + r.map(function (c, k) { return i && k ? '<td lang="es">' + c + '</td>' : '<th>' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>';
    return '<table><caption>' + n.t[0] + '</caption>' + n.t[1].map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';
  }
  function note(pid, back) {
    var p = C.PB[pid], was = document.body.className, from = ['learn', 'play', 'book'].filter(function (x) { return !$(x).hidden; })[0];
    $(from).hidden = true; $('note').hidden = false; document.body.className = 'at-note'; guard();
    $('note').style.setProperty('--c', p.col);
    $('note').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">' + esc(p.name) + '</b></header><div class="scroll"><div class="see">' +
      p.see.map(function (s) { var e = D.SENT[s]; return '<div class="ex"><button class="sp" data-s="' + s + '" aria-label="聞く">🔊</button><div><p lang="es">' + words(e.es) + '</p><small>' + esc(e.ja) + '</small></div></div>'; }).join('') +
      '</div><ul id="lines">' + p.note.map(function (n) { return typeof n === 'string' ? '<li>' + n + '</li>' : '<li class="tb">' + table(n) + '</li>'; }).join('') + '</ul></div><button class="cta" id="nn">もどる</button>';
    each('note', '.sp', function (b) { b.onclick = function () { Voice.play(b.dataset.s); }; });
    $('nn').onclick = $('note').querySelector('.x').onclick = function () {
      Snd.tap(); Voice.stop(); $('pop').hidden = true;
      if (back) return back();
      $('note').hidden = true; $(from).hidden = false; document.body.className = was; guard();
    };
  }
  function memo(n) {
    Snd.tap(); show('book');
    $('book').innerHTML = bar('第' + n + '課　文法メモ') + '<div class="pts">' + D.POINTS.filter(function (p) { return p.n === n; }).map(function (p) { return '<button class="pt" data-p="' + p.id + '" style="--c:' + p.col + '"><i></i><span>' + esc(p.name) + '</span></button>'; }).join('') + '</div>';
    $('book').querySelector('.x').onclick = function () { lesson(n); };
    each('book', '.pt', function (b) { b.onclick = function () { Snd.tap(); note(b.dataset.p, function () { memo(n); }); }; });
  }

  /* ---------- フィナーレ ---------- */
  function finish() {
    var r = R; R = null; document.body.classList.remove('fever');
    wait(500).then(function () {
      if (R || $('play').hidden) return;   /* 待つあいだに✕で戻った */
      show('done');
      $('done').innerHTML = '<h1>¡Qué traca!</h1><p class="big"><b>' + r.pops + '</b>発、打ち上げました</p>' +
        (r.best >= 5 ? '<p class="bst">最高 ' + r.best + ' 連続</p>' : '') +
        '<div class="ups">' + (r.known ? '<p style="--c:#ffd35c"><i></i>覚えた例文<small>＋' + r.known + '</small></p>' : '') + (r.set && !r.free ? '<p style="--c:#a1efc6"><i></i>「' + esc(r.set.name) + '」<small>明日から、復習に出ます</small></p>' : '') + '</div>' +
        '<button class="cta" id="hm">' + (r.rev ? 'もっと復習' : '第' + r.n0 + '課へもどる') + '</button><div class="pair"><button class="sub" id="rd">今日の文を聞く</button><button class="sub" id="mo">目次へ</button></div>';
      $('hm').onclick = function () { Snd.tap(); r.back(); }; $('mo').onclick = function () { Snd.tap(); home(); }; $('rd').onclick = function () { ride({ from: 'review', mode: 'today' }); };
      var show1 = r.sents.slice(0, 14);
      var big = pick(Sky.RARE);   /* 最後の4発は、同じ形でそろえる（仕掛け花火） */
      show1.forEach(function (s, i) {
        var solo = Math.max(0, show1.length - 4);
        var dl = i < solo ? i * 310 : solo * 310 + (solo ? 350 : 0) + (i - solo) * 125;
        Sky.shoot({ x: innerWidth * (0.14 + (i * 0.31) % 0.72), y: innerHeight * (0.1 + (i * 0.17) % 0.2), cols: C.petals(s).map(col).concat('#fff3c4'), size: i < show1.length - 4 ? 1 : 1.6, shape: i < solo ? S.done[s] || Sky.SOLO[i % Sky.SOLO.length] : big, delay: dl });
      });
    });
  }

  /* ================= 私の夜空 ================= */
  function book() {
    Snd.tap(); show('book');
    var ids = Object.keys(D.SENT).filter(function (s) { return S.lit[s]; }).reverse();
    $('book').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">私の夜空</b></header><div class="space"></div>' +
      (ids.length ? '<p class="cap">タップすると、音声といっしょに上がります。点は、その文の文法です。</p>' : '<p class="cap">打ち上げた例文が、ここに集まります。</p>') +
      ids.map(function (s) {
        var e = D.SENT[s], rare = Sky.RARE.indexOf(S.done[s]) >= 0;
        return '<button class="card" data-s="' + s + '"><span class="pet">' + C.petals(s).map(function (p) { return '<i class="' + (S.lit[s][p] ? 'on' : '') + '" style="--c:' + col(p) + '"></i>'; }).join('') + '</span><span class="tx"><b lang="es">' + esc(e.es) + '</b><small>' + esc(e.ja) + '</small></span>' + (rare ? '<em>' + { heart: '💖', star: '🌟', smile: '😄' }[S.done[s]] + '</em>' : '') + '</button>';
      }).join('');
    $('book').querySelector('.x').onclick = home;
    each('book', '.card', function (b) {
      b.onclick = function () {
        var s = b.dataset.s; Voice.play(s, 0.76);
        Sky.shoot({ x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: 130, y0: b.getBoundingClientRect().top, cols: Object.keys(S.lit[s]).map(col).concat('#fff3c4'), size: 1.2, shape: S.done[s] });
      };
    });
  }

  /* ================= 移動中：何が流れるかを見て、自分で再生する =================
   *  出どころは2つ（課から／復習）。切り替えても勝手には鳴らさない。前回の選び方を覚えておく */
  function ride(to, back) {
    Snd.tap(); Voice.stop();
    var o = S.set.ride = S.set.ride || { from: 'lesson', n: 0, what: 'core', mode: 'mix', rep: 2 }, ready = D.LESSONS.filter(function (L) { return L.ready; });
    if (to) Object.keys(to).forEach(function (k) { o[k] = to[k]; });
    if (!ready.some(function (L) { return L.n === o.n; })) o.n = ready.slice().sort(function (a, b) { return C.last(b.n) - C.last(a.n) || b.n - a.n; })[0].n;
    C.save(); show('ride'); back = back || home;
    var ids = C.playlist(o), cur = -1;
    function seg(id, list, on) { return '<div class="seg" id="' + id + '" style="grid-template-columns:repeat(' + list.length + ',1fr)">' + list.map(function (m) { return '<button data-m="' + m[0] + '"' + (m[0] === on ? ' class="on"' : '') + '>' + m[1] + '</button>'; }).join('') + '</div>'; }
    $('ride').innerHTML = bar('移動中') + seg('rFrom', [['lesson', '課から'], ['review', '復習']], o.from) +
      '<div class="opt">' + (o.from === 'lesson' ? '<select id="rL" aria-label="課">' + D.LESSONS.slice().reverse().map(function (L) { return '<option value="' + L.n + '"' + (L.ready ? '' : ' disabled') + '>第' + L.n + '課　' + esc(L.title) + (L.ready ? '' : '（準備中）') + '</option>'; }).join('') + '</select>' + seg('rWhat', [['core', '覚える文'], ['all', '全部の文']], o.what)
        : seg('rMode', [['mix', 'まぜて'], ['weak', '苦手'], ['today', '今日の文']], o.mode)) + '</div>' +
      '<p id="rSt" role="status"></p>' +
      '<div class="scroll" id="rList">' + ids.map(function (s, i) { var e = D.SENT[s]; return '<button class="rw" data-i="' + i + '"><span lang="es">' + esc(e.es) + '</span><small>' + esc(e.ja) + '</small></button>'; }).join('') + '</div>' +
      '<div class="pg"><i id="rP"></i></div>' +
      '<div class="rb"><button id="rBack"><b>↺</b>いまの文</button><button id="rPlay" class="pl"></button><button id="rNext"><b>⏭</b>次の文</button></div>' +
      '<div class="foot links"><button class="quiet" id="rSave"></button><button class="quiet" id="rRep">1文を' + o.rep + '回ずつ</button></div>';
    $('ride').querySelector('.x').onclick = function () { Ride.stop(); back(); };
    function set(k) { return function () { if (o[k] !== this.dataset.m) { o[k] = this.dataset.m; ride(null, back); } }; }
    each('ride', '#rFrom button', function (b) { b.onclick = set('from'); }); each('ride', '#rWhat button', function (b) { b.onclick = set('what'); }); each('ride', '#rMode button', function (b) { b.onclick = set('mode'); });
    if ($('rL')) { $('rL').value = String(o.n); $('rL').onchange = function () { o.n = +this.value; ride(null, back); }; }
    $('rRep').onclick = function () { o.rep = o.rep === 2 ? 1 : 2; ride(null, back); };
    var rows = $('rList').children, ctl = ['rBack', 'rPlay', 'rNext', 'rSave'].map($).concat([].slice.call(rows));
    function lock(v) { ctl.forEach(function (b) { b.disabled = v; }); }
    function saved() { $('rSave').textContent = S.save[ids[cur]] ? '★ 復習に出します' : '☆ あとで復習'; }
    function btn(on) { $('rPlay').innerHTML = '<b>' + (on ? '❚❚' : '▶') + '</b>' + (on ? '一時停止' : '再生'); }
    lock(true); btn(false); saved();
    if (!ids.length) { Ride.stop(); $('rSt').textContent = o.mode === 'today' ? '今日ふれた文は、まだありません。' : '課で学習した文が、ここに出ます。'; return; }
    $('rSt').textContent = ids.length + '文・音声を用意しています…';
    Ride.load(ids, o.rep, function (p) {
      if (p.i >= 0 && p.i !== cur) {
        if (rows[cur]) rows[cur].classList.remove('on');
        cur = p.i; rows[cur].classList.add('on'); saved();
        var l = $('rList'), a = rows[cur]; if (!p.paused || p.i) l.scrollTo({ top: a.offsetTop - (l.clientHeight - a.offsetHeight) / 2, behavior: 'smooth' });
      }
      btn(!p.paused); $('rP').style.transform = 'scaleX(' + p.p + ')';
    }).then(function (t) {
      if (!t) return;
      /* 1本は10分まで。入りきらない文は、一覧からも外す */
      while (rows.length > t.n) $('rList').lastChild.remove();
      lock(false); $('rSt').textContent = t.n + '文・約' + Math.max(1, Math.round(t.sec / 60)) + '分。くり返し流れます。';
    }, function () { if (!$('ride').hidden) $('rSt').textContent = '音声を読み込めませんでした。電波のある所で開き直してください。'; });
    $('rPlay').onclick = function () { Ride.toggle(); }; $('rBack').onclick = function () { Ride.jump(0); }; $('rNext').onclick = function () { Ride.jump(1); };
    each('ride', '.rw', function (b) { b.onclick = function () { Ride.to(+b.dataset.i); }; });
    $('rSave').onclick = function () {
      var s = ids[cur]; if (S.save[s]) delete S.save[s]; else S.save[s] = 1;
      C.save(); saved();
    };
  }

  /* ---------- 語の意味 ---------- */
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('.w'), pop = $('pop');
    if (!w) { pop.hidden = true; return; }
    var d = DICT[w.dataset.w]; pop.innerHTML = '<b lang="es">' + esc(d.w) + '</b>' + esc(d.ja); pop.hidden = false;
    var r = w.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width / 2 - pop.offsetWidth / 2)) + 'px'; pop.style.top = Math.max(8, r.top - pop.offsetHeight - 8) + 'px';
  });
  $('quit').onclick = function () { Snd.tap(); leave(); };
  $('stars').innerHTML = Array.apply(null, Array(46)).map(function (_, i) { return '<i style="left:' + (i * 61 % 100) + '%;top:' + (i * 37 % 72) + '%;opacity:' + (0.25 + (i * 7 % 10) / 16) + '"></i>'; }).join('');

  window.TR = { cards: function (steps) { fresh(home); R.rev = 1; run(steps, finish); }, C: C, home: home, lesson: lesson, rev: rev, ride: ride, get R() { return R; }, day: function (n) { off += n * 864e5; home(); }, reset: function () { localStorage.removeItem(KEY); location.reload(); } };
  home();
})();
