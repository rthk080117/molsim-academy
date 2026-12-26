import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Grid, ShieldAlert, Wrench } from 'lucide-react';
import {
  solveThermoMech,
  THERMO_MATERIALS,
  ThermoBoundary,
  ThermoMechParams,
} from '../simulators/thermoMechEngine';
import { DifficultyLevel } from '../types';

function stressColor(uNorm: number): [number, number, number] {
  const u = Math.max(0, Math.min(1, uNorm));
  // COMSOL Rainbow / Thermal-Stress map: Navy -> Cyan -> Green -> Yellow -> Red
  if (u < 0.25) {
    const s = u / 0.25;
    return [Math.round(16 + s * 14), Math.round(40 + s * 140), Math.round(135 + s * 105)];
  }
  if (u < 0.5) {
    const s = (u - 0.25) / 0.25;
    return [Math.round(30 + s * 55), Math.round(180 + s * 40), Math.round(240 - s * 130)];
  }
  if (u < 0.75) {
    const s = (u - 0.5) / 0.25;
    return [Math.round(85 + s * 160), Math.round(220 - s * 20), Math.round(110 - s * 80)];
  }
  const s = (u - 0.75) / 0.25;
  return [Math.round(245 + s * 5), Math.round(200 - s * 165), Math.round(30 + s * 25)];
}

interface ThermoMechSimulatorProps {
  level: DifficultyLevel;
}

