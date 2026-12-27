import React, { useMemo, useState } from 'react';
import { Compass, Layers, Sparkles, Shuffle } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

type UnsupMethod = 'kmeans' | 'dbscan' | 'pca';
type UnsupDataset = 'blobs' | 'moons' | 'anisotropic';

interface Pt2D {
  x: number;
  y: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randn(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function generateUnsupData(kind: UnsupDataset, seed: number): Pt2D[] {
  const rng = mulberry32(seed);
  const pts: Pt2D[] = [];
  if (kind === 'blobs') {
    const centers = [
      [-0.78, -0.55],
      [0.75, -0.45],
      [0.05, 0.78],
    ];
    for (let c = 0; c < centers.length; c++) {
      for (let i = 0; i < 28; i++) {
        pts.push({
          x: centers[c][0] + randn(rng) * 0.22,
          y: centers[c][1] + randn(rng) * 0.22,
        });
      }
    }
    // Add 4 intentional outliers to illustrate DBSCAN noise detection!
    pts.push({ x: -1.32, y: 1.15 }, { x: 1.32, y: 1.1 }, { x: -1.25, y: -1.22 }, { x: 0.02, y: -1.28 });
  } else if (kind === 'moons') {
    for (let i = 0; i < 42; i++) {
      const t = (i / 41) * Math.PI;
      pts.push({
        x: Math.cos(t) - 0.35 + randn(rng) * 0.08,
        y: Math.sin(t) - 0.22 + randn(rng) * 0.08,
      });
      pts.push({
        x: 1 - Math.cos(t) - 0.65 + randn(rng) * 0.08,
        y: 0.42 - Math.sin(t) - 0.18 + randn(rng) * 0.08,
      });
    }
    pts.push({ x: -1.28, y: 1.05 }, { x: 1.25, y: -1.15 });
  } else {
    // Correlated anisotropic chemical descriptors (great for PCA!)
    for (let i = 0; i < 84; i++) {
      const u = randn(rng) * 0.72;
      const v = randn(rng) * 0.19;
      const ang = 0.62; // ~35 deg
      pts.push({
        x: u * Math.cos(ang) - v * Math.sin(ang),
        y: u * Math.sin(ang) + v * Math.cos(ang),
      });
    }
  }
  return pts.map((p) => ({
    x: Math.max(-1.42, Math.min(1.42, p.x)),
    y: Math.max(-1.42, Math.min(1.42, p.y)),
  }));
}

// k-means (Lloyd's algorithm)
function runKMeans(pts: Pt2D[], k: number, seed: number) {
  const rng = mulberry32(seed + 77);
  const centroids: Pt2D[] = [];
  const used = new Set<number>();
  while (centroids.length < k && used.size < pts.length) {
    const idx = Math.floor(rng() * pts.length);
    if (!used.has(idx)) {
      used.add(idx);
      centroids.push({ ...pts[idx] });
    }
  }
  const labels = new Array(pts.length).fill(0);
  for (let iter = 0; iter < 24; iter++) {
    let changed = false;
    for (let i = 0; i < pts.length; i++) {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = (pts[i].x - centroids[c].x) ** 2 + (pts[i].y - centroids[c].y) ** 2;
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      if (labels[i] !== bestC) {
        labels[i] = bestC;
        changed = true;
      }
    }
    for (let c = 0; c < centroids.length; c++) {
      let sx = 0;
      let sy = 0;
      let cnt = 0;
      for (let i = 0; i < pts.length; i++) {
        if (labels[i] === c) {
          sx += pts[i].x;
          sy += pts[i].y;
          cnt++;
        }
      }
      if (cnt > 0) {
        centroids[c] = { x: sx / cnt, y: sy / cnt };
      }
    }
    if (!changed) break;
  }
  let sse = 0;
  for (let i = 0; i < pts.length; i++) {
    const c = centroids[labels[i]];
    sse += (pts[i].x - c.x) ** 2 + (pts[i].y - c.y) ** 2;
  }
  return { labels, centroids, sse };
}

// DBSCAN (Ester et al., 1996)
function runDBSCAN(pts: Pt2D[], eps: number, minPts: number) {
  const n = pts.length;
  const labels = new Array(n).fill(-2); // -2 unvisited, -1 noise, >=0 cluster
  let clusterId = 0;

  const regionQuery = (idx: number) => {
    const res: number[] = [];
    const e2 = eps * eps;
    for (let j = 0; j < n; j++) {
      const d2 = (pts[idx].x - pts[j].x) ** 2 + (pts[idx].y - pts[j].y) ** 2;
      if (d2 <= e2) res.push(j);
    }
    return res;
  };

  for (let i = 0; i < n; i++) {
    if (labels[i] !== -2) continue;
    const nb = regionQuery(i);
    if (nb.length < minPts) {
      labels[i] = -1;
    } else {
      labels[i] = clusterId;
      const queue = [...nb];
      let qi = 0;
      while (qi < queue.length) {
        const j = queue[qi++];
        if (labels[j] === -1) labels[j] = clusterId;
        if (labels[j] !== -2) continue;
        labels[j] = clusterId;
        const nbJ = regionQuery(j);
        if (nbJ.length >= minPts) {
          for (const m of nbJ) queue.push(m);
        }
      }
      clusterId++;
    }
  }
  const noiseCount = labels.filter((l) => l === -1).length;
  return { labels, numClusters: clusterId, noiseCount };
}

// 2D PCA (Exact covariance eigen-decomposition, Jolliffe & Cadima 2016)
function runPCA(pts: Pt2D[]) {
  const n = Math.max(1, pts.length);
  let mx = 0;
  let my = 0;
  for (const p of pts) {
    mx += p.x;
    my += p.y;
  }
  mx /= n;
  my /= n;

  let cxx = 0;
  let cxy = 0;
  let cyy = 0;
  for (const p of pts) {
    const dx = p.x - mx;
    const dy = p.y - my;
    cxx += dx * dx;
    cxy += dx * dy;
    cyy += dy * dy;
  }
  cxx /= n;
  cxy /= n;
  cyy /= n;

  const trace = cxx + cyy;
  const det = cxx * cyy - cxy * cxy;
  const disc = Math.sqrt(Math.max(0, (trace * trace) / 4 - det));
  const lam1 = trace / 2 + disc;
  const lam2 = Math.max(0, trace / 2 - disc);

  let vx1 = 1;
  let vy1 = 0;
  if (Math.abs(cxy) > 1e-9) {
    vx1 = lam1 - cyy;
    vy1 = cxy;
    const norm = Math.hypot(vx1, vy1) || 1;
    vx1 /= norm;
    vy1 /= norm;
  } else if (cyy > cxx) {
    vx1 = 0;
    vy1 = 1;
  }
  const vx2 = -vy1;
  const vy2 = vx1;

  const totalVar = Math.max(1e-9, lam1 + lam2);
  const pc1Ratio = (lam1 / totalVar) * 100;
  const pc2Ratio = (lam2 / totalVar) * 100;

  const projections = pts.map((p) => {
    const t = (p.x - mx) * vx1 + (p.y - my) * vy1;
    return { x: mx + t * vx1, y: my + t * vy1, score1: t };
  });

  return { mean: { x: mx, y: my }, pc1: { x: vx1, y: vy1 }, pc2: { x: vx2, y: vy2 }, lam1, lam2, pc1Ratio, pc2Ratio, projections };
}

const CLUSTER_COLORS = ['#0ea5e9', '#f43f5e', '#10b981', '#f59e0b', '#a855f7', '#06b6d4'];

export const MLUnsupervisedLab: React.FC<{ level: DifficultyLevel }> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [method, setMethod] = useState<UnsupMethod>('dbscan');
  const [dataset, setDataset] = useState<UnsupDataset>('moons');
  const [seed, setSeed] = useState<number>(42);
  const [kClusters, setKClusters] = useState<number>(3);
  const [dbEps, setDbEps] = useState<number>(0.26);
  const [dbMinPts, setDbMinPts] = useState<number>(4);
  const [showPcaProj, setShowPcaProj] = useState<boolean>(true);

  const pts = useMemo(() => generateUnsupData(dataset, seed), [dataset, seed]);
  const kmeansRes = useMemo(() => runKMeans(pts, kClusters, seed), [pts, kClusters, seed]);
  const dbscanRes = useMemo(() => runDBSCAN(pts, dbEps, dbMinPts), [pts, dbEps, dbMinPts]);
  const pcaRes = useMemo(() => runPCA(pts), [pts]);

  const W = 420;
  const H = 320;
  const pad = 26;
  const mapX = (x: number) => pad + ((x + 1.5) / 3.0) * (W - 2 * pad);
  const mapY = (y: number) => pad + ((1.5 - y) / 3.0) * (H - 2 * pad);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={19} className="text-accent" /> {t('教師なし学習 体験ラボ（k-means / DBSCAN / PCA）', 'Unsupervised Learning Lab (k-means / DBSCAN / PCA)')}
          </h3>
          <span className="badge badge-advanced">
            {t('正解ラベルなしで構造・クラスタ・主軸を発見', 'Discover Structure, Clusters & Principal Axes Without Labels')}
          </span>
        </div>

        <div className="preset-row">
          <button
            type="button"
            className={`btn-secondary btn-sm ${method === 'kmeans' ? 'active-pill' : ''}`}
            onClick={() => {
              setMethod('kmeans');
              setDataset('blobs');
            }}
          >
            {t('k-means（重心分割）', 'k-means (Centroid Partitioning)')}
          </button>
          <button
            type="button"
            className={`btn-secondary btn-sm ${method === 'dbscan' ? 'active-pill' : ''}`}
            onClick={() => {
              setMethod('dbscan');
              setDataset('moons');
            }}
          >
            {t('DBSCAN（密度＋外れ値検出）', 'DBSCAN (Density + Outliers)')}
          </button>
          <button
            type="button"
            className={`btn-secondary btn-sm ${method === 'pca' ? 'active-pill' : ''}`}
            onClick={() => {
              setMethod('pca');
              setDataset('anisotropic');
            }}
          >
            {t('PCA（主成分分析・次元削減）', 'PCA (Dimensionality Reduction)')}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Layers size={13} /> {t('データ分布：', 'Distribution:')}
          </span>
          {(
            [
              { id: 'blobs', label: t('3 球状クラスタ＋外れ値', '3 Spherical Clusters + Outliers') },
              { id: 'moons', label: t('三日月（非球形）＋外れ値', 'Two Moons (Non-convex) + Outliers') },
              { id: 'anisotropic', label: t('相関斜め分布（PCA 向き）', 'Correlated Anisotropic (Ideal for PCA)') },
            ] as { id: UnsupDataset; label: string }[]
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              className={`btn-secondary btn-sm ${dataset === d.id ? 'active-pill' : ''}`}
              style={{ fontSize: '0.75rem' }}
              onClick={() => setDataset(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-grid">
        {/* Controls */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <strong style={{ fontSize: '0.92rem' }}>{t('ハイパーパラメータ ＆ 評価指標', 'Hyperparameters & Metrics')}</strong>

          {method === 'kmeans' && (
            <>
              <div className="control-group">
                <label className="control-label">
                  <span>{t('クラスタ数 k（事前指定が必要）', 'Number of Clusters k (must be preset)')}</span>
                  <span className="mono">k = {kClusters}</span>
                </label>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={kClusters}
                  onChange={(e) => setKClusters(Number(e.target.value))}
                />
              </div>
              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-label">{t('クラスタ内 SSE', 'Within-Cluster SSE')}</div>
                  <div className="metric-value mono">{kmeansRes.sse.toFixed(2)}</div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">{t('データ点数', 'Samples')}</div>
                  <div className="metric-value mono">{pts.length}</div>
                </div>
              </div>
              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.8rem' }}>
                {isEn ? (
                  <>
                    <strong>Observation:</strong> k-means cleanly separates spherical blobs, but switch to "Two Moons" and it fails because it can only draw straight Voronoi boundaries! By contrast, <strong>DBSCAN</strong> separates non-convex shapes and isolates outliers automatically.
                  </>
                ) : (
                  <>
                    <strong>観察ポイント：</strong> 球状クラスタは鮮やかに分離できますが、データ分布を「三日月」へ切り替えると k-means は直線ボロノイ境界しか引けず失敗します！一方 <strong>DBSCAN</strong> なら非球形も外れ値も自動分離できます。
                  </>
                )}
              </div>
            </>
          )}

          {method === 'dbscan' && (
            <>
              <div className="control-group">
                <label className="control-label">
                  <span>{t('近傍半径 ε（点の連結距離）', 'Neighborhood Radius ε (connectivity)')}</span>
                  <span className="mono">ε = {dbEps.toFixed(2)}</span>
                </label>
                <input
                  type="range"
                  min={0.12}
                  max={0.55}
                  step={0.02}
                  value={dbEps}
                  onChange={(e) => setDbEps(Number(e.target.value))}
                />
              </div>
              {level !== 'beginner' && (
                <div className="control-group">
                  <label className="control-label">
                    <span>{t('最小コア点数 minPts', 'Min Core Points (minPts)')}</span>
                    <span className="mono">minPts = {dbMinPts}</span>
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={8}
                    step={1}
                    value={dbMinPts}
                    onChange={(e) => setDbMinPts(Number(e.target.value))}
                  />
                </div>
              )}
              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-label">{t('自動発見クラスタ数', 'Discovered Clusters')}</div>
                  <div className="metric-value mono" style={{ color: 'var(--emerald)' }}>
                    {dbscanRes.numClusters}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">{t('検出ノイズ（×印）', 'Detected Outliers (×)')}</div>
                  <div className="metric-value mono" style={{ color: 'var(--rose)' }}>
                    {dbscanRes.noiseCount} {t('点', 'pts')}
                  </div>
                </div>
              </div>
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.8rem' }}>
                {isEn ? (
                  <>
                    <strong>Strength of DBSCAN (Ester et al., 1996):</strong> Requires no preset cluster count k, traces non-convex shapes like moons accurately, and flags isolated anomalies (×) as noise automatically.
                  </>
                ) : (
                  <>
                    <strong>DBSCAN（Ester et al., 1996）の強み：</strong> クラスタ数 k を事前に指定する必要がなく、三日月のような非凸形状を正確に追いかけ、孤立した異常データ（×印）をノイズとして自動除去します。
                  </>
                )}
              </div>
            </>
          )}

          {method === 'pca' && (
            <>
              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-label">{t('第 1 主成分 PC1 寄与率', 'PC1 Variance Ratio')}</div>
                  <div className="metric-value mono" style={{ color: 'var(--accent)' }}>
                    {pcaRes.pc1Ratio.toFixed(1)}%
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">{t('第 2 主成分 PC2 寄与率', 'PC2 Variance Ratio')}</div>
                  <div className="metric-value mono" style={{ color: 'var(--violet)' }}>
                    {pcaRes.pc2Ratio.toFixed(1)}%
                  </div>
                </div>
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.8rem',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                }}
              >
                <input type="checkbox" checked={showPcaProj} onChange={(e) => setShowPcaProj(e.target.checked)} />
                <span>{t('第 1 主成分軸（PC1）への直交射影（1 次元圧縮の誤差線）を表示', 'Show orthogonal projections onto PC1 (1D compression error lines)')}</span>
              </label>
              <div className="callout" style={{ margin: 0, fontSize: '0.8rem' }}>
                {isEn ? (
                  <>
                    <strong>PCA (Jolliffe &amp; Cadima, 2016):</strong> Finds orthogonal directions of maximum variance (PC1: blue axis) via eigendecomposition of the covariance matrix. On the correlated distribution, a single axis (PC1) retains {pcaRes.pc1Ratio.toFixed(0)}% of the total variance for 2D → 1D compression!
                  </>
                ) : (
                  <>
                    <strong>PCA（Jolliffe &amp; Cadima, 2016）：</strong> データの分散が最大になる直交方向（PC1：青矢印）を共分散行列の固有値分解で見つけます。「相関斜め分布」では 1 軸（PC1）だけで全情報の {pcaRes.pc1Ratio.toFixed(0)}% を保持して 2D → 1D 圧縮できます！
                  </>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setSeed((s) => s + 13)}
          >
            <Shuffle size={14} /> {t('データを再生成', 'Regenerate Data')}
          </button>
        </div>

        {/* Visualization */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <strong style={{ fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} className="text-accent" />
              {method === 'kmeans'
                ? t('k-means クラスタ割当 ＆ 重心（★）', 'k-means Cluster Assignments & Centroids (★)')
                : method === 'dbscan'
                ? t('DBSCAN 密度クラスタ ＆ 外れ値（×）', 'DBSCAN Density Clusters & Outliers (×)')
                : t('PCA 主成分軸（PC1 / PC2）＆ 1D 射影', 'PCA Principal Axes (PC1 / PC2) & 1D Projection')}
            </strong>
            <span className="text-muted" style={{ fontSize: '0.74rem' }}>
              {t('特徴空間 (x₁, x₂)', 'Feature Space (x₁, x₂)')}
            </span>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: '#0f172a' }}>
            {/* Axes */}
            <line x1={pad} y1={mapY(0)} x2={W - pad} y2={mapY(0)} stroke="#334155" strokeDasharray="3 3" />
            <line x1={mapX(0)} y1={pad} x2={mapX(0)} y2={H - pad} stroke="#334155" strokeDasharray="3 3" />

            {/* PCA axis lines & projection segments */}
            {method === 'pca' && (
              <g>
                <line
                  x1={mapX(pcaRes.mean.x - pcaRes.pc1.x * 1.4)}
                  y1={mapY(pcaRes.mean.y - pcaRes.pc1.y * 1.4)}
                  x2={mapX(pcaRes.mean.x + pcaRes.pc1.x * 1.4)}
                  y2={mapY(pcaRes.mean.y + pcaRes.pc1.y * 1.4)}
                  stroke="#38bdf8"
                  strokeWidth={2.4}
                />
                <line
                  x1={mapX(pcaRes.mean.x - pcaRes.pc2.x * 0.85)}
                  y1={mapY(pcaRes.mean.y - pcaRes.pc2.y * 0.85)}
                  x2={mapX(pcaRes.mean.x + pcaRes.pc2.x * 0.85)}
                  y2={mapY(pcaRes.mean.y + pcaRes.pc2.y * 0.85)}
                  stroke="#a855f7"
                  strokeWidth={1.8}
                  strokeDasharray="4 3"
                />
                {showPcaProj &&
                  pts.map((p, i) => (
                    <g key={`proj-${i}`}>
                      <line
                        x1={mapX(p.x)}
                        y1={mapY(p.y)}
                        x2={mapX(pcaRes.projections[i].x)}
                        y2={mapY(pcaRes.projections[i].y)}
                        stroke="rgba(248, 250, 252, 0.25)"
                        strokeWidth={1}
                      />
                      <circle
                        cx={mapX(pcaRes.projections[i].x)}
                        cy={mapY(pcaRes.projections[i].y)}
                        r={2.4}
                        fill="#38bdf8"
                      />
                    </g>
                  ))}
                <text
                  x={mapX(pcaRes.mean.x + pcaRes.pc1.x * 1.15)}
                  y={mapY(pcaRes.mean.y + pcaRes.pc1.y * 1.15) - 6}
                  fill="#38bdf8"
                  fontSize={10.5}
                  fontWeight={700}
                >
                  PC1 ({pcaRes.pc1Ratio.toFixed(0)}%)
                </text>
                <text
                  x={mapX(pcaRes.mean.x + pcaRes.pc2.x * 0.72)}
                  y={mapY(pcaRes.mean.y + pcaRes.pc2.y * 0.72) - 5}
                  fill="#c084fc"
                  fontSize={10}
                  fontWeight={700}
                >
                  PC2 ({pcaRes.pc2Ratio.toFixed(0)}%)
                </text>
              </g>
            )}

            {/* Data points */}
            {pts.map((p, i) => {
              const cx = mapX(p.x);
              const cy = mapY(p.y);
              if (method === 'dbscan' && dbscanRes.labels[i] === -1) {
                return (
                  <g key={i}>
                    <line x1={cx - 4.5} y1={cy - 4.5} x2={cx + 4.5} y2={cy + 4.5} stroke="#fb7185" strokeWidth={2} />
                    <line x1={cx + 4.5} y1={cy - 4.5} x2={cx - 4.5} y2={cy + 4.5} stroke="#fb7185" strokeWidth={2} />
                  </g>
                );
              }
              const lbl =
                method === 'kmeans'
                  ? kmeansRes.labels[i]
                  : method === 'dbscan'
                  ? dbscanRes.labels[i]
                  : 0;
              const fill = method === 'pca' ? '#e2e8f0' : CLUSTER_COLORS[Math.abs(lbl) % CLUSTER_COLORS.length];
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={4.5}
                  fill={fill}
                  stroke="#0f172a"
                  strokeWidth={1.1}
                />
              );
            })}

            {/* k-means centroids */}
            {method === 'kmeans' &&
              kmeansRes.centroids.map((c, idx) => (
                <g key={`c-${idx}`}>
                  <circle
                    cx={mapX(c.x)}
                    cy={mapY(c.y)}
                    r={8}
                    fill={CLUSTER_COLORS[idx % CLUSTER_COLORS.length]}
                    stroke="#ffffff"
                    strokeWidth={2.2}
                  />
                  <text x={mapX(c.x)} y={mapY(c.y) + 3.5} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight={800}>
                    ★
                  </text>
                </g>
              ))}
          </svg>
        </div>
      </div>
    </div>
  );
};
