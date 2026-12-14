/* ¡TRACA! — 文をカードに分けたもの（第15課）。「正しい語|まぜるまちがいの語」を / で区切る。
 *  正しい語を空白でつなぐと SENT の es と同じになる（tests/check-traca.js で確かめる）。
 *  まちがいの語は、訳・音声と合わないものだけ。どちらでも言える語は置かない
 *  （例：cuando の所に mientras を置くと、どちらも正しくなることがある）
 *  頭に = の付いた語は、「訳から」で最初から置いておく（聞いて置くディクテーションでは、ふつうのカード）。
 *  付けるのは、語順を変えても正しい文になる部分：主語と、時・場所の句。動詞と、順の決まった部分（目的語・vivir en 〜 など）には付けない
 *  SETS＝覚える文（1回5文のひとまとまり） */
(function (root) {
  'use strict';
  var B = {
    b01: '=Yo|Tú / iba|voy / a la|al / oficina|escuela / =en coche.|en tren.',
    b02: '=De niño,|De niña, / =Carlos|Mario / vivía|vivían / en|a / Colombia.|Chile.',
    b03: 'Sonó|Sonaba / =el|la / =teléfono|coche / cuando|porque / comíamos.|comimos.',
    b04: 'Mientras|Antes / =mi|mis / =madre|padre / cocinaba,|cocinaban, / =yo|tú / estudiaba.|estudio.',
    b05: '¿Dónde|¿Cuándo / trabajabas|trabajabais / =antes?|ahora?',
    b06: 'Trabajaba|Trabajo / en el|en la / gobierno.|hotel.',
    b07: '¿Dónde|¿Qué / vivían|vivía / =ustedes|vosotros / =de niños?|de niño?',
    b08: 'Vivíamos|Vivían / en|a / Los Ángeles.|Las Ángeles.',
    b09: '¿Qué|¿Dónde / hacía|hacías / =Mario|Carlos / cuando|porque / lo|la / visitaste?|visitabas?',
    b10: 'Estudiaba|Estudian / japonés.|chino.',
    b11: '¿Dónde|¿Cuándo / estabais|estabas / mientras|antes / =yo|tú / hacía|hacías / compras?|deberes?',
    b12: 'Estábamos|Estaban / en una|en un / cafetería.|habitación.',
    b13: '=Aquí|Allí / vivía|vivo / =yo|tú / cuando|porque / era|tenía / pequeña.|grande.',
    b14: '=Aquella|Aquel / era|eran / nuestra|nuestro / casa.|mesa.',
    b15: '=En aquel|En aquella / =tiempo,|lugar, / =la|el / =vida|gente / =en este|en esta / =pueblo|país / era|es / tranquila.|tranquilo.',
    b16: 'Ibas|Eras / a la|al / escuela,|playa, / ¿no?|¿qué?',
    b17: '=Antes|Ahora / estaba|era / en aquella|en aquel / esquina.|mesa.',
    b18: '¿Estudiabas|¿Estudiabais / mucho?|mucha?',
    b19: '¿Qué|¿Dónde / hacías|haces / =los|las / =fines|días / =de|en / =semana?|año?',
    b20: 'Como yo|Como tú / pertenecía|pertenecían / a un|a una / club|coro / de fútbol|de tenis / para niñas,|para niños, / jugaba|juego / al fútbol|al tenis / =con mis|con mi / =compañeras|abuelas / =los|las / =sábados|domingos / =por la|por el / =mañana.|tarde.',
    b21: '¿Hasta|¿Desde / cuándo|dónde / vivisteis|vivís / =aquí?|allí?',
    b22: 'Cuando|Porque / tenía|era / catorce|cuatro / años,|meses, / nos|os / trasladamos|trasladaron / a|en / Madrid.|Colombia.',
    t01: '=Mi|Mis / =abuelo|abuela / hablaba|hablaban / poco.|mucho.',
    t02: '=De niños|De niño / jugábamos|jugaban / en el|en la / parque.|restaurante.',
    t03: '=Vosotros|Nosotros / cantabais|cantabas / en el|en la / coro.|parque.',
    t04: '=Mis|Mi / =padres|abuelos / trabajaban|trabajaba / en un|en una / hotel.|banco.',
    t05: '=Yo|Ella / escuchaba|escucho / la|el / radio|tele / =todas|todos / =las|los / =noches.|mañanas.',
    t06: '=Mi|Mis / =hermana|hermano / tenía|tenían / un|una / gato|perro / negro.|blanco.',
    t07: '=Antes|Ahora / leíamos|leían / muchos|muchas / libros.|mapas.',
    t08: '¿Qué|¿Dónde / bebíais|bebías / =en las|en los / =fiestas?|clases?',
    t09: '=Los|El / =niños|padres / dormían|dormía / en esta|en este / habitación.|cocina.',
    t10: '=Yo|Tú / salía|salgo / con mis|con mi / amigos|padres / =los|las / =domingos.|sábados.',
    t11: '=Mis|Mi / =abuelos|padres / eran|era / profesores.|médicos.',
    t12: '=Nosotros|Vosotros / íbamos|vamos / al|a la / cine|parque / =todos|todas / =los|las / =sábados.|domingos.',
    t13: '=De niña,|De niño, / =Lola|Ana / veía|veían / la|el / tele|radio / =en la|en el / =cocina.|habitación.',
    t14: '¿Erais|¿Eras / amigos|profesores / =en el|en la / =instituto?|parque?',
    t15: '=Desde|Hasta / =aquí|allí / veíamos|vemos / el|la / mar.|parque.',
    t16: '=Cada|Muchos / =verano|invierno / íbamos|fuimos / a la|al / playa.|escuela.',
    t17: '=El|La / =verano|invierno / =pasado|próximo / fuimos|íbamos / a la|al / playa.|oficina.',
    t18: '=Antes|Ayer / comía|como / carne,|pan, / pero|porque / ahora|antes / no.|sí.',
    t19: '=Ayer|Antes / comí|como / carne|pan / =en casa|en clase / =de|en / =Ana.|Marta.',
    t20: 'Eran|Era / las|los / diez|dos / cuando|porque / llegué|llego / a casa.|a clase.',
    t21: 'Era|Eran / la|las / una|dos / cuando|porque / salimos|salieron / del|de la / restaurante.|hotel.',
    t22: '=Mi|Mis / =madre|hermana / tenía|era / veinte|treinta / años|meses / cuando|porque / conoció|conocí / a mi|mi / padre.|hermano.',
    t23: 'Cuando|Porque / era|tenía / joven,|pequeño, / =mi|mis / =padre|abuelo / vivía|vivían / en|a / Chile.|Colombia.',
    t24: 'Mientras|Antes / =ella|él / dormía,|duerme, / =yo|tú / preparaba|preparo / el|la / desayuno.|café.',
    t25: '=Yo|Él / leía|leo / mientras|antes / =los|el / =niños|padres / jugaban.|juegan.',
    t26: 'Mientras|Hasta / esperaba|espero / el|la / autobús,|coche, / hablaba|hablo / con un|con una / vecino.|profesor.',
    t27: '=Mi|Mis / =padre|abuelo / conducía|conducían / mientras|antes / =yo|él / miraba|miro / el|la / mapa.|libro.',
    t28: 'Cuando|Porque / llegué|llegaba / a casa,|a clase, / =mi|mis / =hijo|hija / dormía.|durmió.',
    t29: 'Veíamos|Vimos / la|el / tele|radio / cuando|porque / se fue|se iba / =la|el / =luz.|hora.',
    t30: 'Empezó|Empieza / a|de / llover|leer / cuando|porque / paseábamos|paseaban / =por el|por la / =parque.|pueblo.',
    t31: 'Caminaba|Caminé / =por la|por el / =calle|playa / cuando|porque / vi|veo / a|en / Marta.|Ana.',
    t32: 'Viví|Vivo / =tres|dos / =años|meses / en|a / Colombia.|Chile.',
    t33: 'Estudié|Estudio / chino|japonés / =durante|desde / =dos|tres / =años.|meses.',
    t34: 'Estuve|Estoy / enfermo|cansado / =toda|todo / =la|el / =semana.|noche.',
    t35: 'Leí|Leo / esa|ese / novela|revista / =dos|tres / =veces.|años.',
    t36: 'Trabajaba|Trabajo / en un|en una / banco.|hotel.',
    t37: 'Trabajo|Trabajaba / en un|en una / banco.|hotel.',
    t38: 'Vivíamos|Vivimos / en el|en la / centro.|parque.',
    t39: 'Vivimos|Vivíamos / en el|en la / centro.|parque.'
  }, D = root.TRACA_LESSONS[15];
  /* 覚える文は、1課15文だけ（依頼者 2026-12-14）。残りは「初めて聞く文」として、型が身についたかの確認に使う */
  D.SETS = [
    ['昔の暮らし', 'b08 b02 b14 b01 t15'],
    ['昔のことを聞く', 'b05 b19 b11 b09 b21'],
    ['そのとき', 'b04 b03 t20 b22 t32']
  ].map(function (x) { return { name: x[0], ids: x[1].split(' ') }; });
  Object.keys(B).forEach(function (id) { 
    var cs = B[id].split(' / ');
    D.SENT[id].build = cs.map(function (c) { return c.replace(/^=/, '').split('|'); });
    D.SENT[id].pre = cs.map(function (c, i) { return c[0] === '=' ? i : -1; }).filter(function (i) { return i >= 0; });
  });
})(typeof window !== 'undefined' ? window : globalThis);
