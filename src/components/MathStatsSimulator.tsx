import React, { useMemo, useState } from 'react';
import { Compass, BarChart3, Waves, RotateCcw, PlusCircle, MinusCircle, Target } from 'lucide-react';
import {
  BaseDistType,
  OptAlgoId,
  OptLandscapeType,
  analyzeSymmetricMatrix2x2,
  computeBayesianBeta,
  computeBoltzmannLevels,
  computeSignalFFT,
  runAutocorrBlockAnalysis,
  runCLTSimulation,
  runGradientDescent2D,
  runOptimizationBenchmark2D,
} from '../simulators/mathStatsEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface MathStatsSimulatorProps {
  level: DifficultyLevel;
}

export const MathStatsSimulator: React.FC<MathStatsSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [subTab, setSubTab] = useState<'calc-linalg' | 'opt' | 'prob-bayes' | 'ts-fft'>('calc-linalg');

  // --- Lab 4: Simulation Optimization Benchmark (SD / Momentum / Adam / BFGS / SA) ---
  const [optLandscape, setOptLandscape] = useState<OptLandscapeType>('rosenbrock');
  const [optLr, setOptLr] = useState<number>(0.045);
  const [optSteps, setOptSteps] = useState<number>(45);
  const [enabledOpts, setEnabledOpts] = useState<Record<OptAlgoId, boolean>>({
    sd: true,
    momentum: true,
    adam: true,
    bfgs: true,
    sa: true,
  });

  // --- Lab 1A: 2D Gradient Descent ---
  const [gdStart, setGdStart] = useState<{ x: number; y: number }>({ x: -2.4, y: 1.5 });
  const [gdLr, setGdLr] = useState<number>(0.22);
  const [gdValley, setGdValley] = useState<number>(5.0);

  // --- Lab 1B: 2x2 Symmetric Matrix Eigendecomposition ---
  const [matA, setMatA] = useState<number>(1.8);
  const [matB, setMatB] = useState<number>(0.75);
  const [matD, setMatD] = useState<number>(1.1);

  // --- Lab 2A: Boltzmann & CLT ---
  const [boltzT, setBoltzT] = useState<number>(1.4);
  const [cltDist, setCltDist] = useState<BaseDistType>('exponential');
  const [cltN, setCltN] = useState<number>(6);

  // --- Lab 2B: Bayesian Beta Updating ---
  const [priorAlpha, setPriorAlpha] = useState<number>(2);
  const [priorBeta, setPriorBeta] = useState<number>(2);
  const [obsSuccess, setObsSuccess] = useState<number>(7);
  const [obsFail, setObsFail] = useState<number>(2);

  // --- Lab 3A: Autocorrelation & Block Averaging ---
  const [arPhi, setArPhi] = useState<number>(0.85);

  // --- Lab 3B: Fourier Transform ---
  const [fftA1, setFftA1] = useState<number>(1.0);
  const [fftF1, setFftF1] = useState<number>(4);
  const [fftA2, setFftA2] = useState<number>(0.65);
  const [fftF2, setFftF2] = useState<number>(11);
  const [fftNoise, setFftNoise] = useState<number>(0.2);

  const gdRes = useMemo(
    () => runGradientDescent2D(gdStart.x, gdStart.y, gdLr, gdValley, 30),
    [gdStart, gdLr, gdValley]
  );

  const eigRes = useMemo(() => analyzeSymmetricMatrix2x2(matA, matB, matD), [matA, matB, matD]);
  const boltzRes = useMemo(() => computeBoltzmannLevels(boltzT), [boltzT]);
  const cltRes = useMemo(() => runCLTSimulation(cltDist, cltN), [cltDist, cltN]);
  const bayesRes = useMemo(
    () => computeBayesianBeta(priorAlpha, priorBeta, obsSuccess, obsFail),
    [priorAlpha, priorBeta, obsSuccess, obsFail]
  );
  const acfRes = useMemo(() => runAutocorrBlockAnalysis(arPhi), [arPhi]);
  const fftRes = useMemo(
    () => computeSignalFFT(fftA1, fftF1, fftA2, fftF2, fftNoise),
    [fftA1, fftF1, fftA2, fftF2, fftNoise]
  );
  const optRes = useMemo(
    () => runOptimizationBenchmark2D(optLandscape, optSteps, optLr),
    [optLandscape, optSteps, optLr]
  );

  // Coordinate helpers for Lab 1A (GD 2D)
  const GDW = 360;
  const GDH = 250;
  const gdMapX = (x: number) => GDW / 2 + (x / 3.2) * (GDW * 0.44);
  const gdMapY = (y: number) => GDH / 2 - (y / 2.4) * (GDH * 0.42);

  const handleGdSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * GDW;
    const sy = ((e.clientY - rect.top) / rect.height) * GDH;
    const x = Math.max(-2.8, Math.min(2.8, ((sx - GDW / 2) / (GDW * 0.44)) * 3.2));
    const y = Math.max(-2.1, Math.min(2.1, ((GDH / 2 - sy) / (GDH * 0.42)) * 2.4));
    setGdStart({ x, y });
  };

  // Coordinate helpers for Lab 1B (Eigen 2x2)
  const EW = 320;
  const EH = 250;
  const eScale = 44;
  const eX = (v: number) => EW / 2 + v * eScale;
  const eY = (v: number) => EH / 2 - v * eScale;

  // Bayes SVG
  const BW = 380;
  const BH = 175;
  const bMaxY = Math.max(2.2, ...bayesRes.curve.map((c) => Math.max(c.prior, c.posterior))) * 1.12;
  const bX = (th: number) => 34 + th * (BW - 48);
  const bY = (v: number) => 14 + (1 - Math.min(bMaxY, v) / bMaxY) * (BH - 40);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Sub-tab bar */}
      <div className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${subTab === 'calc-linalg' ? 'active-pill' : ''}`}
            onClick={() => setSubTab('calc-linalg')}
          >
            <Compass size={14} /> {t('① 微分・勾配降下 ＆ 行列固有値', '① Gradient Descent & Eigenvalues')}
          </button>
          <button
            className={`btn-secondary btn-sm ${subTab === 'opt' ? 'active-pill' : ''}`}
            onClick={() => setSubTab('opt')}
          >
            <Target size={14} /> {t('② 最適化手法比較（BFGS / Adam / FIRE / SA）', '② Optimization Race (BFGS / Adam / Momentum / SA)')}
          </button>
          <button
            className={`btn-secondary btn-sm ${subTab === 'prob-bayes' ? 'active-pill' : ''}`}
            onClick={() => setSubTab('prob-bayes')}
          >
            <BarChart3 size={14} /> {t('③ ボルツマン・中心極限定理・ベイズ更新', '③ Boltzmann, CLT & Bayesian Update')}
          </button>
          <button
            className={`btn-secondary btn-sm ${subTab === 'ts-fft' ? 'active-pill' : ''}`}
            onClick={() => setSubTab('ts-fft')}
          >
            <Waves size={14} /> {t('④ 自己相関・ブロック平均 ＆ FFT', '④ Autocorrelation, Block Avg & FFT')}
          </button>
        </div>
        <span className="text-muted" style={{ fontSize: '0.76rem' }}>
          {t('MD / DFT / MC / FEM / ML を支える基礎数理を対話実験', 'Interactive math foundations behind MD / DFT / MC / FEM / ML')}
        </span>
      </div>

      {/* ================= SUBTAB 1: CALCULUS & LINEAR ALGEBRA ================= */}
      {subTab === 'calc-linalg' && (
        <div className="grid-2" style={{ gap: 14 }}>
          {/* Panel 1A: 2D Gradient Descent */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.92rem' }}>{t('① 勾配 −∇f と最適化（MD 構造最適化・ML 学習の原理）', '① Gradient −∇f & Descent (MD Relaxation & ML Training)')}</strong>
              <span className={`badge ${gdRes.diverged ? 'badge-rose' : gdRes.converged ? 'badge-beginner' : 'badge-amber'}`}>
                {gdRes.diverged ? t('発散！η過大', 'Diverged! η too large') : gdRes.converged ? t('谷底へ収束', 'Converged') : t('ジグザグ減速中', 'Zigzagging')}
              </span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.79rem', margin: 0 }}>
              {t(
                '等高線マップをクリックして開始点を配置。細長い谷（条件数が大きい）ほど学習率 η の調整がシビアになり、大きすぎると谷の壁で跳ね返って発散します。',
                'Click anywhere on the contour map to place the starting point. Narrower valleys (higher condition number κ) tighten the stability limit on learning rate η.'
              )}
            </p>

            <svg
              viewBox={`0 0 ${GDW} ${GDH}`}
              onClick={handleGdSvgClick}
              style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 10, cursor: 'crosshair' }}
            >
              {/* Contour ellipses for f(x,y) = 0.5*(x^2 + valleyRatio*y^2) = c */}
              {[0.3, 0.9, 2.0, 3.8, 6.4].map((c) => {
                const rx = (Math.sqrt(2 * c) / 3.2) * (GDW * 0.44);
                const ry = (Math.sqrt((2 * c) / gdValley) / 2.4) * (GDH * 0.42);
                return (
                  <ellipse
                    key={c}
                    cx={GDW / 2}
                    cy={GDH / 2}
                    rx={rx}
                    ry={ry}
                    fill="none"
                    stroke="#334155"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                  />
                );
              })}
              {/* Minimum target */}
              <circle cx={GDW / 2} cy={GDH / 2} r={4.5} fill="#10b981" />
              {/* GD trajectory */}
              <path
                d={gdRes.path
                  .map((p, i) => `${i === 0 ? 'M' : 'L'}${gdMapX(p.x).toFixed(1)},${gdMapY(p.y).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke={gdRes.diverged ? '#fb7185' : '#38bdf8'}
                strokeWidth={2.2}
              />
              {gdRes.path.slice(0, 18).map((p, idx) => (
                <circle
                  key={idx}
                  cx={gdMapX(p.x)}
                  cy={gdMapY(p.y)}
                  r={idx === 0 ? 5.5 : 2.8}
                  fill={idx === 0 ? '#f59e0b' : '#bae6fd'}
                  stroke="#0f172a"
                  strokeWidth={0.8}
                />
              ))}
              <text x={GDW / 2} y={GDH - 7} fontSize={9.2} fill="#94a3b8" textAnchor="middle">
                {t('クリックで初期点変更 ／ 橙＝開始点 ／ 緑＝最小値 (0, 0)', 'Click to move start / Orange = Start / Green = Minimum (0, 0)')}
              </text>
            </svg>

            <div className="control-group">
              <div className="control-label">
                <span>{t(`学習率 / ステップ幅 η（最適目安 ≈ ${gdRes.optimalLrHint.toFixed(2)}）`, `Learning Rate / Step Size η (Optimal ≈ ${gdRes.optimalLrHint.toFixed(2)})`)}</span>
                <span className="control-value">η = {gdLr.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.65}
                step={0.02}
                value={gdLr}
                onChange={(e) => setGdLr(parseFloat(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>{t('谷の細長さ（ヘッセ行列の条件数 κ）', 'Valley Anisotropy (Hessian Condition Number κ)')}</span>
                <span className="control-value">κ = {gdValley.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={10.0}
                step={0.5}
                value={gdValley}
                onChange={(e) => setGdValley(parseFloat(e.target.value))}
              />
            </div>

            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setGdValley(1.0); setGdLr(0.5); }}>
                {t('丸いすり鉢（一発収束）', 'Circular Bowl (Fast)')}
              </button>
              <button className="btn-secondary btn-sm" onClick={() => { setGdValley(7.0); setGdLr(0.24); }}>
                {t('細い谷（ジグザグ）', 'Narrow Valley (Zigzag)')}
              </button>
              <button className="btn-secondary btn-sm" onClick={() => { setGdValley(7.0); setGdLr(0.34); }}>
                {t('η過大（発散）', 'Overshoot (Diverge)')}
              </button>
            </div>
          </div>

          {/* Panel 1B: 2x2 Matrix Eigendecomposition */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.92rem' }}>{t('② 2×2 対称行列の変換 ＆ 固有値・固有ベクトル', '② 2×2 Symmetric Matrix Transformation & Eigenpairs')}</strong>
              <span className="badge badge-intermediate">{t('DFT / PCA / FEM 剛性行列', 'DFT / PCA / FEM Stiffness')}</span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.79rem', margin: 0 }}>
              {t('単位円（灰色点線）を行列 ', 'Unit circle (gray dashed) mapped by ')}
              <span className="mono">A = [[a, b], [b, d]]</span>
              {t(' で写像した楕円。変換後も向きが変わらず λ 倍に伸び縮みする特別な軸が', ' into an ellipse. Directions stretched purely by λ without rotation are the ')}
              <strong>{t('固有ベクトル v₁, v₂', 'eigenvectors v₁, v₂')}</strong>
              {t('です。', '.')}
            </p>

            <svg viewBox={`0 0 ${EW} ${EH}`} style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 10 }}>
              <line x1={12} y1={EH / 2} x2={EW - 12} y2={EH / 2} stroke="#1e293b" />
              <line x1={EW / 2} y1={12} x2={EW / 2} y2={EH - 12} stroke="#1e293b" />
              {/* Unit circle */}
              <circle cx={EW / 2} cy={EH / 2} r={eScale} fill="none" stroke="#64748b" strokeDasharray="4 3" strokeWidth={1.3} />
              {/* Transformed ellipse */}
              <path
                d={eigRes.ellipsePts
                  .map((pt, i) => `${i === 0 ? 'M' : 'L'}${eX(pt[0]).toFixed(1)},${eY(pt[1]).toFixed(1)}`)
                  .join(' ')}
                fill="rgba(56, 189, 248, 0.16)"
                stroke="#38bdf8"
                strokeWidth={2.2}
              />
              {/* Eigenvector 1 (green) */}
              <line
                x1={eX(0)}
                y1={eY(0)}
                x2={eX(eigRes.v1[0] * eigRes.lambda1)}
                y2={eY(eigRes.v1[1] * eigRes.lambda1)}
                stroke="#34d399"
                strokeWidth={2.8}
              />
              <circle cx={eX(eigRes.v1[0] * eigRes.lambda1)} cy={eY(eigRes.v1[1] * eigRes.lambda1)} r={4} fill="#34d399" />
              {/* Eigenvector 2 (violet) */}
              <line
                x1={eX(0)}
                y1={eY(0)}
                x2={eX(eigRes.v2[0] * eigRes.lambda2)}
                y2={eY(eigRes.v2[1] * eigRes.lambda2)}
                stroke="#c084fc"
                strokeWidth={2.6}
              />
              <circle cx={eX(eigRes.v2[0] * eigRes.lambda2)} cy={eY(eigRes.v2[1] * eigRes.lambda2)} r={4} fill="#c084fc" />
              <text x={EW / 2} y={EH - 7} fontSize={9.2} fill="#94a3b8" textAnchor="middle">
                {t('緑：主固有ベクトル λ₁v₁ ／ 紫：直交固有ベクトル λ₂v₂', 'Green: Principal λ₁v₁ / Purple: Orthogonal λ₂v₂')}
              </text>
            </svg>

            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('固有値 λ₁ / λ₂', 'Eigenvalues λ₁ / λ₂')}</div>
                <div className="metric-box-val mono" style={{ fontSize: '0.92rem', color: 'var(--emerald)' }}>
                  {eigRes.lambda1.toFixed(2)} / {eigRes.lambda2.toFixed(2)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('行列式 det(A)', 'Determinant det(A)')}</div>
                <div className="metric-box-val mono" style={{ fontSize: '0.92rem', color: 'var(--accent)' }}>
                  {eigRes.det.toFixed(2)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('条件数 κ(A)', 'Condition Number κ(A)')}</div>
                <div
                  className="metric-box-val mono"
                  style={{ fontSize: '0.92rem', color: eigRes.conditionNumber > 8 ? 'var(--rose)' : 'var(--violet)' }}
                >
                  {Number.isFinite(eigRes.conditionNumber) ? eigRes.conditionNumber.toFixed(1) : '∞'}
                </div>
              </div>
            </div>

            <div className="grid-3" style={{ gap: 8 }}>
              <div className="control-group">
                <div className="control-label"><span>a</span><span className="control-value">{matA.toFixed(2)}</span></div>
                <input type="range" min={0.3} max={2.4} step={0.1} value={matA} onChange={(e) => setMatA(parseFloat(e.target.value))} />
              </div>
              <div className="control-group">
                <div className="control-label"><span>{t('b (非対角)', 'b (off-diag)')}</span><span className="control-value">{matB.toFixed(2)}</span></div>
                <input type="range" min={-1.4} max={1.4} step={0.05} value={matB} onChange={(e) => setMatB(parseFloat(e.target.value))} />
              </div>
              <div className="control-group">
                <div className="control-label"><span>d</span><span className="control-value">{matD.toFixed(2)}</span></div>
                <input type="range" min={0.3} max={2.4} step={0.1} value={matD} onChange={(e) => setMatD(parseFloat(e.target.value))} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUBTAB 2: PROBABILITY, CLT & BAYES ================= */}
      {subTab === 'prob-bayes' && (
        <div className="grid-2" style={{ gap: 14 }}>
          {/* Panel 2A: Boltzmann + Central Limit Theorem */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <strong style={{ fontSize: '0.92rem' }}>{t('① ボルツマン分布（統計力学）＆ 中心極限定理（CLT）', '① Boltzmann Distribution (Stat. Mech.) & Central Limit Theorem')}</strong>

            {/* Boltzmann mini bar chart */}
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: 6 }}>
                <strong>{t('温度 k_B T と状態占有確率 p_i ∝ exp(−E_i / k_B T)', 'Temperature k_B T vs State Probability p_i ∝ exp(−E_i / k_B T)')}</strong>
                <span className="mono text-accent">⟨E⟩={boltzRes.meanEnergy.toFixed(2)} · S={boltzRes.entropy.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 74, padding: '4px 6px', background: '#0b1222', borderRadius: 8 }}>
                {boltzRes.probs.map((p, idx) => (
                  <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                    <span style={{ fontSize: '0.65rem', color: '#bae6fd' }}>{(p * 100).toFixed(0)}%</span>
                    <div
                      style={{
                        width: '100%',
                        height: `${Math.max(4, p * 54)}px`,
                        background: 'linear-gradient(180deg, #38bdf8, #0284c7)',
                        borderRadius: 3,
                      }}
                    />
                    <span style={{ fontSize: '0.64rem', color: '#94a3b8' }}>E{idx}</span>
                  </div>
                ))}
              </div>
              <div className="control-group" style={{ marginTop: 8 }}>
                <div className="control-label">
                  <span>{t('熱エネルギー k_B T（低温＝基底集中 ／ 高温＝均等・高エントロピー）', 'Thermal Energy k_B T (Low = Ground State / High = Uniform & High Entropy)')}</span>
                  <span className="control-value">{boltzT.toFixed(2)}</span>
                </div>
                <input type="range" min={0.2} max={5.0} step={0.1} value={boltzT} onChange={(e) => setBoltzT(parseFloat(e.target.value))} />
              </div>
            </div>

            {/* CLT histogram */}
            <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                <strong style={{ fontSize: '0.8rem' }}>{t('中心極限定理（n 個平均のヒストグラム → 正規分布）', 'Central Limit Theorem (Mean of n Samples → Gaussian)')}</strong>
                <div className="preset-row">
                  {(
                    [
                      ['uniform', t('一様分布', 'Uniform')],
                      ['exponential', t('指数分布 (歪み)', 'Exponential (Skewed)')],
                      ['bimodal', t('二峰分布', 'Bimodal')],
                    ] as [BaseDistType, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      className={`btn-secondary btn-sm ${cltDist === id ? 'active-pill' : ''}`}
                      style={{ padding: '2px 7px', fontSize: '0.7rem' }}
                      onClick={() => setCltDist(id)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <svg viewBox="0 0 360 120" style={{ width: '100%', height: 'auto', background: '#0b1222', borderRadius: 8 }}>
                {(() => {
                  const maxD = Math.max(1.2, ...cltRes.bins.map((b) => Math.max(b.density, b.gaussianRef))) * 1.12;
                  const bw = 320 / cltRes.bins.length;
                  const gPath = cltRes.bins
                    .map((b, i) => {
                      const cx = 20 + (i + 0.5) * bw;
                      const cy = 102 - (b.gaussianRef / maxD) * 86;
                      return `${i === 0 ? 'M' : 'L'}${cx.toFixed(1)},${cy.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <>
                      {cltRes.bins.map((b, i) => {
                        const h = (b.density / maxD) * 86;
                        return (
                          <rect
                            key={i}
                            x={20 + i * bw + 1}
                            y={102 - h}
                            width={Math.max(2, bw - 2)}
                            height={h}
                            fill="rgba(52, 211, 153, 0.55)"
                            rx={2}
                          />
                        );
                      })}
                      <path d={gPath} fill="none" stroke="#f59e0b" strokeWidth={2} />
                      <text x={180} y={115} fontSize={8.8} fill="#94a3b8" textAnchor="middle">
                        {t(
                          `標本平均の標準誤差 SE = ${cltRes.sampleStd.toFixed(3)}（理論 σ/√n ≈ ${cltRes.theoryStd.toFixed(3)}）`,
                          `Sample Mean SE = ${cltRes.sampleStd.toFixed(3)} (Theory σ/√n ≈ ${cltRes.theoryStd.toFixed(3)})`
                        )}
                      </text>
                    </>
                  );
                })()}
              </svg>

              <div className="control-group" style={{ marginTop: 8 }}>
                <div className="control-label">
                  <span>{t('平均する標本数 n（1→2→10 で釣鐘型＆細くなる）', 'Sample Size n Averaged (Bell-Shaped & Narrower as n Grows)')}</span>
                  <span className="control-value">n = {cltN}</span>
                </div>
                <input type="range" min={1} max={25} step={1} value={cltN} onChange={(e) => setCltN(parseInt(e.target.value, 10))} />
              </div>
            </div>
          </div>

          {/* Panel 2B: Bayesian Updating */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.92rem' }}>{t('② ベイズ更新（事前分布 → 観測 → 事後分布）', '② Bayesian Updating (Prior → Observations → Posterior)')}</strong>
              <span className="badge badge-advanced">{t('ベイズ最適化・GP・B-PINNs の土台', 'Foundation of BO, GP & B-PINNs')}</span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.79rem', margin: 0 }}>
              {t(
                '新規触媒の「活性成功率 θ」を推定する実験。実験データを 1 点ずつ追加するたびに、事前分布（灰破線）が鋭い事後分布（紫曲線）へ更新され、95% 信用区間が狭まります。',
                'Estimating catalyst success probability θ: each new experiment sharpens the posterior (purple) from the prior (gray dashed) and narrows the 95% credible interval.'
              )}
            </p>

            <svg viewBox={`0 0 ${BW} ${BH}`} style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 10 }}>
              {/* 95% credible interval band */}
              <rect
                x={bX(bayesRes.ciLow)}
                y={14}
                width={Math.max(2, bX(bayesRes.ciHigh) - bX(bayesRes.ciLow))}
                height={BH - 40}
                fill="rgba(168, 85, 247, 0.16)"
              />
              {/* Prior curve */}
              <path
                d={bayesRes.curve.map((c, i) => `${i === 0 ? 'M' : 'L'}${bX(c.theta).toFixed(1)},${bY(c.prior).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#64748b"
                strokeWidth={1.6}
                strokeDasharray="4 3"
              />
              {/* Posterior curve */}
              <path
                d={bayesRes.curve.map((c, i) => `${i === 0 ? 'M' : 'L'}${bX(c.theta).toFixed(1)},${bY(c.posterior).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#c084fc"
                strokeWidth={2.6}
              />
              <line x1={bX(bayesRes.postMean)} y1={14} x2={bX(bayesRes.postMean)} y2={BH - 26} stroke="#34d399" strokeDasharray="3 3" />
              <text x={bX(0)} y={BH - 8} fontSize={8.8} fill="#94a3b8">0.0</text>
              <text x={bX(0.5)} y={BH - 8} fontSize={8.8} fill="#94a3b8" textAnchor="middle">{t('未知確率 θ (0 〜 1)', 'Unknown Probability θ (0 – 1)')}</text>
              <text x={bX(1)} y={BH - 8} fontSize={8.8} fill="#94a3b8" textAnchor="end">1.0</text>
            </svg>

            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('事後平均 E[θ|D]', 'Posterior Mean E[θ|D]')}</div>
                <div className="metric-box-val mono" style={{ color: 'var(--emerald)' }}>
                  {(bayesRes.postMean * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('MAP 推定値', 'MAP Estimate')}</div>
                <div className="metric-box-val mono" style={{ color: 'var(--violet)' }}>
                  {(bayesRes.postMap * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('95% 信用区間幅', '95% Credible Half-Width')}</div>
                <div className="metric-box-val mono" style={{ color: 'var(--accent)' }}>
                  ±{(1.96 * bayesRes.postStd * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="preset-row">
              <button className="btn-primary btn-sm" onClick={() => setObsSuccess((v) => Math.min(40, v + 1))}>
                <PlusCircle size={14} /> {t(`活性 (成功) +1 （現在 ${obsSuccess}）`, `Active (Success) +1 (Now ${obsSuccess})`)}
              </button>
              <button className="btn-secondary btn-sm" onClick={() => setObsFail((v) => Math.min(40, v + 1))}>
                <MinusCircle size={14} /> {t(`不活性 (失敗) +1 （現在 ${obsFail}）`, `Inactive (Fail) +1 (Now ${obsFail})`)}
              </button>
              <button className="btn-ghost btn-sm" onClick={() => { setObsSuccess(0); setObsFail(0); }}>
                <RotateCcw size={13} /> {t('観測リセット', 'Reset Obs.')}
              </button>
            </div>

            {level !== 'beginner' && (
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="control-group">
                  <div className="control-label"><span>{t('事前分布 α₀', 'Prior α₀')}</span><span className="control-value">{priorAlpha}</span></div>
                  <input type="range" min={1} max={10} step={1} value={priorAlpha} onChange={(e) => setPriorAlpha(parseInt(e.target.value, 10))} />
                </div>
                <div className="control-group">
                  <div className="control-label"><span>{t('事前分布 β₀', 'Prior β₀')}</span><span className="control-value">{priorBeta}</span></div>
                  <input type="range" min={1} max={10} step={1} value={priorBeta} onChange={(e) => setPriorBeta(parseInt(e.target.value, 10))} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= SUBTAB 3: AUTOCORRELATION & FOURIER ================= */}
      {subTab === 'ts-fft' && (
        <div className="grid-2" style={{ gap: 14 }}>
          {/* Panel 3A: Autocorrelation & Block Averaging */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.92rem' }}>{t('① MD / MC 時系列の自己相関 ＆ ブロック平均誤差', '① MD / MC Time-Series Autocorrelation & Block Averaging')}</strong>
              <span className="badge badge-rose">{t(`過小評価 ${acfRes.trueRatio.toFixed(1)}× 注意`, `Underestimated ${acfRes.trueRatio.toFixed(1)}×`)}</span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.79rem', margin: 0 }}>
              {t(
                'MD・MC のフレームは前ステップと相関（φ）を持つため、単純な標準誤差 σ/√N を使うと真の誤差を何倍も小さく誤算します（Grossfield et al., 2018）。',
                'Adjacent MD/MC frames are correlated (φ), so naive standard error σ/√N severely underestimates true uncertainty (Grossfield et al., 2018).'
              )}
            </p>

            {/* Time series + Block curve */}
            <svg viewBox="0 0 380 120" style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 9 }}>
              <path
                d={acfRes.series
                  .slice(0, 140)
                  .map((v, i) => {
                    const x = 16 + (i / 139) * 348;
                    const y = 60 - Math.max(-2.8, Math.min(2.8, v)) * 16;
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={1.6}
              />
              <text x={190} y={113} fontSize={8.8} fill="#94a3b8" textAnchor="middle">
                {t('相関時系列サンプル（φ が高いほどうねりが長くなり独立サンプル数 N_eff が激減）', 'Correlated Time Series (higher φ → slower swings & much smaller N_eff)')}
              </text>
            </svg>

            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('ナイーブ SE (σ/√N)', 'Naive SE (σ/√N)')}</div>
                <div className="metric-box-val mono" style={{ color: 'var(--amber)' }}>{acfRes.naiveSE.toFixed(3)}</div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('真のブロック SE', 'True Block SE')}</div>
                <div className="metric-box-val mono" style={{ color: 'var(--rose)' }}>{acfRes.blockSE.toFixed(3)}</div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('有効サンプル N_eff', 'Effective N_eff')}</div>
                <div className="metric-box-val mono" style={{ color: 'var(--emerald)' }}>
                  {acfRes.effectiveN.toFixed(0)} / 320
                </div>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>{t('1 ステップ自己相関係数 φ（0＝独立 ／ 0.9＝強い相関）', 'Lag-1 Autocorrelation φ (0 = Independent / 0.9 = Strong)')}</span>
                <span className="control-value">φ = {arPhi.toFixed(2)} (g = {acfRes.statInefficiency.toFixed(1)})</span>
              </div>
              <input type="range" min={0.0} max={0.93} step={0.03} value={arPhi} onChange={(e) => setArPhi(parseFloat(e.target.value))} />
            </div>

            <div className="text-muted mono" style={{ fontSize: '0.73rem' }}>
              {t('ブロックサイズ B 別 SE', 'SE by Block Size B')}: {acfRes.blockCurve.map((b) => `B=${b.blockSize}:${b.se.toFixed(3)}`).join(' | ')}
            </div>
          </div>

          {/* Panel 3B: Fourier Transform */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.92rem' }}>{t('② フーリエ変換（時間波形 ⇄ 周波数スペクトル）', '② Fourier Transform (Time Signal ⇄ Frequency Spectrum)')}</strong>
              <span className="badge badge-intermediate">{t('平面波 DFT / PME / FNO の核', 'Core of Plane-Wave DFT / PME / FNO')}</span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.79rem', margin: 0 }}>
              {t(
                'ノイズに埋もれた複雑な時間波形も、フーリエ変換で周波数空間へ写すと隠れていた振動モード（f₁, f₂）のピークがくっきり浮かび上がります。',
                'Even a noisy time waveform reveals its hidden vibrational modes (f₁, f₂) as crisp spectral peaks in frequency space via FFT.'
              )}
            </p>

            {/* Time domain */}
            <svg viewBox="0 0 380 96" style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 9 }}>
              <path
                d={fftRes.signal
                  .map((v, i) => {
                    const x = 16 + (i / (fftRes.signal.length - 1)) * 348;
                    const y = 46 - Math.max(-2.4, Math.min(2.4, v)) * 15;
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#34d399"
                strokeWidth={1.8}
              />
              <text x={190} y={90} fontSize={8.5} fill="#94a3b8" textAnchor="middle">
                {t('実空間 / 時間領域の合成波形 y(t)', 'Real / Time-Domain Composite Signal y(t)')}
              </text>
            </svg>

            {/* Frequency domain magnitude bars */}
            <svg viewBox="0 0 380 112" style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 9 }}>
              {(() => {
                const maxM = Math.max(1.2, ...fftRes.magnitudes) * 1.1;
                const bw = 340 / fftRes.freqs.length;
                return (
                  <>
                    {fftRes.magnitudes.map((m, k) => {
                      const h = (m / maxM) * 76;
                      const isPeak = k === fftF1 || k === fftF2;
                      return (
                        <rect
                          key={k}
                          x={20 + k * bw + 1}
                          y={92 - h}
                          width={Math.max(3, bw - 3)}
                          height={h}
                          fill={isPeak ? '#f59e0b' : '#38bdf8'}
                          rx={2}
                        />
                      );
                    })}
                    <text x={190} y={106} fontSize={8.5} fill="#94a3b8" textAnchor="middle">
                      {t(`周波数スペクトル |Y(k)|（橙ピーク：f₁=${fftF1}, f₂=${fftF2}）`, `Frequency Spectrum |Y(k)| (Orange peaks: f₁=${fftF1}, f₂=${fftF2})`)}
                    </text>
                  </>
                );
              })()}
            </svg>

            <div className="grid-2" style={{ gap: 8 }}>
              <div className="control-group">
                <div className="control-label"><span>{t('波 1 周波数 f₁', 'Wave 1 Freq f₁')}</span><span className="control-value">{fftF1} Hz</span></div>
                <input type="range" min={1} max={18} step={1} value={fftF1} onChange={(e) => setFftF1(parseInt(e.target.value, 10))} />
              </div>
              <div className="control-group">
                <div className="control-label"><span>{t('波 2 周波数 f₂', 'Wave 2 Freq f₂')}</span><span className="control-value">{fftF2} Hz</span></div>
                <input type="range" min={2} max={22} step={1} value={fftF2} onChange={(e) => setFftF2(parseInt(e.target.value, 10))} />
              </div>
              <div className="control-group">
                <div className="control-label"><span>{t('波 1 / 2 振幅比', 'Amplitude Ratio')}</span><span className="control-value">{fftA1.toFixed(1)} / {fftA2.toFixed(1)}</span></div>
                <input type="range" min={0.0} max={1.5} step={0.1} value={fftA2} onChange={(e) => { setFftA1(1.0); setFftA2(parseFloat(e.target.value)); }} />
              </div>
              <div className="control-group">
                <div className="control-label"><span>{t('観測ノイズ σ', 'Noise σ')}</span><span className="control-value">{fftNoise.toFixed(2)}</span></div>
                <input type="range" min={0.0} max={0.9} step={0.05} value={fftNoise} onChange={(e) => setFftNoise(parseFloat(e.target.value))} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUBTAB 2: SIMULATION OPTIMIZATION BENCHMARK ================= */}
      {subTab === 'opt' && (
        <div className="sim-layout">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '0.94rem' }}>
                {t('シミュレーション最適化 5 手法の探索軌跡対決（SD / Momentum / Adam / BFGS / SA）', '5-Optimizer 2D Trajectory Benchmark (SD / Momentum / Adam / BFGS / SA)')}
              </strong>
              <div className="preset-row">
                {(
                  [
                    ['rosenbrock', t('Rosenbrock 曲がった谷（DFT/BFGS）', 'Rosenbrock Curved Valley (BFGS)')],
                    ['illcond', t('悪条件の細長い谷（κ≈16）', 'Ill-Conditioned Valley (κ≈16)')],
                    ['multimodal', t('多峰性地形（局所解脱出・SA）', 'Multimodal Landscape (SA Escape)')],
                  ] as [OptLandscapeType, string][]
                ).map(([lid, llbl]) => (
                  <button
                    key={lid}
                    className={`btn-secondary btn-sm ${optLandscape === lid ? 'active-pill' : ''}`}
                    onClick={() => setOptLandscape(lid)}
                  >
                    {llbl}
                  </button>
                ))}
              </div>
            </div>

            {/* 2D Contour + Trajectories SVG */}
            <svg viewBox="0 0 540 270" style={{ width: '100%', height: 'auto', background: '#060b16', borderRadius: 10 }}>
              {(() => {
                const W = 540;
                const H = 270;
                const padL = 34;
                const padR = 14;
                const padT = 14;
                const padB = 26;
                const pw = W - padL - padR;
                const ph = H - padT - padB;
                const { xMin, xMax, yMin, yMax } = optRes.bounds;
                const mx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * pw;
                const my = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * ph;

                const allVals = optRes.contourGrid.flat();
                const minV = Math.min(...allVals);
                const maxV = Math.max(...allVals);
                const cw = pw / optRes.gridN;
                const ch = ph / optRes.gridN;

                return (
                  <>
                    {optRes.contourGrid.map((row, j) =>
                      row.map((v, i) => {
                        const t = (v - minV) / Math.max(1e-6, maxV - minV);
                        const r = Math.round(12 + t * 55);
                        const g = Math.round(24 + (1 - t) * 58);
                        const b = Math.round(52 + (1 - t) * 75);
                        return (
                          <rect
                            key={`${j}-${i}`}
                            x={padL + i * cw}
                            y={padT + j * ch}
                            width={cw + 0.6}
                            height={ch + 0.6}
                            fill={`rgb(${r},${g},${b})`}
                          />
                        );
                      })
                    )}

                    {/* Global optimum target */}
                    <g transform={`translate(${mx(optRes.target.x)}, ${my(optRes.target.y)})`}>
                      <circle r={9} fill="rgba(52,211,153,0.28)" stroke="#34d399" strokeWidth={2} />
                      <circle r={3.5} fill="#34d399" />
                    </g>

                    {/* Trajectories */}
                    {optRes.traces
                      .filter((tr) => enabledOpts[tr.id])
                      .map((tr) => {
                        const d = tr.path
                          .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${mx(p.x).toFixed(1)},${my(p.y).toFixed(1)}`)
                          .join(' ');
                        const last = tr.path[tr.path.length - 1];
                        return (
                          <g key={tr.id}>
                            <path d={d} fill="none" stroke={tr.color} strokeWidth={2.2} strokeOpacity={0.92} />
                            <circle cx={mx(last.x)} cy={my(last.y)} r={4.2} fill={tr.color} stroke="#fff" strokeWidth={1.1} />
                          </g>
                        );
                      })}

                    {/* Start point */}
                    <circle cx={mx(optRes.start.x)} cy={my(optRes.start.y)} r={5.5} fill="#fbbf24" stroke="#0f172a" strokeWidth={1.5} />
                    <text x={W / 2} y={H - 7} fontSize={9.2} fill="#cbd5e1" textAnchor="middle">
                      {t('黄点＝開始点 ／ 緑二重円＝大域最小点（低エネルギーほど青緑）', 'Yellow = Start / Green ring = Global Minimum (teal = lower energy)')}
                    </text>
                  </>
                );
              })()}
            </svg>

            {/* Log-loss convergence chart */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                {t('対数目的関数値 log₁₀ f(x_k) の収束比較（低いほど高速・高精度収束）', 'Log Objective Convergence log₁₀ f(x_k) (lower = faster & tighter)')}
              </div>
              <svg viewBox="0 0 540 110" style={{ width: '100%', height: 'auto', background: '#0b1220', borderRadius: 8 }}>
                {(() => {
                  const W = 540;
                  const H = 110;
                  const padL = 42;
                  const padR = 14;
                  const padT = 10;
                  const padB = 22;
                  const minLog = -3.0;
                  const maxLog = 2.0;
                  const sx = (k: number) => padL + (k / Math.max(1, optSteps)) * (W - padL - padR);
                  const sy = (val: number) => {
                    const lv = Math.max(minLog, Math.min(maxLog, Math.log10(Math.max(1e-3, val))));
                    return padT + ((maxLog - lv) / (maxLog - minLog)) * (H - padT - padB);
                  };
                  return (
                    <>
                      {optRes.traces
                        .filter((tr) => enabledOpts[tr.id])
                        .map((tr) => (
                          <path
                            key={tr.id}
                            d={tr.path.map((p, k) => `${k === 0 ? 'M' : 'L'}${sx(k).toFixed(1)},${sy(p.f).toFixed(1)}`).join(' ')}
                            fill="none"
                            stroke={tr.color}
                            strokeWidth={2}
                          />
                        ))}
                      <text x={6} y={18} fontSize={8.5} fill="#94a3b8">10²</text>
                      <text x={6} y={sy(1) + 3} fontSize={8.5} fill="#94a3b8">10⁰</text>
                      <text x={6} y={H - padB} fontSize={8.5} fill="#94a3b8">10⁻³</text>
                      <text x={W / 2} y={H - 6} fontSize={8.5} fill="#94a3b8" textAnchor="middle">
                        {t(`反復ステップ k = 0 → ${optSteps}`, `Iteration k = 0 → ${optSteps}`)}
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* Right: Controls & Ranking */}
          <div className="card sim-controls" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <strong style={{ fontSize: '0.86rem' }}>{t('表示アルゴリズム切替 ＆ 最終到達値 f(x*)', 'Toggle Optimizers & Final Objective f(x*)')}</strong>
              {optRes.traces.map((tr) => {
                const enOptNames: Record<OptAlgoId, string> = {
                  sd: 'Steepest Descent (SD)',
                  momentum: 'Momentum / FIRE',
                  adam: 'Adam (Adaptive)',
                  bfgs: 'BFGS (Quasi-Newton)',
                  sa: 'Simulated Annealing (SA)',
                };
                return (
                <label
                  key={tr.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <input
                      type="checkbox"
                      checked={enabledOpts[tr.id]}
                      onChange={() =>
                        setEnabledOpts((prev) => ({ ...prev, [tr.id]: !prev[tr.id] }))
                      }
                    />
                    <span style={{ width: 10, height: 10, borderRadius: 99, background: tr.color, display: 'inline-block' }} />
                    <strong>{isEn ? enOptNames[tr.id] : tr.name}</strong>
                  </span>
                  <span className="mono" style={{ fontSize: '0.76rem', color: tr.reachedOpt ? 'var(--emerald)' : 'var(--text-secondary)' }}>
                    f = {tr.finalF < 0.01 ? tr.finalF.toExponential(1) : tr.finalF.toFixed(3)} {tr.reachedOpt ? '✓' : ''}
                  </span>
                </label>
                );
              })}
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>{t('基準学習率 η（SD / Momentum / Adam）', 'Base Learning Rate η (SD / Momentum / Adam)')}</span>
                <span className="control-value">{optLr.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.1}
                step={0.005}
                value={optLr}
                onChange={(e) => setOptLr(parseFloat(e.target.value))}
              />
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>{t('反復ステップ数', 'Iteration Steps')}</span>
                <span className="control-value">{optSteps} {t('ステップ', 'steps')}</span>
              </div>
              <input
                type="range"
                min={15}
                max={80}
                step={5}
                value={optSteps}
                onChange={(e) => setOptSteps(parseInt(e.target.value, 10))}
              />
            </div>

            <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.8rem' }}>
              <strong>{t('観察ポイント：', 'Key Observations:')}</strong>
              <br />
              {t(
                '・Rosenbrock / 悪条件の谷では BFGS（緑）が曲率（逆ヘッセ近似）を学んで一気に収束します（DFT 構造最適化・PINNs 後半で定番の理由）。',
                '• On Rosenbrock / ill-conditioned valleys, BFGS (green) learns inverse-Hessian curvature and converges rapidly (the standard in DFT relaxation & late-stage PINN training).'
              )}
              <br />
              {t(
                '・多峰性地形では勾配法（SD/Adam/BFGS）は近くの偽の谷（左上）へ捕まりますが、焼きなまし法 SA（紫）は高温での確率的ジャンプにより障壁を越えて右下の大域最小点へ到達します！',
                '• On multimodal landscapes, gradient methods get trapped in the nearby local basin, while Simulated Annealing (SA, purple) jumps over barriers to reach the global minimum!'
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
