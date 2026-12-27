import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Mountain,
  Sparkles,
  Activity,
  Umbrella,
  AlertTriangle,
} from 'lucide-react';
import {
  computeUmbrellaSampling,
  createInitialMetaDState,
  createInitialNEBState,
  FESMode,
  formatSciTime,
  MetaDParams,
  MetaDState,
  NEBParams,
  NEBState,
  PES_DEFINITIONS,
  PESType,
  stepMetaD,
  stepNEB,
  UmbrellaParams,
} from '../simulators/nebEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const PES_EN: Record<PESType, { shortName: string; description: string }> = {
  'muller-brown': {
    shortName: 'Müller-Brown Surface',
    description:
      'The classic 2D computational chemistry benchmark. Linear interpolation climbs over a steep peak, whereas NEB curves along the valley to locate the saddle point (TS).',
  },
  catalytic: {
    shortName: 'Exothermic Catalytic PES',
    description:
      'An exothermic reaction featuring a lower-energy catalytic pathway around the central uncatalyzed barrier. Explore the interplay between activation barrier E_a and reaction energy ΔE.',
  },
  'sn2-double': {
    shortName: 'Symmetric SN2 Double Well',
    description:
      'A symmetric double well with equal reactant and product energies. Enabling CI-NEB + variable springs concentrates images near the saddle and converges strictly to the ridge peak.',
  },
};

function formatSciTimeEn(sec: number): string {
  if (!Number.isFinite(sec) || sec > 1e15) return '> 10⁷ yr (negligible at RT)';
  if (sec < 1e-9) return `${(sec * 1e12).toFixed(1)} ps`;
  if (sec < 1e-6) return `${(sec * 1e9).toFixed(1)} ns`;
  if (sec < 1e-3) return `${(sec * 1e6).toFixed(1)} μs`;
  if (sec < 1) return `${(sec * 1e3).toFixed(1)} ms`;
  if (sec < 60) return `${sec.toFixed(2)} s`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} min`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} hr`;
  if (sec < 86400 * 365) return `${(sec / 86400).toFixed(1)} d`;
  return `${(sec / (86400 * 365)).toExponential(1)} yr`;
}

function pesColor(uNorm: number): [number, number, number] {
  const u = Math.max(0, Math.min(1, uNorm));
  if (u < 0.25) {
    const s = u / 0.25;
    return [Math.round(14 + s * 12), Math.round(22 + s * 78), Math.round(68 + s * 112)];
  }
  if (u < 0.5) {
    const s = (u - 0.25) / 0.25;
    return [Math.round(26 + s * 32), Math.round(100 + s * 86), Math.round(180 - s * 40)];
  }
  if (u < 0.75) {
    const s = (u - 0.5) / 0.25;
    return [Math.round(58 + s * 182), Math.round(186 + s * 38), Math.round(140 - s * 92)];
  }
  const s = (u - 0.75) / 0.25;
  return [Math.round(240 + s * 12), Math.round(224 - s * 155), Math.round(48 - s * 12)];
}

interface NEBSimulatorProps {
  level: DifficultyLevel;
}

type LabMode = 'cineb' | 'fes';
type FESSubMode = 'metad' | 'umbrella';

const DEFAULT_NEB_PARAMS: NEBParams = {
  pesType: 'muller-brown',
  nImages: 11,
  springK: 85,
  climbingImage: true,
  variableSpring: true,
  stepSize: 0.0014,
  temperatureK: 300,
  kappa: 1.0,
  deltaS: 0,
};

const DEFAULT_METAD_PARAMS: MetaDParams = {
  mode: 'wt-metad',
  w0: 1.6,
  sigma: 0.13,
  biasFactor: 10,
  kT: 2.5,
};

const WINDOW_COLORS = [
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
  '#fb7185',
  '#22d3ee',
  '#a3e635',
  '#fb923c',
  '#60a5fa',
  '#2dd4bf',
  '#facc15',
  '#e879f9',
  '#818cf8',
  '#f87171',
];

