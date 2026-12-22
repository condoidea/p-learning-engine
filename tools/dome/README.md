# 街のスノードームの絵の作り方

単語アプリの広場（`vocab/js/town.js`）で、新しい景色が建つときに届くスノードーム（`vocab/img/dome/`）を作る道具。Blender 5.1 と Python（Pillow）を使う。

1. 形は `dome.py`。1つのドームが関数1つ（`s_mill` など）。足すときは `s_<名前>` を書き、台の色を `BASE` に足す。部品：`house`・`tree`・`cypress`・`hill`・`arch`・`win`・`door`・`wall2d`（穴のあいた板）
2. 作業フォルダに `dome.py` と `run.ps1` をコピーし、`pwsh run.ps1 '<名前>' 360 12 60 '0,22'` で2コマだけ試し描き
3. よければ `pwsh run.ps1 '<名前>'` で1周60コマ
4. `python pack.py <作業フォルダ> vocab/img/dome <名前>` で、アプリ用の1枚と小さい絵に
5. `town.js` の段階に `dome: '<名前>'` を書く。絵を作り直したときは ui.js の `DOME_V` を上げる

決めごと：色は広場の絵と同じ淡い色・つやのない粘土の質感・角は丸く・1周で元の形にもどる（つなぎ目が見えない）・裏側も作る（回って見える）。
