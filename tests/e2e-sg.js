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
  for (var idle = 0; idle < 200 && n < 600; ) {
    await sleep(12);
    if (!$('home').hidden) return { ok: !!st.lessons[id].done, screens: n, rec: st.lessons[id], log: log, issues: issues };
    var go = $('foot').querySelector('.go.act') || $('foot').querySelector('.go'), t = $('panel').innerText + '｜' + $('foot').innerText;
    if (t !== last) { last = t; n++; log.push(t); if ($('panel').scrollWidth > $('panel').clientWidth + 1) issues.push('横はみ出し：' + t.slice(0, 40)); if (window.overlaps) overlaps($('play')).forEach(function (o) { issues.push(o); }); }
    if (go) { go.click(); idle = 0; continue; }
    var op = Array.from(document.querySelectorAll('#panel .opt')).filter(function (b) { return b.onclick && !b.classList.contains('ng'); }), key = Array.from(document.querySelectorAll('.keys button')).filter(function (b) { return b.onclick; });
    if (op.length) { var o = pick(op); if (o) { o.click(); idle = 0; continue; } }
    if (key.length) { var c = (document.querySelector('.calc') || {}).textContent.match(/(\d) × 7/); if (c) { key.filter(function (b) { return +b.textContent === +c[1] * 7 % 10; })[0].click(); idle = 0; continue; } }
    idle++;
  }
  return { ok: false, stuck: last, screens: n, log: log, issues: issues };
  function pick(op) { /* 正解の印は画面にないので、しらみつぶし。'wrong' なら後ろから、ふつうは前から */ return how === 'wrong' ? op[op.length - 1] : op[0]; }
};
