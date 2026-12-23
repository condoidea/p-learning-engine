/* =========================================================
 * ¡MANDA! — レッスン（台本）
 *
 *  生まれたての神さま（学ぶ人）が、フクロウのブーホに教わりながら、
 *  島の人たちに命令して世界を育てていく。命令が届くと、島の場面でその人が動く。
 *  レッスンの目次は表に出さない（ホームは島の景色。次の「神託」が自動で出てくる）。
 *
 *  日本語の文の書き方
 *    **…**   覚えること（マーカー）
 *    __…__   覚え方のヒント（💡波線）
 *    ((…))   この教材での呼び方・約束（グレー）
 *    `…`     スペイン語（中で下の色分けが使える）
 *    \n      改行（1つの吹き出しに1つのこと。手順は1行ずつ）
 *
 *  スペイン語の色分け（どの画面でも同じ色）
 *    {habla}   命令の形（金色）
 *    [Pepe]    呼びかける相手（水色）
 *    ^e^       変わった所（ピンク。語の中で使う：habl^e^）
 *
 *  ステップ
 *    say    { x, more, who }                  ブーホ（who があればその人）が話す。more があると「🤔 なんで？」で補足
 *    show   { tbl: [[左, 右], …], cap, es, ja } ボード（表・例文）を出す。次のボードが出るまで残る
 *    ask    { q, es, o, a, pred, r, why }      問い。pred:true は予想（採点しない）。a が正解の番号
 *    forge  { w, cut, add, o, out, ja, hint }  語の形を変える：w の最後の cut の文字を1つずつタップして消す
 *                                              → add があれば o（選択肢）から付ける文字を選ぶ → out の命令が完成
 *    cast   { who, need, o, a, out, ja, fx, why }  場面の命令：who の困りごと（need）を見て、正しい命令を選ぶ → 島で人が動く
 *    tapwho { es, ja, a, why }                  この命令はだれに言っている？ → 場面の人をタップ
 *    enter  { who }                             場面に人が来る
 *    tip    { id, ti, x, why }                  TIP カード（Tips ノートに入る）
 *    note   { ti, tbl, li: [行, …] }            文法のノート。見出し＋（表）＋箇条書き。箇条は「つぎへ」で1行ずつ出る。
 *                                              文法の説明は吹き出し（say）でなく note に、つながった文で書く。吹き出しは物語と短い合いの手だけ
 *    map    { hi: ['usted'], x }                命令の早見表をボードに出す。hi の行を光らせる。x はブーホの一言
 *    q      { id }                              問題バンクの1問
 *    drill  { n }                               このレッスンの問題から n 問
 *
 *  例文・説明はこのアプリのためのオリジナル。
 * ========================================================= */
window.MQ = window.MQ || {};

/* 島の人たち（場面に出る） */
MQ.people = {
  pepe:   { e: '👦', n: 'ペペ', d: '島でさいしょの子。くいしんぼう' },
  lola:   { e: '👧', n: 'ロラ', d: 'ペペのお姉ちゃん。しっかり者' },
  tomas:  { e: '👴', n: 'トマスじい', d: '物知りのおじいさん' },
  marina: { e: '🧜‍♀️', n: '女神マリーナ', d: 'となりの海の女神さま。目上のお客さま' },
  pueblo: { e: '👨‍👩‍👧‍👦', n: '村のみんな', d: '島の村人たち（仲間）' },
  viaje:  { e: '🧳', n: '旅の一行', d: '大陸から来たお客さんたち' },
  paco:   { e: '🧔', n: '商人パコ', d: 'マリーナさまの船で来た商人。はじめて会う人なので usted で話す' }
};

MQ.days = [
  { d: 1, ti: 'はじまりの島', x: 'tú に「〜しなさい」・不規則な8つ ＋ ボス' },
  { d: 2, ti: '女神と港', x: 'usted・ustedes・vosotros（接続法の形）＋ ボス' },
  { d: 3, ti: '決戦の前夜', x: '「〜するな」・代名詞' },
  { d: 4, ti: '創世の日', x: '〜しよう ＋ ラスボス ＋ 🎓 西検チャレンジ' }
]

/* 命令の早見表（📋 ボタン・レッスンの最後・創世記）。だれに・何を言うときに、どの形を使うかを、上から順に並べた表。
   starts＝もとにする形、groups＝表の見出し、nodes＝行。from はもとにする形（starts の id）か、もとになる行の id。g はどの見出しに入るか。
   L はその行を教えるレッスン番号（no）。kind:'ex' は例外の行。ex の {…} は命令の形（金色）。
   覚える形は2つだけ：命令の形（tú・vosotros の「〜しなさい」）と、接続法の形（それ以外ぜんぶ）。
   （2026-12-23 まで枝分かれの「地図」だった。枝の図は何を表すか伝わらないので、表にした） */
MQ.map = {
  groups: [
    { id: 'do',   ti: '「〜しなさい」「〜してください」' },
    { id: 'dont', ti: '「〜するな」「〜しないでください」' },
    { id: 'lets', ti: '「〜しよう」' },
    { id: 'sub',  ti: '接続法の形の作り方' }
  ],
  starts: [
    { id: 's-tu',  ti: 'tú の形', ex: 'hablas', sub: '君は〜する' },
    { id: 's-yo',  ti: 'yo の形', ex: 'hablo',  sub: '私は〜する' },
    { id: 's-inf', ti: '原形',    ex: 'hablar', sub: '辞書の形' }
  ],
  nodes: [
    { id: 'tu',       g: 'do',   from: 's-tu',  L: 1,  who: 'tú（仲よし・1人）に',         op: 'tú の形から s を取る', ex: '{habla}' },
    { id: 'tu4a',     g: 'do',   from: 's-inf', L: 2,  kind: 'ex', ti: 'tú の特別な形：原形の最後の2文字を取る4つ', ex: '{ven}・{ten}・{pon}・{sal}' },
    { id: 'tu4b',     g: 'do',   from: 's-inf', L: 2,  kind: 'ex', ti: 'tú の特別な形：そのまま覚える4つ', ex: '{haz}・{di}・{ve}・{sé}' },
    { id: 'usted',    g: 'do',   from: 'sub',   L: 3,  who: 'usted（ていねい・1人）に',    op: '接続法の usted の形', ex: '{hable}' },
    { id: 'vos',      g: 'do',   from: 's-inf', L: 4,  who: 'vosotros（仲よし・何人も）に', op: '原形の r を d にかえる', ex: '{hablad}' },
    { id: 'ustedes',  g: 'do',   from: 'sub',   L: 4,  who: 'ustedes（ていねい・何人も）に', op: '接続法の ustedes の形', ex: '{hablen}' },
    { id: 'no-tu',    g: 'dont', from: 'sub',   L: 5, who: 'tú に',       op: 'no ＋ 接続法の tú の形', ex: 'no {hables}' },
    { id: 'no-usted', g: 'dont', from: 'sub',   L: 5, who: 'usted に',    op: 'no ＋ 接続法の usted の形', ex: 'no {hable}' },
    { id: 'no-vos',   g: 'dont', from: 'sub',   L: 7, who: 'vosotros に', op: 'no ＋ 接続法の vosotros の形', ex: 'no {habléis}' },
    { id: 'nos',      g: 'lets', from: 'sub',   L: 7, who: '自分も入れてさそう', op: '接続法の nosotros の形', ex: '{hablemos}' },
    { id: 'sub',      g: 'sub',  from: 's-yo',  L: 3,  who: '作り方', op: 'yo の形の o を取り、-ar は e、-er・-ir は a をつける', ex: '{hable}・{coma}' },
    { id: 'oy4',      g: 'sub',  from: 'sub',   L: 4,  kind: 'ex', ti: 'yo の形が -oy で終わる4つ（形を覚える）', ex: '{vaya}・{sea}・{esté}・{dé}' },
    { id: 'spell',    g: 'sub',  from: 'sub',   L: 5, kind: 'ex', ti: 'e の前でつづりが変わる：-car・-gar・-zar', ex: '{busque}・{llegue}・{empiece}' }
  ]
};

/* 教え方（docs/apps/manda.md「動詞の形の教え方」）
 *  覚える形は2つ：① 命令の形（tú・vosotros の「〜しなさい」だけ）② 接続法の形（それ以外ぜんぶ）。
 *  作り方は、見くらべる → 予想 → ノート（1行ずつ）で1回見せて、あとは問題でくり返す。
 *  使う語や形は、使う前に必ず説明する（lo・la は L5 で、くっつけ方は L6 で）。
 *  レッスンの中心は「この相手・この場面なら、どの形か」の使い分け。 */
