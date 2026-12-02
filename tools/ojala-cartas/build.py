"""¡OJALÁ! の手紙を読み上げ音声にして、CHARLA の棚のシリーズ（charla/dialogs/ojala-cartas）に置く。

  1. gemini-tts-app のバックエンドを起動しておく（http://127.0.0.1:3002。API キーはそちらの .env）
  2. python -X utf8 tools/ojala-cartas/build.py            … まだ無い手紙をぜんぶ作る
     python -X utf8 tools/ojala-cartas/build.py L1 L5     … その手紙だけ（あれば作り直す）
  3. node tests/check-charla.js

  1通ごとに：作品を作る（セリフ単位・lento・es-ES）→ 生成を待つ → v1 を書き出す →
  dialog.json と audio.mp3 を charla/dialogs/ojala-cartas/<作品 id>/ へ写す → notes.json（訳・場面）を書く →
  charla/dialogs/list.js の ojala-cartas に1行足す（同じ lesson の行は置きかえ）。
  手紙の文は ojala/js/data/lessons.js の letter と同じにすること（変えたら両方）。
"""
import json, os, re, shutil, sys, time, urllib.request

API = os.environ.get('TTS_API', 'http://127.0.0.1:3002/api')
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SERIES = os.path.join(ROOT, 'charla', 'dialogs', 'ojala-cartas')
LIST = os.path.join(ROOT, 'charla', 'dialogs', 'list.js')

SCENE = ('Un pequeño puerto, unos años después de la guerra. En una tienda de escribano, alguien lee en voz alta '
         'una carta que acaba de dictar, despacio, de noche, a la luz de una lámpara. Lectura íntima y emotiva, '
         'con pausas largas entre las frases, sin exagerar ni dramatizar.')

# 間（ま）は手紙らしく長め。gemini-tts-app の lento の既定（gapMs 700・sameSpeakerGapMs 350…）より広くとる
RENDER = {'sameSpeakerGapMs': 1200, 'gapMs': 1100, 'jitterMs': 120, 'leadInMs': 700, 'tailMs': 1600, 'longLineExtraMs': 200}

LUZ = ('A', 'female', 'es-es-concierge-3')
NICO = ('A', 'male', 'es-es-training-9')
ANSELMO = ('A', 'male', 'es-es-assistant-3')

