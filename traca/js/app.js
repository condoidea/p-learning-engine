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
    ['home', 'play', 'note', 'done', 'book', 'ride'].forEach(function (s) { $(s).hidden = s !== id; });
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
  /* 空所つきの文。空所の幅は、いちばん長い選択肢で先に取っておく（答えても行がずれない） */
  function sentence(es, bl) {
    var out = '', rest = es;
    bl.forEach(function (b, i) {
      var m = new RegExp('(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])' + b.w + '(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])').exec(rest), at = m.index + m[1].length;
      out += words(rest.slice(0, at)) + '<span class="hole" data-i="' + i + '"><i>' + esc(b.long) + '</i><b></b></span>';
      rest = rest.slice(at + b.w.length);
    });
    return out + words(rest);
  }
  function longest(a) { return a.slice().sort(function (x, y) { return y.length - x.length; })[0]; }

  /* ================= ホーム ================= */
  var LV = ['', '習った', '別の文でも正解', '覚えた'];
  function home() {
    Sky.clear();
    Voice.stop(); Ride.stop(); R = null; show('home');
    var rev = C.due().length || C.weakList().length, news = C.fresh().length, st = C.streak(), any = Object.keys(S.pts).length, full = Object.keys(S.done);
    var lead = !any ? '例文1つが、花火1発。<br>まずは2色、打ち上げましょう。' : rev ? 'おかえりなさい。<br>先日の花火に、もう一度火をつけましょう。' : news ? '次の色の花火が届いています。' : '今日の復習は済んでいます。<br>好きなだけ打ち上げてください。';
    $('home').innerHTML = '<div id="garden">' + full.slice(-40).map(function (s, i) {
      var ps = C.petals(s), x = 6 + (i * 37 + 11) % 88, y = 4 + (i * 53 + 7) % 56;
      return '<i style="left:' + x + '%;top:' + y + '%;--a:' + col(ps[0]) + ';--b:' + col(ps[ps.length - 1]) + ';--z:' + (Sky.RARE.indexOf(S.done[s]) >= 0 ? 1.5 : 1) + '"></i>'; }).join('') +
      '<h1>¡TRACA!</h1><p class="lead">' + lead + '</p></div>' +
      '<button class="go" id="go">▶　打ち上げる<small>約5分</small></button>' +
      '<div class="pair"><button class="sub" id="toRide">🎧 移動中<small>聞き流す</small></button><button class="sub" id="toBook">✳ 私の夜空<small>' + (Object.keys(S.lit).length || 0) + '発</small></button></div>' +
      '<h2>第15課　線過去<span class="dots" aria-hidden="true">' + D.POINTS.map(function(p){ return C.learned(p.id) ? '●' : '○'; }).join('') + '</span></h2><div class="pts">' + D.POINTS.map(function (p) {
        var c = S.pts[p.id];
        return '<button class="pt lv' + (c ? c.lv : 0) + '" data-p="' + p.id + '" style="--c:' + p.col + '"' + (c ? '' : ' disabled') + '><i></i><span>' + esc(p.name) + '</span><small>' + (c ? LV[c.lv] : 'これから') + '</small></button>';
      }).join('') + '</div>' +
      '<footer><button id="motion" aria-pressed="' + !!S.set.calm + '">花火：' + (S.set.calm ? '控えめ' : '通常') + '</button><button id="snd">' + (S.set.snd ? '🔊 音あり' : '🔇 音なし') + '</button>' + (st > 1 ? '<span>' + st + '日つづけて来ています</span>' : '') + '</footer>';
    $('go').onclick = start; $('toRide').onclick = ride; $('toBook').onclick = book;
    $('motion').onclick = function () {
      S.set.calm = !S.set.calm; C.save();
      this.textContent = S.set.calm ? '花火：控えめ' : '花火：通常';
      this.setAttribute('aria-pressed', String(S.set.calm));
    };
    $('snd').onclick = function () { S.set.snd = S.set.snd ? 0 : 1; C.save(); home(); if (S.set.snd) Snd.next(); };
    each('home', '.pt', function (b) { b.onclick = function () { Snd.tap(); note(b.dataset.p, true); }; });
  }
  function each(id, sel, fn) { Array.prototype.forEach.call($(id).querySelectorAll(sel), fn); }

  /* ================= 1回分 ================= */
  function start() {
    Snd.next(); Sky.clear();
    var pl = C.plan({ sound: !!S.set.snd });
    R = { news: pl.news.length, steps: pl.steps, used: pl.used, total: Math.max(6, pl.total), n: 0, combo: 0, best: 0, right: 0, sents: [], ups: [], fever: 0, fevered: false, tk: 0, retry: {} };
    $('rope').innerHTML = Array.apply(null, Array(R.total)).map(function () { return '<i></i>'; }).join('');
    combo();
    preload(); step();
  }
  function preload() {
    var ids = []; R.steps.forEach(function (s) {
      if (s.t === 'q') ids.push(s.q.s);
      if (s.t === 'probe') { C.PB[s.p].see.forEach(function (x) { ids.push(x); }); D.QS.forEach(function (q) { if (q.p === s.p) ids.push(q.s); }); }
    });
    Voice.preload(ids);
  }
  function combo() { var e = $('combo'); e.textContent = R.combo > 1 ? R.combo : ''; e.className = R.fever ? 'fev' : R.combo > 1 ? 'on' : ''; if (R.combo > 1) e.animate([{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }
  function fuse() {                                   /* 1問ごとに、上の爆竹が1つはじける */
    if (R.n >= R.total - 1) return;
    var i = $('rope').children[R.n]; R.n++;
    i.className = 'out'; var r = i.getBoundingClientRect(); Sky.crackle(r.left + r.width / 2, r.top + r.height / 2, '#ff5d73');
  }
  function step() {
    var s = R.steps.shift();
    if (!s) {
      /* 腕試しで飛ばせて時間が余ったら、次のツボへ進む */
      var nx = C.fresh()[0];
      if (!R.news || !nx || R.total - R.n < 4) return finish();
      R.steps = [{ t: 'probe', p: nx }, { t: 'mix', ps: [nx] }]; preload(); return step();
    }
    if (s.t === 'probe') return probe(s);
    if (s.t === 'note') return note(s.p, false, function () { C.learn(s.p); step(); });
    if (s.t === 'mix') {
      var qs = [], snd = !!S.set.snd;
      s.ps.forEach(function (p) {
        var ear = snd ? C.choose(p, 1, R.used, function (q) { return q.r === 'x' && q.k === 'ear'; }) : [];
        qs = qs.concat(ear, C.choose(p, 2 - ear.length, R.used, function (q) { return q.r === 'x' && q.k !== 'ear'; }));
      });
      R.steps = C.spread(qs).map(function (q) { return { t: 'q', q: q }; }).concat(R.steps);
      return step();
    }
    if (!R.fevered && R.combo >= 5 && !s.retry) return fever(s);
    ask(s);
  }
  /* 🔥 FEVER：ツボだけを8問連発。外しても連続は切れない */
  function fever(first) {
    var qs = [], late = [], p = 0;
    [first].concat(R.steps).forEach(function (s) { if (s.t === 'q' && s.q.k !== 'ear' && !s.retry && !p && qs.length < 8) qs.push(s); else { if (s.t !== 'q') p = 1; late.push(s); } });
    D.POINTS.filter(function (x) { return C.learned(x.id); }).map(function (x) { return x.id; }).sort(function (a, b) { return S.pts[a].s - S.pts[b].s; }).forEach(function (id) {
      if (qs.length < 8) qs = qs.concat(C.choose(id, Math.min(2, 8 - qs.length), R.used, function (q) { return q.k !== 'ear'; }).map(function (q) { return { t: 'q', q: q }; }));
    });
    R.fevered = true;
    if (qs.length < 5) { R.steps.unshift(first); return step(); }
    R.steps = qs.concat(late); R.fever = qs.length;
    document.body.classList.add('fever'); Snd.fever(); slam('¡FEVER!', qs.length + '連発');
    for (var i = 0; i < 7; i++) Sky.shoot({ x: innerWidth * (0.12 + i * 0.127), y: innerHeight * (0.12 + (i % 2) * 0.1), cols: [D.POINTS[i].col, '#fff3c4'], size: 1, delay: 300 + i * 70 });
    wait(1150).then(function () { if (R) step(); });
  }
  function slam(t, sub) {
    var e = $('slam'); e.innerHTML = '<b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    e.getAnimations().forEach(function (a) { a.cancel(); });
    e.animate([{ opacity: 0, transform: 'scale(2.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 1, transform: 'scale(1.05)', offset: 0.78 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 1150, easing: 'ease-out' });
  }

  /* 腕試し：採点しない。2問とも正解なら、説明を飛ばす */
  function probe(s) {
    var qs = C.choose(s.p, 2, R.used, function (q) { return q.r === 'x' && q.k !== 'ear'; });
    function go(i) {
      ask({ t: 'q', q: qs[i], probe: 1, i: i, done: function (ok) {
        if (ok && i === 0) return go(1);
        if (ok) { C.learn(s.p, true); R.ups.push([s.p, 'もう知っていた']); return step(); }
        R.steps = [{ t: 'note', p: s.p }].concat(C.choose(s.p, 3, R.used, function (q) { return q.r === 'm'; }).map(function (q) { return { t: 'q', q: q }; }), R.steps);
        step();
      } });
    }
    go(0);
  }

  /* ---------- 問題 ---------- */
  function ask(s) {
    var run = R, q = s.q, se = D.SENT[q.s], my = ++R.tk, locked = false, at = 0, picked = [];
    show('play'); if (R.fever) document.body.classList.add('fever');
    Voice.stop();
    $('play').style.setProperty('--c', col(q.p));
    var head = s.probe ? '<b>腕試し</b> 知らなくて大丈夫。採点しません' : s.retry ? '<b>もう一度</b> ' + (q.k === 'ear' ? esc(q.q) : 'さっきの文') : q.k === 'ear' ? '<b>耳で</b> ' + esc(q.q) : q.k === 'two' ? '<b>2つ</b> 左から順にえらぶ' : '合う形をえらぶ';
    $('ask').innerHTML = head;
    var bl = q.k === 'two' ? q.bl.map(function (b) { return { w: b[0], long: longest([b[0], b[1]]), opts: [[b[0]], [b[1], b[2]]] }; }) : q.k === 'gap' ? [{ w: q.opts[0][0], long: longest(q.opts.map(function (o) { return o[0]; })), opts: q.opts }] : [];
    $('ja').textContent = q.k === 'ear' ? '' : se.ja;
    $('es').className = se.es.length > 80 ? 'long' : '';
    $('es').innerHTML = q.k === 'ear' ? '<button class="ear" id="again" aria-label="もう一度聞く">🔊<small>もう一度聞く</small></button>' : '<p>' + sentence(se.es, bl) + '</p>';
    if (q.k === 'ear') {
      $('again').onclick = function () { Voice.play(q.s); };
      wait(250).then(function () { return Voice.ready(q.s); }).then(function (ok) { if (R !== run || !R || R.tk !== my || locked) return; if (ok) Voice.play(q.s); else { R.tk++; step(); } });
    }
    opts();
    function hole(i) { return $('es').querySelector('.hole[data-i="' + i + '"]'); }
    function opts() {
      guard();
      var os = shuffle(q.k === 'ear' ? q.opts : bl[at].opts);
      each('es', '.hole', function (h) { h.classList.toggle('now', +h.dataset.i === at); });
      $('deck').className = q.k === 'ear' ? 'col' : 'n' + os.length;
      $('deck').innerHTML = os.map(function (o, i) { return '<button class="op" data-i="' + i + '">' + esc(o[0]) + '</button>'; }).join('');
      each('deck', '.op', function (b) { b.onclick = function () { if (locked) return; choose(os[b.dataset.i], b); }; });
    }
    function choose(o, b) {
      var good = !o[1], r = b.getBoundingClientRect();
      picked.push(o);
      if (q.k !== 'ear') { var h = hole(at); h.querySelector('b').textContent = o[0]; h.classList.add(good ? 'ok' : 'ng'); h.classList.remove('now'); }
      if (good && q.k === 'two' && at === 0) { at = 1; Snd.half(); opts(); return; }
      locked = true;
      each('deck', '.op', function (x) { x.disabled = true; });
      if (good) win(b, r); else lose(o, b);
    }
    function win(b, r) {
      b.classList.add('ok');
      each('deck', '.op', function (x) { if (x !== b) x.classList.add('dim'); });
      R.right++; if (!s.retry) R.combo++; R.best = Math.max(R.best, R.combo);
      var rare = Math.random() < 0.1, shape = rare ? pick(Sky.RARE) : pick(Sky.SOLO);
      var res = C.answer(q, true, { probe: s.probe, retry: s.retry, shape: shape });
      if (R.sents.indexOf(q.s) < 0) R.sents.push(q.s);
      if (res.lv) R.ups.push([q.p, LV[res.lv]]);
      var size = Math.min(1.7, 0.9 + R.combo * 0.06) + (R.fever ? 0.2 : 0), big = res.lv === 3 || (res.full && C.petals(q.s).length > 1);
      combo(); fuse();
      var air = $('air').getBoundingClientRect(), y = Math.max(47, air.top + air.height * 0.42);
      Sky.shoot({ x0: r.left + r.width / 2, y0: r.top, x: innerWidth * (0.35 + Math.random() * 0.3), y: y, cols: big ? C.petals(q.s).map(col).concat('#fff3c4') : [col(q.p), '#fff3c4'], size: big ? 1.7 : size, shape: res.full || shape });
      if (big) { Snd.grand(); slam(res.lv === 3 ? '¡Tuyo!' : '¡Completa!', res.lv === 3 ? 'このツボを覚えた' : 'この文のツボ、全部点灯'); }
      else Snd.ok(R.combo);
      if (R.fever) { Sky.shoot({ cols: [pick(D.POINTS).col, col(q.p)], size: 0.9, delay: 160 }); }
      if (q.k === 'ear') reveal();
      var fast = R.fever && !big, go = function () { if (R !== run || !R || R.tk !== my) return; R.tk++; Voice.stop(); next(true); };
      /* 正解したら文の音声を1回。終わると次へ。専用ボタンでも進める */
      if (fast) wait(800).then(go);
      else {
        var t0 = performance.now();
        Voice.play(q.s, big ? 0.95 : 0.74).then(function (full) { var d = performance.now() - t0; return wait(Math.max(full ? 250 : 0, (big ? 1500 : 1000) - d)); }).then(go);
        $('actions').innerHTML = '<button class="cta" id="advance">つぎへ</button>';
        $('advance').onclick = go;
        guard();
      }
    }
    function reveal() { $('es').innerHTML = '<p>' + words(se.es) + '</p>'; $('ja').textContent = se.ja; }
    function lose(o, b) {
      b.classList.add('ng'); Snd.ng();
      if (!s.probe) { if (!R.fever && !s.retry) R.combo = 0; combo(); }
      C.answer(q, false, { probe: s.probe, retry: s.retry });
      if (R.sents.indexOf(q.s) < 0) R.sents.push(q.s);
      if (!s.probe) { fuse(); R.retry[q.id] = (R.retry[q.id] || 0) + 1; if (R.retry[q.id] < 3) R.steps.splice(Math.min(3, endOfQs()), 0, { t: 'q', q: q, retry: 1 }); }
      wait(420).then(function () {
        if (R !== run || !R || R.tk !== my) return;
        var right = q.k === 'ear' ? q.opts[0][0] : bl[at].opts[0][0];
        if (q.k === 'ear') reveal();
        else { var h = hole(at); h.className = 'hole ok'; h.querySelector('b').textContent = bl[at].w; if (q.k === 'two' && at === 0) { hole(1).classList.add('ok'); hole(1).querySelector('b').textContent = bl[1].w; } }
        $('deck').className = 'fb';
        $('deck').innerHTML = '<p class="ab"><span class="you">✕ ' + esc(o[0]) + '</span><span class="it">○ ' + esc(right) + '</span></p><p class="why">' + o[1] + '</p>';
        guard();
        $('actions').innerHTML = '<button class="cta" id="nx">' + (s.probe ? 'くわしく見る' : 'つぎへ') + '</button>';
        if (S.set.snd) {
          $('deck').insertAdjacentHTML('beforeend', '<button class="listen">▷ もう一度聞く</button>');
          $('deck').querySelector('.listen').onclick = function () { Voice.play(q.s); };
        }
        $('nx').onclick = function () { if (R !== run || !R || R.tk !== my) return; R.tk++; Snd.tap(); Voice.stop(); next(false); };
        Voice.play(q.s, 0.15);
      });
    }
    function endOfQs() { var i = 0; while (i < R.steps.length && R.steps[i].t === 'q') i++; return i; }
    function next(ok) {
      $('play').onclick = null;
      if (R.fever && --R.fever === 0) document.body.classList.remove('fever');
      if (s.done) s.done(ok); else step();
    }
  }

  /* ---------- 説明：文を見る → 1つずつ ---------- */
  function table(n) {
    if (n.t3) return '<table class="t3">' + n.t3.map(function (r, i) { return '<tr>' + r.map(function (c, k) { return i && k ? '<td lang="es">' + c + '</td>' : '<th>' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>';
    return '<table><caption>' + n.t[0] + '</caption>' + n.t[1].map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';
  }
  function note(pid, read, done) {
    var p = C.PB[pid], i = read ? p.note.length : 1, my = R ? ++R.tk : 0;
    show('note'); $('note').style.setProperty('--c', p.col);
    $('note').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">' + esc(p.name) + '</b></header><div class="scroll"><div class="see">' +
      p.see.map(function (s) { var e = D.SENT[s]; return '<div class="ex"><button class="sp" data-s="' + s + '" aria-label="聞く">🔊</button><div><p lang="es">' + words(e.es) + '</p><small>' + esc(e.ja) + '</small></div></div>'; }).join('') +
      '</div><ul id="lines"></ul></div><button class="cta" id="nn"></button>';
    function li(n) { var e = document.createElement('li'); if (typeof n !== 'string') e.className = 'tb'; e.innerHTML = typeof n === 'string' ? n : table(n); $('lines').appendChild(e); return e; }
    function label() { $('nn').textContent = read ? 'とじる' : i < p.note.length ? 'つぎへ' : '撃ってみる'; }
    p.note.slice(0, i).forEach(li); label();
    each('note', '.sp', function (b) { b.onclick = function () { Voice.play(b.dataset.s); }; });
    $('note').querySelector('.x').onclick = home;
    $('nn').onclick = function () {
      guard();
      if (read) { Snd.tap(); return home(); }
      if (i < p.note.length) {
        Snd.tap(); var e = li(p.note[i++]); label();
        e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
        e.scrollIntoView({ block: 'end', behavior: 'smooth' }); return;
      }
      Snd.next(); Voice.stop(); done();
    };
    if (!read) wait(300).then(function () { if (R && R.tk === my) Voice.play(p.see[0]); });
  }

  /* ---------- フィナーレ ---------- */
  function finish() {
    var ups = {}, r = R; R = null; document.body.classList.remove('fever');
    r.ups.forEach(function (u) { ups[u[0]] = u[1]; });
    var rest = Array.prototype.filter.call($('rope').children, function (i) { return !i.className; });
    rest.forEach(function (i, k) { setTimeout(function () { i.className = 'out'; var b = i.getBoundingClientRect(); Sky.crackle(b.left + b.width / 2, b.top + 8, '#ff5d73'); Snd.pop(); }, k * 80); });
    wait(rest.length * 80 + 150).then(function () {
      show('done');
      $('done').innerHTML = '<h1>¡Qué traca!</h1><p class="big"><b>' + r.sents.length + '</b>発、打ち上げました</p>' +
        (r.best >= 5 ? '<p class="bst">最高 ' + r.best + ' 連続</p>' : '') +
        (Object.keys(ups).length ? '<div class="ups">' + Object.keys(ups).map(function (p) { return '<p style="--c:' + col(p) + '"><i></i>' + esc(C.PB[p].name) + '<small>' + ups[p] + '</small></p>'; }).join('') + '</div>' : '') +
        '<p class="ok">今日はここまでで大丈夫です。</p><button class="cta" id="hm">夜空にもどる</button><div class="pair"><button class="sub" id="rd">🎧 今日の文を聞く</button><button class="sub" id="mo">🎆 もう1回</button></div>';
      $('hm').onclick = function () { Snd.tap(); home(); }; $('mo').onclick = start; $('rd').onclick = function () { ride('today'); };
      var show1 = r.sents.slice(0, 14);
      show1.forEach(function (s, i) {
        var solo = Math.max(0, show1.length - 4);
        var dl = i < solo ? i * 310 : solo * 310 + (solo ? 350 : 0) + (i - solo) * 125;
        Sky.shoot({ x: innerWidth * (0.14 + (i * 0.31) % 0.72), y: innerHeight * (0.1 + (i * 0.17) % 0.2), cols: C.petals(s).map(col).concat('#fff3c4'), size: i < show1.length - 4 ? 1 : 1.6, shape: S.done[s], delay: dl });
      });
    });
  }

  /* ================= 私の夜空 ================= */
  function book() {
    Snd.tap(); show('book');
    var ids = Object.keys(D.SENT).filter(function (s) { return S.lit[s]; }).reverse();
    $('book').innerHTML = '<header class="bar"><button class="x" aria-label="もどる">✕</button><b class="nt">私の夜空</b></header><div class="space"></div>' +
      (ids.length ? '<p class="cap">タップすると、音声といっしょに上がります。点は、その文のツボです。</p>' : '<p class="cap">打ち上げた例文が、ここに集まります。</p>') +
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
    if (!ids.length) { Ride.stop(); $('rSt').textContent = !any ? '「打ち上げる」で習った文が、ここで流れます。' : RM.mode === 'today' ? '今日はまだ文に会っていません。' : '流せる文がありません。'; return; }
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
      var q = D.QS.filter(function (x) { return x.s === cur && C.learned(x.p); })[0];
      if (S.save[cur]) { if (q && S.save[cur] === 1) delete S.weak[q.id]; delete S.save[cur]; }
      else if (q) { S.save[cur] = S.weak[q.id] ? 2 : 1; if (!S.weak[q.id]) S.weak[q.id] = C.today() - 1; }
      else { $('rSave').textContent = 'この文は聞くだけの文です'; return; }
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
  $('quit').onclick = function () { $('play').onclick = null; Snd.tap(); home(); };
  $('stars').innerHTML = Array.apply(null, Array(46)).map(function (_, i) { return '<i style="left:' + (i * 61 % 100) + '%;top:' + (i * 37 % 72) + '%;opacity:' + (0.25 + (i * 7 % 10) / 16) + '"></i>'; }).join('');

  window.TR = { C: C, home: home, get R() { return R; }, day: function (n) { off += n * 864e5; home(); }, reset: function () { localStorage.removeItem(KEY); location.reload(); } };
  home();
})();
