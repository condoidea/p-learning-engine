/* =========================================================
 * ¡OJALÁ! — レッスン（台本）
 *
 *  戦後の港町。学ぶ人＝代書屋をついだ見習いの代書人。相棒は伝書バトのパロマ。
 *  物語の芯：代書人は、もと役所の清書係。事実（🔵 青）の書類はまちがえずに書けるが、
 *  人の心（🔴 赤＝願い・気持ち・まだ来ない日）を手紙にするのは、はじめて。
 *  依頼を重ねるうちに、赤い封蝋の意味（＝心）が分かっていく。依頼の終わりに短い独白（mono）。
 *  字を書けない・うまく言えない町の人の手紙を代わりに書き、封蝋で封をして届ける。
 *  que のあとが「本当のこと」なら 🔵 青い封蝋（直説法＝いつもの形）、
 *  「頭の中のこと（願い・気持ち・疑い・まだ）」なら 🔴 赤い封蝋（接続法）。
 *  色をまちがえると、届いた先で誤解された返事が来る（Dile que viene ／ venga）。
 *  レッスンの目次は表に出さない（ホームは港町の景色。次の「依頼」が自動で出てくる）。
 *
 *  教え方（docs/apps/ojala.md）
 *   見る → 根拠 → 結論 → 名前の順（docs/原則.md）。同じ「彼が来る」を、事実と願いで並べて見せ、ちがいを見つけてから名前（直説法・接続法）。
 *   変わるのは que のあとの動詞だけ、と言葉で言う。
 *   形の作り方は1つだけ：① yo の形 ② 最後の o をとる ③ 反対の母音（-ar は e、-er・-ir は a）④ 人ごとのいつもの語尾。1段ずつ見せる。
 *   ことば（願い・気持ち・疑い…）は、意味のまとまりごとに「なぜ赤か」を1行。となりに青（直説法）の文を置く。
 *   例外は -oy の4つ（vaya・sea・esté・dé）・haber（haya）・saber（sepa）・つづりの書きかえ（-car・-gar・-zar）だけ。
 *   作り方は1回だけ短く見せて、形は問題と 🖋 形の工房でくり返す。依頼の中心は「どちらの封蝋か」の使い分け。
 *
 *  日本語の文の書き方
 *    **…**   覚えること（マーカー）
 *    __…__   覚え方のヒント（💡波線）
 *    ((…))   この教材での呼び方・約束（グレー）
 *    `…`     スペイン語（中で下の色分けが使える）
 *    \n      改行
 *
 *  スペイン語の色分け（どの画面でも同じ色）
 *    {hable}   動詞の形（金色）
 *    [Marco]   呼びかけ・名前（水色）
 *    ^e^       変わった所（ピンク。語の中で使う：habl^e^）
 *
 *  ステップ
 *    say    { x, who }                          パロマ（who があればその人）が話す
 *    show   { tbl: [[左, 右], …], cap, es, ja }  ボード（表・例文）を出す。次のボードが出るまで残る
 *    ask    { q, es, o, a, pred, r, why }        問い。pred:true は予想（採点しない）。a が正解の番号
 *    forge  { p, w, cut, add, o, out, ja, hint } 形を作る：w の最後の cut をタップで消す → o から add を選ぶ → out が完成。
 *           p はだれの形か（yo・tú…）。カードと「つける文字は？」にずっと出す（語尾だけでは選べないので）
 *    seal   { who, need, es, v, mood, o, a, out, ja, mis, why, fx }
 *           🔏 封蝋：who の依頼（need）→ 封蝋の色を選ぶ（mood:'sub' 赤／'ind' 青）→ es の ___ に入る形を o から選ぶ。
 *           色をまちがえると mis（届いた先での誤解の返事）が出る
 *    enter  { who }                              場面に人が来る
 *    tip    { id, ti, x, why }                   TIP カード（帳面の Tips に入る）
 *    map    { hi: ['wish'], x }                  接続法のまとめ（OQ.chart）の全体をボードに出す。hi の行を光らせる。x はパロマの一言
 *    q      { id }                               問題バンクの1問
 *    drill  { n }                                このレッスンの問題から n 問
 *    letter { who, to, body: [[es, ja], …], sign, note, recv }
 *           書きあがった1通（宛名・本文・署名）を便せんに出し、封をして送る。body はその依頼で書いた文。
 *           recv:true は届いた手紙（読むだけ）
 *    mono   { x }                                代書人（わたし）の独白。1〜2行
 *    scene  { x }                                場面の地の文（いつ・なぜその人が来たか）。ボードに出す。2〜3行
 *    note   { ti, li: [行, …], tbl }             文法のノート。見出し＋（表）＋箇条書き。箇条は「つぎへ」で1つずつ出る。
 *           文法の説明は吹き出し（say）でなく note に書く。1行に1つのこと。吹き出しは物語だけ
 *
 *  例文・人物・町の名前は、このアプリのためのオリジナル。
 * ========================================================= */
window.OQ = window.OQ || {};

/* 町の人たち（場面に出る） */
OQ.people = {
  luz:     { e: '👩', n: 'ルス', d: '港の食堂で働く。船乗りのマルコの帰りを待っている' },
  nico:    { e: '👦', n: 'ニコ', d: '靴みがきの少年。いなかに母さんがいる' },
  anselmo: { e: '👴', n: 'アンセルモ', d: '時計職人のおじいさん。戦争で弟のフェリクスと離ればなれに' },
  ines:    { e: '👩‍🍳', n: 'イネス', d: 'パン屋のおかみさん。お客さんにも役所にも usted で書く' },
  teo:     { e: '📮', n: 'テオ', d: '郵便配達。町じゅうに手紙と返事を届ける' },
  marco:   { e: '🧑‍✈️', n: 'マルコ', d: 'ルスの恋人。船乗り' }
};

OQ.days = [
  { d: 1, ti: '代書屋の看板', x: '接続法とは・規則動詞・yo の形から作る ＋ ボス' },
  { d: 2, ti: '弟への手紙と伝言', x: '不規則な6つ・ojalá・願望と依頼の que ＋ ボス' },
  { d: 3, ti: 'パン屋と役所', x: '感情・疑い・必要の que・人を説明する que' },
  { d: 4, ti: 'まだ見ぬ日', x: '時・目的（cuando・para que）＋ ラスボス ＋ 🎓 西検チャレンジ' }
];

/* 接続法のまとめ（文法書の章立て）。レッスンの map ステップ・🗺 ボタン・帳面で、いつも全体を出す。
   まだ習っていない行は、見出し（ti）と「第N の依頼で」だけ出す（全体の形はいつも見える）。
   forms＝活用（形の作り方）、uses＝用法（いつ接続法を使うか）。L はその行を教えるレッスン番号（no）。
   uses の各行：mood 'sub' 接続法／'ind' 直説法、ex 表現、why なぜその法か（1行）、eg 例文。{…} は動詞の形（金色） */
