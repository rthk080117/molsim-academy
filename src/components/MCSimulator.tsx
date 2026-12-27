import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Snowflake, Flame, Zap, Shuffle } from 'lucide-react';
import {
  IsingMCEngine,
  MCParams,
  MCTelemetry,
  MCHistoryPoint,
  ONSAGER_TC,
} from '../simulators/mcEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const INIT_MC: MCParams = {
  size: 48,
  temperature: 2.27,
  fieldH: 0.0,
  couplingJ: 1.0,
};

interface MCSimulatorProps {
  level: DifficultyLevel;
}

export const MCSimulator: React.FC<MCSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [params, setParams] = useState<MCParams>(INIT_MC);
  const [sweepsPerFrame, setSweepsPerFrame] = useState<number>(2);
  const sweepsRef = useRef(sweepsPerFrame);
  sweepsRef.current = sweepsPerFrame;
  const [running, setRunning] = useState(true);
  const [activePreset, setActivePreset] = useState('critical');
  const [telemetry, setTelemetry] = useState<MCTelemetry>({
    sweeps: 0,
    magnetization: 0,
    absMagnetization: 0,
    energyPerSpin: 0,
    acceptanceRate: 0,
  });
  const [history, setHistory] = useState<MCHistoryPoint[]>([]);

  const engineRef = useRef<IsingMCEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;

  if (!engineRef.current) {
    engineRef.current = new IsingMCEngine(INIT_MC);
  }

  const drawSpins = useCallback(() => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const L = engine.params.size;
    const cellW = canvas.width / L;
    const cellH = canvas.height / L;

    for (let r = 0; r < L; r++) {
      for (let c = 0; c < L; c++) {
        const s = engine.spins[r * L + c];
        ctx.fillStyle = s === 1 ? '#38bdf8' : '#1e1b4b';
        ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
      }
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    let frame = 0;
    const tick = () => {
      const engine = engineRef.current;
      if (engine && runningRef.current) {
        engine.sweep(sweepsRef.current);
      }
      drawSpins();
      frame++;
      if (engine && frame % 3 === 0) {
        setTelemetry(engine.getTelemetry());
        setHistory([...engine.history]);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [drawSpins]);

  const updateParam = <K extends keyof MCParams>(key: K, value: MCParams[K]) => {
    setActivePreset('custom');
    setParams((prev) => {
      const next = { ...prev, [key]: value };
      if (engineRef.current) {
        engineRef.current.params[key] = value;
      }
      return next;
    });
  };

  const applyPreset = (kind: 'ferro' | 'critical' | 'para' | 'quench') => {
    setActivePreset(kind);
    let next: MCParams = { ...params, fieldH: 0 };
    if (kind === 'ferro') {
      next.temperature = 1.5;
      engineRef.current?.reset('aligned', next);
    } else if (kind === 'critical') {
      next.temperature = Number(ONSAGER_TC.toFixed(2));
      engineRef.current?.reset('random', next);
    } else if (kind === 'para') {
      next.temperature = 3.8;
      engineRef.current?.reset('random', next);
    } else {
      next.temperature = 1.4;
      engineRef.current?.reset('random', next);
    }
    setParams(next);
    setRunning(true);
  };

  // Build magnetization history SVG
  const chart = (() => {
    if (history.length < 2) return null;
    const W = 440;
    const H = 135;
    const padL = 34;
    const padR = 10;
    const padT = 12;
    const padB = 22;
    const mapX = (i: number) => padL + (i / (history.length - 1)) * (W - padL - padR);
    const mapM = (m: number) => padT + (1 - m) * (H - padT - padB);
    const mPath = history
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(i).toFixed(1)},${mapM(p.absM).toFixed(1)}`)
      .join(' ');
    const mArea = `${mPath} L${mapX(history.length - 1).toFixed(1)},${(H - padB).toFixed(1)} L${padL},${(H - padB).toFixed(1)} Z`;
    return { W, H, padL, padB, mPath, mArea };
  })();

  const phaseStatus =
    params.temperature < ONSAGER_TC - 0.15
      ? { label: t('強磁性相（秩序状態：T < Tc）', 'Ferromagnetic Phase (Ordered: T < Tc)'), cls: 'badge-intermediate' }
      : params.temperature > ONSAGER_TC + 0.15
      ? { label: t('常磁性相（無秩序状態：T > Tc）', 'Paramagnetic Phase (Disordered: T > Tc)'), cls: 'badge-rose' }
      : { label: t('臨界点付近（相転移・巨大ゆらぎ：T ≈ Tc）', 'Near Critical Point (Large Fluctuations: T ≈ Tc)'), cls: 'badge-amber' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
            <strong style={{ fontSize: '0.92rem' }}>{t('2D イジングモデル相転移プリセット', '2D Ising Model Phase-Transition Presets')}</strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                'Onsager の厳密臨界温度 Tc ≈ 2.269 を境に、秩序（強磁性）と無秩序（常磁性）が劇的に切り替わります',
                'Around Onsager’s exact critical temperature Tc ≈ 2.269, the lattice sharply transitions between ordered (ferromagnetic) and disordered (paramagnetic) phases'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${activePreset === 'ferro' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('ferro')}
            >
              <Snowflake size={14} /> {t('強磁性 (T = 1.5)', 'Ferromagnetic (T = 1.5)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activePreset === 'critical' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('critical')}
            >
              <Zap size={14} /> {t('臨界点 (T ≈ 2.27)', 'Critical Point (T ≈ 2.27)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activePreset === 'para' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('para')}
            >
              <Flame size={14} /> {t('常磁性 (T = 3.8)', 'Paramagnetic (T = 3.8)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activePreset === 'quench' ? 'active-pill' : ''}`}
              onClick={() => applyPreset('quench')}
            >
              <Shuffle size={14} /> {t('急冷クエンチ（磁区成長）', 'Thermal Quench (Domain Growth)')}
            </button>
          </div>
        </div>
      </div>

      <div className="sim-layout">
        {/* Left: Spin Lattice Canvas */}
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>{t(`2D スピン格子 (${params.size}×${params.size})`, `2D Spin Lattice (${params.size}×${params.size})`)}</strong>
              <span className={`badge ${phaseStatus.cls}`}>{phaseStatus.label}</span>
            </div>
            <div className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              MC Sweeps: {telemetry.sweeps}
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={432}
            height={432}
            className="sim-canvas"
            style={{ maxWidth: 440, margin: '0 auto', imageRendering: 'pixelated' }}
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
                onClick={() => engineRef.current?.reset('random')}
              >
                <RotateCcw size={14} /> {t('ランダム初期化', 'Randomize Spins')}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem', color: '#cbd5e1' }}>
              <span>
                <span style={{ color: '#38bdf8' }}>■</span> {t('スピン ↑ (+1)', 'Spin ↑ (+1)')}
              </span>
              <span>
                <span style={{ color: '#6366f1' }}>■</span> {t('スピン ↓ (−1)', 'Spin ↓ (−1)')}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Controls & Metrics */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t('磁化の大きさ |M|', 'Magnetization |M|')}</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {telemetry.absMagnetization.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('エネルギー E / N', 'Energy E / N')}</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                {telemetry.energyPerSpin.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('Metropolis 採択率', 'Metropolis Acceptance')}</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {(telemetry.acceptanceRate * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>{t('無次元温度 T (臨界点 Tc ≈ 2.27)', 'Dimensionless Temp T (Critical Tc ≈ 2.27)')}</span>
              <span className="control-value">T = {params.temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.5}
              step={0.05}
              value={params.temperature}
              onChange={(e) => updateParam('temperature', parseFloat(e.target.value))}
            />
          </div>

          {level !== 'beginner' && (
            <div className="control-group">
              <div className="control-label">
                <span>{t('外部磁場 h（正で ↑ 優位、負で ↓ 優位）', 'External Field h (+ favors ↑, − favors ↓)')}</span>
                <span className="control-value">
                  h = {params.fieldH >= 0 ? '+' : ''}
                  {params.fieldH.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-0.6}
                max={0.6}
                step={0.05}
                value={params.fieldH}
                onChange={(e) => updateParam('fieldH', parseFloat(e.target.value))}
              />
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
                {t('発展設定：反強磁性 J・有限サイズ L・スイープ速度', 'Advanced: Antiferromagnetic J, Lattice Size L & Sweep Rate')}
              </span>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('結合定数 J（正:強磁性 / 負:反強磁性市松模様！）', 'Coupling J (+: Ferromagnetic / −: Antiferromagnetic Checkerboard!)')}</span>
                  <span className="control-value">
                    J = {params.couplingJ >= 0 ? '+' : ''}
                    {params.couplingJ.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={params.couplingJ}
                  onChange={(e) => updateParam('couplingJ', parseFloat(e.target.value))}
                />
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                <div className="control-group">
                  <label className="control-label">{t('格子サイズ L×L', 'Lattice Size L×L')}</label>
                  <select
                    className="sim-select"
                    value={params.size}
                    onChange={(e) => {
                      const nextL = parseInt(e.target.value, 10);
                      const next = { ...params, size: nextL };
                      setParams(next);
                      engineRef.current?.reset('random', next);
                    }}
                  >
                    <option value={24}>{t('24×24（有限サイズ効果大）', '24×24 (Strong Finite-Size Effect)')}</option>
                    <option value={48}>{t('48×48（標準）', '48×48 (Standard)')}</option>
                    <option value={72}>{t('72×72（大格子・シャープな転移）', '72×72 (Large Lattice / Sharp Transition)')}</option>
                  </select>
                </div>

                <div className="control-group">
                  <div className="control-label">
                    <span>{t('スイープ / Frame', 'Sweeps / Frame')}</span>
                    <span className="control-value">{sweepsPerFrame}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={sweepsPerFrame}
                    onChange={(e) => setSweepsPerFrame(parseInt(e.target.value, 10))}
                  />
                </div>
              </div>
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                '※上のレベルを「基礎」「発展」に切り替えると、外部磁場 h・反強磁性結合 J < 0・格子サイズ L（有限サイズ効果）が解放されます。',
                '* Switch the level above to "Intermediate" or "Advanced" to unlock external field h, antiferromagnetic coupling J < 0, and lattice size L.'
              )}
            </div>
          )}

          {/* Magnetization History Chart */}
          <div style={{ marginTop: 4 }}>
            <strong style={{ fontSize: '0.84rem' }}>{t('磁化 |M| のサンプリング推移', 'Sampled Magnetization |M| Trajectory')}</strong>
            {chart && (
              <svg viewBox={`0 0 ${chart.W} ${chart.H}`} style={{ width: '100%', marginTop: 6 }}>
                <rect x={0} y={0} width={chart.W} height={chart.H} rx={8} fill="var(--bg-subtle)" />
                <path d={chart.mArea} fill="rgba(56, 189, 248, 0.2)" />
                <path d={chart.mPath} fill="none" stroke="#0284c7" strokeWidth={2.2} />
                <text x={5} y={18} fontSize={9.5} fill="var(--text-muted)">
                  1.0
                </text>
                <text x={5} y={chart.H - chart.padB} fontSize={9.5} fill="var(--text-muted)">
                  0.0
                </text>
                <text
                  x={chart.W / 2}
                  y={chart.H - 6}
                  fontSize={9.5}
                  fill="var(--text-muted)"
                  textAnchor="middle"
                >
                  {t('MC スイープ（マルコフ連鎖ステップ）', 'MC Sweeps (Markov-Chain Steps)')}
                </text>
              </svg>
            )}
          </div>

          <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.8rem' }}>
            {isEn ? (
              <>
                <strong>What to Observe:</strong> At high T, the Metropolis acceptance rate is high and spins flip rapidly. Near the critical point <span className="mono">T ≈ 2.27</span>, fractal domains of all sizes emerge (diverging correlation length) and relaxation slows dramatically — <em>Critical Slowing Down</em>.
              </>
            ) : (
              <>
                <strong>観察のポイント：</strong> 高温では Metropolis 採択率が高くスピンが激しく反転します。
                臨界点 <span className="mono">T ≈ 2.27</span> では大小さまざまなフラクタル島（相関長の増大）が現れ、
                状態の変化が遅くなる「臨界減速（Critical Slowing Down）」が観察できます。
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
