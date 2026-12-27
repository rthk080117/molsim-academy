import { PageId } from '../types';

export interface CodeTemplate {
  id: string;
  software: string;
  softwareEn?: string;
  domain: string;
  domainEn?: string;
  filename: string;
  license: string;
  licenseEn: string;
  summary: string;
  summaryEn: string;
  code: string;
  codeEn: string;
}

export const CODE_TEMPLATES: CodeTemplate[] = [
  {
    id: 'gromacs-mdp',
    software: 'GROMACS (MD)',
    domain: 'MD',
    filename: 'nvt_prod.mdp',
    license: '無償 OSS (LGPL)',
    licenseEn: 'Free OSS (LGPL)',
    summary: 'NVT 温度制御・PME 静電・LINCS 水素結合拘束を用いた標準的な 2 fs 古典 MD 設定ファイル。',
    summaryEn: 'Standard 2 fs classical MD input using NVT temperature coupling, PME electrostatics, and LINCS H-bond constraints.',
    code: `; GROMACS 標準 NVT 分子動力学設定 (dt = 2 fs)
integrator  = md        ; Leap-frog (Verlet系) 時間積分
dt          = 0.002     ; 時間刻み 2 fs (水素結合拘束あり)
nsteps      = 500000    ; 総ステップ数 = 1 ns

; 非結合相互作用（カットオフ + PME長距離静電）
cutoff-scheme = Verlet
rcoulomb      = 1.0     ; クーロン実空間カットオフ (nm)
rvdw          = 1.0     ; Lennard-Jones カットオフ (nm)
coulombtype   = PME     ; Particle Mesh Ewald 長距離静電和
DispCorr      = EnerPres; LJ テール分散補正

; 温度制御（厳密なカノニカル分布を生成する V-rescale / Bussi熱浴）
tcoupl      = V-rescale
tc-grps     = System
tau_t       = 0.1       ; 緩和時間 (ps)
ref_t       = 300       ; 目標温度 (K)

; 水素原子を含む結合長を拘束して dt = 2 fs を安定化
constraints = h-bonds
constraint_algorithm = lincs`,
    codeEn: `; Standard GROMACS NVT molecular dynamics settings (dt = 2 fs)
integrator  = md        ; Leap-frog (Verlet-family) integrator
dt          = 0.002     ; Time step 2 fs (with H-bond constraints)
nsteps      = 500000    ; Total steps = 1 ns

; Nonbonded interactions (cutoff + PME long-range electrostatics)
cutoff-scheme = Verlet
rcoulomb      = 1.0     ; Real-space Coulomb cutoff (nm)
rvdw          = 1.0     ; Lennard-Jones cutoff (nm)
coulombtype   = PME     ; Particle Mesh Ewald summation
DispCorr      = EnerPres; LJ long-range dispersion correction

; Thermostat (V-rescale / Bussi generating the exact canonical ensemble)
tcoupl      = V-rescale
tc-grps     = System
tau_t       = 0.1       ; Coupling time constant (ps)
ref_t       = 300       ; Target temperature (K)

; Constrain bonds involving H atoms to stabilize dt = 2 fs
constraints = h-bonds
constraint_algorithm = lincs`,
  },
  {
    id: 'lammps-in',
    software: 'LAMMPS (MD)',
    domain: 'MD',
    filename: 'in.lj_liquid',
    license: '無償 OSS (GPL)',
    licenseEn: 'Free OSS (GPL)',
    summary: 'Lennard-Jones 液体の Nosé-Hoover NVT 実行＋動径分布関数 g(r) と MSD（拡散係数用）を出力する最小スクリプト。',
    summaryEn: 'Minimal script running Nosé–Hoover NVT MD of a Lennard-Jones fluid while computing radial distribution g(r) and MSD.',
    code: `# LAMMPS 最小 3D Lennard-Jones 流体 MD スクリプト
units           lj
atom_style      atomic
lattice         fcc 0.80
region          box block 0 6 0 6 0 6
create_box      1 box
create_atoms    1 box
mass            1 1.0

pair_style      lj/cut 2.5
pair_coeff      1 1 1.0 1.0 2.5

velocity        all create 1.2 87287 loop geom
fix             1 all nvt temp 1.2 1.2 0.5   # Nosé-Hoover 熱浴

# 動径分布関数 g(r) と 平均二乗変位 MSD の計測
compute         myRDF all rdf 50
compute         myMSD all msd
thermo_style    custom step temp pe ke etotal c_myMSD[4]
thermo          200

timestep        0.005
run             5000`,
    codeEn: `# Minimal LAMMPS 3D Lennard-Jones fluid MD script
units           lj
atom_style      atomic
lattice         fcc 0.80
region          box block 0 6 0 6 0 6
create_box      1 box
create_atoms    1 box
mass            1 1.0

pair_style      lj/cut 2.5
pair_coeff      1 1 1.0 1.0 2.5

velocity        all create 1.2 87287 loop geom
fix             1 all nvt temp 1.2 1.2 0.5   # Nosé-Hoover thermostat

# Measure radial distribution function g(r) and mean squared displacement (MSD)
compute         myRDF all rdf 50
compute         myMSD all msd
thermo_style    custom step temp pe ke etotal c_myMSD[4]
thermo          200

timestep        0.005
run             5000`,
  },
  {
    id: 'qe-in',
    software: 'Quantum ESPRESSO (DFT)',
    domain: 'DFT',
    filename: 'si_scf.in',
    license: '無償 OSS (GPL)',
    licenseEn: 'Free OSS (GPL)',
    summary: '平面波基底＋PBE 汎関数による結晶シリコンの自己無撞着（SCF）エネルギー計算入力。',
    summaryEn: 'Self-consistent field (SCF) ground-state energy input for crystalline silicon with plane waves and PBE.',
    code: `&CONTROL
  calculation = 'scf'       ! 基底状態電子密度のSCF計算
  prefix      = 'silicon'
  pseudo_dir  = './pseudo/'
/
&SYSTEM
  ibrav = 2, celldm(1) = 10.26, nat = 2, ntyp = 1
  ecutwfc = 45.0            ! 波動関数の平面波カットオフ (Ry)
  ecutrho = 360.0           ! 電子密度カットオフ (Ry)
/
&ELECTRONS
  conv_thr    = 1.0d-8      ! SCF 収束閾値
  mixing_beta = 0.7         ! 密度ミキシング係数 α
/
ATOMIC_SPECIES
  Si  28.086  Si.pbe-n-rrkjus_psl.1.0.0.UPF
ATOMIC_POSITIONS (alat)
  Si 0.00 0.00 0.00
  Si 0.25 0.25 0.25
K_POINTS automatic
  6 6 6 0 0 0               ! Monkhorst-Pack k点メッシュ`,
    codeEn: `&CONTROL
  calculation = 'scf'       ! Ground-state self-consistent field calculation
  prefix      = 'silicon'
  pseudo_dir  = './pseudo/'
/
&SYSTEM
  ibrav = 2, celldm(1) = 10.26, nat = 2, ntyp = 1
  ecutwfc = 45.0            ! Wavefunction plane-wave cutoff (Ry)
  ecutrho = 360.0           ! Charge-density cutoff (Ry)
/
&ELECTRONS
  conv_thr    = 1.0d-8      ! SCF convergence threshold
  mixing_beta = 0.7         ! Density mixing parameter α
/
ATOMIC_SPECIES
  Si  28.086  Si.pbe-n-rrkjus_psl.1.0.0.UPF
ATOMIC_POSITIONS (alat)
  Si 0.00 0.00 0.00
  Si 0.25 0.25 0.25
K_POINTS automatic
  6 6 6 0 0 0               ! Monkhorst-Pack k-point grid`,
  },
  {
    id: 'orca-cosmo',
    software: 'ORCA → openCOSMO-RS (DFT + COSMO)',
    domain: 'COSMO-RS / SAC',
    filename: 'ethanol_cosmo.inp',
    license: 'ORCA: 学術無償 / openCOSMO-RS: OSS',
    licenseEn: 'ORCA: Academic Free / openCOSMO-RS: OSS',
    summary: 'BP86 / def2-TZVP + CPCM（完全導体極限）で分子構造を最適化し、COSMO-RS 用の表面電荷ファイルを生成する入力例。',
    summaryEn: 'Geometry optimization at BP86/def2-TZVP with ideal-conductor CPCM to generate surface-charge files for COSMO-RS.',
    code: `# ORCA 6 入力例: BP86/def2-TZVP + CPCM(無限誘電率) で .cpcm 生成
! BP86 def2-TZVP def2/J Opt CPCM

%cpcm
  epsilon 1e9               # 完全導体極限 (ε -> ∞) 近似
  surfacetype vdw_gaussian
end

* xyz 0 1
  C  -1.187  -0.215   0.000
  C   0.312   0.047   0.000
  O   0.985  -1.198   0.000
  H   1.928  -1.023   0.000
  H  -1.694   0.752   0.000
  H  -1.564  -0.742   0.880
  H  -1.564  -0.742  -0.880
  H   0.665   0.594  -0.880
  H   0.665   0.594   0.880
*`,
    codeEn: `# ORCA 6 input: BP86/def2-TZVP + CPCM (infinite permittivity) to generate .cpcm
! BP86 def2-TZVP def2/J Opt CPCM

%cpcm
  epsilon 1e9               # Ideal-conductor limit (ε -> ∞)
  surfacetype vdw_gaussian
end

* xyz 0 1
  C  -1.187  -0.215   0.000
  C   0.312   0.047   0.000
  O   0.985  -1.198   0.000
  H   1.928  -1.023   0.000
  H  -1.694   0.752   0.000
  H  -1.564  -0.742   0.880
  H  -1.564  -0.742  -0.880
  H   0.665   0.594  -0.880
  H   0.665   0.594   0.880
*`,
  },
  {
    id: 'cosmosac-py',
    software: 'NIST COSMO-SAC (Python)',
    domain: 'COSMO-RS / SAC',
    filename: 'run_cosmosac.py',
    license: '無償 OSS (NIST Public Domain)',
    licenseEn: 'Free OSS (NIST Public Domain)',
    summary: 'cCOSMO（usnistgov/COSMOSAC）を用いてエタノール＋水系の活量係数 ln γ を計算する最小 Python 例。',
    summaryEn: 'Minimal Python example computing activity coefficients ln γ of an ethanol + water mixture with cCOSMO (usnistgov/COSMOSAC).',
    code: `import cCOSMO

# 1. NIST COSMO-SAC データベース読み込み
db = cCOSMO.DelawareProfileDatabase("./profiles/UD/sigma3/", "./profiles/UD/complist.txt")
identifiers = [db.normalize_identifier("ethanol"), db.normalize_identifier("water")]

# 2. COSMO-SAC-2010 / dsp モデル初期化
model = cCOSMO.COSMO3(identifiers, db)

# 3. 298.15 K, モル分率 x = [0.2, 0.8] で活量係数計算
T = 298.15
z = [0.2, 0.8]
ln_gamma_comb = model.get_lngamma_comb(T, z)
ln_gamma_resid = model.get_lngamma_resid(T, z)
print("ln(gamma) total:", [c + r for c, r in zip(ln_gamma_comb, ln_gamma_resid)])`,
    codeEn: `import cCOSMO

# 1. Load NIST COSMO-SAC sigma-profile database
db = cCOSMO.DelawareProfileDatabase("./profiles/UD/sigma3/", "./profiles/UD/complist.txt")
identifiers = [db.normalize_identifier("ethanol"), db.normalize_identifier("water")]

# 2. Initialize COSMO-SAC-2010 / dsp model
model = cCOSMO.COSMO3(identifiers, db)

# 3. Compute activity coefficients at 298.15 K, mole fraction z = [0.2, 0.8]
T = 298.15
z = [0.2, 0.8]
ln_gamma_comb = model.get_lngamma_comb(T, z)
ln_gamma_resid = model.get_lngamma_resid(T, z)
print("ln(gamma) total:", [c + r for c, r in zip(ln_gamma_comb, ln_gamma_resid)])`,
  },
  {
    id: 'comsol-checklist',
    software: 'COMSOL Multiphysics (マイクロ波×CFD)',
    softwareEn: 'COMSOL Multiphysics (Microwave × CFD)',
    domain: 'FEM / CFD / 電磁波',
    domainEn: 'FEM / CFD / Electromagnetics',
    filename: 'microwave_cfd_workflow.txt',
    license: '有償 (商用 / 学術)',
    licenseEn: 'Paid (Commercial / Academic)',
    summary: 'COMSOL でマイクロ波加熱（RF Module）＋層流 CFD＋伝熱を安定に連成させる標準手順チェックリスト。',
    summaryEn: 'Standard setup checklist for stably coupling microwave heating (RF Module), laminar CFD, and heat transfer in COMSOL.',
    code: `[COMSOL マイクロ波 × CFD 連成セットアップ手順]
1. 物理インターフェース追加:
   - Electromagnetic Waves, Frequency Domain (emw)  [2.45 GHz ポート設定]
   - Laminar Flow (spf)                             [入口流速 u_in, 出口 p=0]
   - Heat Transfer in Fluids (ht)                   [入口温度 T_in, 壁放熱]
2. マルチフィジックス連成ノード:
   - Electromagnetic Heating (emh1): emw の Q_e を ht の発熱源に結合
   - Nonisothermal Flow (nitf1): spf の流速 u を ht の対流項に結合
3. 材料物性（MD / DFT / 実験データから入力）:
   - 複素比誘電率 eps_r(T) = eps'(T) - j*eps''(T)
   - 密度 rho(T), 粘度 mu(T), 熱伝導率 k(T), 定圧比熱 Cp(T)
4. メッシュ要件:
   - 誘電体内の最大メッシュサイズ <= (λ_medium / 6) を必ず確保！
   - 流路壁面には境界層メッシュ（Boundary Layers）を追加
5. スタディ:
   - Frequency-Transient（周波数領域EM + 時間発展熱流動を逐次更新）`,
    codeEn: `[COMSOL Microwave × CFD Coupled Setup Checklist]
1. Add Physics Interfaces:
   - Electromagnetic Waves, Frequency Domain (emw)  [2.45 GHz port excitation]
   - Laminar Flow (spf)                             [inlet velocity u_in, outlet p = 0]
   - Heat Transfer in Fluids (ht)                   [inlet T_in, wall convection]
2. Add Multiphysics Coupling Nodes:
   - Electromagnetic Heating (emh1): couple emw loss Q_e into ht heat source
   - Nonisothermal Flow (nitf1): couple spf velocity u into ht advection
3. Material Properties (from MD / DFT / experiments):
   - Complex relative permittivity eps_r(T) = eps'(T) - j*eps''(T)
   - Density rho(T), viscosity mu(T), thermal conductivity k(T), heat capacity Cp(T)
4. Mesh Requirements:
   - Enforce max element size inside dielectric <= (λ_medium / 6)!
   - Add Boundary Layer elements along channel walls
5. Study:
   - Frequency-Transient (frequency-domain EM updated with transient thermofluids)`,
  },
  {
    id: 'ml-mi-py',
    software: 'scikit-learn / LightGBM / Optuna / SHAP (Python)',
    domain: '機械学習 / MI',
    domainEn: 'ML / MI',
    filename: 'mi_pipeline.py',
    license: '無償 OSS (BSD / MIT)',
    licenseEn: 'Free OSS (BSD / MIT)',
    summary: 'スキャフォールド/グループ交差検証・LightGBM 回帰・SHAP 特徴量解釈を組み合わせた MI 標準パイプライン。',
    summaryEn: 'Standard materials-informatics pipeline combining scaffold/group cross-validation, LightGBM regression, and TreeSHAP interpretation.',
    code: `import lightgbm as lgb
import shap
from sklearn.model_selection import GroupKFold, cross_val_score
from sklearn.metrics import root_mean_squared_error

# X: RDKit記述子やCOSMO σ-moments, y: 実測物性, groups: 分子骨格ID
model = lgb.LGBMRegressor(
    n_estimators=300, learning_rate=0.05, num_leaves=15, random_state=42
)

# ランダム分割ではなく骨格グループ分割でデータリークを防止！
gkf = GroupKFold(n_splits=5)
scores = cross_val_score(model, X, y, cv=gkf, groups=groups, scoring="r2")
print(f"5-fold Group CV R^2 = {scores.mean():.3f} ± {scores.std():.3f}")

# 全データで学習し TreeSHAP で各分子記述子の寄与を可視化
model.fit(X, y)
explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(X)
shap.summary_plot(shap_values, X)`,
    codeEn: `import lightgbm as lgb
import shap
from sklearn.model_selection import GroupKFold, cross_val_score
from sklearn.metrics import root_mean_squared_error

# X: RDKit descriptors or COSMO σ-moments, y: measured property, groups: scaffold IDs
model = lgb.LGBMRegressor(
    n_estimators=300, learning_rate=0.05, num_leaves=15, random_state=42
)

# Prevent data leakage using scaffold/group splits instead of random splits!
gkf = GroupKFold(n_splits=5)
scores = cross_val_score(model, X, y, cv=gkf, groups=groups, scoring="r2")
print(f"5-fold Group CV R^2 = {scores.mean():.3f} ± {scores.std():.3f}")

# Fit on full dataset and visualize descriptor contributions with TreeSHAP
model.fit(X, y)
explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(X)
shap.summary_plot(shap_values, X)`,
  },
  {
    id: 'mace-ase-py',
    software: 'MACE + ASE (MLIP-MD)',
    domain: 'MLIP',
    filename: 'run_mace_md.py',
    license: '無償 OSS (MIT)',
    licenseEn: 'Free OSS (MIT)',
    summary: '事前学習済み汎用 MLIP（MACE-MP-0）を ASE に接続し、DFT に近い精度で高速 NVT 分子動力学を実行する最小例。',
    summaryEn: 'Minimal example connecting a pretrained universal MLIP (MACE-MP-0) to ASE for fast, near-DFT-accuracy NVT molecular dynamics.',
    code: `from ase.build import bulk
from ase.md.langevin import Langevin
from ase import units
from mace.calculators import mace_mp

# 1. 構造作成 & 汎用 MLIP カリキュレータ接続 (GPU推奨)
atoms = bulk("Cu", "fcc", a=3.6) * (3, 3, 3)
atoms.calc = mace_mp(model="medium", dispersion=True, device="cuda")

# 2. Langevin 熱浴による NVT-MD (300 K, dt = 1 fs)
dyn = Langevin(atoms, timestep=1.0 * units.fs, temperature_K=300, friction=0.01)
dyn.run(1000)  # DFT の数千倍以上の速度で第一原理級 MD を実行！`,
    codeEn: `from ase.build import bulk
from ase.md.langevin import Langevin
from ase import units
from mace.calculators import mace_mp

# 1. Build structure & attach universal MLIP calculator (GPU recommended)
atoms = bulk("Cu", "fcc", a=3.6) * (3, 3, 3)
atoms.calc = mace_mp(model="medium", dispersion=True, device="cuda")

# 2. NVT-MD with Langevin thermostat (300 K, dt = 1 fs)
dyn = Langevin(atoms, timestep=1.0 * units.fs, temperature_K=300, friction=0.01)
dyn.run(1000)  # Ab initio-grade MD thousands of times faster than DFT!`,
  },
];

