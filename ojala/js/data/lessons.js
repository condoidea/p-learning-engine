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
    { id: 'stem',    L: 2, ti: '途中の母音が変わる動詞（e → ie・o → ue・e → i）', rule: 'yo の形から作る。ただし nosotros・vosotros では、-ar・-er は母音が変わらず（queramos）、-ir は i か u になる（pidamos・durmamos）', eg: 'quiero → {quiera}・{queramos}／pido → {pida}' },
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
      { t: 'scene', x: 'わたしは、役所で清書の係をしていた。\nいまは、坂の上の代書屋をついでいる。\n字を書けない人のかわりに、\n手紙を書く店だ。' },
      { t: 'say', x: 'いらっしゃい、代書人さん。\nわたしはパロマ。この店の伝書バト。\n手紙を運ぶのが仕事よ。' },
      { t: 'say', x: 'この店では、文を1つ書くたびに、\n小さな封蝋を押すの。色は {{blue}}青と{{red}}赤。\n使い分けは、書きながら教えるわね。' },
      { t: 'scene', x: '日が暮れたころ、\nエプロンのままの人が、店の戸をたたいた。' },
      { t: 'say', who: 'luz', x: '港の食堂のルスです。\nマルコの船から、三か月便りがないの。\n手紙を、書いてもらえますか。' },
      { t: 'show', cap: '書く前に見くらべよう（別の人の手紙から）', tbl: [['Sé que {regresas} el lunes.', '月曜に帰ると知っている'], ['Espero que {regreses} el lunes.', '月曜に帰るといいな']] },
      { t: 'ask', pred: true, q: 'どちらの文にも「あなたが月曜に帰る」が入っている。\n動詞の形は、どうなっている？', o: ['語尾がちがう（regresas／regreses）', 'どちらも同じ形', 'que の場所がちがう'], a: 0, r: '上の文は `{regresas}`、下の文は `{regreses}`。\n同じ「帰る」なのに、語尾が1文字ちがう。' },
      { t: 'note', ti: '直説法と接続法', li: ['上の文の `{regresas}` は、これまで習ってきた現在形。このような、いつもの形を **直説法** という。', '下の文の `{regreses}` は、きょう初めて習う形。この形を **接続法** という。', '接続法は、おもに **que のあとの動詞** に使う。前の `Sé` や `Espero` は、直説法のまま変わらない。'] },
      { t: 'ask', q: 'では、「月曜に帰る」を\n**事実として** 述べているのは、どちら？', o: ['Sé que regresas（帰ると知っている）', 'Espero que regreses（帰るといいな）'], a: 0, why: '`Sé que`（〜と知っている）は、月曜に帰ることを事実として述べている。\n`Espero que`（〜だといいな）は、そうなってほしいと願っているだけ。' },
      { t: 'note', ti: '使い分けの決まり', li: ['`Sé que…` の文は、「月曜に帰る」を事実として述べている。このとき、動詞は直説法。', '`Espero que…` の文では、「月曜に帰る」は願いで、まだ実現していない。このとき、動詞は接続法。', 'つまり、que のあとの内容を **事実として述べるなら直説法**、**事実として述べないなら接続法** を使う。'] },
      { t: 'say', x: '封蝋の色も、これと同じ。\n事実として述べる文には{{blue}}青、\nそうでない文には{{red}}赤を押すの。' },
      { t: 'say', who: 'luz', x: 'じゃあ「帰ってきてほしい」は、\n赤い封蝋になるのね。' },
      { t: 'note', ti: '接続法の作り方：-ar 動詞', li: ['次は、形の作り方。`hablar`（話す）で見ていこう。', 'もとにするのは、直説法の **yo の形** の `hablo`。', '最後の -o をとって、かわりに **e** をつける。`hablo` は `{hable}` になる。'] },
      { t: 'forge', p: 'yo', w: 'hablo', cut: 'o', add: 'e', o: ['a', 'e', 'i'], out: '{hable}', ja: '（私が）話す', hint: '① **o** をタップして消す → ② 母音をえらぶ' },
      { t: 'note', ti: 'hablar（話す）の接続法', tbl: [['yo', '{hable}'], ['tú', '{hables}'], ['él・ella・usted', '{hable}'], ['nosotros', '{hablemos}'], ['vosotros', '{habléis}'], ['ellos・ustedes', '{hablen}']], li: ['人によって変わる語尾（-s・-mos・-is・-n）は、直説法と同じ。', 'ちがうのは、その前の母音。直説法の `hablas` の a が、接続法では e になって `{hables}`。', 'yo の形と él の形は同じ。どちらも `{hable}`。'] },
      { t: 'note', ti: '接続法の作り方：-er・-ir 動詞', li: ['`comer`（食べる）や `vivir`（住む）も、yo の形から -o をとるところまでは同じ。', 'ただし、つける母音は **a**。`como` は `{coma}`、`vivo` は `{viva}` になる。'] },
      { t: 'forge', p: 'yo', w: 'como', cut: 'o', add: 'a', o: ['a', 'e', 'i'], out: '{coma}', ja: '（私が）食べる', hint: '-er の動詞。**o** をタップ' },
      { t: 'note', ti: 'comer（食べる）・vivir（住む）', tbl: [['yo', '{coma}・{viva}'], ['tú', '{comas}・{vivas}'], ['él・ella・usted', '{coma}・{viva}'], ['nosotros', '{comamos}・{vivamos}'], ['vosotros', '{comáis}・{viváis}'], ['ellos・ustedes', '{coman}・{vivan}']], li: ['語尾の -s・-mos・-is・-n は、ここでも同じ。', 'つける母音だけを覚えればいい。**-ar 動詞は e、-er・-ir 動詞は a**。'] },
      { t: 'forge', p: 'tú', w: 'llamo', cut: 'o', add: 'es', o: ['e', 'es', 'en'], out: '{llames}', ja: '（君が）電話する', hint: 'tú の形。まず **o** を消す' },
      { t: 'say', x: '形が作れるようになったわ。\nでは、ルスさんの手紙に使ってみましょう。' },
      { t: 'note', ti: '願いを表す quiero que・espero que', li: ['`quiero que` は「〜してほしい」、`espero que` は「〜だといいな」。どちらも願いを表す。', 'que のあとには、願っている内容が来る。まだ実現していないことなので、**接続法** を使う。', '`sé que`（〜と知っている）のあとは、事実として述べる内容なので、直説法のまま。'] },
      { t: 'seal', who: 'luz', need: 'マルコに「早く帰ってきてほしい」と書いて。', es: 'Quiero que ___ pronto.', v: 'regresar', mood: 'sub', o: ['regresas', 'regreses', 'regrese'], a: 1, out: 'Quiero que {regreses} pronto.', ja: '早く帰ってきてほしい。',
        mis: 'マルコの返事：「早く帰る？ もう帰ることに決まってるの？ 船長はまだ何も言ってないよ……」', why: '`quiero que` は「〜してほしい」という願い。帰ることはまだ実現していないので、接続法を使う。\n`regreso` の -o をとって e をつけ、マルコ（tú）に合わせて -s をつけると `{regreses}`。' },
      { t: 'seal', who: 'luz', need: '「船の上でも、ちゃんと休んでね」と書いて。', es: 'Espero que ___ bien.', v: 'descansar', mood: 'sub', o: ['descansas', 'descanses', 'descansen'], a: 1, out: 'Espero que {descanses} bien.', ja: 'よく休めるといいな。',
        mis: 'マルコの返事：「よく休んでる？ いや、毎晩見張りで、ぜんぜん休めてないけど……」', why: '`espero que` は「〜だといいな」という願い。休めていることを事実として述べていないので、接続法を使う。\n`descanso` の -o をとって e をつけ、tú の -s をつけると `{descanses}`。`descansen` は ellos の形。' },
      { t: 'say', who: 'luz', x: 'それと……\n毎日がんばっているのは、\nちゃんと知ってるって。' },
      { t: 'seal', who: 'luz', need: '「あなたがたくさん働いているのは知ってる」と書いて。', es: 'Sé que ___ mucho.', v: 'trabajar', mood: 'ind', o: ['trabajas', 'trabajes', 'trabaje'], a: 0, out: 'Sé que {trabajas} mucho.', ja: 'あなたがたくさん働いていること、知ってる。',
        mis: 'マルコの返事：「もっと働いてほしいって？ これ以上は無理だよ……」', why: '`sé que` は「〜と知っている」。働いていることを事実として述べているので、直説法を使う。\n相手は tú なので、いつもの現在形の `{trabajas}`。' },
      { t: 'tip', id: 't-l1', ti: '接続法の使い方と、規則動詞の作り方', x: 'que のあとを事実として述べる → 直説法 `Sé que {hablas}.`\n事実として述べない → 接続法 `Quiero que {hables}.`\n作り方：yo の形の -o をとり、-ar は e、-er・-ir は a をつける\n`hablo` → `{hable}`　`como` → `{coma}`　`vivo` → `{viva}`',
        why: '`quiero que`・`espero que` のあとに来るのは、願っている内容。まだ実現していないので、事実としては述べられない。だから接続法を使う。' },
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
      { t: 'say', who: 'nico', x: 'ぼくはニコ。靴みがきをしてる。\nいなかの母さんに手紙を出したいんだ。\nでも、字が書けなくて。' },
      { t: 'say', x: 'だいじょうぶ。かわりに書くわ。\nお母さんに伝えたいことを、\nゆっくり話してみて。' },
      { t: 'say', who: 'nico', x: '母さんに、元気かどうか\n教えてほしいんだ。' },
      { t: 'show', cap: 'decir（言う・教える）', tbl: [['直説法の yo の形', 'digo'], ['接続法の yo の形', '？？？']] },
      { t: 'ask', pred: true, q: '`decir` の yo の形は、不規則な `digo`。\nここから接続法を作ると、どうなる？', o: ['diga', 'deca', 'dica'], a: 0, r: '`digo` の -o をとって、-ir 動詞なので a をつける。\n答えは `{diga}`。g もそのまま残る。' },
      { t: 'note', ti: 'yo の形が不規則な動詞', tbl: [['tengo（tener）', '{tenga}'], ['vengo（venir）', '{venga}'], ['hago（hacer）', '{haga}'], ['digo（decir）', '{diga}'], ['salgo（salir）', '{salga}'], ['conozco（conocer）', '{conozca}']], li: ['yo の形が不規則な動詞でも、-o をとって a をつける作り方は変わらない。', '接続法は、原形ではなく yo の形から作る。だから、`tengo` の g のような不規則なところが残る。', 'g は、yo 以外の形にも残る。`{tengas}`・`{tengamos}`・`{tengan}`。', '原形の `tener` から作ると、`tena` というまちがった形になるので注意。'] },
      { t: 'forge', p: 'tú', w: 'digo', cut: 'o', add: 'as', o: ['a', 'as', 'es'], out: '{digas}', ja: '（君が）言う', hint: 'yo の形 digo の **o** をタップ' },
      { t: 'seal', who: 'nico', need: '母さんに「どうしてるか、教えてほしい」と書いて。', es: 'Quiero que me ___ cómo estás.', v: 'decir', mood: 'sub', o: ['dices', 'digas', 'diga'], a: 1, out: 'Quiero que me {digas} cómo estás.', ja: 'どうしているか、教えてほしい。',
        mis: '母さんの返事：「いつも教えてるって？ まだ1通も書いてないのに」', why: '`quiero que` は「〜してほしい」という願い。母さんはまだ教えてくれていないので、接続法を使う。\n`digo` の -o をとって a をつけ、母さん（tú）に合わせて -s をつけると `{digas}`。' },
      { t: 'say', who: 'nico', x: '母さんに、町に来てほしいんだ。\nでも、来られるかなあ。' },
      { t: 'show', cap: 'poder（できる）の接続法', tbl: [['yo', '{pueda}'], ['tú', '{puedas}'], ['él・ella・usted', '{pueda}'], ['nosotros', '{podamos}'], ['vosotros', '{podáis}'], ['ellos・ustedes', '{puedan}']] },
      { t: 'ask', pred: true, q: '`puedo` から作るので、ほとんどの形に ue がある。\nnosotros と vosotros だけ o なのは、なぜ？', o: ['直説法でも podemos・podéis だから', 'たまたま', '-ir の動詞だから'], a: 0, r: '直説法でも、`puedo` に対して\n`podemos`・`podéis` は o のまま。\n接続法でも、同じところが o になる。' },
      { t: 'note', ti: '母音が変わる動詞：-ar・-er', tbl: [['quiero（querer）', '{quiera}・{queramos}'], ['puedo（poder）', '{pueda}・{podamos}'], ['vuelvo（volver）', '{vuelva}・{volvamos}'], ['pienso（pensar）', '{piense}・{pensemos}']], li: ['左は直説法の yo の形、右は接続法の yo と nosotros の形。', 'e が ie に、o が ue に変わるのは、その母音を強く読むとき。', 'nosotros と vosotros は、語尾のほうを強く読む。だから e・o のまま変わらない。', 'どの人の形で母音が変わるかは、直説法とまったく同じ。'] },
      { t: 'note', ti: '母音が変わる動詞：-ir', tbl: [['duermo（dormir）', '{duerma}・{durmamos}'], ['pido（pedir）', '{pida}・{pidamos}']], li: ['-ir 動詞は、nosotros と vosotros の母音が、直説法とちがう形になる。', '直説法は `dormimos` だが、接続法は `{durmamos}`。o が u になる。', '`pedir` のように e が i に変わる動詞は、どの人の形も i になる。`{pida}`・`{pidamos}`。', 'これには分かりやすい理由がないので、-ir 動詞の決まりとして覚えよう。'] },
      { t: 'seal', who: 'nico', need: '母さんに「町に来られるといいな」と書いて。', es: 'Espero que ___ venir a la ciudad.', v: 'poder', mood: 'sub', o: ['puedes', 'puedas', 'podas'], a: 1, out: 'Espero que {puedas} venir a la ciudad.', ja: '町に来られるといいな。',
        mis: '母さんの返事：「来られるって、だれが決めたの？ 畑もあるのに」', why: '`espero que` は「〜だといいな」という願い。来られるかどうかはまだ分からないので、接続法を使う。\n`puedo` の -o をとって a をつけ、tú の -s をつけると `{puedas}`。ue も残る。' },
      { t: 'say', who: 'nico', x: '来たら、港でぼくをさがしてね。' },
      { t: 'show', cap: 'buscar（さがす）', tbl: [['直説法の yo の形', 'busco'], ['-o をとって e をつけると', 'busce？']] },
      { t: 'ask', pred: true, q: '`busco` の c は「コ」と同じ k の音。\nでは、`busce` と書くと、c はどんな音になる？', o: ['「セ」の音に変わってしまう', '「ケ」と読める', '読まない'], a: 0, r: 'e の前の c は、「セ」と読む決まり。\n「ケ」と読んでほしいときは、qu と書く。\nだから、正しいつづりは `{busque}`。' },
      { t: 'note', ti: 'つづりが変わる動詞：-car・-gar・-zar', tbl: [['busco（buscar）', '{busque}'], ['llego（llegar）', '{llegue}'], ['empiezo（empezar）', '{empiece}']], li: ['-ar 動詞の接続法は e をつけるので、その前のつづりが変わることがある。', '`buscar` は c を qu に、`llegar` は g を gu に変える。もとの音を保つためのつづり。', '`llege` と書くと、ge の部分を「ヘ」のように読むことになってしまう。', '`empezar` は z を c に変える。スペイン語では、ふつう e の前に z を書かないから。'] },
      { t: 'seal', who: 'nico', need: '「港で、ぼくをさがしてほしい」と書いて。', es: 'Quiero que me ___ en el puerto.', v: 'buscar', mood: 'sub', o: ['buscas', 'busques', 'busces'], a: 1, out: 'Quiero que me {busques} en el puerto.', ja: '港で、ぼくをさがしてほしい。',
        mis: '母さんの返事：「もうさがしてるって？ まだ町に行ってもいないよ」', why: '`quiero que` は「〜してほしい」という願い。母さんはまだ町に来ていないので、接続法を使う。\n`busco` から作る。「ケ」の音にするために c を qu に変えて、tú の形は `{busques}`。' },
      { t: 'seal', who: 'nico', need: '「母さんがぼくを大事に思ってくれてるのは知ってる」と書いて。', es: 'Mamá, sé que me ___ mucho.', v: 'querer', mood: 'ind', o: ['quieres', 'quieras', 'quiera'], a: 0, out: '[Mamá], sé que me {quieres} mucho.', ja: '母さん、ぼくのことを大事に思ってくれてるの、知ってるよ。',
        mis: '母さんの返事：「大事に思ってほしいって？ そんなの、あたりまえでしょう……」', why: '`sé que` は「〜と知っている」。大事に思ってくれていることを、事実として述べているので、直説法を使う。\n相手は tú なので、いつもの現在形の `{quieres}`。' },
      { t: 'tip', id: 't-l2', ti: '不規則な動詞も、yo の形から作る', x: 'yo の形が不規則：`digo` → `{diga}`　`tengo` → `{tenga}`\n母音が変わる：`{quiera}`・`{pueda}`（nosotros は `{queramos}`・`{podamos}`）\n-ir 動詞は nosotros も変わる：`{durmamos}`・`{pidamos}`\nつづりが変わる：`{busque}`・`{llegue}`・`{empiece}`',
        why: '接続法は、原形ではなく直説法の yo の形から作る。だから、`tengo` の g のような不規則なところがそのまま残る。-ar・-er 動詞の nosotros・vosotros で母音が変わらないのは、語尾のほうを強く読むから。' },
      { t: 'map', hi: ['yo-irr', 'stem', 'spell'], x: 'きょう増えたのは、光っている3つ。\n少しずつちがうけれど、\nどれも yo の形から作る動詞よ。' },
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
      { t: 'show', cap: 'estar（〜の状態だ・〜にいる）', tbl: [['直説法の yo の形', 'estoy'], ['接続法の yo の形', '？？？']] },
      { t: 'ask', pred: true, q: '接続法を作るには、yo の形の最後の -o をとる。\n`estoy` では、どうなる？', o: ['-o で終わっていないので、とれない', '`esty` になる', '`esta` になる'], a: 0, r: '`estoy` は **-o で終わっていない**。\nだから、いつもの作り方が使えない。\n形をそのまま覚えることになる。' },
      { t: 'note', ti: '形をそのまま覚える6つの動詞', tbl: [['soy（ser）', '{sea}'], ['estoy（estar）', '{esté}'], ['voy（ir）', '{vaya}'], ['doy（dar）', '{dé}'], ['he（haber）', '{haya}'], ['sé（saber）', '{sepa}']], li: ['左の yo の形は、どれも -o で終わっていない。だから、この6つは右の形を覚える。', '人ごとの語尾は、これまでと同じ。`{sea}` なら、tú は `{seas}`、nosotros は `{seamos}`。', '`estar` は、アクセント記号も覚える。`{esté}`・`{estés}`・`{estén}`。nosotros の `{estemos}` にはつかない。', '`dar` でアクセント記号がつくのは、yo と él の `{dé}` だけ。前置詞の `de` と区別するため。'] },
      { t: 'ask', q: '`ir`（行く）の接続法は `{vaya}`。\nでは、tú の形は？', o: ['vayas', 'vas', 'vaya'], a: 0, why: '`{vaya}` に、tú の語尾 -s をつけて `{vayas}`。\n`vas` は、直説法の tú の形。' },
      { t: 'say', who: 'anselmo', x: '書き出しは、\n「元気でおるといいが」にしてくれ。' },
      { t: 'note', ti: '願いを表す ojalá', li: ['`ojalá` は「〜だといいなあ」という願いを表す。文の最初に置く。', '願っている内容は、まだ実現していない。だから、あとの動詞は **接続法**。', '`Ojalá {llueva}.` で「雨が降るといいなあ」。`Ojalá que {llueva}.` のように、que を入れてもいい。'] },
      { t: 'seal', who: 'anselmo', need: 'フェリクスに「元気でおるといいが」と書いてくれ。', es: 'Ojalá ___ bien.', v: 'estar', mood: 'sub', o: ['estás', 'estés', 'esté'], a: 1, out: 'Ojalá {estés} bien.', ja: '元気でおるといいが。',
        mis: 'フェリクスの返事：「元気だと決めつけないでくれ。……まあ、元気だが」', why: '`ojalá` は「〜だといいなあ」という願い。元気かどうかはまだ分からないので、接続法を使う。\n`estar` は、形をそのまま覚える動詞。`{esté}` に tú の -s をつけて `{estés}`。' },
      { t: 'seal', who: 'anselmo', need: '「おまえがセビリアに住んでおるのは、知っておる」と書いてくれ。', es: 'Sé que ___ en Sevilla.', v: 'vivir', mood: 'ind', o: ['vives', 'vivas', 'viva'], a: 0, out: 'Sé que {vives} en Sevilla.', ja: 'おまえがセビリアに住んでおるのは、知っておる。',
        mis: 'フェリクスの返事：「住んでいてほしい？ もう住んでるよ」', why: '`sé que` は「〜と知っている」。住んでいることを事実として述べているので、直説法を使う。\n相手は tú なので、いつもの現在形の `{vives}`。' },
      { t: 'say', who: 'anselmo', x: 'わしの店に来てほしい。\nだが、場所が分かるかのう。' },
      { t: 'seal', who: 'anselmo', need: '「わしの店に来てほしい」と書いてくれ。', es: 'Quiero que ___ a mi tienda.', v: 'venir', mood: 'sub', o: ['vienes', 'vengas', 'venga'], a: 1, out: 'Quiero que {vengas} a mi tienda.', ja: 'わしの店に来てほしい。',
        mis: 'フェリクスの返事：「もう行くことに決まってるのかい？」', why: '`quiero que` は「〜してほしい」という願い。フェリクスはまだ来ていないので、接続法を使う。\n`vengo` の -o をとって a をつけ、tú の -s をつけると `{vengas}`。' },
      { t: 'seal', who: 'anselmo', need: '「場所が分かるといいが」と書いてくれ。', es: 'Espero que ___ dónde está.', v: 'saber', mood: 'sub', o: ['sabes', 'sepas', 'sepa'], a: 1, out: 'Espero que {sepas} dónde está.', ja: '場所が分かるといいが。',
        mis: 'フェリクスの返事：「ぼくが場所を知ってるって？ いや、まだ聞いてないよ」', why: '`espero que` は「〜だといいな」という願い。場所を知っていると事実として述べてはいないので、接続法を使う。\n`saber` は、形をそのまま覚える動詞。`{sepa}` に tú の -s をつけて `{sepas}`。' },
      { t: 'say', who: 'anselmo', x: 'これで、弟に届く。\n……返事は、来るかのう。' },
      { t: 'tip', id: 't-l3', ti: '形を覚える6つの動詞と ojalá', x: '`{sea}`（ser）・`{esté}`（estar）・`{vaya}`（ir）\n`{dé}`（dar）・`{haya}`（haber）・`{sepa}`（saber）\n`Ojalá` のあとは接続法：`Ojalá {estés} bien.`',
        why: 'この6つは、yo の形（soy・estoy・voy・doy・he・sé）が -o で終わらない。だから、-o をとって作る方法が使えず、形をそのまま覚える。' },
      { t: 'map', hi: ['ex6', 'ojala'], x: '形の作り方は、これでぜんぶ習ったわ。\n次の依頼からは、\nどんなときに接続法を使うかを見ていくの。' },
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
      { t: 'say', who: 'anselmo', x: 'テオ、フェリクスに伝言をたのむ。\nわしは元気だと伝えてほしい。\nそれと、店に来るように言ってくれ。' },
      { t: 'show', cap: 'dile que …（彼に〜と言って）', tbl: [['Dile que {estoy} bien.', '「わしは元気だ」と伝えて'], ['Dile que {venga}.', '「来るように」と言って']] },
      { t: 'ask', pred: true, q: 'どちらも `dile que` で始まっている。\nなのに、上は直説法、下は接続法。なぜだろう？', o: ['上は事実を伝え、下はしてほしいことを伝えるから', '話している人がちがうから', '上は現在、下は過去のことだから'], a: 0, r: '「わしは元気だ」は、いまの事実。\n「来るように」は、\nフェリクスにしてほしいこと。' },
      { t: 'note', ti: 'dile que のあとの2つの形', li: ['`dile` は「彼に言って」。`decir`（言う）の命令の形 `di` に、`le`（彼に）がついている。', '事実を伝えてもらうときは、que のあとを **直説法** にする。`Dile que {estoy} bien.`', '「〜するように」と言ってもらうときは、**接続法** にする。`Dile que {venga}.`', '言われた人が来るかどうかは、まだ分からない。事実として述べていないので、接続法になる。'] },
      { t: 'seal', who: 'anselmo', need: 'テオに「フェリクスに、わしは元気だと伝えてくれ」と書いて。', es: 'Dile a Félix que ___ bien.', v: 'estar', mood: 'ind', o: ['estoy', 'esté', 'estés'], a: 0, out: 'Dile a Félix que {estoy} bien.', ja: 'フェリクスに、わしは元気だと伝えてくれ。',
        mis: 'フェリクスの返事：「兄さんが「元気でいろ」って？ ……ぼくは元気だけど、急にどうしたの!?」', why: '「わしは元気だ」は、いまの事実。それをそのまま伝えてもらうので、直説法を使う。\n元気なのは話しているアンセルモ（yo）なので、`{estoy}`。' },
      { t: 'seal', who: 'anselmo', need: '「わしの店に来るよう、言ってくれ」と書いて。', es: 'Dile que ___ a mi tienda.', v: 'venir', mood: 'sub', o: ['viene', 'venga', 'vengas'], a: 1, out: 'Dile que {venga} a mi tienda.', ja: 'わしの店に来るよう、言ってくれ。',
        mis: 'フェリクスの返事：「ぼくが兄さんの店に行くって、もう決まってるんだね。……いつの間に？」', why: '「来るように」は、フェリクスにしてほしいこと。まだ実現していないので、接続法を使う。\n来るのはフェリクス（él）なので、`vengo` から作って `{venga}`。`vengas` は tú の形。' },
      { t: 'say', who: 'anselmo', x: 'わしも、駅まで迎えに行きたい。\nだが、足が悪くてのう。' },
      { t: 'note', ti: '自分がしたいことは、原形で言う', li: ['`querer` は、「自分がしたい」と「ほかの人にしてほしい」で、言い方が変わる。', '自分がしたいときは、que を使わず、すぐあとに **原形** を置く。`Quiero {ir}.`（行きたい）', 'ほかの人にしてほしいときは、**que ＋ 接続法**。`Quiero que {vayas}.`（君に行ってほしい）', 'つまり、「願う人」と「する人」が同じなら原形、ちがう人なら que ＋ 接続法。'] },
      { t: 'ask', q: 'アンセルモが「（わしは）駅に行きたい」と言うなら？', o: ['Quiero ir a la estación.', 'Quiero que vaya a la estación.', 'Quiero que voy a la estación.'], a: 0, why: '願う人も、行く人も、アンセルモ。同じ人なので原形の `ir` を使う。\n`Quiero que {vaya}…` は「（ほかの人に）行ってほしい」という意味になる。' },
      { t: 'enter', who: 'ines' },
      { t: 'say', who: 'ines', x: 'あら、テオ。パン屋のイネスです。\nお客さんに、伝言をお願い。\nあした、また来てくださいって。' },
      { t: 'note', ti: '頼みごとの pedir que', li: ['`pedir que` は「〜するように頼む」。`querer que` と同じように、que のあとは **接続法**。', '頼んだだけでは、相手がするかどうかは分からない。まだ実現していないことだから。', '「だれに」は `a` で表す。`Pide a los clientes que…` で「お客さんたちに、〜するよう頼んで」。'] },
      { t: 'seal', who: 'ines', need: 'テオに「お客さんたちに、明日また来るよう頼んで」と書いて。', es: 'Pide a los clientes que ___ mañana.', v: 'volver', mood: 'sub', o: ['vuelven', 'vuelvan', 'vuelva'], a: 1, out: 'Pide a los clientes que {vuelvan} mañana.', ja: 'お客さんたちに、明日また来るよう頼んで。',
        mis: 'お客さんたち：「明日わたしたちが来るって、もう決まってるの？」', why: '`pedir que` は「〜するように頼む」。お客さんはまだ来ていないので、接続法を使う。\n`vuelvo` の -o をとって a をつける。来るのは los clientes（ellos）なので、-n をつけて `{vuelvan}`。' },
      { t: 'tip', id: 't-l4', ti: '願い・頼みごとの que と、原形', x: '願い・頼みごと → 接続法：`Pide que {vuelvan}.`\n`decir que` で事実を伝える → 直説法：`Dile que {estoy} bien.`\n`decir que` で「〜するように」→ 接続法：`Dile que {venga}.`\n自分がしたいこと → 原形：`Quiero {ir}.`',
        why: '願っていることや頼んでいることは、まだ実現していない。事実として述べていないので、接続法を使う。同じ decir que でも、事実を伝えるときは直説法になる。' },
      { t: 'map', hi: ['order', 'tell', 'same'], x: 'きょう光ったのは、\n頼みごとと、伝言の言い方。\n表の「① que のあと」に入るわ。' },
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
      { t: 'show', cap: '「明日、小麦粉が届く」と思う？', tbl: [['Creo que la harina {llega} mañana.', '明日届くと思う'], ['No creo que la harina {llegue} mañana.', '明日届くとは思わない']] },
      { t: 'ask', pred: true, q: '`creo que` のあとは直説法、\n`no creo que` のあとは接続法。なぜだろう？', o: ['no creo que は、届くことを事実として述べていないから', 'no がある文は、いつも接続法だから', '明日のことだから'], a: 0, r: '`creo que` は、「届く」と考えて、\nそれをそのまま述べている。\n`no creo que` は、「届く」を打ち消している。' },
      { t: 'note', ti: '疑い・否定を表す que', li: ['`no creo que`（〜とは思わない）のあとは **接続法**。que のあとの内容を、事実だと認めていないから。', '`dudo que`（〜を疑っている）と `es posible que`（〜かもしれない）も、同じ理由で接続法。', '反対に、`creo que`（〜と思う）と `es verdad que`（〜は本当だ）のあとは **直説法**。', 'こちらは、que のあとの内容を、本当のこととして述べているから。'] },
      { t: 'seal', who: 'ines', need: '役所に「明日届くとは思えません」と書いて。', es: 'No creo que la harina ___ mañana.', v: 'llegar', mood: 'sub', o: ['llega', 'llegue', 'llegues'], a: 1, out: 'No creo que la harina {llegue} mañana.', ja: '明日小麦粉が届くとは思えません。',
        mis: '役所の返事：「届くのは分かっていて、思わないだけ？ どういう意味ですか？」', why: '`no creo que` は「〜とは思わない」。届くことを事実だと認めていないので、接続法を使う。\n`llego` から作る。音を保つために g を gu に変えて `{llegue}`。主語は la harina なので él の形。' },
      { t: 'seal', who: 'ines', need: '「みなさんが忙しいのは、分かっています」と書いて。', es: 'Sé que ustedes ___ mucho trabajo.', v: 'tener', mood: 'ind', o: ['tienen', 'tengan', 'tenga'], a: 0, out: 'Sé que ustedes {tienen} mucho trabajo.', ja: 'みなさんにお仕事がたくさんあるのは分かっています。',
        mis: '役所の返事：「仕事がたくさんあってほしい、とは？ もう山ほどありますよ……」', why: '`sé que` は「〜と知っている」。仕事が多いことを事実として述べているので、直説法を使う。\n主語は ustedes なので、いつもの現在形の `{tienen}`。' },
      { t: 'say', who: 'ines', x: 'いちばん伝えたいのは、\n子どもたちのことなの。\nパンがなくて、わたしも悲しいわ。' },
      { t: 'show', cap: '子どもたちにパンがない', tbl: [['Sé que los niños no {tienen} pan.', 'パンがないのを知っている'], ['Siento que los niños no {tengan} pan.', 'パンがないのが悲しい']] },
      { t: 'ask', pred: true, q: 'パンがないのは、実際に起きていること。\nそれでも `siento que` のあとは接続法。なぜだろう？', o: ['述べたいのは「悲しい」という気持ちだから', 'パンがないのは、うそだから', 'まだ起きていないことだから'], a: 0, r: 'この文が述べているのは、\n「悲しい」という **気持ち**。\n「パンがない」は、その理由になっている。' },
      { t: 'note', ti: '感情を表す que', li: ['`siento que` は「〜が悲しい・残念だ」、`me alegro de que` は「〜がうれしい」。', 'このような感情の表現では、que のあとが実際に起きていることでも **接続法** を使う。', '文の目的は、気持ちを述べること。que のあとは、事実を知らせるためではなく、気持ちの理由として出している。', 'なお、`siento que` には「〜という気がする」の意味もある。そのときは直説法を使う。'] },
      { t: 'seal', who: 'ines', need: '「子どもたちにパンがないのが、悲しいです」と書いて。', es: 'Siento que los niños no ___ pan.', v: 'tener', mood: 'sub', o: ['tienen', 'tengan', 'tenga'], a: 1, out: 'Siento que los niños no {tengan} pan.', ja: '子どもたちにパンがないのが、悲しいです。',
        mis: '役所の返事：「パンがない、とお知らせくださったのですね。……で、ご用件は？」', why: '`siento que` は「〜が悲しい」という感情。パンがないことは気持ちの理由として出しているので、接続法を使う。\n`tengo` の -o をとって a をつける。主語は los niños（ellos）なので、-n をつけて `{tengan}`。' },
      { t: 'note', ti: '必要・大事だと述べる que', tbl: [['Es verdad que {abren} la tienda.', '店を開けるのは本当だ'], ['Es necesario que {abran} la tienda.', '店を開けることが必要だ']], li: ['`es verdad que` は、「店を開ける」を事実として述べている。だから **直説法**。', '`es necesario que`（〜が必要だ）は、そうするべきだという判断を述べている。だから **接続法**。', '必要だと言っても、店が実際に開いているとは限らない。`es importante que`（〜が大事だ）も同じ。'] },
      { t: 'seal', who: 'ines', need: '「子どもたちがパンを食べられることが、大事なんです」と書いて。', es: 'Es importante que los niños ___ pan.', v: 'comer', mood: 'sub', o: ['comen', 'coman', 'coma'], a: 1, out: 'Es importante que los niños {coman} pan.', ja: '子どもたちがパンを食べることが大事です。',
        mis: '役所の返事：「子どもたちはもう食べているのですね。では、問題ありませんね」', why: '`es importante que` は「〜が大事だ」という判断。食べていることを事実として述べていないので、接続法を使う。\n`como` の -o をとって a をつける。主語は los niños（ellos）なので、-n をつけて `{coman}`。' },
      { t: 'note', ti: 'たぶん：quizá・tal vez', tbl: [['Quizá {llueva} mañana.', '明日は雨かもしれない'], ['Tal vez {venga} el barco.', 'たぶん船が来る']], li: ['`quizá` と `tal vez` は、どちらも「たぶん・〜かもしれない」。文の最初に置き、que はつけない。', '本当かどうか分からないことを述べるので、あとの動詞は **接続法** にする。', '話し手がかなり確かだと思っているときは、直説法を使うこともある。'] },
      { t: 'ask', q: '「小麦粉は、火曜に届くかもしれない」は？', o: ['Quizá la harina llegue el martes.', 'Quizá la harina llegar el martes.', 'Quizá la harina llegues el martes.'], a: 0, why: '`quizá` は「〜かもしれない」。届くかどうか分からないので、接続法を使う。\n主語は la harina なので él の形の `{llegue}`。`llegues` は tú の形。' },
      { t: 'say', who: 'ines', x: 'これで、小麦が届くといいけど。\n……届かなかったら、また書いてね。' },
      { t: 'tip', id: 't-l5', ti: '感情・疑い・必要の que', x: '感情 → 接続法：`siento que`・`me alegro de que`\n疑い・否定 → 接続法：`no creo que`・`dudo que`・`es posible que`\n必要・大事 → 接続法：`es necesario que`・`es importante que`\nたぶん → 接続法：`quizá`・`tal vez`\n本当のこととして述べる → 直説法：`creo que`・`es verdad que`',
        why: '感情の文では、que のあとを気持ちの理由として出している。疑い・否定の文では、本当だと認めていない。必要の文では、そうするべきだと判断している。どれも、que のあとを事実として知らせる文ではないので、接続法を使う。' },
      { t: 'map', hi: ['feel', 'doubt', 'need', 'think', 'maybe'], x: '「① que のあと」が、ぜんぶそろったわ。\n接続法と直説法を、見くらべてみて。' },
      { t: 'drill', n: 8 },
      { t: 'letter', who: 'ines', to: 'Estimado señor alcalde:', body: [['Sé que ustedes {tienen} mucho trabajo.', 'みなさんにお仕事がたくさんあるのは分かっています。'], ['Siento que los niños no {tengan} pan.', '子どもたちにパンがないのが、悲しいです。'], ['No creo que la harina {llegue} mañana.', '明日小麦粉が届くとは思えません。'], ['Es importante que los niños {coman} pan.', '子どもたちがパンを食べることが大事です。']], sign: 'Atentamente,\n[Inés]' },
      { t: 'mono', x: '役所あての手紙なら、前のわたしにも書けた。\nでも「子どもたちに」の行で、ペンが少し重かった。' }
    ]
  },
  {
    /* 説明原稿 2-2 関係節 */
    id: 'L6', no: 6, day: 3, icon: '📰', ti: 'さがしています', sub: '人を説明する que（busco … que・no hay nadie que）',
    ev: { who: 'nico', line: 'パン屋のイネスさんが、人をさがしてるんだって。' },
    actors: [],
    steps: [
      { t: 'scene', x: 'パン屋に、小麦が半分だけ届いた。\n店はいそがしい。\nニコは、毎朝パン屋の前で靴をみがいている。' },
      { t: 'say', who: 'nico', x: '代書人さん、聞いて。\nパン屋のイネスさんが、\n人をさがしているんだって。' },
      { t: 'scene', x: 'そこへ、イネスが\n粉だらけの手で入ってきた。' },
      { t: 'say', who: 'ines', x: '店を手伝ってくれる人がほしいの。\n料理ができる人だと助かるわ。\n貼り紙を書いてくれる？' },
      { t: 'say', x: '貼り紙を書く前に、\n人を説明する文を見くらべてみて。\nよく似た文が、2つあるの。' },
      { t: 'show', cap: '「英語を話す友だち」', tbl: [['Tengo un amigo que {habla} inglés.', '英語を話す友だちがいる'], ['Busco un amigo que {hable} inglés.', '英語を話す友だちをさがしている']] },
      { t: 'ask', pred: true, q: '上は `{habla}`（直説法）、下は `{hable}`（接続法）。\n「友だち」は、上と下でどうちがう？', o: ['上は実際にいる人、下はいるか分からない人', '上は1人、下は2人以上', '上は男の人、下は女の人'], a: 0, r: '上の友だちは、実際にいる。\n下の友だちは、まだ見つかっていない。\nそんな人がいるかどうかも、分からない。' },
      { t: 'note', ti: '人を説明する que', li: ['この que は「英語を話す＋友だち」のように、前の名詞を説明する文をつなぐ。', '`Tengo un amigo que {habla}…` は、実際にいる友だちの話。英語を話すのは事実なので **直説法**。', '`Busco un amigo que {hable}…` は、「英語を話す人ならだれでも」とさがしている。', 'まだ会っていない人なので、「英語を話す」は事実ではなく条件。だから **接続法**。'] },
      { t: 'seal', who: 'ines', need: '貼り紙に「料理ができる人をさがしています」と書いて。', es: 'Buscamos una persona que ___ cocinar.', v: 'saber', mood: 'sub', o: ['sabe', 'sepa', 'sabes'], a: 1, out: 'Buscamos una persona que {sepa} cocinar.', ja: '料理ができる人をさがしています。',
        mis: '町の人の返事：「料理ができる人が、もう決まっているなら、なぜ募集を？」', why: 'さがしている人は、まだ見つかっていない。「料理ができる」は事実ではなく条件なので、接続法を使う。\n`saber` は、形をそのまま覚える動詞。主語は una persona なので él の形の `{sepa}`。' },
      { t: 'say', who: 'nico', x: 'ぼくも、母さんに手紙を書きたい。\nこの町のことを、知らせたいんだ。' },
      { t: 'seal', who: 'nico', need: '「ぼくには、字が読める友だちがいる」と書いて。', es: 'Tengo un amigo que ___ leer.', v: 'saber', mood: 'ind', o: ['sabe', 'sepa', 'sepas'], a: 0, out: 'Tengo un amigo que {sabe} leer.', ja: 'ぼくには、字が読める友だちがいる。',
        mis: '母さんの返事：「字が読める友だちが、いるの？ いないの？ どっち？」', why: '実際にいる友だちの話。字が読めることを事実として述べているので、直説法を使う。\n主語は un amigo なので、いつもの現在形の `{sabe}`。' },
      { t: 'note', ti: '「いない」と言うとき・「いる？」と聞くとき', tbl: [['No hay nadie que {sepa} leer aquí.', 'ここに字が読める人はいない'], ['¿Hay alguien que {tenga} un lápiz?', '鉛筆を持っている人はいる？']], li: ['`no hay nadie que`（〜する人はだれもいない）のあとは **接続法**。', 'そういう人がいないのだから、「字が読める」を事実としては述べられない。', '`¿hay alguien que…?`（〜する人はいますか）も、ふつう **接続法**。いるかどうか分からないから聞いている。'] },
      { t: 'forge', p: 'nadie（él）', w: 'conozco', cut: 'o', add: 'a', o: ['a', 'e'], out: '{conozca}', ja: '（だれかが）知っている', hint: 'conocer の yo の形。**o** をタップ' },
      { t: 'seal', who: 'nico', need: '「この町には、ぼくを知っている人はだれもいない」と書いて。', es: 'No hay nadie que me ___ aquí.', v: 'conocer', mood: 'sub', o: ['conoce', 'conozca', 'conozco'], a: 1, out: 'No hay nadie que me {conozca} aquí.', ja: 'ここには、ぼくを知っている人はだれもいない。',
        mis: '母さんの返事：「知っている人がいるのに、だれもいない？ よく分からないよ」', why: '`no hay nadie que` は「〜する人はだれもいない」。いない人のことは事実として述べられないので、接続法を使う。\n`conozco` の -o をとって a をつけると `{conozca}`。`nadie`（だれも〜ない）は él の形で受ける。' },
      { t: 'say', who: 'ines', x: 'あら、ニコ。\nあなた、うちで働かない？\n字は、代書人さんに習えばいいわ。' },
      { t: 'say', who: 'nico', x: 'ほんとに？\n……母さんに、また手紙を書かなきゃ。\n今度は、ぼくの字で。' },
      { t: 'ask', q: 'イネスさんの手伝いは、ニコに決まった。\nいまなら「店を手伝う男の子が **いる**」と言える。\nque のあとは、どちらの形？', o: ['直説法（実際にいる人だから）', '接続法（さがしている人だから）'], a: 0, why: 'ニコは、もう見つかって、実際にいる人。\nその人のことは事実として述べられるので、直説法。' },
      { t: 'tip', id: 't-l6', ti: '人を説明する que', x: '実際にいる人 → 直説法\n　`Tengo un amigo que {habla} inglés.`\nいるか分からず、さがしている人 → 接続法\n　`Busco un amigo que {hable} inglés.`\nいない人 → 接続法\n　`No hay nadie que {hable} inglés.`',
        why: '実際にいる人のことは、事実として述べられる。さがしている人の「英語を話す」は、事実ではなく条件。いない人についても、事実として述べることはできない。だから、この2つには接続法を使う。' },
      { t: 'map', hi: ['unknown', 'exist'], x: '表の「② 人を説明する que」が\n埋まったわ。その人が実際にいるかどうかを、\nまず考えてみて。' },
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
      { t: 'show', cap: '2つの cuando（〜するとき）', tbl: [['Cuando {llego} al puerto, te llamo.', '港に着くと、いつも電話する'], ['Cuando {llegue} al puerto, te llamo.', '港に着いたら、電話するね']] },
      { t: 'ask', pred: true, q: '上は `{llego}`（直説法）、下は `{llegue}`（接続法）。\n「港に着く」は、上と下でどうちがう？', o: ['上はいつものこと、下はこれから起きること', '上はわたし、下はほかの人が着くこと', '上は昼、下は夜のこと'], a: 0, r: '上は、着くたびにしていること。\n下は、これから着いたときのこと。\nまだ港には着いていない。' },
      { t: 'note', ti: '時を表す cuando', li: ['いつもしていることは、実際に起きている事実。だから、`cuando` のあとは **直説法**。', 'これから起きることは、まだ実現していない。だから、`cuando` のあとは **接続法**。', 'これからのことでも、`cuando`（〜したら）のあとの動詞に未来形は使わない。'] },
      { t: 'seal', who: 'luz', need: '「あなたが帰ってきたら、いっしょに踊ろう」と書いて。', es: 'Cuando ___, vamos a bailar.', v: 'volver', mood: 'sub', o: ['vuelves', 'vuelvas', 'vuelva'], a: 1, out: 'Cuando {vuelvas}, vamos a bailar.', ja: 'あなたが帰ってきたら、いっしょに踊ろう。',
        mis: 'マルコの返事：「ぼくが帰ると、いつも踊ってたっけ？ まだ一度も帰ってないのに！」', why: '帰ってくるのは、これから起きること。まだ実現していないので、`cuando` のあとは接続法を使う。\n`vuelvo` の -o をとって a をつけ、tú の -s をつけると `{vuelvas}`。' },
      { t: 'seal', who: 'luz', need: '「わたし、仕事が終わると、いつも海を見るの」と書いて。', es: 'Cuando ___ de trabajar, miro el mar.', v: 'terminar', mood: 'ind', o: ['termino', 'termine', 'terminas'], a: 0, out: 'Cuando {termino} de trabajar, miro el mar.', ja: '仕事が終わると（いつも）、海を見るの。',
        mis: 'マルコの返事：「仕事が終わったら？ まだ終わってないの？ 大丈夫？」', why: '仕事が終わるたびに、いつも海を見ている。実際に起きていることなので、`cuando` のあとは直説法を使う。\n仕事が終わるのは自分（yo）なので、`{termino}`。' },
      { t: 'note', ti: 'antes de que（〜する前に）', tbl: [['antes de que {salga} el barco', '船が出る前に']], li: ['「船が出る前に」と言うとき、船はまだ出ていない。', '「〜する前」には、そのことは必ずまだ起きていない。だから、`antes de que` のあとは **いつも接続法**。'] },
      { t: 'forge', p: 'el barco（él）', w: 'salgo', cut: 'o', add: 'a', o: ['a', 'e'], out: '{salga}', ja: '（船が）出る（前に）', hint: 'salir の yo の形。**o** をタップ' },
      { t: 'seal', who: 'luz', need: '「船が出る前に、わたしの手紙を受け取ってね」と書いて。', es: 'Recibe mi carta antes de que ___ el barco.', v: 'salir', mood: 'sub', o: ['sale', 'salga', 'salgas'], a: 1, out: 'Recibe mi carta antes de que {salga} el barco.', ja: '船が出る前に、わたしの手紙を受け取ってね。',
        mis: 'マルコの返事：「船はもう出たの？ じゃあ手紙はどこに……？」', why: '`antes de que` は「〜する前に」。その時点では、船はまだ出ていないので、いつも接続法を使う。\n`salgo` の -o をとって a をつけると `{salga}`。主語は el barco なので él の形。' },
      { t: 'say', who: 'luz', x: '船の上は、ゆれるでしょう。\n読みやすいように、\n大きな字で書いてあげたいの。' },
      { t: 'note', ti: 'para que（〜するように）', tbl: [['para que no {estés} triste', '君が悲しくならないように'], ['para {leer} bien', '（自分が）よく読むために']], li: ['`para que` は「〜するように」と、目的を表す。', '目的は、これから実現させたいこと。まだ実現していないので、`para que` のあとも **いつも接続法**。', 'する人が自分自身なら、que を使わず `para` ＋ 原形。`Quiero {ir}.` のときと同じ考え方。'] },
      { t: 'seal', who: 'luz', need: '「あなたがよく読めるように、大きな字で書くね」と書いて。', es: 'Escribo con letras grandes para que ___ bien.', v: 'leer', mood: 'sub', o: ['lees', 'leas', 'lea'], a: 1, out: 'Escribo con letras grandes para que {leas} bien.', ja: 'あなたがよく読めるように、大きな字で書くね。',
        mis: 'マルコの返事：「よく読めてるよ？ ……なんで急に大きな字に？」', why: '`para que` は「〜するように」という目的。これから実現させたいことなので、いつも接続法を使う。\n`leo` の -o をとって a をつけ、tú の -s をつけると `{leas}`。' },
      { t: 'letter', who: 'luz', to: 'Querido [Marco]:', body: [['Cuando {termino} de trabajar, miro el mar.', '仕事が終わると、いつも海を見るの。'], ['Escribo con letras grandes para que {leas} bien.', 'よく読めるように、大きな字で書くね。'], ['Recibe mi carta antes de que {salga} el barco.', '船が出る前に、この手紙を受け取ってね。'], ['Cuando {vuelvas}, vamos a bailar.', '帰ってきたら、いっしょに踊ろう。']], sign: 'Tu [Luz]' },
      { t: 'scene', x: 'マルコの船は、嵐で三日おくれて、港に着いた。\n町じゅうが、桟橋に集まった。' },
      { t: 'say', who: 'luz', x: '……帰ってきた。\nわたしたち、結婚するの。\n招待状を、書いてもらえますか。' },
      { t: 'seal', who: 'luz', need: '町のみんなに「結婚式に来てくれるといいな」と書いて。（vosotros）', es: 'Esperamos que ___ a la boda.', v: 'venir', mood: 'sub', o: ['venís', 'vengáis', 'vengan'], a: 1, out: 'Esperamos que {vengáis} a la boda.', ja: 'みんなが結婚式に来てくれるといいな。',
        mis: '町のみんな：「もう行くことになってるの？ 招待状、まだもらってないけど？」', why: '`esperamos que` は「〜だといいな」という願い。みんなが来るかどうかはまだ分からないので、接続法を使う。\n`vengo` から作り、vosotros の -is をつけて `{vengáis}`。`vengan` は ellos・ustedes の形。' },
      { t: 'tip', id: 't-l7', ti: '時・目的を表すとき', x: '`cuando` ＋ これから起きること → 接続法：`Cuando {vuelvas}…`\n`cuando` ＋ いつものこと → 直説法：`Cuando {termino}…`\n`antes de que`（〜する前に）→ いつも接続法\n`para que`（〜するように）→ いつも接続法',
        why: 'これから起きること、「〜する前に」と言うときのこと、目的として述べることは、どれもまだ実現していない。だから接続法を使う。いつものことは実際に起きているので、直説法を使う。' },
      { t: 'note', ti: '参考：接続法は、命令にも使う', li: ['usted と ustedes への命令には、接続法と同じ形を使う。', '`{Pase} usted.` は「お入りください」、`{Vengan} mañana.` は「明日来てください」。', '「〜しないで」という命令は、tú が相手でも接続法と同じ形。`No {vengas}.` は「来ないで」。'] },
      { t: 'map', hi: ['yet', 'purpose', 'habit'], x: 'これで、表がぜんぶ埋まったわ。\n迷ったときは、\nここを見直してみて。' },
      { t: 'drill', n: 10 },
      { t: 'letter', who: 'luz', to: 'Queridos amigos:', body: [['[Marco] ya {está} aquí.', 'マルコが、帰ってきました。'], ['Esperamos que {vengáis} a la boda.', 'みんなが結婚式に来てくれるといいな。']], sign: '[Luz] y [Marco]' },
      { t: 'mono', x: '事実として書くなら青、そうでなければ赤。\n待つ人の手紙は、赤い封蝋ばかりだった。' }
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
