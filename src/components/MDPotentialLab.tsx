import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Flame, Snowflake, AlertTriangle, Atom } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import {
  createMDMultiState,
  generatePotentialCurves,
  MDMultiState,
  MDPotentialParams,
  MDPotentialTelemetry,
  MDPotentialType,
  stepMDMulti,
} from '../simulators/mdPotentialEngine';

interface MDPotentialLabProps {
  level: DifficultyLevel;
}

const POTENTIAL_META: Record<
  MDPotentialType,
  {
    name: string;
    nameEn: string;
    shortBadge: string;
    shortBadgeEn: string;
    formulaText: string;
    desc: string;
    descEn: string;
    defaultTemp: number;
    defaultDensity: number;
  }
> = {
  lj: {
    name: 'Lennard-Jones (12-6)',
    nameEn: 'Lennard-Jones (12-6)',
    shortBadge: '基準・希ガス',
    shortBadgeEn: 'Baseline · Noble Gas',
    formulaText: 'V(r) = 4ε [(σ/r)¹² − (σ/r)⁶]',
    desc: '等方的な 2 体中心力。低温では最密充填の 6 配位・六方格子（HCP）を形成します。',
    descEn: 'Isotropic 2-body central potential. Freezes into a close-packed 6-coordinated hexagonal lattice at low temperature.',
    defaultTemp: 0.25,
    defaultDensity: 0.72,
  },
  wca: {
    name: 'WCA（純斥力）',
    nameEn: 'WCA (Purely Repulsive)',
    shortBadge: '引力ゼロ',
    shortBadgeEn: 'Zero Attraction',
    formulaText: 'V(r) = V_LJ(r) + ε  (r < 2^(1/6)σ),  0 (r ≥ 2^(1/6)σ)',
    desc: 'LJ の引力部を完全に除去した純斥力ポテンシャル。低温でも凝集せず、液滴や結晶になりません。',
    descEn: 'Weeks–Chandler–Andersen purely repulsive potential with the LJ attractive tail removed. Never condenses into droplets or crystals even at low T.',
    defaultTemp: 0.35,
    defaultDensity: 0.52,
  },
  morse: {
    name: 'Morse ポテンシャル',
    nameEn: 'Morse Potential',
    shortBadge: '非調和・解離',
    shortBadgeEn: 'Anharmonic · Dissociation',
    formulaText: 'V(r) = D_e [1 − exp(−a(r − r_e))]² − D_e',
    desc: '指数関数で非対称な井戸を作り結合解離と熱膨張を表現。幅係数 a で柔らかい金属〜硬い共有結合まで連続調整可能。',
    descEn: 'Exponential anharmonic well capturing bond dissociation and thermal expansion. Width parameter a smoothly spans soft metals to stiff covalent bonds.',
    defaultTemp: 0.28,
    defaultDensity: 0.70,
  },
  buckingham: {
    name: 'Buckingham (Exp-6)',
    nameEn: 'Buckingham (Exp-6)',
    shortBadge: '酸化物・指数斥力',
    shortBadgeEn: 'Oxides · Exp Repulsion',
    formulaText: 'V(r) = A exp(−r/ρ) − C / r⁶',
    desc: '量子力学的な指数型パウリ斥力。保護壁を OFF にし高温衝突させると r→0 へ落ち込む「Buckingham 破綻」を観察できます。',
    descEn: 'Quantum-motivated exponential Pauli repulsion. Disable the core safeguard at high T to observe the Buckingham catastrophe as r → 0.',
    defaultTemp: 0.32,
    defaultDensity: 0.68,
  },
  ionic: {
    name: 'イオン結晶（＋/− Coulomb）',
    nameEn: 'Ionic Crystal (+/− Coulomb)',
    shortBadge: 'NaCl 正方格子',
    shortBadgeEn: 'NaCl Square Lattice',
    formulaText: 'V(r) = A exp(−r/ρ) + (q_i q_j K_e / r) exp(−κr)',
    desc: '陽イオン(+)と陰イオン(−)の反発・引力により、LJ の六方格子ではなく市松模様の 4 配位正方格子（岩塩型）へ自己組織化します！',
    descEn: 'Alternating cation (+) and anion (−) charges self-assemble into a 4-coordinated checkerboard rock-salt lattice rather than the LJ hexagonal crystal.',
    defaultTemp: 0.22,
    defaultDensity: 0.66,
  },
  sw3body: {
    name: '3 体共有結合（SW 風）',
    nameEn: '3-Body Covalent (SW-like)',
    shortBadge: 'Si 開放網',
    shortBadgeEn: 'Open Si-like Network',
    formulaText: 'V = Σ f₂(r_ij) + Σ λ f_c(r_ij)f_c(r_ik)(cos θ_jik − cos θ₀)²',
    desc: '3 原子間の結合角 θ₀ ペナルティにより最密充填を拒み、低配位数（z ≈ 3）の開いた共有結合ネットワークを形成します。',
    descEn: 'A 3-body bond-angle penalty at θ₀ suppresses close packing and stabilizes an open low-coordination (z ≈ 3) covalent network.',
    defaultTemp: 0.20,
    defaultDensity: 0.56,
  },
};

