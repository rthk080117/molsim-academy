import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  Sparkles,
  Snowflake,
  AlertTriangle,
} from 'lucide-react';
import {
  CGMDParams,
  CGMDState,
  createCGMDState,
  createMartiniLabState,
  DPDIntegrator,
  MartiniLabState,
  MartiniScenario,
  stepCGMD,
  stepMartiniLab,
} from '../simulators/cgmdEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const MARTINI_PHASE_EN: Record<string, string> = {
  初期化済み: 'Initialized',
  '⚠ 人工凍結中（P4 水が室温付近で結晶化：Marrink 2007 Sec. 2.5）':
    '⚠ Artificial freezing (P4 water crystallizes near room temperature: Marrink 2007 Sec. 2.5)',
  '液体水（300 K 超で融解）': 'Liquid water (melted above 300 K)',
  '低温凝固域（<248 K）': 'Low-temperature solidification (<248 K)',
  '✓ 液体維持（10% BP4 不凍水が格子配列を破壊して凍結防止）':
    '✓ Remains liquid (10% BP4 antifreeze disrupts crystal packing and prevents freezing)',
  '⚠ 過剰凝集発生（Martini 2.0 タンパク質粘着性 stickiness 欠陥）':
    '⚠ Excessive aggregation (Martini 2.0 protein stickiness artifact)',
  '凝集進行中（Martini 2.0 可溶性タンパク質）': 'Aggregation underway (Martini 2.0 soluble proteins)',
  '✓ Martini 3 正常（専用 W 水は凍結せず、可溶性タンパク質も単量体維持）':
    '✓ Martini 3 nominal (dedicated W water stays liquid and soluble proteins remain monomeric)',
};

interface CGMDSimulatorProps {
  level: DifficultyLevel;
}

type CGLabMode = 'dpd' | 'martini';

const DEFAULT_CGMD_PARAMS: CGMDParams = {
  nChains: 22,
  tailLength: 2,
  aWT: 80,
  aWH: 20,
  kT: 0.9,
  gammaDPD: 4.5,
  dtReduced: 0.025,
  integrator: 'mod-vv',
};

