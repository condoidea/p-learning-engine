/* ¡TRACA! — 課の目次。data-lXX.js（第15課は build-l15.js も。第16課からは traca/materials/L16-30/make.js が作る）が登録した課（TRACA_LESSONS）を、1つの TRACA にまとめる。
 *  課を足すとき：1) data-lXX.js・build-lXX.js を作る（文と文法の id は、ほかの課と重ならない名前に。例：第14課なら 14b01）
 *                2) traca.html に2本の読み込みを足す（この行より前）  3) 下の FILES に課の番号を足す（テスト用）
 *  データのない課は、目次に「準備中」と出る */
(function (root) {
  'use strict';
  var TITLES = ['挨拶と名詞', '形容詞と ser', '指示・所有と estar', '存在と場所', '動詞と目的語', '現在形の規則動詞', '現在形の不規則動詞①', '現在形の不規則動詞②', '現在形の不規則動詞③', '人称代名詞と日付', 'gustar 型動詞と比較', '再帰動詞と無人称表現', '点過去と不規則動詞①', '点過去の不規則動詞②', '線過去',
    '過去分詞・現在完了・受身', '過去完了と関係代名詞 que', '関係代名詞のまとめ', '関係副詞・cuyo・接続詞 que', '現在分詞と進行・継続', '未来と感嘆文', '過去未来・縮小辞・絶対最上級', '未来完了・過去未来完了・電話', '接続法現在①', '接続法現在②', '接続法現在③と -mente', '接続法過去と使役', '接続法現在完了・過去完了', '命令と知覚動詞', '条件文と話法'];
  /* 目次に出す課（音声がそろった課だけ。traca.html の読み込みとそろえる） */
  var FILES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
  if (typeof module !== 'undefined') FILES.forEach(function (n) { require('./data-l' + n + '.js'); if (n === 15) require('./build-l15.js'); });
  if (typeof module !== 'undefined') require('./focus.js');
  var FOC = root.TRACA_FOCUS || {}, T = { SENT: {}, POINTS: [], QS: [], PAIRS: [], SETS: [], LESSONS: [] }, src = root.TRACA_LESSONS || {};
  TITLES.forEach(function (title, i) {
    var n = i + 1, d = src[n], L = { n: n, title: title, ready: !!d };
    if (d) {
      Object.keys(d.SENT).forEach(function (id) { if (T.SENT[id]) throw new Error('文の id が重なる: ' + id); d.SENT[id].n = n; T.SENT[id] = d.SENT[id];
        /* 要のカード（focus.js）を、カードの番号にする */
        if (FOC[id]) d.SENT[id].foc = FOC[id].split('|').map(function (w) {
          var i = d.SENT[id].build.map(function (c) { return c[1] ? c[0].replace(/[.,?!¿¡«»:]/g, '') : ''; }).indexOf(w);
          if (i < 0) throw new Error('要のカードが文にない: ' + id + ' ' + w); return i;
        });
      });
      d.POINTS.forEach(function (p) { if (T.POINTS.some(function (q) { return q.id === p.id; })) throw new Error('文法の id が重なる: ' + p.id); p.n = n; T.POINTS.push(p); });
      T.QS = T.QS.concat(d.QS); T.PAIRS = T.PAIRS.concat(d.PAIRS);
      L.title = d.title || title; L.intro = d.intro; L.sets = d.SETS; L.core = [].concat.apply([], d.SETS.map(function (x) { return x.ids; })); L.all = Object.keys(d.SENT);
      T.SETS = T.SETS.concat(d.SETS);
    }
    T.LESSONS.push(L);
  });
  if (typeof module !== 'undefined') module.exports = T;
  root.TRACA = T;
})(typeof window !== 'undefined' ? window : globalThis);