export interface TroubleshootingItem {
  id: string;
  domain: string;
  domainEn: string;
  symptom: string;
  symptomEn: string;
  cause: string;
  causeEn: string;
  solution: string;
  solutionEn: string;
  targetPage: PageId;
}

export const TROUBLESHOOT_DOMAIN_EN: Record<string, string> = {
  MD: 'MD',
  DFT: 'DFT',
  'COSMO-RS / SAC': 'COSMO-RS / SAC',
  MC: 'MC',
  'FEM / マイクロ波 / CFD': 'FEM / Microwave / CFD',
  'ML / MI': 'ML / MI',
  MLIP: 'MLIP',
  '反応経路 (NEB)': 'Reaction Paths (NEB)',
  '粗視化 MD / DPD': 'Coarse-Grained MD / DPD',
  'サロゲート / MI': 'Surrogates / MI',
};

export const TROUBLESHOOTING_ITEMS: TroubleshootingItem[] = [
  {
    id: 'ts-md-blowup',
    domain: 'MD',
    domainEn: 'MD',
    symptom: 'MD 計算が開始直後〜途中で NaN / エネルギー爆発（LINCS warning / Lost atoms）で異常終了する',
    symptomEn: 'MD simulation crashes immediately or mid-run with NaN / energy blow-up (LINCS warning / Lost atoms)',
    cause: '初期構造での原子重なり（r → 0 の強い r⁻¹² 斥力）か、時間刻み Δt が最速振動周期（C-H/O-H 伸縮）に対して大きすぎる。',
    causeEn: 'Atomic overlaps in the initial configuration (diverging r⁻¹² repulsion as r → 0), or a timestep Δt too large for the fastest bond vibrations (C–H / O–H stretches).',
    solution: '①必ずエネルギー最小化（EM）→ 弱い拘束付き平衡化を挟む。②水素結合拘束（LINCS/SHAKE）なしで Δt ≤ 1 fs、ありで Δt ≤ 2 fs に制限する。',
    solutionEn: '1) Always run energy minimization (EM) followed by softly restrained equilibration. 2) Keep Δt ≤ 1 fs without H-bond constraints (LINCS/SHAKE), or ≤ 2 fs with constraints.',
    targetPage: 'md',
  },
  {
    id: 'ts-md-thermo',
    domain: 'MD',
    domainEn: 'MD',
    symptom: 'NVT MD で平均温度は合っているのに、熱容量・自由エネルギーや相転移温度が実験とズレる',
    symptomEn: 'Average NVT temperature matches target, yet heat capacity, free energies, or phase-transition temperatures deviate from experiment',
    cause: 'Berendsen 熱浴や単純速度リスケーリングを使用しており、運動エネルギーの揺らぎ（分散）が厳密なカノニカル分布と一致していない。',
    causeEn: 'Using a Berendsen thermostat or simple velocity rescaling suppresses kinetic-energy fluctuations and fails to sample the true canonical ensemble.',
    solution: '平衡化までは Berendsen でもよいが、本計算（Production run）では必ず Nosé-Hoover、Bussi（V-rescale）、または Langevin 熱浴に切り替える。',
    solutionEn: 'Berendsen is fine for initial equilibration, but always switch to Nosé–Hoover, Bussi (V-rescale), or Langevin thermostats for production runs.',
    targetPage: 'md',
  },
  {
    id: 'ts-dft-scf',
    domain: 'DFT',
    domainEn: 'DFT',
    symptom: 'DFT の SCF サイクルが振動を続けて収束しない（特に金属表面・遷移金属錯体）',
    symptomEn: 'DFT SCF cycles oscillate and fail to converge (especially for metal surfaces or transition-metal complexes)',
    cause: 'フェルミ準位付近の軌道エネルギーが近接しており、密度混合率 α が大きすぎると電荷振動（Charge Sloshing）が発生する。',
    causeEn: 'Closely spaced states near the Fermi level cause charge sloshing when the density mixing parameter α is too large.',
    solution: '混合率 α を 0.1–0.2 へ下げ、フェルミ・ディラック等のスメアリング（Smearing）幅を適切に設定し、Kerker 予条件付けや DIIS / Broyden 混合を使う。',
    solutionEn: 'Lower mixing α to 0.1–0.2, apply appropriate electronic smearing (e.g., Fermi–Dirac / Methfessel–Paxton), and enable Kerker preconditioning or DIIS/Broyden mixing.',
    targetPage: 'dft',
  },
  {
    id: 'ts-dft-vdw',
    domain: 'DFT',
    domainEn: 'DFT',
    symptom: '有機分子結晶の格子定数やグラフェンへの物理吸着エネルギーが実験より大幅に弱く出る',
    symptomEn: 'Organic crystal lattice constants or physisorption energies on graphene are severely underestimated vs. experiment',
    cause: '標準の GGA（PBE / BP86 等）や B3LYP は遠距離のロンドン分散力（r⁻⁶）を含んでいない。',
    causeEn: 'Standard GGA functionals (PBE, BP86) and B3LYP lack long-range London dispersion (r⁻⁶) interactions.',
    solution: 'DFT-D3(BJ) / D4 経験分散補正、または vdW-DF などの非局所分散汎関数を必ず有効にする。',
    solutionEn: 'Always enable empirical dispersion corrections such as DFT-D3(BJ) / D4, or use a nonlocal van der Waals functional (vdW-DF).',
    targetPage: 'dft',
  },
  {
    id: 'ts-cosmo-conf',
    domain: 'COSMO-RS / SAC',
    domainEn: 'COSMO-RS / SAC',
    symptom: '柔軟な有機分子（グリコール・医薬品など）の溶解度や活量係数の予測誤差が大きい',
    symptomEn: 'Large solubility or activity-coefficient prediction errors for flexible organic molecules (glycols, APIs, etc.)',
    cause: '分子内水素結合を形成する配座と開いた配座で σ-profile が大きく異なるのに、単一コンフォーマーだけで計算している。',
    causeEn: 'Using a single conformer ignores large σ-profile differences between intramolecularly H-bonded and extended conformations.',
    solution: '複数コンフォーマーを生成して DFT(COSMO) 計算し、溶媒中エネルギーに基づくボルツマン重み付き平均を行う。また汎関数・基底関数の統一を徹底する。',
    solutionEn: 'Generate multiple conformers, run DFT(COSMO) on each, and Boltzmann-weight them in solution; keep the DFT functional and basis strictly consistent with the parameterization.',
    targetPage: 'cosmo',
  },
  {
    id: 'ts-mc-slow',
    domain: 'MC',
    domainEn: 'MC',
    symptom: '臨界点付近や高密度液体で MC の統計量が全く動かず、エラーバーが縮まらない',
    symptomEn: 'MC observables stall near critical points or in dense fluids and error bars refuse to shrink',
    cause: '単一粒子・単一スピン試行では相関長増大による臨界減速や、高密度での挿入失敗（採択率 ≈ 0%）が起きる。',
    causeEn: 'Single-particle/single-spin moves suffer from critical slowing down as correlation length diverges and near-zero insertion acceptance at high density.',
    solution: 'スピン系では Wolff 等のクラスタ更新、鎖状分子・多孔体吸着では Configurational-Bias MC（CBMC）や試行移動幅の動的調整（目標採択率 30–50%）を使う。',
    solutionEn: 'Use cluster updates (e.g., Wolff) for spin models, and Configurational-Bias MC (CBMC) plus adaptive step-size tuning (targeting 30–50% acceptance) for chains and nanoporous adsorption.',
    targetPage: 'mc',
  },
  {
    id: 'ts-fem-mesh',
    domain: 'FEM / マイクロ波 / CFD',
    domainEn: 'FEM / Microwave / CFD',
    symptom: 'マイクロ波の電場分布やホットスポット位置がメッシュサイズを変えるたびに大きく変動する',
    symptomEn: 'Microwave electric-field distribution and hotspot locations shift dramatically whenever mesh size changes',
    cause: '高誘電率媒質（水 ε\'≈78）内では波長 λ_m が自由空間の約 1/9（≈1.4 cm）に縮むため、粗いメッシュでは波を解像できていない。',
    causeEn: 'In high-permittivity media (e.g., water ε\' ≈ 78), wavelength λ_m shrinks by ~9× (to ~1.4 cm), leaving coarse meshes under-resolved.',
    solution: '誘電体内の最大要素サイズを必ず媒質内波長の 1/6 以下（理想は 1/10）に設定し、メッシュ独立性検証（Mesh Independence Study）を実施する。',
    solutionEn: 'Set the maximum element size inside the dielectric to ≤ λ_m/6 (ideally λ_m/10) and perform a mesh independence study.',
    targetPage: 'fem',
  },
  {
    id: 'ts-ml-leak',
    domain: 'ML / MI',
    domainEn: 'ML / MI',
    symptom: '交差検証では R² = 0.96 と超高精度だったのに、新規に合成した化合物では全く当たらない',
    symptomEn: 'Cross-validation reaches R² = 0.96, but predictions fail completely on newly synthesized compounds',
    cause: 'ランダム分割によるデータリーク（構造類似化合物や同一バッチ条件が Train/Test 両方に混入）、または決定木系（RF/GBDT）による訓練範囲外への外挿。',
    causeEn: 'Data leakage from random splitting (near-duplicate analogs or same experimental batch in both train and test) or tree-based models (RF/GBDT) extrapolating outside training support.',
    solution: '分子骨格ごとの Scaffold Split や実験バッチ単位の GroupKFold で再評価し、適用領域（Applicability Domain）外の候補には GPR の不確実性や物理モデルを併用する。',
    solutionEn: 'Re-evaluate with Scaffold Split or batch-level GroupKFold, and combine GPR uncertainty or physics models when evaluating candidates outside the applicability domain.',
    targetPage: 'ml',
  },
  {
    id: 'ts-mlip-extrap',
    domain: 'MLIP',
    domainEn: 'MLIP',
    symptom: 'MLIP-MD を高温・反応条件で長時間回すと、突然原子が異常接近して構造が崩壊する',
    symptomEn: 'Long high-temperature or reactive MLIP-MD trajectories suddenly collapse with unphysical atomic overlaps',
    cause: '学習データに含まれない高エネルギー衝突配置・遷移状態（外挿領域）に入り、ポテンシャル曲面が非物理的な穴（Hole）を形成した。',
    causeEn: 'Trajectory enters unrepresented high-energy collisions or transition states (extrapolation), hitting an unphysical energy "hole" on the learned PES.',
    solution: '複数モデルのアンサンブル分散などで外挿を検知し、不確実な構造を DFT で追加計算して再学習するアクティブラーニングループ（DP-GEN 等）を回す。',
    solutionEn: 'Detect extrapolation via ensemble force variance and run an active-learning loop (e.g., DP-GEN) to label high-uncertainty configurations with DFT and retrain.',
    targetPage: 'mlip',
  },
  {
    id: 'ts-neb-saddle',
    domain: '反応経路 (NEB)',
    domainEn: 'Reaction Paths (NEB)',
    symptom: 'NEB で見つけた遷移状態候補を振動解析したら「虚振動が 2 個以上」または「0 個」になった',
    symptomEn: 'Frequency analysis of an NEB transition-state candidate yields 0 or ≥2 imaginary modes instead of exactly 1',
    cause: 'バンドが曲がった経路でコーナーカッティングを起こしたか、CI-NEB を入れずに鞍点からズレた点（または高次鞍点・対称性拘束点）で止まった。',
    causeEn: 'Corner-cutting along a curved path, or stopping off the saddle point (or on a higher-order/symmetry-constrained saddle) without Climbing-Image NEB.',
    solution: '①Improved Tangent + CI-NEB を有効にして再収束させる。②虚振動が 2 個以上なら余分な虚振動モード方向へ微少変位させて対称性を崩し、Berny/Dimer TS 最適化＋IRC で反応物・生成物への接続を確認する。',
    solutionEn: '1) Re-converge using Improved Tangent + CI-NEB. 2) If ≥2 imaginary modes appear, displace slightly along the extraneous mode to break symmetry, refine with Berny/Dimer TS optimization, and verify connectivity via IRC.',
    targetPage: 'neb',
  },
  {
    id: 'ts-cgmd-timescale',
    domain: '粗視化 MD / DPD',
    domainEn: 'Coarse-Grained MD / DPD',
    symptom: 'Martini 粗視化 MD で計算した拡散係数やミセル形成時間が、実験値より 3〜5 倍速く出る',
    symptomEn: 'Diffusion coefficients or micelle self-assembly times in Martini CG-MD appear 3–5× faster than experiment',
    cause: '粗視化によって原子レベルの摩擦・自由エネルギー障壁の凹凸が滑らかになった結果、実効的なダイナミクスが加速される（粗視化固有の性質）。',
    causeEn: 'Smoothing atomistic degrees of freedom reduces microscopic friction and energy-landscape ruggedness, inherently accelerating effective dynamics.',
    solution: 'Martini 標準のスケーリング則（水・脂質の拡散は概ね 4 倍加速）を考慮して時間軸を解釈し、精密な輸送係数が必要な場合は実験値でキャリブレーションまたは全原子 Backmapping を併用する。',
    solutionEn: 'Interpret time scales using the standard Martini speedup factor (~4× for water/lipid diffusion), and calibrate against experiment or backmap to all-atom MD when quantitative transport coefficients are required.',
    targetPage: 'cgmd',
  },
  {
    id: 'ts-fem-solver',
    domain: 'FEM / マイクロ波 / CFD',
    domainEn: 'FEM / Microwave / CFD',
    symptom: '大規模 3D FEM 解析で直接法（MUMPS/PARDISO）がメモリ不足（Out of Memory）で落ちる、または反復法（GMRES）が収束しない',
    symptomEn: 'Large 3D FEM runs hit Out-of-Memory with direct solvers (MUMPS/PARDISO) or fail to converge with iterative solvers (GMRES)',
    cause: '直接法は 3D でメモリが O(N^1.5〜2) で急増し、一方反復法はマルチフィジックス強連成や高アスペクト比要素で条件数が悪化すると発散しやすい。',
    causeEn: 'Direct solvers scale as O(N^1.5–2) memory in 3D, whereas iterative solvers struggle when strong multiphysics coupling or skewed elements inflate the condition number.',
    solution: '①メモリ不足時は反復法（GMRES + AMG/ILU 予条件）や分離解法（Segregated）へ切替。②反復法が収束しない場合はメッシュ品質（歪度）改善・直接法粗格子予条件・減衰 Newton（Damped Newton）とランプ負荷を導入する。',
    solutionEn: '1) Switch to iterative (GMRES + AMG/ILU preconditioner) or segregated solvers when out of memory. 2) If iterative solvers diverge, improve mesh skewness, add a coarse-grid direct preconditioner, and use damped Newton with load ramping.',
    targetPage: 'fem',
  },
  {
    id: 'ts-fem-thermostress',
    domain: 'FEM / マイクロ波 / CFD',
    domainEn: 'FEM / Microwave / CFD',
    symptom: '熱応力連成解析で固定端の角部だけ応力が異常に高く（メッシュを細かくするほど無限大に）発散する',
    symptomEn: 'In coupled thermo-mechanical FEM, stress at a clamped sharp corner diverges indefinitely as the mesh is refined',
    cause: '完全固定境界と鋭い直角コーナー（応力特異点）が重なっており、線形弾性理論上、角点の応力が理論的に発散している。',
    causeEn: 'A rigid clamped boundary meets a re-entrant sharp corner, creating a theoretical linear-elastic stress singularity.',
    solution: '①角部に実際のフィレット（R 加工）を入れて形状を現実化する。②完全固定ではなく接触・ばね支持・自由膨張（ローラ）境界を見直す。③特異点 1 点のピークではなく実効領域平均や破壊力学（J 積分）で評価する。',
    solutionEn: '1) Model realistic corner fillets (radii). 2) Replace over-constrained fixed boundaries with contact, spring supports, or roller expansion where physical. 3) Evaluate nonlocal averaged stress or fracture mechanics (J-integral) rather than a single singular node.',
    targetPage: 'fem',
  },
  {
    id: 'ts-surrogate-extrap',
    domain: 'サロゲート / MI',
    domainEn: 'Surrogates / MI',
    symptom: 'サロゲートモデル逆設計で見つけた「最適条件」を元の FEM で検算したら、予測と大きくズレた',
    symptomEn: 'The "optimal condition" found by surrogate inverse design disagrees sharply when verified with the original FEM solver',
    cause: '初期学習点（LHS サンプリング）の端・疎な領域でサロゲートが外挿・振動しており、偽の最適値（False Optimum）を拾ってしまった。',
    causeEn: 'The surrogate extrapolated or oscillated in sparse boundary regions of the initial LHS design, producing a false optimum.',
    solution: '最適候補点を必ず高忠実度 FEM で検算し、その結果を訓練データへ追加して再学習する「アクティブ・サロゲート最適化（ベイズ最適化ループ）」を 2〜5 回回す。',
    solutionEn: 'Always verify candidate optima with high-fidelity FEM and append the results to retrain the surrogate over 2–5 active-learning / Bayesian optimization iterations.',
    targetPage: 'surrogate',
  },
  {
    id: 'ts-cfd-yplus',
    domain: 'FEM / マイクロ波 / CFD',
    domainEn: 'FEM / Microwave / CFD',
    symptom: 'RANS 乱流 CFD（k-ε / SST）で圧力損失や壁面熱伝達率が実験と大きく合わない',
    symptomEn: 'RANS turbulence CFD (k-ε / SST) pressure drop or wall heat-transfer coefficient disagrees significantly with experiment',
    cause: '壁面第 1 層メッシュの無次元距離 y⁺ がバッファ層（5 < y⁺ < 30）に落ちており、壁関数と低 Re モデルのどちらも精度が落ちる領域になっている。',
    causeEn: 'First-cell dimensionless wall distance y⁺ falls inside the buffer layer (5 < y⁺ < 30), where neither wall functions nor low-Re wall integration is accurate.',
    solution: '境界層プリズム層（Inflation Layers）を調整し、低 Re 解像なら y⁺ ≤ 1、標準壁関数なら 30 ≤ y⁺ ≤ 300 へ収める。また剥離流れには標準 k-ε ではなく SST k-ω を選ぶ。',
    solutionEn: 'Adjust boundary-layer inflation meshes to keep y⁺ ≤ 1 (wall-resolved) or 30 ≤ y⁺ ≤ 300 (standard wall functions), and prefer SST k-ω over standard k-ε for separated flows.',
    targetPage: 'fem',
  },
];
