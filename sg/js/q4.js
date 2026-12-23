/* 問4 チャレンジレスポンス認証：通信を盗んで送り直す → お題で止める */
(function () {
  'use strict';
  /* ---- 現場：左＝社員のPC、右＝サーバー、地下の管の中に調査員 ---- */
  function wire(P) {
    P.stage.innerHTML = '<svg viewBox="0 0 360 200" role="img" aria-label="社員のPCとサーバーをつなぐ線の途中に、調査員がいる"><rect width="360" height="80" fill="#22335a"/><circle cx="180" cy="20" r="9" fill="#ffe9a8"/><rect y="78" width="360" height="122" fill="#3b2f2a"/><rect y="78" width="360" height="5" fill="#5c7a4e"/>' +
      '<path d="M60 74V126H300V74" fill="none" stroke="#8a97b3" stroke-width="30" stroke-linejoin="round"/><path d="M60 74V126H300V74" fill="none" stroke="#17233f" stroke-width="22" stroke-linejoin="round"/>' +
      '<rect x="18" y="24" width="84" height="56" rx="3" fill="#d9c7a0"/><rect x="34" y="34" width="52" height="28" rx="3" fill="#1d2333"/><rect x="38" y="38" width="44" height="20" fill="#8fd3ff"/><text x="60" y="76" font-size="12" text-anchor="middle" fill="#1d2333">社員のPC</text><text id="wPc" x="60" y="53" font-size="13" text-anchor="middle" fill="#1d2333"></text>' +
      '<rect x="258" y="14" width="84" height="66" rx="3" fill="#cfd6e4"/><rect id="wDoor" x="270" y="22" width="60" height="36" rx="3" fill="#d8412f"/><text id="wDoorT" x="300" y="46" font-size="15" text-anchor="middle" fill="#fff">閉</text><text x="300" y="74" font-size="12" text-anchor="middle" fill="#1d2333">サーバー</text>' +
      '<path d="M166 141h28l-4 12h-20z" fill="#17233f"/><g transform="translate(150,186) scale(1.25)">' + P.mouse('wMe') + '</g><g id="wBag"></g><g id="wPk"></g></svg>';
    var q = function (s) { return P.stage.querySelector(s); }, bag = [];
    var PATH = [[60, 74], [60, 126], [300, 126], [300, 74]];
    function at(d) { /* 0..1 を道のりに */ var L = [52, 240, 52], t = d * 344, i = 0; while (i < 2 && t > L[i]) { t -= L[i]; i++; } var a = PATH[i], b = PATH[i + 1], k = t / L[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    function chip(t, col) { var w = Math.max(34, t.length * 11 + 14); return '<rect x="' + (-w / 2) + '" y="-13" width="' + w + '" height="26" rx="6" fill="' + (col || '#ffc93c') + '"/><text y="5.5" font-size="15" text-anchor="middle" fill="#1d2333">' + t + '</text>'; }
    var W = {
      fly: async function (t, a, b, ms, col) { var g = q('#wPk'); g.innerHTML = chip(t, col); P.snd.whoosh(); await P.tween(ms, function (k) { var p = at(a + (b - a) * k); g.setAttribute('transform', 'translate(' + p + ')'); }); },
      gone: function () { q('#wPk').innerHTML = ''; },
      door: function (ok) { q('#wDoor').setAttribute('fill', ok == null ? '#d8412f' : ok ? '#1c8a68' : '#d8412f'); q('#wDoorT').textContent = ok == null ? '閉' : ok ? '入れた' : '拒否'; if (ok) P.snd.open(); else if (ok === false) P.snd.shut(); },
      show: function (t) { q('#wDoorT').textContent = t; q('#wDoor').setAttribute('fill', '#22335a'); },
      pc: function (t) { q('#wPc').textContent = t; },
      bag: function (list) { bag = list; q('#wBag').innerHTML = (list.length ? '<text x="190" y="164" font-size="12" fill="#e9dcc8">盗んだもの</text>' : '') + list.map(function (t, i) { return '<g transform="translate(' + (218 + i * 52) + ',182)">' + chip(t) + '</g>'; }).join(''); },
      /* 社員が送る → 途中で写し取る → 本物はそのまま届く */
      steal: async function (t) { W.door(null); await W.fly(t, 0, .5, 620); P.snd.grab(); W.bag([t]); await P.wait(160); await W.fly(t, .5, 1, 480); W.gone(); W.door(true); },
      replay: async function (t, ok) { W.door(null); await P.wait(120); await W.fly(t, .5, 1, 620); W.gone(); W.door(ok); await P.wait(250); }
    };
    return W;
  }

  var OPT = {
    'ア': '固定パスワードを，TLS による暗号通信を使い，クライアントからサーバに送信して，サーバで検証する。',
    'イ': '端末のシリアル番号を，クライアントで秘密鍵を使って暗号化し，サーバに送信して，サーバで検証する。',
    'ウ': 'トークンという機器が自動的に表示する，認証のたびに異なる数字列をパスワードとしてサーバに送信して，サーバで検証する。',
    'エ': '利用者が入力したパスワードと，サーバから受け取ったランダムなデータとをクライアントで演算し，その結果をサーバに送信して，サーバで検証する。'
  };
  function exam(P) {
    return P.ask({ tag: '令和8年度 問4', exam: true, orig: true, keep: true, q: 'チャレンジレスポンス認証方式に該当するものはどれか。', next: 'ピンを上げにいく', o: [
      { k: 'ア', t: OPT['ア'], why: '送っているのは、パスワードそのもの。サーバから届く値を探そう。' },
      { k: 'イ', t: OPT['イ'], why: '暗号にはしている。でも、サーバから届く値がどこにもない。' },
      { k: 'ウ', t: OPT['ウ'], why: '毎回ちがう数字だが、作ったのはトークン。サーバから届いた値ではない。' },
      { k: 'エ', t: OPT['エ'], ok: true, why: '「サーバから受け取ったランダムなデータ」がチャレンジ、「演算した結果」がレスポンス。' }] });
  }
  var MEMO = [
    { q: 'チャレンジレスポンス認証では、何が、どちらから届いて、何を返す？', a: 'サーバから毎回ちがう**ランダムな値**（チャレンジ）が届く。パスワードと合わせて計算し、**結果だけ**（レスポンス）を返す。' },
    { q: 'リプレイ攻撃とは？', a: '盗んだ通信を**そのまま送り直して**、本人になりすます手口。中身を解読できなくても成り立つことがある。' },
    { q: 'トークンが表示する、毎回ちがう数字列を送る方式は何という？ チャレンジレスポンスとの違いは？', a: '**ワンタイムパスワード**。問4のウの方式には、サーバから届くランダムな値（チャレンジ）がない。' }
  ];

  SG.add({
    id: 'q4', n: 4, no: '問4　認証', title: '盗んだ通信で入れるか', min: 5, bye: '依頼人「パスワードを長くしても、毎回同じものを送っていたら、送り直しは防げないんですね」',
    phases: [
      async function (P) {
        var W = wire(P);
        await P.letter('社員は毎朝、パスワードを送ってサーバーに入ります。途中で通信を盗まれても大丈夫か、試してもらえますか。', '依頼人：情報システム担当');
        P.note('地下の線にもぐりこんだ。社員が、パスワードを送る。');
        await P.act('通信を写し取る'); await W.steal('neko7');
        P.note('写し取れた。社員は、ふつうにログインした。'); await P.next(); W.door(null);
        await P.ask({ guess: true, keep: true, q: '夜になった。盗んだ neko7 を、そのままサーバーに送ると？', o: [{ t: '入れる' }, { t: '入れない' }] });
        await W.replay('neko7', true);
        await P.say('入れてしまった', ['サーバーが見るのは、届いた文字が正しいかどうか。', 'だから、本人が送ったのか、盗んだ人が送ったのかは分からない。']);
      },
      async function (P) {
        var W = wire(P);
        P.note('そこで依頼人は、パスワードを暗号にして送ることにした。毎回、同じ暗号文になる方式だ。');
        await P.act('暗号文を写し取る'); await W.steal('x9Q#z'); await P.wait(500); W.door(null);
        await P.ask({ guess: true, keep: true, q: '次の日。盗んだ暗号文は x9Q#z。元のパスワードは読めない。このまま送ると？', o: [{ t: '入れる' }, { t: '入れない' }] });
        await W.replay('x9Q#z', true);
        await P.say('読めなくても、入れた', ['サーバーは、届いた暗号文を確かめる。', 'この方式では、正しい暗号文は毎回同じ。', 'だから、きのう盗んだ暗号文も、きょう正しいものとして通る。', '盗んだ通信をそのまま送り直す手口を、**リプレイ攻撃**という。']);
        await P.ask({ q: '送り直しで入られないようにするには？', o: [
          { t: '送る値を、毎回ちがうものにする', ok: true, why: 'きのうの値が、きょうは通らなくなる。盗んでも使い道がない。' },
          { t: 'パスワードを、もっと長くする', why: '長くしても、写し取ってそのまま送れば同じこと。' },
          { t: 'もっと解読しにくい暗号にする', why: '調査員は解読していない。そのまま送っただけなので、暗号の強さでは止まらない。' }] });
      },
      async function (P) {
        var W = wire(P);
        await P.say('毎回ちがう値を送るしくみ', [
          ['ログインのたびに、サーバーが先に**ランダムな数**を送る。', async function () { W.show('4'); await W.fly('4', 1, 0, 800, '#8fd3ff'); W.gone(); W.pc('4'); }],
          ['PCは、その数とパスワードを合わせて計算する。', async function () { W.pc('計算中'); }],
          ['計算の**結果だけ**を送る。パスワードは送らない。', async function () { await W.fly('結果', 0, 1, 800); W.gone(); W.show('結果'); }],
          ['サーバーも同じ計算をしていて、結果が合えば入れる。', async function () { W.door(true); }]], 'PC役をやってみる');
        W.pc('4'); W.door(null);
        await P.num({ q: 'あなたが社員のPC役。パスワードは数字の7。届いた数に7をかけて、一の位だけ返す。', calc: '4 × 7 → 一の位は', a: 8, hint: '4 × 7 ＝ 28。一の位だけを返す。' });
        await W.fly('8', 0, .5, 380); P.snd.grab(); W.bag(['8']); await W.fly('8', .5, 1, 380); W.gone(); W.door(true); await P.wait(500);
        W.show('9'); W.pc(''); await W.fly('9', 1, 0, 600, '#8fd3ff'); W.gone(); W.pc('9');
        await P.num({ q: '次のログイン。今度は 9 が届いた。', calc: '9 × 7 → 一の位は', a: 3, hint: '9 × 7 ＝ 63。一の位だけを返す。' });
        await W.fly('3', 0, .5, 380); P.snd.grab(); W.bag(['8', '3']); await W.fly('3', .5, 1, 380); W.gone(); W.door(true); await P.wait(500);
        W.pc(''); W.show('6');
        await P.ask({ keep: true, q: 'また調査員に戻る。盗んだ返事は 8 と 3。いまサーバーが出している数は 6。8 を送ると？', next: '次へ',
          run: async function () { await W.replay('8', false); },
          o: [{ t: '入れる', why: '6 × 7 ＝ 42 なので、いま正しい返事は 2。8 は、4 が届いたときの返事だった。' }, { t: '入れない', ok: true, why: '6 × 7 ＝ 42 で、いま正しい返事は 2。8 は、4 が届いたときの返事なので合わない。' }] });
        await P.say('止まった', ['届く数が毎回ちがうので、正しい返事も毎回ちがう。', 'だから、前に盗んだ返事は使えない。', 'かけ算は練習用。本物は、結果を見てもパスワードを割り出しにくい計算を使う（ハッシュ関数という計算など）。']);
      },
      async function (P) {
        var W = wire(P);
        await P.say('名前を覚える', [
          ['サーバーが出すランダムな値を、**チャレンジ**という。', async function () { W.show('6'); await W.fly('6', 1, 0, 700, '#8fd3ff'); W.gone(); W.pc('6'); }],
          ['PCが返す計算結果を、**レスポンス**という。', async function () { await W.fly('2', 0, 1, 700); W.gone(); W.door(true); }],
          'この方式が、**チャレンジレスポンス認証**。',
          '見分ける点の1つめ：**サーバーから**、毎回ちがう値が届く。',
          '見分ける点の2つめ：パスワードは送らず、**計算の結果**を送る。']);
        await P.say('問題に出てくる言葉', ['**クライアント**：サーバにつなぐ側の機器。ここでは、社員のPC。', '**TLS**：通信を暗号にして、途中の盗み見や書きかえを防ぐしくみ。https のページで使われている。', '**トークン**：ログイン用の数字などを表示する、小さな機器。', '**秘密鍵**：持ち主だけが持っている、暗号の計算に使う鍵。'], '本物の試験問題へ');
      },
      async function (P) {
        P.stage.innerHTML && wire(P);
        await exam(P);
        await P.pins([
          { k: 'ア', tag: '選択肢ア', orig: OPT['ア'], q: 'チャレンジレスポンス認証ではない。なぜ？', o: [
            { t: 'パスワードそのものを送っていて、サーバから届く値もない', ok: true, why: 'これは、ふつうのパスワード認証。TLS で守られた通信は、写し取って送り直しても、ふつうは通らない。アが違うのは、危ないからではなく、方式が違うから。' },
            { t: '通信が暗号になっていない', why: '「TLS による暗号通信を使い」とある。通信は守られている。送る中身に注目。' },
            { t: 'サーバで検証している', why: '正解のエも、サーバで検証する。そこは同じ。' }] },
          { k: 'イ', tag: '選択肢イ', orig: OPT['イ'], q: 'チャレンジレスポンス認証ではない。なぜ？', o: [
            { t: '送る値に、サーバから届く毎回ちがう値が入っていない', ok: true, why: '送るのは固定のシリアル番号をもとにした値。盗んだ値を、あとで送り直されるおそれがある。' },
            { t: '秘密鍵を使っている', why: '秘密鍵を使うチャレンジレスポンス認証もある（届いたランダムな値を、秘密鍵で計算して返す）。鍵のあるなしでは決まらない。' },
            { t: 'シリアル番号では短すぎる', why: '長さは関係ない。固定の番号だけで、サーバから届く値がないことが問題。' }] },
          { k: 'ウ', tag: '選択肢ウ', orig: OPT['ウ'], q: '毎回ちがう値を送るのに、チャレンジレスポンス認証ではない。なぜ？', o: [
            { t: '数字を出したのはトークンで、サーバから届いた値ではない', ok: true, why: 'これは**ワンタイムパスワード**（使い捨てのパスワード）。表示された数字を、そのまま送っている。' },
            { t: '同じ数字を何度も使う', why: '「認証のたびに異なる数字列」とある。使い回さないのが、この方式のよいところ。' },
            { t: '専用の機器を使っている', why: '機器を使うチャレンジレスポンス認証もある。機器のあるなしでは決まらない。' }] },
          { k: 'エ', tag: '選択肢エ（正解）', orig: OPT['エ'], q: 'この文の中で、チャレンジにあたるのは？', o: [
            { t: 'サーバから受け取ったランダムなデータ', ok: true, why: 'これを使って演算した結果が、レスポンス。パスワードそのものは送っていない。' },
            { t: '利用者が入力したパスワード', why: 'パスワードは、本人とサーバだけが知っているもの。サーバから届くランダムなデータではない。' },
            { t: 'サーバに送信する演算の結果', why: 'それは返すほう。つまりレスポンス。' }] }
        ]);
        return P.recall(MEMO.slice(), '最後に思い出す');
      }
    ],
    review: async function (P) {
      wire(P); var f = await exam(P);
      var s = await P.recall(['ア', 'イ', 'ウ'].map(function (k) { return { q: '選択肢' + k + '：' + OPT[k] + '<br>なぜ違う？', a: { 'ア': '**パスワードそのもの**を送っている。サーバから届くランダムな値もない。ふつうのパスワード認証。', 'イ': '固定の番号をもとにした値で、**サーバから届く毎回ちがう値**が入っていない。', 'ウ': '数字を出したのは**トークン**で、サーバから届いた値ではない。ワンタイムパスワード。' }[k] }; }).concat(MEMO.slice(0, 2)), '理由を思い出す');
      return s + (f.ok ? 0 : 1);
    }
  });
})();
