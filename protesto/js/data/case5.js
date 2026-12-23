/* 第5話 いちばん重い本 — 最上級（el / la / los / las ＋ más ＋ 形容詞 ＋ de、el mejor / el mayor … de）
 *
 *  ■ shared/es-words.js に「まだない語」  形: 語 / 意味 / 品詞 / 級(5=5級, 4=4級, 3=4級より上)  ＋ 出てきた活用形
 *    biblioteca / 図書館 / n / 4            （bibliotecaria＝司書）
 *    bosque / 森 / n / 5
 *    hormiga / アリ / n / 4                 （hormigas）
 *    ardilla / リス / n / 4
 *    azúcar / 砂糖 / n / 4
 *    grano / つぶ・粒 / n / 4               （granos）
 *    estante / 棚 / n / 4
 *    ladrón / どろぼう / n / 4
 *    lector / 読書家・読む人 / n / 4
 *    visitante / 来館者・訪問者 / n / 4      （visitantes）
 *    poema / 詩 / n / 3                     （poemas）
 *    cuento / 童話・短い物語 / n / 4
 *    atlas / 地図帳 / n / 3
 *    kilo / キロ / n / 5                    （kilos）
 *    fuerte / 強い / adj / 5
 *    pesado / 重い / adj / 4
 *    ligero / 軽い / adj / 4                （ligeros）
 *    alto / 高い / adj / 5                  （第1話と共通）
 *    ancho / はばが広い / adj / 4           （ancha）
 *    mayor / 年上の・いちばん年上の / adj / 4
 *    menor / 年下の・いちばん年下の / adj / 4
 *    mejor / よりよい・最もよい / adj / 5
 *    único / ただ1つの / adj / 4            （única）
 *    solo / ただ〜だけ / adv / 5
 *    anoche / ゆうべ / adv / 4
 *    claro / もちろん / adv / 5
 *    tan・tanto / 〜なほど・それほど / adv / 0  （tantos）
 *    menos / より少ない・〜ほど…ない / adv / 0
 *    entrar / 入る / v / 5                  （entró）
 *    pasar / 通る・過ぎる / v / 5            （pasó）
 *    cerrar / 閉める / v / 5                （cerré）
 *    tomar / とる・持っていく / v / 5        （tomé）
 *    pesar / 重さがある / v / 4              （pesa）
 *    amar / 大好きだ・愛する / v / 4         （amamos）
 *    devolver / 返す・もどす / v / 4         （devolvemos）
 *    cuatro・ocho・treinta・mil / 4・8・30・1000 / num / 5
 *    nosotras / 私たち（女性） / pron / 0
 *    ※ 活用形だけ足す：abrir（abierta）、ser（son, fue, somos）、estar（estaba, estuve）、ir（voy）、sentir（siento＝lo siento）、
 *      como・del・pero・hasta・eso・esa・sí は機能語として 0 級で
 *    ※ 登録ずみ：libro, ratón, mono, elefante, ventana, pequeño, grande, tortuga, llave, ayudar など
 *
 *  ■ 文法の流れ：グラフのいちばん高い棒 → el más … de → 範囲は de（del）→ 名詞を入れる → la / las（性数）→ el mayor / el mejor
 *  ■ 復習：más…que・menos…que（第1話）、tanto…como（第2〜4話の形）、mayor / mejor（第3話）
 */
