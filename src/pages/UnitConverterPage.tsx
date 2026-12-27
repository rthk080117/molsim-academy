import React, { useMemo, useState } from 'react';
import { Calculator, Zap, Radio, Gauge, Ruler, Clock, Wind, Magnet, Cpu } from 'lucide-react';
import { GlossaryScope } from '../components/GlossaryContext';
import { ComputeCostEstimator } from '../components/ComputeCostEstimator';
import { useLanguage } from '../i18n/LanguageContext';

type UnitTab =
  | 'energy'
  | 'length'
  | 'time-freq'
  | 'force-transport'
  | 'electric'
  | 'pressure'
  | 'microwave'
  | 'compute';

type EnergyUnit = 'eV' | 'meV' | 'Ha' | 'Ry' | 'kcal' | 'kJ' | 'K' | 'cm1';
type PressureUnit = 'Pa' | 'kPa' | 'MPa' | 'GPa' | 'bar' | 'atm' | 'eVA3';
type LengthUnit = 'A' | 'nm' | 'Bohr' | 'pm' | 'um' | 'mm' | 'm';
type VolumeUnit = 'A3' | 'nm3' | 'cm3mol' | 'm3mol';
type TimeUnit = 'fs' | 'ps' | 'ns' | 'us' | 'ms' | 's';
type FreqUnit = 'THz' | 'GHz' | 'Hz' | 'cm1' | 'meV';
type ForceUnit = 'eVA' | 'HaBohr' | 'kJmolnm' | 'kcalmolA' | 'nN' | 'pN';
type ViscUnit = 'mPas' | 'Pas' | 'Poise';
type DiffUnit = 'm2s' | 'cm2s' | 'A2ps' | 'nm2ns';
type DipoleUnit = 'Debye' | 'eA' | 'eBohr' | 'Cm';
type ChargeDensUnit = 'eA2' | 'enm2' | 'Cm2' | 'uCcm2';
type CondUnit = 'Sm' | 'mScm' | 'Scm';

const AVOGADRO = 6.02214076e23;

// Energy: eV per 1 unit
const EV_PER_UNIT: Record<EnergyUnit, number> = {
  eV: 1.0,
  meV: 1e-3,
  Ha: 27.211386245988,
  Ry: 13.605693122994,
  kcal: 1 / 23.06054783,
  kJ: 1 / 96.48533212,
  K: 8.617333262e-5,
  cm1: 1.239841984e-4,
};

const ENERGY_LABELS: { id: EnergyUnit; name: string; nameEn: string; unit: string; note: string; noteEn: string }[] = [
  { id: 'eV', name: '電子ボルト', nameEn: 'Electronvolt', unit: 'eV', note: 'VASP・ASE・MLIP・固体物理の標準', noteEn: 'Standard for VASP, ASE, MLIP & solid-state physics' },
  { id: 'meV', name: 'ミリ電子ボルト', nameEn: 'Millielectronvolt', unit: 'meV', note: 'MLIP 誤差目標（数 meV/atom）・E_hull 基準', noteEn: 'MLIP accuracy target (few meV/atom) & E_hull' },
  { id: 'Ha', name: 'ハートリー (原子単位)', nameEn: 'Hartree (atomic unit)', unit: 'Hartree (Ha)', note: 'Gaussian・ORCA・PySCF の量子化学出力標準', noteEn: 'Quantum chemistry output in Gaussian, ORCA & PySCF' },
  { id: 'Ry', name: 'リュードベリ', nameEn: 'Rydberg', unit: 'Ry', note: 'Quantum ESPRESSO のエネルギー・E_cut 標準', noteEn: 'Quantum ESPRESSO energy & E_cut standard (1 Ha = 2 Ry)' },
  { id: 'kcal', name: 'キロカロリー/mol', nameEn: 'Kilocalorie/mol', unit: 'kcal/mol', note: '化学反応・創薬・LAMMPS real 単位（化学精度 ≈ 1）', noteEn: 'Reaction chemistry, drug design & LAMMPS real units' },
  { id: 'kJ', name: 'キロジュール/mol', nameEn: 'Kilojoule/mol', unit: 'kJ/mol', note: 'GROMACS・COSMO-RS・SI 熱力学標準', noteEn: 'Standard for GROMACS, COSMO-RS & SI thermodynamics' },
  { id: 'K', name: '温度換算 (E / k_B)', nameEn: 'Temperature equiv. (E / k_B)', unit: 'K', note: '統計力学・MD/MC の熱エネルギー指標', noteEn: 'Thermal energy scale in statistical mechanics & MD/MC' },
  { id: 'cm1', name: '波数 (分光)', nameEn: 'Wavenumber (spectroscopy)', unit: 'cm⁻¹', note: 'IR・ラマン振動数・フォノン準位', noteEn: 'IR / Raman vibrational modes & phonon frequencies' },
];

// Length: meters per 1 unit
const M_PER_LENGTH: Record<LengthUnit, number> = {
  A: 1e-10,
  nm: 1e-9,
  Bohr: 5.29177210903e-11,
  pm: 1e-12,
  um: 1e-6,
  mm: 1e-3,
  m: 1,
};

const LENGTH_LABELS: { id: LengthUnit; name: string; nameEn: string; unit: string; note: string; noteEn: string }[] = [
  { id: 'A', name: 'オングストローム', nameEn: 'Angstrom', unit: 'Å', note: 'VASP・LAMMPS・XYZ・PDB 座標標準', noteEn: 'Standard in VASP, LAMMPS, XYZ & PDB files' },
  { id: 'nm', name: 'ナノメートル', nameEn: 'Nanometer', unit: 'nm', note: 'GROMACS 座標・カットオフ・CG-MD 標準', noteEn: 'GROMACS coordinates, cutoffs & CG-MD standard' },
  { id: 'Bohr', name: 'ボーア半径 (原子単位)', nameEn: 'Bohr radius (a.u.)', unit: 'Bohr (a₀)', note: 'Quantum ESPRESSO・Gaussian 原子単位 (1 Bohr ≈ 0.5292 Å)', noteEn: 'Quantum ESPRESSO & Gaussian atomic length unit' },
  { id: 'pm', name: 'ピコメートル', nameEn: 'Picometer', unit: 'pm', note: '精密結合長・結晶学テーブル (1 Å = 100 pm)', noteEn: 'Precision bond lengths & crystallography (1 Å = 100 pm)' },
  { id: 'um', name: 'マイクロメートル', nameEn: 'Micrometer', unit: 'μm', note: 'マイクロリアクター・電池電極粒子径・メソ FEM', noteEn: 'Microreactors, battery electrode particles & meso-FEM' },
  { id: 'mm', name: 'ミリメートル', nameEn: 'Millimeter', unit: 'mm', note: 'COMSOL 反応器・FEM メッシュサイズ目安', noteEn: 'COMSOL reactors & FEM mesh sizing' },
  { id: 'm', name: 'メートル (SI)', nameEn: 'Meter (SI)', unit: 'm', note: 'CFD・Maxwell 方程式の SI 基本単位', noteEn: 'SI base length unit for CFD & Maxwell equations' },
];