OQ.chart = {
  forms: [
    { id: 'sub-ar',  L: 1, ti: '規則動詞 -ar', rule: '直説法 yo の形の -o をとって -e', eg: 'hablo → {hable}' },
    { id: 'sub-er',  L: 1, ti: '規則動詞 -er・-ir', rule: '直説法 yo の形の -o をとって -a', eg: 'como → {coma}・vivo → {viva}' },
    { id: 'end',     L: 1, ti: '人称の語尾', rule: '直説法と同じ -s・-mos・-is・-n（母音は e／a に入れかえ。vosotros は -éis・-áis。yo と él は同じ形）', eg: '{hable}・{hables}・{hablemos}・{habléis}・{hablen}' },
    { id: 'yo-irr',  L: 2, ti: 'yo の形が不規則な動詞', rule: '作り方は同じ。yo の形から作る', eg: 'tengo → {tenga}・hago → {haga}' },
    { id: 'stem',    L: 2, ti: '語幹の母音が変わる動詞（e → ie・o → ue・e → i）', rule: 'yo の形から。-ar・-er の nosotros・vosotros は原形の語幹、-ir は i・u（durmamos・pidamos）', eg: 'quiero → {quiera}・{queramos}／pido → {pida}' },
    { id: 'spell',   L: 2, ti: 'つづりが変わる動詞（-car・-gar・-zar）', rule: 'e の前で音を保つ：c → qu・g → gu・z → c', eg: '{busque}・{llegue}・{empiece}' },
    { id: 'ex6',     L: 3, ti: '不規則な6つ', rule: 'yo の形が -o で終わらないので、形を覚える', eg: '{sea}・{esté}・{vaya}・{dé}・{haya}・{sepa}' }
  ],
  /* 用法の大原則（いちばん上に出す） */
  rule: 'que のあとなどを **事実として述べる** → 🔵 直説法\n**事実として述べない**（まだ実現していない・本当か分からない・気持ちの理由）→ 🔴 接続法',
  uses: [
    { ti: '① que のあと（名詞節）：前の動詞・表現で決まる', rows: [
      { id: 'wish',  L: 1, mood: 'sub', ti: '願望', ex: 'quiero que・espero que', why: 'まだ実現していない', eg: 'Quiero que {vuelvas}.' },
      { id: 'feel',  L: 5, mood: 'sub', ti: '感情', ex: 'me alegro de que・siento que', why: '事実でも、気持ちの理由として述べる', eg: 'Me alegro de que {estés} bien.' },
      { id: 'doubt', L: 5, mood: 'sub', ti: '疑い・否定', ex: 'no creo que・dudo que・es posible que', why: '本当だと言い切らない', eg: 'No creo que {llegue}.' },
      { id: 'need',  L: 5, mood: 'sub', ti: '必要・大事', ex: 'es necesario que・es importante que', why: '「そうあるべき」という判断で、事実として述べない', eg: 'Es importante que {comas}.' },
      { id: 'order', L: 4, mood: 'sub', ti: '依頼・命令を伝える', ex: 'pedir que・dile que（〜して）', why: 'まだ実現していない', eg: 'Dile que {venga}.' },
      { id: 'same',  L: 4, ti: '主語が同じなら原形', rule: 'que を使わず原形。接続法は「別の人に〜してほしい」とき', eg: 'Quiero {ir}.／Quiero que {vayas}.' },
      { id: 'know',  L: 1, mood: 'ind', ti: '知っている', ex: 'sé que', why: '事実として述べる', eg: 'Sé que {trabajas}.' },
      { id: 'think', L: 5, mood: 'ind', ti: '本当だと思う', ex: 'creo que・es verdad que', why: '本当のこととして述べる', eg: 'Creo que {llega}.' },
      { id: 'tell',  L: 4, mood: 'ind', ti: '事実を伝える', ex: 'dile que（〜だ）', why: '事実として述べる', eg: 'Dile que {viene}.' }
    ] },
    { ti: '② 人を説明する que（関係節）：その人がいるかで決まる', rows: [
      { id: 'unknown', L: 6, mood: 'sub', ti: 'さがしている人（不特定）・いない人', ex: 'busco … que・no hay nadie que', why: 'いるか分からない・いない', eg: 'Busco a alguien que {sepa} leer.' },
      { id: 'exist',   L: 6, mood: 'ind', ti: '実際にいる人', ex: 'tengo … que', why: '実際にいる', eg: 'Tengo un amigo que {sabe} leer.' }
    ] },
    { ti: '③ 時・目的（副詞節）：つなぎの語で決まる', rows: [
      { id: 'yet',     L: 7, mood: 'sub', ti: 'これから・〜する前に', ex: 'cuando（これから）・antes de que', why: 'まだ起きていない', eg: 'Cuando {vuelvas}, vamos a bailar.' },
      { id: 'purpose', L: 7, mood: 'sub', ti: '目的', ex: 'para que', why: '目的はまだ実現していない', eg: 'para que {leas} bien' },
      { id: 'habit',   L: 7, mood: 'ind', ti: 'いつものこと', ex: 'cuando（いつも）', why: 'いつも起きている事実', eg: 'Cuando {termino}, miro el mar.' }
    ] },
    { ti: '④ 文の頭（独立文）', rows: [
      { id: 'ojala', L: 3, mood: 'sub', ti: '願望', ex: 'ojalá（que はなくてよい）', why: 'まだ実現していない', eg: 'Ojalá {venga}.' },
      { id: 'maybe', L: 5, mood: 'sub', ti: 'たぶん', ex: 'quizá・tal vez', why: '本当だと言い切らない', eg: 'Quizá {llueva}.' }
    ] }
  ]
};

