import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  PlusCircle,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Compass,
  TrendingUp,
} from 'lucide-react';
import {
  TrueSurfaceType,
  MLIPPoint,
  R_MIN,
  R_MAX,
  evalTrueSurface,
  fitAndPredictMLIP,
  run1DMLIPMD,
} from '../simulators/mlipEngine';
import { DifficultyLevel } from '../types';
import { MLIPSymmetrySimulator } from './MLIPSymmetrySimulator';

function makePoints(rs: number[], surface: TrueSurfaceType): MLIPPoint[] {
  return rs.map((r) => {
    const val = evalTrueSurface(r, surface);
    return { r, energy: val.energy, force: val.force };
  });
}

interface MLIPSimulatorProps {
  level: DifficultyLevel;
}

type MLIPLabMode = 'pes' | 'symmetry';
type PlotView = 'energy' | 'force';

export const MLIPSimulator: React.FC<MLIPSimulatorProps> = ({ level }) => {
  const [labMode, setLabMode] = useState<MLIPLabMode>('pes');
  const [plotView, setPlotView] = useState<PlotView>('energy');
  const [surface, setSurface] = useState<TrueSurfaceType>('morse');
  const [useForces, setUseForces] = useState<boolean>(true);
  const [showHarmonic, setShowHarmonic] = useState<boolean>(true);
  const [showMDTest, setShowMDTest] = useState<boolean>(true);
  const [initialVel, setInitialVel] = useState<number>(2.65);
  const [lengthScale, setLengthScale] = useState<number>(0.65);
  const [priorVariance, setPriorVariance] = useState<number>(4.5);
  const [noiseE, setNoiseE] = useState<number>(0.001);
  const [noiseF, setNoiseF] = useState<number>(0.004);
  const [trainPoints, setTrainPoints] = useState<MLIPPoint[]>(() =>
    makePoints([1.35, 1.65, 2.05], 'morse')
  );

  const summary = useMemo(
    () =>
      fitAndPredictMLIP(trainPoints, surface, useForces, lengthScale, {
        priorVariance,
        noiseE,
        noiseF,
      }),
    [trainPoints, surface, useForces, lengthScale, priorVariance, noiseE, noiseF]
  );

  const mdResult = useMemo(
    () =>
      run1DMLIPMD(
        trainPoints,
        surface,
        useForces,
        lengthScale,
        { priorVariance, noiseE, noiseF },
        { v0: initialVel }
      ),
    [trainPoints, surface, useForces, lengthScale, priorVariance, noiseE, noiseF, initialVel]
  );

  const handleSurfaceChange = (nextSurface: TrueSurfaceType) => {
    setSurface(nextSurface);
    const seedRs = nextSurface === 'morse' ? [1.35, 1.65, 2.05] : [1.45, 1.8, 2.2];
    setTrainPoints(makePoints(seedRs, nextSurface));
    setInitialVel(nextSurface === 'morse' ? 2.65 : 2.25);
  };

  const handleActiveLearningStep = () => {
    if (trainPoints.length >= 18) return;
    const rNew = Number(summary.mostUncertainR.toFixed(3));
    const val = evalTrueSurface(rNew, surface);
    setTrainPoints((prev) => [...prev, { r: rNew, energy: val.energy, force: val.force }]);
  };

  const handlePreset = (mode: 'extrapolation' | 'balanced') => {
    if (mode === 'extrapolation') {
      const rs = surface === 'morse' ? [1.4, 1.65, 1.9] : [1.4, 1.65, 1.95];
      setTrainPoints(makePoints(rs, surface));
    } else {
      const rs = [1.2, 1.65, 2.2, 2.8, 3.4, 4.1];
      setTrainPoints(makePoints(rs, surface));
    }
  };

  // SVG Plot geometry (Energy / Force)
  const W = 580;
  const H = 265;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const minY = plotView === 'energy' ? -4.8 : -7.5;
  const maxY = plotView === 'energy' ? 3.2 : 7.5;

  const mapX = (r: number) => padL + ((r - R_MIN) / (R_MAX - R_MIN)) * (W - padL - padR);
  const mapY = (v: number) => {
    const clamped = Math.max(minY, Math.min(maxY, v));
    return padT + ((maxY - clamped) / (maxY - minY)) * (H - padT - padB);
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (trainPoints.length >= 20) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const r = R_MIN + ((relX - padL) / (W - padL - padR)) * (R_MAX - R_MIN);
    if (r < R_MIN || r > R_MAX) return;
    const val = evalTrueSurface(r, surface);
    setTrainPoints((prev) => [...prev, { r, energy: val.energy, force: val.force }]);
  };

  const pts = summary.predictions;
  const truePath = pts
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'}${mapX(p.r).toFixed(1)},${mapY(
          plotView === 'energy' ? p.trueE : p.trueF
        ).toFixed(1)}`
    )
    .join(' ');
  const predPath = pts
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'}${mapX(p.r).toFixed(1)},${mapY(
          plotView === 'energy' ? p.predE : p.predF
        ).toFixed(1)}`
    )
    .join(' ');
  const harmonicPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.r).toFixed(1)},${mapY(p.harmonicE).toFixed(1)}`)
    .join(' ');

  // ±2 sigma uncertainty band polygon (for energy view)
  const upperPts = pts.map((p) => `${mapX(p.r).toFixed(1)},${mapY(p.predE + 2 * p.stdE).toFixed(1)}`);
  const lowerPts = [...pts]
    .reverse()
    .map((p) => `${mapX(p.r).toFixed(1)},${mapY(p.predE - 2 * p.stdE).toFixed(1)}`);
  const bandPath = `M${upperPts.join(' L')} L${lowerPts.join(' L')} Z`;

  // 1D MLIP-MD trajectory SVG paths
  const mdW = 580;
  const mdH = 148;
  const mdPadL = 44;
  const mdPadR = 14;
  const mdPadT = 14;
  const mdPadB = 26;
  const mdMapX = (step: number) => mdPadL + (step / 140) * (mdW - mdPadL - mdPadR);
  const mdMapY = (r: number) => {
    const clamped = Math.max(0.7, Math.min(5.2, r));
    return mdPadT + ((5.2 - clamped) / (5.2 - 0.7)) * (mdH - mdPadT - mdPadB);
  };
  const mdTruePath = mdResult.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mdMapX(p.step).toFixed(1)},${mdMapY(p.rTrue).toFixed(1)}`)
    .join(' ');
  const mdMlipPath = mdResult.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mdMapX(p.step).toFixed(1)},${mdMapY(p.rMLIP).toFixed(1)}`)
    .join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 2-Mode MLIP Lab Sub-Switcher */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${labMode === 'pes' ? 'active-pill' : ''}`}
            onClick={() => setLabMode('pes')}
          >
            <TrendingUp size={15} /> ① ポテンシャル学習・力学習・MLIP-MD 安定性テスト
          </button>
          <button
            className={`btn-secondary btn-sm ${labMode === 'symmetry' ? 'active-pill' : ''}`}
            onClick={() => setLabMode('symmetry')}
          >
            <Compass size={15} /> ② 物理対称性（回転不変／等変）・記述子・カットオフ盲点
          </button>
        </div>
      </div>

      {labMode === 'symmetry' ? (
        <MLIPSymmetrySimulator level={level} />
      ) : (
        <>
          {/* Top Scenario Bar */}
          <div className="card" style={{ padding: '16px 20px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <strong style={{ fontSize: '0.92rem' }}>
                  MLIP 学習・外挿崩壊＆アクティブラーニング体験
                </strong>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  グラフ上をクリックして DFT 計算点を追加するか、「アクティブラーニング実行」で不確実性最大の点を自動計算できます
                </div>
              </div>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${surface === 'morse' ? 'active-pill' : ''}`}
                  onClick={() => handleSurfaceChange('morse')}
                >
                  結合解離（Morseポテンシャル）
                </button>
                <button
                  className={`btn-secondary btn-sm ${surface === 'reaction' ? 'active-pill' : ''}`}
                  onClick={() => handleSurfaceChange('reaction')}
                >
                  化学反応障壁（二重井戸）
                </button>
                <button
                  className="btn-secondary btn-sm"
                  style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}
                  onClick={() => handlePreset('extrapolation')}
                >
                  <AlertTriangle size={14} /> 偏ったデータ（外挿破綻を見る）
                </button>
              </div>
            </div>
          </div>

          <div className="sim-layout">
            {/* Left: Interactive Potential Energy / Force Surface + 1D MLIP-MD Stability */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div className="preset-row">
                  <button
                    className={`btn-secondary btn-sm ${plotView === 'energy' ? 'active-pill' : ''}`}
                    onClick={() => setPlotView('energy')}
                  >
                    エネルギー曲面 E(r)
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${plotView === 'force' ? 'active-pill' : ''}`}
                    onClick={() => setPlotView('force')}
                  >
                    原子間力 F(r) = −dE/dr
                  </button>
                </div>
                {summary.rmseE < 0.08 ? (
                  <span className="badge badge-beginner">
                    <CheckCircle2 size={13} /> 高精度達成 (E-RMSE {summary.rmseE.toFixed(3)})
                  </span>
                ) : (
                  <span className="badge badge-amber">
                    外挿領域に誤差あり (E-RMSE {summary.rmseE.toFixed(2)})
                  </span>
                )}
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                style={{ width: '100%', height: 'auto', cursor: 'crosshair' }}
                onClick={handleSvgClick}
              >
                <rect x={0} y={0} width={W} height={H} rx={10} fill="#060b16" />

                {/* Zero line */}
                <line
                  x1={padL}
                  y1={mapY(0)}
                  x2={W - padR}
                  y2={mapY(0)}
                  stroke="#334155"
                  strokeDasharray="4 4"
                />

                {/* Uncertainty band (±2σ) on Energy plot */}
                {plotView === 'energy' && <path d={bandPath} fill="rgba(236, 72, 153, 0.18)" />}

                {/* Classical harmonic force field */}
                {plotView === 'energy' && showHarmonic && (
                  <path
                    d={harmonicPath}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={1.6}
                    strokeDasharray="5 4"
                    strokeOpacity={0.85}
                  />
                )}

                {/* True DFT curve */}
                <path d={truePath} fill="none" stroke="#94a3b8" strokeWidth={2.0} strokeDasharray="4 3" />

                {/* MLIP prediction */}
                <path d={predPath} fill="none" stroke="#ec4899" strokeWidth={2.6} />

                {/* Most uncertain candidate vertical guide */}
                <line
                  x1={mapX(summary.mostUncertainR)}
                  y1={padT}
                  x2={mapX(summary.mostUncertainR)}
                  y2={H - padB}
                  stroke="#38bdf8"
                  strokeDasharray="3 3"
                  strokeOpacity={0.6}
                />

                {/* Training DFT points + tangent force bars */}
                {trainPoints.map((pt, idx) => {
                  const cx = mapX(pt.r);
                  const cy = mapY(plotView === 'energy' ? pt.energy : pt.force);
                  const dr = 0.14;
                  const x1 = mapX(pt.r - dr);
                  const y1 = mapY(pt.energy - -pt.force * dr);
                  const x2 = mapX(pt.r + dr);
                  const y2 = mapY(pt.energy + -pt.force * dr);
                  return (
                    <g key={idx}>
                      {plotView === 'energy' && useForces && (
                        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#34d399" strokeWidth={2.2} />
                      )}
                      <circle cx={cx} cy={cy} r={5} fill="#38bdf8" stroke="#fff" strokeWidth={1.5} />
                    </g>
                  );
                })}

                {/* Axis labels */}
                <text x={6} y={24} fontSize={9.5} fill="#94a3b8">
                  {plotView === 'energy' ? '+3 eV' : '+7.5'}
                </text>
                <text x={8} y={mapY(0) + 3} fontSize={9.5} fill="#94a3b8">
                  0
                </text>
                <text x={6} y={H - padB} fontSize={9.5} fill="#94a3b8">
                  {plotView === 'energy' ? '−4.8' : '−7.5'}
                </text>
                <text x={W / 2} y={H - 8} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
                  原子間距離 / 反応座標 r (Å) — クリックで DFT 計算点を追加
                </text>
              </svg>

              <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', fontSize: '0.75rem' }}>
                <span style={{ color: '#94a3b8', fontWeight: 700 }}>-- 真の DFT 曲線</span>
                <span style={{ color: '#ec4899', fontWeight: 700 }}>
                  ― MLIP 予測{plotView === 'energy' ? '（薄ピンク: ±2σ不確実性）' : '（自動微分 −dE/dr）'}
                </span>
                <span style={{ color: '#0ea5e9', fontWeight: 700 }}>● DFT 学習点</span>
                {plotView === 'energy' && useForces && (
                  <span style={{ color: '#10b981', fontWeight: 700 }}>― 学習した力（接線勾配）</span>
                )}
                {plotView === 'energy' && showHarmonic && (
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>-- 古典調和力場</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn-primary btn-sm"
                  onClick={handleActiveLearningStep}
                  disabled={trainPoints.length >= 18}
                >
                  <Sparkles size={14} /> アクティブラーニング 1 回実行（最大不確実点をDFT計算）
                </button>
                <button className="btn-secondary btn-sm" onClick={() => handlePreset('balanced')}>
                  <PlusCircle size={14} /> 均等6点サンプル
                </button>
                <button className="btn-ghost btn-sm" onClick={() => handlePreset('extrapolation')}>
                  <RotateCcw size={14} /> 初期3点に戻す
                </button>
              </div>

              {/* 1D MLIP-MD Stability Test ("Forces are not Enough" Demo) */}
              {showMDTest && (
                <div
                  style={{
                    marginTop: 4,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: `1px solid ${mdResult.exploded ? 'var(--rose)' : 'var(--border-color)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: '0.85rem' }}>
                      <Activity size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      1D MLIP-MD 軌道安定性テスト（Velocity Verlet 140 steps）
                    </strong>
                    {mdResult.exploded ? (
                      <span className="badge badge-rose">
                        <AlertTriangle size={12} /> 外挿崩壊（Step {mdResult.explodeStep}）
                      </span>
                    ) : mdResult.maxPosDiff > 0.35 ? (
                      <span className="badge badge-amber">軌道ズレあり (Δr={mdResult.maxPosDiff.toFixed(2)} Å)</span>
                    ) : (
                      <span className="badge badge-beginner">
                        <CheckCircle2 size={12} /> 安定＆DFT軌道と一致
                      </span>
                    )}
                  </div>

                  <svg viewBox={`0 0 ${mdW} ${mdH}`} style={{ width: '100%', height: 'auto' }}>
                    <rect x={0} y={0} width={mdW} height={mdH} rx={8} fill="#060b16" />
                    <line
                      x1={mdPadL}
                      y1={mdMapY(1.65)}
                      x2={mdW - mdPadR}
                      y2={mdMapY(1.65)}
                      stroke="#1e293b"
                      strokeDasharray="3 3"
                    />
                    <path d={mdTruePath} fill="none" stroke="#94a3b8" strokeWidth={1.8} strokeDasharray="4 3" />
                    <path
                      d={mdMlipPath}
                      fill="none"
                      stroke={mdResult.exploded ? '#f43f5e' : '#10b981'}
                      strokeWidth={2.2}
                    />
                    <text x={6} y={20} fontSize={8.5} fill="#94a3b8">5.0 Å</text>
                    <text x={6} y={mdMapY(2.8)} fontSize={8.5} fill="#94a3b8">2.8 Å</text>
                    <text x={6} y={mdH - mdPadB} fontSize={8.5} fill="#94a3b8">0.8 Å</text>
                    <text x={mdW / 2} y={mdH - 6} fontSize={8.5} fill="#94a3b8" textAnchor="middle">
                      MD ステップ数（灰点線：真の DFT-MD ／ 実線：学習済み MLIP-MD）
                    </text>
                  </svg>

                  <div
                    style={{
                      fontSize: '0.77rem',
                      color: mdResult.exploded ? 'var(--rose)' : 'var(--text-secondary)',
                      lineHeight: 1.5,
                    }}
                  >
                    {mdResult.statusMessage}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Metrics & Controls */}
            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="metric-box">
                  <div className="metric-box-label">DFT 学習点数</div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                    {trainPoints.length} 点
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">最大不確実性 σ</div>
                  <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                    {summary.maxStd.toFixed(2)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">エネルギー RMSE</div>
                  <div
                    className="metric-box-val"
                    style={{ color: summary.rmseE < 0.08 ? 'var(--emerald)' : 'var(--rose)' }}
                  >
                    {summary.rmseE.toFixed(3)} eV
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">力（Force）RMSE</div>
                  <div
                    className="metric-box-val"
                    style={{ color: summary.rmseF < 0.25 ? 'var(--emerald)' : 'var(--rose)' }}
                  >
                    {summary.rmseF.toFixed(2)} eV/Å
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    古典調和力場（バネ近似）を重ね表示
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                    平衡点から離れると古典力場がなぜ結合解離できないかが一目瞭然
                  </div>
                </div>
                <button
                  className={`btn-secondary btn-sm ${showHarmonic ? 'active-pill' : ''}`}
                  onClick={() => setShowHarmonic((v) => !v)}
                >
                  {showHarmonic ? '表示中' : '非表示'}
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    MLIP-MD 軌道安定性テストを表示
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                    外挿の穴に落ちて MD が崩壊する様子と改善過程をリアルタイム確認
                  </div>
                </div>
                <button
                  className={`btn-secondary btn-sm ${showMDTest ? 'active-pill' : ''}`}
                  onClick={() => setShowMDTest((v) => !v)}
                >
                  {showMDTest ? '表示中' : '非表示'}
                </button>
              </div>

              {showMDTest && (
                <div className="control-group">
                  <div className="control-label">
                    <span>MD 初期熱速度 v₀（高温ほど外挿領域を探検）</span>
                    <span className="control-value">{initialVel.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={2.85}
                    step={0.05}
                    value={initialVel}
                    onChange={(e) => setInitialVel(parseFloat(e.target.value))}
                  />
                </div>
              )}

              {level !== 'beginner' && (
                <>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 10,
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                        力（Force = −dE/dr）も同時学習
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                        ON にすると接線勾配も学習し、圧倒的に少ないDFT点数で高精度化します
                      </div>
                    </div>
                    <button
                      className={`btn-secondary btn-sm ${useForces ? 'active-pill' : ''}`}
                      onClick={() => setUseForces((v) => !v)}
                    >
                      {useForces ? 'E + Force' : 'E のみ'}
                    </button>
                  </div>

                  <div className="control-group">
                    <div className="control-label">
                      <span>カーネル相関長 ℓ（滑らかさハイパーパラメータ）</span>
                      <span className="control-value">{lengthScale.toFixed(2)} Å</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={1.4}
                      step={0.05}
                      value={lengthScale}
                      onChange={(e) => setLengthScale(parseFloat(e.target.value))}
                    />
                  </div>
                </>
              )}

              {level === 'advanced' && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--violet-bg)',
                    border: '1px solid var(--border-strong)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                    発展設定：GP 事前分散・DFT 収束ノイズ正則化
                  </span>

                  <div className="control-group">
                    <div className="control-label">
                      <span>事前カーネル分散 σ_f²（外挿不確実性スケール）</span>
                      <span className="control-value">{priorVariance.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={1.0}
                      max={12.0}
                      step={0.5}
                      value={priorVariance}
                      onChange={(e) => setPriorVariance(parseFloat(e.target.value))}
                    />
                  </div>

                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>E ノイズ正則化</span>
                        <span className="control-value">{noiseE.toFixed(3)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.0001}
                        max={0.1}
                        step={0.002}
                        value={noiseE}
                        onChange={(e) => setNoiseE(parseFloat(e.target.value))}
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>Force ノイズ正則化</span>
                        <span className="control-value">{noiseF.toFixed(3)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.0005}
                        max={0.2}
                        step={0.005}
                        value={noiseF}
                        onChange={(e) => setNoiseF(parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              )}

              {level === 'beginner' && (
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  ※上のレベルを「基礎」「発展」に切り替えると、力同時学習（E+Force）切替・相関長 ℓ・事前分散 σ_f²・DFT ノイズ正則化が解放されます。
                </div>
              )}

              <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.8rem' }}>
                <strong>試してみよう：</strong> 初期3点のままだと下の MLIP-MD 軌道が外挿崩壊または大きくズレます。
                「アクティブラーニング 1 回実行」を 3〜4 回押すと、不確実性バンドが消え、MD 軌道が真の DFT-MD にぴったり重なって安定化します！
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
