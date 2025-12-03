# webpro_3Q

収支管理アプリ（課題③）サンプルプロジェクト

## 選択した課題
課題③（認証、収支一覧、CRUD、サマリー、フィルタ、詳細ページ）

## 概要
ログイン/登録ができる収支管理アプリ。ユーザーごとに収支項目を作成・編集・削除でき、期間や区分でフィルタできます。ページ上部に総収入・総支出・残高を表示します。詳細は一覧から開けます。

## 基本機能
- メールアドレスとパスワードによる認証（登録／ログイン）
- 収支一覧表示（項目名、金額、区分、日付）
- 収支の新規作成、編集、削除（amount/type は必須）

## 追加機能
- 収支サマリー表示（総収入、総支出、残高）
- 収支区分フィルタ（収入のみ／支出のみ／すべて）
- 期間フィルタ（開始日・終了日）
- 詳細表示（一覧の詳細ボタン、または URL クエリ ?id=... ）

## 技術スタック
### バックエンド
- Node.js, Express
- PostgreSQL
- JWT（認証トークン）

### フロントエンド
- HTML, CSS, Vanilla JavaScript

## セットアップ
1. リポジトリをクローン
2. ルートの `.env.example` を `.env` にコピーし、`DATABASE_URL` と `JWT_SECRET` を設定
3. PostgreSQL に接続して `init.sql` を実行（テーブル作成）
4. 依存関係をインストールしてサーバーを起動

```bash
npm install
npm run dev
```

フロントエンドは `public/` 以下の静的ファイルを使用します。

## ルーティング（主な API）
- POST /api/register
- POST /api/login
- GET /api/items
- POST /api/items
- GET /api/items/:id
- PUT /api/items/:id
- DELETE /api/items/:id
- GET /api/summary

---

## デプロイ
Render などのホスティングにデプロイ可能です。Render を利用する際は `DATABASE_URL` に Render の Postgres 接続文字列、`JWT_SECRET` を設定してください。

## ライセンス
MIT
