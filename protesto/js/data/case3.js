/* 第3話 金色の部屋のケーキ — mejor・peor・mayor・menor（形が変わる4つ）
 *
 * ■ shared/es-words.js に「まだない語」（語 / 意味 / 品詞 / 級 ＋ 出てきた活用形）。es-words.js で確認済み。
 *   〔この話で新しく出る語〕
 *   mejor / より良い / adj / 4 （mejor, mejores）
 *   peor / より悪い / adj / 4 （peor, peores）
 *   mayor / 年上の / adj / 4 （mayor, mayores, mayora＝ひっかけ）
 *   menor / 年下の / adj / 4 （menor）
 *   pastel / ケーキ / n / 4 （pasteles）
 *   miel / はちみつ / n / 4
 *   sala / 部屋・広間 / n / 4
 *   dorado / 金色の / adj / 3 （dorada）
 *   cartel / 札・はり紙 / n / 3
 *   certificado / 証明書 / n / 3
 *   ficha / カルテ / n / 3
 *   paciente / 患者 / n / 4
 *   doctora / （女性の）医者 / n / 4
 *   pata / （めすの）アヒル・看護師パタの名 / n / 3 ※人名なら names に
 *   caja / 箱 / n / 4
 *   sopa / スープ / n / 4
 *   medicina / 薬 / n / 4
 *   punto / 点 / n / 4 （puntos）
 *   pelo / 毛 / n / 4 （pelos）
 *   té / お茶 / n / 4
 *   error / まちがい / n / 4
 *   perdón / ごめんなさい / int / 5
 *   luego / それから / adv / 4
 *   poco / 少し / adv / 5 （un poco）
 *   cada / それぞれの / det / 4
 *   veinte / 20 / num / 5
 *   setenta / 70 / num / 4
 *   tomar / とる・飲む / v / 5 （tomé）
 *   entrar / 入る / v / 5 （entró, entré, entran）
 *   traer / 持ってくる / v / 4 （trae）
 *   jurar / ちかう / v / 4 （juro）
 *   cocinar / 料理する / v / 4 ※登録済み。活用形 cocino を足す
 *   salir / 出る / v / 5 ※登録済み。活用形 salió を足す
 *   querer / ほしい / v / 5 ※登録済み。活用形 quería を足す
 *   〔第1話と共通で、es-words.js にまだない語〕
 *   alto / 高い / adj / 5 、menos / より少なく / adv / 5 、tan / そんなに / adv / 5 、
 *   fiscal / 検事 / n / 4 、elegante / エレガントな / adj / 4 、bosque / 森 / n / 5 、
 *   testigo / 証人 / n / 4 、malo / 悪い / adj / 5 、sí / はい / int / 5 、pero / しかし / conj / 5 、
 *   del / de＋el / prep / 0 、eso / それ（por eso） / pron / 5 、eh / あれ / int / 0 、cm / センチ / 単位
 *   〔新しい語の数〕 第3話だけで 約37語（共通を入れると約50語）
 */
