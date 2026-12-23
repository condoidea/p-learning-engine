/* =========================================================
 * ¡OJALÁ! — 問題バンク
 *
 *  レッスン（lessons.js）の drill や、ボス戦、読み返し、ラッシュ、西検チャレンジで出す問題。
 *  各問は、そのレッスンまでに習った形・使い分けだけで作ってある。
 *
 *  共通の項目
 *    id   'l1-01' のように（レッスン番号-通し番号）
 *    L    レッスン番号（数値）
 *    k    問題の種類（下）
 *    why  解説。日本語で短く。スペイン語は `…` でかこむ
 *
 *  文中の印：{…} 動詞の形（金色）
 *
 *  kind（k）
 *    pick   空所に入る形を選ぶ（試験の問1の形。3〜4択） { s（___ を1つ）, o, a（正解の番号）, ja }
 *    form   原形から接続法の形を作る                 { v（原形）, p（'yo' 'tú' 'él' 'nosotros' 'vosotros' 'ellos'）, o（3つ）, a }
 *    mood   どちらの封蝋か（青＝いつもの形／赤＝接続法） { s（___ を1つ）, v（入る動詞の原形）, full（入れた文）, a（0 青／1 赤）, ja }
 *    ng     入らないものを選ぶ（試験の問3の形）       { s（___ を1つ）, o（3つ）, a（入らない1つ）, fit（入る1つの番号）, ja }
 *    ja     意味を選ぶ                               { s, o（日本語3つ）, a }
 *    bug    まちがい探し                             { s（印なし）, a（まちがった1語）, ok（直した文）, ja }
 *    build  タイル並べ                               { s（スペース区切りの語がタイル。6語以内・印なし）, d（ダミータイル）, ja }
 *
 *  選択肢のダミーは「よくあるまちがい」（いつもの形〔直説法〕・人ちがい・-ar と -er の母音の取りちがえ・
 *  つづりの書きかえ忘れ・原形・未来や過去未来の形）。いつもの形が正しくなってしまう文は、まちがいにしない。
 *  例文はこのアプリのためのオリジナル。
 * ========================================================= */
window.OQ = window.OQ || {};