MQ.lessons = [
  /* ================= DAY 1 ================= */
  {
    id: 'L1', no: 1, day: 1, icon: '☀️', ti: '神の第一声', sub: 'tú に「〜しなさい」（s を取る）',
    ev: { who: 'pepe', line: '神さま…？ ここ、なんにもないよ…' },
    actors: ['pepe'],
    steps: [
      { t: 'say', x: 'やっと目を覚ましたね、神さま！\nボクはフクロウのブーホ。\n神さまのお世話係だよ🦉' },
      { t: 'say', who: 'pepe', x: '……神さま？ ぼく、ペペ。\nこの島、なんにもないんだ。\nなにをしたらいいの？' },
      { t: 'say', x: '神さまの仕事は、\n島の人に声をかけて動かすこと。\nそのための言葉を、いっしょに覚えよう。' },
      { t: 'note', ti: '「〜しなさい」と言うには', li: ['スペイン語で「〜しなさい」と言うときは、動詞を **命令の形** に変える。', '命令の形は、相手がだれなのかによって変わる。', 'まずは、ペペのような仲よしの相手1人に言う形から。仲よしの相手は `tú`（君）で呼ぶ。'] },
      { t: 'show', cap: 'hablar（話す）の現在形', tbl: [['yo（私は）', 'hablo'], ['tú（君は）', 'hablas'], ['él・ella（彼は・彼女は）', 'habla']] },
      { t: 'ask', pred: true, q: '「君は話す」は `hablas`。\nでは「話しなさい」は、どれだと思う？', o: ['hablo', 'hablas', 'habla'], a: 2, r: '答えは `{habla}`。\n「君は話す」の `hablas` から、\n最後の **s を取った** 形だよ。' },
      { t: 'note', ti: 'tú への命令の作り方', li: ['「君は〜する」の形から、**最後の s を取る**。`hablas` は `{habla}` になる。', '動詞には、原形（辞書にのっている形）が -ar・-er・-ir で終わる3種類がある。作り方は、どれも同じ。', '`comer` の `comes`（君は食べる）は `{come}`、`abrir` の `abres`（君は開ける）は `{abre}`。', '`habla` には「彼は話す」の意味もある。命令かどうかは、呼びかけや場面から分かる。'] },
      { t: 'forge', w: 'hablas', cut: 's', out: '{habla}', ja: '話しなさい', hint: '命令の形にするために、取る文字をタップ！' },
      { t: 'cast', who: 'pepe', need: 'おなかがすいて、もう動けない…\n（足もとに魚がある）', o: ['¡Come!', '¡Comes!', '¡Como!'], a: 0, out: '¡[Pepe], {come}!', ja: 'ペペ、食べろ！', fx: { e: '🐟', mood: '😋' }, why: '「君は食べる」の `comes` から s を取って、`{come}`。`comes` のままだと、命令にならない。' },
      { t: 'say', x: '相手の名前を呼ぶときは、\n名前と命令を **コンマ** で区切る。\n`[Pepe], {come}.`' },
      { t: 'cast', who: 'pepe', need: 'まぶしくて、目をつぶったまま。\n空にはじめての太陽がのぼったのに…', o: ['Abre los ojos.', 'Abres los ojos.', 'Abro los ojos.'], a: 0, out: '[Pepe], {abre} los ojos.', ja: 'ペペ、目を開けなさい。', fx: { e: '☀️', mood: '🤩', world: 'sun' }, why: '「君は開ける」の `abres` から s を取って、`{abre}`。`abro` は「私は開ける」。' },
      { t: 'tip', id: 't-tu-s', ti: 'tú への命令は、「君は〜する」から s を取る', x: '`hablas`（君は話す）→ `{habla}`（話しなさい）\n`comes`（君は食べる）→ `{come}`（食べなさい）\n`abres`（君は開ける）→ `{abre}`（開けなさい）' },
      { t: 'enter', who: 'lola' },
      { t: 'say', who: 'lola', x: 'はじめまして、神さま！\nわたしはロラ。ペペのお姉ちゃんだよ。\nもうすぐ、はじめての夜が来るよ。' },
      { t: 'show', cap: 'dormir（寝る）の現在形', tbl: [['yo', 'd^ue^rmo'], ['tú', 'd^ue^rmes'], ['nosotros（私たちは）', 'dormimos']] },
      { t: 'ask', pred: true, q: '`dormir` は、o が ue に変わる動詞。\n「君は寝る」は `duermes`。\nでは「寝なさい」は？', o: ['dorme', 'duerme', 'duermes'], a: 1, r: '答えは `{duerme}`。\nこれも、`duermes` から s を取るだけ。\nue は、そのまま残る。' },
      { t: 'cast', who: 'pepe', need: 'ねむい…\nでも、まっくらでこわくて眠れない…', o: ['Duerme, Pepe.', 'Dorme, Pepe.', 'Duermes, Pepe.'], a: 0, out: '{Duerme}, [Pepe].', ja: '寝なさい、ペペ。', fx: { e: '😴', mood: '💤', world: 'moon' }, why: '「君は寝る」の `duermes` から s を取って、`{duerme}`。ue は残る。名前は、命令のあとに置いてもいい。' },
      { t: 'say', x: '命令がきつく聞こえるときは、\n`por favor`（お願いします）をつけると、\nやわらかくなるよ。' },
      { t: 'cast', who: 'lola', need: '外は風がつよい！\n小屋の中が寒いよ〜', o: ['Cierra la puerta, por favor.', 'Cierras la puerta, por favor.', 'Cerra la puerta, por favor.'], a: 0, out: '[Lola], {cierra} la puerta, por favor.', ja: 'ロラ、ドアを閉めて、お願い。', fx: { e: '🚪', mood: '😌' }, why: '「君は閉める」の `cierras` から s を取って、`{cierra}`。原形の `cerrar` は e だが、`cierras` から作るので ie になる。' },
      { t: 'cast', who: 'lola', need: 'ペペがひとりで、さびしそう…\nいっしょに遊んであげたら？', o: ['Juega con Pepe.', 'Jugas con Pepe.', 'Juegas con Pepe.'], a: 0, out: '{Juega} con Pepe, [Lola].', ja: 'ペペと遊んであげて、ロラ。', fx: { e: '⚽', mood: '😆' }, why: '「君は遊ぶ」の `juegas` から s を取って、`{juega}`。原形の `jugar` は u だが、`juegas` から作るので ue になる。' },
      { t: 'tip', id: 't-stem', ti: '母音が変わる動詞も、s を取るだけ', x: '`duermes`（君は寝る）→ `{duerme}`\n`cierras`（君は閉める）→ `{cierra}`\n`juegas`（君は遊ぶ）→ `{juega}`\n原形からではなく「君は〜する」から作るので、ie や ue は残る。' },
      { t: 'map', hi: ['tu'], x: '命令の早見表だよ。\n習った形が、1行ずつふえていく。\nいつでも 📋 で見られるよ。' },
      { t: 'drill', n: 10 }
    ]
  },
  {
    id: 'L2', no: 2, day: 1, icon: '🔥', ti: '火と家', sub: 'tú への命令・特別な形の8つ（ven・ten・pon・sal・haz・di・ve・sé）',
    ev: { who: 'pepe', line: '神さま、寒いよ。あったかいものがほしい…' },
    actors: ['pepe', 'lola'],
    steps: [
      { t: 'say', who: 'pepe', x: '神さま、夜は寒いよ…\nあったかいものがほしい。' },
      { t: 'say', x: 'よし、神さまの火をさずけよう🔥\nその前に、少し特別な命令を覚えるよ。' },
      { t: 'ask', pred: true, q: '`venir`（来る）の「君は来る」は `vienes`。\nでは「来なさい」は、どれだと思う？', o: ['viene', 'ven', 'vienes'], a: 1, r: '答えは `{ven}`。\ns を取った `viene` ではないんだ。\n特別な形になる動詞が、8つある。' },
      { t: 'note', ti: '特別な形の8つ：はじめの4つ', tbl: [['venir（来る）', '{ven}'], ['tener（持つ）', '{ten}'], ['poner（置く）', '{pon}'], ['salir（出る）', '{sal}']], li: ['よく使う8つの動詞は、「s を取る」では作れない。形をそのまま覚えよう。', 'このうち4つは、**原形から最後の2文字を取った形** になっている。', '`venir` から ir を取ると `{ven}`、`tener` から er を取ると `{ten}`。'] },
      { t: 'cast', who: 'pepe', need: '神さまのそばに行きたい。\nでも、行っていいのかな…', o: ['Ven aquí, Pepe.', 'Viene aquí, Pepe.', 'Vienes aquí, Pepe.'], a: 0, out: '{Ven} aquí, [Pepe].', ja: 'ここに来なさい、ペペ。', fx: { e: '🏃', mood: '😊' }, why: '`venir` の命令は、特別な形の `{ven}`。`viene` は「彼は来る」、`vienes` は「君は来る」。' },
      { t: 'cast', who: 'lola', need: 'わあ、神さまの火だ！\nさわってみたい！', o: ['Ten cuidado, Lola.', 'Tienes cuidado, Lola.', 'Tene cuidado, Lola.'], a: 0, out: '{Ten} cuidado, [Lola].', ja: '気をつけて、ロラ。', fx: { e: '🔥', mood: '😮', world: 'fire' }, why: '`tener` の命令は、特別な形の `{ten}`。cuidado は「注意」で、`Ten cuidado.` は「気をつけて」という決まった言い方。' },
      { t: 'cast', who: 'pepe', need: '火で焼いたパン、どこに置こう？\n（そばにテーブルがある）', o: ['Pon el pan en la mesa.', 'Pone el pan en la mesa.', 'Poner el pan en la mesa.'], a: 0, out: '{Pon} el pan en la mesa.', ja: 'パンをテーブルに置きなさい。', fx: { e: '🍞', mood: '😋' }, why: '`poner` の命令は、特別な形の `{pon}`。`pone` は「彼は置く」、`poner` は原形。' },
      { t: 'cast', who: 'lola', need: 'ゴホゴホ！\n小屋の中がけむりでいっぱい！', o: ['Sal de la casa.', 'Sale de la casa.', 'Sales de la casa.'], a: 0, out: '¡{Sal} de la casa!', ja: '家から出なさい！', fx: { e: '💨', mood: '😮‍💨' }, why: '`salir` の命令は、特別な形の `{sal}`。`sale` は「彼は出る」、`sales` は「君は出る」。' },
      { t: 'tip', id: 't-4short', ti: '原形の最後の2文字を取る4つ', x: '`venir`（来る）→ `{ven}`\n`tener`（持つ）→ `{ten}`\n`poner`（置く）→ `{pon}`\n`salir`（出る）→ `{sal}`\n__ベン・テン・ポン・サル__ と、リズムで覚えよう。' },
      { t: 'enter', who: 'tomas' },
      { t: 'say', who: 'tomas', x: 'わしはトマスじい。\n物知りじゃが、家がなくての…' },
      { t: 'note', ti: '特別な形の8つ：残りの4つ', tbl: [['hacer（する・作る）', '{haz}'], ['decir（言う）', '{di}'], ['ir（行く）', '{ve}'], ['ser（〜である）', '{sé}']], li: ['残りの4つには、共通の作り方がない。1つずつ、そのまま覚えよう。', '`{sé}` には、アクセント記号がつく。アクセント記号のない `se` という別の語があるので、それと区別するため。'] },
      { t: 'cast', who: 'pepe', need: 'トマスじいの家を作りたい！\n神さま、命令して！', o: ['Haz una casa.', 'Hace una casa.', 'Haces una casa.'], a: 0, out: '[Pepe], {haz} una casa para Tomás.', ja: 'ペペ、トマスに家を作りなさい。', fx: { e: '🏠', mood: '💪', world: 'house' }, why: '`hacer` の命令は、特別な形の `{haz}`。`hace` は「彼は作る」。`para Tomás` は「トマスのために」。' },
      { t: 'cast', who: 'pepe', need: 'あれ？ テーブルのパンがない。\nペペの口のまわりに、パンくずが…', o: ['Pepe, di la verdad.', 'Pepe, dice la verdad.', 'Pepe, dices la verdad.'], a: 0, out: '[Pepe], {di} la verdad.', ja: 'ペペ、本当のことを言いなさい。', fx: { e: '😅', mood: '🙇' }, why: '`decir` の命令は、特別な形の `{di}`。`dice` は「彼は言う」。la verdad は「本当のこと」。' },
      { t: 'cast', who: 'lola', need: '浜に、なにか流れついてる！\nだれか見てきて！', o: ['Ve a la playa, Lola.', 'Va a la playa, Lola.', 'Vas a la playa, Lola.'], a: 0, out: '{Ve} a la playa, [Lola].', ja: '浜へ行きなさい、ロラ。', fx: { e: '🐚', mood: '🤩', world: 'shell' }, why: '`ir` の命令は、特別な形の `{ve}`。`va` は「彼は行く」。`ver`（見る）の命令も同じ `ve` だが、ここは行き先の `a la playa` があるので「行きなさい」。' },
      { t: 'cast', who: 'pepe', need: 'ペペが、ロラの貝がらを取ろうとしてる…', o: ['Sé bueno, Pepe.', 'Es bueno, Pepe.', 'Eres bueno, Pepe.'], a: 0, out: '{Sé} bueno, [Pepe].', ja: 'いい子でいなさい、ペペ。', fx: { e: '😇', mood: '🙏' }, why: '`ser` の命令は、特別な形の `{sé}`。`eres bueno` は「君はいい子だ」という文になる。' },
      { t: 'tip', id: 't-8', ti: 'tú への命令：特別な形の8つ', x: '`{ven}`（来る）・`{ten}`（持つ）・`{pon}`（置く）・`{sal}`（出る）\n`{haz}`（する・作る）・`{di}`（言う）・`{ve}`（行く）・`{sé}`（〜である）\n__ベン・テン・ポン・サル・アス・ディ・ベ・セ__\nほかの動詞は「君は〜する」から s を取ればいい。' },
      { t: 'map', hi: ['tu4a', 'tu4b'], x: '早見表に、特別な8つが入ったよ。\nこれで、仲よし1人への命令は\nぜんぶ言える。' },
      { t: 'drill', n: 12 }
    ]
  },
  /* ================= DAY 2 ================= */
  {
    id: 'L3', no: 3, day: 2, icon: '🧜‍♀️', ti: '海の女神', sub: 'usted に「〜してください」（接続法の形）',
    ev: { who: 'marina', line: 'ごきげんよう。あなたが、新しい神さま？' },
    actors: ['lola', 'marina'],
    steps: [
      { t: 'say', who: 'marina', x: 'はじめまして、若い神さま。\nとなりの海から、この島を見に来ましたの。' },
      { t: 'say', x: '目上のお客さまには、\nていねいな「あなた」の `usted` で話そう。\n命令の形も、ペペのときとは変わるよ。' },
      { t: 'note', ti: '命令の相手は4通り', tbl: [['仲よし・1人', 'tú（君）'], ['ていねい・1人', 'usted（あなた）'], ['仲よし・何人も', 'vosotros（君たち）'], ['ていねい・何人も', 'ustedes（あなたたち）']], li: ['命令の形は、「仲よしか、ていねいか」と「1人か、何人もか」で変わる。', 'ペペやロラに使ってきたのは、いちばん上の `tú` への形。', '今日は、2番目の `usted` への形を習う。何人もの相手は、次の神託で。'] },
      { t: 'show', cap: '左は yo の形、右は usted への命令', tbl: [['hablar：habl^o^', '{habl^e^}（話してください）'], ['comer：com^o^', '{com^a^}（食べてください）'], ['abrir：abr^o^', '{abr^a^}（開けてください）']] },
      { t: 'ask', pred: true, q: '左の最後の o は、右では何に変わった？', o: ['-ar 動詞は e、-er・-ir 動詞は a', 'どの動詞も a', 'どの動詞も e'], a: 0, r: 'そのとおり。\n`hablar` のような -ar 動詞は e、\n`comer`・`abrir` は a になっている。' },
      { t: 'note', ti: 'usted への命令の作り方', li: ['もとにするのは **yo の形**。`hablar` なら `hablo`。', '最後の o を取って、**-ar 動詞には e、-er・-ir 動詞には a** をつける。', '現在形の `habla`・`come` とくらべると、a と e が入れかわっている。', 'この形を **接続法** という。命令だけでなく、ほかの文でも使う形だよ。'] },
      { t: 'forge', w: 'hablo', cut: 'o', add: 'e', o: ['e', 'a', 'o'], out: '{hable}', ja: '話してください', hint: 'yo の形 `hablo` から作ろう。まず、取る文字をタップ！' },
      { t: 'cast', who: 'marina', need: '（マリーナさまが、小屋の入り口で待っている）', o: ['Pase, por favor.', 'Pasa, por favor.', 'Pasas, por favor.'], a: 0, out: '{Pase}, por favor.', ja: 'どうぞ、お入りください。', fx: { e: '🛖', mood: '😊' }, why: 'マリーナさまは usted の相手。`pasar` は -ar 動詞なので、`paso` の o を e にかえて `{pase}`。`pasa` は tú への命令。' },
      { t: 'cast', who: 'marina', need: 'ロラが焼いたパンを出したよ。\nマリーナさまに、すすめよう', o: ['Coma, por favor.', 'Come, por favor.', 'Comes, por favor.'], a: 0, out: '{Coma}, por favor.', ja: 'どうぞ、召し上がってください。', fx: { e: '🍞', mood: '😋' }, why: 'マリーナさまは usted の相手。`comer` は -er 動詞なので、`como` の o を a にかえて `{coma}`。`come` は tú への命令。' },
      { t: 'tip', id: 't-usted', ti: 'usted への命令は、接続法の形', x: 'yo の形から o を取って、\n-ar 動詞は e をつける：`hablo` → `{hable}`\n-er・-ir 動詞は a をつける：`como` → `{coma}`　`abro` → `{abra}`', why: '接続法は、西検4級の範囲に入っている。このあと習う「〜するな」や「〜しよう」にも、同じ接続法を使う。' },
      { t: 'ask', pred: true, q: '`venir`（来る）の yo の形は、不規則な `vengo`。\nでは、usted への命令は？', o: ['venga', 'vienga', 'ven'], a: 0, r: '答えは `{venga}`。\n`vengo` の o を a にかえるだけ。\nyo の形にある g は、そのまま残る。' },
      { t: 'note', ti: 'yo の形が -go で終わる動詞', tbl: [['tener：ten^go^', '{teng^a^}'], ['poner：pon^go^', '{pong^a^}'], ['salir：sal^go^', '{salg^a^}'], ['hacer：ha^go^', '{hag^a^}'], ['decir：di^go^', '{dig^a^}']], li: ['yo の形が不規則でも、o を取って a をつける作り方は変わらない。', 'yo の形から作るので、g が残る。', 'tú への命令で特別だった `ten` や `haz` は、usted には使わない。'] },
      { t: 'cast', who: 'marina', need: '島の奥を見たいわ。\n案内してくださる？', o: ['Venga conmigo.', 'Ven conmigo.', 'Viene conmigo.'], a: 0, out: '{Venga} conmigo.', ja: 'わたしといっしょに来てください。', fx: { e: '🌴', mood: '😊', world: 'palm' }, why: 'マリーナさまは usted の相手。`vengo` の o を a にかえて `{venga}`。`ven` は tú への命令。conmigo は「わたしといっしょに」。' },
      { t: 'cast', who: 'marina', need: 'おみやげに、島の花をわたそう🌺', o: ['Tenga, es para usted.', 'Ten, es para usted.', 'Tiene, es para usted.'], a: 0, out: '{Tenga}, es para usted.', ja: 'どうぞ、あなたへのおくりものです。', fx: { e: '🌺', mood: '🥰', world: 'flower' }, why: 'マリーナさまは usted の相手。`tengo` の o を a にかえて `{tenga}`。`tener` は「持つ」。「お持ちください」という命令が、物をわたすときの「どうぞ」になる。' },
      { t: 'cast', who: 'marina', need: 'そろそろ帰りますわ。\nまた来てもいいかしら？', o: ['Vuelva pronto.', 'Vuelve pronto.', 'Volva pronto.'], a: 0, out: '{Vuelva} pronto.', ja: 'また近いうちに来てください。', fx: { e: '⛵', mood: '👋' }, why: 'マリーナさまは usted の相手。`volver` の yo の形 `vuelvo` の o を a にかえて `{vuelva}`。ue は残る。`vuelve` は tú への命令。' },
      { t: 'tip', id: 't-yo', ti: 'yo の形が不規則でも、作り方は同じ', x: '`tengo` → `{tenga}`　`hago` → `{haga}`　`digo` → `{diga}`\n`vuelvo` → `{vuelva}`　`cierro` → `{cierre}`\nyo の形から作るので、g・ue・ie はそのまま残る。' },
      { t: 'enter', who: 'paco' },
      { t: 'say', who: 'paco', x: 'マリーナさまの船で来た、商人のパコだよ。\n島に足りないものは、何でもそろえるよ。' },
      { t: 'say', x: 'パコさんとは、はじめて会うね。\nていねいに `usted` で話そう。\n商売に使う動詞を、もう4つ足すよ。' },
      { t: 'note', ti: 'yo の形が不規則な動詞を、もう4つ', tbl: [['oír（聞く）：oi^go^', '{oig^a^}'], ['traer（持ってくる）：trai^go^', '{traig^a^}'], ['conocer（知る）：cono^zc^o', '{conozc^a^}'], ['pedir（頼む）：p^i^do', '{pid^a^}']], li: ['左が yo の形、右が usted への命令。作り方は、これまでとまったく同じ。', 'yo の形さえ覚えていれば、命令の形も作れる。'] },
      { t: 'cast', who: 'paco', need: '市場がにぎやかで、\nパコさんがこっちに気づいてくれない。\n呼びかけよう', o: ['¡Oiga, por favor!', '¡Oye, por favor!', '¡Oigo, por favor!'], a: 0, out: '¡{Oiga}, por favor!', ja: 'すみません！（聞いてください）', fx: { e: '👂', mood: '😮' }, why: 'はじめて会う人は usted の相手。`oigo` の o を a にかえて `{oiga}`。直訳は「聞いてください」で、「すみません」と呼びかける決まった言い方。' },
      { t: 'cast', who: 'paco', need: '島では、お米がとれない。\nパコさんに持ってきてもらおう', o: ['Traiga arroz, por favor.', 'Trae arroz, por favor.', 'Traya arroz, por favor.'], a: 0, out: '{Traiga} arroz, por favor.', ja: 'お米を持ってきてください。', fx: { e: '🍚', mood: '👍', world: 'market' }, why: 'パコさんは usted の相手。`traigo` の o を a にかえて `{traiga}`。`trae` は tú への命令。' },
      { t: 'ask', q: 'パコさんの話が速くて、聞き取れなかった。\n「もう一度言ってください」は？\n（repetir の yo の形は `repito`）', o: ['Repita, por favor.', 'Repite, por favor.', 'Repeta, por favor.'], a: 0, why: '`repito` の o を a にかえて `{repita}`。yo の形にある i は残る。教室でもよく使う、決まった言い方。' },
      { t: 'cast', who: 'paco', need: 'パコさんは、まだ港しか知らない。\n「島のことを知ってください」とすすめよう', o: ['Conozca la isla.', 'Conoce la isla.', 'Conoza la isla.'], a: 0, out: '{Conozca} la isla, por favor.', ja: 'どうぞ、島のことを知ってください。', fx: { e: '🏝️', mood: '🤩' }, why: 'パコさんは usted の相手。`conozco` の o を a にかえて `{conozca}`。zc は残る。`conoce` は tú への命令。' },
      { t: 'tip', id: 't-yo2', ti: 'yo の形を覚えれば、usted への命令が作れる', x: '`oigo`（聞く）→ `{oiga}`　`traigo`（持ってくる）→ `{traiga}`\n`conozco`（知る）→ `{conozca}`　`veo`（見る）→ `{vea}`\n`pido`（頼む）→ `{pida}`　`repito`（くり返す）→ `{repita}`' },
      { t: 'map', hi: ['usted', 'sub'], x: '早見表に、usted への命令と、\n接続法の作り方が入ったよ。' },
      { t: 'drill', n: 12 }
    ]
  },
  {
    id: 'L4', no: 4, day: 2, icon: '⚓', ti: '港の祭り', sub: '何人もの相手への命令（ustedes・vosotros）と、-oy の4つ',
    ev: { who: 'viaje', line: 'こんにちは！ 大陸から船で来ました！' },
    actors: ['viaje'],
    steps: [
      { t: 'say', x: '港に、大陸から旅の一行が来た！\nみんな、はじめて会うお客さまだよ。' },
      { t: 'note', ti: 'yo の形が -oy で終わる4つの動詞', tbl: [['ir（行く）：v^oy^', '{vaya}'], ['ser（〜である）：s^oy^', '{sea}'], ['estar（〜にいる）：est^oy^', '{esté}'], ['dar（あげる）：d^oy^', '{dé}']], li: ['道案内などで usted に使う「行ってください」は、`ir` の接続法で言う。', '接続法は、yo の形の最後の o を取って作った。でも、この4つは -oy で終わっているので、その作り方が使えない。', '表の右の形が usted への命令。そのまま覚えよう。', '`{esté}` と `{dé}` には、アクセント記号がつく。'] },
      { t: 'cast', who: 'viaje', need: '旅の一行のひとりに\n「浜はどっちですか？」と聞かれた', o: ['Vaya por esta calle.', 'Ve por esta calle.', 'Va por esta calle.'], a: 0, out: '{Vaya} por esta calle.', ja: 'この道を行ってください。', fx: { e: '🛣️', mood: '👉' }, why: 'お客さまは usted の相手。`ir` の接続法は、そのまま覚える形の `{vaya}`。`ve` は tú への命令、`va` は「彼は行く」。' },
      { t: 'say', x: '道を聞いた人が、仲間を呼んできた。\n今度は、何人ものお客さまに\n話しかけるよ。' },
      { t: 'note', ti: 'ustedes への命令', tbl: [['hablar', '{hable} ／ {hable^n^}'], ['comer', '{coma} ／ {coma^n^}'], ['ir', '{vaya} ／ {vaya^n^}']], li: ['左は usted（1人）への命令、右は ustedes（何人も）への命令。', 'ていねいに話す相手が何人もいるときは、usted への形の最後に **n** をつける。', '現在形でも、`habla`（あなたは話す）と `hablan`（あなたたちは話す）のように n がつく。それと同じ。'] },
      { t: 'cast', who: 'viaje', need: '（旅の一行が、港で荷物を持って立っている）', o: ['Pasen, por favor.', 'Pase, por favor.', 'Pasan, por favor.'], a: 0, out: '{Pasen}, por favor.', ja: 'みなさん、どうぞお入りください。', fx: { e: '🏘️', mood: '😊', world: 'port' }, why: 'ていねいに話す相手が何人もいるので、`pase` に n をつけて `{pasen}`。`pasan` は「彼らは入る」という文の形。' },
      { t: 'cast', who: 'viaje', need: '長い船旅で、みんなおなかがぺこぺこ', o: ['Coman, por favor.', 'Comen, por favor.', 'Coma, por favor.'], a: 0, out: '{Coman}, por favor.', ja: 'みなさん、どうぞ召し上がってください。', fx: { e: '🍲', mood: '😋' }, why: 'ていねいに話す相手が何人もいるので、`coma` に n をつけて `{coman}`。`comen` は「彼らは食べる」という文の形。' },
      { t: 'cast', who: 'viaje', need: '「島の神さまの家を見たい」と言っている', o: ['Vengan conmigo.', 'Vienen conmigo.', 'Venga conmigo.'], a: 0, out: '{Vengan} conmigo.', ja: 'みなさん、いっしょに来てください。', fx: { e: '⛩️', mood: '🤩' }, why: 'ていねいに話す相手が何人もいるので、`venga` に n をつけて `{vengan}`。`vienen` は「彼らは来る」という文の形。' },
      { t: 'tip', id: 't-ustedes', ti: '-oy の4つの動詞と、ustedes への命令', x: '形を覚える4つ：`{vaya}`（ir）・`{sea}`（ser）・`{esté}`（estar）・`{dé}`（dar）\nustedes への命令は、usted への形に n をつける：\n`{hablen}`・`{coman}`・`{vayan}`' },
      { t: 'enter', who: 'pueblo' },
      { t: 'enter', who: 'pepe' },
      { t: 'enter', who: 'marina' },
      { t: 'say', x: '今夜は島のお祭り！\nマリーナさまも来てくれた。\n村のみんなに、声をかけてみよう。' },
      { t: 'show', cap: '左は原形、右は vosotros への命令', tbl: [['hablar', '{habla^d^}'], ['comer', '{come^d^}'], ['abrir', '{abri^d^}']] },
      { t: 'ask', pred: true, q: '右は、仲よしの何人もの相手への命令。\n左の原形から、どう変わった？', o: ['最後の r が d になった', '最後に d がついた', '最後に n がついた'], a: 0, r: 'そのとおり。\n**原形の最後の r を d にかえる** と、\n「君たち、〜しなさい」になる。' },
      { t: 'note', ti: 'vosotros への命令', li: ['村のみんなのような、仲よしの何人もの相手は `vosotros`（君たち）。', '命令は、原形の最後の **r を d に** かえて作る。接続法は使わない。', 'tú では特別だった動詞も、vosotros では同じ作り方。`venir` は `{venid}`、`salir` は `{salid}`。', 'vosotros を使うのは、おもにスペイン。中南米では、仲よしの何人もの相手にも ustedes を使う。'] },
      { t: 'cast', who: 'pueblo', need: '音楽が始まった！\nみんなもじもじして、踊りださない', o: ['¡Bailad!', '¡Bailan!', '¡Baila!'], a: 0, out: '¡{Bailad}, amigos!', ja: 'みんな、踊れ！', fx: { e: '💃', mood: '🎶', world: 'party' }, why: '仲よしの何人もの相手（vosotros）なので、`bailar` の r を d にかえて `{bailad}`。`baila` は1人の tú への命令、`bailan` は「彼らは踊る」。' },
      { t: 'show', cap: '「話してください」を、だれに言う？', tbl: [['tú（仲よし・1人）', '{habla}'], ['usted（ていねい・1人）', '{hable}'], ['vosotros（仲よし・何人も）', '{hablad}'], ['ustedes（ていねい・何人も）', '{hablen}']] },
      { t: 'say', x: 'これで、4通りの相手がそろった。\nこんどは、ボクが言う命令を聞いて、\n**だれへの命令か** を当ててみて。' },
      { t: 'tapwho', es: '{Venga} a bailar, por favor.', ja: 'どうぞ、踊りに来てください。', a: 'marina', why: '`venga` は usted（ていねい・1人）への命令。この場で usted で話す1人の相手は、マリーナさま。' },
      { t: 'tapwho', es: '¡{Comed} mucho!', ja: 'たくさん食べろ！', a: 'pueblo', why: '`comed` は、`comer` の r を d にかえた形。vosotros（仲よし・何人も）への命令なので、村のみんな。' },
      { t: 'tapwho', es: '{Pasen} y {coman}, por favor.', ja: 'どうぞ入って、召し上がってください。', a: 'viaje', why: '`pasen` と `coman` には、最後に n がある。ustedes（ていねい・何人も）への命令なので、旅の一行。' },
      { t: 'tapwho', es: '[Pepe], {canta} una canción.', ja: 'ペペ、歌を1曲歌って。', a: 'pepe', why: '`canta` は、`cantas` から s を取った形。tú（仲よし・1人）への命令で、名前も呼んでいるのでペペ。' },
      { t: 'tip', id: 't-4people', ti: '命令の相手は4通り', x: 'tú（仲よし・1人）→ `{habla}`：`hablas` から s を取る\nusted（ていねい・1人）→ `{hable}`：接続法\nvosotros（仲よし・何人も）→ `{hablad}`：原形の r を d に\nustedes（ていねい・何人も）→ `{hablen}`：usted への形に n' },
      { t: 'map', hi: ['vos', 'ustedes', 'oy4'], x: '早見表の「〜しなさい」に、\n4通りの相手がぜんぶそろったよ。' },
      { t: 'drill', n: 12 }
    ]
  },
  /* ================= DAY 3 ================= */
  {
    id: 'L5', no: 5, day: 3, icon: '🛡️', ti: '闇が来る', sub: '「〜するな」は no ＋ 接続法・つづりが変わる動詞',
    ev: { who: 'tomas', line: 'た、たいへんじゃ！ 空のむこうが真っ黒じゃ！' },
    actors: ['pepe', 'lola', 'tomas'],
    steps: [
      { t: 'say', who: 'tomas', x: '神さま！ 海のむこうから、\nまっ黒な雲がせまっておる！\n闇の魔神カオスじゃ…！' },
      { t: 'say', x: '大変だ、みんなを守らなきゃ！\n危ないことを止めるには、\n「〜するな」という命令がいるよ。' },
      { t: 'ask', pred: true, q: '「話しなさい」は `{habla}`。\nでは「話すな」は、どれだと思う？', o: ['no hablas', 'no hables', 'no habla'], a: 1, r: '答えは `no {hables}`。\n`habla` に no をつけるのではなくて、\n動詞の形が変わるんだ。' },
      { t: 'note', ti: '「〜するな」の作り方', tbl: [['tú に', 'no {hables}'], ['usted に', 'no {hable}'], ['ustedes に', 'no {hablen}']], li: ['「〜するな」は、**no ＋ 接続法** で言う。相手がだれでも、接続法を使う。', 'usted と ustedes への形は、もう習った命令の前に no を置くだけ。', 'tú に言うときは、接続法の tú の形。`hable` に、tú の語尾の s をつけて `hables`。', 'tú への「〜しなさい」と「〜するな」では、形がちがう。`{habla}` と `no {hables}`。'] },
      { t: 'cast', who: 'pepe', need: '外がどうなってるか、見に行ってくる！', o: ['¡No salgas, Pepe!', '¡No sal, Pepe!', '¡No sales, Pepe!'], a: 0, out: '¡No {salgas}, [Pepe]!', ja: '出ちゃだめだ、ペペ！', fx: { e: '🛑', mood: '😳' }, why: '`salir` の接続法は、`salgo` から作った `salga`。tú の s をつけて `no {salgas}`。`sal` は「出なさい」の形なので、no といっしょには使わない。' },
      { t: 'cast', who: 'lola', need: 'こわいよ…\nロラが、ふるえている', o: ['No tengas miedo, Lola.', 'No ten miedo, Lola.', 'No tienes miedo, Lola.'], a: 0, out: 'No {tengas} miedo, [Lola].', ja: 'こわがらないで、ロラ。', fx: { e: '🫂', mood: '🥲', world: 'shield' }, why: '`tener miedo` は「こわがる」。接続法 `tenga` に tú の s をつけて `no {tengas}`。`no tienes miedo` は「君はこわがっていない」という文になる。' },
      { t: 'note', ti: '「それを」の lo・la', tbl: [['男性の物（el pan など）', 'lo（それを）'], ['女性の物（la manzana など）', 'la（それを）']], li: ['一度出てきた物は、「それを」と言いかえられる。さしている物が、`el` のつく男性名詞なら `lo`、`la` のつく女性名詞なら `la`。', 'ふつうの文では、**動詞の前** に置く。`Lo como.` は「私はそれを食べる」。', '「〜するな」でも同じで、動詞の前。no のすぐあとに置いて、`No lo {comas}.`（それを食べるな）', '「私に」の `me` や「君に」の `te` なども、同じ場所に置く。'] },
      { t: 'cast', who: 'pepe', need: '黒い雲から、あやしい黒いリンゴが降ってきた！\nペペが拾ってる…', o: ['¡No la comas!', '¡No cómela!', '¡No comas la!'], a: 0, out: '¡No la {comas}, [Pepe]!', ja: 'それを食べちゃだめだ、ペペ！', fx: { e: '🍏', mood: '😱' }, why: 'リンゴ（la manzana）は女性の物なので `la`。「〜するな」では動詞の前に置いて、`no la {comas}`。' },
      { t: 'tip', id: 't-neg', ti: '「〜するな」は、no ＋ 接続法', x: 'tú に：`no {hables}`（話すな）・`no {tengas}`\nusted に：`no {hable}`（話さないでください）・`no {tenga}`\n`lo`・`la`・`me` などは、no と動詞の間に置く：`no lo {comas}`' },
      { t: 'say', who: 'tomas', x: '闇の雲は、夜になると\nもっと近づいてくるはずじゃ。\nマリーナさまにも、力を借りよう。' },
      { t: 'enter', who: 'marina' },
      { t: 'note', ti: 'c と g の読み方', tbl: [['ca・co・cu', 'カ・コ・ク'], ['ce・ci', 'セ・シ'], ['ga・go・gu', 'ガ・ゴ・グ'], ['ge・gi', 'ヘ・ヒ']], li: ['-ar 動詞の接続法には e をつける。そのとき、c と g の読み方に気をつけることになる。', 'c と g は、あとに e や i が来ると、読み方が変わる。', '「ケ・キ」と読ませたいときは que・qui、「ゲ・ギ」は gue・gui と書く。'] },
      { t: 'ask', pred: true, q: '`llegar`（着く）の yo の形は `llego`。\n最後の「ゴ」は、g の音。\no を e にかえても g の音で読ませるには、どう書く？', o: ['llegue', 'llege', 'llega'], a: 0, r: '答えは `{llegue}`。\n`llege` と書くと、最後が「ヘ」になる。\ng の音を残すために、u を入れるんだ。' },
      { t: 'note', ti: 'つづりが変わる3種類の動詞（左は yo の形、右は接続法）', tbl: [['tocar（さわる）：to^c^o', '{to^qu^e}'], ['llegar（着く）：lle^g^o', '{lle^gu^e}'], ['empezar（始める）：empie^z^o', '{empie^c^e}']], li: ['-car で終わる動詞は、c を **qu** に変える。-gar で終わる動詞は、g を **gu** に変える。', 'どちらも、もとの音を残すためのつづり。読む音は変わらない。', '-zar で終わる動詞は、z を **c** に変える。スペイン語では、ふつう e の前に z を書かないから。'] },
      { t: 'cast', who: 'pepe', need: '「晩ごはんまでに帰ればいいよね」とペペ。\nでも、闇の夜は危ない…', o: ['No llegues tarde, Pepe.', 'No llegas tarde, Pepe.', 'No lleges tarde, Pepe.'], a: 0, out: 'No {llegues} tarde, [Pepe].', ja: '遅くならないでね、ペペ。', fx: { e: '⏰', mood: '🙆' }, why: '「〜するな」なので接続法。`llegar` は g を gu に変えて `llegue`、tú の s をつけて `no {llegues}`。`no llegas tarde` は「君は遅れない」という文になる。' },
      { t: 'cast', who: 'lola', need: '闇の雲から落ちてきた、黒い石。\nロラがさわろうとしている！', o: ['¡No lo toques, Lola!', '¡No lo tocas, Lola!', '¡No lo toces, Lola!'], a: 0, out: '¡No lo {toques}, [Lola]!', ja: 'それにさわらないで、ロラ！', fx: { e: '🪨', mood: '😳' }, why: '「〜するな」なので接続法。`tocar` は c を qu に変えて `toque`、tú の s をつけて `no {toques}`。`lo`（それを）は動詞の前に置く。' },
      { t: 'cast', who: 'marina', need: 'マリーナさまに、作戦会議を\n始めてもらいたい', o: ['Empiece, por favor.', 'Empieza, por favor.', 'Empieze, por favor.'], a: 0, out: '{Empiece}, por favor.', ja: 'どうぞ、始めてください。', fx: { e: '🗺️', mood: '😊' }, why: 'マリーナさまは usted の相手。`empezar` は、e の前の z を c に変えて `{empiece}`。`empieza` は tú への命令。' },
      { t: 'tip', id: 't-spell', ti: '接続法でつづりが変わる3種類', x: '-car は c を qu に：`{busque}`・`no {toques}`\n-gar は g を gu に：`{llegue}`・`{pague}`\n-zar は z を c に：`{empiece}`\n音を変えないために、e の前のつづりを変える。' },
      { t: 'map', hi: ['no-tu', 'no-usted', 'spell'], x: '早見表に「〜するな」が入ったよ。\nどの相手でも、接続法を使うんだ。' },
      { t: 'drill', n: 12 }
    ]
  },
  {
    id: 'L6', no: 6, day: 3, icon: '🍷', ti: '神々の宴', sub: '「それを」「私に」などを置く場所（cómelo・no lo comas）',
    ev: { who: 'lola', line: '決戦は明日だって。今夜は、みんなで宴をしようよ' },
    actors: ['pepe', 'lola'],
    steps: [
      { t: 'say', x: '決戦の前の日。\n今夜は、力をつけるために宴を開くよ。\nまずは、朝ごはんから。' },
      { t: 'note', ti: '前の神託の復習：lo・la の場所', li: ['「それを」は、男性の物なら `lo`、女性の物なら `la`。', 'ふつうの文では、動詞の前に置いた。`Lo como.`（私はそれを食べる）', '「〜するな」でも、動詞の前だった。`No lo {comas}.`（それを食べるな）'] },
      { t: 'ask', pred: true, q: 'では「それを食べなさい」は、どちらだと思う？', o: ['Lo come.', 'Cómelo.'], a: 1, r: '答えは `{Cómelo}`。\n`lo` が、動詞の後ろにくっついて\n1つの語になっている。' },
      { t: 'note', ti: '「〜しなさい」では、後ろにくっつける', li: ['`lo`・`la`・`me`（私に）・`te`（君に）などは、「〜しなさい」という命令では、動詞の **後ろにくっつけて** 1語にする。', '`Lo come.` のように前に置くと、「彼はそれを食べる」という文になってしまう。', '`come` は「コ」を強く読む。くっつけて長くなっても「コ」を強く読むように、´ をつけて `{cómelo}` と書く。'] },
      { t: 'cast', who: 'pepe', need: '朝ごはんのくだもの、\n食べていいのかな…？', o: ['Cómela.', 'La come.', 'Comela.'], a: 0, out: '{Cómela}, [Pepe].', ja: 'それを食べなさい、ペペ。', fx: { e: '🍎', mood: '😋' }, why: 'くだもの（la fruta）は女性の物なので `la`。「〜しなさい」なので後ろにくっつけ、強く読む「コ」に ´ をつけて `{cómela}`。' },
      { t: 'cast', who: 'lola', need: 'ロラが、今夜の宴の準備をしている。\n何を作るのか、聞いてみよう', o: ['Dime, Lola.', 'Me di, Lola.', 'Díme, Lola.'], a: 0, out: '{Dime}, [Lola].', ja: '教えて、ロラ。', fx: { e: '💬', mood: '😆' }, why: '`decir` の命令 `di` に、`me`（私に）をくっつけて `{dime}`。この長さなら、´ がなくても「ディ」を強く読むので、つけない。' },
      { t: 'note', ti: '「自分を」のつく動詞', tbl: [['levantar', '（ほかの人や物を）起こす'], ['levantarse', '（自分を起こす →）起きる']], li: ['原形の最後に `se` がつく動詞がある。この se は「自分を」という意味。', '「自分を」の形は、相手によって変わる。tú に言うときは `te`、usted に言うときは `se`。', '`levanta` に `te` をくっつけると、`{levántate}`（起きなさい）になる。'] },
      { t: 'cast', who: 'pepe', need: 'おなかいっぱいで、ペペがまた寝ちゃった。\n宴の準備があるのに…', o: ['¡Levántate, Pepe!', '¡Te levanta, Pepe!', '¡Levantate, Pepe!'], a: 0, out: '¡{Levántate}, [Pepe]!', ja: '起きなさい、ペペ！', fx: { e: '⏰', mood: '😵‍💫', world: 'morning' }, why: '`levantarse` の tú への命令は、`levanta` に `te`（君自身を）をくっつける。強く読む「バ」に ´ をつけて `{levántate}`。' },
      { t: 'enter', who: 'marina' },
      { t: 'cast', who: 'marina', need: '夜になって、宴にマリーナさまが来てくれた。\nいすをすすめよう', o: ['Siéntese, por favor.', 'Siéntate, por favor.', 'Se siente, por favor.'], a: 0, out: '{Siéntese}, por favor.', ja: 'どうぞ、おすわりください。', fx: { e: '🪑', mood: '😊' }, why: 'マリーナさまは usted の相手なので、「自分を」は `se`。usted への命令 `siente` にくっつけて `{siéntese}`。`siéntate` は tú への命令。' },
      { t: 'tip', id: 't-attach', ti: '「〜しなさい」では、lo・me・te・se を後ろにくっつける', x: '`{come}` ＋ `lo` → `{cómelo}`（それを食べなさい）\n`{di}` ＋ `me` → `{dime}`（私に言いなさい）\n`{levanta}` ＋ `te` → `{levántate}`（起きなさい）\n´ は、もとの命令と同じところを強く読む印。`{dime}` のように、なくても同じところを強く読むときは、つけない。' },
      { t: 'note', ti: '「だれに」と「何を」を両方言うとき', tbl: [['だれに', 'me（私に）・te（君に）・le（彼・彼女・あなたに）'], ['何を', 'lo・la（それを）']], li: ['「私に それを くれる」のように、2つをいっしょに使うことがある。', 'そのときは、**「だれに」が先、「何を」があと**。`Me lo das.`（君は私にそれをくれる）'] },
      { t: 'ask', pred: true, q: '`dar`（あげる・くれる）の tú への命令は `da`。\nでは「私にそれをください」は？', o: ['Dámelo.', 'Dalome.', 'Me lo da.'], a: 0, r: '答えは `{Dámelo}`。\n「だれに（me）」→「何を（lo）」の\n順番のまま、後ろにくっつける。' },
      { t: 'cast', who: 'pepe', need: 'ペペが、宴のくだもの（la fruta）を持っている。\n神さまにわたしてもらおう', o: ['Dámela, Pepe.', 'Dálame, Pepe.', 'Dámelo, Pepe.'], a: 0, out: '{Dámela}, [Pepe].', ja: 'それをわたしてくれ、ペペ。', fx: { e: '🍇', mood: '😋' }, why: 'くだもの（la fruta）は女性の物なので `la`。「だれに」の `me` を先にして、`{dámela}`。強く読む「ダ」に ´ をつける。' },
      { t: 'note', ti: 'le は、lo・la の前で se に変わる', li: ['「彼に・彼女に・あなたに」は `le`。', 'ただし、スペイン語では `le lo` や `le la` とは言わない。`le` を **se** に変えて、`se lo`・`se la` と言う決まり。', '`da` に `le` と `la` をくっつけると、`{dásela}`（それを彼女にあげなさい）になる。', 'この `se` は、「自分を」の `se` とは別のもの。'] },
      { t: 'cast', who: 'pepe', need: 'ペペが、マリーナさまへの花（la flor）を\n持ったまま、もじもじしている', o: ['Dásela a Marina.', 'Dálela a Marina.', 'Dámela a Marina.'], a: 0, out: '{Dásela} a Marina, [Pepe].', ja: 'それをマリーナさまにあげなさい、ペペ。', fx: { e: '💐', mood: '😳' }, why: '花（la flor）は女性の物なので `la`。「マリーナさまに」の `le` は `la` の前で `se` に変わるので、`{dásela}`。`dámela` は「それを私にください」。' },
      { t: 'note', ti: '「〜するな」では、2つとも動詞の前', li: ['「〜しなさい」では後ろにくっつけたが、「〜するな」では2つとも動詞の前に置く。', '順番は同じで、「だれに」が先。`No me lo {digas}.`（それを私に言うな）', '「自分を」の `te` も同じ。`preocuparse`（心配する）なら、`No te {preocupes}.`（心配しないで）'] },
      { t: 'cast', who: 'lola', need: '明日は決戦。\nロラが「みんな、だいじょうぶかな…」と\n心配している', o: ['No te preocupes, Lola.', 'No preocúpate, Lola.', 'No te preocupas, Lola.'], a: 0, out: 'No te {preocupes}, [Lola].', ja: '心配しないで、ロラ。', fx: { e: '🫂', mood: '🥹' }, why: '`preocuparse` は「心配する」。「〜するな」なので no ＋ 接続法で、`te` は動詞の前。`no te {preocupes}`。`no te preocupas` は「君は心配していない」という文になる。' },
      { t: 'cast', who: 'marina', need: 'マリーナさまも、少し不安そう。\n目上の女神さまを、はげまそう', o: ['No se preocupe, Marina.', 'No te preocupes, Marina.', 'No se preocupa, Marina.'], a: 0, out: 'No se {preocupe}, [Marina].', ja: 'ご心配なく、マリーナさま。', fx: { e: '✨', mood: '😌', world: 'shield' }, why: 'マリーナさまは usted の相手なので、「自分を」は `se`、動詞も usted の形にする。`no se {preocupe}`。' },
      { t: 'tip', id: 't-2pron', ti: '2つ並べるときは「だれに」が先', x: '`{da}` ＋ `me` ＋ `lo` → `{dámelo}`（それを私にください）\n`{da}` ＋ `le` ＋ `la` → `{dásela}`（le は la の前で se になる）\n「〜するな」では動詞の前：`no me lo {digas}`\n「自分を」も同じ：`no te {preocupes}`・`no se {preocupe}`' },
      { t: 'drill', n: 12 }
    ]
  },
  {
    id: 'L7', no: 7, day: 4, icon: '🤝', ti: 'みんなで行こう', sub: '〜しよう・vosotros に「〜するな」・使い分けの表',
    ev: { who: 'pueblo', line: '神さま、わしらも いっしょに戦うぞ！' },
    actors: ['pepe', 'lola', 'pueblo'],
    steps: [
      { t: 'say', x: '決戦の朝。村のみんなが集まってきた。\n今日は神さまも、仲間の1人だよ。\n「いっしょに〜しよう」と声をかけよう。' },
      { t: 'show', cap: '左は「私たちは〜する」、右は「〜しよう」', tbl: [['hablamos（話す）', '{hablemos}'], ['comemos（食べる）', '{comamos}'], ['salimos（出る）', '{salgamos}']] },
      { t: 'ask', pred: true, q: '右の「〜しよう」は、何の形だと思う？', o: ['接続法の nosotros の形', '原形の r を d にした形', '現在形の nosotros の形'], a: 0, r: 'そのとおり。\n`hable`・`coma`・`salga` に、\nnosotros の語尾の mos がついている。' },
      { t: 'note', ti: '「〜しよう」の作り方', li: ['自分も入れて「〜しよう」とさそうときは、**接続法の nosotros の形** を使う。', '`hablamos` は「私たちは話す」、`{hablemos}` は「話そう」。まん中の母音がちがうだけなので注意。', 'ただし「行こう」だけは、ふつう `{vamos}` と言う。これは現在形と同じ形。'] },
      { t: 'cast', who: 'pueblo', need: 'カオスが来る前に、村の入り口にとりでを作りたい。\nみんなで力を合わせよう', o: ['Trabajemos juntos.', 'Trabajamos juntos.', 'Trabajad juntos.'], a: 0, out: '{Trabajemos} juntos.', ja: 'いっしょに働こう。', fx: { e: '🧱', mood: '💪', world: 'shield' }, why: '自分も入れて「〜しよう」とさそうので、接続法の nosotros の形の `{trabajemos}`。`trabajamos` は「私たちは働く」という文。`trabajad` は「君たち、働きなさい」で、自分は入らない。' },
      { t: 'cast', who: 'pepe', need: 'とりでができた！\nペペが「さあ、どこへ行く？」と聞いている', o: ['¡Vamos a la playa!', '¡Vemos a la playa!', '¡Van a la playa!'], a: 0, out: '¡{Vamos} a la playa!', ja: '海岸へ行こう！', fx: { e: '🏖️', mood: '😆' }, why: '「行こう」は、ふつう `{vamos}` と言う。`vemos` は「私たちは見る」、`van` は「彼らは行く」。', more: '接続法の vayamos も正しい形。でも「行こう」とさそうときは、ふつう vamos を使う。' },
      { t: 'note', ti: 'vosotros への「〜するな」', tbl: [['hablar', 'no {habléis}'], ['comer', 'no {comáis}'], ['salir', 'no {salgáis}']], li: ['vosotros への「〜しなさい」は、`{hablad}` のように、原形の r を d にかえた形だった。', 'でも「〜するな」では、vosotros にも **接続法** を使う。`no hablad` とは言わない。', '接続法の vosotros の形は、-ar 動詞が -éis、-er・-ir 動詞が -áis で終わる。'] },
      { t: 'cast', who: 'pueblo', need: '黒い霧が来た！\nみんなが、家から飛び出そうとしている', o: ['¡No salgáis, amigos!', '¡No salid, amigos!', '¡No salís, amigos!'], a: 0, out: '¡No {salgáis}, [amigos]!', ja: 'みんな、外に出るな！', fx: { e: '🌫️', mood: '😳' }, why: 'vosotros への「〜するな」なので、接続法で `no {salgáis}`。`salid` は「出なさい」の形なので、no といっしょには使わない。`no salís` は「君たちは出ない」という文。' },
      { t: 'cast', who: 'lola', need: 'ロラと村のみんなが、\n「勝てるかな…」と不安そうにしている', o: ['No os preocupéis, amigos.', 'No te preocupes, amigos.', 'No os preocupáis, amigos.'], a: 0, out: 'No os {preocupéis}, [amigos].', ja: 'みんな、心配しないで。', fx: { e: '🫂', mood: '🥹', world: 'shield' }, why: '仲よしの何人もの相手なので vosotros。「君たち自身を」の `os` を動詞の前に置いて、`no os {preocupéis}`。`te preocupes` は1人の tú に言う形。' },
      { t: 'show', cap: 'hablar のまとめ（〜しなさい ／ 〜するな）', tbl: [['tú', '{habla} ／ no {hables}'], ['usted', '{hable} ／ no {hable}'], ['vosotros', '{hablad} ／ no {habléis}'], ['ustedes', '{hablen} ／ no {hablen}'], ['nosotros', '{hablemos}（〜しよう）']] },
      { t: 'ask', q: 'この表の中で、接続法 **ではない** 形は？', o: ['habla と hablad', 'hable と hablen', 'hables と habléis'], a: 0, why: '接続法を使わないのは、tú と vosotros への「〜しなさい」だけ。\n表のほかの形は、ぜんぶ接続法。' },
      { t: 'tip', id: 't-nos', ti: '接続法を使わないのは、tú と vosotros への「〜しなさい」', x: 'tú への「〜しなさい」：`{habla}`\nvosotros への「〜しなさい」：`{hablad}`\nほかの命令は接続法（「行こう」の `{vamos}` は例外）：\n「〜してください」`{hable}`・`{hablen}`\n「〜しよう」`{hablemos}`\n「〜するな」`no {hables}`・`no {habléis}`' },
      { t: 'map', hi: ['no-vos', 'nos'], x: 'これで、早見表がぜんぶうまった。\n右上の 📋 を開くと、いつでも見直せるよ。' },
      { t: 'drill', n: 10 }
    ]
  }
];

