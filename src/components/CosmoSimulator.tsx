import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Sparkles, Info, ArrowRight } from 'lucide-react';
import {
  COSMO_MOLECULES,
  SIGMA_GRID,
  CosmoModelType,
  analyzeCosmoPair,
} from '../simulators/cosmoEngine';
import { DifficultyLevel } from '../types';
import { Cosmo3DViewer } from './Cosmo3DViewer';
import { useLanguage } from '../i18n/LanguageContext';

const COSMO_MOL_EN: Record<string, { name: string; category: string; description: string }> = {
  water: {
    name: 'Water',
    category: 'Protic strongly polar',
    description:
      'A quintessential polar solvent with symmetric strong H-bond donor (H side: σ < 0) and acceptor (O side: σ > 0) regions.',
  },
  ethanol: {
    name: 'Ethanol',
    category: 'Amphiphilic & protic',
    description:
      'Combines a central nonpolar ethyl group with terminal -OH H-bonding regions, making it miscible with both water and organic solvents.',
  },
  acetone: {
    name: 'Acetone',
    category: 'Aprotic polar (acceptor)',
    description:
      'Characterized by a distinct H-bond acceptor peak from the carbonyl oxygen (σ > 0) without a strong H-bond donor.',
  },
  chloroform: {
    name: 'Chloroform',
    category: 'Weakly polar (donor)',
    description:
      'The H atom polarized by three Cl atoms acts as an H-bond donor (σ < 0), strongly attracting acceptor solvents such as acetone.',
  },
  hexane: {
    name: 'n-Hexane',
    category: 'Nonpolar hydrocarbon',
    description:
      'All surface charge density concentrates near σ ≈ 0. Large electrostatic and H-bonding mismatch with water leads to phase separation.',
  },
  benzene: {
    name: 'Benzene',
    category: 'Aromatic (quadrupolar)',
    description:
      'Exhibits a mild bimodal σ-profile from π-electron clouds above/below the ring (σ ≈ +0.006) and peripheral H atoms (σ ≈ −0.006).',
  },
  dmso: {
    name: 'DMSO',
    category: 'Aprotic strongly polar',
    description:
      'The S=O oxygen is a very strong H-bond acceptor (σ ≈ +0.018), making it a high-polarity solvent for diverse organic and inorganic solutes.',
  },
};

interface CosmoSimulatorProps {
  level: DifficultyLevel;
  onRelayToFEM?: (materialId: string) => void;
}