OQ.questions = [
  /* ================= L1 接続法とは・規則動詞（-ar は e、-er・-ir は a）・願望の que ================= */
  { id: 'l1-01', L: 1, k: 'pick', s: 'Quiero que ___ con Marco.', o: ['hablas', 'hables', 'hablar'], a: 1, ja: 'あなたにマルコと話してほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`hablo` の最後の o を e にかえて `hable`、tú は語尾 -s をつけて `{hables}`。' },
  { id: 'l1-02', L: 1, k: 'pick', s: 'Espero que Luz ___ bien.', o: ['descansa', 'descanse', 'descanses'], a: 1, ja: 'ルスがよく休めるといいな。', why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`descanso` の最後の o を e にかえて `descanse`。ルスは ella なので、このまま `{descanse}`。`descanses` は tú の形。' },
  { id: 'l1-03', L: 1, k: 'pick', s: 'Sé que tú ___ mucho.', o: ['trabajas', 'trabajes', 'trabaje'], a: 0, ja: '君がたくさん働いているのは知っている。', why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\ntú の直説法は `{trabajas}`。' },
  { id: 'l1-04', L: 1, k: 'form', v: 'hablar', p: 'tú', o: ['hablas', 'hables', 'hable'], a: 1, why: '-ar の動詞は、yo の形の最後の o を e にかえて作る。\n`hablo` から `hable` を作り、tú の語尾 -s をつけて `{hables}`。`hablas` は直説法。' },
  { id: 'l1-05', L: 1, k: 'form', v: 'trabajar', p: 'nosotros', o: ['trabajamos', 'trabajemos', 'trabajen'], a: 1, why: '-ar の動詞は、yo の形の最後の o を e にかえて作る。\nnosotros は語尾 -mos をつけて `{trabajemos}`。`trabajamos` は直説法。' },
  { id: 'l1-06', L: 1, k: 'form', v: 'escuchar', p: 'ellos', o: ['escuchan', 'escuchen', 'escuche'], a: 1, why: '-ar の動詞は、yo の形の最後の o を e にかえて作る。\nellos は語尾 -n をつけて `{escuchen}`。' },
  { id: 'l1-07', L: 1, k: 'form', v: 'cantar', p: 'vosotros', o: ['cantáis', 'cantéis', 'cantes'], a: 1, why: '-ar の動詞は、yo の形の最後の o を e にかえて作る。\nvosotros は語尾 -éis（e に ´）をつけて `{cantéis}`。`cantáis` は直説法。' },
  { id: 'l1-08', L: 1, k: 'form', v: 'llamar', p: 'yo', o: ['llamo', 'llame', 'llama'], a: 1, why: '-ar の動詞は、yo の形の最後の o を e にかえて作る。\nyo は `llamo` の最後の o を e にかえるだけで `{llame}`（él と同じ形）。`llamo` は直説法。' },
  { id: 'l1-09', L: 1, k: 'mood', s: 'Quiero que Marco ___ pronto.', v: 'regresar', full: 'Quiero que Marco {regrese} pronto.', a: 1, ja: 'マルコに早く帰ってきてほしい。', why: '🔴 `quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`regreso` の最後の o を e にかえて `{regrese}`。' },
  { id: 'l1-10', L: 1, k: 'mood', s: 'Sé que Marco ___ en el barco.', v: 'trabajar', full: 'Sé que Marco {trabaja} en el barco.', a: 0, ja: 'マルコが船で働いているのは知っている。', why: '🔵 `sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\nél の直説法は `{trabaja}`。' },
  { id: 'l1-11', L: 1, k: 'mood', s: 'Espero que me ___ pronto.', v: 'llamar', full: 'Espero que me {llames} pronto.', a: 1, ja: 'すぐに電話してくれるといいな。', why: '🔴 `espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`llamo` の最後の o を e にかえ、tú の語尾 -s をつけて `{llames}`。' },
  { id: 'l1-12', L: 1, k: 'ja', s: 'Espero que {descanses} bien.', o: ['よく休めるといいな。', 'よく休んでいるのを知っている。', 'よく休みなさい。'], a: 0, why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n文の意味は「よく休めるといいな」。' },
  { id: 'l1-13', L: 1, k: 'ja', s: 'Sé que {trabajas} mucho.', o: ['君がたくさん働いているのを知っている。', '君にたくさん働いてほしい。', '君がたくさん働けるといいな。'], a: 0, why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\n文の意味は「君がたくさん働いているのを知っている」。' },
  { id: 'l1-14', L: 1, k: 'bug', s: 'Quiero que hablas con Luz.', a: 'hablas', ok: 'Quiero que hables con Luz.', ja: 'ルスと話してほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`hablas` は直説法。`hablo` の最後の o を e にかえ、tú の語尾 -s をつけて `{hables}`。' },
  { id: 'l1-15', L: 1, k: 'bug', s: 'Sé que Marco regrese el lunes.', a: 'regrese', ok: 'Sé que Marco regresa el lunes.', ja: 'マルコが月曜に帰るのは知っている。', why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\n`regrese`（接続法）ではなく、él の直説法の `{regresa}`。' },
  { id: 'l1-16', L: 1, k: 'build', s: 'Quiero que bailes conmigo.', d: ['bailas'], ja: '私と踊ってほしい。' },
  { id: 'l1-17', L: 1, k: 'build', s: 'Espero que regreses pronto.', d: ['regresas'], ja: '早く帰ってくるといいな。' },
  { id: 'l1-18', L: 1, k: 'ng', s: '___ que me llames.', o: ['Quiero', 'Espero', 'Sé'], a: 2, fit: 0, ja: '電話してほしい。／電話してくれるといいな。', why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\n`sé que` のあとに、接続法の `llames` は使えない。願望の `quiero que`・`espero que` のあとなら使える。' },
  { id: 'l1-19', L: 1, k: 'pick', s: 'Mis padres quieren que yo ___ en el puerto.', o: ['trabajo', 'trabaje', 'trabajar'], a: 1, ja: '両親は、私に港で働いてほしいと思っている。', why: '`quieren que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\nyo の `trabajo` の最後の o を e にかえて `{trabaje}`。' },
  { id: 'l1-20', L: 1, k: 'pick', s: 'Espero que ustedes ___ la música.', o: ['escuchan', 'escuchen', 'escuche'], a: 1, ja: 'みなさんが音楽を聞いてくれるといいのですが。', why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`escucho` から `escuche` を作り、ustedes の語尾 -n をつけて `{escuchen}`。' },
  { id: 'l2-01', L: 1, k: 'pick', s: 'Quiero que ___ la carta.', o: ['lees', 'leas', 'lea'], a: 1, ja: '（君に）手紙を読んでほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\nleer は -er 動詞なので、`leo` の最後の o を a にかえて `lea`。tú は語尾 -s をつけて `{leas}`。' },
  { id: 'l2-05', L: 1, k: 'form', v: 'comer', p: 'tú', o: ['comes', 'comas', 'coma'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`como` から `coma` を作り、tú の語尾 -s をつけて `{comas}`。`comes` は直説法。' },
  { id: 'l2-06', L: 1, k: 'form', v: 'vivir', p: 'nosotros', o: ['vivimos', 'vivamos', 'viváis'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`vivo` から `viva` を作り、nosotros の語尾 -mos をつけて `{vivamos}`。`viváis` は vosotros の形。' },
  { id: 'l2-13', L: 1, k: 'mood', s: 'Sé que ___ en el campo.', v: 'vivir', full: 'Sé que {vives} en el campo.', a: 0, ja: '君がいなかに住んでいるのは知っている。', why: '🔵 `sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\ntú の直説法は `{vives}`。' },
  { id: 'l2-15', L: 1, k: 'ja', s: 'Quiero que me {escribas}.', o: ['（君に）手紙を書いてほしい。', '（私は）手紙を書きたい。', '君が手紙を書いているのを知っている。'], a: 0, why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n相手に書いてほしいときの言い方。自分が書きたいなら `Quiero escribir.` になる。' },
  { id: 'l2-19', L: 1, k: 'build', s: 'Quiero que comas más.', d: ['comes'], ja: 'もっと食べてほしい。' },
  { id: 'l2-20', L: 1, k: 'ng', s: '___ que me escribas.', o: ['Quiero', 'Sé', 'Espero'], a: 1, fit: 0, ja: '手紙を書いてほしい。／書いてくれるといいな。', why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\n`sé que` のあとに、接続法の `escribas` は使えない。願望の `quiero que`・`espero que` のあとなら使える。' },
  { id: 'l3-14', L: 1, k: 'mood', s: 'Sé que mi hermano ___ en Sevilla.', v: 'estar', full: 'Sé que mi hermano {está} en Sevilla.', a: 0, ja: '弟がセビリアにいるのは知っている。', why: '🔵 `sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\nél の直説法は `{está}`。' },
  { id: 'l4-19', L: 1, k: 'form', v: 'abrir', p: 'ellos', o: ['abren', 'abran', 'abráis'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`abro` から `abra` を作り、ellos の語尾 -n をつけて `{abran}`。' },
  { id: 'l6-18', L: 1, k: 'form', v: 'necesitar', p: 'nosotros', o: ['necesitamos', 'necesitemos', 'necesiten'], a: 1, why: '-ar の動詞は、yo の形の最後の o を e にかえて作る。\nnosotros は語尾 -mos をつけて `{necesitemos}`。`necesitamos` は直説法。' },

  /* ================= L2 yo の形から作る（tengo → tenga・puedo → pueda・busco → busque） ================= */
  { id: 'l2-03', L: 2, k: 'pick', s: 'Espero que mi madre ___ a la ciudad.', o: ['viene', 'venga', 'vengo'], a: 1, ja: '母が町に来てくれるといいな。', why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`vengo` の最後の o を a にかえて `{venga}`。`viene` は直説法。' },
  { id: 'l2-07', L: 2, k: 'form', v: 'tener', p: 'ellos', o: ['tienen', 'tengan', 'tengáis'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`tengo` から `tenga` を作り、ellos の語尾 -n をつけて `{tengan}`。' },
  { id: 'l2-08', L: 2, k: 'form', v: 'decir', p: 'tú', o: ['dices', 'digas', 'diga'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`digo` から `diga` を作り、tú の語尾 -s をつけて `{digas}`。' },
  { id: 'l2-09', L: 2, k: 'form', v: 'hacer', p: 'yo', o: ['hago', 'haga', 'hace'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`hago` から作って `{haga}`。yo は él と同じ形。' },
  { id: 'l2-10', L: 2, k: 'form', v: 'salir', p: 'vosotros', o: ['salís', 'salgáis', 'salgan'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`salgo` から `salga` を作り、vosotros の語尾 -áis をつけて `{salgáis}`。`salís` は直説法。' },
  { id: 'l2-11', L: 2, k: 'form', v: 'conocer', p: 'él', o: ['conoce', 'conozca', 'conozco'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`conozco` から作って `{conozca}`。él の形は、あとに何もつけない。' },
  { id: 'l2-17', L: 2, k: 'bug', s: 'Espero que mi hermano tiene trabajo.', a: 'tiene', ok: 'Espero que mi hermano tenga trabajo.', ja: '兄に仕事があるといいな。', why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`tiene` は直説法。`tengo` の最後の o を a にかえて `{tenga}`。' },
  { id: 'l2-21', L: 2, k: 'pick', s: 'Quiero que tú ___ la verdad.', o: ['dices', 'digas', 'diga', 'decir'], a: 1, ja: '君に本当のことを言ってほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`digo` から `diga` を作り、tú の語尾 -s をつけて `{digas}`。' },
  { id: 'l3-10', L: 2, k: 'form', v: 'buscar', p: 'tú', o: ['buscas', 'busques', 'busces'], a: 1, why: '-car の動詞は、e の前で c を qu に書きかえて k の音（ケ）を残す。\n`busco` から `busque` を作り、tú の語尾 -s をつけて `{busques}`。c のままだと「セ」の音になる。' },
  { id: 'l3-11', L: 2, k: 'form', v: 'llegar', p: 'él', o: ['llega', 'llegue', 'llege'], a: 1, why: '-gar の動詞は、e の前で g のあとに u を入れて g の音（ゲ）を残す。\n`llego` から作って `{llegue}`。' },
  { id: 'l3-17', L: 2, k: 'bug', s: 'Espero que llegas pronto.', a: 'llegas', ok: 'Espero que llegues pronto.', ja: '早く着くといいな。', why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`llegas` は直説法。`llego` の g のあとに u を入れて `llegue` を作り、tú の語尾 -s をつけて `{llegues}`。' },
  { id: 'l3-21', L: 2, k: 'pick', s: 'Quiero que el concierto ___ a las ocho.', o: ['empieza', 'empiece', 'empieze'], a: 1, ja: 'コンサートが8時に始まってほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`empiezo` から作る。e の前では z を c に書きかえて `{empiece}`。' },
  { id: 'l3-22', L: 2, k: 'form', v: 'poder', p: 'nosotros', o: ['podamos', 'puedamos', 'podemos'], a: 0, why: '母音が ue に変わるのは、強く読む音節だけ。nosotros は語尾を強く読むので、-er 動詞の poder は pod- のまま。\n接続法は `{podamos}`。`podemos` は直説法。' },
  { id: 'l5-17', L: 2, k: 'form', v: 'volver', p: 'tú', o: ['vuelves', 'vuelvas', 'volvas'], a: 1, why: '接続法の形は、原形ではなく yo の形から作る。\n`vuelvo` から `vuelva` を作り、tú の語尾 -s をつけて `{vuelvas}`。原形の volv- からは作らない。' },
  { id: 'l7-14', L: 2, k: 'bug', s: 'Esperamos que venís a la boda.', a: 'venís', ok: 'Esperamos que vengáis a la boda.', ja: 'みんなが結婚式に来てくれるといいな。', why: '`esperamos que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\n`venís` は直説法。`vengo` から `venga` を作り、vosotros の語尾 -áis をつけて `{vengáis}`。' },
  { id: 'l7-16', L: 2, k: 'form', v: 'traer', p: 'él', o: ['trae', 'traiga', 'traigo'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`traigo` から作って `{traiga}`。él・usted の形は、あとに何もつけない。' },
  { id: 'l7-17', L: 2, k: 'form', v: 'venir', p: 'vosotros', o: ['venís', 'vengáis', 'vengan'], a: 1, why: '-er・-ir の動詞は、yo の形の最後の o を a にかえて作る。\n`vengo` から `venga` を作り、vosotros の語尾 -áis をつけて `{vengáis}`。' },

  /* ================= L3 不規則な6つ・ojalá ================= */
  { id: 'l2-02', L: 3, k: 'pick', s: 'Ojalá ___ buen tiempo mañana.', o: ['hace', 'haga', 'hago'], a: 1, ja: '明日、いい天気だといいなあ。', why: '`ojalá` は「〜だといいなあ」という願い。あとに続くのはまだ実現していないことなので、接続法を使う。\n`hago` の最後の o を a にかえて `{haga}`（él の形）。`hace` は直説法。' },
  { id: 'l2-12', L: 3, k: 'mood', s: 'Ojalá ___ mi carta.', v: 'leer', full: 'Ojalá {lea} mi carta.', a: 1, ja: '（母が）私の手紙を読んでくれるといいなあ。', why: '🔴 `ojalá` は「〜だといいなあ」という願い。あとに続くのはまだ実現していないことなので、接続法を使う。\n`leo` の最後の o を a にかえて `{lea}`。' },
  { id: 'l2-14', L: 3, k: 'ja', s: 'Ojalá {venga} mi madre.', o: ['母が来てくれるといいなあ。', '母が来る。', '母が来たのを知っている。'], a: 0, why: '`ojalá` は「〜だといいなあ」という願い。あとに続くのはまだ実現していないことなので、接続法を使う。\n文の意味は「母が来てくれるといいなあ」。' },
  { id: 'l2-16', L: 3, k: 'bug', s: 'Ojalá vienes pronto.', a: 'vienes', ok: 'Ojalá vengas pronto.', ja: '早く来てくれるといいなあ。', why: '`ojalá` は「〜だといいなあ」という願い。あとに続くのはまだ実現していないことなので、接続法を使う。\n`vienes` は直説法。`vengo` の最後の o を a にかえ、tú の語尾 -s をつけて `{vengas}`。' },
  { id: 'l2-18', L: 3, k: 'build', s: 'Ojalá haga sol mañana.', d: ['hace'], ja: '明日、晴れるといいなあ。' },
  { id: 'l3-03', L: 3, k: 'pick', s: 'Espero que ___ feliz.', o: ['eres', 'seas', 'sea'], a: 1, ja: '君が幸せだといいな。', why: '`espero que` は「〜だといいな」という願い。que のあとはまだ実現していないことなので、接続法を使う。\nser は形を覚える動詞で、もとになるのは `sea`。tú は語尾 -s をつけて `{seas}`。' },
  { id: 'l3-04', L: 3, k: 'pick', s: 'Ojalá no ___ problemas.', o: ['hay', 'haya', 'hayan'], a: 1, ja: '問題がないといいなあ。', why: '`ojalá` は「〜だといいなあ」という願い。あとに続くのはまだ実現していないことなので、接続法を使う。\n`hay`（haber）の接続法は `{haya}`。数に関係なく haya。' },
  { id: 'l3-05', L: 3, k: 'pick', s: 'Quiero que ___ a la tienda conmigo.', o: ['vas', 'vayas', 'vaya'], a: 1, ja: '私といっしょに店に行ってほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\nir は形を覚える動詞で、もとになるのは `vaya`。tú は語尾 -s をつけて `{vayas}`。' },
  { id: 'l3-07', L: 3, k: 'form', v: 'ir', p: 'nosotros', o: ['vamos', 'vayamos', 'vayan'], a: 1, why: 'ir は形を覚える動詞で、接続法は `vaya` から作る。\nnosotros は語尾 -mos をつけて `{vayamos}`。`vamos` は直説法。' },
  { id: 'l3-08', L: 3, k: 'form', v: 'dar', p: 'yo', o: ['doy', 'dé', 'de'], a: 1, why: 'dar は形を覚える動詞で、yo の形は `{dé}`。\n´ は前置詞の `de`（〜の）と区別する印。' },
  { id: 'l3-09', L: 3, k: 'form', v: 'saber', p: 'ellos', o: ['saben', 'sepan', 'sepa'], a: 1, why: 'saber は形を覚える動詞で、接続法は `sepa` から作る。\nellos は語尾 -n をつけて `{sepan}`。' },
  { id: 'l3-12', L: 3, k: 'form', v: 'estar', p: 'ellos', o: ['están', 'estén', 'esten'], a: 1, why: 'estar は形を覚える動詞で、接続法は `esté`（´ がつく）から作る。\nellos は語尾 -n をつけて `{estén}`（´ を忘れない）。' },
  { id: 'l3-20', L: 3, k: 'pick', s: 'Ojalá ___ una carta de Félix.', o: ['llega', 'llegue', 'llege', 'llegará'], a: 1, ja: 'フェリクスから手紙が届くといいなあ。', why: '`ojalá` は「〜だといいなあ」という願い。あとに続くのはまだ実現していないことなので、接続法を使う。\n`llego` から作る。e の前では g のあとに u を入れて `{llegue}`。' },
  { id: 'l3-23', L: 3, k: 'form', v: 'dar', p: 'tú', o: ['des', 'dés', 'das'], a: 0, why: 'dar の接続法で ´ がつくのは `dé` だけ。\ntú は ´ なしで `{des}`。`das` は直説法。' },
  { id: 'l7-18', L: 3, k: 'pick', s: 'Quiero que vosotros ___ felices.', o: ['sois', 'seáis', 'sean'], a: 1, ja: '君たちに幸せになってほしい。', why: '`quiero que` は「〜してほしい」という願い。que のあとはまだ実現していないことなので、接続法を使う。\nser は形を覚える動詞で、もとになるのは `sea`。vosotros は語尾 -áis をつけて `{seáis}`。' },

  /* ================= L4 願望・依頼の que（pedir・decir の2通り）・主語が同じなら原形 ================= */
  { id: 'l2-04', L: 4, k: 'pick', s: 'Quiero ___ a mi madre.', o: ['ver', 'vea', 'veo'], a: 0, ja: '（私は）母に会いたい。', why: '願う人とする人が同じなので、que を使わず原形を置く。\n`Quiero {ver}` となる。que ＋ 接続法にすると「ほかの人に〜してほしい」という意味になる。' },
  { id: 'l2-22', L: 4, k: 'pick', s: 'Quiero ___ en Sevilla.', o: ['vivir', 'viva', 'vivo'], a: 0, ja: '（私は）セビリアに住みたい。', why: '願う人とする人が同じなので、que を使わず原形を置く。\n`Quiero {vivir}` となる。que ＋ 接続法にすると「ほかの人に〜してほしい」という意味になる。' },
  { id: 'l7-01', L: 4, k: 'pick', s: 'Dile a Luz que ___ mañana.', o: ['viene', 'venga', 'vengo'], a: 1, ja: 'ルスに「明日来て」と言って。', why: '`dile que` で「〜するように言って」と頼んでいる。que のあとはまだ実現していないことなので、接続法を使う。\n`vengo` の最後の o を a にかえて `{venga}`。' },
  { id: 'l7-02', L: 4, k: 'pick', s: 'Dile a Luz que Marco ___ mañana.', o: ['viene', 'venga', 'vengas'], a: 0, ja: 'マルコが明日来ると、ルスに伝えて。', why: '`dile que` は、ここでは「〜と伝えて」。que のあとを事実として伝えるので、直説法を使う。\nél の直説法は `{viene}`。' },
  { id: 'l7-03', L: 4, k: 'pick', s: 'Te pido que me ___.', o: ['ayudas', 'ayudes', 'ayude'], a: 1, ja: '（君に）手伝ってほしいとお願いする。', why: '`pedir que` は「〜するように頼む」。頼んだ内容はまだ実現していないので、いつも接続法を使う。\n`ayudo` の最後の o を e にかえ、tú の語尾 -s をつけて `{ayudes}`。' },
  { id: 'l7-04', L: 4, k: 'pick', s: 'Mi madre me dice que ___ temprano.', o: ['vuelvo', 'vuelva', 'vuelvas'], a: 1, ja: '母は私に、早く帰るように言う。', why: '`me dice que` は、ここでは「〜するように言う」という頼みごと。que のあとはまだ実現していないことなので、接続法を使う。\n帰るのは私（yo）なので、`vuelvo` の最後の o を a にかえて `{vuelva}`。' },
  { id: 'l7-05', L: 4, k: 'pick', s: 'Mi madre me dice que ___ bien.', o: ['está', 'esté', 'estés'], a: 0, ja: '母は、元気だと私に言う。', why: '`me dice que` は、ここでは「〜だと言う」。que のあとを事実として伝えるので、直説法を使う。\nél・ella の直説法は `{está}`。' },
  { id: 'l7-06', L: 4, k: 'pick', s: 'Les pido que ___ la puerta.', o: ['cierran', 'cierren', 'cierre'], a: 1, ja: 'みなさんにドアを閉めるようお願いします。', why: '`pedir que` は「〜するように頼む」。頼んだ内容はまだ実現していないので、いつも接続法を使う。\n`cierro` から `cierre` を作り、ustedes の語尾 -n をつけて `{cierren}`。' },
  { id: 'l7-07', L: 4, k: 'mood', s: 'Dile a Teo que ___ la carta mañana.', v: 'traer', full: 'Dile a Teo que {traiga} la carta mañana.', a: 1, ja: 'テオに、明日手紙を持ってくるよう言って。', why: '🔴 `dile que` で「〜するように言って」と頼んでいる。que のあとはまだ実現していないことなので、接続法を使う。\n`traigo` の最後の o を a にかえて `{traiga}`。' },
  { id: 'l7-08', L: 4, k: 'mood', s: 'Dile a Teo que la carta ___ en la mesa.', v: 'estar', full: 'Dile a Teo que la carta {está} en la mesa.', a: 0, ja: 'テオに、手紙はテーブルの上にあると伝えて。', why: '🔵 `dile que` は、ここでは「〜と伝えて」。que のあとを事実として伝えるので、直説法を使う。\nél・ella の直説法は `{está}`。' },
  { id: 'l7-09', L: 4, k: 'mood', s: 'Inés nos pide que ___ a las siete.', v: 'venir', full: 'Inés nos pide que {vengamos} a las siete.', a: 1, ja: 'イネスは私たちに、7時に来るよう頼む。', why: '🔴 `pedir que` は「〜するように頼む」。頼んだ内容はまだ実現していないので、いつも接続法を使う。\n`vengo` から `venga` を作り、nosotros の語尾 -mos をつけて `{vengamos}`。' },
  { id: 'l7-10', L: 4, k: 'ng', s: '___ que vengas.', o: ['Te pido', 'Te digo', 'Sé'], a: 2, fit: 0, ja: '来てほしいとお願いする。／来てと言う。', why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\n`sé que` のあとに、接続法の `vengas` は使えない。`te pido que`・`te digo que`（頼み）のあとなら使える。' },
  { id: 'l7-11', L: 4, k: 'ja', s: 'Dile que {venga}.', o: ['来るように（彼に）言って。', '（彼が）来ると伝えて。', '（彼は）来ると言った。'], a: 0, why: '`dile que` で「〜するように言って」と頼んでいる。que のあとはまだ実現していないことなので、接続法を使う。\n文の意味は「来るように（彼に）言って」。' },
  { id: 'l7-12', L: 4, k: 'ja', s: 'Dile que {viene}.', o: ['（彼が）来ると伝えて。', '来るように（彼に）言って。', '来ないでと伝えて。'], a: 0, why: '`dile que` は、ここでは「〜と伝えて」。que のあとを事実として伝えるので、直説法を使う。\n文の意味は「（彼が）来ると伝えて」。' },
  { id: 'l7-13', L: 4, k: 'bug', s: 'Te pido que me escribes.', a: 'escribes', ok: 'Te pido que me escribas.', ja: '手紙を書いてほしいとお願いする。', why: '`pedir que` は「〜するように頼む」。頼んだ内容はまだ実現していないので、いつも接続法を使う。\n`escribes` は直説法。`escribo` の最後の o を a にかえ、tú の語尾 -s をつけて `{escribas}`。' },
  { id: 'l7-15', L: 4, k: 'build', s: 'Dile que venga mañana.', d: ['viene'], ja: '明日来るように言って。' },
  { id: 'l7-20', L: 4, k: 'mood', s: 'Teo dice que Marco ___ en el puerto.', v: 'estar', full: 'Teo dice que Marco {está} en el puerto.', a: 0, ja: 'テオは、マルコが港にいると言っている。', why: '🔵 `dice que` は、ここでは「〜だと言っている」。que のあとを事実として伝えるので、直説法を使う。\nél の直説法は `{está}`。' },

  /* ================= L5 感情・疑い・必要の que ⇔ 事実・確信 ================= */
  { id: 'l3-01', L: 5, k: 'pick', s: 'Me alegro de que ___ bien.', o: ['estás', 'estés', 'estar'], a: 1, ja: '君が元気でうれしい。', why: '`me alegro de que` は「〜がうれしい」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\nestar は形を覚える動詞で、もとになるのは `esté`。tú は語尾 -s をつけて `{estés}`。' },
  { id: 'l3-02', L: 5, k: 'pick', s: 'Siento que tu hermano ___ enfermo.', o: ['está', 'esté', 'estés'], a: 1, ja: 'ご兄弟が病気で、お気の毒です。', why: '`siento que` は「〜が残念だ」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\nestar は形を覚える動詞。tu hermano は él なので `{esté}`。' },
  { id: 'l3-06', L: 5, k: 'pick', s: 'Me alegro de que ___ mi dirección.', o: ['sabes', 'sepas', 'sepa'], a: 1, ja: '君が私の住所を知っていてうれしい。', why: '`me alegro de que` は「〜がうれしい」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\nsaber は形を覚える動詞で、もとになるのは `sepa`。tú は語尾 -s をつけて `{sepas}`。' },
  { id: 'l3-13', L: 5, k: 'mood', s: 'Me alegro de que ___ aquí.', v: 'estar', full: 'Me alegro de que {estés} aquí.', a: 1, ja: '君がここにいてうれしい。', why: '🔴 `me alegro de que` は「〜がうれしい」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\nestar は形を覚える動詞で、もとになるのは `esté`。tú は語尾 -s をつけて `{estés}`。' },
  { id: 'l3-15', L: 5, k: 'ja', s: 'Siento que no {puedas} venir.', o: ['君が来られなくて残念だ。', '君が来られないのは知っている。', '君が来られるといいな。'], a: 0, why: '`siento que` は「〜が残念だ」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\n`puedo` から `pueda` を作り、tú の語尾 -s をつけて `{puedas}`。文の意味は「君が来られなくて残念だ」。' },
  { id: 'l3-16', L: 5, k: 'bug', s: 'Me alegro de que eres feliz.', a: 'eres', ok: 'Me alegro de que seas feliz.', ja: '君が幸せでうれしい。', why: '`me alegro de que` は「〜がうれしい」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\n`eres` は直説法。ser は形を覚える動詞で、もとになるのは `sea`。tú は語尾 -s をつけて `{seas}`。' },
  { id: 'l3-18', L: 5, k: 'build', s: 'Me alegro de que estés bien.', d: ['estás'], ja: '君が元気でうれしい。' },
  { id: 'l3-19', L: 5, k: 'ng', s: '___ que tengas trabajo.', o: ['Me alegro de', 'Espero', 'Sé'], a: 2, fit: 0, ja: '仕事があってうれしい。／仕事があるといいな。', why: '`sé que` は「〜と知っている」。que のあとを事実として述べているので、直説法を使う。\n`sé que` のあとに、接続法の `tengas` は使えない（直説法なら `tienes`）。' },
  { id: 'l4-01', L: 5, k: 'pick', s: 'No creo que Inés ___ hijos.', o: ['tiene', 'tenga', 'tendría', 'tengo'], a: 1, ja: 'イネスに子どもがいるとは思わない。', why: '`no creo que` は「〜とは思わない」。que のあとを事実だと認めていないので、接続法を使う。\n`tengo` の最後の o を a にかえて `{tenga}`。' },
  { id: 'l4-02', L: 5, k: 'pick', s: 'Creo que la harina ___ mañana.', o: ['llega', 'llegue', 'lleguen'], a: 0, ja: '小麦粉は明日届くと思う。', why: '`creo que` は「〜だと思う」。que のあとを、本当のこととして述べているので、直説法を使う。\nél・ella の直説法は `{llega}`。' },
  { id: 'l4-03', L: 5, k: 'pick', s: 'Es necesario que ustedes ___ la tienda.', o: ['abren', 'abran', 'abra'], a: 1, ja: 'みなさんが店を開けることが必要です。', why: '`es necesario que` は「〜することが必要だ」という判断。que のあとを事実として述べていないので、接続法を使う。\n`abro` から `abra` を作り、ustedes の語尾 -n をつけて `{abran}`。' },
  { id: 'l4-04', L: 5, k: 'pick', s: 'Dudo que Teo ___ hoy.', o: ['viene', 'venga', 'vendría', 'vengo'], a: 1, ja: 'テオが今日来るとは思えない。', why: '`dudo que` は「〜とは思えない」。que のあとを疑っているので、接続法を使う。\n`vengo` から作って `{venga}`。' },
  { id: 'l4-05', L: 5, k: 'pick', s: 'Es verdad que Inés ___ muy bien.', o: ['cocina', 'cocine', 'cocinen'], a: 0, ja: 'イネスが料理がとても上手なのは本当だ。', why: '`es verdad que` は「〜は本当だ」。que のあとを事実として述べているので、直説法を使う。\nél・ella の直説法は `{cocina}`。' },
  { id: 'l4-06', L: 5, k: 'pick', s: 'Es importante que los niños ___ bien.', o: ['duermen', 'duerman', 'duerma'], a: 1, ja: '子どもたちがよく眠ることが大事だ。', why: '`es importante que` は「〜することが大事だ」という判断。que のあとを事実として述べていないので、接続法を使う。\n`duermo` から `duerma` を作り、los niños（ellos）の語尾 -n をつけて `{duerman}`。' },
  { id: 'l4-07', L: 5, k: 'mood', s: 'No creo que ___ la verdad.', v: 'decir', full: 'No creo que {digas} la verdad.', a: 1, ja: '君が本当のことを言っているとは思わない。', why: '🔴 `no creo que` は「〜とは思わない」。que のあとを事実だと認めていないので、接続法を使う。\n`digo` の最後の o を a にかえ、tú の語尾 -s をつけて `{digas}`。' },
  { id: 'l4-08', L: 5, k: 'mood', s: 'Creo que Luz ___ razón.', v: 'tener', full: 'Creo que Luz {tiene} razón.', a: 0, ja: 'ルスの言うとおりだと思う。', why: '🔵 `creo que` は「〜だと思う」。que のあとを、本当のこととして述べているので、直説法を使う。\nél・ella の直説法は `{tiene}`。' },
  { id: 'l4-09', L: 5, k: 'mood', s: 'Es necesario que ___ más.', v: 'estudiar', full: 'Es necesario que {estudies} más.', a: 1, ja: '君はもっと勉強することが必要だ。', why: '🔴 `es necesario que` は「〜することが必要だ」という判断。que のあとを事実として述べていないので、接続法を使う。\n`estudio` の最後の o を e にかえ、tú の語尾 -s をつけて `{estudies}`。' },
  { id: 'l4-10', L: 5, k: 'mood', s: 'Es verdad que Marco ___ en el barco.', v: 'estar', full: 'Es verdad que Marco {está} en el barco.', a: 0, ja: 'マルコが船にいるのは本当だ。', why: '🔵 `es verdad que` は「〜は本当だ」。que のあとを事実として述べているので、直説法を使う。\nél の直説法は `{está}`。' },
  { id: 'l4-11', L: 5, k: 'ng', s: '___ que venga Félix.', o: ['Dudo', 'No creo', 'Creo'], a: 2, fit: 0, ja: 'フェリクスが来るとは思えない。', why: '`creo que` は「〜だと思う」。que のあとを、本当のこととして述べているので、直説法を使う。\n`creo que` のあとに、接続法の `venga` は使えない（直説法なら `viene`）。' },
  { id: 'l4-12', L: 5, k: 'ng', s: '___ que Marco está bien.', o: ['Sé', 'Creo', 'Es importante'], a: 2, fit: 0, ja: 'マルコが元気なのは知っている／元気だと思う。', why: '`es importante que` は「〜することが大事だ」という判断。que のあとを事実として述べていないので、接続法を使う。\n`es importante que` のあとに、直説法の `está` は使えない（接続法なら `esté`）。' },
  { id: 'l4-13', L: 5, k: 'ja', s: 'No creo que {llueva} mañana.', o: ['明日雨が降るとは思わない。', '明日は雨が降ると思う。', '明日雨が降るといいな。'], a: 0, why: '`no creo que` は「〜とは思わない」。que のあとを事実だと認めていないので、接続法を使う。\n文の意味は「明日雨が降るとは思わない」。動詞の形は `llueva`。' },
  { id: 'l4-14', L: 5, k: 'ja', s: 'Es necesario que {abras} la ventana.', o: ['君が窓を開けることが必要だ。', '窓が開いているのは本当だ。', '（私は）窓を開けたい。'], a: 0, why: '`es necesario que` は「〜することが必要だ」という判断。que のあとを事実として述べていないので、接続法を使う。\n文の意味は「君が窓を開けることが必要だ」。動詞の形は `abro` から作って `{abras}`。' },
  { id: 'l4-15', L: 5, k: 'bug', s: 'No creo que Teo tiene razón.', a: 'tiene', ok: 'No creo que Teo tenga razón.', ja: 'テオの言うとおりだとは思わない。', why: '`no creo que` は「〜とは思わない」。que のあとを事実だと認めていないので、接続法を使う。\n`tiene` は直説法。`tengo` の最後の o を a にかえて `{tenga}`。' },
  { id: 'l4-16', L: 5, k: 'bug', s: 'Creo que la harina llegue hoy.', a: 'llegue', ok: 'Creo que la harina llega hoy.', ja: '小麦粉は今日届くと思う。', why: '`creo que` は「〜だと思う」。que のあとを、本当のこととして述べているので、直説法を使う。\n`llegue`（接続法）ではなく、直説法の `{llega}`。' },
  { id: 'l4-17', L: 5, k: 'build', s: 'Es necesario que comas bien.', d: ['comes'], ja: '君はちゃんと食べることが必要だ。' },
  { id: 'l4-18', L: 5, k: 'build', s: 'No creo que venga hoy.', d: ['viene'], ja: '（彼が）今日来るとは思わない。' },
  { id: 'l4-20', L: 5, k: 'pick', s: 'Es importante que usted ___ a tiempo.', o: ['llega', 'llegue', 'llegues'], a: 1, ja: 'あなたが時間どおりに着くことが大事です。', why: '`es importante que` は「〜することが大事だ」という判断。que のあとを事実として述べていないので、接続法を使う。\n`llego` から作る。e の前では g のあとに u を入れて `llegue`。usted は él と同じ `{llegue}`。' },
  { id: 'l4-21', L: 5, k: 'pick', s: 'Es posible que la harina ___ tarde.', o: ['llega', 'llegue', 'llegues'], a: 1, ja: '小麦粉は遅れて届くかもしれない。', why: '`es posible que` は「〜かもしれない」。本当かどうか分からないので、接続法を使う。\n`llego` から作って `{llegue}`（g のあとに u）。主語は la harina（él の形）。' },
  { id: 'l4-22', L: 5, k: 'pick', s: 'Quizá ___ mañana.', o: ['llover', 'llueva', 'lloviendo'], a: 1, ja: '明日は雨かもしれない。', why: '`quizá` は「たぶん・〜かもしれない」。本当かどうか分からないので、接続法を使う。\n`llover`（雨が降る）には、ふつう yo の形がないので、`llueve` の最後の e を a にかえて `{llueva}`。`llover` は原形、`lloviendo` は「降っている」の形。かなり確かなときは直説法 `llueve` も使う。' },
  { id: 'l4-23', L: 5, k: 'pick', s: 'Tal vez ___ hoy el barco.', o: ['venir', 'venga', 'vengas'], a: 1, ja: 'たぶん今日、船が来る。', why: '`tal vez` は「たぶん・〜かもしれない」。本当かどうか分からないので、接続法を使う。\n主語は el barco（él の形）なので `{venga}`。`venir` は原形、`vengas` は tú の形。かなり確かなときは直説法 `viene` も使う。' },
  { id: 'l7-21', L: 5, k: 'mood', s: 'Me alegro de que ___ a la boda.', v: 'venir', full: 'Me alegro de que {vengáis} a la boda.', a: 1, ja: '（君たちが）結婚式に来てくれてうれしい。', why: '🔴 `me alegro de que` は「〜がうれしい」という感情を述べる。que のあとは、事実でも気持ちの理由として出しているので、接続法を使う。\n`vengo` から `venga` を作り、vosotros の語尾 -áis をつけて `{vengáis}`。' },

  /* ================= L6 人を説明する que（関係節） ================= */
  { id: 'l6-01', L: 6, k: 'pick', s: 'Busco una persona que ___ inglés.', o: ['hablar', 'hable', 'hablo'], a: 1, ja: '英語を話す人をさがしている。', why: 'さがしている人を説明する文。まだ見つかっていない人のことなので、接続法を使う。\n`hablo` の最後の o を e にかえて `{hable}`。' },
  { id: 'l6-02', L: 6, k: 'pick', s: 'Tengo una amiga que ___ en Madrid.', o: ['vive', 'viva', 'vivas'], a: 0, ja: 'マドリードに住んでいる友だちがいる。', why: '実際にいる人を説明する文。事実として述べているので、直説法を使う。\nél・ella の直説法は `{vive}`。' },
  { id: 'l6-03', L: 6, k: 'pick', s: 'No hay nadie que ___ tocar el piano.', o: ['sabe', 'sepa', 'sé'], a: 1, ja: 'ピアノがひける人はだれもいない。', why: '`no hay nadie que` は「〜する人はだれもいない」。いない人のことは事実として述べられないので、接続法を使う。\nsaber は形を覚える動詞なので、`{sepa}` とそのまま覚える。' },
  { id: 'l6-04', L: 6, k: 'pick', s: '¿Hay alguien que ___ un lápiz?', o: ['tener', 'tenga', 'tengo'], a: 1, ja: '鉛筆を持っている人はいますか？', why: '「〜する人はいますか」と聞く文。いるかどうか分からない人のことなので、接続法を使う。\n`tengo` の最後の o を a にかえて `{tenga}`。' },
  { id: 'l6-05', L: 6, k: 'pick', s: 'Queremos una casa que ___ cerca del mar.', o: ['estar', 'esté', 'estés'], a: 1, ja: '海の近くにある家がほしい。', why: 'さがしている物を説明する文。まだ見つかっていない物のことなので、接続法を使う。\nestar は形を覚える動詞なので、`{esté}` とそのまま覚える。' },
  { id: 'l6-06', L: 6, k: 'pick', s: 'Vivo en una casa que ___ cerca del mar.', o: ['está', 'esté', 'estén'], a: 0, ja: '海の近くにある家に住んでいる。', why: '実際にある物を説明する文。事実として述べているので、直説法を使う。\nél の直説法は `{está}`。' },
  { id: 'l6-07', L: 6, k: 'mood', s: 'Necesito un libro que ___ fácil.', v: 'ser', full: 'Necesito un libro que {sea} fácil.', a: 1, ja: 'やさしい本が必要だ。', why: '🔴 さがしている物を説明する文。まだ見つかっていない物のことなので、接続法を使う。\nser は形を覚える動詞なので、`{sea}` とそのまま覚える。' },
  { id: 'l6-08', L: 6, k: 'mood', s: 'Conozco a un chico que ___ cocinar.', v: 'saber', full: 'Conozco a un chico que {sabe} cocinar.', a: 0, ja: '料理ができる男の子を知っている。', why: '🔵 実際にいる人を説明する文。事実として述べているので、直説法を使う。\nél の直説法は `{sabe}`。' },
  { id: 'l6-09', L: 6, k: 'mood', s: 'No hay nadie que ___ la verdad.', v: 'saber', full: 'No hay nadie que {sepa} la verdad.', a: 1, ja: '本当のことを知っている人はだれもいない。', why: '🔴 `no hay nadie que` は「〜する人はだれもいない」。いない人のことは事実として述べられないので、接続法を使う。\nsaber は形を覚える動詞なので、`{sepa}` とそのまま覚える。' },
  { id: 'l6-10', L: 6, k: 'ng', s: 'Tengo un amigo que ___ japonés.', o: ['habla', 'hablaba', 'hable'], a: 2, fit: 0, ja: '日本語を話す友だちがいる。', why: '実際にいる人を説明する文。事実として述べているので、直説法を使う。\n`habla`（いま）・`hablaba`（昔）は直説法なので入る。接続法の `hable` は入らない。' },
  { id: 'l6-11', L: 6, k: 'ng', s: '___ una persona que sepa cocinar.', o: ['Buscamos', 'Necesitamos', 'Tenemos'], a: 2, fit: 0, ja: '料理ができる人をさがしている／必要だ。', why: '`tenemos` は「（そういう人が）いる」。実際にいる人を説明するので、直説法の `sabe` を使う。\n`tenemos` のあとに、接続法の `sepa` は使えない。`buscamos`・`necesitamos` のあとなら使える。' },
  { id: 'l6-12', L: 6, k: 'ja', s: 'Busco un trabajo que {sea} interesante.', o: ['おもしろい仕事をさがしている。', 'おもしろい仕事をしている。', 'その仕事はおもしろい。'], a: 0, why: 'さがしている物を説明する文。まだ見つかっていない物のことなので、接続法を使う。\n文の意味は「おもしろい仕事をさがしている」。' },
  { id: 'l6-13', L: 6, k: 'ja', s: 'No hay nadie que me {ayude}.', o: ['手伝ってくれる人はだれもいない。', 'だれかが手伝ってくれる。', '手伝ってくれる人がいる。'], a: 0, why: '`no hay nadie que` は「〜する人はだれもいない」。いない人のことは事実として述べられないので、接続法を使う。\n文の意味は「手伝ってくれる人はだれもいない」。' },
  { id: 'l6-14', L: 6, k: 'bug', s: 'Busco un amigo que sabe cocinar.', a: 'sabe', ok: 'Busco un amigo que sepa cocinar.', ja: '料理ができる友だちをさがしている。', why: 'さがしている人を説明する文。いるかどうか分からない人のことなので、接続法を使う。\n`sabe` は直説法。saber は形を覚える動詞なので、`{sepa}` とそのまま覚える。' },
  { id: 'l6-15', L: 6, k: 'bug', s: 'Tengo un amigo que hable inglés.', a: 'hable', ok: 'Tengo un amigo que habla inglés.', ja: '英語を話す友だちがいる。', why: '実際にいる人を説明する文。事実として述べているので、直説法を使う。\n`hable`（接続法）ではなく、直説法の `{habla}`。' },
  { id: 'l6-16', L: 6, k: 'build', s: 'No hay nadie que cante.', d: ['canta'], ja: '歌う人はだれもいない。' },
  { id: 'l6-17', L: 6, k: 'build', s: 'Busco una casa que sea grande.', d: ['es'], ja: '大きい家をさがしている。' },
  { id: 'l6-19', L: 6, k: 'pick', s: 'No conozco a nadie que ___ en el puerto.', o: ['trabaja', 'trabaje', 'trabajes'], a: 1, ja: '港で働いている人を、だれも知らない。', why: '`no conozco a nadie que` は「〜する人をだれも知らない」。そういう人は見つかっていないので、接続法を使う。\n`trabajo` の最後の o を e にかえて `{trabaje}`。' },
  { id: 'l6-20', L: 6, k: 'pick', s: 'Aquí hay un chico que ___ leer.', o: ['sabe', 'sepa', 'sepas'], a: 0, ja: 'ここに字が読める男の子がいる。', why: '実際にいる人を説明する文。事実として述べているので、直説法を使う。\nél の直説法は `{sabe}`。' },

  /* ================= L7 時・目的（cuando・antes de que・para que） ================= */
  { id: 'l5-01', L: 7, k: 'pick', s: 'Mañana, cuando ___ a casa, te llamo.', o: ['llego', 'llegue', 'llegaré'], a: 1, ja: '明日、家に着いたら電話するね。', why: 'これから起きることを「〜したら」と言う文。まだ実現していないので、`cuando` のあとは接続法を使う。\n`llego` から作って `{llegue}`（g のあとに u）。cuando のあとに未来形 `llegaré` は使わない。' },
  { id: 'l5-02', L: 7, k: 'pick', s: 'Siempre, cuando ___ de trabajar, miro el mar.', o: ['termino', 'termine', 'terminar'], a: 0, ja: 'いつも、仕事が終わると海を見る。', why: 'いつものことを「〜すると」と述べる文。実際に起きている事実なので、`cuando` のあとは直説法を使う。\nyo の直説法は `{termino}`。' },
  { id: 'l5-03', L: 7, k: 'pick', s: 'Te escribo para que no ___ triste.', o: ['estás', 'estés', 'estar'], a: 1, ja: '君が悲しくならないように、手紙を書く。', why: '`para que` は「〜するように」という目的。目的はまだ実現していないことなので、いつも接続法を使う。\nestar は形を覚える動詞で、もとになるのは `esté`。tú は語尾 -s をつけて `{estés}`。' },
  { id: 'l5-04', L: 7, k: 'pick', s: 'Vamos a casa antes de que ___ a llover.', o: ['empieza', 'empiece', 'empezar'], a: 1, ja: '雨が降りだす前に家に帰ろう。', why: '`antes de que` は「〜する前に」。その時点ではまだ起きていないことなので、いつも接続法を使う。\n`empiezo` から作る。e の前では z を c に書きかえて `{empiece}`。' },
  { id: 'l5-05', L: 7, k: 'pick', s: 'Cuando ___ mayor, quiero ser médico.', o: ['soy', 'sea', 'seré'], a: 1, ja: '大きくなったら、医者になりたい。', why: 'これから起きることを「〜したら」と言う文。まだ実現していないので、`cuando` のあとは接続法を使う。\nser は形を覚える動詞なので、`{sea}` とそのまま覚える。' },
  { id: 'l5-06', L: 7, k: 'pick', s: 'Ayer, cuando ___ al puerto, vi a Marco.', o: ['llegué', 'llegue', 'llego'], a: 0, ja: '昨日港に着いたとき、マルコに会った。', why: '昨日、実際に起きたことを述べる文。事実なので、`cuando` のあとは直説法を使う。\nyo の過去の形は `{llegué}`。' },
  { id: 'l5-07', L: 7, k: 'mood', s: 'Cuando ___ dinero, voy a comprar un barco.', v: 'tener', full: 'Cuando {tenga} dinero, voy a comprar un barco.', a: 1, ja: 'お金ができたら、船を買うつもりだ。', why: '🔴 これから起きることを「〜したら」と言う文。まだ実現していないので、`cuando` のあとは接続法を使う。\n`tengo` の最後の o を a にかえて `{tenga}`。' },
  { id: 'l5-08', L: 7, k: 'mood', s: 'Cuando ___ frío, cierro la ventana.', v: 'hacer', full: 'Cuando {hace} frío, cierro la ventana.', a: 0, ja: '寒いと（いつも）窓を閉める。', why: '🔵 いつものことを「〜すると」と述べる文。実際に起きている事実なので、`cuando` のあとは直説法を使う。\nél の直説法は `{hace}`。' },
  { id: 'l5-09', L: 7, k: 'mood', s: 'Hablo alto para que todos me ___.', v: 'oír', full: 'Hablo alto para que todos me {oigan}.', a: 1, ja: 'みんなに聞こえるように、大きな声で話す。', why: '🔴 `para que` は「〜するように」という目的。目的はまだ実現していないことなので、いつも接続法を使う。\n`oigo` の最後の o を a にかえ、ellos の語尾 -n をつけて `{oigan}`。' },
  { id: 'l5-10', L: 7, k: 'ng', s: 'Te llamo ___ llegues.', o: ['cuando', 'antes de que', 'porque'], a: 2, fit: 0, ja: '君が着いたら／着く前に、電話する。', why: '`porque`（なぜなら）は理由を事実として述べるので、直説法を使う。\n`porque` のあとに、接続法の `llegues` は使えない。`cuando`・`antes de que` のあとなら使える。' },
  { id: 'l5-11', L: 7, k: 'ja', s: 'Cuando {vuelvas}, vamos a bailar.', o: ['君が帰ってきたら、踊ろう。', '君が帰ってくると、いつも踊る。', '君が帰ってきたとき、踊った。'], a: 0, why: 'これから起きることを「〜したら」と言う文。まだ実現していないので、`cuando` のあとは接続法を使う。\n文の意味は「君が帰ってきたら、踊ろう」。' },
  { id: 'l5-12', L: 7, k: 'ja', s: 'Te escribo para que me {recuerdes}.', o: ['私を覚えていてくれるように、手紙を書く。', '私を覚えているから、手紙を書く。', '私を覚えていたら、手紙を書いて。'], a: 0, why: '`para que` は「〜するように」という目的。目的はまだ実現していないことなので、いつも接続法を使う。\n文の意味は「私を覚えていてくれるように、手紙を書く」。' },
  { id: 'l5-13', L: 7, k: 'bug', s: 'Mañana, cuando vuelves, vamos a la playa.', a: 'vuelves', ok: 'Mañana, cuando vuelvas, vamos a la playa.', ja: '明日、君が帰ってきたら、海に行こう。', why: 'これから起きることを「〜したら」と言う文。まだ実現していないので、`cuando` のあとは接続法を使う。\n`vuelves` は直説法。`vuelvo` の最後の o を a にかえ、tú の語尾 -s をつけて `{vuelvas}`。' },
  { id: 'l5-14', L: 7, k: 'bug', s: 'Te escribo para que no estás triste.', a: 'estás', ok: 'Te escribo para que no estés triste.', ja: '悲しくならないように、手紙を書くね。', why: '`para que` は「〜するように」という目的。目的はまだ実現していないことなので、いつも接続法を使う。\n`estás` は直説法。estar は形を覚える動詞で、`esté`、tú は `{estés}`。' },
  { id: 'l5-15', L: 7, k: 'build', s: 'Te llamo cuando llegues.', d: ['llegas'], ja: '君が着いたら電話するね。' },
  { id: 'l5-16', L: 7, k: 'build', s: 'Hablo para que me escuches.', d: ['escuchas'], ja: '君が聞いてくれるように話す。' },
  { id: 'l5-18', L: 7, k: 'pick', s: 'Vamos a comer antes de que ___ los niños.', o: ['salen', 'salgan', 'salgamos'], a: 1, ja: '子どもたちが出かける前に、食べよう。', why: '`antes de que` は「〜する前に」。その時点ではまだ起きていないことなので、いつも接続法を使う。\n`salgo` から `salga` を作り、los niños（ellos）の語尾 -n をつけて `{salgan}`。' },
  { id: 'l5-19', L: 7, k: 'pick', s: 'Cuando Marco ___, vamos a hacer una fiesta.', o: ['vuelve', 'vuelva', 'vuelvas', 'volverá'], a: 1, ja: 'マルコが帰ってきたら、パーティーをしよう。', why: 'これから起きることを「〜したら」と言う文。まだ実現していないので、`cuando` のあとは接続法を使う。\n`vuelvo` から作ると `vuelva`。Marco は él なので、このまま `{vuelva}`。' },
  { id: 'l5-20', L: 7, k: 'mood', s: 'Antes de que ___ el sol, salimos.', v: 'salir', full: 'Antes de que {salga} el sol, salimos.', a: 1, ja: '日がのぼる前に、出発する。', why: '🔴 `antes de que` は「〜する前に」。その時点ではまだ起きていないことなので、いつも接続法を使う。\n`salgo` の最後の o を a にかえて `{salga}`。' },
  { id: 'l7-19', L: 7, k: 'pick', s: 'Señora, ___ usted, por favor.', o: ['pasa', 'pase', 'pasas'], a: 1, ja: 'どうぞ、お入りください。', why: 'usted に「〜してください」と言うときは、接続法と同じ形を使う。\n`paso` の最後の o を e にかえて `{pase}`。' }
];
