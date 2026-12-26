import React, { useMemo, useState } from 'react';
import {
  Atom,
  Activity,
  Waves,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  DIELECTRIC_MATERIALS,
  solveMicrowaveCFD,
} from '../simulators/femSurrogateEngine';
import { solveThermoMech } from '../simulators/thermoMechEngine';
import { PageId } from '../types';

interface MultiscaleProjectWorkshopProps {
  onNavigate: (page: PageId) => void;
}

interface SolventCase {
  id: string;
  label: string;
  cosmoGammaInf: number; // activity coefficient at infinite dilution (solubility score)
  epsReal: number;
  tanDelta: number;
  mdViscosityMpaS: number;
  mdDiffusion1e9: number; // 10^-9 m^2/s
  kThermal: number;
  note: string;
}

const SOLVENT_CASES: SolventCase[] = [
  {
    id: 'water',
    label: '水 (H₂O) — グリーン標準溶媒',
    cosmoGammaInf: 8.4,
    epsReal: 78.0,
    tanDelta: 0.12,
    mdViscosityMpaS: 0.89,
    mdDiffusion1e9: 2.3,
    kThermal: 0.60,
    note: '高 ε\' により媒質内波長が短くホットスポットが出やすいが、高熱伝導率で安全域を作りやすい。',
  },
  {
    id: 'ethanol',
    label: 'エタノール (C₂H₅OH) — 高吸収・高溶解',
    cosmoGammaInf: 1.6,
    epsReal: 24.3,
    tanDelta: 0.25,
    mdViscosityMpaS: 1.07,
    mdDiffusion1e9: 1.1,
    kThermal: 0.17,
    note: '有機基質の溶解性（低 γ∞）と高 tan δ による急速加熱が強み。流速が低いと温度ムラ ΔT が増大しやすい。',
  },
  {
    id: 'acetone',
    label: 'アセトン — 低粘度・深部浸透型',
    cosmoGammaInf: 1.2,
    epsReal: 20.7,
    tanDelta: 0.054,
    mdViscosityMpaS: 0.31,
    mdDiffusion1e9: 4.5,
    kThermal: 0.16,
    note: '低粘度で拡散が速く、浸透深さ D_p が大きいため均一加熱に優れるが、大パワーが必要。',
  },
];

