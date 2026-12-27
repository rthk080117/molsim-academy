import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Wind, Droplets, Gauge, Grid } from 'lucide-react';
import {
  CFDGeometry,
  CFDSingleParams,
  CFDTurbulenceMode,
  solveCFDSingle,
} from '../simulators/cfdSingleEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

function velocityColor(uNorm: number): [number, number, number] {
  const u = Math.max(0, Math.min(1, uNorm));
  // Deep navy -> Blue -> Cyan -> Emerald -> Yellow -> Coral
  if (u < 0.25) {
    const s = u / 0.25;
    return [Math.round(12 + s * 10), Math.round(25 + s * 80), Math.round(75 + s * 140)];
  }
  if (u < 0.5) {
    const s = (u - 0.25) / 0.25;
    return [Math.round(22 + s * 20), Math.round(105 + s * 100), Math.round(215 - s * 45)];
  }
  if (u < 0.75) {
    const s = (u - 0.5) / 0.25;
    return [Math.round(42 + s * 198), Math.round(205 + s * 25), Math.round(170 - s * 115)];
  }
  const s = (u - 0.75) / 0.25;
  return [Math.round(240 + s * 10), Math.round(230 - s * 155), Math.round(55 - s * 10)];
}

interface CFDSingleSimulatorProps {
  level: DifficultyLevel;
}

