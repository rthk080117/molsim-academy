import React, { useMemo, useState } from 'react';
import { Grid3x3, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { DifficultyLevel } from '../types';
import {
  FEMElementOrder,
  FEMMeshDist,
  FEMMeshScenario,
  runFEMMeshComparison,
} from '../simulators/femMeshComparisonEngine';

interface FEMMeshComparisonLabProps {
  level: DifficultyLevel;
}

type MeshShapeId = 'quad' | 'tri' | 'prism' | 'skewed_tri';

const MESH_SHAPES: {
  id: MeshShapeId;
  label: string;
  badge: string;
  elemCountRel: string;
  minQuality: string;
  condNumber: string;
  numDiffusion: string;
  wallShearErr: string;
  cadFlexibility: string;
  summary: string;
  mappedDist: FEMMeshDist;
}[] = [
  {
    id: 'quad',
    label: '四角形構造メッシュ (Quad / Hex)',
    badge: '流れに沿う高精度',
    elemCountRel: '1.0× (基準)',
    minQuality: '0.98 (理想)',
    condNumber: '1.0× (最良)',
    numDiffusion: '極小（流線整列）',
    wallShearErr: '1.4%（同 DOF 最良）',
    cadFlexibility: '低（単純管路・導波管向き）',
    summary: '要素辺が流れや波の進行方向と揃うため数値拡散が最小。少ない要素数で最高精度が出るが、複雑な 3D CAD 形状への自動分割は手間がかかる。',
    mappedDist: 'uniform',
  },
  {
    id: 'tri',
    label: '三角形非構造メッシュ (Tri / Tet)',
    badge: '複雑 CAD 万能',
    elemCountRel: '2.2×〜4.0×',
    minQuality: '0.72 (良好)',
    condNumber: '1.8×',
    numDiffusion: '中（斜め辺による偽拡散）',
    wallShearErr: '6.8%（壁面解像不足）',
    cadFlexibility: '極高（任意 3D CAD を全自動）',
    summary: 'どんな複雑な反応器・マイクロ波キャビティでも全自動で高速生成できる標準形状。ただし同精度を得るには六面体/四角形の 2〜4 倍の要素が必要。',
    mappedDist: 'uniform',
  },
  {
    id: 'prism',
    label: '境界層プリズム＋内部三角形 (Hybrid)',
    badge: 'COMSOL CFD 標準',
    elemCountRel: '1.4×',
    minQuality: '0.78 (壁面直交)',
    condNumber: '1.3×',
    numDiffusion: '極小（壁面）＋中（内部）',
    wallShearErr: '0.9%（y⁺ ≈ 1 達成）',
    cadFlexibility: '高（複雑形状＋壁面高精度）',
    summary: '壁面近傍だけ薄い四角形/プリズム層（境界層メッシュ）を積層し、内部は自由な三角形/四面体で自動充填。複雑形状と壁面精度を両立する実務の王道。',
    mappedDist: 'graded',
  },
  {
    id: 'skewed_tri',
    label: '高歪度・潰れた三角形 (Skewed)',
    badge: '⚠ 数値劣化',
    elemCountRel: '2.5×',
    minQuality: '0.09 (危険 < 0.1)',
    condNumber: '18×〜100× (悪化)',
    numDiffusion: '極大（偽スパイク発生）',
    wallShearErr: '34.5%（発散リスク）',
    cadFlexibility: '狭い隙間・鋭角で自動発生しがち',
    summary: '最小内角が 10° 未満に潰れた要素が混入すると、参照要素のヤコビアンが劣化して剛性行列の条件数 κ(K) が跳ね上がり、偽の応力スパイクや収束失敗を招く。',
    mappedDist: 'skewed',
  },
];

const MeshShapePreviewSVG: React.FC<{ shape: MeshShapeId }> = ({ shape }) => {
  const W = 250;
  const H = 120;
  if (shape === 'quad') {
    const cols = 8;
    const rows = 4;
    const lines: React.ReactNode[] = [];
    for (let c = 0; c <= cols; c++) {
      const x = 10 + (c / cols) * (W - 20);
      lines.push(<line key={`v${c}`} x1={x} y1={12} x2={x} y2={H - 12} stroke="#0ea5e9" strokeWidth={1.2} />);
    }
    for (let r = 0; r <= rows; r++) {
      const y = 12 + (r / rows) * (H - 24);
      lines.push(<line key={`h${r}`} x1={10} y1={y} x2={W - 10} y2={y} stroke="#0ea5e9" strokeWidth={1.2} />);
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x={10} y={12} width={W - 20} height={H - 24} fill="rgba(14,165,233,0.1)" />
        {lines}
        <text x={W / 2} y={H - 2} fontSize={9} fill="#64748b" textAnchor="middle">整列した直交四角形（数値拡散最小）</text>
      </svg>
    );
  }
  if (shape === 'tri') {
    const cols = 7;
    const rows = 4;
    const elems: React.ReactNode[] = [];
    const pts: [number, number][][] = [];
    for (let r = 0; r <= rows; r++) {
      const rowPts: [number, number][] = [];
      for (let c = 0; c <= cols; c++) {
        const jx = r > 0 && r < rows && c > 0 && c < cols ? (((r * 3 + c * 7) % 5) - 2) * 3.2 : 0;
        const jy = r > 0 && r < rows && c > 0 && c < cols ? (((r * 5 + c * 2) % 5) - 2) * 2.4 : 0;
        rowPts.push([10 + (c / cols) * (W - 20) + jx, 12 + (r / rows) * (H - 24) + jy]);
      }
      pts.push(rowPts);
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[r][c];
        const p10 = pts[r][c + 1];
        const p01 = pts[r + 1][c];
        const p11 = pts[r + 1][c + 1];
        elems.push(
          <polygon
            key={`t1-${r}-${c}`}
            points={`${p00[0]},${p00[1]} ${p10[0]},${p10[1]} ${p11[0]},${p11[1]}`}
            fill="rgba(139,92,246,0.1)"
            stroke="#8b5cf6"
            strokeWidth={1.05}
          />,
          <polygon
            key={`t2-${r}-${c}`}
            points={`${p00[0]},${p00[1]} ${p11[0]},${p11[1]} ${p01[0]},${p01[1]}`}
            fill="rgba(139,92,246,0.06)"
            stroke="#8b5cf6"
            strokeWidth={1.05}
          />
        );
      }
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {elems}
        <text x={W / 2} y={H - 2} fontSize={9} fill="#64748b" textAnchor="middle">非構造三角形（複雑形状に自動適合）</text>
      </svg>
    );
  }
  if (shape === 'prism') {
    const blYs = [12, 16, 22, 30];
    const botYs = [H - 30, H - 22, H - 16, H - 12];
    const cols = 7;
    const elems: React.ReactNode[] = [];
    // Top & bottom thin boundary-layer quads
    for (let c = 0; c < cols; c++) {
      const x0 = 10 + (c / cols) * (W - 20);
      const x1 = 10 + ((c + 1) / cols) * (W - 20);
      for (let k = 0; k < 3; k++) {
        elems.push(
          <rect key={`tb-${c}-${k}`} x={x0} y={blYs[k]} width={x1 - x0} height={blYs[k + 1] - blYs[k]} fill="rgba(16,185,129,0.22)" stroke="#10b981" strokeWidth={0.95} />,
          <rect key={`bb-${c}-${k}`} x={x0} y={botYs[k]} width={x1 - x0} height={botYs[k + 1] - botYs[k]} fill="rgba(16,185,129,0.22)" stroke="#10b981" strokeWidth={0.95} />
        );
      }
      // Interior triangles connecting top & bottom prism layers
      const ym = H / 2;
      const xm = 0.5 * (x0 + x1);
      elems.push(
        <polygon key={`m1-${c}`} points={`${x0},30 ${x1},30 ${xm},${ym}`} fill="rgba(14,165,233,0.08)" stroke="#0ea5e9" strokeWidth={1} />,
        <polygon key={`m2-${c}`} points={`${x0},${H - 30} ${x1},${H - 30} ${xm},${ym}`} fill="rgba(14,165,233,0.08)" stroke="#0ea5e9" strokeWidth={1} />,
        <line key={`m3-${c}`} x1={x0} y1={30} x2={x0} y2={H - 30} stroke="#0ea5e9" strokeWidth={0.9} />
      );
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {elems}
        <text x={W / 2} y={H - 2} fontSize={9} fill="#10b981" fontWeight={700} textAnchor="middle">上下壁面：境界層プリズム（緑）＋内部三角形</text>
      </svg>
    );
  }
  // skewed_tri: degenerate high-skewness sliver triangles
  const xs = [10, 42, 49, 108, 114, 178, 185, W - 10];
  const ys = [12, 22, 92, H - 12];
  const elems: React.ReactNode[] = [];
  for (let r = 0; r < ys.length - 1; r++) {
    for (let c = 0; c < xs.length - 1; c++) {
      const sliver = xs[c + 1] - xs[c] < 12;
      elems.push(
        <polygon
          key={`s1-${r}-${c}`}
          points={`${xs[c]},${ys[r]} ${xs[c + 1]},${ys[r]} ${xs[c + 1]},${ys[r + 1]}`}
          fill={sliver ? 'rgba(244,63,94,0.34)' : 'rgba(245,158,11,0.12)'}
          stroke={sliver ? '#e11d48' : '#d97706'}
          strokeWidth={1.1}
        />,
        <polygon
          key={`s2-${r}-${c}`}
          points={`${xs[c]},${ys[r]} ${xs[c + 1]},${ys[r + 1]} ${xs[c]},${ys[r + 1]}`}
          fill={sliver ? 'rgba(244,63,94,0.24)' : 'rgba(245,158,11,0.08)'}
          stroke={sliver ? '#e11d48' : '#d97706'}
          strokeWidth={1.1}
        />
      );
    }
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {elems}
      <text x={W / 2} y={H - 2} fontSize={9} fill="#e11d48" fontWeight={700} textAnchor="middle">赤：極端に潰れた高歪度要素（条件数悪化）</text>
    </svg>
  );
};

