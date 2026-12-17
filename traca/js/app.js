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
    if (['learn', 'voice', 'ride'].indexOf(id) < 0) Ride.stop();
    ['learn', 'voice', 'ride'].forEach(function (s) { if (s !== id) $(s).replaceChildren(); });   /* 再生盤は、いま見えている1つだけ（id が重ならないように） */
    $('actions').replaceChildren(); $('pbar').replaceChildren();
    $(id).scrollTop = 0;
    ['home', 'learn', 'voice', 'play', 'note', 'done', 'book', 'ride', 'lesson', 'rev', 'sel', 'conf'].forEach(function (s) { $(s).hidden = s !== id; });
    $('tabs').hidden = ['home', 'rev', 'ride'].indexOf(id) < 0;
    each('tabs', 'button', function (b) { if (b.dataset.t === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    document.body.className = 'at-' + id; $('pop').hidden = true; window.scrollTo(0, 0);
  }
  function col(p) { return C.PB[p].col; }

  /* 文の語は、タップで意味が出る（4級以上は点線） */
  function words(t, sid) {
    var gl = sid && D.SENT[sid].gl || {};   /* この文だけの意味（つづりは同じでも別の語など） */
    return t.split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)/).map(function (p, i) {
      var e = i % 2 && ES_WORDS.names.indexOf(p) < 0 && DICT[p.toLowerCase()];
      return e ? '<span class="w' + (e.lv === 3 || e.lv === 4 ? ' dot' : '') + '" data-w="' + esc(p.toLowerCase()) + '"' + (gl[p.toLowerCase()] ? ' data-s="' + sid + '"' : '') + '>' + esc(p) + '</span>' : esc(p);
    }).join('');
  }
  /* ================= 課（ホーム）：1行ずつの目次。できている課だけを出し、10課ごとに切り替える ================= */
  var PAGE = null;
  function home() {
    Sky.clear(); Voice.stop(); R = null; show('home');
    var full = Object.keys(S.done), ls = D.LESSONS.filter(function (L) { return L.ready; }), last = ls.slice().sort(function (a, b) { return C.last(b.n) - C.last(a.n); })[0], pages = [], left = D.LESSONS.length - ls.length;
    if (!C.last(last.n)) last = null;
    ls.forEach(function (L) { var p = Math.ceil(L.n / 10); if (pages.indexOf(p) < 0) pages.push(p); });
    if (pages.indexOf(PAGE) < 0) PAGE = last ? Math.ceil(last.n / 10) : pages[0];
    $('home').innerHTML = '<div id="garden">' + full.slice(-40).map(function (s, i) {
      var ps = C.petals(s), x = 6 + (i * 37 + 11) % 88, y = 4 + (i * 53 + 7) % 56;
      return '<i style="left:' + x + '%;top:' + y + '%;--a:' + col(ps[0]) + ';--b:' + col(ps[ps.length - 1]) + ';--z:' + (Sky.RARE.indexOf(S.done[s]) >= 0 ? 1.5 : 1) + '"></i>'; }).join('') +
      '<h1>¡TRACA!</h1><button id="toConf" class="rnd" aria-label="設定">' + ICO.gear + '</button></div>' +
      (pages.length > 1 ? '<div class="seg" id="pg" style="grid-template-columns:repeat(' + pages.length + ',1fr)">' + pages.map(function (p) { return '<button data-p="' + p + '"' + (p === PAGE ? ' class="on"' : '') + '>' + (p * 10 - 9) + '〜' + p * 10 + '</button>'; }).join('') + '</div>' : '') +
      '<div class="rows">' + ls.filter(function (L) { return Math.ceil(L.n / 10) === PAGE; }).map(function (L) {
        return '<button data-n="' + L.n + '"' + (L === last ? ' class="last"' : '') + '><b>' + L.n + '</b><span>' + esc(L.title) + '</span>' + ring(C.part(L.n)) + '</button>'; }).join('') + '</div>' +
      (left ? '<p class="cap">ほかの' + left + '課は準備中です。</p>' : '');
    $('toConf').onclick = conf;
    if ($('pg')) each('home', '#pg button', function (b) { b.onclick = function () { PAGE = +b.dataset.p; Snd.tap(); home(); }; });
    each('home', '.rows button', function (b) { b.onclick = function () { Snd.tap(); lesson(+b.dataset.n); }; });
  }
  /* やった・やってない：課は輪（全部やると ✓）、セットは練習4つ分の丸。「覚えた」は別の日にできた文の数で、課の中だけ、1文でもあるときに出す */
  function known(k) { return k ? '<em class="kn">覚えた' + k + '</em>' : ''; }
  function ring(p) { return '<em class="rg' + (p >= 1 ? ' full' : '') + '" role="img" aria-label="' + (p >= 1 ? '練習は全部やった' : p ? '練習は' + Math.round(p * 100) + '％やった' : 'まだやっていない') + '" style="--p:' + p * 100 + '%"></em>'; }
  function pips(st) { return '<em class="pp" role="img" aria-label="やった練習：' + (WAYS.filter(function (w, i) { return st >> i & 1; }).map(function (w) { return w[1]; }).join('、') || 'なし') + '">' + WAYS.map(function (w, i) { return '<i' + (st >> i & 1 ? ' class="on"' : '') + '></i>'; }).join('') + '</em>'; }
  var ICO = {
    gear: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg>',
    play: '<svg viewBox="0 0 24 24" class="f"><path d="M7 4.5v15l13-7.5z"/></svg>', stop: '<svg viewBox="0 0 24 24" class="f"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" class="f"><path d="M18 5v14L8 12zM5.5 5h2.2v14H5.5z"/></svg>', next: '<svg viewBox="0 0 24 24" class="f"><path d="M6 5v14l10-7zM16.3 5h2.2v14h-2.2z"/></svg>'
  };
  each('tabs', 'button', function (b) { b.onclick = function () { Snd.tap(); ({ home: home, rev: rev, ride: ride })[b.dataset.t](); }; });

  /* ================= 設定 ================= */
  function conf() {
    Sky.clear(); Voice.stop(); show('conf');
    $('conf').innerHTML = bar('設定') + '<div class="rows set"><button id="snd"><span>音</span><em>' + (S.set.snd ? 'あり' : 'なし') + '</em></button><button id="motion"><span>花火</span><em>' + (S.set.calm ? '控えめ' : '通常') + '</em></button><button id="toBook"><span>私の夜空</span><em>' + Object.keys(S.lit).length + '発</em></button></div><div id="testSky"></div><button class="cta" id="tryFire">' + (S.set.snd ? '花火を試聴する' : '花火を見る（音なし）') + '</button>';
    $('conf').querySelector('.x').onclick = home;
    $('toBook').onclick = function () { Sky.clear(); book(); };
    $('tryFire').onclick = function () {
      var box = $('testSky').getBoundingClientRect();
      Sky.clear(); Sfx.unlock();
      Sky.shoot({ preview:true, x:innerWidth/2, y:box.top+box.height*.46, y0:box.bottom, shape:'willow', size:1.55, cols:['#ffca62','#fff4cd'] });
    };
    $('snd').onclick = function () { S.set.snd = S.set.snd ? 0 : 1; C.save(); conf(); };
    $('motion').onclick = function () { S.set.calm = !S.set.calm; C.save(); conf(); };
  }
  function each(id, sel, fn) { Array.prototype.forEach.call($(id).querySelectorAll(sel), fn); }

  /* 練習の1回分。back＝やめたとき・終わったときにもどる画面 */
  function fresh(back) {
    R = { steps: [], log: [], heat: 0, n: 0, total: 0, combo: 0, best: 0, pops: 0, sents: [], known: 0, tk: 0, shot: 0, back: back };
  }
  function leave() { if (R && R.back) R.back(); else home(); }

  /* ================= 課のページ：セットを選び、練習を選ぶ =================
   *  練習は1→4の順。終わるごとに「つぎ」が出るので、1から始めれば通して学習になる。色のついたボタン＝そのセットで、まだしていない最初の練習 */
  var PICK = {}, WAYS = [['learn', '聞く'], ['voice', 'シャドウイング'], ['ear', 'ディクテーション'], ['full', '訳から']];
  function wayNo(w) { return WAYS.map(function (a) { return a[0]; }).indexOf(w); }
  function lesson(n) {
    Voice.stop(); Sky.clear(); R = null; show('lesson');
    var L = D.LESSONS[n - 1], sets = L.sets.map(function (x) { return { name: x.name, ids: x.ids }; });
    if (sets.length > 1) sets.push({ name: 'まとめて全部', ids: L.core });
    if (PICK[n] == null) PICK[n] = Math.max(0, L.sets.map(function (x) { return x.ids.some(function (s) { return !S.sn[s]; }); }).indexOf(true));
    $('lesson').innerHTML = bar('第' + n + '課　' + L.title, '<button class="lnk" id="lMemo">文法メモ</button>') +
      '<div class="scroll">' + (L.intro ? '<button class="intro" id="lIntro"' + (S.set.snd ? '' : ' disabled') + '>' + ICO.play + '<span><b lang="es">' + esc(L.intro.es) + '</b><small>' + esc(L.intro.ja) + '</small></span></button>' : '') + '<div class="rows pick" role="radiogroup" aria-label="セット">' + sets.map(function (x, i) { return '<button role="radio" data-i="' + i + '"><i class="rd"></i><span>' + esc(x.name) + '</span>' + known(x.ids.filter(function (s) { return S.sn[s] && S.sn[s].lv === 2; }).length) + pips(C.did(n, i)) + '</button>'; }).join('') + '</div>' +
      '<p class="cap">4つの丸は、やった練習（左から 1〜4）。<br>「覚えた」は、別の日に訳から組めた文の数。</p></div>' +
      '<div class="ways">' + WAYS.map(function (w, i) { return '<button data-w="' + w[0] + '"><b>' + (i + 1) + '</b>' + w[1] + '</button>'; }).join('') + '</div>';
    if (L.intro) $('lIntro').onclick = function () { Voice.play(L.intro.id); };   /* 課の見本。押したときだけ鳴る・記録には入れない */
    $('lesson').querySelector('.x').onclick = home; $('lMemo').onclick = function () { memo(n); };
    function face() {
      var st = C.did(n, PICK[n]), go = false;
      each('lesson', '.pick button', function (b) { b.setAttribute('aria-checked', String(+b.dataset.i === PICK[n])); });
      each('lesson', '.ways button', function (b, i) { var due = !go && !(st >> i & 1); if (due) go = true; b.className = due ? 'due' : st >> i & 1 ? 'did' : ''; b.disabled = !S.set.snd && b.dataset.w === 'ear'; });
    }
    each('lesson', '.pick button', function (b) { b.onclick = function () { PICK[n] = +b.dataset.i; Snd.tap(); face(); }; });
    each('lesson', '.ways button', function (b) { b.onclick = function () { way(n, sets[PICK[n]], PICK[n], b.dataset.w); }; });
    face();
  }
  /* 練習を1つ始める。n＝課、x＝セット、i＝セットの番号 */
  function way(n, x, i, w) {
    Snd.next(); fresh(function () { lesson(n); }); R.set = x; R.n0 = n; R.way = w; C.visit(n);
    R.next = function () {   /* この練習を終えて、つぎの練習へ */
      var k = wayNo(w) + 1;
      if (!S.set.snd && WAYS[k] && WAYS[k][0] === 'ear') k++;
      if (WAYS[k]) way(n, x, i, WAYS[k][0]); else lesson(n);
    };
    R.mark = function () { C.tick(n, i, wayNo(w)); };
    /* 聞く・シャドウイング：どの文も1回は最後まで流れたら、「つぎ」を押さずに✕でもどっても、やったことにする */
    var left = x.ids.slice();
    R.heard = function (j) { var a = left.indexOf(x.ids[j]); if (a >= 0) { left.splice(a, 1); if (!left.length) { C.tick(n, i, wayNo(w)); document.body.classList.add('heard'); } } };
    R.more = w === 'ear' ? C.extra(x.ids, 3) : [];
    Voice.preload(x.ids.concat(R.more));
    ({ learn: learn, voice: voice, ear: toCards, full: burst })[w]();
  }

  /* ================= 復習：課をまたいで、まぜて／苦手から ================= */
  function rev() {
    Voice.stop(); Sky.clear(); R = null; show('rev');
    var o = S.set.rev = S.set.rev || { mode: 'mix', n: 0 }, ls = D.LESSONS.filter(function (L) { return L.ready && C.learned(L.n).length; });
    if (!ls.some(function (L) { return L.n === o.n; })) o.n = 0;
    var p = C.review(o.mode, o.n), ex = S.set.snd ? p.extra : [];
    $('rev').innerHTML = '<div class="seg two" id="vMode"><button data-m="mix">まぜて</button><button data-m="weak">苦手優先</button></div>' +
      '<label class="sel"><span>範囲</span><select id="vL"><option value="0">全部の課</option>' + ls.map(function (L) { return '<option value="' + L.n + '">第' + L.n + '課　' + esc(L.title) + '</option>'; }).join('') + '</select></label>' +
      '<div class="sum">' + (p.ids.length ? '<p><b>' + p.ids.length + '</b>文を、訳から</p><small>' + (o.mode === 'weak' ? 'まちがえた文と、まちがえた文法の文から' : p.due ? '復習の時期の文 ' + p.due + (p.due < p.ids.length ? '・間のあいた文 ' + (p.ids.length - p.due) : '') : '時期の来た文はまだないので、間のあいた文から') + '</small>' +
        (ex.length ? '<p><b>' + ex.length + '</b>文を、ディクテーション</p><small>同じ文法の、確認用の文</small>' : '') : '<p>まだありません</p><small>課で学習した文が、ここに出ます</small>') + '</div>' +
      '<button class="go" id="vStart"' + (p.ids.length ? '' : ' disabled') + '>▶　始める</button>';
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
  function launch(x0, y0, cols, size, shape, y, study) {
    R.shot = performance.now(); R.pops++;
    Sky.shoot({ study: !!study, x0: x0, y0: y0, x: innerWidth * (0.28 + Math.random() * 0.44), y: y || skyY(), cols: cols.concat('#fff3c4'), size: size, shape: shape || pick(Sky.SOLO) });
  }
  /* 訳からの連発：まちがえずに続けるほど、大きく、数も増える（traca＝だんだん激しくなる爆竹）。まちがえると1発から。last＝最後の文は、いちばん派手に。
   *  足す分は、文とカードにかくれない画面の下に上げる */
  function salvo(x0, y0, cs, shape, heat, last) {
    var h = Math.min(heat, 5), n = last ? 6 : Math.max(0, h - 1), big = pick(Sky.RARE);
    launch(x0, y0, cs, last ? 1.9 : 1 + 0.15 * h, last ? big : shape, undefined, true);
    for (var i = 0; i < n; i++) { R.pops++; Sky.shoot({ x: innerWidth * (i % 2 ? 0.74 : 0.26) + (Math.random() - 0.5) * innerWidth * 0.22, y: innerHeight * (0.72 + Math.random() * 0.12), y0: innerHeight, cols: cs.concat(pick(D.POINTS).col, '#fff3c4'), size: last ? 1.5 : 0.7 + 0.1 * h, shape: last && i > 3 ? big : pick(Sky.SOLO), delay: 90 + i * 95 }); }
  }
  function cols(sid) { return C.petals(sid).map(col); }
  function bar(t, right) { return '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">' + esc(t) + '</b>' + (right || '') + '</header>'; }
  function slam(t, sub) {
    var e = $('slam'); e.innerHTML = '<b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    e.getAnimations().forEach(function (a) { a.cancel(); });
    e.animate([{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 1, transform: 'scale(1.05)', offset: 0.78 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 1150, easing: 'ease-out' });
  }

  /* ---------- 再生盤：聞く・シャドウイング・移動中で共通。画面の下に置く ----------
   *  くり返し：1文（⏭ を押すまで同じ文）／2回ずつ／全体。速さは − ＋ で1段ずつ（CHARLA と同じ段）。再生を押すまで鳴らない */
  var RATES = [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 1, 1.1, 1.2], GAPS = [0.5, 1, 1.5];
  function stepBtn(id, name) { return '<div class="stp" id="' + id + '"><span>' + name + '</span><button data-d="-1" aria-label="' + name + 'を下げる">−</button><b></b><button data-d="1" aria-label="' + name + 'を上げる">＋</button></div>'; }
  function bindStep(id, list, key, unit, fn) {
    function at() { var v = S.set[key] || 1; return list.reduce(function (m, x, i) { return Math.abs(x - v) < Math.abs(list[m] - v) ? i : m; }, 0); }
    function face() { var i = at(); $(id).querySelector('b').textContent = (key === 'speed' && list[i] === 1 ? '1.0' : list[i]) + unit; each(id, 'button', function (b) { b.disabled = list[i + +b.dataset.d] == null; }); }
    each(id, 'button', function (b) { b.onclick = function () { S.set[key] = list[at() + +b.dataset.d]; C.save(); face(); fn(); }; });
    face();
  }
  function rate() { Voice.rate(S.set.speed || 1); Ride.rate(S.set.speed || 1); }
  function deckHTML() {
    return '<div class="dk"><div class="seg" id="dLoop"><button data-l="one">1文</button><button data-l="two">2回ずつ</button><button data-l="all">全体</button></div>' +
      '<div class="stps">' + stepBtn('dRate', '速さ') + stepBtn('dGap', '文間') + '</div>' +
      '<div class="tr"><button id="dPrev" aria-label="前の文">' + ICO.prev + '</button><button id="dPlay" class="pl"></button><button id="dNext" aria-label="次の文">' + ICO.next + '</button></div></div>';
  }
  /* kind＝くり返しの選び方を別々に覚える単位。on(i, 再生中, 1文言い終えた)。ok(秒, 文の数) */
  function deck(kind, ids, on, ok, ng) {
    var lp = S.set.lp = S.set.lp || { learn: 'all', voice: 'one', ride: 'two' }, at = 0, going = false;
    function lock(v) { ['dPrev', 'dPlay', 'dNext'].forEach(function (b) { $(b).disabled = v; }); }
    function face() {
      each('dLoop', 'button', function (b) { b.className = b.dataset.l === lp[kind] ? 'on' : ''; });
      $('dPlay').innerHTML = going ? ICO.stop : ICO.play; $('dPlay').setAttribute('aria-label', going ? '止める' : '再生');
    }
    /* 文間・2回ずつは音声に焼きこむので、変えたら作り直して、同じ文から続ける */
    function load(play) {
      lock(true); rate(); Ride.one(lp[kind] === 'one');
      return Ride.load(ids, { rep: lp[kind] === 'two' ? 2 : 1, gap: S.set.gap || 1, from: at, play: play }, function (e) { at = e.i; going = !e.paused; face(); on(at, going, e.pass); })
        .then(function (t) { if (t) { lock(false); if (ok) ok(t.sec, t.n); } }, function () { if (ng) ng(); });
    }
    each('dLoop', 'button', function (b) {
      b.onclick = function () {
        var was = lp[kind]; if (was === b.dataset.l) return;
        lp[kind] = b.dataset.l; C.save(); face(); Ride.one(lp[kind] === 'one');
        if (was === 'two' || lp[kind] === 'two') load(going);
      };
    });
    bindStep('dRate', RATES, 'speed', '', rate); bindStep('dGap', GAPS, 'gap', '秒', function () { load(going); });
    $('dPlay').onclick = function () { Ride.toggle(); }; $('dPrev').onclick = function () { Ride.jump(-1); }; $('dNext').onclick = function () { Ride.jump(1); };
    face(); load(false);
  }
  /* 流れている文の行に色をつけて、見える所へ送る */
  function follow(box, i, on) {
    var a = box.querySelector('.on'), b = box.querySelectorAll('.ln')[i]; if (a === b || !b) return;
    if (a) a.classList.remove('on'); b.classList.add('on');
    if (on || i) box.scrollTo({ top: b.offsetTop - (box.clientHeight - b.offsetHeight) / 2, behavior: 'smooth' });
  }
  function foot(t) { return '<div class="foot"><button class="cta" id="go2">つぎ：' + t + '</button></div>'; }

  /* ---------- 1. 聞く：文をタップするとその文から。点線の語は、意味だけを出す ---------- */
  function learn() {
    var ids = R.set.ids, run = R; C.met(ids);
    show('learn');
    $('learn').innerHTML = bar('聞く', '<button class="lnk" id="lJa">訳をかくす</button>') + '<div class="scroll lines" id="lList">' + ids.map(function (id) { var e = D.SENT[id]; return '<div class="ln" lang="es"><p>' + words(e.es, id) + '</p><small lang="ja">' + esc(e.ja) + '</small></div>'; }).join('') + '</div>' + deckHTML() + foot('シャドウイング');
    each('lList', '.ln', function (e, i) { e.onclick = function (ev) { if (!ev.target.closest('.w')) Ride.to(i); }; });
    $('learn').classList.remove('noja');
    $('lJa').onclick = function () { this.textContent = $('learn').classList.toggle('noja') ? '訳を出す' : '訳をかくす'; };
    $('learn').querySelector('.x').onclick = leave; $('go2').onclick = function () { run.mark(); run.next(); };
    deck('learn', ids, function (i, on, pass) { follow($('lList'), i, on); if (pass) run.heard(i); });
  }

  /* ---------- 2. シャドウイング：1文を大きく出す。1文言い終えるごとに1発（声と重ならないよう、音は鳴らさない） ---------- */
  function voice() {
    var ids = R.set.ids, run = R, cur = -1, n = 0; C.met(ids);
    if (S.set.text == null) S.set.text = 1;
    show('voice');
    $('voice').innerHTML = bar('シャドウイング', '<button class="lnk" id="vText"></button>') + '<div class="line"><p lang="es" id="vEs"></p><p id="vJa"></p></div>' +
      '<p class="cnt" id="vCnt"></p>' + deckHTML() + foot(S.set.snd ? 'ディクテーション' : '訳から');
    function text() { $('vText').textContent = S.set.text ? '文字をかくす' : '文字を出す'; $('vEs').style.visibility = $('vJa').style.visibility = S.set.text ? '' : 'hidden'; }
    $('vText').onclick = function () { S.set.text = S.set.text ? 0 : 1; C.save(); text(); };
    $('voice').querySelector('.x').onclick = leave; $('go2').onclick = function () { run.mark(); run.next(); };
    text();
    deck('voice', ids, function (i, on, pass) {
      if (i !== cur) { cur = i; n = 0; $('vEs').innerHTML = words(D.SENT[ids[i]].es, ids[i]); $('vJa').textContent = D.SENT[ids[i]].ja; }
      if (pass) {
        n++; run.pops++; run.heard(i);
        var b = $('dPlay').getBoundingClientRect();
        Sky.shoot({ quick: true, x0: b.left + b.width / 2, y0: b.top, x: innerWidth * (0.2 + Math.random() * 0.6), y: innerHeight * (0.14 + Math.random() * 0.08), cols: cols(ids[i]).concat('#fff3c4'), size: 0.9, shape: pick(Sky.SOLO) });
      }
      $('vCnt').textContent = (i + 1) + '／' + ids.length + '文' + (n ? '　' + n + '回' : '');
    });
  }

  /* ---------- 3. 聞いてカードを置く → 4. 訳だけ見て、続けて置く ---------- */
  function toCards() {
    run(shuffle(R.set.ids).map(function (s) { return { s: s, ear: 1 }; }).concat(R.more.map(function (s) { return { s: s, ear: 1, extra: 1 }; })), finish);
  }
  function burst() {
      var my = ++R.tk, r = R, old = {};
      show('play'); $('ask').innerHTML = ''; $('ja').textContent = ''; $('es').innerHTML = ''; $('deck').innerHTML = '';
      R.set.ids.forEach(function (s) { old[s] = S.sn[s] && S.seen[s] !== C.today(); });   /* 今日まだ会っていない文なら、日をあけた復習として記憶に入れる */
      slam('¡TRACA!', '訳だけ見て、' + R.set.ids.length + '文を連発'); Snd.fever();
      wait(1000).then(function () { if (R === r && R.tk === my) run(shuffle(r.set.ids).map(function (s) { return { s: s, full: 1, fast: 1, test: old[s] }; }), finish); });
  }
  /*  s.ear＝音声を聞いて／s.full＝訳から（動かせる句は先に置いてある）／s.test＝別の日の復習（記憶に入れる）／s.fast＝まちがえなければ止まらず次へ
   *  文の中の語を置く順だけがちがうときは、3回まではまちがいに数えない（ほかの語順でも通じることがあるため） */
  function place(s) {
    var run = R, my = ++R.tk, se = D.SENT[s.s], ch = se.build, set = C.cards(s.s, s.full), q = set.hide.slice(), miss = 0, alternate = false, over = false, put = 0, cs = cols(s.s), errs = [], hue = Math.floor(Math.random() * 8);
    show('play'); if (s.fast) document.body.classList.add('fever');
    var late = performance.now() - R.shot < 900;
    $('play').style.setProperty('--c', cs[0]);
    $('ask').innerHTML = s.ear ? '<b>' + (s.extra && !S.va[s.s] ? '初めて聞く文' : 'ディクテーション') + '</b>聞こえた順にタップ' : '<b>' + (s.again ? 'もう一度' : '訳から') + '</b>あいている所を、順にタップ';
    /* 聞き直しは、いつも画面の下の同じ所。文ができたら、その右が「つぎへ」になる */
    $('pbar').innerHTML = s.ear ? '<button class="pl" id="again">' + ICO.play + 'もう一度</button>' + stepBtn('pRate', '速さ') : '';
    rate();
    if (s.ear) { $('again').onclick = function () { Voice.play(s.s); }; bindStep('pRate', RATES, 'speed', '', function () { rate(); Voice.play(s.s); }); }
    /* ディクテーションは音だけで置く。訳は、文ができてから出す */
    /* 問いへの答えの文は、訳だけでは場面が分からないことがあるので、訳からのときは問いを添える */
    $('ja').innerHTML = '<span>' + (s.full && se.q ? '<small lang="es">' + esc(D.SENT[se.q].es) + '</small>' : '') + esc(se.ja) + '</span>'; $('ja').className = (s.ear ? 'wait' : '') + (se.ja.length > 48 ? ' xl' : '');
    $('es').className = 'build' + (se.es.length > 88 ? ' long xl' : se.es.length > 80 ? ' long' : se.es.length > 62 ? ' mid' : '');
    $('es').innerHTML = '<p>' + ch.map(function (c, i) { return '<span class="ck' + (q.indexOf(i) < 0 ? ' in' : '') + '"><span>' + words(c[0], s.s) + '</span></span>'; }).join(' ') + '</p>';
    $('deck').className = 'cards' + (set.cards.length > 9 ? ' many' : '');
    $('deck').innerHTML = set.cards.map(function (c, i) { return '<button class="op" data-i="' + i + '" lang="es">' + esc(c.t) + '</button>'; }).join('');
    /* 長いカードが多くて段がふえたら、その文だけ少し詰める（下のボタンが画面の外へ出ないように） */
    ['many', 'tight'].forEach(function (c) { var d = $('deck'); if (d.offsetHeight > parseFloat(getComputedStyle(d).flexBasis) + 1) d.classList.add(c); });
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
      if (set.alternative && q.length === set.hide.length && c.at === set.alternative[0]) {
        q = set.alternative.slice(); alternate = true;
      }
      if (c.t !== C.bare(ch[q[0]][0])) {
        b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 160 });
        if (c.at >= 0) { Snd.half(); return hint(s.ear ? '聞こえた順に選んでみよう' : 'お手本では、先に別の語が来ます'); }
        else { b.disabled = true; b.classList.add('ng'); }
        if (c.at < 0) errs.push('<span class="you">✕ ' + esc(c.t) + '</span> → <span class="it">○ ' + esc(C.bare(ch[c.target][0])) + '</span><br>' + C.why(s.s, c.t));
        if (C.why(s.s, c.t).indexOf('訳') >= 0) $('ja').classList.remove('wait');   /* 理由が訳にふれるときは、訳も見せる */
        miss++; Snd.ng(); R.combo = 0; combo();
        return hint(C.why(s.s, c.t) || '「' + esc(c.t) + '」は、この文には入りません');
      }
      var r = b.getBoundingClientRect();
      b.disabled = true; b.classList.add('gone'); slot(q.shift()).classList.add('in');
      R.combo++; R.best = Math.max(R.best, R.combo); combo(); hint(alternate ? 'その語順も正解。表示はお手本の順です' : '');
      if (!q.length) return win(r);
      Snd.word(put++); R.pops++;
      Sky.shoot({ quick: true, x0: r.left + r.width / 2, y0: r.top, x: innerWidth * (0.1 + 0.8 * Math.random()), y: skyY() * (0.7 + Math.random() * 0.6), cols: [D.POINTS[(hue + put) % D.POINTS.length].col, '#fff3c4'], size: 0.34 + 0.02 * put, shape: put % 3 === 2 ? 'double' : 'ring' });
      cursor();
    }
    function hint(t) { $('actions').innerHTML = t ? '<p class="hint">' + t + '</p>' : ''; }
    function win(r) {
      over = true; cursor(); $('ja').classList.remove('wait');
      var shape = Math.random() < 0.12 ? pick(Sky.RARE) : pick(Sky.SOLO), res = s.again ? {} : s.extra ? C.tried(s.s, !miss) || {} : C.built(s.s, !miss, { test: s.test, shape: shape });
      if (R.sents.indexOf(s.s) < 0) R.sents.push(s.s);
      if (!s.again) fuse();
      /* まちがえた文は、その回のうちにもう一度（正解するまで。3回まで） */
      if (miss && (s.full || s.extra) && (s.again || 0) < 2) R.steps.push({ s: s.s, full: s.full, ear: s.ear, extra: s.extra, again: (s.again || 0) + 1 });
      if (res.known) { R.known++; Snd.grand(); $('ask').innerHTML = '<b>覚えた！</b>日をあけても、組み立てられました'; } else Snd.ok(6);
      if (run.way === 'full' && !s.again) run.log.push({ s: s.s, ok: !miss, known: res.known });
      if (!s.fast) launch(r.left + r.width / 2, r.top, cs, res.known ? 1.7 : 1.25, shape, undefined, true);
      else { run.heat = miss ? 0 : run.heat + 1; salvo(r.left + r.width / 2, r.top, cs, shape, run.heat, !miss && !run.steps.length); }
      if (s.fast && !miss) return wait(run.steps.length ? 520 : 1150).then(function () { if (R === run && R.tk === my) step(); });
      /* 置けたら終わりではなく、ここで覚える：できた文を聞く。くり返し聞けて、自分で次へ */
      wait(360).then(function () {
        if (R !== run || R.tk !== my) return;
        $('deck').className = 'after';
        /* まちがえた語は、文ができたあとにもう一度、正しい語と理由を見せる */
        $('deck').innerHTML = (errs.length ? '<p class="hint">' + errs[0] + '</p>' : '') + '<button class="quiet" id="mem">文法メモ</button>';
        $('actions').innerHTML = '';
        $('pbar').innerHTML = '<button class="pl" id="rep"' + (S.set.snd ? '' : ' disabled') + '>' + ICO.play + 'もう一度</button><button class="cta" id="said">つぎへ</button>';
        guard();
        $('mem').onclick = function () { Snd.tap(); Voice.stop(); note(C.petals(s.s)[0]); };
        $('rep').onclick = function () { Voice.play(s.s); };
        $('said').onclick = function () {
          if (R !== run || R.tk !== my) return;
          R.tk++; Voice.stop(); Snd.next(); step();
        };
        Voice.play(s.s, 0.89);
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
      p.see.map(function (s) { var e = D.SENT[s]; return '<div class="ex"><button class="sp" data-s="' + s + '" aria-label="聞く">🔊</button><div><p lang="es">' + words(e.es, s) + '</p><small>' + esc(e.ja) + '</small></div></div>'; }).join('') +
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
  /* 訳からの終わり：花火1発ごとに、組んだ文が1つずつ出る。タップすると聞ける */
  function roll(r) {
    return '<h1>¡Qué traca!</h1><p class="big"><b>' + r.pops + '</b>発' + (r.best >= 5 ? '　最高 ' + r.best + ' 連続' : '') + '</p><div id="got">' + r.log.map(function (g) {
      var e = D.SENT[g.s];
      return '<button data-s="' + g.s + '"' + (S.set.snd ? '' : ' disabled') + ' style="--c:' + col(C.petals(g.s)[0]) + '"><i class="' + (g.ok ? 'ok' : 'ng') + '" role="img" aria-label="' + (g.ok ? '正解' : 'まちがえた') + '"></i><span><b lang="es">' + esc(e.es) + '</b><small>' + esc(e.ja) + '</small></span>' + (g.known ? '<em>覚えた</em>' : '') + ICO.play + '</button>'; }).join('') + '</div>' +
      '<p class="cap">明日から、復習に出ます</p><button class="cta" id="hm">第' + r.n0 + '課へもどる</button>';
  }
  function finish() {
    var r = R; R = null; document.body.classList.remove('fever');
    wait(500).then(function () {
      if (R || $('play').hidden) return;   /* 待つあいだに✕で戻った */
      show('done');
      var got = r.way === 'full';
      $('done').classList.toggle('lst', got);
      $('done').innerHTML = got ? roll(r) : '<h1>¡Qué traca!</h1><p class="big"><b>' + r.pops + '</b>発、打ち上げました</p>' +
        (r.best >= 5 ? '<p class="bst">最高 ' + r.best + ' 連続</p>' : '') +
        '<div class="ups">' + (r.known ? '<p style="--c:#ffd35c"><i></i>覚えた例文<small>＋' + r.known + '</small></p>' : '') + '</div>' +
        '<button class="cta" id="hm">' + (r.way === 'ear' ? 'つぎ：訳から' : r.rev ? 'もっと復習' : '第' + r.n0 + '課へもどる') + '</button><button class="lnk" id="mo">おわる</button>';
      if (r.mark) r.mark();
      $('hm').onclick = function () { Snd.tap(); if (r.next) r.next(); else r.back(); };
      if ($('mo')) $('mo').onclick = function () { Snd.tap(); if (r.rev) home(); else r.back(); };
      if (got) each('got', 'button', function (b) {
        b.onclick = function () { each('got', '.on', function (x) { x.classList.remove('on'); }); b.classList.add('on'); Voice.play(b.dataset.s).then(function (end) { if (end) b.classList.remove('on'); }); };
      });
      var show1 = r.sents.slice(0, 15);
      var big = pick(Sky.RARE);   /* 最後の4発は、同じ形でそろえる（仕掛け花火） */
      show1.forEach(function (s, i) {
        var solo = Math.max(0, show1.length - 4);
        var dl = i < solo ? i * 310 : solo * 310 + (solo ? 350 : 0) + (i - solo) * 125;
        if (got) wait(dl + 480).then(function () { var b = $('got') && $('got').children[i]; if (!b || R) return; b.classList.add('up'); $('got').scrollTo({ top: b.offsetTop + b.offsetHeight - $('got').clientHeight, behavior: 'smooth' }); });
        Sky.shoot({ x: innerWidth * (0.14 + (i * 0.31) % 0.72), y: innerHeight * (0.1 + (i * 0.17) % (got ? 0.13 : 0.2)), cols: C.petals(s).map(col).concat('#fff3c4'), size: i < show1.length - 4 ? 1 : 1.6, shape: i < solo ? S.done[s] || Sky.SOLO[i % Sky.SOLO.length] : big, delay: dl });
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
    $('book').querySelector('.x').onclick = conf;
    each('book', '.card', function (b) {
      b.onclick = function () {
        var s = b.dataset.s; Voice.play(s, 1.25);
        Sky.shoot({ x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: 130, y0: b.getBoundingClientRect().top, cols: Object.keys(S.lit[s]).map(col).concat('#fff3c4'), size: 1.2, shape: S.done[s] });
      };
    });
  }

  /* ================= 移動中：一覧にある文が、上から流れる =================
   *  出どころは4つ。えらんだ文（✓ を付けた文）／まぜて・苦手・今日（アプリが選ぶ）。どれも一覧で中身が見える */
  function ready() { return D.LESSONS.filter(function (L) { return L.ready; }); }
  function ride() {
    Voice.stop(); R = null; Sky.clear();
    var o = S.set.mix = S.set.mix || { src: 'pick', ids: [] };
    o.ids = o.ids.filter(function (s) { return D.SENT[s]; });
    /* まだ選んでいなければ、最後に開いた課の覚える文 */
    if (!o.ids.length) o.ids = ready().sort(function (a, b) { return C.last(b.n) - C.last(a.n); })[0].core.slice();
    show('ride');
    var ids = o.src === 'pick' ? o.ids : C.playlist(o.src);
    $('ride').innerHTML = '<div class="seg four" id="rSrc"><button data-m="pick">えらんだ文</button><button data-m="mix">まぜて</button><button data-m="weak">苦手</button><button data-m="today">今日</button></div>' +
      '<div class="st"><p id="rSt" role="status"></p><button class="lnk" id="rSel">文をえらぶ</button></div>' +
      '<div class="scroll lines" id="rList">' + ids.map(function (s) { var e = D.SENT[s]; return '<div class="ln"><p lang="es">' + esc(e.es) + '</p><small>' + esc(e.ja) + '</small></div>'; }).join('') + '</div>' + deckHTML();
    each('rSrc', 'button', function (b) { b.className = b.dataset.m === o.src ? 'on' : ''; b.onclick = function () { if (o.src === b.dataset.m) return; o.src = b.dataset.m; C.save(); Snd.tap(); ride(); }; });
    $('rSel').onclick = function () { Snd.tap(); choose(); };
    if (!ids.length) {   /* 再生盤は見せたまま、押せなくする */
      $('rList').innerHTML = '<p class="none">' + (o.src === 'today' ? '今日ふれた文は、まだありません。' : '課で練習した文が、ここに出ます。') + '</p>';
      Ride.stop(); each('ride', '.dk button', function (b) { b.disabled = true; }); $('dPlay').innerHTML = ICO.play; return;
    }
    each('rList', '.ln', function (e, i) { e.onclick = function () { Ride.to(i); }; });
    $('rSt').textContent = ids.length + '文・準備中…';
    deck('ride', ids, function (i, on) { follow($('rList'), i, on); }, function (sec, n) {
      /* 1本は15分まで。入りきらない文は、一覧からも外す */
      $('rSt').textContent = n + '文・約' + Math.max(1, Math.round(sec / (S.set.speed || 1) / 60)) + '分' + (n < ids.length ? '（15分まで）' : '');
      while ($('rList').children.length > n) $('rList').lastChild.remove();
    }, function () { $('rSt').textContent = '音声を読み込めません'; });
  }

  /* ---------- 流す文をえらぶ：✓ の付いた文が流れる。課ごとにまとめて付け外しでき、開けば1文ずつ ---------- */
  function choose() {
    var on = {}, ls = ready(), open = null;
    S.set.mix.ids.forEach(function (s) { on[s] = 1; });
    if (ls.length === 1) open = ls[0].n;
    show('sel');
    $('sel').innerHTML = bar('流す文をえらぶ', '<button class="lnk" id="sNone">全部はずす</button>') + '<div class="scroll" id="sList"></div><div class="foot"><button class="cta" id="sOk"></button></div>';
    function groups(L) { return [['覚える文', L.core], ['確認用の文', L.all.filter(function (s) { return L.core.indexOf(s) < 0; })]].filter(function (g) { return g[1].length; }); }
    function state(ids) { var k = ids.filter(function (s) { return on[s]; }).length; return k === ids.length ? 'true' : k ? 'mixed' : 'false'; }
    function box(ids, label, cls, key) { return '<button class="ck1 ' + cls + '" role="checkbox" aria-checked="' + state(ids) + '" data-k="' + key + '"><i></i><span>' + label + '</span></button>'; }
    function draw() {
      $('sList').innerHTML = ls.map(function (L) {
        var k = L.all.filter(function (s) { return on[s]; }).length;
        return '<div class="lsn"><div class="hd">' + box(L.core, '第' + L.n + '課　' + esc(L.title), 'top', 'L' + L.n) + '<button class="tgl" data-n="' + L.n + '" aria-expanded="' + (open === L.n) + '">' + k + '文<i></i></button></div>' +
          (open === L.n ? groups(L).map(function (g, gi) { return box(g[1], g[0] + '（' + g[1].length + '）', 'grp', 'G' + L.n + '-' + gi) + g[1].map(function (s) { return box([s], '<b lang="es">' + esc(D.SENT[s].es) + '</b><small>' + esc(D.SENT[s].ja) + '</small>', 'one', 'S' + s); }).join(''); }).join('') : '') + '</div>';
      }).join('');
      var n = Object.keys(on).length; $('sOk').textContent = n ? n + '文を流す' : '文をえらんでください'; $('sOk').disabled = !n;
      each('sList', '.ck1', function (b) {
        b.onclick = function () {
          var k = b.dataset.k, L = D.LESSONS[parseInt(k.slice(1), 10) - 1], ids = k[0] === 'S' ? [k.slice(1)] : k[0] === 'G' ? groups(L)[+k.split('-')[1]][1] : L.core, add = state(ids) !== 'true';
          (k[0] === 'L' && !add ? L.all : ids).forEach(function (s) { if (add) on[s] = 1; else delete on[s]; });
          Snd.tap(); draw();
        };
      });
      each('sList', '.tgl', function (b) { b.onclick = function () { open = open === +b.dataset.n ? null : +b.dataset.n; Snd.tap(); draw(); }; });
    }
    draw();
    $('sel').querySelector('.x').onclick = ride;
    $('sNone').onclick = function () { on = {}; Snd.tap(); draw(); };
    $('sOk').onclick = function () {
      var ids = []; ls.forEach(function (L) { L.core.concat(L.all).forEach(function (s) { if (on[s] && ids.indexOf(s) < 0) ids.push(s); }); });
      S.set.mix = { src: 'pick', ids: ids }; C.save(); Snd.next(); ride();
    };
  }

  /* ---------- 語の意味 ---------- */
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('.w'), pop = $('pop');
    if (!w) { pop.hidden = true; return; }
    var d = DICT[w.dataset.w], g = w.dataset.s && D.SENT[w.dataset.s].gl[w.dataset.w]; if (g) d = { w: g[0], ja: g[1] }; pop.innerHTML = '<b lang="es">' + esc(d.w) + '</b>' + esc(d.ja); pop.hidden = false;
    var r = w.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width / 2 - pop.offsetWidth / 2)) + 'px'; pop.style.top = Math.max(8, r.top - pop.offsetHeight - 8) + 'px';
  });
  $('quit').onclick = function () { Snd.tap(); leave(); };
  $('stars').innerHTML = Array.apply(null, Array(46)).map(function (_, i) { return '<i style="left:' + (i * 61 % 100) + '%;top:' + (i * 37 % 72) + '%;opacity:' + (0.25 + (i * 7 % 10) / 16) + '"></i>'; }).join('');

  window.TR = { cards: function (steps) { fresh(home); R.rev = 1; run(steps, finish); }, C: C, home: home, lesson: lesson, rev: rev, ride: ride, choose: choose, get R() { return R; }, day: function (n) { off += n * 864e5; home(); }, reset: function () { localStorage.removeItem(KEY); location.reload(); } };
  if (location.hash === '#fireworks') conf(); else home();
})();
