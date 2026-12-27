import React, { useMemo, useState } from 'react';
import { Layers, Sparkles, AlertTriangle, CheckCircle2, Sliders } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface DFTFunctionalLabProps {
  level: DifficultyLevel;
}

// Primary-source benchmark data directly from:
// - Perdew, Burke, & Ernzerhof (1996), Phys. Rev. Lett. 77(18), 3865–3868 (Table I: 20 molecules)
// - Becke (1993), J. Chem. Phys. 98(7), 5648–5652 (Table V: G1 56 atomization energies)
const BENCHMARK_BARS = [
  { label: 'UHF (HFのみ)', labelEn: 'UHF (HF only)', mae: 71.2, source: 'PBE 1996 Table I', color: '#64748b' },
  { label: 'LSD / LDA', labelEn: 'LSD / LDA', mae: 31.4, source: 'PBE 1996 Table I', color: '#f43f5e' },
  { label: 'PW91 (GGA)', labelEn: 'PW91 (GGA)', mae: 8.0, source: 'PBE 1996 Table I', color: '#f59e0b' },
  { label: 'PBE (非経験GGA)', labelEn: 'PBE (Non-empirical GGA)', mae: 7.9, source: 'PBE 1996 Table I', color: '#38bdf8' },
  { label: 'GGA (Becke II)', labelEn: 'GGA (Becke II)', mae: 5.7, source: 'Becke 1993 Table V', color: '#22d3ee' },
  { label: 'Becke 3-param (a₀=0.20)', labelEn: 'Becke 3-param (a₀=0.20)', mae: 2.4, source: 'Becke 1993 Table V', color: '#10b981' },
  { label: 'G2 (ab initio 参照)', labelEn: 'G2 (ab initio ref.)', mae: 1.2, source: 'Becke 1993 Table V', color: '#a78bfa' },
];