export const ThermoMechSimulator: React.FC<ThermoMechSimulatorProps> = ({ level }) => {
  const [params, setParams] = useState<ThermoMechParams>({
    materialId: 'alumina',
    heatPowerFactor: 1.4,
    hotspotPosX: 0.5,
    boundary: 'clamped-both',
    ambientCoolH: 350,
    deformScale: 65,
  });
  const [viewMode, setViewMode] = useState<'stress' | 'temp' | 'disp'>('stress');
  const [showMesh, setShowMesh] = useState(true);

  const result = useMemo(() => solveThermoMech(params), [params]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeMat =
    THERMO_MATERIALS.find((m) => m.id === params.materialId) ?? THERMO_MATERIALS[0];

  const applyPreset = (kind: 'ceramic-shock' | 'bimaterial-warp' | 'sus-reactor' | 'free-relief') => {
    if (kind === 'ceramic-shock') {
      setParams({
        materialId: 'alumina',
        heatPowerFactor: 1.7,
        hotspotPosX: 0.5,
        boundary: 'clamped-both',
        ambientCoolH: 320,
        deformScale: 75,
      });
    } else if (kind === 'bimaterial-warp') {
      setParams({
        materialId: 'si-cu',
        heatPowerFactor: 1.5,
        hotspotPosX: 0.5,
        boundary: 'bimaterial',
        ambientCoolH: 260,
        deformScale: 60,
      });
    } else if (kind === 'sus-reactor') {
      setParams({
        materialId: 'sus304',
        heatPowerFactor: 1.25,
        hotspotPosX: 0.35,
        boundary: 'clamped-both',
        ambientCoolH: 300,
        deformScale: 55,
      });
    } else {
      setParams({
        materialId: 'alumina',
        heatPowerFactor: 1.7,
        hotspotPosX: 0.5,
        boundary: 'free-roller',
        ambientCoolH: 320,
        deformScale: 75,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, W, H);

    const { nx, ny, tempC, uxMm, uyMm, uMagUm, vonMisesMPa } = result;
    const padX = 56;
    const plateW = W - padX * 2;
    const plateH = 112;
    const baseY = (H - plateH) * 0.52;
    const pxPerMm = plateW / 100; // 100 mm plate

    // Draw original undeformed outline (dashed gray)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(padX, baseY, plateW, plateH);
    ctx.setLineDash([]);

    const getPos = (ix: number, iy: number): [number, number] => {
      const idx = iy * nx + ix;
      const x0 = padX + (ix / (nx - 1)) * plateW;
      const y0 = baseY + (iy / (ny - 1)) * plateH;
      const scale = params.deformScale;
      return [x0 + uxMm[idx] * pxPerMm * scale, y0 + uyMm[idx] * pxPerMm * scale];
    };

    const maxVal =
      viewMode === 'stress'
        ? Math.max(40, result.maxVonMisesMPa)
        : viewMode === 'temp'
        ? Math.max(45, result.maxTempC)
        : Math.max(5, result.maxDispUm);
    const minVal = viewMode === 'temp' ? 25 : 0;

    // Draw deformed FEM quad/triangle cells colored by stress/temp/disp
    for (let iy = 0; iy < ny - 1; iy++) {
      for (let ix = 0; ix < nx - 1; ix++) {
        const i00 = iy * nx + ix;
        const i10 = iy * nx + (ix + 1);
        const i11 = (iy + 1) * nx + (ix + 1);
        const i01 = (iy + 1) * nx + ix;

        const field =
          viewMode === 'stress' ? vonMisesMPa : viewMode === 'temp' ? tempC : uMagUm;
        const avg = 0.25 * (field[i00] + field[i10] + field[i11] + field[i01]);
        const norm = (avg - minVal) / Math.max(1e-3, maxVal - minVal);
        const [r, g, b] = stressColor(norm);

        const p00 = getPos(ix, iy);
        const p10 = getPos(ix + 1, iy);
        const p11 = getPos(ix + 1, iy + 1);
        const p01 = getPos(ix, iy + 1);

        ctx.beginPath();
        ctx.moveTo(p00[0], p00[1]);
        ctx.lineTo(p10[0], p10[1]);
        ctx.lineTo(p11[0], p11[1]);
        ctx.lineTo(p01[0], p01[1]);
        ctx.closePath();
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fill();

        if (showMesh) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
          ctx.lineWidth = 0.65;
          ctx.stroke();
          // Triangle diagonal every other step for clean FEM look
          ctx.beginPath();
          ctx.moveTo(p00[0], p00[1]);
          ctx.lineTo(p11[0], p11[1]);
          ctx.stroke();
        }
      }
    }

    // Bimaterial interface line
    if (params.boundary === 'bimaterial') {
      const midY = Math.floor(ny / 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      for (let ix = 0; ix < nx; ix++) {
        const [px, py] = getPos(ix, midY);
        if (ix === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText('Si (低CTE) / Cu (高CTE) 接合界面', padX + 10, baseY + plateH * 0.5 - 4);
    }

    // Draw boundary condition symbols (fixed clamp walls or rollers)
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.2;
    if (params.boundary === 'clamped-both') {
      // Left & Right fixed walls
      ctx.beginPath();
      ctx.moveTo(padX - 2, baseY - 12);
      ctx.lineTo(padX - 2, baseY + plateH + 12);
      ctx.moveTo(padX + plateW + 2, baseY - 12);
      ctx.lineTo(padX + plateW + 2, baseY + plateH + 12);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText('完全固定', 6, baseY + plateH * 0.5 + 3);
      ctx.fillText('完全固定', padX + plateW + 8, baseY + plateH * 0.5 + 3);
    } else if (params.boundary === 'free-roller') {
      ctx.beginPath();
      ctx.moveTo(padX - 2, baseY - 12);
      ctx.lineTo(padX - 2, baseY + plateH + 12);
      ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText('ピン固定', 6, baseY + plateH * 0.5 + 3);
      ctx.fillText('自由膨張→', padX + plateW + 6, baseY + plateH * 0.5 + 3);
    }

    // Hotspot indicator arrow on top
    const hx = padX + params.hotspotPosX * plateW;
    ctx.fillStyle = '#fb7185';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↓ 局所加熱ホットスポット ↓', hx, 20);
    ctx.textAlign = 'left';
  }, [result, viewMode, showMesh, params.deformScale, params.boundary, params.hotspotPosX]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: '0.92rem' }}>熱応力連成（伝熱 × 構造力学）プリセット</strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              温度分布 T(x,y) → 熱ひずみ ε_th = αΔT → 拘束・異材ミスマッチによる変形と von Mises 応力を連成解析
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('ceramic-shock')}>
              <Flame size={13} /> セラミック急加熱（熱衝撃破壊）
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('free-relief')}>
              拘束解除（自由膨張で応力劇減！）
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('bimaterial-warp')}>
              <Wrench size={13} /> Si×Cu 異材接合（CTE反り）
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('sus-reactor')}>
              SUS304 反応管ホットスポット
            </button>
          </div>
        </div>
      </div>

      {result.isFailureRisk && (
        <div className="callout callout-rose" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={17} style={{ flexShrink: 0 }} />
          <span>
            <strong>熱応力破壊・降伏警告（安全率 S_F = {result.safetyFactor.toFixed(2)} &lt; 1.0）：</strong>
            最大 von Mises 応力 <span className="mono">{result.maxVonMisesMPa.toFixed(0)} MPa</span> が材料の降伏/破壊強度{' '}
            <span className="mono">{result.yieldMPa} MPa</span> を超えています！拘束を「自由膨張」へ逃がすか、温度ムラ ΔT を低減してください。
          </span>
        </div>
      )}

      <div className="sim-layout">
        {/* Left: 2D Deformed Thermal Stress FEM Mesh Canvas */}
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <strong>
              2D 熱構造連成 FEM（変形 {params.deformScale}× 拡大・破線＝加熱前形状）
            </strong>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {(['stress', 'temp', 'disp'] as const).map((m) => (
                <button
                  key={m}
                  className={`btn-secondary btn-sm ${viewMode === m ? 'active-pill' : ''}`}
                  style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                  onClick={() => setViewMode(m)}
                >
                  {m === 'stress' ? 'von Mises 応力' : m === 'temp' ? '温度 T' : '変位 |u|'}
                </button>
              ))}
              <button
                className={`btn-secondary btn-sm ${showMesh ? 'active-pill' : ''}`}
                style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                onClick={() => setShowMesh((v) => !v)}
              >
                <Grid size={12} /> メッシュ
              </button>
            </div>
          </div>

          <canvas ref={canvasRef} width={540} height={270} className="sim-canvas" />

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: '0.72rem', color: '#94a3b8' }}>
            <span>{viewMode === 'temp' ? '25 °C' : '0'}</span>
            <div
              style={{
                flex: 1,
                height: 6,
                borderRadius: 99,
                background: 'linear-gradient(90deg, #102887, #1eb4f0, #55dc6e, #f5c81e, #fa2337)',
              }}
            />
            <span>
              {viewMode === 'stress'
                ? `${result.maxVonMisesMPa.toFixed(0)} MPa`
                : viewMode === 'temp'
                ? `${result.maxTempC.toFixed(1)} °C`
                : `${result.maxDispUm.toFixed(1)} μm`}
            </span>
          </div>
        </div>

        {/* Right: Controls & Mechanical Telemetry */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">最大 von Mises 応力</div>
              <div
                className="metric-box-val"
                style={{ color: result.isFailureRisk ? 'var(--rose)' : 'var(--amber)' }}
              >
                {result.maxVonMisesMPa.toFixed(0)} MPa
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">安全率 S_F (σ_y/σ)</div>
              <div
                className="metric-box-val"
                style={{ color: result.safetyFactor < 1 ? 'var(--rose)' : result.safetyFactor < 1.5 ? 'var(--amber)' : 'var(--emerald)' }}
              >
                {result.safetyFactor > 99 ? '>99' : result.safetyFactor.toFixed(2)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">最大変位 |u|_max</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {result.maxDispUm.toFixed(1)} μm
              </div>
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">構造材料（ヤング率 E・線膨張係数 α・強度 σ_y）</label>
            <select
              className="sim-select"
              value={params.materialId}
              onChange={(e) => setParams((p) => ({ ...p, materialId: e.target.value }))}
            >
              {THERMO_MATERIALS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (E={m.youngsGPa} GPa, α={m.ctePpmK} ppm/K)
                </option>
              ))}
            </select>
            <div className="text-muted" style={{ fontSize: '0.73rem' }}>{activeMat.note}</div>
          </div>

          <div className="control-group">
            <label className="control-label">構造拘束・接合条件（応力発生の最大の鍵！）</label>
            <div className="preset-row">
              {(
                [
                  { id: 'clamped-both', label: '両端完全固定' },
                  { id: 'bimaterial', label: '異材接合 (CTE差)' },
                  { id: 'free-roller', label: '自由膨張 (片端ローラ)' },
                ] as { id: ThermoBoundary; label: string }[]
              ).map((b) => (
                <button
                  key={b.id}
                  className={`btn-secondary btn-sm ${params.boundary === b.id ? 'active-pill' : ''}`}
                  onClick={() => setParams((p) => ({ ...p, boundary: b.id }))}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>局所加熱強度（最高温度 T_max = {result.maxTempC.toFixed(0)} °C）</span>
              <span className="control-value">{(params.heatPowerFactor * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.4}
              step={0.1}
              value={params.heatPowerFactor}
              onChange={(e) =>
                setParams((p) => ({ ...p, heatPowerFactor: parseFloat(e.target.value) }))
              }
            />
          </div>

          {level !== 'beginner' && (
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="control-group">
                <div className="control-label">
                  <span>ホットスポット位置 x</span>
                  <span className="control-value">{(params.hotspotPosX * 100).toFixed(0)} mm</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={0.8}
                  step={0.05}
                  value={params.hotspotPosX}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, hotspotPosX: parseFloat(e.target.value) }))
                  }
                />
              </div>
              <div className="control-group">
                <div className="control-label">
                  <span>変形表示倍率</span>
                  <span className="control-value">{params.deformScale}×</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={140}
                  step={5}
                  value={params.deformScale}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, deformScale: parseInt(e.target.value, 10) }))
                  }
                />
              </div>
            </div>
          )}

          {level === 'advanced' && (
            <div className="control-group">
              <div className="control-label">
                <span>冷却熱伝達係数 h_cool（急冷すると ΔT 減少）</span>
                <span className="control-value">{params.ambientCoolH} W/(m²·K)</span>
              </div>
              <input
                type="range"
                min={120}
                max={900}
                step={30}
                value={params.ambientCoolH}
                onChange={(e) =>
                  setParams((p) => ({ ...p, ambientCoolH: parseInt(e.target.value, 10) }))
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
