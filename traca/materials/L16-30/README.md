# ¡TRACA! 第16〜30課 ｜ 教材構成・必修例文の校閲稿

2026-12-17 作成。[Issue #11](https://github.com/condoidea/p-learning-engine/issues/11) で合意した制作資料。同日、学習用に校閲。アプリ未登録。

## 目的と位置づけ
2026-12-17 に学習者から受領した『新・スペイン語レッスン 初級』L16〜30の学習項目と目次写真をもとに、TRACA後半の教材を設計する。#8 の続き。既存の `docs/apps/traca.md` と `traca/materials/L01-14/` の制作方式を踏襲する。必修225文（各課5文×3セット）を校閲し、各セットに確認例を1文ずつ追加した。確認例45文は確認文の候補。残りの確認文・和訳・カード・音声は未制作。教材原音との照合も未実施。
 
## 共通設計
- 文法が難しくなるほど語彙は簡単に。基本語を再利用し、初見語彙の負荷と文法の負荷を分離する。
- セット1で形と基本的意味、2で近い形・用法との対比、3で身近な場面への応用。ただし課の項目に合わせて調整。
- 対比文は連続して配置し、PAIRSに登録できるようにする。単独の和訳からも意味が分かるようにし、必要なら状況説明を添える。
- 確認文は各セット4〜5文を目安（計180〜225文、必要なら追加）。必修文の名詞だけの置換に終わらせず、主語・肯否・人称・場面を変える。対比の判断を別の文で再現できることを重視。
- 誤答選択肢に別の自然な正解を入れない。特に関係詞の代替可能性、時制の地域差、主語の一致・不一致、時制の照応を確認。訳からは自由語順部分をpreにする。訳だけで正解を限定できない対比はディクテーション／文法メモ中心に扱う。
- 接続法を単なる「不確実」と説明しない。希望・働きかけ・感情・評価・否定的判断・対象の特定性・目的・未来の時などの構文と、話者が何を述べているかを対比。
- 用法①〜④の具体的な分類は目次から判別できないのでL24〜26の割り振りは仮。本文の細目が得られたら修正。目次の範囲と追加した対比を区別する。
- 既存音声の原文、区間、ASR、試聴を確認してからbook/ttsを確定する。下記例文は原音ありと仮定しない。各課の原音を可能なら必修に含め、未カバー項目はTTSで補完。音声のない課は公開しない。

## L16（p.194）過去分詞・現在完了・ser＋過去分詞
A：過去分詞の形（規則・不規則、haberでは一致しない）
1. He comido.
2. ¿Has terminado?
3. Ana ha escrito una carta.
4. Hemos hecho la cena.
5. Han escrito dos cartas.

B：現在完了（経験・現在に関係する結果・今日と昨日の対比。スペインでの典型的な使い方）
1. He estado en España dos veces.
2. Nunca he probado este plato.
3. Hoy he perdido las llaves.
4. Ayer perdí las llaves.
5. Todavía no hemos comido.

C：能動・受身・結果状態の区別（最後は補助的な対比）
1. Ana abrió la puerta.
2. La puerta fue abierta por Ana.
3. La puerta está abierta.
4. Ana escribió las cartas.
5. Las cartas fueron escritas por Ana.

確認重点：visto/dicho/puesto、haberとserの後の一致、現在完了と点過去（地域差に注意）。

学習メモ：A5とCでは cartas を共通にし、han escrito の不変化と fueron escritas の一致を聞き比べる。C1〜3は「開けた／開けられた／開いている」。

確認例（各セット1文）
- A：Todavía no he puesto la mesa.
- B：¿Has visto alguna vez la nieve?
- C：Las entradas fueron vendidas en una hora.

## L17（p.206）過去完了・関係代名詞que
A：過去の基準時より前
1. Cuando llegué, Ana ya había salido.
2. Cuando llegué, Ana salió.
3. Cuando llamé, ya habían cenado.
4. No pude entrar porque había perdido la llave.
5. Nunca había visto el mar antes de aquel viaje.

B：queが主語・直接目的語になる関係節
1. El chico que vive aquí es mi amigo.
2. El chico que conocí ayer vive aquí.
3. El libro que compré ayer es muy bueno.
4. La película que vimos ayer era divertida.
5. Los zapatos que me regalaste son cómodos.

C：両者の応用・時間の比較
1. He leído el libro que me diste.
2. Cuando llamaste, ya había leído el libro que me diste.
3. El tren que tomamos salió a las ocho.
4. Cuando llegamos a la estación, el tren ya había salido.
5. La comida que había preparado Ana estaba fría.

確認重点：過去完了の基準時、queの先行詞と節内の役割。過去完了を単に古い過去と教えない。

学習メモ：A1は到着時にはすでに不在、A2は到着したところで外出。B1・2では同じ chico が「住む人」「私が知り合った相手」に変わる。

確認例（各セット1文）
- A：Cuando empezó la clase, todavía no había desayunado.
- B：La foto que buscas está en mi móvil.
- C：No encontré el dinero que había guardado en el cajón.

## L18（p.216）定冠詞＋que/cual、quien(es)、lo que/lo cual、関係代名詞のまとめ
A：前置詞と関係代名詞
1. El amigo con el que fui al cine vive aquí.
2. La amiga con la que fui al cine vive aquí.
3. Esta es la casa en la que viví.
4. Este es el tema del que hablamos ayer.
5. La persona a la que llamaste es mi hermana.

B：人・定冠詞＋cual（比較、やや改まった表現）
1. Ana, quien vive en Madrid, viene mañana.
2. La mujer con quien hablé es profesora.
3. Los chicos con quienes juego son mis amigos.
4. Esta es la casa en la cual viví.
5. Este es el tema del cual hablamos ayer.

C：lo que/lo cual、先行詞の有無
1. No entiendo lo que dices.
2. Compro solo lo que necesito.
3. Lo que más me gusta es viajar.
4. Ana llegó tarde, lo cual me sorprendió.
5. Ana llegó tarde, lo que me sorprendió.

確認重点：前置詞は関係節内の動詞・役割から判断する（hablar de/con等）。que/el que/quien/el cual が交換可能な場合を誤りにしない。人を表す直接目的語のaと前置詞の有無、lo queの無先行詞用法、lo cualの文全体受け。

学習メモ：A3・4とB4・5は同じ内容で que と cual を比較。C1〜3の lo que は「〜すること・もの」。C4・5はどちらも「アナが遅れたこと」全体を受ける。lo cual はC1の lo que と置き換えられない。

確認例（各セット1文）
- A：Estos son los libros de los que te hablé.
- B：Las chicas con quienes estudio viven cerca.
- C：Se canceló el partido, lo cual nos sorprendió.

## L19（p.228）関係副詞・関係形容詞・接続詞que
A：donde/cuando/como
1. Esta es la casa donde nací.
2. Vamos al lugar donde nos conocimos.
3. Fue en verano cuando nos conocimos.
4. Era de noche cuando llegamos.
5. Ana cocina como le enseñó su madre.

B：cuyoの一致（先行詞でなく後続名詞）
1. Conozco a un chico cuyo padre es médico.
2. Conozco a un chico cuya madre es médica.
3. Conozco a una chica cuyos padres viven aquí.
4. Conozco a una chica cuyas hermanas estudian español.
5. Tengo un amigo cuyo perro se llama Max.

C：関係代名詞queと接続詞queの対比
1. El libro que compré es interesante.
2. Creo que este libro es interesante.
3. El chico que vive aquí es Luis.
4. Sé que Luis vive aquí.
5. Me han dicho que Luis vive aquí.

確認重点：donde/cuando/comoの無アクセントと疑問詞の違い（補助）、cuyoの一致、接続詞queは先行詞を修飾しない。cuyoは日常会話頻度を誇張しない。

学習メモ：A5は「母親が教えたように」という作り方。Bでは所有者が男性か女性かにかかわらず、cuyo の直後の名詞の性と数に注目する。

確認例（各セット1文）
- A：Allí está el parque donde jugábamos de niños.
- B：Tengo una vecina cuyos hijos estudian aquí.
- C：Dicen que el autobús pasa cada hora.

## L20（p.240）現在分詞・進行・継続
A：estar＋現在分詞
1. Estoy estudiando español.
2. Ana está comiendo.
3. Estamos esperando el autobús.
4. Los niños están durmiendo.
5. ¿Qué estás haciendo?

B：習慣と今の進行、代名詞の位置
1. Leo el periódico todas las noches.
2. Ahora estoy leyendo el periódico.
3. Mi padre está trabajando en casa.
4. Me estoy duchando.
5. Estoy duchándome.

C：seguir/llevar/ir＋現在分詞
1. Sigo estudiando español.
2. Ana sigue buscando trabajo.
3. Llevo dos horas esperando.
4. Llevamos un año aprendiendo español.
5. Poco a poco voy entendiendo la gramática.

確認重点：leyendo/durmiendo、estoy duchándomeとの同義、seguirとllevarの意味、単純現在と進行形を排他的と誤解させない。

学習メモ：B1・2は習慣と進行。B4・5は同じ意味で、me の位置と duchándome のアクセントを確認。訳からは片方の位置を固定する。

確認例（各セット1文）
- A：¿Qué están haciendo los niños?
- B：Nos estamos preparando para el viaje.
- C：Llevo tres meses trabajando aquí.

## L21（p.252）未来・未来を表す他の表現・未来の時を表す語句・感嘆文
A：未来の規則・不規則活用
1. Mañana hablaré con Ana.
2. El lunes tendremos una reunión.
3. Te diré la verdad.
4. Haré todo lo posible.
5. No podremos venir mañana.

B：未来形・ir a・予定の現在形／推量（補助的な対比）
1. Mañana saldré temprano.
2. Mañana voy a salir temprano.
3. Mañana salgo temprano.
4. ¿Dónde estará Luis ahora?
5. A estas horas, Luis estará en casa.

C：未来の時間表現・感嘆
1. Dentro de dos días volveré.
2. La semana que viene iré a Madrid.
3. ¡Qué frío hace!
4. ¡Qué bonito es este lugar!
5. ¡Cuánta gente hay!

確認重点：語幹dir-/har-/podr-/saldr-、未来の時の表現、qué/cuántoの形。未来の3形式は多くの場面で交換可能なので訳のみで一意選択させない。

学習メモ：B1〜3は同じ明日の予定。B4・5は今の居場所についての推量。「未来形＝必ずこれから」と覚えない。

確認例（各セット1文）
- A：¿Cuándo sabrás la respuesta?
- B：No veo a Marta. ¿Estará en clase?
- C：¡Cuántos niños hay en el parque!

## L22（p.264）過去未来・縮小辞/増大辞・絶対最上級
A：過去未来（丁寧・過去からの未来・過去の推量・仮定に基づく助言）
1. ¿Podría usted pasarme el pan?
2. Me gustaría tomar un café.
3. Ana dijo que vendría al día siguiente.
4. Serían las diez cuando llegó Ana.
5. Yo en tu lugar no haría eso.

B：縮小辞・増大辞（大きさ以外の親しみ等）
1. Vivo en una casa pequeña.
2. Vivo en una casita.
3. El perrito está durmiendo.
4. ¿Tomamos un cafecito?
5. ¡Vaya caserón!

C：絶対最上級（性数・つづりの変化）
1. Este café está muy frío.
2. Este café está friísimo.
3. La comida está riquísima.
4. Los ejercicios son facilísimos.
5. Las casas son grandísimas.

確認重点：過去未来の不規則語幹、縮小辞の語義・地域差、-ísimoと相対最上級の違い。増大辞は機械的な語形生成を避ける。

学習メモ：A3の「翌日」は発言した日の次の日。A4は到着時刻の見積もり。A5は相手の立場を想定した助言。

確認例（各セット1文）
- A：¿Podrías cerrar la ventana?
- B：¿Quieres un poquito de agua?
- C：Las entradas son carísimas.

## L23（p.274）未来完了・過去未来完了・完了形まとめ・電話
A：未来の基準時までの完了
1. A las ocho terminaré el trabajo.
2. Para las ocho habré terminado el trabajo.
3. Mañana a las once ya habré llegado a casa.
4. Para el viernes habremos leído el libro.
5. ¿Habremos terminado para el viernes?

B：過去未来完了、推量の違い（後者は補助的な応用）
1. Ana dijo que para las ocho habría terminado el trabajo.
2. Pensé que para las ocho ya habrían llegado.
3. Creí que para el lunes habríamos acabado todo.
4. No encuentro las llaves. ¿Dónde las habré dejado?
5. Cuando llegué ayer, Ana no estaba. Habría salido a comprar.

C：電話場面で完了形を整理
1. ¿Está Ana, por favor?
2. Lo siento, Ana ha salido.
3. Cuando llamé antes, Ana ya había salido.
4. Creo que Ana ya habrá vuelto para las nueve.
5. ¿Puede darle un mensaje a Ana?

確認重点：he/había/habré/habría＋過去分詞を基準時と結びつける。未来完了と過去未来完了の推量は時間文脈を添える。条件文の反実仮想はL30。

学習メモ：A1は「8時に終える」、A2は「8時までに終えている」。B1では同じ締め切りを過去の発言から見る。B4・5は完了した出来事の推量。

確認例（各セット1文）
- A：Para el domingo ya habremos vuelto a casa.
- B：Pedro dijo que para el viernes ya habría enviado las fotos.
- C：¿Quiere dejar un mensaje?

## L24（p.286）法・接続法現在の規則活用・用法①（割り振り仮）
A：規則活用、希望（同一主語なら不定詞）
1. Quiero estudiar más.
2. Quiero que estudies más.
3. Quiero que Ana estudie más.
4. Espero que comáis bien.
5. Espero que mis hijos vivan felices.

B：働きかけ・必要性
1. Necesito que me ayudes.
2. Te pido que me escuches.
3. Es importante que descanses.
4. Es necesario que trabajemos juntos.
5. Les aconsejo que hablen despacio.

C：事実の伝達と希望／依頼
1. Sé que Ana trabaja aquí.
2. Quiero que Ana trabaje aquí.
3. Ana dice que los niños comen poco.
4. Ana les pide a los niños que coman más.
5. Quiero que abramos las ventanas.

確認重点：-ar→e、-er/-ir→a、主語が同じ場合の不定詞、報告のdecir queと依頼のpedir queの差。

学習メモ：A1の勉強する人は私、A2は君、A3はアナ。C1・2は事実と希望。C3・4は報告と依頼。C5で -ir 動詞の nosotros 形も聞く。

確認例（各セット1文）
- A：Quiero que escribas a tu abuela.
- B：Es importante que bebáis agua.
- C：Sé que tus padres viven cerca.

## L25（p.296）接続法現在の不規則活用・用法②（割り振り仮）
A：頻出不規則形
1. Espero que estés bien.
2. Quiero que seas feliz.
3. Es mejor que vayas a casa.
4. Espero que tengas tiempo.
5. Quiero que hagas la cena.

B：実在を述べる場合と条件に合う人・物を求める場合
1. Conozco a una profesora que habla japonés.
2. Busco una profesora que hable japonés.
3. Conozco a alguien que sabe cocinar.
4. Busco a alguien que sepa cocinar.
5. Necesito un ordenador que funcione bien.

C：肯定的な判断と否定・疑い・感情（用法分類は要確認）
1. Creo que Ana viene hoy.
2. No creo que Ana venga hoy.
3. Sé que Luis puede venir.
4. Dudo que Luis pueda venir.
5. Me alegro de que tengas tiempo.

確認重点：sea/esté/vaya/haya/sepa/dé、tenga/haga/venga/pueda/diga/quiera等を確認文に展開。否定が常に接続法ではない。

学習メモ：B1は実際に知っている先生、B2は条件に合う先生を募集中という設定。buscar 自体で法は決まらない。C5は時間があることを事実として喜ぶ例。

確認例（各セット1文）
- A：Espero que haya sitio para todos.
- B：Necesitamos una casa que tenga jardín.
- C：No creo que Luis diga la verdad.

## L26（p.306）接続法現在の用法③④・-mente副詞（割り振り仮）
A：目的・同一主語との対比
1. Abro la ventana para respirar mejor.
2. Abro la ventana para que respires mejor.
3. Hablo despacio para que me entiendas.
4. Te llamo para que vengas.
5. Cierro la puerta para que los niños duerman.

B：時の従属節・習慣と未来
1. Siempre llamo a Ana cuando llego a casa.
2. Mañana llamaré a Ana cuando llegue a casa.
3. Siempre comemos cuando llega Luis.
4. Comeremos cuando llegue Luis.
5. Me quedaré aquí hasta que vuelvas.

C：-mente副詞、接続法との応用
1. Ana habla claramente.
2. Normalmente llego a las ocho.
3. Probablemente Ana llegará tarde.
4. Te hablaré lentamente para que me entiendas.
5. Ana aprende idiomas fácilmente.

確認重点：para/para que、cuando/hasta queの時間と法、antes de queなどの適切な追加、-menteの形容詞女性形・アクセント保持。おそらく等の副詞は法を一律に決めると教えない。

学習メモ：A1・2は窓を開ける人は私のまま、呼吸する人だけが変わる。B1・2は文頭、B3・4は主節の動詞を手掛かりにする。C5は fácil → fácilmente。

確認例（各セット1文）
- A：Te dejo mi número para que me llames.
- B：Empezaremos cuando estén todos aquí.
- C：Mi hermano lee muy rápidamente.

## L27（p.318）接続法過去の活用・用法・使役文
A：現在の希望と過去の希望（-ra形を必修、-se形を認識）
1. Quiero que vengas.
2. Quería que vinieras.
3. Espero que me llames.
4. Esperaba que me llamaras.
5. Le pedí que me ayudara.

B：過去の判断・感情・目的
1. No creía que fuera verdad.
2. Era importante que descansaras.
3. Dudaba que pudieran venir.
4. Abrí la ventana para que entrara el aire.
5. Sentí mucho que no pudieras venir.

C：使役（hacer＋不定詞／hacer que＋接続法）
1. El profesor nos hizo leer en voz alta.
2. El profesor hizo que leyéramos en voz alta.
3. La noticia hizo que Ana se pusiera triste.
4. Esa canción me hace sonreír.
5. El ruido hizo que los niños se despertaran.

確認重点：点過去三人称複数由来の語幹、viniera/tuviera/hiciera/fuera、-se形も標準的。主節が過去でも意味・時間関係によって他の形が可能なことに注意。

学習メモ：A1〜4は主節を過去にしたときの語尾を聞く。C1・2では音読するのはどちらも私たち。nos と leyéramos のどちらがその情報を担うか確認。

確認例（各セット1文）
- A：Nos pidió que saliéramos temprano.
- B：Era mejor que hicieras una pausa.
- C：El chiste nos hizo reír.

## L28（p.330）接続法現在完了・接続法過去完了・時制のまとめ
A：現在を基準に同時/後続と先行（接続法現在・現在完了）
1. Me alegro de que estés aquí.
2. Me alegro de que hayas venido.
3. Espero que termines el trabajo mañana.
4. Espero que ya hayas terminado el trabajo.
5. Siento mucho que no hayas podido venir.

B：過去を基準に同時/後続と先行（接続法過去・過去完了）
1. Me alegró que estuvieras allí.
2. Me alegró que hubieras venido.
3. Esperaba que terminaras el trabajo al día siguiente.
4. Esperaba que ya hubieras terminado el trabajo.
5. Sentí mucho que no hubieras podido venir.

C：4つの時制の整理と他の構文への応用
1. No creo que Ana esté en casa.
2. No creo que Ana haya llegado a casa.
3. No creía que Ana estuviera en casa.
4. No creía que Ana hubiera llegado a casa.
5. Cuando hayas terminado, podrás salir.

確認重点：主節基準時と従属節の時間を別々に判断。日本語訳だけで時制の違いが見えない場合は短い状況を付ける。現在完了接続法は過去だけでなく未来の完了も表す。

学習メモ：B1・2は同じ「うれしかった」から、その場にいた状態と、それまでに来てくれたことを区別。C1〜4は「今／当時」×「家にいる／すでに着いた」。C5はこれからの完了。

確認例（各セット1文）
- A：Me alegro de que hayáis aprobado.
- B：Dudaba que el tren ya hubiera salido.
- C：Te llamaré cuando haya leído tu mensaje.

## L29（p.342）命令法・命令文・知覚動詞
A：肯定命令（tú/usted/ustedes/vosotros）
1. Habla más despacio, por favor.
2. Come un poco más.
3. Venga usted mañana.
4. Escuchen con atención.
5. Tened cuidado.

B：肯定・否定と目的格/再帰代名詞
1. Siéntate aquí.
2. No te sientes aquí.
3. Dímelo ahora.
4. No me lo digas ahora.
5. No salga usted todavía.

C：見る・聞く＋不定詞（現在分詞は補助的対比）
1. Vi a Ana cruzar la calle.
2. Vi a Ana cruzando la calle.
3. Vi salir el tren.
4. Oí a los niños cantar.
5. Oí ladrar al perro.

確認重点：tú不規則肯定命令（ten/ven/di/haz/pon/sal/ve/sé）、否定命令、代名詞位置とアクセント。知覚動詞の構造と、現在分詞・不定詞を完全に排他的としない。

学習メモ：B3・4は「それを私に」の順を保ったまま、代名詞の位置が変わる。C1・2は横断という出来事と横断中の姿。C2はアナが渡っている場面で提示する。

確認例（各セット1文）
- A：Ponga aquí su nombre, por favor.
- B：No se lo cuentes a nadie.
- C：Oí a mi hermana tocar el piano.

## L30（p.354）条件文・話法
A：現実的条件と仮定の対比
1. Si tengo tiempo, iré al cine.
2. Si tuviera tiempo, iría al cine.
3. Si hace buen tiempo, saldremos.
4. Si hiciera buen tiempo, saldríamos.
5. Si yo fuera usted, no compraría este coche.

B：過去の反実仮想（結果の時間も対比）
1. Si hubiera salido antes, habría llegado a tiempo.
2. Si hubiera salido antes, ahora estaría en casa.
3. Si hubiéramos estudiado más, habríamos aprobado.
4. Si me hubieras llamado, habría ido.
5. Si lo hubiera sabido, te habría ayudado.

C：直接話法と間接話法
1. Ana dijo: «Estoy cansada».
2. Ana dijo que estaba cansada.
3. Luis me dijo: «Te llamaré mañana».
4. Luis me dijo que me llamaría al día siguiente.
5. Ana me pidió que la llamara.

確認重点：si節の直説法現在/接続法過去/過去完了と主節の対応、過去未来と接続法を取り違えない、話法の人称・指示語・時間表現の変化。伝達時点の文脈次第で時制を維持できることも明記。混合条件文は発展扱い。

学習メモ：A1・2は予定が未定の場面と、実際は忙しい場面で提示。B1・2は同じ過去の条件で、結果が過去か今かを比較。C3・4は後日、電話を受ける本人が伝える設定。

確認例（各セット1文）
- A：Si viviera cerca, iría a pie.
- B：Si hubiéramos tomado un taxi, habríamos llegado antes.
- C：Marta dijo que había perdido las llaves.

## 制作・検収
- [x] 必修225文を単独での理解、対比、語彙負荷、時間関係の観点から校閲。確認例45文を追加。\n- [ ] L19の関係副詞、L24〜26の用法区分、L22〜23の推量の位置づけを本文・教材音声と確認。
- [x] `docs/apps/eco-学習項目.md` にL16〜30の目次項目を追記（ユーザー原稿からの補完：L21未来の時を表す語句・感嘆文、L23完了形のまとめ・電話、L24法、L27使役文、L28接続法過去完了）。
- [ ] 原音候補を抽出し、上記の必修を必要に応じて原音の例文で置換。対比・網羅性は維持する。
- [ ] 各セットの確認例を含めて4〜5文に拡充する。ディクテーションで出す3文には、必修と異なる人称・場面でも同じ区別が聞き取れる対比を含める。\n- [ ] 既存と同様、JSON/TSVに原稿・和訳・カード・文法メモ・確認文を構成。各項目ごとに見本／判断／別文への転移を点検。和訳に必要なら人称・時間状況を補う。
- [ ] PAIRSを設定し、対比の順番を移動中の再生でも維持。語彙一覧を照合。
- [ ] Gemini TTS生成・原音切り出し・試聴とASR・音切れや抑揚・日本語混入の点検。
- [ ] 既存チェック・E2Eで検証してから音声が揃った課を順次登録。既存の復習データを壊さない。

このファイルは制作資料。アプリの登録データ・音声・コードは変更していない。