export const DFTFunctionalLab: React.FC<DFTFunctionalLabProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  // Panel A: PBE (1996) Eq. (14) Exchange Enhancement Factor F_X(s) = 1 + kappa - kappa / (1 + mu * s^2 / kappa)
  const [kappa, setKappa] = useState<number>(0.804); // PBE exact Lieb-Oxford limit: 0.804
  const [mu, setMu] = useState<number>(0.2195); // PBE linear response exact constant: beta * pi^2 / 3 ≈ 0.21951
  const [probeS, setProbeS] = useState<number>(1.2); // Reduced density gradient s = |∇n| / (2 k_F n)

  // Panel B: Becke (1993) Eq. (1)-(3) Adiabatic Connection & Hybrid Mixing a0
  const [a0, setA0] = useState<number>(0.20); // Becke (1993) Eq. (3) optimal exact-exchange fraction
  const [gapMode, setGapMode] = useState<'lda-pbe' | 'hse-hybrid' | 'exact'>('lda-pbe');

  // Panel C: Basis Set Comparison Lab (GTO vs Plane Wave)
  const [basisMode, setBasisMode] = useState<'gto' | 'pw'>('gto');
  const [gtoTask, setGtoTask] = useState<'hbond' | 'anion' | 'polar'>('hbond');
  const [selectedGto, setSelectedGto] = useState<string>('def2-TZVP');
  const [useCounterpoise, setUseCounterpoise] = useState<boolean>(false);
  const [pwEcut, setPwEcut] = useState<number>(450);
  const [pwKpts, setPwKpts] = useState<number>(6);
  const [pwSystem, setPwSystem] = useState<'si' | 'cu'>('si');

  const gtoBenchmarks = useMemo(() => {
    // Representative quantum-chemistry convergence benchmarks (H2O dimer kcal/mol, F- EA eV, Benzene polarizability a.u.)
    const sets = [
      {
        id: 'STO-3G',
        nBasisRel: 1.0,
        costRel: 1.0,
        hasPol: false,
        hasDiff: false,
        hbondRaw: 9.8,
        bsse: 4.9,
        anionEA: -0.9,
        polar: 38.2,
      },
      {
        id: '6-31G(d)',
        nBasisRel: 2.6,
        costRel: 4.5,
        hasPol: true,
        hasDiff: false,
        hbondRaw: 7.4,
        bsse: 2.3,
        anionEA: 2.05,
        polar: 56.4,
      },
      {
        id: 'def2-SVP',
        nBasisRel: 3.1,
        costRel: 6.5,
        hasPol: true,
        hasDiff: false,
        hbondRaw: 6.7,
        bsse: 1.7,
        anionEA: 2.28,
        polar: 59.1,
      },
      {
        id: 'def2-TZVP',
        nBasisRel: 6.2,
        costRel: 36,
        hasPol: true,
        hasDiff: false,
        hbondRaw: 5.55,
        bsse: 0.55,
        anionEA: 2.86,
        polar: 66.2,
      },
      {
        id: '6-311++G(d,p)',
        nBasisRel: 6.8,
        costRel: 48,
        hasPol: true,
        hasDiff: true,
        hbondRaw: 5.45,
        bsse: 0.48,
        anionEA: 3.36,
        polar: 68.5,
      },
      {
        id: 'aug-cc-pVTZ',
        nBasisRel: 11.4,
        costRel: 195,
        hasPol: true,
        hasDiff: true,
        hbondRaw: 5.08,
        bsse: 0.12,
        anionEA: 3.41,
        polar: 69.8,
      },
      {
        id: 'def2-QZVP',
        nBasisRel: 13.8,
        costRel: 340,
        hasPol: true,
        hasDiff: false,
        hbondRaw: 5.10,
        bsse: 0.10,
        anionEA: 3.22,
        polar: 69.2,
      },
    ];
    const ref =
      gtoTask === 'hbond'
        ? {
            val: 5.02,
            unit: 'kcal/mol',
            label: t(
              '水二量体 結合エネルギー（CBS 参照 = 5.02 kcal/mol）',
              'Water Dimer Binding Energy (CBS Ref. = 5.02 kcal/mol)'
            ),
          }
        : gtoTask === 'anion'
        ? {
            val: 3.40,
            unit: 'eV',
            label: t(
              'F⁻ 電子親和力（実験/CBS 参照 = 3.40 eV · 分散関数必須！）',
              'F⁻ Electron Affinity (Expt./CBS Ref. = 3.40 eV · Diffuse Functions Essential!)'
            ),
          }
        : {
            val: 70.1,
            unit: 'a.u.',
            label: t(
              'ベンゼン静的分極率（CBS 参照 = 70.1 a.u.）',
              'Benzene Static Polarizability (CBS Ref. = 70.1 a.u.)'
            ),
          };
    return { sets, ref };
  }, [gtoTask, t]);

  const pwConvergence = useMemo(() => {
    const ecuts = [200, 280, 350, 420, 500, 600, 700, 800];
    const decay = pwSystem === 'cu' ? 95 : 80;
    const kErr = pwSystem === 'cu' ? 42 / (pwKpts * pwKpts) : 14 / (pwKpts * pwKpts);
    const evalErrMeV = (ec: number) => 220 * Math.exp(-(ec - 180) / decay) + kErr;
    const pts = ecuts.map((ec) => ({ ec, errMeV: evalErrMeV(ec) }));
    const curErrMeV = evalErrMeV(pwEcut);
    const nPwRel = Math.pow(pwEcut / 250, 1.5);
    const costRel = nPwRel * Math.log2(Math.max(2, nPwRel * 8)) * Math.pow(pwKpts / 4, 3);
    return { pts, curErrMeV, nPwRel, costRel };
  }, [pwEcut, pwKpts, pwSystem]);

  const pbePlot = useMemo(() => {
    const sMax = 3.5;
    const nPts = 70;
    const mapX = (s: number) => 40 + (s / sMax) * 390;
    const mapY = (fx: number) => 178 - ((fx - 0.9) / 1.25) * 156; // y in [0.9, 2.15]

    const evalFx = (s: number, k: number, m: number) => 1 + k - k / (1 + (m * s * s) / Math.max(0.05, k));

    const pbePts: string[] = [];
    const customPts: string[] = [];
    const b86Pts: string[] = [];

    for (let i = 0; i <= nPts; i++) {
      const s = (i / nPts) * sMax;
      pbePts.push(`${mapX(s).toFixed(1)},${mapY(evalFx(s, 0.804, 0.21951)).toFixed(1)}`);
      customPts.push(`${mapX(s).toFixed(1)},${mapY(evalFx(s, kappa, mu)).toFixed(1)}`);
      // Becke (1986) empirical parameters cited in PBE (1996) p. 3867: kappa=0.967, mu=0.235
      b86Pts.push(`${mapX(s).toFixed(1)},${mapY(evalFx(s, 0.967, 0.235)).toFixed(1)}`);
    }

    const fxAtProbe = evalFx(probeS, kappa, mu);
    const fxAsymptote = 1 + kappa;
    const violatesLiebOxford = fxAsymptote > 1.805;

    return {
      mapX,
      mapY,
      pbeLine: pbePts.join(' '),
      customLine: customPts.join(' '),
      b86Line: b86Pts.join(' '),
      fxAtProbe,
      fxAsymptote,
      violatesLiebOxford,
    };
  }, [kappa, mu, probeS]);

  // Adiabatic Connection integrand U_xc(lambda) illustration (Becke 1993, Sec. II & III)
  // Exact curve bows smoothly from U_xc(0) = E_x^exact (say -1.00) down to U_xc(1) ≈ -1.42;
  // LSDA overestimates correlation at lambda=0 (too deep at lambda=0 -> overbinding!).
  const adiabaticPlot = useMemo(() => {
    const mapX = (lam: number) => 44 + lam * 380;
    const mapY = (u: number) => 22 + ((-0.8 - u) / 0.8) * 144; // u in [-1.6, -0.8]

    const exactU = (l: number) => -1.0 - 0.44 * (1 - Math.exp(-2.6 * l)) / (1 - Math.exp(-2.6));
    const lsdaU = (l: number) => -1.18 - 0.28 * l; // too negative at lambda=0 -> overbinding!
    const hybridU = (l: number) => (1 - a0) * lsdaU(l) + a0 * (-1.0); // mixes exact exchange at lambda=0

    const exactPts: string[] = [];
    const lsdaPts: string[] = [];
    const hybridPts: string[] = [];
    let exactArea = 0;
    let lsdaArea = 0;
    let hybridArea = 0;
    const N = 50;
    for (let i = 0; i <= N; i++) {
      const l = i / N;
      const ue = exactU(l);
      const ul = lsdaU(l);
      const uh = hybridU(l);
      exactPts.push(`${mapX(l).toFixed(1)},${mapY(ue).toFixed(1)}`);
      lsdaPts.push(`${mapX(l).toFixed(1)},${mapY(ul).toFixed(1)}`);
      hybridPts.push(`${mapX(l).toFixed(1)},${mapY(uh).toFixed(1)}`);
      if (i > 0) {
        const prev = (i - 1) / N;
        exactArea += 0.5 * (exactU(prev) + ue) / N;
        lsdaArea += 0.5 * (lsdaU(prev) + ul) / N;
        hybridArea += 0.5 * (hybridU(prev) + uh) / N;
      }
    }

    // Estimate illustrative G1 atomization MAE as a function of exact-exchange fraction a0
    // Anchored at Becke 1993 Table V: a0=0 (GGA) -> 5.7, a0=0.20 -> 2.4, a0=0.50 (Half-and-Half) -> 6.5
    const estMae = 2.4 + 48 * Math.pow(a0 - 0.2, 2) + (a0 < 0.2 ? 32 * Math.pow(0.2 - a0, 2) : 0);

    return {
      mapX,
      mapY,
      exactLine: exactPts.join(' '),
      lsdaLine: lsdaPts.join(' '),
      hybridLine: hybridPts.join(' '),
      exactArea,
      lsdaArea,
      hybridArea,
      estMae,
    };
  }, [a0]);

  // Burke (2012) Sec. III Semiconductor Fundamental Gap (Si example: Expt ≈ 1.17 eV)
  const gapInfo =
    gapMode === 'lda-pbe'
      ? {
          title: t('標準 LDA / PBE (KS 軌道差のみ)', 'Standard LDA / PBE (KS Orbital Gap Only)'),
          ksGap: 0.61,
          deltaXc: 0.0,
          totalGap: 0.61,
          note: t(
            'Burke (2012, Sec. III)：LDA/GGA は微分不連続性 Δ_xc = 0 のため、バルク半導体の基本ギャップ I−A を約 50% 過小評価します（電子が固体全体に過度に非局在化するため）。',
            'Burke (2012, Sec. III): Because LDA/GGA has zero derivative discontinuity (Δ_xc = 0), it underestimates the fundamental gap I − A of bulk semiconductors by ~50% (due to delocalization error).'
          ),
        }
      : gapMode === 'hse-hybrid'
      ? {
          title: t('一般化 KS ハイブリッド（HSE06：短距離 ~25% HF 混合）', 'Generalized KS Hybrid (HSE06: ~25% Short-Range HF Mixing)'),
          ksGap: 1.14,
          deltaXc: 0.0,
          totalGap: 1.14,
          note: t(
            'Burke (2012, Sec. III)：軌道依存の短距離 HF 交換を混ぜる一般化 KS 理論（HSE）により、中ギャップ半導体の基本ギャップを実験値（Si ≈ 1.17 eV）近傍へ大幅改善します。',
            'Burke (2012, Sec. III): Mixing orbital-dependent short-range HF exchange within generalized KS theory (HSE) brings medium-gap semiconductor gaps close to experiment (Si ≈ 1.17 eV).'
          ),
        }
      : {
          title: t('厳密 DFT（厳密 KS ギャップ ＋ 微分不連続性 Δ_xc）', 'Exact DFT (Exact KS Gap + Derivative Discontinuity Δ_xc)'),
          ksGap: 0.65,
          deltaXc: 0.52,
          totalGap: 1.17,
          note: t(
            'Burke (2012, Sec. III)：仮に厳密な E_xc を使っても、KS の HOMO−LUMO 差自体は基本ギャップ I−A より約 50% 小さく、その差を埋めるのが整数電子数での微分不連続性 Δ_xc です。',
            'Burke (2012, Sec. III): Even with the exact E_xc, the KS HOMO–LUMO gap is ~50% smaller than the fundamental gap I − A; the missing piece is the derivative discontinuity Δ_xc at integer N.'
          ),
        };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Section 1: PBE (1996) Exchange Enhancement Factor F_X(s) */}
      <div className="sim-layout">
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <strong>{t('① PBE (1996) Eq. (14) 交換増強因子 F_X(s) と Lieb-Oxford 上界', '① PBE (1996) Eq. (14) Exchange Enhancement F_X(s) & Lieb–Oxford Bound')}</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn-secondary btn-sm"
                style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                onClick={() => {
                  setKappa(0.804);
                  setMu(0.2195);
                }}
              >
                {t('PBE 厳密値 (κ=0.804)', 'Exact PBE (κ=0.804)')}
              </button>
              <button
                className="btn-secondary btn-sm"
                style={{ padding: '3px 9px', fontSize: '0.73rem' }}
                onClick={() => {
                  setKappa(0.967);
                  setMu(0.235);
                }}
              >
                {t('Becke86 経験値 (κ=0.967)', 'Empirical Becke86 (κ=0.967)')}
              </button>
            </div>
          </div>

          <svg viewBox="0 0 450 202" style={{ width: '100%', height: 'auto', display: 'block', background: '#060c18', borderRadius: 10 }}>
            <line x1="40" y1="20" x2="40" y2="178" stroke="#334155" strokeWidth="1.2" />
            <line x1="40" y1="178" x2="430" y2="178" stroke="#334155" strokeWidth="1.2" />
            {/* LSD flat line F_X = 1.0 */}
            <line x1="40" y1={pbePlot.mapY(1.0)} x2="430" y2={pbePlot.mapY(1.0)} stroke="#64748b" strokeDasharray="4 3" strokeWidth="1.2" />
            <text x="46" y={pbePlot.mapY(1.0) - 4} fill="#94a3b8" fontSize="8.5">LSD / LDA (F_X = 1.0)</text>

            {/* Lieb-Oxford bound 1.804 */}
            <line x1="40" y1={pbePlot.mapY(1.804)} x2="430" y2={pbePlot.mapY(1.804)} stroke="#f43f5e" strokeDasharray="4 3" strokeWidth="1.3" />
            <text x="235" y={pbePlot.mapY(1.804) - 5} fill="#fb7185" fontSize="8.5" fontWeight="bold">
              {t('Lieb-Oxford 上界 (1.804)', 'Lieb–Oxford Bound (1.804)')}
            </text>

            {/* Becke86 reference */}
            <polyline fill="none" stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.7" points={pbePlot.b86Line} />
            {/* PBE exact reference */}
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.0" opacity="0.55" points={pbePlot.pbeLine} />
            {/* User custom curve */}
            <polyline
              fill="none"
              stroke={pbePlot.violatesLiebOxford ? '#f43f5e' : '#34d399'}
              strokeWidth="2.5"
              points={pbePlot.customLine}
            />
            {/* Probe point */}
            <circle
              cx={pbePlot.mapX(probeS)}
              cy={pbePlot.mapY(pbePlot.fxAtProbe)}
              r={4.8}
              fill={pbePlot.violatesLiebOxford ? '#f43f5e' : '#34d399'}
              stroke="#fff"
              strokeWidth="1.5"
            />
            <text x="8" y={pbePlot.mapY(1.0) + 3} fill="#94a3b8" fontSize="8.5">1.0</text>
            <text x="8" y={pbePlot.mapY(1.4) + 3} fill="#94a3b8" fontSize="8.5">1.4</text>
            <text x="8" y={pbePlot.mapY(1.8) + 3} fill="#94a3b8" fontSize="8.5">1.8</text>
            <text x="150" y="195" fill="#94a3b8" fontSize="9">
              {t('無次元密度勾配 s = |∇n| / (2k_F n)', 'Reduced density gradient s = |∇n| / (2k_F n)')}
            </text>
          </svg>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.72rem', color: '#cbd5e1', marginTop: 8 }}>
            <span style={{ color: '#34d399', fontWeight: 700 }}>
              {t(`― 現在設定 (κ=${kappa.toFixed(3)}, μ=${mu.toFixed(4)})`, `― Current (κ=${kappa.toFixed(3)}, μ=${mu.toFixed(4)})`)}
            </span>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>{t('― PBE 原著 (1996)', '― Original PBE (1996)')}</span>
            <span style={{ color: '#fbbf24' }}>{t('-- Becke86 経験値', '-- Empirical Becke86')}</span>
          </div>
        </div>

        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">F_X(s={probeS.toFixed(1)})</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {pbePlot.fxAtProbe.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('s→∞ 極限 (1+κ)', 's→∞ Limit (1+κ)')}</div>
              <div
                className="metric-box-val"
                style={{ color: pbePlot.violatesLiebOxford ? 'var(--rose)' : 'var(--emerald)' }}
              >
                {pbePlot.fxAsymptote.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('Lieb-Oxford 判定', 'Lieb–Oxford Check')}</div>
              <div
                className="metric-box-val"
                style={{ fontSize: '0.82rem', color: pbePlot.violatesLiebOxford ? 'var(--rose)' : 'var(--emerald)' }}
              >
                {pbePlot.violatesLiebOxford ? t('上界超過！', 'Violated!') : t('厳密満足 ✓', 'Satisfied ✓')}
              </div>
            </div>
          </div>

          {pbePlot.violatesLiebOxford ? (
            <div className="callout callout-rose" style={{ margin: 0, fontSize: '0.78rem', display: 'flex', gap: 6, alignItems: 'center' }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>
                <strong>{t('Lieb-Oxford 不等式違反 (1+κ > 1.804)：', 'Lieb–Oxford Bound Violated (1+κ > 1.804): ')}</strong>
                {t(
                  ' PBE (1996, Eq. 13–14) はすべての電子密度で厳密不等式を保証するため κ ≤ 0.804 を導きました。',
                  'PBE (1996, Eqs. 13–14) derived κ ≤ 0.804 to guarantee the exact inequality for all electron densities.'
                )}
              </span>
            </div>
          ) : (
            <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.78rem', display: 'flex', gap: 6, alignItems: 'center' }}>
              <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
              <span>
                {t(
                  '実在系の典型範囲 (0 ≤ s ≤ 3) で密度不均一性を適切に増強しつつ、厳密な Lieb-Oxford 上界を満たしています。',
                  'Enhances exchange across physically relevant gradients (0 ≤ s ≤ 3) while strictly respecting the Lieb–Oxford upper bound.'
                )}
              </span>
            </div>
          )}

          <div className="control-group">
            <div className="control-label">
              <span>{t('パラメータ κ（PBE 厳密値 = 0.804）', 'Parameter κ (Exact PBE = 0.804)')}</span>
              <span className="control-value">{kappa.toFixed(3)}</span>
            </div>
            <input type="range" min={0.3} max={1.15} step={0.005} value={kappa} onChange={(e) => setKappa(parseFloat(e.target.value))} />
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>{t('注目する無次元勾配 s（0=一様ガス, 1〜3=結合・分子表面）', 'Probe Reduced Gradient s (0 = Uniform Gas, 1–3 = Bonds / Surfaces)')}</span>
              <span className="control-value">s = {probeS.toFixed(1)}</span>
            </div>
            <input type="range" min={0.0} max={3.5} step={0.1} value={probeS} onChange={(e) => setProbeS(parseFloat(e.target.value))} />
          </div>

          {level !== 'beginner' && (
            <div className="control-group">
              <div className="control-label">
                <span>{t('勾配係数 μ（PBE 非経験値 βπ²/3 ≈ 0.2195）', 'Gradient Coefficient μ (PBE Non-Empirical βπ²/3 ≈ 0.2195)')}</span>
                <span className="control-value">{mu.toFixed(4)}</span>
              </div>
              <input type="range" min={0.08} max={0.38} step={0.005} value={mu} onChange={(e) => setMu(parseFloat(e.target.value))} />
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Becke (1993) Adiabatic Connection + Real Primary Benchmark Bars */}
      <div className="sim-layout">
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <strong>{t('② Becke (1993) 断熱接続 E_xc = ∫₀¹ U_xc^λ dλ と厳密交換混合比 a₀', '② Becke (1993) Adiabatic Connection E_xc = ∫₀¹ U_xc^λ dλ & Exact-Exchange Mixing a₀')}</strong>
            <button
              className="btn-secondary btn-sm"
              style={{ padding: '3px 9px', fontSize: '0.73rem' }}
              onClick={() => setA0(0.20)}
            >
              <Sparkles size={12} /> {t('Becke 最適値 (a₀=0.20)', 'Becke Optimal (a₀=0.20)')}
            </button>
          </div>

          <svg viewBox="0 0 450 192" style={{ width: '100%', height: 'auto', display: 'block', background: '#060c18', borderRadius: 10 }}>
            <line x1="44" y1="18" x2="44" y2="168" stroke="#334155" strokeWidth="1.2" />
            <line x1="44" y1="168" x2="424" y2="168" stroke="#334155" strokeWidth="1.2" />
            {/* Exact adiabatic curve */}
            <polyline fill="none" stroke="#a78bfa" strokeWidth="2.4" points={adiabaticPlot.exactLine} />
            {/* LSDA curve (too deep at lambda=0!) */}
            <polyline fill="none" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="4 3" points={adiabaticPlot.lsdaLine} />
            {/* Hybrid curve */}
            <polyline fill="none" stroke="#34d399" strokeWidth="2.4" points={adiabaticPlot.hybridLine} />
            <text x="48" y="34" fill="#c4b5fd" fontSize="8.5">
              {t('λ = 0：厳密 HF 交換 E_x^exact（LSDA はここで深すぎ → 過結合）', 'λ = 0: Exact HF exchange E_x^exact (LSDA is too deep here → overbinding)')}
            </text>
            <text x="295" y="160" fill="#94a3b8" fontSize="8.5">
              {t('λ = 1：実在の相互作用系', 'λ = 1: Physical interacting system')}
            </text>
            <text x="152" y="185" fill="#94a3b8" fontSize="9">
              {t('電子間結合強度パラメータ λ ∈ [0, 1]', 'Coupling-strength parameter λ ∈ [0, 1]')}
            </text>
          </svg>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.72rem', color: '#cbd5e1', marginTop: 8 }}>
            <span style={{ color: '#a78bfa', fontWeight: 700 }}>{t('― 厳密断熱接続曲線 U_xc^λ', '― Exact Adiabatic Curve U_xc^λ')}</span>
            <span style={{ color: '#fb7185' }}>{t('-- LSDA（λ=0 の誤差大）', '-- LSDA (Large λ=0 Error)')}</span>
            <span style={{ color: '#34d399', fontWeight: 700 }}>
              {t(`― ハイブリッド (a₀ = ${(a0 * 100).toFixed(0)}% HF 交換)`, `― Hybrid (a₀ = ${(a0 * 100).toFixed(0)}% HF Exchange)`)}
            </span>
          </div>
        </div>

        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="control-group">
            <div className="control-label">
              <span>{t('厳密交換（HF）混合率 a₀（Becke 1993 最適値 = 20%）', 'Exact-Exchange (HF) Mixing a₀ (Becke 1993 Optimal = 20%)')}</span>
              <span className="control-value">{(a0 * 100).toFixed(0)}%</span>
            </div>
            <input type="range" min={0.0} max={0.6} step={0.02} value={a0} onChange={(e) => setA0(parseFloat(e.target.value))} />
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t('推定 G1 原子化エネルギー MAE ≈ ', 'Estimated G1 atomization energy MAE ≈ ')}
              <strong className="mono">{adiabaticPlot.estMae.toFixed(1)} kcal/mol</strong>
              {t('（0%=GGA 5.7 / 20%=Becke Eq.(2) 2.4 / 50%=Half&Half 6.5）', ' (0% = GGA 5.7 / 20% = Becke Eq.(2) 2.4 / 50% = Half&Half 6.5)')}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <strong style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Layers size={14} /> {t('原著論文ベンチマーク：分子原子化エネルギー MAE (kcal/mol)', 'Primary-Source Benchmarks: Molecular Atomization MAE (kcal/mol)')}
            </strong>
            {BENCHMARK_BARS.map((bar) => (
              <div key={bar.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.73rem' }}>
                <span style={{ width: 152, flexShrink: 0, fontWeight: 600 }}>{isEn ? bar.labelEn : bar.label}</span>
                <div style={{ flex: 1, height: 10, borderRadius: 99, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min(100, (bar.mae / 72) * 100)}%`,
                      height: '100%',
                      background: bar.color,
                      borderRadius: 99,
                    }}
                  />
                </div>
                <span className="mono" style={{ width: 52, textAlign: 'right', fontWeight: 700 }}>
                  {bar.mae.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 3: Burke (2012) Sec. III Fundamental Gap I-A vs KS Gap */}
      {level !== 'beginner' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <strong style={{ fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sliders size={15} /> {t('③ Burke (2012, Sec. III) 半導体の基本ギャップ I − A と微分不連続性 Δ_xc（Si 例：実験値 1.17 eV）', '③ Burke (2012, Sec. III) Semiconductor Fundamental Gap I − A & Δ_xc (Si Expt. = 1.17 eV)')}
            </strong>
            <div className="preset-row">
              {(
                [
                  ['lda-pbe', 'LDA / PBE'],
                  ['hse-hybrid', t('HSE06 (一般化 KS)', 'HSE06 (Generalized KS)')],
                  ['exact', t('厳密 DFT (KS + Δ_xc)', 'Exact DFT (KS + Δ_xc)')],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  className={`btn-secondary btn-sm ${gapMode === id ? 'active-pill' : ''}`}
                  onClick={() => setGapMode(id)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 14, alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>{gapInfo.title}</div>
              <div style={{ display: 'flex', height: 22, borderRadius: 8, overflow: 'hidden', background: 'var(--bg-elevated)' }}>
                <div
                  style={{
                    width: `${(gapInfo.ksGap / 1.3) * 100}%`,
                    background: '#38bdf8',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {t('KS 差', 'KS Gap')} {gapInfo.ksGap.toFixed(2)} eV
                </div>
                {gapInfo.deltaXc > 0 && (
                  <div
                    style={{
                      width: `${(gapInfo.deltaXc / 1.3) * 100}%`,
                      background: '#a78bfa',
                      color: '#fff',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    + Δ_xc {gapInfo.deltaXc.toFixed(2)} eV
                  </div>
                )}
              </div>
              <div className="mono text-muted" style={{ fontSize: '0.74rem', marginTop: 6 }}>
                {t('予測ギャップ = ', 'Predicted Gap = ')}<strong>{gapInfo.totalGap.toFixed(2)} eV</strong>
                {t('（実験値 Si = 1.17 eV）', ' (Expt. Si = 1.17 eV)')}
              </div>
            </div>
            <div className="callout" style={{ margin: 0, fontSize: '0.8rem' }}>
              {gapInfo.note}
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Interactive Basis Set Comparison Lab (GTO + BSSE vs Plane Wave E_cut) */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <strong style={{ fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Layers size={16} className="text-accent" /> {t('④ 基底関数 比較ラボ（ガウス基底 GTO・BSSE ＆ 平面波 E_cut / k 点収束）', '④ Basis Set Comparison Lab (Gaussian GTOs / BSSE & Plane-Wave E_cut / k-Point Convergence)')}
          </strong>
          <div className="preset-row">
            <button
              type="button"
              className={`btn-secondary btn-sm ${basisMode === 'gto' ? 'active-pill' : ''}`}
              onClick={() => setBasisMode('gto')}
            >
              {t('分子系：ガウス基底 (GTO) 比較', 'Molecules: Gaussian (GTO) Basis Sets')}
            </button>
            <button
              type="button"
              className={`btn-secondary btn-sm ${basisMode === 'pw' ? 'active-pill' : ''}`}
              onClick={() => setBasisMode('pw')}
            >
              {t('周期系：平面波 (PW) E_cut・k 点収束', 'Periodic Solids: Plane-Wave E_cut & k-Points')}
            </button>
          </div>
        </div>

        {basisMode === 'gto' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div className="preset-row">
                {(
                  [
                    ['hbond', t('水二量体（水素結合 ＆ BSSE）', 'Water Dimer (H-Bond & BSSE)')],
                    ['anion', t('F⁻ 電子親和力（分散関数 +/aug）', 'F⁻ Electron Affinity (Diffuse +/aug)')],
                    ['polar', t('ベンゼン分極率（分極＋分散）', 'Benzene Polarizability (Pol. + Diff.)')],
                  ] as const
                ).map(([tid, tlbl]) => (
                  <button
                    key={tid}
                    type="button"
                    className={`btn-secondary btn-sm ${gtoTask === tid ? 'active-pill' : ''}`}
                    style={{ fontSize: '0.76rem' }}
                    onClick={() => setGtoTask(tid)}
                  >
                    {tlbl}
                  </button>
                ))}
              </div>
              {gtoTask === 'hbond' && (
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    padding: '5px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={useCounterpoise}
                    onChange={(e) => setUseCounterpoise(e.target.checked)}
                  />
                  <span>
                    {isEn ? (
                      <>Enable <strong>Counterpoise (BSSE) Correction</strong></>
                    ) : (
                      <><strong>Counterpoise (BSSE) 補正</strong>を ON</>
                    )}
                  </span>
                </label>
              )}
            </div>

            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t('比較対象：', 'Target Benchmark: ')}<strong>{gtoBenchmarks.ref.label}</strong>
              {t('（バーをクリックして詳細と計算コスト比を確認）', ' (Click a bar to inspect details & relative cost)')}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {gtoBenchmarks.sets.map((bs) => {
                const rawVal =
                  gtoTask === 'hbond'
                    ? useCounterpoise
                      ? bs.hbondRaw - bs.bsse
                      : bs.hbondRaw
                    : gtoTask === 'anion'
                    ? bs.anionEA
                    : bs.polar;
                const err = Math.abs(rawVal - gtoBenchmarks.ref.val);
                const maxScale = gtoTask === 'hbond' ? 11 : gtoTask === 'anion' ? 4.0 : 75;
                const barPct = Math.max(4, Math.min(100, (Math.max(0, rawVal) / maxScale) * 100));
                const refPct = (gtoBenchmarks.ref.val / maxScale) * 100;
                const isSel = selectedGto === bs.id;
                const good = err / gtoBenchmarks.ref.val < 0.06;

                return (
                  <button
                    key={bs.id}
                    type="button"
                    onClick={() => setSelectedGto(bs.id)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '126px 1fr 145px',
                      gap: 10,
                      alignItems: 'center',
                      padding: '6px 9px',
                      borderRadius: 8,
                      border: isSel ? '1.5px solid var(--accent)' : '1px solid var(--border-color)',
                      background: isSel ? 'var(--bg-card)' : 'var(--bg-subtle)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: 'inherit',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <strong className="mono" style={{ fontSize: '0.78rem' }}>{bs.id}</strong>
                      <span className="text-muted" style={{ fontSize: '0.66rem' }}>
                        {bs.hasPol ? t('分極○', 'Pol ✓') : t('分極×', 'Pol ×')} / {bs.hasDiff ? t('分散○', 'Diff ✓') : t('分散×', 'Diff ×')}
                      </span>
                    </div>
                    <div style={{ position: 'relative', height: 18, background: 'rgba(148,163,184,0.16)', borderRadius: 5 }}>
                      <div
                        style={{
                          width: `${barPct}%`,
                          height: '100%',
                          borderRadius: 5,
                          background: good ? '#10b981' : err / gtoBenchmarks.ref.val < 0.2 ? '#f59e0b' : '#f43f5e',
                          transition: 'width 0.25s ease',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          left: `${refPct}%`,
                          top: -2,
                          bottom: -2,
                          width: 2,
                          background: '#0ea5e9',
                        }}
                        title={t(`参照値 ${gtoBenchmarks.ref.val}`, `Reference ${gtoBenchmarks.ref.val}`)}
                      />
                    </div>
                    <div className="mono" style={{ fontSize: '0.73rem', textAlign: 'right' }}>
                      <strong>{rawVal.toFixed(2)}</strong> {gtoBenchmarks.ref.unit}
                      <span className="text-muted" style={{ display: 'block', fontSize: '0.66rem' }}>
                        {t(`コスト ~${bs.costRel}×`, `Cost ~${bs.costRel}×`)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.8rem' }}>
              <strong>{t('観察ポイント：', 'Key Takeaway: ')}</strong>
              {gtoTask === 'hbond' &&
                t(
                  '小さな基底（STO-3G / 6-31G(d)）では BSSE により水二量体の結合エネルギーが 5.0 → 7.4〜9.8 kcal/mol へ大幅に過大評価されます。Counterpoise 補正を ON にするか、def2-TZVP / aug-cc-pVTZ へ上げることで正確な値へ収束します。',
                  'Small basis sets (STO-3G / 6-31G(d)) severely overestimate the water dimer binding energy (5.0 → 7.4–9.8 kcal/mol) due to BSSE. Turn on Counterpoise correction or upgrade to def2-TZVP / aug-cc-pVTZ to converge accurately.'
                )}
              {gtoTask === 'anion' &&
                t(
                  '陰イオン F⁻ の余剰電子は空間に大きく広がるため、分散関数（+, aug-）が無いと def2-TZVP でも誤差が大きく、STO-3G では負値（束縛不能）に破綻します！6-311++G(d,p) や aug-cc-pVTZ の劇的な改善に注目してください。',
                  'The extra electron in F⁻ is spatially extended; without diffuse functions (+, aug-), even def2-TZVP has large error and STO-3G fails qualitatively (negative EA, unbound)! Notice the dramatic jump with 6-311++G(d,p) and aug-cc-pVTZ.'
                )}
              {gtoTask === 'polar' &&
                t(
                  '外部電場による電子雲の歪み（分極率）を再現するには分極関数と分散関数の両方が不可欠で、STO-3G では真値の約半分しか出ません。',
                  'Capturing field-induced electron-cloud distortion (polarizability) requires both polarization and diffuse functions; STO-3G recovers barely half the true value.'
                )}
            </div>
          </>
        )}

        {basisMode === 'pw' && (
          <div className="lab-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="preset-row">
                <button
                  type="button"
                  className={`btn-secondary btn-sm ${pwSystem === 'si' ? 'active-pill' : ''}`}
                  onClick={() => setPwSystem('si')}
                >
                  {t('Si 結晶（半導体）', 'Si Crystal (Semiconductor)')}
                </button>
                <button
                  type="button"
                  className={`btn-secondary btn-sm ${pwSystem === 'cu' ? 'active-pill' : ''}`}
                  onClick={() => setPwSystem('cu')}
                >
                  {t('Cu 結晶（金属：密な k 点必要）', 'Cu Crystal (Metal: Dense k-Mesh Needed)')}
                </button>
              </div>
              <div className="control-group">
                <label className="control-label">
                  <span>{t('平面波カットオフエネルギー E_cut', 'Plane-Wave Cutoff Energy E_cut')}</span>
                  <span className="mono">{pwEcut} eV</span>
                </label>
                <input
                  type="range"
                  min={200}
                  max={800}
                  step={20}
                  value={pwEcut}
                  onChange={(e) => setPwEcut(Number(e.target.value))}
                />
              </div>
              <div className="control-group">
                <label className="control-label">
                  <span>{t('k 点メッシュ（k×k×k Monkhorst-Pack）', 'k-Point Mesh (k×k×k Monkhorst–Pack)')}</span>
                  <span className="mono">{pwKpts}×{pwKpts}×{pwKpts}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  value={pwKpts}
                  onChange={(e) => setPwKpts(Number(e.target.value))}
                />
              </div>
              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-label">{t('収束誤差 ΔE', 'Convergence Error ΔE')}</div>
                  <div
                    className="metric-value mono"
                    style={{ color: pwConvergence.curErrMeV < 2 ? 'var(--emerald)' : pwConvergence.curErrMeV < 10 ? 'var(--amber)' : 'var(--rose)' }}
                  >
                    {pwConvergence.curErrMeV.toFixed(1)} meV/at
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">{t('平面波数比 / 計算時間比', 'Rel. #PW / Rel. Runtime')}</div>
                  <div className="metric-value mono" style={{ fontSize: '0.86rem' }}>
                    {pwConvergence.nPwRel.toFixed(1)}× / {pwConvergence.costRel.toFixed(1)}×
                  </div>
                </div>
              </div>
            </div>

            <div>
              <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: 6 }}>
                {t('全エネルギー収束曲線 ΔE vs E_cut（目標：< 1–2 meV/atom）', 'Total-Energy Convergence ΔE vs E_cut (Target: < 1–2 meV/atom)')}
              </strong>
              <svg viewBox="0 0 420 170" style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--bg-subtle)', borderRadius: 10 }}>
                {[0.5, 1, 5, 20, 100].map((ev) => {
                  const y = 14 + ((Math.log10(250) - Math.log10(ev)) / (Math.log10(250) - Math.log10(0.3))) * 126;
                  return (
                    <g key={ev}>
                      <line x1={44} y1={y} x2={404} y2={y} stroke="rgba(148,163,184,0.28)" strokeDasharray={ev === 1 ? '4 2' : undefined} />
                      <text x={40} y={y + 3} fontSize={8.5} fill="#64748b" textAnchor="end">{ev}</text>
                    </g>
                  );
                })}
                <path
                  d={pwConvergence.pts
                    .map((p, i) => {
                      const x = 44 + ((p.ec - 200) / 600) * 360;
                      const y =
                        14 +
                        ((Math.log10(250) - Math.log10(Math.max(0.3, Math.min(250, p.errMeV)))) /
                          (Math.log10(250) - Math.log10(0.3))) *
                          126;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth={2.4}
                />
                <circle
                  cx={44 + ((pwEcut - 200) / 600) * 360}
                  cy={
                    14 +
                    ((Math.log10(250) - Math.log10(Math.max(0.3, Math.min(250, pwConvergence.curErrMeV)))) /
                      (Math.log10(250) - Math.log10(0.3))) *
                      126
                  }
                  r={5.5}
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth={1.6}
                />
                <text x={224} y={160} fontSize={9.5} fill="#64748b" textAnchor="middle">
                  {t(
                    '平面波カットオフ E_cut (200 → 800 eV) · 縦軸 ΔE (meV/atom, 対数)',
                    'Plane-wave cutoff E_cut (200 → 800 eV) · y-axis ΔE (meV/atom, log scale)'
                  )}
                </text>
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
