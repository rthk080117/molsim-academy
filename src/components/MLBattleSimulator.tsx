import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, RotateCcw, Shuffle, Swords, Grid2x2, Search, Crosshair } from 'lucide-react';
import {
  ClfDatasetType,
  ClfModelType,
  ClfPoint,
  ClfModelParams,
  ClfRunResult,
  generateClfDataset,
  runClassifierBattle,
} from '../simulators/mlModelsEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const MODEL_META: {
  id: ClfModelType;
  label: string;
  labelEn: string;
  short: string;
  shortEn: string;
  tag: string;
  tagEn: string;
  shapeHint: string;
  shapeHintEn: string;
  color: string;
}[] = [
  { id: 'svm', label: 'SVM (RBFカーネル)', labelEn: 'SVM (RBF Kernel)', short: 'SVM', shortEn: 'SVM', tag: 'マージン最大化', tagEn: 'Max-Margin', shapeHint: '滑らか曲線＋余白帯', shapeHintEn: 'Smooth curve + margin band', color: '#38bdf8' },
  { id: 'gp', label: 'ガウス過程 (GP)', labelEn: 'Gaussian Process (GP)', short: 'GP', shortEn: 'GP', tag: '不確実性・ベイズ', tagEn: 'Uncertainty · Bayes', shapeHint: '外挿で50%へ戻る曲面', shapeHintEn: 'Reverts to 50% on extrap.', color: '#a855f7' },
  { id: 'knn', label: 'k 近傍法 (k-NN)', labelEn: 'k-Nearest Neighbors (k-NN)', short: 'k-NN', shortEn: 'k-NN', tag: '局所多数決', tagEn: 'Local Majority', shapeHint: '近傍点の多数決境界', shapeHintEn: 'Local neighbor vote', color: '#f59e0b' },
  { id: 'rf', label: 'ランダムフォレスト', labelEn: 'Random Forest', short: 'RF', shortEn: 'RF', tag: 'バギング', tagEn: 'Bagging', shapeHint: '階段の平均化境界', shapeHintEn: 'Averaged step boundary', color: '#10b981' },
  { id: 'gbdt', label: '勾配ブースティング (GBDT)', labelEn: 'Gradient Boosting (GBDT)', short: 'GBDT', shortEn: 'GBDT', tag: 'ブースティング', tagEn: 'Boosting', shapeHint: '残差修正の精密階段', shapeHintEn: 'Residual-refined steps', color: '#14b8a6' },
  { id: 'mlp', label: 'ニューラルネット (MLP)', labelEn: 'Neural Network (MLP)', short: 'MLP', shortEn: 'MLP', tag: '誤差逆伝播', tagEn: 'Backprop', shapeHint: '滑らか非線形曲面', shapeHintEn: 'Smooth nonlinear surface', color: '#ec4899' },
  { id: 'tree', label: '単一決定木', labelEn: 'Single Decision Tree', short: '決定木', shortEn: 'Tree', tag: '軸平行分割', tagEn: 'Axis-Aligned Splits', shapeHint: '縦・横の直角階段', shapeHintEn: 'Orthogonal step splits', color: '#fb7185' },
  { id: 'linear', label: '線形モデル', labelEn: 'Linear Model', short: '線形', shortEn: 'Linear', tag: '直線分離', tagEn: 'Linear Separation', shapeHint: '定規で引いた1本の直線', shapeHintEn: 'Single straight line', color: '#94a3b8' },
];

type BattleViewMode = 'vs' | 'gallery' | 'single';

interface ProbePos {
  x1: number;
  x2: number;
}

function getModelMeta(id: ClfModelType) {
  return MODEL_META.find((m) => m.id === id) ?? MODEL_META[0];
}

