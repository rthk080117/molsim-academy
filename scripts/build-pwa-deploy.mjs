import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// =========================================================================
// Pure-Node PNG generator (draws the MolSim Academy atom icon cleanly)
// Produces true RGBA PNGs for Android PWA install (192/512) & iOS (180)
// =========================================================================
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter type 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderAtomIconPNG(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = size * 0.5;
  const cy = size * 0.5;
  const scale = size / 192;

  const orbits = [
    { angle: (30 * Math.PI) / 180, color: [56, 189, 248] }, // sky
    { angle: (-30 * Math.PI) / 180, color: [52, 211, 153] }, // emerald
    { angle: (90 * Math.PI) / 180, color: [167, 139, 250] }, // violet
  ];
  const rx = 58 * scale;
  const ry = 22 * scale;
  const strokeHalf = 3.6 * scale;
  const aa = Math.max(1.0, 1.2 * scale);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Base navy background #0d1526 with subtle center radial glow
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);

      let r = 13;
      let g = 21;
      let b = 38;

      if (dist < 76 * scale) {
        const glow = Math.max(0, 1 - dist / (76 * scale)) * 0.28;
        r = r * (1 - glow) + 34 * glow;
        g = g * (1 - glow) + 132 * glow;
        b = b * (1 - glow) + 218 * glow;
      }

      // Draw 3 rotated orbital rings with smooth analytical distance AA
      for (const orb of orbits) {
        const ca = Math.cos(-orb.angle);
        const sa = Math.sin(-orb.angle);
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        // Approximate signed distance to ellipse (lx/rx)^2 + (ly/ry)^2 = 1
        const f = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) - 1;
        const grad = 2 * Math.hypot(lx / (rx * rx), ly / (ry * ry));
        const dEll = grad > 1e-6 ? Math.abs(f) / grad : 999;
        if (dEll < strokeHalf + aa) {
          const alpha = Math.max(0, Math.min(1, (strokeHalf + aa - dEll) / aa));
          r = r * (1 - alpha) + orb.color[0] * alpha;
          g = g * (1 - alpha) + orb.color[1] * alpha;
          b = b * (1 - alpha) + orb.color[2] * alpha;
        }
      }

      // Bright central nucleus (#f8fafc)
      const nucR = 14 * scale;
      if (dist < nucR + aa) {
        const alpha = Math.max(0, Math.min(1, (nucR + aa - dist) / aa));
        r = r * (1 - alpha) + 248 * alpha;
        g = g * (1 - alpha) + 250 * alpha;
        b = b * (1 - alpha) + 252 * alpha;
      }

      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(r);
      rgba[idx + 1] = Math.round(g);
      rgba[idx + 2] = Math.round(b);
      rgba[idx + 3] = 255;
    }
  }
  return encodePNG(size, size, rgba);
}

// =========================================================================
// Build self-contained offline-ready PWA deploy folder (release/pwa-deploy)
// =========================================================================
console.log('[1/5] Building ES2018 self-contained offline bundle via Vite...');
execSync('npx tsc --noEmit && npx vite build --config vite.config.offline.ts', {
  cwd: projectRoot,
  stdio: 'inherit',
});

const distDir = path.join(projectRoot, 'dist-offline');
const jsPath = path.join(distDir, 'bundle.js');
const cssDir = path.join(distDir, 'assets');
const cssFiles = fs.readdirSync(cssDir).filter((f) => f.endsWith('.css'));

if (!fs.existsSync(jsPath) || cssFiles.length === 0) {
  throw new Error('Offline build did not produce expected bundle.js and CSS.');
}

console.log('[2/5] Optimizing CSS (inlined KaTeX woff2 fonts for 100% offline math)...');
let cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8'))
  .join('\n');