# (lesson, no, 題, 日本語の題, 場面（日本語）, 話者 [(id, 性別, 声, 人物)], セリフ [(話者, 読み方の指示, スペイン語, 訳)])
LETTERS = [
  ('L1', 1, 'Querido Marco', '親愛なるマルコへ', '✉️ ルスから、三か月便りのない船乗りのマルコへ',
   [LUZ + ('Luz, 24 años, camarera del puerto. Escribe a su novio marinero, que lleva tres meses sin dar noticias. Voz suave, cariñosa, con una pena contenida',)], [
    ('A', 'en voz baja, con ternura', 'Querido Marco:', '親愛なるマルコへ'),
    ('A', 'con añoranza, despacio', 'Quiero que regreses pronto.', '早く帰ってきてほしい。'),
    ('A', 'con cariño, un poco preocupada', 'Espero que descanses bien.', 'よく休めているといいな。'),
    ('A', 'con orgullo tierno', 'Sé que trabajas mucho.', 'あなたがたくさん働いていること、知ってる。'),
    ('A', 'despacio, con una sonrisa triste', 'Tu Luz.', 'あなたのルスより')]),
  ('L2', 2, 'Querida mamá', 'お母さんへ', '✉️ 靴みがきのニコから、いなかのお母さんへ',
   [NICO + ('Nico, un niño de diez años que limpia zapatos en el puerto. Su madre vive en el campo. Voz joven, sencilla, tímida y llena de cariño',)], [
    ('A', 'tímido, con cariño', 'Querida mamá:', 'お母さんへ'),
    ('A', 'seguro, con una sonrisa', 'Sé que me quieres mucho.', 'ぼくのことを大事に思ってくれてるの、知ってるよ。'),
    ('A', 'con ganas, un poco impaciente', 'Quiero que me digas cómo estás.', 'どうしているか、教えてほしい。'),
    ('A', 'soñando, con esperanza', 'Espero que puedas venir a la ciudad.', '町に来られるといいな。'),
    ('A', 'con ilusión', 'Quiero que me busques en el puerto.', '港で、ぼくをさがしてね。'),
    ('A', 'orgulloso, despacio', 'Tu hijo, Nico.', 'あなたの息子、ニコより')]),
  ('L3', 3, 'Querido Félix', '親愛なるフェリクスへ', '✉️ 時計屋のアンセルモから、戦争で別れた弟フェリクスへ',
   [ANSELMO + ('Anselmo, relojero de 70 años. Escribe a su hermano Félix, al que perdió en la guerra y acaba de encontrar vivo en Sevilla. Voz grave, cálida, conmovida',)], [
    ('A', 'emocionado, la voz algo temblorosa', 'Querido Félix:', '親愛なるフェリクスへ'),
    ('A', 'con alegría contenida', 'Sé que vives en Sevilla.', 'おまえがセビリアに住んでおるのは、知っておる。'),
    ('A', 'con ternura, despacio', 'Ojalá estés bien.', '元気でおるといいが。'),
    ('A', 'con calidez, pidiendo', 'Quiero que vengas a mi tienda.', 'わしの店に来てほしい。'),
    ('A', 'con esperanza, un poco preocupado', 'Espero que sepas dónde está.', '場所が分かるといいが。'),
    ('A', 'con ternura, muy despacio', 'Tu hermano, Anselmo.', 'おまえの兄、アンセルモより')]),
  ('L4a', 4, 'Hermano', '兄さん', '✉️ アンセルモに届いた、弟フェリクスからの短い返事',
   [('A', 'male', 'es-es-advisor-9', 'Félix, unos 65 años, hermano de Anselmo. Hombre de pocas palabras; detrás de la sequedad hay mucha emoción. Voz grave y breve')], [
    ('A', 'seco, pero con emoción escondida', 'Hermano:', '兄さん'),
    ('A', 'breve, firme, con un temblor al final', 'Llego el domingo.', '日曜に着く。'),
    ('A', 'despacio', 'Félix.', 'フェリクス')]),
  ('L4b', 5, 'Teo', 'テオへ', '✉️ アンセルモから、郵便配達のテオへのことづて',
   [ANSELMO + ('Anselmo, relojero de 70 años. Le deja una nota a Teo, el cartero del pueblo: su hermano Félix llega el domingo en tren y él no puede ir a la estación. Voz grave, cálida, un poco nerviosa',)], [
    ('A', 'con confianza', 'Teo:', 'テオへ'),
    ('A', 'tranquilizando, con calidez', 'Dile a Félix que estoy bien.', 'フェリクスに、わしは元気だと伝えてくれ。'),
    ('A', 'pidiendo, con emoción', 'Dile que venga a mi tienda.', 'わしの店に来るよう、言ってくれ。'),
    ('A', 'con pena, despacio', 'Quiero ir a la estación, pero no puedo.', '駅に迎えに行きたいが、行けん。'),
    ('A', 'breve', 'Anselmo.', 'アンセルモ')]),
  ('L5', 6, 'Estimado señor alcalde', '市長さまへ', '✉️ パン屋のイネスから、市長へ（小麦粉が届かない）',
   [('A', 'female', 'es-es-tutor-12', 'Inés, panadera de 45 años. Escribe al ayuntamiento porque la harina no llega desde hace un mes. Voz firme y educada, con preocupación por los niños')], [
    ('A', 'formal, educada', 'Estimado señor alcalde:', '市長さま'),
    ('A', 'comprensiva', 'Sé que ustedes tienen mucho trabajo.', 'みなさんにお仕事がたくさんあるのは分かっています。'),
    ('A', 'con tristeza sincera', 'Siento que los niños no tengan pan.', '子どもたちにパンがないのが、悲しいです。'),
    ('A', 'preocupada', 'No creo que la harina llegue mañana.', '明日小麦粉が届くとは思えません。'),
    ('A', 'con firmeza y emoción contenida', 'Es importante que los niños coman pan.', '子どもたちがパンを食べることが大事です。'),
    ('A', 'formal, serena', 'Atentamente, Inés.', '敬具　イネス')]),
  ('L7a', 8, 'Cuando vuelvas', '帰ってきたら', '✉️ やっと返事が来た。ルスから、マルコへ',
   [LUZ + ('Luz, 24 años, camarera del puerto. Por fin ha recibido carta de Marco y le contesta. Voz suave, ilusionada y tierna',)], [
    ('A', 'feliz, en voz baja', 'Querido Marco:', '親愛なるマルコへ'),
    ('A', 'tranquila, un poco nostálgica', 'Cuando termino de trabajar, miro el mar.', '仕事が終わると、いつも海を見るの。'),
    ('A', 'con dulzura, sonriendo', 'Escribo con letras grandes para que leas bien.', 'よく読めるように、大きな字で書くね。'),
    ('A', 'con un poco de prisa y cariño', 'Recibe mi carta antes de que salga el barco.', '船が出る前に、この手紙を受け取ってね。'),
    ('A', 'ilusionada, soñando', 'Cuando vuelvas, vamos a bailar.', '帰ってきたら、いっしょに踊ろう。'),
    ('A', 'con ternura', 'Tu Luz.', 'あなたのルスより')]),
  ('L6', 7, 'Con mi letra', 'ぼくの字で', '✉️ ニコが、はじめて自分で書いた手紙',
   [NICO + ('Nico, un niño de diez años. Ahora trabaja en una panadería y escribe él mismo, por primera vez, una carta a su madre. Voz joven, orgullosa y un poco emocionada',)], [
    ('A', 'con alegría tímida', 'Querida mamá:', 'お母さんへ'),
    ('A', 'un poco triste', 'No hay nadie que me conozca aquí.', 'ここには、ぼくを知っている人はだれもいない。'),
    ('A', 'animándose', 'Pero tengo un amigo que sabe leer.', 'でも、字が読める友だちがいる。'),
    ('A', 'orgulloso, feliz', 'Ahora trabajo en una panadería.', 'いまは、パン屋で働いてるよ。'),
    ('A', 'orgulloso, despacio', 'Nico.', 'ニコ')]),
  ('L7b', 9, 'Queridos amigos', 'みんなへ', '💌 ルスとマルコの、結婚式の招待状',
   [LUZ + ('Luz, 24 años. Marco ha vuelto y van a casarse. Voz feliz, luminosa y emocionada',),
    ('B', 'male', 'es-es-csagent-3', 'Marco, 28 años, marinero recién llegado. Voz cálida y alegre')], [
    ('A', 'feliz, con emoción', 'Queridos amigos:', 'みんなへ'),
    ('A', 'radiante, casi riendo', 'Marco ya está aquí.', 'マルコが、帰ってきました。'),
    ('B', 'cálido, sonriendo', 'Esperamos que vengáis a la boda.', 'みんなが結婚式に来てくれるといいな。'),
    ('A', 'con ternura', 'Luz y Marco.', 'ルスとマルコより')]),
]

