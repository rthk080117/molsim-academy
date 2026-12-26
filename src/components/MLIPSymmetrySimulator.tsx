import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2, Compass } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { evaluateSymmetryCluster, cutoffFn } from '../simulators/mlipSymmetryEngine';

interface MLIPSymmetrySimulatorProps {
  level: DifficultyLevel;
}

export const MLIPSymmetrySimulator: React.FC<MLIPSymmetrySimulatorProps> = ({ level }) => {
  const [rotationDeg, setRotationDeg] = useState<number>(35);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [cutoffR, setCutoffR] = useState<number>(3.6);
  const [ionDistance, setIonDistance] = useState<number>(4.8);
  const [eta, setEta] = useState<number>(0.65);
  const [rs, setRs] = useState<number>(1.8);
  const [zeta, setZeta] = useState<number>(2);

  useEffect(() => {
    if (!autoRotate) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setRotationDeg((prev) => (prev + dt * 42) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate]);

  const res = useMemo(
    () =>
      evaluateSymmetryCluster({
        rotationDeg,
        cutoffR,
        ionDistance,
        eta,
        rs,
        zeta,
      }),
    [rotationDeg, cutoffR, ionDistance, eta, rs, zeta]
  );

  // SVG coordinate transform (center at 210, 165; scale 26 px/Å)
  const W = 440;
  const H = 330;
  const cx = 210;
  const cy = 165;
  const scale = 25;
  const toSvg = (x: number, y: number) => ({ sx: cx + x * scale, sy: cy - y * scale });

  // Force arrow scaling
  const forceScale = 26;
  const eqEnd = toSvg(res.equivForce.fx * (forceScale / scale), res.equivForce.fy * (forceScale / scale));
  const nvEnd = toSvg(res.naiveForce.fx * (forceScale / scale), res.naiveForce.fy * (forceScale / scale));

  // Mini cutoff function curve f_c(r)
  const fcPts = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const r = (i / 40) * 6.5;
      const val = cutoffFn(r, cutoffR);
      const px = 22 + (r / 6.5) * 206;
      const py = 62 - val * 46;
      pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [cutoffR]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Top Scenario Bar */}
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
              物理対称性（回転不変・E(3)等変）＆ カットオフ半径・長距離盲点体験
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              分子クラスター全体を回転させると、記述子 G²・G⁴ とエネルギーは厳密に不変、等変力ベクトルは回転に完全追従します
            </div>
          </div>
          <div className="preset-row">
            <button
              className={`btn-primary btn-sm`}
              onClick={() => setAutoRotate((v) => !v)}
            >
              {autoRotate ? <Pause size={14} /> : <Play size={14} />}
              {autoRotate ? '自動回転を停止' : '分子を自動回転させる'}
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setAutoRotate(false);
                setRotationDeg(120);
                setCutoffR(3.4);
                setIonDistance(4.9);
              }}
            >
              <AlertTriangle size={14} /> 長距離イオン盲点 (r_ion &gt; r_c)
            </button>
            <button
              className="btn-ghost btn-sm"
              onClick={() => {
                setAutoRotate(false);
                setRotationDeg(0);
                setCutoffR(3.6);
                setIonDistance(4.8);
              }}
            >
              <RotateCcw size={14} /> θ = 0° にリセット
            </button>
          </div>
        </div>
      </div>

      <div className="sim-layout">
        {/* Left: 2D Atomic Cluster + Cutoff + Equivariant vs Naive Force */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.94rem' }}>
              <Compass size={15} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              局所原子環境（回転角 θ = {rotationDeg.toFixed(0)}° / カットオフ r_c = {cutoffR.toFixed(1)} Å）
            </strong>
            {res.localMlipSeesIon ? (
              <span className="badge badge-beginner">
                <CheckCircle2 size={13} /> Li⁺ はカットオフ内（局所MLIPが感知）
              </span>
            ) : (
              <span className="badge badge-amber">
                <AlertTriangle size={13} /> Li⁺ はカットオフ外（2G局所MLIPの盲点！）
              </span>
            )}
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
            <defs>
              <marker id="arrowEquiv" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#10b981" />
              </marker>
              <marker id="arrowNaive" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#f43f5e" />
              </marker>
            </defs>

            <rect x={0} y={0} width={W} height={H} rx={10} fill="#060b16" />

            {/* Subtle coordinate axes */}
            <line x1={18} y1={cy} x2={W - 18} y2={cy} stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={cx} y1={14} x2={cx} y2={H - 14} stroke="#1e293b" strokeDasharray="3 3" />

            {/* Cutoff sphere */}
            <circle
              cx={cx}
              cy={cy}
              r={cutoffR * scale}
              fill="rgba(56, 189, 248, 0.08)"
              stroke="#38bdf8"
              strokeWidth={1.8}
              strokeDasharray="6 4"
            />
            <text
              x={cx + cutoffR * scale * 0.72}
              y={cy - cutoffR * scale * 0.72 - 4}
              fontSize={10}
              fill="#38bdf8"
              fontWeight={700}
            >
              r_c = {cutoffR.toFixed(1)} Å
            </text>

            {/* Bonds / distance lines from central atom i */}
            {res.atoms.map((a) => {
              const p = toSvg(a.x, a.y);
              return (
                <line
                  key={`line-${a.id}`}
                  x1={cx}
                  y1={cy}
                  x2={p.sx}
                  y2={p.sy}
                  stroke={a.inCutoff ? (a.isDistantIon ? '#fbbf24' : '#64748b') : '#334155'}
                  strokeWidth={a.inCutoff ? 1.8 : 1.1}
                  strokeDasharray={a.inCutoff ? undefined : '3 4'}
                />
              );
            })}

            {/* Naive XYZ-MLP Force Arrow (breaks under rotation) */}
            <line
              x1={cx}
              y1={cy}
              x2={nvEnd.sx}
              y2={nvEnd.sy}
              stroke="#f43f5e"
              strokeWidth={2.4}
              strokeDasharray="4 3"
              markerEnd="url(#arrowNaive)"
            />

            {/* E(3) Equivariant Force Arrow (rotates strictly with molecule) */}
            <line
              x1={cx}
              y1={cy}
              x2={eqEnd.sx}
              y2={eqEnd.sy}
              stroke="#10b981"
              strokeWidth={3.0}
              markerEnd="url(#arrowEquiv)"
            />

            {/* Neighbor atoms */}
            {res.atoms.map((a) => {
              const p = toSvg(a.x, a.y);
              const fill = a.isDistantIon
                ? a.inCutoff
                  ? '#f59e0b'
                  : '#92400e'
                : a.inCutoff
                ? '#38bdf8'
                : '#475569';
              return (
                <g key={a.id}>
                  <circle
                    cx={p.sx}
                    cy={p.sy}
                    r={a.isDistantIon ? 12 : 10}
                    fill={fill}
                    stroke={a.inCutoff ? '#fff' : '#94a3b8'}
                    strokeWidth={1.6}
                    opacity={a.inCutoff ? 1 : 0.72}
                  />
                  <text
                    x={p.sx}
                    y={p.sy + 3.5}
                    fontSize={9.5}
                    fontWeight={700}
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {a.label}
                  </text>
                  <text
                    x={p.sx}
                    y={p.sy + 22}
                    fontSize={8.5}
                    fill={a.inCutoff ? '#cbd5e1' : '#64748b'}
                    textAnchor="middle"
                  >
                    r={a.r.toFixed(1)}Å (f_c={a.fc.toFixed(2)})
                  </text>
                </g>
              );
            })}

            {/* Central atom i */}
            <circle cx={cx} cy={cy} r={13} fill="#8b5cf6" stroke="#fff" strokeWidth={2} />
            <text x={cx} y={cy + 4} fontSize={10.5} fontWeight={800} fill="#fff" textAnchor="middle">
              原子 i
            </text>

            {/* Legend */}
            <text x={14} y={H - 24} fontSize={9.5} fill="#10b981" fontWeight={700}>
              → E(3) 等変力ベクトル F_i（分子と一緒に厳密に回転）
            </text>
            <text x={14} y={H - 9} fontSize={9.5} fill="#f43f5e" fontWeight={700}>
              ⇢ 素朴な座標(x,y)入力 NN の予測力（回転すると方向が崩壊！）
            </text>
          </svg>

          {/* Invariance & Equivariance Live Proof Table */}
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">動径対称関数 Gᵢ²（不変）</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {res.g2Radial.toFixed(4)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">角度対称関数 Gᵢ⁴（不変）</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {res.g4Angular.toFixed(4)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">座標NNの力角度誤差</div>
              <div
                className="metric-box-val"
                style={{ color: res.forceAngleErrorDeg > 15 ? 'var(--rose)' : 'var(--emerald)' }}
              >
                {res.forceAngleErrorDeg.toFixed(1)}°
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: res.localMlipSeesIon ? 'var(--emerald-bg)' : 'var(--amber-bg)',
              border: '1px solid var(--border-color)',
              fontSize: '0.8rem',
              lineHeight: 1.55,
            }}
          >
            <strong>長距離静電チェック（遠方イオン Li⁺, r = {ionDistance.toFixed(1)} Å）：</strong>
            真のクーロン相互作用エネルギーは <strong>{res.trueCoulombIonEnergy.toFixed(3)} eV</strong> です。
            {res.localMlipSeesIon ? (
              <span>
                {' '}現在はカットオフ内にあるため局所 MLIP も変化を感知していますが、イオンがさらに離れて r &gt; r_c になると f_c(r) = 0 となり見えなくなります。
              </span>
            ) : (
              <span>
                {' '}現在 Li⁺ はカットオフ外（f_c = 0）のため、<strong>第2世代の純粋な局所 MLIP の記述子 G²・G⁴ は Li⁺ を動かしても 0.0000 しか変化せず完全に盲点</strong>になります！
                これを解くのが第3/第4世代（4G-HDNNP の QEq 電荷平衡法や Ewald 長距離静電項）です。
              </span>
            )}
          </div>
        </div>

        {/* Right: Controls */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="control-group">
            <div className="control-label">
              <span>系全体の回転角 θ（SO(3) 回転操作）</span>
              <span className="control-value">{rotationDeg.toFixed(0)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={rotationDeg}
              onChange={(e) => {
                setAutoRotate(false);
                setRotationDeg(parseFloat(e.target.value));
              }}
            />
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>カットオフ半径 r_c（局所環境の視野）</span>
              <span className="control-value">{cutoffR.toFixed(2)} Å</span>
            </div>
            <input
              type="range"
              min={2.2}
              max={5.8}
              step={0.1}
              value={cutoffR}
              onChange={(e) => setCutoffR(parseFloat(e.target.value))}
            />
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>遠方帯電イオン Li⁺ の距離 r_ion</span>
              <span className="control-value">{ionDistance.toFixed(2)} Å</span>
            </div>
            <input
              type="range"
              min={2.4}
              max={6.0}
              step={0.1}
              value={ionDistance}
              onChange={(e) => setIonDistance(parseFloat(e.target.value))}
            />
          </div>

          {/* Energy comparison box */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              fontSize: '0.8rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>等変/不変 MLIP の局所エネルギー E_i：</span>
              <strong style={{ color: 'var(--emerald)' }}>{res.localEnergy.toFixed(3)} eV（回転不変）</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>素朴な(x,y)座標 NN の予測エネルギー：</span>
              <strong style={{ color: Math.abs(res.naiveEnergy - res.localEnergy) > 0.15 ? 'var(--rose)' : 'var(--emerald)' }}>
                {res.naiveEnergy.toFixed(3)} eV（誤差 {(res.naiveEnergy - res.localEnergy).toFixed(2)} eV）
              </strong>
            </div>
          </div>

          {/* Smooth Cutoff Curve */}
          {level !== 'beginner' && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                滑らかなカットオフ関数 f_c(r) = ½[cos(πr/r_c) + 1]
              </div>
              <svg viewBox="0 0 240 76" style={{ width: '100%', height: 'auto' }}>
                <rect x={0} y={0} width={240} height={76} rx={6} fill="#0f172a" />
                <line x1={22} y1={62} x2={228} y2={62} stroke="#334155" />
                <path d={fcPts} fill="none" stroke="#38bdf8" strokeWidth={2.2} />
                <text x={8} y={20} fontSize={8.5} fill="#94a3b8">1</text>
                <text x={8} y={64} fontSize={8.5} fill="#94a3b8">0</text>
                <text x={125} y={73} fontSize={8.2} fill="#94a3b8" textAnchor="middle">
                  距離 r (Å) — r = r_c で値・微分とも 0（力の連続性保証）
                </text>
              </svg>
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
                発展設定：Behler-Parrinello 対称関数パラメータ
              </span>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="control-group">
                  <div className="control-label">
                    <span>幅パラメータ η</span>
                    <span className="control-value">{eta.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={2.0}
                    step={0.05}
                    value={eta}
                    onChange={(e) => setEta(parseFloat(e.target.value))}
                  />
                </div>
                <div className="control-group">
                  <div className="control-label">
                    <span>中心距離 R_s</span>
                    <span className="control-value">{rs.toFixed(1)} Å</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={4.0}
                    step={0.1}
                    value={rs}
                    onChange={(e) => setRs(parseFloat(e.target.value))}
                  />
                </div>
              </div>
              <div className="control-group">
                <div className="control-label">
                  <span>角度分解能指数 ζ（大きいほど角度に鋭敏）</span>
                  <span className="control-value">{zeta}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={zeta}
                  onChange={(e) => setZeta(parseInt(e.target.value, 10))}
                />
              </div>
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              ※上のレベルを「基礎」「発展」に切り替えると、滑らかなカットオフ関数 f_c(r) の波形や Behler-Parrinello 対称関数パラメータ（η, R_s, ζ）が解放されます。
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
