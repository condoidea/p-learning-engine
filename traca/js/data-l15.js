/* ¡TRACA! 第15課：線過去（と、点過去との使い分け）
 *  POINTS  ツボ（学習項目）。並び＝教える順。note は「つぎへ」で1つずつ出る。see＝最初に見せる文。ex＝移動中に流す仲間の文
 *  SENT    例文。src: book＝教材の原音／tts＝足した音声（音声は traca/audio/<id>.mp3）
 *  QS      問題。r: m＝見本の文で（覚えたことの確かめ）／x＝別の文で（「覚えた」と数えるのはこちら）
 *          gap＝空所。opts の先頭が正解、ほかは [形, なぜちがうか]
 *          two＝空所2つ（[正解, まちがい, なぜ]）。ear＝音だけ聞いて意味をえらぶ
 *  PAIRS   移動中モードで続けて流す、対になる文 */
(function (root) {
  'use strict';
  var POINTS = [
    { id: 'aba', ico: '🧨', col: '#ff5d73', name: '-ar 動詞の線過去', short: 'trabajaba', see: ['b05', 'b04'], ex: ['b06', 'b10'],
      note: [
        '<b>trabajabas</b> は「（前は）働いていた」。昔しばらく続いていたことを言う形で、<b>線過去</b>と呼びます。',
        { t: ['trabajar（働く）', [['私', 'trabaj<b>aba</b>'], ['君', 'trabaj<b>abas</b>'], ['彼・彼女・あなた', 'trabaj<b>aba</b>'], ['私たち', 'trabaj<b>ábamos</b>'], ['君たち', 'trabaj<b>abais</b>'], ['彼ら・あなたたち', 'trabaj<b>aban</b>']]] },
        '「私」と「彼・彼女・あなた」は同じ形。だれのことかは、yo や名前、話の流れで分かります。',
        '´ が付くのは「私たち」の <b>-ábamos</b> だけ。'
      ] },
    { id: 'ia', ico: '🎇', col: '#ffb02e', name: '-er・-ir 動詞の線過去', short: 'vivía', see: ['b02', 'b08'], ex: [],
      note: [
        '-er 動詞と -ir 動詞は、どちらも同じ語尾 <b>-ía</b> の仲間を使います。',
        { t: ['vivir（住む）', [['私', 'viv<b>ía</b>'], ['君', 'viv<b>ías</b>'], ['彼・彼女・あなた', 'viv<b>ía</b>'], ['私たち', 'viv<b>íamos</b>'], ['君たち', 'viv<b>íais</b>'], ['彼ら・あなたたち', 'viv<b>ían</b>']]] },
        '´ は、6つの形の <b>í</b> 全部に付きます。',
        '現在形で途中の音が変わる動詞も、線過去では変わりません。<br>duermo（私は眠る）→ <b>dormía</b><br>tienes（君は持っている）→ <b>tenías</b>'
      ] },
    { id: 'irr', ico: '⭐', col: '#ffe45c', name: '不規則は3つだけ', short: 'era・iba・veía', see: ['b01', 'b14'], ex: [],
      note: [
        '線過去で規則どおりにならない動詞は、<b>ser・ir・ver</b> の3つだけです。',
        { t3: [['', 'ser', 'ir', 'ver'], ['私', 'era', 'iba', 'veía'], ['君', 'eras', 'ibas', 'veías'], ['彼・彼女・あなた', 'era', 'iba', 'veía'], ['私たち', 'éramos', 'íbamos', 'veíamos'], ['君たち', 'erais', 'ibais', 'veíais'], ['彼ら・あなたたち', 'eran', 'iban', 'veían']] },
        'era と iba は、「私たち」だけ ´ が付きます（<b>éramos・íbamos</b>）。',
        'ver は e が残ります。vía ではなく <b>veía</b>。'
      ] },
    { id: 'uso', ico: '🔁', col: '#4fd6ff', name: '「いつも」か「そのとき」か', short: 'íbamos ／ fuimos', see: ['b19', 'b02'], ex: ['b17'],
      note: [
        '昔の<b>いつもの習慣</b>や、<b>そのころの様子</b>は、線過去で言います。',
        '<b>そのとき起きて、終わったこと</b>は、点過去（comí・fui など）で言います。',
        { t: ['よくいっしょに使う言葉', [['線過去', 'antes（前は）<br>de niño / de niña（子どものころ）<br>cada año（毎年）<br>en aquel tiempo（そのころ）<br>todos los días（毎日）<br>los sábados（毎週土曜日）'], ['点過去', 'ayer（昨日）<br>anoche（昨夜）<br>la semana pasada（先週）']]] },
        'los sábados は「毎週土曜日」、el sábado pasado は「この前の土曜日」です。'
      ] },
    { id: 'edad', ico: '🕙', col: '#b98cff', name: '過去の年齢と時刻', short: 'tenía 14 años', see: ['b22', 'b13'], ex: [],
      note: [
        '「14歳だった」は <b>tenía</b> catorce años、「小さかった」は <b>era</b> pequeña と、線過去で言います。',
        '引っ越したとき、もう14歳の<b>途中</b>にいました。14歳が始まった・終わったという話ではないので、線過去です。',
        '「〜時だった」も線過去です。1時は <b>era</b> la una、2時からは <b>eran</b> las dos、eran las tres…'
      ] },
    { id: 'mien', ico: '🎏', col: '#5fe39a', name: 'mientras（〜しているあいだ）', short: 'mientras', see: ['b04', 'b11'], ex: [],
      note: [
        '<b>mientras</b> は「〜しているあいだ」。',
        '母の料理と、私の勉強が、<b>同じ時間に並んで続いて</b>いました。<br>cocin<b>aba</b> ／ estudi<b>aba</b>',
        '2つのことが並んで続いていたときは、<b>両方とも線過去</b>です。片方が途中で起きたことなら、そちらは点過去になります（次のツボ）。'
      ] },
    { id: 'cuan', ico: '📞', col: '#ff8ad1', name: '途中で何かが起きた', short: 'Sonó … comíamos', see: ['b03', 'b09'], ex: [],
      note: [
        '食事は、電話が鳴る前から続いていました。<b>続いていたこと → 線過去</b>（com<b>íamos</b>）',
        '電話は、その途中で鳴りました。<b>起きたこと → 点過去</b>（son<b>ó</b>）',
        'どちらを先に言ってもかまいません。文の順番ではなく、「前から続いていたのはどっち？」で決めます。'
      ] },
    { id: 'lim', ico: '🧱', col: '#f4f1ff', name: '区切ったら点過去', short: 'viví tres años', see: ['b21', 'b22'], ex: [],
      note: [
        '日本語では「いつまで住んで<b>いた</b>の？」。でもスペイン語は <b>vivisteis</b> と点過去です。',
        '「いつまで」と<b>終わりを区切って</b>、住んだ期間をひとまとめに見ているからです。こういうときは、ふつう点過去を使います。',
        { t: ['区切る言葉', [['長さ', 'tres años（3年間）<br>durante dos años（2年間）<br>toda la semana（1週間ずっと）'], ['終わり', '¿Hasta cuándo…?（いつまで）'], ['回数', 'dos veces（2回）']]] },
        '「引っ越した」のように、そのとき起きて終わったことも点過去です（nos traslad<b>amos</b>）。',
        'ただし、いつもの習慣の中の長さなら線過去です。<br>「毎日2時間勉強していた」＝ <b>estudiaba</b> dos horas cada día'
      ] }
  ];

  var SENT = {}, PAIRS = [['t17', 't16'], ['t19', 't18'], ['t37', 't36'], ['t39', 't38']];
  function S(id, es, ja) { SENT[id] = { id: id, es: es, ja: ja, src: id[0] === 'b' ? 'book' : 'tts' }; }
  /* 教材の原音（文型・例文・会話） */
  S('b01', 'Yo iba a la oficina en coche.', '私は車で会社に通っていました。');
  S('b02', 'De niño, Carlos vivía en Colombia.', 'カルロスは子どものころ、コロンビアに住んでいました。');
  S('b03', 'Sonó el teléfono cuando comíamos.', '私たちが食事をしていたとき、電話が鳴りました。');
  S('b04', 'Mientras mi madre cocinaba, yo estudiaba.', '母が料理をしているあいだ、私は勉強していました。');
  S('b05', '¿Dónde trabajabas antes?', '君は前、どこで働いていたの？');
  S('b06', 'Trabajaba en el gobierno.', '私は政府で働いていました。');
  S('b07', '¿Dónde vivían ustedes de niños?', 'あなたたちは子どものころ、どこに住んでいましたか。');
  S('b08', 'Vivíamos en Los Ángeles.', '私たちはロサンゼルスに住んでいました。');
  S('b09', '¿Qué hacía Mario cuando lo visitaste?', '（あの日）君が訪ねたとき、マリオは何をしていたの？');
  S('b10', 'Estudiaba japonés.', '彼は日本語を勉強していました。');
  S('b11', '¿Dónde estabais mientras yo hacía compras?', '私が買い物をしているあいだ、君たちはどこにいたの？');
  S('b12', 'Estábamos en una cafetería.', '私たちは喫茶店にいました。');
  S('b13', 'Aquí vivía yo cuando era pequeña.', '小さかったころ、私はここに住んでいました。');
  S('b14', 'Aquella era nuestra casa.', 'あれが私たちの家でした。');
  S('b15', 'En aquel tiempo, la vida en este pueblo era tranquila.', 'そのころ、この村の暮らしは静かでした。');
  S('b16', 'Ibas a la escuela, ¿no?', '君は学校に通っていたんだよね？');
  S('b17', 'Antes estaba en aquella esquina.', '（学校は）前は、あの角にありました。');
  S('b18', '¿Estudiabas mucho?', '君はよく勉強していた？');
  S('b19', '¿Qué hacías los fines de semana?', '君は、週末はいつも何をしていたの？');
  S('b20', 'Como yo pertenecía a un club de fútbol para niñas, jugaba al fútbol con mis compañeras los sábados por la mañana.', '女子サッカークラブにいたので、土曜の午前はいつも仲間とサッカーをしていました。');
  S('b21', '¿Hasta cuándo vivisteis aquí?', '君たちは、いつまでここに住んでいたの？');
  S('b22', 'Cuando tenía catorce años, nos trasladamos a Madrid.', '私が14歳のとき、私たちはマドリードに引っ越しました。');
  /* 足した文（Gemini TTS） */
  S('t01', 'Mi abuelo hablaba poco.', '祖父は、口数の少ない人でした。');
  S('t02', 'De niños jugábamos en el parque.', '私たちは子どものころ、公園で遊んでいました。');
  S('t03', 'Vosotros cantabais en el coro.', '君たちは合唱団で歌っていたね。');
  S('t04', 'Mis padres trabajaban en un hotel.', '私の両親はホテルで働いていました。');
  S('t05', 'Yo escuchaba la radio todas las noches.', '私は毎晩、ラジオを聞いていました。');
  S('t06', 'Mi hermana tenía un gato negro.', '姉は黒い猫を飼っていました。');
  S('t07', 'Antes leíamos muchos libros.', '私たちは、前は本をたくさん読んでいました。');
  S('t08', '¿Qué bebíais en las fiestas?', '君たちは、パーティーでいつも何を飲んでいたの？');
  S('t09', 'Los niños dormían en esta habitación.', '子どもたちは、この部屋で寝ていました。');
  S('t10', 'Yo salía con mis amigos los domingos.', '私は、日曜日はいつも友だちと出かけていました。');
  S('t11', 'Mis abuelos eran profesores.', '私の祖父母は先生でした。');
  S('t12', 'Nosotros íbamos al cine todos los sábados.', '私たちは毎週土曜日、映画館に行っていました。');
  S('t13', 'De niña, Lola veía la tele en la cocina.', 'ロラは子どものころ、台所でテレビを見ていました。');
  S('t14', '¿Erais amigos en el instituto?', '君たちは、高校のとき友だちだったの？');
  S('t15', 'Desde aquí veíamos el mar.', '私たちは、（前は）ここから海が見えていました。');
  S('t16', 'Cada verano íbamos a la playa.', '私たちは、夏はいつも海に行っていました。');
  S('t17', 'El verano pasado fuimos a la playa.', '私たちは、去年の夏、海に行きました。');
  S('t18', 'Antes comía carne, pero ahora no.', '私は、前は肉を食べていたけれど、今は食べません。');
  S('t19', 'Ayer comí carne en casa de Ana.', '私は昨日、アナの家で肉を食べました。');
  S('t20', 'Eran las diez cuando llegué a casa.', '私が家に着いたとき、10時でした。');
  S('t21', 'Era la una cuando salimos del restaurante.', '私たちがレストランを出たとき、1時でした。');
  S('t22', 'Mi madre tenía veinte años cuando conoció a mi padre.', '母は、父と知り合ったとき20歳でした。');
  S('t23', 'Cuando era joven, mi padre vivía en Chile.', '父は若いころ、チリに住んでいました。');
  S('t24', 'Mientras ella dormía, yo preparaba el desayuno.', '彼女が寝ているあいだ、私は朝食の用意をしていました。');
  S('t25', 'Yo leía mientras los niños jugaban.', '子どもたちが遊んでいるあいだ、私は本を読んでいました。');
  S('t26', 'Mientras esperaba el autobús, hablaba con un vecino.', 'バスを待っているあいだ、私は近所の人と話していました。');
  S('t27', 'Mi padre conducía mientras yo miraba el mapa.', '私が地図を見ているあいだ、父は運転していました。');
  S('t28', 'Cuando llegué a casa, mi hijo dormía.', '（昨日）私が家に着いたとき、息子は寝ていました。');
  S('t29', 'Veíamos la tele cuando se fue la luz.', '私たちがテレビを見ていたとき、停電しました。');
  S('t30', 'Empezó a llover cuando paseábamos por el parque.', '私たちが公園を散歩していたとき、雨が降りだしました。');
  S('t31', 'Caminaba por la calle cuando vi a Marta.', '私が通りを歩いていたとき、マルタを見かけました。');
  S('t32', 'Viví tres años en Colombia.', '私はコロンビアに3年間住みました。');
  S('t33', 'Estudié chino durante dos años.', '私は2年間、中国語を勉強しました。');
  S('t34', 'Estuve enfermo toda la semana.', '私は1週間ずっと病気でした。');
  S('t35', 'Leí esa novela dos veces.', '私はその小説を2回読みました。');
  S('t36', 'Trabajaba en un banco.', '私は（前は）銀行で働いていました。');
  S('t37', 'Trabajo en un banco.', '私は（今）銀行で働いています。');
  S('t38', 'Vivíamos en el centro.', '私たちは（前は）町の中心に住んでいました。');
  S('t39', 'Vivimos en el centro.', '私たちは（今）町の中心に住んでいます。');

  var QS = [];
  function gap(p, r, s, opts, n) { QS.push({ id: p + '.' + s + (n || ''), k: 'gap', p: p, r: r, s: s, opts: opts }); }
  function two(p, r, s, bl) { QS.push({ id: p + '.' + s, k: 'two', p: p, r: r, s: s, bl: bl }); }
  function ear(p, r, s, q, opts) { QS.push({ id: p + '.' + s + '.ear', k: 'ear', p: p, r: r, s: s, q: q, opts: opts }); }
  function now(w) { return [w, w.toLowerCase() + ' は現在形。今のことになる。']; }

  /* 🧨 -ar */
  gap('aba', 'm', 'b05', [['trabajabas'], ['trabajabais', '-abais は「君たち」の形。'], ['trabajaban', '-aban は「彼ら・あなたたち」の形。'], now('trabajas')]);
  gap('aba', 'm', 'b04', [['cocinaba'], ['cocinía', 'cocinar は -ar 動詞。-aba の仲間を使う。'], ['cocinaban', '-aban は「彼ら」の形。母は1人。'], now('cocina')]);
  gap('aba', 'm', 'b18', [['Estudiabas'], ['Estudiaba', '-aba は「私・彼・彼女・あなた」の形。君なら s が付く。'], ['Estudiabais', '-abais は「君たち」の形。'], now('Estudias')]);
  gap('aba', 'm', 'b12', [['Estábamos'], ['Estabamos', '「私たち」の -ábamos には ´ が付く。'], ['Estabais', '-abais は「君たち」の形。'], ['Estaban', '-aban は「彼ら・あなたたち」の形。']]);
  gap('aba', 'x', 't01', [['hablaba'], ['hablaban', '-aban は「彼ら」の形。祖父は1人。'], ['hablía', 'hablar は -ar 動詞。-aba の仲間を使う。'], now('habla')]);
  gap('aba', 'x', 't02', [['jugábamos'], ['jugabamos', '「私たち」の -ábamos には ´ が付く。'], ['jugabais', '-abais は「君たち」の形。'], ['jugaban', '-aban は「彼ら・あなたたち」の形。']]);
  gap('aba', 'x', 't03', [['cantabais'], ['cantábais', '´ が付くのは「私たち」の -ábamos だけ。'], ['cantabas', '-abas は「君」1人の形。'], ['cantaban', '-aban は「彼ら・あなたたち」の形。vosotros には -abais。']]);
  gap('aba', 'x', 't04', [['trabajaban'], ['trabajaba', '-aba は1人の形。両親は2人。'], ['trabajían', 'trabajar は -ar 動詞。-aba の仲間を使う。'], now('trabajan')]);
  ear('aba', 'x', 't36', 'いつの話？', [['前は、銀行で働いていた'], ['今、銀行で働いている', 'それなら Trabajo。聞こえたのは Trabaj<b>aba</b>。'], ['これから、銀行で働く', 'Trabaj<b>aba</b> は、過去に続いていたこと。']]);
  ear('aba', 'x', 't37', 'いつの話？', [['今、銀行で働いている'], ['前は、銀行で働いていた', 'それなら Trabaj<b>aba</b>。聞こえたのは Trabaj<b>o</b>。'], ['昨日だけ、銀行で働いた', 'Trabaj<b>o</b> は現在形。過去の話ではない。']]);

  /* 🎇 -er・-ir */
  gap('ia', 'm', 'b02', [['vivía'], ['viviba', '-aba の仲間は -ar 動詞の語尾。vivir は -ía。'], ['vivían', '-ían は「彼ら」の形。カルロスは1人。'], now('vive')]);
  gap('ia', 'm', 'b08', [['Vivíamos'], ['Viviamos', '-ía の仲間は、í に必ず ´ が付く。'], ['Vivíais', '-íais は「君たち」の形。'], ['Vivían', '-ían は「彼ら・あなたたち」の形。']]);
  gap('ia', 'm', 'b07', [['vivían'], ['vivíais', '-íais は vosotros（君たち）の形。ustedes には -ían。'], ['vivía', '-ía は1人の形。ustedes は2人以上。'], now('viven')]);
  gap('ia', 'm', 'b19', [['hacías'], ['hacía', '-ía は「私・彼・彼女・あなた」の形。君なら s が付く。'], ['hacíais', '-íais は「君たち」の形。'], now('haces')]);
  gap('ia', 'x', 't06', [['tenía'], ['teniba', '-aba の仲間は -ar 動詞の語尾。tener は -ía。'], ['tenían', '-ían は「彼ら」の形。姉は1人。'], now('tiene')]);
  gap('ia', 'x', 't07', [['leíamos'], ['leiamos', '-ía の仲間は、í に必ず ´ が付く。'], ['leíais', '-íais は「君たち」の形。'], ['leían', '-ían は「彼ら・あなたたち」の形。']]);
  gap('ia', 'x', 't08', [['bebíais'], ['bebías', '-ías は「君」1人の形。'], ['bebían', '-ían は「彼ら・あなたたち」の形。君たち（vosotros）は -íais。'], now('bebéis')]);
  gap('ia', 'x', 't09', [['dormían'], ['durmían', '線過去では、途中の音は変わらない。dorm- のまま。'], ['dormía', '-ía は1人の形。子どもたちは2人以上。'], now('duermen')]);
  gap('ia', 'x', 't10', [['salía'], ['saliba', '-aba の仲間は -ar 動詞の語尾。salir は -ía。'], ['salías', '-ías は「君」の形。yo には -ía。'], now('salgo')]);
  ear('ia', 'x', 't38', 'いつの、だれの話？', [['前は、私たちが住んでいた'], ['今、私たちが住んでいる', 'それなら Vivimos。聞こえたのは Viv<b>íamos</b>。'], ['前は、彼らが住んでいた', 'それなら Viv<b>ían</b>。聞こえたのは Viv<b>íamos</b>。']]);

  /* ⭐ ser・ir・ver */
  gap('irr', 'm', 'b01', [['iba'], ['ía', 'ir は規則どおりにならない。yo は iba。'], ['era', 'era は ser（〜だ）の線過去。'], now('voy')]);
  gap('irr', 'm', 'b16', [['Ibas'], ['Iba', 'iba は「私・彼・彼女・あなた」の形。君なら s が付く。'], ['Eras', 'eras は ser（〜だ）の線過去。「通う」は ir。'], now('Vas')]);
  gap('irr', 'm', 'b14', [['era'], ['eran', 'eran は2つ以上のときの形。家は1軒。'], ['iba', 'iba は ir（行く）の線過去。'], now('es')]);
  gap('irr', 'm', 'b15', [['era'], ['eran', 'eran は2つ以上のときの形。la vida は単数。'], ['iba', 'iba は ir（行く）の線過去。'], now('es')]);
  gap('irr', 'x', 't11', [['eran'], ['era', 'era は1人の形。祖父母は2人。'], ['iban', 'iban は ir（行く）の線過去。'], now('son')]);
  gap('irr', 'x', 't12', [['íbamos'], ['ibamos', '「私たち」の íbamos には ´ が付く。'], ['éramos', 'éramos は ser（〜だ）の線過去。'], now('vamos')]);
  gap('irr', 'x', 't13', [['veía'], ['vía', 'ver の線過去は e が残って veía。'], ['veían', 'veían は「彼ら」の形。ロラは1人。'], now('ve')]);
  gap('irr', 'x', 't14', [['Erais'], ['Eras', 'eras は「君」1人の形。'], ['Ibais', 'ibais は ir（行く）の線過去。'], now('Sois')]);
  gap('irr', 'x', 't15', [['veíamos'], ['víamos', 'ver の線過去は e が残って veíamos。'], ['veiamos', 'í には必ず ´ が付く。'], now('vemos')]);
  ear('irr', 'x', 't11', '祖父母の仕事は？', [['前は、先生だった'], ['今、先生をしている', 'それなら son。聞こえたのは <b>eran</b>。'], ['これから、先生になる', '<b>eran</b> は過去の話。']]);

  /* 🔁 いつも／1回 */
  gap('uso', 'm', 'b19', [['hacías'], ['hiciste', 'hiciste（点過去）は、そのとき起きて終わったこと。ここは「いつも」の習慣。'], now('haces')]);
  gap('uso', 'm', 'b02', [['De niño'], ['Ayer', 'ayer は「昨日」。訳は「子どものころ」。'], ['Ahora', 'ahora は「今」。訳は「子どものころ」。']]);
  gap('uso', 'm', 'b20', [['jugaba'], ['jugué', 'jugué（点過去）は、そのとき起きて終わったこと。los sábados は「毎週土曜日」の習慣。'], now('juego')]);
  gap('uso', 'x', 't16', [['íbamos'], ['fuimos', 'fuimos（点過去）は、行って終わったこと。ここは「いつも」の習慣。'], now('vamos')]);
  gap('uso', 'x', 't17', [['fuimos'], ['íbamos', 'íbamos（線過去）は、いつもの習慣。ここは、去年の夏に行って終わったこと。'], now('vamos')]);
  gap('uso', 'x', 't18', [['comía'], ['comí', 'comí（点過去）は、食べて終わったこと。ここは、前の習慣。'], now('como')]);
  gap('uso', 'x', 't19', [['comí'], ['comía', 'comía（線過去）は、いつもの習慣。ここは、昨日食べて終わったこと。'], now('como')]);
  gap('uso', 'x', 't05', [['escuchaba'], ['escuché', 'escuché（点過去）は、聞いて終わったこと。todas las noches は「毎晩」の習慣。'], now('escucho')]);
  ear('uso', 'x', 't16', '海に行ったのは？', [['夏は、いつも'], ['去年の夏だけ', 'それなら fuimos。聞こえたのは <b>íbamos</b>。'], ['今年の夏に行く予定', '<b>íbamos</b> は過去の話。']]);
  ear('uso', 'x', 't17', '海に行ったのは？', [['去年の夏だけ'], ['夏は、いつも', 'それなら íbamos。聞こえたのは <b>fuimos</b>。'], ['今年の夏に行く予定', '<b>fuimos</b> は過去の話。']]);

  /* 🕙 年齢・時刻 */
  gap('edad', 'm', 'b22', [['tenía'], ['tuve', 'tuve（点過去）だと「14歳になった」という出来事に聞こえる。訳は、14歳の途中にいたとき。'], ['era', '年齢は ser ではなく tener で言う。'], now('tengo')]);
  gap('edad', 'm', 'b13', [['era'], ['fui', '「小さかったころ」は続いていた状態なので、線過去。'], ['tenía', '「小さい」は ser ＋ pequeña で言う。'], now('soy')]);
  gap('edad', 'x', 't20', [['Eran'], ['Era', 'era la una なら era。10時は las diez と複数なので eran。'], ['Fueron', '過去の時刻は線過去で言う。'], now('Son')]);
  gap('edad', 'x', 't21', [['Era'], ['Eran', 'eran は2時から。1時は la una と単数。'], ['Fue', '過去の時刻は線過去で言う。'], now('Es')]);
  gap('edad', 'x', 't22', [['tenía'], ['tuvo', 'tuvo（点過去）だと「20歳になった」という出来事に聞こえる。訳は、20歳の途中にいたとき。'], ['era', '年齢は ser ではなく tener で言う。'], now('tiene')]);
  gap('edad', 'x', 't23', [['era'], ['fue', '「若かったころ」は続いていた状態なので、線過去。'], ['tenía', '「若い」は ser ＋ joven で言う。'], now('es')]);

  /* 🎏 mientras */
  gap('mien', 'm', 'b04', [['estudiaba'], ['estudié', 'estudié（点過去）だと「勉強した」と、終わったことになる。ここは、並んで続いていたこと。'], now('estudio')], 'b');
  gap('mien', 'm', 'b11', [['mientras'], ['hasta', 'hasta は「〜まで」。訳は「〜しているあいだ」。'], ['antes', 'antes は「前は」。訳は「〜しているあいだ」。']]);
  gap('mien', 'x', 't24', [['dormía'], ['durmió', 'durmió（点過去）だと「寝た」と、終わったことになる。ここは、寝ている途中。'], now('duerme')]);
  gap('mien', 'x', 't25', [['jugaban'], ['jugaron', 'jugaron（点過去）だと「遊んだ」と、終わったことになる。ここは、並んで続いていたこと。'], now('juegan')]);
  gap('mien', 'x', 't26', [['Mientras'], ['Hasta', 'hasta は「〜まで」。訳は「〜しているあいだ」。'], ['Antes', 'antes は「前は」。訳は「〜しているあいだ」。']]);
  gap('mien', 'x', 't27', [['conducía'], ['condujo', 'condujo（点過去）だと「運転した」と、終わったことになる。ここは、並んで続いていたこと。'], now('conduce')]);
  ear('mien', 'x', 't25', '「私」は何をしていた？', [['子どもたちが遊ぶあいだ、本を読んでいた'], ['子どもたちと遊んでいた', '遊んでいた（jugaban）のは los niños。'], ['子どもたちに、本を読ませていた', '読んでいた（leía）のは yo。']]);

  /* 📞 途中で起きた：続いていたこと＋起きたこと */
  var EV = ' は線過去。訳は、途中で<b>起きたこと</b>なので点過去。', BG = ' は点過去。訳は、前から<b>続いていたこと</b>なので線過去。';
  two('cuan', 'm', 'b03', [['Sonó', 'Sonaba', 'sonaba' + EV], ['comíamos', 'comimos', 'comimos' + BG]]);
  two('cuan', 'm', 'b09', [['hacía', 'hizo', 'hizo' + BG], ['visitaste', 'visitabas', 'visitabas' + EV]]);
  two('cuan', 'x', 't28', [['llegué', 'llegaba', 'llegaba' + EV], ['dormía', 'durmió', 'durmió' + BG]]);
  two('cuan', 'x', 't29', [['Veíamos', 'Vimos', 'vimos' + BG], ['fue', 'iba', 'iba' + EV]]);
  two('cuan', 'x', 't30', [['Empezó', 'Empezaba', 'empezaba' + EV], ['paseábamos', 'paseamos', 'paseamos' + BG]]);
  two('cuan', 'x', 't31', [['Caminaba', 'Caminé', 'caminé' + BG], ['vi', 'veía', 'veía' + EV]]);
  ear('cuan', 'x', 't28', '息子が寝たのは？', [['私が着くより前'], ['私が着いたあと', 'それなら durmió。聞こえたのは <b>dormía</b>（もう寝ていた）。'], ['まだ寝ていない', '<b>dormía</b> は「寝ていた」。']]);

  /* 🧱 区切ったら点過去 */
  gap('lim', 'm', 'b21', [['vivisteis'], ['vivíais', '「いつまで」と、終わりまでをひとまとめに聞いているので、点過去。'], now('vivís')]);
  gap('lim', 'm', 'b22', [['trasladamos'], ['trasladábamos', '引っ越しは、そのとき起きて終わったことなので、点過去。'], ['trasladaron', '-aron は「彼ら」の形。nos が付く「私たち」は -amos。']], 'b');
  gap('lim', 'x', 't32', [['Viví'], ['Vivía', 'tres años と長さを区切って、ひとまとめに言っているので、点過去。'], now('Vivo')]);
  gap('lim', 'x', 't33', [['Estudié'], ['Estudiaba', 'durante dos años と長さを区切って、ひとまとめに言っているので、点過去。'], now('Estudio')]);
  gap('lim', 'x', 't34', [['Estuve'], ['Estaba', 'toda la semana と長さを区切って、ひとまとめに言っているので、点過去。'], now('Estoy')]);
  gap('lim', 'x', 't35', [['Leí'], ['Leía', 'dos veces と回数を区切っているので、点過去。'], now('Leo')]);
  ear('lim', 'x', 't32', 'コロンビアには？', [['3年間住んで、もう終わった'], ['住んで、今3年目', 'Viv<b>í</b> は点過去。終わったこと。'], ['3年後に住む', 'Viv<b>í</b> は点過去。過去のこと。']]);

  var D = { lesson: 15, title: '線過去', POINTS: POINTS, SENT: SENT, QS: QS, PAIRS: PAIRS };
  if (typeof module !== 'undefined') module.exports = D;
  (root.TRACA_LESSONS = root.TRACA_LESSONS || {})[15] = D;
})(typeof window !== 'undefined' ? window : globalThis);
