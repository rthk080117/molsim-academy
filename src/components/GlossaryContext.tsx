import React, { createContext, useContext, useMemo } from 'react';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { useLanguage } from '../i18n/LanguageContext';
import { GLOSSARY_EN } from '../i18n/glossaryEn';

interface GlossaryContextValue {
  jumpToTerm: (termId: string) => void;
}

const GlossaryContext = createContext<GlossaryContextValue>({
  jumpToTerm: () => {},
});

export const GlossaryProvider: React.FC<{
  onJumpToTerm: (termId: string) => void;
  children: React.ReactNode;
}> = ({ onJumpToTerm, children }) => {
  const value = useMemo(() => ({ jumpToTerm: onJumpToTerm }), [onJumpToTerm]);
  return <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>;
};

export function useGlossaryJump() {
  return useContext(GlossaryContext).jumpToTerm;
}

const TERM_MAP = new Map(GLOSSARY_TERMS.map((t) => [t.id, t]));

interface TermLinkProps {
  id: string;
  children: React.ReactNode;
}

/**
 * Clickable inline hyperlink to a specific Glossary term.
 * Shows a concise definition tooltip on hover and jumps directly to the Glossary card on click.
 */
export const TermLink: React.FC<TermLinkProps> = ({ id, children }) => {
  const jumpToTerm = useGlossaryJump();
  const { isEn } = useLanguage();
  const entry = TERM_MAP.get(id);

  if (!entry) {
    return <>{children}</>;
  }

  const tooltip = isEn
    ? `View in Glossary: ${entry.en} — ${GLOSSARY_EN[id]?.shortDef ?? entry.shortDef}`
    : `用語集で解説を見る: ${entry.term} — ${entry.shortDef}`;

  return (
    <button
      type="button"
      className="glossary-link"
      title={tooltip}
      onClick={(e) => {
        e.stopPropagation();
        jumpToTerm(id);
      }}
    >
      {children}
    </button>
  );
};