export const MultiscaleProjectWorkshop: React.FC<MultiscaleProjectWorkshopProps> = ({
  onNavigate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [solventId, setSolventId] = useState<string>('ethanol');
  const [targetOutletC, setTargetOutletC] = useState<number>(65);
  const [powerW, setPowerW] = useState<number>(130);
  const [flowCmS, setFlowCmS] = useState<number>(1.4);
  const [reactorWallMat, setReactorWallMat] = useState<'borosilicate' | 'alumina' | 'sus304'>('borosilicate');
  const [verifiedOpt, setVerifiedOpt] = useState<boolean>(false);

  const solvent = SOLVENT_CASES.find((s) => s.id === solventId) ?? SOLVENT_CASES[1];

  // Stage 3: Live Coupled FEM (MW × CFD + Thermal Stress) driven by Stage 1 & 2 properties!
  const femRes = useMemo(
    () =>
      solveMicrowaveCFD({
        materialId: solvent.id,
        freqGHz: 2.45,
        powerW,
        flowVelocityCmS: flowCmS,
        epsReal: solvent.epsReal,
        tanDelta: solvent.tanDelta,
        standingWaveRatio: 0.65,
        meshLevel: 'fine',
        solverMode: 'monolithic',
        tempDependentLoss: true,
      }),
    [solvent, powerW, flowCmS]
  );

  const stressRes = useMemo(
    () =>
      solveThermoMech({
        materialId: reactorWallMat,
        heatPowerFactor: Math.max(0.4, Math.min(2.2, (femRes.maxTempC - 25) / 55)),
        hotspotPosX: 0.5,
        boundary: 'clamped-both',
        ambientCoolH: 340,
        deformScale: 60,
      }),
    [reactorWallMat, femRes.maxTempC]
  );

  // Stage 4: Fast Surrogate / Grid Optimization over (Power, Flow) to hit targetOutletC with min ΔT!
  const optimalCandidate = useMemo(() => {
    let best = {
      powerW: 120,
      flowCmS: 1.5,
      outletC: 60,
      deltaT: 25,
      maxT: 75,
      score: Infinity,
    };
    for (let p = 40; p <= 240; p += 20) {
      for (let v = 0.4; v <= 3.6; v += 0.4) {
        const r = solveMicrowaveCFD({
          materialId: solvent.id,
          freqGHz: 2.45,
          powerW: p,
          flowVelocityCmS: v,
          epsReal: solvent.epsReal,
          tanDelta: solvent.tanDelta,
          standingWaveRatio: 0.65,
          meshLevel: 'coarse', // fast surrogate-like proxy sweep
          solverMode: 'monolithic',
        });
        const tempErr = Math.abs(r.outletAvgTempC - targetOutletC);
        const penalty = r.maxTempC > 115 ? 40 : 0;
        const score = tempErr * 1.8 + r.nonUniformityC * 0.45 + penalty;
        if (score < best.score) {
          best = {
            powerW: p,
            flowCmS: Number(v.toFixed(1)),
            outletC: r.outletAvgTempC,
            deltaT: r.nonUniformityC,
            maxT: r.maxTempC,
            score,
          };
        }
      }
    }
    return best;
  }, [solvent, targetOutletC]);

  // High-fidelity V&V re-check on optimal candidate (fine mesh + ε''(T) strong coupling!)
  const vvCheck = useMemo(
    () =>
      solveMicrowaveCFD({
        materialId: solvent.id,
        freqGHz: 2.45,
        powerW: optimalCandidate.powerW,
        flowVelocityCmS: optimalCandidate.flowCmS,
        epsReal: solvent.epsReal,
        tanDelta: solvent.tanDelta,
        standingWaveRatio: 0.65,
        meshLevel: 'fine',
        solverMode: 'monolithic',
        tempDependentLoss: true,
      }),
    [solvent, optimalCandidate]
  );

  const stepsMeta = [
    { num: 1 as const, label: '① DFT / COSMO-RS', sub: '溶媒選定・誘電率', icon: <Atom size={14} /> },
    { num: 2 as const, label: '② MD 物性抽出', sub: '粘度・拡散・Re', icon: <Activity size={14} /> },
    { num: 3 as const, label: '③ FEM 連成検証', sub: 'MW×CFD＋熱応力', icon: <Waves size={14} /> },
    { num: 4 as const, label: '④ サロゲート逆設計', sub: '最適条件＋FEM検算', icon: <Sparkles size={14} /> },
  ];

  const dielectricRef = DIELECTRIC_MATERIALS.find((m) => m.id === solvent.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="badge badge-beginner">一気通貫・模擬プロジェクト演習</span>
            <h2 style={{ margin: '6px 0 4px', fontSize: '1.08rem' }}>
              プロジェクト課題：マイクロ波連続フロー反応器のマルチスケール最適設計
            </h2>
            <p className="text-secondary" style={{ fontSize: '0.84rem', margin: 0 }}>
              分子スケール（COSMO-RS・MD）で算出した溶媒物性をそのまま連続体 FEM（マイクロ波×CFD・熱応力）へバトンリレーし、最後にサロゲート探索＋高忠実度検算（V&amp;V）で目標出口温度を達成する一連のワークフローを体験します。
            </p>
          </div>
        </div>

        {/* 4-Step Pipeline Stepper */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 8,
            marginTop: 14,
          }}
        >
          {stepsMeta.map((s) => (
            <button
              key={s.num}
              className={`btn-secondary ${step === s.num ? 'active-pill' : ''}`}
              style={{
                justifyContent: 'flex-start',
                padding: '10px 12px',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 2,
              }}
              onClick={() => setStep(s.num)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: '0.82rem' }}>
                {s.icon} {s.label}
              </span>
              <span style={{ fontSize: '0.71rem', opacity: 0.8 }}>{s.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stage 1: DFT / COSMO-RS */}
      {step === 1 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0 }}>Step 1：DFT / COSMO-RS による溶媒スクリーニングと誘電物性取得</h3>
          <p className="text-secondary" style={{ fontSize: '0.86rem', margin: 0 }}>
            有機合成反応の基質をよく溶かし（無限希釈活量係数 γ∞ が小さい）、かつ 2.45 GHz マイクロ波を効率よく吸収する候補溶媒を選択してください。
          </p>
          <div className="grid-3">
            {SOLVENT_CASES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`card ${solventId === s.id ? 'glossary-highlight' : ''}`}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  padding: '14px 16px',
                  borderColor: solventId === s.id ? 'var(--accent)' : undefined,
                }}
                onClick={() => {
                  setSolventId(s.id);
                  setVerifiedOpt(false);
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 6 }}>{s.label}</div>
                <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent)', marginBottom: 6 }}>
                  γ∞ = {s.cosmoGammaInf.toFixed(1)} · ε&apos; = {s.epsReal} · tan δ = {s.tanDelta}
                </div>
                <div className="text-muted" style={{ fontSize: '0.76rem' }}>{s.note}</div>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn-ghost btn-sm" onClick={() => onNavigate('cosmo')}>
              COSMO-RS ラボで σ-profile を詳しく見る →
            </button>
            <button className="btn-primary btn-sm" onClick={() => setStep(2)}>
              この溶媒物性を Step 2 (MD) へ渡す <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Stage 2: MD Transport Extraction */}
      {step === 2 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0 }}>Step 2：MD シミュレーションによる輸送物性（粘度 μ・拡散係数 D・熱伝導率 k）抽出</h3>
          <p className="text-secondary" style={{ fontSize: '0.86rem', margin: 0 }}>
            選択した <strong>{solvent.label}</strong> に対して古典 MD（MSD の Einstein 関係式 ＆ Green-Kubo 関係式）で求めた輸送物性と、設計目標温度を確認します。
          </p>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">MD 動的粘度 μ</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {solvent.mdViscosityMpaS.toFixed(2)} mPa·s
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">自己拡散係数 D (MSD)</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {solvent.mdDiffusion1e9.toFixed(1)} ×10⁻⁹ m²/s
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">熱伝導率 k / 密度 ρ</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                {solvent.kThermal} W/mK · {dielectricRef?.density ?? 800} kg/m³
              </div>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>プロセス設計目標：流出口の平均目標温度 T_target</span>
              <span className="control-value">{targetOutletC} °C</span>
            </div>
            <input
              type="range"
              min={45}
              max={85}
              step={5}
              value={targetOutletC}
              onChange={(e) => {
                setTargetOutletC(parseInt(e.target.value, 10));
                setVerifiedOpt(false);
              }}
            />
          </div>

          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.82rem' }}>
            <strong>バトンリレー完了：</strong> 分子スケール物性（ε&apos;={solvent.epsReal}, tan δ={solvent.tanDelta}, μ={solvent.mdViscosityMpaS} mPa·s, k={solvent.kThermal} W/mK）が
            そのまま Step 3 の連続体 FEM 連成方程式（Maxwell + Navier-Stokes + 伝熱）の入力パラメータにセットされました。
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn-secondary btn-sm" onClick={() => setStep(1)}>
              ← Step 1 へ戻る
            </button>
            <button className="btn-primary btn-sm" onClick={() => setStep(3)}>
              物性を FEM 連成シミュレーションへ渡す <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Stage 3: Coupled FEM (MW × CFD + Thermal Stress) */}
      {step === 3 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0 }}>Step 3：FEM マルチフィジックス連成（マイクロ波 × CFD ＆ 反応管の熱応力チェック）</h3>
          <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>
            Step 1–2 の <strong>{solvent.label}</strong> を使い、手動で入力パワーと流速を調整して「出口温度 ≈ {targetOutletC} °C・温度ムラ ΔT 最小・反応管の熱応力安全率 S_F &gt; 1.5」を満たせるか試してみましょう。
          </p>

          <div className="grid-2" style={{ gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="control-group">
                <div className="control-label">
                  <span>マイクロ波パワー P</span>
                  <span className="control-value">{powerW} W</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={240}
                  step={10}
                  value={powerW}
                  onChange={(e) => setPowerW(parseInt(e.target.value, 10))}
                />
              </div>
              <div className="control-group">
                <div className="control-label">
                  <span>CFD 層流流速 v (Re = {femRes.reynoldsNumber.toFixed(0)})</span>
                  <span className="control-value">{flowCmS.toFixed(1)} cm/s</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={3.8}
                  step={0.1}
                  value={flowCmS}
                  onChange={(e) => setFlowCmS(parseFloat(e.target.value))}
                />
              </div>
              <div className="control-group">
                <label className="control-label">反応管壁の材料（熱応力評価）</label>
                <div className="preset-row">
                  {(
                    [
                      ['borosilicate', 'パイレックスガラス'],
                      ['alumina', 'アルミナ管'],
                      ['sus304', 'SUS304 管'],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      className={`btn-secondary btn-sm ${reactorWallMat === id ? 'active-pill' : ''}`}
                      onClick={() => setReactorWallMat(id)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">流出口平均温度</div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                    {femRes.outletAvgTempC.toFixed(1)} °C
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">温度ムラ ΔT</div>
                  <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                    {femRes.nonUniformityC.toFixed(1)} K
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">管壁 安全率 S_F</div>
                  <div
                    className="metric-box-val"
                    style={{ color: stressRes.safetyFactor < 1.5 ? 'var(--rose)' : 'var(--emerald)' }}
                  >
                    {stressRes.safetyFactor.toFixed(2)}
                  </div>
                </div>
              </div>

              <div
                className={`callout ${stressRes.isFailureRisk ? 'callout-rose' : 'callout-emerald'}`}
                style={{ margin: 0, fontSize: '0.8rem' }}
              >
                {stressRes.isFailureRisk ? (
                  <>
                    <AlertTriangle size={14} style={{ verticalAlign: 'middle' }} />{' '}
                    <strong>管壁の熱応力超過！</strong> 最大 {stressRes.maxVonMisesMPa.toFixed(0)} MPa（S_F = {stressRes.safetyFactor.toFixed(2)}）。流速を上げるか材料を変更してください。
                  </>
                ) : (
                  <>
                    <strong>FEM 連成健全性 OK：</strong> 波長解像度 λ_m/h = {femRes.elementsPerWavelength.toFixed(1)}、最大温度 {femRes.maxTempC.toFixed(1)} °C、最大熱応力 {stressRes.maxVonMisesMPa.toFixed(0)} MPa。
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn-secondary btn-sm" onClick={() => setStep(2)}>
              ← Step 2 へ戻る
            </button>
            <button className="btn-primary btn-sm" onClick={() => setStep(4)}>
              Step 4 (サロゲート自動最適探索＋V&amp;V) へ <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Stage 4: Surrogate Optimization + High-Fidelity V&V */}
      {step === 4 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0 }}>Step 4：サロゲート逆設計 ＆ 高忠実度 FEM 最終検算（V&amp;V）</h3>
          <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>
            <strong>{solvent.label}</strong> で目標出口温度 <strong>{targetOutletC} °C</strong> を達成しつつ温度ムラ ΔT を最小化する運転条件をサロゲート探索で自動抽出し、高解像度＋強連成 FEM で最終検算します。
          </p>

          <div className="grid-2" style={{ gap: 14 }}>
            <div className="callout" style={{ margin: 0 }}>
              <strong>① サロゲート高速探索による推奨最適条件</strong>
              <div className="mono" style={{ marginTop: 6, fontSize: '0.85rem' }}>
                最適パワー P* = <strong>{optimalCandidate.powerW} W</strong>
                <br />
                最適流速 v* = <strong>{optimalCandidate.flowCmS.toFixed(1)} cm/s</strong>
                <br />
                サロゲート予測：出口 {optimalCandidate.outletC.toFixed(1)} °C · ΔT = {optimalCandidate.deltaT.toFixed(1)} K
              </div>
            </div>

            <div className="callout callout-emerald" style={{ margin: 0 }}>
              <strong>② 高忠実度 FEM（細かいメッシュ＋ε&quot;(T)強連成）検算結果</strong>
              <div className="mono" style={{ marginTop: 6, fontSize: '0.85rem' }}>
                厳密 FEM 出口温度 = <strong>{vvCheck.outletAvgTempC.toFixed(1)} °C</strong>（予測差{' '}
                {Math.abs(vvCheck.outletAvgTempC - optimalCandidate.outletC).toFixed(1)} K）
                <br />
                厳密 FEM 温度ムラ ΔT = <strong>{vvCheck.nonUniformityC.toFixed(1)} K</strong>
                <br />
                DOF = {vvCheck.dofCount.toLocaleString()} · λ_m/h = {vvCheck.elementsPerWavelength.toFixed(1)} · {vvCheck.iterations} 反復で収束
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => setStep(3)}>
                ← Step 3 へ戻る
              </button>
              <button
                className="btn-primary btn-sm"
                onClick={() => {
                  setPowerW(optimalCandidate.powerW);
                  setFlowCmS(optimalCandidate.flowCmS);
                  setVerifiedOpt(true);
                }}
              >
                <ShieldCheck size={15} /> この最適条件を採用してプロジェクト完了！
              </button>
            </div>
            <button className="btn-ghost btn-sm" onClick={() => onNavigate('surrogate')}>
              サロゲート専用ラボをひらく →
            </button>
          </div>

          {verifiedOpt && (
            <div className="callout callout-emerald" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>
                <strong>マルチスケール設計プロジェクト達成！</strong> 分子（COSMO-RS/MD）→ 連続体（MW×CFD・熱応力 FEM）→ サロゲート最適化 → 高忠実度 FEM 検算（V&amp;V）の一気通貫ループを完走しました。
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