# 言い回し（タップで意味）。台本に出てくるものだけ notes に入れる
PHRASES = [
  {'t': 'me alegro de que', 'ja': '〜がうれしい（あとは接続法）'},
  {'t': 'para que', 'ja': '〜するように（あとは接続法）'},
  {'t': 'antes de que', 'ja': '〜する前に（あとは接続法）'},
  {'t': 'vamos a', 'ja': '〜しよう'},
]
# そのセリフだけの意味（語#セリフの番号）
WORDS = {
  'L5': {'trabajo#2': {'w': 'trabajo', 'pos': 'n', 'g': 'm', 'ja': '仕事'}},
}


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.loads(r.read().decode())


def script(title, spk, lines):
    s = ['# title: ' + title, '# scene: ' + SCENE]
    s += ['@%s: %s, %s' % (a, g, p) for a, g, v, p in spk]
    s.append('')
    s += ['%s: (%s) %s' % (a, d, t) for a, d, t, ja in lines]
    return '\n'.join(s) + '\n'


def build(L):
    key, no, title, title_ja, scene_ja, spk, lines = L
    body = {'script': script('%02d %s' % (no, title), spk, lines), 'mode': 'line', 'pace': 'lento', 'accent': 'es-ES',
            'voices': {a: {'id': v, 'name': v} for a, g, v, p in spk}, 'renderParams': RENDER}
    r = call('POST', '/works', body)
    wid, jid = r['workId'], r['jobId']
    print(key, '作品', wid, flush=True)
    while True:
        time.sleep(4)
        j = call('GET', '/jobs/' + jid)
        if j.get('status') != 'running':
            break
    if j.get('status') != 'done' or not j.get('renderVersion'):
        raise SystemExit('%s 生成に失敗：%s' % (key, j.get('error') or j))
    e = call('POST', '/works/%s/renders/%d/export' % (wid, j['renderVersion']))
    dst = os.path.join(SERIES, wid)
    os.makedirs(dst, exist_ok=True)
    for f in ('dialog.json', 'audio.mp3'):
        shutil.copyfile(os.path.join(e['dir'], f), os.path.join(dst, f))
    D = json.load(open(os.path.join(dst, 'dialog.json'), encoding='utf-8'))
    if [l['text'] for l in D['lines']] != [t for a, d, t, ja in lines]:
        raise SystemExit('%s 書き出しの文が台本とちがう' % key)
    low = ' '.join(t for a, d, t, ja in lines).lower()
    notes = {'format': 1, 'sceneJa': scene_ja, 'lines': [{'ja': ja} for a, d, t, ja in lines],
             'phrases': [p for p in PHRASES if p['t'] in low], 'words': WORDS.get(key, {})}
    with open(os.path.join(dst, 'notes.json'), 'w', encoding='utf-8') as f:
        f.write(json.dumps(notes, ensure_ascii=False, indent=2) + '\n')
    print(key, '→', os.path.relpath(dst, ROOT), '（%d 秒）' % round(D['durationMs'] / 1000), flush=True)
    add_to_list(key, no, wid, title, title_ja)