// Ordered keyword-to-termId rules for automatic linking in plain-text strings
// (longest / most specific phrases first to prevent partial overlap).
const AUTO_LINK_RULES: { pattern: string; id: string }[] = [
  { pattern: 'グランドカノニカル・モンテカルロ法', id: 'gcmc' },
  { pattern: 'ボルン・オッペンハイマー近似', id: 'born-oppenheimer' },
  { pattern: 'Born-Oppenheimer', id: 'born-oppenheimer' },
  { pattern: 'パウリの排他原理', id: 'pauli-exclusion' },
  { pattern: 'パウリ原理', id: 'pauli-exclusion' },
  { pattern: 'バンドギャップ', id: 'homo-lumo' },
  { pattern: 'フェルミ準位', id: 'homo-lumo' },
  { pattern: '擬ポテンシャル', id: 'pseudopotential-paw' },
  { pattern: 'ヘルマン・ファインマン', id: 'hellmann-feynman' },
  { pattern: 'Hellmann-Feynman', id: 'hellmann-feynman' },
  { pattern: 'Pulay 応力', id: 'hellmann-feynman' },
  { pattern: '零点振動エネルギー', id: 'zpe-phonon' },
  { pattern: '零点エネルギー', id: 'zpe-phonon' },
  { pattern: 'フォノン', id: 'zpe-phonon' },
  { pattern: '虚振動', id: 'zpe-phonon' },
  { pattern: 'エルゴード仮説', id: 'ergodic-hypothesis' },
  { pattern: 'エルゴード性', id: 'ergodic-hypothesis' },
  { pattern: '詳細釣り合い', id: 'detailed-balance' },
  { pattern: '分配関数', id: 'partition-function' },
  { pattern: 'ボルツマン分布', id: 'partition-function' },
  { pattern: 'ヘルムホルツ自由エネルギー', id: 'free-energy' },
  { pattern: 'ギブズ自由エネルギー', id: 'free-energy' },
  { pattern: '化学ポテンシャル', id: 'chemical-potential' },
  { pattern: '熱力学積分', id: 'fep-ti' },
  { pattern: '自由エネルギー摂動', id: 'fep-ti' },
  { pattern: 'Ewald 和', id: 'pme-ewald' },
  { pattern: 'グリーン・久保', id: 'green-kubo' },
  { pattern: 'Green-Kubo', id: 'green-kubo' },
  { pattern: 'ランジュバン', id: 'langevin-md' },
  { pattern: 'Langevin', id: 'langevin-md' },
  { pattern: 'Yeh-Hummer', id: 'stokes-einstein' },
  { pattern: 'ストークス・アインシュタイン', id: 'stokes-einstein' },
  { pattern: '近接リスト', id: 'neighbor-list' },
  { pattern: 'Flory-Huggins', id: 'flory-huggins' },
  { pattern: 'フローリー・ハギンズ', id: 'flory-huggins' },
  { pattern: '溶解度パラメータ', id: 'solubility-parameter' },
  { pattern: 'ガラーキン法', id: 'weak-form-galerkin' },
  { pattern: '弱形式', id: 'weak-form-galerkin' },
  { pattern: 'ペクレ数', id: 'peclet-nusselt' },
  { pattern: 'ヌセルト数', id: 'peclet-nusselt' },
  { pattern: '表皮深さ', id: 'skin-effect' },
  { pattern: '表皮効果', id: 'skin-effect' },
  { pattern: 'ノイマン境界条件', id: 'boundary-conditions' },
  { pattern: 'Dirichlet', id: 'boundary-conditions' },
  { pattern: 'Neumann', id: 'boundary-conditions' },
  { pattern: 'ヤコビアン', id: 'jacobian-hessian' },
  { pattern: 'ヘシアン', id: 'jacobian-hessian' },
  { pattern: '自動微分', id: 'autodiff' },
  { pattern: '特異値分解', id: 'svd-eig' },
  { pattern: '固有値分解', id: 'svd-eig' },
  { pattern: 'バイアス-バリアンス', id: 'bias-variance' },
  { pattern: 'PR-AUC', id: 'roc-pr-f1' },
  { pattern: 'ROC-AUC', id: 'roc-pr-f1' },
  { pattern: '適用領域', id: 'applicability-domain' },
  { pattern: '転移学習', id: 'transfer-learning' },
  { pattern: 'ファインチューニング', id: 'transfer-learning' },
  { pattern: 'StandardScaler', id: 'feature-scaling' },
  { pattern: '特徴量スケーリング', id: 'feature-scaling' },
  { pattern: 'ハミルトニアン・ニューラルネットワーク', id: 'hnn' },
  { pattern: 'Well-Tempered Metadynamics', id: 'metadynamics' },
  { pattern: 'アンブレラサンプリング', id: 'umbrella-sampling' },
  { pattern: 'メタダイナミクス', id: 'metadynamics' },
  { pattern: 'バックマッピング', id: 'backmapping' },
  { pattern: 'ブロック平均法', id: 'block-averaging' },
  { pattern: '速度論的モンテカルロ', id: 'kmc-gillespie' },
  { pattern: 'Gillespie アルゴリズム', id: 'kmc-gillespie' },
  { pattern: 'Wang-Landau', id: 'wang-landau' },
  { pattern: '第一原理分子動力学', id: 'aimd-cpmd' },
  { pattern: 'Car-Parrinello', id: 'aimd-cpmd' },
  { pattern: 'Parrinello-Rahman', id: 'thermostat-barostat' },
  { pattern: 'Nosé-Hoover', id: 'thermostat-barostat' },
  { pattern: '基底関数系', id: 'basis-set' },
  { pattern: '平面波カットオフ', id: 'basis-set' },
  { pattern: 'DFT-D3', id: 'dft-dispersion' },
  { pattern: 'DFT+U', id: 'dft-dispersion' },
  { pattern: 'ハード境界条件', id: 'lagaris-hard-bc' },
  { pattern: '勾配フロー病理', id: 'gradient-pathology' },
  { pattern: '遷移状態理論', id: 'eyring-tst' },
  { pattern: 'MeshGraphNets', id: 'meshgraphnets' },
  { pattern: 'Co-Kriging', id: 'co-kriging' },
  { pattern: 'POD-ROM', id: 'pod-rom' },
  { pattern: 'LOCO-CV', id: 'loco-cv' },
  { pattern: 'データリーク', id: 'loco-cv' },
  { pattern: 'ElasticNet', id: 'l1-elasticnet' },
  { pattern: 'L1 正則化', id: 'l1-elasticnet' },
  { pattern: 'L1正則化', id: 'l1-elasticnet' },
  { pattern: '主成分分析', id: 'knn-pca' },
  { pattern: 'k近傍法', id: 'knn-pca' },
  { pattern: '凸包エネルギー', id: 'ehull' },
  { pattern: 'CGCNN', id: 'cgcnn' },
  { pattern: 'SINDy', id: 'sindy' },
  { pattern: 'L-BFGS', id: 'bfgs-fire' },
  { pattern: 'BFGS', id: 'bfgs-fire' },
  { pattern: 'MS-CG', id: 'ms-cg' },
  { pattern: 'ReaxFF', id: 'manybody-potential' },
  { pattern: 'Tersoff', id: 'manybody-potential' },
  { pattern: 'EAM', id: 'manybody-potential' },
  { pattern: '条件数', id: 'condition-number' },
  { pattern: 'WHAM', id: 'umbrella-sampling' },
  { pattern: 'MBAR', id: 'umbrella-sampling' },
  { pattern: 'WT-MetaD', id: 'metadynamics' },
  { pattern: 'AIMD', id: 'aimd-cpmd' },
  { pattern: 'kMC', id: 'kmc-gillespie' },
  { pattern: 'HNN', id: 'hnn' },
  { pattern: '散逸粒子動力学', id: 'dpd' },
  { pattern: 'Climbing-Image NEB', id: 'neb' },
  { pattern: 'von Mises 応力', id: 'thermal-stress' },
  { pattern: 'von Mises 相当応力', id: 'thermal-stress' },
  { pattern: '粗視化 MD', id: 'cgmd' },
  { pattern: 'Martini 3', id: 'cgmd' },
  { pattern: 'Martini 力場', id: 'cgmd' },
  { pattern: 'CI-NEB', id: 'neb' },
  { pattern: 'NEB 法', id: 'neb' },
  { pattern: '遷移状態', id: 'neb' },
  { pattern: '熱応力', id: 'thermal-stress' },
  { pattern: 'DPD', id: 'dpd' },
  { pattern: 'CG-MD', id: 'cgmd' },
  { pattern: 'NEB', id: 'neb' },
  { pattern: 'Fourier Neural Operator', id: 'fno' },
  { pattern: 'Lennard-Jones ポテンシャル', id: 'lj' },
  { pattern: 'Lennard-Jonesポテンシャル', id: 'lj' },
  { pattern: 'Lennard-Jones', id: 'lj' },
  { pattern: 'Velocity Verlet 法', id: 'verlet' },
  { pattern: 'Velocity Verlet法', id: 'verlet' },
  { pattern: 'Velocity Verlet', id: 'verlet' },
  { pattern: 'Query-by-Committee', id: 'active-learning' },
  { pattern: 'アクティブラーニング', id: 'active-learning' },
  { pattern: '勾配ブースティング決定木', id: 'gbdt' },
  { pattern: 'サポートベクターマシン', id: 'svm' },
  { pattern: 'ニューラルネットワーク', id: 'neural-network' },
  { pattern: 'ニューラルオペレータ', id: 'fno' },
  { pattern: 'グラフニューラルネット', id: 'molecular-descriptor' },
  { pattern: '機械学習ポテンシャル', id: 'mlip' },
  { pattern: '無限希釈活量係数', id: 'activity-coeff' },
  { pattern: '自己無撞着場（SCF）', id: 'scf' },
  { pattern: '自己無撞着（SCF）', id: 'scf' },
  { pattern: '交換相関汎関数', id: 'xc' },
  { pattern: 'ヤコブの梯子', id: 'xc' },
  { pattern: '密度汎関数理論', id: 'dft' },
  { pattern: '分子動力学法', id: 'md' },
  { pattern: '周期境界条件', id: 'pbc' },
  { pattern: '動径分布関数', id: 'rdf' },
  { pattern: '平均二乗変位', id: 'msd' },
  { pattern: '自己拡散係数', id: 'msd' },
  { pattern: 'イジングモデル', id: 'ising' },
  { pattern: 'モンテカルロ法', id: 'mc' },
  { pattern: 'Metropolis', id: 'mc' },
  { pattern: 'サロゲートモデル', id: 'surrogate' },
  { pattern: 'アンサンブル学習', id: 'ensemble-ml' },
  { pattern: 'ランダムフォレスト', id: 'ensemble-ml' },
  { pattern: 'ガウス過程回帰', id: 'gpr' },
  { pattern: 'ベイズ最適化', id: 'bayesian-opt' },
  { pattern: 'レイノルズ数', id: 'reynolds' },
  { pattern: '遮断周波数', id: 'waveguide' },
  { pattern: 'Sパラメータ', id: 'waveguide' },
  { pattern: '誘電損失', id: 'microwave-heating' },
  { pattern: '浸透深さ', id: 'microwave-heating' },
  { pattern: '有限要素メッシュ', id: 'fem-mesh' },
  { pattern: '境界層メッシュ', id: 'fem-mesh' },
  { pattern: 'メッシュ独立性', id: 'fem-mesh' },
  { pattern: 'Newton-Raphson', id: 'fem-solver' },
  { pattern: '予条件付け', id: 'fem-solver' },
  { pattern: '直接法', id: 'fem-solver' },
  { pattern: '反復法', id: 'fem-solver' },
  { pattern: 'MUMPS', id: 'fem-solver' },
  { pattern: 'PARDISO', id: 'fem-solver' },
  { pattern: 'GMRES', id: 'fem-solver' },
  { pattern: '有限要素法', id: 'fem' },
  { pattern: '数値流体力学', id: 'cfd' },
  { pattern: '電荷平衡法', id: 'qeq' },
  { pattern: '4G-HDNNP', id: 'qeq' },
  { pattern: 'E(3) 等変', id: 'equivariance' },
  { pattern: 'E(3)等変', id: 'equivariance' },
  { pattern: '等変メッセージパッシング', id: 'equivariance' },
  { pattern: '等変 GNN', id: 'equivariance' },
  { pattern: '等変GNN', id: 'equivariance' },
  { pattern: 'NequIP', id: 'equivariance' },
  { pattern: 'エバネッセント波', id: 'waveguide' },
  { pattern: 'Navier-Stokes', id: 'cfd' },
  { pattern: 'Kohn-Sham', id: 'dft' },
  { pattern: 'Hohenberg-Kohn', id: 'dft' },
  { pattern: 'Maxwell', id: 'microwave-heating' },
  { pattern: 'COSMO-SAC', id: 'cosmo' },
  { pattern: 'COSMO-RS', id: 'cosmo' },
  { pattern: '導波管', id: 'waveguide' },
  { pattern: 'σ-potential', id: 'sigma-potential' },
  { pattern: 'σ-profile', id: 'sigma-profile' },
  { pattern: '活量係数', id: 'activity-coeff' },
  { pattern: '分子記述子', id: 'molecular-descriptor' },
  { pattern: '誤差逆伝播法', id: 'neural-network' },
  { pattern: 'L2 正則化', id: 'overfitting' },
  { pattern: 'L2正則化', id: 'overfitting' },
  { pattern: '過学習', id: 'overfitting' },
  { pattern: '古典力場', id: 'forcefield' },
  { pattern: 'アンサンブル', id: 'ensemble' },
  { pattern: 'GCMC', id: 'gcmc' },
  { pattern: 'MLIP', id: 'mlip' },
  { pattern: 'PINNs', id: 'pinns' },
  { pattern: 'SHAP', id: 'shap' },
  { pattern: 'GBDT', id: 'gbdt' },
  { pattern: 'LightGBM', id: 'gbdt' },
  { pattern: 'XGBoost', id: 'gbdt' },
  { pattern: 'RANS', id: 'reynolds' },
  { pattern: 'FNO', id: 'fno' },
  { pattern: 'QEq', id: 'qeq' },
  { pattern: 'SCF', id: 'scf' },
  { pattern: 'PBC', id: 'pbc' },
  { pattern: 'MSD', id: 'msd' },
  { pattern: 'COSMO', id: 'cosmo' },
  { pattern: 'DFT', id: 'dft' },
  { pattern: 'CFD', id: 'cfd' },
  { pattern: 'FEM', id: 'fem' },
  { pattern: 'SVM', id: 'svm' },
  { pattern: 'GPR', id: 'gpr' },
  { pattern: '自由エネルギー', id: 'free-energy' },
  { pattern: '境界条件', id: 'boundary-conditions' },
  { pattern: 'LINCS', id: 'lincs-shake' },
  { pattern: 'SHAKE', id: 'lincs-shake' },
  { pattern: 'HOMO', id: 'homo-lumo' },
  { pattern: 'LUMO', id: 'homo-lumo' },
  { pattern: 'PAW', id: 'pseudopotential-paw' },
  { pattern: 'PME', id: 'pme-ewald' },
  { pattern: 'ZPE', id: 'zpe-phonon' },
  { pattern: 'SVD', id: 'svd-eig' },
  { pattern: 'FEP', id: 'fep-ti' },
  { pattern: 'GNN', id: 'molecular-descriptor' },
];