export const CFDSingleSimulator: React.FC<CFDSingleSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [params, setParams] = useState<CFDSingleParams>({
    geometry: 'cylinder',
    inletVelocityCmS: 8.0,
    viscosityMpaS: 0.89,
    channelHeightCm: 2.5,
    densityKgM3: 997,
    wallSlipRatio: 0.0,
    turbulenceMode: 'laminar',
  });

  const [showMesh, setShowMesh] = useState<boolean>(true);
  const [meshDensity, setMeshDensity] = useState<'coarse' | 'normal' | 'fine'>('normal');

  const result = useMemo(() => solveCFDSingle(params), [params]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Estimate COMSOL CFD mesh telemetry & wall y+ from current wall shear stress τ_w
  const meshStats = useMemo(() => {
    const uTau = Math.sqrt(Math.max(1e-7, result.wallShearPa) / params.densityKgM3);
    const nu = (params.viscosityMpaS * 1e-3) / params.densityKgM3;
    // First-layer prism cell height Δy1 depends on mesh density (in m)
    const dy1 =
      meshDensity === 'fine'
        ? params.channelHeightCm * 0.01 * 0.0028
        : meshDensity === 'normal'
        ? params.channelHeightCm * 0.01 * 0.0085
        : params.channelHeightCm * 0.01 * 0.025;
    const yPlus = (uTau * (dy1 * 0.5)) / Math.max(1e-9, nu);
    const elemCount = meshDensity === 'fine' ? 14820 : meshDensity === 'normal' ? 4860 : 1240;
    const dofCount = Math.round(elemCount * 3.4);
    const yPlusStatus =
      yPlus <= 5
        ? { label: isEn ? 'Low-Re Viscous Sublayer Resolved (y⁺ ≤ 5)' : '低Re 粘性底層解像 (y⁺ ≤ 5)', color: '#34d399' }
        : yPlus <= 30
        ? { label: isEn ? 'Buffer Layer (Wall-Function Error Risk)' : 'バッファ層 (壁関数誤差注意)', color: '#fbbf24' }
        : { label: isEn ? 'Log-Law Wall-Function Region (y⁺ > 30)' : '対数則・壁関数適用域 (y⁺ > 30)', color: '#38bdf8' };
    return { yPlus, elemCount, dofCount, yPlusStatus };
  }, [result.wallShearPa, params.densityKgM3, params.viscosityMpaS, params.channelHeightCm, meshDensity, isEn]);

  const applyPreset = (kind: 'stokes' | 'cylinder-laminar' | 'step-recirc' | 'turbulent-rans') => {
    if (kind === 'stokes') {
      setParams((p) => ({
        ...p,
        geometry: 'cylinder',
        inletVelocityCmS: 2.5,
        viscosityMpaS: 55.0,
        channelHeightCm: 2.0,
        densityKgM3: 1260,
        turbulenceMode: 'laminar',
      }));
    } else if (kind === 'cylinder-laminar') {
      setParams((p) => ({
        ...p,
        geometry: 'cylinder',
        inletVelocityCmS: 10.0,
        viscosityMpaS: 0.89,
        channelHeightCm: 2.5,
        densityKgM3: 997,
        turbulenceMode: 'laminar',
      }));
    } else if (kind === 'step-recirc') {
      setParams((p) => ({
        ...p,
        geometry: 'step',
        inletVelocityCmS: 14.0,
        viscosityMpaS: 0.89,
        channelHeightCm: 3.0,
        densityKgM3: 997,
        turbulenceMode: 'laminar',
      }));
    } else {
      setParams((p) => ({
        ...p,
        geometry: 'channel',
        inletVelocityCmS: 32.0,
        viscosityMpaS: 0.89,
        channelHeightCm: 3.5,
        densityKgM3: 997,
        turbulenceMode: 'rans',
      }));
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { nx, ny, speedField, uField, vField, solidMask } = result;
    const W = canvas.width;
    const H = canvas.height;
    const cellW = W / nx;
    const cellH = H / ny;
    const maxS = Math.max(0.01, ...speedField);

    // 1. Speed magnitude heatmap
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const idx = iy * nx + ix;
        if (solidMask[idx] === 1) {
          ctx.fillStyle = '#1e293b';
        } else {
          const [r, g, b] = velocityColor(speedField[idx] / maxS);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
        }
        ctx.fillRect(ix * cellW, iy * cellH, cellW + 0.8, cellH + 0.8);
      }
    }

    // 2. Solid obstacle border highlight
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    if (params.geometry === 'cylinder') {
      ctx.beginPath();
      ctx.ellipse(W * 0.28, H * 0.5, W * 0.24 / 2.1, H * 0.24 * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (params.geometry === 'step') {
      ctx.strokeRect(0, H * 0.525, W * 0.28, H * 0.475);
    }

    // 2.5 COMSOL-style FEM triangular mesh + wall boundary-layer prism overlay
    if (showMesh) {
      const stepX = meshDensity === 'coarse' ? 5 : meshDensity === 'fine' ? 2 : 3;
      const stepY = meshDensity === 'coarse' ? 4 : meshDensity === 'fine' ? 2 : 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 0.65;
      for (let iy = 0; iy < ny - stepY; iy += stepY) {
        for (let ix = 0; ix < nx - stepX; ix += stepX) {
          const idx = iy * nx + ix;
          if (solidMask[idx] === 1) continue;
          const x0 = ix * cellW;
          const y0 = iy * cellH;
          const x1 = Math.min(W, (ix + stepX) * cellW);
          const y1 = Math.min(H, (iy + stepY) * cellH);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y0);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x0, y1);
          ctx.closePath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }

      // Wall prism boundary layer (inflation layers) along top/bottom walls & cylinder surface
      const blLayers = meshDensity === 'fine' ? 4 : meshDensity === 'normal' ? 3 : 1;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 0.9;
      for (let b = 1; b <= blLayers; b++) {
        const off = b * (meshDensity === 'fine' ? 3.5 : 5.5);
        ctx.beginPath();
        ctx.moveTo(0, off);
        ctx.lineTo(W, off);
        ctx.moveTo(0, H - off);
        ctx.lineTo(W, H - off);
        ctx.stroke();
        if (params.geometry === 'cylinder') {
          ctx.beginPath();
          ctx.ellipse(
            W * 0.28,
            H * 0.5,
            (W * 0.24) / 2.1 + off,
            H * 0.24 * 0.5 + off,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
      }
    }

    // 3. Velocity vector arrows (showing recirculation / flow direction)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;

    for (let iy = 2; iy < ny - 1; iy += 3) {
      for (let ix = 3; ix < nx - 2; ix += 5) {
        const idx = iy * nx + ix;
        if (solidMask[idx] === 1) continue;
        const u = uField[idx];
        const v = vField[idx];
        const mag = Math.hypot(u, v);
        if (mag < maxS * 0.03) continue;

        const len = 7 + (mag / maxS) * 16;
        const dx = (u / mag) * len;
        const dy = (v / mag) * len;
        const px = (ix + 0.5) * cellW;
        const py = (iy + 0.5) * cellH;

        ctx.beginPath();
        ctx.moveTo(px - dx * 0.35, py - dy * 0.35);
        ctx.lineTo(px + dx * 0.65, py + dy * 0.65);
        ctx.stroke();

        const ang = Math.atan2(dy, dx);
        const ex = px + dx * 0.65;
        const ey = py + dy * 0.65;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - 4.5 * Math.cos(ang - 0.5), ey - 4.5 * Math.sin(ang - 0.5));
        ctx.lineTo(ex - 4.5 * Math.cos(ang + 0.5), ey - 4.5 * Math.sin(ang + 0.5));
        ctx.closePath();
        ctx.fill();
      }
    }

    // 4. Right outlet velocity profile curve overlay
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let iy = 0; iy < ny; iy++) {
      const uOut = uField[iy * nx + (nx - 2)];
      const xPlot = W - 46 + (uOut / maxS) * 38;
      const yPlot = (iy + 0.5) * cellH;
      if (iy === 0) ctx.moveTo(xPlot, yPlot);
      else ctx.lineTo(xPlot, yPlot);
    }
    ctx.stroke();
  }, [result, params.geometry, showMesh, meshDensity]);

  const regimeBadge =
    result.reynoldsNumber > 4000
      ? 'badge-rose'
      : result.reynoldsNumber > 2100
      ? 'badge-amber'
      : 'badge-beginner';

  const regimeLabelText = !isEn
    ? result.regimeLabel
    : result.reynoldsNumber > 4000
    ? 'Turbulent Regime (Inertia-Dominated · Eddy Mixing)'
    : result.reynoldsNumber > 2100
    ? 'Transitional Regime (Laminar → Turbulent)'
    : result.reynoldsNumber < 20
    ? 'Stokes Flow (Very Low Re · Purely Viscous)'
    : 'Laminar Flow (Viscosity-Dominated · Smooth)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: '0.92rem' }}>{t('CFD 単体実験プリセット（流れのレジームを比較）', 'Single-Physics CFD Presets (Compare Flow Regimes)')}</strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                '粘度・流速・流路形状によるレイノルズ数 Re・圧力損失 ΔP・後流剥離渦・放物線 vs 乱流平坦プロファイルを体験',
                'Explore Reynolds number Re, pressure drop ΔP, wake separation vortices, and parabolic vs. turbulent flat profiles across viscosity, velocity, and geometry'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('stokes')}>
              <Droplets size={13} /> {t('高粘度グリセリン (低Re)', 'High-Viscosity Glycerin (Low Re)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('cylinder-laminar')}>
              <Wind size={13} /> {t('円柱回り・後流剥離', 'Cylinder Wake Separation')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('step-recirc')}>
              {t('バックステップ再循環渦', 'Backward-Facing Step Recirculation')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('turbulent-rans')}>
              <Gauge size={13} /> {t('高Re 乱流 (RANS平坦分布)', 'High-Re Turbulent (RANS Flat Profile)')}
            </button>
          </div>
        </div>
      </div>

      <div className="sim-layout">
        {/* Left: 2D CFD Velocity Field Canvas */}
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <strong>{t('2D CFD 流速分布 |u(x, y)|・速度ベクトル・出口プロファイル', '2D CFD Speed Field |u(x, y)| · Velocity Vectors · Outlet Profile')}</strong>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className={`btn-secondary btn-sm ${showMesh ? 'active-pill' : ''}`}
                style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                onClick={() => setShowMesh((v) => !v)}
              >
                <Grid size={12} /> {t('境界層メッシュ', 'Boundary-Layer Mesh')} {showMesh ? 'ON' : 'OFF'}
              </button>
              <span className={`badge ${regimeBadge}`}>{regimeLabelText}</span>
            </div>
          </div>

          <canvas ref={canvasRef} width={540} height={268} className="sim-canvas" />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.73rem',
              color: '#94a3b8',
              marginTop: 8,
              flexWrap: 'wrap',
              gap: 6,
            }}
          >
            <span>{t(`→ 流入 U₀ = ${params.inletVelocityCmS.toFixed(1)} cm/s (一様流入)`, `→ Inlet U₀ = ${params.inletVelocityCmS.toFixed(1)} cm/s (Uniform Inlet)`)}</span>
            <span>{t(`右端青線: 発達した出口速度分布 (最大 ${result.maxVelocityCmS.toFixed(1)} cm/s)`, `Right Blue Curve: Developed Outlet Profile (Max ${result.maxVelocityCmS.toFixed(1)} cm/s)`)}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: '0.72rem', color: '#94a3b8' }}>
            <span>{t('0 cm/s (壁・剥離域)', '0 cm/s (Wall / Wake)')}</span>
            <div
              style={{
                flex: 1,
                height: 6,
                borderRadius: 99,
                background: 'linear-gradient(90deg, #0c194b, #1669d7, #2acd9c, #f0e637, #fa4b2d)',
              }}
            />
            <span>{result.maxVelocityCmS.toFixed(1)} {t('cm/s (高速流)', 'cm/s (High Speed)')}</span>
          </div>

          {/* COMSOL CFD Mesh & y+ Diagnostic Bar */}
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 10,
              background: 'rgba(15, 23, 42, 0.72)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              fontSize: '0.73rem',
              color: '#cbd5e1',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
              <strong>{t('物理制御メッシュ:', 'Physics-Controlled Mesh:')}</strong>
              {(['coarse', 'normal', 'fine'] as const).map((m) => (
                <button
                  key={m}
                  className={`btn-secondary btn-sm ${meshDensity === m ? 'active-pill' : ''}`}
                  style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                  onClick={() => setMeshDensity(m)}
                >
                  {m === 'coarse' ? t('粗い', 'Coarse') : m === 'normal' ? t('標準', 'Normal') : t('細かい', 'Fine')}
                </button>
              ))}
            </div>
            <div className="mono" style={{ fontSize: '0.71rem', color: '#94a3b8' }}>
              {t('要素:', 'Elements:')} {meshStats.elemCount.toLocaleString()} · DOF: {meshStats.dofCount.toLocaleString()} · {t('壁面第1層', '1st Wall Layer')}{' '}
              <strong style={{ color: meshStats.yPlusStatus.color }}>
                y⁺ = {meshStats.yPlus < 10 ? meshStats.yPlus.toFixed(2) : meshStats.yPlus.toFixed(1)} ({meshStats.yPlusStatus.label})
              </strong>
            </div>
          </div>
        </div>

        {/* Right: Level-linked CFD Controls */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t('レイノルズ数 Re', 'Reynolds Number Re')}</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {result.reynoldsNumber < 10
                  ? result.reynoldsNumber.toFixed(1)
                  : Math.round(result.reynoldsNumber).toLocaleString()}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('圧力損失 ΔP', 'Pressure Drop ΔP')}</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                {result.pressureDropPa >= 100
                  ? `${result.pressureDropPa.toFixed(0)} Pa`
                  : `${result.pressureDropPa.toFixed(2)} Pa`}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('壁せん断応力 τ_w', 'Wall Shear Stress τ_w')}</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {result.wallShearPa.toFixed(3)} Pa
              </div>
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">{t('流路ジオメトリ（障害物・段差）', 'Channel Geometry (Obstacle / Step)')}</label>
            <select
              className="sim-select"
              value={params.geometry}
              onChange={(e) => setParams((p) => ({ ...p, geometry: e.target.value as CFDGeometry }))}
            >
              <option value="channel">{t('平行平板ポアズイユ流（発達流）', 'Parallel-Plate Poiseuille Flow (Developed)')}</option>
              <option value="cylinder">{t('円柱障害物まわりの流れ（後流剥離）', 'Flow Past a Circular Cylinder (Wake Separation)')}</option>
              <option value="step">{t('バックステップ急拡大流（再循環渦）', 'Backward-Facing Step Expansion (Recirculation Vortex)')}</option>
            </select>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>{t('入口平均流速 U₀', 'Inlet Mean Velocity U₀')}</span>
              <span className="control-value">{params.inletVelocityCmS.toFixed(1)} cm/s</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={40}
              step={0.5}
              value={params.inletVelocityCmS}
              onChange={(e) =>
                setParams((p) => ({ ...p, inletVelocityCmS: parseFloat(e.target.value) }))
              }
            />
          </div>

          {level !== 'beginner' && (
            <>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('流体粘度 μ（MD / 実験物性：水≈0.89, 油/グリセリン大）', 'Fluid Viscosity μ (MD/Exp: Water ≈ 0.89, Oil/Glycerin High)')}</span>
                  <span className="control-value">{params.viscosityMpaS.toFixed(2)} mPa·s</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={60}
                  step={0.3}
                  value={params.viscosityMpaS}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, viscosityMpaS: parseFloat(e.target.value) }))
                  }
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('流路高さ H（狭いと ΔP ∝ H⁻² で圧力損失急増！）', 'Channel Height H (Narrower H Spikes ΔP ∝ H⁻²!)')}</span>
                  <span className="control-value">{params.channelHeightCm.toFixed(1)} cm</span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={6.0}
                  step={0.1}
                  value={params.channelHeightCm}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, channelHeightCm: parseFloat(e.target.value) }))
                  }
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
              <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                {t('発展設定：乱流モデル・壁面スリップ境界・流体密度', 'Advanced: Turbulence Model · Wall Slip BC · Fluid Density')}
              </span>

              <div className="control-group">
                <label className="control-label">{t('流れモデル（層流 vs RANS 乱流渦粘性）', 'Flow Model (Laminar vs. RANS Eddy Viscosity)')}</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={`btn-secondary btn-sm ${params.turbulenceMode === 'laminar' ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setParams((p) => ({ ...p, turbulenceMode: 'laminar' as CFDTurbulenceMode }))}
                  >
                    {t('層流 (放物線分布)', 'Laminar (Parabolic)')}
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${params.turbulenceMode === 'rans' ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setParams((p) => ({ ...p, turbulenceMode: 'rans' as CFDTurbulenceMode }))}
                  >
                    {t('RANS 乱流 (1/7乗則)', 'RANS Turbulent (1/7th Power)')}
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('壁面スリップ比', 'Wall Slip Ratio')}</span>
                    <span className="control-value">{(params.wallSlipRatio * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.45}
                    step={0.05}
                    value={params.wallSlipRatio}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, wallSlipRatio: parseFloat(e.target.value) }))
                    }
                  />
                </div>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('密度 ρ', 'Density ρ')}</span>
                    <span className="control-value">{params.densityKgM3} kg/m³</span>
                  </div>
                  <input
                    type="range"
                    min={650}
                    max={1400}
                    step={25}
                    value={params.densityKgM3}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, densityKgM3: parseInt(e.target.value, 10) }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                '※上のレベルを「基礎」「発展」に切り替えると、流体粘度 μ・流路高さ H・RANS 乱流モデル・壁面スリップ境界・密度 ρ が解放されます。',
                'Note: Switch the level above to Intermediate or Advanced to unlock fluid viscosity μ, channel height H, RANS turbulence, wall slip BC, and density ρ.'
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
