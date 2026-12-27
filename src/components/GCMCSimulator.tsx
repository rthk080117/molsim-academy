import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshCw,
  Sparkles,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Swords,
  Activity,
  BarChart3,
  ArrowDownCircle,
  ArrowUpCircle,
} from 'lucide-react';
import {
  GCMCParams,
  GCMCTransientMode,
  PoreGeometry,
  TransientEventFlash,
  TransientPoreEngine,
  TransientSnapshot,
  simulateGCMC,
} from '../simulators/gcmcEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface GCMCSimulatorProps {
  level: DifficultyLevel;
}

const PoreGridSvg: React.FC<{
  size: number;
  occ: Uint8Array;
  flashes: TransientEventFlash[];
  openLeftMouth?: boolean;
  maxWidth?: number;
}> = ({ size, occ, flashes, openLeftMouth = false, maxWidth = 300 }) => {
  const { t } = useLanguage();
  const flashMap = new Map<number, TransientEventFlash['kind']>();
  for (const f of flashes) flashMap.set(f.idx, f.kind);

  return (
    <svg
      viewBox="0 0 320 320"
      style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', borderRadius: 10 }}
    >
      <rect x={0} y={0} width={320} height={320} fill="#060b16" />

      {/* Open bulk reservoir highlight on left mouth for real-time diffusion */}
      {openLeftMouth && (
        <g>
          <rect x={0} y={20} width={20} height={280} fill="rgba(56, 189, 248, 0.25)" />
          <line x1={20} y1={20} x2={20} y2={300} stroke="#38bdf8" strokeWidth={2.2} strokeDasharray="5 3" />
          <text
            x={10}
            y={160}
            fill="#bae6fd"
            fontSize={9}
            fontWeight={800}
            textAnchor="middle"
            transform="rotate(-90 10 160)"
          >
            {t('バルクガス入口 (開放境界)', 'Bulk Gas Inlet (Open Boundary)')}
          </text>
        </g>
      )}

      {Array.from({ length: size * size }, (_, idx) => {
        const r = Math.floor(idx / size);
        const c = idx % size;
        const v = occ[idx];
        const x = c * 20;
        const y = r * 20;
        const flash = flashMap.get(idx);

        // Hide left wall visual when openLeftMouth is true (r in 1..size-2, c===0)
        if (openLeftMouth && c === 0 && r >= 1 && r <= size - 2) {
          return null;
        }

        if (v === 2) {
          return (
            <rect
              key={idx}
              x={x + 1}
              y={y + 1}
              width={18}
              height={18}
              rx={3}
              fill="#334155"
              stroke="#64748b"
              strokeWidth={0.8}
            />
          );
        }
        if (v === 1) {
          return (
            <g key={idx}>
              <circle
                cx={x + 10}
                cy={y + 10}
                r={6.8}
                fill={openLeftMouth ? '#34d399' : '#38bdf8'}
                stroke={
                  flash === 'insert'
                    ? '#4ade80'
                    : flash === 'move'
                    ? '#fde047'
                    : openLeftMouth
                    ? '#a7f3d0'
                    : '#bae6fd'
                }
                strokeWidth={flash ? 2.2 : 1.1}
              />
            </g>
          );
        }
        return (
          <g key={idx}>
            <rect
              x={x + 2}
              y={y + 2}
              width={16}
              height={16}
              fill={flash === 'delete' ? 'rgba(244, 63, 94, 0.28)' : 'rgba(148,163,184,0.05)'}
              stroke={flash === 'delete' ? '#fb7185' : 'none'}
              strokeWidth={flash === 'delete' ? 1.2 : 0}
            />
          </g>
        );
      })}
    </svg>
  );
};

