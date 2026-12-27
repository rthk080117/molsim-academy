import React, { useMemo, useState } from 'react';
import { Calculator, Zap, Radio, Gauge } from 'lucide-react';
import { GlossaryScope } from '../components/GlossaryContext';
import { useLanguage } from '../i18n/LanguageContext';

type EnergyUnit = 'eV' | 'Ha' | 'kcal' | 'kJ' | 'K' | 'cm1';
type PressureUnit = 'Pa' | 'kPa' | 'MPa' | 'GPa' | 'bar' | 'atm';

// Conversion factors: value in eV per 1 unit
const EV_PER_UNIT: Record<EnergyUnit, number> = {
  eV: 1.0,
  Ha: 27.211386245988,
  kcal: 1 / 23.06054783,
  kJ: 1 / 96.48533212,
  K: 8.617333262e-5,
  cm1: 1.239841984e-4,
};

const ENERGY_LABELS: { id: EnergyUnit; name: string; nameEn: string; unit: string; note: string; noteEn: string }[] = [
  {
    id: 'eV',
    name: '電子ボルト',
    nameEn: 'Electronvolt',
    unit: 'eV',
    note: 'DFT・MLIP・固体物理の標準（1 meV = 0.001 eV）',
    noteEn: 'Standard for DFT, MLIP, and solid-state physics (1 meV = 0.001 eV)',
  },
  {
    id: 'Ha',
    name: 'ハートリー (原子単位)',
    nameEn: 'Hartree (atomic unit)',
    unit: 'Hartree (Ha)',
    note: 'Gaussian・ORCA 等の量子化学出力標準',
    noteEn: 'Standard quantum chemistry output in Gaussian, ORCA, etc.',
  },
  {
    id: 'kcal',
    name: 'キロカロリー/mol',
    nameEn: 'Kilocalorie/mol',
    unit: 'kcal/mol',
    note: '化学反応・創薬の定番（化学精度 ≈ 1 kcal/mol）',
    noteEn: 'Classic unit in chemical reactions & drug discovery (chemical accuracy ≈ 1 kcal/mol)',
  },
  {
    id: 'kJ',
    name: 'キロジュール/mol',
    nameEn: 'Kilojoule/mol',
    unit: 'kJ/mol',
    note: 'GROMACS・SI 系熱力学の標準',
    noteEn: 'Standard for GROMACS and SI thermodynamics',
  },
  {
    id: 'K',
    name: '温度換算 (E / k_B)',
    nameEn: 'Temperature equivalent (E / k_B)',
    unit: 'K',
    note: '統計力学・MD/MC の熱エネルギー指標',
    noteEn: 'Thermal energy scale in statistical mechanics and MD/MC',
  },
  {
    id: 'cm1',
    name: '波数 (分光)',
    nameEn: 'Wavenumber (spectroscopy)',
    unit: 'cm⁻¹',
    note: 'IR・ラマン振動解析・フォノン準位',
    noteEn: 'IR / Raman vibrational analysis and phonon levels',
  },
];

const PA_PER_PRESSURE: Record<PressureUnit, number> = {
  Pa: 1,
  kPa: 1e3,
  MPa: 1e6,
  GPa: 1e9,
  bar: 1e5,
  atm: 101325,
};

const PRESSURE_LABELS: { id: PressureUnit; name: string; nameEn: string; unit: string }[] = [
  { id: 'Pa', name: 'パスカル (SI / CFD ΔP)', nameEn: 'Pascal (SI / CFD ΔP)', unit: 'Pa' },
  { id: 'kPa', name: 'キロパスカル', nameEn: 'Kilopascal', unit: 'kPa' },
  { id: 'MPa', name: 'メガパスカル (高分子・構造応力)', nameEn: 'Megapascal (polymers / structural stress)', unit: 'MPa' },
  { id: 'GPa', name: 'ギガパスカル (DFT・MLIP 結晶応力)', nameEn: 'Gigapascal (DFT / MLIP crystal stress)', unit: 'GPa' },
  { id: 'bar', name: 'バール (GROMACS / MD 圧浴)', nameEn: 'Bar (GROMACS / MD barostat)', unit: 'bar' },
  { id: 'atm', name: '標準大気圧 (LAMMPS real)', nameEn: 'Standard atmosphere (LAMMPS real)', unit: 'atm' },
];

