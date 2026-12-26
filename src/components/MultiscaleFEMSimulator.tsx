import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Waves, Sparkles, Wind, Radio, Grid, Activity, AlertTriangle } from 'lucide-react';
import {
  DIELECTRIC_MATERIALS,
  FEMMeshDensity,
  FEMSolverMode,
  MicrowaveCFDParams,
  solveMicrowaveCFD,
} from '../simulators/femSurrogateEngine';
import { DifficultyLevel } from '../types';
import { CFDSingleSimulator } from './CFDSingleSimulator';
import { MicrowaveSingleSimulator } from './MicrowaveSingleSimulator';
import { ThermoMechSimulator } from './ThermoMechSimulator';

function thermalColor(tNorm: number): [number, number, number] {
  const u = Math.max(0, Math.min(1, tNorm));
  // Dark blue -> Cyan -> Yellow -> Orange -> Red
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

interface MultiscaleFEMSimulatorProps {
  level: DifficultyLevel;
  relayedMaterialId?: string;
  onRelayToSurrogate?: (materialId: string) => void;
}

export const MultiscaleFEMSimulator: React.FC<MultiscaleFEMSimulatorProps> = ({
  level,
  relayedMaterialId,
  onRelayToSurrogate,
}) => {
  const [subMode, setSubMode] = useState<'cfd' | 'microwave' | 'mw-cfd' | 'thermo-mech'>(() =>
    relayedMaterialId ? 'mw-cfd' : 'mw-cfd'
  );
  const [fieldView, setFieldView] = useState<'temp' | 'efield'>('temp');
  const [showMesh, setShowMesh] = useState<boolean>(true);

  const [params, setParams] = useState<MicrowaveCFDParams>(() => {
    const mat =
      DIELECTRIC_MATERIALS.find((m) => m.id === relayedMaterialId) ??
      DIELECTRIC_MATERIALS[0];
    return {
      materialId: mat.id,
      freqGHz: 2.45,
      powerW: 120,
      flowVelocityCmS: 1.0,
      epsReal: mat.epsReal,
      tanDelta: mat.tanDelta,
      standingWaveRatio: 0.65,
      wallHeatLoss: 2400,
      meshLevel: 'normal',
      solverMode: 'monolithic',
      tempDependentLoss: false,
    };
  });

  useEffect(() => {
    if (!relayedMaterialId) return;
    const mat = DIELECTRIC_MATERIALS.find((m) => m.id === relayedMaterialId);
    if (!mat) return;
    setParams((p) => ({
      ...p,
      materialId: mat.id,
      epsReal: mat.epsReal,
      tanDelta: mat.tanDelta,
    }));
    setSubMode('mw-cfd');
  }, [relayedMaterialId]);

  const result = useMemo(() => solveMicrowaveCFD(params), [params]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectMaterial = (id: string) => {
    const mat = DIELECTRIC_MATERIALS.find((m) => m.id === id);
    if (!mat) return;
    setParams((p) => ({
      ...p,
      materialId: mat.id,
      epsReal: mat.epsReal,
      tanDelta: mat.tanDelta,
    }));
  };

  const applyPreset = (kind: 'static-hotspot' | 'cfd-uniform' | 'ethanol-high' | 'hexane-transparent') => {
    if (kind === 'static-hotspot') {
      setParams((p) => ({
        ...p,
        materialId: 'water',
        freqGHz: 2.45,
        powerW: 140,
        flowVelocityCmS: 0.0,
        epsReal: 78,
        tanDelta: 0.12,
        standingWaveRatio: 0.75,
      }));
    } else if (kind === 'cfd-uniform') {
      setParams((p) => ({
        ...p,
        materialId: 'water',
        freqGHz: 2.45,
        powerW: 140,
        flowVelocityCmS: 2.2,
        epsReal: 78,
        tanDelta: 0.12,
        standingWaveRatio: 0.75,
      }));
    } else if (kind === 'ethanol-high') {
      setParams((p) => ({
        ...p,
        materialId: 'ethanol',
        freqGHz: 2.45,
        powerW: 120,
        flowVelocityCmS: 1.2,
        epsReal: 24.3,
        tanDelta: 0.25,
        standingWaveRatio: 0.65,
      }));
    } else {
      setParams((p) => ({
        ...p,
        materialId: 'hexane',
        freqGHz: 2.45,
        powerW: 180,
        flowVelocityCmS: 0.8,
        epsReal: 1.89,
        tanDelta: 0.001,
        standingWaveRatio: 0.5,
      }));
    }
  };

  useEffect(() => {
    if (subMode !== 'mw-cfd') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { nx, ny, tempField, eFieldSq, velProfile } = result;
    const W = canvas.width;
    const H = canvas.height;
    const cellW = W / nx;
    const cellH = H / ny;

    const maxE = Math.max(0.1, ...eFieldSq);
    const minT = 25;
    const maxT = Math.max(55, result.maxTempC);

    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const idx = iy * nx + ix;
        const norm =
          fieldView === 'temp'
            ? (tempField[idx] - minT) / (maxT - minT)
            : eFieldSq[idx] / maxE;
        const [r, g, b] = thermalColor(norm);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(ix * cellW, iy * cellH, cellW + 0.8, cellH + 0.8);
      }
    }

    // Overlay COMSOL-style triangular FEM mesh + boundary layer prism layers when enabled
    if (showMesh) {
      const meshLevel = params.meshLevel ?? 'normal';
      const stepX = meshLevel === 'coarse' ? 2 : meshLevel === 'fine' ? 3 : 3;
      const stepY = meshLevel === 'coarse' ? 2 : meshLevel === 'fine' ? 3 : 3;

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 0.7;
      for (let iy = 0; iy < ny - stepY; iy += stepY) {
        for (let ix = 0; ix < nx - stepX; ix += stepX) {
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
          // Diagonal split -> unstructured-like triangular FEM elements
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }

      // Draw COMSOL wall boundary-layer inflation strips along top and bottom walls
      const blLayers = meshLevel === 'fine' ? 3 : meshLevel === 'normal' ? 2 : 1;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 0.9;
      for (let b = 1; b <= blLayers; b++) {
        const offset = b * (meshLevel === 'fine' ? 4.5 : 6.5);
        ctx.beginPath();
        ctx.moveTo(0, offset);
        ctx.lineTo(W, offset);
        ctx.moveTo(0, H - offset);
        ctx.lineTo(W, H - offset);
        ctx.stroke();
      }
    }

    // Overlay Poiseuille CFD flow velocity vectors when flow > 0
    if (params.flowVelocityCmS > 0.05) {
      const maxU = Math.max(...velProfile) || 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 1.4;
      for (let iy = 2; iy < ny - 1; iy += 3) {
        const uRatio = velProfile[iy] / maxU;
        const arrowLen = 10 + uRatio * 24;
        const py = (iy + 0.5) * cellH;
        for (let ix = 5; ix < nx - 4; ix += 9) {
          const px = ix * cellW;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + arrowLen, py);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px + arrowLen, py);
          ctx.lineTo(px + arrowLen - 4, py - 3);
          ctx.lineTo(px + arrowLen - 4, py + 3);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Top microwave port indicator
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(W * 0.25, 0, W * 0.5, 20);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `↓ マイクロ波照射ポート (${params.freqGHz} GHz / ${params.powerW} W) ↓`,
      W * 0.5,
      14
    );
  }, [result, fieldView, subMode, params.freqGHz, params.powerW, params.flowVelocityCmS, showMesh, params.meshLevel]);

  const activeMat =
    DIELECTRIC_MATERIALS.find((m) => m.id === params.materialId) ??
    DIELECTRIC_MATERIALS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Sub-mode switcher: CFD single, Microwave single, Coupled, Surrogate */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${subMode === 'cfd' ? 'active-pill' : ''}`}
            onClick={() => setSubMode('cfd')}
          >
            <Wind size={15} /> ① CFD 単体（流場・Re・ΔP）
          </button>
          <button
            className={`btn-secondary btn-sm ${subMode === 'microwave' ? 'active-pill' : ''}`}
            onClick={() => setSubMode('microwave')}
          >
            <Radio size={15} /> ② マイクロ波 単体（波・S₁₁・導波管）
          </button>
          <button
            className={`btn-secondary btn-sm ${subMode === 'mw-cfd' ? 'active-pill' : ''}`}
            onClick={() => setSubMode('mw-cfd')}
          >
            <Waves size={15} /> ③ マイクロ波 × CFD 連成
          </button>
          <button
            className={`btn-secondary btn-sm ${subMode === 'thermo-mech' ? 'active-pill' : ''}`}
            onClick={() => setSubMode('thermo-mech')}
          >
            <Flame size={15} /> ④ 熱応力連成（伝熱 × 構造）
          </button>
        </div>
        {onRelayToSurrogate && (
          <button
            className="btn-primary btn-sm"
            onClick={() => onRelayToSurrogate(params.materialId)}
          >
            <Sparkles size={14} /> サロゲートモデルで逆設計する →
          </button>
        )}
      </div>

      {subMode === 'cfd' && <CFDSingleSimulator level={level} />}
      {subMode === 'microwave' && <MicrowaveSingleSimulator level={level} />}
      {subMode === 'thermo-mech' && <ThermoMechSimulator level={level} />}

      {subMode === 'mw-cfd' && (
        <>
          <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <strong style={{ fontSize: '0.9rem' }}>マルチフィジックス実験プリセット</strong>
              <div className="preset-row">
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('static-hotspot')}>
                  <Flame size={14} /> 静止加熱（ホットスポット発生）
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('cfd-uniform')}>
                  <Wind size={14} /> CFD層流あり（温度均一化）
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('ethanol-high')}>
                  エタノール（高tan δ急加熱）
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyPreset('hexane-transparent')}>
                  ヘキサン（マイクロ波透過）
                </button>
              </div>
            </div>

            {/* COMSOL-style Study, Mesh & Solver Bar */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 10,
                borderTop: '1px solid var(--border-color)',
                fontSize: '0.78rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Grid size={13} /> メッシュ (物理制御):
                </span>
                {(['coarse', 'normal', 'fine'] as FEMMeshDensity[]).map((m) => (
                  <button
                    key={m}
                    className={`btn-secondary btn-sm ${(params.meshLevel ?? 'normal') === m ? 'active-pill' : ''}`}
                    style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                    onClick={() => setParams((p) => ({ ...p, meshLevel: m }))}
                  >
                    {m === 'coarse' ? '粗い' : m === 'normal' ? '標準' : '細かい＋境界層'}
                  </button>
                ))}
                <button
                  className={`btn-secondary btn-sm ${showMesh ? 'active-pill' : ''}`}
                  style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                  onClick={() => setShowMesh((v) => !v)}
                >
                  メッシュ表示 {showMesh ? 'ON' : 'OFF'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Activity size={13} /> ソルバー:
                </span>
                {(['monolithic', 'segregated'] as FEMSolverMode[]).map((s) => (
                  <button
                    key={s}
                    className={`btn-secondary btn-sm ${(params.solverMode ?? 'monolithic') === s ? 'active-pill' : ''}`}
                    style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                    onClick={() => setParams((p) => ({ ...p, solverMode: s }))}
                  >
                    {s === 'monolithic' ? '完全連成 (MUMPS)' : '分離解法 (GMRES)'}
                  </button>
                ))}
                <button
                  className={`btn-secondary btn-sm ${params.tempDependentLoss ? 'active-pill' : ''}`}
                  style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                  onClick={() =>
                    setParams((p) => ({ ...p, tempDependentLoss: !p.tempDependentLoss }))
                  }
                >
                  ε&quot;(T) 強連成 {params.tempDependentLoss ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          {result.meshWarning && (
            <div className="callout callout-amber" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>
                <strong>COMSOL 波長メッシュ診断：</strong> {result.meshWarning}
              </span>
            </div>
          )}

          <div className="sim-layout">
            {/* Left: 2D Field Canvas */}
            <div className="sim-canvas-wrap">
              <div className="sim-canvas-header">
                <strong>
                  {fieldView === 'temp'
                    ? '2D 温度分布 T(x, y) + 層流速度ベクトル'
                    : '2D 電場強度分布 |E(x, y)|²（定在波＋浸透減衰）'}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={`btn-secondary btn-sm ${fieldView === 'temp' ? 'active-pill' : ''}`}
                    style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                    onClick={() => setFieldView('temp')}
                  >
                    温度 T
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${fieldView === 'efield' ? 'active-pill' : ''}`}
                    style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                    onClick={() => setFieldView('efield')}
                  >
                    電場 |E|²
                  </button>
                </div>
              </div>

              <canvas
                ref={canvasRef}
                width={528}
                height={264}
                className="sim-canvas"
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#94a3b8', marginTop: 8, flexWrap: 'wrap', gap: 6 }}>
                <span>← 流入口 (25°C) · 流路長 10 cm × 深さ 4 cm</span>
                <span>流出口平均: {result.outletAvgTempC.toFixed(1)} °C →</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 8,
                  fontSize: '0.72rem',
                  color: '#94a3b8',
                }}
              >
                <span>{fieldView === 'temp' ? '25 °C' : '低電場'}</span>
                <div
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 99,
                    background: 'linear-gradient(90deg, #0f2373, #1eaaf0, #e1eb46, #fa8214, #fa1e37)',
                  }}
                />
                <span>
                  {fieldView === 'temp' ? `${result.maxTempC.toFixed(1)} °C` : 'ホットスポット'}
                </span>
              </div>

              {/* COMSOL-style Solver Convergence & Mesh Telemetry Strip */}
              <div
                style={{
                  marginTop: 12,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(15, 23, 42, 0.72)',
                  border: '1px solid rgba(56, 189, 248, 0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, fontSize: '0.73rem', color: '#cbd5e1' }}>
                  <span>
                    <strong>収束プロット</strong>：{result.solverLabel}（{result.iterations} 反復 ·{' '}
                    <span style={{ color: result.converged ? '#34d399' : '#fbbf24', fontWeight: 700 }}>
                      {result.converged ? '収束 (<10⁻⁵)' : '緩慢収束'}
                    </span>
                    ）
                  </span>
                  <span className="mono" style={{ fontSize: '0.71rem', color: '#94a3b8' }}>
                    要素: {result.elementCount.toLocaleString()} · DOF: {result.dofCount.toLocaleString()} · λ_m/h ={' '}
                    <strong style={{ color: result.elementsPerWavelength < 6 ? '#fbbf24' : '#34d399' }}>
                      {result.elementsPerWavelength >= 99 ? '>99' : result.elementsPerWavelength.toFixed(1)}
                    </strong>
                  </span>
                </div>
                <svg viewBox="0 0 420 68" style={{ width: '100%', height: 64, display: 'block' }}>
                  <line x1="34" y1="8" x2="34" y2="56" stroke="#334155" strokeWidth="1" />
                  <line x1="34" y1="56" x2="410" y2="56" stroke="#334155" strokeWidth="1" />
                  {/* Target tolerance line 1e-5 (y ≈ 44) */}
                  <line x1="34" y1="45" x2="410" y2="45" stroke="#10b981" strokeDasharray="3 3" strokeWidth="1" />
                  <text x="38" y="42" fill="#34d399" fontSize="8">収束判定 10⁻⁵</text>
                  <text x="4" y="13" fill="#94a3b8" fontSize="8">10⁰</text>
                  <text x="4" y="36" fill="#94a3b8" fontSize="8">10⁻³</text>
                  <text x="4" y="56" fill="#94a3b8" fontSize="8">10⁻⁶</text>
                  <polyline
                    fill="none"
                    stroke={(params.solverMode ?? 'monolithic') === 'monolithic' ? '#38bdf8' : '#f59e0b'}
                    strokeWidth="2"
                    points={result.residualHistory
                      .map((logR, idx) => {
                        const x = 34 + (idx / Math.max(1, result.residualHistory.length - 1)) * 372;
                        const clamped = Math.max(-6.5, Math.min(0, logR));
                        const y = 8 + ((-clamped) / 6.5) * 48;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                  {result.residualHistory.map((logR, idx) => {
                    const x = 34 + (idx / Math.max(1, result.residualHistory.length - 1)) * 372;
                    const clamped = Math.max(-6.5, Math.min(0, logR));
                    const y = 8 + ((-clamped) / 6.5) * 48;
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r={2.1}
                        fill={(params.solverMode ?? 'monolithic') === 'monolithic' ? '#38bdf8' : '#f59e0b'}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Right: Controls & Multiphysics Telemetry */}
            <div className="card sim-controls" style={{ padding: '18px 20px' }}>
              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-box-label">最高温度 T_max</div>
                  <div className="metric-box-val" style={{ color: 'var(--rose)' }}>
                    {result.maxTempC.toFixed(1)}°C
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">温度ムラ ΔT</div>
                  <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                    {result.nonUniformityC.toFixed(1)} K
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">浸透深さ D_p</div>
                  <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                    {result.penetrationDepthCm >= 99 ? '>99' : result.penetrationDepthCm.toFixed(2)} cm
                  </div>
                </div>
              </div>

              <div className="control-group">
                <label className="control-label">流体材料（MD/DFT由来の誘電率・粘度を入力）</label>
                <select
                  className="sim-select"
                  value={params.materialId}
                  onChange={(e) => selectMaterial(e.target.value)}
                >
                  {DIELECTRIC_MATERIALS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (ε&apos;={m.epsReal}, tan δ={m.tanDelta})
                    </option>
                  ))}
                </select>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                  {activeMat.note}
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>CFD 層流平均流速 v (Re = {result.reynoldsNumber.toFixed(0)})</span>
                  <span className="control-value">{params.flowVelocityCmS.toFixed(1)} cm/s</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4.0}
                  step={0.1}
                  value={params.flowVelocityCmS}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, flowVelocityCmS: parseFloat(e.target.value) }))
                  }
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>マイクロ波入力パワー P</span>
                  <span className="control-value">{params.powerW} W</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={240}
                  step={10}
                  value={params.powerW}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, powerW: parseFloat(e.target.value) }))
                  }
                />
              </div>

              {level !== 'beginner' && (
                <>
                  <div className="control-group">
                    <div className="control-label">
                      <span>マイクロ波周波数 f（ISM帯）</span>
                      <span className="control-value">
                        {params.freqGHz} GHz (媒質内λ={result.wavelengthInMediumCm.toFixed(2)} cm)
                      </span>
                    </div>
                    <div className="preset-row">
                      {[0.915, 2.45, 5.8].map((fq) => (
                        <button
                          key={fq}
                          className={`btn-secondary btn-sm ${params.freqGHz === fq ? 'active-pill' : ''}`}
                          onClick={() => setParams((p) => ({ ...p, freqGHz: fq }))}
                        >
                          {fq} GHz
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <div className="control-label">
                      <span>誘電損失角 tan δ（手動調整で浸透深さ変化を体験）</span>
                      <span className="control-value">{params.tanDelta.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.001}
                      max={0.40}
                      step={0.005}
                      value={params.tanDelta}
                      onChange={(e) =>
                        setParams((p) => ({ ...p, tanDelta: parseFloat(e.target.value) }))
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
                    発展設定：比誘電率 ε&apos;・共振反射率・壁面放熱境界
                  </span>
                  <div className="control-group">
                    <div className="control-label">
                      <span>比誘電率実部 ε&apos;（大きいほど媒質内波長が短縮）</span>
                      <span className="control-value">{params.epsReal.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={1.5}
                      max={90}
                      step={1}
                      value={params.epsReal}
                      onChange={(e) =>
                        setParams((p) => ({ ...p, epsReal: parseFloat(e.target.value) }))
                      }
                    />
                  </div>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="control-group">
                      <div className="control-label">
                        <span>キャビティ反射率</span>
                        <span className="control-value">{params.standingWaveRatio.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.0}
                        max={0.9}
                        step={0.05}
                        value={params.standingWaveRatio}
                        onChange={(e) =>
                          setParams((p) => ({
                            ...p,
                            standingWaveRatio: parseFloat(e.target.value),
                          }))
                        }
                      />
                    </div>
                    <div className="control-group">
                      <div className="control-label">
                        <span>壁面放熱 h_loss</span>
                        <span className="control-value">{params.wallHeatLoss ?? 2400}</span>
                      </div>
                      <input
                        type="range"
                        min={400}
                        max={6000}
                        step={200}
                        value={params.wallHeatLoss ?? 2400}
                        onChange={(e) =>
                          setParams((p) => ({
                            ...p,
                            wallHeatLoss: parseInt(e.target.value, 10),
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {level === 'beginner' && (
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  ※上のレベルを「基礎」「発展」に切り替えると、周波数 f・誘電損失 tan δ・比誘電率 ε&apos;・キャビティ反射率・壁面放熱境界が解放されます。
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
