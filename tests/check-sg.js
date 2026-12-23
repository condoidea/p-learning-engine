/* ヌケアナ（sg/）の教材チェック。台本を画面なしで最後まで流し、問いの形を調べる。
 *   node tests/check-sg.js          … チェックだけ
 *   node tests/check-sg.js --dump   … 出てくる文を順に書き出す（校閲用）
 *   node tests/check-sg.js --text <問題冊子のテキスト> … 載せた問題文が原文と同じかも照らす（空白は無視） */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dump = process.argv.includes('--dump'), ti = process.argv.indexOf('--text');
const cases = [], errs = [], said = [], say = t => { said.push(String(t)); if (dump) console.log(t); };
const files = fs.readdirSync(path.join(__dirname, '../sg/js')).filter(f => /^q\d+\.js$/.test(f)).map(f => path.join(__dirname, '../sg/js', f));
const win = { SG: { add: k => cases.push(k) } }; win.window = win; vm.createContext(win);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../sg/js/kit.js'), 'utf8'), win);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../sg/js/words.js'), 'utf8'), win); const WORDS = win.SG.words.all;
const ANS = 'ウアアエウアエイイイアウエクエ';   /* 公式の解答例（令和8年度 問1〜問15） */
files.forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), win, { filename: f }));
const node = () => ({ getAttribute() { return '0'; }, setAttribute() {}, removeAttribute() {}, style: {}, set innerHTML(v) {}, set textContent(v) {} });
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\*\*/g, '');
function player(id) {
  let asks = 0;
  const bad = m => errs.push(id + '：' + m), noop = async () => {};
  const P = {
    stage: { set innerHTML(v) {}, get innerHTML() { return 'x'; }, querySelector: node, querySelectorAll: () => [] }, mouse: () => '', snd: new Proxy({}, { get: () => () => {} }),
    tween: async (ms, fn) => fn(1), wait: noop, act: async l => say('  ［' + l + '］'), next: noop, showPaper() {}, clear() {},
    letter: async (t, f) => say('依頼：' + t + '（' + f + '）'), note: t => say('　' + strip(t)), end: noop,
    say: async (t, L) => { say('■ ' + t); if (L.length > 6) bad('説明が7つ以上：' + t); for (const l of L) { say('　・' + strip(Array.isArray(l) ? l[0] : l)); if (Array.isArray(l)) await l[1](); } },
    abbr: async ids => { for (const id of ids) { const w = WORDS[id]; if (!w) { bad('カードがない略語：' + id); continue; } say('▣ ' + id + '（' + w.yomi + '） ' + w.rows.map(x => x[0] + '=' + x[1] + ' ' + x[2]).join('／')); [w.to].concat(w.more).forEach(l => say('　・' + strip(l))); } },
    num: async c => { say('？ ' + c.q + c.calc + ' → ' + c.a); if (!c.hint) bad('ヒントがない：' + c.q); },
    ask: async c => {
      asks++; say('？ ' + strip(c.q));
      const ok = c.o.filter(o => o.ok), ts = c.o.map(o => o.t);
      c.o.forEach(o => say('　' + (c.guess ? '・' : o.ok ? '○ ' : '× ') + (o.k ? o.k + ' ' : '') + strip(o.t) + (o.why ? '\n　　→ ' + strip(o.why) : '')));
      if (c.exam) { const n = +c.tag.match(/問(\d+)/)[1]; if (ok[0].k !== ANS[n - 1]) bad('公式の正解と違う：' + ok[0].k); }
      if (new Set(ts).size !== ts.length) bad('同じ選択肢がある：' + c.q);
      if (!c.guess) { if (ok.length !== 1) bad('正解が' + ok.length + '個：' + c.q); c.o.forEach(o => { if (!o.why) bad('理由がない：' + o.t); }); if (c.run) for (const o of c.o) await c.run(o); return ok[0]; }
      return c.o.find(o => o.id === 'b') || c.o[0];
    },
    mark: async c => {
      asks++; say('？（全部見つける） ' + strip(c.q)); c.o.forEach(o => { say('　' + (o.hit ? '○ ' : '× ') + strip(o.t) + '\n　　→ ' + strip(o.why)); if (!o.why) bad('理由がない：' + o.t); if (c.each) c.each(o); });
      if (!c.o.some(o => o.hit) || c.o.every(o => o.hit)) bad('全部見つける問いの当たり外れがおかしい：' + c.q);
    },
    bits: async c => { asks++; say('？ ' + strip(c.q)); for (let i = 0; i < 8; i++) { c.at(i); c.on(i, c.mask[i] === '1' ? c.ip[i] : '0'); } },
    pins: async L => { if (L.length !== 4) bad('ピンが4本でない'); for (const x of L) { say('【' + x.tag + '】' + strip(x.orig)); await P.ask(x); } },
    recall: async L => { L.forEach(x => { say('思い出す：' + strip(x.q) + '\n　→ ' + strip(x.a)); if (!/\*\*/.test(x.a)) bad('答えの要点に印がない：' + x.q); }); return 0; }
  };
  return { P, asks: () => asks };
}
(async () => {
  for (const k of cases) {
    said.length = 0; const pl = player(k.id); say('\n===== ' + k.no + '「' + k.title + '」');
    for (const f of k.phases) await f(pl.P);
    say('\n--- 確かめ（復習）'); await k.review(pl.P); say('締め：' + k.bye);
    /* 説明のないアルファベットの略語（2文字以上の大文字）が残っていないか。カードの中の比較用の語と、会社名などは除く */
    const OK = /^(IDS|SLA|CEO|NPO|AC|RT|JP|DE|TCP)$/, un = new Set(); (said.join('\n').match(/(?<![A-Za-z\/])[A-Z]{2,}(?:\/[A-Z]{2,})?(?![A-Za-z])/g) || []).forEach(a => { if (!WORDS[a] && a !== 'JPCERT' && !OK.test(a)) un.add(a); });
    if (un.size) errs.push(k.id + '：説明のない略語：' + [...un].join('、'));
    console.log(k.id + '：場面' + k.phases.length + '・問い' + pl.asks());
  }
  if (ti > 0) {
    const n = s => s.replace(/－ ?\d+ ?－/g, '').replace(/[\s　]/g, '').replace(/a[123]|[\[\]]/g, '');   /* 表の a1・a2 は、取り出したテキストでは文の途中に混ざる */
    const src = n(fs.readFileSync(process.argv[ti + 1], 'utf8')), all = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const quoted = [...all.matchAll(/'((?:[^'\\\n])*，(?:[^'\\\n])*。?)'/g)].map(m => m[1]);
    let c = 0; quoted.forEach(q => strip(q.replace(/<\/?(p|td|tr|th|table|br|b)[^>]*>/g, '\n')).split('\n').forEach(s => { s = n(s); if (s.length < 12 || !/，/.test(s) || /「問題文」/.test(s)) return; c++; if (!src.includes(s)) errs.push('原文と違う：' + s.slice(0, 60)); }));
    cases.filter(k => k.src).forEach(k => [k.src.q, ...Object.values(k.src.opt)].forEach(s => strip(s.replace(/<[^>]+>/g, '\n')).split('\n').forEach(x => { x = n(x); if (x.length < 5) return; c++; if (!src.includes(x)) errs.push(k.id + ' 原文と違う：' + x.slice(0, 60)); })));
    console.log('原文と照らした文：' + c);
  }
  errs.forEach(e => console.log('✗ ' + e)); console.log(errs.length ? errs.length + '件' : 'OK'); process.exit(errs.length ? 1 : 0);
})();