/* ボス（そのレッスンのあとに出る） */
MQ.bosses = [
  { id: 'B1', after: 'L2', day: 1, name: '嵐の巨人テンペスタ', en: 'GIGANTE TEMPESTAD', face: '🌪️', col: '#5fb8ff', from: ['L1', 'L2'], n: 7,
    line: 'ちびっこ神さま、島ごと吹きとばしてやる！', win: '嵐が晴れて、空に虹がかかった！' },
  { id: 'B2', after: 'L4', day: 2, name: '火山の竜ボルカン', en: 'DRAGÓN VOLCÁN', face: '🐉', col: '#ff6a3d', from: ['L3', 'L4'], n: 8,
    line: 'ていねいに頼めるか？ それとも灰になるか！', win: '火山がしずまって、あたたかい温泉がわいた！' },
  { id: 'B3', after: 'L7', day: 4, name: '闇の魔神カオス', en: 'DIOS DEL CAOS', face: '👁️', col: '#b04dff', from: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'], n: 12, final: true,
    line: '言葉なき世界こそ、我がのぞみ……', win: '闇が晴れた。島に、はじめての朝が来た——創世の完成だ！' }
];

/* 日本語の用語（本文に出たら点線。タップで説明） */
MQ.gloss = {
  '原形': '動詞の、辞書にのっている形。-ar・-er・-ir で終わる（hablar・comer・vivir）',
  '語幹': '動詞の前の部分。hablar なら habl-。活用でつづりが変わる動詞もある',
  'アクセント記号': '母音の上の ´。その音を強く読む印（sé・cómelo）',
  '再帰動詞': 'se がつく動詞。「自分を〜する」（levantarse＝自分を起こす→起きる）',
  '接続法': '命令や「〜してほしい」などの文で使う、動詞の形。yo の形の最後の o を取って、-ar 動詞は e、-er・-ir 動詞は a をつける（hablo→hable・como→coma）。西検4級の範囲',
  '母音': 'a・e・i・o・u の音',
  '目上': '年上・立場が上の人。スペイン語では usted で話す'
};