PQ.cases.push({
  id: 'c3', no: 3, title: '金色の部屋のケーキ', es: 'El pastel de la Sala Dorada', icon: '🍰',
  grammar: 'mejor・peor・mayor・menor（形が変わる4つ）',
  cover: '森の病院で、お年寄り用のはちみつケーキが消えた。うたがわれたのは、ヒツジのラナ先生。',
  cast: {
    lana: { n: 'ラナ先生', es: 'Doctora Lana', e: '🐑', role: '被告・ヒツジの医者' },
    pata: { n: 'パタ看護師', es: 'Enfermera Pata', e: '🦆', role: 'ケーキを焼いた看護師' },
    lobo: { n: 'ロボ', es: 'Lobo', e: '🐺', role: '証人・患者のオオカミ' }
  },
  evidence: {
    cartel:      { e: '🪧', n: '金色の部屋の札', d: '「Sala Dorada: 60 años o más.」60歳以上の人だけが入れる部屋。' },
    ficha:       { e: '📋', n: 'ラナ先生のカルテ', d: '45歳。毛はまっ白なヒツジ。' },
    puntos:      { e: '🧮', n: '食事の点数表', d: 'きょうの食事。ケーキ 9 点、スープ 5 点、薬 2 点。' },
    pelos:       { e: '🐾', n: '灰色の毛', d: '金色の部屋のテーブルに、はちみつのついた灰色の毛。' },
    certificado: { e: '📜', n: 'ロボの出生証明書', d: '患者ロボのもの。「Lobo: 30 años.」' }
  },
  steps: [
    /* ---------- 事務所 ---------- */
    { t: 'scene', place: 'office', cast: ['nico', 'mimi'] },
    { t: 'say', who: 'mimi', x: 'ニコ先生、新しい依頼だよ。\nヒツジのラナ先生が、病院のケーキを\nぬすんだ疑いなんだって。' },
    { t: 'say', who: 'nico', x: 'お医者さんがケーキを、か…。\nまずは森の病院へ行こう。' },

    /* ---------- 病院 ---------- */
    { t: 'scene', place: 'hospital', cast: ['nico', 'mimi', 'pata', 'lana'] },
    { t: 'say', who: 'pata', es: '¡El pastel de miel no está!', x: 'はちみつケーキがないんです！' },
    { t: 'say', who: 'pata', es: 'Es para la Sala Dorada.', x: 'お年寄り用の「金色の部屋」のケーキなんです。' },
    { t: 'say', who: 'lana', es: 'Yo no tomé el pastel.', x: 'わたしは、とっていません。' },
    { t: 'say', who: 'mimi', x: '今回は、年れいや味をくらべる言い方を覚えよう。\nmás を使わない、特別な形があるんだ。\n病院の中を調べてみよう！' },
    { t: 'inspect', seq: 1, spots: [
      { e: '🪧', n: '部屋の札', steps: [
        { t: 'say', who: 'pata', es: 'Entran solo personas de 60 años o más.', x: '60歳以上の人だけが入れます。' },
        { t: 'get', ev: 'cartel' },
        { t: 'say', who: 'mimi', x: '入れるかどうかは、年れいで決まるんだね。\nパタさんとラナ先生の年れいを\nくらべてみよう。' },
        { t: 'chart', title: '年れい', unit: '歳', bars: [{ e: '🦆', n: 'パタ', v: 70 }, { e: '🐑', n: 'ラナ先生', v: 45 }] },
        { t: 'get', ev: 'ficha' },
        { t: 'ask', q: 'グラフを見て。年上なのはどっち？', o: ['🦆 パタ', '🐑 ラナ先生'], a: 0,
          r: [{ t: 'say', who: 'mimi', x: 'そう、パタさんのほうが年上だね。\nスペイン語では、こう言うよ。' }] },
        { t: 'note', title: '年上・年下', rows: [
          ['Pata es [mayor que] Lana.', 'パタはラナより年上。'],
          ['Lana es [menor que] Pata.', 'ラナはパタより年下。']],
          li: ['`mayor` は、この1語で「年上の」という意味。「より」の意味がもう入っているので、`más` はつけない。',
            '「年下の」は `menor`。これも `más` はつけない。',
            'くらべる相手は、これまでと同じように `que` のあとに置く。',
            '`mayor`・`menor` は、主語が男性でも女性でも同じ形。'] },
        { t: 'ask', q: '「パタはラナより年上」は？', o: ['Pata es mayor que Lana.', 'Pata es menor que Lana.'], a: 0,
          ng: '「年上の」は mayor。パタは70歳、ラナ先生は45歳だよ。' },
        { t: 'say', who: 'mimi', x: 'こんどは、2人の体の大きさをくらべてみよう。' },
        { t: 'chart', title: '背の高さ', unit: 'cm', bars: [{ e: '🐑', n: 'ラナ先生', v: 100 }, { e: '🦆', n: 'パタ', v: 40 }] },
        { t: 'ask', q: '体が大きいのはどっち？', o: ['🐑 ラナ先生', '🦆 パタ'], a: 0,
          r: [{ t: 'say', who: 'mimi', x: 'そう、体はラナ先生のほうが大きいね。\nでも、年上なのはパタさん。\nこの2つは、ちがう言葉で表すよ。' }] },
        { t: 'note', title: '大きさと年れいは別もの', rows: [
          ['Lana es [más grande que] Pata.', 'ラナは、パタより（体が）大きい。'],
          ['Pata es [mayor que] Lana.', 'パタは、ラナより年上。']],
          li: ['体の大きさをくらべるときは、`más grande`（より大きい）・`más pequeño`（より小さい）を使う。',
            '年れいをくらべるときは、`mayor`（年上の）・`menor`（年下の）を使う。'] },
        { t: 'ask', q: '年れいの話。___ に入るのは？', es: 'La doctora es ___ que Pata.', o: ['mayor', 'menor', 'más grande'], a: 1,
          ng: '年れいの話だよ。ラナ先生は45歳、パタは70歳。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、45歳のラナ先生は、\n70歳のパタさんより年下だから menor だね。' }] },
        { t: 'ask', q: '大きさの話。___ に入るのは？', es: 'La doctora es ___ que Pata.', o: ['mayor', 'menor', 'más grande'], a: 2,
          ng: '今度は体の大きさの話。年れいを表す語は使わないよ。' },
        { t: 'ask', q: 'Pata は女性。では、___ に入るのは？', es: 'Pata es ___ que Lana.', o: ['mayor', 'mayora', 'mayores'], a: 0,
          ng: 'mayor は、主語が男性でも女性でも同じ形だよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、主語が女性でも mayor のまま。\nmayora という形はないんだ。' }] },
        { t: 'say', who: 'mimi', es: 'Mi hermano mayor tiene veinte años.', x: '例をもう1つ。「わたしの兄は20歳です」。\nhermano mayor（年上のきょうだい）で\n「兄」という意味になるよ。',
          more: 'mayor・menor は、名詞のあとに置くこともできる。hermano mayor は「兄」、hermana mayor は「姉」。弟は hermano menor、妹は hermana menor と言う。' }
      ] },
      { e: '🍰', n: 'テーブルと黒板', steps: [
        { t: 'say', who: 'pata', es: 'Yo cocino el pastel de miel.', x: 'はちみつケーキは、わたしが焼くんです。' },
        { t: 'say', who: 'mimi', x: 'テーブルに、はちみつのあとがある。\nそばに、灰色の毛も落ちているよ。' },
        { t: 'get', ev: 'pelos' },
        { t: 'say', who: 'mimi', x: '黒板には、今日の食事の点数がある。\n患者さんたちが、味に点をつけたんだって。' },
        { t: 'chart', title: '食事の点数', unit: '点', bars: [{ e: '🍰', n: 'ケーキ', v: 9 }, { e: '🍲', n: 'スープ', v: 5 }, { e: '💊', n: '薬', v: 2 }] },
        { t: 'get', ev: 'puntos' },
        { t: 'ask', q: '点がいちばん高いのは？', o: ['🍰 ケーキ', '🍲 スープ', '💊 薬'], a: 0 },
        { t: 'say', who: 'mimi', x: 'ケーキは9点で、スープは5点だね。\n「ケーキはスープよりよい」と言ってみよう。\n「よい」は bueno だよ。' },
        { t: 'ask', q: '「ケーキはスープよりよい」は、どちらだと思う？', o: ['El pastel es más bueno que la sopa.', 'El pastel es mejor que la sopa.'], a: 1,
          ng: '年れいの mayor と同じように、más を使わない特別な形があるよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、「よりよい」は mejor という1語。\n点数や質のよさをくらべるときは、\nこの mejor を使うよ。' }] },
        { t: 'note', title: '良い・悪い', rows: [
          ['El pastel es [mejor que] la sopa.', 'ケーキは スープより よい。'],
          ['La medicina es [peor que] la sopa.', '薬は スープより わるい。']],
          li: ['`bueno`（よい）をくらべる形は `mejor`（よりよい）。',
            '`malo`（わるい）をくらべる形は `peor`（よりわるい）。',
            'どちらも、主語が男性でも女性でも同じ形。主語が複数なら `mejores`・`peores` になる。', '人がらや味について `más bueno` と言うこともあるが、試験で問われる基本の形は `mejor`・`peor`。'] },
        { t: 'ask', q: '___ に入るのは？', es: 'La medicina es ___ que la sopa.', o: ['más malo', 'peor', 'mejor'], a: 1,
          ng: '薬は2点で、5点のスープより点が低いよ。「よりわるい」は？',
          r: [{ t: 'say', who: 'mimi', x: 'そう、薬はスープより点が低いから\npeor（よりわるい）だね。' }] },
        { t: 'build', q: '組み立てよう：「ケーキはスープよりよい」', es: 'El pastel es mejor que la sopa.', x: ['más', 'bueno'],
          ng: '「よりよい」は mejor の1語で表すよ。más も bueno も使わない。' }
      ] },
      { e: '🗂', n: '受付', steps: [
        { t: 'say', who: 'pata', es: 'Cada paciente trae su certificado.', x: '患者さんは、みんな出生証明書を持ってきます。' },
        { t: 'say', who: 'pata', es: 'Hoy entró un lobo.', x: 'きょうは、オオカミさんが来ましたよ。' },
        { t: 'say', who: 'mimi', x: '証明書は、受付の金庫に入っているんだって。\nあとで法廷にとどけてもらおう。' },
        { t: 'say', who: 'mimi', x: '受付には、身長の記録もあるよ。\nこれを使って、前の話の復習をしよう。' },
        { t: 'chart', title: '背の高さ', unit: 'cm', bars: [{ e: '🐺', n: 'ロボ', v: 100 }, { e: '🐑', n: 'ラナ先生', v: 100 }, { e: '🦆', n: 'パタ', v: 40 }] },
        { t: 'ask', q: 'ロボさんとラナ先生は、同じ高さ。正しい文は？（第2話の復習）', o: ['Lobo es más alto que la doctora.', 'Lobo es tan alto como la doctora.'], a: 1,
          ng: '2人とも 100 cm だから、「〜と同じくらい」の文だよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、tan alto como で\n「〜と同じくらい背が高い」だね。' }] },
        { t: 'ask', q: 'では、パタさんとラナ先生は？ ___ に入るのは？（第1話の復習）', es: 'Pata es ___ alta que la doctora.', o: ['más', 'menos'], a: 1,
          ng: 'パタは 40 cm、ラナ先生は 100 cm。パタは、先生ほど高くないよ。',
          r: [{ t: 'say', who: 'mimi', x: 'そう、menos alta que で\n「〜ほど背が高くない」だね。' }] }
      ] }
    ] },
    { t: 'note', title: '特別な形になる4つ', rows: [
      ['bueno → [mejor]', 'よい → よりよい'],
      ['malo → [peor]', 'わるい → よりわるい'],
      ['[mayor]', '年上の'],
      ['[menor]', '年下の']],
      li: ['4つとも「より」の意味が入っているので、`más` はつけない。',
        '男性でも女性でも同じ形。複数のときは、`mejores`・`mayores` のように最後に -es をつける。'] },
    { t: 'say', who: 'nico', x: 'ケーキは、金色の部屋のものだった。\nそこに入れるのは、60歳以上の人だけ。\nだれが部屋にいたのか、法廷で聞いてみよう。' },

    /* ---------- 法廷 ---------- */
    { t: 'scene', place: 'court', cast: ['nico', 'mimi', 'juez', 'pavon', 'lana'] },
    { t: 'say', who: 'juez', x: 'これより…開廷…します…。' },
    { t: 'say', who: 'pavon', es: 'Soy el fiscal más elegante del bosque.', x: 'わたしは森でいちばんエレガントな検事。' },
    { t: 'say', who: 'pavon', es: 'Los pasteles de la doctora son peores que los de Pata.', x: '（ラナ先生が焼くケーキの話をしている…）' },
    { t: 'ask', q: '検事は、ラナ先生のケーキについて何と言った？', es: 'Los pasteles de la doctora son peores que los de Pata.',
      o: ['先生のケーキは、パタさんのよりおいしい。', '先生のケーキは、パタさんのよりまずい。', 'パタさんのケーキは、先生のよりまずい。'], a: 1,
      ng: 'peores は「よりわるい」。わるいと言われているのは、文の主語になっているケーキだよ。',
      r: [{ t: 'say', who: 'pavon', x: '自分ではおいしく焼けないから、\nパタさんのケーキがほしくなったのです。\n動機は十分ですぞ！' }] },
    { t: 'say', who: 'lana', es: 'Es verdad. Pero no tomé el pastel.', x: '本当よ。でも、ケーキはとっていません。' },
    { t: 'say', who: 'pavon', x: '目撃者がいます。患者のロボさん！' },
    { t: 'enter', who: 'lobo' },
    { t: 'say', who: 'lobo', es: 'Soy Lobo. Soy paciente.', x: '患者のロボです。' },
    { t: 'say', who: 'mimi', x: '灰色の毛のオオカミさんだ。\nずいぶん若そうに見えるけど…。' },
    { t: 'say', who: 'mimi', x: '尋問だよ。気になる証言があったら\n¡Un momento! で、くわしく聞こう。\n証拠とくいちがう証言には、\n¡Protesto! で証拠をつきつけて！' },
    { t: 'testimony', who: 'lobo', title: '金色の部屋で見たこと', hint: '部屋の札に書いてあった条件を思い出して。', lines: [
      { es: 'Estaba en la Sala Dorada a las tres.', ja: '3時に、金色の部屋にいました。', ok: ['cartel'],
        press: [{ t: 'say', who: 'lobo', es: 'Sí. Tomé el té allí.', x: 'ええ。そこでお茶を飲んでました。' }] },
      { es: 'La doctora entró con una caja.', ja: '先生が、箱を持って入ってきた。',
        press: [{ t: 'say', who: 'mimi', x: 'ケーキの箱かな？ それとも…。' }] },
      { es: 'El pastel de miel es mejor que la sopa.', ja: 'はちみつケーキはスープよりおいしい。',
        press: [{ t: 'say', who: 'lobo', es: 'Sí. Es muy bueno.', x: 'ああ。とてもおいしい。' }, { t: 'say', who: 'mimi', x: 'すごく食べたそうな顔…。' }] },
      { es: 'Luego la doctora salió con el pastel.', ja: 'それから、先生はケーキを持って出ていった。',
        press: [{ t: 'say', who: 'nico', x: '本当に先生が…？' }] }
    ], after: [
      { t: 'chart', title: '入れる年れい', unit: '歳', bars: [{ e: '🪧', n: '札の条件', v: 60 }] },
      { t: 'say', who: 'nico', x: '金色の部屋に入れるのは、60歳以上の人だけ。\nロボさんは、何歳なんですか？' },
      { t: 'say', who: 'lobo', es: 'Tengo ochenta años.', x: '80歳だよ。' },
      { t: 'say', who: 'lobo', es: 'Soy mayor que Pata y que la doctora.', x: 'パタさんより、先生より年上さ。' },
      { t: 'enter', who: 'pata' },
      { t: 'say', who: 'pata', es: 'Yo tengo setenta años.', x: 'わたしは70歳です。' },
      { t: 'say', who: 'pavon', x: 'では、ラナ先生も60歳以上なのでは？\nパタさんより体が大きいのですから、\n年も上なのでしょう。' },
      { t: 'say', who: 'pata', es: 'Lana es menor que yo, pero es más grande.', x: '（スペイン語で答えている…）' }
    ] },
    { t: 'interp', who: 'loro', es: 'Lana es menor que yo, pero es más grande.', ja: 'ラナ先生は、わたしより年上で、体も大きいです。',
      o: ['ラナ先生は、わたしより年上で、体も大きいです。', 'ラナ先生は、わたしより年下だけど、体は大きいです。', 'ラナ先生は、わたしより年下で、体も小さいです。'], a: 1,
      after: [{ t: 'say', who: 'loro', x: 'シ、失礼！ menor は「年下」でした。\n「年上」の mayor と取りちがえました。' }] },
    { t: 'chart', title: '年れい（ロボさんの言い分）', unit: '歳', bars: [{ e: '🐑', n: 'ラナ先生', v: 45 }, { e: '🦆', n: 'パタ', v: 70 }, { e: '🐺', n: 'ロボ', v: 80 }], hi: [2] },
    { t: 'ask', q: 'ロボさんは80歳だと言っている。それが本当なら、正しい文は？', o: ['Lobo es menor que Pata.', 'Lobo es mayor que Pata.', 'Pata es mayor que Lobo.'], a: 1,
      ng: '80歳と70歳。年上なのは、どっち？' },
    { t: 'say', who: 'pavon', es: '¡Un lobo de ochenta años! Un testigo muy bueno.', x: '80歳のオオカミ！ 立派な証人ですぞ。' },
    { t: 'say', who: 'juez', x: 'ロボさん…もう少し、\nくわしく…話して…ください。' },
    { t: 'contra', who: 'lobo', title: '金色の部屋に入ったわけ', lines: [
      { es: 'Tengo ochenta años.', ja: '80歳だよ。' },
      { es: 'Por eso entré en la Sala Dorada.', ja: 'だから、金色の部屋に入ったんだ。' },
      { es: 'Pata es mayor que yo.', ja: 'パタさんは、ぼくより年上だ。' },
      { es: 'La doctora es menor que yo.', ja: '先生は、ぼくより年下だ。' }
    ], a: [0, 2], after: [
      { t: 'say', who: 'nico', x: '80歳なら、70歳のパタさんより年上のはず。\nそれなのに、パタさんのほうが年上だと言った。\n2つの話が、くいちがっています！' },
      { t: 'say', who: 'lobo', es: 'Eh... ¡Fue un error!', x: 'あ、あれ…言いまちがいだ！' },
      { t: 'say', who: 'pavon', es: '¡Es un error pequeño!', x: 'ちょっとした言いまちがいでしょう！' }
    ] },
    { t: 'say', who: 'mimi', x: 'ニコ先生！ 受付から、\nロボさんの出生証明書がとどいたよ。' },
    { t: 'get', ev: 'certificado' },
    { t: 'testimony', who: 'lobo', title: 'ロボの年れい', hint: 'いま、とどいた書類を見てみて。', lines: [
      { es: 'Hoy estoy un poco cansado.', ja: '今日は、少しつかれていてね。',
        press: [{ t: 'say', who: 'mimi', x: 'つかれていても、年れいはかわらないよ。' }] },
      { es: 'Tengo ochenta años, de verdad.', ja: '本当に、80歳なんだ。', ok: ['certificado'],
        press: [{ t: 'say', who: 'lobo', es: '¡Sí, sí! De verdad.', x: 'ほんとう、ほんとう！' }] },
      { es: 'Soy mayor que la doctora.', ja: '先生より年上だよ。', ok: ['certificado'],
        press: [{ t: 'say', who: 'mimi', x: '先生は45歳。80歳なら、たしかに年上だけど…。' }] },
      { es: 'Yo no tomé el pastel. Lo juro.', ja: 'ケーキはとっていない。ちかうよ。',
        press: [{ t: 'say', who: 'lobo', es: '¡Lo juro!', x: 'ちかう！' }] }
    ], after: [
      { t: 'say', who: 'nico', x: 'ロボさんの出生証明書には、\n「30歳」と書いてあります！' },
      { t: 'say', who: 'lobo', es: '¡Ay!', x: 'うっ！' }
    ] },
    { t: 'order', q: '3人を、年上の順に並べよう。（いちばん年上から）', items: [{ id: 'lana', e: '🐑', n: 'ラナ先生（45歳）' }, { id: 'lobo', e: '🐺', n: 'ロボ（30歳）' }, { id: 'pata', e: '🦆', n: 'パタ（70歳）' }], a: ['pata', 'lana', 'lobo'],
      r: [{ t: 'say', who: 'mimi', x: 'いちばん年上はパタさんで、次がラナ先生。\nロボさんは、いちばん年下だ！' }] },
    { t: 'present', q: 'ロボさんが、金色の部屋でケーキを食べた証拠は？', ok: ['pelos'], after: [
      { t: 'say', who: 'nico', x: 'テーブルに、はちみつのついた灰色の毛。\nラナ先生は、まっ白なヒツジです。\n灰色の毛は…オオカミのロボさん、あなたのものですね！' },
      { t: 'say', who: 'juez', x: '灰色の毛…。ふむ…。' }
    ] },
    { t: 'say', who: 'lana', x: 'わたしが持っていた箱の中身は、\n患者さんの薬です。\nケーキではありません。' },
    { t: 'build', q: 'とどめの一言を組み立てよう：「あなたは、先生より年下だ！」', es: 'Usted es menor que la doctora.', x: ['mayor', 'más'],
      ng: 'ロボさんは30歳、先生は45歳。「年下の」は menor。\nmenor には más をつけないよ。',
      r: [{ t: 'slam', txt: '¡Menor!' }] },
    { t: 'say', who: 'lobo', es: 'Perdón. Quería el pastel de miel.', x: 'ごめんなさい。はちみつケーキが食べたくて…。' },
    { t: 'say', who: 'pata', es: 'Mañana hago un pastel mejor para todos.', x: '明日、みんなのために\nもっとおいしいケーキを焼きますよ。' },
    { t: 'say', who: 'juez', x: '判決を…言いわたします…。' },
    { t: 'verdict', txt: '無罪', es: 'INOCENTE' },
    { t: 'say', who: 'mimi', x: 'やったね、ニコ先生！\nmejor・peor・mayor・menor には、\nmás をつけないんだったね。' }
  ]
});
