import { TimelineEvent } from '../types';

export interface HistoryEnEntry {
  year?: string;
  title: string;
  scientists?: string;
  milestoneTag?: string;
  background?: string;
  summary: string;
  beginnerNote: string;
  advancedNote: string;
  impact: string;
}

export const DOMAIN_LINEAGE_SUMMARIES_EN: Record<
  TimelineEvent['category'],
  { title: string; arc: string; keyShift: string }
> = {
  quantum: {
    title: '100 Years of Quantum Mechanics, DFT & Reaction Kinetics',
    arc: '1926 Schrödinger & Born-Oppenheimer → 1935 Eyring TST → 1951 Roothaan-Hall SCF → 1964–65 HK/KS-DFT → 1985 AIMD → 1993–96 B3LYP/PBE → 2010–16 DFT-D3/r²SCAN',
    keyShift:
      'Broke through the "exponential wall of 3N-dimensional wavefunctions" using 3D electron density and Jacob\'s Ladder hierarchical approximations, becoming the first-principles standard for reaction kinetics and materials.',
  },
  md: {
    title: '70 Years of MD, Coarse-Grained MD & Reaction Path Search',
    arc: '1957 Hard-Sphere Alder → 1964–67 Liquid Ar & Verlet → 1977 First Protein MD → 1980–85 AMBER/Nosé-Hoover → 1997–2000 DPD/CI-NEB → 2002–13 MetaD/Martini 2/Nobel Prize → 2020–21 WT-MetaD Practice & Martini 3',
    keyShift:
      'Evolved across scales from dozens of hard spheres to millions of atoms, mesoscale coarse-graining, exact saddle-point searches, and finite-temperature free-energy exploration.',
  },
  mc: {
    title: '100 Years of Monte Carlo Methods & Statistical Mechanics',
    arc: '1925–44 Ising & Onsager Exact Solution → 1953 Metropolis → 1969–70 GCMC/Hastings → 1977 Umbrella Sampling → 1987–92 Wolff/GEMC/CBMC → 1996–2001 Parallel Tempering & Wang-Landau',
    keyShift:
      'Conquered intractable high-dimensional partition functions via importance sampling, successively overcoming non-Boltzmann free-energy calculations, critical slowing down, porous adsorption, and rugged energy barriers.',
  },
  cosmo: {
    title: '40 Years of COSMO-RS / COSMO-SAC',
    arc: '1981 PCM → 1993 Conductor-like COSMO → 1995–2000 COSMO-RS → 2002–10 COSMO-SAC / 2010 / dsp → 2020–24 NIST cCOSMO & openCOSMO-RS × MI',
    keyShift:
      'Connected a single quantum-chemical surface-charge calculation (σ-profile) to statistical thermodynamics, evolving from fitting-free phase-equilibrium prediction to open-source tools and MI integration.',
  },
  fem: {
    title: '200 Years of FEM, CFD, Electromagnetics (Microwave), Surrogates & PIML',
    arc: '1822–65 Navier-Stokes & Maxwell → 1943–67 FEM Foundations → 1972–94 SIMPLE/SUPG/SST, Nédélec Edge Elements & PML → 1998 Lagaris Hard-BC NN / COMSOL → 2016–Present SINDy, PINNs/HNN/FNO',
    keyShift:
      'Progressed from single-physics PDE solvers to tightly coupled multiphysics (electromagnetics × heat × CFD) and millisecond-inference physics surrogates and PIML digital twins.',
  },
  ml: {
    title: '70 Years of Machine Learning & Materials Informatics (MI)',
    arc: '1957–86 Perceptron → Backpropagation → 1995–2001 SVM, GPR & RF → 2011–16 MGI, scikit-learn & XGBoost/LightGBM → 2017–19 MPNN, SHAP & BO → 2020–Present Self-Driving Labs & Generative Inverse Design',
    keyShift:
      'Advanced from small-data statistical learning to dominant tabular GBDTs, graph-native GNNs, explainable AI (SHAP), and closed-loop inverse design in self-driving laboratories.',
  },
  mlip: {
    title: '30 Years of Machine Learning Interatomic Potentials (MLIP)',
    arc: '1995 1G PES-NN → 2007 2G Behler-Parrinello → 2010–13 GAP/SOAP → 2018–21 DeePMD, ACE & 4G QEq → 2021–22 E(3)-Equivariant NequIP/MACE → 2023–Present Forces are not Enough & Universal uMLIPs',
    keyShift:
      'Transformed from fixed small-molecule PES fits to O(N) local decompositions, E(3)-equivariant many-body representations, long-range charge transfer, and periodic-table foundation models (e.g., MACE-MP-0).',
  },
};

/**
 * Keyed by exact Japanese `event.title` so existing JA data files stay untouched.
 */
