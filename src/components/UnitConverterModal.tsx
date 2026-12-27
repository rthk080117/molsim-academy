import React, { useMemo, useState } from 'react';
import { Calculator, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface UnitConverterModalProps {
  open: boolean;
  onClose: () => void;
}

type EnergyUnit = 'eV' | 'Ha' | 'kcal' | 'kJ' | 'K' | 'cm1';

// Conversion factors: value in eV per 1 unit
const EV_PER_UNIT: Record<EnergyUnit, number> = {
  eV: 1.0,
  Ha: 27.211386245988,
  kcal: 1 / 23.06054783, // kcal/mol
  kJ: 1 / 96.48533212, // kJ/mol
  K: 8.617333262e-5, // k_B * T in eV
  cm1: 1.239841984e-4, // hc / lambda
};

const ENERGY_LABELS: { id: EnergyUnit; name: string; nameEn: string; unit: string }[] = [
  { id: 'eV', name: '電子ボルト', nameEn: 'Electronvolt', unit: 'eV' },
  { id: 'Ha', name: 'ハートリー (原子単位)', nameEn: 'Hartree (atomic unit)', unit: 'Hartree (Ha)' },
  { id: 'kcal', name: 'キロカロリー/mol', nameEn: 'Kilocalorie/mol', unit: 'kcal/mol' },
  { id: 'kJ', name: 'キロジュール/mol', nameEn: 'Kilojoule/mol', unit: 'kJ/mol' },
  { id: 'K', name: '温度換算 (E / k_B)', nameEn: 'Temperature equivalent (E / k_B)', unit: 'K' },
  { id: 'cm1', name: '波数 (分光)', nameEn: 'Wavenumber (spectroscopy)', unit: 'cm⁻¹' },
];

export const UnitConverterModal: React.FC<UnitConverterModalProps> = ({ open, onClose }) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<'energy' | 'microwave'>('energy');
  const [inputUnit, setInputUnit] = useState<EnergyUnit>('eV');
  const [inputValue, setInputValue] = useState<string>('1.0');

  // Microwave penetration depth quick calculator
  const [mwFreq, setMwFreq] = useState<number>(2.45);
  const [mwEpsR, setMwEpsR] = useState<number>(78.0);
  const [mwTanD, setMwTanD] = useState<number>(0.12);

  const energyTable = useMemo(() => {
    const val = parseFloat(inputValue);
    if (!Number.isFinite(val)) return null;
    const inEv = val * EV_PER_UNIT[inputUnit];
    return ENERGY_LABELS.map((item) => ({
      ...item,
      converted: inEv / EV_PER_UNIT[item.id],
    }));
  }, [inputUnit, inputValue]);

  const mwCalc = useMemo(() => {
    const c = 2.99792458e8;
    const omega = 2 * Math.PI * mwFreq * 1e9;
    const k0 = omega / c;
    const rad = Math.sqrt(1 + mwTanD * mwTanD);
    const alpha = k0 * Math.sqrt((mwEpsR / 2) * (rad - 1));
    const beta = k0 * Math.sqrt((mwEpsR / 2) * (rad + 1));
    const dpCm = alpha > 1e-8 ? (1 / (2 * alpha)) * 100 : Infinity;
    const lambda0Cm = (c / (mwFreq * 1e9)) * 100;
    const lambdaMedCm = beta > 1e-8 ? ((2 * Math.PI) / beta) * 100 : Infinity;
    return {
      epsDoublePrime: mwEpsR * mwTanD,
      dpCm,
      lambda0Cm,
      lambdaMedCm,
    };
  }, [mwFreq, mwEpsR, mwTanD]);

  if (!open) return null;

  const formatNum = (n: number) => {
    if (Math.abs(n) === 0) return '0';
    if (Math.abs(n) >= 1e5 || Math.abs(n) < 1e-3) return n.toExponential(4);
    return n.toFixed(4);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(2, 6, 23, 0.62)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: 560,
          width: '100%',
          maxHeight: '88vh',
          overflowY: 'auto',
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            <Calculator size={18} className="text-accent" /> {t('計算科学 単位換算・物性カリキュレータ', 'Unit Converter & Property Calculator')}
          </h2>
          <button className="btn-ghost btn-sm" onClick={onClose} aria-label={t('閉じる', 'Close')}>
            <X size={16} />
          </button>
        </div>

        <div className="preset-row" style={{ marginBottom: 14 }}>
          <button
            className={`btn-secondary btn-sm ${tab === 'energy' ? 'active-pill' : ''}`}
            onClick={() => setTab('energy')}
          >
            {t('エネルギー単位換算 (Ha/eV/kcal/kJ/K)', 'Energy Units (Ha/eV/kcal/kJ/K)')}
          </button>
          <button
            className={`btn-secondary btn-sm ${tab === 'microwave' ? 'active-pill' : ''}`}
            onClick={() => setTab('microwave')}
          >
            {t('マイクロ波 浸透深さ D_p 計算', 'Microwave Penetration Depth D_p')}
          </button>
        </div>

        {tab === 'energy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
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
                className="btn-ghost btn-sm"
                onClick={() => {
                  setInputUnit('K');
                  setInputValue('298.15');
                }}
              >
                {t('室温 k_B T (298.15 K)', 'Room temp. k_B T (298.15 K)')}
              </button>
              <button
                className="btn-ghost btn-sm"
                onClick={() => {
                  setInputUnit('kcal');
                  setInputValue('1.0');
                }}
              >
                {t('化学精度 (1 kcal/mol)', 'Chemical accuracy (1 kcal/mol)')}
              </button>
              <button
                className="btn-ghost btn-sm"
                onClick={() => {
                  setInputUnit('Ha');
                  setInputValue('1.0');
                }}
              >
                1 Hartree
              </button>
            </div>

            {energyTable && (
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('単位', 'Unit')}</th>
                    <th>{t('換算値', 'Converted Value')}</th>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                'よく使う目安：室温 298.15 K の熱エネルギー RT ≈ 0.592 kcal/mol ≈ 2.479 kJ/mol ≈ 0.0257 eV。',
                'Handy benchmark: Thermal energy at 298.15 K is RT ≈ 0.592 kcal/mol ≈ 2.479 kJ/mol ≈ 0.0257 eV.'
              )}
            </div>
          </div>
        )}

        {tab === 'microwave' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid-3" style={{ gap: 10 }}>
              <div className="control-group">
                <label className="control-label">{t('周波数 (GHz)', 'Frequency (GHz)')}</label>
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
                  {Number.isFinite(mwCalc.dpCm) && mwCalc.dpCm < 999
                    ? `${mwCalc.dpCm.toFixed(2)} cm`
                    : '>999 cm'}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('媒質内波長 λ_m', 'Medium wavelength λ_m')}</div>
                <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                  {mwCalc.lambdaMedCm.toFixed(2)} cm
                </div>
              </div>
            </div>

            <div className="text-muted" style={{ fontSize: '0.76rem' }}>
              {isEn
                ? `Free-space wavelength λ₀ = ${mwCalc.lambda0Cm.toFixed(2)} cm. When the vessel thickness greatly exceeds D_p, heating is concentrated near the surface and barely reaches the center.`
                : `自由空間波長 λ₀ = ${mwCalc.lambda0Cm.toFixed(2)} cm。容器の厚みが D_p より大幅に大きいと、表面付近のみ加熱され中心部まで届きにくくなります。`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
