import React, { useMemo, useState } from 'react';
import { Compass, Sparkles, Layers, Activity } from 'lucide-react';
import {
  DIELECTRIC_MATERIALS,
  buildSurrogateBenchmark,
  evaluateCoKrigingMFMC,
  evaluatePODReduction,
  PODPdeType,
} from '../simulators/femSurrogateEngine';
import { DifficultyLevel } from '../types';

function thermalColor(tNorm: number): [number, number, number] {
  const u = Math.max(0, Math.min(1, tNorm));
  if (u < 0.25) {
    const s = u / 0.25;
    return [Math.round(15 + s * 15), Math.round(35 + s * 135), Math.round(115 + s * 125)];
  }
  if (u < 0.5) {
    const s = (u - 0.25) / 0.25;
    return [Math.round(30 + s * 195), Math.round(170 + s * 65), Math.round(240 - s * 170)];
  }
  if (u < 0.75) {
    const s = (u - 0.5) / 0.25;
    return [Math.round(225 + s * 25), Math.round(235 - s * 105), Math.round(70 - s * 50)];
  }
  const s = (u - 0.75) / 0.25;
  return [250, Math.round(130 - s * 100), Math.round(20 + s * 35)];
}

interface SurrogateSimulatorProps {
  level: DifficultyLevel;
  relayedMaterialId?: string;
  onRelayToMI?: () => void;
  onRelayToFEM?: () => void;
}

