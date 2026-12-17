# ¡TRACA! 第16〜30課｜教材原稿

[学習項目](../../../docs/apps/eco-学習項目.md) · [アプリ仕様](../../../docs/apps/traca.md) · [Issue #11](https://github.com/condoidea/p-learning-engine/issues/11)

『新・スペイン語レッスン 初級』の文型75項目と例文78項目をすべて必修に収録。会話・練習トラックは対象外。各課の冒頭にあるスペイン語の見本も導入に使う。問答は例文の一部なので応答まで収録する。

## 組み込み・音声制作を担当する Claude へ

1. [教材表](sentences.tsv) を正本とする。各課3セット、各セット必修5件と確認5件。全450件に西語と和訳がある。[セット表](sets.tsv) の必修ID順で導入し、前半と同じく最初の2件を見本、残りを練習例とする。確認文はディクテーションで5件から3件を選ぶ。必修の復習件数に加えない。
2. **原音を先に切り出す。** [book.tsv](book.tsv) の file はリポジトリ直下の `eco/素材（適切な場所に移したり不要になったものは消す）/` 内のファイル名。時刻は先頭からのミリ秒、終了位置を含めない。ECO列はこの原稿内の原音ID。既存の clips.js には依存しない。出力は `traca/audio/<id>.mp3`。先頭のゼロを保持する。通常の必修179件に加え、16intro〜30intro は各課冒頭の別録音。初回導入で再生し、重複出題・進捗加算はしない。
3. [原音台帳](sources.tsv) の M は文型、E は例文、数字は教材の読み上げ番号。a・b は問答の分割位置。H は各課の見本。複数の原音IDが同じ教材IDを持つ場合は前後の声を一続きで使う。発話間に十分な間がない問答は元から一つの区間。長い問答は台帳の境界で表示を分けても両方を残す。問答の片方だけが出る場合は、直前の質問を補足表示できるようにする。
4. 時刻は波形の無音区間とスペイン語ASRで設定。全文の人手試聴、書籍本文との照合は未実施。ASR列は機械認識の生データ。教材の文面は西語列を使う。切り出し後は全件を試聴し、番号・日本語・隣の声の混入、語頭と語尾の欠落を点検する。「重点試聴」14区間を先に照合。特に20E5の haciendo、24M3の llegue(s)、29M2の No hable en japonés / No hablen japonés は要確認。表記や区間に疑義があれば原音を保持し、書籍で確認する。TTSで置き換えない。
5. **新規生成は [tts.tsv](tts.tsv) の271件だけ。** ヘッダーなし、IDと本文の2列。第2列だけを読み上げる。必修補充46件と確認225件。スペインの標準的なスペイン語、自然な会話速度。疑問・感嘆と平叙を区別し、直接話法も引用符や話者ラベルを読まない。句点ごとに分割せずID単位で納品。前半の [音声制作手順](../L01-14/CLAUDE-TTS.md) に準じて試聴とASRを行う。生成済みファイルの有無も確認する。
6. 前半JSONを参考に POINTS・SENT・QS・PAIRS、build・pre と誤答理由を実装する。教材表はカード生成前の原稿。移動可能な句は訳からの出題で固定し、別の自然な語順や関係詞、-ra/-se、地域差を誤答にしない。原音が決め手になる対比は聞き取りで扱う。長い文は意味のまとまりでカード化する。[連続再生指定](pairs.tsv) は左から順に連続再生。3件以上は一組として保つ。学習履歴を維持し、音声が揃った課を動作確認してから登録する。

## 数え方

文型・例文の番号は合計153。問答を発話境界で分けた原音台帳では201区間。短い問答22組を一続きで扱うため、アプリの必修原音は179件になる。導入15区間は別枠。補充は原音にない対比や目次項目に割り当てた。用法①〜④の正式な小分類は書籍本文で未照合。

| 課 | 原音区間（導入除外） | 必修原音 | 必修補充 | 確認 |
|---:|---:|---:|---:|---:|
| 16 | 11 | 11 | 4 | 15 |
| 17 | 15 | 14 | 1 | 15 |
| 18 | 15 | 13 | 2 | 15 |
| 19 | 13 | 12 | 3 | 15 |
| 20 | 16 | 13 | 2 | 15 |
| 21 | 15 | 13 | 2 | 15 |
| 22 | 11 | 10 | 5 | 15 |
| 23 | 13 | 13 | 2 | 15 |
| 24 | 10 | 10 | 5 | 15 |
| 25 | 12 | 10 | 5 | 15 |
| 26 | 15 | 12 | 3 | 15 |
| 27 | 16 | 14 | 1 | 15 |
| 28 | 12 | 11 | 4 | 15 |
| 29 | 14 | 11 | 4 | 15 |
| 30 | 13 | 12 | 3 | 15 |
| 合計 | 201 | 179 | 46 | 225 |

以下の b は原音、t は新規音声。各課内の番号は教材の並び順。台帳は同じIDで照合できる。

## L16（p.194）過去分詞・現在完了・ser＋過去分詞

導入　He estado en España dos veces.

### A　開館時間と午後の活動

abierto・sentada は状態を示し、主語に一致する。han hecho の分詞は変わらない。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 16b01 | 必修 | El museo está abierto desde las nueve de la mañana hasta las siete de la tarde. | 博物館は朝9時から夕方7時まで開いている。 |
| 16b02 | 必修 | ¿Dónde está sentada Carmen? | カルメンはどこに座っていますか？ |
| 16b03 | 必修 | Está sentada en la primera fila. | 彼女は一番前の列に座っている。 |
| 16b04 | 必修 | ¿Qué han hecho ellos esta tarde? | 彼らは今日の午後何をしたの？ |
| 16b05 | 必修 | Han jugado al fútbol. | 彼らはサッカーをしたよ。 |
| 16t06 | 確認 | Todavía no he puesto la mesa. | まだ食卓の準備をしていない。 |
| 16t07 | 確認 | ¿Quién ha roto el vaso? | 誰がコップを割ったの？ |
| 16t08 | 確認 | Las dos chicas están sentadas junto a la ventana. | 女の子が2人、窓のそばに座っている。 |
| 16t09 | 確認 | No hemos dicho nada. | 私たちは何も言っていない。 |
| 16t10 | 確認 | ¿Habéis abierto las ventanas? | 君たちは窓を開けた？ |

### B　旅行経験と雨

経験と今につながる期間、終わった先週を聞き比べる。地域による違いもある。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 16b11 | 必修 | He estado en España dos veces. | スペインに2回行ったことがある。 |
| 16b12 | 必修 | ¿Usted ha estado en Panamá? | パナマに行ったことがありますか？ |
| 16b13 | 必修 | No, no he estado nunca. | いいえ、一度も行ったことがありません。 |
| 16b14 | 必修 | Esta semana ha llovido mucho. | 今週は雨がたくさん降った。 |
| 16t15 | 必修 | La semana pasada llovió mucho. | 先週は雨がたくさん降った。 |
| 16t16 | 確認 | ¿Has visto alguna vez la nieve? | 雪を見たことがある？ |
| 16t17 | 確認 | Esta semana he ido al cine dos veces. | 今週は映画館に2回行った。 |
| 16t18 | 確認 | La semana pasada fui al teatro. | 先週は劇場に行った。 |
| 16t19 | 確認 | Mi hijo nunca ha viajado en avión. | 息子は一度も飛行機に乗ったことがない。 |
| 16t20 | 確認 | ¿Ya habéis desayunado? | 君たちはもう朝食を済ませた？ |

### C　ドアと絵画

ser は受身、estar は結果の状態。por の後は行為者。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 16t21 | 必修 | Ana abrió la puerta. | アナがドアを開けた。 |
| 16t22 | 必修 | La puerta fue abierta por Ana. | ドアはアナによって開けられた。 |
| 16t23 | 必修 | La puerta está abierta. | ドアは開いている。 |
| 16b24 | 必修 | El Guernica fue pintado por Picasso. | 『ゲルニカ』はピカソによって描かれた。 |
| 16b25 | 必修 | La ley de divorcio fue aprobada por el Congreso. | 離婚法は議会で可決された。 |
| 16t26 | 確認 | Las entradas fueron vendidas en una hora. | チケットは1時間で売れた。 |
| 16t27 | 確認 | Un médico escribió este libro. | ある医師がこの本を書いた。 |
| 16t28 | 確認 | Esta canción fue escrita por mi abuela. | この歌は祖母が書いたものだ。 |
| 16t29 | 確認 | Los museos están cerrados hoy. | 今日は博物館がどこも閉まっている。 |
| 16t30 | 確認 | Los dos puentes fueron construidos en mayo. | 2本の橋は5月に建設された。 |

## L17（p.206）過去完了・関係代名詞que

導入　Cuando llegué al estadio, ya había empezado el partido.

### A　試合と目覚め

スタジアムに着いたときを基準に、試合が始まったのはいつか。ya の有無だけで決めない。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 17b01 | 必修 | Cuando llegué al estadio, ya había empezado el partido. | 私がスタジアムに着いたとき、試合はもう始まっていた。 |
| 17b02 | 必修 | Hemingway no había visto una playa tan hermosa hasta entonces. | ヘミングウェイはそれまでそんなに美しい浜辺を見たことがなかった。 |
| 17b03 | 必修 | ¿Ya se había despertado Jorge cuando lo llamaste? | 君が電話したときホルヘはもう目を覚ましていた？ |
| 17b04 | 必修 | Sí, ya se había despertado. | うん、もう目を覚ましていたよ。 |
| 17b05 | 必修 | ¿Habías estudiado español antes de venir a México? Sí, ya lo había estudiado. | メキシコに来る前にスペイン語を勉強したことがあった？　うん、すでに勉強していたよ。 |
| 17t06 | 確認 | Cuando empezó la clase, todavía no había desayunado. | 授業が始まったとき、私はまだ朝食を食べていなかった。 |
| 17t07 | 確認 | Cuando entramos, la película ya había empezado. | 私たちが入ったとき、映画はもう始まっていた。 |
| 17t08 | 確認 | Cuando nos sentamos, empezó la película. | 私たちが座ると映画が始まった。 |
| 17t09 | 確認 | ¿Habías estado en París antes de ese viaje? | その旅行の前にパリへ行ったことがあった？ |
| 17t10 | 確認 | No teníamos hambre porque ya habíamos comido. | 私たちはもう食べていたので、おなかがすいていなかった。 |

### B　車と人の紹介

que が節内で主語か目的語かを確認する。García の後はコンマで補足する。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 17b11 | 必修 | Este es el coche que compré el mes pasado. | これが先月買った車だ。 |
| 17b12 | 必修 | ¿Conoce usted al señor que está allí? | あそこにいる男性をご存じですか？ |
| 17b13 | 必修 | No, no lo conozco. | いいえ、知りません。 |
| 17b14 | 必修 | La señora García, que es de Monterrey, trabaja en la Ciudad de México. | モンテレイ出身のガルシアさんはメキシコ市で働いている。 |
| 17t15 | 必修 | El coche que compré el mes pasado es azul. | 先月買った車は青い。 |
| 17t16 | 確認 | La foto que buscas está en mi móvil. | 君が探している写真は私のスマホに入っている。 |
| 17t17 | 確認 | El autobús que va al centro pasa por aquí. | 中心街へ行くバスはここを通る。 |
| 17t18 | 確認 | Las flores que compramos son para ti. | 私たちが買った花は君へのプレゼントだ。 |
| 17t19 | 確認 | Los vecinos que viven arriba tienen un perro. | 上の階の住人は犬を飼っている。 |
| 17t20 | 確認 | ¿Te gusta la canción que estoy escuchando? | 今私が聴いている曲は好き？ |

### C　映画と生家

hablar de、nacer en に戻す。物や場所では de que、en que のように冠詞がない形もある。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 17b21 | 必修 | Esta tarde ponen la película de que nos hablaba el profesor Moreno. | 今日の午後、モレノ先生が話していた映画が上映される。 |
| 17b22 | 必修 | ¿Dónde se vende el diccionario de que habló el profesor Moreno? | モレノ先生が話題にした辞書はどこで売っていますか？ |
| 17b23 | 必修 | Se vende en la librería de la universidad. | 大学の書店で売っています。 |
| 17b24 | 必修 | ¿Dónde está la casa en que nació el poeta? | その詩人が生まれた家はどこにありますか？ |
| 17b25 | 必修 | Está en Granada. | グラナダにあります。 |
| 17t26 | 確認 | La ciudad en que vivía mi abuela está lejos. | 祖母が住んでいた街は遠い。 |
| 17t27 | 確認 | El problema de que hablamos ayer es importante. | 昨日話した問題は重要だ。 |
| 17t28 | 確認 | Esta es la calle por la que pasa el autobús. | これがバスの通る道だ。 |
| 17t29 | 確認 | La casa en la que crecí ya no existe. | 私が育った家はもうない。 |
| 17t30 | 確認 | ¿Dónde dejaste la bolsa que te había dado? | 前に私が渡した袋をどこに置いたの？ |

## L18（p.216）定冠詞＋que/cual、quien(es)、lo que/lo cual、関係代名詞のまとめ

導入　Esta es la hija de Carlos de la que te hablé ayer.

### A　誰のこと？

hablar de と bailar con を確認する。los que は人々、lo que は内容を表す。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 18b01 | 必修 | Esta es la hija de Carlos de la que te hablé ayer. | こちらが昨日君に話したカルロスの娘さんだ。 |
| 18b02 | 必修 | ¿Cómo se llama la chica con la que baila Carlos? Se llama Carmen López. | カルロスが一緒に踊っている女の子の名前は何？　カルメン・ロペスという名前です。 |
| 18b03 | 必修 | Los que viven aquí son ricos. | ここに住んでいる人たちは裕福だ。 |
| 18b04 | 必修 | ¿Quién es el que está al lado de María? Es Miguel. | マリアの隣にいるのは誰ですか？　ミゲルです。 |
| 18t05 | 必修 | No entiendo lo que dices. | 君の言っていることが分からない。 |
| 18t06 | 確認 | Estos son los libros de los que te hablé. | これが君に話した本だよ（複数）。 |
| 18t07 | 確認 | La tienda en la que trabajo abre a las diez. | 私が働く店は10時に開く。 |
| 18t08 | 確認 | ¿Es este el chico al que escribiste? | 君が手紙を書いたのはこの男の子？ |
| 18t09 | 確認 | Las amigas con las que viajo son italianas. | 一緒に旅行する女友達はイタリア人だ。 |
| 18t10 | 確認 | Los que llegaron tarde no pudieron entrar. | 遅れて来た人たちは中に入れなかった。 |

### B　バッグと人の紹介

dentro de、desde など前置詞を含めて聞く。quien は人に使い、複数は quienes。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 18b11 | 必修 | Me robaron el bolso dentro del cual guardaba dinero. | お金をしまっていたバッグを盗まれた。 |
| 18b12 | 必修 | Ellos subieron a la azotea del palacio, desde la cual pudieron ver toda la ciudad. | 彼らは宮殿の屋上に上り、そこから街全体を見渡すことができた。 |
| 18b13 | 必修 | El médico a quien vamos a consultar es respetado por todos. | 私たちが相談する予定の医師はみんなから尊敬されている。 |
| 18b14 | 必修 | ¿De dónde son los profesores con quienes usted estudia inglés? | あなたが英語を習っている先生方はどちらのご出身ですか？ |
| 18b15 | 必修 | Son de Australia. | オーストラリア出身です。 |
| 18t16 | 確認 | Las chicas con quienes estudio viven cerca. | 一緒に勉強している女の子たちは近くに住んでいる。 |
| 18t17 | 確認 | Mi tío, quien vive en Sevilla, es músico. | セビリアに住んでいる叔父は音楽家だ。 |
| 18t18 | 確認 | El médico con quien hablé fue muy amable. | 話をした医師はとても親切だった。 |
| 18t19 | 確認 | Esta es la razón por la cual me fui. | これが私が立ち去った理由だ。 |
| 18t20 | 確認 | Los hoteles en los cuales dormimos eran pequeños. | 私たちが泊まったホテルはどれも小さかった。 |

### C　ことわざと驚き

先行詞のない quien は「〜する人」。直前の出来事全体は lo que でも lo cual でも受けられる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 18b21 | 必修 | Quien sabe mucho habla poco. | 多くを知る人はあまり話さない。 |
| 18b22 | 必修 | A quien madruga Dios le ayuda. | 早起きする人には神様が力を貸してくれる。 |
| 18b23 | 必修 | Mario volvió de repente de Roma, lo que nos sorprendió mucho. | マリオが突然ローマから戻ってきて、私たちはとても驚いた。 |
| 18t24 | 必修 | Mario volvió de repente de Roma, lo cual nos sorprendió mucho. | マリオが突然ローマから戻ってきて、私たちはとても驚いた。 |
| 18b25 | 必修 | Mi abuelo está enfermo, lo que me preocupa mucho. | 祖父が病気で、そのことがとても心配だ。 |
| 18t26 | 確認 | Se canceló el partido, lo cual nos sorprendió. | 試合が中止になり、私たちは驚いた。 |
| 18t27 | 確認 | Quien trabaja aquí conoce bien el barrio. | ここで働いている人はこの地区に詳しい。 |
| 18t28 | 確認 | ¿Recuerdas lo que pasó ayer? | 昨日起きたことを覚えている？ |
| 18t29 | 確認 | El tren llegó antes, lo que nos vino muy bien. | 列車が早めに着いて、私たちはとても助かった。 |
| 18t30 | 確認 | No había agua, lo cual fue un problema. | 水がなくて困った。 |

## L19（p.228）関係副詞・関係形容詞・接続詞que

導入　Este bar es donde Hemingway solía tomar daiquiris.

### A　ホテルと生家

場所を説明する donde は、文によって en que や en la que でも言える。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 19b01 | 必修 | Este es el hotel donde Hemingway se alojaba. | これがヘミングウェイが泊まっていたホテルだ。 |
| 19b02 | 必修 | Este bar es donde Hemingway solía tomar daiquiris. | このバーがヘミングウェイがよくダイキリを飲んでいた場所だ。 |
| 19b03 | 必修 | ¿Es antiguo el edificio donde celebran el simposio? Sí, es del siglo diecisiete. | シンポジウムが開かれる建物は古いのですか？　はい、17世紀のものです。 |
| 19b04 | 必修 | ¿Esta casa es donde nació Picasso? | ここがピカソの生まれた家ですか？ |
| 19b05 | 必修 | Sí, lo es. | はい、そうです。 |
| 19t06 | 確認 | Allí está el parque donde jugábamos de niños. | あそこが私たちが子どもの頃に遊んだ公園だ。 |
| 19t07 | 確認 | Trabajo donde antes vivía mi padre. | 以前父が住んでいた場所で私は働いている。 |
| 19t08 | 確認 | ¿Dónde está la tienda donde compraste el pan? | パンを買った店はどこにあるの？ |
| 19t09 | 確認 | Este es el río donde aprendí a nadar. | これが私が泳ぎを覚えた川だ。 |
| 19t10 | 確認 | ¿Conoces el barrio donde vive Marta? | マルタが住んでいる地区を知っている？ |

### B　出会った日と開業の年

時点を説明する cuando。el día cuando は el día que とも言える。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 19b11 | 必修 | Me enamoré de ti el día cuando te conocí. | 君と出会った日に君に恋をした。 |
| 19b12 | 必修 | ¿Recuerdas el día cuando nos conocimos? Sí, por supuesto. | 私たちが知り合った日を覚えている？　うん、もちろん。 |
| 19b13 | 必修 | Los Juegos Olímpicos de Tokio se celebraron en mil novecientos sesenta y cuatro, cuando se inauguró el tren expreso Shinkansen. | 東京オリンピックは1964年に開かれ、その年に高速列車の新幹線が開業した。 |
| 19b14 | 必修 | Un día, cuando llovía mucho, me visitó Miguel. | 雨のひどいある日、ミゲルが私を訪ねてきた。 |
| 19b15 | 必修 | Ahora es cuando tenemos que luchar contra la pobreza. | 今こそ私たちが貧困と闘わなければならない時だ。 |
| 19t16 | 確認 | Fue en enero cuando empezó el curso. | 講座が始まったのは1月だった。 |
| 19t17 | 確認 | Recuerdo el día que llegamos a Madrid. | 私たちがマドリードに着いた日のことを覚えている。 |
| 19t18 | 確認 | Era de noche cuando volvimos. | 私たちが戻ったときは夜だった。 |
| 19t19 | 確認 | Fue entonces cuando entendí la pregunta. | 私が質問の意味を理解したのはそのときだった。 |
| 19t20 | 確認 | En verano, cuando hace calor, dormimos poco. | 夏の暑い時期には、私たちはあまり眠らない。 |

### C　方法と人物紹介

como はやり方。cuyo は直後の名詞に性数を合わせる。creo que は考えの内容を導く。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 19b21 | 必修 | Esta es la manera como el ladrón entró en el banco. | これが泥棒が銀行に侵入した方法だ。 |
| 19b22 | 必修 | Juan imita la manera como canta Rafael. | フアンはラファエルの歌い方をまねする。 |
| 19t23 | 必修 | Conozco a un escritor cuyo padre es médico. | 父親が医師の作家を知っている。 |
| 19t24 | 必修 | Conozco a un escritor cuya madre es médica. | 母親が医師の作家を知っている。 |
| 19t25 | 必修 | Creo que su madre es médica. | その人のお母さんは医師だと思う。 |
| 19t26 | 確認 | Todo salió como esperábamos. | すべて私たちの期待どおりにいった。 |
| 19t27 | 確認 | Tengo una vecina cuyos hijos estudian aquí. | 子どもたちがここで勉強している近所の女性がいる。 |
| 19t28 | 確認 | Visitamos un pueblo cuyas calles eran muy estrechas. | 通りがとても狭い村を私たちは訪れた。 |
| 19t29 | 確認 | El tren que sale a las ocho va a Madrid. | 8時発の列車はマドリード行きだ。 |
| 19t30 | 確認 | Dicen que el tren sale a las ocho. | 列車は8時に出るそうだ。 |

## L20（p.240）現在分詞・進行・継続

導入　Estoy esperando a María.

### A　話しながら・待っているところ

charlando や corriendo は動作の仕方。estar と組み合わせると進行中の動作。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 20b01 | 必修 | Siempre comemos charlando. | 私たちはいつもおしゃべりしながら食べる。 |
| 20b02 | 必修 | ¿Podemos llegar a tiempo? | 私たちは間に合いますか？ |
| 20b03 | 必修 | Sí, pero vamos corriendo. | うん、でも走って行こう。 |
| 20b04 | 必修 | Estoy esperando a María. | マリアを待っているところだ。 |
| 20b05 | 必修 | ¿Qué estás haciendo? Estoy buscando el móvil. | 今何をしているの？　携帯電話を探しているんだ。 |
| 20t06 | 確認 | ¿Qué están haciendo los niños? | 子どもたちは今何をしているの？ |
| 20t07 | 確認 | Mi hermana está leyendo en el sofá. | 妹はソファで本を読んでいる。 |
| 20t08 | 確認 | Volvimos a casa andando. | 私たちは歩いて家に帰った。 |
| 20t09 | 確認 | Estamos pidiendo la cena. | 私たちは夕食を注文しているところだ。 |
| 20t10 | 確認 | El bebé está durmiendo en el coche. | 赤ちゃんは車の中で眠っている。 |

### B　訪問時と今

estaba は過去の途中、sigo は継続。代名詞は estar の前と現在分詞の末尾の両方が可能。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 20b11 | 必修 | Carlos estaba estudiando cuando lo visité. | 私が訪ねたときカルロスは勉強していた。 |
| 20b12 | 必修 | ¿Qué estaban haciendo ustedes? Estábamos preparando la comida. | 皆さんは何をしているところでしたか？　私たちは食事を用意しているところだった。 |
| 20b13 | 必修 | ¿En qué piensa usted? Sigo pensando en el proyecto. | 何をお考えですか？　その計画のことをずっと考えています。 |
| 20t14 | 必修 | Me estoy duchando. | 私はシャワーを浴びているところだ。 |
| 20t15 | 必修 | Estoy duchándome. | 私はシャワーを浴びているところだ。 |
| 20t16 | 確認 | Nos estamos preparando para el viaje. | 私たちは旅行の準備をしている。 |
| 20t17 | 確認 | Cuando llamaste, estaba leyendo. | 君が電話してきたとき、私は読書中だった。 |
| 20t18 | 確認 | ¿Sigues buscando piso? | まだ住む部屋を探しているの？ |
| 20t19 | 確認 | Ana está lavándose las manos. | アナは手を洗っているところだ。 |
| 20t20 | 確認 | ¿Qué te estás poniendo? | 今何を着ようとしているの？ |

### C　変化と上達

seguir は継続、ir は段階的な変化、venir はこれまでの推移。確認文で期間を表す llevar にも広げる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 20b21 | 必修 | Carlos terminó la universidad, pero sigue estudiando. | カルロスは大学を卒業したが、まだ勉強を続けている。 |
| 20b22 | 必修 | El enfermo iba mejorando cada día. | その患者は日に日によくなっていった。 |
| 20b23 | 必修 | Va haciendo calor a partir de mayo. | 5月からだんだん暑くなる。 |
| 20b24 | 必修 | La situación económica ha venido mejorando. | 経済状況はこれまで次第によくなってきた。 |
| 20b25 | 必修 | Los alumnos vienen adelantando mucho. | 生徒たちはこのところ大いに上達している。 |
| 20t26 | 確認 | Llevo tres meses trabajando aquí. | ここで働き始めて3か月になる。 |
| 20t27 | 確認 | ¿Sigues viviendo en Madrid? | まだマドリードに住んでいるの？ |
| 20t28 | 確認 | El precio del pan ha venido subiendo. | パンの値段はこのところ上がり続けてきた。 |
| 20t29 | 確認 | ¿Cuánto tiempo llevas estudiando francés? | フランス語を勉強し始めてどのくらい？ |
| 20t30 | 確認 | Poco a poco vamos perdiendo el miedo. | 私たちは少しずつ怖くなくなってきた。 |

## L21（p.252）未来・未来を表す他の表現・未来の時を表す語句・感嘆文

導入　Haré todo lo posible.

### A　帰宅と指示

haré は hacer の未来形。te quedarás と vendrás は相手への強い指示として聞く。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 21b01 | 必修 | Haré todo lo posible. | できる限りのことをするよ。 |
| 21b02 | 必修 | ¿A qué hora volverás? | 何時に戻るの？ |
| 21b03 | 必修 | Volveré a las cinco. | 5時に戻るよ。 |
| 21b04 | 必修 | Te quedarás en casa. | 君は家にいなさい。 |
| 21b05 | 必修 | ¿Me quedo en casa? No, vendrás conmigo. | 私は家にいようか？　いや、君は私と一緒に来るんだよ。 |
| 21t06 | 確認 | ¿Cuándo sabrás la respuesta? | 答えはいつ分かるの？ |
| 21t07 | 確認 | Mañana habrá menos gente. | 明日は人がもっと少ないだろう。 |
| 21t08 | 確認 | ¿A qué hora vendrán tus padres? | 君の両親は何時に来るの？ |
| 21t09 | 確認 | Pondré los vasos en la mesa. | グラスをテーブルに置くよ。 |
| 21t10 | 確認 | Mañana limpiarás tu habitación. | 明日は自分の部屋を掃除しなさい。（強い指示） |

### B　映画と居場所

未来の予定と、今どこにいるだろうという推量を比べる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 21b11 | 必修 | Voy a ir al cine mañana. | 明日映画を見に行くつもりだ。 |
| 21b12 | 必修 | ¿Qué vas a hacer mañana? Voy a ir al concierto. | 明日は何をするつもり？　コンサートに行くつもりだよ。 |
| 21b13 | 必修 | Ahora, mi madre no estará en casa. | 今、母は家にいないだろう。 |
| 21b14 | 必修 | ¿Dónde estará Felipe? | フェリペはどこにいるんだろう？ |
| 21b15 | 必修 | Estará en la oficina. | 職場にいるだろう。 |
| 21t16 | 確認 | No veo a Marta. ¿Estará en clase? | マルタが見当たらない。授業中かな？ |
| 21t17 | 確認 | El avión sale mañana a las seis. | 飛行機は明日6時に出発する。 |
| 21t18 | 確認 | Esta noche vamos a cenar fuera. | 今夜は私たち外食するつもりだ。 |
| 21t19 | 確認 | Te llamaré después de comer. | 食事が済んだら君に電話するよ。 |
| 21t20 | 確認 | ¿Qué hora será ahora? | 今何時くらいだろう？ |

### C　感嘆と予定

感嘆の qué は名詞にも形容詞にも付く。dentro de は今からの期間。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 21b21 | 必修 | ¡Qué pena! | なんて残念なんだ！ |
| 21b22 | 必修 | ¡Qué calor hace! | なんて暑いんだ！ |
| 21b23 | 必修 | ¡Qué cansado estoy! | ああ、なんて疲れたんだ！ |
| 21t24 | 必修 | Dentro de dos días volveré. | 2日後に戻るよ。 |
| 21t25 | 必修 | La semana que viene iré a Madrid. | 来週マドリードへ行く。 |
| 21t26 | 確認 | ¡Cuántos niños hay en el parque! | 公園に子どもがなんてたくさんいるんだ！ |
| 21t27 | 確認 | Nos veremos dentro de una semana. | 1週間後に会おう。 |
| 21t28 | 確認 | El mes que viene empezaré a trabajar. | 来月から働き始める。 |
| 21t29 | 確認 | ¡Qué bien cantas! | 君はなんて歌がうまいんだ！ |
| 21t30 | 確認 | ¡Cuánto tiempo ha pasado! | ずいぶん時間がたったね！ |

## L22（p.264）過去未来・縮小辞/増大辞・絶対最上級

導入　¿Podría usted pasarme el pan?

### A　到着時刻

発言時点より後の到着と、すでに起きた帰宅の時刻の見積もりを区別する。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 22b01 | 必修 | Antonio me dijo que llegaría a las seis. | アントニオは私に6時に着くと言った。 |
| 22b02 | 必修 | ¿A qué hora llegará Isabel? Me dijo que llegaría a las ocho. | イサベルは何時に着くだろう？　彼女は8時に着くと私に言いました。 |
| 22b03 | 必修 | Serían las once de la noche cuando Tomás regresó a casa. | トマスが帰宅したのは夜の11時ごろだっただろう。 |
| 22b04 | 必修 | ¿A qué hora volvió a casa Tomás? | トマスは何時に帰宅しましたか？ |
| 22b05 | 必修 | Serían las once de la noche. | 夜の11時ごろだったでしょう。 |
| 22t06 | 確認 | Me dijo que no podría venir. | 彼は来られないだろうと私に言った。 |
| 22t07 | 確認 | Cuando salimos, serían las nueve. | 出発したのは9時くらいだっただろう。 |
| 22t08 | 確認 | Nos dijeron que el tren saldría tarde. | 列車の出発が遅れると私たちは言われた。 |
| 22t09 | 確認 | Mi padre tendría unos veinte años en esa foto. | その写真の父は20歳くらいだっただろう。 |
| 22t10 | 確認 | En tu lugar, hablaría con ella. | 君の立場なら、私は彼女と話すよ。 |

### B　食卓と住まい

podría は依頼を柔らかくする。casita と caserón は大きさや語感も異なる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 22b11 | 必修 | ¿Podría usted pasarme el pan? | パンを取っていただけますか？ |
| 22b12 | 必修 | ¿Podría usted pasarme la sal? Sí, cómo no. | 塩を取っていただけますか？　ええ、もちろん。 |
| 22t13 | 必修 | Vivo en una casa pequeña. | 小さな家に住んでいる。 |
| 22t14 | 必修 | Vivo en una casita. | 小さなおうちに住んでいる。 |
| 22t15 | 必修 | ¡Vaya caserón! | ずいぶん大きな家だなあ！ |
| 22t16 | 確認 | ¿Podría usted hablar más despacio? | もう少しゆっくり話していただけますか？ |
| 22t17 | 確認 | ¿Tienes un momentito? | ちょっと時間ある？ |
| 22t18 | 確認 | La niña lleva una bolsita roja. | 女の子は赤い小さな袋を持っている。 |
| 22t19 | 確認 | Mi hermanito ya sabe leer. | うちの小さい弟はもう字が読める。 |
| 22t20 | 確認 | ¡Qué cochazo tienes! | 君はすごい車を持っているね！ |

### C　試験と感想

形容詞の -ísimo は性数を一致させる。rico → riquísimo のつづりにも注意。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 22b21 | 必修 | El examen de inglés era facilísimo. | 英語の試験はものすごく簡単だった。 |
| 22b22 | 必修 | ¿Cómo fue el examen? | 試験はどうだった？ |
| 22b23 | 必修 | Fue dificilísimo. | ものすごく難しかったよ。 |
| 22t24 | 必修 | La comida está riquísima. | 料理はものすごくおいしい。 |
| 22t25 | 必修 | Las casas son grandísimas. | 家はどれもものすごく大きい。 |
| 22t26 | 確認 | Las entradas son carísimas. | チケットはものすごく高い。 |
| 22t27 | 確認 | El agua está buenísima. | 水がものすごくおいしい。 |
| 22t28 | 確認 | Tus amigos son simpatiquísimos. | 君の友達はみんなとても感じがいい。 |
| 22t29 | 確認 | Esta pregunta es dificilísima. | この質問はものすごく難しい。 |
| 22t30 | 確認 | Hoy me he levantado tempranísimo. | 今日はものすごく早く起きた。 |

## L23（p.274）未来完了・過去未来完了・完了形まとめ・電話

導入　Mañana a las once habré llegado a Quito.

### A　到着と仕事

11時に着くのか、11時にもう着いているのか。ya habrá llegado は推量にもなる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 23t01 | 必修 | Mañana a las once llegaré a Quito. | 明日の11時にキトに着く。 |
| 23b02 | 必修 | Mañana a las once habré llegado a Quito. | 明日の11時にはキトに着いているだろう。 |
| 23b03 | 必修 | ¿Tendrás tiempo para ir al cine conmigo esta noche? | 今夜、私と映画を見に行く時間はある？ |
| 23b04 | 必修 | Sí, pues habré terminado el trabajo a las seis. | うん、6時には仕事が終わっているからね。 |
| 23b05 | 必修 | Carmen ya habrá llegado a la estación. | カルメンはもう駅に着いただろう。 |
| 23t06 | 確認 | Para el domingo ya habremos vuelto a casa. | 日曜までには私たちはもう家に戻っているだろう。 |
| 23t07 | 確認 | La clase empezará a las nueve. | 授業は9時に始まる。 |
| 23t08 | 確認 | A las nueve y media la clase ya habrá empezado. | 9時半には授業はもう始まっているだろう。 |
| 23t09 | 確認 | ¿Habrás hecho la compra para las seis? | 6時までには買い物を済ませているかな？ |
| 23t10 | 確認 | Para mañana ya habrán abierto la tienda. | 明日までには彼らはもう店を開けているだろう。 |

### B　伝言と授業

habrían llegado は過去の発言から見た完了。授業の問答は現時点での推量。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 23b11 | 必修 | La señora López nos dijo que los niños habrían llegado a casa antes de anochecer. | ロペスさんは私たちに、子どもたちは日暮れまでには帰宅しているだろうと言った。 |
| 23b12 | 必修 | Juan me dijo que habría terminado el trabajo para las siete de la tarde. | フアンは私に夕方7時までには仕事を終えているだろうと言った。 |
| 23b13 | 必修 | Entonces ya habría salido el último autobús. | その時までにはもう最終バスは出ていただろう。 |
| 23b14 | 必修 | ¿Ya habrán empezado las clases? | 授業はもう始まっただろうか？ |
| 23b15 | 必修 | No, todavía no habrán empezado. | いや、まだ始まっていないだろう。 |
| 23t16 | 確認 | Pedro dijo que para el viernes ya habría enviado las fotos. | ペドロは金曜までには写真を送っているだろうと言った。 |
| 23t17 | 確認 | Pensaba que para junio ya habrías vuelto. | 6月までには君はもう帰っているだろうと思っていた。 |
| 23t18 | 確認 | Creíamos que para las diez ya habría acabado la fiesta. | 10時までにはパーティーは終わっているだろうと私たちは思っていた。 |
| 23t19 | 確認 | La puerta está abierta. ¿Quién la habrá abierto? | ドアが開いている。誰が開けたんだろう？ |
| 23t20 | 確認 | Ayer no vi a Luis en clase. Se habría quedado en casa. | 昨日は授業でルイスを見なかった。家にいたのだろう。 |

### C　電話と希望

habríamos は昨夜の状況の推量。habría querido と habría deseado は実現しなかった希望。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 23b21 | 必修 | Anoche telefoneé a su casa, pero nadie contestó. | 昨夜お宅に電話しましたが、誰も出ませんでした。 |
| 23b22 | 必修 | Tal vez todos nos habríamos acostado. | たぶん私たちはみんなもう寝ていたのでしょう。 |
| 23b23 | 必修 | Habría querido hablar con usted el viernes pasado. | 先週の金曜日にあなたとお話ししたかったです。 |
| 23b24 | 必修 | Habría deseado ver a su padre. | お父様にお会いしたかったです。 |
| 23t25 | 必修 | ¿Puede darle un mensaje a Ana? | アナさんに伝言をお願いできますか？ |
| 23t26 | 確認 | ¿Quiere dejar un mensaje? | 伝言をお残しになりますか？ |
| 23t27 | 確認 | ¿De parte de quién, por favor? | どちらさまですか？（電話） |
| 23t28 | 確認 | ¿Ha llamado alguien esta mañana? | 今朝、誰かから電話がありましたか？ |
| 23t29 | 確認 | Habría querido llamarte ayer. | 昨日君に電話したかったのに。 |
| 23t30 | 確認 | ¿Habrá llegado Luis para las cinco? | 5時までにはルイスは着いているでしょうか？ |

## L24（p.286）法・接続法現在の規則活用・用法①

導入　Deseo que estudies más.

### A　希望と調査の依頼

誰が勉強するかに注目。averigüe は発音を保つため ü が付く。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 24t01 | 必修 | Deseo estudiar más. | 私はもっと勉強したい。 |
| 24b02 | 必修 | Deseo que estudies más. | 君にもっと勉強してほしい。 |
| 24t03 | 必修 | Deseo que Ana estudie más. | アナにもっと勉強してほしい。 |
| 24b04 | 必修 | ¿Qué quiere usted que averigüe yo? | 私に何を調べてほしいのですか？ |
| 24b05 | 必修 | Quiero que usted averigüe la causa del accidente. | あなたに事故の原因を調べていただきたいのです。 |
| 24t06 | 確認 | Quiero que escribas a tu abuela. | 君にはおばあさんに手紙を書いてほしい。 |
| 24t07 | 確認 | Queremos viajar juntos. | 私たちは一緒に旅行したい。 |
| 24t08 | 確認 | Queremos que viajes con nosotros. | 私たちは君にも一緒に旅行してほしい。 |
| 24t09 | 確認 | Espero que mis padres coman bien. | 両親がしっかり食べるといいな。 |
| 24t10 | 確認 | ¿Quieres que prepare la cena? | 私に夕食を作ってほしい？ |

### B　判断と感情

Creo que と No creo que の違いを聞く。残念さや喜びは事実を対象にしても接続法。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 24t11 | 必修 | Creo que ellos terminarán el trabajo para mañana. | 彼らは明日までに仕事を終えると思う。 |
| 24b12 | 必修 | No creo que ellos terminen el trabajo para mañana. | 彼らが明日までに仕事を終えるとは思わない。 |
| 24b13 | 必修 | ¿Crees que llegaremos a tiempo? No, no creo que lleguemos a tiempo. | 私たちは時間に間に合うと思う？　いや、間に合うとは思わない。 |
| 24b14 | 必修 | Siento mucho que siempre llegues tarde a la clase. | 君がいつも授業に遅れるのがとても残念だ。 |
| 24t15 | 必修 | Me alegro de que llegues a tiempo. | 君が時間に間に合ってうれしい。 |
| 24t16 | 確認 | Creo que mis amigos llegarán hoy. | 友達は今日着くと思う。 |
| 24t17 | 確認 | No creo que mis amigos lleguen hoy. | 友達が今日着くとは思わない。 |
| 24t18 | 確認 | Me alegro de que vivas cerca. | 君が近くに住んでいてうれしい。 |
| 24t19 | 確認 | Siento que trabajes tanto. | 君がそんなに働いていて気の毒だ。 |
| 24t20 | 確認 | No creo que los alumnos estudien hoy. | 生徒たちが今日勉強するとは思わない。 |

### C　必要な対策と空港

es necesario que と es importante que の後の語尾を確認。空港の完成予定とそれを喜ぶ気持ちを比べる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 24b21 | 必修 | Es necesario que el gobierno tome medidas preventivas. | 政府は予防策を取る必要がある。 |
| 24b22 | 必修 | Es importante que tomemos las medidas necesarias para evitar la crisis. | 危機を避けるために私たちが必要な対策を取ることが大切だ。 |
| 24b23 | 必修 | Dicen que se completará el aeropuerto en diciembre. | 空港は12月に完成するそうです。 |
| 24b24 | 必修 | Me alegro de que se complete antes de finalizar el año. | 年内に完成するのがうれしいです。 |
| 24t25 | 必修 | Es necesario que trabajemos juntos. | 私たちは一緒に働く必要がある。 |
| 24t26 | 確認 | Es importante que bebáis agua. | 君たちが水を飲むことが大切だ。 |
| 24t27 | 確認 | Es necesario que los niños coman bien. | 子どもたちはしっかり食べる必要がある。 |
| 24t28 | 確認 | El médico nos pide que descansemos. | 医師は私たちに休むように言っている。 |
| 24t29 | 確認 | Me alegro de que aprendas tanto. | 君がたくさん学んでいてうれしい。 |
| 24t30 | 確認 | Quiero que aprendáis a nadar. | 君たちに泳ぎを覚えてほしい。 |

## L25（p.296）接続法現在の不規則活用・用法②

導入　Busco una secretaria que sepa inglés y español.

### A　希望と助言

estés、seas、vayas から、条件を満たす人や列車を表す sepa、salga へ進む。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 25t01 | 必修 | Espero que estés bien. | 君が元気だといいな。 |
| 25t02 | 必修 | Quiero que seas feliz. | 君には幸せでいてほしい。 |
| 25t03 | 必修 | Es mejor que vayas a casa. | 君は家に帰ったほうがいい。 |
| 25b04 | 必修 | Busco una secretaria que sepa inglés y español. | 英語とスペイン語ができる秘書を探している。 |
| 25b05 | 必修 | Tomaré un tren que salga mañana por la mañana. | 明日の午前中に出る列車に乗ろう。 |
| 25t06 | 確認 | Es mejor que salgamos pronto. | 私たちは早く出たほうがいい。 |
| 25t07 | 確認 | Quiero que hagas la cena. | 君に夕食を作ってほしい。 |
| 25t08 | 確認 | Espero que tengas tiempo para ayudarme. | 君に私を手伝う時間があるといいな。 |
| 25t09 | 確認 | Busco a alguien que sepa cocinar. | 料理ができる人を探している。 |
| 25t10 | 確認 | Espero que haya sitio para todos. | 全員分の場所があるといいな。 |

### B　医師を探す

知っている医師と該当する人がいない場合を比較する。条件を満たす医師を探すなら接続法。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 25t11 | 必修 | Conozco a un médico que habla español. | スペイン語を話す医師を知っている。 |
| 25b12 | 必修 | No conozco a ningún médico que hable español. | スペイン語を話せる医師は一人も知らない。 |
| 25b13 | 必修 | ¿Conoce usted algún médico que hable español? | スペイン語が話せる医師をご存じですか？ |
| 25b14 | 必修 | No, no conozco ningún médico que hable español. | いいえ、スペイン語が話せる医師は一人も知りません。 |
| 25t15 | 必修 | Necesito un médico que pueda venir hoy. | 今日来られる医師が必要だ。 |
| 25t16 | 確認 | Necesitamos una casa que tenga jardín. | 私たちは庭のある家を必要としている。 |
| 25t17 | 確認 | Tengo un vecino que sabe arreglar bicis. | 近所に自転車を修理できる人がいる。 |
| 25t18 | 確認 | ¿Hay alguien que pueda ayudarme? | どなたか手伝ってくださる方はいますか？ |
| 25t19 | 確認 | Busco el libro que dejé aquí ayer. | 昨日ここに置いた本を探している。 |
| 25t20 | 確認 | Busco un libro que sea fácil de leer. | 読みやすい本を何か探している。 |

### C　食べたいものと同行者

alguien と nadie、algo と nada を聞き分ける。実在を述べる直説法は確認文にも登場する。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 25b21 | 必修 | No hay nada que quiera comer. | 私が食べたいものは何もない。 |
| 25b22 | 必修 | ¿Hay alguien que pueda ir conmigo? No, no hay nadie que pueda ir. | 私と一緒に行ける人はいますか？　いいえ、行ける人は誰もいません。 |
| 25b23 | 必修 | ¿Hay algún tren que salga antes de las seis de la mañana? No, no hay ningún tren que salga tan temprano. | 朝6時前に出る列車はありますか？　いいえ、そんなに早く出る列車はありません。 |
| 25b24 | 必修 | ¿Hay algo que quieras comer? | 何か食べたいものはある？ |
| 25b25 | 必修 | No, no hay nada que quiera comer. | いや、食べたいものは何もないよ。 |
| 25t26 | 確認 | Hay algo que quiero enseñarte. | 君に見せたいものがある。 |
| 25t27 | 確認 | ¿Hay algo que quieras preguntarme? | 私に何か聞きたいことはある？ |
| 25t28 | 確認 | No hay nadie que tenga coche. | 車を持っている人は誰もいない。 |
| 25t29 | 確認 | ¿Hay alguien que conozca este pueblo? | この村を知っている人はいますか？ |
| 25t30 | 確認 | No hay nadie que me dé una respuesta. | 私に答えてくれる人は誰もいない。 |

## L26（p.306）接続法現在の用法③④・-mente副詞

導入　Abro la ventana para que entre el aire fresco.

### A　窓と貸し借り

para＋不定詞と para que＋接続法を比較。en caso de que は「万一」、con tal que は「〜しさえすれば」。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 26t01 | 必修 | Abro la ventana para respirar mejor. | 自分がもっと楽に呼吸できるように窓を開ける。 |
| 26b02 | 必修 | Abro la ventana para que entre el aire fresco. | 新鮮な空気が入るように窓を開ける。 |
| 26b03 | 必修 | Te envío una postal para que te acuerdes de mí. | 私を思い出してもらえるように絵はがきを送るよ。 |
| 26b04 | 必修 | En caso de que no pueda llegar a tiempo, te llamaré al móvil. | 間に合わない場合は君の携帯に電話する。 |
| 26b05 | 必修 | ¿Me presta usted este libro? Sí, se lo presto con tal que me lo devuelva mañana. | この本を貸していただけますか？　はい、明日返していただけるならお貸しします。 |
| 26t06 | 確認 | Te dejo mi número para que me llames. | 君から電話してもらえるように私の番号を渡しておくね。 |
| 26t07 | 確認 | Salgo temprano para llegar a tiempo. | 私は時間に間に合うように早く出る。 |
| 26t08 | 確認 | Te presto mi bici para que llegues a tiempo. | 君が時間に間に合うように自転車を貸すよ。 |
| 26t09 | 確認 | En caso de que llueva, iremos en autobús. | 雨の場合は私たちはバスで行く。 |
| 26t10 | 確認 | Te ayudo con tal de que me escuches. | 私の話を聞いてくれさえすれば君を手伝うよ。 |

### B　予定と例外

習慣の cuando とこれからの cuando を比較。a menos que は「〜でない限り」。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 26t11 | 必修 | Cuando tengo tiempo, visito el Museo del Prado. | 時間があるときはプラド美術館を訪ねる。 |
| 26b12 | 必修 | Cuando tenga tiempo, visitaré el Museo del Prado. | 時間ができたらプラド美術館を訪ねる。 |
| 26b13 | 必修 | ¿Cuándo se casarán Silvia y Miguel? | シルビアとミゲルはいつ結婚するの？ |
| 26b14 | 必修 | Se casarán cuando Silvia se gradúe de la universidad. | シルビアが大学を卒業したら結婚するよ。 |
| 26b15 | 必修 | ¿Volverás antes de las siete? Sí, volveré antes de las siete a menos que tenga mucho trabajo. | 7時前に帰ってくる？　ええ、仕事が多くなければ7時前に帰ります。 |
| 26t16 | 確認 | Empezaremos cuando estén todos aquí. | 全員がここにそろったら始めよう。 |
| 26t17 | 確認 | Saldremos a menos que nieve. | 雪が降らない限り私たちは出かける。 |
| 26t18 | 確認 | Te llamaré antes de que salgas. | 君が出かける前に電話するよ。 |
| 26t19 | 確認 | Cuando tengo frío, tomo té. | 寒いときはいつも紅茶を飲む。 |
| 26t20 | 確認 | No saldremos hasta que deje de llover. | 雨がやむまで私たちは出かけない。 |

### C　雨と願い

aunque＋接続法は「たとえ〜でも」、ojalá は願い。-mente は女性単数形に付き元のアクセント記号を残す。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 26b21 | 必修 | Aunque llueva, iré a verte. | たとえ雨が降っても君に会いに行くよ。 |
| 26b22 | 必修 | ¿Vendrás a verme mañana? Sí, vendré a verte aunque tenga mucho trabajo. | 明日私に会いに来てくれる？　うん、たとえ仕事がたくさんあっても君に会いに来るよ。 |
| 26b23 | 必修 | Ojalá haga buen tiempo. | いい天気になりますように。 |
| 26b24 | 必修 | Ojalá me toque la lotería. | 宝くじが当たりますように。 |
| 26t25 | 必修 | Ana aprende idiomas fácilmente. | アナは苦もなく外国語を覚える。 |
| 26t26 | 確認 | Mi hermano lee muy rápidamente. | 兄は読むのがとても速い。 |
| 26t27 | 確認 | Aunque esté cansado, iré contigo. | たとえ疲れていても君と行くよ。 |
| 26t28 | 確認 | Ojalá podamos volver pronto. | 私たちがすぐ戻れますように。 |
| 26t29 | 確認 | La puerta se abre fácilmente. | そのドアは簡単に開く。 |
| 26t30 | 確認 | Escribo claramente para que todos puedan leerlo. | みんなが読めるように私ははっきり書く。 |

## L27（p.318）接続法過去の活用・用法・使役文

導入　Sentí mucho que no pudieras venir.

### A　残念なことと希望

hablase は hablara と同じ接続法過去。何を望んでいたか、何を探していたかに注意。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 27b01 | 必修 | Sentí mucho que no pudieras venir. | 君が来られなくてとても残念だった。 |
| 27b02 | 必修 | No había nadie que hablase español. | スペイン語を話せる人は誰もいなかった。 |
| 27b03 | 必修 | ¿Qué querías que hiciera yo? | 私に何をしてほしかったの？ |
| 27b04 | 必修 | Quería que me ayudaras. | 君に手伝ってほしかった。 |
| 27b05 | 必修 | ¿Había algo que quisieras comprar? No. Juana compró un collar, pero no había nada que me gustara comprar. | 何か買いたいものはあった？　いや。フアナはネックレスを買ったけれど、私には買いたいものは何もなかった。 |
| 27t06 | 確認 | Nos pidió que saliéramos temprano. | 彼は私たちに早く出発するよう頼んだ。 |
| 27t07 | 確認 | Quiero que tengas más tiempo libre. | 君にもっと自由な時間があってほしい。 |
| 27t08 | 確認 | Quería que tuvieras más tiempo libre. | 君にもっと自由な時間があってほしかった。 |
| 27t09 | 確認 | Mi madre quería que fuéramos al médico. | 母は私たちが医者に行くことを望んでいた。 |
| 27t10 | 確認 | Esperaba que me escribieses pronto. | 君がすぐに手紙をくれるのを期待していた。 |

### B　試験の準備と対策

para que と過去の目的を聞く。sería necesario や sería importante の後にも接続法過去。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 27b11 | 必修 | Mi madre me dio tres mil yenes para que comprara el diccionario. | 母は辞書を買うように私に3000円くれた。 |
| 27b12 | 必修 | ¿Qué te prestó la profesora Moreno? | モレノ先生は何を貸してくれたの？ |
| 27b13 | 必修 | Me prestó unos libros para que me preparara para el examen. | 試験の準備ができるように本を何冊か貸してくれた。 |
| 27b14 | 必修 | Sería necesario que estudiaras más. | 君はもっと勉強する必要があるだろう。 |
| 27b15 | 必修 | Sería importante que el gobierno tomara inmediatamente las medidas necesarias. | 政府が速やかに必要な対策を取ることが重要だろう。 |
| 27t16 | 確認 | Era mejor que hicieras una pausa. | 君は休憩を取ったほうがよかった。 |
| 27t17 | 確認 | No pensaba que supieras nadar. | 君が泳げるとは思っていなかった。 |
| 27t18 | 確認 | Me alegró que estuvieras mejor. | 君の具合が良くなっていてうれしかった。 |
| 27t19 | 確認 | Hablé más alto para que todos me oyeran. | 全員に聞こえるように声を大きくして話した。 |
| 27t20 | 確認 | Era necesario que dijéramos la verdad. | 私たちは本当のことを言う必要があった。 |

### C　待たせる・許す

hacer はさせる、dejar は許す。シルビアの文は不定詞と接続法の両方で比べる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 27b21 | 必修 | Silvia hizo esperar a su novio. | シルビアは恋人を待たせた。 |
| 27t22 | 必修 | Silvia hizo que su novio esperara. | シルビアは恋人を待たせた。 |
| 27b23 | 必修 | ¿Te hice esperar mucho? No. Yo también acabo de llegar. | ずいぶん待たせた？　いや、私も今着いたところだよ。 |
| 27b24 | 必修 | Juana no me dejó hablar ni una palabra. | フアナは私に一言も話させてくれなかった。 |
| 27b25 | 必修 | Quería cantar varias canciones, pero mi esposa no me dejó cantar. | 何曲か歌いたかったが、妻が歌わせてくれなかった。 |
| 27t26 | 確認 | El chiste nos hizo reír. | その冗談で私たちは笑った。 |
| 27t27 | 確認 | La lluvia hizo que cambiáramos de planes. | 雨のせいで私たちは予定を変えた。 |
| 27t28 | 確認 | Mis padres no me dejaron salir. | 両親は私を外出させてくれなかった。 |
| 27t29 | 確認 | El frío hizo que cerraran las ventanas. | 寒さで彼らは窓を閉めた。 |
| 27t30 | 確認 | ¿Me dejas hablar un momento? | ちょっと話させてくれる？ |

## L28（p.330）接続法現在完了・接続法過去完了・時制のまとめ

導入　Siento mucho que no hayas podido venir.

### A　今から振り返る

今の都合と、もう来られなかったことの対比。願いや可能性にも haya 系を使う。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 28t01 | 必修 | Siento mucho que no puedas venir. | 君が来られないのがとても残念だ。 |
| 28b02 | 必修 | Siento mucho que no hayas podido venir. | 君が来られなかったのがとても残念だ。 |
| 28b03 | 必修 | Siento mucho que nuestro equipo no haya ganado el partido. | 私たちのチームが試合に勝てなかったのがとても残念だ。 |
| 28b04 | 必修 | Ojalá que Jorge haya salido bien del examen. | ホルヘの試験がうまくいったならいいのだが。 |
| 28b05 | 必修 | Tal vez no hayas oído lo que te voy a contar. | これから話すことは、君はまだ聞いたことがないかもしれない。 |
| 28t06 | 確認 | Me alegro de que hayáis aprobado. | 君たちが合格してうれしい。 |
| 28t07 | 確認 | Espero que el paquete llegue mañana. | 荷物が明日届くといいな。 |
| 28t08 | 確認 | Espero que el paquete ya haya llegado. | 荷物がもう届いているといいな。 |
| 28t09 | 確認 | No creo que hayan visto mi mensaje. | 彼らが私のメッセージをもう見たとは思わない。 |
| 28t10 | 確認 | Siento que hayas perdido el tren. | 君が列車に乗り遅れたのは残念だ。 |

### B　過去から振り返る

過去の判断時点より前なら hubiera 系。hubiese も同じ形の別系列。長い文は主節と従属節に分けて聞く。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 28b11 | 必修 | Sentí mucho que no hubieras podido venir. | 君が来られなかったのがとても残念だった。 |
| 28b12 | 必修 | Temíamos que hubiera empezado la guerra. | 私たちは戦争がもう始まってしまったのではと恐れていた。 |
| 28b13 | 必修 | Fue una lástima que nuestra compañía no hubiese tomado las medidas necesarias antes de que estallara la guerra. | 戦争が始まる前にわが社が必要な対策を取っていなかったのは残念だった。 |
| 28b14 | 必修 | Los que no hubieran pagado el impuesto tenían que presentarse a la oficina de Administración Tributaria. | 税金を納めていなかった人は税務署に出向く必要があった。 |
| 28t15 | 必修 | Sentí mucho que no pudieras quedarte. | 君が残れなくてとても残念だった。 |
| 28t16 | 確認 | Dudaba que el tren ya hubiera salido. | 列車がすでに出発していたかどうか疑わしいと思っていた。 |
| 28t17 | 確認 | Esperaba que me llamaras esa noche. | 君がその夜電話をくれることを期待していた。 |
| 28t18 | 確認 | Esperaba que ya hubieras llamado al médico. | 君がすでに医者に電話してくれていることを期待していた。 |
| 28t19 | 確認 | Me sorprendió que no hubiesen comido nada. | 彼らが何も食べていなかったことに驚いた。 |
| 28t20 | 確認 | No creía que hubiéramos hecho tanto. | 私たちがそれほど多くのことを済ませていたとは思わなかった。 |

### C　学習経験

hay と había、勉強する人と勉強した経験のある人を分けて聞く。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 28t21 | 必修 | No hay nadie que estudie español. | スペイン語を勉強している人は誰もいない。 |
| 28b22 | 必修 | No hay nadie que haya estudiado español. | スペイン語を勉強したことがある人は誰もいない。 |
| 28t23 | 必修 | No había nadie que estudiara español. | スペイン語を勉強していた人は誰もいなかった。 |
| 28b24 | 必修 | No había nadie que hubiera estudiado español. | スペイン語を勉強したことがあった人は誰もいなかった。 |
| 28b25 | 必修 | ¿Hay alguien que haya visto el Guernica? No, no hay nadie que lo haya visto. | 『ゲルニカ』を見たことがある人はいますか？　いいえ、見たことがある人は誰もいません。 |
| 28t26 | 確認 | Te llamaré cuando haya leído tu mensaje. | 君のメッセージを読み終えたら電話するよ。 |
| 28t27 | 確認 | Dudo que Pedro sepa la respuesta. | ペドロが答えを知っているかどうかは疑わしい。 |
| 28t28 | 確認 | Dudo que Pedro haya entendido la pregunta. | ペドロが質問を理解したかどうかは疑わしい。 |
| 28t29 | 確認 | Dudaba que Pedro supiera la respuesta. | ペドロが答えを知っているかどうか疑わしく思っていた。 |
| 28t30 | 確認 | Dudaba que Pedro hubiera entendido la pregunta. | ペドロが質問を理解していたかどうか疑わしく思っていた。 |

## L29（p.342）命令法・命令文・知覚動詞

導入　Ten cuidado.

### A　注意・案内・勧誘

ten は tú、tome は usted、hablemos は勧誘。que＋接続法で第三者への指示もできる。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 29b01 | 必修 | Ten cuidado. | 気をつけて。 |
| 29b02 | 必修 | Tome asiento, por favor. | どうぞお座りください。 |
| 29b03 | 必修 | Que pase por aquí. | こちらを通るように伝えてください。 |
| 29b04 | 必修 | Hablemos en español. | スペイン語で話しましょう。 |
| 29b05 | 必修 | Que entre el siguiente paciente. | 次の患者さん、どうぞお入りください。 |
| 29t06 | 確認 | Ponga aquí su nombre, por favor. | ここにお名前をお書きください。 |
| 29t07 | 確認 | Haz la cama, por favor. | ベッドを整えてね。 |
| 29t08 | 確認 | Que pase el siguiente, por favor. | 次の方、どうぞお入りください。 |
| 29t09 | 確認 | Hablemos de otra cosa. | ほかのことを話そう。 |
| 29t10 | 確認 | Pasen por aquí, por favor. | 皆さん、こちらへどうぞ。 |

### B　花と上着

肯定命令は代名詞を末尾に付ける。否定命令は no と動詞の間に置く。se が誰を指すか問答で確認する。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 29b11 | 必修 | ¿Entrego las flores a Elena? No, no se las entregues. | エレナに花を渡そうか？　いや、彼女に渡さないで。 |
| 29b12 | 必修 | ¿Puedo quitarme la chaqueta? Sí, quítesela. | 上着を脱いでもいいですか？　はい、どうぞお脱ぎください。 |
| 29b13 | 必修 | ¿Lo decimos a la profesora Moreno? No, no se lo digan. | モレノ先生にそのことを言いましょうか？　いいえ、皆さん、先生には言わないでください。 |
| 29b14 | 必修 | No hable en japonés. | 日本語で話さないでください。 |
| 29t15 | 必修 | Siéntate aquí. | ここに座って。 |
| 29t16 | 確認 | No se lo cuentes a nadie. | そのことは誰にも言わないで。 |
| 29t17 | 確認 | Póntelo antes de salir. | 出かける前にそれを身に着けて。 |
| 29t18 | 確認 | No te lo pongas todavía. | まだそれを身に着けないで。 |
| 29t19 | 確認 | Deme el billete, por favor. | 切符を私に渡してください。 |
| 29t20 | 確認 | No os levantéis todavía. | 君たち、まだ立たないで。 |

### C　目撃と物音

通りを渡る出来事と、渡っている姿を比べる。両方が自然な場面もある。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 29b21 | 必修 | Vi a María cruzar la calle. | マリアが通りを渡るのを見た。 |
| 29t22 | 必修 | Vi a María cruzando la calle. | マリアが通りを渡っているところを見た。 |
| 29b23 | 必修 | Vi a un hombre extraño salir de la casa. | 見知らぬ男がその家から出るのを見た。 |
| 29t24 | 必修 | Oí a los niños cantar. | 子どもたちが歌うのを聞いた。 |
| 29t25 | 必修 | Oí ladrar al perro. | 犬がほえるのを聞いた。 |
| 29t26 | 確認 | Oí a mi hermana tocar el piano. | 妹がピアノを弾くのを聞いた。 |
| 29t27 | 確認 | Vimos a los niños entrar en la escuela. | 私たちは子どもたちが学校に入るのを見た。 |
| 29t28 | 確認 | ¿Has oído sonar el teléfono? | 電話が鳴るのが聞こえた？ |
| 29t29 | 確認 | La vi bailar en la fiesta. | パーティーで彼女が踊るのを見た。 |
| 29t30 | 確認 | Oí a alguien abrir la puerta. | 誰かがドアを開ける音を聞いた。 |

## L30（p.354）条件文・話法

導入　Si yo fuera usted, no compraría este coche.

### A　天気と時間

これからの現実的な条件は si＋直説法現在。仮定を置くときは si＋接続法過去と過去未来。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 30b01 | 必修 | Si llueve mañana, estaré en casa. | 明日雨が降ったら家にいるよ。 |
| 30b02 | 必修 | ¿Qué hará usted si mañana hace buen tiempo? | 明日天気がよければ何をなさいますか？ |
| 30b03 | 必修 | Iré a la playa. | 海に行きます。 |
| 30b04 | 必修 | Si yo fuera usted, no compraría este coche. | 私があなたならこの車は買いません。 |
| 30b05 | 必修 | ¿Qué harías si tuvieras tiempo? Visitaría a mi amigo. | 時間があったら君は何をする？　友人を訪ねるだろうね。 |
| 30t06 | 確認 | Si viviera cerca, iría a pie. | 近くに住んでいれば歩いて行くんだけど。 |
| 30t07 | 確認 | Si mañana llueve, nos quedaremos en casa. | 明日雨が降ったら私たちは家にいるよ。 |
| 30t08 | 確認 | Si supiera su número, la llamaría. | 彼女の番号を知っていれば電話するんだけど。 |
| 30t09 | 確認 | Si puedes, ven antes de las seis. | できれば6時前に来てね。 |
| 30t10 | 確認 | ¿Qué harías si perdieras el móvil? | もしスマホをなくしたら君ならどうする？ |

### B　旅行と仮想

過去の条件と結果を区別する。como si fuese は「まるで〜のように」。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 30b11 | 必修 | Si yo hubiera tenido tiempo, habría visitado Granada. | 時間があったらグラナダを訪ねていたのに。 |
| 30b12 | 必修 | ¿Qué habrías hecho si te hubieran robado el pasaporte entonces? | あのときパスポートを盗まれていたら、君はどうしただろう？ |
| 30b13 | 必修 | Habría pedido socorro. | 助けを求めていただろう。 |
| 30b14 | 必修 | Me trataban como si fuese hijo suyo. | 彼らは私をまるで自分の息子のように扱った。 |
| 30b15 | 必修 | José cantó como si fuera cantante profesional. | ホセはまるでプロの歌手のように歌った。 |
| 30t16 | 確認 | Si hubiéramos tomado un taxi, habríamos llegado antes. | 私たちがタクシーに乗っていればもっと早く着いたのに。 |
| 30t17 | 確認 | Si me lo hubieras dicho, habría preparado más comida. | 君がそれを言ってくれていたらもっと料理を作ったのに。 |
| 30t18 | 確認 | Habría ido a la playa si no hubiera llovido. | 雨が降らなければ海に行ったのに。 |
| 30t19 | 確認 | Me miró como si no me conociera. | 彼はまるで私を知らないかのように私を見た。 |
| 30t20 | 確認 | ¿Qué habrías hecho si hubieras perdido el pasaporte? | もしパスポートをなくしていたら君はどうしただろう？ |

### C　伝言と質問

後日の報告では mañana が al día siguiente に変わる。preguntar si の si は「〜かどうか」。

| ID | 用途 | 西語 | 和訳 |
|---|---|---|---|
| 30t21 | 必修 | Luis me dijo: «Te llamaré mañana». | ルイスは私に「明日君に電話するよ」と言った。 |
| 30t22 | 必修 | Luis me dijo que me llamaría al día siguiente. | ルイスは翌日私に電話すると言った。 |
| 30b23 | 必修 | Carlos me preguntó si quería tomar vino. | カルロスは私にワインを飲みたいかと尋ねた。 |
| 30b24 | 必修 | Tomás le preguntó a Elena si quería casarse con él. | トマスはエレナに自分と結婚したいかと尋ねた。 |
| 30t25 | 必修 | Ana me pidió que la llamara. | アナは私に、アナに電話してほしいと頼んだ。 |
| 30t26 | 確認 | Marta dijo que había perdido las llaves. | マルタは鍵をなくしたと言った。 |
| 30t27 | 確認 | Pablo dijo: «Hoy trabajo en casa». | パブロは「今日は家で仕事をする」と言った。 |
| 30t28 | 確認 | Pablo dijo que ese día trabajaba en casa. | パブロはその日は家で仕事をすると言った。 |
| 30t29 | 確認 | Eva me preguntó si tenía tiempo. | エバは私に時間があるかと尋ねた。 |
| 30t30 | 確認 | Mi padre me pidió que cerrara la puerta. | 父は私にドアを閉めるよう頼んだ。 |

