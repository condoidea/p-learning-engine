/* =========================================================
 * numeros/js/app.js — ¿CUÁNTO? の画面
 *   ホーム → 説明のノート（1行ずつ）＋確かめ → 練習
 *   連打（全部まぜて20問）・西検形式（20問・答え合わせは最後）・苦手（まちがえたきまりだけ）
 *   まちがえた問題は3問あとにもう一度出す（その回のうちに正解させる）
 * ========================================================= */
(function () {
  'use strict';
  var SANDBOX = /[?&]sandbox\b/.test(location.search);
  var KEY = SANDBOX ? 'numeros.sandbox.v1' : 'numeros.v1';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* ---------- 記録 ---------- */
  var S = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  S.lessons = S.lessons || {}; S.weak = S.weak || {}; S.days = S.days || {}; S.mock = S.mock || [];
  if (S.speak == null) S.speak = true;
  if (S.sound == null) S.sound = true;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function day() { var t = today(); return S.days[t] || (S.days[t] = { n: 0, ok: 0 }); }

  /* ---------- 音 ---------- */
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(freq, at, dur, type, vol) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function sfx(kind, combo) {
    if (!S.sound) return;
    if (kind === 'ok') {
      var up = Math.min(combo || 0, 10) * 0.035, b = 659 * (1 + up);
      tone(b, 0, 0.16, 'triangle', 0.2); tone(b * 1.335, 0.07, 0.22, 'triangle', 0.2); tone(b * 2, 0.14, 0.35, 'sine', 0.12);
      if (combo && combo % 5 === 0) { tone(b * 1.5, 0.26, 0.2, 'triangle', 0.16); tone(b * 2.67, 0.33, 0.45, 'sine', 0.12); }
    } else if (kind === 'ng') { tone(220, 0, 0.18, 'triangle', 0.16); tone(185, 0.1, 0.28, 'triangle', 0.14); }
    else if (kind === 'tap') tone(880, 0, 0.05, 'sine', 0.06);
    else if (kind === 'fan') { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.09, 0.4, 'triangle', 0.15); }); }
  }
  /* 読み上げ（単語・短い句だけ） */
  var voice = null;
  function pickVoice() { var v = (speechSynthesis.getVoices && speechSynthesis.getVoices()) || []; voice = v.filter(function (x) { return /^es[-_]ES/i.test(x.lang); })[0] || v.filter(function (x) { return /^es/i.test(x.lang); })[0] || null; }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(text) {
    if (!window.speechSynthesis || !text) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/\s+/g, ' '));
      u.lang = 'es-ES'; if (voice) u.voice = voice; u.rate = 0.92;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function show(id) { ['home', 'note', 'play', 'done'].forEach(function (s) { $(s).hidden = s !== id; }); $('sheet').hidden = true; window.scrollTo(0, 0); }
  function fmtPts(s) { return s.replace(/__(.+?)__/g, '<span class="tip">💡 $1</span>'); }
  function lessonById(id) { return NQ.LESSONS.filter(function (L) { return L.id === id; })[0]; }

  /* ---------- ホーム ---------- */
  function topWeak(k) {
    return Object.keys(S.weak).filter(function (t) { return S.weak[t] > 0 && NQ.TAGS[t]; })
      .sort(function (a, b) { return S.weak[b] - S.weak[a]; }).slice(0, k || 3);
  }
  function home() {
    var d = S.days[today()] || { n: 0, ok: 0 };
    var total = Object.keys(S.days).reduce(function (s, k) { return s + S.days[k].n; }, 0);
    var weak = topWeak(3);
    var lastMock = S.mock[S.mock.length - 1];
    var h = '<div class="brand"><h1>¿CUÁNTO?</h1><p>西検4級の数字（100万まで）＋ 日付・時刻 ／ くり返して一夜漬け</p></div>' +
      '<div class="today"><span>今日 <b>' + d.n + '</b> 問</span><span>正解率 <b>' + (d.n ? Math.round(d.ok / d.n * 100) : 0) + '</b>%</span><span>これまで <b>' + total + '</b> 問</span></div>' +
      '<button class="big" data-go="rush">▶ 連打 20問<small>ぜんぶの範囲をまぜて。まちがえたら、すぐもう一度</small></button>' +
      '<div class="row2">' +
      (weak.length ? '<button class="btn weak" data-go="weak">🩹 苦手だけ<small>' + esc(weak.map(function (t) { return NQ.TAGS[t].name; }).join('・')) + '</small></button>'
        : '<button class="btn" data-go="weak" disabled style="opacity:.55">🩹 苦手だけ<small>まちがえると、ここに出る</small></button>') +
      '<button class="btn" data-go="mock">🎓 西検形式 20問<small>' + (lastMock ? '前回 ' + lastMock + '%・' : '') + '答え合わせは最後</small></button>' +
      '</div>' +
      '<button class="btn" data-go="sum" style="width:100%">📋 まとめ（表をぜんぶ見る）</button>' +
      '<h2 class="sec">はじめて・見直し：説明 → 練習10問</h2>';
    NQ.LESSONS.forEach(function (L, i) {
      var st = S.lessons[L.id] || {};
      h += '<button class="lesson' + (st.done ? ' ok' : '') + '" data-lesson="' + L.id + '"><span class="no">' + (st.done ? '✓' : i + 1) + '</span>' +
        '<span class="t"><strong>' + esc(L.title) + '</strong><span>' + esc(L.sub) + '</span></span>' +
        '<span class="go">' + (st.best != null ? st.best + '%' : 'はじめる') + '</span></button>';
    });
    h += '<div class="setting"><button data-set="speak">' + (S.speak ? '🔊 答えを読み上げ：オン' : '🔇 答えを読み上げ：オフ') + '</button>' +
      '<button data-set="sound">' + (S.sound ? '♪ 効果音：オン' : '♪ 効果音：オフ') + '</button></div>';
    $('home').innerHTML = h;
    show('home');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go],[data-lesson],[data-set]');
    if (!b || b.disabled) return;
    if (b.dataset.lesson) return startLesson(b.dataset.lesson);
    if (b.dataset.set) { S[b.dataset.set] = !S[b.dataset.set]; save(); return home(); }
    var g = b.dataset.go;
    if (g === 'rush') startRush();
    else if (g === 'weak') startWeak();
    else if (g === 'mock') startMock();
    else if (g === 'sum') summary();
    else if (g === 'home') home();
  });

  /* ---------- 説明のノート（1行ずつ）→ 確かめ ---------- */
  var LS = null;   /* { L, step, shown } */
  function startLesson(id) { LS = { L: lessonById(id), step: 0, shown: 1 }; renderNote(); }
  function tableHtml(t) {
    return '<table class="ntable"><tbody>' + t.map(function (r) {
      return '<tr class="say"><td>' + esc(r[0]) + '</td><td class="es" data-say="' + esc(r[1].replace(/（.*?）/g, '')) + '">' + esc(r[1]) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function renderNote() {
    var L = LS.L, st = L.steps[LS.step], n = st.note;
    var pts = n.pts.slice(0, LS.shown).map(function (p, i) { return '<li' + (i === LS.shown - 1 ? ' class="now"' : '') + '>' + fmtPts(p) + '</li>'; }).join('');
    var more = LS.shown < n.pts.length;
    $('note').innerHTML = '<div class="nhead"><button class="x" data-go="home" aria-label="ホームへ">✕</button><span class="crumb">' + esc(L.title) + '　' + (LS.step + 1) + ' / ' + L.steps.length + '</span></div>' +
      '<div class="notecard"><h3>' + esc(n.h) + '</h3>' + (n.table ? tableHtml(n.table) : '') + '<ul class="pts">' + pts + '</ul></div>' +
      '<button class="nnext" id="nNext">' + (more ? 'つぎへ ▼' : '確かめる ▶') + '</button>' +
      '<p class="nsum">表のスペイン語をタップすると読み上げ</p>';
    show('note');
    $('nNext').onclick = function () {
      sfx('tap');
      if (more) { LS.shown++; renderNote(); var li = document.querySelector('.pts li.now'); if (li && li.getBoundingClientRect().bottom > innerHeight - 90) li.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      /* 確かめの1問 → つぎのノートへ（最後のノートのあとは練習10問） */
      runQuiz({ title: L.title, mode: 'check', make: [st.check], after: function () {
        if (LS.step + 1 < L.steps.length) { LS.step++; LS.shown = 1; renderNote(); }
        else runQuiz({ title: L.title + ' の練習', mode: 'drill', lesson: L.id, make: rep(function () { return NQ.questionFor(L.id); }, 10) });
      } });
    };
  }
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-say]'); if (t) say(t.dataset.say); });
  function rep(f, n) { var a = []; for (var i = 0; i < n; i++) a.push(f); return a; }

  /* ---------- まとめ ---------- */
  function summary() {
    var h = '<h2>📋 まとめ</h2>';
    NQ.LESSONS.forEach(function (L) {
      L.steps.forEach(function (st) {
        h += '<div class="notecard"><h4>' + esc(L.title) + '</h4><h3>' + esc(st.note.h) + '</h3>' + (st.note.table ? tableHtml(st.note.table) : '') +
          '<ul class="pts">' + st.note.pts.map(function (p) { return '<li>' + fmtPts(p) + '</li>'; }).join('') + '</ul></div>';
      });
    });
    $('mbody').innerHTML = h;
    $('modal').hidden = false;
    $('modal').querySelector('.mbox').scrollTop = 0;
  }
  $('modal').addEventListener('click', function (e) { if (e.target.id === 'modal' || e.target.closest('.mclose')) $('modal').hidden = true; });

  /* ---------- 連打・苦手・西検形式 ---------- */
  var MIXW = { L1: 1, L2: 1.2, L3: 2, L4: 3, L5: 1.4, L6: 1, L7: 1 };
  function mixedOne() {
    var weak = topWeak(4);
    if (weak.length && Math.random() < 0.35) { var q = NQ.questionForTag(NQ.pickOne(weak)); if (q) return q; }
    var ids = Object.keys(MIXW), sum = ids.reduce(function (s, k) { return s + MIXW[k]; }, 0), r = Math.random() * sum;
    for (var i = 0; i < ids.length; i++) { r -= MIXW[ids[i]]; if (r <= 0) return NQ.questionFor(ids[i]); }
    return NQ.questionFor('L4');
  }
  function startRush() { runQuiz({ title: '連打', mode: 'rush', make: rep(mixedOne, 20) }); }
  function startWeak() {
    var weak = topWeak(3); if (!weak.length) return;
    /* 先にきまりを1行ずつ見せてから */
    var h = '<div class="nhead"><button class="x" data-go="home" aria-label="ホームへ">✕</button><span class="crumb">🩹 苦手だけ</span></div>' +
      '<div class="notecard"><h3>まず、きまりを思い出す</h3><ul class="pts">' +
      weak.map(function (t) { return '<li class="now"><b>' + esc(NQ.TAGS[t].name) + '</b>：' + esc(NQ.TAGS[t].rule) + '</li>'; }).join('') + '</ul></div>' +
      '<button class="nnext" id="wGo">12問 ▶</button><p class="nsum">くわしくは 📋 まとめ、またはホームの説明から</p>';
    $('note').innerHTML = h; show('note');
    $('wGo').onclick = function () {
      runQuiz({ title: '苦手', mode: 'weak', make: rep(function () { return NQ.questionForTag(NQ.pickOne(weak)) || mixedOne(); }, 12) });
    };
  }
  function startMock() {
    var mk = [];
    var plan = ['L1', 'L2', 'L2', 'L3', 'L3', 'L3', 'L3', 'L4', 'L4', 'L4', 'L4', 'L4', 'L4', 'L5', 'L5', 'L5', 'L6', 'L6', 'L7', 'L7'];
    NQ.shuffle(plan).forEach(function (id) { mk.push(function () { return NQ.questionFor(id, 'pick'); }); });
    runQuiz({ title: '西検形式', mode: 'mock', make: mk });
  }

  /* ---------- 問題を解く ---------- */
  var Z = null;
  function runQuiz(o) {
    Z = { o: o, queue: o.make.map(function (f) { return { f: f }; }), total: o.make.length, n: 0, first: 0, firstOk: 0, combo: 0, miss: [], log: [], q: null, item: null, busy: false };
    show('play');
    nextQ();
  }
  $('pQuit').onclick = function () { if (Z && Z.o.mode === 'check') { Z = null; return renderNote(); } Z = null; home(); };

  function nextQ() {
    $('sheet').hidden = true;
    if (!Z.queue.length) return finish();
    Z.item = Z.queue.shift();
    var q = Z.item.q || (Z.item.q = Z.item.f());
    if (Z.item.again) { if (q.opts) q.opts = NQ.shuffle(q.opts); if (q.tiles) q.tiles = NQ.shuffle(q.tiles); }
    Z.q = q; Z.busy = false; Z.built = [];
    var done = Z.total - Z.queue.filter(function (x) { return !x.again; }).length - (Z.item.again ? 0 : 1);
    $('pProg').style.width = Math.round(done / Z.total * 100) + '%';
    $('pCount').textContent = Z.o.mode === 'check' ? '確かめ' : (Math.min(done + 1, Z.total) + ' / ' + Z.total);
    renderCombo(false);
    renderQ();
  }
  function renderCombo(pop) {
    var c = $('pCombo');
    c.textContent = Z.combo >= 2 ? Z.combo + ' 連続' : '';
    if (pop && Z.combo >= 2) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  }
  function cardHtml(q) {
    var again = Z.item.again ? '<span class="tag">もう一度</span>' : '';
    if (q.kind === 'read') return again + '<div class="sp">' + esc(q.right) + '</div>' + (q.ja ? '<div class="ctx">（' + esc(q.ja) + '）</div>' : '');
    if (q.type === 'time') return again + '<div class="digits">' + esc(q.digits) + '</div><div class="ctx">' + (q.ctx === 'at' ? '「' + q.digits + ' に」（〜時に）' : '「今 ' + q.digits + ' です」') + '</div>';
    if (q.type === 'date' || q.type === 'year') return again + '<div class="digits" style="font-size:' + (q.digits.length > 9 ? 30 : 38) + 'px">' + esc(q.digits) + '</div>' + (q.type === 'year' ? '<div class="ctx">年の読み方</div>' : '');
    return again + '<div class="digits">' + esc(q.digits) + '</div>' + (q.noun ? '<div class="noun">' + esc(q.noun) + ' <small>（' + esc(q.ja) + '）</small></div>' : '');
  }
  function renderQ() {
    var q = Z.q;
    $('pAsk').textContent = q.kind === 'read' ? '数字は？' : q.kind === 'build' ? 'スペイン語の語を、順にタップ' :
      q.type === 'time' ? 'スペイン語で正しいのは？' : 'スペイン語のつづりとして正しいのは？';
    $('pCard').innerHTML = cardHtml(q);
    var box = $('pOpts');
    if (q.kind === 'build') {
      box.innerHTML = '<div class="line" id="bLine"></div><div class="tray" id="bTray"></div>' +
        '<div class="bactions"><button class="btn" id="bBack">↩ 1つ戻す</button><button class="btn pri" id="bOk">決定</button></div>';
      renderBuild();
      $('bBack').onclick = function () { if (Z.busy) return; Z.built.pop(); renderBuild(); };
      $('bOk').onclick = function () { if (Z.busy || !Z.built.length) return; answerBuild(); };
      return;
    }
    box.innerHTML = q.opts.map(function (o, i) {
      return '<button class="opt' + (q.kind === 'read' ? ' num' : '') + '" data-i="' + i + '">' + esc(o.text) + '</button>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('.opt'), function (b) {
      b.onclick = function () { if (!Z.busy) answerPick(+b.dataset.i); };
    });
  }
  function renderBuild() {
    var q = Z.q;
    $('bLine').innerHTML = Z.built.map(function (ti, k) { return '<button class="tile" data-k="' + k + '">' + esc(q.tiles[ti]) + '</button>'; }).join('') +
      (q.noun ? '<span class="fixed">' + esc(q.noun) + '</span>' : '');
    $('bTray').innerHTML = q.tiles.map(function (w, i) { return '<button class="tile' + (Z.built.indexOf(i) >= 0 ? ' used' : '') + '" data-t="' + i + '">' + esc(w) + '</button>'; }).join('');
    Array.prototype.forEach.call($('bTray').querySelectorAll('.tile'), function (b) {
      b.onclick = function () { if (Z.busy || b.classList.contains('used')) return; sfx('tap'); Z.built.push(+b.dataset.t); renderBuild(); };
    });
    Array.prototype.forEach.call($('bLine').querySelectorAll('.tile'), function (b) {
      b.onclick = function () { if (Z.busy) return; Z.built.splice(+b.dataset.k, 1); renderBuild(); };
    });
  }

  /* ---------- 答え合わせ ---------- */
  function mark(ok, chosen, why, tags) {
    var q = Z.q, mock = Z.o.mode === 'mock';
    var firstTry = !Z.item.again;
    if (firstTry) { Z.first++; if (ok) Z.firstOk++; }
    var d = day(); d.n++; if (ok) d.ok++;
    /* 苦手の記録 */
    if (ok) (q.tags || []).forEach(function (t) { if (S.weak[t] > 0) S.weak[t]--; });
    else (tags || q.tags || []).forEach(function (t) { S.weak[t] = (S.weak[t] || 0) + 2; });
    save();
    Z.log.push({ q: q, ok: ok, chosen: chosen, why: why, again: !firstTry });
    if (ok) { Z.combo++; } else { Z.combo = 0; if (firstTry) Z.miss.push({ q: q, chosen: chosen, why: why }); }
    if (!ok && !mock) Z.queue.splice(Math.min(3, Z.queue.length), 0, { f: null, q: q, again: true });
    if (mock) { sfx('tap'); setTimeout(nextQ, 180); return; }
    sfx(ok ? 'ok' : 'ng', Z.combo);
    renderCombo(ok);
    sheet(ok, chosen, why);
  }
  function answerPick(i) {
    var q = Z.q, o = q.opts[i];
    Z.busy = true;
    if (Z.o.mode !== 'mock') Array.prototype.forEach.call($('pOpts').querySelectorAll('.opt'), function (b, k) {
      b.classList.add(q.opts[k].ok ? 'right' : (k === i ? 'wrong' : 'dim'));
    });
    mark(!!o.ok, o.ok ? null : o.text, o.why, o.ok ? null : (o.tag ? [o.tag] : q.tags));
  }
  function answerBuild() {
    var q = Z.q, got = Z.built.map(function (i) { return q.tiles[i]; }).join(' ');
    Z.busy = true;
    var ok = got === q.words.join(' ');
    var full = got + (q.noun ? ' ' + q.noun : '');
    /* まちがいの形が、ひっかけのどれかと同じなら、その理由を出す */
    var why = null, tag = null;
    if (!ok) {
      var tr = q.type === 'year' ? NQ.yearTraps(q.n) : NQ.numTraps(q.n, q.g, q.noun);
      tr.forEach(function (t) { if (t.text === got) { why = t.why; tag = t.tag; } });
      if (!why) why = 'もう一度、語の順と形をくらべてみて';
    }
    mark(ok, ok ? null : full, why, tag ? [tag] : null);
  }
  function diffHtml(a, b, cls) {
    var bw = b.split(' ');
    return a.split(' ').map(function (w) { return bw.indexOf(w) >= 0 ? esc(w) : '<span class="' + cls + '">' + esc(w) + '</span>'; }).join(' ');
  }
  function sheet(ok, chosen, why) {
    var q = Z.q, el = $('sheet');
    var right = q.kind === 'read' ? q.digits : q.right;
    var h = '<div class="in"><div class="res">' + (ok ? '○ 正解' : '✕ ざんねん') + '</div><div class="cmp">';
    if (ok) h += '<div><span class="l">' + (q.kind === 'read' ? esc(q.digits) : '') + '</span><span class="es">' + esc(q.right) + '</span></div>';
    else {
      h += '<div><span class="l">あなた</span><span class="es">' + (q.kind === 'read' ? esc(chosen) : diffHtml(chosen, right, 'bad')) + '</span></div>' +
        '<div><span class="l">正解</span><span class="es">' + (q.kind === 'read' ? esc(q.digits) + '　<span style="font-weight:600">' + esc(q.right) + '</span>' : diffHtml(right, chosen, 'good')) + '</span></div>';
    }
    h += '</div>' + (!ok && why ? '<p class="why">' + why + '</p>' : '') +
      '<div class="acts"><button class="say" aria-label="読み上げ">🔊</button><button class="next">' + (Z.queue.length ? 'つぎへ ▶' : '結果へ ▶') + '</button></div></div>';
    el.innerHTML = h;
    el.className = 'sheet ' + (ok ? 'ok' : 'ng');
    el.hidden = false;
    el.querySelector('.say').onclick = function () { say(q.say || q.right); };
    el.querySelector('.next').onclick = function () { sfx('tap'); nextQ(); };
    if (S.speak) say(q.say || q.right);
  }

  /* ---------- 結果 ---------- */
  function finish() {
    var o = Z.o;
    if (o.mode === 'check') { var f = o.after; Z = null; return f(); }
    var pct = Z.first ? Math.round(Z.firstOk / Z.first * 100) : 0;
    if (o.mode === 'drill') { var st = S.lessons[o.lesson] || (S.lessons[o.lesson] = {}); st.done = true; st.best = Math.max(st.best || 0, pct); }
    if (o.mode === 'mock') { S.mock.push(pct); if (S.mock.length > 20) S.mock.shift(); }
    save();
    var mock = o.mode === 'mock', pass = pct >= 70;
    if (pct >= 90 || (mock && pass)) sfx('fan');
    var h = '<div class="rbig"><div class="pct ' + (pass ? 'pass' : 'fail') + '">' + pct + '%</div><p>' +
      (mock ? (pass ? '合格ライン（70%）こえ' : '合格ラインは 70%') + '・' : '') + '1回目で ' + Z.firstOk + ' / ' + Z.first + ' 問正解' +
      (!mock && Z.miss.length ? '（まちがえた問題も、その場でやり直し済み）' : '') + '</p></div>';
    if (Z.miss.length) {
      h += '<div class="miss"><h3>まちがえた問題</h3><ul>' + Z.miss.map(function (m) {
        var q = m.q, r = q.kind === 'read' ? q.digits + '（' + q.right + '）' : q.right;
        return '<li><span class="d">' + esc(q.kind === 'read' ? q.right : q.digits + (q.noun ? ' ' + q.noun : '') + (q.type === 'time' ? (q.ctx === 'at' ? ' に' : ' 今') : '')) + '</span><br>' +
          '<div>✕ <span class="yo">' + esc(m.chosen || '') + '</span></div><div>○ <span class="es" data-say="' + esc(q.say || q.right) + '">' + esc(r) + '</span></div>' +
          (m.why ? '<br><span class="w">' + m.why + '</span>' : '') + '</li>';
      }).join('') + '</ul></div>';
    } else h += '<p style="text-align:center;font-weight:800;color:var(--green)">ぜんぶ1回目で正解！</p>';
    var again = o.mode === 'drill' ? 'もう10問 ▶' : o.mode === 'mock' ? 'もう1回 西検形式 ▶' : o.mode === 'weak' ? '苦手をもう12問 ▶' : 'もう20問 ▶';
    h += '<button class="big" id="dAgain">' + again + '</button>' +
      (mock && Z.miss.length ? '<button class="btn weak" style="width:100%;margin-bottom:10px" data-go="weak">🩹 苦手だけ やる</button>' : '') +
      '<button class="btn" style="width:100%" data-go="home">ホームへ</button>';
    $('done').innerHTML = h;
    show('done');
    $('dAgain').onclick = function () {
      if (o.mode === 'drill') runQuiz({ title: o.title, mode: 'drill', lesson: o.lesson, make: rep(function () { return NQ.questionFor(o.lesson); }, 10) });
      else if (o.mode === 'mock') startMock();
      else if (o.mode === 'weak') { if (topWeak(3).length) startWeak(); else startRush(); }
      else startRush();
    };
  }

  window.numerosApp = { S: S, home: home, runQuiz: runQuiz, get Z() { return Z; } };
  home();
})();
