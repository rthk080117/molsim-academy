export const REFERENCE_NOTES_EN: Record<string, string> = {
  'braun-2019':
    'Practical basis for core MD workflows, periodic boundary conditions, time integration, cutoffs and long-range electrostatics, and thermostat selection.',
  'grossfield-2018':
    'Basis for ergodicity, equilibration assessment, autocorrelation time τ, and statistical uncertainty estimation via block averaging in MD and MC.',
  'vanommeslaeghe-2012':
    'Basis for the formulation and applicability limits of classical force fields (bond stretching, angle bending, torsions, Lennard-Jones, and Coulomb terms).',
  'karplus-2013':
    'Historical basis for classical force fields, biomolecular MD, and multiscale modeling.',
  'verlet-1967':
    'Primary basis for the 864-particle LJ argon computer experiment, Verlet position update (Eq. 4), ~10× speedup via neighbor lists (r_M − r_c > n v̄ h, Eq. 5), and long-range tail corrections (Eq. 8).',
  'parrinello-rahman-1981':
    'Primary basis for anisotropic-stress MD with a variable-shape cell matrix h (Eq. 2.25), the generalized enthalpy ensemble (S, H_S, N), and the fcc→hcp polymorphic transition of a 500-atom Ni single crystal under [100] compression.',
  'nose-1984':
    'Primary basis for the proof that only the time-scaling variable s with logarithmic potential g k_B T ln s yields an exact canonical distribution (Eqs. 2.5, 2.15), exact degrees of freedom g (Table III), and thermostat mass Q oscillation frequency (Eq. 5.12).',
  'car-parrinello-1985':
    'Primary basis for the unified Lagrangian with fictitious orbital mass μ (Eqs. 3–4), complexity reduction from O(M³) diagonalization to O(NM ln M) + O(N²M) (Footnote 5), and 20 THz optical phonon validation on 8-atom Si.',
  'plimpton-1995':
    'Original LAMMPS reference: communication/computation scaling comparison of atom O(N), force O(N/√P), and spatial O(6 r_s (N/P)^(2/3)) decompositions (Table V), demonstrating >90% parallel efficiency up to 10⁸ atoms.',
  'kohn-1998':
    'Basis for the Hohenberg–Kohn theorems, Kohn–Sham equations, and the conceptual contrast between wavefunction methods and density functional theory.',
  'argaman-2000':
    'Basis for an introductory yet rigorous theoretical formulation of DFT via the variational principle and Legendre transforms.',
  'hohenberg-kohn-1964':
    'Primary basis for the proof by contradiction of the Hohenberg–Kohn theorems, the variational principle for the universal functional F[n], and the proof that gradient expansions cannot capture the q = 2k_F singularity (Friedel oscillations and shell structure).',
  'kohn-sham-1965':
    'Primary basis for the Kohn–Sham self-consistent equations isolating non-interacting kinetic energy T_s[n], the 2/3 Slater exchange factor, finite-temperature Mermin extension, and proof-stage note on p. A1138 (v_xc = δE_xc/δn).',
  'becke-1993':
    'Primary basis for the 3-parameter hybrid functional motivated by the λ = 0 adiabatic connection limit (a₀ = 0.20, a_X = 0.72, a_C = 0.81) and G1 thermochemical benchmark (Table V: atomization MAE 5.7 → 2.4 kcal/mol).',
  'perdew-burke-ernzerhof-1996':
    'Primary basis for the non-empirical PBE GGA constructed from fundamental constants (Lieb–Oxford bound κ = 0.804, linear-response μ = 0.21951) and Table I benchmarks (UHF 71.2 → LSD 31.4 → PBE 7.9 kcal/mol).',
  'burke-2012':
    'Review basis covering B3LYP/PBE adoption (Fig. 1), fundamental gap I − A and derivative discontinuity Δ_xc, TDDFT, vdW-DF / DFT-D / TS dispersion, warnings against functional shopping, and outlook on OEP/RPA/DMFT.',
  'bell-2020':
    'Basis for COSMO-SAC σ-profile generation, self-consistent segment activity coefficient equations, Staverman–Guggenheim combinatorial term, and OH/OT splitting.',
  'opencosmo-2024':
    'Basis for solvation prediction coupling open-source COSMO-RS (openCOSMO-RS) with quantum chemistry codes such as ORCA.',
  'klamt-schuurmann-1993':
    'Primary basis for conductor screening charges q* = −A⁻¹BQ (Eq. 10), dielectric scaling f(ε) = (ε − 1)/(ε + 1/2) (<0.6% error in water), and analytical geometric gradients (Eqs. 13–16) for in-solution geometry optimization.',
  'klamt-1995':
    'Original COSMO-RS paper: virtual-cube comparison of water (1% misfit) vs. acetone (1/3 misfit), self-consistent σ-potential (Eq. 6), and initial 64-compound validation (log P_ow r² = 0.95).',
  'klamt-1998':
    'Primary basis for COSMO-RS refinement on 217 molecules / 642 data points (0.40 kcal/mol RMS with 8 universal parameters), error halving via H-bonding E_hb (0.8 → 0.4), outlying charge correction (up to 25% impact), and Appendix 1 dielectric saturation proof.',
  'lin-sandler-2002':
    'Original COSMO-SAC paper: proof of Gibbs–Duhem violation in earlier COSMO-RS (Eq. A2.2), derivation with 2 segment parameters plus the Staverman–Guggenheim term, and blind VLE validation on 243 systems (AAD y = 0.03) vs. UNIFAC (Tables 1–2).',
  'klamt-2011':
    'WIREs review: critique of DCSM via 7 kT orientational saturation in polar solvents, 1-order OCE tolerance, ε = 2 accuracy with x = 0.5, Klamt cavity radii, 0.5 kcal/mol accuracy over 2,436 solvation energies, multi-conformer, COSMOmic, and Direct COSMO-RS (D-COSMO-RS).',
  'kotze-2008':
    'Basis for the Metropolis algorithm, 2D ferromagnetic Ising phase transition (critical temperature T_c ≈ 2.269), thermalization, and finite-size effects.',
  'mc-intro-2014':
    'Basis for Markov chain Monte Carlo detailed balance, critical slowing down, and cluster algorithms.',
  'metropolis-1953':
    'Primary MCMC basis establishing 224 hard-disk simulations on MANIAC, importance sampling (Eq. 4), and recounting the current configuration upon rejection (p. 1089).',
  'hastings-1970':
    'Primary basis for generalizing to asymmetric proposal matrices Q (acceptance ratio π_j q_ji / π_i q_ij), efficiency comparison of Metropolis (1) vs. Barker (1/2), and block-averaged variance estimation under autocorrelation (Eq. 2).',
  'bortz-kalos-lebowitz-1975':
    'Primary basis for rejection-free kinetic Monte Carlo (Ten-Fold Way / BKL kMC, Eqs. 4–5) and ~10× speedup benchmark on an 80×80 Ising lattice at T/T_c = 0.588 (Table II).',
  'gillespie-1976':
    'Primary basis for the reaction probability density P(τ, μ) = a_μ exp(−aτ) exact-equivalent to the chemical master equation (Eq. 17), two-random-number Direct Method (Eqs. 27a–b) vs. First-Reaction Method, and the physical condition of non-reactive ≫ reactive collisions.',
  'wang-landau-2001':
    'Primary basis for temperature-independent energy-space random walks (Eqs. 1–3, f → √f, 80% flatness criterion), 0.0008% accuracy on 256×256 Ising, and overcoming a 9×10⁻¹⁰ probability valley in the 2D 10-state Potts model.',
  'bartok-2013':
    'Basis for translation-, rotation-, and permutation-invariant atomic environment descriptors and the mathematical formulation of SOAP (Smooth Overlap of Atomic Positions).',
  'ko-2021':
    'Basis for fourth-generation MLIPs (4G-HDNNP) handling non-local charge transfer and long-range electrostatics beyond the cutoff via charge equilibration (QEq).',
  'behler-parrinello-2007':
    'Original HDNNP paper: local energy decomposition E = Σ E_i, cosine cutoff f_c (R_c = 6 Å), and radial/angular ACSFs achieving 5–6 meV/atom on bulk Si with 10⁵× speedup over DFT and O(N) scaling.',
  'bartok-2010':
    'Original GAP paper: 4D hypersphere projection, 3-body bispectrum B_{j₁,j₂,j}, and sparse GPR (300 points) achieving <1 meV/atom on C/Si/Ge/Fe, graphite→diamond transition, and 2×10⁴–10⁶× speedup.',
  'behler-2016':
    'Systematic perspective defining 3 ML potential criteria (single-electronic-state data consistency) and comparing 4 descriptors (ACSF/PCSF, bispectrum, SOAP, Coulomb matrix) and 4 architectures (HDNNP, GAP, SVR, SNAP).',
  'unke-2021':
    'Comprehensive review covering Noether symmetries, conservative sGDML force kernels, 5 sampling strategies (high-T AIMD, proxy, AL, MetaD, normal modes), time-split validation, why ReLU fails, cumulene non-locality breakdown (Fig. 20), multiscale LJ γ (Fig. 21), and PIMD/ML-MM.',
  'batzner-2022':
    'Original NequIP paper: E(3)-equivariant tensor products surpassing DeepMD across 4 water phases with 133 structures (1/1000 the data), doubling log-learning-curve slope (−0.106 → −0.258), and matching LiPS diffusivity within 9%.',
  'batatia-2022':
    'Basis for MACE combining E(3)-equivariant message-passing GNNs with higher-order many-body ACE expansion, local energy decomposition, and automatic-differentiation forces.',
  'fu-2023':
    'Critical validation basis showing that static force RMSE alone does not guarantee long-time MD stability or accurate dynamic observables (RDF, diffusivity).',
  'batatia-2024':
    'Basis for universal foundation MLIPs (uMLIP / MACE-MP-0) pretrained on large-scale DFT trajectories (MPtrj) and adapted via low-data fine-tuning.',
  'brunken-2025':
    'Basis for MLIP training pipelines, extrapolation challenges, active learning, and MD engine integration.',
  'turner-1956':
    'Foundational engineering FEM direct stiffness paper: element stiffness assembly {F} = [K]{δ}, constant-strain triangle (Eqs. 21–22), Schur-complement static condensation (Eq. 26), and 25% shear-lag deflection validation on a box beam (Sec. XI).',
  'hughes-2005':
    'Original Isogeometric Analysis (IGA) paper: meshing consuming 80% of CAE time, exact NURBS geometry (Eqs. 11–14), non-commutative k-refinement (Sec. 2.6), FEA vs. IGA comparison (Table 1), variation diminishing property, and monotone SUPG convergence.',
  'keyes-2013':
    '80-page multiphysics review: strong/weak (physical) vs. tight/loose (numerical) coupling, JFNK (Eq. 9), Schur (Eq. 10), ASPIN (Eq. 11), 5 operator-splitting pitfalls (added-mass instability, Fig. 23 mesh trap 0.0001 vs. 0.2244), atomistic–continuum ghost forces, and exascale arithmetic intensity.',
  'dickinson-2014':
    'Basis for COMSOL electrochemical interfaces (Primary/Secondary/Electroanalysis/Tertiary Nernst–Planck, Eqs. 1–7), microdisk singularity meshing (4×10⁵ 3D elements in 11 s, <2 GB RAM; AMR 20 iterations <0.1%), Infinite Elements, BDF, and black-box misuse warnings.',
  'li-comsol-2009':
    'Basis for COMSOL’s FEMLAB origins (KTH Dahlquist group), general coefficient-form PDE (Eq. 1: 1-line switch c = k·u ⇔ c = T), circular-island analytical benchmark (RMS 1.7×10⁻⁷ m), Elder buoyancy coupling, CAD integration, and pedagogical transparency.',
  'scroggs-2022':
    'Basis for finite element basis functions and runtime discretization infrastructure in modern FEM (FEniCSx / Basix).',
  'comsol-blog-mw':
    'Practical basis for 5–10 elements per medium wavelength meshing, port/S-parameter setup, two-way EM–heat coupling via ε"(T), and skin-depth boundary layers.',
  'comsol-blog-cfd':
    'Practical basis for physics-controlled boundary-layer prism meshing, wall y⁺ control, laminar-to-turbulent transition, and cylinder wake / backward-facing step separation flows.',
  'comsol-blog-solver':
    'Basis for memory/speed trade-offs between direct (MUMPS/PARDISO) and iterative (GMRES/AMG) solvers, fully coupled vs. segregated strategies in strongly coupled multiphysics, and residual convergence plots.',
  'comsol-blog-surrogate':
    'Basis for training DNN surrogate models from high-fidelity COMSOL Multiphysics FEM runs for real-time response and inverse design.',
  'sacks-1989':
    'Original DACE paper: zero random error and systematic-bias dominance in deterministic simulators, Kriging BLUP exact interpolation (Eqs. 7–8), correlation function R (p = 1 vs. 2), IMSE/MMSE/max-entropy DOE, and 6D circuit 32-point benchmark (Kriging 0.122 vs. quadratic RSM 0.674; 18–27% relative efficiency).',
  'raissi-2017':
    'Original PINNs paper: continuous-time (Eqs. 3–4) and q = 100–500 stage implicit Runge–Kutta discrete-time formulations (Eqs. 7–11, O(Δt^{2q})), 2D NS cylinder wake (Re = 100) identifying coefficients to 0.078%/4.67% from 1% velocity data and reconstructing full pressure with zero pressure data, and complementary positioning alongside forward FEM.',
  'karniadakis-2021':
    'PIML review: Boxes 1–2 (three data–physics regimes; observational, inductive, and learning biases), spectral bias (F-principle), 3-component error decomposition, B-PINNs, Table 1 PIML libraries, Tomo-BOS, 4D-flow MRI, and multifidelity error reduction (>100% → <5%).',
  'lu-deeponet-2021':
    'Original DeepONet paper: universal approximation theorem for operators (Theorem 2), unstacked Branch/Trunk dot-product architecture with bias, exponential-to-polynomial convergence (x^{-1.2 to -3.7}), exponential OOD error growth with 2-Wasserstein distance W₂ (Fig. 2c), 16 operators, and KL-expansion stochastic PDEs (0.5–1.1% error).',
  'lu-2021':
    'Practical basis for solving forward, inverse, and multiphysics surrogate PDE problems with PINNs via DeepXDE.',
  'li-2020':
    'Original FNO paper: O(n log n) Fourier integral layers (Eqs. 2, 4), non-periodic bypass W and nonlinear high-frequency recovery beyond k_max = 12, zero-shot super-resolution (64×64×20 → 256×256×80), resolution invariance (Tables 3–4), and 0.005 s vs. 2.2 s (440–1,000× speedup; MCMC >18 h → 2.5 min).',
  'pfaff-2021':
    'Original MeshGraphNets paper (GS 2,515): dual-space Encode–Process–Decode GNN (L = 15, dim 128, mesh edges E^M + world edges E^W), learned adaptive remeshing sizing tensor S(u) (Eq. 2), 1-step loss with noise γ = 0.1 for 40,000-step rollouts, 11.5–289× V100 speedup (Airfoil 289×, FlagSimple 215×, COMSOL DeformingPlate 89×, CylinderFlow 35×; Tables 1 & A.5.1), 2k→20k zero-shot generalization, and world-edge (+51%/+92%) / history h ≥ 2 overfitting ablations (Fig. 5).',
  'pedregosa-2011':
    'Basis for regularized regression (Ridge), cross-validation, Gaussian process regression, and standard ML workflows in scikit-learn.',
  'gilmer-2017':
    'Unified MPNN paper (GS 15,310): consolidates 8 molecular GNN families into Message/Update/Readout (Eqs. 1–3), introduces Edge Network (enn), Set2Set, virtual edges, master node, and multiple towers (O(n²d²/k)), achieves 300,000× speedup over DFT and chemical accuracy on 11/13 QM9 targets (130,462 molecules; 0.68 single / 0.52 5-ensemble), plus DFT partial-charge leakage warning (p. 7) and up to 40% multitask degradation.',
  'frazier-2018':
    'Basis for Bayesian optimization of expensive experiments and simulations using Gaussian process surrogates and acquisition functions (UCB / EI).',
  'akiba-2019':
    'Practical basis for automated hyperparameter optimization and search in ML models using Optuna.',
  'breiman-2001':
    'Original Random Forests paper: strong-law convergence (Theorem 1.2), strength-correlation generalization bound PE* ≤ ρ̄(1 − s²)/s² (Theorem 2.3), unbiased OOB error, permutation importance and correlated-feature redundancy, Forest-RI/RC, 5% label-noise robustness (Table 4), 1,000 weak inputs, and regression residual-correlation theorem (Theorem 11.2).',
  'chen-2016':
    'Basis for gradient-boosted decision trees (GBDT) with second-order Taylor approximations, regularized objectives, and scalable tree construction (XGBoost).',
  'lundberg-2017':
    'Basis for interpreting ML predictions via cooperative game theory (Shapley values) and unified feature attribution (SHAP).',
  'fan-2019':
    'Basis for multilayer neural networks (MLP, CNN), backpropagation, and statistical learning theory of deep learning.',
  'vaswani-2017':
    'Original Transformer paper: Scaled Dot-Product Attention (Eq. 1; 1/√d_k variance normalization in Footnote 4), Multi-Head Attention (h = 8), complexity and O(1) max path length (Table 1), and Noam warmup schedule (Eq. 3).',
  'lecun-bengio-hinton-2015':
    'Landmark deep learning review: representation learning, backpropagation, four CNN principles, exponential advantage of distributed representations, RNN/LSTM memory cells, and dominance of saddle points over poor local minima in high dimensions.',
  'jordan-mitchell-2015':
    'Review basis covering the three ML paradigms (supervised, unsupervised, reinforcement), sample-complexity vs. compute trade-offs (Time–Data trade-off), correlation vs. causality, differential privacy, lifelong learning, and human–AI collaboration.',
  'butler-2018':
    'Fourth-paradigm MI review: symmetry-aware crystal descriptors (why raw coordinates fail), 89% inorganic synthesis prediction using failed experiments, 2M elpasolite screening, ORGAN molecular generation, four major frontiers, and public databases (Tables 1–2).',
  'souza-2021-martini3':
    'Original Martini 3 paper (GS 1,982): recalibrated R (4:1), S (3:1), and T (2:1) bead sizes with organic (+X), ionic (Q1–Q5/D), and dedicated W water blocks; eliminates room-T water freezing without BP4; ~260 transfer ΔG MAE 2 kJ/mol (86% <3 kJ/mol); resolves protein over-stickiness; reproduces FraC nanopore and P3HT/PCBM; notes missing tetrahedral 4-water structure and inverted T-dependence from entropy–enthalpy compensation.',
  'espanol-2017-dpd':
    'Basis for Dissipative Particle Dynamics (DPD) conservative, dissipative, and random forces, the fluctuation–dissipation theorem (σ² = 2γk_B T), and momentum conservation.',
  'kramarz-2025-mdpd':
    'Basis for modern mesoscale simulations combining Many-Body DPD (MDPD) with Martini bead design for rapid lipid bilayer and interfacial tension calculations.',
  'zarkevich-2015-neb':
    'Basis for locating minimum energy paths (MEPs) and first-order saddle points (transition states) via NEB, Climbing-Image NEB (CI-NEB), and C2-NEB.',
  'comsol-blog-thermostress':
    'Basis for thermal strain ε_th = αΔT, constraint-induced thermal stress, CTE mismatch warpage in dissimilar joints, and von Mises stress evaluation.',
  'cover-hart-1967':
    'Foundational k-NN theory paper proving that in the infinite-sample limit the 1-NN error rate is bounded by twice the optimal Bayes error (R* ≤ R_NN ≤ 2R*(1 − R*)).',
  'cortes-vapnik-1995':
    'Original soft-margin SVM paper introducing slack variables ξ_i and the kernel trick for nonlinear maximum-margin classification.',
  'rasmussen-williams-2006':
    'Standard textbook reference for Gaussian process regression and classification (GPR/GPC), RBF/Matérn kernel design, marginal log-likelihood hyperparameter optimization, and uncertainty quantification.',
  'jolliffe-cadima-2016':
    'Comprehensive review of Principal Component Analysis (PCA) covering covariance eigendecomposition, SVD, explained variance ratio, and sparse/kernel PCA extensions.',
  'ester-1996':
    'Original DBSCAN paper for density-based clustering that detects arbitrarily shaped clusters and isolates noise/outliers without pre-specifying cluster count k.',
  'maaten-hinton-2008':
    'Original t-SNE paper visualizing local neighborhood structure of high-dimensional molecular and spectral data in 2D via Student-t KL divergence minimization.',
  'mcinnes-2018':
    'Original UMAP paper for fast nonlinear dimensionality reduction grounded in Riemannian geometry and topological data analysis, better preserving global structure than t-SNE.',
  'krishnapriyan-2021':
    'Primary basis showing that PINN failures on convection and reaction–diffusion PDEs stem from ill-conditioned soft-constraint loss landscapes rather than limited expressivity, improving error by 1–2 orders via curriculum regularization and sequence-to-sequence time marching.',
  'wang-pideeponet-2021':
    'Original Physics-Informed DeepONet paper integrating autodiff PDE residuals into DeepONet training to learn parametric PDE solution operators without paired input–output data at up to 10³× inference speedup.',
  'greydanus-2019':
    'Original HNN paper (GS 2,150 / SS 1,464): symplectic gradient S_H and in-graph loss (Eqs. 2–3), Table 1 energy MSE gains (ideal spring 450×, two-body 1,600×, real pendulum 28×, pixel pendulum 62× with canonical loss L_CC), time reversibility, Riemann-gradient counterfactuals, plus canonical-coordinate requirement (LNN for non-trivial systems), friction/dissipation limits (p. 5), and latent collapse to zero.',
  'brunton-2016':
    'Original SINDy paper (GS 8,603): Kepler fitting vs. Newton’s laws, STLSQ/L1 with TVR differentiation and optimal SVD threshold 4/√3, control/bifurcation extensions (SINDYc, μ̇ = 0, ṫ = 1), Lorenz 0.03% recovery, Re = 100 cylinder-wake 3-mode POD rediscovering quadratic slow manifold z = x² + y² (requiring off-manifold transients), 0.1% bifurcation identification, and coordinate-dependence limits.',
  'lagaris-1998':
    'Historical original paper on neural ODE/PDE solvers and hard-BC trial functions Ψ_t(x) = A(x) + F(x, N(x, p)) (GS 4,468 / SS 3,019; Eqs. 4, 11–20), where unconstrained BFGS with 10 sigmoids (40 parameters) outperformed a 1,369-DOF Galerkin FEM by 30× on off-grid interpolation (5×10⁻⁷ vs. 1.5×10⁻⁵, Table 1).',
  'wang-grad-pathologies-2021':
    'Original PINN gradient-flow pathology paper (GS 3,825 / SS 1,662): O(C⁴) BC–PDE gradient imbalance proof (Eqs. 14–15) and 10⁵ Hessian stiffness, Algorithm 1 learning-rate annealing (α = 0.9) plus multiplicative-gate modified MLP (50–100× error drop: Helmholtz 8–31% → 0.12–0.25%, Klein–Gordon 17.9% → 0.28%), and 2D lid-driven cavity collapse in (u, v, p) (75.3%) vs. streamfunction (ψ, p) (3.42%).',
  'cuomo-2022-pinn-review':
    '85-page comprehensive PINN review (GS 4,971 / SS 3,151): publication surge (30 → 1,300 papers), 3-block architecture with Adam→L-BFGS-B, variant taxonomy (PCNN/DRM/hp-VPINN/cPINN/XPINN/fPINN/B-PINN/PI-GAN/PIELM), 3-component error bounds (NS curse of dimensionality O(N^{-1/d}) vs. Kolmogorov O(N^{-1/2})), 4× sensitivity to IC count N₀ in 1D NLS (Table 2), and comparison of 13 libraries (Table 3).',
  'yang-bpinn-2020':
    'Original B-PINNs paper integrating Bayesian neural networks with PINNs and HMC posterior sampling to suppress overfitting and quantify forward/inverse uncertainty intervals under large observation noise.',
  'deisenroth-2020-mml':
    'Standard open-access textbook unifying linear algebra, eigendecomposition, SVD, vector calculus, probability distributions, continuous optimization, PCA, and SVM for simulation and ML.',
  'illowsky-openstax-stats':
    'Open-access introductory statistics textbook covering descriptive statistics, normal distributions, central limit theorem (CLT), confidence intervals, hypothesis testing, and linear regression.',
  'baydin-2018-ad':
    'Comprehensive survey contrasting finite differences, symbolic differentiation, and reverse-mode automatic differentiation (AD) that computes MLIP forces F = −∇E and PINN PDE residuals to machine precision.',
  'eyring-1935':
    'Original Transition State Theory (TST) paper (SS 5,292): resolving 10⁻¹–10⁻⁸ steric-factor discrepancies, ~23 kcal/mol room-T stability rule, activated complex (1st-order saddle, 3n − 7 vibrations), universal prefactor k_B T/h (Eq. 10), transmission coefficient κ, H/D isotope ratio 2^(3/2), and negative T-dependence in termolecular reactions.',
  'henkelman-2000-cineb':
    'Original CI-NEB paper (SS 19,519): 10⁴-year classical MD rare-event bottleneck at 0.5 eV barriers, hTST (Eq. 1), climbing-image force (Eq. 5; exact saddle within +10% cost), variable spring constants (Eq. 6), and VASP/PW91 benchmarks (CH₄/Ir(111) 0.5 Å Ir lift, 0.4 eV barrier; H₂/Si(100) in 178 evaluations).',
  'torrie-valleau-1977':
    'Original Umbrella Sampling paper (SS 5,638): nonphysical-distribution reweighting (Eqs. 4–6) reaching 10⁻⁸ distribution tails, reproducing LJ fluid free energy across 0.7 ≤ kT/ε ≤ 2.8 (including unstable coexistence) to 0.005 NkT from just 2 runs, and ratio-estimator block-correlation error (Eq. 18).',
  'laio-parrinello-2002':
    'Original Metadynamics paper (SS 5,330): history-dependent Gaussian bias accumulation (Eqs. 1–3), self-healing under 20–30% force noise, NaCl benchmark (215 TIP3P waters, 3 CVs, diagonal saddle at 4.02 Å, barrier 3.4 vs. TI 3.3 kcal/mol), and alanine dipeptide (45 steps / 120 ps; 2.0 vs. TI 2.1 kcal/mol).',
  'bussi-laio-2020':
    'Modern metadynamics review (GS 911 / SS 589): WT-MetaD (Eq. 8) vs. non-tempered time averaging (Eq. 9) and incomplete-CV freezing paradox (Fig. 5), three CV failure modes (Fig. 2a–i), block error analysis (Eq. 10), automated CVs (Path CV Eq. 11, TICA, SGOOP, HLDA; Table 1), and PLUMED/COLVARS/SSAGES comparison (Tables 2–3).',
  'groot-warren-1997':
    'Quantitative DPD landmark paper (SS 4,131): modified Velocity-Verlet (λ = 0.5, Eq. 9; 50× larger Δt than Euler), quadratic EOS (α = 0.101, a_ii = 25 k_B T), Flory–Huggins χ mapping (0.286 Δa; polymers 0.306 Δa), universal interfacial tension law (Eq. 33), absence of vapor–liquid coexistence (Sec. V), and 3-order Schmidt-number gap Sc ≈ 1.00 vs. water 10³ (Eq. 37).',
  'marrink-2007-martini2':
    'Original Martini 2.0 paper (GS 7,149): 4:1 mapping, 18 Q/P/N/C bead types, 10 LJ levels, ring-specific S beads (75% ε), standard 4× time scaling, P4 room-T freezing (280–300 K) mitigated by 10 mol% BP4 antifreeze (σ = 0.57 nm → <250 K, Sec. 2.5), 1–2 kT oil/water partitioning, underestimated water/air tension (30 vs. 73 mN/m), and uniform ε_r = 15 limits.',
  'izvekov-voth-2005':
    'Original bottom-up MS-CG (force-matching) paper (1,197 citations): linear spline QR least squares with block averaging, geometric center (GC) over center of mass (CM) for TIP3P water, DMPC bilayer RDF and hydration coordination (CH 15.6 vs. 15.9) with ~50× speedup at 2 fs, plus NPT water density representability breakdown, short-cutoff melting, and need for GLE dynamics.',
  'noid-2013':
    'Systematic review of coarse-grained statistical mechanics (GS 1,195 / CR 862): top-down, structure-based, and bottom-up taxonomy (Fig. 2), exact many-body PMF W(R) (Eqs. 2–3), unified theory of DBI/IBI/IMC/relative entropy S_rel/MS-CG/g-YBG (Sec. VII), and five grand challenges (basis, mapping, evaluation, representability, transferability; Sec. IX).',
  'jain-2013':
    'Foundational Materials Project paper (GS 17,649): five pillars (Compute→Validate→Disseminate→Analyse→Design), automated FireWorks/custodian workflows across 33,000+ ICSD compounds (15M CPU hours), transparent disclosure of Si bandgap underestimation (0.6143 vs. ~1.1 eV, Fig. 3), REST API / pymatgen, and E_hull-guided discovery and ion-exchange synthesis of a new Na phosphate-carbonate cathode.',
  'xie-grossman-2018':
    'Original CGCNN paper (GS 4,363 / SS 2,464): undirected multigraph crystal representation with sigmoid-gated residual convolutions (Eq. 5; formation energy MAE 0.136 → 0.039 eV/atom), 46,744 Materials Project benchmarks (Table I: bandgap 0.388 eV, bulk/shear moduli 0.054/0.087 log(GPa), metal/semiconductor ROC-AUC 0.95), and linear-pooling ABX₃ perovskite site-energy decomposition (7× search speedup, Fig. 3).',
  'schmidt-2019':
    'Comprehensive solid-state MI review (GS 3,173): FAIR principles, avoiding LOO-CV in favor of LOCO-CV extrapolation tests (SuperCon cuprate failure), Coulomb-matrix non-uniqueness, SOAP, Artrith Chebyshev, Voronoi PLMF (37% error drop on 400k OQMD), SISSO perovskite tolerance factor τ (Eq. 42: 74% → >90%), MCTS (MDTS) vs. BO scaling at 22 atoms, E_hull = 150 meV/atom covering 95% of ICSD (Fig. 13), three small-data strategies, and Lipton’s 4 interpretability axes.',
  'lookman-2019':
    'Review of active learning and adaptive experimental design in materials science (GS 1,071): EI, Knowledge Gradient (KG), and MOCU acquisition functions (Eqs. 1–4; FePd convergence in 5 iterations), experimental BaTiO₃ validation from 0.01% (61 points) of 605,000 compositions (EI wins all; 9/20 new records, p < 0.001), 75% efficiency in 25 iterations for 6D GaN LEDs, apatite DFT max 5.67 eV at iteration 9, non-monotonic max E[I] stopping trap (Fig. 11c), and model-accuracy paradox (MAE 0.54 eV outperforming 0.19 eV in search speed, Fig. 12).',
  'jones-1998-ego':
    'Original EGO paper: spatial-correlation DACE model (Eqs. 1–9), LOO standardized residual [-3, +3] diagnostics and Goldstein–Price ln(y) transform (Figs. 5–7), closed-form Expected Improvement (Eq. 15) with αBB convex relaxation and branch-and-bound, initial LHS rule n ≈ 10k, Table I benchmarks (Branin 28, GP 32, H3 34, H6 84 evals), 36-variable IC ANOVA (2 variables explain 66.4%), and correlation matrix R ill-conditioning (Sec. 6).',
  'kennedy-ohagan-2000':
    'Original autoregressive Co-Kriging paper (GS 2,470): Markov model z_t(x) = ρ_{t-1}z_{t-1}(x) + δ_t(x) (Eq. 2) and nested-design likelihood factorization (Eqs. 8–9), 10D oil-reservoir FEM (45 coarse runs at 36× speedup + 7 fine runs cut RMSE 51.3 → 29.9, matching 15 fine runs and saving 8; fixed ρ₁ = 1 degrades to 52.4, Sec. 4), and cumulative coarseness model (Eqs. 11–13; RMSE 1.19 < 1.44 < 1.54).',
  'benner-2015-pmor':
    'Definitive projection-based model order reduction (PMOR) review (GS 3,140): Petrov–Galerkin projection (Eqs. 2.1–2.6), affine decompositions and nonlinear EIM/DEIM hyper-reduction (Eqs. 2.7–2.15), IRKA rational tangential interpolation (automatic gradient matching, Theorem 3.1), balanced truncation (strict H∞ bound Eq. 3.16), POD SVD (99.9% energy criterion), Grassmann manifold Log/Exp local-basis interpolation (Eqs. 4.5–4.11), 54–30,000× industrial speedups, and slow singular-value decay in advection-dominated flows.',
  'peherstorfer-2018-mf':
    'Unified multifidelity computing survey (GS 1,824 / SS 1,074): three model-management strategies keeping high-fidelity models in the loop (Adaptation, Fusion, Filtering; Fig. 3), unbiased MFMC control-variate estimator, optimal sample ratios r_i, and strict speedup condition < 1 (Eqs. 3.9–3.16), two-stage delayed-acceptance MCMC (Alg. 4.2), first-order consistent trust-region optimization (Alg. 5.1), and high-fidelity model inadequacy (Sec. 6).',
  'kingma-2015-adam':
    'Original Adam optimizer paper adapting per-parameter learning rates via bias-corrected first- and second-moment gradient estimates.',
  'loshchilov-2019-adamw':
    'Original AdamW paper clarifying the interference between L2 regularization and adaptive scaling in Adam and introducing decoupled weight decay.',
  'he-2016-resnet':
    'Landmark ResNet paper overcoming vanishing gradients and degradation in very deep networks via residual skip connections (h + F(h)).',
  'bergstra-bengio-2012-random':
    'Open-access JMLR paper demonstrating that random search outperforms grid search in high-dimensional hyperparameter spaces by sampling important dimensions more densely.',
};
