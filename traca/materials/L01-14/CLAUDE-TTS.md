# Claude 向け音声制作指示書 ｜ ¡TRACA! 第1〜14課

対象は [tts.tsv](tts.tsv) の300文。UTF-8、ヘッダーなし、1行が ID・タブ・スペイン語本文。読み上げるのは第2列だけ。音声は1文ずつ独立した MP3 とし、納品先はリポジトリ直下から見て `traca/audio/<id>.mp3`。先頭のゼロも保持する。

## 最初の試聴

[工程表](batches.tsv) の 01-1（01t01〜01t08）から始める。最初の3件で朝と午後の挨拶、問いかけの抑揚を確認する。日本語、番号、話者名、説明、BGM、効果音は入れない。

| ファイル | 読み上げ本文 |
|---|---|
| 01t01.mp3 | ¡Buenos días! |
| 01t02.mp3 | ¡Buenas tardes! |
| 01t03.mp3 | ¿Cómo estás? |

モデルへの演技指示は本文と分離する。

> Lee únicamente el texto en español de España, con voz cercana y natural, como en una conversación cotidiana. Mantén un ritmo claro y fluido, sin separar las sílabas ni exagerar la entonación. Respeta cada palabra, las preguntas y las exclamaciones. No añadas comentarios ni repitas la frase.

## 収録と検品

- 工程表は課ごとに最大10文、計37組。範囲は両端を含む。組は作業管理用で、APIの呼び出し回数とは別。複数文をまとめた場合は無音で分割し、数と順序を必ず照合する。日次枠に達したら未完了IDから再開する。
- [全例文](sentences.tsv) の場面と和訳は演技の参考に使う。本文の言い換え、主語や冠詞の補足、単複の変更は禁止。原稿に疑問があれば該当IDを保留する。
- 既存の同名ファイルは上書きせず、本文が一致し品質確認済みなら再利用する。録音の冒頭・語尾を切らず、前後の長い無音を除く。第15課と交互に再生して音量差を確認する。
- 全件を文字起こしして原稿と照合する。数字や句読点の表記差は吸収し、短い代名詞、語末の s、動詞の強勢、固有名詞は耳でも確認する。追加・脱落・読み違いは該当文だけ再生成する。
- 完了時に ID、ファイル名、検品結果、差異と保留理由を報告する。中間音声を納品物に混ぜない。教材・画面・課の読み込み設定は変更しない。

[book.tsv](book.tsv) の90文は既存教材の切り出し用。TTSの対象外。旧IDや誤答選択肢も読み上げない。
