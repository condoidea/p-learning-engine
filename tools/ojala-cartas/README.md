# ¡OJALÁ! の手紙の読み上げ（CHARLA の棚）

¡OJALÁ! で書いた手紙を、情緒のある読み上げで何度でも聞くための音声。
再生は CHARLA のプレーヤーをそのまま使う（CHARLA を直せば、こちらにも同じように効く）。

## しくみ

- 音声は `charla/dialogs/ojala-cartas/<作品 id>/`（dialog.json・audio.mp3・notes.json）。形はほかの CHARLA の話と同じ。
- `charla/dialogs/list.js` のシリーズ `ojala-cartas` に `shelf: 'ojala'` がついている＝**棚のシリーズ**。
  - ふつうに開いた CHARLA には出ない。
  - `charla.html?shelf=ojala&only=<id>,<id>…` で開くと、そのシリーズ（の、その話）だけが出る。← は `back`（ojala.html）へ。調べた語は記録しない（単語アプリとはつながない）。
- ¡OJALÁ! のホームの「🎧 書いた手紙を聞く」は、クリアした依頼（`lesson`。L7a・L7b は L7）の手紙だけを `only` に入れて CHARLA を開く。音声が1通もなければボタンは出ない。
- 訳は notes.json の `lines`（guide.md はなし）。

## 作り方

1. gemini-tts-app のバックエンドを起動する（`npm run dev --prefix backend`。http://127.0.0.1:3002。API キーはそちらの `.env`）。
2. `python -X utf8 tools/ojala-cartas/build.py`（まだ無い手紙をぜんぶ）／ `… build.py L1 L5`（その手紙だけ作り直す）
3. `node tests/check-charla.js`
4. `ojala.html`・`charla.html` の `charla/dialogs/list.js?v=` を上げる。

- 1通＝1作品。セリフ単位・lento・es-ES。行は「書き出し → 本文の文 → 署名」。
- 声・人物・読み方の指示（スペイン語）は build.py の `LETTERS`。間は `RENDER`（手紙らしく、ふつうの会話より長め）。
- 手紙の文は `ojala/js/data/lessons.js` の letter と同じにする（変えたら両方）。