// English keyword-to-termId rules (longest / most specific phrases first).
const AUTO_LINK_RULES_EN: { pattern: string; id: string }[] = [
  { pattern: 'Machine Learning Interatomic Potentials', id: 'mlip' },
  { pattern: 'Born-Oppenheimer', id: 'born-oppenheimer' },
  { pattern: 'Born–Oppenheimer', id: 'born-oppenheimer' },
  { pattern: 'Pauli exclusion', id: 'pauli-exclusion' },
  { pattern: 'Pauli repulsion', id: 'pauli-exclusion' },
  { pattern: 'band gap', id: 'homo-lumo' },
  { pattern: 'Fermi level', id: 'homo-lumo' },
  { pattern: 'pseudopotentials', id: 'pseudopotential-paw' },
  { pattern: 'pseudopotential', id: 'pseudopotential-paw' },
  { pattern: 'Hellmann-Feynman', id: 'hellmann-feynman' },
  { pattern: 'Hellmann–Feynman', id: 'hellmann-feynman' },
  { pattern: 'Pulay stress', id: 'hellmann-feynman' },
  { pattern: 'zero-point energy', id: 'zpe-phonon' },
  { pattern: 'imaginary frequency', id: 'zpe-phonon' },
  { pattern: 'imaginary modes', id: 'zpe-phonon' },
  { pattern: 'phonon', id: 'zpe-phonon' },
  { pattern: 'ergodic hypothesis', id: 'ergodic-hypothesis' },
  { pattern: 'detailed balance', id: 'detailed-balance' },
  { pattern: 'partition function', id: 'partition-function' },
  { pattern: 'Boltzmann distribution', id: 'partition-function' },
  { pattern: 'free energy', id: 'free-energy' },
  { pattern: 'chemical potential', id: 'chemical-potential' },
  { pattern: 'Thermodynamic Integration', id: 'fep-ti' },
  { pattern: 'Free Energy Perturbation', id: 'fep-ti' },
  { pattern: 'Particle Mesh Ewald', id: 'pme-ewald' },
  { pattern: 'Ewald summation', id: 'pme-ewald' },
  { pattern: 'Green–Kubo', id: 'green-kubo' },
  { pattern: 'Green-Kubo', id: 'green-kubo' },
  { pattern: 'Langevin', id: 'langevin-md' },
  { pattern: 'Yeh–Hummer', id: 'stokes-einstein' },
  { pattern: 'Yeh-Hummer', id: 'stokes-einstein' },
  { pattern: 'Stokes–Einstein', id: 'stokes-einstein' },
  { pattern: 'neighbor lists', id: 'neighbor-list' },
  { pattern: 'neighbor list', id: 'neighbor-list' },
  { pattern: 'Flory–Huggins', id: 'flory-huggins' },
  { pattern: 'Flory-Huggins', id: 'flory-huggins' },
  { pattern: 'weak form', id: 'weak-form-galerkin' },
  { pattern: 'Galerkin', id: 'weak-form-galerkin' },
  { pattern: 'Péclet', id: 'peclet-nusselt' },
  { pattern: 'Nusselt', id: 'peclet-nusselt' },
  { pattern: 'skin depth', id: 'skin-effect' },
  { pattern: 'Dirichlet', id: 'boundary-conditions' },
  { pattern: 'Neumann', id: 'boundary-conditions' },
  { pattern: 'Jacobian', id: 'jacobian-hessian' },
  { pattern: 'Hessian', id: 'jacobian-hessian' },
  { pattern: 'automatic differentiation', id: 'autodiff' },
  { pattern: 'autodiff', id: 'autodiff' },
  { pattern: 'Singular Value Decomposition', id: 'svd-eig' },
  { pattern: 'Bias–Variance', id: 'bias-variance' },
  { pattern: 'bias-variance', id: 'bias-variance' },
  { pattern: 'applicability domain', id: 'applicability-domain' },
  { pattern: 'Transfer Learning', id: 'transfer-learning' },
  { pattern: 'transfer learning', id: 'transfer-learning' },
  { pattern: 'fine-tuning', id: 'transfer-learning' },
  { pattern: 'StandardScaler', id: 'feature-scaling' },
  { pattern: 'feature scaling', id: 'feature-scaling' },
  { pattern: 'PR-AUC', id: 'roc-pr-f1' },
  { pattern: 'ROC-AUC', id: 'roc-pr-f1' },
  { pattern: 'LINCS', id: 'lincs-shake' },
  { pattern: 'SHAKE', id: 'lincs-shake' },
  { pattern: 'HOMO', id: 'homo-lumo' },
  { pattern: 'LUMO', id: 'homo-lumo' },
  { pattern: 'PAW', id: 'pseudopotential-paw' },
  { pattern: 'PME', id: 'pme-ewald' },
  { pattern: 'ZPE', id: 'zpe-phonon' },
  { pattern: 'SVD', id: 'svd-eig' },
  { pattern: 'FEP', id: 'fep-ti' },
  { pattern: 'Hamiltonian Neural Networks', id: 'hnn' },
  { pattern: 'Hamiltonian Neural Network', id: 'hnn' },
  { pattern: 'Well-Tempered Metadynamics', id: 'metadynamics' },
  { pattern: 'Transition State Theory', id: 'eyring-tst' },
  { pattern: 'Umbrella Sampling', id: 'umbrella-sampling' },
  { pattern: 'umbrella sampling', id: 'umbrella-sampling' },
  { pattern: 'Kinetic Monte Carlo', id: 'kmc-gillespie' },
  { pattern: 'Block Averaging', id: 'block-averaging' },
  { pattern: 'block averaging', id: 'block-averaging' },
  { pattern: 'Condition Number', id: 'condition-number' },
  { pattern: 'condition number', id: 'condition-number' },
  { pattern: 'Parrinello-Rahman', id: 'thermostat-barostat' },
  { pattern: 'Nosé-Hoover', id: 'thermostat-barostat' },
  { pattern: 'Car-Parrinello', id: 'aimd-cpmd' },
  { pattern: 'MeshGraphNets', id: 'meshgraphnets' },
  { pattern: 'Metadynamics', id: 'metadynamics' },
  { pattern: 'metadynamics', id: 'metadynamics' },
  { pattern: 'Backmapping', id: 'backmapping' },
  { pattern: 'backmapping', id: 'backmapping' },
  { pattern: 'Wang-Landau', id: 'wang-landau' },
  { pattern: 'Co-Kriging', id: 'co-kriging' },
  { pattern: 'ElasticNet', id: 'l1-elasticnet' },
  { pattern: 'Data Leakage', id: 'loco-cv' },
  { pattern: 'data leakage', id: 'loco-cv' },
  { pattern: 'POD-ROM', id: 'pod-rom' },
  { pattern: 'LOCO-CV', id: 'loco-cv' },
  { pattern: 'DFT-D3', id: 'dft-dispersion' },
  { pattern: 'DFT+U', id: 'dft-dispersion' },
  { pattern: 'ReaxFF', id: 'manybody-potential' },
  { pattern: 'Tersoff', id: 'manybody-potential' },
  { pattern: 'CGCNN', id: 'cgcnn' },
  { pattern: 'SINDy', id: 'sindy' },
  { pattern: 'L-BFGS', id: 'bfgs-fire' },
  { pattern: 'BFGS', id: 'bfgs-fire' },
  { pattern: 'MS-CG', id: 'ms-cg' },
  { pattern: 'WHAM', id: 'umbrella-sampling' },
  { pattern: 'MBAR', id: 'umbrella-sampling' },
  { pattern: 'WT-MetaD', id: 'metadynamics' },
  { pattern: 'AIMD', id: 'aimd-cpmd' },
  { pattern: 'EAM', id: 'manybody-potential' },
  { pattern: 'kMC', id: 'kmc-gillespie' },
  { pattern: 'HNN', id: 'hnn' },
  { pattern: 'Machine Learning Interatomic Potential', id: 'mlip' },
  { pattern: 'Physics-Informed Neural Networks', id: 'pinns' },
  { pattern: 'Physics-Informed Neural Network', id: 'pinns' },
  { pattern: 'Gradient Boosted Decision Trees', id: 'gbdt' },
  { pattern: 'Grand Canonical Monte Carlo', id: 'gcmc' },
  { pattern: 'Dissipative Particle Dynamics', id: 'dpd' },
  { pattern: 'Computational Fluid Dynamics', id: 'cfd' },
  { pattern: 'Periodic Boundary Conditions', id: 'pbc' },
  { pattern: 'periodic boundary conditions', id: 'pbc' },
  { pattern: 'Radial Distribution Function', id: 'rdf' },
  { pattern: 'radial distribution function', id: 'rdf' },
  { pattern: 'Gaussian Process Regression', id: 'gpr' },
  { pattern: 'Density Functional Theory', id: 'dft' },
  { pattern: 'Fourier Neural Operators', id: 'fno' },
  { pattern: 'Fourier Neural Operator', id: 'fno' },
  { pattern: 'Mean Squared Displacement', id: 'msd' },
  { pattern: 'Exchange-Correlation Functional', id: 'xc' },
  { pattern: 'exchange-correlation functional', id: 'xc' },
  { pattern: 'Support Vector Machines', id: 'svm' },
  { pattern: 'Support Vector Machine', id: 'svm' },
  { pattern: 'Lennard-Jones potential', id: 'lj' },
  { pattern: 'Lennard-Jones', id: 'lj' },
  { pattern: 'Climbing-Image NEB', id: 'neb' },
  { pattern: 'Nudged Elastic Band', id: 'neb' },
  { pattern: 'Self-Consistent Field', id: 'scf' },
  { pattern: 'Bayesian Optimization', id: 'bayesian-opt' },
  { pattern: 'Bayesian optimization', id: 'bayesian-opt' },
  { pattern: 'Query-by-Committee', id: 'active-learning' },
  { pattern: 'Molecular Dynamics', id: 'md' },
  { pattern: 'molecular dynamics', id: 'md' },
  { pattern: 'Coarse-Grained MD', id: 'cgmd' },
  { pattern: 'Charge Equilibration', id: 'qeq' },
  { pattern: 'Finite Element Method', id: 'fem' },
  { pattern: 'Velocity Verlet', id: 'verlet' },
  { pattern: 'Active Learning', id: 'active-learning' },
  { pattern: 'active learning', id: 'active-learning' },
  { pattern: 'Transition State', id: 'neb' },
  { pattern: 'transition state', id: 'neb' },
  { pattern: 'Activity Coefficient', id: 'activity-coeff' },
  { pattern: 'activity coefficient', id: 'activity-coeff' },
  { pattern: 'Ensemble Learning', id: 'ensemble-ml' },
  { pattern: 'Random Forests', id: 'ensemble-ml' },
  { pattern: 'Random Forest', id: 'ensemble-ml' },
  { pattern: 'Neural Networks', id: 'neural-network' },
  { pattern: 'Neural Network', id: 'neural-network' },
  { pattern: 'neural networks', id: 'neural-network' },
  { pattern: 'neural network', id: 'neural-network' },
  { pattern: 'Backpropagation', id: 'neural-network' },
  { pattern: 'backpropagation', id: 'neural-network' },
  { pattern: 'Molecular Descriptors', id: 'molecular-descriptor' },
  { pattern: 'molecular descriptors', id: 'molecular-descriptor' },
  { pattern: 'Surrogate Models', id: 'surrogate' },
  { pattern: 'Surrogate Model', id: 'surrogate' },
  { pattern: 'surrogate models', id: 'surrogate' },
  { pattern: 'surrogate model', id: 'surrogate' },
  { pattern: 'Reynolds Number', id: 'reynolds' },
  { pattern: 'Reynolds number', id: 'reynolds' },
  { pattern: 'Penetration Depth', id: 'microwave-heating' },
  { pattern: 'penetration depth', id: 'microwave-heating' },
  { pattern: 'Dielectric Loss', id: 'microwave-heating' },
  { pattern: 'dielectric loss', id: 'microwave-heating' },
  { pattern: 'Thermal Stress', id: 'thermal-stress' },
  { pattern: 'thermal stress', id: 'thermal-stress' },
  { pattern: 'von Mises', id: 'thermal-stress' },
  { pattern: 'E(3)-equivariant', id: 'equivariance' },
  { pattern: 'E(3) equivariance', id: 'equivariance' },
  { pattern: 'E(3) Equivariance', id: 'equivariance' },
  { pattern: 'Ridge regression', id: 'overfitting' },
  { pattern: 'L2 regularization', id: 'overfitting' },
  { pattern: 'Overfitting', id: 'overfitting' },
  { pattern: 'overfitting', id: 'overfitting' },
  { pattern: 'Classical Force Fields', id: 'forcefield' },
  { pattern: 'classical force fields', id: 'forcefield' },
  { pattern: 'classical force field', id: 'forcefield' },
  { pattern: 'Ising model', id: 'ising' },
  { pattern: 'Ising Model', id: 'ising' },
  { pattern: 'Monte Carlo', id: 'mc' },
  { pattern: 'Metropolis', id: 'mc' },
  { pattern: 'Navier-Stokes', id: 'cfd' },
  { pattern: 'Kohn-Sham', id: 'dft' },
  { pattern: 'Hohenberg-Kohn', id: 'dft' },
  { pattern: 'Jacob\'s Ladder', id: 'xc' },
  { pattern: 'Newton-Raphson', id: 'fem-solver' },
  { pattern: 'evanescent', id: 'waveguide' },
  { pattern: 'Waveguide', id: 'waveguide' },
  { pattern: 'waveguide', id: 'waveguide' },
  { pattern: 'S-parameters', id: 'waveguide' },
  { pattern: '4G-HDNNP', id: 'qeq' },
  { pattern: 'Martini 3', id: 'cgmd' },
  { pattern: 'COSMO-SAC', id: 'cosmo' },
  { pattern: 'COSMO-RS', id: 'cosmo' },
  { pattern: 'σ-potential', id: 'sigma-potential' },
  { pattern: 'σ-profile', id: 'sigma-profile' },
  { pattern: 'LightGBM', id: 'gbdt' },
  { pattern: 'XGBoost', id: 'gbdt' },
  { pattern: 'NequIP', id: 'equivariance' },
  { pattern: 'PARDISO', id: 'fem-solver' },
  { pattern: 'MUMPS', id: 'fem-solver' },
  { pattern: 'GMRES', id: 'fem-solver' },
  { pattern: 'CI-NEB', id: 'neb' },
  { pattern: 'CG-MD', id: 'cgmd' },
  { pattern: 'GCMC', id: 'gcmc' },
  { pattern: 'MLIP', id: 'mlip' },
  { pattern: 'PINNs', id: 'pinns' },
  { pattern: 'SHAP', id: 'shap' },
  { pattern: 'GBDT', id: 'gbdt' },
  { pattern: 'RANS', id: 'reynolds' },
  { pattern: 'MPNN', id: 'molecular-descriptor' },
  { pattern: 'COSMO', id: 'cosmo' },
  { pattern: 'DPD', id: 'dpd' },
  { pattern: 'NEB', id: 'neb' },
  { pattern: 'FNO', id: 'fno' },
  { pattern: 'QEq', id: 'qeq' },
  { pattern: 'SCF', id: 'scf' },
  { pattern: 'PBC', id: 'pbc' },
  { pattern: 'MSD', id: 'msd' },
  { pattern: 'RDF', id: 'rdf' },
  { pattern: 'DFT', id: 'dft' },
  { pattern: 'CFD', id: 'cfd' },
  { pattern: 'FEM', id: 'fem' },
  { pattern: 'SVM', id: 'svm' },
  { pattern: 'GPR', id: 'gpr' },
  { pattern: 'GNN', id: 'molecular-descriptor' },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ASCII_CHAR_RE = /[A-Za-z0-9_]/;

// Universal regex without ES2018 lookbehind so all iOS Safari versions (including <16.4) parse safely.
// ASCII token boundaries are checked explicitly in JS via isTokenBoundaryValid().
const COMBINED_AUTO_REGEX_JA = new RegExp(
  AUTO_LINK_RULES.map((r) => escapeRegExp(r.pattern)).join('|'),
  'g'
);
const COMBINED_AUTO_REGEX_EN = new RegExp(
  AUTO_LINK_RULES_EN.map((r) => escapeRegExp(r.pattern)).join('|'),
  'g'
);

function isTokenBoundaryValid(text: string, start: number, end: number, matchedText: string): boolean {
  const first = matchedText[0];
  const last = matchedText[matchedText.length - 1];
  if (ASCII_CHAR_RE.test(first) && start > 0 && ASCII_CHAR_RE.test(text[start - 1])) {
    return false;
  }
  if (ASCII_CHAR_RE.test(last) && end < text.length && ASCII_CHAR_RE.test(text[end])) {
    return false;
  }
  return true;
}

const PATTERN_TO_ID_JA = new Map(AUTO_LINK_RULES.map((r) => [r.pattern, r.id]));
const PATTERN_TO_ID_EN = new Map(AUTO_LINK_RULES_EN.map((r) => [r.pattern, r.id]));

interface AutoGlossaryTextProps {
  text: string;
  excludeId?: string;
  maxLinksPerTerm?: number;
}

/**
 * Automatically turns known glossary keywords in a plain string into React <TermLink> elements.
 * Links at most `maxLinksPerTerm` (default 1) occurrence of each term per paragraph to keep prose clean and readable.
 */
export const AutoGlossaryText: React.FC<AutoGlossaryTextProps> = ({
  text,
  excludeId,
  maxLinksPerTerm = 1,
}) => {
  const { isEn } = useLanguage();
  if (!text) return null;

  const regex = isEn ? COMBINED_AUTO_REGEX_EN : COMBINED_AUTO_REGEX_JA;
  const patternMap = isEn ? PATTERN_TO_ID_EN : PATTERN_TO_ID_JA;

  const nodes: React.ReactNode[] = [];
  const counts = new Map<string, number>();
  let lastIndex = 0;

  regex.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const matchedText = match[0];
    const termId = patternMap.get(matchedText);
    const start = match.index;
    const end = start + matchedText.length;

    if (!termId || termId === excludeId || !isTokenBoundaryValid(text, start, end, matchedText)) {
      continue;
    }

    const used = counts.get(termId) ?? 0;
    if (used >= maxLinksPerTerm) {
      continue;
    }

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }
    counts.set(termId, used + 1);
    nodes.push(
      <TermLink key={`${termId}-${start}`} id={termId}>
        {matchedText}
      </TermLink>
    );
    lastIndex = end;
  }

  if (lastIndex === 0) {
    return <>{text}</>;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return <>{nodes}</>;
};