export const NEBSimulator: React.FC<NEBSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [labMode, setLabMode] = useState<LabMode>('cineb');

  // ==================== LAB 1: 2D CI-NEB + Variable Spring + Eyring TST ====================
  const [params, setParams] = useState<NEBParams>(DEFAULT_NEB_PARAMS);
  const [nebState, setNebState] = useState<NEBState>(() => createInitialNEBState(DEFAULT_NEB_PARAMS));
  const [running, setRunning] = useState<boolean>(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pes = PES_DEFINITIONS[params.pesType];

  const pesBgImage = useMemo(() => {
    const W = 500;
    const H = 340;
    const data = new Uint8ClampedArray(W * H * 4);
    const span = Math.max(1, pes.eMaxPlot - pes.eMinPlot);
    for (let py = 0; py < H; py++) {
      const y = pes.yMax - (py / (H - 1)) * (pes.yMax - pes.yMin);
      for (let px = 0; px < W; px++) {
        const x = pes.xMin + (px / (W - 1)) * (pes.xMax - pes.xMin);
        const v = pes.evalV(x, y);
        const norm = (v - pes.eMinPlot) / span;
        let [r, g, b] = pesColor(norm);
        const contourMod = ((v % 9) + 9) % 9;
        if (contourMod < 0.65 && v < pes.eMaxPlot * 1.15) {
          r = Math.round(r * 0.72);
          g = Math.round(g * 0.72);
          b = Math.round(b * 0.72);
        }
        const idx = (py * W + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    return { W, H, data };
  }, [pes]);

  useEffect(() => {
    if (!running || labMode !== 'cineb') return;
    let rafId = 0;
    const tick = () => {
      setNebState((prev) => {
        if (prev.iteration >= 260 || (prev.maxForce < 0.35 && prev.iteration > 25)) {
          setRunning(false);
          return prev;
        }
        return stepNEB(prev, paramsRef.current, 3);
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running, labMode]);

  useEffect(() => {
    setNebState((prev) => stepNEB(prev, params, 0));
  }, [params.temperatureK, params.kappa, params.deltaS]);

  useEffect(() => {
    if (labMode !== 'cineb') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { W, H, data } = pesBgImage;
    const imgData = ctx.createImageData(W, H);
    imgData.data.set(data);
    ctx.putImageData(imgData, 0, 0);

    const toX = (x: number) => ((x - pes.xMin) / (pes.xMax - pes.xMin)) * W;
    const toY = (y: number) => ((pes.yMax - y) / (pes.yMax - pes.yMin)) * H;

    const first = nebState.images[0];
    const last = nebState.images[nebState.images.length - 1];
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(toX(first.x), toY(first.y));
    ctx.lineTo(toX(last.x), toY(last.y));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    nebState.images.forEach((pt, idx) => {
      const px = toX(pt.x);
      const py = toY(pt.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    nebState.images.forEach((pt, idx) => {
      const px = toX(pt.x);
      const py = toY(pt.y);
      const isEnd = idx === 0 || idx === nebState.images.length - 1;
      const isTS = idx === nebState.tsIndex;

      ctx.beginPath();
      ctx.arc(px, py, isTS ? 8.5 : isEnd ? 7.5 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = isTS ? '#f43f5e' : isEnd ? '#10b981' : '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (isEnd) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(
          idx === 0
            ? isEn
              ? 'Reactant (R)'
              : '反応物 (R)'
            : isEn
            ? 'Product (P)'
            : '生成物 (P)',
          px + 10,
          py + 4
        );
      } else if (isTS) {
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(isEn ? '★ TS (Saddle)' : '★ TS (鞍点)', px + 11, py - 6);
      }
    });
  }, [pesBgImage, nebState, pes, labMode, isEn]);

  const selectPES = (pesType: PESType) => {
    setRunning(false);
    const next = { ...params, pesType };
    setParams(next);
    setNebState(createInitialNEBState(next));
  };

  const resetPath = (override?: Partial<NEBParams>) => {
    setRunning(false);
    const next = { ...params, ...override };
    setParams(next);
    setNebState(createInitialNEBState(next));
  };

  // ==================== LAB 2: Finite-Temp FES (MetaD / WT-MetaD / Umbrella) ====================
  const [fesSubMode, setFesSubMode] = useState<FESSubMode>('metad');
  const [metaParams, setMetaParams] = useState<MetaDParams>(DEFAULT_METAD_PARAMS);
  const [metaState, setMetaState] = useState<MetaDState>(() =>
    createInitialMetaDState(DEFAULT_METAD_PARAMS)
  );
  const [metaRunning, setMetaRunning] = useState<boolean>(false);
  const metaParamsRef = useRef(metaParams);
  metaParamsRef.current = metaParams;

  const [umbrellaParams, setUmbrellaParams] = useState<UmbrellaParams>({
    nWindows: 9,
    kappa: 65,
    kT: 2.5,
  });

  const umbrellaResult = useMemo(
    () => computeUmbrellaSampling(umbrellaParams),
    [umbrellaParams]
  );

  useEffect(() => {
    if (!metaRunning || labMode !== 'fes' || fesSubMode !== 'metad') return;
    let rafId = 0;
    const loop = () => {
      setMetaState((prev) => {
        if (prev.gaussians >= 600) {
          setMetaRunning(false);
          return prev;
        }
        return stepMetaD(prev, metaParamsRef.current, 3);
      });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [metaRunning, labMode, fesSubMode]);

  const switchMetaMode = (mode: FESMode) => {
    setMetaRunning(false);
    const next: MetaDParams = {
      ...metaParams,
      mode,
      w0: mode === 'plain-metad' ? 2.2 : 1.6,
    };
    setMetaParams(next);
    // Run 80 initial deposits immediately so learner sees contrast right away
    let st = createInitialMetaDState(next);
    st = stepMetaD(st, next, 90);
    setMetaState(st);
  };

  const resetMeta = (override?: Partial<MetaDParams>) => {
    setMetaRunning(false);
    const next = { ...metaParams, ...override };
    setMetaParams(next);
    setMetaState(createInitialMetaDState(next));
  };

  // 1D Energy Profile SVG helpers (Lab 1)
  const eMin = Math.min(...nebState.energies) - 4;
  const eMax = Math.max(...nebState.energies, eMin + 25) + 6;
  const mapEx = (s: number) => 36 + s * 390;
  const mapEy = (e: number) => 112 - ((e - eMin) / Math.max(1, eMax - eMin)) * 96;

  // Lab 2 SVG helpers
  const mapFesX = (s: number) => 38 + ((s + 1.5) / 3.0) * 408;
  const mapFesY = (f: number, fTop = 36) => 152 - (Math.max(-4, Math.min(fTop, f)) / fTop) * 134;

  const umbrellaStatusText = !isEn
    ? umbrellaResult.statusNote
    : umbrellaResult.minOverlap < 0.12
    ? '⚠ Severe overlap deficit! Gaps between adjacent windows prevent determining offsets C_k, causing major PMF distortion (increase window count N or tune κ).'
    : umbrellaResult.minOverlap < 0.25
    ? '△ Slightly insufficient overlap (distributions slip off the barrier peak or are too narrow). Increase window count or adjust restraint κ.'
    : '✓ Adjacent window overlap is sufficient; WHAM/MBAR accurately reconstructs the PMF all the way across the barrier peak.';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Lab Switcher Bar */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn-secondary btn-sm ${labMode === 'cineb' ? 'active-pill' : ''}`}
              onClick={() => {
                setMetaRunning(false);
                setLabMode('cineb');
              }}
            >
              <Mountain size={14} />{' '}
              {t(
                'ラボ ①：2D CI-NEB・可変ばね（Henkelman 2000）＆ Eyring TST',
                'Lab ①: 2D CI-NEB, Variable Springs (Henkelman 2000) & Eyring TST'
              )}
            </button>
            <button
              className={`btn-secondary btn-sm ${labMode === 'fes' ? 'active-pill' : ''}`}
              onClick={() => {
                setRunning(false);
                setLabMode('fes');
                if (metaState.gaussians === 0) {
                  setMetaState((prev) => stepMetaD(prev, metaParams, 90));
                }
              }}
            >
              <Activity size={14} />{' '}
              {t(
                'ラボ ②：有限温度 FES（MetaD / WT-MetaD・CV 罠・アンブレラ）',
                'Lab ②: Finite-T FES (MetaD / WT-MetaD, Bad-CV Trap & Umbrella)'
              )}
            </button>
          </div>
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            {labMode === 'cineb'
              ? t(
                  '0 K 静的ポテンシャル面上の厳密鞍点探索と絶対反応速度論',
                  'Exact saddle-point search on a 0 K static PES and transition state theory'
                )
              : t(
                  '有限温度（300 K）の自由エネルギー面サンプリングと失敗モード体験',
                  'Finite-temperature (300 K) free-energy surface sampling and failure modes'
                )}
          </span>
        </div>
      </div>

      {/* ==================== LAB 1: 2D CI-NEB + Variable Spring + Eyring TST ==================== */}
      {labMode === 'cineb' && (
        <>
          <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong style={{ fontSize: '0.92rem' }}>
                  {t('ポテンシャルエネルギー曲面（PES）プリセット', 'Potential Energy Surface (PES) Presets')}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  {isEn ? PES_EN[params.pesType].description : pes.description}
                </div>
              </div>
              <div className="preset-row">
                {(['muller-brown', 'catalytic', 'sn2-double'] as PESType[]).map((pesId) => (
                  <button
                    key={pesId}
                    className={`btn-secondary btn-sm ${params.pesType === pesId ? 'active-pill' : ''}`}
                    onClick={() => selectPES(pesId)}
                  >
                    <Mountain size={13} />{' '}
                    {isEn ? PES_EN[pesId].shortName : PES_DEFINITIONS[pesId].name.split('（')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="sim-layout">
            <div className="sim-canvas-wrap">
              <div className="sim-canvas-header">
                <strong>
                  {t(
                    '2D ポテンシャル面 V(x, y) & NEB / CI-NEB 弾性バンド経路',
                    '2D Potential Surface V(x, y) & NEB / CI-NEB Elastic Band Path'
                  )}
                </strong>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    className="btn-primary btn-sm"
                    style={{ padding: '4px 11px', fontSize: '0.75rem' }}
                    onClick={() => setRunning((r) => !r)}
                  >
                    {running ? <Pause size={13} /> : <Play size={13} />}
                    {running
                      ? t('最適化を一時停止', 'Pause Optimization')
                      : t('NEB 経路最適化を開始', 'Start NEB Optimization')}
                  </button>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 9px', fontSize: '0.74rem' }}
                    onClick={() => {
                      setRunning(false);
                      setNebState((prev) => stepNEB(prev, params, 5));
                    }}
                  >
                    <StepForward size={13} /> {t('+5 ステップ', '+5 Steps')}
                  </button>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 9px', fontSize: '0.74rem' }}
                    onClick={() => resetPath()}
                  >
                    <RotateCcw size={13} /> {t('直線パス初期化', 'Reset Linear Path')}
                  </button>
                </div>
              </div>

              <canvas ref={canvasRef} width={500} height={340} className="sim-canvas" />

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: '0.72rem', color: '#cbd5e1', marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ color: '#34d399', fontWeight: 700 }}>
                    {t('● 反応物 R / 生成物 P', '● Reactant R / Product P')}
                  </span>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>
                    {t('● 中間イメージ', '● Intermediate Images')}
                  </span>
                  <span style={{ color: '#fb7185', fontWeight: 700 }}>
                    {t('★ 遷移状態 TS (最高エネルギー)', '★ Transition State TS (Highest Energy)')}
                  </span>
                </div>
                <span className="mono" style={{ color: '#94a3b8' }}>
                  Iter: {nebState.iteration} · max|F| ={' '}
                  {nebState.maxForce > 500 ? t('初期', 'Init') : nebState.maxForce.toFixed(2)} ·{' '}
                  {t('鞍点間隔比', 'TS Spacing Ratio')} {nebState.tsSpacingRatio.toFixed(2)}×
                </span>
              </div>

              <div
                style={{
                  marginTop: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(15, 23, 42, 0.78)',
                  border: '1px solid rgba(56, 189, 248, 0.22)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', color: '#e2e8f0', marginBottom: 4, flexWrap: 'wrap', gap: 6 }}>
                  <strong>{t('1D 反応座標エネルギープロファイル E(s)', '1D Reaction Coordinate Energy Profile E(s)')}</strong>
                  <span className="mono" style={{ color: '#fbbf24' }}>
                    E_a = {nebState.barrierEaKjMol.toFixed(1)} kJ/mol ({nebState.barrierEaEv.toFixed(2)} eV) · ΔG‡ = {nebState.deltaGdaggerKcalMol.toFixed(1)} kcal/mol
                  </span>
                </div>
                <svg viewBox="0 0 440 128" style={{ width: '100%', height: 118, display: 'block' }}>
                  <line x1="36" y1="12" x2="36" y2="112" stroke="#334155" strokeWidth="1" />
                  <line x1="36" y1="112" x2="426" y2="112" stroke="#334155" strokeWidth="1" />
                  <line
                    x1="36"
                    y1={mapEy(nebState.energies[0])}
                    x2="426"
                    y2={mapEy(nebState.energies[0])}
                    stroke="#34d399"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                    points={nebState.energies
                      .map((e, i) => `${mapEx(nebState.cumPath[i]).toFixed(1)},${mapEy(e).toFixed(1)}`)
                      .join(' ')}
                  />
                  {nebState.energies.map((e, i) => {
                    const cx = mapEx(nebState.cumPath[i]);
                    const cy = mapEy(e);
                    const isTS = i === nebState.tsIndex;
                    const isEnd = i === 0 || i === nebState.energies.length - 1;
                    return (
                      <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={isTS ? 5 : isEnd ? 4 : 3.2}
                        fill={isTS ? '#f43f5e' : isEnd ? '#10b981' : '#38bdf8'}
                        stroke="#fff"
                        strokeWidth="1"
                      />
                    );
                  })}
                  <line
                    x1={mapEx(nebState.cumPath[nebState.tsIndex])}
                    y1={mapEy(nebState.energies[0])}
                    x2={mapEx(nebState.cumPath[nebState.tsIndex])}
                    y2={mapEy(nebState.energies[nebState.tsIndex])}
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                  <text x="4" y="20" fill="#94a3b8" fontSize="8">{eMax.toFixed(0)}</text>
                  <text x="4" y="112" fill="#94a3b8" fontSize="8">{eMin.toFixed(0)}</text>
                  <text x="195" y="125" fill="#94a3b8" fontSize="9">
                    {t('反応座標 s (0 → 1)', 'Reaction Coordinate s (0 → 1)')}
                  </text>
                </svg>
              </div>
            </div>

            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">{t('活性化自由エネ ΔG‡', 'Activation ΔG‡')}</div>
                  <div className="metric-box-val" style={{ color: 'var(--rose)', fontSize: '0.88rem' }}>
                    {nebState.deltaGdaggerKjMol.toFixed(1)} kJ/mol
                  </div>
                  <div className="text-muted mono" style={{ fontSize: '0.67rem' }}>
                    {nebState.deltaGdaggerKcalMol.toFixed(1)} kcal/mol
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">
                    {t(`Eyring 速度 k(${params.temperatureK}K)`, `Eyring Rate k(${params.temperatureK}K)`)}
                  </div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)', fontSize: '0.86rem' }}>
                    {nebState.eyringRateS1 > 1e4 || nebState.eyringRateS1 < 1e-2
                      ? nebState.eyringRateS1.toExponential(1)
                      : nebState.eyringRateS1.toFixed(2)}{' '}
                    s⁻¹
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">{t('半減期 t₁/₂', 'Half-Life t₁/₂')}</div>
                  <div className="metric-box-val" style={{ color: 'var(--emerald)', fontSize: '0.84rem' }}>
                    {isEn ? formatSciTimeEn(nebState.halfLifeS) : formatSciTime(nebState.halfLifeS)}
                  </div>
                </div>
              </div>

              <div
                className={`callout ${nebState.isTrueSaddle ? 'callout-emerald' : ''}`}
                style={{ margin: 0, fontSize: '0.78rem' }}
              >
                <strong>
                  {nebState.isTrueSaddle
                    ? t('✓ 1次鞍点（真の遷移状態 TS）を確認！', '✓ First-Order Saddle Point (True TS) Verified!')
                    : t(
                        'ヘッセ行列の固有値チェック（最適化を実行して鞍点へ収束）',
                        'Hessian Eigenvalue Check (Run Optimization to Converge to Saddle)'
                      )}
                </strong>
                <div className="mono" style={{ fontSize: '0.73rem', marginTop: 4 }}>
                  λ₁ = {nebState.hessianEig1.toFixed(1)}{' '}
                  {nebState.hessianEig1 < 0
                    ? t('(< 0：虚振動 1 個！)', '(< 0: 1 imaginary mode!)')
                    : '(> 0)'}{' '}
                  · λ₂ = {nebState.hessianEig2.toFixed(1)}
                </div>
                <div style={{ fontSize: '0.72rem', marginTop: 4, opacity: 0.9 }}>
                  {nebState.deltaGdaggerKcalMol >= 23
                    ? t(
                        'Eyring (1935) 目安（≥23 kcal/mol）：室温で安定に単離・保持できる高い障壁域',
                        'Eyring (1935) guideline (≥23 kcal/mol): High barrier—species is kinetically stable/isolable at room temperature'
                      )
                    : t(
                        'Eyring (1935) 目安（<23 kcal/mol）：室温付近でも有限時間で進行しやすい反応域',
                        'Eyring (1935) guideline (<23 kcal/mol): Barrier accessible in finite time near room temperature'
                      )}
                </div>
              </div>

              <div className="control-group">
                <label className="control-label">
                  {t('アルゴリズム（Henkelman et al., 2000 Eqs. 5–6）', 'Algorithm (Henkelman et al., 2000 Eqs. 5–6)')}
                </label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    className={`btn-secondary btn-sm ${!params.climbingImage ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setParams((p) => ({ ...p, climbingImage: false }))}
                  >
                    {t('標準 NEB', 'Standard NEB')}
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${params.climbingImage ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setParams((p) => ({ ...p, climbingImage: true }))}
                  >
                    <Sparkles size={13} /> {t('CI-NEB（鞍点登坂）', 'CI-NEB (Climbing Image)')}
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                  <button
                    className={`btn-secondary btn-sm ${!params.variableSpring ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center', fontSize: '0.74rem' }}
                    onClick={() => setParams((p) => ({ ...p, variableSpring: false }))}
                  >
                    {t('等間隔ばね（固定 k）', 'Uniform Springs (Fixed k)')}
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${params.variableSpring ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center', fontSize: '0.74rem' }}
                    onClick={() => setParams((p) => ({ ...p, variableSpring: true }))}
                  >
                    {t('可変ばね Eq.6（鞍点集中）', 'Variable Springs Eq.6 (TS Focus)')}
                  </button>
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('反応温度 T（Eyring TST 速度定数）', 'Reaction Temperature T (Eyring TST Rate)')}</span>
                  <span className="control-value">{params.temperatureK} K</span>
                </div>
                <input
                  type="range"
                  min={250}
                  max={800}
                  step={10}
                  value={params.temperatureK}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, temperatureK: parseInt(e.target.value, 10) }))
                  }
                />
              </div>

              {level !== 'beginner' && (
                <>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('活性化エントロピー ΔS‡', 'Activation Entropy ΔS‡')}</span>
                        <span className="control-value">{params.deltaS >= 0 ? '+' : ''}{params.deltaS} J/mol·K</span>
                      </div>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        step={5}
                        value={params.deltaS}
                        onChange={(e) =>
                          setParams((p) => ({ ...p, deltaS: parseInt(e.target.value, 10) }))
                        }
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('透過係数 κ（再交差補正）', 'Transmission κ (Recrossing)')}</span>
                        <span className="control-value">{params.kappa.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={1.0}
                        step={0.05}
                        value={params.kappa}
                        onChange={(e) =>
                          setParams((p) => ({ ...p, kappa: parseFloat(e.target.value) }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('イメージ数 N', 'Number of Images N')}</span>
                        <span className="control-value">{t(`${params.nImages} 点`, `${params.nImages} pts`)}</span>
                      </div>
                      <input
                        type="range"
                        min={7}
                        max={17}
                        step={2}
                        value={params.nImages}
                        onChange={(e) => resetPath({ nImages: parseInt(e.target.value, 10) })}
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('ばね定数 k_max', 'Spring Constant k_max')}</span>
                        <span className="control-value">{params.springK}</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={200}
                        step={5}
                        value={params.springK}
                        onChange={(e) =>
                          setParams((p) => ({ ...p, springK: parseInt(e.target.value, 10) }))
                        }
                      />
                    </div>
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
                    gap: 8,
                  }}
                >
                  <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                    {t('発展設定：緩和ステップ幅（Improved Tangent）', 'Advanced: Relaxation Step Size (Improved Tangent)')}
                  </span>
                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('緩和ステップ幅 α', 'Relaxation Step Size α')}</span>
                      <span className="control-value">{params.stepSize.toFixed(4)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.0006}
                      max={0.0024}
                      step={0.0002}
                      value={params.stepSize}
                      onChange={(e) =>
                        setParams((p) => ({ ...p, stepSize: parseFloat(e.target.value) }))
                      }
                    />
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                    {t(
                      '可変ばね Eq. 6 は高エネルギー鞍点付近ほど強いばね k_max を割り当ててイメージを集中（鞍点間隔比 < 1）させ、接線 τ̂ の精度を高めます（Henkelman et al., 2000）。',
                      'Variable springs (Eq. 6) assign stiffer k_max near high-energy saddles to cluster images (TS spacing ratio < 1), improving tangent τ̂ accuracy (Henkelman et al., 2000).'
                    )}
                  </div>
                </div>
              )}

              {level === 'beginner' && (
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {t(
                    '※上のレベルを「基礎」「発展」に切り替えると、活性化エントロピー ΔS‡・透過係数 κ・イメージ数 N・ばね定数 k が解放されます。',
                    'Note: Switch to "Intermediate" or "Advanced" above to unlock activation entropy ΔS‡, transmission coefficient κ, image count N, and spring constant k.'
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ==================== LAB 2: Metadynamics / WT-MetaD / Bad CV / Umbrella ==================== */}
      {labMode === 'fes' && (
        <>
          <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <strong style={{ fontSize: '0.92rem' }}>
                  {t('有限温度 自由エネルギー面（FES）サンプリング手法の選択', 'Finite-Temperature Free Energy Surface (FES) Sampling Methods')}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                  {t(
                    'Laio & Parrinello (2002)・Bussi & Laio (2020) のメタダイナミクスと、Torrie & Valleau (1977) のアンブレラサンプリングを比較体験',
                    'Compare Metadynamics (Laio & Parrinello 2002; Bussi & Laio 2020) with Umbrella Sampling (Torrie & Valleau 1977)'
                  )}
                </div>
              </div>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${fesSubMode === 'metad' ? 'active-pill' : ''}`}
                  onClick={() => setFesSubMode('metad')}
                >
                  <Activity size={13} />{' '}
                  {t('メタダイナミクス（WT-MetaD / 通常 / CV 罠）', 'Metadynamics (WT-MetaD / Plain / Bad-CV Trap)')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${fesSubMode === 'umbrella' ? 'active-pill' : ''}`}
                  onClick={() => {
                    setMetaRunning(false);
                    setFesSubMode('umbrella');
                  }}
                >
                  <Umbrella size={13} />{' '}
                  {t('アンブレラサンプリング（ウィンドウ重なり診断）', 'Umbrella Sampling (Window Overlap Diagnostic)')}
                </button>
              </div>
            </div>
          </div>

          {fesSubMode === 'metad' && (
            <div className="sim-layout">
              <div className="sim-canvas-wrap">
                <div className="sim-canvas-header">
                  <strong>
                    {metaParams.mode === 'wt-metad'
                      ? t('Well-Tempered MetaD（Bussi & Laio 2020 Eq. 8）', 'Well-Tempered MetaD (Bussi & Laio 2020 Eq. 8)')
                      : metaParams.mode === 'plain-metad'
                        ? t('通常 MetaD（Laio & Parrinello 2002：オーバーフィリング観察）', 'Plain MetaD (Laio & Parrinello 2002: Overfilling Oscillation)')
                        : t('悪い CV の罠（Bussi & Laio 2020 Fig. 2b/h：隠れた直交障壁）', 'Bad-CV Trap (Bussi & Laio 2020 Fig. 2b/h: Hidden Orthogonal Barrier)')}
                  </strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      className="btn-primary btn-sm"
                      style={{ padding: '4px 11px', fontSize: '0.75rem' }}
                      onClick={() => setMetaRunning((r) => !r)}
                    >
                      {metaRunning ? <Pause size={13} /> : <Play size={13} />}
                      {metaRunning ? t('一時停止', 'Pause') : t('ガウス投下を再生', 'Play Deposition')}
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 9px', fontSize: '0.74rem' }}
                      onClick={() => {
                        setMetaRunning(false);
                        setMetaState((prev) => stepMetaD(prev, metaParams, 35));
                      }}
                    >
                      <StepForward size={13} /> {t('+35 丘', '+35 Hills')}
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 9px', fontSize: '0.74rem' }}
                      onClick={() => resetMeta()}
                    >
                      <RotateCcw size={13} /> {t('リセット', 'Reset')}
                    </button>
                  </div>
                </div>

                {/* Main FES Plot: True F(s) vs Reconstructed F_est(s) */}
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#060c18',
                    border: '1px solid rgba(56, 189, 248, 0.22)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#cbd5e1', marginBottom: 4, flexWrap: 'wrap', gap: 6 }}>
                    <span>
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>{t('--- 真の F(s)', '--- True F(s)')}</span>{' '}
                      <span style={{ color: metaParams.mode === 'bad-cv' ? '#fb7185' : '#fbbf24', fontWeight: 700, marginLeft: 8 }}>
                        {t('━━ 復元 F_est(s)', '━━ Reconstructed F_est(s)')}
                      </span>{' '}
                      <span style={{ color: '#34d399', fontWeight: 700, marginLeft: 8 }}>
                        {t('● 現在粒子 s(t)', '● Walker s(t)')}
                      </span>
                    </span>
                    <span className="mono" style={{ color: '#94a3b8' }}>
                      {t('ガウス数:', 'Gaussians:')} {metaState.gaussians} · w(t) = {metaState.lastHeight.toFixed(2)} kJ/mol
                    </span>
                  </div>
                  <svg viewBox="0 0 460 172" style={{ width: '100%', height: 172, display: 'block' }}>
                    <line x1="38" y1="14" x2="38" y2="152" stroke="#334155" strokeWidth="1" />
                    <line x1="38" y1="152" x2="446" y2="152" stroke="#334155" strokeWidth="1" />
                    {/* Grid lines */}
                    {[10, 20, 30].map((val) => (
                      <g key={val}>
                        <line x1="38" y1={mapFesY(val)} x2="446" y2={mapFesY(val)} stroke="rgba(148,163,184,0.14)" strokeDasharray="3 3" />
                        <text x="8" y={mapFesY(val) + 3} fill="#94a3b8" fontSize="8">{val}</text>
                      </g>
                    ))}
                    <text x="6" y="155" fill="#94a3b8" fontSize="8">0</text>
                    <text x="12" y="14" fill="#94a3b8" fontSize="8">kJ/mol</text>

                    {/* True FES */}
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                      points={metaState.sGrid
                        .map((s, i) => `${mapFesX(s).toFixed(1)},${mapFesY(metaState.trueF[i]).toFixed(1)}`)
                        .join(' ')}
                    />
                    {/* Reconstructed FES */}
                    <polyline
                      fill="none"
                      stroke={metaParams.mode === 'bad-cv' ? '#fb7185' : '#fbbf24'}
                      strokeWidth="2.5"
                      points={metaState.sGrid
                        .map((s, i) => `${mapFesX(s).toFixed(1)},${mapFesY(metaState.reconF[i]).toFixed(1)}`)
                        .join(' ')}
                    />
                    {/* Walker dot on true FES */}
                    {(() => {
                      const idx = Math.max(
                        0,
                        Math.min(
                          metaState.sGrid.length - 1,
                          Math.round(((metaState.walkerS + 1.5) / 3.0) * (metaState.sGrid.length - 1))
                        )
                      );
                      const wx = mapFesX(metaState.walkerS);
                      const wy = mapFesY(metaState.trueF[idx]);
                      return (
                        <circle cx={wx} cy={wy} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.6" />
                      );
                    })()}
                    <text x="72" y="166" fill="#94a3b8" fontSize="8.5">
                      {t('反応物 R (s ≈ −1.0)', 'Reactant R (s ≈ −1.0)')}
                    </text>
                    <text x="218" y="166" fill="#fb7185" fontSize="8.5">TS (s ≈ 0)</text>
                    <text x="342" y="166" fill="#94a3b8" fontSize="8.5">
                      {t('生成物 P (s ≈ +1.0)', 'Product P (s ≈ +1.0)')}
                    </text>
                  </svg>
                </div>

                {/* CV Recrossing Trajectory s(t) */}
                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(15, 23, 42, 0.78)',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#e2e8f0', marginBottom: 4 }}>
                    <strong>
                      {t(
                        '集団変数 CV 時系列 s(t)（Bussi & Laio 2020 Fig. 2：往復再交差チェック）',
                        'Collective Variable Trace s(t) (Bussi & Laio 2020 Fig. 2: Recrossing Check)'
                      )}
                    </strong>
                    <span className="mono" style={{ color: metaState.recrossings >= 3 ? '#34d399' : '#fb7185' }}>
                      {t(`R ↔ P 往復回数: ${metaState.recrossings} 回`, `R ↔ P Recrossings: ${metaState.recrossings}`)}
                    </span>
                  </div>
                  <svg viewBox="0 0 440 84" style={{ width: '100%', height: 84, display: 'block' }}>
                    <line x1="32" y1="10" x2="32" y2="74" stroke="#334155" strokeWidth="1" />
                    <line x1="32" y1="42" x2="430" y2="42" stroke="rgba(251,113,133,0.45)" strokeDasharray="3 3" />
                    <polyline
                      fill="none"
                      stroke={metaParams.mode === 'bad-cv' ? '#fb7185' : '#34d399'}
                      strokeWidth="1.8"
                      points={metaState.sTrace
                        .map((sv, idx) => {
                          const x = 32 + (idx / Math.max(1, metaState.sTrace.length - 1)) * 396;
                          const y = 42 - (Math.max(-1.4, Math.min(1.4, sv)) / 1.4) * 30;
                          return `${x.toFixed(1)},${y.toFixed(1)}`;
                        })
                        .join(' ')}
                    />
                    <text x="4" y="18" fill="#94a3b8" fontSize="8">+1 P</text>
                    <text x="6" y="45" fill="#fb7185" fontSize="8">TS</text>
                    <text x="4" y="72" fill="#94a3b8" fontSize="8">−1 R</text>
                  </svg>
                </div>
              </div>

              <div className="card sim-controls" style={{ padding: '18px 20px' }}>
                <div className="metric-grid">
                  <div className="metric-box">
                    <div className="metric-box-label">{t('FES 復元 RMSE', 'FES Recon. RMSE')}</div>
                    <div
                      className="metric-box-val"
                      style={{ color: metaState.fesRmse < 3.0 ? 'var(--emerald)' : 'var(--rose)' }}
                    >
                      {metaState.fesRmse.toFixed(1)} kJ/mol
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-box-label">{t('現在ガウス高さ w(t)', 'Current Hill w(t)')}</div>
                    <div className="metric-box-val" style={{ color: 'var(--accent)', fontSize: '0.88rem' }}>
                      {metaState.lastHeight.toFixed(2)}
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-box-label">{t('R ↔ P 往復回数', 'R ↔ P Recrossings')}</div>
                    <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                      {t(`${metaState.recrossings} 回`, `${metaState.recrossings}`)}
                    </div>
                  </div>
                </div>

                <div className="control-group">
                  <label className="control-label">
                    {t('比較シナリオ（ワンクリック切替）', 'Comparison Scenarios (One-Click)')}
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <button
                      className={`btn-secondary btn-sm ${metaParams.mode === 'wt-metad' ? 'active-pill' : ''}`}
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => switchMetaMode('wt-metad')}
                    >
                      <Sparkles size={13} />{' '}
                      {t(
                        '① Well-Tempered MetaD（γ で滑らか収束・推奨）',
                        '① Well-Tempered MetaD (Smooth Convergence via γ, Recommended)'
                      )}
                    </button>
                    <button
                      className={`btn-secondary btn-sm ${metaParams.mode === 'plain-metad' ? 'active-pill' : ''}`}
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => switchMetaMode('plain-metad')}
                    >
                      <Activity size={13} />{' '}
                      {t(
                        '② 通常 MetaD（高さ一定 → オーバーフィリング振動）',
                        '② Plain MetaD (Constant Height → Overfilling Oscillations)'
                      )}
                    </button>
                    <button
                      className={`btn-secondary btn-sm ${metaParams.mode === 'bad-cv' ? 'active-pill' : ''}`}
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => switchMetaMode('bad-cv')}
                    >
                      <AlertTriangle size={13} />{' '}
                      {t(
                        '③ 悪い CV の罠（隠れた直交障壁・偽収束）',
                        '③ Bad-CV Trap (Hidden Orthogonal Barrier & False Convergence)'
                      )}
                    </button>
                  </div>
                </div>

                <div
                  className={`callout ${
                    metaParams.mode === 'wt-metad'
                      ? 'callout-emerald'
                      : metaParams.mode === 'plain-metad'
                        ? 'callout-amber'
                        : ''
                  }`}
                  style={{ margin: 0, fontSize: '0.78rem' }}
                >
                  {metaParams.mode === 'wt-metad' &&
                    (isEn ? (
                      <>
                        <strong>WT-MetaD (Bussi &amp; Laio 2020 Eq. 8):</strong> As bias accumulates, Gaussian height w(t) decays exponentially and F(s) = −[γ/(γ−1)]V(s) converges smoothly to the true FES. Multiple R ↔ P recrossings confirm reliable convergence.
                      </>
                    ) : (
                      <>
                        <strong>WT-MetaD（Bussi &amp; Laio 2020 Eq. 8）：</strong> バイアスが溜まるほどガウス高さ w(t) が指数減衰し、
                        F(s) = −[γ/(γ−1)]V(s) が真の曲線へ滑らかに収束します。R ↔ P 往復が複数回起きていれば収束信頼性が高まります。
                      </>
                    ))}
                  {metaParams.mode === 'plain-metad' &&
                    (isEn ? (
                      <>
                        <strong>Plain MetaD (Laio &amp; Parrinello 2002):</strong> Because Gaussian height w₀ does not decay, F_est(s) oscillates and overfills around the true curve even after basins are filled (time-averaging after filling, Eq. 9, is required for quantitative estimates).
                      </>
                    ) : (
                      <>
                        <strong>通常 MetaD（Laio &amp; Parrinello 2002）：</strong> ガウス高さ w₀ が減衰しないため、谷が埋まった後も
                        F_est(s) が真値の周りで振動・オーバーフィリングします（定量評価には充填後の時間平均 Eq. 9 が必要）。
                      </>
                    ))}
                  {metaParams.mode === 'bad-cv' &&
                    (isEn ? (
                      <>
                        <strong>⚠ Bad-CV Trap (Bussi &amp; Laio 2020 Fig. 2b/h):</strong> Even when a CV separates R and P, missing a slow orthogonal barrier (e.g., solvent coordination in NaCl dissociation) causes w(t) to shrink without real recrossings, locking onto a <strong>distorted, false FES</strong>!
                      </>
                    ) : (
                      <>
                        <strong>⚠ 悪い CV の罠（Bussi &amp; Laio 2020 Fig. 2b/h）：</strong> CV が R と P は分けても直交方向の遅い障壁（例：NaCl 解離での溶媒配位）を見落とすと、
                        ガウス高さ w(t) が小さくなっても実際には往復遷移が起きず、<strong>歪んだ偽の FES</strong> に止まります！
                      </>
                    ))}
                </div>

                {metaParams.mode !== 'plain-metad' && (
                  <div className="control-group">
                    <div className="control-label">
                      <span>{t('バイアス因子 γ = (T + ΔT)/T', 'Bias Factor γ = (T + ΔT)/T')}</span>
                      <span className="control-value">γ = {metaParams.biasFactor}</span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={20}
                      step={1}
                      value={metaParams.biasFactor}
                      onChange={(e) =>
                        setMetaParams((p) => ({ ...p, biasFactor: parseInt(e.target.value, 10) }))
                      }
                    />
                  </div>
                )}

                {level !== 'beginner' && (
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('初期ガウス高さ w₀', 'Initial Hill Height w₀')}</span>
                        <span className="control-value">{metaParams.w0.toFixed(1)} kJ/mol</span>
                      </div>
                      <input
                        type="range"
                        min={0.6}
                        max={3.4}
                        step={0.2}
                        value={metaParams.w0}
                        onChange={(e) =>
                          setMetaParams((p) => ({ ...p, w0: parseFloat(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>{t('ガウス幅 σ', 'Gaussian Width σ')}</span>
                        <span className="control-value">{metaParams.sigma.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.07}
                        max={0.25}
                        step={0.01}
                        value={metaParams.sigma}
                        onChange={(e) =>
                          setMetaParams((p) => ({ ...p, sigma: parseFloat(e.target.value) }))
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {fesSubMode === 'umbrella' && (
            <div className="sim-layout">
              <div className="sim-canvas-wrap">
                <div className="sim-canvas-header">
                  <strong>
                    {t(
                      'アンブレラサンプリング（Torrie & Valleau 1977）PMF 復元 ＆ ウィンドウ重なり診断',
                      'Umbrella Sampling (Torrie & Valleau 1977): PMF Reconstruction & Overlap Diagnostic'
                    )}
                  </strong>
                </div>

                {/* Top SVG: True FES vs Reweighted PMF */}
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#060c18',
                    border: '1px solid rgba(56, 189, 248, 0.22)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#cbd5e1', marginBottom: 4 }}>
                    <span>
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>
                        {t('--- 真の自由エネルギー F(s)', '--- True Free Energy F(s)')}
                      </span>{' '}
                      <span style={{ color: '#fbbf24', fontWeight: 700, marginLeft: 10 }}>
                        {t('━━ リウェイティング復元 PMF', '━━ Reweighted PMF')}
                      </span>
                    </span>
                    <span className="mono" style={{ color: umbrellaResult.pmfRmse < 1.5 ? '#34d399' : '#fb7185' }}>
                      RMSE = {umbrellaResult.pmfRmse.toFixed(2)} kJ/mol
                    </span>
                  </div>
                  <svg viewBox="0 0 460 156" style={{ width: '100%', height: 156, display: 'block' }}>
                    <line x1="38" y1="12" x2="38" y2="140" stroke="#334155" strokeWidth="1" />
                    <line x1="38" y1="140" x2="446" y2="140" stroke="#334155" strokeWidth="1" />
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                      points={umbrellaResult.sGrid
                        .map((s, i) => `${mapFesX(s).toFixed(1)},${(mapFesY(umbrellaResult.trueF[i], 38) - 10).toFixed(1)}`)
                        .join(' ')}
                    />
                    <polyline
                      fill="none"
                      stroke={umbrellaResult.minOverlap < 0.15 ? '#fb7185' : '#fbbf24'}
                      strokeWidth="2.4"
                      points={umbrellaResult.sGrid
                        .map((s, i) => `${mapFesX(s).toFixed(1)},${(mapFesY(umbrellaResult.reconF[i], 38) - 10).toFixed(1)}`)
                        .join(' ')}
                    />
                    <text x="8" y="20" fill="#94a3b8" fontSize="8">35</text>
                    <text x="12" y="140" fill="#94a3b8" fontSize="8">0</text>
                    <text x="195" y="153" fill="#94a3b8" fontSize="8.5">
                      {t('反応座標 s（kJ/mol）', 'Reaction Coordinate s (kJ/mol)')}
                    </text>
                  </svg>
                </div>

                {/* Bottom SVG: Biased Histograms P_k^b(s) */}
                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(15, 23, 42, 0.78)',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#e2e8f0', marginBottom: 4 }}>
                    <strong>
                      {t(
                        '各アンブレラウィンドウのバイアス確率分布 P_k^b(s)（隣接重なり Overlap 可視化）',
                        'Biased Window Histograms P_k^b(s) (Adjacent Overlap Visualization)'
                      )}
                    </strong>
                    <span className="mono" style={{ color: umbrellaResult.minOverlap >= 0.25 ? '#34d399' : '#fb7185' }}>
                      {t('最小隣接重なり', 'Min Overlap')} = {(umbrellaResult.minOverlap * 100).toFixed(1)}%
                    </span>
                  </div>
                  <svg viewBox="0 0 460 112" style={{ width: '100%', height: 112, display: 'block' }}>
                    <line x1="38" y1="10" x2="38" y2="96" stroke="#334155" strokeWidth="1" />
                    <line x1="38" y1="96" x2="446" y2="96" stroke="#334155" strokeWidth="1" />
                    {umbrellaResult.windowHistograms.map((hist, k) => {
                      const hMax = Math.max(...hist, 1e-6);
                      const color = WINDOW_COLORS[k % WINDOW_COLORS.length];
                      const pts = umbrellaResult.sGrid
                        .map((s, i) => {
                          const x = mapFesX(s);
                          const y = 96 - (hist[i] / hMax) * 78;
                          return `${x.toFixed(1)},${y.toFixed(1)}`;
                        })
                        .join(' ');
                      return (
                        <polyline
                          key={k}
                          fill="none"
                          stroke={color}
                          strokeWidth="1.8"
                          strokeOpacity="0.88"
                          points={pts}
                        />
                      );
                    })}
                    <text x="242" y="108" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
                      {t(
                        '隣接する山同士が十分重ならないとオフセット C_k に系統誤差が発生',
                        'Insufficient overlap between adjacent peaks induces systematic error in offsets C_k'
                      )}
                    </text>
                  </svg>
                </div>
              </div>

              <div className="card sim-controls" style={{ padding: '18px 20px' }}>
                <div className="metric-grid">
                  <div className="metric-box">
                    <div className="metric-box-label">{t('ウィンドウ数', 'Windows')}</div>
                    <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                      {t(`${umbrellaParams.nWindows} 個`, `${umbrellaParams.nWindows}`)}
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-box-label">{t('最小隣接重なり', 'Min Overlap')}</div>
                    <div
                      className="metric-box-val"
                      style={{ color: umbrellaResult.minOverlap >= 0.25 ? 'var(--emerald)' : 'var(--rose)' }}
                    >
                      {(umbrellaResult.minOverlap * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="metric-box">
                    <div className="metric-box-label">{t('PMF 復元誤差', 'PMF RMSE')}</div>
                    <div className="metric-box-val" style={{ color: 'var(--amber)', fontSize: '0.88rem' }}>
                      {umbrellaResult.pmfRmse.toFixed(2)} kJ
                    </div>
                  </div>
                </div>

                <div className="control-group">
                  <label className="control-label">
                    {t('典型的成功／失敗プリセット', 'Success / Failure Presets')}
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <button
                      className="btn-secondary btn-sm"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => setUmbrellaParams({ nWindows: 9, kappa: 65, kT: 2.5 })}
                    >
                      {t(
                        '✓ 理想設定（N=9, κ=65：全域で十分な重なり）',
                        '✓ Ideal Setup (N=9, κ=65: Strong Overlap Everywhere)'
                      )}
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => setUmbrellaParams({ nWindows: 4, kappa: 150, kT: 2.5 })}
                    >
                      {t(
                        '⚠ 失敗①：ばね強すぎ×ウィンドウ不足（重なり空白で WHAM 破綻）',
                        '⚠ Failure ①: Stiff Springs + Too Few Windows (Overlap Gaps Break WHAM)'
                      )}
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => setUmbrellaParams({ nWindows: 6, kappa: 16, kT: 2.5 })}
                    >
                      {t(
                        '⚠ 失敗②：ばね弱すぎ（障壁頂上から谷底へ滑り落ち）',
                        '⚠ Failure ②: Springs Too Weak (Windows Slip Off Barrier Into Basins)'
                      )}
                    </button>
                  </div>
                </div>

                <div
                  className={`callout ${umbrellaResult.minOverlap >= 0.25 ? 'callout-emerald' : 'callout-amber'}`}
                  style={{ margin: 0, fontSize: '0.78rem' }}
                >
                  {umbrellaStatusText}
                </div>

                <div className="control-group">
                  <div className="control-label">
                    <span>{t('アンブレラウィンドウ数 N', 'Umbrella Windows N')}</span>
                    <span className="control-value">{t(`${umbrellaParams.nWindows} 窓`, `${umbrellaParams.nWindows}`)}</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={15}
                    step={1}
                    value={umbrellaParams.nWindows}
                    onChange={(e) =>
                      setUmbrellaParams((p) => ({ ...p, nWindows: parseInt(e.target.value, 10) }))
                    }
                  />
                </div>

                <div className="control-group">
                  <div className="control-label">
                    <span>{t('調和拘束ばね定数 κ_k', 'Harmonic Restraint Spring κ_k')}</span>
                    <span className="control-value">{umbrellaParams.kappa} kJ/mol</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={220}
                    step={5}
                    value={umbrellaParams.kappa}
                    onChange={(e) =>
                      setUmbrellaParams((p) => ({ ...p, kappa: parseInt(e.target.value, 10) }))
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
