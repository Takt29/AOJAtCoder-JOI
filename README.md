AOJ/AtCoder-JOI
===

JOI過去問の正答状況表示サイト (React ver.)

## 開発

React + TypeScript + Vite。Node.js のバージョンは `.nvmrc` を参照。

```sh
npm install
npm run dev        # 開発サーバー (http://localhost:3000)
npm test           # テスト (Vitest)
npm run lint       # ESLint
npm run typecheck  # 型チェック
npm run build      # dist/ にビルド
npm run preview    # ビルド結果の確認
```

- 問題・コンテストのデータは `public/data/tasks.json` / `public/data/contests.json`（データの整合性は `src/data.test.ts` でチェック）
- `main` ブランチへの push で Firebase Hosting にデプロイされる

## 難易度色

| 難易度 | 背景色 | 文字色 |
|:-----:|-------|-------|
| 1 | #EBF1DE | #000000 |
| 2 | #DCE6F2 | #000000 |
| 3 | #DBEEF4 | #000000 |
| 4 | #D2DBE5 | #000000 |
| 5 | #A5B6CB | #000000 |
| 6 | #CCC1DA | #000000 |
| 7 | #B3A2C7 | #000000 |
| 8 | #FCD5B5 | #000000 |
| 9 | #FFFF00 | #000000 |
|10 | #FF6600 | #000000 |
|11 | #FF0000 | #000000 |
|12 | #000000 | #FF0000 |