const SKIP_TAGS = new Set([
  'a',
  'button',
  'code',
  'pre',
  'svg',
  'canvas',
  'input',
  'select',
  'textarea',
  'label',
  'option',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'th',
]);

const BLOCK_RESET_TAGS = new Set(['p', 'li', 'tr', 'section', 'article', 'blockquote']);

function transformTextWithSet(
  text: string,
  seen: Set<string>,
  isEn: boolean,
  excludeId?: string
): React.ReactNode {
  if (!text) return text;
  const regex = isEn ? COMBINED_AUTO_REGEX_EN : COMBINED_AUTO_REGEX_JA;
  const patternMap = isEn ? PATTERN_TO_ID_EN : PATTERN_TO_ID_JA;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  regex.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const matchedText = match[0];
    const termId = patternMap.get(matchedText);
    const start = match.index;
    const end = start + matchedText.length;

    if (
      !termId ||
      termId === excludeId ||
      seen.has(termId) ||
      !isTokenBoundaryValid(text, start, end, matchedText)
    ) {
      continue;
    }

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }
    seen.add(termId);
    nodes.push(
      <TermLink key={`${termId}-${start}`} id={termId}>
        {matchedText}
      </TermLink>
    );
    lastIndex = end;
  }

  if (lastIndex === 0) return text;
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function walkAndLink(
  node: React.ReactNode,
  seen: Set<string>,
  isEn: boolean,
  excludeId?: string
): React.ReactNode {
  if (typeof node === 'string') {
    return transformTextWithSet(node, seen, isEn, excludeId);
  }
  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <React.Fragment key={idx}>{walkAndLink(child, seen, isEn, excludeId)}</React.Fragment>
    ));
  }
  if (!React.isValidElement(node)) {
    return node;
  }

  // Only recurse into React.Fragment or safe intrinsic HTML elements; skip custom components (MathBlock, MathInline, Simulators, TermLink, etc.)
  if (node.type === React.Fragment) {
    const props = node.props as { children?: React.ReactNode };
    return React.cloneElement(
      node,
      undefined,
      React.Children.map(props.children, (child) => walkAndLink(child, seen, isEn, excludeId))
    );
  }

  if (typeof node.type !== 'string') {
    return node;
  }

  if (SKIP_TAGS.has(node.type)) {
    return node;
  }

  const props = node.props as {
    children?: React.ReactNode;
    className?: string;
    onClick?: unknown;
  };
  if (!props.children || props.onClick) {
    return node;
  }

  // Skip badges and hero-eyebrow flex labels so layout stays clean
  if (
    props.className &&
    (props.className.includes('badge') || props.className.includes('hero-eyebrow'))
  ) {
    return node;
  }

  const childSeen = BLOCK_RESET_TAGS.has(node.type) ? new Set<string>() : seen;
  const nextChildren = React.Children.map(props.children, (child) =>
    walkAndLink(child, childSeen, isEn, excludeId)
  );
  return React.cloneElement(node, undefined, nextChildren);
}

/**
 * Pure-React wrapper that recursively converts recognized glossary terms inside static JSX prose
 * into clickable <TermLink> elements (once per term per paragraph/list item/row), without touching
 * DOM text nodes, headings, buttons, math blocks, or interactive simulators.
 */
export const GlossaryScope: React.FC<{
  children: React.ReactNode;
  excludeId?: string;
}> = ({ children, excludeId }) => {
  const { isEn } = useLanguage();
  return <>{walkAndLink(children, new Set<string>(), isEn, excludeId)}</>;
};