export const MDPotentialLab: React.FC<MDPotentialLabProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [potential, setPotential] = useState<MDPotentialType>('ionic');
  const [temperature, setTemperature] = useState<number>(0.22);
  const [density, setDensity] = useState<number>(0.66);
  const [epsilon, setEpsilon] = useState<number>(1.0);
  const [morseAlpha, setMorseAlpha] = useState<number>(4.2);
  const [buckSafeCore, setBuckSafeCore] = useState<boolean>(true);
  const [ionicKappa, setIonicKappa] = useState<number>(0.45);
  const [swLambda, setSwLambda] = useState<number>(11.0);
  const [swThetaDeg, setSwThetaDeg] = useState<number>(120);
  const [running, setRunning] = useState<boolean>(true);

  const params: MDPotentialParams = useMemo(
    () => ({
      potential,
      temperature,
      dt: 0.005,
      nParticles: 48,
      density,
      epsilon,
      morseAlpha,
      buckSafeCore,
      ionicKappa,
      swLambda,
      swThetaDeg,
    }),
    [potential, temperature, density, epsilon, morseAlpha, buckSafeCore, ionicKappa, swLambda, swThetaDeg]
  );

  const paramsRef = useRef<MDPotentialParams>(params);
  paramsRef.current = params;

  const stateRef = useRef<MDMultiState>(createMDMultiState(params));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [telemetry, setTelemetry] = useState<MDPotentialTelemetry>(() =>
    stepMDMulti(stateRef.current, params, 2)
  );

  // Reference LJ curve for visual comparison overlay
  const curves = useMemo(() => generatePotentialCurves(params), [params]);
  const ljRefCurves = useMemo(
    () =>
      generatePotentialCurves({
        ...params,
        potential: 'lj',
      }),
    [params]
  );

  const resetSim = (override?: Partial<MDPotentialParams>) => {
    const nextParams = { ...paramsRef.current, ...override };
    stateRef.current = createMDMultiState(nextParams);
    const t = stepMDMulti(stateRef.current, nextParams, 4);
    setTelemetry(t);
  };

  // Re-initialize when potential type or density changes
  useEffect(() => {
    resetSim({ potential, density });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [potential, density]);

  // Animation loop
  useEffect(() => {
    let rafId = 0;
    let frame = 0;

    const drawCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const st = stateRef.current;
      const pr = paramsRef.current;
      const scale = W / st.boxL;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      ctx.lineWidth = 1;
      for (let g = 1; g < 6; g++) {
        const pos = (g / 6) * W;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, H);
        ctx.moveTo(0, pos);
        ctx.lineTo(W, pos);
        ctx.stroke();
      }

      // Draw neighbor bonds for SW 3-body or ionic crystals to make geometry pop!
      const bondCut = pr.potential === 'sw3body' ? 1.48 : pr.potential === 'ionic' ? 1.38 : 1.30;
      for (let i = 0; i < st.particles.length; i++) {
        const pi = st.particles[i];
        for (let j = i + 1; j < st.particles.length; j++) {
          const pj = st.particles[j];
          const rawDx = pj.x - pi.x;
          const rawDy = pj.y - pi.y;
          // Only draw non-wrapping bonds cleanly
          if (Math.abs(rawDx) > bondCut || Math.abs(rawDy) > bondCut) continue;
          const d = Math.hypot(rawDx, rawDy);
          if (d < bondCut) {
            if (pr.potential === 'ionic' && pi.charge * pj.charge > 0) continue;
            ctx.strokeStyle =
              pr.potential === 'sw3body'
                ? 'rgba(52, 211, 153, 0.72)'
                : pr.potential === 'ionic'
                ? 'rgba(226, 232, 240, 0.45)'
                : 'rgba(56, 189, 248, 0.22)';
            ctx.lineWidth = pr.potential === 'sw3body' ? 2.4 : 1.3;
            ctx.beginPath();
            ctx.moveTo(pi.x * scale, pi.y * scale);
            ctx.lineTo(pj.x * scale, pj.y * scale);
            ctx.stroke();
          }
        }
      }

      // Draw particles
      const radius = Math.max(6, Math.min(11, 0.36 * scale));
      for (const p of st.particles) {
        const cx = p.x * scale;
        const cy = p.y * scale;
        let fill = '#38bdf8';
        let stroke = '#bae6fd';
        if (pr.potential === 'ionic') {
          fill = p.charge > 0 ? '#f43f5e' : '#06b6d4';
          stroke = p.charge > 0 ? '#fecdd3' : '#cffafe';
        } else if (pr.potential === 'sw3body') {
          fill = '#10b981';
          stroke = '#a7f3d0';
        } else if (pr.potential === 'wca') {
          fill = '#f59e0b';
          stroke = '#fde68a';
        } else if (pr.potential === 'morse') {
          fill = '#a855f7';
          stroke = '#e9d5ff';
        } else if (pr.potential === 'buckingham') {
          fill = '#ec4899';
          stroke = '#fbcfe8';
        }

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        if (pr.potential === 'ionic') {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.charge > 0 ? '+' : '−', cx, cy + 0.5);
        }
      }
    };

    const tick = () => {
      if (running) {
        const t = stepMDMulti(stateRef.current, paramsRef.current, 4);
        frame++;
        if (frame % 3 === 0) {
          setTelemetry(t);
        }
      }
      drawCanvas();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running]);

  const meta = POTENTIAL_META[potential];
  const structureHintText = !isEn
    ? telemetry.structureHint
    : telemetry.catastropheTriggered
    ? '⚠ Buckingham short-range catastrophe (r → 0 unphysical collapse) active!'
    : potential === 'wca'
    ? 'Non-cohesive purely repulsive fluid (no attraction, no droplet formation)'
    : potential === 'ionic'
    ? telemetry.avgCoordNumber >= 3.2 && temperature < 0.45
      ? 'Rock-salt crystal (alternating +/− square lattice; coordination z ≈ 4)'
      : 'Molten-salt ionic liquid (opposite-charge coordination shell)'
    : potential === 'sw3body' && swLambda >= 5
    ? telemetry.avgCoordNumber < 4.3
      ? `Open covalent network (preferred angle ${swThetaDeg}°, low coordination z ≈ ${telemetry.avgCoordNumber.toFixed(1)})`
      : 'High-density covalent fluid'
    : telemetry.avgCoordNumber >= 5.1 && temperature < 0.45
    ? 'Close-packed hexagonal crystal (coordination z ≈ 6)'
    : 'Isotropic liquid / disordered fluid';

  // SVG helpers for V(r) plot
  const PW = 430;
  const PH = 175;
  const pL = 40;
  const pR = 14;
  const pT = 14;
  const pB = 26;
  const pIW = PW - pL - pR;
  const pIH = PH - pT - pB;
  const mapR = (r: number) => pL + ((r - 0.45) / 2.05) * pIW;
  const mapV = (v: number) => pT + ((4.5 - Math.max(-4.5, Math.min(4.5, v))) / 9.0) * pIH;

  const makeVPath = (pts: { r: number; val: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapR(p.r).toFixed(1)} ${mapV(p.val).toFixed(1)}`).join(' ');

  const mainVPath = makeVPath(curves.map((c) => ({ r: c.r, val: c.V })));
  const oppVPath =
    potential === 'ionic'
      ? makeVPath(curves.map((c) => ({ r: c.r, val: c.Vopp ?? 0 })))
      : '';
  const ljRefPath = makeVPath(ljRefCurves.map((c) => ({ r: c.r, val: c.V })));

  // RDF plot helpers
  const RW = 430;
  const RH = 148;
  const rPadL = 38;
  const rPadR = 14;
  const rPadT = 14;
  const rPadB = 24;
  const rIW = RW - rPadL - rPadR;
  const rIH = RH - rPadT - rPadB;
  const rMaxVal = telemetry.rdfR[telemetry.rdfR.length - 1] || 2.5;
  const maxG = Math.max(
    3.5,
    ...telemetry.rdfTotal,
    ...(telemetry.rdfOpp ?? []),
    ...(telemetry.rdfSame ?? [])
  );
  const mapRdfX = (r: number) => rPadL + (r / Math.max(0.5, rMaxVal)) * rIW;
  const mapRdfY = (g: number) => rPadT + ((maxG - Math.min(maxG, g)) / maxG) * rIH;
  const makeRdfPath = (arr: number[]) =>
    arr.map((g, i) => `${i === 0 ? 'M' : 'L'} ${mapRdfX(telemetry.rdfR[i]).toFixed(1)} ${mapRdfY(g).toFixed(1)}`).join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Potential Switcher Header */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Atom size={20} className="text-accent" /> {t('MD ポテンシャル比較体験ラボ（LJ 以外の相互作用 ＆ 構造変化）', 'MD Potential Comparison Lab (Beyond Lennard-Jones & Structural Ordering)')}
          </h2>
          <span className="badge badge-intermediate">{isEn ? meta.shortBadgeEn : meta.shortBadge}</span>
        </div>

        <div className="preset-row">
          {(Object.keys(POTENTIAL_META) as MDPotentialType[]).map((pid) => (
            <button
              key={pid}
              type="button"
              className={`btn-secondary btn-sm ${potential === pid ? 'active-pill' : ''}`}
              onClick={() => {
                setPotential(pid);
                setTemperature(POTENTIAL_META[pid].defaultTemp);
                setDensity(POTENTIAL_META[pid].defaultDensity);
              }}
            >
              {isEn ? POTENTIAL_META[pid].nameEn : POTENTIAL_META[pid].name}
            </button>
          ))}
        </div>

        <div
          style={{
            padding: '10px 13px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ fontSize: '0.83rem' }} className="text-secondary">
            <strong>{isEn ? `${meta.nameEn}: ` : `${meta.name}：`}</strong>
            {isEn ? meta.descEn : meta.desc}
          </div>
          <code className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent)', fontWeight: 700 }}>
            {meta.formulaText}
          </code>
        </div>
      </div>

      {/* Main Lab Layout */}
      <div className="lab-grid">
        {/* Left: Live 2D Canvas + Controls */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.92rem' }}>{t('リアルタイム 2D 原子ダイナミクス（PBC）', 'Real-Time 2D Atomic Dynamics (PBC)')}</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => setRunning((r) => !r)}
              >
                {running ? <Pause size={14} /> : <Play size={14} />}
                {running ? t('一時停止', 'Pause') : t('再開', 'Resume')}
              </button>
              <button type="button" className="btn-secondary btn-sm" onClick={() => resetSim()}>
                <RotateCcw size={14} /> {t('初期化', 'Reset')}
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={380}
            height={380}
            style={{
              width: '100%',
              maxWidth: 380,
              aspectRatio: '1 / 1',
              borderRadius: 10,
              border: '1px solid var(--border-color)',
              margin: '0 auto',
              display: 'block',
            }}
          />

          <div
            className={`callout ${telemetry.catastropheTriggered ? 'callout-rose' : 'callout-emerald'}`}
            style={{ margin: 0, fontSize: '0.8rem' }}
          >
            <strong>{t('観察中の構造：', 'Observed Structure: ')}</strong> {structureHintText}
          </div>

          {/* Quick thermal presets */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => setTemperature(0.15)}
            >
              <Snowflake size={14} /> {t('低温結晶化 (T*=0.15)', 'Crystallize (T*=0.15)')}
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => setTemperature(1.2)}
            >
              <Flame size={14} /> {t('高温融解 (T*=1.20)', 'Melt (T*=1.20)')}
            </button>
          </div>

          {/* Sliders */}
          <div className="control-group">
            <label className="control-label">
              <span>{t('目標温度 T*', 'Target Temperature T*')}</span>
              <span className="mono">{temperature.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0.08}
              max={1.8}
              step={0.04}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label className="control-label">
              <span>{t('数密度 ρ*', 'Number Density ρ*')}</span>
              <span className="mono">{density.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0.35}
              max={0.82}
              step={0.02}
              value={density}
              onChange={(e) => setDensity(Number(e.target.value))}
            />
          </div>

          {level !== 'beginner' && (
            <div className="control-group">
              <label className="control-label">
                <span>{t('相互作用強度 ε / D_e', 'Interaction Strength ε / D_e')}</span>
                <span className="mono">{epsilon.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
              />
            </div>
          )}

          {potential === 'morse' && (
            <div className="control-group">
              <label className="control-label">
                <span>{t('Morse 硬さ・幅係数 a（小＝金属風／大＝共有結合）', 'Morse Stiffness / Width a (Low = Metallic / High = Covalent)')}</span>
                <span className="mono">a = {morseAlpha.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min={2.0}
                max={7.0}
                step={0.2}
                value={morseAlpha}
                onChange={(e) => setMorseAlpha(Number(e.target.value))}
              />
            </div>
          )}

          {potential === 'buckingham' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.8rem',
                padding: '8px 10px',
                borderRadius: 8,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={buckSafeCore}
                onChange={(e) => {
                  setBuckSafeCore(e.target.checked);
                  if (e.target.checked) resetSim({ buckSafeCore: true });
                }}
              />
              <span>
                {isEn ? (
                  <><strong>Short-Range Core Safeguard (ZBL-like)</strong> ON (turn OFF at high T to see r → 0 collapse)</>
                ) : (
                  <><strong>短距離コア保護（ZBL 相当）</strong>を ON（OFF にして高温にすると r→0 破綻を観察可）</>
                )}
              </span>
            </label>
          )}

          {potential === 'ionic' && (
            <div className="control-group">
              <label className="control-label">
                <span>{t('デバイ遮蔽定数 κ（小＝長距離クーロン支配）', 'Debye Screening κ (Low = Long-Range Coulomb)')}</span>
                <span className="mono">κ = {ionicKappa.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min={0.15}
                max={1.5}
                step={0.05}
                value={ionicKappa}
                onChange={(e) => setIonicKappa(Number(e.target.value))}
              />
            </div>
          )}

          {potential === 'sw3body' && (
            <>
              <div className="control-group">
                <label className="control-label">
                  <span>{t('3 体角度剛性 λ（0 で通常 2 体・大で共有結合配向）', '3-Body Angular Stiffness λ (0 = 2-Body / High = Directional Covalent)')}</span>
                  <span className="mono">λ = {swLambda.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={18}
                  step={1}
                  value={swLambda}
                  onChange={(e) => setSwLambda(Number(e.target.value))}
                />
              </div>
              {level !== 'beginner' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className={`btn-secondary btn-sm ${swThetaDeg === 120 ? 'active-pill' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => setSwThetaDeg(120)}
                  >
                    {t('120°（蜂の巣・グラフェン網）', '120° (Honeycomb / Graphene)')}
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary btn-sm ${swThetaDeg === 90 ? 'active-pill' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => setSwThetaDeg(90)}
                  >
                    {t('90°（直交共有結合網）', '90° (Orthogonal Covalent)')}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Telemetry + V(r) Curve Comparison + Partial/Total RDF */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">{t('平均配位数 z', 'Avg. Coord. z')}</div>
              <div className="metric-value mono">{telemetry.avgCoordNumber.toFixed(2)}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">{t('瞬間温度 T*', 'Instant. T*')}</div>
              <div className="metric-value mono">{telemetry.temp.toFixed(2)}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">{t('ポテンシャル U/N', 'Potential U/N')}</div>
              <div className="metric-value mono">{telemetry.potentialEnergy.toFixed(2)}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">{t('ステップ数', 'Steps')}</div>
              <div className="metric-value mono">{telemetry.step}</div>
            </div>
          </div>

          {/* V(r) Comparison SVG */}
          <div className="card" style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.88rem' }}>{t('① ポテンシャル曲線 V(r)（LJ 基準との重ね合わせ比較）', '① Potential Energy Curve V(r) (vs. LJ Reference)')}</strong>
              <div style={{ display: 'flex', gap: 10, fontSize: '0.73rem', flexWrap: 'wrap' }}>
                <span style={{ color: '#94a3b8' }}>{t('--- LJ (基準)', '--- LJ (Ref.)')}</span>
                {potential === 'ionic' ? (
                  <>
                    <span style={{ color: '#f43f5e', fontWeight: 700 }}>{t('━ 同符号 (++/−−)', '━ Like charges (++/−−)')}</span>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>{t('━ 異符号 (+− 引力)', '━ Opposite (+− Attr.)')}</span>
                  </>
                ) : (
                  <span style={{ color: '#0ea5e9', fontWeight: 700 }}>
                    {isEn ? `━ Active: ${meta.nameEn}` : `━ 選択中: ${meta.name}`}
                  </span>
                )}
              </div>
            </div>

            <svg viewBox={`0 0 ${PW} ${PH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
              <rect x={pL} y={pT} width={pIW} height={pIH} fill="rgba(15,23,42,0.04)" rx={6} />
              <line x1={pL} y1={mapV(0)} x2={PW - pR} y2={mapV(0)} stroke="#94a3b8" strokeDasharray="3 3" />
              {[0.5, 1.0, 1.5, 2.0, 2.5].map((rv) => (
                <g key={rv}>
                  <line x1={mapR(rv)} y1={pT} x2={mapR(rv)} y2={PH - pB} stroke="rgba(148,163,184,0.22)" />
                  <text x={mapR(rv)} y={PH - 8} fontSize={9.5} fill="#64748b" textAnchor="middle">
                    {rv.toFixed(1)}σ
                  </text>
                </g>
              ))}
              {[-4, -2, 0, 2, 4].map((vv) => (
                <text key={vv} x={pL - 5} y={mapV(vv) + 3} fontSize={9} fill="#64748b" textAnchor="end">
                  {vv}
                </text>
              ))}
              {/* LJ dashed reference */}
              <path d={ljRefPath} fill="none" stroke="#94a3b8" strokeWidth={1.8} strokeDasharray="5 4" />
              {/* Selected potential */}
              <path
                d={mainVPath}
                fill="none"
                stroke={potential === 'ionic' ? '#f43f5e' : '#0ea5e9'}
                strokeWidth={2.5}
              />
              {potential === 'ionic' && (
                <path d={oppVPath} fill="none" stroke="#10b981" strokeWidth={2.5} />
              )}
              {potential === 'buckingham' && !buckSafeCore && (
                <text x={mapR(0.62)} y={pT + 14} fontSize={9} fill="#f43f5e" fontWeight={700}>
                  {t('← r→0 で −∞ へ転落（破綻）', '← Drops to −∞ as r→0 (Catastrophe)')}
                </text>
              )}
            </svg>
          </div>

          {/* RDF g(r) Comparison SVG */}
          <div className="card" style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.88rem' }}>
                {t('② 動径分布関数 g(r)', '② Radial Distribution Function g(r)')}
                {potential === 'ionic'
                  ? t('（異符号 g₊₋ vs 同符号 g₊₊）', ' (Opposite g₊₋ vs. Like g₊₊)')
                  : t('（配位構造の指紋）', ' (Structural Fingerprint)')}
              </strong>
              <div style={{ display: 'flex', gap: 10, fontSize: '0.73rem' }}>
                {potential === 'ionic' ? (
                  <>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>{t('━ g₊₋ (第1近接)', '━ g₊₋ (1st Neighbor)')}</span>
                    <span style={{ color: '#f43f5e', fontWeight: 700 }}>{t('━ g₊₊ (第2近接 √2倍)', '━ g₊₊ (2nd Neighbor √2×)')}</span>
                  </>
                ) : (
                  <span style={{ color: '#8b5cf6', fontWeight: 700 }}>{t('━ 全粒子 g(r)', '━ Total g(r)')}</span>
                )}
              </div>
            </div>

            <svg viewBox={`0 0 ${RW} ${RH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
              <rect x={rPadL} y={rPadT} width={rIW} height={rIH} fill="rgba(15,23,42,0.04)" rx={6} />
              <line x1={rPadL} y1={mapRdfY(1)} x2={RW - rPadR} y2={mapRdfY(1)} stroke="#94a3b8" strokeDasharray="3 3" />
              <text x={rPadL - 5} y={mapRdfY(1) + 3} fontSize={9} fill="#64748b" textAnchor="end">
                1.0
              </text>
              <text x={rPadL - 5} y={rPadT + 8} fontSize={9} fill="#64748b" textAnchor="end">
                {maxG.toFixed(1)}
              </text>
              {[0.5, 1.0, 1.5, 2.0, 2.5].map((rv) =>
                rv <= rMaxVal ? (
                  <text key={rv} x={mapRdfX(rv)} y={RH - 6} fontSize={9} fill="#64748b" textAnchor="middle">
                    {rv.toFixed(1)}σ
                  </text>
                ) : null
              )}

              {potential === 'ionic' && telemetry.rdfOpp && telemetry.rdfSame ? (
                <>
                  <path d={makeRdfPath(telemetry.rdfOpp)} fill="none" stroke="#10b981" strokeWidth={2.3} />
                  <path d={makeRdfPath(telemetry.rdfSame)} fill="none" stroke="#f43f5e" strokeWidth={2.0} />
                </>
              ) : (
                <path d={makeRdfPath(telemetry.rdfTotal)} fill="none" stroke="#8b5cf6" strokeWidth={2.3} />
              )}
            </svg>

            {potential === 'buckingham' && !buckSafeCore && (
              <div className="callout callout-rose" style={{ marginTop: 10, marginBottom: 0, fontSize: '0.78rem' }}>
                <AlertTriangle size={14} style={{ display: 'inline', marginRight: 4 }} />
                {t(
                  '短距離保護が OFF です。高温や高密度で粒子が r < 0.62σ の障壁を超えると Buckingham 破綻が起こります。',
                  'Short-range safeguard is OFF. At high T or density, particles crossing the r < 0.62σ barrier trigger the Buckingham catastrophe.'
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