// Volume (per molecule <-> molar volume): Å³ per 1 unit
const A3_PER_VOL: Record<VolumeUnit, number> = {
  A3: 1,
  nm3: 1e3,
  cm3mol: 1e24 / AVOGADRO, // 1 cm³/mol ≈ 1.660539 Å³/molecule
  m3mol: 1e30 / AVOGADRO,
};

const VOLUME_LABELS: { id: VolumeUnit; name: string; nameEn: string; unit: string }[] = [
  { id: 'A3', name: '立方オングストローム / 分子', nameEn: 'Cubic Angstrom / molecule', unit: 'Å³/molc' },
  { id: 'nm3', name: '立方ナノメートル / 分子', nameEn: 'Cubic Nanometer / molecule', unit: 'nm³/molc' },
  { id: 'cm3mol', name: 'モル体積 (mL/mol)', nameEn: 'Molar volume (mL/mol)', unit: 'cm³/mol' },
  { id: 'm3mol', name: 'SI モル体積', nameEn: 'SI molar volume', unit: 'm³/mol' },
];

// Time: seconds per 1 unit
const S_PER_TIME: Record<TimeUnit, number> = {
  fs: 1e-15,
  ps: 1e-12,
  ns: 1e-9,
  us: 1e-6,
  ms: 1e-3,
  s: 1,
};

const TIME_LABELS: { id: TimeUnit; name: string; nameEn: string; unit: string; note: string; noteEn: string }[] = [
  { id: 'fs', name: 'フェムト秒', nameEn: 'Femtosecond', unit: 'fs', note: 'AIMD (0.5 fs)・古典 MD (1–2 fs)・LAMMPS real 刻み', noteEn: 'AIMD (0.5 fs), AA-MD (1–2 fs) & LAMMPS real timestep' },
  { id: 'ps', name: 'ピコ秒', nameEn: 'Picosecond', unit: 'ps', note: 'GROMACS 標準時間単位・水素結合寿命・振動緩和', noteEn: 'GROMACS default time unit, H-bond lifetimes & relaxation' },
  { id: 'ns', name: 'ナノ秒', nameEn: 'Nanosecond', unit: 'ns', note: '拡散・溶媒構造・生体分子 MD の標準観測スケール', noteEn: 'Standard AA-MD scale for diffusion & biomolecular dynamics' },
  { id: 'us', name: 'マイクロ秒', nameEn: 'Microsecond', unit: 'μs', note: 'Martini CG-MD・ミセル/膜自己組織化・遅い構造変化', noteEn: 'Martini CG-MD, micelle/membrane assembly & slow folding' },
  { id: 'ms', name: 'ミリ秒', nameEn: 'Millisecond', unit: 'ms', note: 'kMC 希少事象・マイクロ波加熱立ち上がり・流体過渡', noteEn: 'kMC rare events, microwave heating ramp & CFD transients' },
  { id: 's', name: '秒 (SI)', nameEn: 'Second (SI)', unit: 's', note: '反応器滞留時間・触媒ターンオーバー・マクロ実験', noteEn: 'Reactor residence time, catalytic turnover & lab experiments' },
];

// Frequency: Hz per 1 unit
const HZ_PER_FREQ: Record<FreqUnit, number> = {
  Hz: 1,
  GHz: 1e9,
  THz: 1e12,
  cm1: 2.99792458e10, // c [cm/s]
  meV: 2.417989242e11, // 1 meV / h
};

const FREQ_LABELS: { id: FreqUnit; name: string; nameEn: string; unit: string; note: string; noteEn: string }[] = [
  { id: 'THz', name: 'テラヘルツ', nameEn: 'Terahertz', unit: 'THz', note: 'フォノン分散・分子間振動・MD 速度自己相関スペクトル', noteEn: 'Phonon dispersions, intermolecular modes & VACF spectra' },
  { id: 'GHz', name: 'ギガヘルツ', nameEn: 'Gigahertz', unit: 'GHz', note: 'マイクロ波加熱 (2.45 GHz / 0.915 GHz)・誘電緩和', noteEn: 'Microwave heating (2.45 / 0.915 GHz) & dielectric relaxation' },
  { id: 'cm1', name: '波数 (IR / ラマン)', nameEn: 'Wavenumber (IR / Raman)', unit: 'cm⁻¹', note: 'DFT 調和振動解析・虚振動判定・実験分光ピーク', noteEn: 'DFT vibrational analysis, imaginary modes & IR/Raman peaks' },
  { id: 'meV', name: 'フォノン量子エネルギー hν', nameEn: 'Quantum energy hν', unit: 'meV', note: '非弾性中性子散乱・熱力学 ZPE 評価', noteEn: 'Inelastic neutron scattering & zero-point energy (ZPE)' },
  { id: 'Hz', name: 'ヘルツ (SI)', nameEn: 'Hertz (SI)', unit: 'Hz', note: 'SI 基本振動数（周期 T = 1/f）', noteEn: 'SI base frequency (period T = 1/f)' },
];

// Force: eV/Å per 1 unit
const EVA_PER_FORCE: Record<ForceUnit, number> = {
  eVA: 1,
  HaBohr: 27.211386245988 / 0.529177210903, // ~51.422067 eV/Å
  kJmolnm: (1 / 96.48533212) / 10, // 1 kJ/(mol·nm) ≈ 0.001036427 eV/Å
  kcalmolA: 1 / 23.06054783, // ~0.0433641 eV/Å
  nN: 1 / 1.602176634, // 1 eV/Å = 1.602176634 nN
  pN: 1e-3 / 1.602176634,
};

const FORCE_LABELS: { id: ForceUnit; name: string; nameEn: string; unit: string; note: string; noteEn: string }[] = [
  { id: 'eVA', name: 'eV/Å（VASP・ASE・MLIP）', nameEn: 'eV/Å (VASP / ASE / MLIP)', unit: 'eV/Å', note: '構造最適化収束基準（例：0.01–0.05 eV/Å）・MLIP 力 RMSE', noteEn: 'Geometry opt threshold (0.01–0.05 eV/Å) & MLIP force RMSE' },
  { id: 'HaBohr', name: 'Hartree/Bohr（ORCA・Gaussian）', nameEn: 'Hartree/Bohr (ORCA / Gaussian)', unit: 'Ha/Bohr', note: '分子量子化学コードの原子単位勾配', noteEn: 'Atomic-unit nuclear gradient in molecular QC codes' },
  { id: 'kJmolnm', name: 'kJ/(mol·nm)（GROMACS）', nameEn: 'kJ/(mol·nm) (GROMACS)', unit: 'kJ/(mol·nm)', note: 'GROMACS エネルギー最小化 emtol 標準（例：1000 ≈ 1.04 eV/Å）', noteEn: 'GROMACS emtol standard (e.g., 1000 ≈ 1.04 eV/Å)' },
  { id: 'kcalmolA', name: 'kcal/(mol·Å)（LAMMPS real）', nameEn: 'kcal/(mol·Å) (LAMMPS real)', unit: 'kcal/(mol·Å)', note: 'LAMMPS real 単位系・AMBER/CHARMM 力勾配', noteEn: 'LAMMPS real units & AMBER/CHARMM force gradients' },
  { id: 'nN', name: 'ナノニュートン (AFM / SI)', nameEn: 'Nanonewton (AFM / SI)', unit: 'nN', note: '原子間力顕微鏡（AFM）・単分子引張試験', noteEn: 'Atomic Force Microscopy (AFM) & single-molecule pulling' },
  { id: 'pN', name: 'ピコニュートン (生体分子)', nameEn: 'Piconewton (Biophysics)', unit: 'pN', note: 'ステアード MD（SMD）・タンパク質アンフォールディング', noteEn: 'Steered MD (SMD) & protein unfolding forces' },
];

