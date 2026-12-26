import React, { useMemo, useState } from 'react';
import { RefreshCw, Sparkles, Activity } from 'lucide-react';
import { DifficultyLevel } from '../types';
import {
  GillespieParams,
  ReactionModelId,
  simulateGillespie,
  TimePoint,
} from '../simulators/gillespieEngine';

interface GillespieSimulatorProps {
  level: DifficultyLevel;
}

export const GillespieSimulator: React.FC<GillespieSimulatorProps> = ({ level }) => {
  const [params, setParams] = useState<GillespieParams>({
    model: 'lotka',
    volumeScale: 0.7,
    rateMultiplier: 1.0,
    tMax: 22,
    numTrajectories: 3,
    seed: 1976,
  });

  const result = useMemo(() => simulateGillespie(params), [params]);

  const applyPreset = (kind: 'lotka-extinct' | 'lotka-macro' | 'dimer-nano' | 'enzyme-cell') => {
    if (kind === 'lotka-extinct') {
      setParams({
        model: 'lotka',
        volumeScale: 0.45,
        rateMultiplier: 1.0,
        tMax: 24,
        numTrajectories: 3,
        seed: 1976,
      });
    } else if (kind === 'lotka-macro') {
      setParams({
        model: 'lotka',
        volumeScale: 3.5,
        rateMultiplier: 1.0,
        tMax: 22,
        numTrajectories: 2,
        seed: 2026,
      });
    } else if (kind === 'dimer-nano') {
      setParams({
        model: 'dimer',
        volumeScale: 0.4,
        rateMultiplier: 1.0,
        tMax: 10,
        numTrajectories: 3,
        seed: 1975,
      });
    } else {
      setParams({
        model: 'enzyme',
        volumeScale: 0.5,
        rateMultiplier: 1.1,
        tMax: 16,
        numTrajectories: 3,
        seed: 1977,
      });
    }
  };

  // Build main SVG paths
  const chart = (() => {
    const W = 560;
    const H = 270;
    const padL = 46;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const mx = (t: number) => padL + (t / Math.max(1e-6, result.tEnd)) * (W - padL - padR);
    const my = (v: number) => padT + (1 - Math.min(result.yMax, v) / Math.max(1, result.yMax)) * (H - padT - padB);

    const buildPath = (pts: TimePoint[], speciesIdx: number) =>
      pts
        .map((pt, i) => `${i === 0 ? 'M' : 'L'}${mx(pt.t).toFixed(1)},${my(pt.values[speciesIdx]).toFixed(1)}`)
        .join(' ');

    return { W, H, padL, padR, padT, padB, mx, my, buildPath };
  })();

  const totalFirings = Math.max(
    1,
    result.channels.reduce((acc, ch) => acc + ch.firings, 0)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Preset Header Card */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: '0.93rem' }}>
              Gillespie (1976) 厳密確率反応（SSA）× BKL (1975) 棄却なし kMC 体験ラボ
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              実線＝Gillespie 直接法（Eq. 27a–b, 棄却ゼロ）／破線＝決定論的 ODE。系サイズ Ω を変えて「小分子数の確率ゆらぎ・絶滅」と「大数極限の ODE 一致」を比較できます
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('lotka-extinct')}>
              <Sparkles size={13} /> 小系 Lotka（確率的絶滅）
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('lotka-macro')}>
              大系 Lotka（ODE 収束）
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('dimer-nano')}>
              ナノ容器 2A ⇌ B
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('enzyme-cell')}>
              細胞内酵素（少コピー）
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="sim-layout">
        {/* Left: Trajectory Plot + Propensity Breakdown */}
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem' }}>
              <Activity size={15} /> {result.modelTitle}
            </span>
            <button
              className="btn-secondary btn-sm"
              onClick={() => setParams((p) => ({ ...p, seed: p.seed + 137 }))}
            >
              <RefreshCw size={13} /> 乱数シード変更（再実行）
            </button>
          </div>

          <p style={{ fontSize: '0.8rem', margin: '0 0 10px', color: '#cbd5e1', lineHeight: 1.55 }}>
            {result.modelSummary}
          </p>

          <svg
            viewBox={`0 0 ${chart.W} ${chart.H}`}
            style={{ width: '100%', height: 'auto', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}
          >
            {/* Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const y = chart.padT + (1 - f) * (chart.H - chart.padT - chart.padB);
              const val = Math.round(f * result.yMax);
              return (
                <g key={f}>
                  <line x1={chart.padL} x2={chart.W - chart.padR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth={1} />
                  <text x={chart.padL - 6} y={y + 3} textAnchor="end" fontSize={10} fill="#64748b">
                    {val}
                  </text>
                </g>
              );
            })}
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const x = chart.padL + f * (chart.W - chart.padL - chart.padR);
              const tVal = (f * result.tEnd).toFixed(1);
              return (
                <g key={f}>
                  <line x1={x} x2={x} y1={chart.padT} y2={chart.H - chart.padB} stroke="#f1f5f9" strokeWidth={1} />
                  <text x={x} y={chart.H - 12} textAnchor="middle" fontSize={10} fill="#64748b">
                    {tVal}
                  </text>
                </g>
              );
            })}

            {/* Axis titles */}
            <text x={(chart.padL + chart.W - chart.padR) / 2} y={chart.H - 2} textAnchor="middle" fontSize={10} fill="#475569">
              物理時間 t（連続時間 τ = −ln(r₁)/a の累積）
            </text>
            <text
              x={12}
              y={chart.H / 2}
              textAnchor="middle"
              fontSize={10}
              fill="#475569"
              transform={`rotate(-90 12 ${chart.H / 2})`}
            >
              分子個数 N
            </text>

            {/* Extra stochastic trajectories (faint overlay) */}
            {result.extraTrajectories.map((traj, tIdx) =>
              result.species.map((sp, sIdx) => (
                <path
                  key={`extra-${tIdx}-${sp.key}`}
                  d={chart.buildPath(traj, sIdx)}
                  fill="none"
                  stroke={sp.color}
                  strokeWidth={1.1}
                  strokeOpacity={0.28}
                />
              ))
            )}

            {/* Deterministic ODE dashed curves */}
            {result.species.map((sp, sIdx) => (
              <path
                key={`ode-${sp.key}`}
                d={chart.buildPath(result.odeTrajectory, sIdx)}
                fill="none"
                stroke={sp.color}
                strokeWidth={2}
                strokeDasharray="6 4"
                strokeOpacity={0.85}
              />
            ))}

            {/* Primary exact Gillespie stochastic trajectory */}
            {result.species.map((sp, sIdx) => (
              <path
                key={`ssa-${sp.key}`}
                d={chart.buildPath(result.primaryTrajectory, sIdx)}
                fill="none"
                stroke={sp.color}
                strokeWidth={2.2}
              />
            ))}
          </svg>

          {/* Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 10, fontSize: '0.8rem', color: '#e2e8f0' }}>
            {result.species.map((sp) => (
              <span key={sp.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 3, background: sp.color, display: 'inline-block', borderRadius: 2 }} />
                <strong style={{ color: '#f8fafc' }}>{sp.label}</strong>
              </span>
            ))}
            <span style={{ color: '#94a3b8' }}>（実線＝確率軌道 SSA / 破線＝決定論的 ODE）</span>
          </div>

          {/* KPI Summary */}
          <div className="kpi-grid" style={{ marginTop: 12 }}>
            <div className="kpi-box" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(148,163,184,0.25)' }}>
              <div className="kpi-label" style={{ color: '#94a3b8' }}>棄却ステップ数</div>
              <div className="kpi-val" style={{ color: '#34d399' }}>0（100%採択）</div>
            </div>
            <div className="kpi-box" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(148,163,184,0.25)' }}>
              <div className="kpi-label" style={{ color: '#94a3b8' }}>総反応イベント数</div>
              <div className="kpi-val" style={{ color: '#f8fafc' }}>{result.totalEvents.toLocaleString()}</div>
            </div>
            <div className="kpi-box" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(148,163,184,0.25)' }}>
              <div className="kpi-label" style={{ color: '#94a3b8' }}>平均待機時間 ⟨τ⟩</div>
              <div className="kpi-val" style={{ color: '#f8fafc' }}>{result.meanDeltaT.toFixed(4)}</div>
            </div>
            <div className="kpi-box" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(148,163,184,0.25)' }}>
              <div className="kpi-label" style={{ color: '#94a3b8' }}>ODE 最大乖離 / 状態</div>
              <div className="kpi-val" style={{ color: result.extinctionDetected ? '#f87171' : '#f8fafc' }}>
                {result.extinctionDetected ? '確率的絶滅発生！' : `±${result.maxDeviationFromOde.toFixed(1)} 分子`}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Controls & Channel Propensity Inspector */}
        <div className="sim-controls">
          <div className="control-group">
            <label>反応ネットワーク選択</label>
            <select
              value={params.model}
              onChange={(e) => setParams((p) => ({ ...p, model: e.target.value as ReactionModelId }))}
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#fff',
                fontSize: '0.84rem',
              }}
            >
              <option value="lotka">Lotka–Volterra 振動・絶滅（Gillespie 1976/77）</option>
              <option value="dimer">可逆二量化 2A ⇌ B（組合せ数 h=N(N-1)/2）</option>
              <option value="consecutive">逐次反応 A → B → C（中間体ピーク）</option>
              <option value="enzyme">Michaelis–Menten 酵素反応（少コピーゆらぎ）</option>
            </select>
          </div>

          <div className="control-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <label>系サイズ（体積・分子数スケール Ω）</label>
              <span className="control-val" style={{ fontWeight: 700, color: '#2563eb' }}>{params.volumeScale.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={4.0}
              step={0.05}
              value={params.volumeScale}
              onChange={(e) => setParams((p) => ({ ...p, volumeScale: parseFloat(e.target.value) }))}
            />
            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
              Ω が小さいほど相対ゆらぎ（∝ 1/√N）が増大し ODE から大きく乖離します
            </div>
          </div>

          <div className="control-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <label>シミュレーション時間 t_max</label>
              <span className="control-val" style={{ fontWeight: 700, color: '#2563eb' }}>{params.tMax.toFixed(0)}</span>
            </div>
            <input
              type="range"
              min={4}
              max={36}
              step={1}
              value={params.tMax}
              onChange={(e) => setParams((p) => ({ ...p, tMax: parseFloat(e.target.value) }))}
            />
          </div>

          {level !== 'beginner' && (
            <>
              <div className="control-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <label>主反応速度倍率 m</label>
                  <span className="control-val" style={{ fontWeight: 700, color: '#2563eb' }}>{params.rateMultiplier.toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.2}
                  step={0.05}
                  value={params.rateMultiplier}
                  onChange={(e) => setParams((p) => ({ ...p, rateMultiplier: parseFloat(e.target.value) }))}
                />
              </div>

              <div className="control-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <label>重ね描画する独立軌道数（アンサンブル）</label>
                  <span className="control-val" style={{ fontWeight: 700, color: '#2563eb' }}>{params.numTrajectories} 本</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={params.numTrajectories}
                  onChange={(e) => setParams((p) => ({ ...p, numTrajectories: parseInt(e.target.value, 10) }))}
                />
              </div>
            </>
          )}

          {/* Reaction Channel Firing Breakdown */}
          <div style={{ marginTop: 8, padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 8 }}>
              反応チャネル別 発火回数と傾向関数 a_μ
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {result.channels.map((ch, idx) => {
                const pct = (ch.firings / totalFirings) * 100;
                return (
                  <div key={idx} style={{ fontSize: '0.76rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                      <strong>{ch.equation}</strong>
                      <span>{ch.firings.toLocaleString()} 回 ({pct.toFixed(1)}%)</span>
                    </div>
                    <div style={{ height: 6, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#2563eb' }} />
                    </div>
                    {level === 'advanced' && (
                      <div className="text-muted" style={{ fontSize: '0.71rem', marginTop: 2 }}>
                        {ch.rateLabel} ｜ a_μ(0) = {ch.initialPropensity.toFixed(2)} → a_μ(end) = {ch.finalPropensity.toFixed(2)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="callout callout-emerald" style={{ marginTop: 6, fontSize: '0.78rem' }}>
            <strong>棄却なし kMC の共通原理：</strong> BKL (1975) の 10-Fold Way も Gillespie (1976) の直接法も、
            全遷移速度和 <em>a</em> から指数待機時間 τ = −ln(r₁)/a を引き、確率 a_μ/a で次の事象を必ず実行するため、
            固定 Δt の時間離散化誤差も空振り棄却もゼロです。
          </div>
        </div>
      </div>
    </div>
  );
};