const SCENARIO_INFO: Record<
  FEMMeshScenario,
  {
    label: string;
    shortDesc: string;
    xLabel: string;
    yLabel: string;
    gradMetricLabel: string;
    gradedLabel: string;
  }
> = {
  microwave: {
    label: '① マイクロ波・水中定在波（波長解像 λ/8）',
    shortDesc: '高誘電率（水 ε\'=78）で波長が 1.38 cm へ短縮。粗メッシュによる数値分散（位相ズレ）と P2 要素の効果を体験。',
    xLabel: '媒質深さ x (0 → 3.5 cm)',
    yLabel: '電場振幅 Re(E)',
    gradMetricLabel: '発熱量 ∫|E|² 誤差',
    gradedLabel: '適応配置メッシュ',
  },
  cfd: {
    label: '② CFD 壁面境界層（一様 vs 境界層メッシュ）',
    shortDesc: '移流優勢（高 Pe）流れで壁面近傍（x=1）に急峻な境界層が発生。一様粗メッシュの鋸歯状振動 vs 壁面境界層細分化を比較。',
    xLabel: '流路横断座標 y/H（右端が壁面境界層）',
    yLabel: '無次元速度 / 濃度 u',
    gradMetricLabel: '壁面勾配（せん断/熱流束）誤差',
    gradedLabel: '壁面境界層メッシュ（右端集中）',
  },
  singularity: {
    label: '③ 特異点・応力集中（電極端 / 切欠き）',
    shortDesc: '左端（x=0）に急峻な勾配特異点が存在。全体 L₂ 誤差は小さく見えてもピーク応力・流束が大きく狂う罠を体感。',
    xLabel: '特異点（電極端・切欠き）からの距離 x',
    yLabel: '電位 / 変位場 u(x)',
    gradMetricLabel: 'ピーク応力・流束誤差',
    gradedLabel: '特異点 局所細分化（左端集中）',
  },
};