export const GCMCSimulator: React.FC<GCMCSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [viewTab, setViewTab] = useState<'transient' | 'isotherm'>('transient');
  const [transientMode, setTransientMode] = useState<GCMCTransientMode>('compare');
  const [running, setRunning] = useState<boolean>(true);
  const [hysteresisActive, setHysteresisActive] = useState<boolean>(false);
  const [hysteresisLog, setHysteresisLog] = useState<{ p: number; loading: number; branch: 'ads' | 'des' }[]>([]);

  const [params, setParams] = useState<GCMCParams>({
    pressureBar: 2.2,
    tempK: 298,
    wallAffinityKJ: 12.0,
    gasGasAttrKJ: 1.8,
    geometry: 'pillars',
    sweeps: 90,
  });
  const [runNonce, setRunNonce] = useState(0);

  const engineRef = useRef<TransientPoreEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new TransientPoreEngine(params);
    engineRef.current.stepSweeps(2);
  }
  const [snap, setSnap] = useState<TransientSnapshot>(() => engineRef.current!.getSnapshot());

  // Sync params to live transient engine
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.updateParams(params);
    setSnap(engineRef.current.getSnapshot());
  }, [params]);

  // Live animation loop for transient mode
  useEffect(() => {
    if (viewTab !== 'transient' || !running) return;
    const id = window.setInterval(() => {
      if (!engineRef.current) return;
      engineRef.current.stepSweeps(1);
      setSnap(engineRef.current.getSnapshot());
    }, 170);
    return () => window.clearInterval(id);
  }, [viewTab, running]);

  // Static equilibrium isotherm calculation (memoized when isotherm tab is opened)
  const eqResult = useMemo(
    () => (viewTab === 'isotherm' ? simulateGCMC(params) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [viewTab, params, runNonce]
  );

  const applyPreset = (kind: 'co2-mof' | 'n2-weak' | 'capillary') => {
    setHysteresisActive(false);
    setHysteresisLog([]);
    let next: GCMCParams;
    if (kind === 'co2-mof') {
      next = { ...params, pressureBar: 1.5, tempK: 298, wallAffinityKJ: 14.5, gasGasAttrKJ: 1.2 };
    } else if (kind === 'n2-weak') {
      next = { ...params, pressureBar: 1.5, tempK: 298, wallAffinityKJ: 4.5, gasGasAttrKJ: 0.4 };
    } else {
      next = { ...params, pressureBar: 3.6, tempK: 250, wallAffinityKJ: 6.5, gasGasAttrKJ: 3.8 };
    }
    setParams(next);
    if (engineRef.current) {
      engineRef.current.reset('empty', next);
      engineRef.current.stepSweeps(1);
      setSnap(engineRef.current.getSnapshot());
      setRunning(true);
    }
  };

  const handleResetTransient = (init: 'empty' | 'full', targetP?: number) => {
    setHysteresisActive(false);
    const next = targetP !== undefined ? { ...params, pressureBar: targetP } : params;
    if (targetP !== undefined) setParams(next);
    if (engineRef.current) {
      engineRef.current.reset(init, next);
      setSnap(engineRef.current.getSnapshot());
      setRunning(true);
    }
  };

  const handleRunHysteresisLoop = () => {
    // Run capillary condensation adsorption (0.4 -> 8.0 bar) then desorption (8.0 -> 0.4 bar)
    const capParams: GCMCParams = {
      ...params,
      tempK: 245,
      wallAffinityKJ: 6.0,
      gasGasAttrKJ: 3.9,
    };
    const eng = new TransientPoreEngine({ ...capParams, pressureBar: 0.4 });
    eng.reset('empty', { ...capParams, pressureBar: 0.4 });
    const psAsc = [0.4, 1.0, 1.8, 2.6, 3.4, 4.4, 5.6, 7.0, 8.5];
    const psDesc = [...psAsc].reverse();
    const log: { p: number; loading: number; branch: 'ads' | 'des' }[] = [];

    for (const p of psAsc) {
      eng.updateParams({ ...capParams, pressureBar: p });
      eng.stepSweeps(14);
      log.push({ p, loading: eng.getSnapshot().gcmcLoading, branch: 'ads' });
    }
    for (const p of psDesc) {
      eng.updateParams({ ...capParams, pressureBar: p });
      eng.stepSweeps(14);
      log.push({ p, loading: eng.getSnapshot().gcmcLoading, branch: 'des' });
    }

    setHysteresisLog(log);
    setHysteresisActive(true);
    setTransientMode('gcmc');
    setParams({ ...capParams, pressureBar: 3.4 });
    if (engineRef.current) {
      engineRef.current.reset('full', { ...capParams, pressureBar: 3.4 });
      engineRef.current.stepSweeps(3);
      setSnap(engineRef.current.getSnapshot());
      setRunning(true);
    }
  };

  // Transient uptake history SVG
  const transChart = useMemo(() => {
    const W = 480;
    const H = 152;
    const padL = 38;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const hist = snap.history;
    const maxStep = Math.max(20, hist[hist.length - 1]?.step ?? 20);
    const minStep = hist[0]?.step ?? 0;
    const span = Math.max(1, maxStep - minStep);

    const mx = (st: number) => padL + ((st - minStep) / span) * (W - padL - padR);
    const my = (v: number) => padT + (1 - Math.max(0, Math.min(1, v))) * (H - padT - padB);

    const gPath = hist.map((pt, i) => `${i === 0 ? 'M' : 'L'}${mx(pt.step).toFixed(1)},${my(pt.gcmcLoading).toFixed(1)}`).join(' ');
    const dPath = hist.map((pt, i) => `${i === 0 ? 'M' : 'L'}${mx(pt.step).toFixed(1)},${my(pt.diffLoading).toFixed(1)}`).join(' ');

    return { W, H, padL, padB, gPath, dPath, maxStep, minStep };
  }, [snap.history]);

  // Isotherm SVG
  const isoSvg = useMemo(() => {
    if (!eqResult) return null;
    const W = 440;
    const H = 165;
    const padL = 40;
    const padR = 14;
    const padT = 14;
    const padB = 28;
    const mx = (p: number) => padL + (p / 10.0) * (W - padL - padR);
    const my = (l: number) => padT + (1 - l) * (H - padT - padB);
    const path = eqResult.isotherm
      .map((pt, i) => `${i === 0 ? 'M' : 'L'}${mx(pt.p).toFixed(1)},${my(pt.loading).toFixed(1)}`)
      .join(' ');
    const area = `${path} L${mx(10).toFixed(1)},${(H - padB).toFixed(1)} L${mx(0.05).toFixed(1)},${(H - padB).toFixed(1)} Z`;
    return {
      W,
      H,
      padL,
      padB,
      path,
      area,
      curX: mx(params.pressureBar),
      curY: my(eqResult.loadingFrac),
    };
  }, [eqResult, params.pressureBar]);

  // Hysteresis SVG
  const hystSvg = useMemo(() => {
    if (!hysteresisActive || hysteresisLog.length === 0) return null;
    const W = 440;
    const H = 140;
    const padL = 38;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const mx = (p: number) => padL + (p / 9.0) * (W - padL - padR);
    const my = (l: number) => padT + (1 - l) * (H - padT - padB);
    const ads = hysteresisLog.filter((pt) => pt.branch === 'ads');
    const des = hysteresisLog.filter((pt) => pt.branch === 'des');
    return {
      W,
      H,
      padB,
      adsPath: ads.map((pt, i) => `${i === 0 ? 'M' : 'L'}${mx(pt.p).toFixed(1)},${my(pt.loading).toFixed(1)}`).join(' '),
      desPath: des.map((pt, i) => `${i === 0 ? 'M' : 'L'}${mx(pt.p).toFixed(1)},${my(pt.loading).toFixed(1)}`).join(' '),
    };
  }, [hysteresisActive, hysteresisLog]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Mode & Preset Card */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${viewTab === 'transient' ? 'active-pill' : ''}`}
              onClick={() => setViewTab('transient')}
            >
              <Activity size={14} /> {t('① 過渡体験ラボ（GCMC 緩和 vs 実時間拡散）', '① Transient Lab (GCMC Relaxation vs. Real-Time Diffusion)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${viewTab === 'isotherm' ? 'active-pill' : ''}`}
              onClick={() => setViewTab('isotherm')}
            >
              <BarChart3 size={14} /> {t('② 平衡吸着等温線 θ(P)（Langmuir / 毛管凝縮）', '② Equilibrium Isotherm θ(P) (Langmuir / Capillary Condensation)')}
            </button>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('co2-mof')}>
              {t('CO₂ 強吸着（Langmuir I型）', 'CO₂ Strong Adsorption (Type I)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('n2-weak')}>
              {t('N₂ 弱吸着', 'N₂ Weak Adsorption')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('capillary')}>
              <Sparkles size={13} /> {t('毛管凝縮（S字 V型）', 'Capillary Condensation (Type V)')}
            </button>
          </div>
        </div>

        {viewTab === 'transient' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingTop: 6, borderTop: '1px solid var(--border-color)' }}>
            <div className="preset-row">
              <button
                className={`btn-secondary btn-sm ${transientMode === 'compare' ? 'active-pill' : ''}`}
                onClick={() => setTransientMode('compare')}
              >
                <Swords size={13} /> {t('同時比較（GCMC vs 実時間拡散）', 'Side-by-Side (GCMC vs. Diffusion)')}
              </button>
              <button
                className={`btn-secondary btn-sm ${transientMode === 'gcmc' ? 'active-pill' : ''}`}
                onClick={() => setTransientMode('gcmc')}
              >
                {t('GCMC 平衡化・ヒステリシス単体', 'GCMC Equilibration / Hysteresis')}
              </button>
              <button
                className={`btn-secondary btn-sm ${transientMode === 'diffusion' ? 'active-pill' : ''}`}
                onClick={() => setTransientMode('diffusion')}
              >
                {t('細孔入口からの実時間拡散単体', 'Open-Mouth Real-Time Diffusion')}
              </button>
            </div>

            <div className="preset-row">
              <button className="btn-primary btn-sm" onClick={() => setRunning((r) => !r)}>
                {running ? <Pause size={13} /> : <Play size={13} />} {running ? t('一時停止', 'Pause') : t('再生', 'Play')}
              </button>
              <button
                className="btn-secondary btn-sm"
                onClick={() => {
                  setRunning(false);
                  if (engineRef.current) {
                    engineRef.current.stepSweeps(1);
                    setSnap(engineRef.current.getSnapshot());
                  }
                }}
              >
                <StepForward size={13} /> {t('1 ステップ', 'Step +1')}
              </button>
              <button className="btn-secondary btn-sm" onClick={() => handleResetTransient('empty')}>
                <ArrowUpCircle size={13} /> {t('空から昇圧吸着', 'Adsorb from Empty')}
              </button>
              <button className="btn-secondary btn-sm" onClick={() => handleResetTransient('full', 0.25)}>
                <ArrowDownCircle size={13} /> {t('急減圧・脱離', 'Depressurize / Desorb')}
              </button>
              <button
                className="btn-secondary btn-sm"
                style={{ borderColor: 'var(--violet)', color: 'var(--violet)' }}
                onClick={handleRunHysteresisLoop}
              >
                <RotateCcw size={13} /> {t('毛管凝縮ヒステリシス', 'Capillary Hysteresis Loop')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= TAB 1: TRANSIENT LAB ================= */}
      {viewTab === 'transient' && (
        <>
          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.82rem' }}>
            {isEn ? (
              <>
                <strong>Key Physics Distinction (GCMC “Pseudo-Transient” vs. Real-Time Diffusion):</strong>{' '}
                Standard <strong>GCMC (blue)</strong> teleports molecules directly in and out anywhere inside the pore, so its horizontal axis is MC relaxation steps toward equilibrium rather than physical time. By contrast, the <strong>open-boundary diffusion model (green)</strong> only admits molecules through the left bulk inlet and transports them inward past sticky pore walls, reproducing a <strong>real-time uptake front</strong> and diffusion lag.
              </>
            ) : (
              <>
                <strong>物理的な重要ポイント（GCMC の「擬似過渡」 vs 実時間の「拡散過渡」）：</strong>
                通常の <strong>GCMC（青）</strong> は細孔内のどこへでも分子をワープ挿入・削除できるため、横軸は実時間ではなく「熱平衡へ至る MC 緩和ステップ」です。一方、<strong>開放境界の拡散モデル（緑）</strong> は左端のバルク入口からしか出入りできず壁面へ吸着しながら奥へ浸透するため、<strong>実時間の過渡吸着フロント</strong>と拡散遅れを再現します。
              </>
            )}
          </div>

          {/* Pore Visualizers */}
          <div className={transientMode === 'compare' ? 'grid-2' : ''} style={{ gap: 14 }}>
            {(transientMode === 'compare' || transientMode === 'gcmc') && (
              <div className="sim-canvas-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="sim-canvas-header">
                  <strong>{t('① GCMC リアルタイム平衡化（ワープ挿入・削除・移動）', '① GCMC Real-Time Equilibration (Insert / Delete / Move)')}</strong>
                  <span className="badge badge-intermediate">MC Step {snap.step}</span>
                </div>
                <PoreGridSvg
                  size={snap.size}
                  occ={snap.gcmcOcc}
                  flashes={snap.gcmcFlashes}
                  maxWidth={transientMode === 'compare' ? 280 : 340}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: '0.73rem', color: '#cbd5e1' }}>
                  <span>{t('被覆率', 'Loading')} θ = <strong style={{ color: '#38bdf8' }}>{(snap.gcmcLoading * 100).toFixed(1)}%</strong></span>
                  <span>
                    <span style={{ color: '#4ade80' }}>●{t('挿入', 'Insert')} {snap.insertCount}</span> ／{' '}
                    <span style={{ color: '#fb7185' }}>■{t('削除', 'Delete')} {snap.deleteCount}</span> ／{' '}
                    <span style={{ color: '#fde047' }}>●{t('移動', 'Move')} {snap.moveCount}</span>
                  </span>
                </div>
              </div>
            )}

            {(transientMode === 'compare' || transientMode === 'diffusion') && (
              <div className="sim-canvas-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="sim-canvas-header">
                  <strong>{t('② 実時間・過渡拡散吸着（左端入口 → 奥へ浸透）', '② Real-Time Transient Diffusion (Left Inlet → Deep Interior)')}</strong>
                  <span className="badge badge-beginner">t_kMC = {snap.step}</span>
                </div>
                <PoreGridSvg
                  size={snap.size}
                  occ={snap.diffOcc}
                  flashes={snap.diffFlashes}
                  openLeftMouth
                  maxWidth={transientMode === 'compare' ? 280 : 340}
                />
                {/* Depth penetration bar chart (left mouth -> deep bottom) */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.71rem', color: '#cbd5e1', marginBottom: 4 }}>
                    <span>{t('細孔奥行き方向の濃度プロファイル（入口 → 最奥）', 'Axial Concentration Profile (Inlet → Deep End)')}</span>
                    <span>{t('全体被覆率', 'Total Loading')} <strong style={{ color: '#34d399' }}>{(snap.diffLoading * 100).toFixed(1)}%</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 34, padding: '2px 4px', background: '#0b1222', borderRadius: 6 }}>
                    {snap.diffDepthProfile.map((val, idx) => (
                      <div
                        key={idx}
                        title={t(`深さ層 ${idx + 1}: ${(val * 100).toFixed(0)}%`, `Depth layer ${idx + 1}: ${(val * 100).toFixed(0)}%`)}
                        style={{
                          flex: 1,
                          height: `${Math.max(6, val * 100)}%`,
                          background: 'linear-gradient(180deg, #34d399, #059669)',
                          borderRadius: 2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Split: Transient Uptake Curve + Controls */}
          <div className="sim-layout">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: '0.92rem' }}>
                  {t('過渡吸着曲線 θ(step)：ワープ平衡化 vs 実時間拡散', 'Transient Uptake θ(step): GCMC Relaxation vs. Real-Time Diffusion')}
                </strong>
                <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>― GCMC ({(snap.gcmcLoading * 100).toFixed(0)}%)</span>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>
                    {t(`― 実時間拡散 (${(snap.diffLoading * 100).toFixed(0)}%)`, `― Real-Time Diffusion (${(snap.diffLoading * 100).toFixed(0)}%)`)}
                  </span>
                </div>
              </div>

              <svg viewBox={`0 0 ${transChart.W} ${transChart.H}`} style={{ width: '100%', height: 'auto' }}>
                <rect x={0} y={0} width={transChart.W} height={transChart.H} rx={9} fill="#060b16" />
                {[0.25, 0.5, 0.75].map((lvl) => (
                  <line
                    key={lvl}
                    x1={transChart.padL}
                    y1={14 + (1 - lvl) * (transChart.H - 40)}
                    x2={transChart.W - 14}
                    y2={14 + (1 - lvl) * (transChart.H - 40)}
                    stroke="#1e293b"
                    strokeDasharray="3 3"
                  />
                ))}
                {(transientMode === 'compare' || transientMode === 'gcmc') && (
                  <path d={transChart.gPath} fill="none" stroke="#38bdf8" strokeWidth={2.4} />
                )}
                {(transientMode === 'compare' || transientMode === 'diffusion') && (
                  <path d={transChart.dPath} fill="none" stroke="#34d399" strokeWidth={2.4} />
                )}
                <text x={6} y={20} fontSize={9} fill="#94a3b8">100%</text>
                <text x={6} y={transChart.H - transChart.padB} fontSize={9} fill="#94a3b8">0%</text>
                <text x={transChart.W / 2} y={transChart.H - 6} fontSize={9.2} fill="#94a3b8" textAnchor="middle">
                  {t(`経過ステップ（${transChart.minStep} → ${transChart.maxStep}）`, `Elapsed steps (${transChart.minStep} → ${transChart.maxStep})`)}
                </text>
              </svg>

              {/* Hysteresis Loop Chart if triggered */}
              {hystSvg && (
                <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 6 }}>
                    <strong style={{ fontSize: '0.82rem' }}>
                      {t('毛管凝縮ヒステリシスループ（昇圧吸着 vs 減圧脱離）', 'Capillary Condensation Hysteresis Loop (Adsorption vs. Desorption)')}
                    </strong>
                    <div style={{ display: 'flex', gap: 10, fontSize: '0.72rem' }}>
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>{t('― 昇圧（吸着枝）', '― Ascending (Adsorption)')}</span>
                      <span style={{ color: '#f43f5e', fontWeight: 700 }}>{t('-- 減圧（脱離枝）', '-- Descending (Desorption)')}</span>
                    </div>
                  </div>
                  <svg viewBox={`0 0 ${hystSvg.W} ${hystSvg.H}`} style={{ width: '100%', height: 'auto' }}>
                    <rect x={0} y={0} width={hystSvg.W} height={hystSvg.H} rx={8} fill="#0b1222" />
                    <path d={hystSvg.adsPath} fill="none" stroke="#38bdf8" strokeWidth={2.3} />
                    <path d={hystSvg.desPath} fill="none" stroke="#fb7185" strokeWidth={2.3} strokeDasharray="5 3" />
                    <text x={hystSvg.W / 2} y={hystSvg.H - 6} fontSize={9} fill="#94a3b8" textAnchor="middle">
                      {t(
                        '圧力 P (0.4 ⇄ 8.5 bar)：分子間引力 ε_gg により脱離が遅れる準安定ヒステリシスが出現',
                        'Pressure P (0.4 ⇄ 8.5 bar): Gas–gas attraction ε_gg delays evaporation, creating metastable hysteresis'
                      )}
                    </text>
                  </svg>
                </div>
              )}
            </div>

            {/* Right: Live Controls */}
            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('バルク圧力 P（途中で上げ下げすると過渡応答を観察可能）', 'Bulk Pressure P (Adjust Live to Observe Transient Response)')}</span>
                  <span className="control-value">{params.pressureBar.toFixed(2)} bar</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={10.0}
                  step={0.15}
                  value={params.pressureBar}
                  onChange={(e) => setParams((p) => ({ ...p, pressureBar: parseFloat(e.target.value) }))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('細孔壁との吸着親和性 ε_wall（強いと壁トラップで拡散遅延）', 'Pore-Wall Affinity ε_wall (Stronger Trapping Slows Diffusion)')}</span>
                  <span className="control-value">{params.wallAffinityKJ.toFixed(1)} kJ/mol</span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={18.0}
                  step={0.5}
                  value={params.wallAffinityKJ}
                  onChange={(e) => setParams((p) => ({ ...p, wallAffinityKJ: parseFloat(e.target.value) }))}
                />
              </div>

              {level !== 'beginner' && (
                <>
                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('温度 T（高温ほど拡散が速く・脱離しやすい）', 'Temperature T (Higher T Speeds Diffusion & Desorption)')}</span>
                      <span className="control-value">{params.tempK} K</span>
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={450}
                      step={10}
                      value={params.tempK}
                      onChange={(e) => setParams((p) => ({ ...p, tempK: parseInt(e.target.value, 10) }))}
                    />
                  </div>

                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('ガス分子間引力 ε_gg（大きいと毛管凝縮・ヒステリシス）', 'Gas–Gas Attraction ε_gg (Drives Capillary Condensation & Hysteresis)')}</span>
                      <span className="control-value">{params.gasGasAttrKJ.toFixed(1)} kJ/mol</span>
                    </div>
                    <input
                      type="range"
                      min={0.0}
                      max={4.5}
                      step={0.2}
                      value={params.gasGasAttrKJ}
                      onChange={(e) => setParams((p) => ({ ...p, gasGasAttrKJ: parseFloat(e.target.value) }))}
                    />
                  </div>
                </>
              )}

              {level === 'advanced' && (
                <div className="control-group">
                  <label className="control-label">
                    {t('細孔構造形状（スリット構造は奥への拡散抵抗大）', 'Pore Geometry (Narrow Slits Increase Diffusion Resistance)')}
                  </label>
                  <select
                    className="sim-select"
                    value={params.geometry ?? 'pillars'}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, geometry: e.target.value as PoreGeometry }))
                    }
                  >
                    <option value="pillars">{t('MOF 柱状ナノ細孔（標準）', 'MOF Pillared Nanopore (Standard)')}</option>
                    <option value="open">{t('開放メソ細孔（壁面積小）', 'Open Mesopore (Low Wall Area)')}</option>
                    <option value="slit">{t('狭小スリット細孔（壁面積大・拡散遅延）', 'Narrow Slit Pore (High Wall Area / Slow Diffusion)')}</option>
                  </select>
                </div>
              )}

              {level === 'beginner' && (
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {t(
                    '※上のレベルを「基礎」「発展」に切り替えると、温度 T・分子間引力 ε_gg・細孔構造形状が解放されます。',
                    '* Switch the level above to "Intermediate" or "Advanced" to unlock temperature T, gas–gas attraction ε_gg, and pore geometry.'
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ================= TAB 2: EQUILIBRIUM ISOTHERM ================= */}
      {viewTab === 'isotherm' && eqResult && isoSvg && (
        <div className="sim-layout">
          <div className="sim-canvas-wrap">
            <div className="sim-canvas-header">
              <strong>{t('MOF / ゼオライト平衡スナップショット (16×16)', 'MOF / Zeolite Equilibrium Snapshot (16×16)')}</strong>
              <button
                className="btn-secondary btn-sm"
                style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 9px' }}
                onClick={() => setRunNonce((n) => n + 1)}
              >
                <RefreshCw size={13} /> {t('再サンプリング', 'Resample')}
              </button>
            </div>

            <PoreGridSvg size={eqResult.size} occ={eqResult.occ} flashes={[]} maxWidth={340} />

            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 10, fontSize: '0.75rem', color: '#cbd5e1' }}>
              <span><span style={{ color: '#64748b' }}>■</span> {t('多孔体骨格（壁・柱）', 'Porous Framework (Walls / Pillars)')}</span>
              <span><span style={{ color: '#38bdf8' }}>●</span> {t('吸着ガス分子', 'Adsorbed Gas Molecules')}</span>
            </div>
          </div>

          <div className="card sim-controls" style={{ padding: '18px 20px' }}>
            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('細孔全体被覆率 θ', 'Total Pore Loading θ')}</div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  {(eqResult.loadingFrac * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('壁面吸着率', 'Wall Coverage')}</div>
                <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                  {(eqResult.wallFrac * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('圧力 P', 'Pressure P')}</div>
                <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                  {params.pressureBar.toFixed(2)} bar
                </div>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>{t('バルク圧力 P（化学ポテンシャル μ に対応）', 'Bulk Pressure P (Sets Chemical Potential μ)')}</span>
                <span className="control-value">{params.pressureBar.toFixed(2)} bar</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={10.0}
                step={0.15}
                value={params.pressureBar}
                onChange={(e) => setParams((p) => ({ ...p, pressureBar: parseFloat(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <div className="control-label">
                <span>{t('細孔壁との吸着親和性 ε_wall', 'Pore-Wall Affinity ε_wall')}</span>
                <span className="control-value">{params.wallAffinityKJ.toFixed(1)} kJ/mol</span>
              </div>
              <input
                type="range"
                min={2.0}
                max={18.0}
                step={0.5}
                value={params.wallAffinityKJ}
                onChange={(e) => setParams((p) => ({ ...p, wallAffinityKJ: parseFloat(e.target.value) }))}
              />
            </div>

            <div>
              <strong style={{ fontSize: '0.84rem' }}>{t('平衡吸着等温線 θ(P)（現在点 = 緑丸）', 'Equilibrium Adsorption Isotherm θ(P) (Green Dot = Current)')}</strong>
              <svg viewBox={`0 0 ${isoSvg.W} ${isoSvg.H}`} style={{ width: '100%', marginTop: 6 }}>
                <rect x={0} y={0} width={isoSvg.W} height={isoSvg.H} rx={8} fill="var(--bg-subtle)" />
                <path d={isoSvg.area} fill="rgba(56, 189, 248, 0.18)" />
                <path d={isoSvg.path} fill="none" stroke="#0284c7" strokeWidth={2.3} />
                <circle cx={isoSvg.curX} cy={isoSvg.curY} r={5.5} fill="#10b981" stroke="#fff" strokeWidth={1.5} />
                <text x={5} y={20} fontSize={9.5} fill="var(--text-muted)">100%</text>
                <text x={5} y={isoSvg.H - isoSvg.padB} fontSize={9.5} fill="var(--text-muted)">0%</text>
                <text x={isoSvg.W / 2} y={isoSvg.H - 6} fontSize={9.5} fill="var(--text-muted)" textAnchor="middle">
                  {t('圧力 P (0 〜 10 bar)', 'Pressure P (0 – 10 bar)')}
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