export const HISTORY_EN: Record<string, HistoryEnEntry> = {
  // ==================== QUANTUM / DFT (7) ====================
  'Schrödinger 方程式・Born-Oppenheimer 近似・Thomas-Fermi 模型': {
    title: 'Schrödinger Equation, Born-Oppenheimer Approximation & Thomas-Fermi Model',
    milestoneTag: 'Origin of Quantum Chemistry',
    background:
      'Although quantum mechanics emerged in the early 20th century, the coupled equations of motion for many electrons and nuclei interacting via Coulomb forces were completely unsolvable analytically.',
    summary:
      'The Born-Oppenheimer approximation adiabatically separated electronic and nuclear motion via their mass ratio (>1,836×), giving birth to the Potential Energy Surface (PES)—the foundation of all modern atomistic simulation. In the same year, the Thomas-Fermi model proposed expressing energy purely in terms of electron density, serving as a distant ancestor of DFT.',
    beginnerNote:
      'Heavy nuclei move slowly while light electrons instantaneously relax into their optimal arrangement. This lets us picture nuclear motion as marbles rolling over an energy landscape of valleys and mountain passes.',
    advancedNote:
      'Factorizing the total wavefunction as Ψ(r, R) ≈ ψ_el(r; R) χ_nuc(R) makes the electronic ground-state energy E_0(R) the effective potential for nuclear dynamics. In 1929, Dirac famously declared that the underlying physical laws of chemistry are completely known, but the equations are far too complex to solve—defining the mission of computational chemistry to develop practical approximate methods.',
    impact:
      'Established the Potential Energy Surface concept underpinning DFT, classical MD, and MLIPs.',
  },
  'Hartree-Fock 法と Roothaan-Hall 方程式（分子軌道計算の行列化）': {
    title: 'Hartree-Fock Method & Roothaan-Hall Equations (Matrix Formulation of Molecular Orbitals)',
    milestoneTag: 'Prototype of SCF Calculations',
    background:
      'Direct calculation of many-electron wavefunctions was intractable, so the mean-field Self-Consistent Field (SCF) approximation—where each electron moves in the average field of all others—needed to be cast into an algebraic form solvable by digital computers.',
    summary:
      'The Hartree-Fock (HF) method enforced the Pauli exclusion principle via a Slater determinant. In 1951, Roothaan and Hall expanded molecular orbitals in known basis functions (LCAO), reducing the integro-differential problem to the generalized matrix eigenvalue equation FC = SCε and opening the door to computerized quantum chemistry.',
    beginnerNote:
      'A brilliant transformation that converted formidable differential equations into matrix multiplication and diagonalization—operations computers excel at. Combined with Gaussian-type orbitals (Boys, 1950), it became the ancestor of modern ORCA and Gaussian.',
    advancedNote:
      'While HF captures exact exchange, it omits dynamic electron correlation (the Coulomb hole), leaving large errors in bond dissociation energies and reaction barriers. Efforts to recover electron correlation branched into two major lineages: wavefunction methods (MP2, CCSD(T)) and Density Functional Theory (DFT).',
    impact:
      'Laid the groundwork for iterative SCF algorithms, basis-set expansions, and the exact-exchange term later used in hybrid DFT.',
  },
  'Eyring 遷移状態理論（TST）と絶対反応速度論の確立': {
    title: 'Eyring Transition State Theory (TST) & Absolute Reaction Rate Theory',
    scientists: 'H. Eyring (independently M. G. Evans & M. Polanyi)',
    milestoneTag: 'Foundation of Reaction Kinetics',
    background:
      'Empirical Arrhenius equations and classical hard-sphere collision theory could not explain why experimental pre-exponential (steric) factors deviated by factors of 10⁻¹ to 10⁻⁸.',
    summary:
      'By decomposing a first-order saddle point (activated complex) on the lowest electronic PES into one translational coordinate and 3n−7 vibrations, Eyring derived the absolute rate equation (Eq. 10) featuring the universal frequency factor k_B T / h—where effective mass and barrier width cancel—alongside the transmission coefficient κ and activation entropy ΔS‡.',
    beginnerNote:
      'Opened the path to computing chemical reaction rates from first principles based on the height and narrowness of the mountain pass (transition state), establishing the ~23 kcal/mol room-temperature stability rule of thumb.',
    advancedNote:
      'The original paper (J. Chem. Phys. 3, 107–115) coherently explained the quantum H/D isotope ratio of 2^(3/2), negative temperature coefficients in termolecular reactions, and steric-factor suppression from stiff bending constraints (8π²Ik_BT/h² ≈ 100). It remains the universal basis for modern CI-NEB + harmonic TST and kMC.',
    impact:
      'Directly bridged quantum-chemical PES calculations with chemical kinetics and catalyst design.',
  },
  'Hohenberg-Kohn 定理と Kohn-Sham 方程式（DFT の確立）': {
    title: 'Hohenberg-Kohn Theorems & Kohn-Sham Equations (Birth of DFT)',
    milestoneTag: '1998 Nobel Prize in Chemistry',
    background:
      'Many-electron wavefunctions depend on 3N spatial coordinates for N electrons—what Walter Kohn called the "exponential wall"—causing accurate wavefunction methods to become intractable even for small molecules.',
    summary:
      'The Hohenberg-Kohn theorems (1964) proved that all ground-state properties are uniquely determined by the 3D electron density ρ(r) alone. The following year, the Kohn-Sham equations (1965) introduced a fictitious non-interacting electron system, completing a practical computational framework.',
    beginnerNote:
      'Instead of tracking the simultaneous positions of 100 individual electrons, you only need to know how dense the electron cloud is at each point in 3D space—a revolutionary shift in perspective.',
    advancedNote:
      'Kohn and Sham isolated the bulk of the kinetic energy—whose poor approximation had doomed Thomas-Fermi theory—as an exact single-particle orbital sum T_s[ρ], collecting all unknown quantum many-body effects into the exchange-correlation functional E_xc[ρ]. First adopted in solid-state physics via LDA, DFT exploded across chemistry after 1990s functional breakthroughs (W. Kohn, 1998 Nobel Prize).',
    impact:
      'Combining O(N³) scaling with high practical accuracy, DFT became the most widely used first-principles method in materials science, chemistry, and condensed-matter physics.',
  },
  'Car-Parrinello 第一原理分子動力学（AIMD / CPMD）の誕生': {
    title: 'Birth of Car-Parrinello Ab Initio Molecular Dynamics (AIMD / CPMD)',
    milestoneTag: 'Fusion of DFT & MD',
    background:
      'Classical MD relied on fixed bonding topologies and could not describe chemical reactions, while standard DFT was limited to static 0 K structures—leaving no first-principles way to simulate finite-temperature bond-breaking liquids or amorphous phases.',
    summary:
      'Car and Parrinello assigned a fictitious mass to Kohn-Sham orbitals within an extended Lagrangian, propagating nuclear equations of motion and electronic orbitals simultaneously (CPMD) and launching the era of ab initio MD (AIMD).',
    beginnerNote:
      'Combined "electron calculation (DFT)" with "atomic motion movies (MD)", making it possible to simulate proton transfer in water, molten silicon, and catalytic reactions without empirical force fields.',
    advancedNote:
      'By keeping electrons adiabatically close to the Born-Oppenheimer surface without full SCF diagonalization at every step, CPMD made AIMD feasible. Today, faster hardware and eigensolvers allow Born-Oppenheimer MD (BOMD) alongside CPMD, serving as the primary training-data engine for MLIPs.',
    impact:
      'Enabled finite-temperature first-principles dynamics with bond making and breaking, directly feeding modern MLIP datasets.',
  },
  'GGA（BLYP / PBE）とハイブリッド汎関数（B3LYP）の革命': {
    title: 'GGA (BLYP / PBE) & Hybrid Functional (B3LYP) Revolution',
    milestoneTag: 'Leap Up Jacob\'s Ladder',
    background:
      'Through the 1980s, the Local Density Approximation (LDA) overestimated chemical bond energies by 20–30 kcal/mol, leading chemists to view DFT as useful for crystals but unsuitable for chemical reactions.',
    summary:
      'Generalized Gradient Approximations incorporating the density gradient ∇ρ (Becke88, LYP, and the non-empirical 1996 PBE) and the hybrid functional B3LYP (Becke 1993 / Stephens 1994), mixing ~20% exact Hartree-Fock exchange, dramatically reduced DFT errors toward chemical accuracy.',
    beginnerNote:
      'Accounting not just for electron density, but also for how steeply it changes and mixing in a fraction of exact quantum exchange, brought DFT close to experimental accuracy and triggered its worldwide adoption in chemistry labs.',
    advancedNote:
      'Becke\'s adiabatic connection (Half-and-Half → 3-parameter B3LYP) and Perdew-Burke-Ernzerhof\'s non-empirical GGA (PBE, 1996) satisfying exact physical constraints established the dual de facto standards for molecular chemistry and solid-state physics. J. A. Pople shared the 1998 Nobel Prize with Kohn for Gaussian and computational chemistry methods.',
    impact:
      'Elevated DFT from a solid-state physics method into the universal workhorse of chemistry and materials science.',
  },
  'HSE06・DFT-D3 分散力補正・SCAN / r²SCAN による現代 DFT の成熟': {
    title: 'Maturation of Modern DFT: HSE06, DFT-D3 Dispersion & SCAN / r²SCAN',
    milestoneTag: 'Modern DFT Standard Toolkit',
    background:
      'Even PBE and B3LYP suffered from three major shortcomings: semiconductor band-gap underestimation, missing van der Waals dispersion interactions, and failures in strongly correlated transition metals.',
    summary:
      'Screened range-separated hybrid HSE06 (2003–2006) made accurate solid-state band gaps practical, Grimme\'s DFT-D3 (2010) rectified dispersion forces at negligible cost, and meta-GGA SCAN (2015; numerically stabilized as r²SCAN in 2020) satisfied all 17 known exact constraints.',
    beginnerNote:
      'Assembled the complete practical toolkit to accurately compute phenomena traditional DFT struggled with, such as weak van der Waals attraction between molecules and optical absorption in solar cells and semiconductors.',
    advancedNote:
      'Combined with Blöchl\'s Projector Augmented-Wave (PAW, 1994) formalism, protocols such as PBE+D3, r²SCAN+rVV10, HSE06, and DFT+U became standardized across VASP, Quantum ESPRESSO, and ORCA—underpinning the Materials Project and modern universal MLIP databases.',
    impact:
      'Completed the quantitative foundation for molecules, crystals, interfaces, catalysts, battery materials, and large-scale DFT databases.',
  },

  // ==================== MC / STATISTICAL MECHANICS (6) ====================
  'イジングモデルの提案と 2 次元 Onsager 厳密解': {
    title: 'Ising Model Proposal & Onsager\'s Exact 2D Solution',
    milestoneTag: 'Landmark of Phase-Transition Theory',
    background:
      'Whether phase transitions—such as a magnet abruptly losing magnetization above its Curie temperature—could truly emerge from microscopic statistical-mechanics partition functions was a central debate of the early 20th century.',
    summary:
      'After Ernst Ising showed in 1925 that the 1D chain exhibits no phase transition, Lars Onsager solved the 2D square-lattice Ising partition function exactly in 1944 via the transfer-matrix method, mathematically proving a second-order phase transition at k_B T_c / J = 2/ln(1+√2) ≈ 2.269.',
    beginnerNote:
      'Proved mathematically that even a simple rule—"prefer aligning with neighboring magnets"—produces a dramatic collective phase transition at a sharp critical temperature when arranged in 2D.',
    advancedNote:
      'Onsager\'s solution exposed the breakdown of mean-field theory (β = 1/2), yielding exact 2D critical exponents (β = 1/8, γ = 7/4, ν = 1, logarithmic specific-heat divergence). It catalyzed Kadanoff scaling, Wilson\'s renormalization group (1982 Nobel Prize in Physics), and the gold-standard benchmark for MC algorithms.',
    impact:
      'Established modern phase-transition theory and the primary verification benchmark for Monte Carlo methods.',
  },
  'モンテカルロ法の考案と Metropolis アルゴリズム（MANIAC）': {
    title: 'Invention of the Monte Carlo Method & Metropolis Algorithm (MANIAC)',
    milestoneTag: 'Birth of Computational Statistical Mechanics',
    background:
      'Equilibrium statistical mechanics of many-particle systems requires integrals over hundreds or thousands of dimensions, where grid-based numerical quadrature is astronomically intractable.',
    summary:
      'Following Ulam and von Neumann\'s naming of random-number simulation as the "Monte Carlo method," Metropolis, Rosenbluth, and Teller published the importance-sampling algorithm on the Los Alamos MANIAC computer in 1953, computing the equation of state of 2D hard disks.',
    beginnerNote:
      'By nudging a particle randomly and accepting moves that lower energy—while occasionally accepting uphill moves with a temperature-dependent probability—computers could reproduce natural thermal fluctuations.',
    advancedNote:
      'Markov Chain Monte Carlo (MCMC) cancels the intractable partition function Z in probability ratios while enforcing detailed balance via P_acc = min(1, exp(−ΔE/k_B T)). Ranked among the top 10 algorithms of the 20th century, its impact spans molecular simulation, Bayesian statistics, machine learning, and finance.',
    impact:
      'Launched computational statistical mechanics and introduced importance sampling to all of modern data science.',
  },
  'グランドカノニカル MC（GCMC）と Metropolis-Hastings 一般化': {
    title: 'Grand Canonical MC (GCMC) & Metropolis-Hastings Generalization',
    milestoneTag: 'Gas Adsorption & General MCMC',
    background:
      'The 1953 Metropolis method was restricted to fixed particle number (NVT) and symmetric trial moves, unable to model open-system gas adsorption in porous materials or efficient asymmetric proposals.',
    summary:
      'In 1969, Norman and Filinov formulated Grand Canonical MC (μVT ensemble) with particle insertions and deletions at constant chemical potential μ; in 1970, W. K. Hastings generalized the acceptance rule to arbitrary asymmetric proposal distributions T(A→B) ≠ T(B→A).',
    beginnerNote:
      'Allowed gas molecules to enter and leave nanopores directly in simulation (GCMC), laying the groundwork for predicting CO₂ uptake in MOFs and zeolites prior to synthesis.',
    advancedNote:
      'Hastings\' acceptance criterion P_acc = min(1, [π(B)T(B→A)]/[π(A)T(A→B)]) rigorously justified biased sampling schemes such as CBMC and smart MC. GCMC became the chemical-engineering standard for adsorption isotherms in codes like RASPA.',
    impact:
      'Established porous-material adsorption modeling (GCMC) and the unified mathematical basis of modern MCMC.',
  },
  'アンブレラサンプリング（非物理分布リウェイティング自由エネルギー計算）': {
    title: 'Umbrella Sampling (Non-Boltzmann Reweighting for Free Energy)',
    milestoneTag: 'Origin of Enhanced Free-Energy Sampling',
    background:
      'Standard Boltzmann sampling virtually never visits high barriers or tail regions with probabilities around 10⁻⁸, causing direct free-energy difference (ΔA) calculations to fail.',
    summary:
      'Torrie and Valleau (J. Comput. Phys. 23, 187) sampled a non-physical weighted distribution with biasing function w(q^N) and recovered exact equilibrium averages and free energies via the ratio estimator ⟨θ⟩₀ = ⟨θ/w⟩_w / ⟨1/w⟩_w.',
    beginnerNote:
      'Places an artificial "umbrella" restraint over rarely visited high-energy passes to force thorough sampling, then mathematically divides out the bias to reconstruct the true free-energy landscape.',
    advancedNote:
      'Using only 2–4 runs on Lennard-Jones fluid, it reproduced thermodynamics from the triple point to 2T_c (0.7 ≤ kT/ε ≤ 2.8)—even inside the unstable coexistence loop (∂²A/∂V² < 0) where TI fails—to 0.005 NkT accuracy. Later paired with WHAM (1992) and MBAR (2008), it became a cornerstone of MD free-energy calculations.',
    impact:
      'Pioneered enhanced sampling for rare-event, phase-transition, and membrane-permeation PMF calculations.',
  },
  'クラスター法（Swendsen-Wang / Wolff）・Gibbs MC・CBMC の革新': {
    title: 'Cluster Algorithms (Swendsen-Wang / Wolff), Gibbs Ensemble MC & CBMC',
    milestoneTag: 'Overcoming Critical Slowing Down & Chain Adsorption',
    background:
      'Single-spin-flip Metropolis suffered from severe "critical slowing down" near phase transitions, while standard GCMC insertions of chain hydrocarbons into nanopores collided with walls and were rejected nearly 100% of the time.',
    summary:
      'Swendsen-Wang (1987) and Wolff (1989) flipped entire aligned spin clusters to beat critical slowing down; Panagiotopoulos (1987) introduced Gibbs Ensemble MC for interface-free vapor-liquid coexistence across two boxes; Siepmann and Frenkel (1992) created Configurational-Bias MC (CBMC) to grow chain molecules segment by segment.',
    beginnerNote:
      'Broke past "moving one particle at a time" with creative collective moves: flipping whole magnetic domains, linking gas and liquid boxes directly, and threading long polymer chains segment-by-segment into tight pores.',
    advancedNote:
      'Wolff\'s algorithm reduced the 2D Ising dynamic critical exponent from z ≈ 2.17 to z ≈ 0.25. CBMC corrects growth-generation bias exactly via Rosenbluth weights in detailed balance, enabling long-alkane adsorption in zeolites and polymer phase-equilibrium studies.',
    impact:
      'Completed the modern MC algorithmic suite for complex phase transitions, vapor-liquid equilibria, and chain-molecule adsorption.',
  },
  '並列焼き戻し（交換モンテカルロ法）と Wang-Landau 法': {
    title: 'Parallel Tempering (Replica Exchange MC) & Wang-Landau Sampling',
    milestoneTag: 'High-Barrier & Generalized-Ensemble MC',
    background:
      'In rugged energy landscapes with countless deep local minima—such as spin glasses and protein folding—low-temperature MC becomes trapped indefinitely in a single valley (broken ergodicity).',
    summary:
      'Exchange Monte Carlo / Parallel Tempering (Hukushima & Nemoto, 1996) ran parallel replicas across temperatures and probabilistically swapped configurations; the Wang-Landau algorithm (2001) performed flat-histogram random walks in energy space to directly estimate the density of states g(E).',
    beginnerNote:
      'Hot replicas freely cross mountains to discover new valleys and swap structures with cold replicas that explore them precisely—unlocking rugged folding and phase-transition problems.',
    advancedNote:
      'Hukushima & Nemoto (1996) led directly to Replica Exchange MD (REMD; Sugita & Okamoto, 1999). Wang-Landau\'s iterative flat-histogram refinement reconstructs partition functions and free energies across all temperatures from a single simulation.',
    impact:
      'Established generalized-ensemble exploration of rugged landscapes, merging deeply with enhanced-sampling MD.',
  },

  // ==================== MD / FORCE FIELDS (8) ====================
  '世界初の分子動力学（MD）シミュレーション（剛体球 Alder 転移）': {
    title: 'World\'s First Molecular Dynamics (MD) Simulation (Hard-Sphere Alder Transition)',
    milestoneTag: 'Dawn of Computer Experiments',
    background:
      'Whether purely repulsive "hard billiard balls" with zero attractive force could freeze into an ordered crystal upon compression was a major unresolved question in theoretical physics.',
    summary:
      'Using an IBM 704 at Lawrence Livermore National Laboratory, Alder and Wainwright tracked event-driven collisions of dozens to hundreds of hard spheres, demonstrating for the first time that purely entropic packing drives a fluid-solid transition (the Alder transition).',
    beginnerNote:
      'The very first "virtual microscope" movie of colliding particles in a computer—and it stunned theorists by discovering crystallization without any attractive forces.',
    advancedNote:
      'Implemented event-driven MD by analytically solving exact collision times between consecutive encounters. Proved that simulation is not merely numerical verification, but a "third pillar of science" alongside theory and experiment capable of discovering new physics.',
    impact:
      'Launched Molecular Dynamics (MD) as a discipline tracking the real-time evolution of many-body particle systems.',
  },
  '連続ポテンシャル MD（液体アルゴン）と Verlet 時間積分法の確立': {
    title: 'Continuous-Potential MD (Liquid Argon) & Verlet Time Integration',
    milestoneTag: 'Blueprint of Modern MD Engines',
    background:
      'Hard-sphere models could not capture realistic intermolecular attractions or continuous forces, and MD needed a fast integration scheme capable of conserving energy over very long trajectories.',
    summary:
      'A. Rahman (1964) simulated 864 argon atoms with a Lennard-Jones potential, reproducing neutron-scattering radial distribution functions g(r) and diffusion coefficients. L. Verlet (1967) introduced the simple, remarkably stable Verlet integrator and neighbor lists (Verlet lists).',
    beginnerNote:
      'Upgraded from billiard balls to realistic liquids that repel up close and attract at medium range, while inventing a computational recipe (Verlet integration) that keeps energy accurate over millions of steps.',
    advancedNote:
      'Verlet integration (later cast into synchronous Velocity Verlet by Swope et al., 1982) is time-reversible and symplectic, conserving a shadow Hamiltonian without secular drift. It remains the standard integrator across classical MD, AIMD, and MLIP-MD.',
    impact:
      'Enabled quantitative liquid structure and transport calculations and established the core algorithms of modern MD software.',
  },
  '世界初のタンパク質分子動力学シミュレーション（BPTI 9.2 ps）': {
    title: 'First Protein Molecular Dynamics Simulation (BPTI, 9.2 ps)',
    milestoneTag: 'Birth of Biomolecular MD',
    background:
      'Proteins were widely pictured as rigid, static sculptures seen in X-ray crystal structures; the extent of their atomic-scale thermal flexibility was unknown.',
    summary:
      'McCammon, Gelin, and Karplus executed a 9.2-picosecond vacuum MD simulation of 58-residue bovine pancreatic trypsin inhibitor (BPTI, ~500 heavy atoms), proving in Nature (1977) that proteins continuously breathe and fluctuate softly at room temperature to function.',
    beginnerNote:
      'The landmark paper showing that computers could animate not only simple spherical argon atoms, but also intricately folded biological proteins.',
    advancedNote:
      'Validated empirical biomolecular energy functions combining bond, angle, dihedral, and non-bonded terms, shifting structural biology toward a dynamic-ensemble view—a lineage culminating in the 2013 Nobel Prize in Chemistry (Karplus, Levitt, Warshel).',
    impact:
      'The direct origin of computational drug discovery and modern millisecond-scale biomolecular MD.',
  },
  '汎用古典力場（AMBER / CHARMM / OPLS）と Nosé-Hoover 熱浴・圧浴': {
    title: 'General Classical Force Fields (AMBER / CHARMM / OPLS) & Nosé-Hoover Thermostats/Barostats',
    milestoneTag: 'Practical NVT / NPT-MD Established',
    background:
      'Early MD was restricted to isolated microcanonical (NVE) systems and lacked standardized, transferable parameter sets covering organic molecules, water, and proteins.',
    summary:
      'AMBER (1981–1984), CHARMM (1983), OPLS (1984), and TIP3P/SPC water models standardized empirical force fields, while the Parrinello-Rahman barostat (1981) enabled anisotropic cell deformation and the Nosé-Hoover thermostat (1984–1985) deterministically generated exact canonical (NVT) distributions.',
    beginnerNote:
      'Created standard "spring-and-charge building kits" (force fields) for molecules and let simulations run under real laboratory conditions—constant room temperature and 1 atm pressure.',
    advancedNote:
      'Shuichi Nosé (1984) formulated an extended Hamiltonian with virtual time scaling that generates the exact canonical distribution, which Hoover (1985) recast into concise real-time friction equations. Together they have anchored equilibrium MD thermal control for four decades.',
    impact:
      'Made laboratory-condition (300 K, 1 atm) MD a routine everyday tool across chemistry, pharmaceuticals, polymers, and materials.',
  },
  'PME 長距離静電高速化・オープン MD ソフト（GROMACS / LAMMPS）と REMD': {
    title: 'PME Long-Range Electrostatics, Open MD Codes (GROMACS / LAMMPS) & REMD',
    scientists: 'T. Darden et al. / H. Berendsen Group / S. Plimpton / Y. Sugita & Y. Okamoto',
    milestoneTag: 'Massively Parallel MD Ecosystem',
    background:
      'Exact Ewald summation for long-range Coulomb forces scaled as O(N^(3/2))–O(N²), forming the primary bottleneck for simulating tens of thousands of atoms in aqueous or membrane environments.',
    summary:
      'Particle Mesh Ewald (PME, 1993/1995) accelerated long-range electrostatics to O(N log N) using 3D FFTs. Concurrently, spatial-decomposition parallelism (Plimpton, 1995 → LAMMPS), GROMACS (1995), and Replica Exchange MD (REMD; Sugita & Okamoto, 1999) transformed large-scale MD.',
    beginnerNote:
      'Fast, accurate electrostatic algorithms (PME) paired with open-source parallel software (GROMACS and LAMMPS) made simulating tens to hundreds of thousands of atoms practical.',
    advancedNote:
      'Combining PME with LINCS bond constraints (Hess et al., 1997) eliminated cutoff artifacts while stabilizing Δt = 2 fs trajectories. LAMMPS and GROMACS remain the two global open-source pillars for materials and biomolecular MD.',
    impact:
      'Built the scalable parallel software and electrostatics infrastructure behind modern aqueous, electrolyte, and biomolecular MD.',
  },
  '定量的 DPD（Groot–Warren）と Climbing-Image NEB（Henkelman）の確立': {
    title: 'Quantitative DPD (Groot–Warren) & Climbing-Image NEB (Henkelman)',
    milestoneTag: 'Mesoscale Fluids & Exact Saddle-Point Search',
    background:
      'Mesoscale polymer phase-separation modeling needed quantitative mapping to Flory-Huggins χ and large-timestep integrators, while catalytic reaction modeling needed an exact saddle-point method free of standard NEB barrier underestimation.',
    summary:
      'In 1997, Groot & Warren established quantitative DPD via a Modified Velocity-Verlet integrator (50× larger Δt) and Flory-Huggins mapping (a_ii = 25, χ = 0.286 Δa). In 2000, Henkelman et al. introduced CI-NEB—removing springs on the highest-energy image and inverting its tangent force—alongside variable spring constants.',
    beginnerNote:
      'Delivered both DPD for quantitative mesoscale polymer/fluid self-assembly and CI-NEB for pinpointing exact chemical transition states at virtually no extra cost.',
    advancedNote:
      'Groot & Warren (1997) also exposed standard DPD\'s inability to support vapor-liquid coexistence and its three-orders-of-magnitude Schmidt-number gap (Sc ≈ 1 vs. real water 10³). Henkelman et al. (2000) captured a 0.5 Å Ir substrate lift in CH₄/Ir(111) and converged H₂/Si(100) in as few as 178 force evaluations.',
    impact:
      'Created international de facto standards for mesoscale soft-matter simulation and first-principles reaction-path searches.',
  },
  'メタダイナミクス・粗視化 Martini・GPU 革命と 2013 年ノーベル化学賞': {
    title: 'Metadynamics, Coarse-Grained Martini, the GPU Revolution & 2013 Nobel Prize',
    milestoneTag: '2013 Nobel Prize in Chemistry',
    background:
      'Conventional MD with 2 fs timesteps struggled to reach microsecond-to-millisecond rare events such as drug unbinding, phase transitions, and lipid-membrane self-assembly.',
    summary:
      'Metadynamics (2002) autonomously escaped free-energy basins, Martini coarse-graining (2004–2007) extended timescales >100× by grouping atoms into beads, and GPU acceleration (OpenMM / GROMACS-GPU) dramatically sped up trajectories. In 2013, the Nobel Prize in Chemistry honored multiscale QM/MM and biomolecular modeling.',
    beginnerNote:
      'Three breakthroughs converged—auto-filling energy valleys (metadynamics), grouping atoms into beads (coarse-graining), and gaming-GPU acceleration—turning MD into a powerhouse for drug and materials design.',
    advancedNote:
      'The 2013 Nobel citation for "multiscale models for complex chemical systems" (Karplus, Levitt, Warshel) articulates the very intellectual backbone of today\'s DFT → MLIP → MD → FEM multiscale paradigm.',
    impact:
      'Cemented multiscale molecular simulation as a core pillar of modern chemistry and life sciences.',
  },
  'ボトムアップ MS-CG・Martini 2.0 → Martini 3・WT-MetaD 実践体系の完成': {
    title: 'Bottom-Up MS-CG, Martini 2.0 → Martini 3 & Mature WT-MetaD Practice',
    milestoneTag: 'Modern CG-MD & Enhanced Sampling Maturity',
    background:
      'Early coarse-grained models (Martini 2.0) suffered from artificial room-temperature freezing of P4 water and overly sticky proteins; bottom-up CG faced representability/transferability limits; and standard MetaD struggled with overfilling and CV selection.',
    summary:
      'MS-CG force matching (2005) and Noid\'s unified statistical mechanics (2013) completed bottom-up CG theory. Bussi & Laio (2020) codified WT-MetaD convergence diagnostics and PLUMED best practices, while Martini 3 (2021) introduced recalibrated R/S/T bead sizes and dedicated W water to resolve freezing and protein stickiness.',
    beginnerNote:
      'Long-standing practical headaches—water freezing at room temperature, proteins clumping excessively, and validating reaction coordinates (CVs)—were largely overcome by Martini 3 and PLUMED best practices.',
    advancedNote:
      'Noid (2013) proved equivalences between relative-entropy minimization and IMC, and between MS-CG and g-YBG, while framing five grand challenges. Souza et al. (2021) achieved 2 kJ/mol transfer-ΔG MAE across 260 compounds while candidly noting coarse-graining\'s intrinsic reverse temperature dependence of the hydrophobic effect.',
    impact:
      'Established modern standards for mesoscale biomolecular/polymer design and finite-temperature free-energy calculation.',
  },

  // ==================== COSMO-RS / COSMO-SAC (4) ====================
  '連続体溶媒和（PCM）から完全導体近似 COSMO の誕生へ': {
    title: 'From Dielectric Continuum Solvation (PCM) to Conductor-like COSMO',
    milestoneTag: 'Birth of COSMO',
    background:
      'Earlier dielectric continuum models (PCM, 1981) required evaluating complex normal electric-field boundary conditions on molecular cavities, causing numerical instability and high computational cost.',
    summary:
      'In 1993, Andreas Klamt and G. Schüürmann at Bayer modeled the solvent first as an ideal conductor (ε = ∞), solving a simple linear system for surface screening charges q* and scaling afterward by a finite-dielectric factor f(ε)—creating COSMO (COnductor-like Screening MOdel).',
    beginnerNote:
      'By embedding a molecule inside a hypothetical metal mold that cancels electric fields completely, COSMO made computing molecular surface charge patterns dramatically faster and more stable.',
    advancedNote:
      'The Dirichlet boundary condition Φ_total = 0 yields the linear system A q* = −Φ_solute, which reduces outlying-charge error and gives smooth analytic gradients for geometry optimization. Its surface screening charge densities σ became the direct key to COSMO-RS two years later.',
    impact:
      'Accelerated and stabilized quantum-chemical solvation modeling while creating the molecular input foundation for COSMO-RS / SAC.',
  },
  'COSMO-RS（Real Solvents）の誕生：量子化学×統計熱力学の架け橋': {
    title: 'Birth of COSMO-RS (Real Solvents): Bridging Quantum Chemistry & Statistical Thermodynamics',
    milestoneTag: 'Fitting-Free Phase-Equilibrium Prediction',
    background:
      'Classical chemical-engineering activity models (Wilson, NRTL, UNIQUAC, UNIFAC) required vast binary experimental datasets for parameter fitting and failed on novel compounds or unmeasured functional groups.',
    summary:
      'In 1995, Klamt applied statistical thermodynamics to pairwise contacts of COSMO surface charge distributions (σ-profiles), predicting chemical potentials, activity coefficients, solubilities, and vapor-liquid equilibria for arbitrary mixtures without binary experimental fitting (refined in 1998–2000 with explicit hydrogen bonding and temperature dependence).',
    beginnerNote:
      'Run a single DFT calculation per molecule once; then statistical thermodynamics of surface charge patches predicts solubility across thousands of solvents in seconds.',
    advancedNote:
      'Electrostatic misfit energy (α\'/2)(σ+σ\')² and hydrogen-bonding terms define a self-consistent σ-potential equation μ_S(σ). Using only ~10 universal parameters, COSMO-RS spans organic solvents, pharmaceuticals, and ionic liquids, becoming an industrial standard via COSMOtherm.',
    impact:
      'Forged the first direct bridge between first-principles quantum chemistry and chemical process engineering.',
  },
  'COSMO-SAC の提案と水素結合分離・分散力拡張（COSMO-SAC-2010 / dsp）': {
    title: 'COSMO-SAC & Extensions for Split Hydrogen Bonding and Dispersion (2010 / dsp)',
    milestoneTag: 'Open Academic Formulation',
    background:
      'Despite COSMO-RS\'s theoretical elegance, reliance on commercial software and proprietary implementation details created barriers to academic research and open process simulators.',
    summary:
      'In 2002, Lin and Sandler published the open COSMO-SAC formulation based on segment activity coefficients Γ(σ) and the Staverman-Guggenheim combinatorial term. Hsieh et al. later split OH and non-OH (OT) hydrogen bonding (COSMO-SAC-2010) and added dispersion terms (COSMO-SAC-dsp, 2014).',
    beginnerNote:
      'Rebuilt COSMO-RS as an open, transparent "public recipe" anyone can inspect and implement, with major accuracy gains from separating OH hydrogen bonds in water and alcohols.',
    advancedNote:
      'Solving pure-component-referenced segment activity coefficients Γ_S(σ) self-consistently, partitioning σ-profiles into OH / OT / NHB components, and adding element-specific dispersion parameters w_i (COSMO-SAC-dsp) markedly reduced systematic errors in fluorinated solvents and strongly H-bonded mixtures.',
    impact:
      'Standardized and opened COSMO-based thermodynamics across academia and chemical process design.',
  },
  'NIST ベンチマーク実装（cCOSMO）・openCOSMO-RS と MI 記述子連携': {
    year: '2020–Present',
    title: 'NIST Reference Implementation (cCOSMO), openCOSMO-RS & MI Descriptor Pipelines',
    milestoneTag: 'Open-Source & ML Integration',
    background:
      'Subtle implementation discrepancies scattered across papers hindered reproducibility, and researchers needed standard open-source libraries connectable directly to Python MI workflows.',
    summary:
      'NIST\'s Bell et al. released the fully open-source reference implementation cCOSMO (2020, PMC7675222), followed by ORCA-compatible openCOSMO-RS (2024, arXiv:2407.03434). Passing σ-moments into LightGBM or GPR has become a modern standard for solvent and ionic-liquid design.',
    beginnerNote:
      'Anyone can now combine free quantum chemistry (ORCA), free COSMO-RS/SAC, and Python machine learning to screen novel solvents, deep eutectic solvents, and battery electrolytes automatically.',
    advancedNote:
      'Standardized databases (VT-2005 / UD-COSMO) and verification suites guarantee reproducibility, while combining physics-derived COSMO descriptors (σ-moments, H_misfit, H_HB) with residual Δ-ML delivers strong generalization in small-data solution thermodynamics.',
    impact:
      'Democratized COSMO-RS/SAC via open-source software and integrated it into ML and FEM multiscale pipelines.',
  },

  // ==================== FEM / CFD / MICROWAVE (9) ====================
  '連続体物理の 2 大支配方程式：Navier-Stokes 方程式と Maxwell 方程式': {
    title: 'Two Pillars of Continuum Physics: Navier-Stokes & Maxwell Equations',
    milestoneTag: 'Foundations of Continuum Physics',
    background:
      'Fluid mechanics and electromagnetism were initially described by isolated empirical laws without unified partial differential equations (PDEs) valid everywhere in space and time.',
    summary:
      'The Navier-Stokes equations for viscous fluid flow (1822–1845) and Maxwell\'s equations unifying electricity, magnetism, light, and microwaves (1865) established the complete governing PDEs solved by modern CFD and electromagnetic simulators.',
    beginnerNote:
      'Both the fluid-flow laws solved by CFD and the electromagnetic laws behind microwave heating rest on universal equations finalized 160–200 years ago.',
    advancedNote:
      'The nonlinear convective term (u·∇)u in Navier-Stokes drives turbulence complexity (a Millennium Prize Problem), while Maxwell\'s equations reduce to the wave and complex Helmholtz equations governing RF, microwave, and photonic engineering. Lacking analytical solutions on general geometries, they awaited 20th-century discretization (FEM/FVM).',
    impact:
      'The timeless mathematical starting point for all CFD, electromagnetic, microwave, and multiphysics simulation.',
  },
  '有限要素法（FEM）の数学的誕生と工学手法としての確立': {
    title: 'Mathematical Birth & Engineering Establishment of the Finite Element Method (FEM)',
    milestoneTag: 'Birth of FEM',
    background:
      'Traditional Finite Difference Methods (FDM) on structured Cartesian grids struggled to impose accurate boundary conditions on curved aircraft wings, pressure vessels, and complex reactors.',
    summary:
      'R. Courant (1943) proposed piecewise-linear variational approximations on triangulations; aerospace engineers Turner and Clough (1956–1960) coined and practicalized the "Finite Element Method"; and Zienkiewicz\'s 1967 textbook generalized FEM from structures to heat transfer, fluids, and electromagnetics.',
    beginnerNote:
      'Dividing complex geometries into small triangle or tetrahedron puzzle pieces (a mesh) and assembling each piece\'s physics into a global solution gave rise to all modern engineering CAE.',
    advancedNote:
      'Variational principles and weighted-residual Galerkin weak forms cast complex geometries and natural boundary conditions (fluxes, tractions, EM ports) into sparse matrix systems Ku = f backed by Lax-Milgram theory and Céa\'s lemma.',
    impact:
      'Established the core numerical method for solving continuum physics on arbitrary geometries.',
  },
  'マイクロ波誘電加熱の誕生・Nédélec 辺要素と工業マイクロ波工学': {
    title: 'Microwave Dielectric Heating, Nédélec Edge Elements & Industrial Microwave Engineering',
    milestoneTag: 'EM-FEM & Microwave Engineering',
    background:
      'While wartime radar magnetrons sparked microwave heating, solving high-frequency Maxwell equations with conventional nodal FEM produced pervasive non-physical "spurious modes," blocking accurate 3D design.',
    summary:
      'Following P. Spencer\'s 1945 discovery of microwave heating, J.-C. Nédélec invented H(curl)-conforming "edge elements" in 1980, eliminating spurious modes completely. In 1983, Metaxas & Meredith codified industrial microwave heating engineering.',
    beginnerNote:
      'Turning accidental radar-era microwave heating into precision chemical synthesis and materials processing required a dedicated electromagnetic finite element—the edge element.',
    advancedNote:
      'Nédélec edge elements enforce tangential electric-field continuity across element edges while naturally permitting normal-component jumps at dielectric interfaces, removing spurious eigenvalues that violate ∇·E conditions. They remain the mathematical engine of COMSOL RF and Ansys HFSS.',
    impact:
      'Enabled accurate 3D electromagnetic simulation of waveguides, cavities, and microwave chemical reactors.',
  },
  '実用 CFD（SIMPLE / SUPG / SST 乱流）と電磁波 PML 吸収境界の確立': {
    title: 'Practical CFD (SIMPLE / SUPG / SST Turbulence) & Electromagnetic PML Boundaries',
    milestoneTag: 'CFD & RF Numerical Infrastructure',
    background:
      'Four numerical hurdles plagued practical continuum modeling: incompressible pressure-velocity coupling, convective oscillations at high velocity, near-wall turbulence modeling, and non-reflecting truncation of open electromagnetic domains.',
    summary:
      'FVM pressure-velocity coupling via SIMPLE (1972), FEM-CFD streamline-upwind stabilization SUPG (1982), the k-ω SST turbulence model bridging wall and freestream regions (1994), and Berenger\'s Perfectly Matched Layer (PML, 1994) for zero-reflection wave absorption completed the practical continuum solver stack.',
    beginnerNote:
      'Stabilizing fast flows (SUPG), capturing near-wall turbulence accurately (SST), and building a magic non-reflecting wave absorber (PML) made industrial reactor and device simulations trustworthy.',
    advancedNote:
      'Taylor-Hood (P2/P1) mixed elements and PSPG/SUPG stabilization matured FEM-CFD alongside SIMPLE/PISO FVM-CFD. Berenger\'s PML was unified as complex coordinate stretching (Chew & Weedon, 1994), becoming universal in open-boundary RF/antenna simulation.',
    impact:
      'Delivered the core numerical algorithms standard in commercial and open-source CFD and RF solvers today.',
  },
  'Hard-BC 試行関数によるニューラル ODE/PDE 解法の先駆け（Lagaris ら）': {
    title: 'Pioneering Hard-BC Neural ODE/PDE Solvers (Lagaris et al.)',
    milestoneTag: 'Historical Origin of PIML',
    background:
      'While FEM was accurate at mesh nodes, complex mesh generation, inter-node interpolation error, and DOF explosion motivated exploring neural networks as smooth, differentiable trial functions for PDEs.',
    summary:
      'Lagaris et al. (IEEE Trans. Neural Networks, 1998) constructed trial solutions Ψ_t(x) = A(x) + F(x, N(x, p)) that satisfy initial/boundary conditions identically (Hard-BC) and minimized PDE residuals via unconstrained BFGS. A 40-parameter 1-layer NN beat a 1,369-DOF Galerkin FEM by 30× in off-grid interpolation error (5×10⁻⁷ vs. 1.5×10⁻⁵).',
    beginnerNote:
      'More than 20 years before the 2019 PINNs boom, the blueprint of Physics-Informed ML—embedding boundary conditions directly into a neural network\'s formula—was already demonstrated.',
    advancedNote:
      'Using a boundary-vanishing factor F(x, N) converted constrained BVPs into unconstrained optimization, directly inspiring modern Physics-Constrained NNs, NeuroDiffEq, and hard-constraint designs that avoid the gradient imbalance analyzed by Wang et al. (2021).',
    impact:
      'Laid the theoretical cornerstone of modern PINNs, Hard-BC architectures, and Scientific Machine Learning (SciML).',
  },
  '高コスト計算機実験の最適化と融合：EGO（Jones ら）＆ 自己回帰 Co-Kriging（Kennedy & O’Hagan）': {
    title: 'Expensive Computer Experiments: EGO (Jones et al.) & Autoregressive Co-Kriging (Kennedy & O\'Hagan)',
    milestoneTag: 'Origin of EGO & Multi-Fidelity Surrogates',
    background:
      'FEM and circuit simulations taking hours to days per run required principled statistical frameworks for global optimization under tight evaluation budgets and for fusing cheap coarse-mesh runs with scarce fine-mesh runs.',
    summary:
      'Jones et al. (1998) coupled DACE Kriging with closed-form Expected Improvement and branch-and-bound optimization (EGO), alongside LOO standardized residual checks and functional ANOVA. Kennedy & O\'Hagan (2000) introduced autoregressive Co-Kriging (z_t = ρ z_{t-1} + δ_t), matching 15 fine oil-reservoir FEM runs with 45 coarse + 7 fine runs (RMSE 51.3 → 29.9).',
    beginnerNote:
      'Around 2000, the two pillars of modern surrogate optimization were forged: deciding "which simulation pays off most next" (EGO) and combining many fast rough runs with a few high-precision runs (Co-Kriging).',
    advancedNote:
      'Jones et al. achieved ~1% global convergence on Branin (28 evals), Goldstein-Price (32 evals with ln transform), and Hartman 6 (84 evals) while addressing ill-conditioned correlation matrices. Kennedy & O\'Hagan proved nested-design likelihood factorization and showed why estimating ρ is crucial (fixing ρ = 1 degraded RMSE to 52.4).',
    impact:
      'Became the direct mathematical origin of Bayesian optimization and multi-fidelity surrogate modeling.',
  },
  'マルチフィジックス統合（COMSOL）と OSS 生態系（OpenFOAM / FEniCSx）': {
    title: 'Integrated Multiphysics (COMSOL) & Open-Source Ecosystems (OpenFOAM / FEniCSx)',
    scientists: 'COMSOL Development Team / H. Weller & H. Jasak (OpenFOAM) / A. Logg & G. Wells (FEniCSx)',
    milestoneTag: 'Multiphysics Era',
    background:
      'Previously, electromagnetic, CFD, and heat-transfer codes lived in separate silos, requiring tedious manual file transfers to couple phenomena like microwave heating, convection, and reactions.',
    summary:
      'FEMLAB (now COMSOL Multiphysics, 1998) enabled tightly coupled arbitrary PDEs on a single platform; OpenFOAM went open-source in 2004; and FEniCS / FEniCSx (Basix, Scroggs et al., 2022) standardized automated code generation directly from weak-form math.',
    beginnerNote:
      'Allowed coupled phenomena—microwave heating, liquid flow carrying heat away, and temperature-dependent properties—to be solved in one unified workflow, bridging molecular properties to reactor engineering.',
    advancedNote:
      'Symbolic differentiation for exact Jacobians (monolithic/segregated Newton-Raphson) made strongly nonlinear EM-thermal-CFD-reaction coupling with ε*(T) and μ(T) practical, while FEniCSx and OpenFOAM matured reproducible open-source multiphysics research.',
    impact:
      'Built the continuum hub linking molecular-scale properties (DFT/MD/COSMO) directly to full-scale device engineering.',
  },
  '射影ベース低次元化（PMOR）とマルチフィデリティ計算の体系化': {
    title: 'Projection-Based Model Order Reduction (PMOR) & Multi-Fidelity Computing',
    milestoneTag: 'Certified PMOR & Unbiased MFMC',
    background:
      'Beyond black-box ML, safety-critical engineering needed theory to compress million-DOF coupled PDEs while preserving physical structure and error bounds, plus mathematically unbiased multi-fidelity estimators.',
    summary:
      'Benner et al. (SIAM Rev. 2015) systematized Petrov-Galerkin projection, POD, Balanced Truncation (H∞ bounds), IRKA, nonlinear DEIM, and Grassmann-manifold basis interpolation; Peherstorfer et al. (SIAM Rev. 2018) unified Adaptation, Fusion, and Filtering strategies alongside unbiased MFMC control variates.',
    beginnerNote:
      'Established how to compress a million-variable physics model to dozens of variables without breaking its equations (PMOR), and how to use fast approximate models while anchoring accuracy to high-fidelity checks.',
    advancedNote:
      'Industrial deployments spanned Bosch EV motors (300–500× speedup), full F-16 aeroelasticity (2M DOF → r = 90), and nuclear dynamics (30,000×), while identifying slow singular-value decay in convection-dominated flows (Kolmogorov n-width) and model inadequacy as next-generation challenges.',
    impact:
      'Provided the mathematical backbone for certified digital twins in aerospace, energy, and medical CAE.',
  },
  'PINNs・ニューラルオペレータ（DeepONet / FNO）・MeshGraphNets による SciML 革命': {
    year: '2017–Present',
    title: 'SciML Revolution: PINNs, Neural Operators (DeepONet / FNO) & MeshGraphNets',
    scientists: 'M. Raissi, G. E. Karniadakis / L. Lu / Z. Li, A. Anandkumar / T. Pfaff et al.',
    milestoneTag: 'SciML & Digital Twins',
    background:
      'High-fidelity 3D coupled FEM/CFD and unstructured-mesh large-deformation analyses took hours to days per case, precluding thousands of inverse-design iterations or real-time digital-twin control.',
    summary:
      'PINNs embedded PDE residuals via automatic differentiation (Raissi 2019); DeepONet (Lu 2021) and FNO (Li 2021; 440–1,000× speedup, zero-shot super-resolution) learned function-to-function operators; and MeshGraphNets (Pfaff 2021) learned directly on unstructured FEM meshes with contact and remeshing (11–289× faster than COMSOL/SU2/ArcSim).',
    beginnerNote:
      'AI models trained on physics equations and simulations can now predict full 2D/3D fields—from regular grids (FNO) to complex unstructured CAD meshes (MeshGraphNets)—in milliseconds.',
    advancedNote:
      'PINNs excel at sparse-data inverse problems, FNO provides resolution-invariant FFT convolutions, and MeshGraphNets uses dual edges (Mesh Edges E^M + World Edges E^W) and sizing tensors S(u) to generalize zero-shot to contact, large deformations, and 10× larger meshes.',
    impact:
      'Enables end-to-end automation from molecular calculations to high-fidelity FEM and real-time inverse-design digital twins.',
  },

  // ==================== MACHINE LEARNING / MI (5) ====================
  'パーセプトロンから誤差逆伝播法（Backpropagation）の確立へ': {
    title: 'From the Perceptron to Backpropagation',
    milestoneTag: 'Mathematical Core of Deep Learning',
    background:
      'The single-layer perceptron (1957) could not even solve simple nonlinear problems like XOR, and efficiently training hidden-layer weights in multi-layer networks remained an open challenge for decades.',
    summary:
      'In 1986, Rumelhart, Hinton, and Williams popularized Backpropagation based on the chain rule of calculus to learn distributed hidden representations—laying the foundation for automatic differentiation across MLPs, CNNs, GNNs, PINNs, and MLIPs.',
    beginnerNote:
      'Established how to trace prediction errors backward from output to input, smartly tuning thousands or millions of weight knobs at once.',
    advancedNote:
      'Reverse-mode automatic differentiation computes the full gradient ∇_θ L at a small constant multiple of forward-pass cost regardless of parameter count P—serving in PyTorch/JAX as the exact engine for conservative MLIP forces F_i = −∇_i E and PINN PDE residuals (Hinton, 2024 Nobel Prize in Physics).',
    impact:
      'Established the universal differentiation engine powering modern AI, deep learning, and differentiable physics.',
  },
  '統計的学習理論の黄金期：SVM・ガウス過程回帰・ランダムフォレスト': {
    title: 'Golden Age of Statistical Learning: SVM, Gaussian Process Regression & Random Forests',
    milestoneTag: 'Foundation of Small-Data & Tabular ML',
    background:
      '1990s neural networks were prone to local minima and overfitting, especially on small chemical and experimental datasets of tens to hundreds of samples.',
    summary:
      'Support Vector Machines with maximum margins and the kernel trick (1995), Gaussian Process Regression delivering both mean predictions and uncertainty σ (GPR, 1996–2006), and Random Forests slashing variance via bagged trees (Breiman, 2001) formed a powerhouse trio.',
    beginnerNote:
      'Delivered the "big three" small-data statistical models (SVM, GPR, Random Forest) that resist overfitting and achieve high accuracy even with just 50–200 lab experiments.',
    advancedNote:
      'Vapnik\'s statistical learning theory (VC dimension, structural risk minimization) and Breiman\'s ensemble variance reduction formalized generalization control. GPR also became the direct mathematical engine of Bayesian optimization (Frazier, 2018) and kernel MLIPs (GAP / FLARE).',
    impact:
      'Established the small-data modeling foundations still on the front lines of Materials Informatics (MI).',
  },
  'Materials Project（Jain ら）・scikit-learn と勾配ブースティング革命': {
    title: 'Materials Project (Jain et al.), scikit-learn & the Gradient Boosting Revolution',
    scientists: 'A. Jain, G. Ceder, K. A. Persson (Materials Project, 2013) / F. Pedregosa et al. / T. Chen & C. Guestrin',
    milestoneTag: 'MI Infrastructure & Tabular Powerhouses',
    background:
      'Accelerating the 10–20 year materials-discovery cycle demanded open high-throughput DFT databases alongside unified, high-performance Python ML and gradient-boosting libraries.',
    summary:
      'Jain et al. (APL Mater. 2013) launched the Materials Project (33,000+ ICSD crystals via FireWorks/custodian, REST API, pymatgen), demonstrating in-silico discovery and synthesis of a novel Na-carbonophosphate cathode. Meanwhile, scikit-learn (2011), XGBoost (2016), and LightGBM (2017) standardized tabular MI.',
    beginnerNote:
      'Open access to tens of thousands of DFT properties and phase diagrams (E_hull) paired with a few lines of Python ML propelled Materials Informatics into everyday practice.',
    advancedNote:
      'Materials Project pioneered FAIR data transparency—openly documenting semilocal DFT band-gap underestimation (Si: 0.6143 eV vs. ~1.1 eV)—and later supplied the essential training infrastructure for CGCNN and universal MLIPs (MPtrj).',
    impact:
      'Transformed Materials Informatics from a specialist niche into an everyday workflow for materials researchers worldwide.',
  },
  'MPNN・CGCNN 結晶グラフ・固体 MI 総説と能動学習（Active Learning）の確立': {
    title: 'MPNN, CGCNN Crystal Graphs, Solid-State MI Reviews & Active Learning',
    scientists: 'J. Gilmer et al. (2017) / T. Xie & J. C. Grossman (2018) / J. Schmidt et al. (2019) / T. Lookman et al. (2019)',
    milestoneTag: 'Graph Learning, Solid-State MI & Autonomous Search',
    background:
      'Overcoming hand-crafted descriptor limits, representing periodic crystals, validating extrapolation to unseen families, and closing the experimental loop from 0.01% initial data were urgent goals.',
    summary:
      'MPNN (Gilmer 2017) reached chemical accuracy on 11/13 QM9 targets; CGCNN (Xie & Grossman 2018) achieved 0.039 eV/atom formation-energy MAE and site-level interpretability via periodic multigraphs; Schmidt et al. (2019) codified SISSO tolerance factor τ and LOCO-CV; and Lookman et al. (2019) proved EI superiority and the model-accuracy paradox in BaTiO₃ active learning.',
    beginnerNote:
      'Unified three breakthroughs: feeding molecular/crystal connectivity directly to AI (MPNN/CGCNN), explaining predictions via SHAP and site decompositions, and letting AI propose the next best experiment (active learning).',
    advancedNote:
      'MPNN evolved into E(3)-equivariant MLIPs, while CGCNN boosted perovskite screening efficiency 7× using a 0.2 eV/atom metastability cutoff. Lookman et al. exposed that the lowest-CV-error model is not always the fastest explorer and warned against the non-monotonic max E[I] stopping trap.',
    impact:
      'Shifted MI from passive property prediction to structure-native learning, interpretability, and autonomous experimental guidance.',
  },
  '自律実験室（Self-Driving Labs）と生成 AI による材料逆設計時代': {
    year: '2020–Present',
    title: 'Self-Driving Laboratories & Generative AI for Materials Inverse Design',
    scientists: 'Global MI, Computational Chemistry & Robotics Communities',
    milestoneTag: '4th & 5th Paradigms of Science',
    background:
      'Forward screening of enumerated candidates cannot exhaustively search the vast chemical space exceeding 10⁶⁰ possible molecules and crystals.',
    summary:
      'Self-Driving Laboratories now couple Bayesian optimization, physics surrogates, and robotic synthesis in closed loops, while diffusion models, flow matching, and LLMs rapidly advance "inverse design"—generating novel crystal and molecular structures directly from desired target properties.',
    beginnerNote:
      'We are shifting from "make a material and measure it" to "specify the target performance, let AI design novel molecules or crystals, and have simulations and lab robots verify them automatically."',
    advancedNote:
      'Integrating fast first-principles uMLIP filtering, multi-objective Bayesian optimization (EHVI), and symmetry-preserving diffusion models (space-group / E(3)-equivariant generation) is bringing synthesizable inverse design into active deployment.',
    impact:
      'Ushers in autonomous closed-loop materials discovery uniting simulation, AI, and laboratory robotics.',
  },

  // ==================== MLIP (5) ====================
  '第 2 世代 MLIP の誕生：Behler-Parrinello 高次元 NN ポテンシャル（HDNNP）': {
    title: 'Birth of 2nd-Generation MLIPs: Behler-Parrinello High-Dimensional NN Potentials (HDNNP)',
    scientists: 'T. B. Blank et al. (1995) / J. Behler & M. Parrinello (2007)',
    milestoneTag: 'Dawn of the MLIP Era',
    background:
      'First-generation NN potentials (1995) were tied to fixed few-atom gas-phase molecules and could not scale to condensed phases, solids, or liquids with variable atom counts.',
    summary:
      'In 2007, Behler and Parrinello decomposed total energy into atomic local-environment contributions E = Σ E_i(G_i) using translation-, rotation-, and permutation-invariant symmetry functions (G², G⁴), achieving linear O(N) scaling to arbitrary system sizes.',
    beginnerNote:
      'Instead of memorizing an entire molecule\'s global shape, each atom looks only at its immediate neighborhood and sums its energy—letting models trained on small DFT cells drive massive MD of tens of thousands of atoms.',
    advancedNote:
      'Grounded in Kohn\'s nearsightedness principle with smooth cutoff functions f_c(r) and exact conservative forces F_i = −∇_i E via analytic differentiation, HDNNP reproduced bulk, molten, and high-pressure silicon at DFT accuracy and defined the core design principles of all modern MLIPs.',
    impact:
      'Realized the long-sought dream of "DFT accuracy with classical MD scaling" for the first time.',
  },
  'ガウス近似ポテンシャル（GAP）と SOAP 局所環境記述子の確立': {
    title: 'Gaussian Approximation Potentials (GAP) & SOAP Local Environment Descriptors',
    milestoneTag: 'Kernel MLIPs & SOAP',
    background:
      'Hand-tuning symmetry-function parameters was cumbersome, and standalone neural networks lacked built-in predictive uncertainty for unseen atomic environments.',
    summary:
      'GAP (2010) applied Gaussian Process Regression to interatomic potentials, and SOAP (Smooth Overlap of Atomic Positions, 2013, arXiv:1209.3140) expanded neighbor atomic densities in spherical harmonics to build rotation-invariant power-spectrum descriptors—achieving remarkable accuracy on amorphous carbon, silicon, and metals.',
    beginnerNote:
      'Comparing atomic neighborhoods as smooth 3D density overlaps (SOAP) delivered both very high accuracy from limited DFT data and built-in "AI confidence intervals" (uncertainty).',
    advancedNote:
      'Bartók et al. (2013) unified disparate descriptors as basis expansions of local neighbor density and derived the 3-body SOAP power-spectrum kernel—directly inspiring on-the-fly GP-MD (FLARE) and the Atomic Cluster Expansion (ACE).',
    impact:
      'Set the gold standard for kernel-based MLIPs and established the mathematical theory of atomic environment representations.',
  },
  'DeePMD・ACE 原子クラスター展開・第 4 世代 4G-HDNNP（QEq 非局所電荷）': {
    title: 'DeePMD, Atomic Cluster Expansion (ACE) & 4th-Generation 4G-HDNNP (QEq Non-Local Charge)',
    milestoneTag: 'Exascale Parallelism, Many-Body Basis & Long-Range Physics',
    background:
      'Second-generation MLIPs faced three remaining walls: massive supercomputer scaling, geometric degeneracies of 3-body invariants, and missing long-range electrostatics and non-local charge transfer beyond cutoff r_c.',
    summary:
      'DeePMD (2018–2020) won the Gordon Bell Prize with 100-million-atom GPU MD; ACE (Drautz, 2019) provided a complete arbitrary-body expansion in O(N_neigh); and 4G-HDNNP (Ko et al., 2021, arXiv:2009.06484) solved global Charge Equilibration (QEq) to capture non-local charge transfer.',
    beginnerNote:
      'Three barriers fell together: 100-million-atom speed (DeePMD), long-range electrical charge redistribution (4G-HDNNP), and a complete mathematical basis for arbitrary many-body bonds (ACE).',
    advancedNote:
      'ACE\'s density trick (tensor products of 1-body basis sums) resolved 3-body descriptor degeneracies. 4G-HDNNP predicts local electronegativities χ_i(G_i), solves global QEq for charges q_i, and feeds them back into short-range NNs to capture redox and charge-state shifts. Unke et al. (2021, arXiv:2010.07067) codified the field in a landmark review.',
    impact:
      'Solved expressivity, parallel scale, and long-range charge physics, bridging directly to equivariant GNN architectures.',
  },
  'E(3) 等変メッセージパッシング GNN 革命（NequIP・Allegro・MACE）': {
    title: 'E(3)-Equivariant Message-Passing GNN Revolution (NequIP, Allegro, MACE)',
    milestoneTag: 'Dominant Modern MLIP Architecture',
    background:
      'Scalar-invariant descriptors discarded 3D directional information in hidden layers, demanding large DFT datasets and suffering combinatorial descriptor explosion in multi-element chemistries.',
    summary:
      'NequIP (Batzner et al., 2022, arXiv:2101.03164) enforced strict E(3) equivariance using spherical-harmonic tensor features and Clebsch-Gordan tensor products, demonstrating up to 1,000× better data efficiency. Strictly local Allegro and MACE (Batatia et al., 2022, arXiv:2206.07697)—fusing equivariant MPNNs with high-body-order ACE in just two layers—soon followed.',
    beginnerNote:
      'Baking the 3D geometric rule—"rotate the molecule and the forces rotate identically"—directly into the AI\'s layers achieved extraordinary accuracy and multi-element capability from far less DFT data.',
    advancedNote:
      'MACE constructs ν = 3 (4-body) correlations at each node per layer, pairing top accuracy with a compact 2r_c receptive field at L = 2 layers. Linear species embeddings eliminated chemical combinatorial blowup, opening the door to periodic-table foundation models.',
    impact:
      'Broke the data-efficiency and multi-element scaling bottlenecks, establishing the modern de facto MLIP architecture.',
  },
  '動的 MD 安定性検証（Forces are not Enough）と汎用基盤モデル（uMLIP）時代': {
    year: '2023–Present',
    title: 'Dynamic MD Stability ("Forces are not Enough") & Universal Foundation MLIPs (uMLIPs)',
    scientists: 'X. Fu et al. (2023) / B. Deng et al. (CHGNet) / I. Batatia et al. (MACE-MP-0) / C. Brunken et al. (2025)',
    milestoneTag: 'Periodic-Table Universal uMLIPs',
    background:
      'Every new material or reaction previously required generating thousands of DFT frames from scratch to train a bespoke MLIP, and low static force RMSE alone failed to prevent catastrophic collapse during long MD.',
    summary:
      'Fu et al. (2023, arXiv:2210.07237) proved that dynamic MD stability and observables—not just static force errors—must be verified. Concurrently, foundation models pretrained across ~89 elements on Materials Project trajectories (MPtrj)—CHGNet (2023), MACE-MP-0 (Batatia et al., 2024, arXiv:2401.00096), SevenNet, MatterSim, and PFP—ushered in zero-shot simulation plus few-shot DFT fine-tuning.',
    beginnerNote:
      'Atomistic simulation now has its own pretrained "foundation models" akin to ChatGPT: run zero-shot relaxations and exploratory MD immediately, then fine-tune with a small DFT dataset where precision matters.',
    advancedNote:
      'Combining Query-by-Committee active learning (Brunken et al., 2025, arXiv:2505.22397), multi-head fine-tuning, Δ-learning, DFT-D3/ZBL corrections, and long-range electrostatics (LES / Ewald MP) is driving a broad transition from direct DFT to MLIPs across batteries, catalysis, pharmaceuticals, and solid-state physics.',
    impact:
      'Slashed the barrier to entry for bespoke potentials and democratized first-principles-accuracy large-scale multiscale MD.',
  },
};
