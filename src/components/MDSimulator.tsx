import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  Snowflake,
  Wind,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import {
  LJMDEngine,
  MDParams,
  MDTelemetry,
  EnergyPoint,
  GrPoint,
} from '../simulators/mdEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const INITIAL_PARAMS: MDParams = {
  numParticles: 49,
  boxSize: 10.2,
  targetTemp: 0.65,
  dt: 0.006,
  epsilon: 1.0,
  thermostatOn: true,
  rCut: 2.5,
  thermostatTau: 0.15,
  shiftPotential: true,
};

function speedToColor(speed: number): string {
  // Smooth blue -> cyan -> emerald -> amber -> rose thermal palette
  const t = Math.min(1, speed / 3.2);
  if (t < 0.33) {
    const u = t / 0.33;
    const r = Math.round(56 + u * (16 - 56));
    const g = Math.round(189 + u * (185 - 189));
    const b = Math.round(248 + u * (129 - 248));
    return `rgb(${r},${g},${b})`;
  } else if (t < 0.66) {
    const u = (t - 0.33) / 0.33;
    const r = Math.round(16 + u * (245 - 16));
    const g = Math.round(185 + u * (158 - 185));
    const b = Math.round(129 + u * (11 - 129));
    return `rgb(${r},${g},${b})`;
  } else {
    const u = (t - 0.66) / 0.34;
    const r = Math.round(245 + u * (244 - 245));
    const g = Math.round(158 + u * (63 - 158));
    const b = Math.round(11 + u * (94 - 11));
    return `rgb(${r},${g},${b})`;
  }
}

interface MDSimulatorProps {
  level: DifficultyLevel;
}

