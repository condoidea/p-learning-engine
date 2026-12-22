# 街のスノードームの絵の作り方

単語アプリの広場（`vocab/js/town.js`）で、新しい景色が建つときに届くスノードーム（`vocab/img/dome/`）を作る道具。Blender 5.1 と Python（Pillow）を使う。

1. 形は `dome.py`。1つのドームが関数1つ（`s_mill` など）。足すときは `s_<名前>` を書き、台の色を `BASE` に足す。部品：`house`・`tree`・`cypress`・`hill`・`arch`・`win`・`door`・`wall2d`（穴のあいた板）・`line`（丸い棒）・`terr`（れんがの家）・`lamp`・`water`・`boat`
2. 作業フォルダに `dome.py` と `run.ps1` をコピーし、`pwsh run.ps1 '<名前>' 360 12 60 '0,22'` で2コマだけ試し描き
3. よければ `pwsh run.ps1 '<名前>'` で1周60コマ
4. `python pack.py <作業フォルダ> vocab/img/dome <名前>` で、アプリ用の1枚と小さい絵に
5. `town.js` の段階に `dome: '<名前>'` を書く。絵を作り直したときは ui.js の `DOME_V` を上げる

**同時に2つ動かさない**：2つ並べて描くと、GPU が空の絵や1つ前と同じ絵を返すことがある（エラーは出ない）。`run.ps1` に `'a+b'` と渡せば順に描く。できた絵は、空のコマと、となりと同じコマがないかを確かめる。

決めごと：色は広場の絵と同じ淡い色・つやのない粘土の質感・角は丸く・1周で元の形にもどる（つなぎ目が見えない）・裏側も作る（回って見える）。

## 魔法の本（単語が追加されたときの場面）

1. 形は `book.py`（`C` に言語ごとの表紙の色）。`blender --background --factory-startup -t 3 --python tools/dome/book.py -- <作業フォルダ>/es/ 800 24 0,1,…,29 es`（en も同じ。1つずつ描く。約1分）
2. `python tools/dome/book-pack.py <作業フォルダ> vocab/img/book es en`（空のコマと、はみ出しも調べる）
3. 描き直したら ui.js の `BOOK_V` を上げる
