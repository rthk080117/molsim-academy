# MolSim Academy — マルチスケールシミュレーション学習ラボ

> **▶ アプリをブラウザで今すぐ開く（無料・登録不要・PC / スマホ対応）**
> **https://rthk080117.github.io/molsim-academy/**
>
> ※ Android（Chrome：「アプリをインストール / ホーム画面に追加」）および iPhone（Safari：共有 →「ホーム画面に追加」）に対応しており、一度開けばオフライン環境でも学習できます。

電子スケール（DFT）から分子・メソスケール（MD・MC・COSMO-RS/SAC・MLIP・NEB・CG-MD）、連続体スケール（FEM：CFD・マイクロ波加熱）、機械学習・サロゲートモデル・PIML・マテリアルズインフォマティクス（MI）および基礎数学・最適化までを、**「入門・基礎・発展」3 段階解説 × 対話型体験ラボ × 全 13 分野の実装体験（手順シミュレータ）** で学べる Web / PWA 学習アプリです。

## 主な機能

- **全 13 トピックの体系カリキュラム**：基礎数学・最適化 / DFT / MD / MC (GCMC・kMC) / COSMO-RS・COSMO-SAC / MLIP / FEM (CFD・マイクロ波・メッシュ＆ソルバー) / 機械学習 (教師あり分類＆回帰・教師なし・交差検証) / 反応経路探索 (CI-NEB・WT-MetaD) / 粗視化 MD (Martini・DPD) / サロゲートモデル (EGO・Co-Kriging・POD-ROM・FNO) / PIML (PINNs・HNN・SINDy) / MI (Materials Project・CGCNN・能動学習)
- **全 13 トピックの「実装体験（手順シミュレータ）」**：COSMO-RS（構造→DFT→`.cosmo`→統計熱力学→$\gamma$）や FEM（ジオメトリ→境界条件→メッシュ→ソルバー→独立性検証）など、実務ワークフローをステップ形式で体験（推奨ベストプラクティス vs 典型的な失敗例の比較対応）
- **マルチスケール物性リレー**：COSMO-RS/SAC → FEM → サロゲート逆設計 → MI へと物性を引き継ぐ連携デモ
- **総合理解度クイズ（164 問）**：難易度・トピックを自由に選択してランダムテスト可能
- **完全オフライン対応**：PWA（Android / iOS ホーム画面追加でオフライン起動）、KaTeX 数式内蔵、アプリ内ローカル質問チャットボット、代表ソフトウェア図鑑、参考文献リスト、横断検索（`Ctrl+K`）

## ローカルでの起動・ビルド

Node.js 20 以上が必要です。

```bash
# 依存パッケージをインストール
npm install

# 開発サーバー起動 (http://localhost:5173/)
npm run dev

# 通常 Web ビルド (dist/)
npm run build

# PWA オフライン対応デプロイフォルダ生成 (release/pwa-deploy/)
npm run build:pwa

# スマホ単体オフライン HTML 生成 (release/MolSim-Academy-Offline-Mobile.html)
npm run build:android-offline
```

## GitHub Pages 自動公開（GitHub Actions）

このリポジトリの `main` ブランチへ push すると、`.github/workflows/deploy.yml` が自動で `npm run build:pwa` を実行し、GitHub Pages へデプロイします。

1. GitHub 上でリポジトリの **Settings → Pages** を開く
2. **Build and deployment → Source** を **GitHub Actions** に設定
3. `main` ブランチへ push（または **Actions** タブから手動実行）すると、数分で `https://<ユーザー名>.github.io/<リポジトリ名>/` に公開されます

## ライセンス

[MIT License](./LICENSE)