PQ.cases.push({
  id: 'c5', no: 5, title: 'いちばん重い本', es: 'El libro más pesado', icon: '📚',
  grammar: 'el / la más ＋ 形容詞 ＋ de',
  cover: '図書館の「いちばん重い本」が消えた。つかまったのは、森でいちばん力もちのゾウのパンチョ。',
  cast: {
    ardilla:  { n: 'リスの司書さん', es: 'Señora Ardilla', e: '🐿', role: '司書・リス' },
    elefante: { n: 'パンチョ', es: 'Pancho', e: '🐘', role: '被告・ゾウ' },
    mono:     { n: 'モノさん', es: 'Señor Mono', e: '🐒', role: '証人・本好き' },
    hormiga:  { n: 'ヒルダ', es: 'Hilda', e: '🐜', role: 'アリたちのリーダー' }
  },
  evidence: {
    libro:   { e: '📘', n: 'いちばん重い本', d: 'El libro del azúcar（砂糖の本）。表紙に砂糖がまぶしてある。重さ 30 kg。いちばん上の棚にあった。' },
    ventana: { e: '🪟', n: 'ひとつだけ開いた窓', d: '夜はドアに鍵。開いていたのは、図書館でいちばん小さな窓だけ。はば 5 cm。' },
    azucar:  { e: '🍬', n: '窓のさんの砂糖', d: '窓のさんに、1 mm の小さな足あとと砂糖のつぶ。つぶの列は、棚の下までつづいている。窓のさんに 100 こ、棚の下にも 100 こ。' },
    medidas: { e: '📏', n: '入口の体の幅の表', d: 'きのうの来館者の体の幅。ゾウ 200 cm、サル 40 cm、ネズミ 8 cm、アリ 1 cm。' },
    mono:    { e: '🐒', n: '証人モノ', d: '本好きのサル。きのうは夜の8時まで図書館で本を読んでいた。' }
  },
  steps: [
    /* ---------- 事務所 ---------- */
    { t: 'scene', place: 'office', cast: ['nico', 'mimi'] },
    { t: 'say', who: 'mimi', x: 'ニコ先生、次の依頼だよ！\nゾウのパンチョくんが、つかまったって。' },
    { t: 'say', who: 'nico', x: '図書館の本が消えたんだね。\nよし、まずは現場へ行こう。' },

    /* ---------- 図書館 ---------- */
    { t: 'scene', place: 'biblioteca', cast: ['nico', 'mimi', 'ardilla', 'elefante'] },
    { t: 'say', who: 'ardilla', es: '¡El libro grande no está!', x: '大きな本がないのよ！' },
    { t: 'say', who: 'elefante', es: '¡Yo no tomé el libro!', x: 'ぼくは本をとってないよ！' },
    { t: 'say', who: 'mimi', x: '消えたのは、図書館でいちばん重い本。\n今回は「いちばん…」という言い方を覚えよう。\nまずは、図書館の中を調べてみよう！' },
    { t: 'inspect', seq: 1, spots: [
      { e: '📚', n: '本棚', steps: [
        { t: 'say', who: 'ardilla', es: 'El libro estaba arriba.', x: 'あの本は、いちばん上の棚にあったの。' },
        { t: 'chart', title: '本の重さ', unit: 'kg', bars: [
          { e: '📘', n: '砂糖の本', v: 30 }, { e: '🗺', n: '地図帳', v: 12 }, { e: '📖', n: '童話集', v: 3 }, { e: '📜', n: '詩集', v: 1 }] },
        { t: 'ask', q: 'グラフを見て。いちばん重い本はどれ？', o: ['📘 砂糖の本', '🗺 地図帳', '📖 童話集', '📜 詩集'], a: 0 },
        { t: 'say', who: 'mimi', x: 'そう、30 kg の砂糖の本だね。\n「もっと重い」は más pesado。\nでは「いちばん重い」は、どう言うと思う？' },
        { t: 'ask', q: 'más pesado の前に1語足すと、「いちばん重い」になる。足す語は？', o: ['el', 'tan', 'menos'], a: 0,
          ng: '「ほかの本ではなく、その本だ」と1つに決める語、つまり冠詞を足すよ。',
          r: [{ t: 'say', who: 'mimi', es: 'El libro del azúcar es el más pesado.', x: '「砂糖の本は、いちばん重い」。\n冠詞の el を足すと「いちばん」になるよ。' }] },
        { t: 'note', title: 'いちばん〜', rows: [
          ['El libro del azúcar es [el más pesado].', '砂糖の本は、いちばん重い。'],
          ['Los poemas son [los más ligeros].', '詩集は、いちばん軽い。']],
          li: ['**冠詞 ＋ más ＋ 形容詞** で「いちばん…」という意味になる。',
            '冠詞は `el`・`la`・`los`・`las` の中から、主語の性と数に合わせて選ぶ。',
            '2つ目の文の主語 `los poemas`（詩）は男性名詞の複数なので、`los más ligeros` になる。'] },
        { t: 'ask', q: '___ に入るのは？', es: 'Los poemas son ___ más ligeros.', o: ['el', 'la', 'los'], a: 2,
          ng: 'poemas は男性名詞の複数だよ。冠詞もそれに合わせる。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、男性名詞の複数だから los だね。\n形容詞の ligeros も複数の形になっているよ。' }] },
        { t: 'say', who: 'mimi', x: '次は「図書館でいちばん重い」と言ってみよう。\n「図書館で」の部分には、\nどの語を使うと思う？' },
        { t: 'ask', q: '___ に入るのは、どっちだと思う？', es: 'el más pesado ___ la biblioteca', o: ['en', 'de'], a: 1,
          ng: '「図書館の本の中で」という意味だよ。「〜の」にあたる語を使う。',
          r: [{ t: 'say', who: 'mimi', es: 'Es el más pesado de la biblioteca.', x: '「図書館でいちばん重い」。\n使うのは de だよ。' }] },
        { t: 'note', title: '「〜の中で」は de', rows: [
          ['Es el más pesado [de] la biblioteca.', '図書館で いちばん重い。'],
          ['Es el más pesado [de] los cuatro.', '4冊の中で いちばん重い。']],
          li: ['「〜の中でいちばん」と言うときは、最後に **de ＋ 範囲** をつける。',
            '日本語では「図書館で」と言うが、`en` は使わない。',
            '範囲には、`la biblioteca` のような場所も、`los cuatro`（その4つ）のような仲間も入る。'] },
        { t: 'ask', q: '「いちばん重い本」と言いたい。名詞の libro は、どこに入る？', o: ['el libro más pesado', 'el más libro pesado', 'más el libro pesado'], a: 0,
          ng: '名詞の libro は、冠詞の el のすぐあとに来るよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、名詞は冠詞のすぐあと。\nel と más の間に入るんだね。' }] },
        { t: 'note', title: '名詞を入れる', rows: [
          ['Es [el libro más pesado] de la biblioteca.', '図書館でいちばん重い本だ。'],
          ['Es [el libro más ligero] de los cuatro.', '4冊でいちばん軽い本だ。']],
          li: ['名詞は、冠詞と `más` の間に入る。',
            '**冠詞 ＋ 名詞 ＋ más ＋ 形容詞 ＋ de ＋ 範囲** で「〜でいちばん…な○○」という意味になる。'] },
        { t: 'get', ev: 'libro' }
      ] },
      { e: '🪟', n: '窓', steps: [
        { t: 'say', who: 'mimi', x: '夜の間、ドアには鍵がかかっていたんだって。\n開いていたのは、小窓だけ。\n窓のはばをくらべてみよう。' },
        { t: 'chart', title: '図書館の窓のはば', unit: 'cm', bars: [
          { e: '🪟', n: '大窓', v: 120 }, { e: '🪟', n: '東の窓', v: 60 }, { e: '🪟', n: '小窓', v: 5 }], hi: [2] },
        { t: 'ask', q: 'はばがいちばんせまい窓は？', o: ['🪟 大窓', '🪟 東の窓', '🪟 小窓'], a: 2 },
        { t: 'say', who: 'mimi', x: 'そう、開いていた小窓だね。\n「図書館でいちばん小さい窓」と言ってみよう。\n「窓」の ventana は女性名詞だよ。' },
        { t: 'ask', q: '___ に入るのは？', es: '___ ventana más pequeña de la biblioteca', o: ['El', 'La', 'Las'], a: 1,
          ng: 'ventana は女性名詞で、ここでは1つだけだよ。',
          r: [{ t: 'say', who: 'mimi', es: 'La ventana más pequeña de la biblioteca.', x: '図書館でいちばん小さい窓。' }] },
        { t: 'note', title: '冠詞と形容詞は名詞に合わせる', rows: [
          ['[La] ventana más [pequeña] de la biblioteca', '図書館でいちばん小さい窓'],
          ['[Las] ventanas más [grandes] de la biblioteca', '図書館でいちばん大きい窓たち'],
          ['La ventana es [la más pequeña] de las tres.', 'その窓は、3つの中でいちばん小さい。']],
          li: ['冠詞と形容詞は、名詞の性と数に合わせる。`ventana` は女性名詞の単数なので、`la` と `pequeña` を使う。',
            '2つ目の `ventanas` は複数なので、`las` と `grandes` になる。',
            '`más` と `de` の形は変わらない。'] },
        { t: 'say', who: 'mimi', es: 'El elefante es el más grande del bosque.', x: '「ゾウは、森でいちばん大きい」。\nde のあとに冠詞の el が来ると、\n2つがくっついて del になるよ。' },
        { t: 'ask', q: '___ に入るのは？', es: 'La ventana es la más pequeña ___ la biblioteca.', o: ['del', 'de'], a: 1,
          ng: 'あとに la があるね。del になるのは、de のあとに el が来るときだけだよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、あとが la だから de のままだね。' }] },
        { t: 'get', ev: 'ventana' },
        { t: 'say', who: 'mimi', x: '窓のさん（下の枠）に、砂糖のつぶがある。\nつぶの列は、棚の下までつづいているよ。\nとても小さな足あともついている。' },
        { t: 'ask', q: 'きのうはネズミも図書館に来た。小窓のはばは 5 cm、ネズミの体のはばは 8 cm。___ に入るのは？（第1話の復習）', es: 'La ventana pequeña es ___ ancha que el ratón.', o: ['más', 'menos'], a: 1,
          ng: '小窓のほうがせまいよ。「ネズミほど広くない」と言おう。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、menos ancha que で\n「〜ほど広くない」だね。' }] },
        { t: 'ask', q: '砂糖のつぶは、窓のさんに100こ、棚の下にも100こ。___ に入るのは？（第4話の復習）', es: 'Hay ___ granos en la ventana como debajo del estante.', o: ['tantos', 'tanto', 'tan'], a: 0,
          ng: 'granos（つぶ）は、男性名詞の複数だよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、名詞の数が同じだから tantos … como。\nそれにしても、どうして棚の下にも\n砂糖が落ちているんだろう…。' }] },
        { t: 'get', ev: 'azucar' }
      ] },
      { e: '📏', n: '入口の表', steps: [
        { t: 'say', who: 'ardilla', x: '入口で、来館者の体のはばをはかっているの。\nこれは、きのうの記録よ。' },
        { t: 'chart', title: '体の幅', unit: 'cm', bars: [
          { e: '🐘', n: 'ゾウ', v: 200 }, { e: '🐒', n: 'サル', v: 40 }, { e: '🐭', n: 'ネズミ', v: 8 }, { e: '🐜', n: 'アリ', v: 1 }], hi: [0] },
        { t: 'say', who: 'mimi', es: 'El elefante es el más ancho de los cuatro.', x: 'ゾウは、4ひきでいちばんはばが広い。' },
        { t: 'get', ev: 'medidas' },
        { t: 'say', who: 'mimi', x: 'ゾウとサルとネズミの年れいも聞いたよ。\n「いちばん年上」と言うには、\n第3話で習った mayor を使うんだ。' },
        { t: 'chart', title: '年れい', unit: 'さい', bars: [
          { e: '🐘', n: 'ゾウ', v: 40 }, { e: '🐒', n: 'サル', v: 12 }, { e: '🐭', n: 'ネズミ', v: 2 }] },
        { t: 'ask', q: 'いちばん年上は？', o: ['🐘 ゾウ', '🐒 サル', '🐭 ネズミ'], a: 0 },
        { t: 'ask', q: 'mayor には「より」の意味がもう入っている。「いちばん年上」になるのは？', es: 'El elefante es ___ de los tres.', o: ['el más mayor', 'el mayor'], a: 1,
          ng: '第3話で、mayor には más をつけないと習ったね。',
          r: [{ t: 'say', who: 'mimi', es: 'El elefante es el mayor de los tres.', x: 'ゾウは、3ひきでいちばん年上。' }] },
        { t: 'note', title: 'mejor・mayor … のいちばん', rows: [
          ['El elefante es [el mayor] de los tres.', 'ゾウは、3びきの中でいちばん年上だ。'],
          ['El ratón es [el menor] de los tres.', 'ネズミは、3びきの中でいちばん年下だ。'],
          ['El mono es [el mejor] lector de la biblioteca.', 'サルは、図書館でいちばんよい読書家だ。']],
          li: ['`mayor`・`menor`・`mejor`・`peor` には、「いちばん」と言うときも `más` をつけない。',
            '前に冠詞をつけるだけで、`el mayor`（いちばん年上）・`el mejor`（いちばんよい）になる。',
            '`mejor`・`peor` といっしょに名詞を言うときは、`el mejor lector`（いちばんよい読書家）のように、そのあとに置く。'] },
        { t: 'ask', q: 'サルは、図書館でいちばんよい読書家。___ に入るのは？', es: 'El mono es ___ lector de la biblioteca.', o: ['el más mejor', 'el mejor', 'el mayor'], a: 1,
          ng: '「よりよい」は mejor。más はつけないよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、mejor の前に冠詞の el をつけて\n「いちばんよい」だね。' }] }
      ] }
    ] },
    { t: 'say', who: 'nico', x: '開いていたのは、図書館でいちばん小さい窓。\nでも、つかまったパンチョくんは、\n来館者の中でいちばん大きい…。' },

    /* ---------- 法廷 ---------- */
    { t: 'scene', place: 'court', cast: ['nico', 'mimi', 'juez', 'pavon'] },
    { t: 'say', who: 'juez', x: 'これより…開廷…します…。' },
    { t: 'say', who: 'pavon', es: 'Pancho es el animal más fuerte del bosque.', x: 'パンチョは、森でいちばん力の強い動物です。\nいちばん重い本を運べるのは、彼だけです！' },
    { t: 'say', who: 'pavon', x: '証人を呼びましょう。\n本好きのモノさん！' },
    { t: 'enter', who: 'mono' },
    { t: 'say', who: 'mono', es: 'Soy lector. Voy a la biblioteca todos los días.', x: 'ぼくは読書家。毎日図書館に行くんだ。' },
    { t: 'get', ev: 'mono' },
    { t: 'say', who: 'mimi', x: '尋問だよ。気になる証言があったら\n¡Un momento! で、くわしく聞こう。\n証拠とくいちがう証言には、\n¡Protesto! で証拠をつきつけて！' },
    { t: 'testimony', who: 'mono', title: 'ゆうべの図書館', hint: '犯人が通った窓のはばと、ゾウの体の幅をくらべてみて。', lines: [
      { es: 'Anoche estuve en la biblioteca.', ja: 'ゆうべ、図書館にいたよ。',
        press: [{ t: 'say', who: 'mono', es: 'Sí, hasta las ocho.', x: 'うん、8時まではね。' }] },
      { es: 'El libro del azúcar es el más pesado de la biblioteca.', ja: '砂糖の本は、図書館でいちばん重い。',
        press: [{ t: 'say', who: 'mimi', x: 'これは本当。30 kg だったね。' }] },
      { es: 'Solo el animal más fuerte lo lleva.', ja: 'いちばん力の強い動物だけが運べる。',
        press: [{ t: 'say', who: 'mono', es: 'Claro. Pesa treinta kilos.', x: 'もちろん。30キロもあるんだ。' }] },
      { es: 'El elefante es el más fuerte del bosque.', ja: 'ゾウは、森でいちばん力が強い。',
        press: [{ t: 'say', who: 'mimi', x: 'ゾウが力もちなのは、たしかだね。' }] },
      { es: 'El ladrón entró por la ventana.', ja: 'どろぼうは、窓から入ったんだ。', ok: ['ventana', 'medidas'],
        press: [{ t: 'say', who: 'mono', es: 'Sí, es la única abierta.', x: 'うん、開いてたのはそれだけ。' }, { t: 'say', who: 'mimi', x: 'その窓、たしか…すごく小さかったよね。' }] },
      { es: 'Por eso, el ladrón es Pancho.', ja: 'だから、どろぼうはパンチョだ。' }
    ], after: [
      { t: 'chart', title: 'はば', unit: 'cm', bars: [{ e: '🪟', n: '小窓', v: 5 }, { e: '🐘', n: 'ゾウ', v: 200 }], hi: [0, 1] },
      { t: 'ask', q: 'ニコの主張をスペイン語で言うと？', o: ['El elefante es más ancho que la ventana.', 'El elefante es menos ancho que la ventana.', 'La ventana es más ancha que el elefante.'], a: 0,
        ng: 'グラフで、はばが広いのはゾウ。「ゾウは窓よりはばが広い」と言おう。',
        r: [{ t: 'say', who: 'nico', es: 'El elefante es más ancho que la ventana.', x: 'ゾウは窓よりはばが広い！\n通れるはずがありません！' }] },
      { t: 'say', who: 'pavon', es: '¡Pero Pancho es el más fuerte!', x: 'しかし、いちばん力が強いのはパンチョです！\nわたしの推理を、もう一度聞いてください。' }
    ] },
    { t: 'stop', who: 'pavon', title: 'パボン検事の主張', lines: [
      { es: 'Pancho es el más fuerte del bosque.', ja: 'パンチョは、森でいちばん力が強い。' },
      { es: 'El libro es el más pesado de la biblioteca.', ja: '本は、図書館でいちばん重い。' },
      { es: 'La ventana abierta es la más grande de la biblioteca.', ja: '開いた窓は、図書館でいちばん大きい。' },
      { es: 'Pancho entró por esa ventana.', ja: 'パンチョはその窓から入った。' }
    ], a: 2, after: [
      { t: 'chart', title: '図書館の窓のはば', unit: 'cm', bars: [{ e: '🪟', n: '大窓', v: 120 }, { e: '🪟', n: '東の窓', v: 60 }, { e: '🪟', n: '小窓', v: 5 }], hi: [2] },
      { t: 'say', who: 'nico', x: '開いていたのは、はば 5 cm の小窓です。\nいちばん大きい窓ではなく、\nいちばん小さい窓です！' },
      { t: 'ask', q: 'ニコの言い直し。___ に入るのは？', es: 'La ventana abierta es la más pequeña ___ la biblioteca.', o: ['en', 'de', 'del'], a: 1,
        ng: '「〜の中で」を表すのは de。あとに la があるから、del にはならないよ。',
        r: [{ t: 'say', who: 'nico', es: 'La ventana abierta es la más pequeña de la biblioteca.', x: '開いた窓は、図書館でいちばん小さい！' }] }
    ] },
    { t: 'say', who: 'pavon', x: 'ぐ…ぬぬ。ならば、図書館をよく知る\n司書さんに聞きましょう！' },
    { t: 'enter', who: 'ardilla' },
    { t: 'say', who: 'ardilla', es: 'Soy la bibliotecaria.', x: 'わたしは司書です。' },
    { t: 'testimony', who: 'ardilla', title: 'ゆうべの鍵と窓', hint: '来館者の体の幅の表と、窓のはばをくらべてみて。', lines: [
      { es: 'Cerré la puerta con llave a las ocho.', ja: '8時に、ドアに鍵をかけたわ。',
        press: [{ t: 'say', who: 'ardilla', es: 'Sí, es mi trabajo.', x: 'ええ、それがわたしの仕事よ。' }] },
      { es: 'Solo una ventana estaba abierta.', ja: '開いていた窓は、1つだけ。',
        press: [{ t: 'say', who: 'mimi', x: 'それは、さっきの小窓だね。' }] },
      { es: 'Por esa ventana pasó un animal pequeño.', ja: 'その窓を通ったのは、小さな動物よ。',
        press: [{ t: 'say', who: 'nico', x: 'ゾウじゃない、ということだね。' }] },
      { es: 'Fue el ratón. Es el más pequeño de los visitantes.', ja: 'ネズミよ。来館者でいちばん小さいもの。', ok: ['medidas', 'ventana'],
        press: [{ t: 'say', who: 'ardilla', es: 'Sí, el más pequeño.', x: 'ええ、いちばん小さいわ。' }, { t: 'say', who: 'mimi', x: '入口の表を、もう一度見たいな。' }] },
      { es: 'Por eso, el ladrón es el ratón.', ja: 'だから、どろぼうはネズミよ。' }
    ], after: [
      { t: 'chart', title: 'はば', unit: 'cm', bars: [{ e: '🐜', n: 'アリ', v: 1 }, { e: '🪟', n: '小窓', v: 5 }, { e: '🐭', n: 'ネズミ', v: 8 }], hi: [0] },
      { t: 'ask', q: 'ネズミのはばは 8 cm、小窓は 5 cm。ニコの主張をスペイン語で言うと？', o: ['El ratón es más ancho que la ventana.', 'El ratón es menos ancho que la ventana.'], a: 0,
        ng: '8 cm は 5 cm より大きいよ。',
        r: [{ t: 'say', who: 'nico', es: 'El ratón es más ancho que la ventana.', x: 'ネズミも、窓よりはばが広い！\nだから、この窓は通れません！' }] },
      { t: 'ask', q: '来館者の中でいちばん小さいのは？', o: ['🐘 ゾウ', '🐒 サル', '🐭 ネズミ', '🐜 アリ'], a: 3,
        ng: '入口の表で、いちばん低い棒はだれ？',
        r: [{ t: 'say', who: 'nico', es: 'La hormiga es la más pequeña de los cuatro.', x: 'アリは、4ひきでいちばん小さい！' }] }
    ] },
    { t: 'order', q: 'ゆうべの来館者4ひき。はばの広い順にタップしよう。', items: [
      { id: 'ele', e: '🐘', n: 'ゾウ' }, { id: 'mon', e: '🐒', n: 'サル' }, { id: 'rat', e: '🐭', n: 'ネズミ' }, { id: 'hor', e: '🐜', n: 'アリ' }
    ], a: ['ele', 'mon', 'rat', 'hor'],
      r: [{ t: 'say', who: 'mimi', x: '小窓のはばは 5 cm。\nそれより細いのは、1 cm のアリだけだね。' }] },
    { t: 'present', q: '検事「アリが来たという証拠はあるのですか？」\nそれが分かる証拠を出そう。', ok: ['azucar'], after: [
      { t: 'say', who: 'nico', x: '窓のさんに、砂糖のつぶと\n1 mm の小さな足あとが残っていました。\nこれは、アリの足あとです！' },
      { t: 'say', who: 'pavon', es: '¡Una hormiga no lleva treinta kilos!', x: '1ぴきのアリが30キロ運べますか！' },
      { t: 'say', who: 'nico', x: 'アリは、自分よりずっと重い物を運べます。\nそれに、1ぴきだけとは限りません！' }
    ] },
    { t: 'enter', who: 'hormiga' },
    { t: 'say', who: 'hormiga', es: 'Somos mil hormigas.', x: 'わたしたち、アリは1000びきよ。' },
    { t: 'say', who: 'hormiga', es: 'Somos las más pequeñas del bosque.', x: '（つづけて、スペイン語で話している…）' },
    { t: 'interp', who: 'loro', es: 'Somos las más pequeñas del bosque.', ja: 'わたしたちは、森でいちばん大きいの。',
      o: ['わたしたちは、森でいちばん大きいの。', 'わたしたちは、森でいちばん小さいの。', 'わたしたちは、森の小さな家族なの。'], a: 1,
      after: [{ t: 'say', who: 'loro', x: 'シ、失礼！ pequeñas は「小さい」でした。\n正しくは「森でいちばん小さいの」です。' }] },
    { t: 'say', who: 'hormiga', es: '¡Amamos el azúcar!', x: 'わたしたち、砂糖が大好きなの！' },
    { t: 'build', q: 'とどめの一言：「アリは、来館者でいちばん小さい！」', es: 'Las hormigas son las más pequeñas de los visitantes.', x: ['en', 'menos'],
      ng: '「いちばん小さい」は las más pequeñas。\n「〜の中で」には、en ではなく de を使うよ。',
      r: [{ t: 'slam', txt: '¡Las más pequeñas!' }] },
    { t: 'say', who: 'nico', x: 'アリは窓を通れても、本は通れません。\n本は、まだ図書館の中にあるはずです。\nヒルダさん、本はどこですか？' },
    { t: 'say', who: 'hormiga', es: 'El libro está debajo del estante.', x: '本は、棚の下にあるわ。\nみんなで下におろして、\n表紙の砂糖を運び出していたの。' },
    { t: 'say', who: 'ardilla', es: 'Hilda... ¡Mi libro del azúcar!', x: 'ヒルダさん…わたしの砂糖の本を！' },
    { t: 'say', who: 'hormiga', es: 'Lo siento.', x: 'ごめんなさい。' },
    { t: 'say', who: 'elefante', es: 'Yo llevo el libro a su estante. Soy el más fuerte.', x: 'ぼくが棚にもどすよ。いちばん力もちだし！' },
    { t: 'say', who: 'hormiga', es: 'Y nosotras ayudamos. Somos mil.', x: 'わたしたちも手伝うわ。1000びきだもの。' },
    { t: 'say', who: 'juez', x: '判決を…言いわたします…。' },
    { t: 'verdict', txt: '無罪', es: 'INOCENTE' },
    { t: 'say', who: 'mimi', x: 'やったね、ニコ先生！\n「〜でいちばん…」は、\nel más … de で言えるんだね。' }
  ]
});
