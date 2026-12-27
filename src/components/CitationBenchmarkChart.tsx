import React, { useMemo, useState } from 'react';
import { BarChart3, ExternalLink, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { BENCHMARK_PAPERS_EN } from '../i18n/catalogsEn';

export interface BenchmarkPaper {
  refId: string;
  field: 'dft' | 'md' | 'mc' | 'cosmo' | 'ml' | 'mlip' | 'fem' | 'surrogate';
  fieldLabel: string;
  shortLabel: string;
  title: string;
  authors: string;
  year: number;
  kind: 'primary' | 'review';
  citations: number;
  source: string;
  url: string;
  coreConcept: string;
}

const FIELD_META: Record<
  BenchmarkPaper['field'],
  { label: string; labelEn: string; color: string; rangeNote: string; rangeNoteEn: string }
> = {
  ml: { label: '機械学習 (ML)', labelEn: 'Machine Learning (ML)', color: '#8b5cf6', rangeNote: '6,060〜308,812 引用', rangeNoteEn: '6,060–308,812 citations' },
  dft: { label: 'DFT', labelEn: 'DFT', color: '#3b82f6', rangeNote: '1,718〜160,561 引用', rangeNoteEn: '1,718–160,561 citations' },
  md: { label: 'MD', labelEn: 'MD', color: '#06b6d4', rangeNote: '8,264〜48,119 引用', rangeNoteEn: '8,264–48,119 citations' },
  mc: { label: 'MC', labelEn: 'MC', color: '#f59e0b', rangeNote: '2,435〜26,766 引用', rangeNoteEn: '2,435–26,766 citations' },
  surrogate: { label: 'サロゲート', labelEn: 'Surrogates', color: '#ec4899', rangeNote: '5,755〜23,582 引用', rangeNoteEn: '5,755–23,582 citations' },
  fem: { label: 'FEM / COMSOL', labelEn: 'FEM / COMSOL', color: '#14b8a6', rangeNote: '209〜9,422 引用', rangeNoteEn: '209–9,422 citations' },
  cosmo: { label: 'COSMO-RS/SAC', labelEn: 'COSMO-RS/SAC', color: '#10b981', rangeNote: '876〜7,152 引用', rangeNoteEn: '876–7,152 citations' },
  mlip: { label: 'MLIP', labelEn: 'MLIP', color: '#f43f5e', rangeNote: '1,533〜3,902 引用', rangeNoteEn: '1,533–3,902 citations' },
};

const BENCHMARK_PAPERS: BenchmarkPaper[] = [
  // 1. DFT (5)
  {
    refId: 'pbe-1996',
    field: 'dft',
    fieldLabel: 'DFT',
    shortLabel: 'Perdew, Burke & Ernzerhof (1996) — PBE',
    title: 'Generalized Gradient Approximation Made Simple',
    authors: 'J. P. Perdew, K. Burke, M. Ernzerhof',
    year: 1996,
    kind: 'primary',
    citations: 160561,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1103/PhysRevLett.77.3865',
    coreConcept: '基本物理定数のみから構成した標準 GGA 交換相関汎関数（κ = 0.804, 固体・材料計算のデファクト標準）',
  },
  {
    refId: 'becke-1993',
    field: 'dft',
    fieldLabel: 'DFT',
    shortLabel: 'Becke (1993) — ハイブリッド汎関数 (B3)',
    title: 'Density-functional thermochemistry. III. The role of exact exchange',
    authors: 'A. D. Becke',
    year: 1993,
    kind: 'primary',
    citations: 88656,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1063/1.464913',
    coreConcept: '断熱接続理論に基づく HF 厳密交換混合（a₀ = 0.20）で分子熱化学 MAE を 2.4 kcal/mol へ改善',
  },
  {
    refId: 'kohn-sham-1965',
    field: 'dft',
    fieldLabel: 'DFT',
    shortLabel: 'Kohn & Sham (1965) — KS 方程式',
    title: 'Self-Consistent Equations Including Exchange and Correlation Effects',
    authors: 'W. Kohn, L. J. Sham',
    year: 1965,
    kind: 'primary',
    citations: 64900,
    source: 'SciSpace',
    url: 'https://doi.org/10.1103/PhysRev.140.A1133',
    coreConcept: '非相互作用軌道で運動エネルギー T_s[n] を厳密扱いし実用的な自己無撞着 SCF 計算を確立',
  },
  {
    refId: 'hohenberg-kohn-1964',
    field: 'dft',
    fieldLabel: 'DFT',
    shortLabel: 'Hohenberg & Kohn (1964) — HK 定理',
    title: 'Inhomogeneous Electron Gas',
    authors: 'P. Hohenberg, W. Kohn',
    year: 1964,
    kind: 'primary',
    citations: 51646,
    source: 'SciSpace',
    url: 'https://doi.org/10.1103/PhysRev.136.B864',
    coreConcept: '基底状態エネルギーは 3 次元電子密度 n(r) の普遍汎関数 F[n] で一意決定されることを証明',
  },
  {
    refId: 'burke-2012',
    field: 'dft',
    fieldLabel: 'DFT',
    shortLabel: 'Burke (2012) — DFT パースペクティブ',
    title: 'Perspective on density functional theory',
    authors: 'K. Burke',
    year: 2012,
    kind: 'review',
    citations: 1718,
    source: 'Semantic Scholar',
    url: 'https://arxiv.org/abs/1201.3679',
    coreConcept: 'バンドギャップ問題（Δ_xc）・分散力・強相関系の限界と汎関数ショッピングへの警告を体系化',
  },
  // 2. MD (5)
  {
    refId: 'plimpton-1995',
    field: 'md',
    fieldLabel: 'MD',
    shortLabel: 'Plimpton (1995) — LAMMPS 並列 MD',
    title: 'Fast Parallel Algorithms for Short-Range Molecular Dynamics',
    authors: 'S. Plimpton',
    year: 1995,
    kind: 'primary',
    citations: 48119,
    source: 'UNN 電子図書館目録',
    url: 'https://doi.org/10.1006/jcph.1995.1039',
    coreConcept: '空間分割並列アルゴリズム（通信量 O((N/P)^{2/3})）により大規模並列 MD（LAMMPS）の原典を確立',
  },
  {
    refId: 'nose-1984',
    field: 'md',
    fieldLabel: 'MD',
    shortLabel: 'Nosé (1984) — 拡張系定温 MD',
    title: 'A unified formulation of the constant temperature molecular dynamics methods',
    authors: 'S. Nosé',
    year: 1984,
    kind: 'primary',
    citations: 21060,
    source: 'PubBug',
    url: 'https://doi.org/10.1063/1.447334',
    coreConcept: '仮想時間スケーリング変数 s による拡張ハミルトニアンで厳密な正準（NVT）分布を実現',
  },
  {
    refId: 'parrinello-rahman-1981',
    field: 'md',
    fieldLabel: 'MD',
    shortLabel: 'Parrinello & Rahman (1981) — 可変セル NPT',
    title: 'Polymorphic transitions in single crystals: A new molecular dynamics method',
    authors: 'M. Parrinello, A. Rahman',
    year: 1981,
    kind: 'primary',
    citations: 18885,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1063/1.328693',
    coreConcept: '周期セル行列 h の体積と形状変化を許容し、任意応力下の結晶多形相転移を再現',
  },
  {
    refId: 'verlet-1967',
    field: 'md',
    fieldLabel: 'MD',
    shortLabel: 'Verlet (1967) — Verlet 積分＆近接リスト',
    title: 'Computer "Experiments" on Classical Fluids. I. Thermodynamical Properties of Lennard-Jones Molecules',
    authors: 'L. Verlet',
    year: 1967,
    kind: 'primary',
    citations: 9533,
    source: 'UNN 電子図書館目録',
    url: 'https://doi.org/10.1103/PhysRev.159.98',
    coreConcept: '時間反転対称な Verlet 積分アルゴリズムと近接原子リスト（Neighbor List）による 10 倍高速化',
  },
  {
    refId: 'car-parrinello-1985',
    field: 'md',
    fieldLabel: 'MD',
    shortLabel: 'Car & Parrinello (1985) — 第一原理 MD (CPMD)',
    title: 'Unified approach for molecular dynamics and density-functional theory',
    authors: 'R. Car, M. Parrinello',
    year: 1985,
    kind: 'primary',
    citations: 8264,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1103/PhysRevLett.55.2471',
    coreConcept: '電子軌道に仮想質量 μ を与えて原子核と同時に時間発展させる第一原理分子動力学を創始',
  },
  // 3. MC (5)
  {
    refId: 'metropolis-1953',
    field: 'mc',
    fieldLabel: 'MC',
    shortLabel: 'Metropolis et al. (1953) — Metropolis 法',
    title: 'Equation of State Calculations by Fast Computing Machines',
    authors: 'N. Metropolis, A. W. Rosenbluth, M. N. Rosenbluth, A. H. Teller, E. Teller',
    year: 1953,
    kind: 'primary',
    citations: 26766,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1063/1.1699114',
    coreConcept: 'MANIAC 計算機上で 2D 剛体球状態方程式を解き、重点サンプリング MCMC の原点を確立',
  },
  {
    refId: 'hastings-1970',
    field: 'mc',
    fieldLabel: 'MC',
    shortLabel: 'Hastings (1970) — MH 法一般化',
    title: 'Monte Carlo Sampling Methods Using Markov Chains and Their Applications',
    authors: 'W. K. Hastings',
    year: 1970,
    kind: 'primary',
    citations: 17333,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1093/biomet/57.1.97',
    coreConcept: '非対称提案分布 q_ij への一般化（Metropolis-Hastings 則）と自己相関分散推定を体系化',
  },
  {
    refId: 'gillespie-1976',
    field: 'mc',
    fieldLabel: 'MC',
    shortLabel: 'Gillespie (1976/1977) — 確率化学反応 SSA',
    title: 'Exact Stochastic Simulation of Coupled Chemical Reactions',
    authors: 'D. T. Gillespie',
    year: 1976,
    kind: 'primary',
    citations: 10852,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1016/0021-9991(76)90041-3',
    coreConcept: '化学マスター方程式と厳密等価な 2 乱数直接法により離散分子反応ネットワークを連続時間模擬',
  },
  {
    refId: 'bortz-kalos-lebowitz-1975',
    field: 'mc',
    fieldLabel: 'MC',
    shortLabel: 'Bortz, Kalos & Lebowitz (1975) — BKL kMC',
    title: 'A New Algorithm for Monte Carlo Simulation of Ising Spin Systems',
    authors: 'A. B. Bortz, M. H. Kalos, J. L. Lebowitz',
    year: 1975,
    kind: 'primary',
    citations: 3287,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1016/0021-9991(75)90060-1',
    coreConcept: '棄却ゼロの n-fold way（速度論的モンテカルロ kMC）で低温凍結問題を約 10 倍高速化',
  },
  {
    refId: 'wang-landau-2001',
    field: 'mc',
    fieldLabel: 'MC',
    shortLabel: 'Wang & Landau (2001) — 状態密度 g(E) 法',
    title: 'Efficient, Multiple-Range Random Walk Algorithm to Calculate the Density of States',
    authors: 'F. Wang, D. P. Landau',
    year: 2001,
    kind: 'primary',
    citations: 2435,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1103/PhysRevLett.86.2050',
    coreConcept: '温度非依存のエネルギー空間平坦探索で 1 次相転移障壁を突破し全温度の自由エネルギーを一括算出',
  },
  // 4. COSMO-RS / COSMO-SAC (5)
  {
    refId: 'klamt-schuurmann-1993',
    field: 'cosmo',
    fieldLabel: 'COSMO-RS/SAC',
    shortLabel: 'Klamt & Schüürmann (1993) — COSMO 原著',
    title: 'COSMO: a new approach to dielectric screening in solvents with explicit expressions for the screening energy and its gradient',
    authors: 'A. Klamt, G. Schüürmann',
    year: 1993,
    kind: 'primary',
    citations: 7152,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1039/P29930000799',
    coreConcept: '完全導体遮蔽＋スケーリング f(ε)=(ε−1)/(ε+0.5) と解析勾配で安定高速な連続体溶媒和を実現',
  },
  {
    refId: 'klamt-1995',
    field: 'cosmo',
    fieldLabel: 'COSMO-RS/SAC',
    shortLabel: 'Klamt (1995) — COSMO-RS 原著',
    title: 'Conductor-like Screening Model for Real Solvents: A New Approach to the Quantitative Calculation of Solvation Phenomena',
    authors: 'A. Klamt',
    year: 1995,
    kind: 'primary',
    citations: 3651,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1021/j100007a062',
    coreConcept: '分子表面電荷密度 σ-profile と表面セグメント対の統計熱力学を結合し現実溶媒の相平衡を定式化',
  },
  {
    refId: 'klamt-1998',
    field: 'cosmo',
    fieldLabel: 'COSMO-RS/SAC',
    shortLabel: 'Klamt et al. (1998) — COSMO-RS 精密化',
    title: 'Refinement and Parametrization of COSMO-RS',
    authors: 'A. Klamt, V. Jonas, T. Bürger, J. C. W. Lohrenz',
    year: 1998,
    kind: 'primary',
    citations: 1739,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1021/jp980017s',
    coreConcept: '642 実験データ点・わずか 8 汎用パラメータと明示的水素結合項 E_hb で 0.40 kcal/mol RMS を達成',
  },
  {
    refId: 'lin-sandler-2002',
    field: 'cosmo',
    fieldLabel: 'COSMO-RS/SAC',
    shortLabel: 'Lin & Sandler (2002) — COSMO-SAC 原著',
    title: 'A Priori Phase Equilibrium Prediction from a Segment Contribution Solvation Model',
    authors: 'S.-T. Lin, S. I. Sandler',
    year: 2002,
    kind: 'primary',
    citations: 897,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1021/ie001047w',
    coreConcept: 'Gibbs–Duhem 整合性と Staverman–Guggenheim 組合せ項を備えた学術・OSS 向け COSMO-SAC を確立',
  },
  {
    refId: 'klamt-2011',
    field: 'cosmo',
    fieldLabel: 'COSMO-RS/SAC',
    shortLabel: 'Klamt (2011) — WIREs 総説 & D-COSMO-RS',
    title: 'The COSMO and COSMO-RS solvation models',
    authors: 'A. Klamt',
    year: 2011,
    kind: 'review',
    citations: 876,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1002/wcms.56',
    coreConcept: '極性溶媒 7 kT 配向飽和による DCSM 批判・OCE 耐性・2,436 溶媒和 0.5 kcal/mol 精度・Direct COSMO-RS を総括',
  },
  // 5. ML (5)
  {
    refId: 'vaswani-2017',
    field: 'ml',
    fieldLabel: 'ML',
    shortLabel: 'Vaswani et al. (2017) — Transformer',
    title: 'Attention Is All You Need',
    authors: 'A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit et al.',
    year: 2017,
    kind: 'primary',
    citations: 308812,
    source: 'Google Scholar',
    url: 'https://arxiv.org/abs/1706.03762',
    coreConcept: 'Scaled Dot-Product Attention（1/√d_k）と O(1) 最大経路長で現代 AI・分子/等変 Transformer の基盤を創出',
  },
  {
    refId: 'breiman-2001',
    field: 'ml',
    fieldLabel: 'ML',
    shortLabel: 'Breiman (2001) — Random Forests',
    title: 'Random Forests',
    authors: 'L. Breiman',
    year: 2001,
    kind: 'primary',
    citations: 133548,
    source: 'Semantic Scholar',
    url: 'https://link.springer.com/content/pdf/10.1023/A:1010933404324.pdf',
    coreConcept: '強さ s × 相関 ρ̄ 上界 PE*≤ρ̄(1−s²)/s²・大数の強法則収束・OOB 推定・5% ノイズ耐性を確立',
  },
  {
    refId: 'lecun-bengio-hinton-2015',
    field: 'ml',
    fieldLabel: 'ML',
    shortLabel: 'LeCun, Bengio & Hinton (2015) — Deep Learning',
    title: 'Deep learning',
    authors: 'Y. LeCun, Y. Bengio, G. Hinton',
    year: 2015,
    kind: 'review',
    citations: 129594,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1038/nature14539',
    coreConcept: '表現学習・誤差逆伝播・CNN 4 原理・LSTM・高次元鞍点支配の全体像を示した Nature 金字塔総説',
  },
  {
    refId: 'jordan-mitchell-2015',
    field: 'ml',
    fieldLabel: 'ML',
    shortLabel: 'Jordan & Mitchell (2015) — Science 総説',
    title: 'Machine learning: Trends, perspectives, and prospects',
    authors: 'M. I. Jordan, T. M. Mitchell',
    year: 2015,
    kind: 'review',
    citations: 9203,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1126/science.aaa8415',
    coreConcept: '3 大学習パラダイム・Time–Data トレードオフ・相関予測 vs 因果推論・差分プライバシーを俯瞰',
  },
  {
    refId: 'butler-2018',
    field: 'ml',
    fieldLabel: 'ML',
    shortLabel: 'Butler et al. (2018) — 材料科学 ML 総説',
    title: 'Machine learning for molecular and materials science',
    authors: 'K. T. Butler, D. W. Davies, H. Cartwright, O. Isayev, A. Walsh',
    year: 2018,
    kind: 'review',
    citations: 6060,
    source: '著者公開値 (SciSpace 4,633)',
    url: 'https://doi.org/10.1038/s41586-018-0337-2',
    coreConcept: '物理対称性記述子・失敗実験活用（89% 合成予測）・200 万結晶探索・4 大フロンティアを整理',
  },
  // 6. MLIP (5)
  {
    refId: 'behler-parrinello-2007',
    field: 'mlip',
    fieldLabel: 'MLIP',
    shortLabel: 'Behler & Parrinello (2007) — HDNNP 原著',
    title: 'Generalized Neural-Network Representation of High-Dimensional Potential-Energy Surfaces',
    authors: 'J. Behler, M. Parrinello',
    year: 2007,
    kind: 'primary',
    citations: 3902,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1103/PhysRevLett.98.146401',
    coreConcept: '局所エネルギー分解 E = Σ E_i と対称関数 ACSF により O(N) で 10⁵ 倍高速な MLIP 時代を切り開く',
  },
  {
    refId: 'batzner-2022',
    field: 'mlip',
    fieldLabel: 'MLIP',
    shortLabel: 'Batzner et al. (2022) — NequIP E(3) 等変 GNN',
    title: 'E(3)-equivariant graph neural networks for data-efficient and accurate interatomic potentials',
    authors: 'S. Batzner, A. Musaelian, L. Sun, M. Geiger et al.',
    year: 2022,
    kind: 'primary',
    citations: 2806,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1038/s41467-022-29939-5',
    coreConcept: 'E(3) 等変テンソル積により水 4 相で DeepMD の 1/1,000（133 構造）のみで精度凌駕',
  },
  {
    refId: 'bartok-2010',
    field: 'mlip',
    fieldLabel: 'MLIP',
    shortLabel: 'Bartók et al. (2010) — GAP 原著',
    title: 'Gaussian Approximation Potentials: The Accuracy of Quantum Mechanics, without the Electrons',
    authors: 'A. P. Bartók, M. C. Payne, R. Kondor, G. Csányi',
    year: 2010,
    kind: 'primary',
    citations: 2574,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1103/PhysRevLett.104.136403',
    coreConcept: '4D 超球面バイスペクトル記述子とスパースガウス過程回帰で <1 meV/atom の量子精度を実現',
  },
  {
    refId: 'unke-2021',
    field: 'mlip',
    fieldLabel: 'MLIP',
    shortLabel: 'Unke et al. (2021) — Chem. Rev. 包括総説',
    title: 'Machine Learning Force Fields',
    authors: 'O. T. Unke, S. Chmiela, H. E. Sauceda, K.-R. Müller et al.',
    year: 2021,
    kind: 'review',
    citations: 2144,
    source: 'OpenAlex',
    url: 'https://doi.org/10.1021/acs.chemrev.0c01111',
    coreConcept: 'Noether 対称性・ReLU 禁止・Time-Split・クムレン非局所破綻・構築ベストプラクティスと落とし穴を網羅',
  },
  {
    refId: 'behler-2016',
    field: 'mlip',
    fieldLabel: 'MLIP',
    shortLabel: 'Behler (2016) — MLIP パースペクティブ',
    title: 'Perspective: Machine learning potentials for atomistic simulations',
    authors: 'J. Behler',
    year: 2016,
    kind: 'review',
    citations: 1533,
    source: 'SciSpace',
    url: 'https://doi.org/10.1063/1.4966192',
    coreConcept: 'MLIP 3 要件（単一計算レベル一貫性）・4 記述子（ACSF/SOAP 等）と 4 手法の体系比較',
  },
  // 7. FEM / COMSOL (5)
  {
    refId: 'hughes-2005',
    field: 'fem',
    fieldLabel: 'FEM / COMSOL',
    shortLabel: 'Hughes, Cottrell & Bazilevs (2005) — IGA 原著',
    title: 'Isogeometric analysis: CAD, finite elements, NURBS, exact geometry and mesh refinement',
    authors: 'T. J. R. Hughes, J. A. Cottrell, Y. Bazilevs',
    year: 2005,
    kind: 'primary',
    citations: 9422,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1016/j.cma.2004.10.008',
    coreConcept: 'CAD の NURBS 厳密幾何を直接 FEM 基底とし非可換 k-リファインメントでメッシュ生成 80% 負荷を革新',
  },
  {
    refId: 'turner-1956',
    field: 'fem',
    fieldLabel: 'FEM / COMSOL',
    shortLabel: 'Turner et al. (1956) — FEM 直接剛性法原著',
    title: 'Stiffness and Deflection Analysis of Complex Structures',
    authors: 'M. J. Turner, R. W. Clough, H. C. Martin, L. J. Topp',
    year: 1956,
    kind: 'primary',
    citations: 3079,
    source: 'Google Scholar',
    url: 'https://doi.org/10.2514/8.3664',
    coreConcept: '三角形要素剛性行列と全体組立 {F}=[K]{δ}・Schur 静的縮約を確立した現代 FEM の工学的原点',
  },
  {
    refId: 'keyes-2013',
    field: 'fem',
    fieldLabel: 'FEM / COMSOL',
    shortLabel: 'Keyes et al. (2013) — マルチフィジックス総説',
    title: 'Multiphysics simulations: Challenges and opportunities',
    authors: 'D. E. Keyes, L. C. McInnes, C. Woodward, W. Gropp et al.',
    year: 2013,
    kind: 'review',
    citations: 656,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1177/1094342012468181',
    coreConcept: 'Strong/Weak vs Tight/Loose・JFNK/Schur/ASPIN・演算子分割 5 大罠・エクサスケール算術強度を 80 頁で総括',
  },
  {
    refId: 'dickinson-2014',
    field: 'fem',
    fieldLabel: 'FEM / COMSOL',
    shortLabel: 'Dickinson, Ekström & Fontes (2014) — COMSOL 電気化学',
    title: 'COMSOL Multiphysics®: Finite element software for electrochemical analysis. A mini-review',
    authors: 'E. J. F. Dickinson, H. Ekström, E. Fontes',
    year: 2014,
    kind: 'review',
    citations: 380,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1016/j.elecom.2013.12.020',
    coreConcept: 'COMSOL 物理インターフェース階層・特異点局所メッシュ（AMR <0.1%）・ブラックボックス誤用防止',
  },
  {
    refId: 'li-comsol-2009',
    field: 'fem',
    fieldLabel: 'FEM / COMSOL',
    shortLabel: 'Li et al. (2009) — COMSOL 一般 PDE モデリング',
    title: 'COMSOL Multiphysics: A Novel Approach to Ground Water Modeling',
    authors: 'Q. Li, K. Ito, Z. Wu, C. S. Lowry, S. P. Loheide II',
    year: 2009,
    kind: 'review',
    citations: 209,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1111/j.1745-6584.2009.00584.x',
    coreConcept: '定義済み物理＋一般係数形式 PDE（Eq. 1）の自在連成と方程式明示による実務・教育的価値',
  },
  // 8. Surrogate Modeling (5)
  {
    refId: 'raissi-2017',
    field: 'surrogate',
    fieldLabel: 'サロゲート',
    shortLabel: 'Raissi, Perdikaris & Karniadakis (2019) — PINNs 原著',
    title: 'Physics-informed neural networks: A deep learning framework for solving forward and inverse problems involving nonlinear partial differential equations',
    authors: 'M. Raissi, P. Perdikaris, G. E. Karniadakis',
    year: 2019,
    kind: 'primary',
    citations: 23582,
    source: 'Semantic Scholar',
    url: 'https://doi.org/10.1016/j.jcp.2018.10.045',
    coreConcept: '自動微分 PDE 残差＋q=500 段陰的 RK 型 PINN、2D NS 圧力データゼロからの全圧力場復元を実現',
  },
  {
    refId: 'karniadakis-2021',
    field: 'surrogate',
    fieldLabel: 'サロゲート',
    shortLabel: 'Karniadakis et al. (2021) — PIML 総説',
    title: 'Physics-informed machine learning',
    authors: 'G. E. Karniadakis, I. G. Kevrekidis, L. Lu, P. Perdikaris et al.',
    year: 2021,
    kind: 'review',
    citations: 15769,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1038/s42254-021-00314-5',
    coreConcept: '物理組込み 3 経路（観測/帰納/学習バイアス）・スペクトルバイアス（F-principle）・デジタルツインを総括',
  },
  {
    refId: 'sacks-1989',
    field: 'surrogate',
    fieldLabel: 'サロゲート',
    shortLabel: 'Sacks et al. (1989) — DACE Kriging 原著',
    title: 'Design and Analysis of Computer Experiments (DACE)',
    authors: 'J. Sacks, W. J. Welch, T. J. Mitchell, H. P. Wynn',
    year: 1989,
    kind: 'primary',
    citations: 9130,
    source: 'Google Scholar',
    url: 'https://doi.org/10.1214/ss/1177012413',
    coreConcept: '決定論的計算機実験（ランダム誤差ゼロ）に対する Kriging BLUP 厳密補間と空間充填 DOE を確立',
  },
  {
    refId: 'lu-deeponet-2021',
    field: 'surrogate',
    fieldLabel: 'サロゲート',
    shortLabel: 'Lu et al. (2021) — DeepONet 原著',
    title: 'Learning nonlinear operators via DeepONet based on the universal approximation theorem of operators',
    authors: 'L. Lu, P. Jin, G. Pang, Z. Zhang, G. E. Karniadakis',
    year: 2021,
    kind: 'primary',
    citations: 7118,
    source: 'ResearchGate',
    url: 'https://doi.org/10.1038/s42256-021-00302-5',
    coreConcept: 'Branch/Trunk ネット内積で関数空間作用素を普遍近似し、指数→多項式収束と W₂ 分布外特性を解明',
  },
  {
    refId: 'li-2020',
    field: 'surrogate',
    fieldLabel: 'サロゲート',
    shortLabel: 'Li et al. (2021) — FNO 原著',
    title: 'Fourier Neural Operator for Parametric Partial Differential Equations',
    authors: 'Z. Li, N. Kovachki, K. Azizzadenesheli, A. Anandkumar et al.',
    year: 2021,
    kind: 'primary',
    citations: 5755,
    source: 'Semantic Scholar',
    url: 'https://arxiv.org/abs/2010.08895',
    coreConcept: 'O(n log n) フーリエ層＋非周期バイパス W でゼロショット超解像と MCMC 18h→2.5min 高速化を達成',
  },
];

const LOG_MIN = Math.log10(100); // 10^2 = 100
const LOG_MAX = Math.log10(500000); // 5×10^5

function toLogPct(citations: number): number {
  const clamped = Math.max(100, Math.min(500000, citations));
  return ((Math.log10(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
}

const LOG_TICKS = [
  { val: 100, label: '10²' },
  { val: 1000, label: '10³' },
  { val: 10000, label: '10⁴' },
  { val: 100000, label: '10⁵' },
];

export const CitationBenchmarkChart: React.FC<{
  onFilterReference?: (authorQuery: string, topic: BenchmarkPaper['field']) => void;
}> = ({ onFilterReference }) => {
  const { isEn, t } = useLanguage();
  const [open, setOpen] = useState<boolean>(false);
  const [fieldFilter, setFieldFilter] = useState<'all' | BenchmarkPaper['field']>('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'primary' | 'review'>('all');
  const [selected, setSelected] = useState<BenchmarkPaper>(BENCHMARK_PAPERS[0]);

  const displayed = useMemo(() => {
    return BENCHMARK_PAPERS.filter((p) => {
      if (fieldFilter !== 'all' && p.field !== fieldFilter) return false;
      if (kindFilter !== 'all' && p.kind !== kindFilter) return false;
      return true;
    }).sort((a, b) => b.citations - a.citations);
  }, [fieldFilter, kindFilter]);

  const activePaper = displayed.find((p) => p.refId === selected.refId) ?? displayed[0] ?? BENCHMARK_PAPERS[0];
  const activeEn = BENCHMARK_PAPERS_EN[activePaper.refId];

  return (
    <section
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: open ? 14 : 0,
        padding: open ? '18px 22px' : '12px 18px',
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          background: 'transparent',
          border: 'none',
          padding: '2px 0',
          cursor: 'pointer',
          color: 'var(--text-primary)',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '1.02rem', fontWeight: 700, flexWrap: 'wrap' }}>
          <BarChart3 size={19} className="text-accent" />
          {t('8 分野 × 40 報 対数軸・被引用数ベンチマーク図', 'Log-Scale Citation Benchmark Chart (8 Domains × 40 Landmark Papers)')}
          <span className="badge badge-intermediate">{t('40 報比較', '40 Papers')}</span>
        </span>
        <span
          className="btn-ghost btn-sm"
          style={{ pointerEvents: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}
        >
          {open ? (
            <>
              {t('閉じる', 'Collapse')} <ChevronUp size={15} />
            </>
          ) : (
            <>
              {t('開く', 'Expand')} <ChevronDown size={15} />
            </>
          )}
        </span>
      </button>

      {open && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <p className="text-secondary" style={{ fontSize: '0.84rem', margin: 0, flex: 1, minWidth: 240 }}>
              {t(
                '全 40 報の共有 PDF 一次文献を対数軸（10²〜5×10⁵）上で横断比較。研究コミュニティ規模の違いにより分野ごとに著名性の基準が最大 3 桁異なる点（例：ML/DFT は 10 万件超、COSMO-RS は数千件、商用 COMSOL 査読レビューは 200〜380 件）を一目で俯瞰できます。',
                'Cross-domain comparison of 40 foundational papers on a logarithmic citation axis (10²–5×10⁵). Notice how community size shifts citation baselines by up to three orders of magnitude across fields (e.g., >100k for ML/DFT, several thousand for COSMO-RS, and 200–380 for peer-reviewed COMSOL reviews).'
              )}
            </p>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.78rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#0ea5e9', display: 'inline-block' }} />
                {t('原著論文', 'Primary Papers')} ({BENCHMARK_PAPERS.filter((p) => p.kind === 'primary').length})
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 99, background: '#a855f7', display: 'inline-block' }} />
                {t('レビュー論文', 'Review Papers')} ({BENCHMARK_PAPERS.filter((p) => p.kind === 'review').length})
              </span>
            </div>
          </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="preset-row">
          <button
            type="button"
            className={`btn-secondary btn-sm ${fieldFilter === 'all' ? 'active-pill' : ''}`}
            onClick={() => setFieldFilter('all')}
          >
            {t('全 8 分野 (40)', 'All 8 Domains (40)')}
          </button>
          {(Object.keys(FIELD_META) as BenchmarkPaper['field'][]).map((fid) => (
            <button
              key={fid}
              type="button"
              className={`btn-secondary btn-sm ${fieldFilter === fid ? 'active-pill' : ''}`}
              onClick={() => setFieldFilter(fid)}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: FIELD_META[fid].color,
                  display: 'inline-block',
                }}
              />
              {isEn ? FIELD_META[fid].labelEn : FIELD_META[fid].label} (5)
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="text-muted" style={{ fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Filter size={13} /> {t('種別フィルタ：', 'Type filter:')}
          </span>
          {[
            { id: 'all', label: t('すべて', 'All') },
            { id: 'primary', label: t('原著論文のみ', 'Primary only') },
            { id: 'review', label: t('レビュー論文のみ', 'Reviews only') },
          ].map((k) => (
            <button
              key={k.id}
              type="button"
              className={`btn-secondary btn-sm ${kindFilter === k.id ? 'active-pill' : ''}`}
              onClick={() => setKindFilter(k.id as 'all' | 'primary' | 'review')}
              style={{ fontSize: '0.75rem' }}
            >
              {k.label}
            </button>
          ))}
          <span className="mono text-muted" style={{ fontSize: '0.74rem', marginLeft: 'auto' }}>
            {isEn
              ? `Showing: ${displayed.length} papers (click for details)`
              : `表示中：${displayed.length} 報（クリックで詳細表示）`}
          </span>
        </div>
      </div>

      {/* Selected Paper Detail Strip */}
      {activePaper && (
        <div
          style={{
            padding: '12px 15px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            border: `1.5px solid ${activePaper.kind === 'review' ? '#a855f7' : '#0ea5e9'}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span
                className="badge"
                style={{
                  background: FIELD_META[activePaper.field].color,
                  color: '#fff',
                  fontSize: '0.7rem',
                }}
              >
                {isEn ? FIELD_META[activePaper.field].labelEn : activePaper.fieldLabel}
              </span>
              <span
                className={`badge ${activePaper.kind === 'review' ? 'badge-advanced' : 'badge-intermediate'}`}
                style={{ fontSize: '0.7rem' }}
              >
                {activePaper.kind === 'review' ? t('レビュー論文', 'Review Paper') : t('原著論文', 'Primary Paper')}
              </span>
              <span className="mono" style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                {activePaper.citations.toLocaleString()} {t('引用', 'citations')}
              </span>
              <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                {isEn
                  ? `(Source: ${activeEn?.source ?? activePaper.source})`
                  : `（出典: ${activePaper.source}）`}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {onFilterReference && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  style={{ fontSize: '0.74rem' }}
                  onClick={() => onFilterReference(activePaper.authors.split(',')[0].split(' ').pop() || '', activePaper.field)}
                >
                  {t('下のリストで表示', 'Show in list below')}
                </button>
              )}
              <a
                href={activePaper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary btn-sm"
                style={{ textDecoration: 'none', fontSize: '0.74rem' }}
              >
                {t('DOI / 論文', 'DOI / Paper')} <ExternalLink size={12} />
              </a>
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
            {activePaper.title} ({activePaper.year})
          </div>
          <div className="text-secondary" style={{ fontSize: '0.8rem' }}>
            {activePaper.authors} — <strong>{t('アプリ組込みコア：', 'Core Concept in App: ')}</strong>
            {isEn ? (activeEn?.coreConcept ?? activePaper.coreConcept) : activePaper.coreConcept}
          </div>
        </div>
      )}

      {/* Logarithmic Bar Chart */}
      <div
        style={{
          maxHeight: fieldFilter === 'all' ? 420 : 280,
          overflowY: 'auto',
          border: '1px solid var(--border-color)',
          borderRadius: 10,
          padding: '10px 14px 12px',
          background: 'var(--bg-subtle)',
        }}
      >
        {/* Log scale header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(185px, 270px) 1fr 78px',
            gap: 10,
            alignItems: 'center',
            paddingBottom: 8,
            marginBottom: 8,
            borderBottom: '1px solid var(--border-color)',
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
          }}
        >
          <span style={{ fontWeight: 700 }}>{t('論文（著者・年・略称）', 'Paper (Authors, Year, Short Title)')}</span>
          <div style={{ position: 'relative', height: 18 }}>
            {LOG_TICKS.map((tick) => (
              <span
                key={tick.val}
                className="mono"
                style={{
                  position: 'absolute',
                  left: `${toLogPct(tick.val)}%`,
                  transform: 'translateX(-50%)',
                  fontWeight: 700,
                }}
              >
                {tick.label}
              </span>
            ))}
          </div>
          <span style={{ textAlign: 'right', fontWeight: 700 }}>{t('被引用数', 'Citations')}</span>
        </div>

        {/* Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {displayed.map((p) => {
            const pct = toLogPct(p.citations);
            const isSelected = activePaper?.refId === p.refId;
            const barColor = p.kind === 'review' ? '#a855f7' : '#0ea5e9';
            const rowEn = BENCHMARK_PAPERS_EN[p.refId];
            const rowShort = isEn ? (rowEn?.shortLabel ?? p.shortLabel) : p.shortLabel;
            const rowFieldLabel = isEn ? FIELD_META[p.field].labelEn : p.fieldLabel;
            return (
              <button
                key={p.refId}
                type="button"
                onClick={() => setSelected(p)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(185px, 270px) 1fr 78px',
                  gap: 10,
                  alignItems: 'center',
                  textAlign: 'left',
                  padding: '5px 7px',
                  borderRadius: 7,
                  border: isSelected ? `1.5px solid ${barColor}` : '1px solid transparent',
                  background: isSelected ? 'var(--bg-card)' : 'transparent',
                  cursor: 'pointer',
                  color: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: p.kind === 'review' ? 99 : 2,
                      background: FIELD_META[p.field].color,
                      flexShrink: 0,
                    }}
                    title={rowFieldLabel}
                  />
                  <span
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: isSelected ? 700 : 500,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={`${rowShort} (${rowFieldLabel})`}
                  >
                    {rowShort}
                  </span>
                </div>

                <div style={{ position: 'relative', height: 16, display: 'flex', alignItems: 'center' }}>
                  {LOG_TICKS.map((tick) => (
                    <span
                      key={tick.val}
                      style={{
                        position: 'absolute',
                        left: `${toLogPct(tick.val)}%`,
                        top: 0,
                        bottom: 0,
                        width: 1,
                        background: 'var(--border-color)',
                        opacity: 0.65,
                      }}
                    />
                  ))}
                  <div
                    style={{
                      width: `${Math.max(2, pct)}%`,
                      height: p.kind === 'review' ? 8 : 10,
                      borderRadius: p.kind === 'review' ? 99 : 4,
                      background: barColor,
                      opacity: isSelected ? 1 : 0.82,
                      position: 'relative',
                      zIndex: 1,
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>

                <span
                  className="mono"
                  style={{
                    textAlign: 'right',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    color: isSelected ? barColor : 'var(--text-secondary)',
                  }}
                >
                  {p.citations.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </div>
        </>
      )}
    </section>
  );
};
