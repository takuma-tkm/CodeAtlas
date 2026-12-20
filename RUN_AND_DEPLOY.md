# Chord Atlas 実行・デプロイ手順（localhost / GitHub Pages）

このアプリは React + TypeScript + Vite で構成された静的フロントエンドアプリ（PWA対応）です。バックエンドや外部APIは不要です。

---

## 1. 前提条件

- **Node.js**（v20 以上推奨。この環境では v22.15.1 を確認済み）
- **pnpm**（`pnpm-lock.yaml` が含まれているため推奨）または **npm**

pnpm が入っていない場合は、Corepack を有効化するかグローバルインストールします。

```powershell
# Corepack を使う場合
corepack enable

# または npm でインストールする場合
npm install -g pnpm
```

---

## 2. localhost での実行方法

### 2.1 依存関係のインストール

プロジェクトルートで以下を実行します。

```powershell
pnpm install
```

※ npm を使う場合：

```powershell
npm install
```

### 2.2 開発サーバーの起動

```powershell
pnpm dev
```

※ npm を使う場合：

```powershell
npm run dev
```

ターミナルに表示される URL（通常 `http://localhost:5173/`）をブラウザで開きます。  
`package.json` の `dev` スクリプトは `vite --host 0.0.0.0` のため、同じローカルネットワーク内のスマートフォンからも表示されるネットワーク URL でアクセスできます（Web Audio API の挙動やスマホ幅の確認に便利です）。

### 2.3 本番ビルドのローカル確認（PWA 含む）

```powershell
pnpm build
pnpm preview
```

※ npm を使う場合：

```powershell
npm run build
npm run preview
```

`tsc -b` による型チェックと `vite build` による `dist/` への静的出力・PWA アセット生成を行い、ローカルサーバーで配信確認できます（通常 `http://localhost:4173/`）。

---

## 3. GitHub Pages での公開方法

このプロジェクトの [vite.config.ts](./vite.config.ts) は、以下のように `VITE_BASE_PATH` 環境変数で公開パスを切り替えられるようになっています。

```ts
base: process.env.VITE_BASE_PATH || '/',
```

公開先 URL に応じて `VITE_BASE_PATH` を設定してください。

| 公開先 | URL の例 | `VITE_BASE_PATH` |
|---|---|---|
| プロジェクトサイト（通常の個人リポジトリ） | `https://<user>.github.io/<repo>/` | `/<repo>/` |
| ユーザー / Organization サイト | `https://<user>.github.io/` | `/`（省略可） |

> **注意**：プロジェクトサイトで `VITE_BASE_PATH` を設定し忘れると、JS / CSS / PWA アセットの読み込みパスが `/assets/...` になり 404 エラーが発生します。

### 3.1 GitHub Actions で自動デプロイする（推奨）

1. GitHub リポジトリの **Settings → Pages** を開きます。
2. **Build and deployment → Source** を **GitHub Actions** に変更します。
3. リポジトリ内に `.github/workflows/deploy.yml` を作成し、以下の内容をコミットして `main` ブランチにプッシュします。

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Build
        env:
          VITE_BASE_PATH: /${{ github.event.repository.name }}/
        run: pnpm build

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

> ユーザーサイト（`<user>.github.io`）にデプロイする場合は、上の `VITE_BASE_PATH` を `/` に変更してください。

### 3.2 ローカルで GitHub Pages 用にビルドだけ確認する方法

Windows PowerShell の場合：

```powershell
$env:VITE_BASE_PATH="/<repo>/"
pnpm build
pnpm preview
```

macOS / Linux / Git Bash の場合：

```bash
VITE_BASE_PATH=/<repo>/ pnpm build
pnpm preview
```

---

## 4. トラブルシューティング

- **GitHub Pages で画面が真っ白になる**
  - `VITE_BASE_PATH` が `/<リポジトリ名>/`（前後のスラッシュあり）になっているか確認してください。
- **音が鳴らない**
  - ブラウザの自動再生制限により、ユーザー操作（再生ボタン押下）のタイミングで音声を初期化します。端末の消音モードもご確認ください。
- **PWA の更新が反映されない**
  - 開発者ツールの Application → Service Workers で一度登録解除し、ハードリロードしてください。
- **ビルド時の型エラー**
  - `pnpm build` は `tsc -b && vite build` を実行するため、型エラーがある場合はビルドが停止します。エラー内容に沿って修正してから再実行してください。
