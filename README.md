# flash-word

パパパッ よみ：数字・ひらがな・カタカナを一文字ずつ一瞬だけ表示し、何だったかを絵か声で答える子ども向けの読みゲーム。

- `index.html` ゲーム本体（ビルドなし）
- 子どもごとの記録と速さ調整は、共通部品 `https://popo-pekoe.github.io/popo-score.js` を使う
- 共通のルールは `popo-pekoe.github.io` の `DEV.md`
- `gas/Code.gs` スプレッドシート保存用（Apps Script に貼る）

公開リポジトリのため、合言葉・保存先URL・子どもの名前はコードに書かない（端末で入力して端末内に保存する）。