export const CGMDSimulator: React.FC<CGMDSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [labMode, setLabMode] = useState<CGLabMode>('dpd');

  // ==================== LAB 1: DPD (Groot & Warren, 1997) ====================
  const [params, setParams] = useState<CGMDParams>(DEFAULT_CGMD_PARAMS);
  const [running, setRunning] = useState(true);
  const [showSolvent, setShowSolvent] = useState(true);
  const [metrics, setMetrics] = useState({
    step: 0,
    temperature: 0.9,
    tempDriftPct: 0,
    floryChi: 15.7,
    floryChiPolymer: 50.5,
    schmidtNumber: 0.78,
    clusterCount: 22,
    avgClusterSize: 1.0,
    segregationIndex: 0.25,
    cgSpeedupRatio: 438,
  });

  const stateRef = useRef<CGMDState>(createCGMDState(DEFAULT_CGMD_PARAMS, 42));
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const runningRef = useRef(running);
  runningRef.current = running;
  const showSolventRef = useRef(showSolvent);
  showSolventRef.current = showSolvent;
  const labModeRef = useRef(labMode);
  labModeRef.current = labMode;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // ==================== LAB 2: Martini 2.0 vs Martini 3 + Transferability ====================
  const [martiniScenario, setMartiniScenario] = useState<MartiniScenario>('m2-water');
  const [martiniTempK, setMartiniTempK] = useState<number>(288);
  const [martiniRunning, setMartiniRunning] = useState<boolean>(true);
  const [martiniMetrics, setMartiniMetrics] = useState({
    step: 0,
    psi6Order: 0.22,
    proteinContacts: 0,
    phaseLabel: '初期化済み',
  });

  const martiniStateRef = useRef<MartiniLabState>(createMartiniLabState('m2-water', 77));
  const martiniScenarioRef = useRef(martiniScenario);
  martiniScenarioRef.current = martiniScenario;
  const martiniTempRef = useRef(martiniTempK);
  martiniTempRef.current = martiniTempK;
  const martiniRunningRef = useRef(martiniRunning);
  martiniRunningRef.current = martiniRunning;
  const martiniCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const resetWith = (nextParams: CGMDParams, seed = Math.floor(Math.random() * 10000)) => {
    setParams(nextParams);
    paramsRef.current = nextParams;
    const st = createCGMDState(nextParams, seed);
    stateRef.current = st;
    setMetrics({
      step: st.step,
      temperature: st.temperature,
      tempDriftPct: st.tempDriftPct,
      floryChi: st.floryChi,
      floryChiPolymer: st.floryChiPolymer,
      schmidtNumber: st.schmidtNumber,
      clusterCount: st.clusterCount,
      avgClusterSize: st.avgClusterSize,
      segregationIndex: st.segregationIndex,
      cgSpeedupRatio: st.cgSpeedupRatio,
    });
  };

  const applyPreset = (
    kind: 'micelle' | 'bilayer' | 'polymer-phase' | 'good-solvent' | 'euler-drift'
  ) => {
    if (kind === 'micelle') {
      resetWith(
        { nChains: 22, tailLength: 2, aWT: 80, aWH: 20, kT: 0.9, gammaDPD: 4.5, dtReduced: 0.025, integrator: 'mod-vv' },
        101
      );
    } else if (kind === 'bilayer') {
      resetWith(
        { nChains: 30, tailLength: 3, aWT: 90, aWH: 18, kT: 0.85, gammaDPD: 4.5, dtReduced: 0.025, integrator: 'mod-vv' },
        202
      );
    } else if (kind === 'polymer-phase') {
      resetWith(
        { nChains: 26, tailLength: 4, aWT: 88, aWH: 24, kT: 1.0, gammaDPD: 5.0, dtReduced: 0.025, integrator: 'mod-vv' },
        303
      );
    } else if (kind === 'euler-drift') {
      resetWith(
        { nChains: 20, tailLength: 2, aWT: 60, aWH: 22, kT: 1.0, gammaDPD: 4.5, dtReduced: 0.055, integrator: 'euler' },
        505
      );
    } else {
      resetWith(
        { nChains: 22, tailLength: 2, aWT: 28, aWH: 24, kT: 1.3, gammaDPD: 4.0, dtReduced: 0.025, integrator: 'mod-vv' },
        404
      );
    }
  };

  const switchMartiniScenario = (sc: MartiniScenario) => {
    setMartiniScenario(sc);
    martiniScenarioRef.current = sc;
    const defaultT = sc === 'm2-water' || sc === 'm2-antifreeze' ? 288 : 300;
    setMartiniTempK(defaultT);
    martiniTempRef.current = defaultT;
    const st = createMartiniLabState(sc, Math.floor(Math.random() * 10000));
    martiniStateRef.current = st;
    setMartiniMetrics({
      step: st.step,
      psi6Order: st.psi6Order,
      proteinContacts: st.proteinContacts,
      phaseLabel: st.phaseLabel,
    });
  };

  // Animation loop for Lab 1 (DPD)
  useEffect(() => {
    let rafId = 0;
    let frameCount = 0;

    const loop = () => {
      if (labModeRef.current === 'dpd') {
        const st = stateRef.current;
        if (runningRef.current) {
          stepCGMD(st, paramsRef.current, 3);
        }

        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const W = canvas.width;
            const H = canvas.height;
            const sx = W / st.boxL;
            const sy = H / st.boxL;

            ctx.fillStyle = '#060c18';
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
            ctx.lineWidth = 1;
            for (let g = 1; g < 5; g++) {
              const gx = (W * g) / 5;
              const gy = (H * g) / 5;
              ctx.beginPath();
              ctx.moveTo(gx, 0);
              ctx.lineTo(gx, H);
              ctx.moveTo(0, gy);
              ctx.lineTo(W, gy);
              ctx.stroke();
            }

            if (showSolventRef.current) {
              for (const b of st.beads) {
                if (b.type !== 'W') continue;
                ctx.beginPath();
                ctx.arc(b.x * sx, b.y * sy, 5.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
                ctx.fill();
              }
            }

            ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
            ctx.lineWidth = 2.4;
            for (const bond of st.bonds) {
              const bi = st.beads[bond.i];
              const bj = st.beads[bond.j];
              if (Math.abs(bi.x - bj.x) > st.boxL * 0.45 || Math.abs(bi.y - bj.y) > st.boxL * 0.45) {
                continue;
              }
              ctx.beginPath();
              ctx.moveTo(bi.x * sx, bi.y * sy);
              ctx.lineTo(bj.x * sx, bj.y * sy);
              ctx.stroke();
            }

            for (const b of st.beads) {
              if (b.type !== 'T') continue;
              ctx.beginPath();
              ctx.arc(b.x * sx, b.y * sy, 7.6, 0, Math.PI * 2);
              ctx.fillStyle = '#f59e0b';
              ctx.fill();
              ctx.strokeStyle = 'rgba(254, 243, 199, 0.65)';
              ctx.lineWidth = 1.2;
              ctx.stroke();
            }

            for (const b of st.beads) {
              if (b.type !== 'H') continue;
              ctx.beginPath();
              ctx.arc(b.x * sx, b.y * sy, 8.2, 0, Math.PI * 2);
              ctx.fillStyle = '#10b981';
              ctx.fill();
              ctx.strokeStyle = '#d1fae5';
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }
        }

        frameCount++;
        if (frameCount % 8 === 0) {
          setMetrics({
            step: st.step,
            temperature: st.temperature,
            tempDriftPct: st.tempDriftPct,
            floryChi: st.floryChi,
            floryChiPolymer: st.floryChiPolymer,
            schmidtNumber: st.schmidtNumber,
            clusterCount: st.clusterCount,
            avgClusterSize: st.avgClusterSize,
            segregationIndex: st.segregationIndex,
            cgSpeedupRatio: st.cgSpeedupRatio,
          });
        }
      } else {
        // Lab 2: Martini 2.0 vs Martini 3 loop
        const mst = martiniStateRef.current;
        if (martiniRunningRef.current) {
          stepMartiniLab(mst, martiniScenarioRef.current, martiniTempRef.current, 3);
        }

        const mCanvas = martiniCanvasRef.current;
        if (mCanvas) {
          const ctx = mCanvas.getContext('2d');
          if (ctx) {
            const W = mCanvas.width;
            const H = mCanvas.height;
            const sx = W / mst.boxL;
            const sy = H / mst.boxL;

            ctx.fillStyle = '#060c18';
            ctx.fillRect(0, 0, W, H);

            // Subtle lattice highlight when water is freezing in Martini 2.0
            if (martiniScenarioRef.current === 'm2-water' && martiniTempRef.current < 298) {
              ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
              ctx.lineWidth = 1.1;
              for (let i = 0; i < mst.beads.length; i++) {
                const bi = mst.beads[i];
                for (let j = i + 1; j < mst.beads.length; j++) {
                  const bj = mst.beads[j];
                  const dx = Math.abs(bi.x - bj.x);
                  const dy = Math.abs(bi.y - bj.y);
                  if (dx < 1.28 && dy < 1.28 && Math.hypot(dx, dy) < 1.25) {
                    ctx.beginPath();
                    ctx.moveTo(bi.x * sx, bi.y * sy);
                    ctx.lineTo(bj.x * sx, bj.y * sy);
                    ctx.stroke();
                  }
                }
              }
            }

            // Draw water & BP4 beads
            for (const b of mst.beads) {
              if (b.kind === 'PROT') continue;
              ctx.beginPath();
              if (b.kind === 'BP4') {
                // Larger antifreeze BP4 bead (σ = 0.57 nm vs 0.47 nm)
                ctx.arc(b.x * sx, b.y * sy, 10.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(168, 85, 247, 0.78)';
                ctx.fill();
                ctx.strokeStyle = '#e9d5ff';
                ctx.lineWidth = 1.6;
                ctx.stroke();
              } else if (b.kind === 'W3') {
                ctx.arc(b.x * sx, b.y * sy, 7.2, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(16, 185, 129, 0.42)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(167, 243, 208, 0.6)';
                ctx.lineWidth = 1;
                ctx.stroke();
              } else {
                const frozen = martiniScenarioRef.current === 'm2-water' && martiniTempRef.current < 298;
                ctx.arc(b.x * sx, b.y * sy, 7.5, 0, Math.PI * 2);
                ctx.fillStyle = frozen ? 'rgba(186, 230, 253, 0.78)' : 'rgba(56, 189, 248, 0.44)';
                ctx.fill();
                ctx.strokeStyle = frozen ? '#e0f2fe' : 'rgba(125, 211, 252, 0.55)';
                ctx.lineWidth = frozen ? 1.5 : 1;
                ctx.stroke();
              }
            }

            // Draw protein beads grouped by protId
            const protPalette = ['#f59e0b', '#fb7185', '#a78bfa', '#34d399'];
            for (const b of mst.beads) {
              if (b.kind !== 'PROT') continue;
              ctx.beginPath();
              ctx.arc(b.x * sx, b.y * sy, 9.2, 0, Math.PI * 2);
              ctx.fillStyle = protPalette[b.protId % protPalette.length];
              ctx.fill();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }
          }
        }

        frameCount++;
        if (frameCount % 8 === 0) {
          setMartiniMetrics({
            step: mst.step,
            psi6Order: mst.psi6Order,
            proteinContacts: mst.proteinContacts,
            phaseLabel: mst.phaseLabel,
          });
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const simTimeNs = (metrics.step * 0.00015).toFixed(2);
  const effectiveAtoms = stateRef.current.beads.length * 12;

  // Noid (2013) / Izvekov & Voth (2005) PMF transferability deviation from T_cal = 308 K
  const deltaTFromCal = Math.abs(martiniTempK - 308);
  const pmfTransferRisk = Math.min(100, Math.round((deltaTFromCal / 65) * 100));

  const phaseLabelText = isEn
    ? MARTINI_PHASE_EN[martiniMetrics.phaseLabel] ?? martiniMetrics.phaseLabel
    : martiniMetrics.phaseLabel;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Lab Switcher */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn-secondary btn-sm ${labMode === 'dpd' ? 'active-pill' : ''}`}
              onClick={() => setLabMode('dpd')}
            >
              <Layers size={14} />{' '}
              {t(
                'ラボ ①：2D DPD 自己集合・χ 写像・積分器安定性＆Sc（Groot & Warren 1997）',
                'Lab ①: 2D DPD Self-Assembly, χ Mapping, Integrator Stability & Sc (Groot & Warren 1997)'
              )}
            </button>
            <button
              className={`btn-secondary btn-sm ${labMode === 'martini' ? 'active-pill' : ''}`}
              onClick={() => setLabMode('martini')}
            >
              <Snowflake size={14} />{' '}
              {t(
                'ラボ ②：Martini 2.0 凍結/粘着 vs Martini 3 解消 ＆ 移植性診断',
                'Lab ②: Martini 2.0 Freezing/Stickiness vs Martini 3 Fix & Transferability'
              )}
            </button>
          </div>
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            {labMode === 'dpd'
              ? t(
                  'ソフト反発 DPD の相分離・Modified VV 対 Euler 温度ドリフト・シュミット数',
                  'Soft-repulsive DPD phase separation, Modified VV vs Euler T-drift & Schmidt number'
                )
              : t(
                  'P4 室温凍結・10% BP4 不凍水・Martini 3 タンパク質粘着解消・PMF 温度移植性',
                  'P4 room-T freezing, 10% BP4 antifreeze, Martini 3 protein stickiness fix & PMF transferability'
                )}
          </span>
        </div>
      </div>

      {/* ==================== LAB 1: DPD ==================== */}
      {labMode === 'dpd' && (
        <>
          <div className="card" style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong style={{ fontSize: '0.92rem' }}>
                  {t(
                    'メソスケール DPD 自己集合＆数値安定性プリセット（Groot & Warren, 1997）',
                    'Mesoscale DPD Self-Assembly & Stability Presets (Groot & Warren, 1997)'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  {t(
                    'a_ii = 25 k_B T（ρ=3）を基準に Flory–Huggins χ = 0.286 Δa の相分離と、Modified Velocity-Verlet 対 Euler の温度ドリフトを体験',
                    'Explore Flory–Huggins χ = 0.286 Δa phase separation (a_ii = 25 k_B T, ρ=3) and Modified Velocity-Verlet vs Euler temperature drift'
                  )}
                </div>
              </div>
              <div className="preset-row">
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('micelle')}>
                  <Sparkles size={13} /> {t('ミセル自己集合', 'Micelle Self-Assembly')}
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('bilayer')}>
                  <Layers size={13} /> {t('脂質二分子膜', 'Lipid Bilayer')}
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('polymer-phase')}>
                  {t('長鎖高分子相分離', 'Long-Chain Polymer Phase Sep.')}
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('good-solvent')}>
                  {t('良溶媒分散（低 χ）', 'Good Solvent Dispersion (Low χ)')}
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('euler-drift')}>
                  <AlertTriangle size={13} /> {t('⚠ Euler 温度ドリフト体験', '⚠ Euler Temperature Drift Demo')}
                </button>
              </div>
            </div>
          </div>

          <div className="sim-layout">
            <div className="sim-canvas-wrap">
              <div className="sim-canvas-header">
                <strong>
                  {t(
                    '2D DPD 自己集合ボックス（周期境界条件・運動量保存ペア熱浴）',
                    '2D DPD Self-Assembly Box (Periodic Boundaries · Momentum-Conserving Thermostat)'
                  )}
                </strong>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    className={`btn-secondary btn-sm ${showSolvent ? 'active-pill' : ''}`}
                    style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                    onClick={() => setShowSolvent((s) => !s)}
                  >
                    {showSolvent
                      ? t('水ビーズ 表示', 'Water Beads: On')
                      : t('水ビーズ 非表示', 'Water Beads: Off')}
                  </button>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '3px 9px' }}
                    onClick={() => setRunning((r) => !r)}
                  >
                    {running ? <Pause size={13} /> : <Play size={13} />}
                    {running ? t('停止', 'Pause') : t('再生', 'Play')}
                  </button>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '3px 9px' }}
                    onClick={() => resetWith(params)}
                  >
                    <RotateCcw size={13} /> {t('初期化', 'Reset')}
                  </button>
                </div>
              </div>

              <canvas ref={canvasRef} width={520} height={350} className="sim-canvas" />

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: '0.73rem', color: '#cbd5e1', marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ color: '#34d399', fontWeight: 700 }}>{t('● 親水ヘッド (H)', '● Hydrophilic Head (H)')}</span>
                  <span style={{ color: '#fbbf24', fontWeight: 700 }}>{t('● 疎水テール (T)', '● Hydrophobic Tail (T)')}</span>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>{t('○ 水ビーズ (W ≈ 4 H₂O)', '○ Water Bead (W ≈ 4 H₂O)')}</span>
                </div>
                <span className="mono" style={{ color: '#94a3b8' }}>
                  Step: {metrics.step} · {t('換算時間', 'Eff. Time')} ≈ {simTimeNs} ns ·{' '}
                  {t('全原子換算', 'All-Atom Equiv.')} ≈ {effectiveAtoms.toLocaleString()} {t('原子', 'atoms')}
                </span>
              </div>

              {/* Groot & Warren (1997) Diagnostic Bar */}
              <div
                style={{
                  marginTop: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(15, 23, 42, 0.78)',
                  border: '1px solid rgba(56, 189, 248, 0.22)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 8,
                  fontSize: '0.74rem',
                  color: '#e2e8f0',
                }}
              >
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>
                    {t('Flory–Huggins χ（Eq. 24）', 'Flory–Huggins χ (Eq. 24)')}
                  </div>
                  <strong className="mono" style={{ color: '#fbbf24' }}>
                    χ = {metrics.floryChi.toFixed(1)}
                    {t(`（鎖 χN ≈ ${metrics.floryChiPolymer.toFixed(0)}）`, ` (chain χN ≈ ${metrics.floryChiPolymer.toFixed(0)})`)}
                  </strong>
                </div>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>
                    {t('温度ドリフト ΔT/T₀', 'Temperature Drift ΔT/T₀')}
                  </div>
                  <strong
                    className="mono"
                    style={{ color: Math.abs(metrics.tempDriftPct) > 12 ? '#fb7185' : '#34d399' }}
                  >
                    {metrics.tempDriftPct >= 0 ? '+' : ''}{metrics.tempDriftPct.toFixed(1)}%
                    {Math.abs(metrics.tempDriftPct) > 12
                      ? t(' ⚠ ドリフト過大', ' ⚠ Excess Drift')
                      : t(' (安定)', ' (Stable)')}
                  </strong>
                </div>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>
                    {t('シュミット数 Sc = ν/D（Eq. 37）', 'Schmidt Number Sc = ν/D (Eq. 37)')}
                  </div>
                  <strong className="mono" style={{ color: '#38bdf8' }}>
                    Sc ≈ {metrics.schmidtNumber.toFixed(2)}
                    {t('（実水 10³ の約 1/1000）', ' (~1/1000 of real water 10³)')}
                  </strong>
                </div>
              </div>
            </div>

            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">{t('会合体（クラスタ）数', 'Cluster Count')}</div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                    {t(`${metrics.clusterCount} 個`, `${metrics.clusterCount}`)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">{t('疎水相分離度', 'Hydrophobic Segregation')}</div>
                  <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                    {(metrics.segregationIndex * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">{t('全原子 MD 比 高速化', 'Speedup vs All-Atom MD')}</div>
                  <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                    ~{metrics.cgSpeedupRatio}×
                  </div>
                </div>
              </div>

              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.78rem' }}>
                {isEn ? (
                  <>
                    <strong>Groot &amp; Warren (1997) Key Insights:</strong>{' '}
                    ① Increasing <span className="mono">a_WT</span> raises <span className="mono">χ = 0.286(a_WT − 25)</span> and drives self-assembly.{' '}
                    ② Switching to Euler integration at Δt* = 0.055 causes strong temperature drift, which stabilizes immediately when returning to Modified VV (λ=0.5)!
                  </>
                ) : (
                  <>
                    <strong>Groot &amp; Warren (1997) 体験ポイント：</strong>
                    ① <span className="mono">a_WT</span> を上げると <span className="mono">χ = 0.286(a_WT − 25)</span> が増大して自己集合が進行。
                    ② 積分器を「Euler 法」＆ Δt* = 0.055 へ切替えると温度が大きくドリフトしますが、「Modified VV (λ=0.5)」に戻すと即座に安定化します！
                  </>
                )}
              </div>

              <div className="control-group">
                <label className="control-label">
                  {t('時間積分アルゴリズム（Groot & Warren Fig. 1）', 'Time Integrator (Groot & Warren Fig. 1)')}
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['mod-vv', 'euler'] as DPDIntegrator[]).map((alg) => (
                    <button
                      key={alg}
                      className={`btn-secondary btn-sm ${params.integrator === alg ? 'active-pill' : ''}`}
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => setParams((p) => ({ ...p, integrator: alg }))}
                    >
                      {alg === 'mod-vv'
                        ? t('Modified VV (λ=0.5 推奨)', 'Modified VV (λ=0.5, Recommended)')
                        : t('標準 Euler 法（高 Δt でドリフト）', 'Standard Euler (Drifts at High Δt)')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>
                    {t('水−疎水テール反発係数 a_WT（a_ii = 25 基準）', 'Water–Tail Repulsion a_WT (Baseline a_ii = 25)')}
                  </span>
                  <span className="control-value">{params.aWT} (χ={metrics.floryChi.toFixed(1)})</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={100}
                  step={1}
                  value={params.aWT}
                  onChange={(e) => setParams((p) => ({ ...p, aWT: parseInt(e.target.value, 10) }))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>
                    {t(
                      `設定温度 k_B T（実測 T = ${metrics.temperature.toFixed(2)}）`,
                      `Target k_B T (Measured T = ${metrics.temperature.toFixed(2)})`
                    )}
                  </span>
                  <span className="control-value">{params.kT.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.05}
                  value={params.kT}
                  onChange={(e) => setParams((p) => ({ ...p, kT: parseFloat(e.target.value) }))}
                />
              </div>

              {level !== 'beginner' && (
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('界面活性剤本数', 'Surfactant Chains')}</span>
                      <span className="control-value">{t(`${params.nChains} 本`, `${params.nChains}`)}</span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={34}
                      step={2}
                      value={params.nChains}
                      onChange={(e) =>
                        resetWith({ ...params, nChains: parseInt(e.target.value, 10) })
                      }
                    />
                  </div>
                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('疎水鎖長', 'Hydrophobic Tail Length')}</span>
                      <span className="control-value">{t(`${params.tailLength} ビーズ`, `${params.tailLength} beads`)}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={4}
                      step={1}
                      value={params.tailLength}
                      onChange={(e) =>
                        resetWith({ ...params, tailLength: parseInt(e.target.value, 10) })
                      }
                    />
                  </div>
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
                    gap: 10,
                  }}
                >
                  <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                    {t(
                      '発展設定：DPD 散逸係数 γ（σ = √2γkT）・時間刻み Δt*',
                      'Advanced: DPD Friction γ (σ = √2γkT) & Timestep Δt*'
                    )}
                  </span>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('散逸摩擦 γ（推奨 σ≈3）', 'Dissipative γ (σ≈3 rec.)')}</span>
                        <span className="control-value">{params.gammaDPD.toFixed(1)}</span>
                      </div>
                      <input
                        type="range"
                        min={1.5}
                        max={8.0}
                        step={0.5}
                        value={params.gammaDPD}
                        onChange={(e) =>
                          setParams((p) => ({ ...p, gammaDPD: parseFloat(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('時間刻み Δt*', 'Timestep Δt*')}</span>
                        <span className="control-value">{params.dtReduced.toFixed(3)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.015}
                        max={0.065}
                        step={0.005}
                        value={params.dtReduced}
                        onChange={(e) =>
                          setParams((p) => ({ ...p, dtReduced: parseFloat(e.target.value) }))
                        }
                      />
                    </div>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                    {t(
                      `平均会合数：${metrics.avgClusterSize.toFixed(1)} 分子/クラスタ · 標準 DPD では Sc = ν/D ≈ 1.0 となり実水（10³）より運動量拡散に対して物質拡散が 3 桁速い点に注意（Groot & Warren 1997 Eq. 37）。`,
                      `Avg. aggregation: ${metrics.avgClusterSize.toFixed(1)} chains/cluster · Note that standard DPD yields Sc = ν/D ≈ 1.0, meaning mass diffusion is ~3 orders of magnitude faster relative to momentum diffusion than in real water (10³; Groot & Warren 1997 Eq. 37).`
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ==================== LAB 2: Martini 2.0 vs Martini 3 + Transferability ==================== */}
      {labMode === 'martini' && (
        <>
          <div className="card" style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong style={{ fontSize: '0.92rem' }}>
                  {t(
                    'Martini 2.0（Marrink 2007）vs Martini 3（Souza 2021）主要欠陥と克服の体験ラボ',
                    'Martini 2.0 (Marrink 2007) vs Martini 3 (Souza 2021): Artifacts & Solutions Lab'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  {t(
                    '室温 288 K での P4 水人工凍結 → 10% 不凍水 BP4 の効果 → Martini 3 専用 W 水＆タンパク質粘着性（stickiness）解消を直接比較',
                    'Compare P4 water room-T freezing at 288 K, 10% BP4 antifreeze rescue, and Martini 3 dedicated W water & balanced protein–protein interactions'
                  )}
                </div>
              </div>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${martiniScenario === 'm2-water' ? 'active-pill' : ''}`}
                  onClick={() => switchMartiniScenario('m2-water')}
                >
                  {t('① Martini 2.0 水（P4 室温凍結）', '① Martini 2.0 Water (P4 Room-T Freezing)')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${martiniScenario === 'm2-antifreeze' ? 'active-pill' : ''}`}
                  onClick={() => switchMartiniScenario('m2-antifreeze')}
                >
                  {t('② Martini 2.0 + 10% BP4 不凍水', '② Martini 2.0 + 10% BP4 Antifreeze')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${martiniScenario === 'm2-sticky-protein' ? 'active-pill' : ''}`}
                  onClick={() => switchMartiniScenario('m2-sticky-protein')}
                >
                  {t('③ Martini 2.0 タンパク質過剰凝集', '③ Martini 2.0 Sticky Proteins')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${martiniScenario === 'm3-balanced' ? 'active-pill' : ''}`}
                  onClick={() => switchMartiniScenario('m3-balanced')}
                >
                  {t('④ Martini 3（W 水＆単量体維持）', '④ Martini 3 (W Water & Monomeric)')}
                </button>
              </div>
            </div>
          </div>

          <div className="sim-layout">
            <div className="sim-canvas-wrap">
              <div className="sim-canvas-header">
                <strong>
                  {t('粗視化水・タンパク質ダイナミクス（2D 模擬ボックス）', 'Coarse-Grained Water & Protein Dynamics (2D Simulation Box)')}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '3px 9px' }}
                    onClick={() => setMartiniRunning((r) => !r)}
                  >
                    {martiniRunning ? <Pause size={13} /> : <Play size={13} />}
                    {martiniRunning ? t('停止', 'Pause') : t('再生', 'Play')}
                  </button>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '3px 9px' }}
                    onClick={() => switchMartiniScenario(martiniScenario)}
                  >
                    <RotateCcw size={13} /> {t('初期化', 'Reset')}
                  </button>
                </div>
              </div>

              <canvas ref={martiniCanvasRef} width={520} height={340} className="sim-canvas" />

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: '0.73rem', color: '#cbd5e1', marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>{t('● Martini 2 P4 水', '● Martini 2 P4 Water')}</span>
                  <span style={{ color: '#c084fc', fontWeight: 700 }}>
                    {t('● 不凍水 BP4 (10 mol%, σ=0.57 nm)', '● Antifreeze BP4 (10 mol%, σ=0.57 nm)')}
                  </span>
                  <span style={{ color: '#34d399', fontWeight: 700 }}>
                    {t('● Martini 3 専用 W 水', '● Martini 3 Dedicated W Water')}
                  </span>
                  <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                    {t('● 可溶性タンパク質 (4 分子)', '● Soluble Proteins (4 molecules)')}
                  </span>
                </div>
                <span className="mono" style={{ color: '#94a3b8' }}>Step: {martiniMetrics.step}</span>
              </div>
            </div>

            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">{t('水 6 回結晶秩序 |ψ₆|', 'Water Hex Order |ψ₆|')}</div>
                  <div
                    className="metric-box-val"
                    style={{ color: martiniMetrics.psi6Order > 0.56 ? 'var(--rose)' : 'var(--emerald)' }}
                  >
                    {martiniMetrics.psi6Order.toFixed(2)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">{t('タンパク質間接触', 'Protein Contacts')}</div>
                  <div
                    className="metric-box-val"
                    style={{ color: martiniMetrics.proteinContacts >= 6 ? 'var(--rose)' : 'var(--accent)' }}
                  >
                    {t(`${martiniMetrics.proteinContacts} 対`, `${martiniMetrics.proteinContacts} pairs`)}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">{t('設定温度 T', 'Temperature T')}</div>
                  <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                    {martiniTempK} K
                  </div>
                </div>
              </div>

              <div
                className={`callout ${
                  martiniMetrics.phaseLabel.startsWith('✓') ? 'callout-emerald' : 'callout-amber'
                }`}
                style={{ margin: 0, fontSize: '0.78rem' }}
              >
                <strong>{t('状態診断：', 'Phase Diagnostic:')}</strong> {phaseLabelText}
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>
                    {t('シミュレーション温度 T（Martini 有効域 270–330 K）', 'Simulation Temperature T (Martini Valid Range: 270–330 K)')}
                  </span>
                  <span className="control-value">{martiniTempK} K ({martiniTempK - 273} °C)</span>
                </div>
                <input
                  type="range"
                  min={240}
                  max={340}
                  step={2}
                  value={martiniTempK}
                  onChange={(e) => setMartiniTempK(parseInt(e.target.value, 10))}
                />
              </div>

              {/* Noid (2013) & Izvekov-Voth (2005) Transferability / Representability Meter */}
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--violet-bg)',
                  border: '1px solid var(--border-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  fontSize: '0.76rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>
                    {t('ボトムアップ PMF（MS-CG / Noid 2013）温度移植性リスク', 'Bottom-Up PMF (MS-CG / Noid 2013) T-Transferability Risk')}
                  </strong>
                  <span className="mono" style={{ fontWeight: 700, color: pmfTransferRisk > 45 ? 'var(--rose)' : 'var(--emerald)' }}>
                    {t(`ΔT = ${deltaTFromCal} K（較正点 308 K 基準）`, `ΔT = ${deltaTFromCal} K (ref. T_cal = 308 K)`)}
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: 'rgba(148,163,184,0.2)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.max(8, pmfTransferRisk)}%`,
                      height: '100%',
                      background: pmfTransferRisk > 45 ? '#f43f5e' : '#10b981',
                      transition: 'width 0.2s',
                    }}
                  />
                </div>
                <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                  {t(
                    '粗視化ポテンシャルは温度依存の自由エネルギー面 W(R; T) です（Noid 2013）。また Martini 3 でもエントロピー–エンタルピー補償により疎水効果の温度変化の向きが全原子 MD と逆転し得ます（Souza et al., 2021 p. 386）。',
                    'Coarse-grained potentials are temperature-dependent free-energy surfaces W(R; T) (Noid 2013). Even in Martini 3, entropy–enthalpy compensation can invert the temperature trend of the hydrophobic effect compared with all-atom MD (Souza et al., 2021 p. 386).'
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