// Viscosity: Pa·s per unit
const PAS_PER_VISC: Record<ViscUnit, number> = { mPas: 1e-3, Pas: 1, Poise: 0.1 };
// Diffusivity: m²/s per unit
const M2S_PER_DIFF: Record<DiffUnit, number> = { m2s: 1, cm2s: 1e-4, A2ps: 1e-8, nm2ns: 1e-9 };

// Dipole: Debye per unit
const DEBYE_PER_DIPOLE: Record<DipoleUnit, number> = {
  Debye: 1,
  eA: 4.80320471257,
  eBohr: 2.541746473,
  Cm: 1 / 3.335640952e-30,
};

// Surface charge density: e/Å² per unit
const EA2_PER_SIGMA: Record<ChargeDensUnit, number> = {
  eA2: 1,
  enm2: 0.01,
  Cm2: 1 / 16.02176634,
  uCcm2: 1e-2 / 16.02176634,
};

// Electrical / ionic conductivity: S/m per unit
const SM_PER_COND: Record<CondUnit, number> = {
  Sm: 1,
  mScm: 0.1,
  Scm: 100,
};

// Pressure: Pa per 1 unit
const PA_PER_PRESSURE: Record<PressureUnit, number> = {
  Pa: 1,
  kPa: 1e3,
  MPa: 1e6,
  GPa: 1e9,
  bar: 1e5,
  atm: 101325,
  eVA3: 160.2176634e9,
};

const PRESSURE_LABELS: { id: PressureUnit; name: string; nameEn: string; unit: string }[] = [
  { id: 'Pa', name: 'パスカル (SI / CFD ΔP)', nameEn: 'Pascal (SI / CFD ΔP)', unit: 'Pa' },
  { id: 'kPa', name: 'キロパスカル', nameEn: 'Kilopascal', unit: 'kPa' },
  { id: 'MPa', name: 'メガパスカル (高分子・構造応力)', nameEn: 'Megapascal (polymers / structural stress)', unit: 'MPa' },
  { id: 'GPa', name: 'ギガパスカル (DFT・MLIP 結晶応力)', nameEn: 'Gigapascal (DFT / MLIP crystal stress)', unit: 'GPa' },
  { id: 'bar', name: 'バール (GROMACS / MD 圧浴)', nameEn: 'Bar (GROMACS / MD barostat)', unit: 'bar' },
  { id: 'atm', name: '標準大気圧 (LAMMPS real)', nameEn: 'Standard atmosphere (LAMMPS real)', unit: 'atm' },
  { id: 'eVA3', name: 'eV/Å³ (VASP・ASE 応力テンソル)', nameEn: 'eV/Å³ (VASP / ASE stress tensor)', unit: 'eV/Å³' },
];

