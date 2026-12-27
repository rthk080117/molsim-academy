import React, { useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Flame,
  ChevronRight,
  ChevronLeft,
  Terminal,
  Award,
  Layers,
  FastForward,
} from 'lucide-react';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getImplementationWorkflow,
  WorkflowTopicId,
  WorkflowConfig,
  VisualSpec,
  LineChartVisual,
  BarCompareVisual,
  ScatterParityVisual,
  EnergyProfileVisual,
  CosmoSurfaceVisual,
  FemBlueprintVisual,
  StepStatus,
} from '../data/workflows';

interface ImplementationWorkflowLabProps {
  topic: WorkflowTopicId;
  level: DifficultyLevel;
}

/* ==================== SVG Visual Renderers ==================== */

const LineChartSVG: React.FC<{ v: LineChartVisual }> = ({ v }) => {
  const W = 480;
  const H = 210;
  const padL = 52;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const allPts = v.series.flatMap((s) => s.points);
  const xs = allPts.map((p) => p.x);
  const ys = allPts.map((p) => p.y);
  if (v.thresholdY) ys.push(v.thresholdY.value);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs) === minX ? minX + 1 : Math.max(...xs);
  const rawMinY = v.yRange ? v.yRange[0] : Math.min(...ys);
  const rawMaxY = v.yRange ? v.yRange[1] : Math.max(...ys);
  const yPad = (rawMaxY - rawMinY) * 0.08 || 1;
  const minY = v.yRange ? rawMinY : rawMinY - yPad;
  const maxY = v.yRange ? rawMaxY : rawMaxY + yPad;

  const sx = (x: number) => padL + ((x - minX) / (maxX - minX)) * (W - padL - padR);
  const sy = (y: number) => H - padB - ((y - minY) / (maxY - minY || 1)) * (H - padT - padB);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minY + t * (maxY - minY));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--canvas-bg)' }}>
        {/* Grid */}
        {yTicks.map((yt, idx) => {
          const py = sy(yt);
          return (
            <g key={idx}>
              <line x1={padL} y1={py} x2={W - padR} y2={py} stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" />
              <text x={padL - 6} y={py + 3} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                {Math.abs(yt) >= 1000 ? yt.toExponential(0) : Number(yt.toFixed(1))}
              </text>
            </g>
          );
        })}
        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#475569" strokeWidth="1.2" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#475569" strokeWidth="1.2" />

        {/* Threshold line */}
        {v.thresholdY && (
          <g>
            <line
              x1={padL}
              y1={sy(v.thresholdY.value)}
              x2={W - padR}
              y2={sy(v.thresholdY.value)}
              stroke={v.thresholdY.color || '#10b981'}
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />
            <text
              x={W - padR - 4}
              y={sy(v.thresholdY.value) - 4}
              textAnchor="end"
              fill={v.thresholdY.color || '#34d399'}
              fontSize="9.5"
              fontWeight="600"
            >
              {v.thresholdY.label}
            </text>
          </g>
        )}

        {/* Series */}
        {v.series.map((s, si) => {
          const d = s.points.map((p, pi) => `${pi === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(' ');
          return (
            <g key={si}>
              {s.points.length > 1 && (
                <path
                  d={d}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.dashed ? 1.8 : 2.5}
                  strokeDasharray={s.dashed ? '5 4' : undefined}
                />
              )}
              {s.points.map((p, pi) => (
                <circle
                  key={pi}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={s.points.length === 1 ? 5.5 : 2.6}
                  fill={s.color}
                  stroke={s.points.length === 1 ? '#ffffff' : 'none'}
                  strokeWidth={1.5}
                />
              ))}
            </g>
          );
        })}

        {/* Axis labels */}
        <text x={(padL + W - padR) / 2} y={H - 8} textAnchor="middle" fill="#cbd5e1" fontSize="10">
          {v.xLabel}
        </text>
        <text x={13} y={(padT + H - padB) / 2} textAnchor="middle" fill="#cbd5e1" fontSize="10" transform={`rotate(-90 13 ${(padT + H - padB) / 2})`}>
          {v.yLabel}
        </text>

        {/* Legend */}
        <g transform={`translate(${padL + 8}, ${padT + 4})`}>
          {v.series.map((s, si) => (
            <g key={si} transform={`translate(${si * 155}, 0)`}>
              <line x1={0} y1={5} x2={16} y2={5} stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dashed ? '4 3' : undefined} />
              <text x={20} y={8} fill="#e2e8f0" fontSize="9.5">{s.name}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

const BarCompareSVG: React.FC<{ v: BarCompareVisual }> = ({ v }) => {
  const W = 480;
  const H = 200;
  const padL = 50;
  const padR = 20;
  const padT = 22;
  const padB = 40;

  const vals = v.bars.map((b) => b.value);
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(0, ...vals);
  const span = maxVal - minVal || 1;
  const lo = minVal < 0 ? minVal - span * 0.12 : 0;
  const hi = maxVal > 0 ? maxVal + span * 0.16 : 0.2;

  const sy = (val: number) => H - padB - ((val - lo) / (hi - lo || 1)) * (H - padT - padB);
  const zeroY = sy(0);
  const plotW = W - padL - padR;
  const slotW = plotW / Math.max(1, v.bars.length);
  const barW = Math.min(64, slotW * 0.56);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--canvas-bg)' }}>
      <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#475569" strokeWidth="1.2" />
      <line x1={padL} y1={zeroY} x2={W - padR} y2={zeroY} stroke="#64748b" strokeWidth="1.3" />

      {v.bars.map((b, i) => {
        const cx = padL + slotW * (i + 0.5);
        const yTop = b.value >= 0 ? sy(b.value) : zeroY;
        const barH = Math.max(2, Math.abs(sy(b.value) - zeroY));
        return (
          <g key={i}>
            <rect x={cx - barW / 2} y={yTop} width={barW} height={barH} rx={4} fill={b.color} opacity={0.92} />
            <text
              x={cx}
              y={b.value >= 0 ? yTop - 6 : yTop + barH + 12}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {b.value}
            </text>
            <text x={cx} y={H - 14} textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
              {b.label.length > 15 ? `${b.label.slice(0, 14)}…` : b.label}
            </text>
          </g>
        );
      })}
      <text x={14} y={(padT + H - padB) / 2} textAnchor="middle" fill="#cbd5e1" fontSize="10" transform={`rotate(-90 14 ${(padT + H - padB) / 2})`}>
        {v.yLabel}
      </text>
    </svg>
  );
};

const ScatterParitySVG: React.FC<{ v: ScatterParityVisual; isEn: boolean }> = ({ v, isEn }) => {
  const W = 480;
  const H = 215;
  const padL = 56;
  const padR = 24;
  const padT = 18;
  const padB = 34;
  const sx = (x: number) => padL + ((x - v.minVal) / (v.maxVal - v.minVal || 1)) * (W - padL - padR);
  const sy = (y: number) => H - padB - ((y - v.minVal) / (v.maxVal - v.minVal || 1)) * (H - padT - padB);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--canvas-bg)' }}>
      <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#475569" strokeWidth="1.2" />
      <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#475569" strokeWidth="1.2" />
      {/* y=x parity diagonal */}
      <line x1={sx(v.minVal)} y1={sy(v.minVal)} x2={sx(v.maxVal)} y2={sy(v.maxVal)} stroke="#34d399" strokeWidth="1.6" strokeDasharray="5 4" />
      <text x={W - padR - 6} y={padT + 14} textAnchor="end" fill="#34d399" fontSize="9.5" fontWeight="600">
        {isEn ? 'Ideal parity y = x' : '理想一致 y = x'}
      </text>
      {v.points.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill={p.color || '#38bdf8'} opacity={0.9} stroke="#0f172a" strokeWidth={0.8} />
      ))}
      <text x={(padL + W - padR) / 2} y={H - 8} textAnchor="middle" fill="#cbd5e1" fontSize="10">{v.xLabel}</text>
      <text x={14} y={(padT + H - padB) / 2} textAnchor="middle" fill="#cbd5e1" fontSize="10" transform={`rotate(-90 14 ${(padT + H - padB) / 2})`}>{v.yLabel}</text>
    </svg>
  );
};

const EnergyProfileSVG: React.FC<{ v: EnergyProfileVisual }> = ({ v }) => {
  const W = 480;
  const H = 205;
  const padL = 50;
  const padR = 20;
  const padT = 22;
  const padB = 34;

  const xs = v.curve.map((p) => p.x);
  const ys = v.curve.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs) || 1;
  const minY = Math.min(...ys) - 0.2;
  const maxY = Math.max(...ys) + 0.3;

  const sx = (x: number) => padL + ((x - minX) / (maxX - minX || 1)) * (W - padL - padR);
  const sy = (y: number) => H - padB - ((y - minY) / (maxY - minY || 1)) * (H - padT - padB);
  const pathD = v.curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--canvas-bg)' }}>
      <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#475569" strokeWidth="1.2" />
      <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#475569" strokeWidth="1.2" />
      <path d={pathD} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
      {v.markers?.map((m, i) => (
        <g key={i}>
          <circle
            cx={sx(m.x)}
            cy={sy(m.y)}
            r={m.highlight ? 6 : 4}
            fill={m.color || '#38bdf8'}
            stroke="#ffffff"
            strokeWidth={m.highlight ? 1.8 : 1}
          />
          {m.label && (
            <text x={sx(m.x)} y={sy(m.y) - 10} textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="700">
              {m.label}
            </text>
          )}
        </g>
      ))}
      <text x={(padL + W - padR) / 2} y={H - 8} textAnchor="middle" fill="#cbd5e1" fontSize="10">{v.xLabel}</text>
      <text x={14} y={(padT + H - padB) / 2} textAnchor="middle" fill="#cbd5e1" fontSize="10" transform={`rotate(-90 14 ${(padT + H - padB) / 2})`}>{v.yLabel}</text>
    </svg>
  );
};

const CosmoSurfaceSVG: React.FC<{ v: CosmoSurfaceVisual; isEn: boolean }> = ({ v, isEn }) => {
  const W = 480;
  const H = 210;
  const cx = 105;
  const cy = 105;
  const r = 56;

  const sigmaColor = (s: number) => {
    if (!v.screeningActive) return '#64748b';
    if (s < -0.008) return '#f43f5e'; // H-donor (negative screening charge)
    if (s > 0.008) return '#3b82f6'; // H-acceptor (positive screening charge)
    return '#10b981'; // nonpolar
  };

  const maxArea = Math.max(1, ...v.profileBins.map((b) => b.area));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--canvas-bg)' }}>
      {/* Left: Molecule + COSMO conductor cavity segments */}
      <text x={cx} y={18} textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="700">
        {isEn ? `COSMO Cavity Surface (${v.moleculeName})` : `COSMO キャビティ表面 (${v.moleculeName})`}
      </text>
      <circle cx={cx} cy={cy} r={r + 12} fill="none" stroke="rgba(148,163,184,0.28)" strokeDasharray="4 3" />
      <text x={cx} y={cy + r + 26} textAnchor="middle" fill="#94a3b8" fontSize="9">
        {v.screeningActive
          ? isEn
            ? 'Ideal Conductor (ε = ∞)'
            : '完全導体境界 (ε = ∞)'
          : isEn
          ? '⚠ Vacuum (ε = 1: no screening)'
          : '⚠ 真空 (ε = 1：遮蔽なし)'}
      </text>

      {v.segments.map((seg, i) => {
        const px = cx + Math.cos(seg.angle) * r;
        const py = cy + Math.sin(seg.angle) * r;
        return (
          <circle
            key={i}
            cx={px}
            cy={py}
            r={7.5}
            fill={sigmaColor(seg.sigma)}
            stroke="#0f172a"
            strokeWidth={1.2}
          />
        );
      })}
      {/* Molecule core schematic */}
      <circle cx={cx - 12} cy={cy} r={14} fill="#334155" stroke="#94a3b8" strokeWidth={1.2} />
      <circle cx={cx + 14} cy={cy - 8} r={12} fill="#475569" stroke="#cbd5e1" strokeWidth={1.2} />
      <circle cx={cx + 16} cy={cy + 15} r={8} fill="#e2e8f0" />
      <text x={cx - 12} y={cy + 3} textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">C</text>
      <text x={cx + 14} y={cy - 5} textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="700">O</text>
      <text x={cx + 16} y={cy + 18} textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="700">H</text>

      {/* Divider */}
      <line x1={215} y1={14} x2={215} y2={H - 14} stroke="rgba(148,163,184,0.22)" />

      {/* Right: sigma-profile histogram */}
      <text x={348} y={18} textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="700">
        {isEn ? 'Extracted σ-Profile p(σ)' : '抽出された σ-プロファイル p(σ)'}
      </text>
      <line x1={238} y1={165} x2={464} y2={165} stroke="#475569" strokeWidth="1.2" />
      {v.profileBins.map((b, i) => {
        const bx = 242 + i * 10.4;
        const bh = (b.area / maxArea) * 124;
        return (
          <rect
            key={i}
            x={bx}
            y={165 - bh}
            width={8}
            height={Math.max(1.5, bh)}
            rx={1.5}
            fill={sigmaColor(b.sigma)}
          />
        );
      })}
      <text x={246} y={180} fill="#fb7185" fontSize="8.5">{isEn ? '-0.02 (H-donor)' : '-0.02 (H-ドナー)'}</text>
      <text x={350} y={180} textAnchor="middle" fill="#34d399" fontSize="8.5">{isEn ? '0 (Nonpolar)' : '0 (非極性)'}</text>
      <text x={460} y={180} textAnchor="end" fill="#60a5fa" fontSize="8.5">{isEn ? '+0.02 (H-acceptor)' : '+0.02 (H-アクセプタ)'}</text>
      <text x={350} y={197} textAnchor="middle" fill="#94a3b8" fontSize="9">
        {isEn ? 'Screening Charge Density σ (e/Å²)' : '遮蔽電荷密度 σ (e/Å²)'}
      </text>
    </svg>
  );
};

const FemBlueprintSVG: React.FC<{ v: FemBlueprintVisual; isEn: boolean }> = ({ v, isEn }) => {
  const W = 480;
  const H = 215;

  // Domain rectangle coordinates
  const x0 = 70;
  const y0 = 38;
  const dw = 340;
  const dh = 128;

  const isStep = v.geometryType === 'step';
  const isCavity = v.geometryType === 'cavity';

  // Path for geometry outline
  const geomPath = isStep
    ? `M ${x0} ${y0} L ${x0 + dw} ${y0} L ${x0 + dw} ${y0 + dh} L ${x0 + 115} ${y0 + dh} L ${x0 + 115} ${y0 + dh * 0.55} L ${x0} ${y0 + dh * 0.55} Z`
    : `M ${x0} ${y0} L ${x0 + dw} ${y0} L ${x0 + dw} ${y0 + dh} L ${x0} ${y0 + dh} Z`;

  // Mesh density counts
  const nx = v.meshDensity === 'fine' ? 18 : v.meshDensity === 'normal' ? 10 : 5;
  const ny = v.meshDensity === 'fine' ? 8 : v.meshDensity === 'normal' ? 5 : 3;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--canvas-bg)' }}>
      <defs>
        <linearGradient id="cfdGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#10b981" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="mwHotspot" cx="52%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.8" />
          <stop offset="85%" stopColor="#3b82f6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1e293b" stopOpacity="0.4" />
        </radialGradient>
        <clipPath id="femClip">
          <path d={geomPath} />
        </clipPath>
      </defs>

      {/* Domain Fill */}
      <path
        d={geomPath}
        fill={
          v.stage === 'field' && !v.bcWarning
            ? v.physicsMode === 'microwave'
              ? 'url(#mwHotspot)'
              : 'url(#cfdGrad)'
            : 'rgba(30, 41, 59, 0.85)'
        }
        stroke="#38bdf8"
        strokeWidth="2"
      />

      {/* Microwave inner reactor tube when cavity */}
      {isCavity && (
        <g clipPath="url(#femClip)">
          <circle
            cx={x0 + dw * 0.52}
            cy={y0 + dh * 0.5}
            r={34}
            fill={v.stage === 'field' && !v.bcWarning ? 'rgba(244,63,94,0.45)' : 'rgba(56,189,248,0.18)'}
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeDasharray={v.stage === 'mesh' ? '3 2' : undefined}
          />
          <text x={x0 + dw * 0.52} y={y0 + dh * 0.5 + 3} textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontWeight="700">
            {isEn ? 'Solvent Tube (ε*)' : '溶媒反応管 (ε*)'}
          </text>
        </g>
      )}

      {/* Stage 3: Mesh Overlay */}
      {v.stage === 'mesh' && (
        <g clipPath="url(#femClip)" stroke="rgba(125,211,252,0.52)" strokeWidth="0.9">
          {Array.from({ length: nx + 1 }, (_, i) => {
            const x = x0 + (i / nx) * dw;
            return <line key={`vx-${i}`} x1={x} y1={y0} x2={x} y2={y0 + dh} />;
          })}
          {Array.from({ length: ny + 1 }, (_, j) => {
            const y = y0 + (j / ny) * dh;
            return <line key={`hy-${j}`} x1={x0} y1={y} x2={x0 + dw} y2={y} />;
          })}
          {/* Diagonal lines for triangular mesh */}
          {v.meshType === 'tri' &&
            Array.from({ length: nx }, (_, i) =>
              Array.from({ length: ny }, (_, j) => {
                const xa = x0 + (i / nx) * dw;
                const xb = x0 + ((i + 1) / nx) * dw;
                const ya = y0 + (j / ny) * dh;
                const yb = y0 + ((j + 1) / ny) * dh;
                return <line key={`d-${i}-${j}`} x1={xa} y1={ya} x2={xb} y2={yb} stroke="rgba(251,191,36,0.45)" />;
              })
            )}
          {/* Boundary layer inflation lines for quad-bl */}
          {v.meshType === 'quad-bl' && (
            <g stroke="#34d399" strokeWidth="1.0">
              <line x1={x0} y1={y0 + 4} x2={x0 + dw} y2={y0 + 4} />
              <line x1={x0} y1={y0 + 9} x2={x0 + dw} y2={y0 + 9} />
              <line x1={x0} y1={y0 + dh - 4} x2={x0 + dw} y2={y0 + dh - 4} />
              <line x1={x0} y1={y0 + dh - 9} x2={x0 + dw} y2={y0 + dh - 9} />
            </g>
          )}
        </g>
      )}

      {/* Stage 5: Flow streamlines / Standing wave pattern */}
      {v.stage === 'field' && !v.bcWarning && (
        <g clipPath="url(#femClip)">
          {v.physicsMode === 'cfd' ? (
            <>
              <path d={`M ${x0 + 10} ${y0 + 28} Q ${x0 + 180} ${y0 + 22}, ${x0 + dw - 10} ${y0 + 40}`} fill="none" stroke="#ffffff" strokeWidth="1.8" strokeDasharray="6 4" />
              <path d={`M ${x0 + 10} ${y0 + 52} Q ${x0 + 160} ${y0 + 65}, ${x0 + dw - 10} ${y0 + 72}`} fill="none" stroke="#ffffff" strokeWidth="1.8" strokeDasharray="6 4" />
              {isStep && (
                <ellipse cx={x0 + 158} cy={y0 + dh - 26} rx={28} ry={16} fill="none" stroke="#fda4af" strokeWidth="1.8" strokeDasharray="4 3" />
              )}
            </>
          ) : (
            <path
              d={Array.from({ length: 40 }, (_, i) => {
                const px = x0 + (i / 39) * dw;
                const py = y0 + dh * 0.5 + Math.sin(i * 0.65) * 28 * Math.exp(-i * 0.02);
                return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
              }).join(' ')}
              fill="none"
              stroke="#fef08a"
              strokeWidth="2.2"
            />
          )}
        </g>
      )}

      {/* Boundary Annotations */}
      {/* B1 Left */}
      <line x1={x0} y1={y0} x2={x0} y2={isStep ? y0 + dh * 0.55 : y0 + dh} stroke="#38bdf8" strokeWidth="3.5" />
      <text x={x0 - 8} y={y0 + 34} textAnchor="end" fill="#7dd3fc" fontSize="9.5" fontWeight="700">{v.inletLabel}</text>
      {(v.stage === 'bc' || v.stage === 'field') && (
        <text x={x0 - 12} y={y0 + 50} textAnchor="end" fill="#38bdf8" fontSize="14">→</text>
      )}

      {/* B2 Top Wall */}
      <text x={x0 + dw / 2} y={y0 - 10} textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="600">{v.wallLabel}</text>

      {/* B3 Right Outlet */}
      <line x1={x0 + dw} y1={y0} x2={x0 + dw} y2={y0 + dh} stroke={v.bcWarning ? '#f43f5e' : '#34d399'} strokeWidth="3.5" />
      <text x={x0 + dw + 8} y={y0 + dh / 2 + 3} textAnchor="start" fill={v.bcWarning ? '#fda4af' : '#6ee7b7'} fontSize="9.5" fontWeight="700">
        {v.outletLabel}
      </text>

      {/* Warning Overlay */}
      {v.bcWarning && (
        <g>
          <rect x={125} y={84} width={230} height={36} rx={8} fill="rgba(225,29,72,0.9)" />
          <text x={240} y={106} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
            ⚠ {v.bcWarning}
          </text>
        </g>
      )}

      {/* Bottom caption */}
      <text x={W / 2} y={H - 12} textAnchor="middle" fill="#94a3b8" fontSize="9.5">
        {v.stage === 'geometry'
          ? isEn
            ? 'Domain Ω: Length 120 mm × Height 40 mm'
            : 'ジオメトリ定義 Ω：長さ 120 mm × 高さ 40 mm'
          : v.stage === 'bc'
          ? isEn
            ? 'Boundary Conditions: B1 (Inlet/Port) / B2 (Wall) / B3 (Ref/Outlet)'
            : '境界条件 B1(入力) / B2(壁面) / B3(基準・出口)'
          : v.stage === 'mesh'
          ? isEn
            ? `Mesh: ${v.meshType === 'quad-bl' ? 'Structured Quad + 6-Layer BL (green)' : 'Unstructured Tri'} (${v.meshDensity})`
            : `メッシュ：${v.meshType === 'quad-bl' ? '構造四辺形 + 緑色6層境界層' : '非構造三角形'} (${v.meshDensity})`
          : v.physicsMode === 'microwave'
          ? isEn
            ? '2.45 GHz Standing-Wave E-Field & Dielectric Heating Hotspots'
            : '2.45 GHz 定在波電場 ＆ 誘電加熱ホットスポット分布'
          : isEn
          ? 'Steady Navier-Stokes Velocity Field & Wall Separation Vortex'
          : '定常 Navier-Stokes 速度場 ＆ 壁面剥離渦'}
      </text>
    </svg>
  );
};

const VisualRenderer: React.FC<{ visual: VisualSpec; isEn: boolean }> = ({ visual, isEn }) => {
  return (
    <div
      style={{
        border: '1px solid var(--border-color)',
        borderRadius: 12,
        padding: 12,
        background: 'var(--bg-subtle)',
      }}
    >
      <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
        {visual.title}
      </div>
      {visual.kind === 'line-chart' && <LineChartSVG v={visual} />}
      {visual.kind === 'bar-compare' && <BarCompareSVG v={visual} />}
      {visual.kind === 'scatter-parity' && <ScatterParitySVG v={visual} isEn={isEn} />}
      {visual.kind === 'energy-profile' && <EnergyProfileSVG v={visual} />}
      {visual.kind === 'cosmo-surface' && <CosmoSurfaceSVG v={visual} isEn={isEn} />}
      {visual.kind === 'fem-blueprint' && <FemBlueprintSVG v={visual} isEn={isEn} />}
      {visual.annotation && (
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>
          {visual.annotation}
        </div>
      )}
    </div>
  );
};

/* ==================== Main Interactive Component ==================== */

export const ImplementationWorkflowLab: React.FC<ImplementationWorkflowLabProps> = ({ topic, level }) => {
  const { lang, isEn, t } = useLanguage();
  const wf = getImplementationWorkflow(topic, lang);

  const [config, setConfig] = useState<WorkflowConfig>(() => ({ ...wf.defaultConfig }));
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [executedSteps, setExecutedSteps] = useState<Record<string, boolean>>(() => ({
    [wf.steps[0].id]: true,
  }));
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [showArtifact, setShowArtifact] = useState<boolean>(true);

  const stepResults = useMemo(() => wf.steps.map((s) => s.evaluate(config)), [wf, config]);
  const currentStep = wf.steps[activeIdx];
  const currentEval = stepResults[activeIdx];
  const finalAudit = useMemo(() => wf.finalSummary(config, stepResults), [wf, config, stepResults]);

  const updateParam = (key: string, val: string | number) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
    setExecutedSteps((prev) => ({ ...prev, [currentStep.id]: true }));
  };

  const handleRunAndNext = () => {
    setExecutedSteps((prev) => ({ ...prev, [currentStep.id]: true }));
    if (activeIdx < wf.steps.length - 1) {
      const nextStep = wf.steps[activeIdx + 1];
      setExecutedSteps((prev) => ({ ...prev, [currentStep.id]: true, [nextStep.id]: true }));
      setActiveIdx(activeIdx + 1);
    } else {
      const allExec: Record<string, boolean> = {};
      wf.steps.forEach((s) => {
        allExec[s.id] = true;
      });
      setExecutedSteps(allExec);
      setShowSummary(true);
    }
  };

  const handleRunAll = () => {
    const allExec: Record<string, boolean> = {};
    wf.steps.forEach((s) => {
      allExec[s.id] = true;
    });
    setExecutedSteps(allExec);
    setActiveIdx(wf.steps.length - 1);
    setShowSummary(true);
  };

  const handleApplyPreset = (preset: WorkflowConfig) => {
    setConfig({ ...preset });
    const allExec: Record<string, boolean> = {};
    wf.steps.forEach((s) => {
      allExec[s.id] = true;
    });
    setExecutedSteps(allExec);
    setShowSummary(true);
  };

  const handleReset = () => {
    setConfig({ ...wf.defaultConfig });
    setActiveIdx(0);
    setExecutedSteps({ [wf.steps[0].id]: true });
    setShowSummary(false);
  };

  const statusToneColor = (status: StepStatus) =>
    status === 'ok'
      ? { bg: 'var(--emerald-bg)', fg: 'var(--emerald)', border: 'rgba(5,150,105,0.35)' }
      : status === 'warn'
      ? { bg: 'var(--amber-bg)', fg: 'var(--amber)', border: 'rgba(217,119,6,0.38)' }
      : { bg: 'var(--rose-bg)', fg: 'var(--rose)', border: 'rgba(225,29,72,0.4)' };

  const curTone = statusToneColor(currentEval.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header Banner */}
      <div className="card" style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}>
              <Layers size={14} />{' '}
              {t(
                `実装・手順体験シミュレータ（対応ソフト系：${wf.softwareEcosystem}）`,
                `Hands-On Implementation Simulator (Ecosystem: ${wf.softwareEcosystem})`
              )}
            </div>
            <h2 style={{ margin: '2px 0 6px', fontSize: '1.16rem' }}>{wf.title}</h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{wf.subtitle}</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleApplyPreset(wf.bestPracticeConfig)}
              style={{ fontSize: '0.78rem', padding: '7px 11px', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Sparkles size={14} color="var(--emerald)" /> {t('推奨ベストプラクティス', 'Best Practice')}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleApplyPreset(wf.failureModeConfig)}
              style={{ fontSize: '0.78rem', padding: '7px 11px', display: 'inline-flex', alignItems: 'center', gap: 5 }}
              title={wf.failureModeLabel}
            >
              <Flame size={14} color="var(--rose)" /> {t('典型的な失敗例を試す', 'Try Failure Mode')}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleRunAll}
              style={{ fontSize: '0.78rem', padding: '7px 11px', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <FastForward size={14} color="var(--accent)" /> {t('全工程一括診断', 'Run All & Audit')}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
              style={{ fontSize: '0.78rem', padding: '7px 10px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <RotateCcw size={13} /> {t('リセット', 'Reset')}
            </button>
          </div>
        </div>

        {/* Horizontal Interactive Pipeline Stepper */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid var(--border-color)',
          }}
        >
          {wf.steps.map((step, idx) => {
            const ev = stepResults[idx];
            const executed = Boolean(executedSteps[step.id]);
            const isActive = idx === activeIdx;
            const tone = statusToneColor(ev.status);

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setExecutedSteps((prev) => ({ ...prev, [step.id]: true }));
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    borderRadius: 10,
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: isActive ? 700 : 600,
                    border: isActive ? '2px solid var(--accent)' : `1px solid ${executed ? tone.border : 'var(--border-color)'}`,
                    background: isActive ? 'var(--accent-light)' : executed ? tone.bg : 'var(--bg-subtle)',
                    color: isActive ? 'var(--accent)' : executed ? tone.fg : 'var(--text-secondary)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {executed ? (
                    ev.status === 'ok' ? (
                      <CheckCircle2 size={14} />
                    ) : ev.status === 'warn' ? (
                      <AlertTriangle size={14} />
                    ) : (
                      <XCircle size={14} />
                    )
                  ) : (
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        border: '1.5px solid currentColor',
                        display: 'inline-block',
                      }}
                    />
                  )}
                  <span>{step.shortTitle}</span>
                </button>
                {idx < wf.steps.length - 1 && (
                  <ChevronRight size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Step Workbench (2-column responsive) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {/* Left: Step Settings & Theory Guidance */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'var(--accent-light)',
                  color: 'var(--accent)',
                }}
              >
                STEP {currentStep.stepNumber} / {wf.steps.length}
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                {currentStep.toolBadge}
              </span>
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.02rem' }}>{currentStep.title}</h3>
            <div
              className="callout"
              style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.65 }}
            >
              <strong style={{ color: 'var(--accent)' }}>
                {level === 'beginner'
                  ? t('入門ガイド：', 'Beginner Guide: ')
                  : level === 'intermediate'
                  ? t('基礎ポイント：', 'Intermediate Key Point: ')
                  : t('発展・実務ポイント：', 'Advanced / Practical Point: ')}
              </strong>
              {currentStep.summary[level]}
            </div>
          </div>

          {/* Interactive Parameters */}
          {currentStep.params.filter((p) => !p.visibleWhen || p.visibleWhen(config)).length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {currentStep.params
                .filter((p) => !p.visibleWhen || p.visibleWhen(config))
                .map((param) => (
                  <div
                    key={param.key}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <label style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {param.label}
                      </label>
                      {param.type === 'slider' && (
                        <span
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            color: 'var(--accent)',
                            background: 'var(--accent-light)',
                            padding: '2px 8px',
                            borderRadius: 6,
                          }}
                        >
                          {config[param.key]} {param.unit || ''}
                        </span>
                      )}
                    </div>

                    {param.type === 'select' && param.options && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {param.options.map((opt) => {
                          const selected = String(config[param.key]) === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => updateParam(param.key, opt.value)}
                              style={{
                                textAlign: 'left',
                                padding: '9px 11px',
                                borderRadius: 8,
                                cursor: 'pointer',
                                border: selected ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                                background: selected ? 'var(--accent-light)' : 'var(--bg-card)',
                                color: 'var(--text-primary)',
                                transition: 'all 0.12s ease',
                              }}
                            >
                              <div style={{ fontSize: '0.83rem', fontWeight: selected ? 700 : 600 }}>
                                {selected ? '● ' : '○ '}
                                {opt.label}
                              </div>
                              {opt.hint && (
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2, paddingLeft: 14 }}>
                                  {opt.hint}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {param.type === 'slider' && (
                      <div>
                        <input
                          type="range"
                          min={param.min}
                          max={param.max}
                          step={param.step}
                          value={Number(config[param.key])}
                          onChange={(e) => updateParam(param.key, Number(e.target.value))}
                          style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                          <span>
                            {param.min} {param.unit || ''}
                          </span>
                          <span>
                            {param.max} {param.unit || ''}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          ) : (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px dashed var(--border-strong)',
                background: 'var(--bg-subtle)',
                fontSize: '0.83rem',
                color: 'var(--text-secondary)',
              }}
            >
              {t(
                'このステップは上流ステップでの設定・計算結果を引き継いで自動解析・検証を行います。上流ステップへ戻って設定を変えると、ここの結果もリアルタイムに変化します。',
                'This step automatically analyzes and validates outputs inherited from upstream steps. Go back and adjust upstream parameters to see results update in real time.'
              )}
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 4 }}>
            <button
              type="button"
              className="btn-secondary"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                opacity: activeIdx === 0 ? 0.45 : 1,
                cursor: activeIdx === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronLeft size={15} /> {t('前のステップ', 'Previous Step')}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleRunAndNext}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 16px', fontWeight: 700 }}
            >
              <Play size={15} />
              {activeIdx < wf.steps.length - 1
                ? t(`このステップを実行 → Step ${activeIdx + 2} へ`, `Run Step → Go to Step ${activeIdx + 2}`)
                : t('全工程の最終診断を見る', 'View End-to-End Audit')}
            </button>
          </div>
        </div>

        {/* Right: Live Results, Visuals, KPIs & Artifact Preview */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Status Banner */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              background: curTone.bg,
              border: `1px solid ${curTone.border}`,
              color: 'var(--text-primary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.9rem', color: curTone.fg, marginBottom: 4 }}>
              {currentEval.status === 'ok' ? (
                <CheckCircle2 size={17} />
              ) : currentEval.status === 'warn' ? (
                <AlertTriangle size={17} />
              ) : (
                <XCircle size={17} />
              )}
              <span>{currentEval.statusLabel}</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.65 }}>{currentEval.feedback}</p>
            {currentEval.nextHint && (
              <div style={{ marginTop: 6, fontSize: '0.77rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                {t('↳ 次工程への引き継ぎ：', '↳ Hand-off to next step: ')}
                {currentEval.nextHint}
              </div>
            )}
          </div>

          {/* KPI Metric Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
            {currentEval.metrics.map((m, idx) => {
              const tColor =
                m.tone === 'ok'
                  ? 'var(--emerald)'
                  : m.tone === 'warn'
                  ? 'var(--amber)'
                  : m.tone === 'fail'
                  ? 'var(--rose)'
                  : 'var(--text-primary)';
              return (
                <div
                  key={idx}
                  style={{
                    padding: '9px 11px',
                    borderRadius: 9,
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>{m.label}</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: tColor, fontFamily: 'JetBrains Mono, monospace' }}>
                    {m.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live SVG Visualization */}
          <VisualRenderer visual={currentEval.visual} isEn={isEn} />

          {/* Realistic Execution Log / Artifact Preview */}
          <div style={{ border: '1px solid var(--border-color)', borderRadius: 10, overflow: 'hidden' }}>
            <button
              type="button"
              onClick={() => setShowArtifact((v) => !v)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '9px 12px',
                background: 'var(--bg-elevated)',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Terminal size={14} color="var(--accent)" />
                {currentEval.artifactTitle}
              </span>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                {showArtifact ? t('閉じる ▲', 'Hide ▲') : t('開く ▼', 'Show ▼')}
              </span>
            </button>
            {showArtifact && (
              <div style={{ background: '#0b1120', color: '#e2e8f0', padding: '11px 13px' }}>
                <pre
                  style={{
                    margin: 0,
                    fontSize: '0.76rem',
                    lineHeight: 1.55,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                >
                  {currentEval.artifactContent}
                </pre>
                <div style={{ marginTop: 8, paddingTop: 6, borderTop: '1px solid rgba(148,163,184,0.2)', fontSize: '0.7rem', color: '#94a3b8' }}>
                  {t(
                    '※ 学習用の概念出力・設定プレビューです。実ソフトウェアでの本番計算時は公式マニュアルの構文・単位系を必ず検証してください。',
                    '* Educational conceptual output/config preview. Always verify exact syntax and unit conventions against official software manuals for production runs.'
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* End-to-End Pipeline Audit Summary Card */}
      {showSummary && (
        <div
          className="card"
          style={{
            border: `2px solid ${
              finalAudit.verdict === 'excellent'
                ? 'var(--emerald)'
                : finalAudit.verdict === 'usable'
                ? 'var(--amber)'
                : 'var(--rose)'
            }`,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award
                size={22}
                color={
                  finalAudit.verdict === 'excellent'
                    ? 'var(--emerald)'
                    : finalAudit.verdict === 'usable'
                    ? 'var(--amber)'
                    : 'var(--rose)'
                }
              />
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                {t('パイプライン全工程 総合診断レポート', 'End-to-End Pipeline Audit Report')}
              </h3>
            </div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 800,
                fontSize: '1.05rem',
                padding: '4px 12px',
                borderRadius: 999,
                background:
                  finalAudit.verdict === 'excellent'
                    ? 'var(--emerald-bg)'
                    : finalAudit.verdict === 'usable'
                    ? 'var(--amber-bg)'
                    : 'var(--rose-bg)',
                color:
                  finalAudit.verdict === 'excellent'
                    ? 'var(--emerald)'
                    : finalAudit.verdict === 'usable'
                    ? 'var(--amber)'
                    : 'var(--rose)',
              }}
            >
              {t(`実装品質スコア：${finalAudit.score} / 100`, `Implementation Quality Score: ${finalAudit.score} / 100`)}
            </div>
          </div>

          <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: 6 }}>{finalAudit.headline}</div>
          <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            {finalAudit.analysis}
          </p>

          {/* Clickable Step-by-step Audit Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 12 }}>
            {wf.steps.map((s, idx) => {
              const ev = stepResults[idx];
              const tone = statusToneColor(ev.status);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '9px 11px',
                    borderRadius: 9,
                    border: `1px solid ${tone.border}`,
                    background: tone.bg,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: tone.fg }}>{s.shortTitle}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-primary)', marginTop: 2 }}>{ev.statusLabel}</div>
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{finalAudit.referenceNote}</div>
        </div>
      )}
    </div>
  );
};