export const SurrogateSimulator: React.FC<SurrogateSimulatorProps> = ({
  level,
  relayedMaterialId,
  onRelayToMI,
  onRelayToFEM,
}) => {
  const [labTab, setLabTab] = useState<'fem' | 'multifidelity' | 'pod'>('fem');

  // Tab 1: 2D FEM Response Surface Surrogate state
  const [materialId, setMaterialId] = useState<string>(
    () => DIELECTRIC_MATERIALS.find((m) => m.id === relayedMaterialId)?.id ?? DIELECTRIC_MATERIALS[0].id
  );
  const [numTrainFEM, setNumTrainFEM] = useState<number>(12);
  const [targetTempC, setTargetTempC] = useState<number>(70);
  const [surrWidth, setSurrWidth] = useState<number>(0.34);
  const [uniformWeight, setUniformWeight] = useState<number>(2.2);

  // Tab 2: Co-Kriging & MFMC state (Kennedy & O'Hagan 2000 / Peherstorfer 2018)
  const [numHF, setNumHF] = useState<number>(4);
  const [numLF, setNumLF] = useState<number>(12);
  const [lfScaleBias, setLfScaleBias] = useState<number>(0.65);
  const [costRatio, setCostRatio] = useState<number>(36);
  const [mfmcRho, setMfmcRho] = useState<number>(0.97);
  const [showNaiveRho1, setShowNaiveRho1] = useState<boolean>(true);

  // Tab 3: POD-ROM Singular Value Decay state (Benner et al., 2015)
  const [podPde, setPodPde] = useState<PODPdeType>('diffusive');
  const [podModes, setPodModes] = useState<number>(3);

  const selectedMat =
    DIELECTRIC_MATERIALS.find((m) => m.id === materialId) ?? DIELECTRIC_MATERIALS[0];

  const surrogate = useMemo(
    () =>
      buildSurrogateBenchmark(
        numTrainFEM,
        targetTempC,
        selectedMat.tanDelta,
        surrWidth,
        uniformWeight
      ),
    [numTrainFEM, targetTempC, selectedMat.tanDelta, surrWidth, uniformWeight]
  );

  const mfResult = useMemo(
    () => evaluateCoKrigingMFMC(numHF, numLF, lfScaleBias, costRatio, mfmcRho),
    [numHF, numLF, lfScaleBias, costRatio, mfmcRho]
  );

  const podResult = useMemo(() => evaluatePODReduction(podPde, podModes), [podPde, podModes]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Top 3-Lab Switcher */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${labTab === 'fem' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('fem')}
          >
            <Sparkles size={15} /> ① FEM 応答曲面 ＆ 400 点逆設計
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'multifidelity' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('multifidelity')}
          >
            <Layers size={15} /> ② マルチフィデリティ融合（Co-Kriging ＆ MFMC）
          </button>
          <button
            className={`btn-secondary btn-sm ${labTab === 'pod' ? 'active-pill' : ''}`}
            onClick={() => setLabTab('pod')}
          >
            <Activity size={15} /> ③ POD-ROM 特異値減衰（拡散型 vs 移流型）
          </button>
        </div>
      </div>

      {/* ================= TAB 1: Existing 2D Microwave-CFD FEM Surrogate ================= */}
      {labTab === 'fem' && (
        <>
          <div className="card" style={{ padding: '14px 18px' }}>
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
                  <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  FEM 応答曲面サロゲート ＆ 400 点即時逆設計ラボ
                </strong>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  少数の高コスト FEM 連成計算（白点）から応答曲面を学習し、目標出口温度＆ホットスポット最小の運転条件（緑円）を数ミリ秒で逆算します
                </div>
              </div>
              <div className="preset-row">
                {DIELECTRIC_MATERIALS.slice(0, 4).map((m) => (
                  <button
                    key={m.id}
                    className={`btn-secondary btn-sm ${materialId === m.id ? 'active-pill' : ''}`}
                    onClick={() => setMaterialId(m.id)}
                  >
                    {m.name} (tan δ={m.tanDelta})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="sim-layout">
            {/* Left: 2D Surrogate Response Surface + Inverse Design Star */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: '0.94rem' }}>
                  サロゲート応答曲面（出口温度 T_out と最適設計点 ◎）
                </strong>
                <span className="badge badge-beginner">
                  精度 R² = {surrogate.r2Temp.toFixed(3)} / RMSE = {surrogate.rmseTemp.toFixed(1)} °C
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <svg viewBox="0 0 460 270" style={{ width: '100%', height: 'auto' }}>
                  <rect x={0} y={0} width={460} height={270} rx={10} fill="#060b16" />
                  {(() => {
                    const padL = 52;
                    const padR = 18;
                    const padT = 18;
                    const padB = 38;
                    const plotW = 460 - padL - padR;
                    const plotH = 270 - padT - padB;
                    const cellW = plotW / surrogate.gridN;
                    const cellH = plotH / surrogate.gridN;

                    const mapP = (p: number) => padL + ((p - 20) / 200) * plotW;
                    const mapF = (fl: number) => padT + (1 - (fl - 0.1) / 3.4) * plotH;

                    return (
                      <>
                        {surrogate.predGridTemp.map((row, j) =>
                          row.map((val, i) => {
                            const norm = (val - 25) / 110;
                            const [r, g, b] = thermalColor(norm);
                            return (
                              <rect
                                key={`${i}-${j}`}
                                x={padL + i * cellW}
                                y={padT + (surrogate.gridN - 1 - j) * cellH}
                                width={cellW + 0.6}
                                height={cellH + 0.6}
                                fill={`rgb(${r},${g},${b})`}
                              />
                            );
                          })
                        )}

                        {surrogate.samples.map((s, idx) => (
                          <circle
                            key={idx}
                            cx={mapP(s.powerW)}
                            cy={mapF(s.flowCmS)}
                            r={3.5}
                            fill="#ffffff"
                            stroke="#0f172a"
                            strokeWidth={1.2}
                          />
                        ))}

                        <g
                          transform={`translate(${mapP(surrogate.optimalDesign.powerW)}, ${mapF(
                            surrogate.optimalDesign.flowCmS
                          )})`}
                        >
                          <circle r={10} fill="rgba(16,185,129,0.28)" stroke="#34d399" strokeWidth={2} />
                          <circle r={4} fill="#34d399" />
                        </g>

                        <text x={padL + plotW / 2} y={260} fill="#cbd5e1" fontSize={10.5} textAnchor="middle">
                          マイクロ波出力 P (20 〜 220 W)
                        </text>
                        <text
                          x={16}
                          y={padT + plotH / 2}
                          fill="#cbd5e1"
                          fontSize={10.5}
                          textAnchor="middle"
                          transform={`rotate(-90 16 ${padT + plotH / 2})`}
                        >
                          CFD 流速 v (0.1 〜 3.5 cm/s)
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.76rem' }}>
                <span>● 白点：実際に FEM 計算した学習データ（{numTrainFEM}点）</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>
                  ◎ 緑円：サロゲート逆設計が見つけた最適運転条件
                </span>
              </div>
            </div>

            {/* Right: Surrogate Controls & Speedup */}
            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">FEM 教師点数</div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                    {numTrainFEM} 点
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">推論速度比</div>
                  <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                    約 10⁴ 倍
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">サロゲート誤差</div>
                  <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                    {surrogate.rmseTemp.toFixed(1)} °C
                  </div>
                </div>
              </div>

              {level !== 'beginner' && (
                <div className="control-group">
                  <div className="control-label">
                    <span>FEM 学習データ数（多いほど高精度・前計算コスト増）</span>
                    <span className="control-value">{numTrainFEM} 回</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={numTrainFEM}
                    onChange={(e) => setNumTrainFEM(parseInt(e.target.value, 10))}
                  />
                </div>
              )}

              <div className="control-group">
                <div className="control-label">
                  <span>逆設計の目標出口温度 T_target</span>
                  <span className="control-value">{targetTempC} °C</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={105}
                  step={5}
                  value={targetTempC}
                  onChange={(e) => setTargetTempC(parseInt(e.target.value, 10))}
                />
              </div>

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
                    発展設定：RBF 代理モデル幅・多目的逆設計重み
                  </span>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>RBF カーネル幅</span>
                        <span className="control-value">{surrWidth.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.14}
                        max={0.75}
                        step={0.03}
                        value={surrWidth}
                        onChange={(e) => setSurrWidth(parseFloat(e.target.value))}
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>均一性 ΔT 重み</span>
                        <span className="control-value">{uniformWeight.toFixed(1)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.0}
                        max={6.0}
                        step={0.3}
                        value={uniformWeight}
                        onChange={(e) => setUniformWeight(parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="callout callout-emerald" style={{ margin: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Compass size={15} /> <strong>サロゲート逆設計（400点即時探索）の結果</strong>
                </div>
                <div style={{ fontSize: '0.84rem' }}>
                  溶媒 <strong>{selectedMat.name}</strong> で目標 <strong>{targetTempC} °C</strong> を達成しつつホットスポットを最小化する推奨運転条件：
                  <br />
                  ・マイクロ波出力 <strong>P = {surrogate.optimalDesign.powerW.toFixed(0)} W</strong>
                  <br />
                  ・CFD 流速 <strong>v = {surrogate.optimalDesign.flowCmS.toFixed(2)} cm/s</strong>
                  <br />
                  （予測出口温度 {surrogate.optimalDesign.predOutletTempC.toFixed(1)} °C ／ 温度ムラ ΔT ≈{' '}
                  {surrogate.optimalDesign.predDeltaTC.toFixed(1)} K）
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {onRelayToFEM && (
                  <button className="btn-secondary btn-sm" onClick={onRelayToFEM}>
                    ← FEM 連成ラボで詳細検算する
                  </button>
                )}
                {onRelayToMI && (
                  <button className="btn-primary btn-sm" onClick={onRelayToMI}>
                    MI（能動学習・ベイズ最適化）へ連携する →
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ================= TAB 2: Co-Kriging & MFMC Multifidelity Lab ================= */}
      {labTab === 'multifidelity' && (
        <div className="sim-layout">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '0.94rem' }}>
                自己回帰 Co-Kriging（Kennedy & O’Hagan, 2000）vs 高忠実度単独 Kriging
              </strong>
              <span className="badge badge-beginner">
                推定 ρ̂ = {mfResult.rhoHat.toFixed(2)} · Co-Kriging RMSE = {mfResult.rmseCoKrig.toFixed(2)}
              </span>
            </div>

            <svg viewBox="0 0 560 255" style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={560} height={255} rx={10} fill="#060b16" />
              {(() => {
                const W = 560;
                const H = 255;
                const padL = 44;
                const padR = 16;
                const padT = 16;
                const padB = 30;
                const minY = -14;
                const maxY = 18;
                const mx = (x: number) => padL + x * (W - padL - padR);
                const my = (y: number) =>
                  padT + ((maxY - Math.max(minY, Math.min(maxY, y))) / (maxY - minY)) * (H - padT - padB);

                const mkPath = (arr: number[]) =>
                  mfResult.gridX
                    .map((x, i) => `${i === 0 ? 'M' : 'L'}${mx(x).toFixed(1)},${my(arr[i]).toFixed(1)}`)
                    .join(' ');

                const upper = mfResult.gridX.map(
                  (x, i) => `${mx(x).toFixed(1)},${my(mfResult.coKrigMean[i] + 1.96 * mfResult.coKrigStd[i]).toFixed(1)}`
                );
                const lower = [...mfResult.gridX]
                  .reverse()
                  .map((x, revIdx) => {
                    const i = mfResult.gridX.length - 1 - revIdx;
                    return `${mx(x).toFixed(1)},${my(mfResult.coKrigMean[i] - 1.96 * mfResult.coKrigStd[i]).toFixed(1)}`;
                  });
                const bandP = `M${upper.join(' L')} L${lower.join(' L')} Z`;

                return (
                  <>
                    <path d={bandP} fill="rgba(52, 211, 153, 0.18)" />
                    <path d={mkPath(mfResult.trueLF)} fill="none" stroke="#64748b" strokeWidth={1.4} strokeDasharray="3 3" />
                    <path d={mkPath(mfResult.trueHF)} fill="none" stroke="#f8fafc" strokeWidth={2.0} strokeDasharray="5 3" />
                    <path d={mkPath(mfResult.hfOnlyMean)} fill="none" stroke="#f43f5e" strokeWidth={2.0} />
                    {showNaiveRho1 && (
                      <path d={mkPath(mfResult.naiveDiffMean)} fill="none" stroke="#f59e0b" strokeWidth={1.6} strokeDasharray="4 2" />
                    )}
                    <path d={mkPath(mfResult.coKrigMean)} fill="none" stroke="#34d399" strokeWidth={2.6} />

                    {mfResult.lfPoints.map((p, i) => (
                      <circle key={`lf-${i}`} cx={mx(p.x)} cy={my(p.y)} r={3.2} fill="#94a3b8" />
                    ))}
                    {mfResult.hfPoints.map((p, i) => (
                      <circle key={`hf-${i}`} cx={mx(p.x)} cy={my(p.y)} r={5.5} fill="#34d399" stroke="#fff" strokeWidth={1.5} />
                    ))}
                    <text x={8} y={26} fontSize={9} fill="#94a3b8">+16</text>
                    <text x={8} y={my(0) + 3} fontSize={9} fill="#94a3b8">0</text>
                    <text x={8} y={H - padB} fontSize={9} fill="#94a3b8">-14</text>
                    <text x={W / 2} y={H - 8} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
                      設計パラメータ x · ネスト実験計画 D_HF ({mfResult.hfPoints.length} 点) ⊆ D_LF ({mfResult.lfPoints.length} 点)
                    </text>
                  </>
                );
              })()}
            </svg>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.75rem' }}>
              <span style={{ color: '#e2e8f0' }}>-- 真の高忠実度 z₂(x)</span>
              <span style={{ color: '#10b981', fontWeight: 700 }}>― Co-Kriging（ρ̂ 自動推定）</span>
              <span style={{ color: '#f43f5e', fontWeight: 700 }}>― 高忠実度単独 Kriging</span>
              {showNaiveRho1 && <span style={{ color: '#f59e0b', fontWeight: 700 }}>-- 固定 ρ=1 差分法</span>}
              <span style={{ color: '#94a3b8' }}>● 低忠実度 z₁(x) サンプル</span>
            </div>

            {/* MFMC Optimal Allocation & Variance Reduction Box (Peherstorfer et al., 2018) */}
            <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.82rem' }}>
              <strong>Peherstorfer et al. (2018) MFMC 制御変量（Eqs. 3.13–3.16）計算結果（予算 = 高忠実度 100 回相当）：</strong>
              <br />
              ・最適サンプル配分：高忠実度 <strong>m₀* = {mfResult.mfmc.m0HF} 回</strong> ＋ 低忠実度 <strong>m₁* = {mfResult.mfmc.m1LF} 回</strong>（コスト比 1:{costRatio}、相関 ρ₁ = {mfmcRho.toFixed(2)}）
              <br />
              ・単一 MC 比の分散比 e(MFMC)/e(MC) = <strong>{mfResult.mfmc.varianceRatio.toFixed(3)}</strong> →{' '}
              <strong>
                {mfResult.mfmc.isEfficient
                  ? `約 ${mfResult.mfmc.speedupFactor.toFixed(1)} 倍の高効率化（厳密不偏保証！）`
                  : '相関不足または高コストのため MFMC 利得なし（条件 < 1 未満未達）'}
              </strong>
            </div>
          </div>

          <div className="card sim-controls" style={{ padding: '18px 20px' }}>
            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">Co-Kriging RMSE</div>
                <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                  {mfResult.rmseCoKrig.toFixed(2)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">精単独 RMSE</div>
                <div className="metric-box-val" style={{ color: 'var(--rose)' }}>
                  {mfResult.rmseHFOnly.toFixed(2)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">固定 ρ=1 RMSE</div>
                <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                  {mfResult.rmseNaiveRho1.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>高忠実度（精 FEM）点数 n_HF</span>
                <span className="control-value">{numHF} 点</span>
              </div>
              <input
                type="range"
                min={3}
                max={8}
                step={1}
                value={numHF}
                onChange={(e) => setNumHF(parseInt(e.target.value, 10))}
              />
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>低忠実度（粗 FEM）点数 n_LF</span>
                <span className="control-value">{numLF} 点</span>
              </div>
              <input
                type="range"
                min={8}
                max={20}
                step={1}
                value={numLF}
                onChange={(e) => setNumLF(parseInt(e.target.value, 10))}
              />
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>低忠実度のスケール係数（真の 1/ρ）</span>
                <span className="control-value">{lfScaleBias.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.45}
                max={1.35}
                step={0.05}
                value={lfScaleBias}
                onChange={(e) => setLfScaleBias(parseFloat(e.target.value))}
              />
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="control-group">
                <div className="control-label">
                  <span>MFMC 相関 ρ₁</span>
                  <span className="control-value">{mfmcRho.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={0.99}
                  step={0.01}
                  value={mfmcRho}
                  onChange={(e) => setMfmcRho(parseFloat(e.target.value))}
                />
              </div>
              <div className="control-group">
                <div className="control-label">
                  <span>コスト比 c_hi/c_lo</span>
                  <span className="control-value">{costRatio}×</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={costRatio}
                  onChange={(e) => setCostRatio(parseInt(e.target.value, 10))}
                />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={showNaiveRho1}
                onChange={(e) => setShowNaiveRho1(e.target.checked)}
              />
              固定 ρ = 1（単純差分モデル）を重ねて失敗を比較する
            </label>

            <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.8rem' }}>
              <strong>観察ポイント（Kennedy & O’Hagan 2000 Sec. 4）：</strong>
              高忠実度点がわずか 4 点でも、粗モデル 12 点と自動推定 ρ̂ で結合すると真の波型を高精度に復元します。一方、スケールが 1 からズレているときに <strong>ρ = 1 と固定</strong>すると逆に誤差が悪化することも確認できます。
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: POD-ROM Singular Value Decay Lab (Benner 2015) ================= */}
      {labTab === 'pod' && (
        <div className="sim-layout">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '0.94rem' }}>
                POD-ROM 特異値スペクトル ＆ 時空場再構成（Benner, Gugercin, & Willcox, 2015）
              </strong>
              <span className={`badge ${podResult.relL2ErrorPct < 2 ? 'badge-beginner' : 'badge-amber'}`}>
                r = {podModes} モード：捕捉エネルギー {podResult.energyCapturedPct.toFixed(2)}% / 相対 L₂ 誤差 {podResult.relL2ErrorPct.toFixed(2)}%
              </span>
            </div>

            {/* Singular value decay log bar chart */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                特異値 σ_k の対数減衰（緑＝採用 r モード、灰＝切り捨てモード）· 99.9% エネルギー到達には r = {podResult.modesFor999} モード必要
              </div>
              <svg viewBox="0 0 560 130" style={{ width: '100%', height: 'auto' }}>
                <rect x={0} y={0} width={560} height={130} rx={8} fill="#060b16" />
                {(() => {
                  const maxS = Math.max(1e-6, podResult.singularValues[0]);
                  const barW = 24;
                  const gap = 5;
                  return podResult.singularValues.slice(0, 16).map((sv, idx) => {
                    const logNorm = Math.max(0.03, (Math.log10(Math.max(sv / maxS, 1e-5)) + 5) / 5);
                    const h = logNorm * 88;
                    const x = 42 + idx * (barW + gap);
                    const active = idx < podModes;
                    return (
                      <g key={idx}>
                        <rect
                          x={x}
                          y={104 - h}
                          width={barW}
                          height={h}
                          rx={3}
                          fill={active ? '#34d399' : '#334155'}
                        />
                        <text x={x + barW / 2} y={120} fontSize={8.5} fill="#94a3b8" textAnchor="middle">
                          {idx + 1}
                        </text>
                      </g>
                    );
                  });
                })()}
                <text x={8} y={24} fontSize={8.5} fill="#94a3b8">10⁰</text>
                <text x={8} y={64} fontSize={8.5} fill="#94a3b8">10⁻²</text>
                <text x={8} y={104} fontSize={8.5} fill="#94a3b8">10⁻⁵</text>
              </svg>
            </div>

            {/* Side-by-side True vs Rank-r POD Space-Time Heatmaps */}
            <div className="grid-2" style={{ gap: 12 }}>
              {[
                { title: '高忠実度スナップショット真値 X(x, t)', data: podResult.trueField },
                { title: `POD ランク r = ${podModes} 再構成場 X_r(x, t)`, data: podResult.reconField },
              ].map((panel) => (
                <div key={panel.title}>
                  <div style={{ fontSize: '0.77rem', fontWeight: 700, marginBottom: 4 }}>{panel.title}</div>
                  <svg viewBox="0 0 260 155" style={{ width: '100%', height: 'auto' }}>
                    <rect x={0} y={0} width={260} height={155} rx={8} fill="#060b16" />
                    {panel.data.map((row, ti) =>
                      row.map((val, xi) => {
                        const norm = (val + 0.5) / 1.7;
                        const [r, g, b] = thermalColor(norm);
                        const cw = 224 / podResult.nx;
                        const ch = 114 / podResult.nt;
                        return (
                          <rect
                            key={`${ti}-${xi}`}
                            x={24 + xi * cw}
                            y={10 + ti * ch}
                            width={cw + 0.5}
                            height={ch + 0.5}
                            fill={`rgb(${r},${g},${b})`}
                          />
                        );
                      })
                    )}
                    <text x={136} y={144} fontSize={9} fill="#cbd5e1" textAnchor="middle">
                      空間座標 x (0 → 1)
                    </text>
                    <text x={12} y={70} fontSize={9} fill="#cbd5e1" textAnchor="middle" transform="rotate(-90 12 70)">
                      時間 t
                    </text>
                  </svg>
                </div>
              ))}
            </div>
          </div>

          <div className="card sim-controls" style={{ padding: '18px 20px' }}>
            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">99.9% 必要モード</div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  r = {podResult.modesFor999}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">相対 L₂ 誤差</div>
                <div className="metric-box-val" style={{ color: podResult.relL2ErrorPct < 2 ? 'var(--emerald)' : 'var(--rose)' }}>
                  {podResult.relL2ErrorPct.toFixed(2)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">データ圧縮率</div>
                <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                  {podResult.compressionRatio.toFixed(1)}×
                </div>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>物理方程式タイプ（特異値減衰の劇的な差を比較）</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className={`btn-secondary btn-sm ${podPde === 'diffusive' ? 'active-pill' : ''}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setPodPde('diffusive')}
                >
                  拡散支配（熱伝導 PDE）
                </button>
                <button
                  className={`btn-secondary btn-sm ${podPde === 'advection' ? 'active-pill' : ''}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setPodPde('advection')}
                >
                  移流支配（移動パルス波）
                </button>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>採用 POD 基底モード数 r</span>
                <span className="control-value">r = {podModes} / {podResult.nt}</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={podModes}
                onChange={(e) => setPodModes(parseInt(e.target.value, 10))}
              />
            </div>

            <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.81rem' }}>
              <strong>Benner et al. (2015) の本質を体感：</strong>
              <br />
              ・<strong>「拡散支配（熱伝導）」</strong>では特異値が急落するため、わずか <strong>r = 2〜3 モード</strong>で時空場をほぼ完璧（誤差 1% 未満）に再構成できます。
              <br />
              ・<strong>「移流支配（移動パルス波）」</strong>へ切り替えると、r = 3 では波の軌跡に偽の縞模様（振動誤差）が残り、99.9% エネルギー到達に多数のモードを要する「Kolmogorov n-幅の壁」を直感的に確認できます！
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