export const UnitConverterPage: React.FC = () => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<UnitTab>('energy');

  // Energy
  const [inputUnit, setInputUnit] = useState<EnergyUnit>('eV');
  const [inputValue, setInputValue] = useState<string>('1.0');

  // Length & Volume
  const [lenUnit, setLenUnit] = useState<LengthUnit>('A');
  const [lenValue, setLenValue] = useState<string>('1.54');
  const [volUnit, setVolUnit] = useState<VolumeUnit>('A3');
  const [volValue, setVolValue] = useState<string>('30.0');

  // Time & Frequency
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('ns');
  const [timeValue, setTimeValue] = useState<string>('10.0');
  const [freqUnit, setFreqUnit] = useState<FreqUnit>('cm1');
  const [freqValue, setFreqValue] = useState<string>('1650');

  // Force & Transport
  const [forceUnit, setForceUnit] = useState<ForceUnit>('eVA');
  const [forceValue, setForceValue] = useState<string>('0.05');
  const [viscUnit, setViscUnit] = useState<ViscUnit>('mPas');
  const [viscValue, setViscValue] = useState<string>('0.89');
  const [diffUnit, setDiffUnit] = useState<DiffUnit>('A2ps');
  const [diffValue, setDiffValue] = useState<string>('0.23');

  // Electric / Dipole / Surface charge / Conductivity
  const [dipUnit, setDipUnit] = useState<DipoleUnit>('Debye');
  const [dipValue, setDipValue] = useState<string>('1.85');
  const [sigUnit, setSigUnit] = useState<ChargeDensUnit>('eA2');
  const [sigValue, setSigValue] = useState<string>('0.015');
  const [condUnit, setCondUnit] = useState<CondUnit>('mScm');
  const [condValue, setCondValue] = useState<string>('10.0');

  // Microwave
  const [mwFreq, setMwFreq] = useState<number>(2.45);
  const [mwEpsR, setMwEpsR] = useState<number>(78.0);
  const [mwTanD, setMwTanD] = useState<number>(0.12);

  // Pressure
  const [pUnit, setPUnit] = useState<PressureUnit>('GPa');
  const [pValue, setPValue] = useState<string>('1.0');

  const formatNum = (n: number) => {
    if (!Number.isFinite(n)) return '—';
    if (Math.abs(n) === 0) return '0';
    if (Math.abs(n) >= 1e6 || Math.abs(n) < 1e-3) return n.toExponential(4);
    return n.toFixed(4);
  };

  const energyTable = useMemo(() => {
    const val = parseFloat(inputValue);
    if (!Number.isFinite(val)) return null;
    const inEv = val * EV_PER_UNIT[inputUnit];
    return ENERGY_LABELS.map((item) => ({ ...item, converted: inEv / EV_PER_UNIT[item.id] }));
  }, [inputUnit, inputValue]);

  const lengthTable = useMemo(() => {
    const val = parseFloat(lenValue);
    if (!Number.isFinite(val)) return null;
    const inM = val * M_PER_LENGTH[lenUnit];
    return LENGTH_LABELS.map((item) => ({ ...item, converted: inM / M_PER_LENGTH[item.id] }));
  }, [lenUnit, lenValue]);

  const volumeTable = useMemo(() => {
    const val = parseFloat(volValue);
    if (!Number.isFinite(val)) return null;
    const inA3 = val * A3_PER_VOL[volUnit];
    return VOLUME_LABELS.map((item) => ({ ...item, converted: inA3 / A3_PER_VOL[item.id] }));
  }, [volUnit, volValue]);

  const timeTable = useMemo(() => {
    const val = parseFloat(timeValue);
    if (!Number.isFinite(val)) return null;
    const inS = val * S_PER_TIME[timeUnit];
    return TIME_LABELS.map((item) => ({ ...item, converted: inS / S_PER_TIME[item.id] }));
  }, [timeUnit, timeValue]);

  const freqTable = useMemo(() => {
    const val = parseFloat(freqValue);
    if (!Number.isFinite(val)) return null;
    const inHz = val * HZ_PER_FREQ[freqUnit];
    return {
      rows: FREQ_LABELS.map((item) => ({ ...item, converted: inHz / HZ_PER_FREQ[item.id] })),
      periodFs: inHz > 0 ? 1e15 / inHz : Infinity,
    };
  }, [freqUnit, freqValue]);

  const forceTable = useMemo(() => {
    const val = parseFloat(forceValue);
    if (!Number.isFinite(val)) return null;
    const inEvA = val * EVA_PER_FORCE[forceUnit];
    return FORCE_LABELS.map((item) => ({ ...item, converted: inEvA / EVA_PER_FORCE[item.id] }));
  }, [forceUnit, forceValue]);

  const viscValPas = useMemo(() => {
    const v = parseFloat(viscValue);
    return Number.isFinite(v) ? v * PAS_PER_VISC[viscUnit] : null;
  }, [viscUnit, viscValue]);

  const diffValM2s = useMemo(() => {
    const v = parseFloat(diffValue);
    return Number.isFinite(v) ? v * M2S_PER_DIFF[diffUnit] : null;
  }, [diffUnit, diffValue]);

  const dipValD = useMemo(() => {
    const v = parseFloat(dipValue);
    return Number.isFinite(v) ? v * DEBYE_PER_DIPOLE[dipUnit] : null;
  }, [dipUnit, dipValue]);

  const sigValEA2 = useMemo(() => {
    const v = parseFloat(sigValue);
    return Number.isFinite(v) ? v * EA2_PER_SIGMA[sigUnit] : null;
  }, [sigUnit, sigValue]);

  const condValSm = useMemo(() => {
    const v = parseFloat(condValue);
    return Number.isFinite(v) ? v * SM_PER_COND[condUnit] : null;
  }, [condUnit, condValue]);

  const pressureTable = useMemo(() => {
    const val = parseFloat(pValue);
    if (!Number.isFinite(val)) return null;
    const inPa = val * PA_PER_PRESSURE[pUnit];
    return PRESSURE_LABELS.map((item) => ({ ...item, converted: inPa / PA_PER_PRESSURE[item.id] }));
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

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Calculator size={14} /> Scientific Unit Converter &amp; Compute Estimator
        </div>
        <h1>
          {t(
            '計算科学 単位換算・物性カリキュレータ＆計算コスト概算',
            'Computational Science Unit Converter & Compute Cost Estimator'
          )}
        </h1>
        {isEn ? (
          <p>
            Convert units commonly mixed across DFT, MD, MLIP, COSMO-RS, and FEM papers &amp; software—
            <strong>energy, length/volume, time/frequency, forces &amp; transport, dipole/COSMO σ/conductivity, pressure/stress, and microwave penetration depth</strong>—plus estimate{' '}
            <strong>wall time &amp; RAM/VRAM scaling</strong> before launching HPC runs.
          </p>
        ) : (
          <p>
            DFT・MD・MLIP・COSMO・FEM の論文やソフト間で頻繁に混乱しやすい
            <strong>エネルギー・長さ/体積・時間/振動数・力/輸送物性・双極子/表面電荷/導電率・圧力/応力・マイクロ波浸透深さ</strong>を一括換算。さらにジョブ投入前に役立つ
            <strong>計算コスト・RAM・実行時間概算シミュレータ</strong>を搭載しています。
          </p>
        )}
      </section>

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'energy' ? 'active' : ''}`} onClick={() => setTab('energy')}>
          <Zap size={15} /> {t('エネルギー', 'Energy')}
        </button>
        <button className={`sub-tab ${tab === 'length' ? 'active' : ''}`} onClick={() => setTab('length')}>
          <Ruler size={15} /> {t('長さ・体積', 'Length & Volume')}
        </button>
        <button className={`sub-tab ${tab === 'time-freq' ? 'active' : ''}`} onClick={() => setTab('time-freq')}>
          <Clock size={15} /> {t('時間・振動数', 'Time & Freq.')}
        </button>
        <button className={`sub-tab ${tab === 'force-transport' ? 'active' : ''}`} onClick={() => setTab('force-transport')}>
          <Wind size={15} /> {t('力・輸送物性', 'Force & Transport')}
        </button>
        <button className={`sub-tab ${tab === 'electric' ? 'active' : ''}`} onClick={() => setTab('electric')}>
          <Magnet size={15} /> {t('電気・双極子・σ', 'Dipole / σ / Cond.')}
        </button>
        <button className={`sub-tab ${tab === 'pressure' ? 'active' : ''}`} onClick={() => setTab('pressure')}>
          <Gauge size={15} /> {t('圧力・応力', 'Pressure & Stress')}
        </button>
        <button className={`sub-tab ${tab === 'microwave' ? 'active' : ''}`} onClick={() => setTab('microwave')}>
          <Radio size={15} /> {t('マイクロ波 D_p', 'Microwave D_p')}
        </button>
        <button className={`sub-tab ${tab === 'compute' ? 'active' : ''}`} onClick={() => setTab('compute')}>
          <Cpu size={15} /> {t('計算コスト概算', 'Compute Estimator')}
        </button>
      </div>

      {/* 1. ENERGY */}
      {tab === 'energy' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0 }}>{t('エネルギー単位一括換算（DFT / MD / MLIP / 分光）', 'Batch Energy Unit Conversion (DFT / MD / MLIP / Spectroscopy)')}</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="control-group">
              <label className="control-label">{t('入力値', 'Input Value')}</label>
              <input type="number" step="any" className="sim-select mono" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
            </div>
            <div className="control-group">
              <label className="control-label">{t('入力単位', 'Input Unit')}</label>
              <select className="sim-select" value={inputUnit} onChange={(e) => setInputUnit(e.target.value as EnergyUnit)}>
                {ENERGY_LABELS.map((u) => (
                  <option key={u.id} value={u.id}>{u.unit} ({isEn ? u.nameEn : u.name})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => { setInputUnit('K'); setInputValue('298.15'); }}>{t('室温 k_B T (298.15 K)', 'Room temp. k_B T (298.15 K)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setInputUnit('kcal'); setInputValue('1.0'); }}>{t('化学精度 (1 kcal/mol)', 'Chemical accuracy (1 kcal/mol)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setInputUnit('Ha'); setInputValue('1.0'); }}>1 Hartree</button>
            <button className="btn-secondary btn-sm" onClick={() => { setInputUnit('Ry'); setInputValue('50'); }}>{t('QE カットオフ (50 Ry)', 'QE cutoff (50 Ry)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setInputUnit('meV'); setInputValue('1.0'); }}>{t('MLIP 目安 (1 meV)', 'MLIP benchmark (1 meV)')}</button>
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
                      <td><strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span></td>
                      <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{formatNum(row.converted)}</td>
                      <td className="text-secondary" style={{ fontSize: '0.84rem' }}>{isEn ? row.noteEn : row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <><strong>Handy reference benchmarks:</strong> Thermal energy at 298.15 K: RT ≈ 0.592 kcal/mol ≈ 2.479 kJ/mol ≈ 25.69 meV. Chemical accuracy: 1 kcal/mol ≈ 4.184 kJ/mol ≈ 43.36 meV. 1 Hartree = 2 Ry ≈ 27.211 eV.</>
            ) : (
              <><strong>よく使う暗記ベンチマーク：</strong> 室温 298.15 K の熱エネルギー RT ≈ 0.592 kcal/mol ≈ 2.479 kJ/mol ≈ 25.69 meV。化学精度 1 kcal/mol ≈ 4.184 kJ/mol ≈ 43.36 meV。1 Hartree = 2 Ry ≈ 27.211 eV。</>
            )}
          </div>
        </section>
      )}

      {/* 2. LENGTH & VOLUME */}
      {tab === 'length' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>{t('長さ単位一括換算（Å / nm / Bohr / μm / m）', 'Length Unit Conversion (Å / nm / Bohr / μm / m)')}</h2>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="control-group">
                <label className="control-label">{t('入力値', 'Input Value')}</label>
                <input type="number" step="any" className="sim-select mono" value={lenValue} onChange={(e) => setLenValue(e.target.value)} />
              </div>
              <div className="control-group">
                <label className="control-label">{t('入力単位', 'Input Unit')}</label>
                <select className="sim-select" value={lenUnit} onChange={(e) => setLenUnit(e.target.value as LengthUnit)}>
                  {LENGTH_LABELS.map((u) => (
                    <option key={u.id} value={u.id}>{u.unit} ({isEn ? u.nameEn : u.name})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setLenUnit('A'); setLenValue('1.54'); }}>{t('C–C 結合長 (1.54 Å)', 'C–C bond (1.54 Å)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setLenUnit('Bohr'); setLenValue('1.0'); }}>1 Bohr (a₀)</button>
              <button className="btn-secondary btn-sm" onClick={() => { setLenUnit('nm'); setLenValue('1.2'); }}>{t('GROMACS カットオフ (1.2 nm)', 'GROMACS cutoff (1.2 nm)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setLenUnit('um'); setLenValue('100'); }}>{t('マイクロ流路 (100 μm)', 'Microchannel (100 μm)')}</button>
            </div>
            {lengthTable && (
              <div style={{ overflowX: 'auto' }}>
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>{t('単位', 'Unit')}</th>
                      <th>{t('換算値', 'Converted Value')}</th>
                      <th>{t('主な使用分野', 'Primary Usage')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lengthTable.map((row) => (
                      <tr key={row.id}>
                        <td><strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span></td>
                        <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{formatNum(row.converted)}</td>
                        <td className="text-secondary" style={{ fontSize: '0.84rem' }}>{isEn ? row.noteEn : row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>{t('分子体積 ⇄ モル体積 換算（COSMO-RS / 結晶セル / 密度検証）', 'Molecular Volume ⇄ Molar Volume (COSMO-RS / Crystal Cell / Density)')}</h2>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="control-group">
                <label className="control-label">{t('入力値', 'Input Value')}</label>
                <input type="number" step="any" className="sim-select mono" value={volValue} onChange={(e) => setVolValue(e.target.value)} />
              </div>
              <div className="control-group">
                <label className="control-label">{t('入力単位', 'Input Unit')}</label>
                <select className="sim-select" value={volUnit} onChange={(e) => setVolUnit(e.target.value as VolumeUnit)}>
                  {VOLUME_LABELS.map((u) => (
                    <option key={u.id} value={u.id}>{u.unit} ({isEn ? u.nameEn : u.name})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setVolUnit('A3'); setVolValue('30.0'); }}>{t('水 1 分子 (≈ 30 Å³)', '1 H₂O molecule (≈ 30 Å³)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setVolUnit('cm3mol'); setVolValue('18.07'); }}>{t('水モル体積 (18.07 cm³/mol)', 'Water molar vol (18.07 cm³/mol)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setVolUnit('A3'); setVolValue('160'); }}>{t('ベンゼン分子空洞 (≈ 160 Å³)', 'Benzene cavity (≈ 160 Å³)')}</button>
            </div>
            {volumeTable && (
              <div className="metric-grid">
                {volumeTable.map((row) => (
                  <div key={row.id} className="metric-box">
                    <div className="metric-box-label">{row.unit}</div>
                    <div className="metric-box-val" style={{ color: 'var(--accent)', fontSize: '1.15rem' }}>{formatNum(row.converted)}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. TIME & FREQUENCY */}
      {tab === 'time-freq' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>{t('時間スケール一括換算（MD / CG-MD / kMC / 連続体）', 'Timescale Conversion (MD / CG-MD / kMC / Continuum)')}</h2>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="control-group">
                <label className="control-label">{t('入力値', 'Input Value')}</label>
                <input type="number" step="any" className="sim-select mono" value={timeValue} onChange={(e) => setTimeValue(e.target.value)} />
              </div>
              <div className="control-group">
                <label className="control-label">{t('入力単位', 'Input Unit')}</label>
                <select className="sim-select" value={timeUnit} onChange={(e) => setTimeUnit(e.target.value as TimeUnit)}>
                  {TIME_LABELS.map((u) => (
                    <option key={u.id} value={u.id}>{u.unit} ({isEn ? u.nameEn : u.name})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setTimeUnit('fs'); setTimeValue('2.0'); }}>{t('AA-MD 刻み (2 fs)', 'AA-MD step (2 fs)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setTimeUnit('fs'); setTimeValue('20'); }}>{t('Martini 刻み (20 fs)', 'Martini step (20 fs)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setTimeUnit('ns'); setTimeValue('100'); }}>{t('標準 MD ラン (100 ns)', 'Standard MD (100 ns)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setTimeUnit('us'); setTimeValue('10'); }}>{t('CG-MD 自己組織化 (10 μs)', 'CG-MD assembly (10 μs)')}</button>
            </div>
            {timeTable && (
              <div style={{ overflowX: 'auto' }}>
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>{t('単位', 'Unit')}</th>
                      <th>{t('換算値', 'Converted Value')}</th>
                      <th>{t('対応する物理現象・ソフト', 'Corresponding Phenomena / Software')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timeTable.map((row) => (
                      <tr key={row.id}>
                        <td><strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span></td>
                        <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{formatNum(row.converted)}</td>
                        <td className="text-secondary" style={{ fontSize: '0.84rem' }}>{isEn ? row.noteEn : row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>{t('振動数・波数・フォノンエネルギー・振動周期 換算', 'Frequency, Wavenumber, Phonon Energy & Period Converter')}</h2>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="control-group">
                <label className="control-label">{t('入力値', 'Input Value')}</label>
                <input type="number" step="any" className="sim-select mono" value={freqValue} onChange={(e) => setFreqValue(e.target.value)} />
              </div>
              <div className="control-group">
                <label className="control-label">{t('入力単位', 'Input Unit')}</label>
                <select className="sim-select" value={freqUnit} onChange={(e) => setFreqUnit(e.target.value as FreqUnit)}>
                  {FREQ_LABELS.map((u) => (
                    <option key={u.id} value={u.id}>{u.unit} ({isEn ? u.nameEn : u.name})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setFreqUnit('cm1'); setFreqValue('3600'); }}>{t('O–H 伸縮 (3600 cm⁻¹ → 周期 9.3 fs)', 'O–H stretch (3600 cm⁻¹ → T ≈ 9.3 fs)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setFreqUnit('cm1'); setFreqValue('1650'); }}>{t('C=O / H₂O 変角 (1650 cm⁻¹)', 'C=O / H₂O bend (1650 cm⁻¹)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setFreqUnit('THz'); setFreqValue('10'); }}>{t('結晶フォノン (10 THz)', 'Crystal phonon (10 THz)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setFreqUnit('GHz'); setFreqValue('2.45'); }}>{t('マイクロ波 (2.45 GHz)', 'Microwave (2.45 GHz)')}</button>
            </div>
            {freqTable && (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table className="styled-table">
                    <thead>
                      <tr>
                        <th>{t('単位', 'Unit')}</th>
                        <th>{t('換算値', 'Converted Value')}</th>
                        <th>{t('主な分野', 'Primary Field')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {freqTable.rows.map((row) => (
                        <tr key={row.id}>
                          <td><strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span></td>
                          <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{formatNum(row.converted)}</td>
                          <td className="text-secondary" style={{ fontSize: '0.84rem' }}>{isEn ? row.noteEn : row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('対応する振動周期 T = 1/f：', 'Corresponding Vibrational Period T = 1/f: ')}</strong>
                  <span className="mono" style={{ fontWeight: 700 }}>
                    {formatNum(freqTable.periodFs)} fs ({formatNum(freqTable.periodFs / 1000)} ps)
                  </span>
                  {' — '}
                  {t('MD の安全なタイムステップ上限目安 ≈ T / 10（例：O–H 伸縮 ~9.3 fs → Δt ≤ 0.9 fs、拘束時は 2 fs）', 'Safe MD timestep ceiling ≈ T / 10 (e.g., O–H stretch ~9.3 fs → Δt ≤ 0.9 fs unconstrained, 2 fs with H-bond constraints)')}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* 4. FORCE & TRANSPORT */}
      {tab === 'force-transport' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>{t('原子力・勾配単位一括換算（DFT / MLIP / MD / AFM）', 'Atomic Force & Gradient Conversion (DFT / MLIP / MD / AFM)')}</h2>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="control-group">
                <label className="control-label">{t('入力値', 'Input Value')}</label>
                <input type="number" step="any" className="sim-select mono" value={forceValue} onChange={(e) => setForceValue(e.target.value)} />
              </div>
              <div className="control-group">
                <label className="control-label">{t('入力単位', 'Input Unit')}</label>
                <select className="sim-select" value={forceUnit} onChange={(e) => setForceUnit(e.target.value as ForceUnit)}>
                  {FORCE_LABELS.map((u) => (
                    <option key={u.id} value={u.id}>{u.unit}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="preset-row">
              <button className="btn-secondary btn-sm" onClick={() => { setForceUnit('eVA'); setForceValue('0.01'); }}>{t('精密 DFT 緩和 (0.01 eV/Å)', 'Tight DFT opt (0.01 eV/Å)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setForceUnit('eVA'); setForceValue('0.05'); }}>{t('MLIP 目標 RMSE (50 meV/Å)', 'MLIP target RMSE (50 meV/Å)')}</button>
              <button className="btn-secondary btn-sm" onClick={() => { setForceUnit('kJmolnm'); setForceValue('1000'); }}>{t('GROMACS emtol (1000 kJ/mol/nm)', 'GROMACS emtol (1000 kJ/mol/nm)')}</button>
            </div>
            {forceTable && (
              <div style={{ overflowX: 'auto' }}>
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>{t('単位', 'Unit')}</th>
                      <th>{t('換算値', 'Converted Value')}</th>
                      <th>{t('主な使用箇所', 'Primary Usage')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forceTable.map((row) => (
                      <tr key={row.id}>
                        <td><strong>{row.unit}</strong></td>
                        <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{formatNum(row.converted)}</td>
                        <td className="text-secondary" style={{ fontSize: '0.84rem' }}>{isEn ? row.noteEn : row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid-2" style={{ gap: 16 }}>
            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ margin: 0 }}>{t('粘度換算（MD ⇄ CFD / 実験粘度計）', 'Viscosity (MD ⇄ CFD / Viscometer)')}</h3>
              <div className="grid-2" style={{ gap: 8 }}>
                <input type="number" step="any" className="sim-select mono" value={viscValue} onChange={(e) => setViscValue(e.target.value)} />
                <select className="sim-select" value={viscUnit} onChange={(e) => setViscUnit(e.target.value as ViscUnit)}>
                  <option value="mPas">mPa·s (cP)</option>
                  <option value="Pas">Pa·s (SI / CFD)</option>
                  <option value="Poise">Poise (P)</option>
                </select>
              </div>
              <div className="preset-row">
                <button className="btn-ghost btn-sm" onClick={() => { setViscUnit('mPas'); setViscValue('0.89'); }}>{t('純水 25℃ (0.89 cP)', 'Water 25°C (0.89 cP)')}</button>
                <button className="btn-ghost btn-sm" onClick={() => { setViscUnit('mPas'); setViscValue('950'); }}>{t('グリセリン (950 cP)', 'Glycerol (950 cP)')}</button>
              </div>
              {viscValPas !== null && (
                <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  <div className="metric-box"><div className="metric-box-label">mPa·s (cP)</div><div className="metric-box-val" style={{ fontSize: '1.0rem', color: 'var(--accent)' }}>{formatNum(viscValPas / 1e-3)}</div></div>
                  <div className="metric-box"><div className="metric-box-label">Pa·s (SI)</div><div className="metric-box-val" style={{ fontSize: '1.0rem', color: 'var(--emerald)' }}>{formatNum(viscValPas)}</div></div>
                  <div className="metric-box"><div className="metric-box-label">Poise (P)</div><div className="metric-box-val" style={{ fontSize: '1.0rem', color: 'var(--violet)' }}>{formatNum(viscValPas / 0.1)}</div></div>
                </div>
              )}
            </section>

            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ margin: 0 }}>{t('拡散係数換算（MD MSD ⇄ PFG-NMR 実験）', 'Diffusivity (MD MSD ⇄ PFG-NMR Experiment)')}</h3>
              <div className="grid-2" style={{ gap: 8 }}>
                <input type="number" step="any" className="sim-select mono" value={diffValue} onChange={(e) => setDiffValue(e.target.value)} />
                <select className="sim-select" value={diffUnit} onChange={(e) => setDiffUnit(e.target.value as DiffUnit)}>
                  <option value="A2ps">Å²/ps (LAMMPS / ASE)</option>
                  <option value="nm2ns">nm²/ns (GROMACS)</option>
                  <option value="cm2s">cm²/s (NMR / Chem.)</option>
                  <option value="m2s">m²/s (SI / CFD)</option>
                </select>
              </div>
              <div className="preset-row">
                <button className="btn-ghost btn-sm" onClick={() => { setDiffUnit('A2ps'); setDiffValue('0.23'); }}>{t('水 25℃ (0.23 Å²/ps)', 'Water 25°C (0.23 Å²/ps)')}</button>
                <button className="btn-ghost btn-sm" onClick={() => { setDiffUnit('cm2s'); setDiffValue('1e-6'); }}>{t('Li⁺ 電解液 (10⁻⁶ cm²/s)', 'Li⁺ electrolyte (10⁻⁶ cm²/s)')}</button>
              </div>
              {diffValM2s !== null && (
                <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                  <div className="metric-box"><div className="metric-box-label">Å²/ps</div><div className="metric-box-val" style={{ fontSize: '0.98rem', color: 'var(--accent)' }}>{formatNum(diffValM2s / 1e-8)}</div></div>
                  <div className="metric-box"><div className="metric-box-label">nm²/ns</div><div className="metric-box-val" style={{ fontSize: '0.98rem', color: 'var(--emerald)' }}>{formatNum(diffValM2s / 1e-9)}</div></div>
                  <div className="metric-box"><div className="metric-box-label">cm²/s</div><div className="metric-box-val" style={{ fontSize: '0.98rem', color: 'var(--amber)' }}>{formatNum(diffValM2s / 1e-4)}</div></div>
                  <div className="metric-box"><div className="metric-box-label">m²/s (SI)</div><div className="metric-box-val" style={{ fontSize: '0.98rem', color: 'var(--violet)' }}>{formatNum(diffValM2s)}</div></div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* 5. ELECTRIC / DIPOLE / COSMO SIGMA / IONIC CONDUCTIVITY */}
      {tab === 'electric' && (
        <div className="grid-3" style={{ gap: 16 }}>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ margin: 0 }}>{t('双極子モーメント', 'Dipole Moment')}</h3>
            <p className="text-muted" style={{ fontSize: '0.78rem', margin: 0 }}>{t('DFT 極性・誘電率・マイクロ波応答', 'DFT polarity, dielectric & microwave response')}</p>
            <input type="number" step="any" className="sim-select mono" value={dipValue} onChange={(e) => setDipValue(e.target.value)} />
            <select className="sim-select" value={dipUnit} onChange={(e) => setDipUnit(e.target.value as DipoleUnit)}>
              <option value="Debye">Debye (D)</option>
              <option value="eA">e·Å</option>
              <option value="eBohr">e·Bohr (a.u.)</option>
              <option value="Cm">C·m (SI)</option>
            </select>
            <button className="btn-ghost btn-sm" onClick={() => { setDipUnit('Debye'); setDipValue('1.85'); }}>{t('水分子 (1.85 D)', 'Water molecule (1.85 D)')}</button>
            {dipValD !== null && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }} className="mono">
                <div>Debye: <strong className="text-accent">{formatNum(dipValD)} D</strong></div>
                <div>e·Å: <strong>{formatNum(dipValD / DEBYE_PER_DIPOLE.eA)}</strong></div>
                <div>e·Bohr: <strong>{formatNum(dipValD / DEBYE_PER_DIPOLE.eBohr)}</strong></div>
                <div>C·m: <strong>{formatNum(dipValD / DEBYE_PER_DIPOLE.Cm)}</strong></div>
              </div>
            )}
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ margin: 0 }}>{t('表面電荷密度 σ（COSMO）', 'Surface Charge σ (COSMO)')}</h3>
            <p className="text-muted" style={{ fontSize: '0.78rem', margin: 0 }}>{t('COSMO-RS σ-profile / 電気化学界面', 'COSMO-RS σ-profile & electrochemical interfaces')}</p>
            <input type="number" step="any" className="sim-select mono" value={sigValue} onChange={(e) => setSigValue(e.target.value)} />
            <select className="sim-select" value={sigUnit} onChange={(e) => setSigUnit(e.target.value as ChargeDensUnit)}>
              <option value="eA2">e/Å² (COSMO-RS)</option>
              <option value="enm2">e/nm²</option>
              <option value="Cm2">C/m² (SI)</option>
              <option value="uCcm2">μC/cm² (Electrochem.)</option>
            </select>
            <button className="btn-ghost btn-sm" onClick={() => { setSigUnit('eA2'); setSigValue('0.0084'); }}>{t('水素結合閾値 σ_hb (0.0084 e/Å²)', 'H-bond cutoff σ_hb (0.0084 e/Å²)')}</button>
            {sigValEA2 !== null && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }} className="mono">
                <div>e/Å²: <strong className="text-accent">{formatNum(sigValEA2)}</strong></div>
                <div>e/nm²: <strong>{formatNum(sigValEA2 / EA2_PER_SIGMA.enm2)}</strong></div>
                <div>C/m²: <strong>{formatNum(sigValEA2 / EA2_PER_SIGMA.Cm2)}</strong></div>
                <div>μC/cm²: <strong>{formatNum(sigValEA2 / EA2_PER_SIGMA.uCcm2)}</strong></div>
              </div>
            )}
          </section>

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ margin: 0 }}>{t('イオン・電気伝導率 σ_ion', 'Ionic / Electrical Conductivity')}</h3>
            <p className="text-muted" style={{ fontSize: '0.78rem', margin: 0 }}>{t('全固体電池・電解液 MD / FEM オーム損', 'Solid electrolytes, liquid MD & FEM ohmic loss')}</p>
            <input type="number" step="any" className="sim-select mono" value={condValue} onChange={(e) => setCondValue(e.target.value)} />
            <select className="sim-select" value={condUnit} onChange={(e) => setCondUnit(e.target.value as CondUnit)}>
              <option value="mScm">mS/cm (Battery standard)</option>
              <option value="Sm">S/m (SI / COMSOL)</option>
              <option value="Scm">S/cm</option>
            </select>
            <button className="btn-ghost btn-sm" onClick={() => { setCondUnit('mScm'); setCondValue('10.0'); }}>{t('電解液目安 (10 mS/cm = 1 S/m)', 'Electrolyte benchmark (10 mS/cm)')}</button>
            {condValSm !== null && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }} className="mono">
                <div>mS/cm: <strong className="text-accent">{formatNum(condValSm / SM_PER_COND.mScm)}</strong></div>
                <div>S/m (SI): <strong>{formatNum(condValSm)}</strong></div>
                <div>S/cm: <strong>{formatNum(condValSm / SM_PER_COND.Scm)}</strong></div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 6. PRESSURE / STRESS */}
      {tab === 'pressure' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0 }}>{t('圧力・応力単位一括換算（CFD / MD / DFT・MLIP）', 'Batch Pressure & Stress Conversion (CFD / MD / DFT / MLIP)')}</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="control-group">
              <label className="control-label">{t('入力値', 'Input Value')}</label>
              <input type="number" step="any" className="sim-select mono" value={pValue} onChange={(e) => setPValue(e.target.value)} />
            </div>
            <div className="control-group">
              <label className="control-label">{t('入力単位', 'Input Unit')}</label>
              <select className="sim-select" value={pUnit} onChange={(e) => setPUnit(e.target.value as PressureUnit)}>
                {PRESSURE_LABELS.map((u) => (
                  <option key={u.id} value={u.id}>{u.unit} ({isEn ? u.nameEn : u.name})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('atm'); setPValue('1.0'); }}>{t('1 atm（標準大気圧）', '1 atm (Standard atmosphere)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('GPa'); setPValue('1.0'); }}>{t('1 GPa（高圧結晶）', '1 GPa (High-pressure crystal)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('eVA3'); setPValue('0.01'); }}>{t('0.01 eV/Å³ (VASP/ASE)', '0.01 eV/Å³ (VASP/ASE)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setPUnit('bar'); setPValue('100'); }}>{t('100 bar（高圧ガス吸着）', '100 bar (High-pressure gas adsorption)')}</button>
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
                      <td><strong>{row.unit}</strong> <span className="text-muted">({isEn ? row.nameEn : row.name})</span></td>
                      <td className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{formatNum(row.converted)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <><strong>MLIP / DFT Stress Unit Note:</strong> 1 eV/Å³ ≈ 160.2177 GPa (VASP / ASE). GROMACS NPT barostats use bar, LAMMPS <code>real</code> units use atm, and CFD ΔP uses Pa.</>
            ) : (
              <><strong>MLIP・DFT の応力単位メモ：</strong> VASP / ASE 等で出る 1 eV/Å³ ≈ 160.2177 GPa。GROMACS NPT 圧浴は bar、LAMMPS real 単位系は atm、CFD の圧力損失 ΔP は Pa が標準です。</>
            )}
          </div>
        </section>
      )}

      {/* 7. MICROWAVE */}
      {tab === 'microwave' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0 }}>{t('マイクロ波 浸透深さ D_p・媒質内波長・FEM メッシュサイズ計算', 'Microwave Penetration Depth D_p, Medium Wavelength & FEM Mesh Size')}</h2>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(2.45); setMwEpsR(78.0); setMwTanD(0.12); }}>{t('純水 (2.45 GHz, 25℃)', 'Pure water (2.45 GHz, 25 °C)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(2.45); setMwEpsR(8.5); setMwTanD(0.72); }}>{t('エタノール (2.45 GHz)', 'Ethanol (2.45 GHz)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(0.915); setMwEpsR(78.0); setMwTanD(0.05); }}>{t('純水 (915 MHz 工業帯)', 'Pure water (915 MHz ISM band)')}</button>
            <button className="btn-secondary btn-sm" onClick={() => { setMwFreq(2.45); setMwEpsR(1.89); setMwTanD(0.0002); }}>{t('n-ヘキサン (無極性)', 'n-Hexane (nonpolar)')}</button>
          </div>
          <div className="grid-3" style={{ gap: 12 }}>
            <div className="control-group">
              <label className="control-label">{t('周波数 f (GHz)', 'Frequency f (GHz)')}</label>
              <input type="number" step="0.05" className="sim-select mono" value={mwFreq} onChange={(e) => setMwFreq(Math.max(0.1, parseFloat(e.target.value) || 2.45))} />
            </div>
            <div className="control-group">
              <label className="control-label">{t("比誘電率 ε'", "Relative permittivity ε'")}</label>
              <input type="number" step="0.5" className="sim-select mono" value={mwEpsR} onChange={(e) => setMwEpsR(Math.max(1, parseFloat(e.target.value) || 1))} />
            </div>
            <div className="control-group">
              <label className="control-label">{t('誘電正接 tan δ', 'Loss tangent tan δ')}</label>
              <input type="number" step="0.01" className="sim-select mono" value={mwTanD} onChange={(e) => setMwTanD(Math.max(0.0001, parseFloat(e.target.value) || 0.001))} />
            </div>
          </div>
          <div className="metric-grid">
            <div className="metric-box"><div className="metric-box-label">{t("誘電損失 ε''", "Dielectric loss ε''")}</div><div className="metric-box-val" style={{ color: 'var(--amber)' }}>{mwCalc.epsDoublePrime.toFixed(3)}</div></div>
            <div className="metric-box"><div className="metric-box-label">{t('電力浸透深さ D_p', 'Power penetration depth D_p')}</div><div className="metric-box-val" style={{ color: 'var(--accent)' }}>{Number.isFinite(mwCalc.dpCm) && mwCalc.dpCm < 999 ? `${mwCalc.dpCm.toFixed(2)} cm` : '>999 cm'}</div></div>
            <div className="metric-box"><div className="metric-box-label">{t('媒質内波長 λ_m', 'Medium wavelength λ_m')}</div><div className="metric-box-val" style={{ color: 'var(--emerald)' }}>{mwCalc.lambdaMedCm.toFixed(2)} cm</div></div>
            <div className="metric-box"><div className="metric-box-label">{t('推奨 FEM メッシュ (λ_m/8)', 'Recommended FEM mesh (λ_m/8)')}</div><div className="metric-box-val" style={{ color: 'var(--violet)' }}>≤ {mwCalc.meshMaxMm.toFixed(2)} mm</div></div>
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <><strong>FEM Design Note:</strong> Free-space wavelength λ₀ = {mwCalc.lambda0Cm.toFixed(2)} cm, electric-field skin depth δ = 2 D_p = {Number.isFinite(mwCalc.skinCm) && mwCalc.skinCm < 999 ? `${mwCalc.skinCm.toFixed(2)} cm` : '>999 cm'}. Keep maximum element size ≤ λ_m/6 to λ_m/10 (target ≤ {mwCalc.meshMaxMm.toFixed(2)} mm).</>
            ) : (
              <><strong>FEM 設計メモ：</strong> 自由空間波長 λ₀ = {mwCalc.lambda0Cm.toFixed(2)} cm、電場表皮深さ δ = 2 D_p = {Number.isFinite(mwCalc.skinCm) && mwCalc.skinCm < 999 ? `${mwCalc.skinCm.toFixed(2)} cm` : '>999 cm'}。電磁波 FEM では媒質内波長 λ_m の 1/6〜1/10（上記目安 ≤ {mwCalc.meshMaxMm.toFixed(2)} mm）以下にメッシュを切るのが精度確保の基本です。</>
            )}
          </div>
        </section>
      )}

      {/* 8. COMPUTE COST ESTIMATOR (A-2) */}
      {tab === 'compute' && <ComputeCostEstimator />}
    </GlossaryScope>
  );
};
