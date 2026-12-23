/* =========================================================
 * コース一覧（タイトル画面 index.html が読む）
 *  新しいコースを作ったら、ここに1行足して入口HTML（<id>.html）を用意する。
 *  storageKey は courses/<id>/course.js と同じ値にする（進捗表示に使う）。
 * ========================================================= */
window.LE_COURSES = [
  {
    id: 'fe', entry: 'fe.html', storageKey: 'le.fe.v1',
    title: '基本情報技術者試験', brand: 'BIT RUSH', icon: '💾',
    desc: '0と1の話から科目Bのプログラム読解まで。55レッスン＋ユニットボス。',
    color: '#38e8ff', color2: '#7a5cff', lessons: 55
  },
  /* ヌケアナ（sg/）：情報セキュリティマネジメント試験の公開問題を、1問ずつ説明できるまで。独立アプリ。lessons[id].done＝錠を開けた。いまは見本の2問 */
  {
    id: 'sg', entry: 'sg.html', storageKey: 'nukeana.v1',
    title: '情報セキュリティマネジメント試験', brand: 'ヌケアナ', icon: '🔓',
    desc: '本物の公開問題を、調査員になって解く。入ってみる → 穴をふさぐ → 4つの選択肢の理由を説明できたら錠が開く。見本版（令和8年度 問4・問13）。',
    color: '#ffc93c', color2: '#1c8a68', lessons: 2
  },
  {
    id: 'fe-kaya', entry: 'fe-kaya.html', storageKey: 'le.fekaya.v1',
    title: '基本情報技術者試験（教科書の目次順）', brand: 'BIT RUSH 教科書順', icon: '📘',
    desc: '『かやのき先生の基本情報技術者教室』の章・節と同じ順番で復習。読み終えた節を開いて思い出す。全12章・91節。',
    color: '#5cff9d', color2: '#38e8ff', lessons: 91
  },
  {
    id: 'habsburg', entry: 'habsburg.html', storageKey: 'le.habsburg.v1',
    title: 'ハプスブルク年代記', brand: 'CHRONICON HABSBURGICUM', icon: '🦅',
    desc: '鷹の城の伯爵家が皇帝の家になるまで。『ハプスブルク家の華麗なる受難』1〜3巻の範囲を時代順に。',
    color: '#d8b45a', color2: '#a3262b', lessons: 34
  },
  {
    id: 'trig', entry: 'trig.html', storageKey: 'le.trig.v2',
    title: '三角比・平面図形の公式', brand: 'TRIG RUSH', icon: '📐',
    desc: '三角比・平面図形の公式を、図を動かして覚える。sin・cos・tan から正弦定理・余弦定理・メネラウスまで。',
    color: '#ff5fa2', color2: '#38d9ff', lessons: 15
  },
  /* モル教室（mole/）：エンジンを使わない独立アプリ。進み具合は lessons[id].done を数える（基本8＋追加2） */
  {
    id: 'mole', entry: 'mole.html', storageKey: 'mole.v1',
    title: '化学基礎 物質量（モル）', brand: 'MOLMO LAB', icon: '🧪',
    desc: 'モルモットのモルモ先生とトークしながら、mol の基本を。正解するたびに粒がふえて、1 mol（6.0×10²³個）を目指す。クリアごとに結晶が育つ。',
    color: '#5fd3b0', color2: '#9b5cff', lessons: 10
  },
  /* ¡QUE FUSIÓN!（relativo/）：エンジンを使わない独立アプリ。進み具合は lessons[id].done を数える（10レッスン。ボスは数えない） */
  {
    id: 'relativo', entry: 'relativo.html', storageKey: 'relativo.v1',
    title: 'スペイン語 関係詞', brand: '¡QUE FUSIÓN!', icon: '⚡',
    desc: '2つの文をタップで合体！ que・quien・前置詞＋冠詞＋que・donde・lo que・cuyo まで、西検4級の関係詞を1日30分×7日で。ボス戦・60秒ラッシュ・フレーズガチャつき。',
    color: '#ff4fa3', color2: '#38e8ff', lessons: 11
  },
  /* ¡MANDA!（manda/）：命令表現の独立アプリ。進み具合は lessons[id].done を数える（7つの神託。ボスは数えない） */
  {
    id: 'manda', entry: 'manda.html', storageKey: 'manda.v1',
    title: 'スペイン語 命令表現', brand: '¡MANDA!', icon: '🦉',
    desc: 'ちび神さまになって、島の人たちに命令！ tú・usted・vosotros・ustedes、不規則な形、つづりの書きかえ、代名詞2つ、「〜するな」、nosotros の「〜しよう」まで西検4級の命令をぜんぶ。まちがえた所は🩹おさらい、仕上げは🎓西検チャレンジ。',
    color: '#ffcf4a', color2: '#6a4cff', lessons: 7
  },
  /* ¡OJALÁ!（ojala/）：接続法現在の独立アプリ。進み具合は lessons[id].done を数える（7つの依頼。ボスは数えない） */
  {
    id: 'ojala', entry: 'ojala.html', storageKey: 'ojala.v1',
    title: 'スペイン語 接続法現在', brand: '¡OJALÁ!', icon: '🕊️',
    desc: '港町の手紙の代書屋になって、que のあとを 🔵 本当のこと／🔴 頭の中のこと で封をする。形は「yo の o を反対の母音に」の1つだけ。🖋 形の工房で人ごとの形を反復、仕上げは🎓西検チャレンジ。',
    color: '#ffcf6a', color2: '#d8343f', lessons: 7
  },
  /* ¡PROTESTO!（protesto/）：比較の法廷推理もの。独立アプリ。進み具合は lessons[id].done を数える（6つの事件） */
  {
    id: 'protesto', entry: 'protesto.html', storageKey: 'protesto.v1',
    title: 'スペイン語 比較', brand: '¡PROTESTO!', icon: '⚖️',
    desc: '森のどうぶつ裁判で、新米弁護士のキツネに。más・menos…que、tan…como、mejor・mayor、tanto…como、el más…de、-ísimo を、尋問・ムジュン・証拠のつきつけで。西検4級。',
    color: '#a3362a', color2: '#c49a3a', lessons: 6
  },
  /* ¿QUIÉN FUE?（quien/）：受身と se の使い分けの新聞記者もの。独立アプリ。進み具合は lessons[id].done を数える（7つの事件） */
  {
    id: 'quien', entry: 'quien.html', storageKey: 'quien.v1',
    title: 'スペイン語 受身と se', brand: '¿QUIÉN FUE?', icon: '📰',
    desc: '下町新聞の新米記者になって、犯人を書かない文の「やった人」を見ぬく！ ser・estar ＋ 過去分詞、受身の se、無人称の se、再帰・相互、「勝手に」の se、se lo まで、見分けの手順で。即答ドリル・西検模試つき。西検4級。',
    color: '#b8212b', color2: '#1d1c1a', lessons: 7
  },
  /* ¿QUÉ SERÁ?（futuro/）：時制（未来・過去未来・完了・進行形）の占い館もの。独立アプリ。進み具合は lessons[id].done を数える（lessons はレッスン数＝12） */
  {
    id: 'futuro', entry: 'futuro.html', storageKey: 'futuro.v1',
    title: 'スペイン語 時制', brand: '¿QUÉ SERÁ?', icon: '🔮',
    desc: '占い館の見習い予言者になって、お客の未来を言い当てる！ 未来・過去未来・現在完了・過去完了・未来完了・進行形を、日めくり・水晶玉・時間の地図で。西検4級。',
    color: '#e7c36b', color2: '#145a55', lessons: 12
  },
  /* ¡PEGA!（pega/）：語尾のジェムで戦う。物語なしの独立アプリ。lessons[ジェム].done＝その章をクリア（8章） */
  {
    id: 'pega', entry: 'pega.html', storageKey: 'pega.v5',
    title: 'スペイン語 語尾で単語をふやす', brand: '¡PEGA!', icon: '💎',
    desc: '知っている語（武器）に語尾のジェムをはめて、空所のある文（敵）を斬る！ -mente・-dad・-ción・-dor・-oso・-ista・-ero・-ería を1章ずつ。ボス戦・戦利品の鑑定・ジェムの進化つき。西検4級。',
    color: '#5fdc94', color2: '#c9a0ff', lessons: 8
  },
  /* ¿CUÁNTO?（numeros/）：数字・日付・時刻の一夜漬け。物語なしの独立アプリ。lessons[id].done＝説明＋練習10問を終えた（7つ） */
  {
    id: 'numeros', entry: 'numeros.html', storageKey: 'numeros.v1',
    title: 'スペイン語 数字・日付・時刻', brand: '¿CUÁNTO?', icon: '🔢',
    desc: '西検4級の数字（100万まで）を、くり返して一夜漬け。un／una・cien と ciento・-cientas・mil・un millón de のひっかけを4択と並べかえで。まちがえたら、すぐもう一度。おまけに日付と時刻。西検形式20問つき。',
    color: '#1f7a5a', color2: '#b8901c', lessons: 7
  },
  /* ¡TRACA!（traca/）：例文を覚える。独立アプリ。lessons[文].done＝別の日に、訳だけを見てまちがえずに組めた（目次に出ている課の覚える文。各課15文） */
  {
    id: 'traca', entry: 'traca.html', storageKey: 'traca.v1',
    title: 'スペイン語 例文', brand: '¡TRACA!', icon: '🎆',
    desc: '例文を聞いて覚え、シャドウイングし、ディクテーションで語のカードを置くたびに花火が上がる。締めは訳だけを見て連発。聞き流しの移動中モードつき。あいさつから条件文・話法までの30課。西検5〜4級と、その先。EXTRA は時制・法と関係詞の使い分け（対比40セットと判断300問）。',
    color: '#f0364f', color2: '#ffd35c', lessons: 450
  },
  /* CHARLA（charla/）：会話の音声と台本のプレーヤー（道具）。lessons[ダイアログ].done＝最後まで聞いた。lessons はダイアログの数（charla/dialogs/list.js と合わせる） */
  {
    id: 'charla', entry: 'charla.html', storageKey: 'charla.v1',
    title: 'スペイン語 会話を聞く', brand: 'CHARLA', icon: '🎧',
    desc: '会話の音声を台本と一緒に。セリフのくり返し・全体のくり返し・速さ・2秒戻し・文字を隠す。シャドウイングはセリフの間の長さを選べる。書き取り用に1セリフずつ「聞く → 書く時間」。調べた語は単語アプリへ。',
    color: '#8cc8f5', color2: '#f4b48a', lessons: 29
  },
  /* ユーキ・クエスト（yuki/）：有機化学のRPG。独立アプリ。進み具合は lessons[id].done を数える（序章4＋1章4＋ボス2） */
  {
    id: 'yuki', entry: 'yuki.html', storageKey: 'yuki.v1',
    title: '有機化学', brand: 'ユーキ・クエスト', icon: '⬡',
    desc: '素材を集めて魔法陣を描き、呪文を詠唱して反応を発動！ 炭素の精霊テトラと、共通テストの有機化学を。属性ごとの BGM・詠唱の読み上げ・ボス戦つき。',
    color: '#ffb84d', color2: '#b98cff', lessons: 10
  },
  /* 単語アプリ（vocab/）：kind: 'vocab'。words＝デッキの語数（図鑑の進み具合の表示に使う） */
  {
    id: 'spanish', kind: 'vocab', entry: 'vocab.html', storageKey: 'vocab.spanish.v1',
    title: 'スペイン語 単語', brand: '¡VAMOS!', icon: '💃',
    desc: '西検5級→4級の単語と動詞の活用を、予想して出会い、捕まえて図鑑で育てる。1分・5分・10分、気分でも選べる。参考書に合わせた単語のデッキも、アプリの中から読み込める。',
    color: '#ff7a59', color2: '#f2a541', words: 78
  },
  {
    id: 'juku-1009', kind: 'vocab', entry: 'vocab.html?deck=juku-1009', storageKey: 'vocab.juku-1009.v1',
    title: 'WORD AVENUE', brand: 'ENGLISH', icon: '🗽',
    desc: '塾プリント Lesson 7 の英単語・熟語。英英の説明から意味を予想し、捕まえて図鑑で育てる。',
    color: '#8fb8de', color2: '#e0a83b', words: 47
  },
  {
    id: 'target', kind: 'vocab', entry: 'vocab.html?deck=target', storageKey: 'vocab.target.v1',
    title: 'WORD AVENUE', brand: 'ターゲット', icon: '🎯',
    desc: '単語帳ターゲットの S1〜S5（440語）。例文には同じセクションのほかの単語も出てくるので、例文を読むたびにもう一度会える。',
    color: '#8fb8de', color2: '#e0a83b', words: 440
  },
  /* WORD PLAZA（plaza.html）：甥や姪に渡す英単語アプリ。エンジンは単語アプリと同じだが、ほかのアプリとはつながない
   *  （コース一覧へのリンク・お知らせなし。クラウド保存はログインした端末だけ）。保存領域は plaza.〜 で別。ここ（目次）にだけ載せる。
   *  進み具合はサンプルのデッキの分（自分で読み込んだデッキは plaza.decks.v1 にあり、この一覧には並べない） */
  {
    id: 'plaza', kind: 'vocab', entry: 'plaza.html', storageKey: 'plaza.plaza-sample.v1',
    title: 'WORD PLAZA', brand: '甥・姪に渡す版', icon: '🏛',
    desc: '英単語アプリの、ほかの人に渡す版。入っているのはサンプル20語だけで、単語は AI に作ってもらったデッキを読み込んで使う（❓ つかい方・デッキの作り方つき）。自宅用とは記録が別。',
    color: '#9fc7a6', color2: '#e0a83b', words: 20
  }
];