OQ.lessons = [
  /* ================= DAY 1 ================= */
  {
    /* 説明原稿 0・1-1・2-1（願望だけ） */
    id: 'L1', no: 1, day: 1, icon: '⚓', ti: 'はじめての依頼', sub: '接続法とは・規則動詞（hablo → hable・como → coma）',
    ev: { who: 'luz', line: '海の上の人に、手紙を書いてほしいの。' },
    actors: [],   // 人は、はじめて話すとき（say・seal）に場面に来る
    steps: [
      { t: 'scene', x: '海辺の小さな港町。\n戦争が終わって、まだ三年。\nこの町には、字を書けない人が多い。' },
      { t: 'scene', x: 'わたしは、役所で清書の係をしていた。\n坂の上の代書屋を、おばあさんからついだ。' },
      { t: 'say', x: 'いらっしゃい、代書人さん。\nわたしはパロマ。この店の伝書バト。\n手紙を運ぶのが仕事よ。' },
      { t: 'say', x: 'この店では、文ごとに封蝋を押すの。\n色は、{{blue}}青と{{red}}赤の2つ。' },
      { t: 'scene', x: '日が暮れたころ、\nエプロンのままの人が、店の戸をたたいた。' },
      { t: 'say', who: 'luz', x: '港の食堂のルスです。\nマルコの船から、三か月便りがないの。\n手紙を、書いてもらえますか。' },
      { t: 'show', cap: 'ルスの手紙・2つの書き出し', tbl: [['Sé que {regresas} el lunes.', '月曜に帰ると、知ってる'], ['Espero que {regreses} el lunes.', '月曜に帰るといいな']] },
      { t: 'ask', pred: true, q: 'どちらも「マルコが帰る」の文。\nque のあとの動詞は、どこがちがう？', o: ['語尾がちがう（regresas／regreses）', 'どちらも同じ形', 'que の場所がちがう'], a: 0, r: '`{regresas}` と `{regreses}`。\n前の `Sé`・`Espero` は、どちらもふつうの形。\n**変わるのは、que のあとの動詞だけ。**' },
      { t: 'note', ti: '接続法とは', li: ['動詞には **直説法** と **接続法** の2つの形がある', 'これまで習った現在形などは、すべて直説法', '接続法は、おもに **que のあと** で使う', '`Espero que {regreses}` の `{regreses}` が接続法'] },
      { t: 'ask', q: 'マルコが帰ることを\n**事実として** 書いているのは、どっち？', o: ['Sé que regresas（知ってる）', 'Espero que regreses（帰るといいな）'], a: 0, why: 'なぜ：`Sé que`（知っている）は、帰ることを事実として述べている。\n`Espero que` は「そうなるといい」。まだ実現していないこと。' },
      { t: 'note', ti: '使い分けの大原則', li: ['que のあとを **事実として述べる** → 直説法', '**事実として述べない** → 接続法', '　（まだ実現していない・本当か分からない など）', 'この店の封蝋：直説法は {{blue}}青、接続法は {{red}}赤'] },
      { t: 'say', who: 'luz', x: 'だから、封蝋の色が2つあるのね。' },
      { t: 'note', ti: '規則動詞の作り方', li: ['直説法 **yo の形** から作る', '① 最後の -o をとる：`hablo` → `habl-`', '② -ar 動詞は **e** をつける：`{hable}`', '　-er・-ir 動詞は **a**：`{coma}`・`{viva}`', '③ 人称の語尾は、直説法と同じ'] },
      { t: 'forge', p: 'yo', w: 'hablo', cut: 'o', add: 'e', o: ['a', 'e', 'i'], out: '{hable}', ja: '（私が）話す', hint: '① **o** をタップして消す → ② 母音をえらぶ' },
      { t: 'note', ti: 'hablar（話す）の接続法', tbl: [['yo', '{hable}'], ['tú', '{hables}'], ['él・ella・usted', '{hable}'], ['nosotros', '{hablemos}'], ['vosotros', '{habléis}'], ['ellos・ustedes', '{hablen}']], li: ['語尾は直説法と同じ（-s・-mos・-is・-n）', 'yo と él・usted は同じ形', '覚え方：直説法の a（`hablas`）を e に入れかえる'] },
      { t: 'forge', p: 'yo', w: 'como', cut: 'o', add: 'a', o: ['a', 'e', 'i'], out: '{coma}', ja: '（私が）食べる', hint: '-er の動詞。**o** をタップ' },
      { t: 'note', ti: 'comer（食べる）・vivir（住む）', tbl: [['yo', '{coma}・{viva}'], ['tú', '{comas}・{vivas}'], ['él・ella・usted', '{coma}・{viva}'], ['nosotros', '{comamos}・{vivamos}'], ['vosotros', '{comáis}・{viváis}'], ['ellos・ustedes', '{coman}・{vivan}']], li: ['-er・-ir 動詞は **a**', '覚え方：直説法の e（`comes`・`vives`）を a に入れかえる'] },
      { t: 'forge', p: 'tú', w: 'llamo', cut: 'o', add: 'es', o: ['e', 'es', 'en'], out: '{llames}', ja: '（君が）電話する', hint: 'tú の形。まず **o** を消す' },
      { t: 'note', ti: '願望の que', li: ['`quiero que`（〜してほしい）・`espero que`（〜だといい）', '→ que のあとは接続法', 'なぜ：望んでいる内容は、まだ実現していない', '`sé que`（知っている）→ 直説法', 'なぜ：事実として述べている'] },
      { t: 'seal', who: 'luz', need: 'マルコに「早く帰ってきてほしい」と書いて。', es: 'Quiero que ___ pronto.', v: 'regresar', mood: 'sub', o: ['regresas', 'regreses', 'regrese'], a: 1, out: 'Quiero que {regreses} pronto.', ja: '早く帰ってきてほしい。',
        mis: 'マルコの返事：「早く帰る？ もう帰ることに決まってるの？ 船長はまだ何も言ってないよ……」', why: 'なぜ：`quiero que` は願望。帰ることは、まだ実現していない → 接続法。\n形：`regreso` の -o をとって e、マルコは tú なので `{regreses}`。' },
      { t: 'seal', who: 'luz', need: '「船の上でも、ちゃんと休んでね」と書いて。', es: 'Espero que ___ bien.', v: 'descansar', mood: 'sub', o: ['descansas', 'descanses', 'descansen'], a: 1, out: 'Espero que {descanses} bien.', ja: 'よく休めるといいな。',
        mis: 'マルコの返事：「よく休んでる？ いや、毎晩見張りで、ぜんぜん休めてないけど……」', why: 'なぜ：`espero que` は願望。まだ実現していない → 接続法。\n形：`descanso` → `{descanses}`（tú）。`descansen` は ellos の形。' },
      { t: 'say', who: 'luz', x: 'それと……\n毎日がんばっているのは、\nちゃんと知ってるって。' },
      { t: 'seal', who: 'luz', need: '「あなたがたくさん働いているのは知ってる」と書いて。', es: 'Sé que ___ mucho.', v: 'trabajar', mood: 'ind', o: ['trabajas', 'trabajes', 'trabaje'], a: 0, out: 'Sé que {trabajas} mucho.', ja: 'あなたがたくさん働いていること、知ってる。',
        mis: 'マルコの返事：「もっと働いてほしいって？ これ以上は無理だよ……」', why: 'なぜ：`sé que`（知っている）は、事実として述べる → 直説法。\n形：tú の直説法 `{trabajas}`。' },
      { t: 'tip', id: 't-l1', ti: '接続法とは・規則動詞', x: 'que のあとを事実として述べない → 接続法\n`Quiero que {hables}.`／`Sé que {hablas}.`（直説法）\n作り方：yo の形の -o をとって、-ar は e、-er・-ir は a\n`hablo` → `{hable}`　`como` → `{coma}`　`vivo` → `{viva}`',
        why: '`quiero que`・`espero que` のあとは、望んでいる内容。まだ実現していないので、事実として述べられない。だから接続法を使う。' },
      { t: 'map', hi: ['sub-ar', 'sub-er', 'end', 'wish', 'know'], x: '接続法のまとめの表よ。\n光っているのが、きょう習ったところ。\n灰色は、これから習うところ。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'luz', to: 'Querido [Marco]:', body: [['Quiero que {regreses} pronto.', '早く帰ってきてほしい。'], ['Espero que {descanses} bien.', 'よく休めているといいな。'], ['Sé que {trabajas} mucho.', 'あなたがたくさん働いていること、知ってる。']], sign: 'Tu [Luz]', note: '文ごとの色は、書くときに押した小さな封蝋。便せんをとじる大きな封は、店のしるし。' },
      { t: 'mono', x: '「帰ってくる」ではなく「帰ってきてほしい」。\n書類には、なかった書き方だ。' }
    ]
  },
  {
    /* 説明原稿 1-2・1-3・1-4 */
    id: 'L2', no: 2, day: 1, icon: '✉️', ti: 'いなかの母さんへ', sub: 'yo の形から作る（tengo → tenga・puedo → pueda・busco → busque）',
    ev: { who: 'nico', line: '母さんに手紙を出したいんだ。でも、字が書けなくて……' },
    actors: [],
    steps: [
      { t: 'scene', x: 'ルスの手紙は、朝の船で海へ出た。\n店を開けると、戸口に男の子がしゃがんでいた。' },
      { t: 'say', who: 'nico', x: '靴みがきのニコ。\nいなかの母さんに、手紙を出したいんだ。\nぼく、字が書けなくて。' },
      { t: 'say', x: 'だいじょうぶ。\n言いたいことを、ゆっくり話して。' },
      { t: 'say', who: 'nico', x: '母さんに、元気かどうか\n教えてほしいんだ。' },
      { t: 'show', cap: 'decir（言う）', tbl: [['直説法 yo', 'digo'], ['接続法', '？？？']] },
      { t: 'ask', pred: true, q: '接続法は、yo の形から作るんだった。\ndecir の接続法は？', o: ['diga', 'deca', 'dica'], a: 0, r: '`{diga}`。\nyo の形 `digo` の -o をとって a。\n**g も残る。だから yo の形から作る。**' },
      { t: 'note', ti: 'yo の形が不規則な動詞', tbl: [['tengo（tener）', '{tenga}'], ['vengo（venir）', '{venga}'], ['hago（hacer）', '{haga}'], ['digo（decir）', '{diga}'], ['salgo（salir）', '{salga}'], ['conozco（conocer）', '{conozca}']], li: ['作り方は規則動詞と同じ', 'yo の形の不規則が、全部の人称に残る', 'なぜ：作り方のもとが、原形ではなく yo の形だから', '原形から作ると `tena`・`deca` とまちがえる'] },
      { t: 'forge', p: 'tú', w: 'digo', cut: 'o', add: 'as', o: ['a', 'as', 'es'], out: '{digas}', ja: '（君が）言う', hint: 'yo の形 digo の **o** をタップ' },
      { t: 'seal', who: 'nico', need: '母さんに「どうしてるか、教えてほしい」と書いて。', es: 'Quiero que me ___ cómo estás.', v: 'decir', mood: 'sub', o: ['dices', 'digas', 'diga'], a: 1, out: 'Quiero que me {digas} cómo estás.', ja: 'どうしているか、教えてほしい。',
        mis: '母さんの返事：「いつも教えてるって？ まだ1通も書いてないのに」', why: 'なぜ：`quiero que` は願望。まだ実現していない → 接続法。\n形：`digo` → `diga`、母さんには tú で `{digas}`。' },
      { t: 'say', who: 'nico', x: '母さんに、町に来てほしいんだ。\nでも、来られるかなあ。' },
      { t: 'show', cap: 'poder（できる）の接続法', tbl: [['yo', '{pueda}'], ['tú', '{puedas}'], ['él・ella・usted', '{pueda}'], ['nosotros', '{podamos}'], ['vosotros', '{podáis}'], ['ellos・ustedes', '{puedan}']] },
      { t: 'ask', pred: true, q: 'nosotros・vosotros だけ ue にならない。\nなぜだと思う？', o: ['直説法でも podemos・podéis だから', 'たまたま', '-ir の動詞だから'], a: 0, r: '直説法でも `podemos`・`podéis`。\n**母音が変わるのは、強く読む音節だけ。**\nnosotros・vosotros は、語尾を強く読む。' },
      { t: 'note', ti: '語幹の母音が変わる動詞', tbl: [['quiero（querer）', '{quiera}'], ['puedo（poder）', '{pueda}'], ['vuelvo（volver）', '{vuelva}'], ['pienso（pensar）', '{piense}'], ['duermo（dormir）', '{duerma}・{durmamos}'], ['pido（pedir）', '{pida}・{pidamos}']], li: ['直説法と同じところで e → ie・o → ue', 'なぜ：母音が変わるのは、強く読む音節だけ', '-ar・-er の nosotros・vosotros は変わらない', '　（語尾を強く読むから）：`{podamos}`', '-ir は nosotros・vosotros も i・u：`{durmamos}`', 'pedir 型（e → i）は全部の人称で i：`{pida}`', '-ir の i・u は、決まりとして覚える'] },
      { t: 'seal', who: 'nico', need: '母さんに「町に来られるといいな」と書いて。', es: 'Espero que ___ venir a la ciudad.', v: 'poder', mood: 'sub', o: ['puedes', 'puedas', 'podas'], a: 1, out: 'Espero que {puedas} venir a la ciudad.', ja: '町に来られるといいな。',
        mis: '母さんの返事：「来られるって、だれが決めたの？ 畑もあるのに」', why: 'なぜ：`espero que` は願望。まだ実現していない → 接続法。\n形：`puedo` → `{puedas}`（tú）。o → ue は直説法と同じ。' },
      { t: 'say', who: 'nico', x: '来たら、港でぼくをさがしてね。' },
      { t: 'show', cap: 'buscar（さがす）', tbl: [['直説法 yo', 'busco'], ['-o をとって e', 'busce？']] },
      { t: 'ask', pred: true, q: '`busce` と書くと、どう読む？', o: ['「ブスセ」になってしまう', '「ブスケ」', 'どちらでもない'], a: 0, r: 'e の前の c は「セ」の音。\n「ケ」の音を残すために **qu** と書く：`{busque}`。' },
      { t: 'note', ti: 'つづりが変わる動詞（-car・-gar・-zar）', tbl: [['busco（buscar）', '{busque}'], ['llego（llegar）', '{llegue}'], ['empiezo（empezar）', '{empiece}']], li: ['e の前で c → qu・g → gu・z → c', 'なぜ：音を変えないため', '`llege` だと「ジェヘ」と読んでしまう', 'z → c は「e の前は c と書く」決まり'] },
      { t: 'seal', who: 'nico', need: '「港で、ぼくをさがしてほしい」と書いて。', es: 'Quiero que me ___ en el puerto.', v: 'buscar', mood: 'sub', o: ['buscas', 'busques', 'busces'], a: 1, out: 'Quiero que me {busques} en el puerto.', ja: '港で、ぼくをさがしてほしい。',
        mis: '母さんの返事：「もうさがしてるって？ まだ町に行ってもいないよ」', why: 'なぜ：`quiero que` は願望 → 接続法。\n形：`busco` → `busque`（c → qu で「ケ」の音を残す）、tú は `{busques}`。' },
      { t: 'seal', who: 'nico', need: '「母さんがぼくを大事に思ってくれてるのは知ってる」と書いて。', es: 'Mamá, sé que me ___ mucho.', v: 'querer', mood: 'ind', o: ['quieres', 'quieras', 'quiera'], a: 0, out: '[Mamá], sé que me {quieres} mucho.', ja: '母さん、ぼくのことを大事に思ってくれてるの、知ってるよ。',
        mis: '母さんの返事：「大事に思ってほしいって？ そんなの、あたりまえでしょう……」', why: 'なぜ：`sé que`（知っている）は、事実として述べる → 直説法。\n形：tú の直説法 `{quieres}`。' },
      { t: 'tip', id: 't-l2', ti: 'yo の形から作る', x: 'yo の形が不規則でも同じ：`digo` → `{diga}`\ne → ie・o → ue：`{quiera}`・`{pueda}`（nosotros は `{podamos}`）\n-ir は nosotros も i・u：`{durmamos}`・`{pidamos}`\n-car・-gar・-zar：`{busque}`・`{llegue}`・`{empiece}`',
        why: '作り方のもとが、原形ではなく直説法 yo の形。だから yo の形の不規則（tengo の g など）がそのまま残る。-ar・-er の nosotros・vosotros で母音が変わらないのは、直説法と同じく、そこを強く読まないから（-ir の i・u は決まりとして覚える）。' },
      { t: 'map', hi: ['yo-irr', 'stem', 'spell'], x: '形の作り方に、3つの型が増えたわ。\nどれも yo の形から作る。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'nico', to: 'Querida mamá:', body: [['Sé que me {quieres} mucho.', 'ぼくのことを大事に思ってくれてるの、知ってるよ。'], ['Quiero que me {digas} cómo estás.', 'どうしているか、教えてほしい。'], ['Espero que {puedas} venir a la ciudad.', '町に来られるといいな。'], ['Quiero que me {busques} en el puerto.', '港で、ぼくをさがしてね。']], sign: 'Tu hijo,\n[Nico]', note: '署名だけは、ニコが自分で書いた。大きくて、少しかたむいた字。' },
      { t: 'mono', x: 'ニコは字を知らない。\nでも、何を書きたいかは、だれよりも知っていた。' }
    ]
  },
  /* ================= DAY 2 ================= */
  {
    /* 説明原稿 1-5・2-4（ojalá） */
    id: 'L3', no: 3, day: 2, icon: '🕰️', ti: '弟への手紙', sub: '不規則な6つ（sea・esté・vaya…）・ojalá',
    ev: { who: 'anselmo', line: '戦争で別れた弟が、見つかったんじゃ……' },
    actors: [],
    steps: [
      { t: 'scene', x: 'いなかの母さんから、ニコに返事が来た。\n「その字は、だれが書いたの？」\n代書屋のうわさが、町に広がりはじめた。' },
      { t: 'say', who: 'anselmo', x: 'わしはアンセルモ。時計屋じゃ。\n戦争で別れた弟のフェリクスが、\nセビリアで生きておると分かった。' },
      { t: 'say', who: 'anselmo', x: '弟に、手紙を書いてくれんか。\n元気でおるといいが……' },
      { t: 'show', cap: 'estar（〜にいる・〜の状態だ）', tbl: [['直説法 yo', 'estoy'], ['接続法', '？？？']] },
      { t: 'ask', pred: true, q: '`estoy` の -o をとろうとすると？', o: ['-o で終わっていないので、とれない', '`esty` になる', '`esta` になる'], a: 0, r: 'yo の形が **-o で終わらない**。\nだから、作り方が使えない。\n形をそのまま覚える：`{esté}`。' },
      { t: 'note', ti: '不規則な6つ', tbl: [['soy（ser）', '{sea}'], ['estoy（estar）', '{esté}'], ['voy（ir）', '{vaya}'], ['doy（dar）', '{dé}'], ['he（haber）', '{haya}'], ['sé（saber）', '{sepa}']], li: ['この6つは、形をそのまま覚える', '覚える理由：yo の形が -o で終わらず、作り方が使えない', 'estar は ´ がつく：`{esté}`・`{estés}`（`{estemos}` だけ ´ なし）', 'dar の ´ は `{dé}` だけ（`{des}`・`{den}`）'] },
      { t: 'ask', q: '`ir`（行く）の、tú の接続法は？', o: ['vayas', 'vas', 'vaya'], a: 0, why: 'なぜ：ir は不規則な6つの1つ。`{vaya}` を覚える。\n形：tú は -s で `{vayas}`。`vas` は直説法。' },
      { t: 'note', ti: '願望の ojalá', li: ['`Ojalá`（〜だといいなあ）＋ 接続法', 'なぜ：願望。まだ実現していない', 'que はなくてよい：`Ojalá {llueva}.`（`Ojalá que` も可）', '文の頭に置く'] },
      { t: 'seal', who: 'anselmo', need: 'フェリクスに「元気でおるといいが」と書いてくれ。', es: 'Ojalá ___ bien.', v: 'estar', mood: 'sub', o: ['estás', 'estés', 'esté'], a: 1, out: 'Ojalá {estés} bien.', ja: '元気でおるといいが。',
        mis: 'フェリクスの返事：「元気だと決めつけないでくれ。……まあ、元気だが」', why: 'なぜ：`ojalá` は願望。元気かどうか、まだ分からない → 接続法。\n形：estar は不規則 `{esté}`、tú は `{estés}`。' },
      { t: 'seal', who: 'anselmo', need: '「おまえがセビリアに住んでおるのは、知っておる」と書いてくれ。', es: 'Sé que ___ en Sevilla.', v: 'vivir', mood: 'ind', o: ['vives', 'vivas', 'viva'], a: 0, out: 'Sé que {vives} en Sevilla.', ja: 'おまえがセビリアに住んでおるのは、知っておる。',
        mis: 'フェリクスの返事：「住んでいてほしい？ もう住んでるよ」', why: 'なぜ：`sé que` は、事実として述べる → 直説法。\n形：tú の直説法 `{vives}`。' },
      { t: 'say', who: 'anselmo', x: 'わしの店に来てほしい。\nだが、場所が分かるかのう。' },
      { t: 'seal', who: 'anselmo', need: '「わしの店に来てほしい」と書いてくれ。', es: 'Quiero que ___ a mi tienda.', v: 'venir', mood: 'sub', o: ['vienes', 'vengas', 'venga'], a: 1, out: 'Quiero que {vengas} a mi tienda.', ja: 'わしの店に来てほしい。',
        mis: 'フェリクスの返事：「もう行くことに決まってるのかい？」', why: 'なぜ：`quiero que` は願望 → 接続法。\n形：`vengo` → `venga`、tú は `{vengas}`。' },
      { t: 'seal', who: 'anselmo', need: '「場所が分かるといいが」と書いてくれ。', es: 'Espero que ___ dónde está.', v: 'saber', mood: 'sub', o: ['sabes', 'sepas', 'sepa'], a: 1, out: 'Espero que {sepas} dónde está.', ja: '場所が分かるといいが。',
        mis: 'フェリクスの返事：「知ってるとも。……いや、知らないけど」', why: 'なぜ：`espero que` は願望 → 接続法。\n形：saber は不規則 `{sepa}`、tú は `{sepas}`。' },
      { t: 'say', who: 'anselmo', x: 'これで、弟に届く。\n……返事は、来るかのう。' },
      { t: 'tip', id: 't-l3', ti: '不規則な6つ・ojalá', x: '`{sea}`・`{esté}`・`{vaya}`・`{dé}`・`{haya}`・`{sepa}`\n`Ojalá` ＋ 接続法（que はなくてよい）',
        why: '6つは yo の形（soy・estoy・voy・doy・he・sé）が -o で終わらないので、yo の形から作る方法が使えない。ojalá は願望なので、あとの内容はまだ実現していない → 接続法。' },
      { t: 'map', hi: ['ex6', 'ojala'], x: '形の作り方は、これでぜんぶ。\nあとは、いつ使うかを習うだけ。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'anselmo', to: 'Querido [Félix]:', body: [['Sé que {vives} en Sevilla.', 'おまえがセビリアに住んでおるのは、知っておる。'], ['Ojalá {estés} bien.', '元気でおるといいが。'], ['Quiero que {vengas} a mi tienda.', 'わしの店に来てほしい。'], ['Espero que {sepas} dónde está.', '場所が分かるといいが。']], sign: 'Tu hermano,\n[Anselmo]' },
      { t: 'mono', x: '「元気だ」ではなく「元気だといい」。\n分からないことは、事実としては書けない。' }
    ]
  },
  {
    /* 説明原稿 2-1：願望・依頼（pedir・decir の2通り）・主語が同じなら原形 */
    id: 'L4', no: 4, day: 2, icon: '📮', ti: '伝言のゆくえ', sub: '願望・依頼の que（pedir que・dile que）・主語が同じなら原形',
    ev: { who: 'teo', line: 'アンセルモさんに、セビリアから一通。' },
    actors: [],
    steps: [
      { t: 'scene', x: 'アンセルモの手紙を送って、一週間。\n郵便のテオが、セビリアからの返事を持ってきた。' },
      { t: 'say', who: 'teo', x: '郵便のテオです。\nアンセルモさんに、一通。' },
      { t: 'letter', who: 'anselmo', recv: true, to: 'Hermano:', body: [['{Llego} el domingo.', '日曜に着く。']], sign: '[Félix]' },
      { t: 'say', who: 'anselmo', x: '……これだけか。\nあいつらしいのう。' },
      { t: 'say', who: 'anselmo', x: 'テオ、フェリクスに伝言をたのむ。\nわしは元気だ、と。\nそれから、店に来るように、と。' },
      { t: 'show', cap: '同じ dile que（彼に言って）', tbl: [['Dile que {estoy} bien.', '「わしは元気だ」と伝えて'], ['Dile que {venga}.', '「来るように」と言って']] },
      { t: 'ask', pred: true, q: '同じ `dile que`。\nなぜ形がちがう？', o: ['事実を伝えるか、してほしいことを伝えるか', '言う人がちがうから', '時がちがうから'], a: 0, r: '事実を伝える → 直説法。\n「〜するように」と頼む → 接続法。' },
      { t: 'note', ti: 'decir que は2通り', li: ['事実を伝える → 直説法', '　`Dile que {estoy} bien.`', '「〜するように」と頼む → 接続法', '　`Dile que {venga}.`', 'なぜ：頼む内容は、まだ実現していない'] },
      { t: 'seal', who: 'anselmo', need: 'テオに「フェリクスに、わしは元気だと伝えてくれ」と書いて。', es: 'Dile a Félix que ___ bien.', v: 'estar', mood: 'ind', o: ['estoy', 'esté', 'estés'], a: 0, out: 'Dile a Félix que {estoy} bien.', ja: 'フェリクスに、わしは元気だと伝えてくれ。',
        mis: 'フェリクスの返事：「兄さんに元気でいろって？ ……もしかして、具合が悪いの!?」', why: 'なぜ：「わしは元気だ」は事実。事実を伝える `decir que` → 直説法。\n形：yo の直説法 `{estoy}`。' },
      { t: 'seal', who: 'anselmo', need: '「わしの店に来るよう、言ってくれ」と書いて。', es: 'Dile que ___ a mi tienda.', v: 'venir', mood: 'sub', o: ['viene', 'venga', 'vengas'], a: 1, out: 'Dile que {venga} a mi tienda.', ja: 'わしの店に来るよう、言ってくれ。',
        mis: 'フェリクスの返事：「兄さんの店に、ぼくが来ることになってるんだね。……それで？」', why: 'なぜ：「来るように」は頼み。まだ実現していない → 接続法。\n形：来るのはフェリクス（él）。`vengo` → `{venga}`。' },
      { t: 'say', who: 'anselmo', x: '駅まで迎えに行きたいが……\n足がのう。' },
      { t: 'note', ti: '主語が同じなら原形', li: ['自分がしたい → **que を使わず原形**', '　`Quiero {ir}.`（私は行きたい）', '別の人にしてほしい → que ＋ 接続法', '　`Quiero que {vayas}.`（君に行ってほしい）', 'なぜ：願望の que ＋ 接続法は「別の人に」してほしい形'] },
      { t: 'ask', q: '「（わしは）駅に行きたい」は？', o: ['Quiero ir a la estación.', 'Quiero que vaya a la estación.', 'Quiero que voy a la estación.'], a: 0, why: 'なぜ：行くのは自分（主語が同じ）なので、原形 `ir`。\n`Quiero que {vaya}` だと「（だれかに）行ってほしい」。' },
      { t: 'enter', who: 'ines' },
      { t: 'say', who: 'ines', x: 'テオ、お客さんに伝言をお願い。\nあした、また来てくださいって。' },
      { t: 'note', ti: 'pedir que（〜するよう頼む）', li: ['`pedir que` ＋ 接続法', 'なぜ：頼む内容は、まだ実現していない', '`querer que`・`esperar que` と同じ「願望・依頼」'] },
      { t: 'seal', who: 'ines', need: 'テオに「お客さんたちに、明日また来るよう頼んで」と書いて。', es: 'Pide a los clientes que ___ mañana.', v: 'volver', mood: 'sub', o: ['vuelven', 'vuelvan', 'vuelva'], a: 1, out: 'Pide a los clientes que {vuelvan} mañana.', ja: 'お客さんたちに、明日また来るよう頼んで。',
        mis: 'お客さんたち：「明日わたしたちが来るって、もう決まってるの？」', why: 'なぜ：`pedir que` は依頼。まだ実現していない → 接続法。\n形：`vuelvo` → `vuelva`、los clientes（ellos）は `{vuelvan}`。' },
      { t: 'tip', id: 't-l4', ti: '願望・依頼の que', x: '`quiero que`・`espero que`・`pedir que` ＋ 接続法\n`decir que`：事実 → 直説法、「〜するように」→ 接続法\n主語が同じなら原形：`Quiero {ir}.`',
        why: '願う・頼む内容は、まだ実現していない。事実として述べていないので接続法。decir que で事実を伝えるときは、事実として述べるので直説法。' },
      { t: 'map', hi: ['order', 'tell', 'same'], x: '「① que のあと」の\n願望・依頼が、そろったわ。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'anselmo', to: '[Teo]:', body: [['Dile a Félix que {estoy} bien.', 'フェリクスに、わしは元気だと伝えてくれ。'], ['Dile que {venga} a mi tienda.', 'わしの店に来るよう、言ってくれ。'], ['Quiero {ir} a la estación, pero no puedo.', '駅に迎えに行きたいが、行けん。']], sign: '[Anselmo]' },
      { t: 'mono', x: '同じ「伝えてくれ」でも、\n事実と頼みでは、動詞の形がちがう。' }
    ]
  },
  /* ================= DAY 3 ================= */
  {
    /* 説明原稿 2-1：感情・疑い・否定・必要 ⇔ 事実・確信 ＋ 2-4 quizá */
    id: 'L5', no: 5, day: 3, icon: '🥖', ti: 'パン屋と役所', sub: '感情・疑い・必要の que（siento que・no creo que・es importante que）',
    ev: { who: 'ines', line: '役所に手紙を出したいの。小麦が届かなくて……' },
    actors: [],
    steps: [
      { t: 'scene', x: 'フェリクスは、日曜の汽車で着いた。\nアンセルモの店の時計が、いっせいに鳴った。' },
      { t: 'scene', x: '月曜の朝。\n粉だらけのエプロンの人が、店に来た。' },
      { t: 'say', who: 'ines', x: 'パン屋のイネスです。\n小麦が、もうひと月も届かないの。\n役所に、手紙を出したくて。' },
      { t: 'show', cap: '同じ「明日届く」', tbl: [['Creo que la harina {llega} mañana.', '明日届くと思う'], ['No creo que la harina {llegue} mañana.', '明日届くとは思わない']] },
      { t: 'ask', pred: true, q: '`creo que` は直説法、`no creo que` は接続法。\nなぜ？', o: ['no creo que は、本当だと言い切っていないから', 'no がある文は、いつも接続法だから', '明日のことだから'], a: 0, r: '`creo que` は「本当だ」と思っている。\n`no creo que` は、本当だと言い切っていない。\n**事実として述べない → 接続法。**' },
      { t: 'note', ti: '疑い・否定', li: ['`no creo que`・`dudo que`・`es posible que`', '→ 接続法', 'なぜ：本当だと言い切っていない', '`creo que`・`es verdad que` → 直説法', 'なぜ：本当のこととして述べている'] },
      { t: 'seal', who: 'ines', need: '役所に「明日届くとは思えません」と書いて。', es: 'No creo que la harina ___ mañana.', v: 'llegar', mood: 'sub', o: ['llega', 'llegue', 'llegues'], a: 1, out: 'No creo que la harina {llegue} mañana.', ja: '明日小麦粉が届くとは思えません。',
        mis: '役所の返事：「届くのは分かっていて、思わないだけ？ どういう意味ですか？」', why: 'なぜ：`no creo que` は、本当だと言い切っていない → 接続法。\n形：`llego` → `{llegue}`（g → gu）。主語は la harina（él）。' },
      { t: 'seal', who: 'ines', need: '「みなさんが忙しいのは、分かっています」と書いて。', es: 'Sé que ustedes ___ mucho trabajo.', v: 'tener', mood: 'ind', o: ['tienen', 'tengan', 'tenga'], a: 0, out: 'Sé que ustedes {tienen} mucho trabajo.', ja: 'みなさんにお仕事がたくさんあるのは分かっています。',
        mis: '役所の返事：「仕事がたくさんあってほしい、とは？ もう山ほどありますよ……」', why: 'なぜ：`sé que` は、事実として述べる → 直説法。\n形：ustedes の直説法 `{tienen}`。' },
      { t: 'show', cap: '子どもたちにパンがない', tbl: [['Sé que los niños no {tienen} pan.', 'パンがないのを、知っている'], ['Siento que los niños no {tengan} pan.', 'パンがないのが、悲しい']] },
      { t: 'ask', pred: true, q: 'パンがないのは、事実。\nそれでも `siento que` は接続法。なぜ？', o: ['文が言いたいのは「悲しい」という気持ちだから', 'うそだから', 'まだ起きていないから'], a: 0, r: '文のまん中は「悲しい」という **気持ち**。\nque のあとは、その理由として出しているだけ。\n**事実として伝えていない → 接続法。**' },
      { t: 'note', ti: '感情', li: ['`me alegro de que`（うれしい）', '`siento que`（悲しい・残念）', '→ 接続法（que のあとが事実でも）', 'なぜ：文が述べているのは気持ち', 'que のあとは、気持ちの理由として出すだけ', '（`siento que` が「〜という気がする」なら直説法）'] },
      { t: 'seal', who: 'ines', need: '「子どもたちにパンがないのが、悲しいです」と書いて。', es: 'Siento que los niños no ___ pan.', v: 'tener', mood: 'sub', o: ['tienen', 'tengan', 'tenga'], a: 1, out: 'Siento que los niños no {tengan} pan.', ja: '子どもたちにパンがないのが、悲しいです。',
        mis: '役所の返事：「パンがない、とお知らせくださったのですね。……で、ご用件は？」', why: 'なぜ：`siento que` は感情。パンがないのは事実でも、気持ちの理由として述べる → 接続法。\n形：`tengo` → `tenga`、los niños（ellos）は `{tengan}`。' },
      { t: 'note', ti: '必要・大事', tbl: [['Es verdad que {abren} la tienda.', '店を開けるのは本当だ'], ['Es necesario que {abran} la tienda.', '店を開けることが必要だ']], li: ['`es necesario que`・`es importante que` → 接続法', 'なぜ：「そうあるべき」という判断で、事実として述べていない', '`es verdad que` → 直説法（事実として述べる）'] },
      { t: 'seal', who: 'ines', need: '「子どもたちがパンを食べられることが、大事なんです」と書いて。', es: 'Es importante que los niños ___ pan.', v: 'comer', mood: 'sub', o: ['comen', 'coman', 'coma'], a: 1, out: 'Es importante que los niños {coman} pan.', ja: '子どもたちがパンを食べることが大事です。',
        mis: '役所の返事：「子どもたちはもう食べているのですね。では、問題ありませんね」', why: 'なぜ：`es importante que` は判断。事実として述べていない → 接続法。\n形：`como` → `coma`、los niños（ellos）は `{coman}`。' },
      { t: 'note', ti: '文の頭の「たぶん」', tbl: [['Quizá {llueva} mañana.', '明日は雨かもしれない'], ['Tal vez {venga} el barco.', 'たぶん船が来る']], li: ['`quizá`・`tal vez` ＋ 接続法', 'なぜ：本当だと言い切っていない', '（かなり確かなときは、直説法も使う）'] },
      { t: 'ask', q: '「たぶん、小麦粉は火曜に届く」は？', o: ['Quizá la harina llegue el martes.', 'Quizá la harina llegar el martes.', 'Quizá la harina llegues el martes.'], a: 0, why: 'なぜ：`quizá` は、本当だと言い切っていない → 接続法。\n形：主語は la harina（él）で `{llegue}`。' },
      { t: 'say', who: 'ines', x: 'これで、小麦が届くといいけど。\n……届かなかったら、また書いてね。' },
      { t: 'tip', id: 't-l5', ti: '感情・疑い・必要', x: '感情：`me alegro de que`・`siento que`（事実でも接続法）\n疑い・否定：`no creo que`・`dudo que`・`es posible que`\n必要：`es necesario que`・`es importante que`\n`quizá`・`tal vez` ＋ 接続法\n直説法：`sé que`・`creo que`・`es verdad que`',
        why: '感情の文が述べているのは気持ちで、que のあとは理由として出すだけ。疑い・否定は本当だと言い切らない。必要は「そうあるべき」という判断。どれも que のあとを事実として述べていないので接続法。' },
      { t: 'map', hi: ['feel', 'doubt', 'need', 'think', 'maybe'], x: '「① que のあと」が、ぜんぶそろったわ。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'ines', to: 'Estimado señor alcalde:', body: [['Sé que ustedes {tienen} mucho trabajo.', 'みなさんにお仕事がたくさんあるのは分かっています。'], ['Siento que los niños no {tengan} pan.', '子どもたちにパンがないのが、悲しいです。'], ['No creo que la harina {llegue} mañana.', '明日小麦粉が届くとは思えません。'], ['Es importante que los niños {coman} pan.', '子どもたちがパンを食べることが大事です。']], sign: 'Atentamente,\n[Inés]' },
      { t: 'mono', x: '役所あての手紙なら、前のわたしにも書けた。\nでも「子どもたちに」の行で、ペンが少し重かった。' }
    ]
  },
  {
    /* 説明原稿 2-2 関係節 */
    id: 'L6', no: 6, day: 3, icon: '📰', ti: 'さがしています', sub: '人を説明する que（busco … que・no hay nadie que）',
    ev: { who: 'nico', line: '「字が読める子を求む」って、貼り紙があったんだ。' },
    actors: [],
    steps: [
      { t: 'scene', x: 'パン屋に、小麦が半分だけ届いた。\n店はいそがしい。\nニコは、毎朝パン屋の前で靴をみがいている。' },
      { t: 'say', who: 'nico', x: '代書人さん、聞いて。\nパン屋のイネスさんが、\n人をさがしてるんだって。' },
      { t: 'say', who: 'ines', x: '店を手伝ってくれる人がほしいの。\n貼り紙を書いてくれる？' },
      { t: 'show', cap: '2つの「〜する友だち」', tbl: [['Tengo un amigo que {habla} inglés.', '英語を話す友だちがいる'], ['Busco un amigo que {hable} inglés.', '英語を話す友だちをさがしている']] },
      { t: 'ask', pred: true, q: 'どちらも「英語を話す友だち」。\nなぜ形がちがう？', o: ['実際にいる人か、いるか分からない人か', '友だちの数がちがうから', '英語の話だから'], a: 0, r: '**実際にいる人** なら、直説法。\n**さがしている人**（いるか分からない）なら、接続法。' },
      { t: 'note', ti: '人を説明する que（関係節）', li: ['実際にいる人 → 直説法', '　`Tengo un amigo que {habla}…`', 'さがしている人（だれでもいい・いるか分からない）→ 接続法', '　`Busco un amigo que {hable}…`', 'なぜ：いるか分からない人のことは、事実として述べられない'] },
      { t: 'seal', who: 'ines', need: '貼り紙に「料理ができる人をさがしています」と書いて。', es: 'Buscamos una persona que ___ cocinar.', v: 'saber', mood: 'sub', o: ['sabe', 'sepa', 'sabes'], a: 1, out: 'Buscamos una persona que {sepa} cocinar.', ja: '料理ができる人をさがしています。',
        mis: '町の人の返事：「料理ができる人が、もう決まっているなら、なぜ募集を？」', why: 'なぜ：さがしている人は、いるか分からない。事実として述べられない → 接続法。\n形：saber は不規則 `{sepa}`。' },
      { t: 'seal', who: 'nico', need: '「ぼくには、字が読める友だちがいる」と書いて。', es: 'Tengo un amigo que ___ leer.', v: 'saber', mood: 'ind', o: ['sabe', 'sepa', 'sepas'], a: 0, out: 'Tengo un amigo que {sabe} leer.', ja: 'ぼくには、字が読める友だちがいる。',
        mis: 'イネスの返事：「字が読める友だちが、いるの？ いないの？ どっち？」', why: 'なぜ：実際にいる友だちのことは、事実として述べる → 直説法。\n形：él の直説法 `{sabe}`。' },
      { t: 'note', ti: 'いない人・いるか分からない人', tbl: [['No hay nadie que {sepa} leer aquí.', 'ここに字が読める人はいない'], ['¿Hay alguien que {tenga} un lápiz?', '鉛筆を持っている人はいる？']], li: ['`no hay nadie que`（〜する人はいない）→ 接続法', '`¿hay alguien que…?`（〜する人はいる？）→ 接続法', 'なぜ：いない人・いるか分からない人だから'] },
      { t: 'forge', p: 'nadie（él）', w: 'conozco', cut: 'o', add: 'a', o: ['a', 'e'], out: '{conozca}', ja: '（だれかが）知っている', hint: 'conocer の yo の形。**o** をタップ' },
      { t: 'seal', who: 'nico', need: '「この町には、ぼくを知っている人はだれもいない」と書いて。', es: 'No hay nadie que me ___ aquí.', v: 'conocer', mood: 'sub', o: ['conoce', 'conozca', 'conozco'], a: 1, out: 'No hay nadie que me {conozca} aquí.', ja: 'ここには、ぼくを知っている人はだれもいない。',
        mis: 'イネスの返事：「知っている人がいるのに、だれもいない？ よく分からないわ」', why: 'なぜ：いない人のことは、事実として述べられない → 接続法。\n形：`conozco` → `{conozca}`（nadie は él の形）。' },
      { t: 'say', who: 'ines', x: 'あら、ニコ。\nあなた、うちで働かない？\n字は、代書人さんに習えばいいわ。' },
      { t: 'say', who: 'nico', x: 'ほんとに？\n……母さんにも、書かなきゃ。\n今度は、ぼくの字で。' },
      { t: 'ask', q: 'イネスさんがさがしていた人、\nもう見つかった？', o: ['見つかった（ニコ！）', 'まだ見つからない'], a: 0, r: 'ニコに決まり。\n実際にいる人になったから、\nこれからは直説法で書ける。' },
      { t: 'tip', id: 't-l6', ti: '人を説明する que', x: '実際にいる人：`Tengo un amigo que {habla}…`（直説法）\nさがしている人：`Busco un amigo que {hable}…`（接続法）\nいない人：`No hay nadie que {sepa}…`（接続法）',
        why: '実際にいる人のことは、事実として述べられる。さがしている人・いない人は頭の中の条件にすぎず、事実として述べられないので接続法。' },
      { t: 'map', hi: ['unknown', 'exist'], x: '「② 人を説明する que」が埋まったわ。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'nico', to: 'Querida mamá:', body: [['No hay nadie que me {conozca} aquí.', 'ここには、ぼくを知っている人はだれもいない。'], ['Pero tengo un amigo que {sabe} leer.', 'でも、字が読める友だちがいる。'], ['Ahora {trabajo} en una panadería.', 'いまは、パン屋で働いてるよ。']], sign: '[Nico]', note: 'この手紙は、ニコが自分で書いた。字はまだ大きくて、ところどころ消した跡がある。' },
      { t: 'mono', x: 'さがしている人は、まだ頭の中にいる。\n見つかったとき、その人は事実として書けるようになる。' }
    ]
  },
  /* ================= DAY 4 ================= */
  {
    /* 説明原稿 2-3 副詞節 ＋ まとめ */
    id: 'L7', no: 7, day: 4, icon: '⛵', ti: '帰ってきたら', sub: '時・目的（cuando・antes de que・para que）・まとめ',
    ev: { who: 'luz', line: 'マルコから返事が来たの。港に着いたら、会いに来るって。' },
    actors: [],
    steps: [
      { t: 'scene', x: 'ニコがパン屋で働きはじめて、一週間。\nその夕方、ルスが息を切らして来た。' },
      { t: 'say', who: 'luz', x: 'マルコから、返事が来たの。\n港に着いたら、会いに来るって。\n……もう一通、書いてくれる？' },
      { t: 'show', cap: '2つの cuando', tbl: [['Cuando {llego} al puerto, te llamo.', '港に着くと（いつも）電話する'], ['Cuando {llegue} al puerto, te llamo.', '港に着いたら、電話するよ']] },
      { t: 'ask', pred: true, q: '同じ cuando。\n形は、何で分かれる？', o: ['いつものことか、まだ起きていないことか', 'だれが着くか', '文の長さ'], a: 0, r: 'いつものこと（実際に起きている）→ 直説法。\n**まだ起きていない、これからのこと** → 接続法。' },
      { t: 'note', ti: '時の cuando', li: ['これからのこと → 接続法：`Cuando {llegue}…`', 'なぜ：まだ起きていない', 'いつものこと → 直説法：`Cuando {llego}…`', 'なぜ：実際に起きている事実', 'cuando のあとに未来形は使わない'] },
      { t: 'seal', who: 'luz', need: '「あなたが帰ってきたら、いっしょに踊ろう」と書いて。', es: 'Cuando ___, vamos a bailar.', v: 'volver', mood: 'sub', o: ['vuelves', 'vuelvas', 'vuelva'], a: 1, out: 'Cuando {vuelvas}, vamos a bailar.', ja: 'あなたが帰ってきたら、いっしょに踊ろう。',
        mis: 'マルコの返事：「ぼくが帰ると、いつも踊ってたっけ？ まだ一度も帰ってないのに！」', why: 'なぜ：帰ってくるのは、まだ起きていないこれからのこと → 接続法。\n形：`vuelvo` → `{vuelvas}`（tú）。' },
      { t: 'seal', who: 'luz', need: '「わたし、仕事が終わると、いつも海を見るの」と書いて。', es: 'Cuando ___ de trabajar, miro el mar.', v: 'terminar', mood: 'ind', o: ['termino', 'termine', 'terminas'], a: 0, out: 'Cuando {termino} de trabajar, miro el mar.', ja: '仕事が終わると（いつも）、海を見るの。',
        mis: 'マルコの返事：「仕事が終わったら？ まだ終わってないの？ 大丈夫？」', why: 'なぜ：いつものことは、実際に起きている事実 → 直説法。\n形：yo の直説法 `{termino}`。' },
      { t: 'note', ti: 'いつも接続法の2つ', tbl: [['antes de que {salga} el barco', '船が出る前に'], ['para que no {estés} triste', '君が悲しくならないように']], li: ['`antes de que`（〜する前に）', 'なぜ：その時点では、まだ起きていない', '`para que`（〜するように）', 'なぜ：目的は、まだ実現していない', '主語が同じなら原形：`para {leer}`'] },
      { t: 'forge', p: 'el barco（él）', w: 'salgo', cut: 'o', add: 'a', o: ['a', 'e'], out: '{salga}', ja: '（船が）出る（前に）', hint: 'salir の yo の形。**o** をタップ' },
      { t: 'seal', who: 'luz', need: '「船が出る前に、わたしの手紙を受け取ってね」と書いて。', es: 'Recibe mi carta antes de que ___ el barco.', v: 'salir', mood: 'sub', o: ['sale', 'salga', 'salgas'], a: 1, out: 'Recibe mi carta antes de que {salga} el barco.', ja: '船が出る前に、わたしの手紙を受け取ってね。',
        mis: 'マルコの返事：「船はもう出たの？ じゃあ手紙はどこに……？」', why: 'なぜ：`antes de que` のあとは、その時点でまだ起きていない → いつも接続法。\n形：`salgo` → `{salga}`（主語は el barco）。' },
      { t: 'seal', who: 'luz', need: '「あなたがよく読めるように、大きな字で書くね」と書いて。', es: 'Escribo con letras grandes para que ___ bien.', v: 'leer', mood: 'sub', o: ['lees', 'leas', 'lea'], a: 1, out: 'Escribo con letras grandes para que {leas} bien.', ja: 'あなたがよく読めるように、大きな字で書くね。',
        mis: 'マルコの返事：「よく読めてるよ？ ……なんで急に大きな字に？」', why: 'なぜ：`para que` は目的。目的はまだ実現していない → いつも接続法。\n形：`leo` → `{leas}`（tú）。' },
      { t: 'letter', who: 'luz', to: 'Querido [Marco]:', body: [['Cuando {termino} de trabajar, miro el mar.', '仕事が終わると、いつも海を見るの。'], ['Escribo con letras grandes para que {leas} bien.', 'よく読めるように、大きな字で書くね。'], ['Recibe mi carta antes de que {salga} el barco.', '船が出る前に、この手紙を受け取ってね。'], ['Cuando {vuelvas}, vamos a bailar.', '帰ってきたら、いっしょに踊ろう。']], sign: 'Tu [Luz]' },
      { t: 'scene', x: 'マルコの船は、嵐で三日おくれて、港に着いた。\n町じゅうが、桟橋に集まった。' },
      { t: 'say', who: 'luz', x: '……帰ってきた。\n結婚式の招待状を、書いてほしい。' },
      { t: 'seal', who: 'luz', need: '町のみんなに「結婚式に来てくれるといいな」と書いて。（vosotros）', es: 'Esperamos que ___ a la boda.', v: 'venir', mood: 'sub', o: ['venís', 'vengáis', 'vengan'], a: 1, out: 'Esperamos que {vengáis} a la boda.', ja: 'みんなが結婚式に来てくれるといいな。',
        mis: '町のみんな：「もう行くことになってるの？ 招待状、まだもらってないけど？」', why: 'なぜ：`esperamos que` は願望。まだ実現していない → 接続法。\n形：`vengo` → `venga`、vosotros は -is で `{vengáis}`。`vengan` は ellos・ustedes。' },
      { t: 'tip', id: 't-l7', ti: '時・目的', x: 'cuando ＋ これから → 接続法：`Cuando {vuelvas}…`\ncuando ＋ いつも → 直説法：`Cuando {termino}…`\n`antes de que`・`para que` → いつも接続法',
        why: 'これから起きること、「前に」「〜するように」と言うことは、まだ実現していない。事実として述べられないので接続法。いつものことは実際に起きている事実なので直説法。' },
      { t: 'note', ti: '参考：命令の形', li: ['usted・ustedes への命令は、接続法と同じ形', '　`{Pase} usted.`（お入りください）', '　`{Vengan} mañana.`（明日来てください）', '否定の命令（tú）も、接続法と同じ形', '　`No {vengas}.`（来ないで）'] },
      { t: 'map', hi: ['yet', 'purpose', 'habit'], x: 'これで、表がぜんぶ埋まった。\n試験の前に、ここを見直してね。' },
      { t: 'drill', n: 10 },
      { t: 'letter', who: 'luz', to: 'Queridos amigos:', body: [['[Marco] ya {está} aquí.', 'マルコが、帰ってきました。'], ['Esperamos que {vengáis} a la boda.', 'みんなが結婚式に来てくれるといいな。']], sign: '[Luz] y [Marco]' },
      { t: 'mono', x: '事実なら青、事実として言い切れないなら赤。\n待つ人の手紙は、赤い封蝋ばかりだった。' }
    ]
  }
];

/* ボス（そのレッスンのあとに出る） */
OQ.bosses = [
  { id: 'B1', after: 'L2', day: 1, name: '霧の配達人ニエブラ', en: 'LA NIEBLA', face: '🌫️', col: '#9fb8d0', from: ['L1', 'L2'], n: 7,
    line: '霧の朝は、宛名の字がにじむ。……にじむ前に、封をしなさい。', win: '霧が晴れて、港に朝の光がさした。' },
  { id: 'B2', after: 'L4', day: 2, name: '石頭の検閲官セベロ', en: 'CENSOR SEVERO', face: '🕵️', col: '#c49a3a', from: ['L3', 'L4'], n: 8,
    line: 'その手紙は、事実として書いたのか。そうでないのか。……決まりなので、一通ずつ読ませてもらう。', win: 'セベロが帽子を取った。「……いい手紙だ。通してよし」' },
  { id: 'B3', after: 'L7', day: 4, name: '行きちがいの嵐', en: 'TORMENTA', face: '🌊', col: '#5a7bff', from: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'], n: 12, final: true,
    line: '風の強い夜は、手紙がよく迷子になる。……宛名を、たしかに。', win: '嵐が去った。町じゅうの窓に、手紙が届いた。' }
];

/* 日本語の用語（本文に出たら点線。タップで説明） */
OQ.gloss = {
  '接続法': 'que のあとなどで、内容を事実として述べないときの動詞の形（願い・気持ち・疑い・まだ起きていないこと）。直説法 yo の形の -o をとって、-ar は e、-er・-ir は a（hablo→hable・como→coma）。西検4級の範囲',
  '直説法': '事実として述べるときの、いつもの動詞の形（hablo・hablas…）。これまで習った現在形・過去形などはすべて直説法',
  '封蝋': '手紙の封をとじる、ろうのしるし。このアプリでは 🔵 青＝直説法、🔴 赤＝接続法',
  '原形': '動詞の、辞書にのっている形。-ar・-er・-ir で終わる（hablar・comer・vivir）',
  '母音': 'a・e・i・o・u の音',
  '語尾': '動詞の最後の、人ごとに変わる部分（-s・-mos・-is・-n）'
};
