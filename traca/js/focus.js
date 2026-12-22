/* ¡TRACA! 通常課：文ごとの「要のカード」＝その課・そのセットの文法が問われる語（2つ以上は | で区切る）。
 *  カードにまぜる誤答は2枚までなので、印がないと、要の文法が問われないことがある（第18課「dentro del cual」に dentro de la cual が出ない、など）。
 *  core.js の cards() が、ここの語をかならず空欄にし、その誤答を先に出す。3つ以上あるときは、回ごとに2つ選ぶ。
 *  印があるのは、誤答が3枚以上ある文だけ（2枚までの文は、全部出る）。EXTRA は、カードの * の印（hot）を使う。
 *  文やカードの分け方を変えたら、ここも直す（tests/check-traca-core.js が、語のずれと印のもれを見つける） */
(function (root) {
  'use strict';
  var F = {
    /* 第1課 */
    '01t07': 'Muy|bien', '01b03': 'Un', '01t08': 'Una', '01b04': 'Unos', '01t09': 'Los', '01t10': 'Las', '01t11': 'El', '01t12': 'La', '01t13': 'Unas', '01t14': 'Los|papeles',
    '01t19': 'Buenos|señora',
    /* 第2課 */
    '02b01': 'soy|japonés', '02b02': 'es|de', '02b03': 'Somos|de', '02t01': 'Sois|de', '02t02': 'son|españolas', '02b04': 'soy', '02t04': 'es|francés', '02t05': 'Somos|japonesas',
    '02t06': 'es|de', '02t07': 'una|blanca', '02t08': 'rojos', '02t09': 'un|verde', '02t10': 'grandes', '02t11': 'azules', '02t12': 'una|roja', '02t13': 'unas|verdes', '02t14': 'negro',
    '02t15': 'blancas', '02t16': 'buen', '02t17': 'gran', '02t18': 'grande', '02b05': 'no|soy', '02b06': 'Quién|es', '02t19': 'mal', '02t20': 'buena', '02t21': 'No|somos', '02t22': 'gran',
    /* 第3課 */
    '03b01': 'Este', '03b02': 'Este|es', '03t01': 'eso', '03b03': 'aquel', '03t02': 'Esas|mías', '03t03': 'esa', '03t04': 'Aquellas|blancas', '03t05': 'Esto', '03t06': 'Estos|nuevos',
    '03b04': 'Mis|son', '03t07': 'de', '03t08': 'tu', '03t09': 'Nuestra|pequeña', '03t10': 'De', '03t11': 'Sus|son', '03t12': 'tus', '03t13': 'Mi hermano|médico', '03t14': 'de',
    '03b05': 'estoy', '03b06': 'está', '03t15': 'está', '03t16': 'es', '03t17': 'estáis', '03t18': 'Estamos', '03t20': 'están', '03t21': 'es',
    /* 第4課 */
    '04b01': 'Hay', '04b02': 'Hay', '04t01': 'está', '04t02': 'Hay', '04t03': 'están', '04b03': 'hay', '04t04': 'está', '04t05': 'Hay', '04t06': 'están', '04b04': 'Hay|que',
    '04t07': 'hay|que', '04t08': 'Dónde|hay que', '04t09': 'Cuándo|hay que', '04t10': 'Hay que', '04t11': 'Cómo|hay que', '04t12': 'Por qué|hay que', '04t13': 'Hay que',
    '04t14': 'Quién|está', '04t15': 'Cuántas|hay', '04t16': 'Hay|dieciséis', '04b05': 'Hay|tres', '04t17': 'Hay|un', '04t18': 'Hay|diecinueve', '04t19': 'Cuántos|hay', '04b06': 'Hay|tres',
    '04t20': 'Hay|doce', '04t21': 'Hay|quince',
    /* 第5課 */
    '05b01': 'habla', '05b02': 'Trabajo', '05b03': 'Trabaja', '05b04': 'Compramos', '05t03': 'trabajan', '05t04': 'Necesito', '05t05': 'Deseamos', '05t06': 'a mi', '05t07': 'el',
    '05b05': 'Regalo', '05b06': 'A quién', '05t08': 'a', '05t09': 'las', '05t10': 'al', '05t11': 'Mandas', '05t13': 'veintidós', '05t14': 'veintiuna', '05t15': 'treinta|y',
    '05t16': 'quinientas', '05t17': 'cien', '05t18': 'ciento', '05t19': 'setecientos', '05t20': 'novecientas', '05t21': 'veintiún',
    /* 第6課 */
    '06b01': 'aprendo', '06t02': 'come', '06t03': 'Leéis', '06t05': 'venden', '06b03': 'vive|solo', '06t09': 'viven|solas', '06t10': 'Vivimos', '06t12': 'vive|contenta', '06t13': 'Recibís',
    '06t14': 'Abrimos', '06t15': 'primer', '06b05': 'quinto', '06t16': 'primera', '06t17': 'tercer', '06t18': 'segunda', '06t19': 'cuarto', '06t20': 'tercera', '06t21': 'sexta',
    '06t22': 'décima',
    /* 第7課 */
    '07b01': 'Quiero', '07b02': 'Queremos', '07b03': 'Pienso', '07t01': 'piensas', '07b05': 'Queremos', '07t02': 'piensa', '07b06': 'Pienso', '07t04': 'pueden', '07t05': 'juega',
    '07t06': 'Volvemos', '07t07': 'Puedes', '07t08': 'Jugamos', '07t10': 'Podemos', '07t11': 'duerme', '07t12': 'pide', '07t13': 'Pido', '07t14': 'Pedimos', '07t15': 'sirven',
    '07t16': 'repite', '07t18': 'piden', '07t19': 'Servimos',
    /* 第8課 */
    '08t01': 'Salgo', '08t02': 'Hago', '08t03': 'Pongo', '08t04': 'Traigo', '08b01': 'viene', '08t05': 'Vengo', '08t07': 'sales', '08b02': 'Tenemos', '08b03': 'tiene', '08b04': 'Tengo|mucha',
    '08b05': 'tengo|mucha', '08b06': 'tiene|que', '08b07': 'Tiene', '08t10': 'Tenemos|que', '08t11': 'tienen', '08t13': 'Conozco|a', '08t14': 'Sabes', '08t15': 'Doy', '08t16': 'Veo',
    '08t17': 'sé', '08t18': 'Conoces|a', '08t19': 'saben', '08t20': 'Conozco',
    /* 第9課 */
    '09t01': 'Voy|al', '09t02': 'Vamos|al', '09b01': 'Voy|a', '09t04': 'van|a', '09t05': 'Vais|a', '09t06': 'va|al', '09t07': 'vas|a', '09t08': 'Vamos|a', '09b02': 'Qué|es',
    '09t09': 'Es|la|una', '09b03': 'Son|las|nueve', '09t10': 'Son|las|diez', '09b04': 'A qué', '09b05': 'abren|a las', '09t11': 'Es|la', '09t12': 'a la', '09t13': 'Son|seis',
    '09b06': 'Tardo|en', '09t14': 'en', '09t15': 'a', '09t16': 'desde|hasta', '09t17': 'por', '09b07': 'Tardo|desde|hasta', '09t18': 'con', '09t19': 'en', '09t20': 'sin', '09t21': 'en',
    /* 第10課 */
    '10t01': 'para|mí', '10t04': 'para|ella', '10t05': 'de|nosotros', '10t06': 'en|ti', '10t07': 'para|usted', '10t08': 'sin ti', '10t09': 'entre|tú y yo', '10b01': 'nos', '10b02': 'la',
    '10b03': 'Le', '10t10': 'Se|lo', '10t11': 'Me|las', '10t12': 'Los', '10t13': 'Les', '10t14': 'Se|las', '10t15': 'Me', '10b04': 'es|lunes', '10b05': 'a|de', '10b06': 'el|cinco',
    '10t16': 'uno|de', '10t17': 'Los lunes|trabajo', '10b07': 'es|martes', '10b08': 'a|de', '10t18': 'el|sábado', '10t19': 'el|ocho',
    /* 第11課 */
    '11b01': 'gusta', '11t01': 'gustan', '11b02': 'gusta', '11b03': 'gusta', '11b04': 'Le|gusta', '11t02': 'gusta', '11t03': 'gustan', '11t04': 'gusta', '11t05': 'gustan',
    '11t06': 'le|interesa', '11t07': 'me|encanta', '11t08': 'duele', '11t09': 'les|interesan', '11t10': 'duelen', '11t11': 'le|encantan', '11t12': 'interesa', '11t13': 'faltan',
    '11t14': 'te|gusta', '11t15': 'más|que', '11b05': 'tan|como', '11t16': 'mejor|que', '11b06': 'el|más', '11t17': 'menos|que', '11b07': 'más', '11b08': 'más|que', '11b09': 'la|más',
    '11t18': 'tantos|como', '11t19': 'tan|como',
    /* 第12課 */
    '12b01': 'Me|levanto', '12b02': 'Me|las', '12t01': 'te|acuestas', '12t02': 'Nos|vestimos', '12b03': 'Me|llamo', '12t03': 'se|ducha', '12t04': 'Os|levantáis', '12t05': 'se|acuestan',
    '12t06': 'Me|los', '12t07': 'se|vive', '12b04': 'Se|va', '12b05': 'Se|va', '12t08': 'se|llega', '12t09': 'Se|busca', '12t10': 'se|come', '12t11': 'se|puede', '12t12': 'se|puede',
    '12t13': 'se|trabaja', '12b06': 'hace|mucho', '12b07': 'Hace|buen', '12t14': 'llueve', '12t17': 'nieva', '12t18': 'Hace|mucho', '12t19': 'Qué|hace', '12t20': 'hace|mal',
    /* 第13課 */
    '13b01': 'Hablé', '13t01': 'comí', '13t02': 'salieron', '13t03': 'Compraste', '13t04': 'visitamos', '13t05': 'escribió', '13t06': 'comisteis', '13t07': 'llegaron', '13t08': 'Viví',
    '13t09': 'pidió', '13t10': 'durmieron', '13t11': 'fui', '13t12': 'fue', '13t13': 'di', '13t15': 'pidieron', '13t16': 'durmió', '13t17': 'Fuimos', '13t18': 'dio', '13t19': 'fueron',
    '13b02': 'Hace', '13b03': 'Hace|que', '13b04': 'en mil|novecientos|setenta', '13t20': 'Hace', '13t21': 'dos mil veinte', '13b05': 'Hace|que', '13t22': 'hace', '13t23': 'mil',
    '13t24': 'hace|que',
    /* 第14課 */
    '14b01': 'tuvimos', '14b02': 'Estuvimos', '14t01': 'pude', '14t02': 'supe', '14t03': 'pusiste', '14t04': 'vino', '14t05': 'hizo', '14t06': 'quise', '14t09': 'pudieron',
    '14t10': 'trajeron', '14t11': 'dijeron', '14t12': 'Condujeron', '14t13': 'dijiste', '14t15': 'condujo', '14t16': 'dije', '14t19': 'algo', '14b03': 'No|nada', '14b04': 'alguien',
    '14b05': 'nadie', '14t20': 'ningún', '14b06': 'alguna', '14t21': 'nadie', '14t22': 'algún', '14t23': 'ninguna', '14t25': 'ninguno',
    /* 第15課 */
    'b01': 'iba', 'b02': 'vivía', 'b03': 'Sonó|comíamos', 'b04': 'cocinaba|estudiaba', 'b05': 'trabajabas', 'b06': 'Trabajaba', 'b07': 'vivían', 'b08': 'Vivíamos', 'b09': 'hacía|visitaste',
    'b11': 'mientras|hacía', 'b12': 'Estábamos', 'b13': 'vivía|era', 'b14': 'era', 'b15': 'era', 'b16': 'Ibas', 'b17': 'estaba', 'b19': 'hacías', 'b20': 'pertenecía|jugaba',
    'b21': 'vivisteis', 'b22': 'tenía|trasladamos', 't01': 'hablaba', 't02': 'jugábamos', 't03': 'cantabais', 't04': 'trabajaban', 't05': 'escuchaba', 't06': 'tenía', 't07': 'leíamos',
    't08': 'bebíais', 't09': 'dormían', 't10': 'salía', 't11': 'eran', 't12': 'íbamos', 't13': 'veía', 't14': 'Erais', 't15': 'veíamos', 't16': 'íbamos', 't17': 'fuimos', 't18': 'comía',
    't19': 'comí', 't20': 'Eran', 't21': 'Era', 't22': 'tenía', 't23': 'era', 't24': 'Mientras|dormía|preparaba', 't25': 'leía|mientras|jugaban', 't26': 'Mientras|esperaba|hablaba',
    't27': 'conducía|mientras|miraba', 't28': 'llegué|dormía', 't29': 'Veíamos|se fue', 't30': 'Empezó|paseábamos', 't31': 'Caminaba|vi', 't32': 'Viví', 't33': 'Estudié', 't34': 'Estuve',
    't35': 'Leí', 't36': 'Trabajaba', 't37': 'Trabajo', 't38': 'Vivíamos', 't39': 'Vivimos',
    /* 第16課 */
    '16b01': 'está|abierto', '16b03': 'Está|sentada', '16b05': 'Han|jugado', '16t06': 'he|puesto', '16t07': 'ha|roto', '16t08': 'están|sentadas', '16t09': 'hemos|dicho',
    '16t10': 'Habéis|abierto', '16b11': 'He|estado', '16b12': 'ha|estado', '16b13': 'he|estado', '16b14': 'ha|llovido', '16t16': 'Has|visto', '16t17': 'he|ido', '16t18': 'fui',
    '16t19': 'ha|viajado', '16t22': 'fue|por', '16b24': 'fue|por', '16b25': 'fue|por', '16t26': 'fueron|vendidas', '16t28': 'fue|por', '16t30': 'fueron|construidos',
    /* 第17課 */
    '17b01': 'había|empezado', '17b02': 'había|visto', '17b03': 'había', '17b04': 'había|despertado', '17b05': 'Habías|antes de', '17t06': 'había|desayunado', '17t07': 'había|empezado',
    '17t09': 'Habías|estado', '17t10': 'habíamos|comido', '17b11': 'que', '17b12': 'al', '17b14': 'que', '17t15': 'que', '17t16': 'que', '17t17': 'que', '17t18': 'que', '17t19': 'viven',
    '17t20': 'que', '17b21': 'de que', '17b22': 'de que', '17b23': 'Se', '17b24': 'en que', '17t26': 'en que', '17t28': 'por la que', '17t29': 'en la que', '17t30': 'que',
    /* 第18課 */
    '18b01': 'de la que', '18b02': 'con la que', '18b03': 'Los que', '18t05': 'lo que', '18t06': 'de los que', '18t07': 'en la que', '18t09': 'con las que', '18t10': 'Los que',
    '18b11': 'dentro del cual', '18b12': 'desde la cual', '18b13': 'a quien', '18b14': 'con quienes', '18t16': 'con quienes', '18t17': 'quien', '18t18': 'con quien', '18t20': 'en los cuales',
    '18b21': 'Quien', '18b22': 'A quien', '18b23': 'lo que', '18t24': 'lo cual', '18b25': 'lo que', '18t26': 'lo cual', '18t27': 'Quien', '18t28': 'lo que', '18t29': 'lo que',
    '18t30': 'lo cual',
    /* 第19課 */
    '19b01': 'donde', '19b02': 'donde', '19b03': 'donde', '19t06': 'donde', '19t07': 'donde', '19t08': 'donde', '19t09': 'donde', '19t10': 'donde', '19b11': 'cuando', '19b12': 'cuando',
    '19b13': 'cuando', '19b14': 'cuando', '19b15': 'cuando', '19t16': 'cuando', '19t17': 'que', '19t18': 'cuando', '19t19': 'cuando', '19t20': 'cuando', '19b21': 'como', '19b22': 'como',
    '19t23': 'cuyo', '19t24': 'cuya', '19t25': 'que', '19t26': 'como', '19t27': 'cuyos', '19t28': 'cuyas', '19t29': 'que', '19t30': 'que',
    /* 第20課 */
    '20b02': 'llegar', '20b04': 'Estoy|esperando', '20b05': 'estás|haciendo|buscando', '20t07': 'está|leyendo', '20t08': 'andando', '20t09': 'pidiendo', '20t10': 'está|durmiendo',
    '20b11': 'estaba|estudiando', '20b13': 'Sigo|pensando', '20t14': 'estoy|duchando', '20t16': 'Nos|preparando', '20t17': 'estaba|leyendo', '20t18': 'buscando', '20t19': 'lavándose',
    '20t20': 'te|poniendo', '20b21': 'estudiando', '20b22': 'mejorando', '20b23': 'haciendo', '20b24': 'venido|mejorando', '20b25': 'adelantando', '20t26': 'trabajando', '20t27': 'viviendo',
    '20t28': 'venido', '20t29': 'estudiando', '20t30': 'perdiendo',
    /* 第21課 */
    '21b03': 'Volveré', '21b04': 'quedarás', '21b05': 'vendrás', '21t09': 'Pondré', '21b11': 'Voy|a', '21b12': 'vas|a', '21b15': 'Estará', '21t17': 'sale', '21t18': 'vamos|a',
    '21t19': 'llamaré', '21b22': 'Qué|hace', '21b23': 'Qué|estoy', '21t25': 'que viene|iré', '21t27': 'dentro de', '21t28': 'que viene|empezaré', '21t29': 'Qué|bien', '21t30': 'ha',
    /* 第22課 */
    '22b01': 'llegaría', '22b03': 'Serían', '22b05': 'Serían', '22t07': 'serían', '22t08': 'saldría', '22t09': 'tendría', '22b11': 'Podría', '22b12': 'Podría', '22t13': 'pequeña',
    '22t14': 'una', '22t16': 'Podría', '22t18': 'una', '22t19': 'Mi hermanito', '22t20': 'cochazo', '22b21': 'facilísimo', '22t30': 'tempranísimo',
    /* 第23課 */
    '23b02': 'habré|llegado', '23b03': 'Tendrás', '23b05': 'habrá|llegado', '23t06': 'habremos|vuelto', '23t09': 'Habrás|hecho', '23b11': 'habrían', '23b12': 'habría', '23b13': 'habría',
    '23t16': 'habría', '23t17': 'habrías', '23t18': 'habría', '23t20': 'habría', '23b21': 'nadie', '23b22': 'habríamos', '23b23': 'Habría|querido', '23b24': 'Habría|deseado',
    '23t26': 'dejar', '23t28': 'alguien', '23t29': 'Habría|querido', '23t30': 'Habrá|llegado',
    /* 第24課 */
    '24t01': 'estudiar', '24b05': 'averigüe', '24t06': 'escribas', '24t07': 'viajar', '24t08': 'viajes', '24t09': 'coman', '24t10': 'prepare', '24b14': 'llegues', '24t15': 'llegues',
    '24t18': 'vivas', '24b21': 'tome', '24b24': 'complete', '24t28': 'descansemos', '24t30': 'aprendáis',
    /* 第25課 */
    '25t01': 'estés', '25t02': 'seas', '25t03': 'vayas', '25b05': 'salga', '25t07': 'hagas', '25t08': 'tengas', '25t09': 'sepa', '25t10': 'haya', '25t11': 'habla',
    '25b12': 'ningún médico|hable', '25b13': 'hable', '25b14': 'ningún médico|hable', '25t15': 'pueda', '25t16': 'tenga', '25t17': 'sabe', '25t18': 'pueda', '25t20': 'sea',
    '25b21': 'nada|quiera', '25b22': 'alguien|pueda', '25t26': 'quiero', '25t27': 'quieras', '25t28': 'nadie|tenga', '25t29': 'conozca', '25t30': 'nadie|dé',
    /* 第26課 */
    '26t01': 'respirar', '26b02': 'para que|entre', '26b03': 'acuerdes', '26b04': 'En caso de que|pueda', '26b05': 'con tal que|devuelva', '26t06': 'para que|llames', '26t07': 'para|llegar',
    '26t08': 'para que|llegues', '26t09': 'En caso de que|llueva', '26t10': 'con tal de que|escuches', '26b13': 'casarán', '26b14': 'gradúe', '26t17': 'a menos que|nieve',
    '26t18': 'antes de que|salgas', '26t19': 'tengo|tomo', '26t20': 'hasta que|deje', '26b21': 'llueva', '26t26': 'muy|rápidamente', '26t27': 'esté', '26t28': 'podamos',
    '26t29': 'fácilmente', '26t30': 'claramente',
    /* 第27課 */
    '27b02': 'hablase', '27b04': 'ayudaras', '27b05': 'quisieras|gustara', '27t06': 'saliéramos', '27t07': 'tengas', '27t08': 'tuvieras', '27t09': 'fuéramos', '27t10': 'escribieses',
    '27b11': 'comprara', '27b13': 'preparara', '27b14': 'estudiaras', '27b15': 'tomara', '27t16': 'hicieras', '27t18': 'estuvieras', '27t19': 'oyeran', '27b21': 'hizo|esperar',
    '27b23': 'hice', '27b24': 'dejó|hablar', '27b25': 'dejó', '27t26': 'hizo|reír', '27t27': 'cambiáramos', '27t28': 'dejaron|salir', '27t29': 'cerraran', '27t30': 'dejas|hablar',
    /* 第28課 */
    '28b02': 'hayas', '28b03': 'haya', '28b04': 'haya', '28b05': 'hayas', '28t06': 'hayáis', '28t07': 'llegue', '28t08': 'haya', '28t09': 'hayan', '28t10': 'hayas', '28b11': 'hubieras',
    '28b12': 'hubiera', '28b13': 'hubiese', '28b14': 'hubieran', '28t15': 'pudieras', '28t16': 'hubiera', '28t17': 'llamaras', '28t18': 'hubieras', '28t19': 'hubiesen', '28t20': 'hubiéramos',
    '28b22': 'haya', '28b24': 'hubiera', '28b25': 'haya', '28t26': 'haya', '28t27': 'sepa', '28t28': 'haya', '28t29': 'supiera', '28t30': 'hubiera',
    /* 第29課 */
    '29t09': 'Hablemos', '29b11': 'se|entregues', '29b12': 'quítesela', '29b13': 'se|digan', '29b14': 'hable', '29t16': 'se|cuentes', '29t18': 'pongas', '29t20': 'levantéis',
    '29b21': 'cruzar', '29t22': 'cruzando', '29t24': 'cantar', '29t25': 'ladrar', '29t26': 'tocar', '29t27': 'entrar', '29t28': 'sonar', '29t29': 'bailar', '29t30': 'abrir',
    /* 第30課 */
    '30b01': 'llueve|estaré', '30b03': 'Iré', '30b05': 'harías|tuvieras', '30t06': 'viviera|iría', '30t07': 'llueve', '30t08': 'supiera|llamaría', '30t09': 'puedes',
    '30t10': 'harías|perdieras', '30b11': 'hubiera|habría', '30b12': 'habrías|hubieran', '30b14': 'como si|fuese', '30b15': 'como si|fuera', '30t16': 'hubiéramos|habríamos',
    '30t17': 'hubieras|habría', '30t18': 'Habría|hubiera', '30t19': 'como si|conociera', '30t20': 'habrías|hubieras', '30t22': 'que|llamaría', '30b23': 'si|quería', '30b24': 'si|quería',
    '30t25': 'que|llamara', '30t26': 'que|había', '30t27': 'trabajo', '30t28': 'que|trabajaba', '30t29': 'si|tenía', '30t30': 'que|cerrara'
  };
  if (typeof module !== 'undefined') module.exports = F;
  root.TRACA_FOCUS = F;
})(typeof window !== 'undefined' ? window : globalThis);
