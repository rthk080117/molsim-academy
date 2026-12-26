import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Shuffle,
  Swords,
  Compass,
  LineChart,
} from 'lucide-react';
import { MLBattleSimulator } from './MLBattleSimulator';
import { MLRegressionLab } from './MLRegressionLab';
import { MLUnsupervisedLab } from './MLUnsupervisedLab';
import {
  DataPoint,
  RegPenaltyType,
  generateDataset,
  evaluateRegressionExperiment,
} from '../simulators/mlEngine';
import { DifficultyLevel } from '../types';

interface MLSimulatorProps {
  level: DifficultyLevel;
}

export const MLSimulator: React.FC<MLSimulatorProps> = ({ level }) => {
  const [labTab, setLabTab] = useState<'battle' | 'regression' | 'overfit' | 'unsupervised'>('battle');

  // Lab 1: Overfitting & L1 (Lasso) vs L2 (Ridge) Regularization
  const [penaltyType, setPenaltyType] = useState<RegPenaltyType>('compare');
  const [degree, setDegree] = useState<number>(9);
  const [lambdaExp, setLambdaExp] = useState<number>(-0.5); // lambda = 10^lambdaExp (or 0 when -6)
  const [numTrain, setNumTrain] = useState<number>(14);
  const [noiseStd, setNoiseStd] = useState<number>(0.18);
  const [seed, setSeed] = useState<number>(42);
  const [extraTrainPts, setExtraTrainPts] = useState<DataPoint[]>([]);

  const lambda = lambdaExp <= -5.9 ? 0 : Math.pow(10, lambdaExp);

  const baseData = useMemo(
    () => generateDataset(numTrain, noiseStd, seed),
    [numTrain, noiseStd, seed]
  );
  const trainPts = useMemo(
    () => [...baseData.train, ...extraTrainPts],
    [baseData.train, extraTrainPts]
  );
  const regResult = useMemo(
    () => evaluateRegressionExperiment(trainPts, baseData.test, degree, lambda, penaltyType),
    [trainPts, baseData.test, degree, lambda, penaltyType]
  );

  const applyOverfitPreset = (mode: 'under' | 'balanced' | 'overfit' | 'ridge-fix' | 'lasso-sparse') => {
    setExtraTrainPts([]);
    if (mode === 'under') {
      setDegree(1);
      setLambdaExp(-6);
    } else if (mode === 'balanced') {
      setDegree(4);
      setLambdaExp(-3);
    } else if (mode === 'overfit') {
      setNumTrain(13);
      setNoiseStd(0.22);
      setDegree(11);
      setLambdaExp(-6);
    } else if (mode === 'ridge-fix') {
      setNumTrain(13);
      setNoiseStd(0.22);
      setDegree(11);
      setLambdaExp(-0.3);
      setPenaltyType('l2');
    } else {
      setNumTrain(14);
      setNoiseStd(0.20);
      setDegree(11);
      setLambdaExp(-0.1);
      setPenaltyType('compare');
    }
  };

  // SVG coordinates for Lab 1
  const W1 = 560;
  const H1 = 245;
  const p1L = 42;
  const p1R = 14;
  const p1T = 16;
  const p1B = 30;
  const minY1 = -1.6;
  const maxY1 = 1.6;
  const mapX1 = (x: number) => p1L + ((x + 1) / 2) * (W1 - p1L - p1R);
  const mapY1 = (y: number) =>
    p1T + ((maxY1 - Math.max(minY1, Math.min(maxY1, y))) / (maxY1 - minY1)) * (H1 - p1T - p1B);

  const handleRegSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (extraTrainPts.length >= 12) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W1;
    const sy = ((e.clientY - rect.top) / rect.height) * H1;
    const x = ((sx - p1L) / (W1 - p1L - p1R)) * 2 - 1;
    const y = maxY1 - ((sy - p1T) / (H1 - p1T - p1B)) * (maxY1 - minY1);
    if (x < -1 || x > 1 || y < minY1 || y > maxY1) return;
    setExtraTrainPts((prev) => [...prev, { x, y }]);
  };

  const truePath1 = regResult.curveX
    .map((x, i) => `${i === 0 ? 'M' : 'L'}${mapX1(x).toFixed(1)},${mapY1(regResult.trueY[i]).toFixed(1)}`)
    .join(' ');
  const predPath1 = regResult.curveX
    .map((x, i) => `${i === 0 ? 'M' : 'L'}${mapX1(x).toFixed(1)},${mapY1(regResult.predY[i]).toFixed(1)}`)
    .join(' ');
  const l1Path1 = regResult.curveX
    .map((x, i) => `${i === 0 ? 'M' : 'L'}${mapX1(x).toFixed(1)},${mapY1(regResult.l1PredY[i]).toFixed(1)}`)
    .join(' ');
  const l2Path1 = regResult.curveX
    .map((x, i) => `${i === 0 ? 'M' : 'L'}${mapX1(x).toFixed(1)},${mapY1(regResult.l2PredY[i]).toFixed(1)}`)
    .join(' ');

  // Bias-Variance U-curve SVG
  const bvSvg = (() => {
    const W = 440;
    const H = 140;
    const padL = 38;
    const padR = 12;
    const padT = 12;
    const padB = 24;
    const pts = regResult.biasVarianceCurve;
    const maxRmse = Math.max(0.8, ...pts.map((p) => Math.min(1.6, p.testRmse)));
    const mx = (deg: number) => padL + ((deg - 1) / 10) * (W - padL - padR);
    const my = (v: number) => padT + ((maxRmse - Math.min(maxRmse, v)) / maxRmse) * (H - padT - padB);

    const trainPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${mx(p.degree).toFixed(1)},${my(p.trainRmse).toFixed(1)}`)
      .join(' ');
    const testPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${mx(p.degree).toFixed(1)},${my(p.testRmse).toFixed(1)}`)
      .join(' ');

    return { W, H, padL, padB, maxRmse, curX: mx(degree), trainPath, testPath };
  })();

  const statusBadge =
    regResult.statusTone === 'good'
      ? 'badge-beginner'
      : regResult.statusTone === 'under'
      ? 'badge-amber'
      : 'badge-rose';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Sub-lab selector */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${labTab === 'battle' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('battle')}
          >
            <Swords size={15} /> ① 教師あり分類：8モデル対決
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'regression' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('regression')}
          >
            <LineChart size={15} /> ② 教師あり回帰：8モデル比較 ＆ 外挿ラボ
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'overfit' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('overfit')}
          >
            <TrendingUp size={15} /> ③ 過学習・正則化（L1 Lasso vs L2 Ridge）
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'unsupervised' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('unsupervised')}
          >
            <Compass size={15} /> ④ 教師なし：k-means / DBSCAN / PCA
          </button>
        </div>
        <span className="text-muted" style={{ fontSize: '0.78rem' }}>
          教師あり（8モデル分類・8モデル回帰＋外挿・正則化）と教師なしを完全分離して体験
        </span>
      </div>

      {labTab === 'battle' && <MLBattleSimulator level={level} />}
      {labTab === 'regression' && <MLRegressionLab level={level} />}
      {labTab === 'unsupervised' && <MLUnsupervisedLab level={level} />}

      {labTab === 'overfit' && (
        <>
          <div className="card" style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <strong style={{ fontSize: '0.9rem' }}>学習状態プリセット（違いを比較してみよう）</strong>
              <div className="preset-row">
                <button className="btn-secondary btn-sm" onClick={() => applyOverfitPreset('under')}>
                  未学習（次数 1・直線）
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyOverfitPreset('balanced')}>
                  最適汎化（次数 4）
                </button>
                <button
                  className="btn-secondary btn-sm"
                  style={{ borderColor: 'var(--rose)', color: 'var(--rose)' }}
                  onClick={() => applyOverfitPreset('overfit')}
                >
                  <AlertTriangle size={14} /> 過学習（次数 11・正則化なし）
                </button>
                <button
                  className="btn-secondary btn-sm"
                  style={{ borderColor: 'var(--emerald)', color: 'var(--emerald)' }}
                  onClick={() => applyOverfitPreset('ridge-fix')}
                >
                  <CheckCircle2 size={14} /> 次数 11 を L2 (Ridge) で救う
                </button>
                <button
                  className="btn-secondary btn-sm"
                  style={{ borderColor: 'var(--violet)', color: 'var(--violet)' }}
                  onClick={() => applyOverfitPreset('lasso-sparse')}
                >
                  <CheckCircle2 size={14} /> L1 (Lasso) vs L2 (Ridge) スパース比較
                </button>
              </div>
            </div>

            <div className="preset-row" style={{ marginTop: 10 }}>
              {(
                [
                  ['compare', '⚔ L1 (Lasso) vs L2 (Ridge) 同時比較'],
                  ['l2', 'L2 正則化 (Ridge：滑らか縮小)'],
                  ['l1', 'L1 正則化 (Lasso：厳密 0 スパース化)'],
                  ['elastic', 'ElasticNet (L1 + L2 混合)'],
                ] as [RegPenaltyType, string][]
              ).map(([pid, plbl]) => (
                <button
                  key={pid}
                  type="button"
                  className={`btn-secondary btn-sm ${penaltyType === pid ? 'active-pill' : ''}`}
                  onClick={() => setPenaltyType(pid)}
                >
                  {plbl}
                </button>
              ))}
            </div>
          </div>

          <div className="sim-layout">
            {/* Left: Regression Curve */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: '0.93rem' }}>回帰モデル予測（タップ／クリックで訓練データ追加）</strong>
                <span className={`badge ${statusBadge}`}>{regResult.statusLabel}</span>
              </div>

              <svg
                viewBox={`0 0 ${W1} ${H1}`}
                style={{ width: '100%', height: 'auto', cursor: 'crosshair' }}
                onClick={handleRegSvgClick}
              >
                <rect x={0} y={0} width={W1} height={H1} rx={10} fill="#060b16" />
                <line x1={p1L} y1={mapY1(0)} x2={W1 - p1R} y2={mapY1(0)} stroke="#334155" strokeDasharray="4 4" />

                <path d={truePath1} fill="none" stroke="#94a3b8" strokeWidth={1.8} strokeDasharray="4 3" />
                {penaltyType === 'compare' ? (
                  <>
                    <path d={l2Path1} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
                    <path d={l1Path1} fill="none" stroke="#c084fc" strokeWidth={2.5} strokeDasharray="6 2" />
                  </>
                ) : (
                  <path
                    d={predPath1}
                    fill="none"
                    stroke={penaltyType === 'l1' ? '#c084fc' : penaltyType === 'elastic' ? '#34d399' : '#38bdf8'}
                    strokeWidth={2.6}
                  />
                )}

                {/* Test points (green diamonds/circles) */}
                {baseData.test.map((pt, idx) => (
                  <circle
                    key={`te-${idx}`}
                    cx={mapX1(pt.x)}
                    cy={mapY1(pt.y)}
                    r={3.5}
                    fill="#34d399"
                    fillOpacity={0.75}
                  />
                ))}

                {/* Train points (amber/white ringed) */}
                {trainPts.map((pt, idx) => (
                  <circle
                    key={`tr-${idx}`}
                    cx={mapX1(pt.x)}
                    cy={mapY1(pt.y)}
                    r={5}
                    fill="#f59e0b"
                    stroke="#fff"
                    strokeWidth={1.4}
                  />
                ))}

                <text x={8} y={24} fontSize={9.5} fill="#94a3b8">+1.6</text>
                <text x={8} y={mapY1(0) + 3} fontSize={9.5} fill="#94a3b8">0</text>
                <text x={8} y={H1 - p1B} fontSize={9.5} fill="#94a3b8">−1.6</text>
                <text x={W1 / 2} y={H1 - 8} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
                  分子記述子 / 実験特徴量 x（クリックで訓練点追加）
                </text>
              </svg>

              <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', fontSize: '0.75rem' }}>
                <span style={{ color: '#94a3b8', fontWeight: 700 }}>-- 真の物性法則</span>
                {penaltyType === 'compare' ? (
                  <>
                    <span style={{ color: '#0ea5e9', fontWeight: 700 }}>― L2 (Ridge) Test={regResult.l2TestRmse.toFixed(3)}</span>
                    <span style={{ color: '#a855f7', fontWeight: 700 }}>- - L1 (Lasso) Test={regResult.l1TestRmse.toFixed(3)}</span>
                  </>
                ) : (
                  <span style={{ color: penaltyType === 'l1' ? '#a855f7' : '#0ea5e9', fontWeight: 700 }}>
                    ― {penaltyType === 'l1' ? 'L1 (Lasso)' : penaltyType === 'elastic' ? 'ElasticNet' : 'L2 (Ridge)'} 予測曲線
                  </span>
                )}
                <span style={{ color: '#f59e0b', fontWeight: 700 }}>● Train ({trainPts.length})</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>● Test ({baseData.test.length})</span>
              </div>

              {/* Weight Sparsity Comparison (L1 Lasso vs L2 Ridge) */}
              <div style={{ marginTop: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                  <strong style={{ fontSize: '0.84rem' }}>重み係数 |w_j| の比較（L1 の厳密ゼロ選択 vs L2 の滑らか縮小）</strong>
                  <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                    非ゼロ項：L2 = {regResult.l2NonZeroCount}/{degree} · L1 = <strong style={{ color: '#a855f7' }}>{regResult.l1NonZeroCount}/{degree}</strong>
                  </span>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${degree}, minmax(20px, 1fr))`,
                    gap: 4,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    alignItems: 'end',
                  }}
                >
                  {Array.from({ length: degree }, (_, idx) => {
                    const k = idx + 1;
                    const maxW = Math.max(
                      0.5,
                      ...regResult.l2Weights.slice(1).map(Math.abs),
                      ...regResult.l1Weights.slice(1).map(Math.abs)
                    );
                    const h2 = Math.min(54, (Math.abs(regResult.l2Weights[k] ?? 0) / maxW) * 54);
                    const h1 = Math.min(54, (Math.abs(regResult.l1Weights[k] ?? 0) / maxW) * 54);
                    const isL1Zero = Math.abs(regResult.l1Weights[k] ?? 0) < 1e-3;
                    return (
                      <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                        <div style={{ height: 56, display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                          <div
                            title={`L2 w_${k} = ${(regResult.l2Weights[k] ?? 0).toFixed(3)}`}
                            style={{ width: 7, height: Math.max(2, h2), background: '#0ea5e9', borderRadius: 2 }}
                          />
                          <div
                            title={`L1 w_${k} = ${(regResult.l1Weights[k] ?? 0).toFixed(3)}`}
                            style={{
                              width: 7,
                              height: isL1Zero ? 2 : Math.max(3, h1),
                              background: isL1Zero ? 'rgba(148,163,184,0.35)' : '#a855f7',
                              borderRadius: 2,
                            }}
                          />
                        </div>
                        <span className="mono" style={{ fontSize: '0.66rem', color: isL1Zero ? '#94a3b8' : 'var(--text-primary)' }}>
                          w{k}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bias-Variance U Curve */}
              <div style={{ marginTop: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: '0.84rem' }}>バイアス–バリアンス曲線（次数ごとの Train vs Test RMSE）</strong>
                  <span className="text-muted" style={{ fontSize: '0.72rem' }}>現在次数: d = {degree}</span>
                </div>
                <svg viewBox={`0 0 ${bvSvg.W} ${bvSvg.H}`} style={{ width: '100%' }}>
                  <rect x={0} y={0} width={bvSvg.W} height={bvSvg.H} rx={8} fill="var(--bg-subtle)" />
                  <line
                    x1={bvSvg.curX}
                    y1={10}
                    x2={bvSvg.curX}
                    y2={bvSvg.H - bvSvg.padB}
                    stroke="var(--accent)"
                    strokeDasharray="3 3"
                  />
                  <path d={bvSvg.trainPath} fill="none" stroke="#f59e0b" strokeWidth={2} />
                  <path d={bvSvg.testPath} fill="none" stroke="#e11d48" strokeWidth={2.4} />
                  <text x={5} y={18} fontSize={9} fill="var(--text-muted)">{bvSvg.maxRmse.toFixed(1)}</text>
                  <text x={5} y={bvSvg.H - bvSvg.padB} fontSize={9} fill="var(--text-muted)">0</text>
                  <text x={bvSvg.W / 2} y={bvSvg.H - 6} fontSize={9.5} fill="var(--text-muted)" textAnchor="middle">
                    モデル複雑度（多項式次数 d = 1 〜 11） · 橙: Train / 赤: Test
                  </text>
                </svg>
              </div>
            </div>

            {/* Right: Hyperparameters & Metrics */}
            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">Train RMSE</div>
                  <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                    {regResult.trainRmse.toFixed(3)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">Test RMSE</div>
                  <div
                    className="metric-box-val"
                    style={{ color: regResult.statusTone === 'over' ? 'var(--rose)' : 'var(--emerald)' }}
                  >
                    {regResult.testRmse.toFixed(3)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">Test R²</div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                    {regResult.testR2.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>モデル複雑度（多項式次数 d）</span>
                  <span className="control-value">d = {degree}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={11}
                  step={1}
                  value={degree}
                  onChange={(e) => setDegree(parseInt(e.target.value, 10))}
                />
              </div>

              {level !== 'beginner' && (
                <>
                  <div className="control-group">
                    <div className="control-label">
                      <span>正則化強度 λ（L1 / L2 ペナルティ）</span>
                      <span className="control-value">
                        {lambda === 0 ? '0 (なし)' : lambda.toExponential(1)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-6}
                      max={0.5}
                      step={0.1}
                      value={lambdaExp}
                      onChange={(e) => setLambdaExp(parseFloat(e.target.value))}
                    />
                  </div>

                  <div className="control-group">
                    <div className="control-label">
                      <span>訓練データ点数 N</span>
                      <span className="control-value">{numTrain} 点</span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={36}
                      step={1}
                      value={numTrain}
                      onChange={(e) => {
                        setNumTrain(parseInt(e.target.value, 10));
                        setExtraTrainPts([]);
                      }}
                    />
                  </div>

                  <div className="control-group">
                    <div className="control-label">
                      <span>実験ノイズ σ</span>
                      <span className="control-value">{noiseStd.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.02}
                      max={0.40}
                      step={0.02}
                      value={noiseStd}
                      onChange={(e) => setNoiseStd(parseFloat(e.target.value))}
                    />
                  </div>
                </>
              )}

              {level === 'beginner' && (
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  ※上のレベルを「基礎」「発展」に切り替えると、L2正則化 λ・訓練点数 N・ノイズ σ の詳細制御が解放されます。
                </div>
              )}

              <button
                className="btn-secondary btn-sm"
                onClick={() => {
                  setSeed((s) => s + 7);
                  setExtraTrainPts([]);
                }}
              >
                <Shuffle size={14} /> データを再サンプリング
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
