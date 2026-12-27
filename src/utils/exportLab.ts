// Universal client-side PNG image & UTF-8 BOM CSV exporter for all MolSim Academy labs.
// Works cleanly on Desktop, Android Chrome, and iOS browsers (fully offline, zero server dependencies).
import { getCurrentLanguage } from '../i18n/LanguageContext';

function safeFileStamp(label: string): string {
  const clean = label.replace(/[^\w\u3040-\u30ff\u4e00-\u9faf-]+/g, '_').slice(0, 32);
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
  return `MolSim_${clean}_${stamp}`;
}

function triggerDownload(href: string, filename: string): void {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Exports the currently active simulator <canvas> (or primary chart <svg>) inside .page-content as a PNG image.
 * Returns a human-readable status message.
 */
export async function exportActiveLabPng(pageTitle: string): Promise<string> {
  const isEn = getCurrentLanguage() === 'en';
  const main = document.querySelector('.page-content');
  if (!main) {
    return isEn ? 'Could not find an exportable view on this page.' : '出力対象の画面が見つかりませんでした。';
  }

  // 1. Prefer the largest visible simulator <canvas>
  const canvases = Array.from(main.querySelectorAll('canvas')).filter(
    (c) => c.width > 0 && c.height > 0 && c.offsetParent !== null
  );

  if (canvases.length > 0) {
    // Pick the largest canvas by pixel area
    const target = canvases.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const pad = 20;
    const headerH = 34;
    const out = document.createElement('canvas');
    out.width = target.width + pad * 2;
    out.height = target.height + pad * 2 + headerH;
    const ctx = out.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillText(`MolSim Academy — ${pageTitle}`, pad, 26);
      ctx.drawImage(target, pad, headerH + 6);
      const dataUrl = out.toDataURL('image/png');
      triggerDownload(dataUrl, `${safeFileStamp(pageTitle)}.png`);
      return isEn ? 'Saved simulator snapshot as PNG!' : 'シミュレータ画像を PNG として保存しました！';
    }
  }

  // 2. Fallback: serialize the largest chart SVG inside .sim-canvas-wrap or .card
  const svgs = Array.from(main.querySelectorAll('svg')).filter((s) => {
    const rect = s.getBoundingClientRect();
    return rect.width >= 200 && rect.height >= 80;
  });

  if (svgs.length > 0) {
    const svg = svgs.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return rb.width * rb.height - ra.width * ra.height;
    })[0];

    const rect = svg.getBoundingClientRect();
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(Math.round(rect.width)));
    clone.setAttribute('height', String(Math.round(rect.height)));

    const xml = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    try {
      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const scale = 2;
          const out = document.createElement('canvas');
          out.width = Math.round(rect.width * scale) + 40;
          out.height = Math.round(rect.height * scale) + 70;
          const ctx = out.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#0b1120';
            ctx.fillRect(0, 0, out.width, out.height);
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 24px Inter, sans-serif';
            ctx.fillText(`MolSim Academy — ${pageTitle}`, 20, 38);
            ctx.drawImage(img, 20, 52, rect.width * scale, rect.height * scale);
            triggerDownload(out.toDataURL('image/png'), `${safeFileStamp(pageTitle)}.png`);
          }
          resolve();
        };
        img.onerror = reject;
        img.src = url;
      });
      return isEn ? 'Saved chart image as PNG!' : 'グラフ画像を PNG として保存しました！';
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return isEn
    ? 'No simulator canvas or chart found on this tab (try opening the Interactive Lab tab).'
    : 'この画面には出力できるシミュレータ画像・グラフがありません（体験ラボタブを開いてお試しください）。';
}

function csvEscape(v: string): string {
  const clean = v.replace(/\r?\n/g, ' ').trim();
  if (clean.includes(',') || clean.includes('"')) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

/**
 * Exports all currently displayed telemetry metrics, slider parameters, and styled tables on the active page as UTF-8 BOM CSV.
 */
export function exportActiveLabCsv(pageTitle: string): string {
  const isEn = getCurrentLanguage() === 'en';
  const main = document.querySelector('.page-content');
  if (!main) {
    return isEn ? 'Could not find exportable data on this page.' : '出力対象のデータが見つかりませんでした。';
  }

  const rows: string[][] = isEn
    ? [
        ['Section', 'Item', 'Value'],
        ['Meta', 'Page', pageTitle],
        ['Meta', 'Exported At', new Date().toLocaleString('en-US')],
      ]
    : [
        ['セクション', '項目', '値'],
        ['メタ情報', 'ページ', pageTitle],
        ['メタ情報', '出力日時', new Date().toLocaleString('ja-JP')],
      ];

  // 1. Live simulator telemetry (.metric-box)
  const metricBoxes = Array.from(main.querySelectorAll('.metric-box'));
  for (const box of metricBoxes) {
    const label = box.querySelector('.metric-box-label')?.textContent?.trim();
    const val = box.querySelector('.metric-box-val')?.textContent?.trim();
    if (label && val) {
      rows.push([isEn ? 'Telemetry Metrics' : '計測メトリクス', label, val]);
    }
  }

  // 2. Active slider/control parameters (.control-group)
  const controls = Array.from(main.querySelectorAll('.control-group'));
  for (const cg of controls) {
    const valEl = cg.querySelector('.control-value');
    const lblEl = cg.querySelector('.control-label');
    if (valEl && lblEl) {
      const val = valEl.textContent?.trim() ?? '';
      const rawLabel = lblEl.textContent?.replace(val, '').trim() ?? '';
      if (rawLabel && val) {
        rows.push([isEn ? 'Parameters' : '設定パラメータ', rawLabel, val]);
      }
    }
  }

  // 3. Any visible comparison/result tables (.styled-table)
  const tables = Array.from(main.querySelectorAll('.styled-table'));
  tables.forEach((tbl, tIdx) => {
    const trs = Array.from(tbl.querySelectorAll('tr'));
    if (trs.length === 0) return;
    rows.push([]);
    rows.push([isEn ? `Table #${tIdx + 1}` : `表データ #${tIdx + 1}`]);
    for (const tr of trs) {
      const cells = Array.from(tr.querySelectorAll('th, td')).map((c) => c.textContent?.trim() ?? '');
      if (cells.length > 0) rows.push(cells);
    }
  });

  if (rows.length <= 3) {
    return isEn
      ? 'No metrics or tables to export on this tab (try the Interactive Lab or comparison table tab).'
      : 'この画面には CSV 出力できるメトリクスや表データがありません（体験ラボや比較表タブでお試しください）。';
  }

  // Add UTF-8 BOM (\uFEFF) so Excel on Windows/Mac opens Japanese cleanly without mojibake
  const csvContent = '\uFEFF' + rows.map((r) => r.map(csvEscape).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${safeFileStamp(pageTitle)}.csv`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return isEn
    ? `Exported ${rows.length - 3} rows of metrics, parameters, and tables as CSV!`
    : `現在の計測値・設定値・表データ（${rows.length - 3} 行）を CSV 保存しました！`;
}