// Strip redundant woff & ttf data URIs, keeping compact woff2 (supported on all Android 5+ & iOS 10+)
cssContent = cssContent
  .replace(/,\s*url\((["']?)data:font\/woff;base64,[^)]+\)\s*format\((["']?)woff\2\)/g, '')
  .replace(/,\s*url\((["']?)data:application\/font-woff;base64,[^)]+\)\s*format\((["']?)woff\2\)/g, '')
  .replace(/,\s*url\((["']?)data:font\/ttf;base64,[^)]+\)\s*format\((["']?)truetype\2\)/g, '')
  .replace(/,\s*url\((["']?)data:application\/x-font-ttf;base64,[^)]+\)\s*format\((["']?)truetype\2\)/g, '')
  .replace(/,\s*url\((["']?)data:application\/octet-stream;base64,[^)]+\)\s*format\((["']?)(?:woff|truetype)\2\)/g, '');

const jsContent = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');

const deployDir = path.join(projectRoot, 'release', 'pwa-deploy');
fs.rmSync(deployDir, { recursive: true, force: true });
fs.mkdirSync(deployDir, { recursive: true });

console.log('[3/5] Generating high-resolution PNG icons (180, 192, 512) & manifest...');
fs.writeFileSync(path.join(deployDir, 'apple-touch-icon.png'), renderAtomIconPNG(180));
fs.writeFileSync(path.join(deployDir, 'icon-192.png'), renderAtomIconPNG(192));
fs.writeFileSync(path.join(deployDir, 'icon-512.png'), renderAtomIconPNG(512));

const iconSvgSrc = path.join(projectRoot, 'public', 'icon.svg');
if (fs.existsSync(iconSvgSrc)) {
  fs.copyFileSync(iconSvgSrc, path.join(deployDir, 'icon.svg'));
}

const manifest = {
  name: 'MolSim Academy — マルチスケールシミュレーション学習ラボ',
  short_name: 'MolSim Lab',
  description: 'DFT・NEB・MD・MC・COSMO-RS/SAC・MLIP・粗視化MD・FEM（CFD/マイクロ波/熱応力）・機械学習/MIを原理・歴史・模擬体験で学ぶオフライン対応PWA',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  background_color: '#0d1526',
  theme_color: '#0d1526',
  lang: 'ja',
  icons: [
    { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    { src: './icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
  ],
};
fs.writeFileSync(
  path.join(deployDir, 'manifest.webmanifest'),
  JSON.stringify(manifest, null, 2),
  'utf8'
);

const buildVersion = `molsim-pwa-v${Date.now()}`;
console.log(`[4/5] Writing Service Worker (${buildVersion}) & index.html...`);

const swContent = `const CACHE_NAME = '${buildVersion}';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Navigation requests: Network-first with instant Cache fallback when offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html') || caches.match('./'))
    );
    return;
  }

  // Static assets: Cache-first with network fallback & refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
`;
fs.writeFileSync(path.join(deployDir, 'sw.js'), swContent, 'utf8');

// Netlify / Cloudflare Pages cache headers (ensure sw.js & index.html always check for updates cleanly)
const headersFile = `/sw.js
  Cache-Control: no-cache, no-store, must-revalidate
/index.html
  Cache-Control: no-cache
/manifest.webmanifest
  Content-Type: application/manifest+json; charset=utf-8
  Cache-Control: no-cache
`;
fs.writeFileSync(path.join(deployDir, '_headers'), headersFile, 'utf8');

const indexHtml = `<!doctype html>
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
    <link rel="manifest" href="./manifest.webmanifest" />
    <link rel="icon" href="./icon-192.png" sizes="192x192" type="image/png" />
    <link rel="icon" href="./icon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
    <title>MolSim Academy — マルチスケールシミュレーション学習ラボ</title>
    <style>${cssContent}</style>
  </head>
  <body>
    <div id="root">
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Noto Sans JP',sans-serif;max-width:480px;margin:48px auto;padding:20px;text-align:center;color:#94a3b8;">
        MolSim Academy を読み込み中...
        <div id="molsim-boot-error" style="display:none;margin-top:12px;padding:10px;border-radius:8px;background:#450a0a;color:#fecaca;font-size:0.78rem;text-align:left;white-space:pre-wrap;"></div>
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
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
        });
      }
    </script>
    <script>${jsContent}</script>
  </body>
</html>
`;
fs.writeFileSync(path.join(deployDir, 'index.html'), indexHtml, 'utf8');

const guideText = `============================================================
 MolSim Academy — PWA 公開（ドラッグ＆ドロップ）手順書
 Android / iPhone 両対応・ホーム画面追加で完全オフライン動作！
============================================================

「pwa-deploy」フォルダの中には、全シミュレータ・KaTeX 数式フォント・
高解像度アイコン（iOS/Android用）・オフライン動作用 Service Worker (sw.js)
がすべて入っています。外部ネットワーク依存ゼロで動作します。

============================================================
【10 秒で公開する一番簡単な方法：Netlify Drop（無料）】
============================================================
1. PC のブラウザで以下を開く：
   https://app.netlify.com/drop
   （無料アカウント登録を案内された場合は GitHub / Google / メールで数秒作成）
2. 画面の点線エリアに、エクスプローラーから
   「pwa-deploy」フォルダごとそのままドラッグ＆ドロップ！
3. 数秒で専用の HTTPS URL（例：https://xxxx.netlify.app）が発行されます。
   ※他には Cloudflare Pages や GitHub Pages でもそのまま公開できます。

============================================================
【Android（Chrome）でのオフライン・アプリ化手順】
============================================================
1. 発行された HTTPS URL を Android の「Chrome」で開く（1 タップ！）
2. 数秒待つと Service Worker が全データを自動キャッシュします。
3. Chrome 右上の「⋮」メニュー →「アプリをインストール」または
   「ホーム画面に追加」をタップ！
   → 以降は機内モード・地下鉄・オフライン環境でもアイコン 1 タップで
     ネイティブアプリのように起動します！

============================================================
【iPhone / iPad（Safari）でのオフライン・アプリ化手順】
============================================================
1. 発行された HTTPS URL を iPhone の「Safari」で開く
2. 画面下部の「共有」ボタン（□に↑）→「ホーム画面に追加」をタップ！
   → 以降はオフライン環境でもアイコン 1 タップで起動します！

============================================================
【フォルダ構成（pwa-deploy/）】
============================================================
- index.html            : エントリーページ（PWA メタタグ・SW 登録内蔵）
- app.js / app.css      : アプリ本体＋KaTeX woff2 数式フォント内蔵
- sw.js                 : 完全オフラインキャッシュ用 Service Worker
- manifest.webmanifest  : Android / iOS インストール設定（相対パス対応）
- icon-192.png / 512.png / apple-touch-icon.png / icon.svg : アプリアイコン
- _headers              : Netlify / Cloudflare 用キャッシュ制御設定
`;

fs.writeFileSync(
  path.join(projectRoot, 'release', '使い方_PWA公開_ドラッグ＆ドロップ.txt'),
  guideText,
  'utf8'
);

const totalBytes = fs
  .readdirSync(deployDir)
  .reduce((acc, f) => acc + fs.statSync(path.join(deployDir, f)).size, 0);

console.log(`[5/5] Done! PWA Deploy Folder ready: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
console.log(`  Folder: ${deployDir}`);
fs.readdirSync(deployDir).forEach((f) => {
  const sz = (fs.statSync(path.join(deployDir, f)).size / 1024).toFixed(1);
  console.log(`    - ${f} (${sz} KB)`);
});
