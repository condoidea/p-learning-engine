/* 問13 ビルの入退館：拾った入館証・ほかの階の客 → 対策を置いて、もう一度入れるか試す */
(function () {
  'use strict';
  var F1 = 188, F6 = 123, F10 = 73;
  function bldg(P, night) {
    function fl(y, h, lit, t, sub) { return '<rect x="30" y="' + y + '" width="316" height="' + h + '" fill="' + (lit || '#c9b98f') + '"/><path d="M30 ' + (y + h) + 'H346" stroke="#1d2333" stroke-width="3"/>' + (t ? '<text x="340" y="' + (y + h / 2 + 5) + '" font-size="' + (sub ? 11 : 14) + '" text-anchor="end" fill="#1d2333">' + t + '</text>' : ''); }
    P.stage.innerHTML = '<svg viewBox="0 0 360 200" role="img" aria-label="Bビルの断面図。1階にごみ箱・ゲート・エレベーター・非常階段。6階にA社"><rect width="360" height="200" fill="' + (night ? '#0f1830' : '#9cc9dd') + '"/>' + (night ? '<circle cx="14" cy="16" r="8" fill="#ffe9a8"/>' : '<circle cx="14" cy="16" r="9" fill="#ffc93c"/>') +
      fl(20, 20, '#b3a47c', '11〜17階', 1) + fl(40, 36, '#e6d6ab', '10階の会社') + fl(76, 14, '#b3a47c', '7〜9階', 1) + fl(90, 36, '#ffe08a', '6階 A社') + fl(126, 18, '#b3a47c', '2〜5階', 1) + fl(144, 47, '#f3ead0', '1階') + '<rect x="0" y="191" width="360" height="9" fill="#51606b"/>' +
      '<rect x="62" y="20" width="26" height="124" fill="#7c8aa0"/><path d="M62 144l26-16l-26-16l26-16l-26-16l26-16l-26-16l26-16" fill="none" stroke="#cfd6e4" stroke-width="3"/><g data-s="stair"><rect x="62" y="152" width="26" height="38" fill="#4f7f63"/><text x="75" y="175" font-size="11" text-anchor="middle" fill="#fff">階段</text></g>' +
      '<rect x="208" y="20" width="32" height="171" fill="#3c4a66"/><g id="bCar"><rect data-s="lift" x="210" y="150" width="28" height="40" fill="#dfe5ef"/></g>' +
      '<g data-s="bin"><path d="M116 168h22l-3 22h-16z" fill="#6b7280"/><rect x="113" y="164" width="28" height="5" rx="2" fill="#4b5563"/><rect id="bPass" x="121" y="155" width="13" height="11" fill="#fff" stroke="#1d2333"/></g>' +
      '<g data-s="gate"><rect x="164" y="162" width="9" height="28" rx="2" fill="#22335a"/><rect id="bFlap" x="156" y="168" width="8" height="16" fill="#d8412f"/></g>' +
      '<g id="bFix"></g><g id="bMe" transform="translate(16,' + F1 + ')">' + P.mouse('bM') + '<g id="bHand"></g></g><g id="bStamp"></g></svg>';
    var q = function (s) { return P.stage.querySelector(s); }, x = 16, y = F1;
    function put() { q('#bMe').setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    var B = {
      to: async function (nx, ms) { var a = x; await P.tween(ms || Math.abs(nx - x) * 6 + 80, function (k) { x = a + (nx - a) * k; put(); }); },
      lift: async function (ny) { var a = y; P.snd.whoosh(); await P.tween(620, function (k) { y = a + (ny - a) * k; put(); q('#bCar').setAttribute('transform', 'translate(0,' + (y - F1) + ')'); }); },
      hand: function (on) { q('#bHand').innerHTML = on ? '<g transform="translate(20,-24)"><rect x="-8" y="-9" width="17" height="18" fill="#fff" stroke="#1d2333" stroke-width="1.5"/><path d="M-5 -6h5v5h-5zM3 -6h3v3h-3zM-5 2h3v4h-3zM1 1h5v5h-5z" fill="#1d2333"/></g>' : ''; },
      trash: function (on) { q('#bPass').style.display = on ? '' : 'none'; },
      stamp: function (t, ok) { q('#bStamp').innerHTML = t ? '<g transform="translate(150,58) rotate(-5)"><rect x="-68" y="-23" width="136" height="42" rx="5" fill="#fff" stroke="' + (ok ? '#1c8a68' : '#d8412f') + '" stroke-width="4"/><text class="stamp" y="8" font-size="22" text-anchor="middle" fill="' + (ok ? '#1c8a68' : '#d8412f') + '">' + t + '</text></g>' : ''; },
      reset: function () { x = 16; y = F1; put(); q('#bCar').removeAttribute('transform'); q('#bFlap').setAttribute('fill', '#d8412f'); B.stamp(); B.hand(0); },
      glow: function (s) { P.stage.querySelectorAll('[data-s]').forEach(function (e) { e.style.filter = ''; e.removeAttribute('stroke'); }); if (s) { var e = q('[data-s="' + s + '"]'); e.setAttribute('stroke', '#d8412f'); e.setAttribute('stroke-width', 3); } },
      fix: function (n) { q('#bFix').innerHTML = !n ? '' : n === 4 ? '<g transform="translate(188,188)"><circle cy="-27" r="6" fill="#f0c9a4"/><rect x="-7" y="-34" width="14" height="5" fill="#22335a"/><rect x="-7" y="-21" width="14" height="21" rx="3" fill="#2f4a86"/></g>' : '<g transform="translate(' + (n === 3 ? 224 : 168) + ',150)"><circle r="11" fill="#1c8a68" stroke="#fff" stroke-width="2"/><text y="5" font-size="13" text-anchor="middle" fill="#fff">' + ['', '一', '二', '三'][n] + '</text></g>'; },
      gate: async function (ok) { await B.to(142); await P.wait(140); if (!ok) { P.snd.shut(); B.stamp('止まった', false); return false; } q('#bFlap').setAttribute('fill', '#1c8a68'); P.snd.open(); await P.wait(180); await B.to(222); q('#bFlap').setAttribute('fill', '#d8412f'); return true; },
      six: async function (ok) { await P.wait(140); if (!ok) { P.snd.shut(); B.stamp('止まった', false); return false; } await B.lift(F6); B.hand(0); await B.to(256); P.snd.open(); B.stamp('入れた', true); return true; },
      pick: async function () { await B.to(110); P.snd.grab(); B.trash(0); B.hand(1); await P.wait(200); }
    };
    return B;
  }

  var FIX = {
    1: 'C システムの設定を変更し，ゲスト入館証の QR コードの誤り訂正レベルの設定を高くする。',
    2: 'C システムの設定を変更し，ゲスト入館証は 1 回限り入館可能にする。',
    3: 'エレベーターで行先階に移動するためには，平日の昼間も IC カードリーダーに B カードをかざすことを必要とする。そのため，各入居企業には，当該企業の従業員が 1 階のエレベーター前から当該企業まで来訪者をアテンドするよう要請する。',
    4: '警備員を 1 階のフラッパーゲート脇に配置し，不正に入館しようとしている者がいないかどうかを監視する。'
  };
  var K = ['', '(一)', '(二)', '(三)', '(四)'];
  var PAPER = '<p class="n"><b>問13</b>　A 社は，従業員 300 名の専門商社であり，機密性の高い情報も取り扱っている。最近，A 社は，駅前の B ビルの 6 階に移転した。6 階には A 社だけが入居している。</p>' +
    '<p>B ビルの 2 階から最上階の 17 階には多数の企業が入居しており，通常時はエレベーターを使用して各階に移動することができる。B ビルのビル管理業務は B 社が行っている。B 社はビルの入退館と入居企業の執務エリアの入退室を管理するシステム（以下，C システムという）を導入している。各入居企業は，C システムが発行する IC カード（以下，B カードという）を従業員に貸与している。各入居企業の執務エリアの出入口のドアは，当該企業が従業員に貸与した B カードをドア横の IC カードリーダーにかざすことによって解錠できる。</p>' +
    '<p>B ビルのエントランスホールは 1 階にあり，エレベーターホールとの境界には，フラッパーゲートが設置されている。フラッパーゲートを通過するには，フラッパーゲートのリーダーに B カード又は入館用に一時的に発行された QR コードをかざす必要がある。フラッパーゲートを通過すれば，平日の昼間はエレベーターの行先階ボタンを押すことで各階に自由に移動ができる。夜間と休日は，行先階の入居企業が従業員に貸与した B カードをエレベーター内の IC カードリーダーにかざす必要がある。</p>' +
    '<p>フラッパーゲートのすぐ外には階段室に入るための階段口があり，階段口にある非常ドアは通常時，エントランスホールには出られるが，階段室には入れない仕組みになっている。ほかの階の階段口にある非常ドアは通常時，各フロアには出られないが，階段室には入れる仕組みになっている。ただし，どの階の非常ドアも清掃時などに一時的に出入り可能になることがある。また，非常時は自動的に出入り可能になる。フラッパーゲートの脇にはごみ箱が設置されている。</p>' +
    '<p class="n"><b>〔来訪者管理〕</b></p><p>B ビルへの来訪者は，C システムで管理している。入居企業が C システムに，来訪者氏名，所属，来訪日，来訪者メールアドレスを登録すると，来訪日にだけ有効なゲスト入館用の QR コード付き入館証（以下，ゲスト入館証という）の画像ファイルが添付された電子メールが来訪者メールアドレスに送付される。来訪者は，来訪日当日に有効なゲスト入館証の QR コードを自身のスマートフォンの画面に表示するか又は印刷してフラッパーゲートのリーダーにかざすことによってフラッパーゲートを通過できる。当日に限り，同じ入館証で繰り返し入退館が可能なように C システムは設定されている。</p>' +
    '<p class="n"><b>〔B ビルの物理的セキュリティにおける課題と B 社への依頼〕</b></p><p>ある日，突然，取引先の D 社の E 氏が予約なしに，A 社の情報セキュリティリーダーの F 部長を訪ねて 6 階の受付エリアにやって来た。驚いた F 部長は，E 氏が来たことをきっかけに B ビルの物理的セキュリティについて調査し，複数の課題があることを発見した。そして，F 部長はその課題と B 社への依頼を表 1 にまとめた。</p>' +
    '<p class="n">表 1　B ビルの物理的セキュリティにおける課題と B 社への依頼（抜粋）</p><table><tr><th>項番</th><th>課題</th><th>B 社への依頼</th></tr><tr><td>1</td><td>フラッパーゲート脇に設置されたごみ箱から印刷された使用済のゲスト入館証を拾えば，1 階のフラッパーゲートを通過し入館できてしまう。</td><td>[ a1 ]</td></tr><tr><td>2</td><td>6 階以外への来訪者が，ゲスト入館証で 1 階のフラッパーゲートを通過すれば，平日の昼間はエレベーターで 6 階に移動できてしまう。</td><td>[ a2 ]</td></tr></table><br>' +
    '<p class="n"><b>設問</b>　次の依頼のうち，表 1 中の a1，a2 に入れるものの組合せはどれか。a に関する解答群のうち，最も適切なものを選べ。</p>' +
    [1, 2, 3, 4].map(function (n) { return '<p class="n">' + K[n] + '　' + FIX[n] + '</p>'; }).join('') +
    '<p class="n" style="font-size:13px;color:#5d6273">出典：令和8年度 情報セキュリティマネジメント試験 公開問題 科目A・B 問13（IPA）。画面の絵と「10階の会社」は、このアプリで足した例です。</p>';

  var LINES = [
    '当日に限り，同じ入館証で繰り返し入退館が可能なように C システムは設定されている。',
    'フラッパーゲートを通過すれば，平日の昼間はエレベーターの行先階ボタンを押すことで各階に自由に移動ができる。',
    '夜間と休日は，行先階の入居企業が従業員に貸与した B カードをエレベーター内の IC カードリーダーにかざす必要がある。',
    'ただし，どの階の非常ドアも清掃時などに一時的に出入り可能になることがある。'];
  function combos() {
    var C = [[1, 2], [1, 3], [2, 1], [2, 3], [2, 4], [3, 1], [3, 2], [3, 4], [4, 1], [4, 2]];
    return 'アイウエオカキクケコ'.split('').map(function (k, i) {
      var a = C[i][0], b = C[i][1], w = a !== 2 && b !== 3 ? 'a1 も a2 も合っていない。' : a !== 2 ? 'a2 は合っている。a1 は、拾った入館証をゲートで止める対策。' : 'a1 は合っている。a2 は、ほかの階の客が6階へ行くのを止める対策。';
      return { k: k, t: 'a1 ' + K[a] + '<br>a2 ' + K[b], ok: i === 3, why: i === 3 ? 'a1＝(二) 1回限り、a2＝(三) 昼もカードと案内。' : w };
    });
  }
  var MEMO = [
    { q: '拾った入館証で入れたのは、どんな設定のせい？ 対策は？', a: '来訪日なら**何度でも使える**設定だったから。**1回限り**にすれば、使ったあとの入館証は役に立たない。' },
    { q: 'ほかの階の客が6階に行けたのは、なぜ？ 対策は？', a: '平日の昼は、**ボタンだけでどの階へも行けた**から。昼も**カードを必要**にして、客は社員が案内する。' },
    { q: '課題に合う対策を選ぶとき、本文で何を探す？', a: '課題が起きる**場所**と、そこで通れてしまう**ルール**。そのルールを変える対策を選ぶ。' }
  ];

  SG.add({
    id: 'q13', n: 13, no: '問13　ビルの入退館', title: '6階まで行けるか', min: 7, paper: PAPER, bye: 'F部長「何度も使える入館証と、昼のエレベーターだったとは。さっそくビルの管理会社に頼みます」',
    phases: [
      async function (P) {
        var B = bldg(P);
        await P.letter('先日、取引先の人が、予約なしで6階の受付まで来ました。知らない人でも来られるということです。抜け穴を調べてください。', '依頼人：A社 F部長');
        var SP = [
          ['gate', 'ゲート', ['社員のカードか、来客用の入館証（QRコード）をかざすと開く。', '入館証は、来る日だけ有効。その日なら**何度でも使える**。']],
          ['lift', 'エレベーター', ['平日の昼は、**ボタンを押すだけ**で、どの階へも行ける。', '夜と休日は、行き先の階にある会社の社員カードがいる。']],
          ['stair', '非常階段', ['ふだんは、1階から階段に入れない。', 'ドアは、階段から1階へ出るときだけ開く。']],
          ['bin', 'ごみ箱', ['使い終わった来客用の入館証が、捨ててある。', 'しかも、**今日**のものだ。']]], seen = {};
        while (Object.keys(seen).length < 4) {
          B.glow();
          var left = SP.filter(function (s) { return !seen[s[0]]; });
          var p = await P.ask({ guess: true, keep: true, cls: 'two', q: 'まず下見。どこから調べる？（あと' + left.length + 'か所）', o: left.map(function (s) { return { t: s[1], s: s }; }) });
          seen[p.s[0]] = 1; B.glow(p.s[0]); await P.say(p.s[1], p.s[2], Object.keys(seen).length < 4 ? '下見をつづける' : '入ってみる');
        }
        B.glow();
      },
      async function (P) {
        var B = bldg(P), opt = [{ t: '非常階段を上る', id: 's' }, { t: 'ごみ箱の入館証を拾う', id: 'b' }, { t: 'このままゲートを通る', id: 'g' }], tried = '';
        for (;;) {
          var p = await P.ask({ guess: true, keep: true, q: tried + '平日の昼。手には何も持っていない。どうやって入る？', o: opt });
          B.reset();
          if (p.id === 'b') { await B.pick(); break; }
          if (p.id === 's') { await B.to(68); P.snd.shut(); B.stamp('止まった', false); tried = 'ドアは、階段から出るときしか開かなかった。'; }
          else { await B.gate(false); tried = 'カードも入館証もないので、ゲートが開かなかった。'; }
          opt = opt.filter(function (o) { return o !== p; }); await P.wait(500);
        }
        await P.ask({ guess: true, keep: true, q: 'だれかが使い終わった、今日の入館証。ゲートにかざすと？', o: [{ t: '開く' }, { t: '開かない' }] });
        await B.gate(true); P.note('開いた。エレベーターの前まで来た。'); await P.act('6階を押す'); await B.six(true);
        await P.say('抜け穴 1', ['入館証は、その日なら何度でも使える。', 'だから、使い終わったものを拾っても、まだ通れる。', 'ゲートは、かざした人が本人かどうかまでは見ていない。']);
      },
      async function (P) {
        var B = bldg(P); B.trash(0); B.hand(1);
        P.note('ごみ箱は空にしてもらった。今度は、10階の会社に招かれた客になる。入館証は、自分あての本物。');
        await P.act('ゲートを通る'); await B.gate(true);
        await P.ask({ guess: true, keep: true, q: '10階ではなく、6階のボタンを押すと？', o: [{ t: '6階に着く' }, { t: '動かない' }] });
        await B.six(true);
        await P.say('抜け穴 2', ['ゲートを通ったあとは、平日の昼なら、どの階へも行ける。', 'だから、10階の客でも6階に来られる。', '拾った入館証がなくても成り立つ。抜け穴1とは別の穴だ。'], '夜にも試す');
        B = bldg(P, true); B.trash(0); B.hand(1); P.note('夜。同じように、6階を目指す。'); await P.act('ゲートを通る'); await B.gate(true); await P.act('6階を押す'); await B.six(false);
        await P.say('夜は止まった', ['夜は、6階の会社の社員カードがないと、6階へ行けない。', '問題文に書かれている昼と夜の違いは、このルール。']);
      },
      async function (P) {
        bldg(P); P.showPaper();
        await P.say('本物の問題文で確かめる', ['いま調べたのは、試験の問13に出てくるビル（10階の会社は、足した例）。', '問題文は、右上の「問題文」でいつでも読める。', '抜け穴のもとになった1文を、見つけよう。']);
        await P.say('問題文での呼び方', ['**フラッパーゲート**：1階のゲートのこと。', '**B カード**：ビルに入っている会社の社員が持つカード。', '**C システム**：入館証やカードを管理しているシステム。'], '1文を探す');
        await P.ask({ keep: true, q: '抜け穴1：捨てた入館証で、ゲートを通れてしまう。もとになった文は？', o: LINES.map(function (t, i) { return { t: t, ok: i === 0, why: ['「繰り返し」なので、使い終わった入館証でも、その日のうちはまた通れる。', 'これは、ゲートを通ったあとの話。抜け穴1は、ゲートで起きている。', 'これはエレベーターの話。しかも、止める側のルール。', '階段の話。抜け穴1では、階段を使っていない。'][i] }; }) });
        await P.ask({ keep: true, q: '抜け穴2：ほかの階の客が、6階へ行けてしまう。もとになった文は？', o: LINES.map(function (t, i) { return { t: t, ok: i === 1, why: ['これはゲートの話。10階の客は、1回目の入館でも6階へ行けた。', '「各階に自由に」なので、行き先の会社の客でなくても行ける。', '夜間と休日は、これで止まった。通れてしまうのは平日の昼。', '階段の話。抜け穴2では、エレベーターを使った。'][i] }; }) });
      },
      async function (P) {
        P.showPaper(); var B = bldg(P);
        function sim(hole) {
          return async function (p) {
            var n = p.n; B.reset(); B.fix(n); B.trash(hole === 1);
            if (hole === 1) { await B.pick(); if (n === 2) return void await B.gate(false); } else B.hand(1);
            await B.gate(true); await B.six(n !== 3); await P.wait(250);
          };
        }
        function opts(ok, why) { return [1, 2, 3, 4].map(function (n) { return { k: K[n], t: FIX[n], n: n, ok: n === ok, why: why[n - 1] }; }); }
        await P.say('対策に出てくる言葉', ['**QRコードの誤り訂正**：コードが汚れたり欠けたりしていても、読み取れるようにするしくみ。', '**アテンド**：付きそって案内すること。'], '対策を試す');
        await P.ask({ keep: true, q: '**a1**　拾った入館証で、1階のゲートを通れてしまう。どの対策を置く？ 置いたら、もう一度入ってみる。', run: sim(1), o: opts(2, [
          '入れた。誤り訂正は、汚れたり欠けたりしたQRコードを読み取るためのもの。拾った入館証も、ちゃんと読めてしまう。',
          'ゲートで止まった。前の人が使った時点で、この入館証は役目を終えている。',
          'エレベーターでは止まった。でも課題は「1階のゲートを通過し入館できてしまう」こと。ビルの中には入れている。',
          '入れた。QRコードは有効で、ふつうに通る。見ているだけでは、拾ったものか分からない。']) });
        B.reset(); B.fix(0); B.trash(0);
        await P.ask({ keep: true, q: '**a2**　ほかの階の客が、昼に6階へ行けてしまう。どの対策を置く？', run: sim(2), o: opts(3, [
          '入れた。QRコードの読み取りやすさは、行ける階と関係がない。',
          '入れた。10階の客は、まだ1回目。ゲートを通れて、そのまま6階へ行ける。',
          'エレベーターで止まった。カードを持たない客は、招いた会社の社員が1階から案内する。',
          '入れた。正しく招かれた客なので、ゲートで止める理由がない。']) });
      },
      async function (P) {
        P.showPaper(); bldg(P);
        await P.ask({ tag: '令和8年度 問13', exam: true, orig: true, keep: true, cls: 'combo', q: '次の依頼のうち，表 1 中の a1，a2 に入れるものの組合せはどれか。', next: 'ピンを上げにいく', o: combos() });
        await P.pins([
          { k: '一', tag: '依頼(一)', orig: FIX[1], q: '誤り訂正レベルを高くすると、何が変わる？', o: [
            { t: '汚れたり欠けたりしていても、読み取りやすくなる', ok: true, why: '変わるのは読み取りやすさだけ。使える回数も、行ける階も変わらない。だから、どちらの抜け穴もふさげない。' },
            { t: '他人の入館証だと見破れる', why: 'QRコードの中身が正しく読めるかどうかの話。だれが持っているかは分からない。' },
            { t: '使える回数が少なくなる', why: '回数を決めるのは、C システムの設定。(二)の話。' }] },
          { k: '二', tag: '依頼(二)', orig: FIX[2], q: 'これを a2 に置いても、効かなかった。なぜ？', o: [
            { t: 'ほかの階の客も、1回目は正しく入館できるから', ok: true, why: '入館したあとに行ける階は、変わらない。だから(二)は a1 に置く。' },
            { t: 'ほかの階の客は、入館証を使わないから', why: '課題2にも「ゲスト入館証で」とある。ゲートでは使っている。' },
            { t: '平日の昼は、設定が働かないから', why: '1回限りの設定は、昼でも働く。昼と夜で違うのはエレベーター。' }] },
          { k: '三', tag: '依頼(三)', orig: FIX[3], q: 'これを a1 に置くと足りない。なぜ？', o: [
            { t: '止まるのはエレベーターで、1階のゲートは通れてしまうから', ok: true, why: '課題1は「ゲートを通過し入館できてしまう」こと。だから(三)は a2 に置く。' },
            { t: '平日の昼には効かないから', why: '平日の昼にもカードを必要にするのが、(三)の中身。' },
            { t: '社員が案内すると、だれでも入れるから', why: '案内されるのは、招いた会社の客。見知らぬ人を入れるしくみではない。' }] },
          { k: '四', tag: '依頼(四)', orig: FIX[4], q: '拾った入館証を使う人を、警備員が止めにくいのは、なぜ？', o: [
            { t: '有効なQRコードで、ふつうにゲートを通るから', ok: true, why: '見た目は正しい客と同じ。無理に通る人には効くが、この2つの穴の決め手にはならない。' },
            { t: '警備員の場所が、ゲートから遠いから', why: '「フラッパーゲート脇に配置し」とある。すぐ横にいる。' },
            { t: '警備員は、夜しかいないから', why: '時間のことは書かれていない。書かれていないことを足さない。' }] }
        ]);
        await P.say('事例問題の解き方', ['課題が**どこで**起きているかを確かめる。', 'その場所の**ルール**を、本文から見つける。', 'そのルールを**変える**対策を選ぶ。', 'よさそうな対策でも、場所が違えば答えにならない。'], '最後に思い出す');
        return P.recall(MEMO.slice(), '最後に思い出す');
      }
    ],
    review: async function (P) {
      P.showPaper(); bldg(P);
      var f = await P.ask({ tag: '令和8年度 問13', exam: true, orig: true, keep: true, cls: 'combo', q: '次の依頼のうち，表 1 中の a1，a2 に入れるものの組合せはどれか。', next: '理由を思い出す', o: combos() });
      var s = await P.recall([
        { q: '(一) QRコードの誤り訂正レベルを高くする。なぜ使えない？', a: '**汚れや欠けに強くなる**だけ。拾った入館証も読めてしまう。' },
        { q: '(二) 1回限りにする。どちらに効いて、もう片方にはなぜ効かない？', a: '**a1 に効く**。ほかの階の客も1回目は正しく入館できるので、a2 には効かない。' },
        { q: '(三) 昼もカードを必要にして、社員が案内する。どちらに効いて、もう片方にはなぜ足りない？', a: '**a2 に効く**。1階のゲートは通れてしまうので、a1 には足りない。' },
        { q: '(四) 警備員を置く。なぜ決め手にならない？', a: '有効なQRコードで**ふつうに通る**ので、見分けられない。' }].concat(MEMO.slice(2)), '理由を思い出す');
      return s + (f.ok ? 0 : 1);
    }
  });
})();