export const CosmoSimulator: React.FC<CosmoSimulatorProps> = ({ level, onRelayToFEM }) => {
  const { isEn, t } = useLanguage();
  const [soluteId, setSoluteId] = useState<string>('ethanol');
  const [solventId, setSolventId] = useState<string>('water');
  const [tempK, setTempK] = useState<number>(298.15);
  const [model, setModel] = useState<CosmoModelType>('cosmo-rs');
  // Advanced parameters
  const [sigmaHB, setSigmaHB] = useState<number>(0.0084);
  const [cHBScale, setCHBScale] = useState<number>(1.0);
  const [alphaScale, setAlphaScale] = useState<number>(1.0);
  const [includeComb, setIncludeComb] = useState<boolean>(true);

  const solute = useMemo(
    () => COSMO_MOLECULES.find((m) => m.id === soluteId) ?? COSMO_MOLECULES[0],
    [soluteId]
  );
  const solvent = useMemo(
    () => COSMO_MOLECULES.find((m) => m.id === solventId) ?? COSMO_MOLECULES[1],
    [solventId]
  );

  const result = useMemo(
    () =>
      analyzeCosmoPair(solute, solvent, tempK, model, {
        sigmaHB,
        cHBScale,
        alphaScale,
        includeCombinatorial: includeComb,
      }),
    [solute, solvent, tempK, model, sigmaHB, cHBScale, alphaScale, includeComb]
  );

  const handleSwap = () => {
    setSoluteId(solventId);
    setSolventId(soluteId);
  };

  const applyPair = (s1: string, s2: string) => {
    setSoluteId(s1);
    setSolventId(s2);
  };

  // SVG chart helper: sigma-profile
  const sigmaProfileChart = useMemo(() => {
    const W = 520;
    const H = 200;
    const padL = 42;
    const padR = 14;
    const padT = 18;
    const padB = 34;

    const maxP = Math.max(
      12,
      ...result.soluteProfile,
      ...result.solventProfile
    );
    const mapX = (s: number) =>
      padL + ((s + 0.025) / 0.05) * (W - padL - padR);
    const mapY = (v: number) =>
      padT + ((maxP - v) / maxP) * (H - padT - padB);

    const toLine = (arr: number[]) =>
      arr
        .map((v, i) => `${i === 0 ? 'M' : 'L'}${mapX(SIGMA_GRID[i]).toFixed(1)},${mapY(v).toFixed(1)}`)
        .join(' ');
    const toArea = (arr: number[]) =>
      `${toLine(arr)} L${mapX(0.025).toFixed(1)},${(H - padB).toFixed(1)} L${mapX(-0.025).toFixed(1)},${(H - padB).toFixed(1)} Z`;

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      xHBDon: mapX(-0.0084),
      xHBAcc: mapX(0.0084),
      xZero: mapX(0),
      soluteLine: toLine(result.soluteProfile),
      soluteArea: toArea(result.soluteProfile),
      solventLine: toLine(result.solventProfile),
      solventArea: toArea(result.solventProfile),
    };
  }, [result]);

  // SVG chart helper: sigma-potential mu_S(sigma)
  const muChart = useMemo(() => {
    const W = 520;
    const H = 185;
    const padL = 46;
    const padR = 14;
    const padT = 16;
    const padB = 34;

    const allVals = [...result.solventMu, ...result.soluteMu];
    const minV = Math.min(-0.6, ...allVals);
    const maxV = Math.max(1.0, ...allVals);

    const mapX = (s: number) =>
      padL + ((s + 0.025) / 0.05) * (W - padL - padR);
    const mapY = (v: number) =>
      padT + ((maxV - v) / (maxV - minV)) * (H - padT - padB);

    const toLine = (arr: number[]) =>
      arr
        .map((v, i) => `${i === 0 ? 'M' : 'L'}${mapX(SIGMA_GRID[i]).toFixed(1)},${mapY(v).toFixed(1)}`)
        .join(' ');

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      minV,
      maxV,
      yZero: mapY(0),
      xZero: mapX(0),
      solventMuLine: toLine(result.solventMu),
      soluteMuLine: toLine(result.soluteMu),
    };
  }, [result]);

  // SVG chart helper: Binary G^E / RT & ln gamma
  const binaryChart = useMemo(() => {
    const W = 440;
    const H = 165;
    const padL = 42;
    const padR = 14;
    const padT = 14;
    const padB = 28;
    const pts = result.binaryCurve;

    const vals = pts.flatMap((p) => [p.geOverRT, p.lnGamma1, p.lnGamma2]);
    let minV = Math.min(-0.2, ...vals);
    let maxV = Math.max(0.5, ...vals);
    if (maxV - minV < 0.6) {
      minV -= 0.3;
      maxV += 0.3;
    }

    const mapX = (x: number) => padL + x * (W - padL - padR);
    const mapY = (v: number) =>
      padT + ((maxV - v) / (maxV - minV)) * (H - padT - padB);

    const toPath = (fn: (p: (typeof pts)[number]) => number) =>
      pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.x1).toFixed(1)},${mapY(fn(p)).toFixed(1)}`)
        .join(' ');

    return {
      W,
      H,
      padL,
      padR,
      padB,
      minV,
      maxV,
      yZero: mapY(0),
      gePath: toPath((p) => p.geOverRT),
      g1Path: toPath((p) => p.lnGamma1),
      g2Path: toPath((p) => p.lnGamma2),
    };
  }, [result]);

  const toneBadge =
    result.miscibilityTone === 'good'
      ? 'badge-beginner'
      : result.miscibilityTone === 'neutral'
      ? 'badge-amber'
      : 'badge-rose';

  const getMolName = (m: (typeof COSMO_MOLECULES)[number]) =>
    isEn ? COSMO_MOL_EN[m.id]?.name ?? m.name : m.name;
  const getMolCategory = (m: (typeof COSMO_MOLECULES)[number]) =>
    isEn ? COSMO_MOL_EN[m.id]?.category ?? m.category : m.category;
  const getMolDescription = (m: (typeof COSMO_MOLECULES)[number]) =>
    isEn ? COSMO_MOL_EN[m.id]?.description ?? m.description : m.description;

  const soluteName = getMolName(solute);
  const solventName = getMolName(solvent);

  const miscibilityLabelText = !isEn
    ? result.miscibilityLabel
    : solute.id === solvent.id
    ? 'Identical species (ideal mixture: γ∞ = 1.00)'
    : result.lnGammaInf < -0.1
    ? 'Negative deviation: strong unlike-molecule attraction (highly miscible)'
    : result.lnGammaInf < 1.9
    ? 'Good miscibility (readily mixes)'
    : result.lnGammaInf < 3.4
    ? 'Moderate positive deviation (partial solubility, T-dependent)'
    : 'Strong positive deviation: large electrostatic/HB mismatch (poorly soluble / phase-separating)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Famous chemical pair presets */}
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
              {t('代表的な相溶性実験プリセット', 'Classic Miscibility Experiment Presets')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                '水と油の分離や、クロロホルム＋アセトンの「負の偏差（水素結合による強い親和性）」を体感できます',
                'Explore oil–water phase separation and the negative deviation (strong H-bonding affinity) of chloroform + acetone'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button
              className="btn-secondary btn-sm"
              onClick={() => applyPair('hexane', 'water')}
            >
              {t('ヘキサン in 水（極端な相分離）', 'Hexane in Water (Extreme Phase Separation)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => applyPair('ethanol', 'water')}
            >
              {t('エタノール in 水（両親媒性・可溶）', 'Ethanol in Water (Amphiphilic / Miscible)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => applyPair('chloroform', 'acetone')}
            >
              {t('クロロホルム in アセトン（負の偏差！）', 'Chloroform in Acetone (Negative Deviation!)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => applyPair('benzene', 'hexane')}
            >
              {t('ベンゼン in ヘキサン（非極性同士）', 'Benzene in Hexane (Nonpolar Pair)')}
            </button>
          </div>
        </div>
      </div>

      {/* Controls + Key Result Banner */}
      <div className="sim-layout">
        {/* Left: Controls & Metrics */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10, alignItems: 'end' }}>
            <div className="control-group">
              <label className="control-label">
                {t('溶質（成分 1：溶かす分子）', 'Solute (Component 1: dissolved molecule)')}
              </label>
              <select
                className="sim-select"
                value={soluteId}
                onChange={(e) => setSoluteId(e.target.value)}
              >
                {COSMO_MOLECULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {getMolName(m)} ({m.formula})
                  </option>
                ))}
              </select>
            </div>

            <button
              className="btn-secondary btn-sm"
              style={{ height: 38 }}
              onClick={handleSwap}
              title={t('溶質と溶媒を入れ替え', 'Swap solute and solvent')}
            >
              <ArrowLeftRight size={15} />
            </button>

            <div className="control-group">
              <label className="control-label">
                {t('溶媒（成分 2：周りの海）', 'Solvent (Component 2: surrounding medium)')}
              </label>
              <select
                className="sim-select"
                value={solventId}
                onChange={(e) => setSolventId(e.target.value)}
              >
                {COSMO_MOLECULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {getMolName(m)} ({m.formula})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Molecule character notes */}
          <div className="grid-2" style={{ gap: 10 }}>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                borderLeft: `3px solid ${solute.color}`,
                fontSize: '0.8rem',
              }}
            >
              <div style={{ fontWeight: 700 }}>
                {t('溶質:', 'Solute:')} {soluteName} <span className="text-muted">({getMolCategory(solute)})</span>
              </div>
              <div className="text-secondary" style={{ marginTop: 3 }}>
                {getMolDescription(solute)}
              </div>
            </div>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                borderLeft: `3px solid ${solvent.color}`,
                fontSize: '0.8rem',
              }}
            >
              <div style={{ fontWeight: 700 }}>
                {t('溶媒:', 'Solvent:')} {solventName} <span className="text-muted">({getMolCategory(solvent)})</span>
              </div>
              <div className="text-secondary" style={{ marginTop: 3 }}>
                {getMolDescription(solvent)}
              </div>
            </div>
          </div>

          {/* Temperature & Model selector (Intermediate & Advanced) */}
          {level !== 'beginner' && (
            <div className="grid-2" style={{ gap: 14, alignItems: 'center' }}>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('温度 T', 'Temperature T')}</span>
                  <span className="control-value">
                    {tempK.toFixed(1)} K ({(tempK - 273.15).toFixed(1)} °C)
                  </span>
                </div>
                <input
                  type="range"
                  min={260}
                  max={420}
                  step={2}
                  value={tempK}
                  onChange={(e) => setTempK(parseFloat(e.target.value))}
                />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('統計熱力学モデル（教育用簡易版）', 'Statistical Thermodynamics Model (Educational)')}</span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={`btn-secondary btn-sm ${model === 'cosmo-rs' ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setModel('cosmo-rs')}
                  >
                    {t('COSMO-RS 形式', 'COSMO-RS Style')}
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${model === 'cosmo-sac' ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setModel('cosmo-sac')}
                  >
                    {t('COSMO-SAC 形式', 'COSMO-SAC Style')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Advanced Interaction Parameter Controls */}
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
                {t(
                  '発展設定：水素結合・静電ミスマッチ・組合せ項感度',
                  'Advanced: H-Bonding, Misfit & Combinatorial Sensitivity'
                )}
              </span>
              <div className="grid-3" style={{ gap: 10 }}>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('HB 閾値 σ_HB', 'HB threshold σ_HB')}</span>
                    <span className="control-value">{sigmaHB.toFixed(4)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.006}
                    max={0.011}
                    step={0.0002}
                    value={sigmaHB}
                    onChange={(e) => setSigmaHB(parseFloat(e.target.value))}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label">
                    <span>{t('HB 強度 c_HB', 'HB strength c_HB')}</span>
                    <span className="control-value">{cHBScale.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.0}
                    max={1.8}
                    step={0.1}
                    value={cHBScale}
                    onChange={(e) => setCHBScale(parseFloat(e.target.value))}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label">
                    <span>{t("静電 α' 倍率", "Misfit α' scale")}</span>
                    <span className="control-value">{alphaScale.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.8}
                    step={0.1}
                    value={alphaScale}
                    onChange={(e) => setAlphaScale(parseFloat(e.target.value))}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', flexWrap: 'wrap', gap: 8 }}>
                <span>
                  {t(
                    'Staverman-Guggenheim 組合せ項（サイズ差エントロピー）',
                    'Staverman–Guggenheim combinatorial term (size-mismatch entropy)'
                  )}
                </span>
                <button
                  className={`btn-secondary btn-sm ${includeComb ? 'active-pill' : ''}`}
                  onClick={() => setIncludeComb((v) => !v)}
                >
                  {includeComb
                    ? t('SG 組合せ項 ON', 'SG Combinatorial ON')
                    : t('SG 組合せ項 OFF (残余項のみ)', 'SG Combinatorial OFF (Residual only)')}
                </button>
              </div>
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                '※上のレベルを「基礎」「発展」に切り替えると、温度 T・COSMO-RS/SAC 切替・水素結合定数 c_HB・閾値 σ_HB・SG 組合せ項 ON/OFF が解放されます。',
                'Note: Switch to "Intermediate" or "Advanced" above to unlock temperature T, COSMO-RS/SAC switching, H-bonding parameters c_HB & σ_HB, and the SG combinatorial toggle.'
              )}
            </div>
          )}

          {/* Prediction Result Box */}
          <div
            style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              borderRadius: 12,
              padding: '14px 16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <strong style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={15} className="text-accent" />{' '}
                {t(
                  `無限希釈活量係数（${solute.name} in ${solvent.name}）`,
                  `Infinite-Dilution Activity Coefficient (${soluteName} in ${solventName})`
                )}
              </strong>
              <span className={`badge ${toneBadge}`}>{miscibilityLabelText}</span>
            </div>

            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('ln γ∞（合計）', 'ln γ∞ (Total)')}</div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  {result.lnGammaInf >= 0 ? '+' : ''}
                  {result.lnGammaInf.toFixed(3)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('残余項（静電+HB）', 'Residual (Misfit + HB)')}</div>
                <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                  {result.lnGammaInfRes >= 0 ? '+' : ''}
                  {result.lnGammaInfRes.toFixed(3)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('組合せ項（SGサイズ差）', 'Combinatorial (SG Size)')}</div>
                <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                  {result.lnGammaInfComb >= 0 ? '+' : ''}
                  {result.lnGammaInfComb.toFixed(3)}
                </div>
              </div>
            </div>

            <div className="text-muted" style={{ fontSize: '0.77rem', marginTop: 8 }}>
              γ∞ = {result.gammaInf > 9999 ? result.gammaInf.toExponential(2) : result.gammaInf.toFixed(2)}{' '}
              {t(
                '（γ∞ < 1 で引力による負の偏差、γ∞ = 1 で理想溶液、γ∞ ≫ 1 で溶けにくい）',
                '(γ∞ < 1: attractive negative deviation, γ∞ = 1: ideal solution, γ∞ ≫ 1: poorly soluble)'
              )}
            </div>
          </div>
        </div>

        {/* Right: Binary Mixture Curve */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <strong style={{ fontSize: '0.94rem' }}>
            {t(
              '2成分混合の活量係数 & 過剰ギブズエネルギー',
              'Binary Mixture Activity Coefficients & Excess Gibbs Energy'
            )}
          </strong>
          <p className="text-muted" style={{ fontSize: '0.78rem', margin: 0 }}>
            {t(
              `横軸は溶質（${solute.name}）のモル分率 x₁。Gᴱ/RT < 0 なら発熱・親和的、大きい正の値なら相分離傾向。`,
              `Horizontal axis: mole fraction x₁ of solute (${soluteName}). Gᴱ/RT < 0 indicates favorable affinity; large positive values indicate phase separation.`
            )}
          </p>

          <svg viewBox={`0 0 ${binaryChart.W} ${binaryChart.H}`} style={{ width: '100%', height: 'auto' }}>
            <rect x={0} y={0} width={binaryChart.W} height={binaryChart.H} rx={8} fill="var(--bg-subtle)" />
            <line
              x1={binaryChart.padL}
              y1={binaryChart.yZero}
              x2={binaryChart.W - binaryChart.padR}
              y2={binaryChart.yZero}
              stroke="var(--text-muted)"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
            <path d={binaryChart.g1Path} fill="none" stroke={solute.color} strokeWidth={2} />
            <path d={binaryChart.g2Path} fill="none" stroke={solvent.color} strokeWidth={2} strokeDasharray="5 3" />
            <path d={binaryChart.gePath} fill="none" stroke="#10b981" strokeWidth={2.4} />

            <text x={5} y={20} fontSize={9.5} fill="var(--text-muted)">
              {binaryChart.maxV.toFixed(1)}
            </text>
            {binaryChart.yZero > 30 && binaryChart.yZero < binaryChart.H - binaryChart.padB - 14 && (
              <text x={5} y={binaryChart.yZero + 3} fontSize={9.5} fill="var(--text-muted)">
                0
              </text>
            )}
            <text x={5} y={binaryChart.H - binaryChart.padB} fontSize={9.5} fill="var(--text-muted)">
              {binaryChart.minV.toFixed(1)}
            </text>
            <text x={binaryChart.padL} y={binaryChart.H - 8} fontSize={9.5} fill="var(--text-muted)">
              {t(`x₁=0 (純${solvent.name})`, `x₁=0 (Pure ${solventName})`)}
            </text>
            <text
              x={binaryChart.W - binaryChart.padR}
              y={binaryChart.H - 8}
              fontSize={9.5}
              fill="var(--text-muted)"
              textAnchor="end"
            >
              {t(`x₁=1 (純${solute.name})`, `x₁=1 (Pure ${soluteName})`)}
            </text>
          </svg>

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.76rem' }}>
            <span style={{ color: solute.color, fontWeight: 700 }}>― ln γ₁ ({soluteName})</span>
            <span style={{ color: solvent.color, fontWeight: 700 }}>-- ln γ₂ ({solventName})</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>― Gᴱ / RT</span>
          </div>

          <div className="callout" style={{ margin: 0, fontSize: '0.8rem' }}>
            <Info size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            <strong>{t('教育用モデル注記：', 'Educational Model Note:')}</strong>{' '}
            {t(
              '本シミュレータは代表的な分子表面電荷分布から自己無撞着方程式をリアルタイムに解いて物理傾向を再現する教育モデルです（実務計算では DFT による厳密な .cosmo ファイルを使用します）。',
              'This simulator solves the self-consistent equations in real time from representative surface charge distributions to reproduce physical trends (production calculations use rigorous DFT-generated .cosmo files).'
            )}
          </div>

          {onRelayToFEM &&
            ['water', 'ethanol', 'acetone', 'hexane'].includes(solvent.id) && (
              <button
                className="btn-primary btn-sm"
                style={{ justifyContent: 'center' }}
                onClick={() => onRelayToFEM(solvent.id)}
              >
                {t(
                  `マルチスケール連携：この溶媒 (${solvent.name}) を FEM マイクロ波×CFD ラボへ送る`,
                  `Multiscale Relay: Send this solvent (${solventName}) to the FEM Microwave × CFD Lab`
                )}{' '}
                <ArrowRight size={14} />
              </button>
            )}
        </div>
      </div>

      {/* Interactive 3D COSMO Surface Viewers */}
      <div className="grid-2">
        <Cosmo3DViewer moleculeId={solute.id} moleculeName={t(`溶質: ${solute.name}`, `Solute: ${soluteName}`)} />
        <Cosmo3DViewer moleculeId={solvent.id} moleculeName={t(`溶媒: ${solvent.name}`, `Solvent: ${solventName}`)} />
      </div>

      {/* Charts: sigma-profile and sigma-potential */}
      <div className="grid-2">
        {/* Sigma Profile */}
        <div className="card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
            <strong style={{ fontSize: '0.94rem' }}>
              {t('① σ-profile：分子表面の遮蔽電荷密度分布 P(σ)', '① σ-Profile: Screening Charge Density Distribution P(σ)')}
            </strong>
            <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
              <span style={{ color: solute.color, fontWeight: 700 }}>■ {t('溶質:', 'Solute:')} {soluteName}</span>
              <span style={{ color: solvent.color, fontWeight: 700 }}>■ {t('溶媒:', 'Solvent:')} {solventName}</span>
            </div>
          </div>
          <p className="text-muted" style={{ fontSize: '0.78rem', marginBottom: 10 }}>
            {t(
              '左（σ < −0.0084）が水素結合ドナー（H側）、中央が非極性、右（σ > +0.0084）がアクセプタ（O/N側）です。',
              'Left (σ < −0.0084): H-bond donor (H side); center: nonpolar; right (σ > +0.0084): H-bond acceptor (O/N side).'
            )}
          </p>

          <svg viewBox={`0 0 ${sigmaProfileChart.W} ${sigmaProfileChart.H}`} style={{ width: '100%', height: 'auto' }}>
            <rect x={0} y={0} width={sigmaProfileChart.W} height={sigmaProfileChart.H} rx={8} fill="var(--bg-subtle)" />
            {/* Colored background zones */}
            <rect
              x={sigmaProfileChart.padL}
              y={sigmaProfileChart.padT}
              width={sigmaProfileChart.xHBDon - sigmaProfileChart.padL}
              height={sigmaProfileChart.H - sigmaProfileChart.padT - sigmaProfileChart.padB}
              fill="rgba(59, 130, 246, 0.08)"
            />
            <rect
              x={sigmaProfileChart.xHBAcc}
              y={sigmaProfileChart.padT}
              width={sigmaProfileChart.W - sigmaProfileChart.padR - sigmaProfileChart.xHBAcc}
              height={sigmaProfileChart.H - sigmaProfileChart.padT - sigmaProfileChart.padB}
              fill="rgba(244, 63, 94, 0.08)"
            />

            {/* Threshold lines */}
            <line
              x1={sigmaProfileChart.xHBDon}
              y1={sigmaProfileChart.padT}
              x2={sigmaProfileChart.xHBDon}
              y2={sigmaProfileChart.H - sigmaProfileChart.padB}
              stroke="#3b82f6"
              strokeDasharray="3 3"
              strokeOpacity={0.55}
            />
            <line
              x1={sigmaProfileChart.xZero}
              y1={sigmaProfileChart.padT}
              x2={sigmaProfileChart.xZero}
              y2={sigmaProfileChart.H - sigmaProfileChart.padB}
              stroke="var(--border-strong)"
              strokeWidth={1}
            />
            <line
              x1={sigmaProfileChart.xHBAcc}
              y1={sigmaProfileChart.padT}
              x2={sigmaProfileChart.xHBAcc}
              y2={sigmaProfileChart.H - sigmaProfileChart.padB}
              stroke="#f43f5e"
              strokeDasharray="3 3"
              strokeOpacity={0.55}
            />

            {/* Curves */}
            <path d={sigmaProfileChart.solventArea} fill={solvent.color} fillOpacity={0.14} />
            <path d={sigmaProfileChart.solventLine} fill="none" stroke={solvent.color} strokeWidth={2.2} strokeDasharray="5 3" />
            <path d={sigmaProfileChart.soluteArea} fill={solute.color} fillOpacity={0.22} />
            <path d={sigmaProfileChart.soluteLine} fill="none" stroke={solute.color} strokeWidth={2.4} />

            {/* Zone labels */}
            <text x={sigmaProfileChart.padL + 6} y={sigmaProfileChart.padT + 13} fontSize={9.5} fill="#3b82f6" fontWeight="700">
              {t('HBドナー (H側)', 'HB Donor (H)')}
            </text>
            <text x={sigmaProfileChart.xZero} y={sigmaProfileChart.padT + 13} fontSize={9.5} fill="var(--text-muted)" textAnchor="middle">
              {t('非極性', 'Nonpolar')}
            </text>
            <text x={sigmaProfileChart.W - sigmaProfileChart.padR - 6} y={sigmaProfileChart.padT + 13} fontSize={9.5} fill="#f43f5e" fontWeight="700" textAnchor="end">
              {t('HBアクセプタ (O/N側)', 'HB Acceptor (O/N)')}
            </text>

            {/* X axis labels */}
            <text x={sigmaProfileChart.padL} y={sigmaProfileChart.H - 10} fontSize={9.5} fill="var(--text-muted)">
              -0.025
            </text>
            <text x={sigmaProfileChart.xZero} y={sigmaProfileChart.H - 10} fontSize={9.5} fill="var(--text-muted)" textAnchor="middle">
              0 (e/Å²)
            </text>
            <text x={sigmaProfileChart.W - sigmaProfileChart.padR} y={sigmaProfileChart.H - 10} fontSize={9.5} fill="var(--text-muted)" textAnchor="end">
              +0.025
            </text>
          </svg>
        </div>

        {/* Sigma Potential */}
        <div className="card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
            <strong style={{ fontSize: '0.94rem' }}>
              {t('② σ-potential：溶媒の親和性プロファイル μ_S(σ)', '② σ-Potential: Solvent Affinity Profile μ_S(σ)')}
            </strong>
            <span className="text-muted" style={{ fontSize: '0.74rem' }}>
              {t('負に深いほどその電荷表面を「好む（安定化する）」', 'More negative = stronger affinity (stabilization) for that charge density')}
            </span>
          </div>
          <p className="text-muted" style={{ fontSize: '0.78rem', marginBottom: 10 }}>
            {t(
              `溶媒（破線：${solvent.name}）の μ(σ) が低い領域に溶質の σ-profile があるとよく溶けます。`,
              `Solubility is high when the solute σ-profile overlaps regions where the solvent (${solventName}) has low μ(σ).`
            )}
          </p>

          <svg viewBox={`0 0 ${muChart.W} ${muChart.H}`} style={{ width: '100%', height: 'auto' }}>
            <rect x={0} y={0} width={muChart.W} height={muChart.H} rx={8} fill="var(--bg-subtle)" />
            <line
              x1={muChart.padL}
              y1={muChart.yZero}
              x2={muChart.W - muChart.padR}
              y2={muChart.yZero}
              stroke="var(--text-muted)"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
            <line
              x1={muChart.xZero}
              y1={muChart.padT}
              x2={muChart.xZero}
              y2={muChart.H - muChart.padB}
              stroke="var(--border-strong)"
              strokeWidth={1}
            />

            <path d={muChart.soluteMuLine} fill="none" stroke={solute.color} strokeWidth={1.7} strokeOpacity={0.5} />
            <path d={muChart.solventMuLine} fill="none" stroke={solvent.color} strokeWidth={2.5} />

            <text x={5} y={24} fontSize={9.5} fill="var(--text-muted)">
              +{muChart.maxV.toFixed(1)}
            </text>
            {muChart.yZero > 34 && muChart.yZero < muChart.H - muChart.padB - 14 && (
              <text x={5} y={muChart.yZero + 3} fontSize={9.5} fill="var(--text-muted)">
                0
              </text>
            )}
            <text x={5} y={muChart.H - muChart.padB} fontSize={9.5} fill="var(--text-muted)">
              {muChart.minV.toFixed(1)}
            </text>
            <text x={muChart.padL} y={muChart.H - 10} fontSize={9.5} fill="var(--text-muted)">
              {t('-0.025 (ドナー受容)', '-0.025 (Donor affinity)')}
            </text>
            <text x={muChart.xZero} y={muChart.H - 10} fontSize={9.5} fill="var(--text-muted)" textAnchor="middle">
              σ (e/Å²)
            </text>
            <text x={muChart.W - muChart.padR} y={muChart.H - 10} fontSize={9.5} fill="var(--text-muted)" textAnchor="end">
              {t('+0.025 (アクセプタ受容)', '+0.025 (Acceptor affinity)')}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
