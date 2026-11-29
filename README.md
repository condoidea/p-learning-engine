# LEARNING ENGINE

「わかるまで教えて、忘れる前に思い出させる」学習アプリのエンジン。
ブラウザだけで動き（Node・サーバー不要）、科目ごとに**コース**を差し替えて使う。

最初のコースは **基本情報技術者試験（BIT RUSH）**。

## 使い方
- `index.html` をダブルクリック → コースを選ぶ
- コースを直接開くなら `fe.html`（基本情報技術者試験）

## 学習の流れ（全コース共通）
1. **ロードマップ**のレッスンで理解する（たとえ話・図 → 用語 → 体験 → 確認 → 例題 → 自力 → まとめ）
2. クリアすると、その範囲の**本番形式の問題**と**復習カード**が解放される
3. 解放された問題を**間隔反復**（忘却曲線）で復習する
4. ユニットを終えたら**ユニットボス**（範囲を混ぜた総合問題）に挑む

学習理論との対応は [docs/engine/学習設計.md](docs/engine/学習設計.md) を参照。

## フォルダ構成
```
index.html              コース選択（タイトル画面）
fe.html                 基本情報コースの入口（中身は数行。engine/js/boot.js が組み立てる）
habsburg.html           ハプスブルク年代記コースの入口
trig.html               三角比・平面図形コースの入口
vocab.html              単語アプリ（スペイン語）の入口。中身は vocab/（設計は docs/vocab/設計.md）
plaza.html              WORD PLAZA（甥・姪に渡す英単語アプリ）。エンジンは vocab/ と同じ。サンプル20語だけ内蔵・保存領域は plaza.〜 で別・お知らせ／コース一覧へのリンクなし（docs/vocab/履歴.md の v17）
mole.html               モル教室（化学基礎・物質量）。エンジンを使わない独立アプリ。中身は mole/（先生とのトーク形式）
relativo.html           ¡QUE FUSIÓN!（スペイン語の関係詞・西検4級）。独立アプリ。中身は relativo/（文の合体・使い分けマスター・道場・西検チャレンジ・ボス戦・ガチャ）
manda.html              ¡MANDA!（スペイン語の命令表現・西検4級）。独立アプリ。中身は manda/（島を育てる神さまの命令・自動で進む神託・ボス戦・ラッシュ・奇跡の祈り）
protesto.html           ¡PROTESTO!（スペイン語の比較・西検4級）。独立アプリ。中身は protesto/（森のどうぶつ裁判：捜査→尋問・ムジュン・証拠のつきつけ、全6話、証言台ドリル）
quien.html              ¿QUIÉN FUE?（スペイン語の受身と se の使い分け・西検4級）。独立アプリ。中身は quien/（下町新聞の事件記者：取材→対決、現場ボード・決め手の語・赤ペン、全7話、即答ドリル・西検模試・単語の復習）
yuki.html               ユーキ・クエスト（有機化学）。独立アプリ。中身は yuki/（錬成・詠唱の儀式・属性ごとの BGM・読み上げ・ボス戦）
shared/es-words.js      スペイン語の共通単語帳（アプリ横断）。一覧は docs/vocab/スペイン語単語メモ.md
shared/cloud.js         クラウド保存（Supabase）。全アプリの入口の <head> の最初で読み込む。設定画面は cloud.html（docs/クラウド保存.md）
engine/
  js/boot.js            起動処理（スタイル・画面・スクリプトを順に読み込む）
  js/fxmap.js, fxgeo.js 背景（古地図／方眼ノートと単位円）。scene.preset で切りかえ
  js/terms.js           画面の呼び名（コースごとに差し替え可能）
  js/template.js        画面の骨組み（全コース共通）
  js/api.js             教材を書くための関数（LE.add / LE.defLesson など）
  js/core.js            学習ロジック（間隔反復・習熟ゲート・XP・実績・保存）
  js/lesson.js          ロードマップとレッスン画面
  js/ui.js              ホーム・問題・結果・カード・設定などの画面
  js/fx2d.js, fx3d.js   演出（パーティクル・3D背景）
  js/audio.js           効果音・振動
  css/                  見た目（共通）
courses/
  registry.js           コース一覧（index.html が読む）
  fe/                   基本情報技術者試験コース
    course.js           コース設定（名前・試験形式・特別ルール・読み込むファイル）
    theme.css           コース専用の見た目
    data/               教材（分野・ロードマップ・レッスン・問題・復習カード）
  habsburg/             ハプスブルク年代記（マンガ『ハプスブルク家の華麗なる受難』1〜3巻の範囲・高校世界史レベル）
  trig/                 三角比・平面図形 公式マインドマップ（プリント1枚分・数式は KaTeX、動かせる図形つき）
tests/
  check-course.js       教材の整合性チェック（Node）
  e2e.js                ブラウザでの通しテスト（<コース>.html?e2e で起動）
news/news.js            アプリのお知らせ（中央管理）。全アプリの入口に1行で読み込み済み。お知らせを足すときは news.js の ITEMS に1件足すだけ
docs/                   ドキュメント（まず docs/README.md の索引）
```

## テスト
エンジンを変更したら、全コースで両方を通すこと。
```bash
node tests/check-course.js fe
node tests/check-mole.js        # モル教室の台本・計算ドリルのチェック（通しテストは mole.html?e2e）
node tests/check-relativo.js    # 関係詞アプリの教材チェック（--memo で docs/vocab/スペイン語単語メモ.md を作り直す）
node tests/check-manda.js       # 命令表現アプリの教材チェック（ブラウザの通しテストは tests/e2e-manda.js）
node tests/check-protesto.js    # 比較の法廷アプリの台本チェック（--words で単語帳にない語。通しテストは tests/e2e-protesto.js）
node tests/check-quien.js       # 受身と se の新聞記者アプリの台本チェック（--words で単語帳にない語。通しテストは tests/e2e-quien.js）
node tests/check-yuki.js        # ユーキ・クエストの教材チェック（反応のあとの手の数・読み・台本。お試しは yuki.html?sandbox）
# 画面の重なりチェック：スマホの実際の高さ（375×550 など）で開き、tests/overlap.js を読みこんで overlaps()
```
- ブラウザで `fe.html?e2e` を開く（全レッスン・全ボス・全モードを自動で解く。約10分）
- `fe.html?e2e&fast` なら最初の2ユニットだけ（約2〜3分）
- テストは専用の保存先（`.e2e`）を使うので、本物の学習データには触れない

`file://` で開いた場合にブラウザが自動テストを制限することがある。その場合はフォルダで `python -m http.server 8766` を実行し、`http://localhost:8766/fe.html?e2e` を開く。

## 学習データ
- ブラウザの localStorage に保存（コースごとに別保存。レベル・ストリークは全コース共通）
- 設定画面から書き出し／読み込みでバックアップできる
- ログインした端末は、同じ記録をクラウド（Supabase）にも置き、端末をまたいで続きから学べる（コース選択の一番下「☁ クラウド保存」。準備と仕組みは [docs/クラウド保存.md](docs/クラウド保存.md)）
- 新しいアプリの入口を作るときは、`<meta charset>` の次に `<script src="shared/cloud.js?v=2"></script>` を入れる
- 旧版（`基本情報技術者試験/`）のデータが同じブラウザにあれば、初回起動時に自動で引き継ぐ

## 新しいコースを作る
[docs/engine/コースの作り方.md](docs/engine/コースの作り方.md) を参照。
