import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  StepForward,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Eye,
  Atom,
  ArrowRight,
} from 'lucide-react';
import {
  OneDDFTEngine,
  DFTParams,
  DFTState,
  DFTPotentialType,
  DFTFunctionalType,
  computeNuclearRepulsion,
  scanBondEnergyCurve,
} from '../simulators/dftEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const DEFAULT_DFT_PARAMS: DFTParams = {
  potential: 'double-well',
  functional: 'lda',
  numElectrons: 4,
  nuclearCharge: 4,
  bondLength: 2.2,
  mixingAlpha: 0.35,
  gridN: 64,
  softCoulombA: 0.75,
  scfTolerance: 1e-4,
  xcScale: 1.0,
};

interface DFTSimulatorProps {
  level: DifficultyLevel;
}

const SCF_CYCLE_STEPS = [
  { id: 0, title: '① 初期/入力密度', titleEn: '① Initial / Input Density', sub: 'ρ_in(x)', subEn: 'ρ_in(x)' },
  { id: 1, title: '② 有効ポテンシャル', titleEn: '② Effective Potential', sub: 'v_eff = v_ext+v_H+v_XC', subEn: 'v_eff = v_ext+v_H+v_XC' },
  { id: 2, title: '③ KS 方程式を解く', titleEn: '③ Solve KS Equations', sub: '固有軌道 ψ_i, ε_i', subEn: 'Eigenorbitals ψ_i, ε_i' },
  { id: 3, title: '④ 出力密度を構成', titleEn: '④ Build Output Density', sub: 'ρ_out = Σ f_i |ψ_i|²', subEn: 'ρ_out = Σ f_i |ψ_i|²' },
  { id: 4, title: '⑤ 混合・収束判定', titleEn: '⑤ Mix & Check Convergence', sub: 'Δρ < 閾値なら完了', subEn: 'Done if Δρ < tol' },
];

