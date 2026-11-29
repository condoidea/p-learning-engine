/* =========================================================
 * WORD PLAZA（英単語・甥や姪に渡す版）デッキ「サンプル」— 英検3級くらいの20語
 *
 *  お試し用のサンプル。単語・例文・手がかり・覚え方は、すべてこのアプリのためのオリジナル。
 *  本番の単語は、使う人が AI に作ってもらって読み込む（plaza.html の「❓ つかい方・デッキの作り方」）。
 *  例文の決まり：どの例文にも同じステップの別の見出し語が1つ入り、ステップの全語がちょうど1回ずつ他の例文に出る
 *  （例文を全部読むと、どの語にも2回出会う）。
 *  形式は docs/vocab/単語データの作り方.md。
 * ========================================================= */
window.VOCAB_DECK = {
  id: 'plaza-sample',
  app: 'en',
  title: 'サンプル',
  brand: 'WORD PLAZA',
  sub: '英検3級くらい・20語',
  lang: 'en',
  skin: 'avenue',
  sound: 'us',
  /* 見出し語ではない、少し難しい語：例文の中で点線 → タップで意味のバルーン */
  gloss: {
    'dinosaur': '恐竜',
    'castle': '城',
    'carried': '運んだ（carry の過去形）',
    'trip': '旅行',
    'map': '地図'
  },
  sections: [
    { id: 'S1', name: 'ステップ1 学校と町' },
    { id: 'S2', name: 'ステップ2 毎日のこと' }
  ],
  words: [
    /* ---------------- ステップ1 学校と町 ---------------- */
    { id: 'library', s: 'S1', w: 'library', pos: 'n', ja: '図書館',
      ex: ['You can borrow books from the {library} for two weeks.', '図書館では、本を2週間借りられる。'],
      clue: { t: 'ctx', text: '📚 本がずらりと並んでいて、だれでも静かに読める建物' } },
    { id: 'borrow', s: 'S1', w: 'borrow', pos: 'v', ja: 'を借りる',
      ex: ['I {borrowed} a book about the museum.', '博物館についての本を借りた。'],
      clue: { t: 'ctx', text: '✏️ 消しゴムを忘れた！ となりの子に「ちょっと使わせて、あとで返すね」' },
      memo: '反対は lend（貸す）。borrow は「自分のほうに持ってくる」' },
    { id: 'museum', s: 'S1', w: 'museum', pos: 'n', ja: '博物館・美術館',
      ex: ['I remember the big dinosaur at the {museum}.', '博物館の大きな恐竜を覚えている。'],
      clue: { t: 'ctx', text: '🦖 恐竜の骨や古い絵が、ガラスの向こうに並んでいる' },
      memo: '発音は「ミュー“ジ”アム」。ジにいちばん力を入れる' },
    { id: 'remember', s: 'S1', w: 'remember', pos: 'v', ja: 'を覚えている・思い出す',
      ex: ['Do you {remember} the name of the hospital?', 'その病院の名前を覚えている？'],
      clue: { t: 'ctx', text: '💭 小さいころの夏休みのこと、いまでも頭に残っている' },
      memo: '反対は forget（忘れる）' },
    { id: 'hospital', s: 'S1', w: 'hospital', pos: 'n', ja: '病院',
      ex: ['We visited my grandmother in the {hospital}.', '入院している祖母に会いに、病院へ行った。'],
      clue: { t: 'ctx', text: '🚑 救急車が止まる、白い大きな建物。お医者さんと看護師さんがいる' } },
    { id: 'visit', s: 'S1', w: 'visit', pos: 'v', ja: 'を訪ねる・訪問する',
      ex: ['Be careful when you {visit} the old castle.', '古いお城を訪ねるときは、気をつけてね。'],
      clue: { t: 'ctx', text: '🏠 週末、おばあちゃんの家まで会いに行く' },
      memo: '「〜を訪ねる」の「を」も visit にふくまれる：visit Kyoto（to はいらない）' },
    { id: 'careful', s: 'S1', w: 'careful', pos: 'adj', ja: '注意深い・気をつける',
      ex: ['Don\'t eat so quickly. Be {careful} with the hot soup.', 'そんなに急いで食べないで。熱いスープに気をつけて。'],
      clue: { t: 'parts', text: 'care（気にかける）＋ -ful（〜でいっぱいの）' },
      memo: 'Be careful!＝「気をつけて！」。副詞は carefully' },
    { id: 'quickly', s: 'S1', w: 'quickly', pos: 'adv', ja: 'すばやく・急いで',
      ex: ['He walked {quickly} to the station.', '彼は駅まで急いで歩いた。'],
      clue: { t: 'parts', text: 'quick ＋ -ly（「どんなふうに」を表す形）' },
      memo: 'fast（速く）とも言える。slowly（ゆっくり）が反対' },
    { id: 'station', s: 'S1', w: 'station', pos: 'n', ja: '駅',
      ex: ['I got lost on my way to the {station}.', '駅へ行くとちゅうで、道に迷った。'],
      clue: { t: 'ctx', text: '🚃 電車が止まって、人が乗ったり降りたりする所' },
      memo: 'police station＝警察署、fire station＝消防署。「人や乗り物がいる所」' },
    { id: 'get_lost', s: 'S1', w: 'get lost', pos: 'phr', ja: '道に迷う',
      ex: ['Take this map so you don\'t {get lost} in the big library.', '大きな図書館で迷わないように、この地図を持っていって。'],
      clue: { t: 'parts', text: 'get（〜になる）＋ lost（なくした・見うしなった）' },
      memo: '過去は got lost。lost は lose（なくす）の過去分詞' },

    /* ---------------- ステップ2 毎日のこと ---------------- */
    { id: 'breakfast', s: 'S2', w: 'breakfast', pos: 'n', ja: '朝食・朝ごはん',
      ex: ['I usually have toast for {breakfast}.', '朝ごはんは、たいていトーストだ。'],
      clue: { t: 'parts', text: 'break（やぶる）＋ fast（何も食べないでいること）。夜のあいだの「食べない」をやぶる' },
      memo: '昼ごはんは lunch、夜ごはんは dinner' },
    { id: 'usually', s: 'S2', w: 'usually', pos: 'adv', ja: 'たいてい・ふだんは',
      ex: ['We {usually} practice soccer after school.', 'ぼくたちは、たいてい放課後にサッカーを練習する。'],
      clue: { t: 'ctx', text: '📅 毎日ではないけど、だいたいいつもそう' },
      memo: 'always（いつも）＞ usually ＞ sometimes（ときどき）の順に回数が減る' },
    { id: 'practice', s: 'S2', w: 'practice', pos: 'v', ja: 'を練習する',
      ex: ['I was tired, but I {practiced} the piano for an hour.', '疲れていたけど、1時間ピアノを練習した。'],
      clue: { t: 'ctx', text: '🎹 発表会に向けて、毎日同じ曲をくり返しひく' },
      memo: '「〜することを練習する」は practice ＋ 〜ing（practice speaking English）' },
    { id: 'tired', s: 'S2', w: 'tired', pos: 'adj', ja: '疲れた',
      ex: ['My kind friend carried my bag because I was {tired}.', 'ぼくが疲れていたので、やさしい友だちがかばんを持ってくれた。'],
      clue: { t: 'ctx', text: '😮‍💨 一日じゅう走り回って、もう動けない…' },
      memo: 'I\'m tired.＝「疲れた」。be tired of 〜 だと「〜にあきた」' },
    { id: 'kind', s: 'S2', w: 'kind', pos: 'adj', ja: '親切な・やさしい',
      ex: ['It is very {kind} of you to invite me.', '招待してくれるなんて、本当に親切だね。'],
      clue: { t: 'ctx', text: '🤝 道でこまっているおばあさんに、声をかけて手伝ってあげる人' },
      memo: '名詞の kind は「種類」（a kind of 〜＝〜の一種）。意味がちがうので注意' },
    { id: 'invite', s: 'S2', w: 'invite', pos: 'v', ja: 'を招待する・さそう',
      ex: ['She {invited} me to her party, so I will bring a cake.', '彼女がパーティーに招待してくれたので、ケーキを持っていく。'],
      clue: { t: 'ctx', text: '💌「土曜日に家でパーティーをするから来てね」とカードをわたす' },
      memo: 'invite A to B＝A を B に招待する' },
    { id: 'bring', s: 'S2', w: 'bring', pos: 'v', ja: 'を持ってくる・連れてくる',
      ex: ['Please {bring} your favorite book tomorrow.', '明日、お気に入りの本を持ってきてね。'],
      clue: { t: 'ctx', text: '🎒「明日は、自分の水着を学校に…」' },
      memo: '過去は brought。「持っていく（ここから向こうへ）」は take' },
    { id: 'favorite', s: 'S2', w: 'favorite', pos: 'adj', ja: 'お気に入りの',
      ex: ['Don\'t worry. Your {favorite} cap is in my bag.', '心配しないで。君のお気に入りの帽子は、ぼくのかばんの中だよ。'],
      clue: { t: 'ctx', text: '⭐ たくさんある中で、これがいちばん！' },
      memo: 'What is your favorite 〜?＝「いちばん好きな〜は何？」' },
    { id: 'worry', s: 'S2', w: 'worry', pos: 'v', ja: '心配する',
      ex: ['I {worry} about the test, but I look forward to the trip after it.', 'テストが心配だけど、そのあとの旅行は楽しみだ。'],
      clue: { t: 'ctx', text: '😟 明日のテスト、うまくいくかな…夜もねむれない' },
      memo: 'worry about 〜＝〜のことを心配する。Don\'t worry.＝「心配しないで」' },
    { id: 'look_forward_to', s: 'S2', w: 'look forward to', use: 'look forward to A ／ 〜ing', pos: 'phr', ja: 'を楽しみに待つ',
      ex: ['I always {look forward to} breakfast on Sundays.', '日曜日の朝ごはんを、いつも楽しみにしている。'],
      clue: { t: 'parts', text: 'look（見る）＋ forward（前のほうへ）＋ to 〜（〜に向かって）' },
      memo: 'to のあとは名詞か 〜ing（look forward to seeing you）。to see にしない' }
  ]
};
