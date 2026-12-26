import React, { useMemo, useState } from 'react';
import { Atom, Compass, AlertTriangle, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { DifficultyLevel } from '../types';
import {
  runHNNComparison,
  runPINNExperiment,
  runSINDyDiscovery,
} from '../simulators/pimlEngine';

interface PIMLSimulatorProps {
  level: DifficultyLevel;
}

export const PIMLSimulator: React.FC<PIMLSimulatorProps> = ({ level }) => {
  const [subTab, setSubTab] = useState<'pinn' | 'hnn-sindy'>('pinn');

  // Sub-Lab 1: PINN vs Pure Data-Driven (+ Wang 2021 Gradient Pathology & Lagaris 1998 Hard-BC)
  const [omega0, setOmega0] = useState<number>(2.8);
  const [damping, setDamping] = useState<number>(0.18);
  const [lambdaPde, setLambdaPde] = useState<number>(4.0);
  const [noiseStd, setNoiseStd] = useState<number>(0.08);
  const [numSensors, setNumSensors] = useState<number>(10);
  const [curriculumMode, setCurriculumMode] = useState<boolean>(false);
  const [hardBcAnneal, setHardBcAnneal] = useState<boolean>(false);

  // Sub-Lab 2: HNN (+ Greydanus 2019 Real Pendulum Friction Limitation) + SINDy (+ TVR toggle)
  const [q0, setQ0] = useState<number>(1.6);
  const [realFrictionMode, setRealFrictionMode] = useState<boolean>(false);
  const [sindyThreshold, setSindyThreshold] = useState<number>(0.18);
  const [sindyNoise, setSindyNoise] = useState<number>(0.12);
  const [sindyTvReg, setSindyTvReg] = useState<boolean>(true);

  const pinnRes = useMemo(
    () =>
      runPINNExperiment({
        omega0,
        damping,
        lambdaPde,
        noiseStd,
        numSensors,
        curriculumMode,
        hardBcAnneal,
      }),
    [omega0, damping, lambdaPde, noiseStd, numSensors, curriculumMode, hardBcAnneal]
  );

  const hnnRes = useMemo(
    () => runHNNComparison(q0, 0.05, realFrictionMode ? 0.14 : 0),
    [q0, realFrictionMode]
  );
  const sindyRes = useMemo(
    () => runSINDyDiscovery(sindyThreshold, sindyNoise, sindyTvReg),
    [sindyThreshold, sindyNoise, sindyTvReg]
  );

  // PINN SVG mapping
  const W = 540;
  const H = 235;
  const pL = 42;
  const pR = 14;
  const pT = 16;
  const pB = 30;
  const iW = W - pL - pR;
  const iH = H - pT - pB;
  const mapT = (t: number) => pL + (t / 5.0) * iW;
  const mapU = (u: number) => pT + ((1.6 - Math.max(-1.6, Math.min(1.6, u))) / 3.2) * iH;

  const makePath = (arr: number[]) =>
    arr.map((u, i) => `${i === 0 ? 'M' : 'L'} ${mapT(pinnRes.tGrid[i]).toFixed(1)} ${mapU(u).toFixed(1)}`).join(' ');

  // HNN Phase Space SVG mapping
  const HW = 360;
  const HH = 230;
  const hPad = 30;
  const mapQ = (q: number) => hPad + ((Math.max(-2.6, Math.min(2.6, q)) + 2.6) / 5.2) * (HW - 2 * hPad);
  const mapP = (p: number) => hPad + ((2.6 - Math.max(-2.6, Math.min(2.6, p))) / 5.2) * (HH - 2 * hPad);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="preset-row">
          <button
            type="button"
            className={`btn-secondary btn-sm ${subTab === 'pinn' ? 'active-pill' : ''}`}
            onClick={() => setSubTab('pinn')}
          >
            <Atom size={15} /> ① PINN vs 純データ駆動（勾配病理・Hard-BC・外挿）
          </button>
          <button
            type="button"
            className={`btn-secondary btn-sm ${subTab === 'hnn-sindy' ? 'active-pill' : ''}`}
            onClick={() => setSubTab('hnn-sindy')}
          >
            <Compass size={15} /> ② 帰納バイアス HNN（保存＆摩擦限界）＆ SINDy
          </button>
        </div>
        <span className="badge badge-advanced">共有 PDF 5 報準拠ラボ</span>
      </div>

      {subTab === 'pinn' && (
        <>
          <div className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Sparkles size={13} /> 1 クリック実験プリセット：
            </span>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => {
                setOmega0(2.8);
                setDamping(0.18);
                setLambdaPde(4.0);
                setCurriculumMode(false);
                setHardBcAnneal(false);
              }}
            >
              ✅ 標準 PINN（外挿改善）
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => {
                setOmega0(5.6);
                setDamping(0.12);
                setLambdaPde(10.0);
                setCurriculumMode(false);
                setHardBcAnneal(false);
              }}
            >
              ⚠ 高周波・O(ω₀⁴) 勾配病理崩壊（Wang 2021）
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => {
                setOmega0(5.6);
                setDamping(0.12);
                setLambdaPde(10.0);
                setCurriculumMode(true);
                setHardBcAnneal(true);
              }}
            >
              🛡️ Hard-BC (Lagaris 1998) ＋ 勾配均衡化 (Wang 2021) で克服！
            </button>
          </div>

          <div className="lab-grid">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <strong style={{ fontSize: '0.92rem' }}>物理・学習パラメータ（減衰調和振動子 ODE）</strong>

              <div className="control-group">
                <label className="control-label">
                  <span>物理残差重み λ_PDE（0 = 純データ駆動）</span>
                  <span className="mono">λ = {lambdaPde.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={16}
                  step={0.5}
                  value={lambdaPde}
                  onChange={(e) => setLambdaPde(Number(e.target.value))}
                />
              </div>

              <div className="control-group">
                <label className="control-label">
                  <span>固有振動数 ω₀（大＝勾配比 O(ω₀⁴) が急増）</span>
                  <span className="mono">ω₀ = {omega0.toFixed(1)} rad/s</span>
                </label>
                <input
                  type="range"
                  min={1.6}
                  max={6.0}
                  step={0.2}
                  value={omega0}
                  onChange={(e) => setOmega0(Number(e.target.value))}
                />
              </div>

              <div className="control-group">
                <label className="control-label">
                  <span>真の減衰比 ζ（逆問題で自動推定対象）</span>
                  <span className="mono">ζ = {damping.toFixed(2)}</span>
                </label>
                <input
                  type="range"
                  min={0.06}
                  max={0.45}
                  step={0.02}
                  value={damping}
                  onChange={(e) => setDamping(Number(e.target.value))}
                />
              </div>

              {level !== 'beginner' && (
                <>
                  <div className="control-group">
                    <label className="control-label">
                      <span>センサー観測点数（t ∈ [0, 1.8] のみ）</span>
                      <span className="mono">{numSensors} 点</span>
                    </label>
                    <input
                      type="range"
                      min={6}
                      max={18}
                      step={1}
                      value={numSensors}
                      onChange={(e) => setNumSensors(Number(e.target.value))}
                    />
                  </div>
                  <div className="control-group">
                    <label className="control-label">
                      <span>センサー観測ノイズ σ</span>
                      <span className="mono">{noiseStd.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min={0.01}
                      max={0.2}
                      step={0.01}
                      value={noiseStd}
                      onChange={(e) => setNoiseStd(Number(e.target.value))}
                    />
                  </div>
                </>
              )}

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.8rem',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: hardBcAnneal ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-subtle)',
                  border: `1px solid ${hardBcAnneal ? 'rgba(16, 185, 129, 0.45)' : 'var(--border-color)'}`,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={hardBcAnneal}
                  onChange={(e) => setHardBcAnneal(e.target.checked)}
                />
                <span>
                  <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                  <strong>Hard-BC 試行解 Ψ_t = 1 + g(t)N ＋ LR Annealing</strong>（Lagaris 1998 / Wang 2021）
                </span>
              </label>

              {level === 'advanced' && (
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
                  <input
                    type="checkbox"
                    checked={curriculumMode}
                    onChange={(e) => setCurriculumMode(e.target.checked)}
                  />
                  <span>
                    <strong>高密度配置＋時間因果重み付け</strong>（Krishnapriyan 2021 / Cuomo 2022）
                  </span>
                </label>
              )}

              <div
                className={`callout ${pinnRes.spectralBiasWarning ? 'callout-rose' : 'callout-emerald'}`}
                style={{ margin: 0, fontSize: '0.8rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                  {pinnRes.spectralBiasWarning ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                  {pinnRes.spectralBiasWarning
                    ? 'Wang (2021) O(ω₀⁴) 勾配病理・境界条件無視を検知'
                    : hardBcAnneal && lambdaPde > 0
                      ? 'Lagaris (1998) Hard-BC ＋ Wang (2021) 勾配均衡化が稼働中'
                      : '物理法則による外挿ロック'}
                </div>
                {pinnRes.spectralBiasWarning
                  ? `PDE 残差勾配が初期・境界勾配の約 ${Math.round(pinnRes.gradImbalanceRatio)} 倍へ肥大化し、境界条件誤差 |u(0)−1| = ${pinnRes.icError.toFixed(3)} のスリップが生じています。「Hard-BC ＋ LR Annealing」をオンにして劇的改善を確認してください。`
                  : hardBcAnneal && lambdaPde > 0
                    ? `試行解 Ψ_t(t) = 1 + (1−e⁻²·⁶ᵗ)² N(t) により初期条件 u(0)=1, u'(0)=0 の誤差が厳密 0.000 にロックされ、さらに O(ω₀⁴) スケーリング均衡化で高周波外挿も安定します。`
                    : 't > 1.8 の未来領域にはセンサーデータが 1 点もありませんが、物理残差損失 λ_PDE により減衰振動の厳密軌道へロックされます。'}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-label">純データ駆動 外挿 RMSE</div>
                  <div className="metric-value mono" style={{ color: 'var(--rose)' }}>
                    {pinnRes.dataOnlyExtrapRmse.toFixed(3)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">PINN 外挿 RMSE</div>
                  <div
                    className="metric-value mono"
                    style={{ color: pinnRes.pinnExtrapRmse < 0.08 ? 'var(--emerald)' : 'var(--amber)' }}
                  >
                    {pinnRes.pinnExtrapRmse.toFixed(3)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">PDE / BC 勾配比（Wang 2021）</div>
                  <div
                    className="metric-value mono"
                    style={{
                      color:
                        pinnRes.gradImbalanceRatio > 80
                          ? 'var(--rose)'
                          : hardBcAnneal && lambdaPde > 0
                            ? 'var(--emerald)'
                            : 'var(--accent)',
                    }}
                  >
                    {lambdaPde <= 0
                      ? '— (PDE なし)'
                      : hardBcAnneal
                        ? '1.0× (Hard-BC 均衡)'
                        : `${pinnRes.gradImbalanceRatio.toFixed(0)}×`}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">初期条件誤差 |u(0)−1| ／ 推定 ζ̂</div>
                  <div className="metric-value mono" style={{ color: pinnRes.icError < 0.005 ? 'var(--emerald)' : 'var(--amber)' }}>
                    {pinnRes.icError.toFixed(3)} ／ ζ̂={pinnRes.discoveredDamping.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Wang et al. (2021) Gradient Magnitude Comparison Bar */}
              <div className="card" style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', flexWrap: 'wrap', gap: 6 }}>
                  <strong>勾配スケール比較（Wang et al., 2021：内部 PDE 残差 vs 境界・初期条件）</strong>
                  <span className="mono text-muted" style={{ fontSize: '0.74rem' }}>
                    {lambdaPde <= 0
                      ? 'PDE 残差 OFF'
                      : hardBcAnneal
                        ? '均衡比 1.0×（Hard-BC / LR Annealing）'
                        : `不均衡比 ${pinnRes.gradImbalanceRatio.toFixed(0)}×（対数表示）`}
                  </span>
                </div>
                {(() => {
                  const ratio = Math.max(1, pinnRes.gradImbalanceRatio);
                  const bcPct =
                    lambdaPde <= 0
                      ? 100
                      : hardBcAnneal
                        ? 100
                        : Math.max(6, Math.round(100 / (1 + Math.log10(ratio) * 2.4)));
                  const pdePct = lambdaPde <= 0 ? 0 : 100;
                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: '118px 1fr 68px', alignItems: 'center', gap: 8, fontSize: '0.74rem' }}>
                      <span className="mono">‖∇_θ L_PDE‖</span>
                      <div style={{ height: 10, borderRadius: 99, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pdePct}%`,
                            height: '100%',
                            background: pinnRes.gradImbalanceRatio > 80 && !hardBcAnneal ? '#fb7185' : '#34d399',
                            transition: 'width 0.25s ease',
                          }}
                        />
                      </div>
                      <span className="mono" style={{ textAlign: 'right' }}>{lambdaPde <= 0 ? '0%' : '100%'}</span>

                      <span className="mono">‖∇_θ L_BC/IC‖</span>
                      <div style={{ height: 10, borderRadius: 99, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${bcPct}%`,
                            height: '100%',
                            background: bcPct < 25 ? '#f59e0b' : '#38bdf8',
                            transition: 'width 0.25s ease',
                          }}
                        />
                      </div>
                      <span className="mono" style={{ textAlign: 'right', color: bcPct < 25 ? 'var(--rose)' : 'var(--emerald)' }}>
                        {hardBcAnneal && lambdaPde > 0 ? '厳密 0 誤差' : `${bcPct}%`}
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="card" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                  <strong style={{ fontSize: '0.88rem' }}>時間発展予測：観測域 [0, 1.8] → 未観測の外挿未来 [1.8, 5.0]</strong>
                  <div style={{ display: 'flex', gap: 10, fontSize: '0.73rem', flexWrap: 'wrap' }}>
                    <span style={{ color: '#94a3b8' }}>--- 真の物理解</span>
                    <span style={{ color: '#f43f5e', fontWeight: 700 }}>━ 純データ駆動</span>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>━ PINN ({hardBcAnneal ? 'Hard-BC' : 'Soft-BC'})</span>
                    <span style={{ color: '#f59e0b', fontWeight: 700 }}>● 観測点</span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', background: '#0f172a', borderRadius: 10 }}>
                  {/* Shaded observation region */}
                  <rect x={pL} y={pT} width={mapT(1.8) - pL} height={iH} fill="rgba(56,189,248,0.10)" />
                  <line x1={mapT(1.8)} y1={pT} x2={mapT(1.8)} y2={H - pB} stroke="#38bdf8" strokeDasharray="4 3" />
                  <text x={(pL + mapT(1.8)) / 2} y={pT + 13} fill="#7dd3fc" fontSize={9.5} textAnchor="middle" fontWeight={700}>
                    観測領域（訓練データあり）
                  </text>
                  <text x={(mapT(1.8) + W - pR) / 2} y={pT + 13} fill="#94a3b8" fontSize={9.5} textAnchor="middle" fontWeight={700}>
                    未観測の外挿領域（データゼロ・物理法則のみ）
                  </text>

                  <line x1={pL} y1={mapU(0)} x2={W - pR} y2={mapU(0)} stroke="#334155" strokeDasharray="3 3" />
                  <path d={makePath(pinnRes.exactU)} fill="none" stroke="#94a3b8" strokeWidth={2} strokeDasharray="6 4" />
                  <path d={makePath(pinnRes.dataOnlyU)} fill="none" stroke="#fb7185" strokeWidth={2.1} opacity={0.88} />
                  <path d={makePath(pinnRes.pinnU)} fill="none" stroke="#34d399" strokeWidth={2.7} />

                  {pinnRes.sensors.map((s, idx) => (
                    <circle key={idx} cx={mapT(s.t)} cy={mapU(s.u)} r={4.2} fill="#f59e0b" stroke="#ffffff" strokeWidth={1.1} />
                  ))}

                  <text x={pL + iW / 2} y={H - 6} fill="#94a3b8" fontSize={10} textAnchor="middle">
                    時間 t (0 → 5.0 s)
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </>
      )}

      {subTab === 'hnn-sindy' && (
        <div className="grid-2">
          {/* Panel A: Hamiltonian NN vs Standard NN + Real Pendulum Friction Limitation */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.94rem' }}>① 帰納バイアス：Hamiltonian NN vs 標準 NN（位相空間）</strong>
              <span className="badge badge-beginner">Greydanus et al., 2019 (PDF)</span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.8rem', margin: 0 }}>
              非線形振り子の位相空間 (q, p) 軌道。保存系では標準 NN がエネルギー漂流で発散する一方、HNN は厳密な閉軌道を保ちます。さらに下のトグルで「実測振り子の摩擦（Greydanus 2019 p. 5）」をオンにすると、保存則を硬く課す HNN の限界も体感できます。
            </p>

            <div className="control-group">
              <label className="control-label">
                <span>初期振れ角 q₀（大振幅＝強非線形）</span>
                <span className="mono">q₀ = {q0.toFixed(2)} rad</span>
              </label>
              <input
                type="range"
                min={0.6}
                max={2.3}
                step={0.1}
                value={q0}
                onChange={(e) => setQ0(Number(e.target.value))}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.79rem',
                padding: '7px 10px',
                borderRadius: 8,
                background: realFrictionMode ? 'rgba(245, 158, 11, 0.14)' : 'var(--bg-subtle)',
                border: `1px solid ${realFrictionMode ? 'rgba(245, 158, 11, 0.5)' : 'var(--border-color)'}`,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={realFrictionMode}
                onChange={(e) => setRealFrictionMode(e.target.checked)}
              />
              <span>
                <strong>実測振り子モード（微小摩擦 γ = 0.14）</strong>：Greydanus (2019) Task 3 の HNN 限界を可視化
              </span>
            </label>

            <svg viewBox={`0 0 ${HW} ${HH}`} style={{ width: '100%', height: 'auto', display: 'block', background: '#0f172a', borderRadius: 10 }}>
              <line x1={hPad} y1={mapP(0)} x2={HW - hPad} y2={mapP(0)} stroke="#334155" strokeDasharray="3 3" />
              <line x1={mapQ(0)} y1={hPad} x2={mapQ(0)} y2={HH - hPad} stroke="#334155" strokeDasharray="3 3" />
              <path
                d={hnnRes.stdOrbit.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapQ(pt.q).toFixed(1)} ${mapP(pt.p).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#fb7185"
                strokeWidth={1.7}
                opacity={0.82}
              />
              <path
                d={hnnRes.hnnOrbit.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapQ(pt.q).toFixed(1)} ${mapP(pt.p).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#34d399"
                strokeWidth={2.4}
              />
              {realFrictionMode && (
                <path
                  d={hnnRes.trueOrbit.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapQ(pt.q).toFixed(1)} ${mapP(pt.p).toFixed(1)}`).join(' ')}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth={2.1}
                  strokeDasharray="5 3"
                />
              )}
              <text x={HW / 2} y={HH - 6} fill="#94a3b8" fontSize={9.2} textAnchor="middle">
                {realFrictionMode
                  ? '緑：HNN（閉軌道固定）／ 黄破線：真の摩擦減衰渦 ／ 赤：標準 NN'
                  : '一般化座標 q（緑：HNN 厳密閉軌道 ／ 赤：標準 NN 発散）'}
              </text>
            </svg>

            {/* Total Energy E(t) / E0 Time Evolution Mini-Chart (Greydanus et al., 2019) */}
            {(() => {
              const EW = 360;
              const EH = 92;
              const ePadL = 34;
              const ePadR = 12;
              const ePadT = 14;
              const ePadB = 20;
              const E0 = Math.max(0.05, hnnRes.hnnOrbit[0].E);
              const tMaxE = hnnRes.hnnOrbit[hnnRes.hnnOrbit.length - 1].t;
              const mapET = (t: number) => ePadL + (t / tMaxE) * (EW - ePadL - ePadR);
              const mapER = (E: number) => {
                const r = Math.max(0, Math.min(2.2, E / E0));
                return ePadT + ((2.2 - r) / 2.2) * (EH - ePadT - ePadB);
              };
              const toEPath = (orb: { E: number; t: number }[]) =>
                orb.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapET(pt.t).toFixed(1)} ${mapER(pt.E).toFixed(1)}`).join(' ');
              return (
                <svg viewBox={`0 0 ${EW} ${EH}`} style={{ width: '100%', height: 'auto', display: 'block', background: '#0f172a', borderRadius: 8 }}>
                  <line x1={ePadL} y1={mapER(E0)} x2={EW - ePadR} y2={mapER(E0)} stroke="#475569" strokeDasharray="3 3" />
                  <text x={ePadL - 4} y={mapER(E0) + 3} fill="#94a3b8" fontSize={8.5} textAnchor="end">E₀</text>
                  <path d={toEPath(hnnRes.stdOrbit)} fill="none" stroke="#fb7185" strokeWidth={1.7} />
                  <path d={toEPath(hnnRes.hnnOrbit)} fill="none" stroke="#34d399" strokeWidth={2.2} />
                  {realFrictionMode && (
                    <path d={toEPath(hnnRes.trueOrbit)} fill="none" stroke="#fbbf24" strokeWidth={1.9} strokeDasharray="4 3" />
                  )}
                  <text x={EW / 2} y={EH - 5} fill="#94a3b8" fontSize={8.8} textAnchor="middle">
                    全エネルギー時間推移 E(t)/E₀（緑：HNN 一定保存 ／ 赤：標準 NN 増加{realFrictionMode ? ' ／ 黄：実摩擦減衰' : ''}）
                  </text>
                </svg>
              );
            })()}

            {realFrictionMode && (
              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.78rem' }}>
                <strong>Greydanus et al. (2019, p. 5) の本質的限界：</strong>
                現実の振り子（黄破線）は摩擦によりエネルギーの {hnnRes.trueEnergyLossPct.toFixed(0)}% を失って内側へ渦巻きますが、純粋な HNN（緑）は dH/dt ≡ 0 を構造強制しているため減衰を表現できません。散逸系では別途「散逸項 NN」との併用が必要です。
              </div>
            )}

            <div className="metrics-grid">
              <div className="metric-box">
                <div className="metric-label">HNN エネルギー誤差</div>
                <div className="metric-value mono" style={{ color: 'var(--emerald)' }}>
                  {hnnRes.hnnEnergyDriftPct.toFixed(2)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-label">標準 NN エネルギー漂流</div>
                <div className="metric-value mono" style={{ color: 'var(--rose)' }}>
                  +{hnnRes.stdEnergyDriftPct.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          {/* Panel B: SINDy Sparse Governing Equation Discovery */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.94rem' }}>② SINDy：データから支配方程式を自動発見</strong>
              <span className="badge badge-advanced">Brunton et al., 2016 (PDF)</span>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.8rem', margin: 0 }}>
              真の法則 <code className="mono">x&apos;&apos; = −1.20x − 0.35x&apos; − 0.60x³</code> のノイズ付き時系列から、6 候補項ライブラリにスパース閾値（STLSQ）を適用し、不要項を厳密 0 にして支配方程式を自動抽出します（実データでは TVR 全変動正則化微分を併用）。
            </p>

            <div className="control-group">
              <label className="control-label">
                <span>SINDy スパース閾値 λ_SINDy（係数の足切り）</span>
                <span className="mono">{sindyThreshold.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min={0.0}
                max={0.7}
                step={0.02}
                value={sindyThreshold}
                onChange={(e) => setSindyThreshold(Number(e.target.value))}
              />
            </div>

            <div className="control-group">
              <label className="control-label">
                <span>観測データノイズ σ</span>
                <span className="mono">{sindyNoise.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min={0.01}
                max={0.4}
                step={0.02}
                value={sindyNoise}
                onChange={(e) => setSindyNoise(Number(e.target.value))}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.79rem',
                padding: '7px 10px',
                borderRadius: 8,
                background: sindyTvReg ? 'rgba(16, 185, 129, 0.10)' : 'rgba(244, 63, 94, 0.12)',
                border: `1px solid ${sindyTvReg ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.45)'}`,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={sindyTvReg}
                onChange={(e) => setSindyTvReg(e.target.checked)}
              />
              <span>
                <strong>TV 正則化平滑化微分（Brunton 2016）</strong>：OFF にすると単純有限差分の O(1/Δt²) ノイズ増幅で偽項が出現！
              </span>
            </label>

            <div className="callout callout-emerald" style={{ margin: 0 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>
                自動発見された支配方程式（残存項：{sindyRes.activeCount} / 6）
              </div>
              <div className="mono" style={{ fontSize: '0.96rem', fontWeight: 800 }}>
                {sindyRes.discoveredEquation}
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>候補関数項</th>
                    <th>真の係数</th>
                    <th>通常最小二乗</th>
                    <th>SINDy スパース</th>
                  </tr>
                </thead>
                <tbody>
                  {sindyRes.terms.map((tm) => {
                    const zeroed = Math.abs(tm.sindyCoeff) < 1e-3;
                    return (
                      <tr key={tm.name}>
                        <td className="mono">{tm.name}</td>
                        <td className="mono">{tm.trueCoeff.toFixed(2)}</td>
                        <td className="mono text-muted">{tm.olsCoeff.toFixed(3)}</td>
                        <td
                          className="mono"
                          style={{
                            fontWeight: 700,
                            color: zeroed ? 'var(--text-muted)' : 'var(--emerald)',
                          }}
                        >
                          {zeroed ? '0.000 (除去)' : tm.sindyCoeff.toFixed(3)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
