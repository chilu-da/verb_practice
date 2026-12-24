# Irregular Verbs Master

[練習を開く](https://chilu-da.github.io/verb_practice/)

70語の不規則動詞について、日本語の意味を見ながら原形・過去形・過去分詞を順番に答えます。Enterキー、または入力欄の右のボタンで採点します。

- **練習**：ランダム、スター付き、AAA・ABA・ABB・ABCの各活用型から範囲を選べます。
- **単語帳**：英語・日本語で検索し、3つの語形を確認したり、スターを付けたりできます。
- **成績**：正答率、回答数、ミスした単語を表示します。成績・スター・配色の設定は使っているブラウザに保存されます。

ロゴは、原形で習う「go」を書いた単語カードです。小さな青いチェックは回答の採点を表します。

## 開発

```sh
npm ci
npm run build
npm test
python3 -m http.server 8000
```

`http://localhost:8000/` で開きます。shadcn/uiのButtonとInputを静的HTMLに変換し、Tailwind CSSをビルドしています。ページを開く際のReactの読み込みはありません。

- `scripts/render.mjs`：画面構成とアイコン
- `src/theme.css`：配色・レイアウト
- `src/app.mjs`：画面操作と保存
- `src/quiz.mjs`・`src/verbs.mjs`：出題・採点・収録語
- `LICENSES/`：shadcn/ui、Phosphor Iconsのライセンス
