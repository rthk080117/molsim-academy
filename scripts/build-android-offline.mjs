import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

console.log('[1/4] Type-checking & building offline IIFE bundle via Vite...');
execSync('npx tsc --noEmit && npx vite build --config vite.config.offline.ts', {
  cwd: projectRoot,
  stdio: 'inherit',
});

const distDir = path.join(projectRoot, 'dist-offline');
const jsPath = path.join(distDir, 'bundle.js');
const cssDir = path.join(distDir, 'assets');
const cssFiles = fs.readdirSync(cssDir).filter((f) => f.endsWith('.css'));

if (!fs.existsSync(jsPath) || cssFiles.length === 0) {
  throw new Error('Offline build did not produce expected bundle.js and CSS file.');
}

console.log('[2/4] Optimizing embedded KaTeX fonts (keeping woff2 for compact Android bundle)...');
let cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8'))
  .join('\n');

// KaTeX CSS includes woff2, woff, and ttf fallbacks for every font face.
// Modern Android Chrome / WebView / Firefox (Android 5+) all support woff2 natively.
// Stripping redundant woff and ttf data URIs trims ~2.5 MB while keeping 100% crisp KaTeX math offline.
cssContent = cssContent
  .replace(/,\s*url\((["']?)data:font\/woff;base64,[^)]+\)\s*format\((["']?)woff\2\)/g, '')
  .replace(/,\s*url\((["']?)data:application\/font-woff;base64,[^)]+\)\s*format\((["']?)woff\2\)/g, '')
  .replace(/,\s*url\((["']?)data:font\/ttf;base64,[^)]+\)\s*format\((["']?)truetype\2\)/g, '')
  .replace(/,\s*url\((["']?)data:application\/x-font-ttf;base64,[^)]+\)\s*format\((["']?)truetype\2\)/g, '')
  .replace(/,\s*url\((["']?)data:application\/octet-stream;base64,[^)]+\)\s*format\((["']?)(?:woff|truetype)\2\)/g, '');

let jsContent = fs.readFileSync(jsPath, 'utf8');
// Safely escape closing script tags inside inlined JS
jsContent = jsContent.replace(/<\/script/gi, '<\\/script');

const iconSvgPath = path.join(projectRoot, 'public', 'icon.svg');
let iconDataUri = '';
if (fs.existsSync(iconSvgPath)) {
  const svgB64 = fs.readFileSync(iconSvgPath).toString('base64');
  iconDataUri = `data:image/svg+xml;base64,${svgB64}`;
}

console.log('[3/4] Assembling single-file standalone iOS & Android HTML...');
const standaloneHtml = `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0d1526" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="MolSim Lab" />
    <meta name="format-detection" content="telephone=no" />
    ${iconDataUri ? `<link rel="icon" href="${iconDataUri}" type="image/svg+xml" />` : ''}
    ${iconDataUri ? `<link rel="apple-touch-icon" href="${iconDataUri}" />` : ''}
    <title>MolSim Academy — マルチスケールシミュレーション学習ラボ (Offline iOS/Android)</title>
    <style>${cssContent}</style>
  </head>
  <body>
    <div id="root">
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Hiragino Sans','Noto Sans JP',sans-serif;max-width:560px;margin:28px auto;padding:22px;border-radius:16px;background:#0f172a;color:#f1f5f9;border:1px solid #334155;line-height:1.7;">
        <div style="font-size:0.8rem;color:#38bdf8;font-weight:700;letter-spacing:0.04em;">MolSim Academy — マルチスケールシミュレーション学習ラボ</div>
        <h1 style="font-size:1.15rem;margin:8px 0 12px;color:#ffffff;">画面が切り替わらない場合（JavaScript が制限されています）</h1>
        <p style="font-size:0.88rem;color:#cbd5e1;margin:0 0 14px;">
          iPhone の標準「ファイル」アプリ（Quick Look）や Android の「HTML ビューア」、LINE / Google Drive のプレビュー画面では、セキュリティ仕様により JavaScript がブロックされるためアプリが起動しません。
        </p>
        <div style="background:#1e293b;border-radius:10px;padding:12px 14px;margin-bottom:10px;font-size:0.84rem;">
          <strong style="color:#38bdf8;">■ iPhone / iPad (iOS) での開き方</strong><br/>
          App Store の無料ローカル HTML 対応アプリ（例：<strong>Documents by Readdle</strong>、<strong>HTML Viewer Q</strong>、<strong>Koder</strong> 等）にこのファイルを「共有」して開いてください。
        </div>
        <div style="background:#1e293b;border-radius:10px;padding:12px 14px;font-size:0.84rem;">
          <strong style="color:#34d399;">■ Android での開き方</strong><br/>
          1) Chrome のアドレスバーに <code style="color:#fbbf24;">file:///sdcard/Download/MolSim-Academy-Offline-Mobile.html</code> と入力して開く<br/>
          2) または <strong>Firefox</strong> / <strong>Chrome</strong>（「HTML ビューア」以外）を「アプリで開く」から選択してください。
        </div>
        <div id="molsim-boot-error" style="display:none;margin-top:12px;padding:10px 12px;border-radius:8px;background:#450a0a;color:#fecaca;font-size:0.78rem;white-space:pre-wrap;"></div>
      </div>
    </div>
    <script>
      window.__MOLSIM_OFFLINE__ = true;
      window.addEventListener('error', function (ev) {
        var box = document.getElementById('molsim-boot-error');
        if (box) {
          box.style.display = 'block';
          box.textContent = '起動エラー: ' + (ev && ev.message ? ev.message : String(ev));
        }
      });
    </script>
    <script>${jsContent}</script>
  </body>
</html>
`;

const releaseDir = path.join(projectRoot, 'release');
fs.mkdirSync(releaseDir, { recursive: true });

// Universal iOS + Android filename (plus Android alias kept for backward compatibility)
const releaseMobileHtmlPath = path.join(releaseDir, 'MolSim-Academy-Offline-Mobile.html');
const publicMobileHtmlPath = path.join(projectRoot, 'public', 'MolSim-Academy-Offline-Mobile.html');
const releaseAndroidHtmlPath = path.join(releaseDir, 'MolSim-Academy-Android-Offline.html');
const publicAndroidHtmlPath = path.join(projectRoot, 'public', 'MolSim-Academy-Android-Offline.html');

fs.writeFileSync(releaseMobileHtmlPath, standaloneHtml, 'utf8');
fs.writeFileSync(publicMobileHtmlPath, standaloneHtml, 'utf8');
fs.writeFileSync(releaseAndroidHtmlPath, standaloneHtml, 'utf8');
fs.writeFileSync(publicAndroidHtmlPath, standaloneHtml, 'utf8');

const readmeJa = `============================================================
 MolSim Academy — iOS / Android ローカル・オフライン版の使い方
============================================================

「MolSim-Academy-Offline-Mobile.html」（および同内容の Android 版）は、
JavaScript・CSS・数式フォント（KaTeX woff2）・全シミュレータを
1 つの HTML ファイルに完全内蔵したスタンドアロン版です。
PC サーバーやインターネット接続なしで、iPhone / iPad / Android 単体で動作します。

============================================================
【iOS（iPhone / iPad）での使い方】
============================================================
※重要：iPhone / iPad 標準の「ファイル」アプリで HTML を直接タップすると、
  Apple のプレビュー機能（Quick Look）が JavaScript の実行を制限するため、
  画面が真っ白になる場合があります。必ず下記いずれかの方法で開いてください。

■ 方法 A：ローカル HTML 対応アプリで完全オフライン起動（おすすめ）
1. AirDrop / iCloud Drive / メール / Wi-Fi ダウンロード等で
   「MolSim-Academy-Offline-Mobile.html」を iPhone / iPad の「ファイル」に保存
2. App Store の無料アプリ（例：「Documents by Readdle」「HTML Viewer Q」「Koder」等）
   でその HTML ファイルを開く
   → JavaScript・Canvas 描画・KaTeX 数式・CSV 読み込みまですべてオフライン動作します！
   （「ファイル」アプリから長押し →「共有」→ 上記アプリへ送ることも可能です）

■ 方法 B：同じ Wi-Fi 内の Safari で開いてホーム画面に追加（アプリ不要）
1. PC で開発サーバー起動中、iPhone の Safari で
   「http://<PCのIP>:5173/MolSim-Academy-Offline-Mobile.html」を開く
2. Safari の「共有」ボタン →「ホーム画面に追加」でアプリのように利用できます。

============================================================
【Android での使い方】
============================================================
1. USB ケーブル / Google Drive / 同じ Wi-Fi からのダウンロード等で
   「MolSim-Academy-Offline-Mobile.html」を「Download」フォルダに保存
2. Android の「Files（ファイル）」アプリから HTML ファイルをタップ
3. 開くアプリに「Chrome」または「Firefox」「Edge」を選択
   ※「HTML ビューア」ではなく「Chrome」等を選ぶと最も快適に動作します。
4. Chrome 右上の「⋮」→「ブックマーク」しておくと次回すぐ開けます。

============================================================
【含まれる全機能（完全オフライン動作）】
============================================================
・マルチスケール全体図 / 詳細な歴史タイムライン（全37マイルストーン）
・DFT（1D Kohn-Sham SCF ラボ）
・MD（2D Lennard-Jones + RDF + MSD 拡散係数ラボ）
・MC / GCMC（2D Ising 相転移 + ナノ細孔ガス吸着ラボ）
・COSMO-RS / COSMO-SAC（3D σ-surface + 活量係数ラボ）
・MLIP（PES/力/1D-MD安定性 + E(3)物理対称性・カットオフ盲点ラボ）
・有限要素法 FEM（CFD 単体・マイクロ波単体・連成：メッシュ表示・y⁺・S₁₁[dB]・収束プロット）
・サロゲートモデル（PINNs / FNO / RBF 逆設計ラボ）
・機械学習 ML（6モデル対決・正則化ラボ） / MI（ベイズ最適化・CSV 解析ラボ）
・実践ツール＆逆引きナビ / 単位換算 / 代表ソフト図鑑 / 用語集 / 参考文献リスト / クイズ
`;

fs.writeFileSync(path.join(releaseDir, '使い方_iOS_Android.txt'), readmeJa, 'utf8');
fs.writeFileSync(path.join(releaseDir, '使い方_Android.txt'), readmeJa, 'utf8');

const sizeMB = (Buffer.byteLength(standaloneHtml, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`[4/4] Done! Output size: ${sizeMB} MB`);
console.log(`  - ${releaseMobileHtmlPath}`);
console.log(`  - ${publicMobileHtmlPath}`);
console.log(`  - ${releaseAndroidHtmlPath}`);