export const MDSimulator: React.FC<MDSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [params, setParams] = useState<MDParams>(INITIAL_PARAMS);
  const [running, setRunning] = useState(true);
  const [showBonds, setShowBonds] = useState(true);
  const [showVectors, setShowVectors] = useState(false);
  const [activePreset, setActivePreset] = useState<string>('liquid');
  const [telemetry, setTelemetry] = useState<MDTelemetry>({
    step: 0,
    time: 0,
    kinetic: 0,
    potential: 0,
    total: 0,
    temperature: INITIAL_PARAMS.targetTemp,
    msd: 0,
    diffusionCoeff: 0,
    exploded: false,
  });
  const [energyHist, setEnergyHist] = useState<EnergyPoint[]>([]);
  const [grData, setGrData] = useState<GrPoint[]>([]);

  const engineRef = useRef<LJMDEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runningRef = useRef(running);
  const showBondsRef = useRef(showBonds);
  const showVectorsRef = useRef(showVectors);

  runningRef.current = running;
  showBondsRef.current = showBonds;
  showVectorsRef.current = showVectors;

  if (!engineRef.current) {
    engineRef.current = new LJMDEngine(INITIAL_PARAMS);
  }

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const L = engine.params.boxSize;
    const scaleX = w / L;
    const scaleY = h / L;
    const halfL = L * 0.5;
    const n = engine.params.numParticles;

    // Background
    ctx.fillStyle = '#060b16';
    ctx.fillRect(0, 0, w, h);

    // Subtle coordinate grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    const gridCount = 8;
    for (let i = 1; i < gridCount; i++) {
      ctx.beginPath();
      ctx.moveTo((w / gridCount) * i, 0);
      ctx.lineTo((w / gridCount) * i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (h / gridCount) * i);
      ctx.lineTo(w, (h / gridCount) * i);
      ctx.stroke();
    }

    // Draw near-neighbor interaction lines (within 1.45 sigma)
    if (showBondsRef.current) {
      ctx.lineWidth = 1.25;
      for (let i = 0; i < n - 1; i++) {
        for (let j = i + 1; j < n; j++) {
          const rawDx = engine.x[i] - engine.x[j];
          const rawDy = engine.y[i] - engine.y[j];
          // Only draw non-wrapped pairs visually for clarity
          if (Math.abs(rawDx) > halfL || Math.abs(rawDy) > halfL) continue;
          const dist = Math.sqrt(rawDx * rawDx + rawDy * rawDy);
          if (dist < 1.55) {
            const alpha = Math.max(0.05, (1.55 - dist) / 0.75) * 0.45;
            ctx.strokeStyle =
              dist < 1.0
                ? `rgba(244, 63, 94, ${alpha + 0.25})`
                : `rgba(56, 189, 248, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(engine.x[i] * scaleX, engine.y[i] * scaleY);
            ctx.lineTo(engine.x[j] * scaleX, engine.y[j] * scaleY);
            ctx.stroke();
          }
        }
      }
    }

    // Draw particles
    const radiusPx = Math.max(5.5, 0.48 * Math.min(scaleX, scaleY));
    for (let i = 0; i < n; i++) {
      const px = engine.x[i] * scaleX;
      const py = engine.y[i] * scaleY;
      const speed = Math.sqrt(engine.vx[i] ** 2 + engine.vy[i] ** 2);
      const color = speedToColor(speed);

      // Soft glow
      const grad = ctx.createRadialGradient(px, py, radiusPx * 0.2, px, py, radiusPx * 1.45);
      grad.addColorStop(0, color);
      grad.addColorStop(0.65, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, radiusPx * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Core highlight
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.arc(px - radiusPx * 0.28, py - radiusPx * 0.28, radiusPx * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Optional velocity vector
      if (showVectorsRef.current) {
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + engine.vx[i] * 11, py + engine.vy[i] * 11);
        ctx.stroke();
      }
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    let frame = 0;
    const tick = () => {
      const engine = engineRef.current;
      if (engine && runningRef.current) {
        engine.step(3);
      }
      drawCanvas();
      frame++;
      if (engine && frame % 4 === 0) {
        setTelemetry(engine.getTelemetry());
        setEnergyHist([...engine.energyHistory]);
        setGrData(engine.getGrCurve());
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [drawCanvas]);

  const updateParam = <K extends keyof MDParams>(key: K, value: MDParams[K], requireReset = false) => {
    setActivePreset('custom');
    setParams((prev) => {
      const next = { ...prev, [key]: value };
      if (engineRef.current) {
        if (requireReset) {
          engineRef.current.reset(next);
        } else {
          engineRef.current.params[key] = value;
        }
      }
      return next;
    });
  };

  const applyPreset = (preset: 'solid' | 'liquid' | 'gas' | 'blowup') => {
    setActivePreset(preset);
    const baseAdv = {
      rCut: params.rCut,
      thermostatTau: params.thermostatTau,
      shiftPotential: params.shiftPotential,
    };
    let next: MDParams;
    if (preset === 'solid') {
      next = {
        ...baseAdv,
        numParticles: 56,
        boxSize: 8.4,
        targetTemp: 0.14,
        dt: 0.005,
        epsilon: 1.4,
        thermostatOn: true,
      };
    } else if (preset === 'liquid') {
      next = {
        ...baseAdv,
        numParticles: 49,
        boxSize: 10.2,
        targetTemp: 0.65,
        dt: 0.006,
        epsilon: 1.0,
        thermostatOn: true,
      };
    } else if (preset === 'gas') {
      next = {
        ...baseAdv,
        numParticles: 36,
        boxSize: 14.5,
        targetTemp: 2.4,
        dt: 0.005,
        epsilon: 0.7,
        thermostatOn: true,
      };
    } else {
      next = {
        ...baseAdv,
        numParticles: 49,
        boxSize: 9.2,
        targetTemp: 1.1,
        dt: 0.042,
        epsilon: 1.2,
        thermostatOn: false,
      };
    }
    setParams(next);
    engineRef.current?.reset(next);
    setRunning(true);
  };

  const handleReset = () => {
    engineRef.current?.reset(params);
    setRunning(true);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    engineRef.current?.heatPulseAt(nx, ny);
  };

  // Build SVG path for Energy Chart
  const buildEnergyPaths = () => {
    if (energyHist.length < 2) return null;
    const W = 420;
    const H = 130;
    const padL = 36;
    const padR = 10;
    const padT = 10;
    const padB = 20;
    const vals = energyHist.flatMap((p) => [p.ke, p.pe, p.tot]);
    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    if (maxV - minV < 0.5) {
      minV -= 0.5;
      maxV += 0.5;
    }
    const mapX = (i: number) =>
      padL + (i / (energyHist.length - 1)) * (W - padL - padR);
    const mapY = (v: number) =>
      padT + ((maxV - v) / (maxV - minV)) * (H - padT - padB);

    const toPath = (sel: (p: EnergyPoint) => number) =>
      energyHist
        .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(i).toFixed(1)},${mapY(sel(p)).toFixed(1)}`)
        .join(' ');

    return {
      W,
      H,
      padL,
      padT,
      padB,
      minV,
      maxV,
      kePath: toPath((p) => p.ke),
      pePath: toPath((p) => p.pe),
      totPath: toPath((p) => p.tot),
    };
  };

  // Build SVG path for g(r) Chart
  const buildGrPath = () => {
    if (grData.length < 2) return null;
    const W = 420;
    const H = 130;
    const padL = 34;
    const padR = 10;
    const padT = 10;
    const padB = 22;
    const maxR = grData[grData.length - 1].r;
    const maxG = Math.max(3.5, ...grData.map((d) => d.g));

    const mapX = (r: number) => padL + (r / maxR) * (W - padL - padR);
    const mapY = (g: number) => padT + ((maxG - g) / maxG) * (H - padT - padB);

    const path = grData
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.r).toFixed(1)},${mapY(p.g).toFixed(1)}`)
      .join(' ');
    const areaPath = `${path} L${mapX(maxR).toFixed(1)},${(H - padB).toFixed(1)} L${padL},${(H - padB).toFixed(1)} Z`;

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      maxR,
      maxG,
      yOne: mapY(1.0),
      path,
      areaPath,
    };
  };

  const buildMsdPath = () => {
    if (energyHist.length < 2) return null;
    const W = 420;
    const H = 130;
    const padL = 38;
    const padR = 10;
    const padT = 10;
    const padB = 22;
    const maxMsd = Math.max(0.5, ...energyHist.map((p) => p.msd));
    const mapX = (i: number) => padL + (i / (energyHist.length - 1)) * (W - padL - padR);
    const mapY = (v: number) => padT + ((maxMsd - v) / maxMsd) * (H - padT - padB);
    const path = energyHist
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(i).toFixed(1)},${mapY(p.msd).toFixed(1)}`)
      .join(' ');
    const area = `${path} L${mapX(energyHist.length - 1).toFixed(1)},${(H - padB).toFixed(1)} L${padL},${(H - padB).toFixed(1)} Z`;
    return { W, H, padL, padB, maxMsd, path, area };
  };

  const eChart = buildEnergyPaths();
  const grChart = buildGrPath();
  const msdChart = buildMsdPath();

  const density = (params.numParticles / (params.boxSize * params.boxSize)).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Experiment Presets */}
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
              {t('実験プリセット（クリックして状態を比較）', 'Experiment Presets (Click to Compare Phases)')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                'キャンバス内をクリックするとその位置に熱衝撃（運動エネルギー）を与えられます',
                'Click anywhere on the canvas to inject a local thermal pulse (kinetic energy)'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${activePreset === 'solid' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('solid')}
            >
              <Snowflake size={14} /> {t('固体（結晶振動）', 'Solid (Lattice Vibration)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activePreset === 'liquid' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('liquid')}
            >
              <Flame size={14} /> {t('液体（流動・近距離秩序）', 'Liquid (Short-Range Order)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activePreset === 'gas' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('gas')}
            >
              <Wind size={14} /> {t('気体（希薄・高速）', 'Gas (Dilute / Fast)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activePreset === 'blowup' ? 'active-pill' : ''}`}
              style={
                activePreset === 'blowup'
                  ? { borderColor: 'var(--rose)', color: 'var(--rose)', background: 'var(--rose-bg)' }
                  : undefined
              }
              onClick={() => applyPreset('blowup')}
            >
              <AlertTriangle size={14} /> {t('Δt過大（数値発散を体験）', 'Large Δt (Trigger Blow-Up)')}
            </button>
          </div>
        </div>
      </div>

      {telemetry.exploded && (
        <div
          className="callout"
          style={{
            borderLeftColor: 'var(--rose)',
            background: 'var(--rose-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong>{t('数値発散（Simulation Blow-up）が発生しました！', 'Simulation Blow-Up Detected!')}</strong>
            <div style={{ fontSize: '0.86rem', marginTop: 2 }}>
              {t(
                '時間刻み Δt が大きすぎると、1ステップで粒子同士が斥力領域（r⁻¹² の急峻な壁）に深くめり込み、巨大な力が生じて全エネルギーが爆発します。これが実務MDで Δt を 1–2 fs 程度に制限する理由です。',
                'When the time step Δt is too large, particles overlap deeply into the steep r⁻¹² repulsive core in a single step, creating enormous forces and causing total energy to explode. This is why production MD typically limits Δt to 1–2 fs.'
              )}
            </div>
          </div>
          <button className="btn-primary btn-sm" onClick={() => applyPreset('liquid')}>
            <RotateCcw size={14} /> {t('安全な設定で再開', 'Restart with Safe Settings')}
          </button>
        </div>
      )}

      {/* Main Simulator Grid */}
      <div className="sim-layout">
        {/* Left: Canvas */}
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: telemetry.exploded
                    ? '#f43f5e'
                    : running
                    ? '#34d399'
                    : '#f59e0b',
                }}
              />
              <strong>{t('2D Lennard-Jones 粒子系（周期境界条件）', '2D Lennard-Jones Particle System (PBC)')}</strong>
            </div>
            <div className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Step: {telemetry.step} · t* = {telemetry.time.toFixed(2)} · ρ* = {density}
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={520}
            height={420}
            className="sim-canvas"
            style={{ cursor: 'crosshair' }}
            onClick={handleCanvasClick}
            title={t('クリックすると局所的にエネルギーを与えます', 'Click to inject a local kinetic-energy pulse')}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 10,
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-primary btn-sm" onClick={() => setRunning((r) => !r)}>
                {running ? <Pause size={14} /> : <Play size={14} />}
                {running ? t('一時停止', 'Pause') : t('再開', 'Resume')}
              </button>
              <button
                className="btn-secondary btn-sm"
                style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }}
                onClick={handleReset}
              >
                <RotateCcw size={14} /> {t('リセット', 'Reset')}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 10, fontSize: '0.76rem', color: '#cbd5e1' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={showBonds}
                  onChange={(e) => setShowBonds(e.target.checked)}
                />
                {t('近接力ライン', 'Neighbor Links')}
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={showVectors}
                  onChange={(e) => setShowVectors(e.target.checked)}
                />
                {t('速度ベクトル', 'Velocity Vectors')}
              </label>
            </div>
          </div>

          {/* Thermal color legend */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 10,
              fontSize: '0.72rem',
              color: '#94a3b8',
            }}
          >
            <span>{t('粒子速度: 低速', 'Particle Speed: Slow')}</span>
            <div
              style={{
                flex: 1,
                height: 6,
                borderRadius: 99,
                background: 'linear-gradient(90deg, #38bdf8, #10b981, #f59e0b, #f43f5e)',
              }}
            />
            <span>{t('高速（高エネルギー）', 'Fast (High Energy)')}</span>
          </div>
        </div>

        {/* Right: Controls & Telemetry */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t('瞬間温度 T*', 'Instant. Temp T*')}</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                {telemetry.temperature.toFixed(2)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('全エネルギー E/N', 'Total Energy E/N')}</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {telemetry.total.toFixed(2)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('自己拡散係数 D*', 'Self-Diffusion D*')}</div>
              <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                {telemetry.diffusionCoeff.toFixed(3)}
              </div>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>{t('設定温度 T*（熱浴目標）', 'Target Temperature T* (Thermostat)')}</span>
              <span className="control-value">{params.targetTemp.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={3.0}
              step={0.05}
              value={params.targetTemp}
              onChange={(e) => updateParam('targetTemp', parseFloat(e.target.value))}
            />
          </div>

          {level !== 'beginner' && (
            <>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('時間刻み Δt（大きいと発散リスク）', 'Time Step Δt (Large Values Risk Blow-Up)')}</span>
                  <span
                    className="control-value"
                    style={{ color: params.dt > 0.02 ? 'var(--rose)' : undefined }}
                  >
                    {params.dt.toFixed(3)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.002}
                  max={0.045}
                  step={0.001}
                  value={params.dt}
                  onChange={(e) => updateParam('dt', parseFloat(e.target.value))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('引力井戸の深さ ε（分子間引力の強さ）', 'Well Depth ε (Intermolecular Attraction)')}</span>
                  <span className="control-value">{params.epsilon.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={2.2}
                  step={0.1}
                  value={params.epsilon}
                  onChange={(e) => updateParam('epsilon', parseFloat(e.target.value))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('セルサイズ L（小さいほど高密度・再初期化）', 'Box Size L (Smaller = Higher Density; Resets)')}</span>
                  <span className="control-value">
                    L = {params.boxSize.toFixed(1)} (ρ*={density})
                  </span>
                </div>
                <input
                  type="range"
                  min={7.6}
                  max={15.5}
                  step={0.2}
                  value={params.boxSize}
                  onChange={(e) => updateParam('boxSize', parseFloat(e.target.value), true)}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-advanced">
                  {t('発展設定：数値積分・カットオフ制御', 'Advanced: Integrator & Cutoff Controls')}
                </span>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('カットオフ半径 r_c', 'Cutoff Radius r_c')}</span>
                  <span className="control-value">{params.rCut.toFixed(2)} σ</span>
                </div>
                <input
                  type="range"
                  min={1.4}
                  max={3.8}
                  step={0.1}
                  value={params.rCut}
                  onChange={(e) => updateParam('rCut', parseFloat(e.target.value))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('熱浴緩和時間 τ（小:強結合 / 大:弱結合）', 'Thermostat Relaxation τ (Small: Strong / Large: Weak)')}</span>
                  <span className="control-value">{params.thermostatTau.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.03}
                  max={1.0}
                  step={0.03}
                  value={params.thermostatTau}
                  onChange={(e) => updateParam('thermostatTau', parseFloat(e.target.value))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('粒子数 N（有限サイズ効果・再初期化）', 'Particle Count N (Finite-Size Effects; Resets)')}</span>
                  <span className="control-value">{isEn ? params.numParticles : `${params.numParticles} 個`}</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={81}
                  step={4}
                  value={params.numParticles}
                  onChange={(e) => updateParam('numParticles', parseInt(e.target.value, 10), true)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <span>{t('ポテンシャルシフト（r_c 境界の連続化）', 'Potential Shift (Continuous at r_c)')}</span>
                <button
                  className={`btn-secondary btn-sm ${params.shiftPotential ? 'active-pill' : ''}`}
                  onClick={() => updateParam('shiftPotential', !params.shiftPotential)}
                >
                  {params.shiftPotential ? t('シフト ON', 'Shift ON') : t('シフト OFF (不連続)', 'Shift OFF (Discontinuous)')}
                </button>
              </div>
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                '※上のレベルを「基礎」「発展」に切り替えると、時間刻み Δt・ε・カットオフ r_c・粒子数・ポテンシャルシフト等の詳細設定が解放されます。',
                '* Switch the level above to "Intermediate" or "Advanced" to unlock time step Δt, ε, cutoff r_c, particle count, and potential shifting.'
              )}
            </div>
          )}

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
                {t('熱浴（アンサンブル切替）', 'Thermostat (Ensemble Toggle)')}
              </div>
              <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                {params.thermostatOn
                  ? t('ON: NVT（温度制御あり）', 'ON: NVT (Temperature controlled)')
                  : t('OFF: NVE（孤立系・全エネルギー保存を確認）', 'OFF: NVE (Isolated — verify total energy conservation)')}
              </div>
            </div>
            <button
              className={`btn-secondary btn-sm ${params.thermostatOn ? 'active-pill' : ''}`}
              onClick={() => updateParam('thermostatOn', !params.thermostatOn)}
            >
              {params.thermostatOn ? 'NVT (ON)' : 'NVE (OFF)'}
            </button>
          </div>

          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <Eye size={14} /> <strong>{t('観察のヒント', 'Observation Tip')}</strong>
            </div>
            {isEn ? (
              <>
                Switch the thermostat to <strong>NVE (OFF)</strong> to verify that total energy (green line) stays flat, then raise Δt above 0.03 to watch integration error trigger energy blow-up.
              </>
            ) : (
              <>
                熱浴を <strong>NVE (OFF)</strong> にして全エネルギー（緑線）が一定に保たれるのを確認したあと、
                Δt を 0.03 以上に上げてみると、積分誤差によるエネルギー暴走が直感的に分かります。
              </>
            )}
          </div>
        </div>
      </div>

      {/* Real-time Graphs: Energy, g(r), and MSD */}
      <div className="grid-3">
        <div className="card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 4 }}>
            <strong style={{ fontSize: '0.86rem' }}>{t('エネルギー推移（1粒子あたり）', 'Energy History (per Particle)')}</strong>
            <div style={{ display: 'flex', gap: 8, fontSize: '0.7rem' }}>
              <span style={{ color: '#10b981', fontWeight: 700 }}>― E</span>
              <span style={{ color: '#0ea5e9', fontWeight: 700 }}>― K</span>
              <span style={{ color: '#f59e0b', fontWeight: 700 }}>― U</span>
            </div>
          </div>
          {eChart ? (
            <svg viewBox={`0 0 ${eChart.W} ${eChart.H}`} style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={eChart.W} height={eChart.H} rx={8} fill="var(--bg-subtle)" />
              <text x={4} y={18} fontSize={9.5} fill="var(--text-muted)">
                {eChart.maxV.toFixed(1)}
              </text>
              <text x={4} y={eChart.H - 22} fontSize={9.5} fill="var(--text-muted)">
                {eChart.minV.toFixed(1)}
              </text>
              <path d={eChart.pePath} fill="none" stroke="#f59e0b" strokeWidth={1.7} />
              <path d={eChart.kePath} fill="none" stroke="#0ea5e9" strokeWidth={1.7} />
              <path d={eChart.totPath} fill="none" stroke="#10b981" strokeWidth={2.2} />
            </svg>
          ) : (
            <div className="text-muted" style={{ fontSize: '0.82rem' }}>{t('データ収集中...', 'Collecting data...')}</div>
          )}
        </div>

        <div className="card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 4 }}>
            <strong style={{ fontSize: '0.86rem' }}>{t('動径分布関数 g(r)', 'Radial Distribution g(r)')}</strong>
            <span className="text-muted" style={{ fontSize: '0.7rem' }}>{t('点線=1 (理想気体)', 'Dashed = 1 (Ideal Gas)')}</span>
          </div>
          {grChart ? (
            <svg viewBox={`0 0 ${grChart.W} ${grChart.H}`} style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={grChart.W} height={grChart.H} rx={8} fill="var(--bg-subtle)" />
              <line
                x1={grChart.padL}
                y1={grChart.yOne}
                x2={grChart.W - grChart.padR}
                y2={grChart.yOne}
                stroke="var(--text-muted)"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
              <path d={grChart.areaPath} fill="rgba(56, 189, 248, 0.18)" />
              <path d={grChart.path} fill="none" stroke="#0284c7" strokeWidth={2.2} />
              <text x={grChart.padL} y={grChart.H - 6} fontSize={9.5} fill="var(--text-muted)">
                0
              </text>
              <text
                x={grChart.W / 2}
                y={grChart.H - 6}
                fontSize={9.5}
                fill="var(--text-muted)"
                textAnchor="middle"
              >
                {t('距離 r / σ (第1ピーク≈1.12)', 'Distance r / σ (1st peak ≈ 1.12)')}
              </text>
              <text
                x={grChart.W - grChart.padR}
                y={grChart.H - 6}
                fontSize={9.5}
                fill="var(--text-muted)"
                textAnchor="end"
              >
                {grChart.maxR.toFixed(1)}σ
              </text>
              <text x={5} y={grChart.yOne + 3} fontSize={9.5} fill="var(--text-muted)">
                1.0
              </text>
            </svg>
          ) : (
            <div className="text-muted" style={{ fontSize: '0.82rem' }}>{t('データ収集中...', 'Collecting data...')}</div>
          )}
        </div>

        <div className="card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 4 }}>
            <strong style={{ fontSize: '0.86rem' }}>{t('平均二乗変位 MSD(t)', 'Mean Squared Displacement MSD(t)')}</strong>
            <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--violet)', fontWeight: 700 }}>
              D* = {telemetry.diffusionCoeff.toFixed(3)}
            </span>
          </div>
          {msdChart ? (
            <svg viewBox={`0 0 ${msdChart.W} ${msdChart.H}`} style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={msdChart.W} height={msdChart.H} rx={8} fill="var(--bg-subtle)" />
              <path d={msdChart.area} fill="rgba(139, 92, 246, 0.18)" />
              <path d={msdChart.path} fill="none" stroke="#8b5cf6" strokeWidth={2.2} />
              <text x={4} y={18} fontSize={9.5} fill="var(--text-muted)">
                {msdChart.maxMsd.toFixed(1)}
              </text>
              <text x={4} y={msdChart.H - msdChart.padB} fontSize={9.5} fill="var(--text-muted)">
                0
              </text>
              <text
                x={msdChart.W / 2}
                y={msdChart.H - 6}
                fontSize={9.5}
                fill="var(--text-muted)"
                textAnchor="middle"
              >
                {t('傾き = 4D*（固体:平坦 / 液体:線形増加）', 'Slope = 4D* (Solid: flat / Liquid: linear growth)')}
              </text>
            </svg>
          ) : (
            <div className="text-muted" style={{ fontSize: '0.82rem' }}>{t('データ収集中...', 'Collecting data...')}</div>
          )}
        </div>
      </div>
    </div>
  );
};
