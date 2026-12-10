/* =========================================================
 * vocab/plaza-help.js — WORD PLAZA（plaza.html）だけ：❓ つかい方・デッキの作り方
 *  「📚 デッキ」のシートの上のボタンから開く（ui.js の openDecks）。同じシートの中で、
 *    ・つかい方（おまかせ・デッキ・範囲・ロードマップ）
 *    ・デッキの作り方（AI への指示文をコピー → 単語のリストと一緒に AI へ → 返事を読み込む）
 *  を見せる。見た目はこのファイルの中だけ（hp- で始まる名前）。
 *  AI への指示文（PROMPT）は、docs/vocab/単語データの作り方.md の英語のデッキの決まりを、やさしく短くしたもの。
 *  形式を変えたら、ここも直す。
 * ========================================================= */
(function () {
  'use strict';

  var CSS = [
    '.hp-open{width:100%;margin:0 0 4px}',
    '.hp-tabs{display:flex;gap:8px;margin:6px 0 10px}',
    '.hp-tabs button{flex:1;padding:10px 6px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:15px;font-weight:700;cursor:pointer}',
    '.hp-tabs button.on{border-color:var(--accent2);background:var(--sel-bg)}',
    '.hp h3{margin:16px 0 6px;font-size:17px;font-weight:900}',
    '.hp h3:first-child{margin-top:4px}',
    '.hp ul,.hp ol{margin:0;padding-left:1.4em;font-size:15.5px;line-height:1.75}',
    '.hp li{margin:0 0 6px}',
    '.hp li small{display:block;color:var(--muted);font-size:13px;line-height:1.6}',
    '.hp b{color:var(--accent-d)}',
    '.hp-ex{margin:6px 0 0;padding:8px 10px;border-radius:10px;background:var(--card);border:1px solid var(--line);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;line-height:1.55;white-space:pre-wrap}',
    '.hp-prompt{margin:8px 0 0;max-height:190px;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 12px;border-radius:12px;background:var(--card);border:2px solid var(--line-strong);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;line-height:1.55;white-space:pre-wrap;word-break:break-word;color:var(--ink)}',
    '.hp-copy{width:100%;margin:8px 0 0}',
    '.hp-copied{display:block;min-height:1.4em;margin:4px 0 0;text-align:center;color:var(--ok);font-size:14px;font-weight:700}',
    '.hp-back{margin:18px 0 0;width:100%}'
  ].join('');

  /* AI への指示文。利用者はこれをコピーして、そのあとに単語のリストを貼って送るだけ */
  var PROMPT = [
    'あなたは、英単語アプリ「WORD PLAZA」の単語デッキ（JSON）を作る係です。',
    'このメッセージのいちばん最後にある「単語リスト」から、下の形の JSON を作ってください。',
    '',
    '# 出し方',
    '- JSON だけを、```json のコードブロック1つで出す。前後に説明の文は書かない。',
    '- 単語が60語より多いときは、章（sections）ごとに何回かに分けて出す。最初に「全部で○回に分けます」とだけ書いて1回目を出し、「続き」と言われたら次を出す。分けたものも、どれも同じ id・title・brand の完全な形にする（sections には、その回の章だけを入れる）。',
    '- JSON の中にコメント（// など）を書かない。最後の要素のあとにカンマをつけない。',
    '',
    '# 形（例）',
    '{',
    '  "id": "my-words-1",',
    '  "title": "英検3級 単語",',
    '  "brand": "WORD PLAZA",',
    '  "sub": "Lesson 1〜5・120語",',
    '  "lang": "en",',
    '  "skin": "avenue",',
    '  "sound": "us",',
    '  "gloss": { "dinosaur": "恐竜" },',
    '  "sections": [',
    '    { "id": "S1", "name": "Lesson 1 学校" },',
    '    { "id": "S2", "name": "Lesson 2 町" }',
    '  ],',
    '  "words": [',
    '    { "id": "library", "s": "S1", "w": "library", "pos": "n", "ja": "図書館",',
    '      "ex": ["You can borrow books from the {library}.", "図書館では本を借りられる。"],',
    '      "clue": { "t": "ctx", "text": "📚 本がずらりと並んでいて、だれでも静かに読める建物" },',
    '      "memo": "librarian は図書館の人（司書）" },',
    '    { "id": "careful", "s": "S1", "w": "careful", "pos": "adj", "ja": "注意深い",',
    '      "ex": ["Be {careful} with the hot soup.", "熱いスープに気をつけて。"],',
    '      "clue": { "t": "parts", "text": "care（気にかける）＋ -ful（〜でいっぱいの）" } },',
    '    { "id": "look_forward_to", "s": "S2", "w": "look forward to", "use": "look forward to A ／ 〜ing", "pos": "phr", "ja": "を楽しみに待つ",',
    '      "ex": ["I {look forward to} the summer trip.", "夏の旅行を楽しみにしている。"],',
    '      "clue": { "t": "parts", "text": "look（見る）＋ forward（前のほうへ）＋ to 〜（〜に向かって）" },',
    '      "memo": "to のあとは名詞か 〜ing。to see にしない" }',
    '  ]',
    '}',
    '',
    '# デッキの決まり',
    '- id：英小文字・数字・ハイフンで2〜40文字。単語リストの名前から作る（例 eiken3-words）。',
    '- title：デッキの名前（日本語でよい。短く）。brand は "WORD PLAZA" のまま。sub：ひとことの説明（範囲・語数など）。',
    '- lang・skin・sound は上の例のまま。',
    '- sections：単語リストの章（見出し）を、その順番で。id は S1, S2, S3…。name は見出しのとおり。',
    '  章が書かれていないときは、10〜20語ずつ「ステップ1」「ステップ2」…に分ける。',
    '- gloss：例文に出てくる語のうち、見出し語ではない少し難しい語と、その意味。語は小文字で、例文の中の形のまま（carried なら "carried"）。なければ {}。',
    '',
    '# 単語（words）の決まり',
    '- 単語リストのすべての語を、リストの順番で入れる。',
    '- id：英小文字・数字・_ だけ。熟語は _ でつなぐ（look_forward_to）。同じ id を2回使わない。同じつづりで意味が別の語は light_1・light_2 のように分ける。',
    '- s：その語が入る章の id（S1 など）。',
    '- w：つづり。熟語の「A」「do」「〜」「…」などは w に入れず、use に書く（"w": "look forward to", "use": "look forward to A ／ 〜ing"）。',
    '- pos：n＝名詞、v＝動詞、adj＝形容詞、adv＝副詞、phr＝熟語・決まった言い方（前置詞・接続詞・あいさつもこれ）。',
    '- ja：日本語の意味。リストに意味が書いてあればそれを使う（明らかなまちがいは直す）。短く、2〜3個までを「・」でつなぐ。',
    '- ex：["英語の例文", "日本語訳"]。',
    '  - 自分で作った文にする（教科書や単語帳の例文は写さない）。',
    '  - 10語くらいまで。その語のいちばん基本の意味がわかる場面で。ほかの語は、その語よりやさしい単語にする。',
    '  - その語の所だけを { } で1か所囲む。{ } の中は文に合わせて形を変えてよい（{borrowed}、{children}）。',
    '  - 日本語訳は、自然でやさしい日本語。',
    '- clue：意味を見る前に、意味を予想するための手がかり。意味そのもの（ja の言葉）は書かない。t は次の3つから選ぶ。',
    '  - "ctx"：絵文字＋場面（いちばん多く使う）。例 { "t": "ctx", "text": "😮‍💨 一日じゅう走り回って、もう動けない…" }',
    '  - "parts"：部品に分けると意味がわかる語。最後の答えは書かない。例 { "t": "parts", "text": "care（気にかける）＋ -ful（〜でいっぱいの）" }',
    '  - "def"：やさしい英語の説明で予想させる。このときは単語に "def"（英語の説明）と "defJa"（その日本語訳）も書く。例 "def": "a place where you can read and borrow books", "defJa": "本を読んだり借りたりできる場所"',
    '- memo：覚え方・まちがえやすい点・反対の語・不規則な過去形など、1〜2文（なくてもよい）。',
    '- use：熟語の使い方の型（熟語のときだけ。なければ書かない）。',
    '- 読むのは小学生〜中学生。手がかり・訳・memo は、わかりやすいやさしい日本語で。',
    '',
    '# 出す前の確認',
    '- JSON として正しい形か（" の閉じわすれ、カンマのつけすぎがないか）。',
    '- すべての単語に id・s・w・pos・ja・ex・clue があるか。例文の { } は1か所だけか。',
    '- 手がかりに意味（ja の言葉）が書かれていないか。',
    '',
    '# 単語リスト（この下）',
    ''
  ].join('\n');

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var USE = [
    '<h3>ふだんは「おまかせ」を押すだけ</h3><ul>',
    '<li>ホームの<b>おまかせ</b>で、1分・5分・10分 のどれかを押します。<small>その日にやることを、アプリが組んでくれます。</small></li>',
    '<li>新しい単語との<b>出会い</b>と、忘れかけた単語の<b>復習</b>が、ちょうどよい順番で出てきます。</li>',
    '<li>迷ったら<b>5分</b>。毎日少しずつが、いちばん覚えられます。</li>',
    '<li>その下の 🧠 しっかり／😌 ゆるく は、その日の気分で。<small>ゆるく＝知っている単語だけ。つかれた日に。</small></li>',
    '</ul>',
    '<h3>📚 デッキを切りかえる</h3><ul>',
    '<li>デッキ＝単語のセットです。</li>',
    '<li>ホームのいちばん上の<b>「📚 デッキ」</b>を押すと、一覧から切りかえられます。</li>',
    '<li>図鑑や経験値は、デッキごとに別々に残ります。切りかえても消えません。</li>',
    '<li>一覧の右の<b>「＋ いっしょに」</b>で、ほかのデッキの単語も同時に出せます。<small>例：サンプルと、自分で作ったデッキをまとめて。進み具合は、それぞれのデッキに残ります。</small></li>',
    '</ul>',
    '<h3>📗 範囲をしぼる</h3><ul>',
    '<li>章が2つ以上あるデッキでは、ホームに<b>「📗 範囲」</b>が出ます。</li>',
    '<li>勉強したい章だけを選べます。<small>例：次のテストは Lesson 3〜5 だけ。選んだ章の単語だけで、出会いと復習をします。</small></li>',
    '<li>全部にもどすときは「すべてにする」。</li>',
    '</ul>',
    '<h3>🗺 ロードマップ</h3><ul>',
    '<li>「いつまでに、何語」を決めると、<b>1日に出会う単語の数</b>をアプリが決めてくれます。</li>',
    '<li>ホームの<b>「🗺 ロードマップ」</b>を押して、目標の語数・ゴールの日を入れます。<small>復習だけの日＝ゴール前の何日かは、新しい単語なしで復習だけにする日数。</small></li>',
    '<li>あとはふだんどおり「おまかせ」で。ホームの円が、<b>今日の出会いの進みぐあい</b>です。<small>円がいっぱいになって金色になったら、今日の分はクリア。</small></li>',
    '<li>休んで遅れても大丈夫。<b>「ゴールに合わせて組み直せるよ ›」</b>を押すと、残りの日で組み直せます。</li>',
    '</ul>'
  ].join('');

  var MAKE = [
    '<h3>① 単語のリストを用意する</h3><ul>',
    '<li>教科書・単語帳・プリントなどから、覚えたい単語を書き出します。<small>意味も書くと、そのとおりの意味で作ってくれます。なくても大丈夫。</small></li>',
    '<li>章の見出しを <b>## </b> ではじめて書くと、章ごとに分かれて、あとで「📗 範囲」で選べます。</li>',
    '<li>写真でもOK。写真を読める AI なら、単語のページの写真をつけて「この単語」と書いても作れます。</li>',
    '</ul>',
    '<div class="hp-ex">## Lesson 1 学校\nlibrary 図書館\nborrow 借りる\nbe late for 〜に遅れる\n\n## Lesson 2 町\nstation 駅\nget lost 道に迷う</div>',
    '<h3>② AI にお願いする</h3><ul>',
    '<li>下の<b>「📋 指示文をコピー」</b>を押します。</li>',
    '<li>ChatGPT・Gemini・Claude などの AI を開いて、コピーした指示文を貼ります。</li>',
    '<li>そのすぐ下に、①の単語リストを貼って送ります。</li>',
    '</ul>',
    '<div class="hp-prompt" id="hpPrompt">' + esc(PROMPT) + '</div>',
    '<button class="next hp-copy" id="hpCopy">📋 指示文をコピー</button><span class="hp-copied" id="hpCopied"></span>',
    '<h3>③ できたデッキを読み込む</h3><ul>',
    '<li>AI が返した <b>{ から } まで</b>（コードの部分）をコピーします。<small>コードの右上の「コピー」ボタンを使うと確実です。</small></li>',
    '<li>このアプリの「📚 デッキ」→ いちばん下の<b>「テキストを貼りつける」</b>を開いて貼り、「読み込む」。</li>',
    '<li>ファイル（.json）で受け取ったときは<b>「📂 ファイルをえらぶ」</b>から。</li>',
    '<li>読み込めると、そのデッキで開き直します。次からは「📚 デッキ」の一覧に出ます。</li>',
    '</ul>',
    '<h3>うまくいかないとき</h3><ul>',
    '<li>「✖ 直してから読み込んでください」と出たら、その文を AI に貼って<b>「直して、JSON をもう一度全部出して」</b>とお願いします。</li>',
    '<li>単語が多くて何回かに分かれたときは、1回目を読み込んだあと、2回目も同じように貼って読み込みます。<small>「足す」を選ぶと、前の章のうしろに追加されます。</small></li>',
    '<li>単語を直したいときも、直した JSON を読み込んで「全部入れかえる」。<small>育てた単語は、そのまま引きつぎます。</small></li>',
    '</ul>'
  ].join('');

  function copyText(t, done) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* できない */ }
      ta.remove(); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { done(true); }, fallback);
    else fallback();
  }

  /* box：シートの中身（#sheetBody）。back：「📚 デッキにもどる」で呼ぶ */
  function open(box, back, tab) {
    if (!document.getElementById('hpCss')) { var st = document.createElement('style'); st.id = 'hpCss'; st.textContent = CSS; document.head.appendChild(st); }
    tab = tab || 'use';
    box.innerHTML = '<p class="u-title">❓ WORD PLAZA のつかい方</p>' +
      '<div class="hp-tabs"><button data-hp="use"' + (tab === 'use' ? ' class="on"' : '') + '>📘 つかい方</button><button data-hp="make"' + (tab === 'make' ? ' class="on"' : '') + '>🛠 デッキの作り方</button></div>' +
      '<div class="hp">' + (tab === 'use' ? USE : MAKE) + '</div>' +
      '<button class="ghost hp-back" id="hpBack">← 📚 デッキにもどる</button>';
    Array.prototype.forEach.call(box.querySelectorAll('[data-hp]'), function (b) {
      b.addEventListener('click', function () { open(box, back, b.getAttribute('data-hp')); });
    });
    var cp = box.querySelector('#hpCopy');
    if (cp) cp.addEventListener('click', function () {
      copyText(PROMPT, function (ok) {
        var m = box.querySelector('#hpCopied');
        if (!m) return;
        if (ok) m.textContent = '✔ コピーしました。AI に貼って、その下に単語リストを貼ってね';
        else {
          m.textContent = 'コピーできませんでした。上の枠の文を長押しして、全部選んでコピーしてね';
          var r = document.createRange(); r.selectNodeContents(box.querySelector('#hpPrompt'));
          var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        }
      });
    });
    box.querySelector('#hpBack').addEventListener('click', back);
    var sh = box.closest('.sh'); if (sh) sh.scrollTop = 0;
  }

  window.PlazaHelp = { open: open, prompt: PROMPT };
})();
