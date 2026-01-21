# Netomari Web Platform

Netomari（ねとまり）は、キャンピングカーの販売・レンタル、協力店検索、ユーザーコミュニティを提供する総合プラットフォームです。

## 概要

このプロジェクトは、Next.js 14 の App Router を使用して構築されています。車中泊とアウトドアライフをトータルサポートする機能を提供します。

### 主な機能

- **車両販売**: キャンピングカーの検索・閲覧
- **レンタル**: キャンピングカーのレンタル予約
- **協力店検索**: RVパークや提携店舗の検索
- **コミュニティ**: ユーザー同士の情報共有・体験記投稿

## 技術スタック

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UIベース)
- **State Management**: Zustand（予定）
- **Backend Integration**: Salesforce, Stripe, Cloudinary（予定）

## セットアップ

開発サーバーを起動:

\`\`\`bash
npm run dev
# または
yarn dev
# または
pnpm dev
\`\`\`

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## プロジェクト構成

詳細は `../nextjs資料.md` を参照してください。

```
netomari-web/
├── app/                    # App Router
│   ├── (public)/          # 公開ページ
│   ├── (auth)/            # 認証関連
│   ├── (protected)/       # 認証必須エリア
│   └── (partner)/         # 協力店ポータル
├── components/            # UIコンポーネント
│   ├── ui/               # shadcn/ui
│   ├── layout/           # Header, Footer
│   └── features/         # 機能別コンポーネント
├── lib/                  # ユーティリティ
└── public/              # 静的アセット
```

## 開発

- `app/page.tsx` などを編集すると、ページが自動的に更新されます
- このプロジェクトは `next/font` を使用して、日本語フォント（Noto Sans JP、Zen Kaku Gothic New）を自動最適化しています

## デプロイ

Vercel Platform での デプロイが推奨されます。

詳細は [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) を参照してください。