function getKNearest(train: ClfPoint[], x1: number, x2: number, k: number) {
  return train
    .map((pt, idx) => ({
      pt,
      idx,
      d: Math.hypot(pt.x1 - x1, pt.x2 - x2),
    }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.min(k, train.length));
}

function describeProbeReason(
  model: ClfModelType,
  result: ClfRunResult,
  train: ClfPoint[],
  probe: ProbePos,
  knnK: number,
  isEn: boolean
): { probPct: number; verdict: string; detail: string } {
  const p = result.predictFn(probe.x1, probe.x2);
  const probPct = Math.round(p * 100);
  const verdict = isEn
    ? p >= 0.5
      ? `Active (Red) ${probPct}%`
      : `Inactive (Blue) ${100 - probPct}%`
    : p >= 0.5
    ? `活性 (赤) ${probPct}%`
    : `不活性 (青) ${100 - probPct}%`;

  if (model === 'knn') {
    const nn = getKNearest(train, probe.x1, probe.x2, knnK);
    const reds = nn.filter((n) => n.pt.y === 1).length;
    const blues = nn.length - reds;
    return {
      probPct,
      verdict,
      detail: isEn
        ? `Majority vote among the k=${nn.length} nearest points (dashed lines): ${reds} Red vs ${blues} Blue.`
        : `最も近い k=${nn.length} 点（白破線）のうち 赤 ${reds} 点 vs 青 ${blues} 点 の多数決で判定。`,
    };
  }
  if (model === 'svm') {
    const f = result.rawScoreFn ? result.rawScoreFn(probe.x1, probe.x2) : 0;
    const inMargin = Math.abs(f) <= 1.0;
    return {
      probPct,
      verdict,
      detail: isEn
        ? `Decision function f(x) = ${f >= 0 ? '+' : ''}${f.toFixed(2)} (${
            inMargin ? 'inside margin band |f|≤1: cautious near boundary' : 'outside margin: separated with clearance'
          }).`
        : `決定関数 f(x) = ${f >= 0 ? '+' : ''}${f.toFixed(2)}（${
            inMargin ? 'マージン帯 |f|≤1 の内側：境界付近で慎重判定' : 'マージン外：余裕を持って分離'
          }）。`,
    };
  }
  if (model === 'gp') {
    const std = result.gpStdFn ? result.gpStdFn(probe.x1, probe.x2) : 0.5;
    const highUnc = std > 0.78;
    return {
      probPct,
      verdict,
      detail: isEn
        ? `Posterior std σ(x) = ${std.toFixed(2)} (${
            highUnc ? 'sparse extrapolation zone: high uncertainty pulls P→50%' : 'supported by nearby data: high confidence'
          }).`
        : `事後標準偏差 σ(x) = ${std.toFixed(2)}（${
            highUnc ? 'データ希薄な外挿域のため不確実性が高く P→50% に戻る' : '近傍データに支えられ高確信'
          }）。`,
    };
  }
  if (model === 'tree') {
    const rawRule = result.treeRuleFn ? result.treeRuleFn(probe.x1, probe.x2) : '';
    const detail = isEn
      ? rawRule
        ? rawRule
            .replace('分岐ルール：', 'Split rule: ')
            .replace('（葉の活性率 ', ' (leaf activity ')
            .replace('単一葉ノード（活性率 ', 'Single leaf node (activity ')
            .replace('%）', '%)')
        : 'Classified via axis-aligned conditional splits.'
      : rawRule || '軸平行な条件分岐で分類。';
    return {
      probPct,
      verdict,
      detail,
    };
  }
  if (model === 'linear') {
    return {
      probPct,
      verdict,
      detail: isEn
        ? 'Decided solely by signed distance to one straight line (w₁x₁ + w₂x₂ + b); cannot follow curved distributions.'
        : '1本の直線境界からの符号付き距離（w₁x₁ + w₂x₂ + b）のみで判定（曲がった分布には追従不可）。',
    };
  }
  if (model === 'rf') {
    return {
      probPct,
      verdict,
      detail: isEn
        ? 'Vote average of many randomized decision trees (step boundaries), smoothing jagged splits and reducing overfitting.'
        : '多数のランダム決定木（階段境界）の投票平均により、単一決定木の角張りと過学習を緩和。',
    };
  }
  if (model === 'gbdt') {
    return {
      probPct,
      verdict,
      detail: isEn
        ? 'Outputs probability refined sequentially by adding shallow trees that correct prior misclassification residuals.'
        : '浅い決定木を逐次足し合わせて前段の誤分類残差を重点修正した確率を出力。',
    };
  }
  return {
    probPct,
    verdict,
    detail: isEn
      ? 'Synthesizes a smooth nonlinear decision surface by superposing hidden-layer tanh neurons.'
      : '隠れ層 tanh ニューロンの重ね合わせにより、滑らかな非線形境界曲面を合成して判定。',
  };
}

function getEnglishModelSummary(
  params: ClfModelParams,
  trainCount: number,
  svCount: number
): string {
  if (params.model === 'linear') {
    return 'Fast and highly interpretable via a single straight boundary, but cannot represent nonlinear distributions like concentric circles or moons.';
  }
  if (params.model === 'knn') {
    const kVal = params.knnK ?? 5;
    return `k-Nearest Neighbors (Cover & Hart, 1967): classifies by majority vote of the k = ${kVal} closest points. k = 1 overfits noise, while larger k yields smoother boundaries.`;
  }
  if (params.model === 'gp') {
    const ell = params.gpLengthScale ?? 0.55;
    return `Gaussian Process (Rasmussen & Williams, 2006): builds a smooth posterior over functions with RBF length scale ℓ = ${ell.toFixed(2)}. Its hallmark is reverting toward P = 0.5 (high uncertainty) in data-sparse extrapolation regions.`;
  }
  if (params.model === 'tree') {
    return `Builds axis-aligned staircase boundaries (max_depth = ${params.maxDepth}). Excessive depth makes the tree prone to overfitting noise.`;
  }
  if (params.model === 'rf') {
    return `Trains ${params.numTrees} decision trees in parallel on bootstrap samples and averages them (bagging), drastically lowering the variance of a single tree.`;
  }
  if (params.model === 'gbdt') {
    return `Sequentially corrects prior prediction residuals (negative gradients) across ${params.numTrees} boosting rounds, achieving top-tier accuracy on tabular data.`;
  }
  if (params.model === 'svm') {
    return `Maximizes the margin in a high-dimensional RBF feature space. Only ${svCount} "support vectors" (white-ringed points) out of ${trainCount} training samples define the smooth boundary.`;
  }
  return `Trains ${params.hiddenUnits} hidden tanh neurons for ${params.epochs} epochs via backpropagation, flexibly composing smooth nonlinear decision surfaces.`;
}

function drawDecisionCanvas(
  canvas: HTMLCanvasElement,
  result: ClfRunResult,
  model: ClfModelType,
  trainData: ClfPoint[],
  testData: ClfPoint[],
  probe: ProbePos | null,
  knnK: number,
  compact = false
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const { gridN, probGrid, rawScoreGrid, supportVectorIndices } = result;
  const cellW = W / gridN;
  const cellH = H / gridN;

  // 1. Probability decision surface heatmap (Class 0: blue, Class 1: rose)
  for (let iy = 0; iy < gridN; iy++) {
    for (let ix = 0; ix < gridN; ix++) {
      const p = probGrid[iy * gridN + ix];
      const r = Math.round(14 + p * (236 - 14));
      const g = Math.round(116 + (1 - Math.abs(p - 0.5) * 2) * 30 - p * 44);
      const b = Math.round(190 - p * (190 - 115));
      ctx.fillStyle = `rgba(${r},${g},${b},0.65)`;
      ctx.fillRect(ix * cellW, iy * cellH, cellW + 0.9, cellH + 0.9);
    }
  }

  // 2. Highlight decision boundary (p ≈ 0.5) and SVM margins (f ≈ ±1)
  for (let iy = 0; iy < gridN - 1; iy++) {
    for (let ix = 0; ix < gridN - 1; ix++) {
      const idx = iy * gridN + ix;
      const p0 = probGrid[idx];
      const px = probGrid[idx + 1];
      const py = probGrid[idx + gridN];

      if ((p0 - 0.5) * (px - 0.5) <= 0 || (p0 - 0.5) * (py - 0.5) <= 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix * cellW, iy * cellH, cellW * 0.95, cellH * 0.95);
      } else if (!compact && rawScoreGrid) {
        const f0 = rawScoreGrid[idx];
        const fx = rawScoreGrid[idx + 1];
        const fy = rawScoreGrid[idx + gridN];
        if (
          (f0 - 1) * (fx - 1) <= 0 ||
          (f0 - 1) * (fy - 1) <= 0 ||
          (f0 + 1) * (fx + 1) <= 0 ||
          (f0 + 1) * (fy + 1) <= 0
        ) {
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillRect(ix * cellW, iy * cellH, cellW * 0.65, cellH * 0.65);
        }
      }
    }
  }

  const toPxX = (x1: number) => ((x1 + 1.5) / 3.0) * W;
  const toPxY = (x2: number) => ((1.5 - x2) / 3.0) * H;
  const svSet = new Set(supportVectorIndices);

  // 3. Test points
  if (!compact) {
    for (const pt of testData) {
      const px = toPxX(pt.x1);
      const py = toPxY(pt.x2);
      ctx.fillStyle = pt.y === 1 ? '#fda4af' : '#7dd3fc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.fillRect(px - 3, py - 3, 6, 6);
      ctx.strokeRect(px - 3, py - 3, 6, 6);
    }
  }

  // 4. Train points
  const rPt = compact ? 3.0 : 4.8;
  trainData.forEach((pt, idx) => {
    const px = toPxX(pt.x1);
    const py = toPxY(pt.x2);
    const isSV = !compact && svSet.has(idx);

    if (isSV) {
      ctx.beginPath();
      ctx.arc(px, py, 8.2, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(px, py, rPt, 0, Math.PI * 2);
    ctx.fillStyle = pt.y === 1 ? '#f43f5e' : '#0ea5e9';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = compact ? 0.9 : 1.3;
    ctx.stroke();
  });

  // 5. Probe overlay (interactive decision explanation!)
  if (probe && !compact) {
    const px = toPxX(probe.x1);
    const py = toPxY(probe.x2);

    // Model-specific geometric visual aid
    if (model === 'knn') {
      const nn = getKNearest(trainData, probe.x1, probe.x2, knnK);
      if (nn.length > 0) {
        const radPx = (nn[nn.length - 1].d / 3.0) * W;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, radPx, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.6;
        ctx.stroke();

        for (const item of nn) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(toPxX(item.pt.x1), toPxY(item.pt.x2));
          ctx.strokeStyle = item.pt.y === 1 ? 'rgba(251, 113, 133, 0.95)' : 'rgba(56, 189, 248, 0.95)';
          ctx.setLineDash([3, 2]);
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.restore();
      }
    } else if (model === 'svm' && supportVectorIndices.length > 0) {
      const svNear = supportVectorIndices
        .map((idx) => ({
          pt: trainData[idx],
          d: Math.hypot(trainData[idx].x1 - probe.x1, trainData[idx].x2 - probe.x2),
        }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.5;
      for (const sv of svNear) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(toPxX(sv.pt.x1), toPxY(sv.pt.x2));
        ctx.stroke();
      }
      ctx.restore();
    } else if (model === 'gp' && result.gpStdFn) {
      const std = result.gpStdFn(probe.x1, probe.x2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, Math.min(48, std * 34), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.22)';
      ctx.strokeStyle = '#e9d5ff';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Crosshair target
    ctx.save();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - 11, py);
    ctx.lineTo(px + 11, py);
    ctx.moveTo(px, py - 11);
    ctx.lineTo(px, py + 11);
    ctx.stroke();
    ctx.restore();
  }
}

const BoundaryCanvas: React.FC<{
  result: ClfRunResult;
  model: ClfModelType;
  trainData: ClfPoint[];
  testData: ClfPoint[];
  probe: ProbePos | null;
  knnK: number;
  size?: number;
  compact?: boolean;
  onHoverProbe?: (p: ProbePos | null) => void;
  onClickPos?: (p: ProbePos) => void;
}> = ({
  result,
  model,
  trainData,
  testData,
  probe,
  knnK,
  size = 360,
  compact = false,
  onHoverProbe,
  onClickPos,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    drawDecisionCanvas(ref.current, result, model, trainData, testData, probe, knnK, compact);
  }, [result, model, trainData, testData, probe, knnK, compact]);

  const toCoords = (e: React.MouseEvent<HTMLCanvasElement>): ProbePos => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    return {
      x1: Math.max(-1.48, Math.min(1.48, nx * 3.0 - 1.5)),
      x2: Math.max(-1.48, Math.min(1.48, 1.5 - ny * 3.0)),
    };
  };

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className="sim-canvas"
      style={{
        width: '100%',
        maxWidth: size,
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        cursor: compact ? 'pointer' : 'crosshair',
      }}
      onMouseMove={onHoverProbe ? (e) => onHoverProbe(toCoords(e)) : undefined}
      onMouseLeave={onHoverProbe ? () => onHoverProbe(null) : undefined}
      onClick={onClickPos ? (e) => onClickPos(toCoords(e)) : undefined}
    />
  );
};

