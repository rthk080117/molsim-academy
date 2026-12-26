import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  RotateCcw,
  Eye,
  EyeOff,
  CheckCircle2,
  Table2,
  Hexagon,
} from 'lucide-react';
import { CSVMISandbox } from './CSVMISandbox';
import {
  BOPoint,
  BOAcquisitionType,
  evalBlackBoxYield,
  evaluateBayesianOptimization,
  evaluateBinaryConvexHull,
  evaluatePerovskiteCGCNN,
  PEROVSKITE_A_IONS,
  PEROVSKITE_B_IONS,
  PEROVSKITE_X_IONS,
} from '../simulators/mlEngine';
import { DifficultyLevel } from '../types';

interface MISimulatorProps {
  level: DifficultyLevel;
}

const INITIAL_BO_POINTS: BOPoint[] = [
  { x: 0.14, y: evalBlackBoxYield(0.14) },
  { x: 0.34, y: evalBlackBoxYield(0.34) },
];

const STRATEGY_LABELS: Record<BOAcquisitionType, { label: string; short: string; desc: string }> = {
  ei: {
    label: 'EI（期待改善量・バランス）',
    short: 'EI = E[I(x)]',
    desc: 'Lookman (2019) で BaTiO₃ 探索の全反復に勝利した王道戦略',
  },
  ucb: {
    label: 'UCB（μ + κσ）',
    short: 'UCB = μ + κσ',
    desc: '探索係数 κ で活用と探索のバランスを明示制御',
  },
  exploit: {
    label: '純活用（max μ）',
    short: '純活用 = μ(x)',
    desc: '予測平均最大の近傍だけを深掘り（局所最適に陥りやすい）',
  },
  explore: {
    label: '純探索（max σ）',
    short: '純探索 = σ(x)',
    desc: '不確実性 σ 最大の未知点のみ選ぶ（収束が遅くなりやすい）',
  },
};

