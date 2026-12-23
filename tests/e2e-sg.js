/* ヌケアナの通しテスト。sg.html?sandbox&mute&fast で開き、この script を読み込んで
 *   await sgE2E("q4")               … 前の選択肢から順に、正解するまで選ぶ
 *   await sgE2E("q13", "wrong")     … 後ろの選択肢から順に
 *   await sgE2E('q4', '', 'review') … 確かめ（復習）
 * 返り値 { ok, screens, log, issues }。log は画面ごとの文（校閲用）、issues は重なり・はみ出し */
window.sgE2E = async function (id, how, mode) {
  var log = [], issues = [], last = '', n = 0, $ = function (i) { return document.getElementById(i); };
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var k = SG.cases.filter(function (c) { return c.id === id; })[0], st = SG.state();
  if (mode === 'review') st.lessons[id] = { done: true, next: 1 }; else delete st.lessons[id];
  SG.home();
  Array.from(document.querySelectorAll('.case')).filter(function (b) { return b.textContent.indexOf(k.title) >= 0; })[0].click();
  for (var idle = 0; idle < 200 && n < 900; ) {
    await sleep(12);
    if (!$('home').hidden) return { ok: !!st.lessons[id].done, screens: n, rec: st.lessons[id], log: log, issues: issues };
    var go = $('goHome') || $('foot').querySelector('.go.act') || $('foot').querySelector('.go'), t = $('panel').innerText + '｜' + $('foot').innerText;
    if (t !== last) { last = t; n++; log.push(t); if ($('panel').scrollWidth > $('panel').clientWidth + 1) issues.push('横はみ出し：' + t.slice(0, 40)); if (window.overlaps) overlaps($('panel')).concat(overlaps(document.querySelector('.bar'))).forEach(function (o) { if (!/^mark「.*× mark「/.test(o)) add(o); });   /* 折り返した印どうしは、四角で測ると重なって見えるだけ */ art(); seen(go); }
    if (go) { go.click(); idle = 0; continue; }
    var op = Array.from(document.querySelectorAll('#panel .opt')).filter(function (b) { return b.onclick && !b.classList.contains('ng'); }), key = Array.from(document.querySelectorAll('.keys button')).filter(function (b) { return b.onclick; });
    if (op.length) { var o = pick(op); if (o) { o.click(); idle = 0; continue; } }
    if (key.length) { var kb = document.querySelector('.keys').dataset, want = kb.a[+kb.i || 0]; key.filter(function (b) { return b.textContent === want; })[0].click(); idle = 0; continue; }
    idle++;
  }
  return { ok: false, stuck: last, screens: n, log: log, issues: issues };
  /* 絵の中の文字：自分の箱・画面からのはみ出しと、文字どうしの重なり */
  function art() {
    var sv = document.querySelector('#stage svg'); if (!sv || !sv.getBoundingClientRect().height) return; var B = sv.getBoundingClientRect(), T = [];
    Array.from(sv.querySelectorAll('text')).forEach(function (t) {
      if (!t.textContent.trim() || t.closest('#kStamp,#bStamp,#wPk')) return; var r = t.getBoundingClientRect(); if (!r.width) return;
      if (r.left < B.left - 1 || r.right > B.right + 1) add('絵の文字が画面の外：' + t.textContent);
      var g = t.parentNode, q = g.tagName === 'g' && g.firstElementChild && g.firstElementChild.tagName === 'rect' && g.firstElementChild.getBoundingClientRect(); if (q && (r.left < q.left || r.right > q.right)) add('絵の文字が箱の外：' + t.textContent);
      T.push([t, r]);
    });
    T.forEach(function (a, i) { T.slice(i + 1).forEach(function (b) { if (Math.min(a[1].right, b[1].right) - Math.max(a[1].left, b[1].left) > 3 && Math.min(a[1].bottom, b[1].bottom) - Math.max(a[1].top, b[1].top) > 7) add('絵の文字が重なる：' + a[0].textContent + '×' + b[0].textContent); }); });
  }
  /* 新しく出た行・答えの下が、ボタンの下に隠れていないか */
  function seen(go) {
    if (!go) return; var pn = $('panel'), l = pn.querySelectorAll('.pts li'), fb = pn.querySelectorAll('.fb'), e = l.length ? l[l.length - 1] : fb.length ? fb[fb.length - 1] : pn.lastElementChild; if (!e) return;
    var r = e.getBoundingClientRect(), p = pn.getBoundingClientRect(); if (r.bottom > p.bottom + 2 && r.top > p.top + 12) add('下が隠れている：' + e.textContent.slice(0, 40));
  }
  function add(t) { if (issues.indexOf(t) < 0) issues.push(t); }
  function pick(op) { /* 正解の印は画面にないので、しらみつぶし。'wrong' なら後ろから、ふつうは前から */ return how === 'wrong' ? op[op.length - 1] : op[0]; }
};
/* 全部を通す：await sgAll('')・sgAll('wrong')・sgAll('', 'review')。問題のあったものだけ中身を返す */
window.sgAll = async function (how, mode, ids) {
  var out = [];
  for (var k of SG.cases.slice()) { if (ids && ids.indexOf(k.id) < 0) continue; var r = await sgE2E(k.id, how, mode); out.push(k.id + (r.ok ? ' OK ' : ' ✗止まった ' + (r.stuck || '').slice(0, 90)) + r.screens + (r.issues.length ? ' ' + JSON.stringify(r.issues) : '')); }
  return out;
};