def add_to_list(key, no, wid, title, title_ja):
    src = open(LIST, encoding='utf-8').read()
    m = re.search(r"(id: 'ojala-cartas'.*?dialogs: \[\n)(.*?)(\n    \])", src, re.S)
    head = [x for x in m.group(2).split('\n') if x.strip().startswith('/*')]
    rows = [x for x in m.group(2).split('\n') if x.strip().startswith('{') and "lesson: '%s'" % key not in x]
    old = [re.search(r"id: '([^']+)'", x).group(1) for x in m.group(2).split('\n') if "lesson: '%s'" % key in x]
    for o in old:   # 作り直した手紙の前の音声は消す
        shutil.rmtree(os.path.join(SERIES, o), ignore_errors=True)
    rows.append("      { id: '%s', no: %d, lesson: '%s', title: '%s', titleJa: '%s' }" % (wid, no, key, title, title_ja))
    rows = [x.rstrip().rstrip(',') for x in rows]
    rows.sort(key=lambda x: int(re.search(r'no: (\d+)', x).group(1)))
    src = src[:m.start(2)] + '\n'.join(head + [',\n'.join(rows)]) + src[m.end(2):]
    open(LIST, 'w', encoding='utf-8', newline='\n').write(src)


def have():
    src = open(LIST, encoding='utf-8').read()
    m = re.search(r"id: 'ojala-cartas'.*?dialogs: \[(.*?)\n    \]", src, re.S)
    return set(re.findall(r"lesson: '([^']+)'", m.group(1)))


if __name__ == '__main__':
    only = sys.argv[1:]
    done = have()
    for L in LETTERS:
        if only and L[0] not in only:
            continue
        if not only and L[0] in done:
            continue
        build(L)
    print('つぎに：node tests/check-charla.js（ojala.html・charla.html の list.js?v= も上げる）')
