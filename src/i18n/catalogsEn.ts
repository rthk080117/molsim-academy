export interface BenchmarkPaperEn {
  shortLabel: string;
  source?: string;
  coreConcept: string;
}

export const BENCHMARK_PAPERS_EN: Record<string, BenchmarkPaperEn> = {
  // 1. DFT
  'pbe-1996': {
    shortLabel: 'Perdew, Burke & Ernzerhof (1996) — PBE',
    coreConcept: 'Parameter-free standard GGA exchange-correlation functional built from fundamental constants (κ = 0.804; de facto standard for solids and materials).',
  },
  'becke-1993': {
    shortLabel: 'Becke (1993) — Hybrid Functional (B3)',
    coreConcept: 'Adiabatic-connection exact HF exchange mixing (a₀ = 0.20) reducing molecular thermochemistry MAE to 2.4 kcal/mol.',
  },
  'kohn-sham-1965': {
    shortLabel: 'Kohn & Sham (1965) — KS Equations',
    coreConcept: 'Treats non-interacting kinetic energy T_s[n] exactly via orbitals, establishing practical self-consistent field (SCF) DFT.',
  },
  'hohenberg-kohn-1964': {
    shortLabel: 'Hohenberg & Kohn (1964) — HK Theorems',
    coreConcept: 'Proves the ground-state energy is uniquely determined by a universal functional F[n] of the 3D electron density n(r).',
  },
  'burke-2012': {
    shortLabel: 'Burke (2012) — DFT Perspective',
    coreConcept: 'Systematizes the band-gap problem (Δ_xc), dispersion, strong-correlation limits, and warnings against functional shopping.',
  },
  // 2. MD
  'plimpton-1995': {
    shortLabel: 'Plimpton (1995) — Parallel MD (LAMMPS)',
    source: 'UNN Digital Library Catalog',
    coreConcept: 'Spatial-decomposition parallel algorithm (O((N/P)^{2/3}) communication) founding large-scale parallel MD (LAMMPS).',
  },
  'nose-1984': {
    shortLabel: 'Nosé (1984) — Extended-System NVT MD',
    coreConcept: 'Extended Hamiltonian with virtual time-scaling variable s generating the exact canonical (NVT) distribution.',
  },
  'parrinello-rahman-1981': {
    shortLabel: 'Parrinello & Rahman (1981) — Variable-Cell NPT',
    coreConcept: 'Allows both volume and shape changes of the periodic cell matrix h to reproduce polymorphic crystal transitions under arbitrary stress.',
  },
  'verlet-1967': {
    shortLabel: 'Verlet (1967) — Verlet Integrator & Neighbor List',
    source: 'UNN Digital Library Catalog',
    coreConcept: 'Time-reversible Verlet integration and neighbor list delivering ~10× speedup for classical fluids.',
  },
  'car-parrinello-1985': {
    shortLabel: 'Car & Parrinello (1985) — Ab Initio MD (CPMD)',
    coreConcept: 'Introduces fictitious orbital mass μ to evolve electronic orbitals alongside nuclei, founding ab initio molecular dynamics.',
  },
  // 3. MC
  'metropolis-1953': {
    shortLabel: 'Metropolis et al. (1953) — Metropolis Algorithm',
    coreConcept: 'Solved the 2D hard-sphere equation of state on MANIAC, establishing importance-sampling MCMC.',
  },
  'hastings-1970': {
    shortLabel: 'Hastings (1970) — MH Generalization',
    coreConcept: 'Generalized acceptance criteria to asymmetric proposal distributions q_ij (Metropolis-Hastings) and autocorrelation variance estimation.',
  },
  'gillespie-1976': {
    shortLabel: 'Gillespie (1976/1977) — Stochastic SSA',
    coreConcept: 'Two-random-number direct method exact to the chemical master equation for continuous-time discrete reaction networks.',
  },
  'bortz-kalos-lebowitz-1975': {
    shortLabel: 'Bortz, Kalos & Lebowitz (1975) — BKL kMC',
    coreConcept: 'Rejection-free n-fold way (kinetic Monte Carlo) overcoming low-temperature freezing with ~10× speedup.',
  },
  'wang-landau-2001': {
    shortLabel: 'Wang & Landau (2001) — Density of States g(E)',
    coreConcept: 'Temperature-independent flat-histogram walk overcoming first-order transition barriers to obtain free energies at all temperatures.',
  },
  // 4. COSMO-RS / SAC
  'klamt-schuurmann-1993': {
    shortLabel: 'Klamt & Schüürmann (1993) — Original COSMO',
    coreConcept: 'Conductor screening with scaling f(ε)=(ε−1)/(ε+0.5) and analytical gradients for fast, stable continuum solvation.',
  },
  'klamt-1995': {
    shortLabel: 'Klamt (1995) — Original COSMO-RS',
    coreConcept: 'Couples molecular surface charge density σ-profiles with surface-segment statistical thermodynamics for real-solvent equilibria.',
  },
  'klamt-1998': {
    shortLabel: 'Klamt et al. (1998) — COSMO-RS Refinement',
    coreConcept: 'Achieved 0.40 kcal/mol RMS across 642 experimental points using only 8 universal parameters plus an explicit H-bond term E_hb.',
  },
  'lin-sandler-2002': {
    shortLabel: 'Lin & Sandler (2002) — Original COSMO-SAC',
    coreConcept: 'Established Gibbs–Duhem consistent COSMO-SAC with Staverman–Guggenheim combinatorial term for academic and OSS workflows.',
  },
  'klamt-2011': {
    shortLabel: 'Klamt (2011) — WIREs Review & D-COSMO-RS',
    coreConcept: 'Synthesizes polar-solvent 7 kT orientation saturation critique of DCSM, OCE robustness, 0.5 kcal/mol accuracy over 2,436 solvation energies, and Direct COSMO-RS.',
  },
  // 5. ML
  'vaswani-2017': {
    shortLabel: 'Vaswani et al. (2017) — Transformer',
    coreConcept: 'Scaled dot-product attention (1/√d_k) and O(1) path length underpinning modern AI and molecular/equivariant Transformers.',
  },
  'breiman-2001': {
    shortLabel: 'Breiman (2001) — Random Forests',
    coreConcept: 'Establishes strength-correlation bound PE*≤ρ̄(1−s²)/s², strong-law convergence, OOB error estimation, and 5% label-noise robustness.',
  },
  'lecun-bengio-hinton-2015': {
    shortLabel: 'LeCun, Bengio & Hinton (2015) — Deep Learning',
    coreConcept: 'Landmark Nature review covering representation learning, backpropagation, four CNN principles, LSTMs, and high-dimensional saddle points.',
  },
  'jordan-mitchell-2015': {
    shortLabel: 'Jordan & Mitchell (2015) — Science Review',
    coreConcept: 'Overviews three learning paradigms, time–data trade-offs, correlation vs. causality, and differential privacy.',
  },
  'butler-2018': {
    shortLabel: 'Butler et al. (2018) — Materials Science ML Review',
    source: 'Author-reported (SciSpace 4,633)',
    coreConcept: 'Organizes symmetry-aware descriptors, leveraging failed experiments (89% synthesis prediction), 2M-crystal screening, and four frontiers.',
  },
  // 6. MLIP
  'behler-parrinello-2007': {
    shortLabel: 'Behler & Parrinello (2007) — Original HDNNP',
    coreConcept: 'Local atomic energy decomposition E = Σ E_i and ACSF symmetry functions launching O(N), 10⁵× faster MLIPs.',
  },
  'batzner-2022': {
    shortLabel: 'Batzner et al. (2022) — NequIP E(3) Equivariant GNN',
    coreConcept: 'E(3)-equivariant tensor products surpassing DeePMD across four water phases using 1/1,000 the data (133 structures).',
  },
  'bartok-2010': {
    shortLabel: 'Bartók et al. (2010) — Original GAP',
    coreConcept: '4D hyperspherical bispectrum descriptors and sparse Gaussian process regression achieving <1 meV/atom quantum accuracy.',
  },
  'unke-2021': {
    shortLabel: 'Unke et al. (2021) — Chem. Rev. Comprehensive Review',
    coreConcept: 'Covers Noether symmetries, why ReLU fails for forces, time-splits, non-local cumulene failure, and MLFF best practices/pitfalls.',
  },
  'behler-2016': {
    shortLabel: 'Behler (2016) — MLIP Perspective',
    coreConcept: 'Systematically compares three MLIP requirements (consistent reference level), four descriptor classes (ACSF/SOAP, etc.), and four methods.',
  },
  // 7. FEM / COMSOL
  'hughes-2005': {
    shortLabel: 'Hughes, Cottrell & Bazilevs (2005) — Original IGA',
    coreConcept: 'Uses exact CAD NURBS geometry directly as FEM basis functions with non-commutative k-refinement to cut ~80% meshing overhead.',
  },
  'turner-1956': {
    shortLabel: 'Turner et al. (1956) — Direct Stiffness FEM',
    coreConcept: 'Established triangular element stiffness matrices, global assembly {F}=[K]{δ}, and Schur static condensation—the engineering origin of FEM.',
  },
  'keyes-2013': {
    shortLabel: 'Keyes et al. (2013) — Multiphysics Review',
    coreConcept: '80-page synthesis of strong/weak vs. tight/loose coupling, JFNK/Schur/ASPIN solvers, five operator-splitting traps, and exascale arithmetic intensity.',
  },
  'dickinson-2014': {
    shortLabel: 'Dickinson, Ekström & Fontes (2014) — COMSOL Electrochemistry',
    coreConcept: 'Covers COMSOL physics interface hierarchy, singularity-targeted AMR (<0.1% error), and preventing black-box misuse.',
  },
  'li-comsol-2009': {
    shortLabel: 'Li et al. (2009) — COMSOL General PDE Modeling',
    coreConcept: 'Demonstrates coupling predefined physics with general coefficient-form PDEs (Eq. 1) and transparent equations for practice and education.',
  },
  // 8. Surrogate Modeling
  'raissi-2017': {
    shortLabel: 'Raissi, Perdikaris & Karniadakis (2019) — Original PINNs',
    coreConcept: 'Autodiff PDE residuals + q=500 implicit RK PINNs, reconstructing full 2D Navier–Stokes pressure fields with zero pressure labels.',
  },
  'karniadakis-2021': {
    shortLabel: 'Karniadakis et al. (2021) — PIML Review',
    coreConcept: 'Synthesizes three routes to embed physics (observational/inductive/learning bias), spectral bias (F-principle), and digital twins.',
  },
  'sacks-1989': {
    shortLabel: 'Sacks et al. (1989) — Original DACE Kriging',
    coreConcept: 'Established exact Kriging BLUP interpolation and space-filling DOE for deterministic computer experiments (zero random noise).',
  },
  'lu-deeponet-2021': {
    shortLabel: 'Lu et al. (2021) — Original DeepONet',
    coreConcept: 'Universal operator approximation via Branch/Trunk inner products, analyzing exponential-to-polynomial convergence and W₂ OOD behavior.',
  },
  'li-2020': {
    shortLabel: 'Li et al. (2021) — Original FNO',
    coreConcept: 'O(n log n) Fourier layers + non-periodic bypass W achieving zero-shot super-resolution and 18 h → 2.5 min MCMC speedup.',
  },
};