export const DFTSimulator: React.FC<DFTSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [params, setParams] = useState<DFTParams>(DEFAULT_DFT_PARAMS);
  const [showOrbitals, setShowOrbitals] = useState<boolean>(true);
  const [animatingScf, setAnimatingScf] = useState<boolean>(false);
  const [activeCycleStep, setActiveCycleStep] = useState<number>(4);
  const [activeMission, setActiveMission] = useState<1 | 2 | 3>(1);
  const [mission2TriedFunc, setMission2TriedFunc] = useState<boolean>(false);
  const [mission3Sloshed, setMission3Sloshed] = useState<boolean>(false);

  const engineRef = useRef<OneDDFTEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new OneDDFTEngine(DEFAULT_DFT_PARAMS);
    engineRef.current.runToConvergence(20);
  }
  const [state, setState] = useState<DFTState>(engineRef.current.state);

  // Slow step-by-step SCF animation timer
  useEffect(() => {
    if (!animatingScf) return;
    const id = window.setInterval(() => {
      if (!engineRef.current) return;
      const next = { ...engineRef.current.stepSCF() };
      setState(next);
      setActiveCycleStep((prev) => (prev + 1) % 5);
      if (next.converged || next.iter >= 35) {
        setAnimatingScf(false);
        setActiveCycleStep(4);
      }
    }, 340);
    return () => window.clearInterval(id);
  }, [animatingScf]);

  const updateParams = (patch: Partial<DFTParams>, autoRun = true) => {
    setAnimatingScf(false);
    const next = { ...params, ...patch };
    setParams(next);
    if (engineRef.current) {
      engineRef.current.reset(next);
      if (autoRun) {
        setState({ ...engineRef.current.runToConvergence(25) });
        setActiveCycleStep(4);
      } else {
        setState({ ...engineRef.current.stepSCF() });
        setActiveCycleStep(2);
      }
    }
  };

  const handleStep = () => {
    setAnimatingScf(false);
    if (!engineRef.current) return;
    const next = { ...engineRef.current.stepSCF() };
    setState(next);
    setActiveCycleStep(next.converged ? 4 : (next.iter % 4) + 1);
  };

  const handleAnimateFromStart = () => {
    if (animatingScf) {
      setAnimatingScf(false);
      return;
    }
    if (!engineRef.current) return;
    engineRef.current.reset(params);
    setState({ ...engineRef.current.stepSCF() });
    setActiveCycleStep(1);
    setAnimatingScf(true);
  };

  const handleRun = () => {
    setAnimatingScf(false);
    if (!engineRef.current) return;
    setState({ ...engineRef.current.runToConvergence(30) });
    setActiveCycleStep(4);
  };

  const handleReset = () => {
    setAnimatingScf(false);
    if (!engineRef.current) return;
    engineRef.current.reset(params);
    setState({ ...engineRef.current.stepSCF() });
    setActiveCycleStep(0);
  };

  const applyPreset = (kind: 'he' | 'h2' | 'sloshing') => {
    setAnimatingScf(false);
    if (kind === 'he') {
      updateParams(
        {
          potential: 'atom',
          functional: 'lda',
          numElectrons: 2,
          nuclearCharge: 2,
          mixingAlpha: 0.4,
        },
        true
      );
    } else if (kind === 'h2') {
      updateParams(
        {
          potential: 'double-well',
          functional: 'lda',
          numElectrons: 4,
          nuclearCharge: 4,
          bondLength: 2.2,
          mixingAlpha: 0.35,
        },
        true
      );
    } else {
      const next: DFTParams = {
        ...params,
        potential: 'double-well',
        functional: 'hartree',
        numElectrons: 6,
        nuclearCharge: 4,
        bondLength: 3.6,
        mixingAlpha: 0.98,
      };
      setParams(next);
      if (engineRef.current) {
        engineRef.current.reset(next);
        setState({ ...engineRef.current.runToConvergence(12) });
        setActiveCycleStep(4);
      }
    }
  };

  // Separated intuitive charts: Cloud Band + Upper Density/Orbitals + Lower Potentials/Levels
  const charts = useMemo(() => {
    const W = 540;
    const padL = 44;
    const padR = 38;
    const xs = state.x;
    const minX = xs[0];
    const maxX = xs[xs.length - 1];
    const mapX = (x: number) => padL + ((x - minX) / (maxX - minX)) * (W - padL - padR);

    // Upper panel: Electron density rho(x) & orbitals psi_i(x)
    const H1 = 152;
    const p1T = 14;
    const p1B = 22;
    const maxRho = Math.max(1.2, ...state.rho, ...state.rhoOut) * 1.15;
    const mapRhoY = (r: number) => p1T + ((maxRho - Math.max(0, r)) / maxRho) * (H1 - p1T - p1B);

    const toPath = (arr: number[], mapY: (v: number) => number) =>
      arr
        .map((v, i) => `${i === 0 ? 'M' : 'L'}${mapX(xs[i]).toFixed(1)},${mapY(v).toFixed(1)}`)
        .join(' ');

    const rhoLine = toPath(state.rho, mapRhoY);
    const rhoArea = `${rhoLine} L${mapX(maxX).toFixed(1)},${(H1 - p1B).toFixed(1)} L${mapX(minX).toFixed(1)},${(H1 - p1B).toFixed(1)} Z`;

    // Shaded difference polygon between rho_in (state.rho) and rho_out (state.rhoOut)
    const revOut = [...state.rhoOut]
      .reverse()
      .map((v, ri) => {
        const idx = xs.length - 1 - ri;
        return `L${mapX(xs[idx]).toFixed(1)},${mapRhoY(v).toFixed(1)}`;
      })
      .join(' ');
    const rhoDiffArea = `${rhoLine} ${revOut} Z`;

    // Orbitals scaled nicely inside upper panel
    const maxPsi = Math.max(0.8, ...state.orbitals.flatMap((o) => o.map((v) => Math.abs(v))));
    const midPsiY = p1T + (H1 - p1T - p1B) * 0.52;
    const psiAmp = (H1 - p1T - p1B) * 0.4;
    const orbitalPaths = state.orbitals.map((orb, idx) => ({
      idx,
      color: idx === 0 ? '#34d399' : idx === 1 ? '#c084fc' : '#fbbf24',
      label:
        idx === 0
          ? t('ψ₁ (結合性・節なし)', 'ψ₁ (bonding, 0 nodes)')
          : idx === 1
          ? t('ψ₂ (反結合性・節1)', 'ψ₂ (antibonding, 1 node)')
          : `ψ${idx + 1}`,
      path: orb
        .map((v, i) => `${i === 0 ? 'M' : 'L'}${mapX(xs[i]).toFixed(1)},${(midPsiY - (v / maxPsi) * psiAmp).toFixed(1)}`)
        .join(' '),
    }));

    // Lower panel: Potentials vExt, vEff & Eigenvalues
    const H2 = 148;
    const p2T = 14;
    const p2B = 26;
    const potVals = [...state.vExt, ...state.vEff, ...state.eigenvalues];
    const minV = Math.min(-4, ...potVals) - 0.3;
    const maxV = Math.max(2.2, ...potVals) + 0.3;
    const mapPotY = (v: number) => p2T + ((maxV - v) / (maxV - minV)) * (H2 - p2T - p2B);

    // Electron cloud strip segments
    const cloudCells = xs.map((xVal, i) => ({
      x: mapX(xVal),
      w: (W - padL - padR) / xs.length + 1,
      alpha: Math.min(1, state.rho[i] / (maxRho * 0.85)),
    }));

    // Nuclei positions
    const nuclei =
      params.potential === 'double-well'
        ? [
            { x: mapX(-params.bondLength * 0.5), label: `+${(params.nuclearCharge / 2).toFixed(params.nuclearCharge % 2 ? 1 : 0)}` },
            { x: mapX(params.bondLength * 0.5), label: `+${(params.nuclearCharge / 2).toFixed(params.nuclearCharge % 2 ? 1 : 0)}` },
          ]
        : params.potential === 'atom'
        ? [{ x: mapX(0), label: `+${params.nuclearCharge}` }]
        : [];

    // Bond midpoint density metric (intuitive covalent bond indicator)
    const midIdx = Math.floor(xs.length / 2);
    const midBondRho = state.rho[midIdx] ?? 0;

    return {
      W,
      padL,
      padR,
      H1,
      p1B,
      H2,
      p2B,
      maxRho,
      minV,
      maxV,
      rhoLine,
      rhoArea,
      rhoDiffArea,
      rhoOutLine: toPath(state.rhoOut, mapRhoY),
      orbitalPaths,
      vExtLine: toPath(state.vExt, mapPotY),
      vEffLine: toPath(state.vEff, mapPotY),
      zeroPotY: mapPotY(0),
      eigLines: state.eigenvalues.map((e, idx) => ({
        e,
        y: mapPotY(e),
        label: `ε${idx + 1}=${e.toFixed(2)}`,
      })),
      cloudCells,
      nuclei,
      midBondRho,
    };
  }, [state, params.potential, params.bondLength, params.nuclearCharge, t]);

  // Bond Energy Curve E(R) when double-well is active
  const bondCurve = useMemo(() => {
    if (params.potential !== 'double-well') return null;
    return scanBondEnergyCurve(params);
  }, [params.potential, params.functional, params.numElectrons, params.nuclearCharge, params.softCoulombA, params.xcScale]);

  const currentTotalWithNN = state.totalEnergy + computeNuclearRepulsion(params, params.bondLength);
  const eNN = computeNuclearRepulsion(params, params.bondLength);
  const attractMag = Math.abs(Math.min(0, state.extEnergy)) + Math.abs(Math.min(0, state.xcEnergy));
  const repulseMag = Math.max(0, state.kineticEnergy) + Math.max(0, state.hartreeEnergy) + Math.max(0, eNN);
  const tugTotal = Math.max(0.001, attractMag + repulseMag);
  const attractPct = Math.round((attractMag / tugTotal) * 100);
  const repulsePct = 100 - attractPct;

  const mission1Done = Boolean(bondCurve && params.potential === 'double-well' && Math.abs(params.bondLength - bondCurve.rEq) <= 0.25);
  const mission2Done = mission2TriedFunc;
  const mission3Done = mission3Sloshed && state.converged;

  const launchMission = (m: 1 | 2 | 3) => {
    setActiveMission(m);
    if (m === 1) {
      updateParams({ potential: 'double-well', functional: 'lda', numElectrons: 4, nuclearCharge: 4, bondLength: 3.6, mixingAlpha: 0.35 }, true);
    } else if (m === 2) {
      updateParams({ potential: 'double-well', functional: 'non-interacting', numElectrons: 4, nuclearCharge: 4, bondLength: 2.2, mixingAlpha: 0.35 }, true);
    } else {
      setMission3Sloshed(true);
      applyPreset('sloshing');
    }
  };

  const bondSvg = useMemo(() => {
    if (!bondCurve) return null;
    const W = 440;
    const H = 148;
    const padL = 44;
    const padR = 16;
    const padT = 14;
    const padB = 26;
    const pts = bondCurve.points;
    const minE = Math.min(...pts.map((p) => p.totalEnergy), currentTotalWithNN) - 0.18;
    const maxE = Math.max(...pts.map((p) => p.totalEnergy), currentTotalWithNN) + 0.18;
    const mx = (r: number) => padL + ((r - 0.8) / (4.6 - 0.8)) * (W - padL - padR);
    const my = (e: number) => padT + ((maxE - e) / Math.max(0.2, maxE - minE)) * (H - padT - padB);

    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${mx(p.bondLength).toFixed(1)},${my(p.totalEnergy).toFixed(1)}`).join(' ');
    return {
      W,
      H,
      padL,
      padB,
      path,
      eqX: mx(bondCurve.rEq),
      eqY: my(bondCurve.eMin),
      curX: mx(params.bondLength),
      curY: my(currentTotalWithNN),
      rEq: bondCurve.rEq,
      eMin: bondCurve.eMin,
    };
  }, [bondCurve, params.bondLength, currentTotalWithNN]);

  // SCF Convergence Log10(error)
  const scfChart = useMemo(() => {
    const W = 420;
    const H = 138;
    const padL = 42;
    const padR = 14;
    const padT = 14;
    const padB = 24;
    const hist = state.history;
    if (hist.length === 0) return null;

    const logs = hist.map((h) => Math.log10(Math.max(1e-6, h.densityError)));
    const minL = -5.5;
    const maxL = Math.max(0.5, ...logs);
    const maxIter = Math.max(10, hist[hist.length - 1].iter);

    const mapX = (it: number) => padL + (it / maxIter) * (W - padL - padR);
    const mapY = (l: number) => padT + ((maxL - Math.max(minL, l)) / (maxL - minL)) * (H - padT - padB);

    const path = hist
      .map((h, i) => `${i === 0 ? 'M' : 'L'}${mapX(h.iter).toFixed(1)},${mapY(logs[i]).toFixed(1)}`)
      .join(' ');

    return {
      W,
      H,
      padL,
      padR,
      padB,
      path,
      yThresh: mapY(-4),
      points: hist.map((h, i) => ({ x: mapX(h.iter), y: mapY(logs[i]) })),
    };
  }, [state.history]);

  const scfCommentary = state.oscillating
    ? t(
        `反復 ${state.iter}：混合率 α=${params.mixingAlpha.toFixed(2)} が高すぎて電子雲が左右に跳ね返っています（電荷振動）。α を 0.30 付近へ下げてみてください。`,
        `Iter ${state.iter}: Mixing α=${params.mixingAlpha.toFixed(2)} is too high, causing charge sloshing between wells. Try lowering α toward 0.30.`
      )
    : state.converged
    ? t(
        `反復 ${state.iter} で自己無撞着（SCF）収束！入力の電子雲 ρ_in と計算結果 ρ_out の差が ${state.densityError.toExponential(1)} まで縮まり、安定した基底状態が得られました。`,
        `Self-consistent (SCF) convergence reached at iteration ${state.iter}! The residual between ρ_in and ρ_out shrank to ${state.densityError.toExponential(1)}, yielding a stable ground state.`
      )
    : t(
        `反復 ${state.iter} 進行中：入力 ρ_in と出力 ρ_out のズレ Δρ = ${state.densityError.toExponential(2)} を、混合率 α=${params.mixingAlpha.toFixed(2)} で少しずつ歩み寄らせています。`,
        `Iteration ${state.iter} in progress: reducing the residual Δρ = ${state.densityError.toExponential(2)} between ρ_in and ρ_out with mixing α=${params.mixingAlpha.toFixed(2)}.`
      );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Guided 3-Step Intuitive Missions */}
      <div
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          borderLeft: '4px solid var(--accent)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} className="text-accent" />
              {t('30 秒でわかる！DFT かんたん体験ミッション（初心者ガイド）', '30-Second Guided DFT Missions (Intuitive Walkthrough)')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                'ボタンを選ぶだけで「結合形成」「電子間反発（遮蔽）」「SCF 振動と修復」を順番に体感できます。',
                'Click a mission to experience chemical bonding, electron screening, and SCF convergence step-by-step.'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${activeMission === 1 ? 'active-pill' : ''}`}
              onClick={() => launchMission(1)}
            >
              {mission1Done ? '✅ ' : '① '}{t('最適結合長を探す', 'Find Optimal Bond R_eq')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activeMission === 2 ? 'active-pill' : ''}`}
              onClick={() => launchMission(2)}
            >
              {mission2Done ? '✅ ' : '② '}{t('電子の反発と XC を比べる', 'Compare Screening & XC')}
            </button>
            <button
              className={`btn-secondary btn-sm ${activeMission === 3 ? 'active-pill' : ''}`}
              onClick={() => launchMission(3)}
            >
              {mission3Done ? '✅ ' : '③ '}{t('SCF 振動を起こして直す', 'Trigger & Cure SCF Sloshing')}
            </button>
          </div>
        </div>

        <div
          style={{
            padding: '10px 13px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            fontSize: '0.82rem',
            lineHeight: 1.65,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {activeMission === 1 && (
            <>
              <div>
                <strong>{t('ミッション ①（共有結合のつり合い）：', 'Mission 1 (Covalent Bond Balance): ')}</strong>
                {t(
                  'いま 2 つの原子核を R = 3.6 bohr まで引き離しています。右側の「原子核間距離 R」スライダーを動かして、エネルギー曲線 E(R) の谷底（緑の点 R_eq）にオレンジの点を重ねてみましょう！近すぎると核反発で急上昇し、ちょうど良い距離で電子雲が 2 核の間に集まり結合が安定します。',
                  'The two nuclei start stretched at R = 3.6 bohr. Drag the "Internuclear Distance R" slider on the right until the orange dot reaches the green minimum R_eq on E(R)! Too close triggers nuclear repulsion; at R_eq, the electron cloud bridges both nuclei.'
                )}
              </div>
              {mission1Done && (
                <div style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                  {t('🎉 クリア！最安定結合距離 R_eq に到達しました（実計算での「構造最適化」そのものです）。', '🎉 Cleared! You reached equilibrium R_eq — this is exactly what DFT geometry optimization finds.')}
                </div>
              )}
            </>
          )}
          {activeMission === 2 && (
            <>
              <div>
                <strong>{t('ミッション ②（電子間斥力と交換相関の役割）：', 'Mission 2 (Role of Hartree Screening & XC): ')}</strong>
                {t(
                  '下の 3 ボタンを順番に押し、②ポテンシャル図の橙線（v_eff）が灰破線（v_ext）より上に持ち上がる「遮蔽効果」を観察してください。',
                  'Click the 3 approximations in order and watch the orange effective potential v_eff rise above the gray bare nuclear well v_ext (electronic screening).'
                )}
              </div>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${params.functional === 'non-interacting' ? 'active-pill' : ''}`}
                  onClick={() => updateParams({ functional: 'non-interacting' }, true)}
                >
                  1. {t('電子間相互作用なし (v_eff = v_ext)', 'Non-interacting (v_eff = v_ext)')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${params.functional === 'hartree' ? 'active-pill' : ''}`}
                  onClick={() => { setMission2TriedFunc(true); updateParams({ functional: 'hartree' }, true); }}
                >
                  2. {t('+ Hartree 斥力（井戸が浅くなる）', '+ Hartree repulsion (well shallows)')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${params.functional === 'lda' ? 'active-pill' : ''}`}
                  onClick={() => { setMission2TriedFunc(true); updateParams({ functional: 'lda' }, true); }}
                >
                  3. {t('+ LDA 交換相関（量子的安定化）', '+ LDA XC (quantum stabilization)')}
                </button>
              </div>
            </>
          )}
          {activeMission === 3 && (
            <>
              <div>
                <strong>{t('ミッション ③（SCF 収束のしくみと電荷振動）：', 'Mission 3 (How SCF Converges & Charge Sloshing): ')}</strong>
                {t(
                  'α = 0.98 だと入力 ρ_in（青）と出力 ρ_out（赤破線）の赤いズレ帯が消えず振動します。下のボタンで α = 0.25 に下げて「SCF 収束をゆっくり再生」を押すと、赤いズレがスッと消えて収束します！',
                  'At α = 0.98, the shaded red gap between ρ_in (blue) and ρ_out (red dashed) oscillates wildly. Click below to lower α to 0.25 and animate SCF to watch the gap vanish!'
                )}
              </div>
              <div className="preset-row">
                <button
                  className="btn-primary btn-sm"
                  onClick={() => {
                    const next = { ...params, mixingAlpha: 0.25 };
                    setParams(next);
                    if (engineRef.current) {
                      engineRef.current.reset(next);
                      setState({ ...engineRef.current.stepSCF() });
                      setActiveCycleStep(1);
                      setAnimatingScf(true);
                    }
                  }}
                >
                  {t('α = 0.25 に下げて SCF 収束を再生する →', 'Lower α to 0.25 & Animate SCF →')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Presets */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: '0.92rem' }}>
              {t('1D Kohn-Sham SCF 実験プリセット', '1D Kohn–Sham SCF Experiment Presets')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                '原子核と電子雲・分子軌道・SCF ループ実況・結合距離エネルギー曲線 E(R) を直感的に連動体験できます',
                'Interactively explore nuclei & electron clouds, molecular orbitals, live SCF iterations, and bond-dissociation energy curves E(R)'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('he')}>
              {t('1D ヘリウム様原子 (2電子)', '1D He-like Atom (2e⁻)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('h2')}>
              {t('1D 二原子分子結合 (4電子)', '1D Diatomic Bond (4e⁻)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}
              onClick={() => applyPreset('sloshing')}
            >
              <AlertTriangle size={14} /> {t('α過大（SCF電荷振動を体験）', 'High α (Experience Charge Sloshing)')}
            </button>
          </div>
        </div>
      </div>

      {/* Live SCF 5-Step Cycle Ribbon */}
      <div className="card" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {SCF_CYCLE_STEPS.map((st, idx) => {
            const isAct = activeCycleStep === st.id;
            return (
              <React.Fragment key={st.id}>
                <div
                  style={{
                    flex: '1 1 115px',
                    padding: '6px 9px',
                    borderRadius: 8,
                    border: isAct ? '1.5px solid var(--accent)' : '1px solid var(--border-color)',
                    background: isAct ? 'rgba(56, 189, 248, 0.13)' : 'var(--bg-subtle)',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: isAct ? 'var(--accent)' : 'var(--text-primary)' }}>
                    {isEn ? st.titleEn : st.title}
                  </div>
                  <div className="mono text-muted" style={{ fontSize: '0.66rem' }}>{isEn ? st.subEn : st.sub}</div>
                </div>
                {idx < SCF_CYCLE_STEPS.length - 1 && <ArrowRight size={13} className="text-muted" />}
              </React.Fragment>
            );
          })}
        </div>
        <div
          style={{
            fontSize: '0.79rem',
            padding: '7px 11px',
            borderRadius: 8,
            background: state.oscillating
              ? 'rgba(245, 158, 11, 0.12)'
              : state.converged
              ? 'rgba(16, 185, 129, 0.12)'
              : 'rgba(56, 189, 248, 0.1)',
            color: 'var(--text-primary)',
          }}
        >
          <strong>{t('SCF 実況：', 'Live SCF Status: ')}</strong> {scfCommentary}
        </div>
      </div>

      <div className="sim-layout">
        {/* Left: Electron Cloud Visual + Separated Density/Orbital & Potential Charts */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Atom size={16} className="text-accent" /> {t('原子核 ＆ 電子雲ビジュアル（直感ビュー）', 'Nuclei & Electron Cloud (Intuitive View)')}
            </strong>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn-secondary btn-sm ${showOrbitals ? 'active-pill' : ''}`}
                style={{ fontSize: '0.73rem', padding: '3px 9px' }}
                onClick={() => setShowOrbitals((v) => !v)}
              >
                <Eye size={13} /> {t('軌道', 'Orbitals')} ψ₁, ψ₂ {showOrbitals ? 'ON' : 'OFF'}
              </button>
              {state.converged ? (
                <span className="badge badge-beginner">
                  <CheckCircle2 size={13} /> {t(`SCF 収束済 (反復 ${state.iter})`, `SCF Converged (Iter ${state.iter})`)}
                </span>
              ) : (
                <span className="badge badge-amber">{t(`SCF 反復 ${state.iter} 回目`, `SCF Iteration ${state.iter}`)}</span>
              )}
            </div>
          </div>

          {/* 1. Intuitive 2D Electron Cloud + Nuclei Strip */}
          <svg viewBox={`0 0 ${charts.W} 68`} style={{ width: '100%', height: 'auto', borderRadius: 10, background: '#050a14' }}>
            <defs>
              <linearGradient id="cloudVert" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="1" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="nucGrad">
                <stop offset="0%" stopColor="#fecdd3" />
                <stop offset="55%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>
            </defs>
            {charts.cloudCells.map((cell, i) => (
              <rect
                key={i}
                x={cell.x - cell.w / 2}
                y={6}
                width={cell.w}
                height={56}
                fill="url(#cloudVert)"
                opacity={Math.pow(cell.alpha, 0.78) * 0.92}
              />
            ))}
            {charts.nuclei.map((n, idx) => (
              <g key={idx}>
                <circle cx={n.x} cy={34} r={11} fill="url(#nucGrad)" stroke="#ffe4e6" strokeWidth={1.3} />
                <text x={n.x} y={37.5} fontSize={9.5} fontWeight={800} fill="#ffffff" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            ))}
            {params.potential === 'harmonic' && (
              <text x={charts.W / 2} y={18} fontSize={9.5} fill="#cbd5e1" textAnchor="middle">
                {t('量子ドット閉じ込め電子雲（中心ほど高密度）', 'Quantum-dot confined electron cloud (highest density at center)')}
              </text>
            )}
            {params.potential === 'double-well' && (
              <text x={charts.W / 2} y={62} fontSize={9} fill="#bae6fd" textAnchor="middle">
                {t(
                  `結合中心の電子密度 ρ(0) = ${charts.midBondRho.toFixed(2)}（明るいほど強い共有結合の橋渡し）`,
                  `Bond-midpoint density ρ(0) = ${charts.midBondRho.toFixed(2)} (brighter = stronger covalent bridging)`
                )}
              </text>
            )}
          </svg>

          {/* 2. Upper Chart: Electron Density & Molecular Orbitals */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', marginBottom: 4 }}>
              <strong>{t('① 電子密度 ρ(x) ＆ 分子軌道 ψ_i(x)', '① Electron Density ρ(x) & Molecular Orbitals ψ_i(x)')}</strong>
              <span className="text-muted">
                {t('青面＝現在の電子雲 ／ 赤破線＝KS出力 ρ_out', 'Blue fill = current cloud / Red dashed = KS output ρ_out')}
              </span>
            </div>
            <svg viewBox={`0 0 ${charts.W} ${charts.H1}`} style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={charts.W} height={charts.H1} rx={9} fill="#060b16" />
              <path d={charts.rhoArea} fill="rgba(56, 189, 248, 0.25)" />
              {!state.converged && (
                <path d={charts.rhoDiffArea} fill="rgba(244, 63, 94, 0.32)" />
              )}
              <path d={charts.rhoOutLine} fill="none" stroke="#f43f5e" strokeWidth={1.5} strokeDasharray="3 3" strokeOpacity={0.9} />
              <path d={charts.rhoLine} fill="none" stroke="#38bdf8" strokeWidth={2.4} />
              {showOrbitals &&
                charts.orbitalPaths.map((o) => (
                  <path key={o.idx} d={o.path} fill="none" stroke={o.color} strokeWidth={1.6} opacity={0.9} />
                ))}
              <text x={8} y={20} fontSize={9} fill="#38bdf8">ρ={charts.maxRho.toFixed(1)}</text>
              <text x={8} y={charts.H1 - charts.p1B} fontSize={9} fill="#94a3b8">0</text>
              <text x={charts.W - charts.padR + 4} y={22} fontSize={8.5} fill="#34d399">ψ₁</text>
              {charts.orbitalPaths.length > 1 && (
                <text x={charts.W - charts.padR + 4} y={36} fontSize={8.5} fill="#c084fc">ψ₂</text>
              )}
            </svg>
          </div>

          {/* 3. Lower Chart: External vs Effective Potential & Energy Levels */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', marginBottom: 4 }}>
              <strong>{t('② ポテンシャル井戸 v_ext(x) vs v_eff(x) ＆ 軌道準位 ε_i', '② Potential Wells v_ext(x) vs v_eff(x) & Orbital Levels ε_i')}</strong>
              <span className="text-muted">
                {t('電子間斥力で井戸が浅くなる遮蔽効果', 'Screening: e⁻–e⁻ repulsion makes the effective well shallower')}
              </span>
            </div>
            <svg viewBox={`0 0 ${charts.W} ${charts.H2}`} style={{ width: '100%', height: 'auto' }}>
              <rect x={0} y={0} width={charts.W} height={charts.H2} rx={9} fill="#060b16" />
              <line x1={charts.padL} y1={charts.zeroPotY} x2={charts.W - charts.padR} y2={charts.zeroPotY} stroke="#334155" strokeDasharray="3 3" />
              {charts.eigLines.map((item, idx) => (
                <g key={idx}>
                  <line
                    x1={charts.padL}
                    y1={item.y}
                    x2={charts.W - charts.padR}
                    y2={item.y}
                    stroke="#a78bfa"
                    strokeOpacity={0.65}
                    strokeDasharray="4 3"
                    strokeWidth={1.2}
                  />
                  <text x={charts.W - charts.padR + 3} y={item.y + 3} fontSize={8} fill="#c4b5fd">
                    ε{idx + 1}
                  </text>
                </g>
              ))}
              <path d={charts.vExtLine} fill="none" stroke="#64748b" strokeWidth={1.6} strokeDasharray="4 3" />
              <path d={charts.vEffLine} fill="none" stroke="#f59e0b" strokeWidth={2.2} />
              <text x={6} y={20} fontSize={8.8} fill="#94a3b8">{charts.maxV.toFixed(1)}</text>
              <text x={6} y={charts.H2 - charts.p2B} fontSize={8.8} fill="#94a3b8">{charts.minV.toFixed(1)}</text>
              <text x={charts.W / 2} y={charts.H2 - 6} fontSize={9.2} fill="#94a3b8" textAnchor="middle">
                {t('空間座標 x (bohr: −5.0 〜 +5.0)', 'Spatial coordinate x (bohr: −5.0 to +5.0)')}
              </text>
            </svg>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.73rem' }}>
            <span style={{ color: '#0ea5e9', fontWeight: 700 }}>■ ρ(x)</span>
            <span style={{ color: '#f43f5e', fontWeight: 700 }}>-- ρ_out(x)</span>
            <span style={{ color: '#34d399', fontWeight: 700 }}>{t('― ψ₁ (結合性)', '― ψ₁ (bonding)')}</span>
            <span style={{ color: '#c084fc', fontWeight: 700 }}>{t('― ψ₂ (反結合性)', '― ψ₂ (antibonding)')}</span>
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>― v_eff</span>
            <span style={{ color: '#64748b', fontWeight: 700 }}>-- v_ext</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn-primary btn-sm" onClick={handleAnimateFromStart}>
              {animatingScf ? <Pause size={14} /> : <Play size={14} />}
              {animatingScf ? t('再生を一時停止', 'Pause Playback') : t('SCF 収束をゆっくり再生', 'Animate SCF Convergence')}
            </button>
            <button className="btn-secondary btn-sm" onClick={handleStep}>
              <StepForward size={14} /> {t('1 回進める', 'Step +1')}
            </button>
            <button className="btn-secondary btn-sm" onClick={handleRun}>
              {t('即時収束', 'Converge Now')}
            </button>
            <button className="btn-ghost btn-sm" onClick={handleReset}>
              <RotateCcw size={14} /> {t('初期推定に戻す', 'Reset Initial Guess')}
            </button>
          </div>
        </div>

        {/* Right: Controls + Energy Breakdown + Bond Curve */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="control-group">
            <label className="control-label">{t('外部ポテンシャル（系の種類）', 'External Potential (System Type)')}</label>
            <select
              className="sim-select"
              value={params.potential}
              onChange={(e) => updateParams({ potential: e.target.value as DFTPotentialType })}
            >
              <option value="double-well">{t('1D 二原子分子（二重井戸・化学結合）', '1D Diatomic Molecule (Double Well / Chemical Bond)')}</option>
              <option value="atom">{t('1D 原子（ソフトクーロン井戸）', '1D Atom (Soft-Coulomb Well)')}</option>
              <option value="harmonic">{t('1D 調和振動子（量子ドット）', '1D Harmonic Oscillator (Quantum Dot)')}</option>
            </select>
          </div>

          <div className="control-group">
            <label className="control-label">{t('汎関数・電子間相互作用の近似', 'Functional / Electron–Electron Interaction')}</label>
            <select
              className="sim-select"
              value={params.functional}
              onChange={(e) => updateParams({ functional: e.target.value as DFTFunctionalType })}
            >
              <option value="lda">{t('DFT-LDA（Hartree斥力 + 交換相関エネルギー）', 'DFT-LDA (Hartree Repulsion + Exchange–Correlation)')}</option>
              <option value="hartree">{t('Hartree のみ（斥力あり・交換相関なし）', 'Hartree Only (Repulsion, No XC)')}</option>
              <option value="non-interacting">{t('独立電子近似（電子間相互作用なし）', 'Non-Interacting Electrons (No e⁻–e⁻ Interaction)')}</option>
            </select>
          </div>

          {/* Bond length slider available at ALL levels for double-well! */}
          {params.potential === 'double-well' && (
            <div className="control-group">
              <div className="control-label">
                <span>{t('原子核間距離 R（結合を縮める／引き離す）', 'Internuclear Distance R (Compress / Stretch Bond)')}</span>
                <span className="control-value">{params.bondLength.toFixed(2)} bohr</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={4.6}
                step={0.1}
                value={params.bondLength}
                onChange={(e) => updateParams({ bondLength: parseFloat(e.target.value) })}
              />
            </div>
          )}

          {level !== 'beginner' && (
            <>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('電子数 N_e', 'Electrons N_e')}</span>
                    <span className="control-value">{isEn ? params.numElectrons : `${params.numElectrons} 個`}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={6}
                    step={2}
                    value={params.numElectrons}
                    onChange={(e) => updateParams({ numElectrons: parseInt(e.target.value, 10) })}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label">
                    <span>{t('核電荷 Z', 'Nuclear Charge Z')}</span>
                    <span className="control-value">{params.nuclearCharge}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={params.nuclearCharge}
                    onChange={(e) => updateParams({ nuclearCharge: parseInt(e.target.value, 10) })}
                  />
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('密度混合率 α（SCF ミキシング）', 'Density Mixing α (SCF Mixing)')}</span>
                  <span
                    className="control-value"
                    style={{ color: params.mixingAlpha > 0.75 ? 'var(--amber)' : undefined }}
                  >
                    {params.mixingAlpha.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={params.mixingAlpha}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setParams((p) => ({ ...p, mixingAlpha: val }));
                    if (engineRef.current) engineRef.current.params.mixingAlpha = val;
                  }}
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
                {t('発展設定：実空間グリッド・SCF閾値・汎関数感度', 'Advanced: Real-Space Grid, SCF Tolerance & XC Scaling')}
              </span>

              <div className="grid-2" style={{ gap: 10 }}>
                <div className="control-group">
                  <label className="control-label">{t('グリッド点数 N_grid', 'Grid Points N_grid')}</label>
                  <select
                    className="sim-select"
                    value={params.gridN}
                    onChange={(e) => updateParams({ gridN: parseInt(e.target.value, 10) })}
                  >
                    <option value={32}>{t('32 点（粗い・高速）', '32 pts (Coarse / Fast)')}</option>
                    <option value={64}>{t('64 点（標準）', '64 pts (Standard)')}</option>
                    <option value={96}>{t('96 点（精密メッシュ）', '96 pts (Fine Mesh)')}</option>
                  </select>
                </div>

                <div className="control-group">
                  <label className="control-label">{t('SCF 収束閾値', 'SCF Tolerance')}</label>
                  <select
                    className="sim-select"
                    value={params.scfTolerance}
                    onChange={(e) => updateParams({ scfTolerance: parseFloat(e.target.value) })}
                  >
                    <option value={1e-3}>{t('10⁻³（緩い）', '10⁻³ (Loose)')}</option>
                    <option value={1e-4}>{t('10⁻⁴（標準）', '10⁻⁴ (Standard)')}</option>
                    <option value={1e-6}>{t('10⁻⁶（厳密）', '10⁻⁶ (Tight)')}</option>
                  </select>
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('ソフトクーロン遮蔽長 a', 'Soft-Coulomb Softening a')}</span>
                  <span className="control-value">{params.softCoulombA.toFixed(2)} bohr</span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={1.4}
                  step={0.05}
                  value={params.softCoulombA}
                  onChange={(e) => updateParams({ softCoulombA: parseFloat(e.target.value) })}
                />
              </div>

              {params.functional === 'lda' && (
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('LDA 交換相関スケーリング c_xc', 'LDA XC Scaling c_xc')}</span>
                    <span className="control-value">{params.xcScale.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={1.6}
                    step={0.1}
                    value={params.xcScale}
                    onChange={(e) => updateParams({ xcScale: parseFloat(e.target.value) })}
                  />
                </div>
              )}
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                '※上のレベルを「基礎」「発展」に切り替えると、電子数・核電荷・混合率 α・実空間グリッド点数・収束閾値が解放されます。',
                '* Switch the level above to "Intermediate" or "Advanced" to unlock electron count, nuclear charge, mixing α, real-space grid size, and SCF tolerance.'
              )}
            </div>
          )}

          {/* Energy decomposition */}
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t('全エネルギー E_tot', 'Total Energy E_tot')}</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {currentTotalWithNN.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('Hartree 斥力 E_H', 'Hartree Repulsion E_H')}</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                +{state.hartreeEnergy.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('交換相関 E_xc', 'Exchange–Corr. E_xc')}</div>
              <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                {state.xcEnergy.toFixed(3)}
              </div>
            </div>
          </div>

          <div className="text-muted mono" style={{ fontSize: '0.74rem' }}>
            T_s = {state.kineticEnergy.toFixed(3)} · V_ext = {state.extEnergy.toFixed(3)} · E_nn = +{eNN.toFixed(3)} Ha
          </div>

          {/* Intuitive Energy Tug-of-War Bar + Pauli Orbital Filling Box */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700 }}>
              <span style={{ color: '#38bdf8' }}>
                {t(`引力・安定化 ${attractPct}% (V_ext + E_xc)`, `Attractive ${attractPct}% (V_ext + E_xc)`)}
              </span>
              <span style={{ color: '#f59e0b' }}>
                {t(`斥力・運動 ${repulsePct}% (T_s + E_H + E_nn)`, `Repulsive ${repulsePct}% (T_s + E_H + E_nn)`)}
              </span>
            </div>
            <div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: '#1e293b' }}>
              <div style={{ width: `${attractPct}%`, background: 'linear-gradient(90deg, #0ea5e9, #8b5cf6)', transition: 'width 0.25s' }} />
              <div style={{ width: `${repulsePct}%`, background: 'linear-gradient(90deg, #f59e0b, #f43f5e)', transition: 'width 0.25s' }} />
            </div>

            {state.eigenvalues.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 2 }}>
                <span className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                  {t('電子占有軌道 (パウリ則):', 'Occupied KS Orbitals:')}
                </span>
                {state.eigenvalues.map((ev, idx) => {
                  const isHomo = idx === state.eigenvalues.length - 1;
                  return (
                    <span
                      key={idx}
                      className="mono"
                      style={{
                        fontSize: '0.72rem',
                        padding: '2px 7px',
                        borderRadius: 6,
                        background: isHomo ? 'rgba(139, 92, 246, 0.18)' : 'rgba(56, 189, 248, 0.12)',
                        border: isHomo ? '1px solid rgba(139, 92, 246, 0.5)' : '1px solid rgba(56, 189, 248, 0.3)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      ψ{idx + 1} ↑↓ ({ev.toFixed(2)} Ha){isHomo ? ' HOMO' : ''}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bond Length Potential Energy Curve E(R) */}
          {bondSvg && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
                <strong style={{ fontSize: '0.82rem' }}>{t('結合エネルギー曲線 E(R)（構造最適化の原理）', 'Bond Energy Curve E(R) (Geometry Optimization)')}</strong>
                <span className="badge badge-beginner" style={{ fontSize: '0.68rem' }}>
                  {t(`最安定 R_eq ≈ ${bondSvg.rEq.toFixed(1)} bohr`, `Equilibrium R_eq ≈ ${bondSvg.rEq.toFixed(1)} bohr`)}
                </span>
              </div>
              <svg viewBox={`0 0 ${bondSvg.W} ${bondSvg.H}`} style={{ width: '100%', height: 'auto' }}>
                <rect x={0} y={0} width={bondSvg.W} height={bondSvg.H} rx={8} fill="#0b1222" />
                <line
                  x1={bondSvg.eqX}
                  y1={14}
                  x2={bondSvg.eqX}
                  y2={bondSvg.H - bondSvg.padB}
                  stroke="#34d399"
                  strokeDasharray="3 3"
                  strokeOpacity={0.7}
                />
                <path d={bondSvg.path} fill="none" stroke="#38bdf8" strokeWidth={2.3} />
                <circle cx={bondSvg.eqX} cy={bondSvg.eqY} r={4.5} fill="#34d399" />
                <circle cx={bondSvg.curX} cy={bondSvg.curY} r={6} fill="#f59e0b" stroke="#fff" strokeWidth={1.6} />
                <text x={bondSvg.W / 2} y={bondSvg.H - 6} fontSize={9.2} fill="#94a3b8" textAnchor="middle">
                  {t(
                    '核間距離 R (0.8 → 4.6 bohr) ／ 緑＝最安定点 R_eq ／ 橙＝現在の R',
                    'Internuclear distance R (0.8 → 4.6 bohr) / Green = R_eq / Orange = current R'
                  )}
                </text>
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* SCF Convergence Graph */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <strong style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={15} className="text-accent" /> {t('SCF 収束曲線（密度残差 log₁₀ ∫|ρ_out − ρ_in|dx）', 'SCF Convergence Curve (Density Residual log₁₀ ∫|ρ_out − ρ_in|dx)')}
          </strong>
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            {t('緑の点線（10⁻⁴）を下回ると自己無撞着に収束', 'Converged self-consistently once below the green dashed line (10⁻⁴)')}
          </span>
        </div>
        {scfChart && (
          <svg viewBox={`0 0 ${scfChart.W} ${scfChart.H}`} style={{ width: '100%', maxHeight: 155 }}>
            <rect x={0} y={0} width={scfChart.W} height={scfChart.H} rx={8} fill="var(--bg-subtle)" />
            <line
              x1={scfChart.padL}
              y1={scfChart.yThresh}
              x2={scfChart.W - scfChart.padR}
              y2={scfChart.yThresh}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeWidth={1.2}
            />
            <path d={scfChart.path} fill="none" stroke="#8b5cf6" strokeWidth={2.2} />
            {scfChart.points.map((pt, idx) => (
              <circle key={idx} cx={pt.x} cy={pt.y} r={3} fill="#8b5cf6" />
            ))}
            <text x={5} y={scfChart.yThresh + 3} fontSize={9} fill="#10b981">10⁻⁴</text>
            <text x={scfChart.W / 2} y={scfChart.H - 5} fontSize={9.2} fill="var(--text-muted)" textAnchor="middle">
              {t('SCF 反復回数（Iteration）', 'SCF Iteration')}
            </text>
          </svg>
        )}
      </div>
    </div>
  );
};
