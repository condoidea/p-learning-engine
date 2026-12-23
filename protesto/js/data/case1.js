/* 第1話 消えた大きなパン — más / menos ＋ 形容詞 ＋ que */
PQ.cases.push({
  id: 'c1', no: 1, title: '消えた大きなパン', es: 'El pan desaparecido', icon: '🥖',
  grammar: 'más / menos ＋ 形容詞 ＋ que',
  cover: 'クマのパン屋から、いちばん上の棚の大きなパンが消えた。つかまったのは、パンが大好きなウサギのココ。',
  cast: {
    oso:    { n: 'クマ親方', es: 'Señor Oso', e: '🐻', role: 'パン屋' },
    coco:   { n: 'ココ', es: 'Coco', e: '🐰', role: '被告・ウサギ' },
    jirafa: { n: 'ジラファさん', es: 'Señora Jirafa', e: '🦒', role: '証人・郵便配達' }
  },
  evidence: {
    estante: { e: '🗄', n: 'パン屋の棚', d: 'いちばん上の段は高さ 200 cm。大きなパンはそこにあった。はしごは、鍵のかかった物置の中。' },
    coco:    { e: '🐰', n: 'ココの身長', d: '耳まで入れて 60 cm。' },
    precio:  { e: '🏷', n: 'パンの値札', d: '大きなパン 5 ユーロ、小さなパン 2 ユーロ。' },
    huellas: { e: '👣', n: '床の足あと', d: '丸くて大きい足あと。1つが 20 cm。ココの足は 8 cm。' },
    jirafa:  { e: '🦒', n: '証人ジラファ', d: '郵便配達。首までいれて 500 cm。毎日パン屋の前を通る。' }
  },
  steps: [
    /* ---------- 事務所 ---------- */
    { t: 'scene', place: 'office', cast: ['nico', 'mimi'] },
    { t: 'say', who: 'mimi', x: 'ニコ先生、はじめての依頼だよ！\nウサギのココくんが、つかまったって。' },
    { t: 'say', who: 'nico', x: 'パンどろぼうの疑い、か。\nよし、まずは現場のパン屋へ行こう。' },

    /* ---------- パン屋 ---------- */
    { t: 'scene', place: 'panaderia', cast: ['nico', 'mimi', 'oso'] },
    { t: 'say', who: 'oso', es: '¡Mi pan grande no está!', x: 'わしの大きなパンがないんだ！' },
    { t: 'say', who: 'mimi', x: '森の法廷では、スペイン語で話すのが決まり。\n証言には「〜より大きい」のような、\nくらべる言い方がたくさん出てくるよ。' },
    { t: 'say', who: 'mimi', x: 'まずはお店の中を調べながら、\nくらべる言い方を覚えておこう！' },
    { t: 'inspect', seq: 1, spots: [
      { e: '🗄', n: '棚', steps: [
        { t: 'say', who: 'oso', es: 'El pan grande estaba arriba.', x: '大きなパンは、いちばん上にあったんだ。' },
        { t: 'say', who: 'oso', x: 'わしは、はしごで上げ下ろしする。\nはしごは、鍵をかけた物置の中だ。' },
        { t: 'get', ev: 'estante' },
        { t: 'chart', title: '高さ', unit: 'cm', bars: [{ e: '🗄', n: '棚', v: 200 }, { e: '🐰', n: 'ココ', v: 60 }] },
        { t: 'ask', q: 'グラフを見て。高いのはどっち？', o: ['🗄 棚', '🐰 ココ'], a: 0,
          r: [{ t: 'say', who: 'mimi', x: 'そう、棚のほうが高いね。\nこれをスペイン語の文にすると、こうなるよ。' }] },
        { t: 'note', title: '〜より高い', rows: [['El estante es [más alto que] Coco.', '棚は ココ より 高い。']],
          li: ['`alto` は「高い」という意味の形容詞。前に `más` をつけると「もっと高い」になる。',
            '「ココより」は `que Coco`。くらべる相手は `que` のあとに置く。',
            '**más ＋ 形容詞 ＋ que ＋ くらべる相手** で「〜より…」という意味になる。'] },
        { t: 'ask', q: '「ココより」にあたるのは？', es: 'El estante es más alto que Coco.', o: ['más alto', 'que Coco', 'El estante'], a: 1,
          ng: 'くらべる相手のココは、どの語のあとに書いてある？',
          r: [{ t: 'say', who: 'mimi', x: '正解！ que のあとに、くらべる相手が来るよ。\nこの que は、日本語の「より」にあたるんだ。' }] },
        { t: 'get', ev: 'coco' }
      ] },
      { e: '🏷', n: '値札', steps: [
        { t: 'chart', title: 'パンの値段', unit: '€', bars: [{ e: '🥖', n: '大きなパン', v: 5 }, { e: '🥐', n: '小さなパン', v: 2 }] },
        { t: 'ask', q: '安いのはどっち？', o: ['🥖 大きなパン', '🥐 小さなパン'], a: 1,
          r: [{ t: 'say', who: 'mimi', x: 'そう、小さなパンのほうが安いね。\n「安い」は barato、「値段が高い」は caro。\nどちらを使っても、くらべる文が作れるよ。' }] },
        { t: 'note', title: '〜より安い・〜ほど高くない', rows: [
          ['El pan pequeño es [más barato que] el pan grande.', '小さなパンは、大きなパンより安い。'],
          ['El pan pequeño es [menos caro que] el pan grande.', '小さなパンは、大きなパンほど高くない。']],
          li: ['1つ目は、さっき習った `más` の文。`más barato que` で「〜より安い」。',
            '2つ目の `menos` は `más` の反対で、「より少なく」という意味。',
            '**menos ＋ 形容詞 ＋ que** で「〜ほど…ではない」という意味になる。',
            'どちらの文も、小さなパンのほうが安いことを表している。'] },
        { t: 'ask', q: '小さなパンは menos caro。これと同じことを言っているのは？', o: ['más caro', 'más barato'], a: 1,
          ng: 'menos caro は「それほど高くない」。では、値段は高い？ 安い？',
          r: [{ t: 'say', who: 'mimi', x: 'そう、「大きなパンほど高くない」なら、\n「大きなパンより安い」ということだね。' }] },
        { t: 'get', ev: 'precio' }
      ] },
      { e: '👣', n: '床', steps: [
        { t: 'say', who: 'mimi', x: '床の粉の上に、丸くて大きな足あとがある。\n1つの大きさが 20 cm もあるよ。' },
        { t: 'chart', title: '足の大きさ', unit: 'cm', bars: [{ e: '👣', n: '足あと', v: 20 }, { e: '🐰', n: 'ココの足', v: 8 }] },
        { t: 'say', who: 'mimi', x: '足あとは、ココの足よりずっと大きいね。\nこれも más … que で言えるよ。\n形容詞の終わりの形に気をつけて見てね。' },
        { t: 'note', title: '形容詞は主語に合わせる', rows: [
          ['Las huellas son [más grandes que] los pies de Coco.', '足あとは、ココの足より大きい。'],
          ['La jirafa es [más alta que] el oso.', 'キリンはクマより背が高い。']],
          li: ['1つ目の文の主語は `las huellas`（足あと）。複数なので、`grande` が複数の形の `grandes` になる。',
            '2つ目の文の主語は `la jirafa`（キリン）。女性名詞なので、`alto` が女性の形の `alta` になる。',
            '形容詞を合わせる相手は**主語**。`que` のあとの名詞ではない。',
            '`más`・`menos`・`que` の形は、いつも変わらない。'] },
        { t: 'ask', q: '___ に入るのは？', es: 'La jirafa es más ___ que el oso.', o: ['alto', 'alta', 'altos'], a: 1,
          ng: 'この文の主語は la jirafa。la がつくから女性名詞だよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、主語の la jirafa が女性名詞だから、\nalto ではなく alta になるんだね。' }] },
        { t: 'get', ev: 'huellas' }
      ] }
    ] },
    { t: 'say', who: 'nico', x: 'ココの足は 8 cm で、足あとは 20 cm。\nこの大きな足あとは、だれのものだろう…。' },

    /* ---------- 法廷 ---------- */
    { t: 'scene', place: 'court', cast: ['nico', 'mimi', 'juez', 'pavon'] },
    { t: 'say', who: 'juez', x: 'これより…開廷…します…。' },
    { t: 'say', who: 'pavon', es: 'Soy el fiscal más elegante del bosque.', x: 'わたしは森でいちばんエレガントな検事。\n（ドン・パボンの口ぐせ）' },
    { t: 'say', who: 'pavon', x: '被告のココは、大のパン好き。\nパンをぬすむ動機があります。\n証人は、郵便配達のジラファさんです！' },
    { t: 'enter', who: 'jirafa' },
    { t: 'say', who: 'jirafa', es: 'Soy cartera. Todos los días paso por la panadería.', x: 'わたしは郵便配達。毎日パン屋の前を通るの。' },
    { t: 'get', ev: 'jirafa' },
    { t: 'say', who: 'mimi', x: 'ここからは「尋問」だよ。\n証人の話を、1行ずつ聞いていこう。\n気になる行で ¡Un momento!（待った）を押すと、\nくわしい話を聞き出せるよ。' },
    { t: 'say', who: 'mimi', x: '証拠とくいちがう行を見つけたら、\n¡Protesto!（異議あり）を押して、\nその証拠をつきつけて！' },
    { t: 'testimony', who: 'jirafa', title: 'パン屋で見たこと', hint: '棚の高さと、ココの背の高さをくらべてみて。', lines: [
      { es: 'Ayer pasé por la panadería.', ja: 'きのう、パン屋の前を通ったの。',
        press: [{ t: 'say', who: 'jirafa', es: 'Sí, a las nueve.', x: 'ええ、9時よ。' }] },
      { es: 'Vi a Coco delante de la puerta.', ja: 'ドアの前に、ココがいたわ。',
        press: [{ t: 'say', who: 'coco', es: 'Sí, yo estaba allí. Pero no tomé el pan.', x: 'うん、いたよ。でもパンはとってない。' }] },
      { es: 'Coco es más pequeño que yo, claro.', ja: 'もちろん、ココはわたしより小さいわ。',
        press: [{ t: 'say', who: 'mimi', x: 'これは本当。ジラファさんは 500 cm もあるもん。' }] },
      { es: 'Coco tomó el pan grande del estante.', ja: 'ココが棚から大きなパンをとったの。', ok: ['estante', 'coco'],
        press: [{ t: 'say', who: 'jirafa', es: 'Sí. Lo vi.', x: 'ええ、見たわ。' }, { t: 'say', who: 'mimi', x: '大きなパンは、いちばん上の段にあったよね…' }] }
    ], after: [
      { t: 'chart', title: '高さ', unit: 'cm', bars: [{ e: '🗄', n: '棚', v: 200 }, { e: '🐰', n: 'ココ', v: 60 }], hi: [0] },
      { t: 'say', who: 'nico', x: 'パンは棚のいちばん上。高さ 200 cm です。\nココは耳まで入れても 60 cm。' },
      { t: 'ask', q: 'ニコの主張をスペイン語で言うと？', o: ['Coco es más alto que el estante.', 'Coco es menos alto que el estante.', 'El estante es menos alto que Coco.'], a: 1,
        ng: 'グラフで低いほうはココ。「ココは棚ほど高くない」にあたる文は？',
        r: [{ t: 'say', who: 'nico', es: 'Coco es menos alto que el estante.', x: 'ココは、棚ほど背が高くない！\n手がとどくはずがありません！' }] },
      { t: 'say', who: 'pavon', es: '¡Pero los conejos saltan mucho!', x: 'しかしウサギはよく跳ぶのですよ！' },
      { t: 'say', who: 'juez', x: 'ふむ…。証人、どろぼうの姿を…もう少しくわしく。' }
    ] },
    { t: 'testimony', who: 'jirafa', title: 'どろぼうの足', hint: '床に残っていた足あとを思い出して。', lines: [
      { es: 'Bueno... no vi bien al ladrón.', ja: 'そうね…どろぼうはよく見えなかったわ。',
        press: [{ t: 'say', who: 'mimi', x: 'さっきは「見た」と言っていたのに…。\nなんだか、あやしいね。' }] },
      { es: 'Pero el ladrón es más bajo que yo.', ja: 'でも、どろぼうはわたしより背が低い。',
        press: [{ t: 'say', who: 'mimi', x: 'ジラファさんより低いのは…\n森のほとんど全員だよ。' }] },
      { es: 'Pero vi sus pies. Son pequeños.', ja: 'でも、足は見えたの。小さかったわ。', ok: ['huellas'],
        press: [{ t: 'say', who: 'jirafa', es: 'Sí, pies muy pequeños.', x: 'ええ、とっても小さい足。' }] },
      { es: 'Por eso, el ladrón es Coco.', ja: 'だから、どろぼうはココよ。' }
    ], after: [
      { t: 'chart', title: '足の大きさ', unit: 'cm', bars: [{ e: '👣', n: '足あと', v: 20 }, { e: '🐰', n: 'ココの足', v: 8 }], hi: [0] },
      { t: 'ask', q: '床の足あとから言えることは？', o: ['Las huellas son más pequeñas que los pies de Coco.', 'Las huellas son más grandes que los pies de Coco.'], a: 1,
        ng: 'グラフで、足あとと足の棒をくらべてみて。',
        r: [{ t: 'say', who: 'nico', es: '¡Las huellas son más grandes que los pies de Coco!', x: '足あとは、ココの足より大きい！\nどろぼうは、大きな足の持ち主です！' }] },
      { t: 'say', who: 'juez', x: 'ココが跳んでとったのなら…\n足あとは、ココの足と同じ大きさのはず。\nつまり…犯人はココではない…。' },
      { t: 'say', who: 'juez', x: 'はしごは…鍵のかかった物置の中。\nはしごなしで、いちばん上の段にとどく者…。\n棚より背の高い者は…だれかね…？' }
    ] },
    { t: 'chart', title: '高さ', unit: 'cm', bars: [{ e: '🐰', n: 'ココ', v: 60 }, { e: '🐻', n: 'クマ親方', v: 180 }, { e: '🗄', n: '棚', v: 200 }, { e: '🦒', n: 'ジラファ', v: 500 }] },
    { t: 'ask', q: 'どろぼうは、棚より背が高い。あてはまるのは？', es: 'El ladrón es más alto que el estante.', o: ['🐰 ココ', '🐻 クマ親方', '🦒 ジラファさん'], a: 2,
      ng: '棚の高さは 200 cm。グラフで、それより背が高いのは？' },
    { t: 'say', who: 'jirafa', es: '¡Yo no! Soy menos alta que el oso.', x: '（スペイン語で反論している…）' },
    { t: 'interp', who: 'loro', es: 'Soy menos alta que el oso.', ja: 'わたしは、クマさんより背が高いの。',
      o: ['わたしは、クマさんより背が高いの。', 'わたしは、クマさんほど背が高くないの。', 'わたしは、クマさんと同じくらいの背なの。'], a: 1,
      after: [{ t: 'say', who: 'loro', x: 'シ、失礼！ menos は「〜ほど…ない」。\n正しくは「クマさんほど背が高くないの」です。' }] },
    { t: 'present', q: 'ジラファさんは「クマ親方ほど背が高くない」と言った。それがまちがいだと分かる証拠は？', ok: ['jirafa'], after: [
      { t: 'chart', title: '高さ', unit: 'cm', bars: [{ e: '🐻', n: 'クマ親方', v: 180 }, { e: '🦒', n: 'ジラファ', v: 500 }], hi: [1] },
      { t: 'say', who: 'nico', x: 'ジラファさんは、首まで入れて 500 cm。\n180 cm のクマ親方より、ずっと背が高い。\nいまの証言は、事実とちがいます！' }
    ] },
    { t: 'build', q: 'とどめの一言を組み立てよう：ジラファさんに「あなたは、棚より背が高い！」（ていねいな「あなた」は usted）', es: 'Usted es más alta que el estante.', x: ['menos', 'alto'],
      ng: 'usted（あなた）は、ここではジラファさんのこと。\nla jirafa は女性名詞だから、\n形容詞も女性の形の alta を使うよ。',
      r: [{ t: 'slam', txt: '¡Más alta!' }] },
    { t: 'say', who: 'jirafa', es: 'Lo siento... El pan del oso es muy rico.', x: 'ごめんなさい…クマさんのパン、とってもおいしくて…。' },
    { t: 'say', who: 'oso', es: 'Bueno... Mañana hago un pan más grande para todos.', x: 'まあいい…。明日、みんなのためにもっと大きなパンを焼くさ。' },
    { t: 'say', who: 'juez', x: '判決を…言いわたします…。' },
    { t: 'verdict', txt: '無罪', es: 'INOCENTE' },
    { t: 'say', who: 'mimi', x: 'やったね、ニコ先生！\n「〜より…」は más … que、\n「〜ほど…ない」は menos … que。\nこの2つで、事件を解決できたね。' }
  ]
});
