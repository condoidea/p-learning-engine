/* ¡TRACA! 第1〜14課：L01.json〜L14.json から traca/js/data-l1.js〜data-l14.js を作る
 *  node traca/materials/L01-14/make.js
 *  教材を直すときは、JSON（と対応する TSV）を直してから、これを実行する。data-lN.js を手で直さない */
'use strict';
var fs = require('fs'), path = require('path');
var OUT = path.join(__dirname, '../../js');
for (var n = 1; n <= 14; n++) {
  var j = JSON.parse(fs.readFileSync(path.join(__dirname, 'L' + String(n).padStart(2, '0') + '.json'), 'utf8'));
  if (j.lesson !== n) throw new Error('課の番号: L' + n);
  var D = { lesson: n, title: j.title, POINTS: j.POINTS, SENT: j.SENT, QS: j.QS, PAIRS: j.PAIRS || [], SETS: j.SETS };
  var js = '/* ¡TRACA! 第' + n + '課：' + j.title + '。traca/materials/L01-14/L' + String(n).padStart(2, '0') + '.json から make.js で作ったもの（手で直さない） */\n' +
    '(function (root) {\n  \'use strict\';\n  var D = ' + JSON.stringify(D) + ';\n' +
    '  if (typeof module !== \'undefined\') module.exports = D;\n  (root.TRACA_LESSONS = root.TRACA_LESSONS || {})[' + n + '] = D;\n' +
    '})(typeof window !== \'undefined\' ? window : globalThis);\n';
  fs.writeFileSync(path.join(OUT, 'data-l' + n + '.js'), js);
}
console.log('OK data-l1.js〜data-l14.js');