export const MISimulator: React.FC<MISimulatorProps> = ({ level }) => {
  const [labTab, setLabTab] = useState<'bo' | 'csv' | 'crystal'>('bo');

  // Bayesian Optimization / Active Learning state
  const [boPoints, setBoPoints] = useState<BOPoint[]>(() => INITIAL_BO_POINTS);
  const [kappa, setKappa] = useState<number>(2.0);
  const [boLengthScale, setBoLengthScale] = useState<number>(0.11);
  const [boNoiseVar, setBoNoiseVar] = useState<number>(1.2);
  const [boAcq, setBoAcq] = useState<BOAcquisitionType>('ei');
  const [revealTruth, setRevealTruth] = useState<boolean>(false);

  // Crystal Hull + CGCNN / SISSO Lab state
  const [hullCutoffMeV, setHullCutoffMeV] = useState<number>(150);
  const [aSymbol, setASymbol] = useState<string>('Pb');
  const [bSymbol, setBSymbol] = useState<string>('Mo');
  const [xSymbol, setXSymbol] = useState<string>('O');

  const boState = useMemo(
    () =>
      evaluateBayesianOptimization(boPoints, kappa, {
        lengthScale: boLengthScale,
        noiseVar: boNoiseVar,
        acquisition: boAcq,
      }),
    [boPoints, kappa, boLengthScale, boNoiseVar, boAcq]
  );

  // Track max E[I] & max σ across iterations to visualize Lookman (2019) Fig. 11c stopping behavior
  const boHistory = useMemo(() => {
    const hist: { step: number; bestY: number; maxEI: number; maxStd: number }[] = [];
    for (let k = 2; k <= boPoints.length; k++) {
      const st = evaluateBayesianOptimization(boPoints.slice(0, k), kappa, {
        lengthScale: boLengthScale,
        noiseVar: boNoiseVar,
        acquisition: boAcq,
      });
      hist.push({ step: k, bestY: st.bestObservedY, maxEI: st.maxEI, maxStd: st.maxStd });
    }
    return hist;
  }, [boPoints, kappa, boLengthScale, boNoiseVar, boAcq]);

  const handleBOStep = () => {
    if (boPoints.length >= 16) return;
    const xNext = Number(boState.nextX.toFixed(3));
    setBoPoints((prev) => [...prev, { x: xNext, y: evalBlackBoxYield(xNext) }]);
  };

  const handleBOReset = () => {
    setBoPoints(INITIAL_BO_POINTS);
  };

  const boSvg = useMemo(() => {
    const W = 560;
    const H = 250;
    const padL = 44;
    const padR = 14;
    const padT = 16;
    const padB = 30;
    const minY = 0;
    const maxY = 125;
    const mx = (x: number) => padL + x * (W - padL - padR);
    const my = (y: number) =>
      padT + ((maxY - Math.max(minY, Math.min(maxY, y))) / (maxY - minY)) * (H - padT - padB);

    const trueP = boState.gridX
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${mx(x).toFixed(1)},${my(boState.trueY[i]).toFixed(1)}`)
      .join(' ');
    const meanP = boState.gridX
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${mx(x).toFixed(1)},${my(boState.meanY[i]).toFixed(1)}`)
      .join(' ');
    const ucbP = boState.gridX
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${mx(x).toFixed(1)},${my(boState.ucbY[i]).toFixed(1)}`)
      .join(' ');
    const upper = boState.gridX.map(
      (x, i) => `${mx(x).toFixed(1)},${my(boState.meanY[i] + 1.96 * boState.stdY[i]).toFixed(1)}`
    );
    const lower = [...boState.gridX]
      .reverse()
      .map((x, revIdx) => {
        const i = boState.gridX.length - 1 - revIdx;
        return `${mx(x).toFixed(1)},${my(boState.meanY[i] - 1.96 * boState.stdY[i]).toFixed(1)}`;
      });
    const bandP = `M${upper.join(' L')} L${lower.join(' L')} Z`;

    return { W, H, padT, padB, mx, my, trueP, meanP, ucbP, bandP };
  }, [boState]);

  const hullResult = useMemo(() => evaluateBinaryConvexHull(hullCutoffMeV), [hullCutoffMeV]);
  const perovskiteEval = useMemo(
    () => evaluatePerovskiteCGCNN(aSymbol, bSymbol, xSymbol),
    [aSymbol, bSymbol, xSymbol]
  );

  const foundGlobal = boState.bestObservedY >= boState.globalMaxY - 3.5;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Sub-mode switcher */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${labTab === 'bo' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('bo')}
          >
            <Sparkles size={15} /> ① 能動学習・ベイズ最適化（4 戦略比較）
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'crystal' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('crystal')}
          >
            <Hexagon size={15} /> ② 凸包安定性 E_hull ＆ CGCNN / SISSO ペロブスカイト探索
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'csv' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('csv')}
          >
            <Table2 size={15} /> ③ ローカル CSV MI 解析（交差検証・SHAP）
          </button>
        </div>
      </div>

      {labTab === 'csv' && <CSVMISandbox level={level} />}

      {labTab === 'bo' && (
        <div className="sim-layout">
          {/* Left: BO Plot + Stopping Criterion History */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '0.94rem' }}>
                未知の材料物性・収率（%）を能動学習で自律探索（Lookman et al., 2019）
              </strong>
              {foundGlobal ? (
                <span className="badge badge-beginner">
                  <CheckCircle2 size={13} /> 真の最適条件を発見！(最高 {boState.bestObservedY.toFixed(1)}%)
                </span>
              ) : (
                <span className="badge badge-amber">
                  探索中 · 実験回数 {boPoints.length} 回 (暫定最高 {boState.bestObservedY.toFixed(1)}%)
                </span>
              )}
            </div>

            <svg viewBox={`0 0 ${boSvg.W} ${boSvg.H}`} style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={boSvg.W} height={boSvg.H} rx={10} fill="#060b16" />
              <path d={boSvg.bandP} fill="rgba(56, 189, 248, 0.22)" />
              {revealTruth && (
                <path d={boSvg.trueP} fill="none" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 3" />
              )}
              <path d={boSvg.meanP} fill="none" stroke="#38bdf8" strokeWidth={2.4} />
              <path d={boSvg.ucbP} fill="none" stroke="#a855f7" strokeWidth={1.8} strokeDasharray="3 3" />
              <line
                x1={boSvg.mx(boState.nextX)}
                y1={boSvg.padT}
                x2={boSvg.mx(boState.nextX)}
                y2={boSvg.H - boSvg.padB}
                stroke="#34d399"
                strokeWidth={1.8}
                strokeDasharray="4 3"
              />
              {boPoints.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={boSvg.mx(pt.x)}
                  cy={boSvg.my(pt.y)}
                  r={5.5}
                  fill={pt.y === boState.bestObservedY ? '#34d399' : '#f59e0b'}
                  stroke="#fff"
                  strokeWidth={1.5}
                />
              ))}
              <text x={8} y={24} fontSize={9.5} fill="#94a3b8">120%</text>
              <text x={8} y={boSvg.my(50) + 3} fontSize={9.5} fill="#94a3b8">50%</text>
              <text x={8} y={boSvg.H - boSvg.padB} fontSize={9.5} fill="#94a3b8">0%</text>
              <text x={boSvg.W / 2} y={boSvg.H - 8} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
                触媒・材料組成パラメータ x (0.0 〜 1.0) · 緑縦線 = 次の推奨実験点
              </text>
            </svg>

            <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', fontSize: '0.75rem' }}>
              <span style={{ color: '#0ea5e9', fontWeight: 700 }}>― GP予測平均 μ(x) ±2σ</span>
              <span style={{ color: '#a855f7', fontWeight: 700 }}>-- 獲得関数 {STRATEGY_LABELS[boAcq].short}</span>
              <span style={{ color: '#f59e0b', fontWeight: 700 }}>● 実験済み点</span>
              <span style={{ color: '#10b981', fontWeight: 700 }}>│ 次の提案点 x={boState.nextX.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="btn-primary btn-sm"
                onClick={handleBOStep}
                disabled={boPoints.length >= 16}
              >
                <Sparkles size={14} /> 能動学習 1 ステップ実行（推奨点を実験）
              </button>
              <button className="btn-secondary btn-sm" onClick={() => setRevealTruth((v) => !v)}>
                {revealTruth ? <EyeOff size={14} /> : <Eye size={14} />}
                {revealTruth ? '真の曲線を隠す' : '答え合わせ（真の曲線を表示）'}
              </button>
              <button className="btn-ghost btn-sm" onClick={handleBOReset}>
                <RotateCcw size={14} /> 初期2点に戻す
              </button>
            </div>

            {/* Lookman (2019) Fig. 11c: max E[I] & max σ convergence monitor */}
            <div style={{ marginTop: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                  停止基準モニタ：max E[I]（紫）＆ 暫定最高値（緑）の推移（Lookman et al., 2019 Fig. 11c）
                </span>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                  現在 max E[I] = {boState.maxEI.toFixed(2)} / max σ = {boState.maxStd.toFixed(1)}
                </span>
              </div>
              <svg viewBox="0 0 560 96" style={{ width: '100%', height: 'auto' }}>
                <rect x={0} y={0} width={560} height={96} rx={8} fill="#0b1220" />
                {(() => {
                  const maxEIScale = Math.max(12, ...boHistory.map((h) => h.maxEI));
                  const sx = (idx: number) =>
                    46 + (boHistory.length <= 1 ? 0 : (idx / (boHistory.length - 1)) * 490);
                  const syBest = (y: number) => 80 - ((Math.max(40, Math.min(100, y)) - 40) / 60) * 62;
                  const syEI = (ei: number) => 80 - (ei / maxEIScale) * 62;
                  const bestPath = boHistory
                    .map((h, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${syBest(h.bestY).toFixed(1)}`)
                    .join(' ');
                  const eiPath = boHistory
                    .map((h, i) => `${i === 0 ? 'M' : 'L'}${sx(i).toFixed(1)},${syEI(h.maxEI).toFixed(1)}`)
                    .join(' ');
                  return (
                    <>
                      <path d={bestPath} fill="none" stroke="#34d399" strokeWidth={2} />
                      <path d={eiPath} fill="none" stroke="#c084fc" strokeWidth={2} strokeDasharray="4 2" />
                      {boHistory.map((h, i) => (
                        <g key={h.step}>
                          <circle cx={sx(i)} cy={syBest(h.bestY)} r={3.2} fill="#34d399" />
                          <circle cx={sx(i)} cy={syEI(h.maxEI)} r={3.2} fill="#c084fc" />
                        </g>
                      ))}
                      <text x={8} y={24} fontSize={9} fill="#34d399">最高値</text>
                      <text x={8} y={76} fontSize={9} fill="#c084fc">max EI</text>
                      <text x={280} y={92} fontSize={8.5} fill="#94a3b8" textAnchor="middle">
                        実験反復数（N = 2 → {boPoints.length}）※max E[I] は非単調に振動し得るため 1 回の低下で早合点停止しないこと
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* Right: 4-Strategy Selector & Controls */}
          <div className="card sim-controls" style={{ padding: '18px 20px' }}>
            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">実験回数</div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  {boPoints.length} 回
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">発見最高収率</div>
                <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                  {boState.bestObservedY.toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">現在 max E[I]</div>
                <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                  {boState.maxEI.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>探索戦略（Lookman et al., 2019 4 戦略比較）</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {(['ei', 'ucb', 'exploit', 'explore'] as BOAcquisitionType[]).map((acq) => (
                  <button
                    key={acq}
                    className={`btn-secondary btn-sm ${boAcq === acq ? 'active-pill' : ''}`}
                    style={{ justifyContent: 'center', fontSize: '0.78rem' }}
                    onClick={() => setBoAcq(acq)}
                  >
                    {STRATEGY_LABELS[acq].label}
                  </button>
                ))}
              </div>
              <div className="text-muted" style={{ fontSize: '0.74rem', marginTop: 4 }}>
                {STRATEGY_LABELS[boAcq].desc}
              </div>
            </div>

            {boAcq === 'ucb' && (
              <div className="control-group">
                <div className="control-label">
                  <span>探索重視度 κ（UCB = μ + κσ）</span>
                  <span className="control-value">κ = {kappa.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={4.0}
                  step={0.1}
                  value={kappa}
                  onChange={(e) => setKappa(parseFloat(e.target.value))}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }} className="text-muted">
                  <span>← 活用重視（近場の山）</span>
                  <span>探索重視（未知領域へ） →</span>
                </div>
              </div>
            )}

            {level !== 'beginner' && (
              <div className="control-group">
                <div className="control-label">
                  <span>GP カーネル相関長 ℓ_BO</span>
                  <span className="control-value">{boLengthScale.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.28}
                  step={0.01}
                  value={boLengthScale}
                  onChange={(e) => setBoLengthScale(parseFloat(e.target.value))}
                />
              </div>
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
                  gap: 8,
                }}
              >
                <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                  発展設定：観測ノイズ分散 σ_n²（ノイズ増大時は KG が有利）
                </span>
                <div className="control-group">
                  <div className="control-label">
                    <span>観測ノイズ分散 σ_n²</span>
                    <span className="control-value">{boNoiseVar.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={25.0}
                    step={0.5}
                    value={boNoiseVar}
                    onChange={(e) => setBoNoiseVar(parseFloat(e.target.value))}
                  />
                </div>
              </div>
            )}

            <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.8rem' }}>
              <strong>体験のコツ（Lookman et al., 2019 の実証再現）：</strong>
              <br />
              初期 2 点は左側の偽のピーク（収率 68%）付近です。
              <br />
              ・<strong>「純活用」</strong>で回すと左の局所最適に閉じ込められ真のピーク（94%）に届きません。
              <br />
              ・<strong>「EI（バランス）」</strong>に切り替えて 4〜6 回ステップ実行すると、右側へ大きくジャンプして真の最適組成を自律発見し、その過程で <strong>max E[I] が一度下がってから跳ね上がる非単調挙動</strong>も観察できます！
            </div>
          </div>
        </div>
      )}

      {labTab === 'crystal' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Part A: Binary Convex Hull (E_hull) Lab */}
          <div className="sim-layout">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: '0.94rem' }}>
                  二元系凸包エネルギー相図 E_hull ＆ 準安定カットオフ探索（Jain 2013 / Schmidt 2019）
                </strong>
                <span className="badge badge-beginner">
                  安定 {hullResult.stableCount} 相 · 準安定 {hullResult.metastableCount} 相 · 不安定 {hullResult.unstableCount} 相
                </span>
              </div>

              <svg viewBox="0 0 560 250" style={{ width: '100%', height: 'auto' }}>
                <rect x={0} y={0} width={560} height={250} rx={10} fill="#060b16" />
                {(() => {
                  const padL = 56;
                  const padR = 22;
                  const padT = 18;
                  const padB = 34;
                  const mx = (x: number) => padL + x * (560 - padL - padR);
                  const my = (e: number) => padT + ((50 - e) / 760) * (250 - padT - padB);

                  const hullLine = hullResult.hullVertices
                    .map((v, i) => `${i === 0 ? 'M' : 'L'}${mx(v.xB).toFixed(1)},${my(v.eFormMeV).toFixed(1)}`)
                    .join(' ');
                  const cutoffBandTop = hullResult.hullVertices
                    .map((v) => `${mx(v.xB).toFixed(1)},${my(v.eFormMeV + hullCutoffMeV).toFixed(1)}`)
                    .join(' L');
                  const cutoffBandBot = [...hullResult.hullVertices]
                    .reverse()
                    .map((v) => `${mx(v.xB).toFixed(1)},${my(v.eFormMeV).toFixed(1)}`)
                    .join(' L');
                  const bandPath = `M${cutoffBandTop} L${cutoffBandBot} Z`;

                  return (
                    <>
                      {/* Zero reference line */}
                      <line x1={padL} y1={my(0)} x2={560 - padR} y2={my(0)} stroke="#334155" strokeDasharray="4 3" />
                      {/* Metastable window band */}
                      <path d={bandPath} fill="rgba(245, 158, 11, 0.16)" />
                      {/* Convex hull */}
                      <path d={hullLine} fill="none" stroke="#34d399" strokeWidth={2.5} />
                      {/* Phases */}
                      {hullResult.phases.map((p) => {
                        const color =
                          p.status === 'stable'
                            ? '#34d399'
                            : p.status === 'metastable'
                            ? '#f59e0b'
                            : '#f43f5e';
                        return (
                          <g key={p.id}>
                            <circle cx={mx(p.xB)} cy={my(p.eFormMeV)} r={5.5} fill={color} stroke="#fff" strokeWidth={1.3} />
                            <text
                              x={mx(p.xB)}
                              y={my(p.eFormMeV) - 9}
                              fontSize={8.5}
                              fill="#e2e8f0"
                              textAnchor="middle"
                            >
                              {p.formula.split(' ')[0]}
                              {!p.onHull ? ` (+${p.eHullMeV})` : ''}
                            </text>
                          </g>
                        );
                      })}
                      <text x={8} y={my(0) + 3} fontSize={9} fill="#94a3b8">0</text>
                      <text x={8} y={my(-300) + 3} fontSize={9} fill="#94a3b8">-300</text>
                      <text x={8} y={my(-600) + 3} fontSize={9} fill="#94a3b8">-600</text>
                      <text x={14} y={135} fontSize={9} fill="#94a3b8" transform="rotate(-90 14 135)" textAnchor="middle">
                        形成エネルギー (meV/atom)
                      </text>
                      <text x={285} y={242} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
                        組成比 x_B（A₁₋ₓ Bₓ : 0.0 → 1.0）· 橙帯 = 準安定許容幅 E_hull ≤ {hullCutoffMeV} meV/atom
                      </text>
                    </>
                  );
                })()}
              </svg>

              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.75rem' }}>
                <span style={{ color: '#10b981', fontWeight: 700 }}>● 凸包上（E_hull = 0：0 K 安定基底状態）</span>
                <span style={{ color: '#f59e0b', fontWeight: 700 }}>● 準安定候補（合成可能域）</span>
                <span style={{ color: '#f43f5e', fontWeight: 700 }}>● 不安定相（分解リスク大）</span>
              </div>
            </div>

            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="control-group">
                <div className="control-label">
                  <span>準安定カットオフ閾値 E_hull</span>
                  <span className="control-value">{hullCutoffMeV} meV/atom</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={250}
                  step={10}
                  value={hullCutoffMeV}
                  onChange={(e) => setHullCutoffMeV(parseInt(e.target.value, 10))}
                />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  <button className="btn-secondary btn-sm" onClick={() => setHullCutoffMeV(50)}>
                    厳格基準 (50 meV)
                  </button>
                  <button className="btn-secondary btn-sm" onClick={() => setHullCutoffMeV(150)}>
                    Schmidt (2019) 95% ICSD (150 meV)
                  </button>
                  <button className="btn-secondary btn-sm" onClick={() => setHullCutoffMeV(200)}>
                    Xie (2018) 酸化物/窒化物 (200 meV)
                  </button>
                </div>
              </div>

              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.81rem' }}>
                <strong>なぜ E_hull = 0 だけを見てはいけないのか？</strong>
                <br />
                DFT の凸包は「0 K かつ既知相だけ」に基づく近似です。Schmidt et al. (2019, Fig. 13) は実在する ICSD ペロブスカイトの 95% を取り込むには <strong>150 meV/atom</strong> が必要と報告し、Xie & Grossman (2018) も実合成済みの PbMoO₃（0.18 eV/atom）を例に <strong>200 meV/atom</strong> までの準安定相スクリーニングを推奨しています。
              </div>
            </div>
          </div>

          {/* Part B: CGCNN Perovskite Site Energy + SISSO τ vs Goldschmidt t */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '0.96rem' }}>
                ペロブスカイト ABX₃ 探索ラボ：CGCNN サイトエネルギー分解（Xie 2018）＆ SISSO 許容因子 τ（Schmidt 2019）
              </strong>
              <span
                className={`badge ${
                  perovskiteEval.verdictTone === 'emerald'
                    ? 'badge-beginner'
                    : perovskiteEval.verdictTone === 'amber'
                    ? 'badge-amber'
                    : 'badge-advanced'
                }`}
              >
                {perovskiteEval.formula}：{perovskiteEval.verdictLabel}
              </span>
            </div>

            <div className="grid-3" style={{ gap: 12 }}>
              <div className="control-group">
                <div className="control-label">
                  <span>A サイト（12 配位）</span>
                  <span className="control-value">r_A = {perovskiteEval.aIon.radiusA} Å</span>
                </div>
                <select
                  value={aSymbol}
                  onChange={(e) => setASymbol(e.target.value)}
                  style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
                >
                  {PEROVSKITE_A_IONS.map((o) => (
                    <option key={o.symbol} value={o.symbol}>{o.label}</option>
                  ))}
                </select>
                <div className="text-muted" style={{ fontSize: '0.73rem' }}>{perovskiteEval.aIon.familyNote}</div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>B サイト（6 配位八面体）</span>
                  <span className="control-value">r_B = {perovskiteEval.bIon.radiusA} Å</span>
                </div>
                <select
                  value={bSymbol}
                  onChange={(e) => setBSymbol(e.target.value)}
                  style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
                >
                  {PEROVSKITE_B_IONS.map((o) => (
                    <option key={o.symbol} value={o.symbol}>{o.label}</option>
                  ))}
                </select>
                <div className="text-muted" style={{ fontSize: '0.73rem' }}>{perovskiteEval.bIon.familyNote}</div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>X アニオン</span>
                  <span className="control-value">r_X = {perovskiteEval.xIon.radiusA} Å</span>
                </div>
                <select
                  value={xSymbol}
                  onChange={(e) => setXSymbol(e.target.value)}
                  style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
                >
                  {PEROVSKITE_X_IONS.map((o) => (
                    <option key={o.symbol} value={o.symbol}>{o.label}</option>
                  ))}
                </select>
                <div className="text-muted" style={{ fontSize: '0.73rem' }}>{perovskiteEval.xIon.familyNote}</div>
              </div>
            </div>

            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setASymbol('Ba'); setBSymbol('Ti'); setXSymbol('O'); }}>
                BaTiO₃（王道圧電体）
              </button>
              <button className="btn-secondary btn-sm" onClick={() => { setASymbol('Pb'); setBSymbol('Mo'); setXSymbol('O'); }}>
                PbMoO₃（CGCNN 14族A＋6族B 準安定合成）
              </button>
              <button className="btn-secondary btn-sm" onClick={() => { setASymbol('Be'); setBSymbol('Ti'); setXSymbol('O'); }}>
                BeTiO₃（極小Aサイト崩壊例）
              </button>
              <button className="btn-secondary btn-sm" onClick={() => { setASymbol('Sr'); setBSymbol('Cs'); setXSymbol('O'); }}>
                SrCsO₃（巨大Bサイト崩壊例）
              </button>
            </div>

            <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
              <div className="metric-box">
                <div className="metric-box-label">古典 Goldschmidt 因子 t</div>
                <div className="metric-box-val" style={{ color: perovskiteEval.goldschmidtPredictsPerovskite ? 'var(--emerald)' : 'var(--rose)' }}>
                  {perovskiteEval.goldschmidtT.toFixed(3)}
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {perovskiteEval.goldschmidtPredictsPerovskite ? '範囲内 (0.82–1.07)' : '範囲外'}（精度 74%）
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">SISSO 新許容因子 τ</div>
                <div className="metric-box-val" style={{ color: perovskiteEval.sissoPredictsPerovskite ? 'var(--emerald)' : 'var(--rose)' }}>
                  {perovskiteEval.sissoTau !== null ? perovskiteEval.sissoTau.toFixed(2) : 'N/A (r_A ≤ r_B)'}
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {perovskiteEval.sissoPredictsPerovskite ? 'τ < 4.18：ペロブスカイト予測' : '非ペロブスカイト予測'}（精度 &gt;90%）
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">CGCNN サイト寄与 (A / B)</div>
                <div className="metric-box-val" style={{ color: 'var(--violet)', fontSize: '0.98rem' }}>
                  {perovskiteEval.aIon.siteEnergyEV >= 0 ? '+' : ''}{perovskiteEval.aIon.siteEnergyEV.toFixed(2)} /{' '}
                  {perovskiteEval.bIon.siteEnergyEV >= 0 ? '+' : ''}{perovskiteEval.bIon.siteEnergyEV.toFixed(2)} eV
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  線形プーリング局所寄与（負ほど安定）
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">推定 E_hull（模式値）</div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  {perovskiteEval.cgcnnPredEHullEV.toFixed(3)} eV/atom
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  準安定基準 0.200 eV/atom 以下で候補
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
