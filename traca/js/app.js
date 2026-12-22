/* ¡TRACA! — 画面。?sandbox＝別の保存先（本物の記録に触れない） */
(function () {
  'use strict';
  /* 通常課（DN・CN）と EXTRA（DX・CX）は、データも記録も別。いま見ているほうを D・C・S に入れる（XM＝EXTRA を見ている）。
   *  EXTRA は初めて選んだときに traca/js/data-extra.js を読む。記録は traca.extra.v1（通常課の達成率・復習には入らない） */
  var SB = /[?&](sandbox|e2e)\b/.test(location.search) ? '.sandbox' : '', KEY = 'traca' + SB + '.v1', XKEY = 'traca.extra' + SB + '.v1';
  var off = 0;   /* 動作確認用：日付を進める */
  function clock() { return Date.now() + off; }
  function store(k) {
    return {
      load: function () { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
      save: function (s) { try { localStorage.setItem(k, JSON.stringify(s)); } catch (e) { /* 容量不足 */ } }
    };
  }
  var DN = window.TRACA, CN = TracaCore(DN, store(KEY), clock), D = DN, C = CN, S = C.S, DX = null, CX = null, JX = null, XM = false, DICT = {}, R = null;   /* R＝いまの回 */
  /* 音・速さなどの設定は、通常課の記録にだけ置く（EXTRA でも同じ設定） */
  var PREF = ['snd', 'calm', 'speed', 'gap', 'text', 'lp'];
  function use(x) {
    XM = !!x; D = XM ? DX : DN; C = XM ? CX : CN; S = C.S;
    if (XM) PREF.forEach(function (k) { if (k in CN.S.set) S.set[k] = CN.S.set[k]; });
    if (!!CN.S.set.xm !== XM) { CN.S.set.xm = XM ? 1 : 0; CN.save(); }
  }
  function loadX(ok, ng) {
    if (DX) return ok();
    var sc = document.createElement('script'); sc.src = 'traca/js/data-extra.js?v=3';
    sc.onload = function () {
      DX = window.TRACA_EXTRA; var b = store(XKEY);
      CX = TracaCore(DX, { load: b.load, save: function (s) {
        var ch = false; PREF.forEach(function (k) { if (s.set[k] !== undefined && JSON.stringify(s.set[k]) !== JSON.stringify(CN.S.set[k])) { CN.S.set[k] = s.set[k]; ch = true; } });
        if (ch) CN.save(); b.save(s);
      } }, clock);
      JX = TracaJudge(DX, CX.S, clock, CX.save);
      ok();
    };
    sc.onerror = function () { sc.remove(); ng(); };
    document.head.appendChild(sc);
  }
  /* EXTRA を選んであるのに、まだ読んでいない：読んでから fn をやり直す（true を返す） */
  function wantX(fn) {
    if (!CN.S.set.xm || XM) return false;
    if (DX) { use(true); return false; }
    show('home');
    $('home').innerHTML = head() + '<p class="cap" id="xLoad" role="status">EXTRA を読み込んでいます…</p>';
    bindHead(fn);
    loadX(function () { use(true); fn(); }, function () {
      $('xLoad').innerHTML = '読み込めませんでした。<br><button class="lnk" id="xRetry">もう一度</button>';
      $('xRetry').onclick = function () { wantX(fn); };
    });
    return true;
  }
  /* 課の名前：通常課は「第3課」、EXTRA は「T01〜T04」 */
  function lname(n) { var L = D.LESSONS[n - 1]; return L.label || '第' + n + '課'; }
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
    ['home', 'learn', 'voice', 'play', 'note', 'done', 'book', 'ride', 'lesson', 'rev', 'sel', 'conf', 'judge'].forEach(function (s) { $(s).hidden = s !== id; });
    $('tabs').hidden = ['home', 'rev', 'ride'].indexOf(id) < 0;
    each('tabs', 'button', function (b) { if (b.dataset.t === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    document.body.className = 'at-' + id; Town.at(null); $('pop').hidden = true; window.scrollTo(0, 0);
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
  /* 課の画面の上：夜空・設定・通常課と EXTRA の切り替え */
  function head() {
    var n = Object.keys(S.lit).length;
    return '<div id="garden"><h1>¡TRACA!' + (XM ? '<small>EXTRA</small>' : '') + '</h1>' + (n ? '<button id="toBook">私の夜空<b>' + n + '</b>発</button>' : '') + '<button id="toConf" class="rnd" aria-label="設定">' + ICO.gear + '</button></div>' + modeSeg();
  }
  /* 夜空に残る花火：課の画面・終わりの画面・私の夜空で同じ絵（Sky.still）。その文を初めて置けたときの形と、文法の色 */
  function star(sid, r) { return Sky.still({ seed: sid, shape: S.done[sid] || 'peony', cols: C.petals(sid).map(col).concat('#fff3c4'), r: r }); }
  function garden() {
    Object.keys(S.done).slice(-40).forEach(function (s, i) {
      if (!C.petals(s).length) return;
      var e = star(s, Sky.RARE.indexOf(S.done[s]) >= 0 ? 21 : 16);
      e.style.left = 6 + (i * 37 + 11) % 88 + '%'; e.style.top = 4 + (i * 53 + 7) % 56 + '%';
      $('garden').prepend(e);
    });
  }
  function modeSeg() { return '<div class="seg two mode" role="radiogroup" aria-label="課の種類"><button role="radio" data-m="0">通常課</button><button role="radio" data-m="1">EXTRA</button></div>'; }
  function bindHead(fn) {
    if ($('toConf')) $('toConf').onclick = conf;
    if ($('toBook')) $('toBook').onclick = function () { Snd.tap(); book(); };
    garden();
    bindMode('home', fn);
  }
  function bindMode(at, fn) {
    each(at, '.mode button', function (b) {
      var on = +b.dataset.m === (CN.S.set.xm ? 1 : 0);
      b.setAttribute('aria-checked', String(on)); b.className = on ? 'on' : '';
      b.onclick = function () {
        if (on) return;
        Snd.tap(); if (+b.dataset.m) { CN.S.set.xm = 1; CN.save(); } else use(false);
        fn();
      };
    });
  }
  function home() {
    if (wantX(home)) return;
    if (XM) return xhome();
    Sky.clear(); Voice.stop(); R = null; show('home');
    var ls = D.LESSONS.filter(function (L) { return L.ready; }), last = ls.slice().sort(function (a, b) { return C.last(b.n) - C.last(a.n); })[0], pages = [], left = D.LESSONS.length - ls.length;
    if (!C.last(last.n)) last = null;
    ls.forEach(function (L) { var p = Math.ceil(L.n / 10); if (pages.indexOf(p) < 0) pages.push(p); });
    if (pages.indexOf(PAGE) < 0) PAGE = last ? Math.ceil(last.n / 10) : pages[0];
    $('home').innerHTML = head() +
      (pages.length > 1 ? '<div class="seg" id="pg" style="grid-template-columns:repeat(' + pages.length + ',1fr)">' + pages.map(function (p) { return '<button data-p="' + p + '"' + (p === PAGE ? ' class="on"' : '') + '>' + (p * 10 - 9) + '〜' + p * 10 + '</button>'; }).join('') + '</div>' : '') +
      '<div class="rows">' + ls.filter(function (L) { return Math.ceil(L.n / 10) === PAGE; }).map(function (L) {
        return '<button data-n="' + L.n + '"' + (L === last ? ' class="last"' : '') + '><b>' + L.n + '</b><span>' + esc(L.title) + '</span>' + ring(C.part(L.n)) + '</button>'; }).join('') + '</div>' +
      (left ? '<p class="cap">ほかの' + left + '課は準備中です。</p>' : '');
    bindHead(home);
    if ($('pg')) each('home', '#pg button', function (b) { b.onclick = function () { PAGE = +b.dataset.p; Snd.tap(); home(); }; });
    each('home', '.rows button', function (b) { b.onclick = function () { Snd.tap(); lesson(+b.dataset.n); }; });
  }
  /* やった・やってない：課は輪（全部やると ✓）、セットは練習4つ分の丸。「覚えた」は別の日にできた文の数で、課の中だけ、1文でもあるときに出す */
  function known(k) { return k ? '<em class="kn">覚えた' + k + '</em>' : ''; }
  function ring(p) { return '<em class="rg' + (p >= 1 ? ' full' : '') + '" role="img" aria-label="' + (p >= 1 ? '練習は全部やった' : p ? '練習は' + Math.round(p * 100) + '％やった' : 'まだやっていない') + '" style="--p:' + p * 100 + '%"></em>'; }
  function pips(st) { return '<em class="pp" role="img" aria-label="やった練習：' + (WAYS.filter(function (w, i) { return st >> i & 1; }).map(function (w) { return w[1]; }).join('、') || 'なし') + '">' + WAYS.map(function (w, i) { return '<i' + (st >> i & 1 ? ' class="on"' : '') + '></i>'; }).join('') + '</em>'; }
  var ICO = {
    gear: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg>',
    ban: '<svg viewBox="0 0 24 24" class="ban" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>',
    play: '<svg viewBox="0 0 24 24" class="f"><path d="M7 4.5v15l13-7.5z"/></svg>', stop: '<svg viewBox="0 0 24 24" class="f"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" class="f"><path d="M18 5v14L8 12zM5.5 5h2.2v14H5.5z"/></svg>', next: '<svg viewBox="0 0 24 24" class="f"><path d="M6 5v14l10-7zM16.3 5h2.2v14h-2.2z"/></svg>'
  };
  each('tabs', 'button', function (b) { b.onclick = function () { Snd.tap(); ({ home: home, rev: rev, ride: ride })[b.dataset.t](); }; });

  /* ================= 設定 ================= */
  function conf() {
    Sky.clear(); Voice.stop(); show('conf');
    $('conf').innerHTML = bar('設定') + '<div class="rows set"><button id="snd"><span>音</span><em>' + (S.set.snd ? 'あり' : 'なし') + '</em></button><button id="motion"><span>花火</span><em>' + (S.set.calm ? '控えめ' : '通常') + '</em></button></div><div id="testSky"></div><button class="cta" id="tryFire">' + (S.set.snd ? '花火を試聴する' : '花火を見る（音なし）') + '</button>';
    $('conf').querySelector('.x').onclick = home;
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
    var L = D.LESSONS[n - 1], sets = L.sets.map(function (x) { return { name: x.name, ids: x.ids, id: x.id, note: x.note, wait: x.wait }; });
    if (sets.length > 1 && !XM) sets.push({ name: 'まとめて全部', ids: L.core });
    if (PICK[n] == null) PICK[n] = Math.max(0, L.sets.map(function (x) { return x.ids.some(function (s) { return !S.sn[s]; }); }).indexOf(true));
    $('lesson').innerHTML = bar(lname(n) + '　' + L.title, '<button class="lnk" id="lMemo">文法メモ</button>') +
      '<div class="scroll">' + (L.intro ? '<button class="intro" id="lIntro"' + (S.set.snd ? '' : ' disabled') + '>' + ICO.play + '<span><b lang="es">' + esc(L.intro.es) + '</b><small>' + esc(L.intro.ja) + '</small></span></button>' : '') + '<div class="rows pick" role="radiogroup" aria-label="セット">' + sets.map(function (x, i) { return '<button role="radio" data-i="' + i + '"><i class="rd"></i><span>' + esc(x.name) + '</span>' + known(x.ids.filter(function (s) { return S.sn[s] && S.sn[s].lv === 2; }).length) + (x.wait ? '<em class="wt">音声準備中</em>' : pips(C.did(n, i))) + '</button>'; }).join('') + '</div>' +
      (XM ? '<div class="xnote" id="lNote"></div>' : '') +
      '<p class="cap">4つの丸は、やった練習（左から 1〜4）。<br>「覚えた」は、別の日に訳から組めた文の数。</p></div>' +
      '<div class="ways">' + WAYS.map(function (w, i) { return '<button data-w="' + w[0] + '"><b>' + (i + 1) + '</b>' + w[1] + '</button>'; }).join('') +
      (XM ? '<button data-w="judge" class="jw"><b>5</b>使い分け判断<small id="lJ"></small></button>' : '') + '</div>';
    if (L.intro) $('lIntro').onclick = function () { Voice.play(L.intro.id); };   /* 課の見本。押したときだけ鳴る・記録には入れない */
    $('lesson').querySelector('.x').onclick = home; $('lMemo').onclick = function () { memo(n); };
    function face() {
      var st = C.did(n, PICK[n]), go = false;
      each('lesson', '.pick button', function (b) { b.setAttribute('aria-checked', String(+b.dataset.i === PICK[n])); });
      var x = sets[PICK[n]];
      each('lesson', '.ways button', function (b, i) {
        if (b.dataset.w === 'judge') return;
        var due = !go && !x.wait && !(st >> i & 1); if (due) go = true; b.className = due ? 'due' : st >> i & 1 ? 'did' : ''; b.disabled = !S.set.snd && b.dataset.w === 'ear' || !!x.wait;
      });
      if (XM) {
        var js = JX.stat(x.id);
        $('lNote').innerHTML = '<p>' + esc(x.note) + '</p>' + (x.wait ? '<p class="wt">このセットは音声を準備中です。使い分け判断はできます。</p>' : '');
        $('lJ').textContent = js.all + '問' + (js.tried ? '・初見 ' + js.firstOk + '／' + js.tried : '・未挑戦');
      }
    }
    each('lesson', '.pick button', function (b) { b.onclick = function () { PICK[n] = +b.dataset.i; Snd.tap(); face(); }; });
    each('lesson', '.ways button', function (b) {
      b.onclick = function () {
        if (b.dataset.w === 'judge') return jgo(sets[PICK[n]].id, 5, function () { lesson(n); });
        way(n, sets[PICK[n]], PICK[n], b.dataset.w);
      };
    });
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
    if (wantX(rev)) return;
    Voice.stop(); Sky.clear(); R = null; show('rev');
    var o = S.set.rev = S.set.rev || { mode: 'mix', n: 0 }, ls = D.LESSONS.filter(function (L) { return L.ready && C.learned(L.n).length; });
    if (!ls.some(function (L) { return L.n === o.n; })) o.n = 0;
    var p = C.review(o.mode, o.n), ex = S.set.snd ? p.extra : [];
    $('rev').innerHTML = modeSeg() + '<div class="seg two" id="vMode"><button data-m="mix">まぜて</button><button data-m="weak">苦手優先</button></div>' +
      '<label class="sel"><span>範囲</span><select id="vL"><option value="0">全部の課</option>' + ls.map(function (L) { return '<option value="' + L.n + '">' + lname(L.n) + '　' + esc(L.title) + '</option>'; }).join('') + '</select></label>' +
      '<div class="sum">' + (p.ids.length ? '<p><b>' + p.ids.length + '</b>文を、訳から</p><small>' + (o.mode === 'weak' ? 'まちがえた文と、まちがえた文法の文から' : p.due ? '復習の時期の文 ' + p.due + (p.due < p.ids.length ? '・間のあいた文 ' + (p.ids.length - p.due) : '') : '時期の来た文はまだないので、間のあいた文から') + '</small>' +
        (ex.length ? '<p><b>' + ex.length + '</b>文を、ディクテーション</p><small>同じ文法の、確認用の文</small>' : '') : '<p>まだありません</p><small>課で学習した文が、ここに出ます</small>') + '</div>' +
      '<button class="go" id="vStart"' + (p.ids.length ? '' : ' disabled') + '>▶　始める</button>';
    bindMode('rev', rev);
    each('rev', '#vMode button', function (b) { b.className = b.dataset.m === o.mode ? 'on' : ''; b.onclick = function () { o.mode = b.dataset.m; C.save(); Snd.tap(); rev(); }; });
    $('vL').value = String(o.n); $('vL').onchange = function () { o.n = +this.value; C.save(); rev(); };
    $('vStart').onclick = function () {
      Snd.next(); fresh(rev); R.rev = 1; Voice.preload(p.ids.concat(ex));
      run(p.ids.map(function (s) { return C.isCore(s) ? { s: s, full: 1, test: 1 } : { s: s, full: 1, extra: 1 }; }).concat(ex.map(function (s) { return { s: s, ear: 1, extra: 1 }; })), finish);
    };
  }
  /* カードの並びを1つ流す */
  function run(steps, then) { R.steps = steps; R.then = then; R.total = steps.length; R.n = 0; R.row = R.lamp = 0; Town.light(0); rope(); step(); }
  /* 街の明かり：1文できるごとに灯る。まちがえずに続けるほど、一度に灯る数が増える（1・2・3・4）。まちがえても、灯った明かりは消えない。
   *  全部まちがえずに終えると、街じゅうが灯る */
  function lamps(ok) {
    R.row = ok ? R.row + 1 : 0; R.lamp += Math.min(R.row, 4);
    for (var i = 1, all = 0; i <= R.total; i++) all += Math.min(i, 4);
    Town.light(R.glow = R.lamp / all);
  }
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
    /* EXTRA：聞き比べる組ごとに左の線の色を変え、対比する語（*）に印を付ける */
    var gi = {}; D.PAIRS.forEach(function (g, k) { g.forEach(function (s) { if (ids.indexOf(s) >= 0) gi[s] = k; }); });
    var gs = []; ids.forEach(function (s) { if (gi[s] != null && gs.indexOf(gi[s]) < 0) gs.push(gi[s]); });
    $('learn').innerHTML = bar('聞く', '<button class="lnk" id="lJa">訳をかくす</button>') + '<div class="scroll lines" id="lList">' + ids.map(function (id, i) {
      var e = D.SENT[id], g = gi[id] != null ? gs.indexOf(gi[id]) : -1;
      return '<div class="ln' + (XM ? ' gp' + (g < 0 ? '' : ' g' + g % 3) + (i && gi[id] !== gi[ids[i - 1]] ? ' gs' : '') : '') + '" lang="es"><p>' + hot(id) + '</p><small lang="ja">' + esc(e.ja) + '</small></div>';
    }).join('') + '</div>' + deckHTML() + foot('シャドウイング');
    each('lList', '.ln', function (e, i) { e.onclick = function (ev) { if (!ev.target.closest('.w')) Ride.to(i); }; });
    $('learn').classList.remove('noja');
    $('lJa').onclick = function () { this.textContent = $('learn').classList.toggle('noja') ? '訳を出す' : '訳をかくす'; };
    $('learn').querySelector('.x').onclick = leave; $('go2').onclick = function () { run.mark(); run.next(); };
    deck('learn', ids, function (i, on, pass) { follow($('lList'), i, on); if (pass) run.heard(i); });
  }

  function hot(id) {
    var e = D.SENT[id];
    if (e.tw) return words(e.es, id).replace(/,/g, '<mark class="cm">,</mark>');   /* R08：コンマだけがちがう文は、コンマに印 */
    if (!e.hot) return words(e.es, id);
    return e.build.map(function (c, i) { return e.hot.indexOf(i) >= 0 ? '<mark>' + words(c[0], id) + '</mark>' : words(c[0], id); }).join(' ');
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
    /* コンマだけがちがう文（R08）を訳から組むときは、組み終えてから、コンマのある文・ない文のどちらかを選ぶ。それまでコンマは見せない */
    var tw = s.full && se.tw && !s.again;
    $('es').innerHTML = '<p' + (tw ? ' class="nocm"' : '') + '>' + ch.map(function (c, i) { return '<span class="ck' + (q.indexOf(i) < 0 ? ' in' : '') + '"><span>' + words(c[0], s.s).replace(/,/g, '<i class="cm">,</i>') + '</span></span>'; }).join(' ') + '</p>';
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
      if (!s.again) { fuse(); lamps(!miss); }
      /* まちがえた文は、その回のうちにもう一度（正解するまで。3回まで） */
      if (miss && (s.full || s.extra) && (s.again || 0) < 2) R.steps.push({ s: s.s, full: s.full, ear: s.ear, extra: s.extra, again: (s.again || 0) + 1 });
      if (res.known) { R.known++; Snd.grand(); $('ask').innerHTML = '<b>覚えた！</b>日をあけても、組み立てられました'; } else Snd.ok(6);
      if (run.way === 'full' && !s.again) run.log.push({ s: s.s, ok: !miss, known: res.known });
      if (!s.fast) launch(r.left + r.width / 2, r.top, cs, res.known ? 1.7 : 1.25, shape, undefined, true);
      else { run.heat = miss ? 0 : run.heat + 1; salvo(r.left + r.width / 2, r.top, cs, shape, run.heat, !miss && !run.steps.length); }
      if (tw) return wait(s.fast ? 700 : 450).then(function () { if (R === run && R.tk === my) twin(after); });
      after();
    }
    function twin(then) {
      var o = shuffle([s.s, se.tw]), done = false;
      $('ask').innerHTML = '<b>コンマ</b>訳に合うのは、どちらの文？';
      $('deck').className = 'after twin';
      $('deck').innerHTML = o.map(function (x) { return '<button class="op tw" data-s="' + x + '" lang="es">' + esc(D.SENT[x].es) + '</button>'; }).join('');
      $('actions').innerHTML = '';
      guard();
      each('deck', '.tw', function (b) {
        b.onclick = function () {
          if (done || R !== run || R.tk !== my) return;
          if (b.dataset.s !== s.s) { b.disabled = true; b.classList.add('ng'); Snd.ng(); R.combo = 0; combo(); return hint('コンマなしは、名詞を絞り込む（〜した人たちだけ）。コンマありは、説明を足す（みんな〜した）。'); }
          done = true; Snd.ok(6); $('es').querySelector('p').classList.remove('nocm'); hint('');
          var q = b.getBoundingClientRect(); launch(q.left + q.width / 2, q.top, cs, 1, 'ring', undefined, true);
          wait(500).then(function () { if (R === run && R.tk === my) then(); });
        };
      });
    }
    function after() {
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
    var p = C.PB[pid], was = document.body.className, from = ['learn', 'play', 'book', 'judge'].filter(function (x) { return !$(x).hidden; })[0];
    $(from).hidden = true; $('note').hidden = false; document.body.className = 'at-note'; guard();
    $('note').style.setProperty('--c', p.col);
    $('note').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">' + esc(p.name) + '</b></header><div class="scroll"><div class="see">' +
      p.see.map(function (s) { var e = D.SENT[s]; return '<div class="ex"><button class="sp" data-s="' + s + '" aria-label="聞く">🔊</button><div><p lang="es">' + words(e.es, s) + '</p><small>' + esc(e.ja) + '</small></div></div>'; }).join('') +
      '</div><ul id="lines">' + (p.lead ? '<li class="ld">' + esc(p.lead) + '</li>' : '') + p.note.map(function (n) { return typeof n === 'string' ? '<li>' + n + '</li>' : '<li class="tb">' + table(n) + '</li>'; }).join('') + '</ul></div><button class="cta" id="nn">もどる</button>';
    each('note', '.sp', function (b) { b.onclick = function () { Voice.play(b.dataset.s); }; });
    $('nn').onclick = $('note').querySelector('.x').onclick = function () {
      Snd.tap(); Voice.stop(); $('pop').hidden = true;
      if (back) return back();
      $('note').hidden = true; $(from).hidden = false; document.body.className = was; guard();
    };
  }
  function memo(n) {
    Snd.tap(); show('book'); $('book').className = 'screen';
    $('book').innerHTML = bar(lname(n) + '　文法メモ') + '<div class="pts">' + D.POINTS.filter(function (p) { return p.n === n; }).map(function (p) { return '<button class="pt" data-p="' + p.id + '" style="--c:' + p.col + '"><i></i><span>' + esc(p.name) + '</span></button>'; }).join('') + '</div>';
    $('book').querySelector('.x').onclick = function () { lesson(n); };
    each('book', '.pt', function (b) { b.onclick = function () { Snd.tap(); note(b.dataset.p, function () { memo(n); }); }; });
  }

  /* ---------- フィナーレ ---------- */
  /* 訳からの終わり：花火1発ごとに、組んだ文が1つずつ出る。タップすると聞ける */
  function roll(r) {
    return '<div class="fin"></div><h1>¡Qué traca!</h1><p class="big"><b>' + r.pops + '</b>発' + (r.best >= 5 ? '　最高 ' + r.best + ' 連続' : '') + '</p><div id="got" class="got">' + r.log.map(function (g) {
      var e = D.SENT[g.s];
      return '<button data-s="' + g.s + '"' + (S.set.snd ? '' : ' disabled') + ' style="--c:' + col(C.petals(g.s)[0]) + '"><i class="' + (g.ok ? 'ok' : 'ng') + '" role="img" aria-label="' + (g.ok ? '正解' : 'まちがえた') + '"></i><span><b lang="es">' + esc(e.es) + '</b><small>' + esc(e.ja) + '</small></span>' + (g.known ? '<em>覚えた</em>' : '') + ICO.play + '</button>'; }).join('') + '</div>' +
      '<p class="cap">明日から、復習に出ます</p><button class="cta" id="hm">' + lname(r.n0) + 'へもどる</button>';
  }
  function finish() {
    var r = R; R = null; document.body.classList.remove('fever');
    wait(500).then(function () {
      if (R || $('play').hidden) return;   /* 待つあいだに✕で戻った */
      show('done');
      var got = r.way === 'full';
      $('done').classList.toggle('lst', got);
      $('done').innerHTML = got ? roll(r) : '<div class="fin"></div><h1>¡Qué traca!</h1><p class="big"><b>' + r.pops + '</b>発、打ち上げました</p>' +
        (r.best >= 5 ? '<p class="bst">最高 ' + r.best + ' 連続</p>' : '') +
        '<div class="ups">' + (r.known ? '<p style="--c:#ffd35c"><i></i>覚えた例文<small>＋' + r.known + '</small></p>' : '') + '</div>' +
        '<button class="cta" id="hm">' + (r.way === 'ear' ? 'つぎ：訳から' : r.rev ? 'もっと復習' : lname(r.n0) + 'へもどる') + '</button><button class="lnk" id="mo">おわる</button>';
      if (r.mark) r.mark();
      $('hm').onclick = function () { Snd.tap(); if (r.next) r.next(); else r.back(); };
      if ($('mo')) $('mo').onclick = function () { Snd.tap(); if (r.rev) home(); else r.back(); };
      if (got) each('got', 'button', function (b) {
        b.onclick = function () { each('got', '.on', function (x) { x.classList.remove('on'); }); b.classList.add('on'); Voice.play(b.dataset.s).then(function (end) { if (end) b.classList.remove('on'); }); };
      });
      var show1 = r.sents.slice(0, 15), solo = Math.max(0, show1.length - 4);
      var big = pick(Sky.RARE);   /* 最後の4発は、同じ形でそろえる（仕掛け花火） */
      finale($('done').querySelector('.fin'), r.glow, show1.map(function (s, i) {
        var dl = i < solo ? i * 310 : solo * 310 + (solo ? 350 : 0) + (i - solo) * 125;
        if (got) wait(dl + 480).then(function () { var b = $('got') && $('got').children[i]; if (!b || R) return; b.classList.add('up'); $('got').scrollTo({ top: b.offsetTop + b.offsetHeight - $('got').clientHeight, behavior: 'smooth' }); });
        return { id: s, cols: C.petals(s).map(col).concat('#fff3c4'), size: i < solo ? 1 : 1.6, shape: i < solo ? S.done[s] || Sky.SOLO[i % Sky.SOLO.length] : big, delay: dl };
      }));
    });
  }
  /* 終わりの夜空：街の上に打ち上げて、その日の花火を淡く残す（課の画面の夜空と同じ絵）。box＝空の箱（.fin） */
  function finale(box, glow, shots) {
    Town.light(glow);
    var a = Town.at(box), top = Math.max(a.top + 24, 58), low = Math.max(top + 16, a.tip - 14);
    shots.forEach(function (o, i) {
      var fx = shots.length < 4 ? (i + 1) / (shots.length + 1) : 0.14 + (i * 0.31) % 0.72, y = top + (low - top) * ((i * 0.37 + 0.2) % 1);
      Sky.shoot({ x: a.left + a.width * fx, y: y, x0: a.left + a.width * fx, y0: a.bottom - 30, cols: o.cols, size: o.size, shape: o.shape, delay: o.delay });
      wait(o.delay + 1250).then(function () {
        if (!box.isConnected) return;
        var e = Sky.still({ seed: o.id, shape: o.shape, cols: o.cols, r: o.size > 1.3 ? 34 : 25 });
        e.style.left = fx * 100 + '%'; e.style.top = (y - a.top) / (a.bottom - a.top) * 100 + '%';
        box.append(e);
      });
    });
  }

  /* ================= 私の夜空：置けた文の花火が、課ごとに1枚の夜空に残っている =================
   *  花火をタップ→その場で上がり直して、下の決まった場所に文が出る。文から探すときは「一覧」 */
  var NIGHT = {}, LIST = false;
  function book() {
    Voice.stop(); Sky.clear(); show('book'); $('book').className = 'screen fix';
    var all = Object.keys(D.SENT).filter(function (s) { return S.lit[s]; }), key = XM ? 'x' : 'n';
    var ls = D.LESSONS.filter(function (L) { return all.some(function (s) { return D.SENT[s].n === L.n; }); });
    if (!ls.length) return home();
    var L = ls.filter(function (L) { return L.n === NIGHT[key]; })[0] || ls.slice().sort(function (a, b) { return C.last(b.n) - C.last(a.n); })[0];
    var ids = all.filter(function (s) { return D.SENT[s].n === L.n; }), of = Object.keys(D.SENT).filter(function (s) { return D.SENT[s].n === L.n && C.isCore(s); }).length;
    $('book').innerHTML = bar('私の夜空', '<button class="lnk" id="bAs">' + (LIST ? '夜空で見る' : '一覧で見る') + '</button>') +
      '<label class="sel"><span>課</span><select id="bL">' + ls.map(function (x) { return '<option value="' + x.n + '">' + lname(x.n) + '　' + esc(x.title) + '</option>'; }).join('') + '</select></label>' +
      (LIST ? '<div class="got scroll">' + ids.map(function (s) {
        var e = D.SENT[s];
        return '<button class="up" data-s="' + s + '"' + (S.set.snd ? '' : ' disabled') + '><u></u><span><b lang="es">' + esc(e.es) + '</b><small>' + esc(e.ja) + '</small></span>' + ICO.play + '</button>'; }).join('') + '</div>'
        : '<div class="fin"></div><div id="bT" aria-live="polite"><p class="cap"><b>' + ids.length + '</b>発の花火が残っています<br>タップすると、文と音声が出ます</p></div>');
    $('book').querySelector('.x').onclick = function () { Snd.tap(); home(); };
    $('bAs').onclick = function () { Snd.tap(); LIST = !LIST; book(); };
    $('bL').value = String(L.n); $('bL').onchange = function () { NIGHT[key] = +this.value; book(); };
    if (LIST) return each('book', '.got button', function (b) {
      b.firstChild.replaceWith(star(b.dataset.s, 15));
      b.onclick = function () { each('book', '.on', function (x) { x.classList.remove('on'); }); b.classList.add('on'); Voice.play(b.dataset.s).then(function (end) { if (end) b.classList.remove('on'); }); };
    });
    /* 街の明かりは、その課の文をどれだけ打ち上げたか */
    var box = $('book').querySelector('.fin'); Town.light(ids.length / Math.max(of, ids.length));
    var a = Town.at(box), side = 14, aw = a.width - side * 2, H = a.tip + 26 - a.top, n = ids.length, best = 0, cols1 = 4;
    for (var c = 2; c <= 8; c++) { var m = Math.min(aw / c, H / Math.ceil(n / c)); if (m > best) { best = m; cols1 = c; } }
    var rows = Math.ceil(n / cols1), cw = aw / cols1, chh = H / rows, r = Math.max(17, Math.min(38, best * 0.46));
    ids.forEach(function (s, i) {
      var row = Math.floor(i / cols1), inRow = row === rows - 1 ? n - row * cols1 : cols1, h = (i * 53 + L.n * 29) % 17 / 16 - 0.5, g = (i * 31 + L.n * 13) % 19 / 18 - 0.5;
      var x = side + (aw - inRow * cw) / 2 + cw * (i % cols1 + 0.5) + h * Math.max(0, cw - 48) * 0.7, y = chh * (row + 0.5) + g * Math.max(0, chh - 46) * 0.7;
      var b = document.createElement('button'), e = D.SENT[s];
      b.className = 'fw'; b.lang = 'es'; b.setAttribute('aria-label', e.es); b.style.left = x + 'px'; b.style.top = y + 'px';
      b.append(star(s, Math.round(r * (Sky.RARE.indexOf(S.done[s]) >= 0 ? 1.12 : 1))));
      b.onclick = function () {
        each('book', '.fw.on', function (x) { x.classList.remove('on'); }); b.classList.add('on');
        $('bT').innerHTML = '<div class="tx"><b lang="es">' + words(e.es, s) + '</b><small>' + esc(e.ja) + '</small></div><p class="gr">' + C.petals(s).map(function (p) { return '<span><i style="background:' + col(p) + '"></i>' + esc(C.PB[p].name) + '</span>'; }).join('') + '</p>' + (S.set.snd ? '<button class="rp" aria-label="もう一度聞く">' + ICO.play + '</button>' : '');
        if (S.set.snd) $('bT').querySelector('.rp').onclick = function () { Voice.play(s); };
        Voice.play(s, 1.25);
        var q = b.getBoundingClientRect(); Sky.clear();
        Sky.shoot({ x: q.left + q.width / 2, y: q.top + q.height / 2, x0: q.left + q.width / 2, y0: a.bottom - 30, cols: C.petals(s).map(col).concat('#fff3c4'), size: 1, shape: S.done[s] });
        b.firstChild.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 1700 });
      };
      box.append(b);
    });
  }

  /* ================= 移動中：一覧にある文が、上から流れる =================
   *  出どころは4つ。えらんだ文（✓ を付けた文）／まぜて・苦手・今日（アプリが選ぶ）。どれも一覧で中身が見える */
  function ready() { return D.LESSONS.filter(function (L) { return L.ready; }); }
  function ride() {
    if (wantX(ride)) return;
    Voice.stop(); R = null; Sky.clear();
    var o = S.set.mix = S.set.mix || { src: 'pick', ids: [] };
    o.ids = o.ids.filter(function (s) { return D.SENT[s]; });
    /* まだ選んでいなければ、最後に開いた課の覚える文 */
    if (!o.ids.length) o.ids = ready().filter(function (L) { return !XM || L.sets.some(function (x) { return !x.wait; }); }).sort(function (a, b) { return C.last(b.n) - C.last(a.n); }).concat([{ core: [] }])[0].core.filter(function (s) { return !waits(s); });
    show('ride');
    var ids = (o.src === 'pick' ? o.ids : C.playlist(o.src)).filter(function (s) { return !waits(s); });
    $('ride').innerHTML = modeSeg() + '<div class="seg four" id="rSrc"><button data-m="pick">えらんだ文</button><button data-m="mix">まぜて</button><button data-m="weak">苦手</button><button data-m="today">今日</button></div>' +
      '<div class="st"><p id="rSt" role="status"></p><button class="lnk" id="rSel">文をえらぶ</button></div>' +
      '<div class="scroll lines" id="rList">' + ids.map(function (s) { var e = D.SENT[s]; return '<div class="ln"><p lang="es">' + esc(e.es) + '</p><small>' + esc(e.ja) + '</small></div>'; }).join('') + '</div>' + deckHTML();
    each('rSrc', 'button', function (b) { b.className = b.dataset.m === o.src ? 'on' : ''; b.onclick = function () { if (o.src === b.dataset.m) return; o.src = b.dataset.m; C.save(); Snd.tap(); ride(); }; });
    $('rSel').onclick = function () { Snd.tap(); choose(); };
    bindMode('ride', ride);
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
    var on = {}, ls = ready().filter(function (L) { return L.core.some(function (s) { return !waits(s); }); }), open = null;
    S.set.mix.ids.forEach(function (s) { on[s] = 1; });
    if (ls.length === 1) open = ls[0].n;
    show('sel');
    $('sel').innerHTML = bar('流す文をえらぶ', '<button class="lnk" id="sNone">全部はずす</button>') + '<div class="scroll" id="sList"></div><div class="foot"><button class="cta" id="sOk"></button></div>';
    /* EXTRA の確認用の文は、もう会った文だけ（初めて聞くのはディクテーションで） */
    function groups(L) { return [['覚える文', L.core], ['確認用の文', L.all.filter(function (s) { return L.core.indexOf(s) < 0 && (!XM || S.seen[s] || S.va[s]); })]].map(function (g) { return [g[0], g[1].filter(function (s) { return !waits(s); })]; }).filter(function (g) { return g[1].length; }); }
    function state(ids) { var k = ids.filter(function (s) { return on[s]; }).length; return k === ids.length ? 'true' : k ? 'mixed' : 'false'; }
    function box(ids, label, cls, key) { return '<button class="ck1 ' + cls + '" role="checkbox" aria-checked="' + state(ids) + '" data-k="' + key + '"><i></i><span>' + label + '</span></button>'; }
    function draw() {
      $('sList').innerHTML = ls.map(function (L) {
        var k = L.all.filter(function (s) { return on[s]; }).length;
        return '<div class="lsn"><div class="hd">' + box(L.core, lname(L.n) + '　' + esc(L.title), 'top', 'L' + L.n) + '<button class="tgl" data-n="' + L.n + '" aria-expanded="' + (open === L.n) + '">' + k + '文<i></i></button></div>' +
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

  /* ================= EXTRA の目次 =================
   *  上に総合判断（T と R をまぜる）。その下に時制・法（T01〜T24）と関係詞（R01〜R16）。4セットずつ1行で、開くと課のページと同じ形 */
  function waits(s) { var e = XM && D.SENT[s]; return !!e && D.LESSONS[e.n - 1].sets.some(function (x) { return x.wait && (x.ids.indexOf(s) >= 0 || x.check.indexOf(s) >= 0); }); }
  function score(st) {
    return (st.tried ? '初見の正答率 <b>' + Math.round(100 * st.firstOk / st.tried) + '%</b><small>（' + st.firstOk + '／' + st.tried + '）</small>' : '判断は<b>未挑戦</b>') + '<small>・未出 ' + st.fresh + '問</small>';
  }
  function xhome() {
    Sky.clear(); Voice.stop(); R = null; show('home');
    var n = S.set.jn || 5, run = JX.run(), w = JX.weakCount('all');
    function course(c, name) {
      var ls = D.LESSONS.filter(function (L) { return L.c === c; }), k = ls.reduce(function (m, L) { return m + L.sets.length; }, 0);
      return '<section class="crs"><h2>' + name + '<small>' + k + 'セット</small></h2><p class="kz">' + score(JX.stat(c)) + '</p>' +
        '<div class="rows xr">' + ls.map(function (L) {
          return '<button data-n="' + L.n + '"><b>' + (L.n - ls[0].n + 1) + '</b><span><i>' + L.label + '</i>' + esc(L.sets.map(function (x) { return x.name.slice(4); }).join('・')) + '</span>' + ring(C.part(L.n)) + '</button>';
        }).join('') + '</div>' +
        '<div class="two"><button class="sub" data-go="' + c + '">続きから</button><button class="sub" data-j="' + c + '">この範囲で判断 ' + n + '問</button></div></section>';
    }
    $('home').innerHTML = head() +
      '<section class="hero"><p class="ey">まとめと弱点補強</p><h2>総合判断</h2><p class="kz">' + score(JX.stat('all')) + '</p>' +
      '<div class="seg two" id="jN"><button data-n="5">5問</button><button data-n="10">10問</button></div>' +
      (run ? '<button class="go" id="jRes">続きから（' + (run.at + 1) + '／' + run.ids.length + '）</button>' : '') +
      '<button class="go' + (run ? ' sub' : '') + '" id="jAll">▶　総合判断 ' + n + '問</button>' +
      (w ? '<button class="sub" id="jWeak">弱点から ' + Math.min(n, w) + '問<small>（弱点 ' + w + '問）</small></button>' : '') + '</section>' +
      course('T', '時制・法') + course('R', '関係詞');
    bindHead(home);
    each('jN', 'button', function (b) { b.className = +b.dataset.n === n ? 'on' : ''; b.onclick = function () { S.set.jn = +b.dataset.n; C.save(); Snd.tap(); xhome(); }; });
    if (run) $('jRes').onclick = function () { Snd.next(); jq(xhome); };
    $('jAll').onclick = function () { jgo('all', n, xhome); };
    if (w) $('jWeak').onclick = function () { jgo('weak', n, xhome); };
    each('home', '.xr button', function (b) { b.onclick = function () { Snd.tap(); lesson(+b.dataset.n); }; });
    each('home', '[data-j]', function (b) { b.onclick = function () { jgo(b.dataset.j, n, xhome); }; });
    /* 続きから：そのコースで、練習がまだ残っている最初のセット */
    each('home', '[data-go]', function (b) {
      b.onclick = function () {
        Snd.tap();
        var ls = D.LESSONS.filter(function (L) { return L.c === b.dataset.go; }), hit = null;
        ls.some(function (L) { return L.sets.some(function (x, i) { if (!x.wait && C.did(L.n, i) !== 15) { hit = [L.n, i]; return true; } }); });
        if (!hit) hit = [ls[0].n, 0];
        PICK[hit[0]] = hit[1]; lesson(hit[0]);
      };
    });
  }

  /* ================= 使い分け判断 =================
   *  解く前に見せるのは、番号・指示・場面（context）・文（stem）・選択肢だけ。セット名・解説・訳・音声は伏せる。
   *  1タップで確定して全部ロック。「迷った」は答える前でもあとでも。解説のあと、選択肢と離れた下の「次へ」で進む。
   *  1問ごとの演出は小さく（読むのをじゃましない）。終わったときにまとめて打ち上げる */
  var JB = null, JU = false;
  function jgo(sc, n, back) { Snd.next(); JB = back; JX.round(sc, n); if (!JX.run()) { JX.quit(); return back(); } jq(back); }
  function blank(t) { return '<span class="bl">' + (t ? esc(t) : '') + '</span>'; }
  function jq(back) {
    if (back) JB = back;
    var r = JX.run(); if (!r) return jres();
    var id = r.ids[r.at], j = JX.J[id], a = r.ans[id], ord = r.ord[id], ex = j.mode === 'exclude', fill = null, pool = ex ? ord.filter(function (o) { return o !== j.key; }) : [];
    /* 弱点の復習：説明（場面と、文の頭の［ ］）は、答えるまで隠す。場所は先にとっておく（答えたときに文や選択肢が動かないように） */
    var hid = !!(r.hide && r.hide[id]), br = hid && j.stem.match(/^［(.+?)］/), txt = br ? j.stem.slice(br[0].length) : j.stem, ctx = br ? br[1] : j.ctx;
    Sky.clear(); Voice.stop(); show('judge'); if (!a) JU = false;
    var u = a ? !!a.u : JU;
    function stem() { return '<p class="stem" lang="es">' + (j.mode === 'interpret' ? esc(txt) : esc(txt).replace('#', blank(a ? fill : ''))) + '</p>'; }
    if (a) fill = ex ? pool[0] : j.mode === 'choose' ? j.key : null;
    $('judge').innerHTML = '<header class="bar"><button class="x" aria-label="やめる">✕</button><div class="jd" aria-hidden="true">' + r.ids.map(function (x, i) { var b = r.ans[x]; return '<i class="' + (b ? b.ok ? 'ok' : 'ng' : i === r.at ? 'now' : '') + '"></i>'; }).join('') + '</div><b class="nt">' + (r.at + 1) + '／' + r.ids.length + '</b></header>' +
      '<div class="scroll jb"><p class="jk' + (ex ? ' ex' : '') + '">' + (ex ? ICO.ban : '') + (ex ? '入らないものを1つ選ぶ' : j.mode === 'choose' ? '入るものを1つ選ぶ' : '1つ選ぶ') + '</p>' +
      (ctx ? '<p class="ctx' + (hid && !a ? ' hid' : '') + '"><span>' + esc(ctx) + '</span>' + (hid ? '<i>説明は、答えたあとに出ます</i>' : '') + '</p>' : '') + '<div id="jStem">' + stem() + '</div>' +
      (ex ? '<p class="jk ex sm">' + ICO.ban + '入らないものは？</p>' : '') +
      '<div class="opts">' + ord.map(function (o) { return '<button class="sub" data-o="' + esc(o) + '" lang="es">' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<button class="uns" id="jU" aria-pressed="' + u + '"><i></i>迷った</button><div id="jx"></div></div>' +
      '<div class="foot"><button class="cta" id="jNext"' + (a ? '' : ' hidden') + '>' + (r.at + 1 < r.ids.length ? '次へ' : '結果を見る') + '</button></div>';
    $('judge').querySelector('.x').onclick = function () { Snd.tap(); JB ? JB() : home(); };
    $('jU').onclick = function () {
      u = !u; this.setAttribute('aria-pressed', String(u)); Snd.tap();
      if (r.ans[id]) { JX.unsure(id, u); face(); } else JU = u;
    };
    $('jNext').onclick = function () { Snd.next(); JX.next(); jq(); };
    each('judge', '.opts button', function (b) {
      b.onclick = function () {
        if (r.ans[id]) return;
        a = JX.answer(id, b.dataset.o, u); if (!a) return;
        fill = ex ? pool[0] : j.mode === 'choose' ? j.key : null;
        var q = b.getBoundingClientRect();
        if (a.ok) { Snd.ok(Math.min(6, streak())); Sky.shoot({ quick: true, x0: q.left + q.width / 2, y0: q.top, x: q.left + q.width / 2, y: Math.max(60, q.top - 120), cols: [DX.POINTS.filter(function (p) { return p.id === j.set; })[0].col, '#fff3c4'], size: 0.45, shape: 'ring' }); }
        else { Snd.ng(); b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 160 }); }
        $('jNext').hidden = false; guard(); face();
      };
    });
    /* 正解の数が続いている数（この回の中） */
    function streak() { var k = 0; r.ids.slice(0, r.at + 1).forEach(function (x) { var b = r.ans[x]; k = b && b.ok ? k + 1 : 0; }); return k; }
    function face() {
      if (!a) return;
      $('jStem').innerHTML = stem();
      var cx = $('judge').querySelector('.ctx'); if (cx) cx.classList.remove('hid');
      each('judge', '.opts button', function (b) {
        var o = b.dataset.o; b.disabled = true;
        b.className = 'sub ' + (o === j.key ? (ex ? 'key ex' : 'key') : o === a.p ? 'pk' : ex ? 'okf' : '');
        b.setAttribute('aria-label', o + (o === j.key ? ex ? '（入らない）' : '（正解）' : '') + (o === a.p ? '・あなたの答え' : ''));
      });
      var p = DX.POINTS.filter(function (x) { return x.id === j.set; })[0], wt = waits(p.see[0]);
      $('jx').innerHTML = '<div class="jr ' + (a.ok ? 'ok' : 'ng') + '"><b>' + (a.ok ? '正解' : 'まちがい') + (a.u ? '<small>迷った</small>' : '') + '</b>' +
        (a.ok ? '' : '<p>あなた：<span lang="es">' + esc(a.p) + '</span>　→　' + (ex ? '入らないのは' : '正解') + '：<span lang="es">' + esc(j.key) + '</span></p>') +
        '<p class="why">' + esc(j.why) + '</p>' +
        (ex ? '<p class="cap">入る形は、ほかの全部。タップすると文に入ります。</p><div class="alts">' + pool.map(function (o, i) { return '<button data-f="' + i + '"' + (o === fill ? ' class="on"' : '') + ' lang="es">' + esc(o) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="two"><button class="sub" id="jSee">例文で確認</button>' + (wt || !S.set.snd ? '' : '<button class="sub" id="jHear">' + ICO.play + '関連例文を聞く</button>') + '</div></div>';
      each('jx', '.alts button', function (b) { b.onclick = function () { fill = pool[+b.dataset.f]; Snd.tap(); face(); }; });
      $('jSee').onclick = function () { Snd.tap(); note(j.set, function () { jq(); }); };
      if ($('jHear')) $('jHear').onclick = function () {
        var k = 0, btn = this; btn.disabled = true;
        (function go() { if (k >= p.see.length || $('judge').hidden) { btn.disabled = false; return; } Voice.play(p.see[k++]).then(function (end) { if (end) wait(500).then(go); else btn.disabled = false; }); })();
      };
    }
    face();
  }
  /* 結果：正解数、初見の正解、迷った・まちがえた問題と理由。花火は、正解の数だけ（初見の正解は大きく） */
  function jres() {
    var r = S.jr; if (!r) return (JB || home)();
    Voice.stop(); show('judge');
    var ids = r.ids, ok = ids.filter(function (x) { return r.ans[x] && r.ans[x].ok; }), fr = r.fresh.filter(function (x) { return ids.indexOf(x) >= 0; }), frOk = fr.filter(function (x) { return r.ans[x] && r.ans[x].ok; });
    var bad = ids.filter(function (x) { return r.ans[x] && !r.ans[x].ok; }), uns = ids.filter(function (x) { return r.ans[x] && r.ans[x].ok && r.ans[x].u; }), all = ok.length === ids.length;
    function item(x) {
      var j = JX.J[x], a = r.ans[x];
      return '<li class="' + (a.ok ? 'ok' : 'ng') + '"><p lang="es">' + (j.mode === 'interpret' ? esc(j.stem) : esc(j.stem).replace('#', blank(j.mode === 'exclude' ? j.opts.filter(function (o) { return o !== j.key; })[0] : j.key))) + '</p>' +
        '<p>' + (a.ok ? '' : 'あなた：<span lang="es">' + esc(a.p) + '</span>　→　') + (j.mode === 'exclude' ? '入らないのは' : '正解') + '：<span lang="es">' + esc(j.key) + '</span></p><p class="why">' + esc(j.why) + '</p>' +
        '<button class="lnk" data-set="' + j.set + '">' + j.set + ' の例文へ</button></li>';
    }
    $('judge').innerHTML = '<div class="fin' + (bad.length || uns.length ? '' : ' all') + '"></div><div class="scroll jres' + (bad.length || uns.length ? '' : ' all') + '"><h1>' + (all ? '¡PERFECTO!' : '¡Qué traca!') + '</h1>' +
      '<p class="big"><b>' + ok.length + '</b>／' + ids.length + ' 正解</p>' +
      (fr.length && !r.retry ? '<p class="bst">初見 ' + frOk.length + '／' + fr.length + '</p>' : r.retry ? '<p class="bst">再挑戦（初見の記録はそのまま）</p>' : '') +
      (bad.length ? '<h3>まちがえた問題</h3><ul class="jl">' + bad.map(item).join('') + '</ul>' : '') +
      (uns.length ? '<h3>迷った問題</h3><ul class="jl">' + uns.map(item).join('') + '</ul>' : '') + '</div>' +
      '<div class="foot jf">' + (bad.length ? '<button class="cta" id="jAgain">まちがいをもう一度</button>' : '') +
      '<button class="' + (bad.length ? 'sub' : 'cta') + '" id="jMore">次の' + (S.set.jn || 5) + '問</button><button class="lnk" id="jBack">もどる</button></div>';
    var sc = r.sc, back = JB || home;
    if ($('jAgain')) $('jAgain').onclick = function () { Snd.next(); JX.start(bad, sc, true); jq(); };
    $('jMore').onclick = function () { jgo(sc === 'weak' && !JX.weakCount('all') ? 'all' : sc, S.set.jn || 5, back); };
    $('jBack').onclick = function () { Snd.tap(); JX.quit(); back(); };
    each('judge', '[data-set]', function (b) {
      b.onclick = function () {
        Snd.tap(); JX.quit();
        var L = D.LESSONS.filter(function (L) { return L.sets.some(function (x) { return x.id === b.dataset.set; }); })[0];
        PICK[L.n] = L.sets.map(function (x) { return x.id; }).indexOf(b.dataset.set); lesson(L.n);
      };
    });
    /* まとめて打ち上げる：正解1問に1発。初見の正解は大きく、全問正解なら最後に仕掛け花火 */
    var big = pick(Sky.RARE);
    if (all) Snd.grand(); else if (ok.length) Snd.ok(6);
    finale($('judge').querySelector('.fin'), ok.length / ids.length, ok.map(function (x, i) {
      var j = JX.J[x], c = DX.POINTS.filter(function (p) { return p.id === j.set; })[0].col, first = fr.indexOf(x) >= 0 && !r.retry;
      return { id: x, cols: [c, first ? '#ffd35c' : '#fff3c4'], size: first ? 1.4 : 1, shape: all && i >= ok.length - 3 ? big : pick(Sky.SOLO), delay: 300 + i * 260 };
    }));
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

  window.TR = { cards: function (steps) { fresh(home); R.rev = 1; run(steps, finish); }, get C() { return C; }, get J() { return JX; }, get XM() { return XM; }, jgo: function (sc, n) { jgo(sc, n, home); }, jq: function () { jq(); }, home: home, lesson: lesson, rev: rev, ride: ride, choose: choose, get R() { return R; }, day: function (n) { off += n * 864e5; home(); }, reset: function () { localStorage.removeItem(KEY); localStorage.removeItem(XKEY); location.reload(); } };
  if (location.hash === '#fireworks') conf(); else home();
})();