export const UnitConverterPage: React.FC = () => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<'energy' | 'microwave' | 'pressure'>('energy');

  // Energy converter
  const [inputUnit, setInputUnit] = useState<EnergyUnit>('eV');
  const [inputValue, setInputValue] = useState<string>('1.0');

  // Microwave penetration depth calculator
  const [mwFreq, setMwFreq] = useState<number>(2.45);
  const [mwEpsR, setMwEpsR] = useState<number>(78.0);
  const [mwTanD, setMwTanD] = useState<number>(0.12);

  // Pressure / Stress converter
  const [pUnit, setPUnit] = useState<PressureUnit>('GPa');
  const [pValue, setPValue] = useState<string>('1.0');

  const energyTable = useMemo(() => {
    const val = parseFloat(inputValue);
    if (!Number.isFinite(val)) return null;
    const inEv = val * EV_PER_UNIT[inputUnit];
    return ENERGY_LABELS.map((item) => ({
      ...item,
      converted: inEv / EV_PER_UNIT[item.id],
    }));
  }, [inputUnit, inputValue]);

  const pressureTable = useMemo(() => {
    const val = parseFloat(pValue);
    if (!Number.isFinite(val)) return null;
    const inPa = val * PA_PER_PRESSURE[pUnit];
    return PRESSURE_LABELS.map((item) => ({
      ...item,
      converted: inPa / PA_PER_PRESSURE[item.id],
    }));
  }, [pUnit, pValue]);

  const mwCalc = useMemo(() => {
    const c = 2.99792458e8;
    const omega = 2 * Math.PI * mwFreq * 1e9;
    const k0 = omega / c;
    const rad = Math.sqrt(1 + mwTanD * mwTanD);
    const alpha = k0 * Math.sqrt((mwEpsR / 2) * (rad - 1));
    const beta = k0 * Math.sqrt((mwEpsR / 2) * (rad + 1));
    const dpCm = alpha > 1e-8 ? (1 / (2 * alpha)) * 100 : Infinity;
    const skinCm = alpha > 1e-8 ? (1 / alpha) * 100 : Infinity;
    const lambda0Cm = (c / (mwFreq * 1e9)) * 100;
    const lambdaMedCm = beta > 1e-8 ? ((2 * Math.PI) / beta) * 100 : Infinity;
    return {
      epsDoublePrime: mwEpsR * mwTanD,
      dpCm,
      skinCm,
      lambda0Cm,
      lambdaMedCm,
      meshMaxMm: (lambdaMedCm * 10) / 8,
    };
  }, [mwFreq, mwEpsR, mwTanD]);

  const formatNum = (n: number) => {
    if (Math.abs(n) === 0) return '0';
    if (Math.abs(n) >= 1e6 || Math.abs(n) < 1e-3) return n.toExponential(4);
    return n.toFixed(4);
  };

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Calculator size={14} /> Scientific Unit Converter &amp; Property Calculator
        </div>
        <h1>{t('計算科学 単位換算・物性カリキュレータ', 'Computational Science Unit Converter & Property Calculator')}</h1>
        {isEn ? (
          <p>
            Instantly convert quantities that are frequently confused across DFT, MD, MLIP, COSMO, and FEM (CFD / microwave) papers and software:{' '}
            <strong>energy units (Ha / eV / kcal/mol / kJ/mol / K / cm⁻¹)</strong>,{' '}
            <strong>microwave penetration depth D_p, in-medium wavelength, and recommended mesh size</strong>, and{' '}
            <strong>pressure &amp; stress units (Pa / bar / atm / GPa)</strong>.
          </p>
        ) : (
          <p>
            DFT・MD・MLIP・COSMO・FEM（CFD・マイクロ波）の論文やソフトウェア間で頻繁に混乱しやすい
            <strong>エネルギー単位（Ha / eV / kcal/mol / kJ/mol / K / cm⁻¹）</strong>、
            <strong>マイクロ波浸透深さ D_p・媒質内波長・推奨メッシュサイズ</strong>、
            <strong>圧力・応力単位（Pa / bar / atm / GPa）</strong>を即座に換算できます。
          </p>
        )}
      </section>

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'energy' ? 'active' : ''}`} onClick={() => setTab('energy')}>
          <Zap size={16} /> {t('エネルギー単位換算', 'Energy Unit Converter')}
        </button>
        <button className={`sub-tab ${tab === 'microwave' ? 'active' : ''}`} onClick={() => setTab('microwave')}>
          <Radio size={16} /> {t('マイクロ波 浸透深さ・波長・メッシュ目安', 'Microwave Depth, Wavelength & Mesh')}
        </button>
        <button className={`sub-tab ${tab === 'pressure' ? 'active' : ''}`} onClick={() => setTab('pressure')}>
          <Gauge size={16} /> {t('圧力・応力単位換算', 'Pressure & Stress Converter')}
        </button>
      </div>

      {tab === 'energy' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0 }}>{t('エネルギー単位一括換算（DFT / MD / MLIP / 分光）', 'Batch Energy Unit Conversion (DFT / MD / MLIP / Spectroscopy)')}</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="control-group">
              <label className="control-label">{t('入力値', 'Input Value')}</label>
              <input
                type="number"
                step="any"
                className="sim-select mono"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>
            <div className="control-group">
              <label className="control-label">{t('入力単位', 'Input Unit')}</label>
              <select
                className="sim-select"
                value={inputUnit}
                onChange={(e) => setInputUnit(e.target.value as EnergyUnit)}
              >
                {ENERGY_LABELS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.unit} ({isEn ? u.nameEn : u.name})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="preset-row">
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setInputUnit('K');
                setInputValue('298.15');
              }}
            >
              {t('室温 k_B T (298.15 K)', 'Room temp. k_B T (298.15 K)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setInputUnit('kcal');
                setInputValue('1.0');
              }}
            >
              {t('化学精度 (1 kcal/mol)', 'Chemical accuracy (1 kcal/mol)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setInputUnit('Ha');
                setInputValue('1.0');
              }}
            >
              1 Hartree
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setInputUnit('eV');
                setInputValue('0.001');
              }}
            >
              {t('MLIP 目安 (1 meV)', 'MLIP benchmark (1 meV)')}
            </button>
          </div>

          {energyTable && (
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('単位', 'Unit')}</th>
                    <th>{t('換算値', 'Converted Value')}</th>
                    <th>{t('主な使用分野・ソフト', 'Primary Domains / Software')}</th>
                  </tr>
                </thead>
                <tbody>
                  {energyTable.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span>
                      </td>
                      <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                        {formatNum(row.converted)}
                      </td>
                      <td className="text-secondary" style={{ fontSize: '0.84rem' }}>
                        {isEn ? row.noteEn : row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <>
                <strong>Handy reference benchmarks:</strong> Thermal energy at 298.15 K: RT ≈ 0.592 kcal/mol ≈ 2.479 kJ/mol ≈ 0.0257 eV (25.7 meV). Chemical accuracy: 1 kcal/mol ≈ 4.184 kJ/mol ≈ 43.36 meV.
              </>
            ) : (
              <>
                <strong>よく使う暗記ベンチマーク：</strong> 室温 298.15 K の熱エネルギー RT ≈ 0.592 kcal/mol ≈ 2.479 kJ/mol ≈ 0.0257 eV（25.7 meV）。化学精度 1 kcal/mol ≈ 4.184 kJ/mol ≈ 43.36 meV。
              </>
            )}
          </div>
        </section>
      )}

      {tab === 'microwave' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0 }}>{t('マイクロ波 浸透深さ D_p・媒質内波長・FEM メッシュサイズ計算', 'Microwave Penetration Depth D_p, Medium Wavelength & FEM Mesh Size')}</h2>

          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(2.45); setMwEpsR(78.0); setMwTanD(0.12); }}>
              {t('純水 (2.45 GHz, 25℃)', 'Pure water (2.45 GHz, 25 °C)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(2.45); setMwEpsR(8.5); setMwTanD(0.72); }}>
              {t('エタノール (2.45 GHz)', 'Ethanol (2.45 GHz)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(0.915); setMwEpsR(78.0); setMwTanD(0.05); }}>
              {t('純水 (915 MHz 工業帯)', 'Pure water (915 MHz ISM band)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(2.45); setMwEpsR(1.89); setMwTanD(0.0002); }}>
              {t('n-ヘキサン (無極性)', 'n-Hexane (nonpolar)')}
            </button>
          </div>

          <div className="grid-3" style={{ gap: 12 }}>
            <div className="control-group">
              <label className="control-label">{t('周波数 f (GHz)', 'Frequency f (GHz)')}</label>
              <input
                type="number"
                step="0.05"
                className="sim-select mono"
                value={mwFreq}
                onChange={(e) => setMwFreq(Math.max(0.1, parseFloat(e.target.value) || 2.45))}
              />
            </div>
            <div className="control-group">
              <label className="control-label">{t("比誘電率 ε'", "Relative permittivity ε'")}</label>
              <input
                type="number"
                step="0.5"
                className="sim-select mono"
                value={mwEpsR}
                onChange={(e) => setMwEpsR(Math.max(1, parseFloat(e.target.value) || 1))}
              />
            </div>
            <div className="control-group">
              <label className="control-label">{t('誘電正接 tan δ', 'Loss tangent tan δ')}</label>
              <input
                type="number"
                step="0.01"
                className="sim-select mono"
                value={mwTanD}
                onChange={(e) => setMwTanD(Math.max(0.0001, parseFloat(e.target.value) || 0.001))}
              />
            </div>
          </div>

          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t("誘電損失 ε''", "Dielectric loss ε''")}</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                {mwCalc.epsDoublePrime.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('電力浸透深さ D_p', 'Power penetration depth D_p')}</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {Number.isFinite(mwCalc.dpCm) && mwCalc.dpCm < 999 ? `${mwCalc.dpCm.toFixed(2)} cm` : '>999 cm'}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('媒質内波長 λ_m', 'Medium wavelength λ_m')}</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {mwCalc.lambdaMedCm.toFixed(2)} cm
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('推奨 FEM メッシュ (λ_m/8)', 'Recommended FEM mesh (λ_m/8)')}</div>
              <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                ≤ {mwCalc.meshMaxMm.toFixed(2)} mm
              </div>
            </div>
          </div>

          <div className="callout" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <>
                <strong>FEM Design Note:</strong> Free-space wavelength λ₀ = {mwCalc.lambda0Cm.toFixed(2)} cm, electric-field skin depth δ = 2 D_p ={' '}
                {Number.isFinite(mwCalc.skinCm) && mwCalc.skinCm < 999 ? `${mwCalc.skinCm.toFixed(2)} cm` : '>999 cm'}.
                For electromagnetic FEM accuracy, keep the maximum element size at or below 1/6–1/10 of the in-medium wavelength λ_m (target above: ≤ {mwCalc.meshMaxMm.toFixed(2)} mm).
              </>
            ) : (
              <>
                <strong>FEM 設計メモ：</strong> 自由空間波長 λ₀ = {mwCalc.lambda0Cm.toFixed(2)} cm、電場表皮深さ δ = 2 D_p ={' '}
                {Number.isFinite(mwCalc.skinCm) && mwCalc.skinCm < 999 ? `${mwCalc.skinCm.toFixed(2)} cm` : '>999 cm'}。
                電磁波 FEM では媒質内波長 λ_m の 1/6〜1/10（上記目安 ≤ {mwCalc.meshMaxMm.toFixed(2)} mm）以下にメッシュを切るのが精度確保の基本です。
              </>
            )}
          </div>
        </section>
      )}

      {tab === 'pressure' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0 }}>{t('圧力・応力単位一括換算（CFD / MD / DFT・MLIP）', 'Batch Pressure & Stress Conversion (CFD / MD / DFT / MLIP)')}</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="control-group">
              <label className="control-label">{t('入力値', 'Input Value')}</label>
              <input
                type="number"
                step="any"
                className="sim-select mono"
                value={pValue}
                onChange={(e) => setPValue(e.target.value)}
              />
            </div>
            <div className="control-group">
              <label className="control-label">{t('入力単位', 'Input Unit')}</label>
              <select
                className="sim-select"
                value={pUnit}
                onChange={(e) => setPUnit(e.target.value as PressureUnit)}
              >
                {PRESSURE_LABELS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.unit} ({isEn ? u.nameEn : u.name})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('atm'); setPValue('1.0'); }}>
              {t('1 atm（標準大気圧）', '1 atm (Standard atmosphere)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('GPa'); setPValue('1.0'); }}>
              {t('1 GPa（高圧結晶）', '1 GPa (High-pressure crystal)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('bar'); setPValue('100'); }}>
              {t('100 bar（高圧ガス吸着）', '100 bar (High-pressure gas adsorption)')}
            </button>
          </div>

          {pressureTable && (
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('単位', 'Unit')}</th>
                    <th>{t('換算値', 'Converted Value')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pressureTable.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span>
                      </td>
                      <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                        {formatNum(row.converted)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <>
                <strong>MLIP / DFT Stress Unit Note:</strong> 1 eV/Å³ ≈ 160.2177 GPa (commonly used in VASP and ASE). GROMACS NPT barostats use bar, LAMMPS <code>real</code> units use atm, and CFD pressure drop ΔP uses Pa.
              </>
            ) : (
              <>
                <strong>MLIP・DFT の応力単位メモ：</strong> VASP / ASE 等でよく出る 1 eV/Å³ ≈ 160.2177 GPa です。また GROMACS の NPT 圧浴は bar、LAMMPS real 単位系は atm、CFD の圧力損失 ΔP は Pa が標準です。
              </>
            )}
          </div>
        </section>
      )}
    </GlossaryScope>
  );
};