interface MLBattleSimulatorProps {
  level: DifficultyLevel;
}

export const MLBattleSimulator: React.FC<MLBattleSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [viewMode, setViewMode] = useState<BattleViewMode>('vs');
  const [datasetType, setDatasetType] = useState<ClfDatasetType>('moons');
  const [noise, setNoise] = useState<number>(0.16);
  const [seed, setSeed] = useState<number>(101);
  const [addClass, setAddClass] = useState<0 | 1>(1);
  const [extraPoints, setExtraPoints] = useState<ClfPoint[]>([]);
  const [probe, setProbe] = useState<ProbePos | null>({ x1: 0.12, x2: 0.22 });

  // VS compare models
  const [vsLeft, setVsLeft] = useState<ClfModelType>('svm');
  const [vsRight, setVsRight] = useState<ClfModelType>('tree');

  const [params, setParams] = useState<ClfModelParams>({
    model: 'svm',
    knnK: 5,
    gpLengthScale: 0.55,
    gpNoise: 0.12,
    maxDepth: 5,
    numTrees: 18,
    learningRate: 0.25,
    minSamplesLeaf: 3,
    svmC: 3.0,
    svmGamma: 1.8,
    hiddenUnits: 8,
    epochs: 260,
    mlpL2: 0.0015,
  });

  const baseData = useMemo(
    () => generateClfDataset(datasetType, noise, seed),
    [datasetType, noise, seed]
  );

  const trainData = useMemo(
    () => [...baseData.train, ...extraPoints],
    [baseData.train, extraPoints]
  );

  const singleResult = useMemo(
    () =>
      viewMode === 'single'
        ? runClassifierBattle(trainData, baseData.test, params, 44)
        : null,
    [viewMode, trainData, baseData.test, params]
  );

  const vsLeftResult = useMemo(
    () =>
      viewMode === 'vs'
        ? runClassifierBattle(trainData, baseData.test, { ...params, model: vsLeft }, 40)
        : null,
    [viewMode, trainData, baseData.test, params, vsLeft]
  );

  const vsRightResult = useMemo(
    () =>
      viewMode === 'vs'
        ? runClassifierBattle(trainData, baseData.test, { ...params, model: vsRight }, 40)
        : null,
    [viewMode, trainData, baseData.test, params, vsRight]
  );

  const galleryResults = useMemo(() => {
    if (viewMode !== 'gallery') return [];
    return MODEL_META.map((m) => ({
      meta: m,
      res: runClassifierBattle(trainData, baseData.test, { ...params, model: m.id }, 26),
    }));
  }, [viewMode, trainData, baseData.test, params]);

  const handleAddPoint = (pos: ProbePos) => {
    if (extraPoints.length >= 24) return;
    setExtraPoints((prev) => [...prev, { x1: pos.x1, x2: pos.x2, y: addClass }]);
    setProbe(pos);
  };

  const applyVsPreset = (left: ClfModelType, right: ClfModelType, ds: ClfDatasetType) => {
    setVsLeft(left);
    setVsRight(right);
    setDatasetType(ds);
    setExtraPoints([]);
    setViewMode('vs');
  };

  const knnK = params.knnK ?? 5;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Bar: View Mode + Dataset + Quick Controls */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <strong style={{ fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Layers size={16} className="text-accent" /> {t('アルゴリズムを切り替えて決定境界の形を比較', 'Switch Algorithms to Compare Decision Boundary Shapes')}
          </strong>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${viewMode === 'vs' ? 'active-pill' : ''}`}
              onClick={() => setViewMode('vs')}
            >
              <Swords size={14} /> {t('2モデル並列 VS 比較', 'Side-by-Side VS')}
            </button>
            <button
              className={`btn-secondary btn-sm ${viewMode === 'gallery' ? 'active-pill' : ''}`}
              onClick={() => setViewMode('gallery')}
            >
              <Grid2x2 size={14} /> {t('全 8 手法ミニ一覧', 'All 8 Gallery')}
            </button>
            <button
              className={`btn-secondary btn-sm ${viewMode === 'single' ? 'active-pill' : ''}`}
              onClick={() => setViewMode('single')}
            >
              <Search size={14} /> {t('単体詳しく調整', 'Single Tuning')}
            </button>
          </div>
        </div>

        {/* Dataset selector + Data regeneration */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div className="preset-row">
            <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 700 }}>{t('データ形状：', 'Dataset:')}</span>
            <button
              className={`btn-secondary btn-sm ${datasetType === 'moons' ? 'active-pill' : ''}`}
              onClick={() => {
                setDatasetType('moons');
                setExtraPoints([]);
              }}
            >
              {t('三日月型（複雑非線形）', 'Two Moons (Nonlinear)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${datasetType === 'circles' ? 'active-pill' : ''}`}
              onClick={() => {
                setDatasetType('circles');
                setExtraPoints([]);
              }}
            >
              {t('同心円（線形分離不可）', 'Concentric Circles (Non-linearly Separable)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${datasetType === 'linear' ? 'active-pill' : ''}`}
              onClick={() => {
                setDatasetType('linear');
                setExtraPoints([]);
              }}
            >
              {t('線形境界＋ノイズ', 'Linear Boundary + Noise')}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              <Crosshair size={13} style={{ verticalAlign: 'middle' }} /> {t('図上カーソルで判定根拠を連動表示', 'Hover plot for synchronized decision probe')}
            </span>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setSeed((s) => s + 13);
                setExtraPoints([]);
              }}
            >
              <Shuffle size={13} /> {t('データ再生成', 'Regenerate Data')}
            </button>
          </div>
        </div>

        {/* VS Quick Matchup Presets */}
        {viewMode === 'vs' && (
          <div className="preset-row" style={{ paddingTop: 4, borderTop: '1px solid var(--border-color)' }}>
            <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700 }}>{t('おすすめ対決：', 'Featured Matchups:')}</span>
            <button className="btn-secondary btn-sm" onClick={() => applyVsPreset('svm', 'tree', 'moons')}>
              {t('SVM (曲線) vs 決定木 (階段)', 'SVM (Curve) vs Tree (Steps)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyVsPreset('knn', 'gp', 'circles')}>
              {t('k-NN (多数決) vs GP (不確実性)', 'k-NN (Vote) vs GP (Uncertainty)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyVsPreset('tree', 'rf', 'moons')}>
              {t('単一決定木 vs RF (バギング効果)', 'Single Tree vs RF (Bagging)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyVsPreset('linear', 'mlp', 'circles')}>
              {t('線形 (限界) vs MLP (非線形合成)', 'Linear (Limit) vs MLP (Nonlinear)')}
            </button>
          </div>
        )}

        {/* Single Model Selector Buttons */}
        {viewMode === 'single' && (
          <div className="preset-row" style={{ paddingTop: 4, borderTop: '1px solid var(--border-color)' }}>
            {MODEL_META.map((m) => (
              <button
                key={m.id}
                className={`btn-secondary btn-sm ${params.model === m.id ? 'active-pill' : ''}`}
                onClick={() => setParams((p) => ({ ...p, model: m.id }))}
              >
                <span>{isEn ? m.labelEn : m.label}</span>
                <span className="text-muted" style={{ fontSize: '0.68rem' }}>
                  ({isEn ? m.shapeHintEn : m.shapeHint})
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================= MODE 1: SIDE-BY-SIDE VS COMPARE ================= */}
      {viewMode === 'vs' && vsLeftResult && vsRightResult && (
        <>
          <div className="grid-2" style={{ gap: 14 }}>
            {(
              [
                { side: 'left', model: vsLeft, setModel: setVsLeft, res: vsLeftResult },
                { side: 'right', model: vsRight, setModel: setVsRight, res: vsRightResult },
              ] as const
            ).map(({ side, model, setModel, res }) => {
              const meta = getModelMeta(model);
              const probeInfo = probe ? describeProbeReason(model, res, trainData, probe, knnK, isEn) : null;
              return (
                <div key={side} className="sim-canvas-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                    <select
                      className="sim-select"
                      style={{ maxWidth: 215, fontWeight: 700, padding: '5px 8px', fontSize: '0.84rem' }}
                      value={model}
                      onChange={(e) => setModel(e.target.value as ClfModelType)}
                    >
                      {MODEL_META.map((m) => (
                        <option key={m.id} value={m.id}>
                          {isEn ? `${m.labelEn} (${m.shapeHintEn})` : `${m.label}（${m.shapeHint}）`}
                        </option>
                      ))}
                    </select>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span
                        className={`badge ${res.testAcc >= 85 ? 'badge-beginner' : 'badge-rose'}`}
                        style={{ fontSize: '0.74rem' }}
                      >
                        Test {res.testAcc.toFixed(1)}%
                      </span>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        style={{ padding: '3px 7px', fontSize: '0.7rem', background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }}
                        onClick={() => {
                          setParams((p) => ({ ...p, model }));
                          setViewMode('single');
                        }}
                      >
                        {t('詳しく調整', 'Tune')}
                      </button>
                    </div>
                  </div>

                  <BoundaryCanvas
                    result={res}
                    model={model}
                    trainData={trainData}
                    testData={baseData.test}
                    probe={probe}
                    knnK={knnK}
                    size={340}
                    onHoverProbe={setProbe}
                    onClickPos={handleAddPoint}
                  />

                  {/* Live Probe Explanation Box */}
                  <div
                    style={{
                      padding: '9px 11px',
                      borderRadius: 8,
                      background: 'rgba(15, 23, 42, 0.85)',
                      border: `1px solid ${meta.color}`,
                      fontSize: '0.76rem',
                      color: '#e2e8f0',
                      minHeight: 62,
                    }}
                  >
                    {probe && probeInfo ? (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                          <strong style={{ color: meta.color }}>
                            {isEn
                              ? `Cursor (${probe.x1.toFixed(2)}, ${probe.x2.toFixed(2)}) Prediction: ${probeInfo.verdict}`
                              : `カーソル (${probe.x1.toFixed(2)}, ${probe.x2.toFixed(2)}) の判定：${probeInfo.verdict}`}
                          </strong>
                          <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Train {res.trainAcc.toFixed(0)}%</span>
                        </div>
                        <div style={{ color: '#cbd5e1', lineHeight: 1.45 }}>{probeInfo.detail}</div>
                      </>
                    ) : (
                      <div style={{ color: '#94a3b8' }}>
                        {isEn ? (
                          <>
                            Hover over the plot to compare why <strong>{meta.labelEn}</strong> predicts Red vs Blue side-by-side.
                          </>
                        ) : (
                          <>
                            図の上にカーソルを合わせると、<strong>{meta.label}</strong> がなぜ赤/青と判定するかを左右同時に比較表示します。
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: '0.8rem' }} className="text-secondary">
              {isEn ? (
                <>
                  <strong>Tip:</strong> The <strong>yellow crosshair</strong> synchronizes across both plots. Move near the white boundary (P=0.5) or into data-sparse corners to compare boundary geometry (smooth curves vs steps) and extrapolation. Click to add new points.
                </>
              ) : (
                <>
                  <strong>操作ヒント：</strong> 左の図と右の図で<strong>黄色い照準（カーソル）が連動</strong>します。白い線（境界 P=0.5）の近くや、データの無い四隅へカーソルを動かして、境界の形（曲線 vs 階段）や外挿挙動の違いを比べてみてください。クリックで新しい点も追加できます。
                </>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                className={`btn-secondary btn-sm ${addClass === 1 ? 'active-pill' : ''}`}
                onClick={() => setAddClass(1)}
              >
                {t('追加：● 赤', 'Add: ● Red')}
              </button>
              <button
                className={`btn-secondary btn-sm ${addClass === 0 ? 'active-pill' : ''}`}
                onClick={() => setAddClass(0)}
              >
                {t('追加：● 青', 'Add: ● Blue')}
              </button>
              {extraPoints.length > 0 && (
                <button className="btn-secondary btn-sm" onClick={() => setExtraPoints([])}>
                  <RotateCcw size={13} /> {t('クリア', 'Clear')}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* ================= MODE 2: ALL 8 MODELS GALLERY ================= */}
      {viewMode === 'gallery' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.94rem' }}>
              {t('全 8 アルゴリズムの決定境界 一括ギャラリー比較', 'All 8 Classifiers: Decision Boundary Gallery')}
            </strong>
            <span className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                '同じデータに対する「境界のクセ（直線・階段・滑らか曲線・不確実性）」を一目で比較。カードをクリックすると詳細モードへ移動します。',
                'Compare each model’s inductive bias (line, steps, smooth curve, uncertainty) on identical data. Click any card to inspect and tune.'
              )}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 12,
            }}
          >
            {galleryResults.map(({ meta, res }) => (
              <div
                key={meta.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setParams((p) => ({ ...p, model: meta.id }));
                  setViewMode('single');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setParams((p) => ({ ...p, model: meta.id }));
                    setViewMode('single');
                  }
                }}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  background: '#0b1222',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <strong style={{ fontSize: '0.82rem', color: '#f8fafc' }}>{isEn ? meta.labelEn : meta.label}</strong>
                  <span
                    className={`badge ${res.testAcc >= 85 ? 'badge-beginner' : 'badge-rose'}`}
                    style={{ fontSize: '0.68rem', padding: '1px 6px' }}
                  >
                    {res.testAcc.toFixed(0)}%
                  </span>
                </div>
                <BoundaryCanvas
                  result={res}
                  model={meta.id}
                  trainData={trainData}
                  testData={baseData.test}
                  probe={null}
                  knnK={knnK}
                  size={200}
                  compact
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#cbd5e1' }}>
                  <span style={{ color: meta.color, fontWeight: 700 }}>{isEn ? meta.shapeHintEn : meta.shapeHint}</span>
                  <span>Train {res.trainAcc.toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= MODE 3: SINGLE DETAILED MODE ================= */}
      {viewMode === 'single' && singleResult && (
        <div className="sim-layout">
          {/* Left: Decision Boundary Canvas */}
          <div className="sim-canvas-wrap">
            <div className="sim-canvas-header">
              <strong>{t('2D 特徴空間の決定境界（白線 = P=0.5）', '2D Feature Space Decision Boundary (White = P=0.5)')}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{t('タップ追加:', 'Click to add:')}</span>
                <button
                  className={`btn-secondary btn-sm ${addClass === 1 ? 'active-pill' : ''}`}
                  style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                  onClick={() => setAddClass(1)}
                >
                  {t('● 活性 (赤)', '● Active (Red)')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${addClass === 0 ? 'active-pill' : ''}`}
                  style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                  onClick={() => setAddClass(0)}
                >
                  {t('● 不活性 (青)', '● Inactive (Blue)')}
                </button>
              </div>
            </div>

            <BoundaryCanvas
              result={singleResult}
              model={params.model}
              trainData={trainData}
              testData={baseData.test}
              probe={probe}
              knnK={knnK}
              size={420}
              onHoverProbe={setProbe}
              onClickPos={handleAddPoint}
            />

            {/* Probe readout */}
            {probe && (() => {
              const info = describeProbeReason(params.model, singleResult, trainData, probe, knnK, isEn);
              return (
                <div
                  style={{
                    marginTop: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid #334155',
                    fontSize: '0.77rem',
                    color: '#e2e8f0',
                  }}
                >
                  <strong style={{ color: '#fde047' }}>
                    {isEn
                      ? `Decision Probe (${probe.x1.toFixed(2)}, ${probe.x2.toFixed(2)}) → ${info.verdict}`
                      : `判定根拠プローブ (${probe.x1.toFixed(2)}, ${probe.x2.toFixed(2)}) → ${info.verdict}`}
                  </strong>
                  <div style={{ color: '#cbd5e1', marginTop: 2 }}>{info.detail}</div>
                </div>
              );
            })()}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 10,
                flexWrap: 'wrap',
                gap: 8,
                fontSize: '0.74rem',
                color: '#cbd5e1',
              }}
            >
              <div>
                {isEn
                  ? `● Circle: Train (${trainData.length}) / ■ Square: Test (${baseData.test.length})${
                      params.model === 'svm' ? ' / ◎ White ring: Support Vectors' : ''
                    }`
                  : `● 丸: Train (${trainData.length}) ／ ■ 四角: Test (${baseData.test.length})${
                      params.model === 'svm' ? ' ／ ◎ 白枠: サポートベクター' : ''
                    }`}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {extraPoints.length > 0 && (
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 9px' }}
                    onClick={() => setExtraPoints([])}
                  >
                    <RotateCcw size={13} /> {t('追加点クリア', 'Clear Added')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Metrics & Model-Specific Hyperparameters */}
          <div className="card sim-controls" style={{ padding: '18px 20px' }}>
            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('Train 精度', 'Train Acc.')}</div>
                <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                  {singleResult.trainAcc.toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('Test 精度', 'Test Acc.')}</div>
                <div
                  className="metric-box-val"
                  style={{ color: singleResult.testAcc >= 85 ? 'var(--emerald)' : 'var(--rose)' }}
                >
                  {singleResult.testAcc.toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">
                  {params.model === 'svm' ? t('SV 個数', 'Support Vectors') : t('追加点数', 'Added Pts')}
                </div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  {params.model === 'svm' ? singleResult.supportVectorIndices.length : extraPoints.length}
                </div>
              </div>
            </div>

            <div className="callout" style={{ margin: 0, fontSize: '0.82rem' }}>
              <strong>{t('挙動の特徴：', 'Model Behavior: ')}</strong>
              {isEn
                ? getEnglishModelSummary(params, trainData.length, singleResult.supportVectorIndices.length)
                : singleResult.modelSummary}
            </div>

            {/* Model-specific controls */}
            {level !== 'beginner' && params.model === 'svm' && (
              <>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('ペナルティ C（大きいほど誤分類を厳しく罰する）', 'Penalty C (higher penalizes misclassification harder)')}</span>
                    <span className="control-value">C = {params.svmC.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={20}
                    step={0.2}
                    value={params.svmC}
                    onChange={(e) => setParams((p) => ({ ...p, svmC: parseFloat(e.target.value) }))}
                  />
                </div>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('RBF カーネル幅 γ（大きいほど局所的・過学習傾向）', 'RBF Kernel Width γ (higher = more local / overfit)')}</span>
                    <span className="control-value">γ = {params.svmGamma.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={8.0}
                    step={0.2}
                    value={params.svmGamma}
                    onChange={(e) => setParams((p) => ({ ...p, svmGamma: parseFloat(e.target.value) }))}
                  />
                </div>
              </>
            )}

            {params.model === 'knn' && (
              <div className="control-group">
                <div className="control-label">
                  <span>{t('近傍点数 k（小＝過学習・大＝滑らか）', 'Neighbors k (small = overfit, large = smooth)')}</span>
                  <span className="control-value">k = {params.knnK ?? 5}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={19}
                  step={2}
                  value={params.knnK ?? 5}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, knnK: parseInt(e.target.value, 10) }))
                  }
                />
              </div>
            )}

            {params.model === 'gp' && (
              <>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('GP 相関長 ℓ（RBF カーネルの滑らかさ）', 'GP Length Scale ℓ (RBF smoothness)')}</span>
                    <span className="control-value">ℓ = {(params.gpLengthScale ?? 0.55).toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.18}
                    max={1.4}
                    step={0.04}
                    value={params.gpLengthScale ?? 0.55}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, gpLengthScale: parseFloat(e.target.value) }))
                    }
                  />
                </div>
                {level !== 'beginner' && (
                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('観測ノイズ分散 σ_n²（過学習抑制）', 'Observation Noise Variance σ_n² (regularization)')}</span>
                      <span className="control-value">σ_n² = {(params.gpNoise ?? 0.12).toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.02}
                      max={0.6}
                      step={0.02}
                      value={params.gpNoise ?? 0.12}
                      onChange={(e) =>
                        setParams((p) => ({ ...p, gpNoise: parseFloat(e.target.value) }))
                      }
                    />
                  </div>
                )}
              </>
            )}

            {level !== 'beginner' &&
              (params.model === 'tree' || params.model === 'rf' || params.model === 'gbdt') && (
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('決定木の最大深さ max_depth', 'Max Tree Depth (max_depth)')}</span>
                    <span className="control-value">{params.maxDepth}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={1}
                    value={params.maxDepth}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, maxDepth: parseInt(e.target.value, 10) }))
                    }
                  />
                </div>
              )}

            {level !== 'beginner' && (params.model === 'rf' || params.model === 'gbdt') && (
              <div className="control-group">
                <div className="control-label">
                  <span>
                    {params.model === 'rf'
                      ? t('バギングの木の本数 n_estimators', 'Bagging Trees (n_estimators)')
                      : t('ブースティング反復回数 n_rounds', 'Boosting Rounds (n_rounds)')}
                  </span>
                  <span className="control-value">{params.numTrees} {t('本', 'trees')}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={35}
                  step={1}
                  value={params.numTrees}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, numTrees: parseInt(e.target.value, 10) }))
                  }
                />
              </div>
            )}

            {level !== 'beginner' && params.model === 'gbdt' && (
              <div className="control-group">
                <div className="control-label">
                  <span>{t('学習率 η（各木の寄与ステップ幅）', 'Learning Rate η (per-tree shrinkage)')}</span>
                  <span className="control-value">{params.learningRate.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={params.learningRate}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, learningRate: parseFloat(e.target.value) }))
                  }
                />
              </div>
            )}

            {level !== 'beginner' && params.model === 'mlp' && (
              <div className="control-group">
                <div className="control-label">
                  <span>{t('隠れ層ニューロン数 H（表現力）', 'Hidden Layer Neurons H (capacity)')}</span>
                  <span className="control-value">{params.hiddenUnits} {t('ユニット', 'units')}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={16}
                  step={1}
                  value={params.hiddenUnits}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, hiddenUnits: parseInt(e.target.value, 10) }))
                  }
                />
              </div>
            )}

            {level === 'advanced' && (params.model === 'tree' || params.model === 'rf') && (
              <div
                style={{
                  padding: '11px 13px',
                  borderRadius: 10,
                  background: 'var(--violet-bg)',
                  border: '1px solid var(--border-strong)',
                }}
              >
                <span className="badge badge-advanced" style={{ marginBottom: 8 }}>
                  {t('発展設定：葉の枝刈り正則化', 'Advanced: Leaf Pruning Regularization')}
                </span>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('最小葉サンプル数 min_samples_leaf', 'Min Leaf Samples (min_samples_leaf)')}</span>
                    <span className="control-value">{params.minSamplesLeaf ?? 3}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={params.minSamplesLeaf ?? 3}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, minSamplesLeaf: parseInt(e.target.value, 10) }))
                    }
                  />
                </div>
              </div>
            )}

            {level === 'advanced' && params.model === 'mlp' && (
              <div
                style={{
                  padding: '11px 13px',
                  borderRadius: 10,
                  background: 'var(--violet-bg)',
                  border: '1px solid var(--border-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 9,
                }}
              >
                <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                  {t('発展設定：誤差逆伝播エポック・L2重み減衰', 'Advanced: Backprop Epochs & L2 Weight Decay')}
                </span>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('学習エポック数', 'Training Epochs')}</span>
                    <span className="control-value">{params.epochs} epochs</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={400}
                    step={10}
                    value={params.epochs}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, epochs: parseInt(e.target.value, 10) }))
                    }
                  />
                </div>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('MLP 重み減衰 (L2 Weight Decay)', 'MLP L2 Weight Decay')}</span>
                    <span className="control-value">{(params.mlpL2 ?? 0.0015).toFixed(4)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.0}
                    max={0.03}
                    step={0.001}
                    value={params.mlpL2 ?? 0.0015}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, mlpL2: parseFloat(e.target.value) }))
                    }
                  />
                </div>
              </div>
            )}

            {level === 'beginner' && (
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                {t(
                  '※上のレベルを「基礎」「発展」に切り替えると、SVM の C・γ、木の本数・深さ・枝刈り、GBDT 学習率、MLP 隠れ層数・L2正則化が解放されます。',
                  '* Switch the level above to "Foundations" or "Advanced" to unlock SVM C/γ, tree count/depth/pruning, GBDT learning rate, and MLP hidden units/L2 decay.'
                )}
              </div>
            )}

            <div className="control-group">
              <div className="control-label">
                <span>{t('データノイズ σ', 'Data Noise σ')}</span>
                <span className="control-value">{noise.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.35}
                step={0.02}
                value={noise}
                onChange={(e) => setNoise(parseFloat(e.target.value))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
