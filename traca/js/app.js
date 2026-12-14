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
    ['home', 'learn', 'voice', 'play', 'note', 'done', 'book', 'ride', 'pick'].forEach(function (s) { $(s).hidden = s !== id; });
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
  /* ================= ホーム ================= */
  function home() {
    Sky.clear();
    Voice.stop(); Ride.stop(); R = null; show('home');
    var st = C.streak(), all = C.CORE.length, known = C.known(), any = Object.keys(S.sn).length, full = Object.keys(S.done), pl = C.plan();
    var lead = !any ? '聞いて、まねて、打ち上げる。' : pl.review.length && C.due().length ? '先日の花火に、もう一度火をつけましょう。' : pl.set ? '新しい花火が届いています。' : '好きなだけ打ち上げてください。';
    var next = [pl.review.length ? '復習 ' + pl.review.length + '文' : '', pl.set ? '「' + pl.set.name + '」' + pl.set.ids.length + '文' : ''].filter(Boolean).join(' ＋ ');
    $('home').innerHTML = '<div id="garden">' + full.slice(-40).map(function (s, i) {
      var ps = C.petals(s), x = 6 + (i * 37 + 11) % 88, y = 4 + (i * 53 + 7) % 56;
      return '<i style="left:' + x + '%;top:' + y + '%;--a:' + col(ps[0]) + ';--b:' + col(ps[ps.length - 1]) + ';--z:' + (Sky.RARE.indexOf(S.done[s]) >= 0 ? 1.5 : 1) + '"></i>'; }).join('') +
      '<h1>¡TRACA!</h1><p class="lead">' + lead + '</p></div>' +
      '<button class="go" id="go">▶　おまかせ</button><p class="next">' + next + '</p>' +
      '<div class="pair three"><button class="sub" id="toPick">えらぶ<small>好きな練習</small></button><button class="sub" id="toRide">移動中<small>聞き流す</small></button><button class="sub" id="toBook">夜空<small>' + (Object.keys(S.lit).length || 0) + '発</small></button></div>' +
      '<p class="tally"><span>覚えた例文</span><b>' + known + '</b><small>／ ' + all + '</small><i><u style="width:' + known / all * 100 + '%"></u></i></p>' +
      '<footer><button id="memo">文法メモ</button><button id="motion" aria-pressed="' + !!S.set.calm + '">花火：' + (S.set.calm ? '控えめ' : '通常') + '</button><button id="snd">' + (S.set.snd ? '🔊 音あり' : '🔇 音なし') + '</button>' + (st > 1 ? '<span>' + st + '日つづけて来ています</span>' : '') + '</footer>';
    $('go').onclick = start; $('toRide').onclick = ride; $('toPick').onclick = function () { pick1(); }; $('toBook').onclick = book; $('memo').onclick = memo;
    $('motion').onclick = function () {
      S.set.calm = !S.set.calm; C.save();
      this.textContent = S.set.calm ? '花火：控えめ' : '花火：通常';
      this.setAttribute('aria-pressed', String(S.set.calm));
    };
    $('snd').onclick = function () { S.set.snd = S.set.snd ? 0 : 1; C.save(); home(); if (S.set.snd) Snd.next(); };
  }
  function each(id, sel, fn) { Array.prototype.forEach.call($(id).querySelectorAll(sel), fn); }

  /* ================= 1回分 =================
   *  復習（訳だけ見て置く）→ 新しいセット：覚える → シャドウイング → ディクテーション（ポイントの5語）→ 訳だけ見て続けて置く */
  function start() {
    Snd.next(); Sky.clear();
    var pl = C.plan();
    fresh(); R.set = pl.set;
    var ids = pl.review.concat(pl.set ? pl.set.ids : []), more = S.set.snd ? C.extra(ids, pl.extra) : [];
    Voice.preload(ids.concat(more)); R.more = more;
    /* 新しいセットがある日は、初めて聞く文をそのディクテーションの後ろに。ない日は復習の後ろに */
    if (pl.review.length) return run(pl.review.map(function (s) { return { s: s, full: 1, test: 1 }; }).concat(pl.set ? [] : extra()), afterReview);
    learn();
  }
  function extra() { return (R.more || []).map(function (s) { return { s: s, ear: 1, extra: 1 }; }); }
  function fresh() {
    R = { steps: [], n: 0, total: 0, combo: 0, best: 0, pops: 0, sents: [], known: 0, tk: 0, shot: 0 };
  }
  /* ---------- えらんで練習：セットと練習法を自分で組み合わせる ---------- */
  var PICK = null;
  function pick1() {
    Voice.stop(); Sky.clear(); R = null; Snd.tap(); show('pick');
    var any = C.weakest(), sets = D.SETS.slice();
    if (any.length > 5) sets.push({ name: '苦手', sub: '弱い順に5文', ids: any.slice(0, 5) }, { name: 'まぜて全部', sub: any.length + '文', ids: any });
    if (any.length) sets.push({ name: '初めて聞く文', sub: '覚えた型の確認に8文', ids: C.extra(any, 8), extra: 1 });
    PICK = sets.filter(function (x) { return PICK && x.name === PICK.name; })[0] || C.nextSet() || sets[0];
    $('pick').innerHTML = bar('練習をえらぶ') + '<div class="scroll"><div class="sets">' + sets.map(function (x, i) {
      var k = x.ids.filter(function (s) { return S.sn[s] && S.sn[s].lv === 2; }).length, m = x.ids.filter(function (s) { return S.sn[s]; }).length;
      return '<button data-i="' + i + '" aria-pressed="' + (x.name === PICK.name) + '">' + esc(x.name) + '<small>' + (x.sub || (k ? '覚えた ' + k + '／' + x.ids.length : m ? '練習中' : 'まだ')) + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="ways"><button class="sub" data-w="learn">聞く<small>文と訳を見る</small></button><button class="sub" data-w="voice">シャドウイング<small>流してまねる</small></button><button class="sub" data-w="ear">ディクテーション<small>聞いてカード</small></button><button class="sub" data-w="full">訳から<small>訳だけでカード</small></button></div>';
    $('pick').querySelector('.x').onclick = home;
    each('pick', '.sets button', function (b) { b.onclick = function () { PICK = sets[b.dataset.i]; Snd.tap(); ways(); each('pick', '.sets button', function (c) { c.setAttribute('aria-pressed', String(c === b)); }); }; });
    each('pick', '.ways button', function (b) {
      b.onclick = function () {
        Snd.next(); fresh(); R.set = PICK; R.free = 1; Voice.preload(PICK.ids);
        ({ learn: learn, voice: voice, ear: toCards, full: burst })[b.dataset.w]();
      };
    });
    /* 初めて聞く文は、先に文を見せない：ディクテーションだけ */
    function ways() { each('pick', '.ways button', function (b) { b.disabled = (!S.set.snd && /voice|ear/.test(b.dataset.w)) || (!!PICK.extra && b.dataset.w !== 'ear'); }); }
    ways();
    var on = $('pick').querySelector('[aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function leave() { if (R && R.free) pick1(); else home(); }
  function afterReview() { if (R.set) learn(); else finish(); }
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
    run(shuffle(R.set.ids).map(function (s) { return { s: s, ear: S.set.snd ? 1 : 0, extra: R.set.extra }; }).concat(R.free ? [] : extra()), R.free ? finish : burst);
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
  function memo() {
    Snd.tap(); show('book');
    $('book').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">文法メモ</b></header><div class="pts">' + D.POINTS.map(function (p) { return '<button class="pt" data-p="' + p.id + '" style="--c:' + p.col + '"><i></i><span>' + esc(p.name) + '</span></button>'; }).join('') + '</div>';
    $('book').querySelector('.x').onclick = home;
    each('book', '.pt', function (b) { b.onclick = function () { Snd.tap(); note(b.dataset.p, memo); }; });
  }

  /* ---------- フィナーレ ---------- */
  function finish() {
    var r = R; R = null; document.body.classList.remove('fever');
    wait(500).then(function () {
      if (R || $('play').hidden) return;   /* 待つあいだに✕で戻った */
      show('done');
      $('done').innerHTML = '<h1>¡Qué traca!</h1><p class="big"><b>' + r.pops + '</b>発、打ち上げました</p>' +
        (r.best >= 5 ? '<p class="bst">最高 ' + r.best + ' 連続</p>' : '') +
        '<div class="ups">' + (r.known ? '<p style="--c:#ffd35c"><i></i>覚えた例文<small>＋' + r.known + '</small></p>' : '') + (r.set && !r.free ? '<p style="--c:#a1efc6"><i></i>「' + esc(r.set.name) + '」<small>明日、もう一度出ます</small></p>' : '') + '</div>' +
        '<p class="ok">今日はここまでで大丈夫です。</p><button class="cta" id="hm">夜空にもどる</button><div class="pair"><button class="sub" id="rd">今日の文を聞く</button><button class="sub" id="mo">' + (r.free ? '練習をえらぶ' : 'つぎへ進む') + '</button></div>';
      $('hm').onclick = function () { Snd.tap(); home(); }; $('mo').onclick = r.free ? pick1 : start; $('rd').onclick = function () { ride('today'); };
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

  /* ================= 移動中 ================= */
  var RM = { mode: 'all', rep: 2 };
  function ride(mode) {
    Snd.tap(); Voice.stop();
    if (typeof mode === 'string') RM.mode = mode;
    show('ride');
    var MODES = [['all', '全部'], ['weak', '苦手多め'], ['today', '今日の文']], ids = C.playlist(RM.mode), any = C.heard().length;
    $('ride').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">移動中</b></header>' +
      '<div class="seg">' + MODES.map(function (m) { return '<button data-m="' + m[0] + '"' + (m[0] === RM.mode ? ' class="on"' : '') + '>' + m[1] + '</button>'; }).join('') + '</div>' +
      '<div class="line"><p lang="es" id="rEs"></p><p id="rJa"></p></div><div class="pg"><i id="rP"></i></div><p id="rSt" role="status"></p>' +
      '<div class="rb"><button id="rBack"><b>↺</b>もう一度</button><button id="rPlay" class="pl"><b>▶</b></button><button id="rNext"><b>⏭</b>次へ</button></div>' +
      '<div class="pair"><button class="sub" id="rSave">☆ あとで復習</button><button class="sub" id="rRep">1文を' + RM.rep + '回ずつ</button></div>';
    $('ride').querySelector('.x').onclick = home;
    each('ride', '.seg button', function (b) { b.onclick = function () { ride(b.dataset.m); }; });
    $('rRep').onclick = function () { RM.rep = RM.rep === 2 ? 1 : 2; ride(); };
    var ctl = ['rBack', 'rPlay', 'rNext', 'rSave'].map($);
    function lock(v) { ctl.forEach(function (b) { b.disabled = v; }); }
    lock(true);
    if (!ids.length) { Ride.stop(); $('rSt').textContent = !any ? '「おまかせ」で聞いた文が、ここで流れます。' : RM.mode === 'today' ? '今日はまだ文に会っていません。' : '流せる文がありません。'; return; }
    $('rSt').textContent = '音声を用意しています…';
    var cur = null;
    function mark() { $('rSave').textContent = S.save[cur] ? '★ 次の回に出します' : '☆ あとで復習'; }
    Ride.start(ids, RM.rep, function (o) {
      if (o.id && o.id !== cur) { cur = o.id; $('rEs').textContent = D.SENT[cur].es; $('rJa').textContent = D.SENT[cur].ja; mark(); }
      $('rPlay').innerHTML = '<b>' + (o.paused ? '▶' : '❚❚') + '</b>'; $('rPlay').setAttribute('aria-label', o.paused ? '再生' : '一時停止');
      $('rP').style.transform = 'scaleX(' + o.p + ')';
    }).then(function (sec) {
      if (sec == null) return;
      lock(false); $('rSt').textContent = ids.length + '文・' + Math.max(1, Math.round(sec / 60)) + '分。くり返し流れます。';
    }, function () { if (!$('ride').hidden) { $('rSt').textContent = '音声を読み込めませんでした。電波のある所で開き直してください。'; } });
    $('rPlay').onclick = function () { Ride.toggle(); }; $('rBack').onclick = function () { Ride.jump(0); }; $('rNext').onclick = function () { Ride.jump(1); };
    $('rSave').onclick = function () {
      if (S.save[cur]) delete S.save[cur]; else S.save[cur] = 1;
      C.save(); mark();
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

  window.TR = { cards: function (steps) { fresh(); R.set = { ids: [] }; R.free = 1; run(steps, finish); }, C: C, home: home, get R() { return R; }, day: function (n) { off += n * 864e5; home(); }, reset: function () { localStorage.removeItem(KEY); location.reload(); } };
  home();
})();