export const FEMMeshComparisonLab: React.FC<FEMMeshComparisonLabProps> = ({ level }) => {
  const [scenario, setScenario] = useState<FEMMeshScenario>('cfd');
  const [selectedShape, setSelectedShape] = useState<MeshShapeId>('prism');
  const [numElements, setNumElements] = useState<number>(10);
  const [order, setOrder] = useState<FEMElementOrder>(1);
  const [distribution, setDistribution] = useState<FEMMeshDist>('uniform');
  const [permittivity, setPermittivity] = useState<number>(78);
  const [peclet, setPeclet] = useState<number>(42);
  const [supg, setSupg] = useState<boolean>(false);
  const [gradingStrength, setGradingStrength] = useState<number>(2.8);

  const result = useMemo(
    () =>
      runFEMMeshComparison({
        scenario,
        numElements,
        order,
        distribution,
        permittivity,
        peclet,
        supg,
        gradingStrength,
      }),
    [scenario, numElements, order, distribution, permittivity, peclet, supg, gradingStrength]
  );

  const info = SCENARIO_INFO[scenario];

  // Plot geometry for main solution curve
  const W = 540;
  const H = 220;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  let yMin = scenario === 'microwave' ? -1.35 : -0.15;
  let yMax = scenario === 'microwave' ? 1.35 : 1.15;
  for (const pt of result.profile) {
    if (pt.fem < yMin) yMin = Math.max(-2.2, pt.fem - 0.1);
    if (pt.fem > yMax) yMax = Math.min(2.2, pt.fem + 0.1);
  }
  const mapX = (x: number) => padL + x * innerW;
  const mapY = (y: number) => padT + ((yMax - y) / Math.max(1e-6, yMax - yMin)) * innerH;

  const exactPath = result.profile
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.exact).toFixed(1)}`)
    .join(' ');
  const femPath = result.profile
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.fem).toFixed(1)}`)
    .join(' ');

  // Convergence log-log chart geometry
  const CW = 440;
  const CH = 185;
  const cPadL = 48;
  const cPadR = 16;
  const cPadT = 16;
  const cPadB = 30;
  const cInnerW = CW - cPadL - cPadR;
  const cInnerH = CH - cPadT - cPadB;
  const logNMin = Math.log10(5);
  const logNMax = Math.log10(42);
  const logEMin = -2.5; // 0.003%
  const logEMax = 2.3; // 200%
  const mapCX = (n: number) => cPadL + ((Math.log10(n) - logNMin) / (logNMax - logNMin)) * cInnerW;
  const mapCY = (err: number) => {
    const lg = Math.max(logEMin, Math.min(logEMax, Math.log10(Math.max(0.003, err))));
    return cPadT + ((logEMax - lg) / (logEMax - logEMin)) * cInnerH;
  };
  const makeConvPath = (getter: (pt: (typeof result.convergenceCurve)[number]) => number) =>
    result.convergenceCurve
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapCX(pt.numElements).toFixed(1)} ${mapCY(getter(pt)).toFixed(1)}`)
      .join(' ');

  const isAccurate = result.l2ErrorPct < 2.0 && result.peakGradientErrorPct < 5.0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Scenario & Preset Selector */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Grid3x3 size={20} className="text-accent" /> FEM メッシュ比較・収束体験ラボ（実時間 Galerkin FEM ソルバー）
          </h2>
          <span className="badge badge-beginner">
            {level === 'beginner' ? '入門モード' : level === 'intermediate' ? '基礎モード' : '発展モード（SUPG・Grading対応）'}
          </span>
        </div>

        <div className="preset-row">
          {(['cfd', 'microwave', 'singularity'] as FEMMeshScenario[]).map((sc) => (
            <button
              key={sc}
              type="button"
              className={`btn-secondary btn-sm ${scenario === sc ? 'active-pill' : ''}`}
              onClick={() => {
                setScenario(sc);
                setDistribution('uniform');
                setOrder(1);
                setSupg(false);
                setNumElements(sc === 'microwave' ? 8 : 10);
              }}
            >
              {SCENARIO_INFO[sc].label}
            </button>
          ))}
        </div>

        <p className="text-secondary" style={{ fontSize: '0.84rem', margin: 0 }}>
          {info.shortDesc}
        </p>

        {/* One-click comparison presets */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Sparkles size={13} /> 1 クリック比較プリセット：
          </span>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setOrder(1);
              setDistribution('uniform');
              setNumElements(8);
              setSupg(false);
            }}
          >
            ❌ 粗い一様 P1（破綻/誤差大）
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setOrder(1);
              setDistribution('graded');
              setNumElements(10);
              setGradingStrength(3.0);
              setSupg(false);
            }}
          >
            ✅ {info.gradedLabel}（同 N=10！）
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setOrder(2);
              setDistribution(scenario === 'microwave' ? 'uniform' : 'graded');
              setNumElements(12);
              setSupg(false);
            }}
          >
            🚀 2 次要素 P2 高精度
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setOrder(1);
              setDistribution('skewed');
              setNumElements(10);
              setSupg(false);
            }}
          >
            ⚠ 低品質・歪み劣化メッシュ
          </button>
        </div>
      </div>

      {/* Main Split: Controls + Visualizations */}
      <div className="lab-grid">
        {/* Controls Column */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem' }}>メッシュ ＆ 物理パラメータ</h3>

          <div className="control-group">
            <label className="control-label">
              <span>要素数 N（分割数）</span>
              <span className="mono">{numElements} 要素（DOF = {result.dof}）</span>
            </label>
            <input
              type="range"
              min={4}
              max={40}
              step={1}
              value={numElements}
              onChange={(e) => setNumElements(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label className="control-label">
              <span>要素次数（基底関数）</span>
              <span className="mono">{order === 1 ? 'P1（1次・線形）' : 'P2（2次・放物線）'}</span>
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn-secondary btn-sm ${order === 1 ? 'active-pill' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setOrder(1)}
              >
                1 次要素 (P1)
              </button>
              <button
                type="button"
                className={`btn-secondary btn-sm ${order === 2 ? 'active-pill' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setOrder(2)}
              >
                2 次要素 (P2)
              </button>
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">
              <span>メッシュ分布・品質タイプ</span>
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(
                [
                  { id: 'uniform', label: '一様メッシュ（等間隔）' },
                  { id: 'graded', label: info.gradedLabel },
                  { id: 'skewed', label: '歪み劣化メッシュ（大小交互・低品質）' },
                ] as { id: FEMMeshDist; label: string }[]
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`btn-secondary btn-sm ${distribution === d.id ? 'active-pill' : ''}`}
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => setDistribution(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {level !== 'beginner' && scenario === 'microwave' && (
            <div className="control-group">
              <label className="control-label">
                <span>媒質の比誘電率 ε&apos;（波長短縮）</span>
                <span className="mono">
                  ε&apos; = {permittivity}（λ_m ≈ {(12.24 / Math.sqrt(permittivity)).toFixed(2)} cm）
                </span>
              </label>
              <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                {[
                  { v: 1, label: '空気 (1)' },
                  { v: 9, label: 'エタノール (9)' },
                  { v: 78, label: '純水 (78)' },
                ].map((m) => (
                  <button
                    key={m.v}
                    type="button"
                    className={`btn-secondary btn-sm ${permittivity === m.v ? 'active-pill' : ''}`}
                    style={{ flex: 1, fontSize: '0.73rem' }}
                    onClick={() => setPermittivity(m.v)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={1}
                max={80}
                step={1}
                value={permittivity}
                onChange={(e) => setPermittivity(Number(e.target.value))}
              />
            </div>
          )}

          {level !== 'beginner' && scenario === 'cfd' && (
            <div className="control-group">
              <label className="control-label">
                <span>ペクレ数 Pe（移流の強さ）</span>
                <span className="mono">Pe = {peclet}</span>
              </label>
              <input
                type="range"
                min={8}
                max={80}
                step={2}
                value={peclet}
                onChange={(e) => setPeclet(Number(e.target.value))}
              />
            </div>
          )}

          {level === 'advanced' && distribution === 'graded' && (
            <div className="control-group">
              <label className="control-label">
                <span>局所細分化の集中度（Grading 指数）</span>
                <span className="mono">{gradingStrength.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min={1.4}
                max={4.0}
                step={0.2}
                value={gradingStrength}
                onChange={(e) => setGradingStrength(Number(e.target.value))}
              />
            </div>
          )}

          {level === 'advanced' && scenario === 'cfd' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.82rem',
                padding: '8px 10px',
                borderRadius: 8,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                cursor: 'pointer',
              }}
            >
              <input type="checkbox" checked={supg} onChange={(e) => setSupg(e.target.checked)} />
              <span>
                <strong>SUPG 流線風上安定化</strong>を有効化（一様粗メッシュでも振動抑制）
              </span>
            </label>
          )}

          {/* Diagnosis Banner */}
          <div
            className={`callout ${isAccurate ? 'callout-emerald' : 'callout-amber'}`}
            style={{ margin: 0, fontSize: '0.81rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
              {isAccurate ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              メッシュ診断（リアルタイム）
            </div>
            {result.diagnosis}
          </div>
        </div>

        {/* Visuals Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* KPI Telemetry Strip */}
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">全体 L₂ 誤差</div>
              <div
                className="metric-value mono"
                style={{ color: result.l2ErrorPct < 2 ? 'var(--emerald)' : result.l2ErrorPct < 8 ? 'var(--amber)' : 'var(--rose)' }}
              >
                {result.l2ErrorPct.toFixed(2)}%
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">{info.gradMetricLabel}</div>
              <div
                className="metric-value mono"
                style={{
                  color:
                    result.peakGradientErrorPct < 5
                      ? 'var(--emerald)'
                      : result.peakGradientErrorPct < 15
                      ? 'var(--amber)'
                      : 'var(--rose)',
                }}
              >
                {result.peakGradientErrorPct.toFixed(2)}%
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">
                {scenario === 'microwave'
                  ? '波長あたり解像度'
                  : scenario === 'cfd'
                  ? '最大セル Pe_h'
                  : '最小要素品質'}
              </div>
              <div className="metric-value mono">
                {scenario === 'microwave'
                  ? `λ/${(result.elementsPerWavelength ?? 0).toFixed(1)}`
                  : scenario === 'cfd'
                  ? (result.maxCellPeclet ?? 0).toFixed(2)
                  : result.minQuality.toFixed(2)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">GCI / 3D 換算負荷</div>
              <div className="metric-value mono" style={{ fontSize: '0.88rem' }}>
                {result.gciEstimatePct.toFixed(1)}% · {result.est3DMemoryMB} MB
              </div>
            </div>
          </div>

          {/* Visual Mesh Strip + Solution Curve */}
          <div className="card" style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.9rem' }}>① メッシュ分割構造 ＆ 解析解 vs FEM 数値解</strong>
              <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
                <span style={{ color: '#94a3b8' }}>--- 厳密解析解</span>
                <span style={{ color: '#0ea5e9', fontWeight: 700 }}>━ FEM 数値解（● 節点）</span>
              </div>
            </div>

            {/* 2D Strip Mesh Preview */}
            <svg
              viewBox={`0 0 ${W} 42`}
              style={{ width: '100%', height: 'auto', display: 'block', marginBottom: 4 }}
              role="img"
              aria-label="有限要素メッシュの分割パターン"
            >
              <rect x={padL} y={6} width={innerW} height={26} rx={4} fill="rgba(14,165,233,0.12)" stroke="#38bdf8" strokeWidth={1.2} />
              {result.elementBounds.map((bx, i) => {
                const px = mapX(bx);
                const nextBx = result.elementBounds[i + 1];
                return (
                  <g key={i}>
                    <line x1={px} y1={6} x2={px} y2={32} stroke="#0284c7" strokeWidth={1.1} />
                    {nextBx !== undefined && (
                      <line
                        x1={px}
                        y1={32}
                        x2={mapX(nextBx)}
                        y2={6}
                        stroke="rgba(56,189,248,0.45)"
                        strokeWidth={0.8}
                      />
                    )}
                  </g>
                );
              })}
              {result.nodes.map((nd, i) => (
                <circle
                  key={i}
                  cx={mapX(nd.x)}
                  cy={19}
                  r={order === 2 && i % 2 === 1 ? 2.1 : 2.8}
                  fill={order === 2 && i % 2 === 1 ? '#a855f7' : '#0ea5e9'}
                />
              ))}
              <text x={padL - 4} y={23} fontSize={9.5} fill="#64748b" textAnchor="end">
                Mesh
              </text>
            </svg>

            {/* Main Field Comparison SVG */}
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
              <rect x={padL} y={padT} width={innerW} height={innerH} fill="rgba(15,23,42,0.04)" rx={6} />
              {/* Zero line */}
              {yMin < 0 && yMax > 0 && (
                <line
                  x1={padL}
                  y1={mapY(0)}
                  x2={W - padR}
                  y2={mapY(0)}
                  stroke="#94a3b8"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
              )}
              {/* Element vertical guides */}
              {result.elementBounds.map((bx, i) => (
                <line
                  key={i}
                  x1={mapX(bx)}
                  y1={padT}
                  x2={mapX(bx)}
                  y2={H - padB}
                  stroke="rgba(148,163,184,0.22)"
                  strokeWidth={0.8}
                />
              ))}
              {/* Exact curve */}
              <path d={exactPath} fill="none" stroke="#64748b" strokeWidth={2.2} strokeDasharray="6 4" />
              {/* FEM curve */}
              <path d={femPath} fill="none" stroke="#0ea5e9" strokeWidth={2.4} />
              {/* FEM nodes */}
              {result.nodes.map((nd, i) => (
                <circle
                  key={i}
                  cx={mapX(nd.x)}
                  cy={mapY(nd.u)}
                  r={order === 2 && i % 2 === 1 ? 2.5 : 3.3}
                  fill={order === 2 && i % 2 === 1 ? '#a855f7' : '#0284c7'}
                  stroke="#ffffff"
                  strokeWidth={0.9}
                />
              ))}
              {/* Axes labels */}
              <text x={padL + innerW / 2} y={H - 5} fontSize={10.5} fill="#64748b" textAnchor="middle">
                {info.xLabel}
              </text>
              <text
                x={13}
                y={padT + innerH / 2}
                fontSize={10}
                fill="#64748b"
                textAnchor="middle"
                transform={`rotate(-90 13 ${padT + innerH / 2})`}
              >
                {info.yLabel}
              </text>
              <text x={padL - 5} y={padT + 8} fontSize={9.5} fill="#64748b" textAnchor="end">
                {yMax.toFixed(1)}
              </text>
              <text x={padL - 5} y={H - padB} fontSize={9.5} fill="#64748b" textAnchor="end">
                {yMin.toFixed(1)}
              </text>
            </svg>
          </div>

          {/* Log-Log Mesh Convergence Curve */}
          <div className="card" style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.88rem' }}>② メッシュ独立性収束曲線（対数軸：L₂ 誤差 vs 要素数 N）</strong>
              <div style={{ display: 'flex', gap: 10, fontSize: '0.73rem', flexWrap: 'wrap' }}>
                <span style={{ color: '#f59e0b', fontWeight: 700 }}>━ P1 一様</span>
                <span style={{ color: '#8b5cf6', fontWeight: 700 }}>━ P2 一様</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>━ 局所細分化</span>
              </div>
            </div>

            <svg viewBox={`0 0 ${CW} ${CH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
              <rect x={cPadL} y={cPadT} width={cInnerW} height={cInnerH} fill="rgba(15,23,42,0.04)" rx={6} />
              {[100, 10, 1, 0.1, 0.01].map((ev) => {
                const y = mapCY(ev);
                return (
                  <g key={ev}>
                    <line x1={cPadL} y1={y} x2={CW - cPadR} y2={y} stroke="rgba(148,163,184,0.28)" strokeDasharray={ev === 1 ? '4 2' : undefined} />
                    <text x={cPadL - 5} y={y + 3} fontSize={9} fill="#64748b" textAnchor="end">
                      {ev}%
                    </text>
                  </g>
                );
              })}
              {/* 1% engineering threshold label */}
              <text x={CW - cPadR - 4} y={mapCY(1) - 3} fontSize={8.5} fill="#10b981" textAnchor="end" fontWeight={700}>
                実務合格ライン (1%)
              </text>

              {[6, 10, 16, 24, 36].map((nv) => (
                <text key={nv} x={mapCX(nv)} y={CH - 12} fontSize={9} fill="#64748b" textAnchor="middle">
                  N={nv}
                </text>
              ))}

              <path d={makeConvPath((pt) => pt.p1UniformErr)} fill="none" stroke="#f59e0b" strokeWidth={2.1} />
              <path d={makeConvPath((pt) => pt.p2UniformErr)} fill="none" stroke="#8b5cf6" strokeWidth={2.1} />
              <path d={makeConvPath((pt) => pt.gradedErr)} fill="none" stroke="#10b981" strokeWidth={2.2} strokeDasharray="5 3" />

              {/* Current operating point star/circle */}
              <circle
                cx={mapCX(Math.max(6, Math.min(40, numElements)))}
                cy={mapCY(result.l2ErrorPct)}
                r={5.5}
                fill="#0ea5e9"
                stroke="#ffffff"
                strokeWidth={1.8}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 2D Mesh Element Shape Comparison Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Grid3x3 size={18} className="text-accent" /> ③ メッシュ形状の直接比較（四角形構造 vs 三角形非構造 vs 境界層プリズム vs 歪み劣化）
          </h3>
          <span className="badge badge-intermediate">2D / 3D 要素形状と精度・条件数の違い</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 10,
          }}
        >
          {MESH_SHAPES.map((sh) => {
            const active = selectedShape === sh.id;
            return (
              <button
                key={sh.id}
                type="button"
                onClick={() => {
                  setSelectedShape(sh.id);
                  setDistribution(sh.mappedDist);
                }}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: active ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                  background: active ? 'var(--bg-card)' : 'var(--bg-subtle)',
                  cursor: 'pointer',
                  color: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '0.82rem' }}>{sh.label}</strong>
                  <span
                    className={`badge ${sh.id === 'skewed_tri' ? 'badge-rose' : sh.id === 'prism' ? 'badge-beginner' : 'badge-intermediate'}`}
                    style={{ fontSize: '0.66rem' }}
                  >
                    {sh.badge}
                  </span>
                </div>
                <MeshShapePreviewSVG shape={sh.id} />
                <div className="text-secondary" style={{ fontSize: '0.75rem', lineHeight: 1.45 }}>
                  {sh.summary}
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="styled-table">
            <thead>
              <tr>
                <th>メッシュ形状</th>
                <th>同精度の要素数比</th>
                <th>最小要素品質</th>
                <th>条件数 κ(K) 比</th>
                <th>数値拡散</th>
                <th>壁面せん断誤差目安</th>
                <th>複雑 CAD 適性</th>
              </tr>
            </thead>
            <tbody>
              {MESH_SHAPES.map((sh) => (
                <tr
                  key={sh.id}
                  style={
                    selectedShape === sh.id
                      ? { background: 'rgba(14,165,233,0.1)', fontWeight: 700 }
                      : undefined
                  }
                >
                  <td>{sh.label}</td>
                  <td className="mono">{sh.elemCountRel}</td>
                  <td className="mono">{sh.minQuality}</td>
                  <td className="mono">{sh.condNumber}</td>
                  <td>{sh.numDiffusion}</td>
                  <td className="mono">{sh.wallShearErr}</td>
                  <td>{sh.cadFlexibility}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
