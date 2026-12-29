export interface QuizEnEntry {
  question: string;
  options: string[];
  explanation: string;
}

export const QUIZ_EN: Record<string, QuizEnEntry> = {
  // ==================== HISTORY (1-6) ====================
  'hist-1': {
    question:
      'Which particle model did Alder and Wainwright use in the world\'s first Molecular Dynamics (MD) simulation in 1957?',
    options: [
      'Hard-sphere model',
      'Quantum-chemical electron-cloud model',
      'All-atom protein force-field model',
      'Graph neural network',
    ],
    explanation:
      'In 1957, Alder & Wainwright simulated collisions of purely repulsive hard spheres without any attraction and demonstrated that high density alone drives crystallization purely through entropy (the Alder transition).',
  },
  'hist-2': {
    question:
      'What is the core statement proved by Hohenberg and Kohn (1964) at the heart of Density Functional Theory (DFT)?',
    options: [
      'Newton\'s equations of motion alone can perfectly predict all chemical reactions',
      'The ground-state energy of a many-electron system is uniquely determined by the 3D electron density ρ(r) alone',
      'Every solvent is strictly identical to an ideal conductor (ε = ∞)',
      'Using random numbers always yields real-time diffusion coefficients',
    ],
    explanation:
      'The Hohenberg-Kohn theorem proved that all ground-state information is uniquely encoded in the 3D electron density ρ(r) rather than the 3N-dimensional many-electron wavefunction (W. Kohn, 1998 Nobel Lecture).',
  },
  'hist-3': {
    question:
      'Which statement accurately describes the progression from COSMO → COSMO-RS → COSMO-SAC between 1993 and 2002?',
    options: [
      'Surface screening charge densities from the ideal-conductor continuum model (COSMO) were linked to statistical thermodynamics to predict phase equilibria and activity coefficients',
      'It replaced the Verlet integrator to speed up classical MD',
      'It trained a neural network solely on experimental boiling points without quantum mechanics',
      'It improved random-number generators for Monte Carlo simulations',
    ],
    explanation:
      'Local-contact statistical thermodynamics applied to surface screening charge distributions from COSMO gave rise to COSMO-RS and the open-source-friendly COSMO-SAC formulation (Bell et al., 2020).',
  },
  'hist-4': {
    question:
      'What was the biggest paradigm shift brought to structural biology by McCammon, Gelin, and Karplus\'s 1977 first protein MD simulation (BPTI) in Nature?',
    options: [
      'It demonstrated computationally that proteins are not rigid static crystals, but dynamic entities constantly fluctuating softly at room temperature to function',
      'It showed that proteins conduct electricity perfectly like metals',
      'It proved that Newton\'s equations of motion do not apply to molecules at all',
      'It simulated an entire protein for a full second using pure quantum mechanics',
    ],
    explanation:
      'Despite being a 9.2 ps vacuum MD run, it proved that biomolecules behave as dynamic conformational ensembles, paving the way for the 2013 Nobel Prize in Chemistry for multiscale biomolecular models (Karplus, 2013).',
  },
  'hist-5': {
    question:
      'What core idea enabled Behler and Parrinello\'s 2nd-generation MLIP (HDNNP, 2007) to overcome the limitations of 1st-generation NN potentials?',
    options: [
      'Decomposing total energy into a sum of atomic local-environment energies using translation-, rotation-, and permutation-invariant symmetry functions for O(N) scaling to arbitrary atom counts',
      'Aligning all atoms along a single straight line',
      'Training purely on random numbers without any DFT data',
      'Ignoring quantum mechanics and outputting only classical spring constants',
    ],
    explanation:
      'Local energy decomposition plus symmetry-function descriptors allowed potentials trained on small DFT cells to scale directly to large condensed-phase MD, inaugurating modern MLIPs (Unke et al., 2021).',
  },
  'hist-6': {
    question:
      'What two major obstacles in high-frequency electromagnetic / microwave FEM were solved by Nédélec edge elements (1980) and Berenger\'s PML (1994)?',
    options: [
      'Edge elements eliminated non-physical spurious eigenmodes, while PML prevented artificial electromagnetic reflections from open boundaries',
      'Edge elements removed fluid turbulence, while PML lowered water\'s boiling point to 0 °C',
      'Both are bond-length constraint algorithms for MD',
      'Both are regularization techniques for decision trees',
    ],
    explanation:
      'H(curl)-conforming Nédélec edge elements and reflectionless Perfectly Matched Layers (PML) enabled modern high-accuracy 3D microwave and RF FEM solvers such as COMSOL RF.',
  },

  // ==================== MD (1-7) ====================
  'md-1': {
    question:
      'What typically happens in a Molecular Dynamics simulation if the timestep Δt is chosen too large?',
    options: [
      'Accuracy drops slightly, but the run always completes safely',
      'Particles step deep into the steep repulsive core, generating huge forces that cause total energy to explode (numerical divergence)',
      'Temperature automatically drops to absolute zero (0 K)',
      'Periodic boundary conditions automatically turn off',
    ],
    explanation:
      'As seen in the "Excessive Δt" preset in the interactive lab, taking overly large steps pushes atoms into the steep r⁻¹² repulsive wall, breaking energy conservation and causing numerical explosion (Braun et al., 2019).',
  },
  'md-2': {
    question:
      'At approximately what interparticle distance r_min does the Lennard-Jones potential V(r) = 4ε[(σ/r)¹² − (σ/r)⁶] reach its minimum energy?',
    options: ['0.50 σ', '1.00 σ', '1.12 σ (strictly 2^(1/6) σ)', '2.50 σ'],
    explanation:
      'At r = σ, V(σ) = 0; solving dV/dr = 0 gives r_min = 2^(1/6)σ ≈ 1.122σ where V = −ε. The first peak of the radial distribution function g(r) in liquids and solids also appears near this distance.',
  },
  'md-3': {
    question:
      'What is the main theoretical reason Velocity Verlet is preferred over 4th-order Runge-Kutta (RK4) for MD time integration?',
    options: [
      'Its single-step local truncation error is smaller than RK4',
      'It is time-reversible and symplectic (conserving phase-space volume), suppressing long-term energy drift',
      'It evaluates forces four times per timestep',
      'It automatically incorporates quantum tunneling',
    ],
    explanation:
      'Because Velocity Verlet is symplectic and time-reversible, it conserves a shadow Hamiltonian and avoids monotonic energy drift over millions of timesteps (Braun et al., 2019).',
  },
  'md-4': {
    question:
      'Why does Plimpton\'s (1995) Spatial Decomposition parallel algorithm in LAMMPS dramatically outperform Atom Decomposition at 10⁷–10⁸ atoms?',
    options: [
      'Atom decomposition requires O(N) all-to-all communication, whereas spatial decomposition exchanges only thin ghost layers across 6 faces of each processor\'s sub-box (O((N/P)^(2/3)))',
      'Spatial decomposition skips computing interparticle forces altogether',
      'Spatial decomposition fixes the processor count to 1',
      'Spatial decomposition sets the cutoff radius to infinity',
    ],
    explanation:
      'Plimpton (J. Comput. Phys. 117, 1–19, 1995, Table V) showed that compared to O(N) atom and O(N/√P) force decompositions, spatial decomposition achieves O(6 r_s (N/P)^(2/3)) communication and O(N/P) memory, sustaining >90% parallel efficiency at 10⁸ atoms.',
  },
  'md-5': {
    question:
      'Which combination accurately describes the theoretical breakthroughs of Nosé\'s (1984) constant-temperature MD and Car & Parrinello\'s (1985) AIMD (CPMD)?',
    options: [
      'Nosé proved that choosing a logarithmic potential g k_B T ln s for extended variable s rigorously yields the canonical distribution, while Car–Parrinello gave orbitals fictitious mass μ to cut O(M³) diagonalization to O(NM ln M)+O(N²M)',
      'Nosé proved simple velocity rescaling alone gives an exact canonical distribution, while Car–Parrinello modeled electrons with classical springs',
      'Both methods use Monte Carlo random numbers to teleport atoms',
      'Both apply only to static crystals at absolute zero (0 K)',
    ],
    explanation:
      'Nosé (J. Chem. Phys. 81, 511, 1984, Sec. II.C) proved potentials other than ln s deviate from canonical statistics; Car & Parrinello (PRL 55, 2471, 1985, Footnote 5) broke the per-step O(M³) diagonalization barrier via FFT-based orbital dynamics.',
  },
  'md-6': {
    question:
      'Which statement about potentials beyond Lennard-Jones is correct?',
    options: [
      'Buckingham (Exp-6) uses realistic exponential repulsion but risks the "Buckingham catastrophe" (−C/r⁶ → −∞ as r → 0), while ionic (+/− Coulomb) potentials self-assemble into alternating rock-salt square lattices',
      'The WCA potential has stronger long-range attraction than LJ, instantly freezing hot gases',
      'Like a harmonic spring, a Morse potential can never dissociate no matter how far stretched',
      'Ionic crystals (NaCl) always form 2D 6-coordinated hexagonal close-packed lattices due to electrostatics',
    ],
    explanation:
      'As shown in the potential comparison lab, unprotected Buckingham potentials collapse catastrophically as r → 0, whereas ionic +/− charges repel like signs and attract opposite signs to form 4-coordinated square (rock-salt) lattices.',
  },
  'md-7': {
    question:
      'Why do pairwise central potentials (like LJ or Morse) fail for metals (Cu, Fe, Au) and covalent semiconductors (Si, C), making many-body potentials like EAM and Stillinger-Weber essential?',
    options: [
      'Pairwise central forces enforce the Cauchy relation (C₁₂ = C₄₄) violating real cubic metal elasticities, and lack angular directionality so tetrahedral 4-coordinated Si collapses into close-packed structures',
      'Computers cannot evaluate exponential functions in pair potentials',
      'EAM potentials only ever use the 12th power of pair distance',
      'Stillinger-Weber potentials are purely repulsive and angle-independent',
    ],
    explanation:
      'Metallic electron-sea bonding (C₁₂ ≠ C₄₄, surface contraction) requires nonlinear local electron-density embedding F_i(ρ̄_i) (EAM), while open tetrahedral covalent networks in Si require 3-body angular penalties (cos θ − cos θ₀)² (Stillinger-Weber / Tersoff).',
  },

  // ==================== DFT (1-6) ====================
  'dft-1': {
    question:
      'Why is an iterative Self-Consistent Field (SCF) cycle required in DFT calculations?',
    options: [
      'Because computers make addition mistakes on a single pass',
      'Because the effective potential v_eff felt by electrons depends on the unknown electron density ρ itself, requiring iteration until input and output match',
      'To move atomic nuclei randomly one step at a time',
      'To re-measure the solvent boiling point at every iteration',
    ],
    explanation:
      'Electron density ρ determines Hartree repulsion and exchange-correlation potential, which in turn determine the next ρ via the Kohn-Sham equations—a nonlinear problem requiring SCF iteration.',
  },
  'dft-2': {
    question:
      'On Perdew\'s "Jacob\'s Ladder," what is the rung that mixes a fraction of exact Hartree-Fock exchange into a GGA functional (like PBE)?',
    options: [
      'LDA (Local Density Approximation)',
      'Hybrid functionals (e.g., B3LYP, HSE06)',
      'Classical force fields',
      'Staverman-Guggenheim approximation',
    ],
    explanation:
      'Rung 4 of Jacob\'s Ladder comprises hybrid functionals. Mixing exact exchange mitigates GGA self-interaction error (SIE), improving reaction barriers and band gaps (Burke, 2012).',
  },
  'dft-3': {
    question:
      'In a DFT SCF calculation, what commonly happens if the simple linear density mixing parameter α is set close to 1.0?',
    options: [
      'It always converges to the exact solution in one iteration',
      'Electron density overshoots every step and oscillates indefinitely ("charge sloshing"), failing to converge',
      'The exchange-correlation energy becomes exact',
      'The wavefunction becomes a constant function',
    ],
    explanation:
      'As demonstrated by the "Excessive α" preset in the 1D SCF Lab, overly large α induces charge sloshing in strongly polarizable systems. Production codes use tuned mixing, DIIS, and Kerker preconditioning.',
  },
  'dft-4': {
    question:
      'Which two major flaws of Thomas-Fermi theory were resolved when Kohn & Sham (1965) computed non-interacting kinetic energy T_s[n] exactly from orbitals?',
    options: [
      'Divergence of electron density to infinity near nuclei, and failure to reproduce atomic shell structure (quantum density oscillations)',
      'Negative electron mass and undefined temperature',
      'Inability to compute odd-atom molecules or use periodic boundaries',
      'Coulomb repulsion flipping to attraction and vanishing electron spin',
    ],
    explanation:
      'Kohn & Sham (Phys. Rev. 140, A1133, 1965, Sec. IIA) avoided approximating T_s[n] directly as a slowly varying density functional, curing nuclear divergence and recovering shell oscillations (with exchange potential 2/3 of Slater exchange).',
  },
  'dft-5': {
    question:
      'In Perdew, Burke, & Ernzerhof\'s (1996) PBE functional, how is the parameter κ = 0.804 in the exchange enhancement factor F_X(s) = 1 + κ − κ/(1 + μs²/κ) determined?',
    options: [
      'Fitted to experimental bond energies of 100 organic molecules',
      'Derived non-empirically from exact physical constraints such as the universal Lieb-Oxford bound (F_X(s) ≤ 1.804)',
      'From the ratio of water\'s boiling point (100 °C) to melting point (0 °C)',
      'From the number of numerical grid points in the software',
    ],
    explanation:
      'PBE (PRL 77, 3865, 1996) fixes all parameters solely from fundamental constants and exact conditions (Lieb-Oxford bound κ = 0.804, linear response μ = βπ²/3 ≈ 0.21951), slashing molecular atomization MAE from 31.4 (LSD) to 7.9 kcal/mol (Table I).',
  },
  'dft-6': {
    question:
      'Which statement best summarizes Becke\'s (1993) adiabatic connection and Burke\'s (2012) analysis of DFT band gaps?',
    options: [
      'Becke (1993) mixed ~20% exact exchange (λ = 0 limit) to halve G1 atomization MAE from 5.7 to 2.4 kcal/mol, while Burke (2012) explained that LDA/GGA underestimate fundamental gaps I−A by ~50% because they miss the derivative discontinuity Δ_xc',
      'Becke (1993) proved 100% exact exchange always gives zero error, and Burke (2012) recommended trying functionals until one matches experiment',
      'LDA/GGA consistently overestimate fundamental gaps I−A by more than 2×',
      'With the exact E_xc, the KS HOMO–LUMO gap equals I−A identically without any derivative discontinuity',
    ],
    explanation:
      'Becke (J. Chem. Phys. 98, 5648, 1993) reached 2.4 kcal/mol G1 MAE with a₀ = 0.20, a_X = 0.72, a_C = 0.81 (Table V). Burke (J. Chem. Phys. 136, 150901, 2012) showed that even exact KS gaps differ from I−A by Δ_xc and warned against "functional shopping."',
  },

  // ==================== MC (1-6) ====================
  'mc-1': {
    question:
      'Why does Metropolis Monte Carlo accept energy-increasing trial moves (ΔE > 0) with a nonzero probability?',
    options: [
      'To avoid software bugs',
      'To reproduce finite-temperature thermal fluctuations (the Boltzmann distribution) and allow escape from local energy minima',
      'To guarantee energy is always maximized',
      'To compute real-time particle velocities',
    ],
    explanation:
      'Accepting uphill moves with probability exp(−ΔE / k_B T) enables proper importance sampling of the equilibrium Boltzmann distribution (Kotze, 2008).',
  },
  'mc-2': {
    question:
      'What is the approximate Onsager critical temperature T_c for the ferromagnetic–paramagnetic phase transition in the 2D square-lattice Ising model (h = 0, J = 1)?',
    options: ['0.50', '1.00', '2.27 (strictly 2 / ln(1 + √2))', '10.0'],
    explanation:
      'Below T ≈ 2.269 the system exhibits spontaneous magnetization |M| > 0 (ferromagnetic), above 2.269 it is disordered (paramagnetic), and at T_c correlation length diverges in a 2nd-order transition (Kotze, 2008).',
  },
  'mc-3': {
    question:
      'Which pairing correctly states the key advantage and key limitation of Monte Carlo (especially GCMC) compared to MD?',
    options: [
      'Advantage: non-physical moves like particle insertion/deletion rapidly compute adsorption equilibria / Limitation: real-time dynamics (e.g., diffusion coefficients) are not directly obtained',
      'Advantage: solves electron density directly / Limitation: cannot specify temperature',
      'Advantage: immune to critical slowing down / Limitation: cannot run in 3D',
      'Advantage: allows larger timesteps Δt / Limitation: requires no energy calculation',
    ],
    explanation:
      'MC excels at equilibrium configurational sampling (such as GCMC gas adsorption), but Markov chain steps do not represent physical time, so transport coefficients cannot be extracted directly.',
  },
  'mc-4': {
    question:
      'How must a rejected move be handled in Metropolis et al. (1953), and how did Hastings (1970) generalize acceptance for asymmetric proposals q_ij?',
    options: [
      'Upon rejection, the original state must be recounted once more in averages; for asymmetric proposals, the test ratio becomes (π_j q_ji) / (π_i q_ij)',
      'Rejected steps are discarded from averages, and q_ij is always ignored',
      'Temperature T must be doubled after every rejection',
      'Barker acceptance always has higher acceptance probability than Metropolis',
    ],
    explanation:
      'Metropolis et al. (1953, p. 1089) stressed recounting the current state upon rejection to preserve detailed balance. Hastings (1970, Sec. 2.2) added the proposal ratio q_ji/q_ij and showed Metropolis (prob. 1 for equal weights) outperforms Barker (1/2).',
  },
  'mc-5': {
    question:
      'Why are Bortz–Kalos–Lebowitz\'s (1975) Ten-Fold Way and Gillespie\'s (1976) Direct Method far more effective than standard MC for low-temperature spins and chemical reaction networks?',
    options: [
      'They advance continuous physical time via τ = −(1/a) ln r₁ using total transition rate a and execute exactly one event per step with zero rejections—eliminating wasted moves and fixed-Δt discretization errors',
      'They solve deterministic ODEs with no random numbers',
      'They assume an infinite number of molecules',
      'They halt whenever more than three reaction channels exist',
    ],
    explanation:
      'BKL (1975, Table II) achieved ~10× speedup at T/T_c = 0.588, and Gillespie (1976, Eqs. 17, 27a–b) produced exact continuous-time stochastic trajectories of the chemical master equation using just two random numbers per step.',
  },
  'mc-6': {
    question:
      'How does Wang & Landau\'s (2001) random-walk algorithm compute free energy at all temperatures in a single run—even across deep 1st-order phase-transition valleys (e.g., 9×10⁻¹⁰ in the 2D 10-state Potts model)?',
    options: [
      'It performs temperature-independent walks with p(E₁→E₂) = min[g(E₁)/g(E₂), 1], iteratively refining the density of states g(E) via f → √f whenever histograms reach ≥80% flatness, then analytically computes F(T) = −k_B T ln Σ g(E)e^(−βE)',
      'It runs 1,000 separate Metropolis simulations at 1 K intervals',
      'It forbids visiting high-energy states',
      'It keeps the modification factor f fixed at 100',
    ],
    explanation:
      'Wang & Landau (PRL 86, 2050, 2001) reduced f_{i+1} = √f_i down to ln f ≤ 10⁻⁸, achieving <0.0008% error on 256×256 Ising lattices and overcoming huge 1st-order barriers.',
  },

  // ==================== COSMO-RS / SAC (1-7) ====================
  'cosmo-1': {
    question:
      'In a COSMO-RS / COSMO-SAC σ-profile, where does the peak for water\'s hydrogen-bond donor (positively polarized H atoms) appear?',
    options: [
      'In the negative region (σ < −0.0084 e/Å²)',
      'Right at zero (σ ≈ 0)',
      'In the positive region (σ > +0.0084 e/Å²)',
      'Hydrogen atoms are excluded from σ-profiles',
    ],
    explanation:
      'COSMO records the surrounding conductor\'s screening charge density σ, which has opposite sign to the solute\'s charge; positively charged H atoms induce negative screening charge on the left (Bell et al., 2020).',
  },
  'cosmo-2': {
    question:
      'Why does mixing chloroform (H-bond donor) with acetone (H-bond acceptor) typically yield a negative infinite-dilution activity coefficient ln γ∞ < 0 (γ∞ < 1)?',
    options: [
      'Because both molecules have identical molecular weights',
      'Because neither can H-bond strongly in pure liquid, whereas mixing allows chloroform\'s H and acetone\'s O to form stabilizing cross hydrogen bonds',
      'Because both are completely nonpolar molecules',
      'Because the temperature is set to absolute zero',
    ],
    explanation:
      'Pure acetone (acceptor-only) and pure chloroform (donor-only) lack strong self-association, so mixing creates favorable donor–acceptor hydrogen bonding and negative deviation from Raoult\'s law.',
  },
  'cosmo-3': {
    question:
      'What are the respective roles of the "residual term" and the "combinatorial term (Staverman-Guggenheim)" in COSMO-RS / COSMO-SAC activity coefficients ln γ_i?',
    options: [
      'Residual captures molecular size entropy; combinatorial captures electrostatics',
      'Residual captures enthalpic surface-charge misfit and hydrogen bonding; combinatorial captures mixing-entropy corrections due to molecular volume and surface-area differences',
      'Residual is ideal-gas energy; combinatorial is quantum exchange-correlation energy',
      'Both double-count the same electrostatic energy',
    ],
    explanation:
      'Pairwise segment statistical thermodynamics supplies the residual polarity/H-bond contribution, while Staverman-Guggenheim accounts for configurational entropy differences from size/shape mismatch (Bell et al., 2020).',
  },
  'cosmo-4': {
    question:
      'In Klamt et al.\'s (1998) refinement of COSMO-RS (217 molecules, 642 data points), what halved the RMS error from 0.8 to 0.40 kcal/mol, and what correction prevents up to 25% error?',
    options: [
      'Adding an explicit hydrogen-bonding term E_hb and applying Outlying Charge Correction for electron density extending outside the cavity',
      'Fixing dielectric constant to ε = 1 (vacuum)',
      'Setting all atomic radii to 0 Å',
      'Removing all temperature dependence',
    ],
    explanation:
      'Klamt et al. (J. Phys. Chem. A 102, 5074, 1998) achieved 0.40 kcal/mol RMS across six property types with only 8 general parameters (Table 4), explicit E_hb (Eq. 22), and outlying charge correction.',
  },
  'cosmo-5': {
    question:
      'When proposing COSMO-SAC, what mathematical flaw did Lin & Sandler (2002) identify in original COSMO-RS (Klamt 1998), and how did COSMO-SAC address it?',
    options: [
      'They proved original COSMO-RS\'s combinatorial term violated the Gibbs-Duhem equation when molecular surface areas differed (A₁ ≠ A₂, Eq. A2.2), restoring thermodynamic consistency via Staverman-Guggenheim and pure-component Γ_S(σ) with just 2 adjustable segment parameters',
      'They added over 1,000 functional-group parameters—more than UNIFAC',
      'They abandoned quantum-chemical COSMO calculations for an empirical formula',
      'They proved COSMO cannot be applied to water',
    ],
    explanation:
      'Lin & Sandler (Ind. Eng. Chem. Res. 41, 899, 2002) ensured Gibbs-Duhem consistency using just two segment parameters (a_eff = 7.50 Å², c_hb = 85,580), outperforming UNIFAC (0.65) and mod-UNIFAC (0.83) on 64-compound log K_ow (RMS 0.48, Table 2).',
  },
  'cosmo-6': {
    question:
      'According to Klamt\'s (2011, WIREs) review, why do conventional dielectric continuum solvation models (DCSMs) break down in polar solvents, and down to what ε is COSMO (x = 0.5) accurate?',
    options: [
      'Reorientation of 2 Debye dipole pairs reaches 17 kJ/mol (≈7 kT) plus 10–30 kJ/mol H-bonding, entering nonlinear orientational saturation; with x = 0.5, COSMO stays accurate for neutral solutes down to nonpolar ε = 2',
      'Polar solvent reorientation is strictly linear (<0.01 kT), and COSMO only works for ε > 50',
      'COSMO uses electric-field operator E⊥ and thus suffers 10× worse outlying charge error than classical PCM',
      'Isodensity cavities are both cheaper and dramatically more accurate than atom-centered spheres',
    ],
    explanation:
      'Klamt (WIREs Comput. Mol. Sci. 1, 699–709, 2011, pp. 701–703) quantified the 7 kT orientational saturation, showed COSMO\'s potential operator V is 10× more robust against OCE, and confirmed x = 0.5 accuracy down to ε = 2.',
  },
  'cosmo-7': {
    question:
      'What limitation of standard COSMO-RS is overcome by Direct COSMO-RS (D-COSMO-RS; Klamt, 2011) by embedding the solvent response directly into the Fock matrix?',
    options: [
      'Electronic/wavefunction response properties in real solvents, such as solvatochromism (spectral solvent shifts) and NMR/EPR g-tensors',
      'Ideal mixing entropy of purely nonpolar alkanes',
      'Gas-phase molecular weight of a single molecule',
      'Equations of motion of a 1D classical harmonic oscillator',
    ],
    explanation:
      'Standard COSMO-RS performs quantum chemistry only in an ε = ∞ ideal conductor, missing solute electronic polarization by real solvents; D-COSMO-RS embeds the σ-potential (including H-bond response) directly into the SCF Fock matrix (Klamt, 2011, p. 707).',
  },

  // ==================== MLIP (1-9) ====================
  'mlip-1': {
    question:
      'What is a major advantage of Machine Learning Interatomic Potentials (MLIPs) over conventional classical force fields?',
    options: [
      'They require zero DFT training data',
      'Because they are not restricted to fixed harmonic bond topologies, they can simulate bond breaking and formation (chemical reactions) in large-scale MD at near-DFT accuracy',
      'Extrapolation error is strictly zero in every unseen environment',
      'They bypass the laws of quantum mechanics',
    ],
    explanation:
      'By flexibly learning the DFT potential energy surface, MLIPs capture bond dissociation and reaction barriers impossible for fixed-topology classical force fields (Batatia et al., 2022).',
  },
  'mlip-2': {
    question:
      'What is the main reason MLIPs are trained on atomic forces F = −∇E alongside total energies E (Force Training)?',
    options: [
      'Each DFT snapshot gives only 1 total energy but 3N force gradient components, boosting data efficiency dramatically',
      'Graphs cannot be plotted from energy alone',
      'Forces have smaller numerical magnitudes',
      'Using forces removes the need for periodic boundary conditions',
    ],
    explanation:
      'As shown by comparing "E only" vs. "E + Force" in the lab, constraining tangent slopes (forces) at each training configuration accurately reconstructs the PES from far fewer DFT calculations (Brunken et al., 2025).',
  },
  'mlip-3': {
    question:
      'What is the physical significance of adopting E(3)-equivariant neural network layers in modern MLIPs like MACE and NequIP?',
    options: [
      'They bake exact 3D symmetry directly into the architecture so energies remain invariant under translations/rotations while force vectors rotate identically with the molecule',
      'They restrict calculations to 2D planes',
      'They treat all chemical elements as identical',
      'They eliminate all extrapolation regimes completely',
    ],
    explanation:
      'Enforcing translation, rotation, and inversion symmetry natively in every layer yields superior data efficiency and physical consistency without rotational data augmentation (Batzner et al., 2022; Batatia et al., 2022).',
  },
  'mlip-4': {
    question:
      'What critical pitfall in MLIP evaluation was highlighted by Fu et al. (2023, "Forces are not Enough")?',
    options: [
      'Even with very low static test force RMSE, long MD runs can stumble into unphysical "energy holes" in extrapolation regions and collapse or diverge',
      'Training on forces makes energy impossible to compute',
      'Ten DFT points guarantee stability at any temperature',
      'MLIPs cannot be applied to periodic crystals',
    ],
    explanation:
      'Low static test force error does not guarantee dynamic stability. Always verify NVE conservation, RDFs, diffusion, and trajectory stability in live MD, patching weak configurations via active learning (Fu et al., 2023).',
  },
  'mlip-5': {
    question:
      'Which physical phenomenon is missed by purely local 2nd-generation MLIPs (cutoff r_c) and addressed by 4th-generation models (e.g., 4G-HDNNP with QEq)?',
    options: [
      'Nearest-neighbor covalent bond stretching',
      'Long-range electrostatics beyond r_c and non-local charge transfer across distant groups (e.g., redox and charged interfaces)',
      'Rigid-body translation of a molecule',
      'Short-range repulsion in monatomic argon gas',
    ],
    explanation:
      'Local cutoffs are blind to changes beyond r_c and global charge redistribution. Fourth-generation MLIPs (Ko et al., 2021) predict local electronegativities and solve global Charge Equilibration (QEq) to capture non-local charge transfer.',
  },
  'mlip-6': {
    question:
      'What is the main practical strength of universal foundation MLIPs (uMLIPs like MACE-MP-0 and CHGNet) for research projects?',
    options: [
      'Pretrained across the periodic table, they allow immediate zero-shot relaxations and exploratory MD, and reach high system-specific accuracy with only small-dataset DFT fine-tuning',
      'Because they are pretrained, differences between DFT functionals (PBE vs. hybrids) no longer matter',
      'Their compute time is always 0 seconds',
      'They have strictly zero error for any unseen high-energy collision',
    ],
    explanation:
      'Foundation uMLIPs drastically reduce upfront DFT dataset creation. Because they inherit systematic traits of their pretraining DFT (e.g., PBE+U missing dispersion), fine-tuning and D3 corrections remain key for quantitative precision (Batatia et al., 2024).',
  },
  'mlip-7': {
    question:
      'Which best summarizes the data-consistency, activation-function, and preprocessing rules warned by Behler (2016) and Unke et al. (2021) for building MLIPs?',
    options: [
      'Use a single consistent level of electronic structure theory, choose smooth activations rather than ReLU so forces F = −∇E stay continuously differentiable, and never add constant offsets to force labels',
      'Mix multiple DFT functionals and experimental data together and always use ReLU',
      'Randomly shuffle MD time-series frames into train/test splits to minimize data leakage',
      'Train 300 K MD potentials solely on structures below 100 K',
    ],
    explanation:
      'Mixing theory levels adds contradictory noise, ReLU\'s kink at x = 0 creates force discontinuities, and shifting force labels destroys conservative energy–force consistency (Behler, 2016; Unke et al., 2021, Secs. 2.3.4 & 3.3–3.4).',
  },
  'mlip-8': {
    question:
      'What was the signature breakthrough demonstrated by Batzner et al. (2022) for E(3)-equivariant NequIP compared to invariant (l = 0) and earlier MLIPs?',
    options: [
      'Equivariant tensor features (l ≥ 1) roughly doubled the log-log learning-curve power-law slope, outperforming DeepMD on 4 phases of water/ice using 1/1,000 as much data (only 133 structures)',
      'Setting the cutoff radius to 0 Å to ignore all interactions',
      'Requiring 1,000,000× more training data before seeing improvement',
      'Training only on energy without being able to use forces',
    ],
    explanation:
      'Batzner et al. (Nat. Commun. 13, 2453, 2022, Fig. 5 & Table 3) showed the learning-curve slope steepened from −0.106 (l = 0) to −0.24 to −0.258 (l = 1–3), beating DeepMD (133,500 frames) with just 133 structures.',
  },
  'mlip-9': {
    question:
      'According to Unke et al. (2021, Sec. 5), what fundamental reason causes modern local MLIPs to fail on end-group dihedral rotation in cumulenes (C_{2+n}H₄)?',
    options: [
      'Long-range non-local π-conjugation along the carbon chain and a non-smooth cusp at electronic state switching violate both the local-cutoff and smoothness assumptions of MLIPs',
      'Cumulenes contain only four hydrogen atoms',
      'Neural networks have too many layers',
      'Computers cannot evaluate the cosine function',
    ],
    explanation:
      'Unke et al. (Chem. Rev. 121, 10142, 2021, Fig. 20) showed that as chain length n grows, terminal hydrogens separate beyond r_cut while the sharp barrier cusp is oversmoothed, defeating both local NNPs and inverse-distance models.',
  },

  // ==================== FEM / MICROWAVE / CFD (fem-1,2, 4-14) ====================
  'fem-1': {
    question:
      'Why do nonpolar solvents like n-hexane barely heat under 2.45 GHz microwaves compared to water or ethanol?',
    options: [
      'Because hexane has a higher boiling point',
      'Because they lack permanent dipoles and have an extremely small dielectric loss (tan δ, ε\'\'), converting negligible electric-field energy into heat',
      'Because hexane reflects 100% of microwaves like metal',
      'Because a finite-element mesh cannot be built for hexane',
    ],
    explanation:
      'Volumetric dielectric heating is Q = ½ ω ε₀ ε\'\' |E|²; nonpolar solvents with near-zero ε\'\' = ε\' tan δ are virtually transparent to microwaves.',
  },
  'fem-2': {
    question:
      'In a microwave chemical reactor, what multiphysics effect generally occurs when switching from static batch heating to continuous laminar CFD flow (v > 0)?',
    options: [
      'Convection carries heat away from standing-wave hotspots downstream, mitigating local overheating and temperature non-uniformity (ΔT)',
      'Microwave frequency automatically drops to 0 Hz',
      'Fluid viscosity drops to zero',
      'Penetration depth becomes 0 cm',
    ],
    explanation:
      'In static batches, heat accumulates at high-|E| standing-wave antinodes creating severe hotspots; coupling CFD flow convects heat away and homogenizes temperature.',
  },
  'fem-4': {
    question:
      'In 2D parallel-plate laminar CFD flow (Hagen-Poiseuille), if channel height H is halved (1/2) while keeping mean velocity U constant, how does pressure drop ΔP change?',
    options: ['1/2×', '2×', '4× (ΔP ∝ H⁻²)', 'Unchanged'],
    explanation:
      'Because 2D parallel-plate laminar pressure drop scales as ΔP = 12μLU / H², halving H amplifies wall shear and quadruples ΔP.',
  },
  'fem-5': {
    question:
      'What happens when microwaves below the cutoff frequency f_c = c/(2a) enter a rectangular waveguide of width a (TE₁₀ fundamental mode)?',
    options: [
      'The wave travels at twice the speed of light',
      'The wave cannot propagate, decays exponentially as an evanescent wave from the entrance, and is nearly totally reflected',
      'Dielectric loss tan δ automatically becomes infinite',
      'Turbulent RANS flow is generated',
    ],
    explanation:
      'For f < f_c, the propagation constant γ is purely real (attenuation only), producing evanescent decay and reflection—the physical principle behind microwave-oven door metal meshes blocking 2.45 GHz.',
  },
  'fem-6': {
    question:
      'When sizing the FEM mesh inside water (ε\' ≈ 78) for 2.45 GHz electromagnetic simulation, what physical effect demands special care?',
    options: [
      'Wavelength inside water shrinks by ~1/√ε\' (about 1/9, to ~1.4 cm), requiring fine elements ≤ λ_m/8 to resolve the wave accurately',
      'Electromagnetic wavelength becomes infinite in water so 1 element suffices',
      'Water is a perfect conductor so no interior mesh should exist',
      'Refining the mesh does not increase degrees of freedom (DOF)',
    ],
    explanation:
      'Dielectric wavelength shortens to λ_m ≈ λ₀ / √ε\'. Using an air-sized coarse mesh inside water destroys standing-wave and heating predictions; refine to λ_m/6–λ_m/10 per material.',
  },
  'fem-7': {
    question:
      'How should direct solvers (MUMPS / PARDISO) and iterative solvers (GMRES + AMG preconditioning) be chosen for large 3D FEM linear systems Ku = f?',
    options: [
      'Direct solvers are highly robust but suffer rapid memory blowup in large 3D problems, so multi-million-DOF systems switch to memory-efficient iterative solvers with strong preconditioners',
      'Iterative solvers always finish in 1 step using 100× more RAM',
      'Direct solvers cannot solve linear equations',
      'Preconditioning reduces solution accuracy to zero',
    ],
    explanation:
      'Sparse LU fill-in drives direct-solver memory as O(DOF^1.5–2) in 3D, whereas O(DOF) iterative Krylov methods (GMRES/CG) paired with AMG/GMG preconditioners scale to millions of DOFs.',
  },
  'fem-8': {
    question:
      'In the foundational direct-stiffness FEM paper (Turner, Clough, Martin, & Topp, 1956), what is the property of the global stiffness matrix [K] before applying supports, and what did their box-beam study prove?',
    options: [
      'Before supports, [K] is singular (non-invertible) due to rigid-body motions and is regularized by deleting supported rows/columns; it captured the 25% shear-lag deflection increase missed by elementary beam theory within ~2%',
      '[K] is always the identity matrix even without supports and reproduces elementary beam theory identically',
      'Triangle stiffness matrices are always nonsymmetric in Cartesian coordinates',
      'Adding more nodes decreases solution accuracy',
    ],
    explanation:
      'Turner et al. (J. Aeronaut. Sci. 23, 805–823, 1956) established rigid-body constraint regularization (Secs. VI–VII), Schur-complement static condensation (Eq. 26), and ~2% accuracy on box-beam shear lag (Sec. XI).',
  },
  'fem-9': {
    question:
      'Why does k-refinement in Isogeometric Analysis (IGA with NURBS; Hughes, Cottrell, & Bazilevs, 2005) outperform classical p-refinement?',
    options: [
      'Order elevation before knot insertion (exploiting non-commutativity) preserves exact CAD geometry while achieving higher C^{p+r-1} continuity and variation-diminishing properties with far fewer basis functions (n+r vs. (r+1)n−rp)',
      'It manually re-facets the geometry back in CAD software at every refinement step',
      'Higher orders increase Gibbs oscillations just like Lagrange polynomials',
      'All entries of its mass matrix become negative',
    ],
    explanation:
      'Hughes et al. (CMAME 194, 4135–4195, 2005, Sec. 2.6 & Table 1) showed k-refinement avoids DOF blowup, ensures high continuity and nonnegative mass matrices, and removes the 45% SUPG overshoot in advection-diffusion.',
  },
  'fem-10': {
    question:
      'In Keyes et al.\'s (2013) multiphysics review, how are "Strong/Weak" and "Tight/Loose" distinguished, and what numerical trap lurks in loose operator splitting?',
    options: [
      'Strong/Weak describes physical coupling strength while Tight/Loose describes numerical solver coupling; under incompressible FSI added-mass instability, loose coupling can be unconditionally unstable even as Δt → 0',
      'Strong and Tight are synonyms, and shrinking Δt always stabilizes any loose splitting',
      'In one-way coupling, refining only downstream Component 2 always drives true error to zero',
      'Atomistic–continuum coupling never generates artificial ghost forces at the interface',
    ],
    explanation:
      'Keyes et al. (IJHPCA 27(1), 4–83, 2013, Secs. 2 & 3.4) separated physical from numerical coupling and detailed traps like FSI added-mass instability and one-way mesh error masking (Fig. 23: estimated 0.0001 vs. true 0.2244).',
  },
  'fem-11': {
    question:
      'How do Jacobian-Free Newton-Krylov (JFNK) methods relate to exascale arithmetic intensity in Keyes et al. (2013)?',
    options: [
      'JFNK performs tightly coupled Newton updates via finite-difference Jacobian-vector products [F(u+σv)−F(u)]/σ without explicitly forming J, reusing single-physics solvers in Schur-complement preconditioners while boosting arithmetic intensity',
      'JFNK stores J as a dense matrix in RAM, lowering arithmetic intensity below operator splitting',
      'On exascale systems, data movement energy is zero and only flops matter',
      'Schur complements S = A₂₂ − A₂₁ A₁₁⁻¹ A₁₂ cannot be applied to coupled problems',
    ],
    explanation:
      'Keyes et al. (2013, Eqs. 9–10 & Sec. 5.1) showed JFNK avoids explicit Jacobian assembly, achieves tight nonlinear convergence, and overcomes data-movement bottlenecks of loose operator splitting.',
  },
  'fem-12': {
    question:
      'What strength and practical caveat of COMSOL Multiphysics are highlighted by Dickinson et al. (2014) and Li et al. (2009)?',
    options: [
      'Predefined physics interfaces and general coefficient/weak-form PDEs couple transparently while exposing governing equations, yet flux singularities (like microdisk electrode edges) still demand local mesh refinement and mesh-convergence verification',
      'COMSOL only solves predefined modules and forbids custom user PDEs',
      'Smooth colorful contours from the GUI guarantee accuracy without mesh convergence checks',
      'At microdisk electrode singularities, coarser meshes match analytic solutions better',
    ],
    explanation:
      'Li et al. (Ground Water 47, 480, 2009) highlighted custom-PDE flexibility (1.7×10⁻⁷ m RMS) and pedagogical transparency, while Dickinson et al. (Electrochem. Commun. 40, 71, 2014) stressed singularity refinement (r_e/100, AMR <0.1%) against black-box misuse.',
  },
  'fem-13': {
    question:
      'At the same total element count N in advection-dominated boundary layers or electrode singularities, what changes when replacing a uniform coarse mesh with a locally refined boundary/singularity mesh?',
    options: [
      'Sawtooth numerical oscillations (wiggles) and underestimation of peak stress/wall shear vanish, shrinking error by over an order of magnitude at the same DOF',
      'Total DOF rises 100× and the solver always diverges',
      'Results remain completely identical to the uniform mesh',
      'Linear elements (P1) always converge faster than quadratic elements (P2)',
    ],
    explanation:
      'As shown in the Mesh Comparison Lab, concentrating elements into steep boundary layers keeps cell Peclet numbers Pe_h ≤ 1, eliminating wiggles and sharply reducing gradient errors at identical DOF.',
  },
  'fem-14': {
    question:
      'For a smooth solution, when FEM mesh size h is halved (1/2), how do L₂ error and gradient (stress/flux) error decrease for linear (P1) vs. quadratic (P2) elements?',
    options: [
      'P1 drops as O(h²) (1/4) in L₂ and O(h) (1/2) in gradient, whereas P2 drops much faster as O(h³) (1/8) in L₂ and O(h²) (1/4) in gradient',
      'Both P1 and P2 errors remain constant regardless of h',
      'P2 always has a lower convergence order than P1',
      'Skewing elements improves Jacobians and drives error to zero',
    ],
    explanation:
      'Order-p elements converge at O(h^{p+1}) in L₂ and O(h^p) in gradients for smooth solutions, giving quadratic (P2) elements a decisive edge for stresses, heat fluxes, and microwave phase.',
  },

  // ==================== SURROGATE MODELS (1-12) ====================
  'surr-1': {
    question:
      'What is the defining feature of Physics-Informed Neural Networks (PINNs) compared to purely data-driven neural networks?',
    options: [
      'They generate meshes with over 100 million elements',
      'In addition to data mismatch, they evaluate governing PDE residuals (e.g., Navier-Stokes, Maxwell) and boundary conditions via automatic differentiation and include them in the loss function',
      'They handle only linear equations',
      'They cannot use molecular simulation outputs',
    ],
    explanation:
      'Adding PDE residual loss L_PDE enforces physical consistency, enabling accurate sparse-data prediction and inverse parameter identification (Raissi et al., 2017; Lu et al., 2021).',
  },
  'surr-2': {
    question:
      'What key advantage distinguishes Fourier Neural Operators (FNO) from conventional MLP or CNN surrogates?',
    options: [
      'They learn function-to-function operators mapping input boundary/property fields to full 2D/3D solution fields in milliseconds independently of grid resolution',
      'They can only output a single scalar number',
      'They operate purely on random numbers with no FEM/CFD training data',
      'They run 100× slower than FEM',
    ],
    explanation:
      'Spectral convolutions in Fourier space yield discretization-invariant operator mappings capable of predicting full Navier-Stokes fields thousands of times faster than CFD (Li et al., 2020).',
  },
  'surr-3': {
    question:
      'When using a surrogate model trained on expensive FEM runs for inverse optimization of operating conditions, what final verification step is essential?',
    options: [
      'Re-run the original high-fidelity FEM (or an experiment) once at the surrogate-proposed optimal candidate to verify its accuracy',
      'Adopt an extrapolated design 10× outside the training range without verification',
      'Train the surrogate on a single repeated condition',
      'Ignore temperature uniformity completely',
    ],
    explanation:
      'Because surrogates retain approximation and extrapolation error, always validate the optimal candidate with the high-fidelity solver and append it if needed (active surrogate optimization).',
  },
  'surr-4': {
    question:
      'In Sacks, Welch, Mitchell, & Wynn\'s (1989) DACE framework, why do deterministic computer experiments differ from physical experiments, making Kriging (GP) far superior to quadratic response surfaces?',
    options: [
      'Replicate random error is zero and error is purely systematic bias, making space-filling designs and exact-interpolating Kriging ideal (6D circuit, 32 pts: RMSE 0.122 vs. 0.674 for quadratic RSM)',
      'Deterministic simulators carry random noise on every run, so repeating the exact same input 100 times is optimal',
      'Quadratic response surfaces only work in 1D',
      'Kriging is a coarse straight-line fit that never passes through training points',
    ],
    explanation:
      'Sacks et al. (Stat. Sci. 4(4), 409–423, 1989, Secs. 1 & 6) showed deterministic codes need no replication/blocking and proved quadratic RSM achieved only 18–27% of Kriging\'s efficiency on a 6D circuit benchmark.',
  },
  'surr-5': {
    question:
      'What landmark results were demonstrated in Raissi, Perdikaris, & Karniadakis\'s (2019) PINNs paper for 2D Navier-Stokes cylinder wake (Re = 100) and discrete-time implicit Runge-Kutta PINNs?',
    options: [
      'Using only 1% velocity data and a streamfunction ψ (∇·u ≡ 0), PINNs reconstructed the entire pressure field with zero pressure data, while q = 100–500 stage implicit RK PINNs achieved O(Δt^{2q}) accuracy over huge timesteps',
      'It required 1 million pressure sensors and was limited to explicit Euler timesteps',
      'It concluded PINNs should completely replace classical FEM for all forward problems',
      'Even 1% observation noise completely broke PDE parameter identification',
    ],
    explanation:
      'Raissi et al. (J. Comput. Phys. 378, 686–707, 2019, Secs. 4.1.1 & 5) identified λ₁, λ₂ within 0.17%/5.70% under 1% noise and recovered pressure without pressure labels, while noting PINNs complement rather than replace mature forward FEM.',
  },
  'surr-6': {
    question:
      'What are the three pathways for embedding physics into ML summarized by Karniadakis et al. (2021, Nat. Rev. Phys.), and why do standard PINNs struggle on high-frequency multiscale PDEs?',
    options: [
      'Observational, inductive, and learning biases; standard NNs suffer from "spectral bias" (F-principle), learning low frequencies first and converging extremely slowly on high frequencies',
      'Only loss-function penalties exist, and NNs always learn high frequencies first',
      'Spectral bias means datasets are formatted as JSON',
      'Multi-fidelity learning always increases error above 100%',
    ],
    explanation:
      'Karniadakis et al. (Nat. Rev. Phys. 3, 422–440, 2021, Box 2 & p. 13) systematized the three bias pathways, spectral bias (mitigated via Fourier features, XPINNs, NTK weights), and three-component error decomposition.',
  },
  'surr-7': {
    question:
      'Which statement accurately characterizes DeepONet (Lu et al., 2021) and FNO (Li et al., 2021)?',
    options: [
      'DeepONet takes the inner product of Branch and Trunk nets for continuous-coordinate operator learning, while FNO combines O(n log n) FFTs with local bypass W for non-periodic boundaries, zero-shot super-resolution (64×64×20 → 256×256×80), and 440–1,000× speedup (MCMC 18h+ → 2.5 min)',
      'Because FNO uses FFT, it cannot be applied to non-periodic problems like Darcy flow',
      'FNO cannot recover any frequency above k_max = 12, yielding >50% error on turbulent Navier-Stokes',
      'DeepONet out-of-distribution error never grows with 2-Wasserstein distance W₂ between input spaces',
    ],
    explanation:
      'Lu et al. (Nat. Mach. Intell. 3, 218, 2021) analyzed Unstacked+bias DeepONet and W₂ OOD error growth; Li et al. (ICLR 2021, Sec. 5.5 & Tables 3–4) showed local W handles non-periodic BCs, nonlinearities recover high modes, and zero-shot super-resolution accelerates MCMC from 18h to 2.5 min.',
  },
  'surr-8': {
    question:
      'In Jones, Schonlau, & Welch\'s (1998) original EGO paper, what diagnostic tested model validity on the Goldstein-Price function, and what fix dramatically improved accuracy?',
    options: [
      'Checking whether Leave-One-Out (LOO) standardized residuals stayed within [−3, +3] (and normal Q-Q plots), then log-transforming the response ln(y) brought all residuals into [−3, +3] (0.1% error in 32 total evaluations)',
      'Inspecting only training residuals and rounding all outputs to 0',
      'Replacing Kriging with 1st-order linear regression',
      'Fixing initial Latin Hypercube samples to 2 points regardless of dimension k',
    ],
    explanation:
      'Jones et al. (J. Glob. Optim. 13, 455–492, 1998, Sec. 3, Figs. 5–7 & Table I) proved the power of LOO standardized residual checks and ln(y) transforms, along with the n ≈ 10k LHS rule and 36-variable IC functional ANOVA (top 2 variables = 66.4%).',
  },
  'surr-9': {
    question:
      'What is the most important practical lesson from Kennedy & O\'Hagan\'s (2000) autoregressive Co-Kriging (z_t(x) = ρ_{t-1} z_{t-1}(x) + δ_t(x)) 10D oil-reservoir FEM benchmark?',
    options: [
      'Combining 45 coarse (36× faster) + 7 fine runs while estimating ρ̂₁ = 0.71 from data cut RMSE from 51.3 to 29.9 (matching 15 fine runs, saving 8), whereas naively fixing ρ₁ = 1 worsened RMSE to 52.4',
      'Scale factor ρ₁ should always be fixed to 1 to take simple differences',
      'Adding coarse evaluations always degrades accuracy below fine-only models',
      'Disjoint (non-nested) high- and low-fidelity designs make likelihood factorization simplest',
    ],
    explanation:
      'Kennedy & O\'Hagan (Biometrika 87, 1–13, 2000, Secs. 2 & 4) demonstrated nested designs D_t ⊆ D_{t-1} for likelihood factorization and proved estimating ρ from data is essential.',
  },
  'surr-10': {
    question:
      'In Benner, Gugercin, & Willcox\'s (2015) PMOR review, what holds regarding POD limits and interpolating local reduced bases?',
    options: [
      'Diffusion-dominated PDEs exhibit fast singular-value decay (99.9% energy in few modes) while advection-dominated PDEs decay slowly; naive linear interpolation of local bases can collapse (e.g., V₂ = −V₁ → 0), so interpolation is done on the Grassmann manifold tangent space (Log/Exp)',
      'Advection-dominated and shock PDEs always need fewer POD modes than diffusion PDEs',
      'For nonlinear PDEs, Petrov-Galerkin projection alone automatically achieves O(r) online cost without DEIM',
      'Balanced Truncation (BT) lacks any a priori error bound',
    ],
    explanation:
      'Benner et al. (SIAM Rev. 57, 483–531, 2015, Secs. 2.2, 3.2–3.3, 4.2) covered DEIM hyper-reduction, BT\'s exact H∞ bound 2∑η_i, IRKA gradient matching, Grassmann-manifold interpolation, and slow Kolmogorov n-width decay in advection.',
  },
  'surr-11': {
    question:
      'Which statement is true regarding Multi-Fidelity Monte Carlo (MFMC) control variates in Peherstorfer, Willcox, & Gunzburger (2018)?',
    options: [
      'Even if the low-fidelity model has large systematic bias, MFMC stays strictly unbiased relative to the high-fidelity model and beats single-fidelity MC whenever correlation ρ₁ and cost ratio c_lo/c_hi satisfy (√(1−ρ₁²) + √((c_lo/c_hi)ρ₁²))² < 1',
      'Even 1% low-fidelity bias makes the MFMC estimator permanently biased',
      'MFMC replaces the high-fidelity model completely with zero high-fidelity evaluations',
      'Two-stage delayed-acceptance MCMC always destroys posterior invariance',
    ],
    explanation:
      'Peherstorfer et al. (SIAM Rev. 60, 550–591, 2018, Sec. 3.2 Eqs. 3.9–3.16 & Sec. 4.2) established the Adaptation/Fusion/Filtering taxonomy and proved MFMC\'s bias-immune unbiasedness and exact speedup criterion (Eq. 3.16).',
  },
  'surr-12': {
    question:
      'Which core design choices and ablation findings enabled MeshGraphNets (Pfaff et al., 2021) to achieve 11–289× speedups over COMSOL/SU2/ArcSim and 40,000-step rollout stability?',
    options: [
      'Dual Mesh Edges (element connectivity) + dynamic World Edges (spatial proximity/contact), relative coordinates, and training Gaussian noise (γ = 0.1); removing World Edges worsened contact RMSE by +51% to +92%, and increasing history length to h = 2–5 hurt via overfitting',
      'Using absolute coordinates and removing World Edges doubled collision accuracy',
      'Increasing past history frames h > 10 always drives rollout error to zero',
      'A regular 128×128 U-Net outperformed unstructured MeshGraphNets on the 4-order-of-magnitude Airfoil mesh',
    ],
    explanation:
      'Pfaff et al. (ICLR 2021 / arXiv:2010.03409v4, Table 1, Fig. 5 & A.5.1) documented 289× Airfoil, 89× COMSOL DeformingPlate, and 35× CylinderFlow speedups and quantified the necessity of World Edges, relative encoding, training noise, and h = 0/1.',
  },

  // ==================== ML (1-2, 4-11) ====================
  'ml-1': {
    question:
      'What is the classic symptom of "overfitting" in machine learning?',
    options: [
      'Both training error and test error are very large',
      'Training error is extremely small, while unseen test error degrades sharply',
      'The model can only ever draw a straight line',
      'Training runtime drops to zero',
    ],
    explanation:
      'Overfitting memorizes random training noise. Setting polynomial degree 11 with no regularization in the ML Lab shows tiny Train RMSE alongside exploding Test RMSE.',
  },
  'ml-2': {
    question:
      'What is the main role of the L2 regularization penalty λ‖w‖₂² in Ridge regression?',
    options: [
      'Randomly deleting half of the training dataset',
      'Preventing regression weights w from growing extreme, smoothing the fitted curve and reducing overfitting (variance)',
      'Automatically raising the polynomial degree to infinity',
      'Eliminating all experimental noise completely',
    ],
    explanation:
      'Penalizing the squared weight norm curbs wild oscillations even in high-degree polynomials and improves generalization to unseen data (Pedregosa et al., 2011).',
  },
  'ml-4': {
    question:
      'How do Bagging (Random Forest) and Boosting (GBDT: LightGBM / XGBoost) differ in constructing tree ensembles?',
    options: [
      'Bagging builds independent trees in parallel and averages them, whereas Boosting grows trees sequentially so each new tree corrects the residuals (errors) of prior trees',
      'Bagging is only for neural networks; Boosting is only for linear regression',
      'Both grow a single deep decision tree',
      'Bagging always extrapolates linearly; Boosting only works for classification',
    ],
    explanation:
      'Random Forest averages independent trees to reduce variance (overfitting), while GBDT sequentially fits residuals to reduce bias and reach top tabular accuracy (Breiman, 2001; Chen & Guestrin, 2016).',
  },
  'ml-5': {
    question:
      'How does a Support Vector Machine (SVM) accurately separate nonlinear datasets like concentric circles that cannot be split by a straight line?',
    options: [
      'By discarding half the dataset randomly until a line fits',
      'By using a kernel function (kernel trick, e.g., RBF) to compute inner products in a high-dimensional feature space efficiently and construct a maximum-margin hyperplane there',
      'By stacking 1,000 decision trees',
      'By rounding all outputs to 0 or 100',
    ],
    explanation:
      'As shown in ML Lab ①, RBF-kernel SVM builds smooth nonlinear maximum-margin boundaries using K(x, x\') without explicitly mapping coordinates into high-dimensional space.',
  },
  'ml-6': {
    question:
      'What is the mathematical reason nonlinear activation functions (like ReLU or tanh) are indispensable between layers of a Multi-Layer Perceptron (MLP)?',
    options: [
      'Gradients cannot be computed without them',
      'Stacking purely linear transformations collapses into a single linear map (W_L … W_1 x), incapable of representing nonlinear boundaries or property surfaces',
      'To force all weights to zero automatically',
      'To slow down computation by 100×',
    ],
    explanation:
      'A composition of linear matrix multiplications is still one linear map; nonlinear activations (ReLU, SiLU, tanh) are essential to unlock multilayer expressivity (Fan et al., 2019).',
  },
  'ml-7': {
    question:
      'In the original Transformer paper (Vaswani et al., 2017), why is the dot product QKᵀ divided by √d_k in Scaled Dot-Product Attention, and what path-length advantage does it have over RNNs?',
    options: [
      'It normalizes the variance d_k of QKᵀ back to 1 to prevent softmax saturation and vanishing gradients, while cutting maximum path length between any two positions from O(n) in RNNs to O(1)',
      'It intentionally slows training, and its maximum path length stays O(n)',
      'It ensures all input features stay positive',
      'It sets the number of decision trees to √d_k',
    ],
    explanation:
      'Vaswani et al. (NeurIPS 2017, Eq. 1, Footnote 4, Table 1) scaled by 1/√d_k because independent unit-variance vectors of dimension d_k have dot-product variance d_k, enabling parallel long-range modeling with O(1) sequential operations and O(1) path length.',
  },
  'ml-8': {
    question:
      'In LeCun, Bengio, & Hinton\'s (2015, Nature) deep learning review, what characterizes high-dimensional NN loss landscapes and how do LSTMs overcome RNN limitations?',
    options: [
      'High-dimensional landscapes are dominated by saddle points rather than poor local minima, and LSTMs use a weight-1 self-connected memory cell with gates to prevent vanishing/exploding gradients over long sequences',
      'Poor local minima proliferate in high dimensions so SGD never converges, and LSTMs erase all past inputs every step',
      'CNNs never share weights and use only fully connected layers',
      'Distributed representations require exponentially more parameters than N-grams',
    ],
    explanation:
      'LeCun, Bengio, & Hinton (Nature 521, 436–444, 2015) explained that most local minima in large nets share similar low loss while saddle points dominate, and that LSTM\'s unit-weight cell + forget gate preserves long-term gradients.',
  },
  'ml-9': {
    question:
      'Which example from Jordan & Mitchell (2015, Science) best illustrates their warning about the difference between predictive correlation and causal inference?',
    options: [
      'High white-blood-cell counts strongly predict infection, yet infection causes high white blood cells—so lowering white blood cells with drugs does not cure the infection',
      'Whenever R² > 0.99, inputs must directly cause the output',
      'Unsupervised learning automatically proves causality from any observational dataset',
      'Compute time always scales as the cube of dataset size',
    ],
    explanation:
      'Jordan & Mitchell (Science 349, 255–260, 2015) used white blood cells and infection to show that strong correlation does not imply interventional causal effect, alongside statistical-computational tradeoffs and differential privacy.',
  },
  'ml-10': {
    question:
      'Which statement accurately reflects Breiman\'s (2001) Random Forest generalization bound (Theorem 2.3) and 5% label-noise robustness (Table 4)?',
    options: [
      'The generalization bound PE* ≤ ρ̄(1 − s²)/s² improves with lower tree correlation ρ̄ and higher strength s, adding trees never overfits by the strong law of large numbers, and under 5% noise Forest-RI degrades by only a few percent vs. +43–49% for Adaboost',
      'Adding more trees always worsens overfitting, and 5% noise hurts Forest-RI 10× worse than Adaboost',
      'Setting feature subsample size F equal to all M variables reduces tree correlation ρ̄ to zero',
      'Random Forests fail completely on 1,000 weak-feature problems where single-tree error is 60–80%',
    ],
    explanation:
      'Breiman (Mach. Learn. 45, 5–32, 2001) proved Theorem 1.2 (a.s. convergence), Theorem 2.3 (ρ̄/s²), Table 4 (5% noise Breast Cancer: Adaboost +43.2% vs. Forest-RI +1.8%), and Sec. 9 (2.8% error on 1,000 weak features).',
  },
  'ml-11': {
    question:
      'Which statement is accurate regarding Out-of-Bag (OOB) estimation, variable importance, and Regression Random Forests (Theorem 11.2) in Breiman (2001)?',
    options: [
      'Each bootstrap omits ~1/3 of samples as OOB, allowing unbiased internal error and permutation-importance estimates without a separate test set; in regression PE*(forest) ≤ ρ̄·PE*(tree), so larger F is beneficial to lower single-tree error',
      'OOB excludes 99% of data per tree and is always severely inaccurate',
      'Given two identical variables x₁ and x₂, OOB permutation importance automatically zeros one out',
      'F = 1 is always theoretically optimal for regression Random Forests',
    ],
    explanation:
      'Breiman (2001, Secs. 3.1, 10, 11–12) detailed unbiased OOB estimation, noted correlated redundant features both receive high importance, and showed regression benefits from larger F because residual correlation grows slowly while PE*(tree) drops.',
  },

  // ==================== MI (1-10) ====================
  'mi-1': {
    question:
      'In Bayesian Optimization\'s Upper Confidence Bound acquisition function UCB(x) = μ(x) + κσ(x), how does increasing exploration parameter κ affect search behavior?',
    options: [
      'It focuses purely on high predicted mean μ(x) around the current local optimum (exploitation)',
      'It aggressively probes high-uncertainty σ(x) regions, helping escape local optima (exploration)',
      'It repeats the exact same experiment indefinitely',
      'It stops using Gaussian Process Regression',
    ],
    explanation:
      'Larger κ boosts scores in unmeasured high-σ(x) regions to encourage exploration; too small a κ over-exploits and gets trapped in suboptimal local peaks (Frazier, 2018).',
  },
  'mi-2': {
    question:
      'What problem occurs in Materials Informatics (MI) when a molecular dataset containing many close structural analogs is evaluated using naive random train/test splitting?',
    options: [
      'Near-identical derivatives leak across train and test sets ("data leakage"), severely overestimating generalization accuracy on truly novel molecular scaffolds',
      'R² always becomes negative',
      'Molecular descriptors can no longer be computed',
      'All SHAP values become zero',
    ],
    explanation:
      'Scaffold splits and compositional group splits (LOCO-CV) prevent analog leakage and rigorously measure extrapolation to genuinely new chemistries.',
  },
  'mi-3': {
    question:
      'For a small-data Materials Informatics problem with only 50–300 experimental measurements, what is the best realistic first-line approach?',
    options: [
      'Engineer physically meaningful descriptors (RDKit, COSMO σ-moments) and evaluate Ridge, GPR, Random Forest, or shallow GBDT with cross-validation and SHAP',
      'Train a 100-million-parameter deep neural network with zero regularization',
      'Grow an infinitely deep decision tree with no feature scaling or cross-validation',
      'Delete all but one experimental data point',
    ],
    explanation:
      'In small-data MI, physics-informed descriptors paired with small-data models (GPR, Ridge, RF, shallow GBDT) typically beat deep GNNs in both accuracy and interpretability.',
  },
  'mi-4': {
    question:
      'What is the purpose of checking the Applicability Domain (AD) when deploying an MI model to predict novel candidate materials?',
    options: [
      'To flag extrapolation candidates far outside the training distribution (high leverage, Mahalanobis distance, or GPR variance) and warn of elevated prediction error risk',
      'To make model training 10× slower',
      'To force all candidates to share one constant prediction',
      'To change the CSV character encoding',
    ],
    explanation:
      'ML models can fail silently outside their training distribution; leverage h_*, Mahalanobis distance, and GPR σ provide an essential safety net in real MI deployment.',
  },
  'mi-5': {
    question:
      'In Butler et al.\'s (2018, Nature) ML-for-materials review, why must raw lattice vectors and fractional coordinates not be fed directly to ML, and what enabled 89% inorganic synthesis prediction?',
    options: [
      'The same crystal has infinitely many equivalent unit-cell choices, rotations, translations, and atom orderings—requiring invariant descriptors (RDF, Voronoi)—and including failed lab experiments alongside successes drove high accuracy',
      'Fractional coordinates can only be integers, and deleting failed experiments improves accuracy',
      'The ICSD database contains zero measurement or entry errors',
      'All 2 million elpasolite candidates were manually synthesized in the lab',
    ],
    explanation:
      'Butler et al. (Nature 559, 547–555, 2018) emphasized invariant featurization, careful curation of ICSD data, and leveraging "dark" failed reactions from lab notebooks (89% crystallization prediction).',
  },
  'mi-6': {
    question:
      'Which example accurately reflects transparent validation and in-silico materials discovery in the Materials Project paper (Jain et al., 2013)?',
    options: [
      'Openly reporting semilocal DFT band-gap underestimation (e.g., Si 0.6143 eV vs. ~1.1 eV experimental) while using E_hull screening to predict a stable Na-carbonophosphate cathode, synthesized hydrothermally and ion-exchanged Na → Li',
      'Claiming semilocal DFT matches Si\'s experimental band gap within 0.001 eV',
      'Restricting all results to paid subscribers with no API or pymatgen library',
      'Manually fixing every VASP error without FireWorks or custodian',
    ],
    explanation:
      'Jain et al. (APL Mater. 1, 011002, 2013) detailed autonomous FireWorks/custodian workflows over 33,000+ crystals, candid Si gap error disclosure (Fig. 3), and experimental verification of a predicted carbonophosphate cathode.',
  },
  'mi-7': {
    question:
      'What performance and data-leakage warning were reported in Gilmer et al.\'s (2017) MPNN paper on QM9 (130,462 molecules, 13 targets)?',
    options: [
      'Edge Network + Set2Set (with explicit hydrogens) ran ~300,000× faster than DFT and beat chemical accuracy on 11/13 targets (mean ratio 0.68; ensemble 0.52), while warning that including DFT Mulliken partial charges as input features causes severe data leakage',
      'ECFP4 fingerprints beat 3D-distance MPNN on all 13 targets',
      'Multi-task joint training across all 13 targets always beat single-target training by 40%',
      '2D graphs failed to reach chemical accuracy on even a single target',
    ],
    explanation:
      'Gilmer et al. (ICML 2017 / arXiv:1704.01212v2, Secs. 6–7 & p. 7) reported 11/13 chemical accuracy for enn-s2s, 5/13 for 2D-only, up to 40% degradation from multi-tasking, and the DFT partial-charge leakage warning.',
  },
  'mi-8': {
    question:
      'What mechanism slashed formation-energy MAE from 0.136 to 0.039 eV/atom in Xie & Grossman\'s (2018) CGCNN, and what did its perovskite ABX₃ screening achieve?',
    options: [
      'Representing periodic boundaries as undirected multigraphs with sigmoid-gated residual convolutions (Eq. 5) learned bond strengths, and linear-pooling site decompositions accelerated Group 13–15 A × Group 4–6 B screening ~7×',
      'Cutting crystals into isolated molecules without PBC and using ungated mean pooling',
      'CGCNN cannot classify metals vs. semiconductors (ROC-AUC 0.95)',
      'It concluded metastable phases cannot be synthesized so only E_hull = 0 should be searched',
    ],
    explanation:
      'Xie & Grossman (PRL 120, 145301, 2018, Eq. 5, Table I & Fig. 3) achieved a 3.5× error reduction via gated convolutions and 7× perovskite screening efficiency using a 0.2 eV/atom metastability cutoff (capturing real PbMoO₃ at 0.18 eV/atom).',
  },
  'mi-9': {
    question:
      'Which quantitative findings on extrapolation (LOCO-CV), SISSO tolerance factor τ, and metastability E_hull were established in Schmidt et al.\'s (2019) solid-state MI review?',
    options: [
      'Use LOCO-CV rather than LOO-CV to measure cross-family extrapolation (conventional superconductors fail to extrapolate to cuprates); SISSO\'s τ lifted perovskite accuracy from 74% to >90%; and capturing 95% of real ICSD perovskites requires an E_hull cutoff of 150 meV/atom',
      'LOO-CV most rigorously guarantees extrapolation to unseen superconductor families',
      'The Coulomb matrix is strictly unique for all distorted molecules',
      'Bayesian optimization always scales faster than MCTS (MDTS) above 22 atoms',
    ],
    explanation:
      'Schmidt et al. (npj Comput. Mater. 5, 83, 2019, Eq. 42, Figs. 13 & 17) covered LOCO-CV, distorted-acetylene Coulomb-matrix non-uniqueness, SISSO τ, MDTS scaling, and the 150 meV/atom metastability window.',
  },
  'mi-10': {
    question:
      'What are the "stopping-criterion trap" and "model-accuracy paradox" reported in Lookman et al.\'s (2019) active-learning review?',
    options: [
      'max E[I] oscillates non-monotonically even after finding the optimum so stopping on one drop is risky, and in apatite discovery a higher-CV-error ionic-radius model (MAE 0.54 eV) beat an electronegativity model (MAE 0.19 eV) in fewer iterations (9 vs. 17)',
      'max E[I] strictly decreases every iteration, so stopping on the first dip is always optimal',
      'The lowest-CV-MAE predictive model always finds the optimum in the fewest active-learning steps',
      'In BaTiO₃ experiments, pure exploitation (max μ) beat EI across all 5 iterations',
    ],
    explanation:
      'Lookman et al. (npj Comput. Mater. 5, 21, 2019, Figs. 6–8, 11–12) demonstrated EI winning BaTiO₃ (p < 0.001), noisy KG and loss-minimizing MOCU, non-monotonic max E[I], and the "predictive accuracy ≠ search efficiency" paradox.',
  },

  // ==================== CG-MD / DPD (1-8) ====================
  'cgmd-1': {
    question:
      'Why can Coarse-Grained MD (such as the Martini force field) simulate timescales hundreds to thousands of times longer than all-atom MD?',
    options: [
      'Because it abandons Newton\'s equations and moves particles purely randomly',
      'Because grouping multiple atoms into one bead cuts particle counts and eliminates fast hydrogen vibrations, allowing timesteps Δt up to 20–40 fs',
      'Because temperature is fixed at absolute zero (0 K)',
      'Because all interatomic forces are set to zero',
    ],
    explanation:
      'Martini maps 2–4 heavy atoms (or 4 water molecules) per bead, reducing particle count ~10× while smoothing potentials so Δt expands 15–20× (Souza et al., 2021).',
  },
  'cgmd-2': {
    question:
      'In Dissipative Particle Dynamics (DPD), how do surfactant molecules behave when the water–hydrophobic repulsion parameter a_WT is increased (higher Flory-Huggins χ)?',
    options: [
      'They dissolve completely uniformly into separate monomers',
      'Hydrophobic tails cluster into a core shielded by hydrophilic heads, spontaneously self-assembling into micelles or bilayers',
      'All chemical bonds snap into a monatomic gas',
      'Computational speed drops by 1/100',
    ],
    explanation:
      'Via the Groot-Warren relation a_ij ≈ a_ii + 3.27 χ_ij, larger a_WT strengthens water–tail immiscibility, driving self-assembly into micelles or lamellae to minimize interfacial free energy.',
  },
  'cgmd-3': {
    question:
      'What is the essential benefit of defining DPD dissipative and random forces as symmetric pairwise forces (F_ij = −F_ji) obeying σ² = 2γ k_B T (fluctuation-dissipation theorem)?',
    options: [
      'Because local linear momentum is strictly conserved, DPD samples the canonical NVT ensemble while faithfully reproducing Navier-Stokes hydrodynamic correlations',
      'It solves electronic wavefunctions exactly',
      'It forces potential energy to negative infinity',
      'It eliminates periodic boundary conditions',
    ],
    explanation:
      'Unlike standard Langevin thermostats that damp each particle independently and break momentum conservation, DPD\'s action–reaction pairwise thermostat preserves hydrodynamics and shear flow (Español & Warren, 2017).',
  },
  'cgmd-4': {
    question:
      'In Groot & Warren\'s (1997) quantitative DPD formulation, what like-bead repulsion a_ii matches water\'s compressibility at ρ = 3, and what two fundamental limitations did the authors highlight?',
    options: [
      'a_ii = 25 k_B T (χ = 0.286 Δa). Limitations: (1) soft pure repulsion cannot represent vapor-liquid coexistence (free surfaces), and (2) the Schmidt number Sc = ν/D ≈ 1.00 is 3 orders of magnitude smaller than real water (~10³)',
      'a_ii = 0 k_B T. Standard DPD has no limitations and reproduces both vapor-liquid surface tension and exact Sc = 10³ simultaneously',
      'a_ii = 250 k_B T. Standard Euler integration permits 50× larger timesteps than Modified Velocity-Verlet',
      'a_ii = 1 k_B T. Random noise must be strictly Gaussian or temperature cannot be controlled',
    ],
    explanation:
      'Groot & Warren (J. Chem. Phys. 107, 4423, 1997) derived a_ii = 25 k_B T and χ = 0.286 Δa (0.306 Δa for polymers) from p = ρk_B T + 0.101 aρ², 50× larger Δt via Modified VV (λ = 0.5), and explicitly noted no vapor-liquid coexistence (Sec. V) and Sc = 1.00 ± 0.03 vs. 10³ (Eq. 37).',
  },
  'cgmd-5': {
    question:
      'In Marrink et al.\'s (2007) Martini 2.0 force field, what notorious artifact affected standard P4 water beads near room temperature (280–300 K), and how was it mitigated?',
    options: [
      'P4 water artificially froze (crystallized) near lipid membranes or surfaces around 280–300 K, so 10 mol% larger antifreeze BP4 beads (σ = 0.57 nm) were mixed in to depress freezing below 250 K',
      'P4 water boiled instantly at 280 K, requiring pressure to be locked at 1,000 atm',
      'P4 water diffused 100× too slowly, requiring time to be divided by 100',
      'P4 water surface tension was 3× too high (220 mN/m), requiring 50% salt',
    ],
    explanation:
      'Marrink et al. (J. Phys. Chem. B 111, 7812, 2007, Sec. 2.5) reported artificial room-temperature freezing of uniform LJ P4 spheres and disrupted crystal packing by adding 10 mol% larger BP4 beads (σ_BP4-P4 = 0.57 nm).',
  },
  'cgmd-6': {
    question:
      'Which pairing correctly summarizes the major issues solved by Martini 3 (Souza et al., 2021) vs. the intrinsic coarse-graining limitations still noted on p. 386 of the paper?',
    options: [
      'Solved: dedicated W water eliminated room-temperature freezing (no BP4 needed) and resolved excessive protein stickiness / Remaining limits: missing tetrahedral structure in 4-to-1 water and reversed temperature dependence of the hydrophobic effect due to enthalpy-entropy compensation',
      'Solved: directly solves quantum wavefunctions / Remaining limits: water can no longer be simulated',
      'Solved: S/T beads completely matched all-atom hydrophobic temperature dependence / Remaining limits: freezing worsened',
      'Solved: reduced Δt to 1 fs / Remaining limits: transfer-ΔG errors exceeded 50 kJ/mol across 260 compounds',
    ],
    explanation:
      'Souza et al. (Nat. Methods 18, 382–388, 2021) solved freezing and protein stickiness with R/S/T beads and W water (transfer-ΔG MAE = 2 kJ/mol), while candidly documenting on p. 386 the missing tetrahedral water structure and reversed hydrophobic temperature trend.',
  },
  'cgmd-7': {
    question:
      'What key finding and three candid caveats were reported by Izvekov & Voth (2005) when applying bottom-up MS-CG (force matching) to DMPC lipid bilayers + TIP3P water?',
    options: [
      'Geometric-center (GC) mapping beat center-of-mass (CM) for mass-asymmetric TIP3P water, achieving ~50× speedup at 2 fs, while flagging (1) NPT water density representability breakdown (requiring NVT), (2) membrane dissolution under short cutoffs, and (3) need for GLE friction/random forces for true dynamics',
      'MS-CG matched NPT water density automatically and reproduced exact all-atom diffusion and viscosity via plain MD on the PMF',
      'MS-CG required nonlinear deep learning and could not be solved by linear least-squares QR decomposition',
      'Center-of-mass (CM) heavily biased toward oxygen always beat geometric-center (GC) mapping for TIP3P water',
    ],
    explanation:
      'Izvekov & Voth (J. Phys. Chem. B 109, 2469–2473, 2005) demonstrated linear-spline QR force matching, GC superiority for TIP3P, accurate DMPC hydration (15.6 vs. 15.9), ~50× speedup, and the three caveats of NPT density, cutoff length, and GLE dynamics.',
  },
  'cgmd-8': {
    question:
      'Which statement best captures Noid\'s (2013) unified statistical mechanics of coarse-graining and the nature of Representability and Transferability?',
    options: [
      'The exact many-body PMF W(R) is a state-dependent free-energy surface; Newton updates for relative-entropy minimization (S_rel) match IMC while MS-CG maps onto g-YBG; eliminating degrees of freedom inherently limits entropy/virial-pressure representability and transferability across temperatures or interfaces',
      'Direct Boltzmann Inversion (DBI: −k_B T ln g(r)) is exact even for strongly coupled dense many-body liquids',
      'Matching the 2-body g(r) uniquely guarantees exact reproduction of all 3-body and folded structures',
      'Finer CG resolution unconditionally and monotonically improves both accuracy and transferability',
    ],
    explanation:
      'Noid (J. Chem. Phys. 139, 090901, 2013, Secs. VII & IX) unified CG methods around W(R), explained why DBI misses g-YBG indirect correlations, proved S_rel ⇔ IMC and MS-CG ⇔ g-YBG links, and framed the five grand challenges.',
  },

  // ==================== NEB / REACTION PATHS (1-8) ====================
  'neb-1': {
    question:
      'Why cannot standard energy minimization (geometry optimization) alone locate a chemical reaction\'s Transition State (TS)?',
    options: [
      'Because standard optimization always moves downhill in energy, so it cannot stop at a mountain pass (saddle point) and rolls down into either the reactant or product valley',
      'Because atom counts change at the transition state',
      'Because standard optimization runs at too high a temperature',
      'Because DFT cannot compute energies at saddle points',
    ],
    explanation:
      'A transition state is a first-order saddle point—a maximum along the reaction coordinate and a minimum along all orthogonal directions—so plain descent slides off it, requiring dedicated algorithms like NEB.',
  },
  'neb-2': {
    question:
      'What is the purpose of orthogonal force projection ("Nudging") in the Nudged Elastic Band (NEB) method?',
    options: [
      'Applying spring forces perpendicular to the path to maximize corner cutting',
      'Projecting true potential forces perpendicular to the path (relaxing into the valley) and spring forces parallel to the path (keeping images evenly spaced), preventing both corner cutting and sliding down into minima',
      'Reducing the number of images to just 1',
      'Forcing the activation energy to 0 kJ/mol',
    ],
    explanation:
      'Decoupling tangential spring forces from perpendicular true forces eliminates corner cutting and down-sliding, converging cleanly onto the Minimum Energy Path (MEP) even along curved valleys like Müller-Brown.',
  },
  'neb-3': {
    question:
      'What mathematical criterion verifies that a transition-state candidate found by CI-NEB is a true first-order saddle point (TS)?',
    options: [
      'All Hessian eigenvalues are positive (0 imaginary frequencies)',
      'The gradient vanishes and the mass-weighted Hessian has exactly one negative eigenvalue (1 imaginary frequency) whose eigenvector aligns with the reaction coordinate',
      'All Hessian eigenvalues are negative',
      'The reaction energy ΔE equals exactly 0',
    ],
    explanation:
      'Stable minima have 0 imaginary frequencies, whereas a true transition state (1st-order saddle point) has exactly 1 imaginary frequency (λ₁ < 0, λ₂,… > 0). Two or more imaginary modes indicate a higher-order saddle point.',
  },
  'neb-4': {
    question:
      'Which statement correctly reflects the derivation and physical insights of Eyring\'s (1935) Transition State Theory (TST) paper?',
    options: [
      'Combining the 1D translational partition function along the reaction coordinate with barrier-crossing speed cancels effective mass m* and barrier width δ to yield universal factor k_B T / h (~23 kcal/mol room-temperature stability); condensed-phase recrossing gives κ < 1, and termolecular reactions can show negative temperature dependence due to lost translational/rotational entropy',
      'k_B T / h scales as 1/(m*)² and κ = 1 holds strictly even in viscous liquids',
      'Activation entropy ΔS‡ is always zero, so 0 K barrier E_a alone determines every reaction rate exactly',
      'H/D kinetic isotope ratios remain fixed at the classical √2 limit even with quantized stiff bending modes',
    ],
    explanation:
      'Eyring (J. Chem. Phys. 3, 107–115, 1935) derived universal factor k_B T / h (Eq. 10), the ~23 kcal/mol room-temperature guideline (p. 108), transmission coefficient κ, quantum bending H/D ratio 2^(3/2), and negative temperature coefficients in termolecular reactions.',
  },
  'neb-5': {
    question:
      'Which statement accurately describes Henkelman, Uberuaga, & Jónsson\'s (2000) CI-NEB, variable spring constants (Eq. 6), and VASP/PW91 benchmarks?',
    options: [
      'Removing springs on the highest image and inverting its tangential force (Eq. 5), plus stronger springs at higher energy (Eq. 6) to cluster images near the saddle, converged to the exact saddle at nearly standard NEB cost (+10%; 178 evals on H₂/Si(100)) and revealed a 0.5 Å Ir substrate lift in CH₄/Ir(111)',
      'CI-NEB removes springs from all images and runs 100× more expensive than standard NEB',
      'Variable springs (Eq. 6) weaken springs near the top to push images into the reactant/product valleys',
      'A 0.5 eV barrier crosses thousands of times naturally in a few nanoseconds of room-temperature classical MD',
    ],
    explanation:
      'Henkelman et al. (J. Chem. Phys. 113, 9901–9904, 2000) highlighted the ~10⁴-year MD barrier at 0.5 eV, captured non-trivial 0.5 Å Ir surface relaxation in CH₄/Ir(111), and converged H₂/Si(100) in 178 evaluations.',
  },
  'neb-6': {
    question:
      'What is the key strength of Torrie & Valleau\'s (1977) Umbrella Sampling and the primary pitfall in modern multi-window implementations (WHAM / MBAR)?',
    options: [
      'Non-Boltzmann weighting accurately samples 10⁻⁸ tail probabilities and unstable coexistence loops (∂²A/∂V² < 0) where TI fails, whereas insufficient overlap between adjacent windows or hidden slow orthogonal degrees of freedom prevents proper offset C_k alignment and causes large PMF errors/hysteresis',
      'Setting restraint stiffness κ_k to infinity lets just 2 windows reconstruct any broad reaction coordinate perfectly',
      'Ratio estimators in umbrella sampling are immune to block-correlation error',
      'Umbrella sampling works only at 0 K and cannot compute finite-temperature free energies',
    ],
    explanation:
      'Torrie & Valleau (J. Comput. Phys. 23, 187–199, 1977) reached 0.005 NkT accuracy across 10⁻⁸ tails and unstable coexistence while noting block-correlation error (Eq. 18); modern WHAM/MBAR depend critically on window overlap and orthogonal relaxation.',
  },
  'neb-7': {
    question:
      'What landmark lesson on Collective Variable (CV) selection came from aqueous NaCl dissociation in Laio & Parrinello\'s (2002) original Metadynamics paper?',
    options: [
      'Because the true transition state sits diagonally in configuration space, adding water coordination numbers (V_Na, V_Cl) alongside Na–Cl distance was essential to recover the true pathway and barrier (3.4 vs. TI 3.3 kcal/mol)',
      'More CVs are always better, so all 645 Cartesian coordinates of 215 water molecules should be used as CVs',
      'Metadynamics diverges if mean forces have even 1% noise',
      'Simulated annealing (>1,000 steps) was 10× faster than Metadynamics (120 steps) on NaCl',
    ],
    explanation:
      'Laio & Parrinello (PNAS 99, 12562, 2002, Fig. 2) demonstrated robustness to 20–30% force noise, warned of the (1/δσ)^n curse of dimensionality, and showed solvent coordination CVs were required to capture the diagonal saddle (r ≈ 4.02 Å, Na coord 5.28).',
  },
  'neb-8': {
    question:
      'According to Bussi & Laio (2020, Nat. Rev. Phys.), what defines Well-Tempered MetaD (WT-MetaD) convergence and the "bad-CV trap" in Figs. 2b/h and 5a–b?',
    options: [
      'If a CV separates R and P but misses an orthogonal transition-state barrier, decaying Gaussian heights w(t) create false convergence onto a frozen wrong FES; true convergence demands multiple R ↔ P recrossings and Eq. 10 block-error analysis (and non-tempered Bias-Exchange MetaD can help escape imperfect CVs)',
      'Once Gaussian height w(t) drops below 1/100 of initial height, exact FES convergence is mathematically guaranteed regardless of CV quality',
      'Under imperfect CVs, WT-MetaD always crosses orthogonal barriers more easily than standard or Bias-Exchange MetaD',
      'Per-step GPU–CPU coordinate transfers for complex PLUMED CVs never hurt GPU-MD performance',
    ],
    explanation:
      'Bussi & Laio (Nat. Rev. Phys. 2, 200–212, 2020) detailed false convergence under bad CVs (Fig. 2b/h), the paradox of WT-MetaD freezing when CVs are incomplete (Fig. 5a–b), block-error analysis (Eq. 10), and GPU–CPU overhead (p. 9).',
  },

  // ==================== THERMO-MECHANICAL FEM (2) ====================
  'fem-thermo-1': {
    question:
      'Given the same temperature rise ΔT, why does a plate experience dramatically different thermal stress when "clamped at both ends" vs. "free to expand at one end (roller)"?',
    options: [
      'Free expansion lets thermal strain ε_th = αΔT relieve itself as deformation without major constraint stress, whereas clamping both ends blocks expansion and builds intense compressive stress (≈ EαΔT)',
      'Free expansion reduces Young\'s modulus E to zero',
      'Clamping both ends makes thermal conductivity infinite',
      'Free expansion stops the plate from heating up',
    ],
    explanation:
      'Thermal stress arises not from temperature rise alone, but from constrained thermal expansion due to supports, gradients, or CTE mismatch—vividly seen in FEM Lab ④.',
  },
  'fem-thermo-2': {
    question:
      'What is the primary physical cause of severe warping and interfacial peeling stress when heating a bonded bimaterial structure like a Si chip on a Cu substrate?',
    options: [
      'Their coefficients of thermal expansion (CTE: α) differ widely, creating an expansion mismatch Δα·ΔT across the bonded interface',
      'Because copper conducts electricity',
      'Because silicon is less dense than water',
      'Because the mesh is too fine',
    ],
    explanation:
      'Bonding materials with starkly different CTEs—such as Si (~2.6 ppm/K) and Cu (~16.5 ppm/K)—produces bimetallic bending and concentrated shear/peel stress at interface edges upon heating.',
  },

  // ==================== DFT-7 & ML-12 ====================
  'dft-7': {
    question:
      'When computing anion electron affinities (e.g., F⁻) or hydrogen-bonded complexes (water dimer) accurately with Gaussian basis sets (GTO), which basis-set strategy is most critical?',
    options: [
      'Use only a minimal basis (STO-3G) omitting polarization and diffuse functions',
      'Include diffuse functions (+ / aug- / ma-) for spatially extended electron clouds plus polarization functions, and correct complex binding energies for BSSE (Basis Set Superposition Error) via Counterpoise',
      'Lower plane-wave cutoff E_cut below 50 eV',
      'Basis choice has zero effect on computed energy',
    ],
    explanation:
      'Anions, excited states, and polarizabilities require diffuse functions for outer electron tails, while finite local bases cause intermolecular BSSE overbinding unless Counterpoise-corrected or run with large bases (def2-TZVPP/QZVP).',
  },
  'ml-12': {
    question:
      'How does L1 regularization (Lasso: λ∑|w_j|) fundamentally differ from L2 regularization (Ridge: λ∑w_j²)?',
    options: [
      'L1\'s diamond-shaped constraint has sharp corners on the coordinate axes, driving irrelevant feature weights to exact zero for automatic feature selection (sparse solutions)',
      'L1 drives every weight above 1',
      'L2 zeros out irrelevant weights strictly while L1 never does',
      'L1 and L2 produce identical weight vectors',
    ],
    explanation:
      'Whereas L2\'s spherical constraint smoothly shrinks weights near zero, L1\'s diamond corners promote exact sparsity (w_j = 0). ElasticNet combines both to handle correlated feature groups.',
  },

  // ==================== PIML (1-9) ====================
  'piml-1': {
    question:
      'What is the core reason a PINN maintains far higher accuracy than a purely data-driven model in future extrapolation regions lacking labeled observations?',
    options: [
      'A "learning bias" minimizes governing ODE/PDE residuals evaluated at collocation points placed across unlabeled regions',
      'It secretly peeks at future test labels',
      'It locks all neural network weights to zero',
      'It ignores differential equations and outputs the training mean',
    ],
    explanation:
      'Purely data-driven models fail outside observed intervals, whereas PINNs enforce PDE/ODE physics via autodiff at collocation points—enabling physically consistent extrapolation and parameter inversion (Raissi et al., 2019; Karniadakis et al., 2021).',
  },
  'piml-2': {
    question:
      'Why do Hamiltonian Neural Networks (HNN; Greydanus et al., 2019) strictly conserve energy over long trajectories unlike ordinary NNs?',
    options: [
      'Instead of predicting time derivatives directly, the NN learns a scalar Hamiltonian H_θ(q,p) and derives the vector field via canonical equations dq/dt = ∂H_θ/∂p, dp/dt = −∂H_θ/∂q (structural inductive bias)',
      'They stop integrating after 1 timestep',
      'They memorize a billion times more training points',
      'They output constant 0 J at every step',
    ],
    explanation:
      'Canonical equations guarantee dH_θ/dt = (∂H_θ/∂q)(∂H_θ/∂p) + (∂H_θ/∂p)(−∂H_θ/∂q) ≡ 0 identically—a classic hard inductive bias rather than a soft loss penalty (Greydanus et al., 2019).',
  },
  'piml-3': {
    question:
      'What is the core mechanism allowing SINDy (Sparse Identification of Nonlinear Dynamics; Brunton et al., 2016) to discover interpretable governing equations from time-series data?',
    options: [
      'Building a candidate basis library Θ(X) (polynomials, trigonometric terms, etc.) and applying sparse regression (STLSQ or L1) to prune inactive coefficients strictly to zero',
      'Training a billion-parameter black-box NN without inspecting weights',
      'Deleting all nonlinear terms unconditionally to leave constants',
      'Refining a finite-element mesh to 1 million elements',
    ],
    explanation:
      'Exploiting the parsimony of physical laws, SINDy uses sequential thresholded least squares (STLSQ) or L1 sparsity to isolate only the few true active terms in closed analytical form (Brunton et al., 2016).',
  },
  'piml-4': {
    question:
      'What root cause and effective remedies did Krishnapriyan et al. (2021) identify for PINN failure modes on stiff convection and reaction-diffusion PDEs?',
    options: [
      'Cause: insufficient NN expressivity → Fix: stack 1,000 layers',
      'Cause: stiff soft PDE residual penalties create severely ill-conditioned loss landscapes and spectral-bias high-frequency failure → Fix: curriculum regularization (gradually increasing stiffness) or time-domain decomposition (Seq2Seq / causal weighting)',
      'Cause: automatic differentiation adds noise → Fix: stop using derivatives',
      'Cause: too little data → Fix: set PDE residual weight to 0',
    ],
    explanation:
      'Krishnapriyan et al. (NeurIPS 2021) proved the same NN can represent the exact solution under direct supervision, pinpointing optimization ill-conditioning from stiff soft constraints and cutting error 1–2 orders of magnitude via curriculum and Seq2Seq training.',
  },
  'piml-5': {
    question:
      'What "gradient pathology" did Wang, Teng, & Perdikaris (2021) uncover in PINNs, and what breakthrough cut 2D lid-driven cavity (Re = 100) error from 75.3% to 3.42%?',
    options: [
      'PDE residual gradients scale as O(C⁴) with frequency C and swamp boundary-condition gradients; adaptive LR annealing + multiplicative-gate modified MLP fixed balance, and streamfunction formulation (u, v) = (∂ψ/∂y, −∂ψ/∂x) enforced ∇·u ≡ 0 identically',
      'Boundary gradients explode to infinity so boundary weights were zeroed, solving velocity-pressure (u, v, p) softly',
      'Switching all activations to step functions with learning rate 100',
      'Cutting data to 1 point and stopping after 1 epoch',
    ],
    explanation:
      'Wang et al. (SIAM J. Sci. Comput. 43, A3055, 2021) proved O(C⁴) gradient imbalance and 10⁵ Hessian stiffness, cutting Helmholtz/KG errors 50–100× via LR annealing + M4 MLP, and showing (u,v,p) cavity flow failed (75%) while streamfunction (ψ,p) achieved 3.42%.',
  },
  'piml-6': {
    question:
      'What is the main advantage of the neural trial solution Ψ_t(x) = A(x) + F(x, N(x, p)) pioneered by Lagaris, Likas, & Fotiadis (1998)?',
    options: [
      'The boundary-vanishing factor F enforces initial/boundary conditions structurally (Hard-BC), turning constrained BVPs into unconstrained optimization—beating a 1,369-DOF FEM by 30× in off-grid interpolation with only 40 parameters',
      'It ignores boundary conditions completely to output random values',
      'It only solves 1D linear algebraic equations',
      'It requires generating a million-element FEM mesh first',
    ],
    explanation:
      'Lagaris et al. (IEEE Trans. Neural Networks 9, 987, 1998) satisfied Hard-BC identically via parameter-free A(x) + boundary-zero F(x, N), achieving 5×10⁻⁷ off-grid Poisson error vs. 1.5×10⁻⁵ for Galerkin FEM.',
  },
  'piml-7': {
    question:
      'Which combination accurately reflects key properties and limits reported in Cuomo (2022), Greydanus (2019), and Brunton (2016)?',
    options: [
      'In 1D NLS, increasing initial-condition points N₀ lowered error far more than boundary points N_b (4× gain); vanilla HNN cannot model friction/dissipation alone; and SINDy can infer false nonlinear terms without transient trajectories off the slow manifold',
      'Vanilla HNN models air drag and strong friction perfectly without modification',
      'SINDy always recovers the true quadratic ODE under any nonlinear coordinates or limit-cycle-only data',
      'In PINNs, shrinking N₀ while increasing N_b always minimizes time-evolution error',
    ],
    explanation:
      'Cuomo et al. (2022, Table 2) reported 4× NLS error reduction (0.025 → 0.007) for N₀: 40 → 80; Greydanus et al. (2019, p. 5) noted real-pendulum dissipation limits; Brunton et al. (2016, pp. 3936–3937) highlighted off-manifold transients and basis choice.',
  },
  'piml-8': {
    question:
      '[Method Selection] What is the best pairing for (A) solving a single 2D steady heat-conduction problem with fully known PDE, BCs, and properties at high accuracy, vs. (B) inferring an unknown internal thermal-conductivity field from sparse temperature sensors?',
    options: [
      '(A) Single known forward problem → Classical FEM (e.g., COMSOL) / (B) Sparse-sensor inverse property inference → PINNs (and DeepONet / FNO for multi-query real-time prediction)',
      'Use vanilla PINNs for both and never use classical FEM',
      'Use SINDy alone to solve 2D spatial temperature fields in both cases',
      'Use B-PINNs for known forward problems and classical FEM alone for sparse inverse inference',
    ],
    explanation:
      'As emphasized by Cuomo et al. (2022) and Raissi et al. (2019), classical FEM dominates well-posed low-D forward runs in speed and error guarantees, while PINNs excel at sparse-sensor inverse problems and neural operators excel at real-time parametric inference.',
  },
  'piml-9': {
    question:
      '[Pitfall Diagnosis] A PINN\'s PDE residual drops to 10⁻⁵ yet its prediction collapses to u ≈ 0 everywhere; meanwhile, a vanilla HNN is applied to a viscously damped, periodically forced oscillator. What explains both failures?',
    options: [
      'Zero collapse stems from gradient-flow pathology where PDE gradients drown out boundary/initial terms (ignoring BCs for the trivial solution); vanilla HNN structurally forces energy conservation and cannot represent dissipation or external driving (requiring Dissipative / Port-Hamiltonian NN)',
      'Zero collapse is caused by excessive boundary-condition weight, and vanilla HNN learns damping and external forcing directly',
      'A PDE residual of 10⁻⁵ mathematically guarantees total solution error ≤ 10⁻⁵',
      'In damped systems canonical momentum p is always 0, making HNN most accurate',
    ],
    explanation:
      'Wang et al. (2021) proved overwhelming PDE gradients cause BC neglect and trivial-solution collapse, while Greydanus et al. (2019) noted pure HNN conservation forbids friction/driving (calling for Dissipative / Port-Hamiltonian NNs or LNNs).',
  },

  // ==================== MATH & STATISTICS (1-5) ====================
  'math-1': {
    question:
      'What is the shared geometric meaning of "−∇" (negative gradient) in MD atomic forces F = −∇U and ML gradient descent w ← w − η∇L?',
    options: [
      'A vector pointing in the steepest-descent direction where the function (energy or loss) decreases most rapidly',
      'A direction strictly parallel to contour lines where the function stays constant',
      'The steepest-ascent direction where the function increases fastest',
      'A fixed vector always pointing along the positive x-axis',
    ],
    explanation:
      'Since ∇f points in the steepest-ascent direction, −∇f points directly downhill—linking MD force evaluation/relaxation and ML loss minimization under one mathematical principle.',
  },
  'math-2': {
    question:
      'What happens when a real symmetric matrix A (DFT Hamiltonian, FEM stiffness matrix, PCA covariance) has an extremely large condition number κ(A) = |λ_max| / |λ_min|?',
    options: [
      'Iterative solvers and gradient descent converge agonizingly slowly (zig-zagging), and tiny input perturbations amplify into huge solution errors',
      'Matrix inversion finishes exactly in 1 step',
      'All eigenvalues become equal and the space turns perfectly spherical',
      'Numerical error vanishes to zero',
    ],
    explanation:
      'Large κ(A) produces elongated narrow valleys that cause gradient zig-zagging and noise amplification near λ_min → 0; preconditioning or L2 regularization (A + λI) lifts the smallest eigenvalue (Deisenroth et al., 2020).',
  },
  'math-3': {
    question:
      'How does Maximum A Posteriori (MAP) Bayesian estimation correspond to ML regularization?',
    options: [
      'A Gaussian prior on weights yields L2 regularization (Ridge), while a Laplace prior yields L1 regularization (Lasso)',
      'Prior distributions are completely unrelated to regularization',
      'A Gaussian prior forces every weight to exact zero',
      'Adding more data never changes posterior uncertainty width',
    ],
    explanation:
      'In −ln P(θ|D) = −ln P(D|θ) − ln P(θ), a Gaussian prior gives −ln exp(−w²/2σ²) ∝ w² (L2/Ridge), while a Laplace prior gives −ln exp(−|w|/b) ∝ |w| (L1/Lasso).',
  },
  'math-4': {
    question:
      'What happens if you apply the naive i.i.d. standard error σ/√N directly to strongly positively autocorrelated MD or MC time-series frames?',
    options: [
      'Ignoring statistical inefficiency g = 1 + 2τ_int underestimates the true statistical error by a factor of √g (often several-fold to >10×)',
      'It always overestimates the true error by 100×',
      'The sample mean itself automatically becomes zero',
      'σ/√N remains strictly exact regardless of autocorrelation',
    ],
    explanation:
      'Autocorrelation shrinks effective independent sample count to N_eff = N/g; valid error bars require estimating g from the autocorrelation function or locating the block-averaging plateau (Grossfield et al., 2018).',
  },
  'math-5': {
    question:
      'Why is Reverse-mode Automatic Differentiation (AD) used instead of numerical finite differences for MLIP forces F_i = −∂E_θ/∂R_i and PINN PDE residuals?',
    options: [
      'For a scalar output (energy or loss), it computes all partial derivatives simultaneously to machine precision (zero truncation error) at a small constant multiple of one forward pass, independent of input dimension (3N or millions of weights)',
      'Because finite-difference step h can be chosen arbitrarily huge',
      'Because AD approximates derivatives with random numbers',
      'Because AD only differentiates 1D functions',
    ],
    explanation:
      'Finite differences cost O(N) evaluations and trade truncation against roundoff error, whereas reverse-mode AD traverses the computation graph backward in O(1) forward-pass cost at machine precision (Baydin et al., 2018).',
  },

  // ==================== EXPANDED ML (20, 13-19) ====================
  'ml-20': {
    question:
      'When evaluating a classifier on an imbalanced dataset where positive (promising) materials make up only 3%, which CV and metric combination is most appropriate?',
    options: [
      'Stratified k-Fold CV + PR-AUC / F1 / ROC-AUC (avoiding raw Accuracy)',
      'Simple random split + raw Accuracy only',
      'Scoring on the training set itself until reaching 100%',
      'Deleting all positive samples and training only on negatives',
    ],
    explanation:
      'Predicting "always negative" yields 97% Accuracy on 3%-positive data. Stratified k-Fold preserves class ratios per fold, while PR-AUC, F1, and ROC-AUC measure rare-positive detection properly.',
  },
  'ml-13': {
    question:
      'What is the rigorous procedure to eliminate data leakage from preprocessing (StandardScaler, imputation, feature selection) and hyperparameter tuning?',
    options: [
      'Fit preprocessing strictly inside each training fold via a Pipeline, and separate hyperparameter search (inner loop) from unbiased generalization evaluation (outer loop) using Nested CV',
      'Scale and select features across the full dataset before running k-Fold CV',
      'Standardize training data using test-set mean and variance',
      'Try 1,000 hyperparameters on one validation split and report its best score as unseen performance',
    ],
    explanation:
      'Full-dataset preprocessing leaks test distribution info, and picking the best of many hyperparameters on the same CV adds optimistic bias; scikit-learn Pipelines + Nested CV prevent both.',
  },
  'ml-14': {
    question:
      'In the Regression Comparison Lab (exponential extrapolation test), how do tree ensembles (CART / RF / GBDT) differ fundamentally from Gaussian Process Regression (GPR) in the out-of-range extrapolation zone?',
    options: [
      'Tree ensembles flatten to a horizontal constant equal to the boundary leaf average (unable to extrapolate), whereas GPR reverts toward its prior mean while widening ±2σ uncertainty bands to warn of unknown territory',
      'Random Forests automatically discover the exponential formula and extrapolate perfectly',
      'GPR shrinks uncertainty σ to 0 further into the extrapolation zone',
      'Linear regression (OLS) can only output flat stair-step lines',
    ],
    explanation:
      'Axis-aligned tree splits return training leaf averages and cannot extrapolate monotonic trends; GPR\'s kernel distance increases variance σ², explicitly flagging extrapolation risk.',
  },
  'ml-15': {
    question:
      'What is ReLU\'s "Dying ReLU" issue, and why do PINNs solving 2nd-order PDEs avoid ReLU in favor of tanh or SiLU / GELU?',
    options: [
      'ReLU has zero gradient for negative inputs (permanently dead neurons) and zero 2nd derivative almost everywhere, making it unable to evaluate 2nd-order PDE terms like ∂²u/∂x² via autodiff',
      'ReLU is 100× slower than tanh and cannot run on GPUs',
      'tanh and SiLU have identically zero 1st and 2nd derivatives',
      'ReLU forces network outputs to be complex numbers',
    ],
    explanation:
      'Piecewise-linear ReLU has vanishing 2nd derivatives everywhere; PINNs with diffusion terms ∂²u/∂x² and MLIPs requiring smooth forces/Hessians therefore choose smooth tanh, SiLU (Swish), or GELU.',
  },
  'ml-16': {
    question:
      'How do BatchNorm and LayerNorm differ, and what role does ResNet\'s residual shortcut h^(l+1) = h^(l) + F(h^(l)) play in deep networks?',
    options: [
      'BatchNorm normalizes across the mini-batch (common in CNNs, unstable for tiny batches), LayerNorm normalizes across features of a single sample (standard in Transformers/GNNs), and residual connections create an identity "+1 gradient highway" preventing vanishing gradients',
      'BatchNorm and LayerNorm are identical, and residual connections zero out inputs to save compute',
      'LayerNorm requires batch sizes ≥ 1,024',
      'Residual connections always worsen vanishing gradients',
    ],
    explanation:
      'Batch-size-independent LayerNorm suits Transformers and GNNs, while ResNet\'s identity shortcut ensures Jacobian I + ∂F/∂h propagates gradients cleanly through very deep architectures.',
  },
  'ml-17': {
    question:
      'What is the mathematical reason AdamW (Loshchilov & Hutter, 2019) outperforms naive "Adam + L2 regularization" in Transformers and MLIPs?',
    options: [
      'Mixing L2 gradients into standard Adam divides weight decay unevenly by the adaptive denominator √v̂_t, weakening decay on large-gradient weights; AdamW decouples weight decay λθ outside the adaptive scaling',
      'AdamW drops both 1st and 2nd moments and updates weights purely randomly',
      'AdamW sets learning rate to infinity',
      'AdamW doubles weights every step to accelerate overfitting',
    ],
    explanation:
      'In vanilla Adam, L2 penalty couples with adaptive denominator √v̂_t; decoupling it via θ ← θ − η(m̂/(√v̂+ε) + λθ) restores uniform weight decay and improves generalization.',
  },
  'ml-18': {
    question:
      'Why do Random Search and TPE (Optuna) outperform Grid Search for hyperparameter tuning?',
    options: [
      'Because high-dimensional spaces have uneven parameter sensitivity, Random Search samples important axes much more densely than redundant grids, and TPE/BO focuses evaluations on promising regions using prior trials',
      'Grid Search cannot run in 1D',
      'Random Search guarantees the exact global optimum in 1 trial',
      'TPE keeps all hyperparameters frozen at initial values',
    ],
    explanation:
      'Grid Search scales exponentially with dimension and wastes runs repeating identical values along crucial axes; Random Search and Optuna TPE + pruning (ASHA) are modern best practices (Akiba et al., 2019).',
  },
  'ml-19': {
    question:
      'What is the "Double Descent" phenomenon in overparameterized deep networks, and how should Xavier vs. He weight initialization be selected?',
    options: [
      'Past the classical U-shaped interpolation threshold, test error descends a second time in the overparameterized regime; use Xavier initialization for tanh/sigmoid and He initialization (Var = 2/n_in) for ReLU networks to preserve variance',
      'Double descent means both train and test errors diverge to infinity simultaneously',
      'Initializing all weights to exact 0 is optimal for ReLU networks',
      'Both Xavier and He set all weights to 100',
    ],
    explanation:
      'Zero initialization fails to break symmetry; ReLU zeros half of activations and therefore requires He scaling (2/n_in) for stable variance, while implicit regularization drives double descent past interpolation.',
  },

  // ==================== EXPANDED MATH & OPT (6-13) ====================
  'math-6': {
    question:
      'Why do quasi-Newton methods (BFGS / L-BFGS) converge dramatically faster than Steepest Descent (SD) in narrow curved valleys like the Rosenbrock function?',
    options: [
      'They learn local valley curvature (approximate inverse Hessian H_k) from past step differences s_k and gradient differences y_k, suppressing zig-zagging to aim straight along the valley floor',
      'BFGS never computes gradients and jumps randomly',
      'BFGS always terminates after 1 step',
      'Steepest Descent computes exact 2nd-order Hessians every step and is therefore slower',
    ],
    explanation:
      'BFGS/L-BFGS approximate inverse curvature from 1st-order gradient history alone to achieve superlinear convergence—making them mainstays of DFT geometry relaxation and PINN fine-tuning.',
  },
  'math-7': {
    question:
      'What is the core mechanism of FIRE (Fast Inertial Relaxation Engine), widely used in MD geometry relaxation and CI-NEB?',
    options: [
      'When velocity aligns with force (P = F·v > 0), inertia accelerates and Δt grows; the instant it overshoots past a valley (P < 0), velocity resets to zero to stop oscillation',
      'It heats the system to 10,000 K to scatter atoms randomly',
      'It inverts the full exact Hessian in O(N³) every step',
      'It ignores forces and moves all atoms to the origin',
    ],
    explanation:
      'FIRE (Bitzek et al., 2006) adapts damped molecular dynamics via the sign of power P = F·v for fast, robust convergence in high-dimensional atomistic relaxations and NEB bands.',
  },
  'math-8': {
    question:
      'On multimodal energy landscapes filled with false local minima, why can Simulated Annealing (SA) locate the global minimum where local gradient methods (SD / Adam / BFGS) get stuck?',
    options: [
      'At high initial temperature T, SA accepts uphill moves via Metropolis probability exp(−Δf/T) to hop over barriers, then gradually cools T to settle into the deepest valley',
      'SA strictly follows only the steepest downhill direction',
      'SA fixes temperature to exact 0 K from the start',
      'SA works only on linear functions with no local minima',
    ],
    explanation:
      'As shown on the multimodal landscape in the Optimization Lab, local gradient methods trap in the nearest basin, whereas SA escapes via stochastic thermal barrier crossing (Metropolis et al., 1953).',
  },
  'math-9': {
    question:
      'In the KKT optimality conditions for inequality-constrained optimization (g_j(x) ≤ 0), what is the physical and mathematical meaning of complementary slackness μ_j g_j(x*) = 0?',
    options: [
      'Interior inactive constraints (g_j < 0) exert zero multiplier force (μ_j = 0), while only active boundary constraints (g_j = 0) carry positive multipliers μ_j > 0—explaining SVM support-vector sparsity',
      'Every inequality constraint satisfies both μ_j > 0 and g_j(x*) < 0 simultaneously',
      'Lagrange multipliers μ_j must always be negative',
      'Complementary slackness applies only to equality constraints',
    ],
    explanation:
      'Like mechanical normal force—a wall exerts force only upon contact—inactive constraints have μ_j = 0, which directly yields exact α_i = 0 for non-support vectors in dual SVMs.',
  },
  'math-10': {
    question:
      'Which pairing best matches optimization algorithms to scientific simulation problem characteristics?',
    options: [
      'DFT relaxation → BFGS/CG/FIRE; large-scale deep learning mini-batches → AdamW; expensive hours-per-run black-box FEM/experiments → Bayesian Optimization (EGO) or 1st-order-consistent trust-region methods',
      'Run 1,000,000 random trials on a 10-hour black-box FEM solver',
      'Use exact O(N³) Hessian-inversion Newton\'s method on a 100-million-parameter NN',
      'Use gradient-free random search for DFT geometry relaxation where exact analytic forces exist',
    ],
    explanation:
      'Choosing optimizers based on gradient availability, dimensionality, per-run cost, and multimodality prevents massive compute waste (Jones, 1998; Kingma & Ba, 2015; Peherstorfer, 2018).',
  },
  'math-11': {
    question:
      'When simultaneously optimizing competing objectives—such as hitting a target outlet temperature while minimizing hotspot ΔT—what is the exact definition of the Pareto Front?',
    options: [
      'The set of non-dominated solutions (optimal tradeoff curve) where no single objective can be improved further without worsening at least one other objective',
      'A single unique point formed by summing all objectives',
      'The set of points where every objective achieves its worst value simultaneously',
      'A local maximum defined only for single-objective problems',
    ],
    explanation:
      'Multi-objective optimization seeks the Pareto front of optimal tradeoffs—explored efficiently with NSGA-II or multi-objective Bayesian optimization (EHVI)—so engineers can choose operating points by priority.',
  },
  'math-12': {
    question:
      'In multi-fidelity trust-region optimization (Peherstorfer et al., 2018, Alg. 5.1), what ensures global convergence to the high-fidelity optimum while relying mainly on a low-fidelity surrogate?',
    options: [
      'Enforcing 1st-order consistency (matching high-fidelity function value and gradient at the trust-region center) while expanding/shrinking trust radius Δ_k based on actual-to-predicted improvement ratio',
      'Never calling the high-fidelity model again after building the initial surrogate',
      'Fixing trust-region radius Δ_k to infinity',
      'Choosing a low-fidelity model with zero correlation to the high-fidelity model',
    ],
    explanation:
      'Local 1st-order consistency (f_lo = f_hi, ∇f_lo = ∇f_hi) plus adaptive trust-region sizing guarantees rigorous convergence to the true high-fidelity optimum with far fewer expensive evaluations.',
  },
  'math-13': {
    question:
      'Why is the Central Limit Theorem (CLT) so vital to molecular simulation and statistical analysis?',
    options: [
      'Even when the underlying distribution is non-Gaussian (uniform, exponential, etc.), the distribution of independent sample means approaches N(μ, σ²/n) as n grows, justifying standard errors and confidence intervals',
      'Increasing n transforms the distribution of each individual raw data point into a Gaussian',
      'Standard error SE = σ/√N grows proportionally with N',
      'It guarantees every sample mean equals 0',
    ],
    explanation:
      'Because the sampling distribution of independent block averages converges to normal, CLT justifies computing quantitative 95% confidence intervals (±1.96 SE) in MD and MC (Illowsky & Dean, OpenStax).',
  },

  // ==================== EXPANDED DFT (8-11) ====================
  'dft-8': {
    question:
      'How are the two major DFT basis-set families—Plane Waves (+ PAW pseudopotentials) and Localized Gaussians (6-31G*, def2-TZVP)—typically chosen?',
    options: [
      'Plane waves (VASP / Quantum ESPRESSO) for periodic crystals, surfaces, and slabs; localized Gaussians (ORCA / Gaussian) for isolated molecules, organic reactions, and COSMO calculations',
      'Plane waves only for isolated molecules; Gaussians only for periodic crystals',
      'Changing E_cut or basis zeta count shifts total energy by less than 1 meV',
      'PAW pseudopotentials are added to increase core-electron compute cost 1,000×',
    ],
    explanation:
      'Plane waves naturally fit periodic Bloch boundaries with single-parameter E_cut convergence and zero BSSE, whereas Gaussians avoid spending basis functions on empty vacuum around isolated molecules.',
  },
  'dft-9': {
    question:
      'What typical error occurs when modeling layered materials (graphite, MoS₂), molecular crystals, or solvent adsorption with plain PBE, and what is the standard fix?',
    options: [
      'Semilocal GGA (PBE) misses long-range London dispersion (van der Waals attraction), overestimating interlayer spacing and underestimating binding—fixed by pairing with DFT-D3/D4 or vdW-DF',
      'PBE overestimates dispersion by 10× so dispersion must be subtracted',
      'PBE overestimates band gaps by 3×',
      'Adding dispersion corrections increases compute time by 1,000×',
    ],
    explanation:
      'Because semilocal functionals miss non-overlapping long-range electron correlation, lightweight Grimme DFT-D3/D4 or nonlocal vdW-DF corrections are standard.',
  },
  'dft-10': {
    question:
      'What standard stabilization methods cure SCF charge sloshing in metallic or slab DFT calculations where simple linear mixing fails?',
    options: [
      'Pulay / DIIS (Broyden) density mixing combining multiple prior residual steps, plus electronic smearing (Methfessel-Paxton / Marzari-Vanderbilt) to smooth occupations across the Fermi level',
      'Dropping E_cut to 10 eV and using 0 k-points',
      'Stopping SCF forcibly after 1 iteration',
      'Setting the exchange-correlation functional to 0',
    ],
    explanation:
      'In metals, abrupt occupation jumps across the Fermi surface trigger sloshing; DIIS/Pulay mixing plus tuned smearing width σ (extrapolating total energy to T → 0) stabilizes convergence.',
  },
  'dft-11': {
    question:
      'Why do hybrid functionals on Perdew\'s Jacob\'s Ladder (B3LYP / HSE06) reduce semilocal GGA (PBE) Self-Interaction Error (SIE) and band-gap underestimation?',
    options: [
      'Mixing a fraction of exact Hartree-Fock exchange (e.g., ~20% in Becke 1993) cancels part of the unphysical repulsion of an electron with its own density',
      'They cut the number of electrons in half',
      'They omit the Kohn-Sham kinetic energy term',
      'They disable periodic boundary conditions and treat solids as single atoms',
    ],
    explanation:
      'Exact HF exchange partially cancels spurious Hartree self-repulsion, markedly improving thermochemistry and semiconductor band gaps (with short-range screening in HSE06 for solids).',
  },

  // ==================== EXPANDED MD (8-11) ====================
  'md-8': {
    question:
      'What is the physical reason all-atom MD explodes if Δt exceeds ~1 fs unconstrained (or ~2 fs with SHAKE/LINCS bond constraints)?',
    options: [
      'Fast stretching vibrations of light hydrogen bonds (O–H / C–H) have ~10 fs periods; exceeding ~1/10 of that period breaks numerical integration stability and causes energy divergence',
      'Computer clocks cannot represent numbers larger than 2 fs',
      'Lennard-Jones potentials are undefined above Δt = 3 fs',
      'Periodic boundary conditions turn off every 2 fs',
    ],
    explanation:
      'Timestep is bottlenecked by the fastest atomic motion (~10 fs H-bond stretch); constraining H-bonds doubles Δt to 2 fs, and coarse-graining removes them to reach 20–40 fs.',
  },
  'md-9': {
    question:
      'Which pairing correctly matches non-LJ force fields to their appropriate target materials?',
    options: [
      'Metallic many-body electron density → EAM; directional covalent Si → Stillinger-Weber / Tersoff; bond breaking/forming → ReaxFF; biomolecules/organics → AMBER / CHARMM / OPLS-AA',
      'Simple 2-body Lennard-Jones reproduces all metallic ductility and defects perfectly',
      'Harmonic bond springs in AMBER/CHARMM directly simulate chemical bond breaking',
      'ReaxFF locks bond orders permanently and cannot model reactions',
    ],
    explanation:
      'Central 2-body LJ cannot capture metallic Cauchy-relation violation, covalent bond angles, or reactivity—requiring EAM, angular many-body, reactive force fields, or MLIPs.',
  },
  'md-10': {
    question:
      'Because plain spherical cutoffs create severe artifacts for long-range 1/r Coulomb forces in aqueous and ionic-liquid MD, what is the modern standard method?',
    options: [
      'PME (Particle Mesh Ewald) or PPPM, accelerating Ewald summation to O(N log N) via 3D FFTs',
      'Setting all atomic partial charges to 0',
      'Shrinking the cutoff to 0.2 nm to ignore electrostatics',
      'Removing PBC and simulating only 10 molecules in vacuum',
    ],
    explanation:
      'Conditionally convergent 1/r electrostatics suffer spurious interfacial ordering and energy non-conservation under simple truncation; splitting into short-range real space + FFT reciprocal space (PME/PPPM) is standard.',
  },
  'md-11': {
    question:
      'How do the Einstein relation and Green-Kubo formulas extract transport coefficients (diffusion D, shear viscosity μ, thermal conductivity κ) from equilibrium MD?',
    options: [
      'Diffusion D follows equivalently from the long-time MSD slope (Einstein) or velocity autocorrelation integral (Green-Kubo), while viscosity and thermal conductivity follow from stress-tensor and heat-flux autocorrelation integrals (or NEMD)',
      'Green-Kubo works only for static crystals at 0 K',
      'Diffusion is fixed solely by squared velocity at step 1',
      'Viscosity and thermal conductivity cannot be calculated from MD in principle',
    ],
    explanation:
      'By linear response and the fluctuation-dissipation theorem, integrating equilibrium flux autocorrelations (Green-Kubo) supplies first-principles viscosity, thermal conductivity, and diffusivity for continuum FEM.',
  },

  // ==================== EXPANDED MC (7-10) ====================
  'mc-7': {
    question:
      'Why is Grand Canonical Monte Carlo (GCMC) rather than NVT-MD the first choice for computing gas adsorption isotherms in MOFs and zeolites?',
    options: [
      'Holding T, V, and chemical potential μ (pressure) fixed while directly attempting molecule insertions and deletions into nanopores equilibrates uptake rapidly without waiting for slow pore diffusion',
      'GCMC keeps molecule count strictly constant',
      'GCMC skips computing gas–pore interaction energies',
      'MD cannot control temperature',
    ],
    explanation:
      'Diffusive filling of nanopores is far too slow on MD timescales; GCMC exchanges molecules directly with an implicit reservoir at chemical potential μ to obtain equilibrium isotherms quickly.',
  },
  'mc-8': {
    question:
      'How does Kinetic Monte Carlo (kMC: Bortz-Kalos-Lebowitz / Gillespie) differ fundamentally from equilibrium Metropolis MC?',
    options: [
      'It selects the next elementary event rejection-free in proportion to cataloged rates k_i (total K = Σk_i) and advances real physical time by Δt = −ln(u)/K, tracking rare-event dynamics over milliseconds to seconds',
      'kMC has no time variable and computes only equilibrium states',
      'kMC rejects 99.9% of moves to halt progress',
      'kMC works only on 1D lattices',
    ],
    explanation:
      'Using DFT+TST transition-rate catalogs, BKL (1975) and Gillespie (1977) advance stochastic physical time without rejections to model catalysis and crystal growth over macroscopic durations.',
  },
  'mc-9': {
    question:
      'What happens in Monte Carlo simulations if you forget to discard the initial "burn-in" (equilibration) period before accumulating thermodynamic averages?',
    options: [
      'Transient frames relaxing from an unphysical initial state contaminate averages, introducing systematic bias into energy, magnetization, or gas uptake',
      'Statistical error automatically drops to zero',
      'Detailed balance becomes stronger',
      'Runtime is cut in half',
    ],
    explanation:
      'Markov chains converge to the stationary equilibrium distribution only after sufficient steps; always exclude the initial relaxation transient before collecting statistics.',
  },
  'mc-10': {
    question:
      'Why is Wang-Landau sampling (2001) stronger than constant-temperature Metropolis MC for 1st-order latent heat and broad-temperature free energies?',
    options: [
      'Flat-histogram random walks directly estimate the temperature-independent density of states g(E), from which free energy, heat capacity, and entropy at any temperature T follow analytically',
      'It requires running 1,000 separate simulations at different temperatures',
      'It forbids crossing free-energy barriers',
      'It cannot be applied to continuous systems outside Ising lattices',
    ],
    explanation:
      'Updating g(E) with shrinking factor f toward flat energy histograms overcomes 1st-order critical slowing down and yields complete thermodynamics across all temperatures at once (Wang & Landau, PRL 2001).',
  },

  // ==================== EXPANDED COSMO (8-10) ====================
  'cosmo-8': {
    question:
      'On a COSMO-RS / COSMO-SAC σ-profile plot, what surface chemistries correspond to the left wing (large negative σ), center (σ ≈ 0), and right wing (large positive σ)?',
    options: [
      'Left (σ < −0.0082 e/Å²): H-bond donors (δ+ H); Center (σ ≈ 0): nonpolar/hydrophobic surfaces (alkyl chains); Right (σ > +0.0082 e/Å²): H-bond acceptors (δ− O/N)',
      'Left is nonpolar, center is hydrogen bonding, right is molecular weight',
      'Screening density σ always has the same sign as atomic partial charge',
      'σ-profiles are defined exclusively for water',
    ],
    explanation:
      'Conductor screening charges σ invert the solute\'s charge sign: δ+ H atoms map to negative σ (left), δ− O/N lone pairs map to positive σ (right), and nonpolar regions sit near zero.',
  },
  'cosmo-9': {
    question:
      'What do COSMO-RS (Klamt, 1995/1998) and COSMO-SAC (Lin & Sandler, 2002) share, and how do they mainly differ in practice?',
    options: [
      'Both predict activity coefficients γ and phase equilibria rapidly via statistical thermodynamics of single-molecule COSMO σ-profiles; COSMO-RS is led by commercial COSMOtherm parameterizations, whereas COSMO-SAC spread broadly in academia/engineering via open implementations and free σ-profile databases',
      'COSMO-SAC uses MD instead of quantum chemistry',
      'COSMO-RS works only for pure liquids and cannot predict VLE or LLE',
      'Every new mixture composition requires re-running single-molecule quantum chemistry',
    ],
    explanation:
      'Computing a molecule\'s COSMO σ-profile once enables millisecond predictions of activity coefficients across arbitrary multicomponent mixtures and temperatures in both frameworks.',
  },
  'cosmo-10': {
    question:
      'Which limitation of the independent pairwise surface-segment approximation in COSMO-RS / COSMO-SAC is highlighted in Klamt\'s (2011, WIREs) review?',
    options: [
      'Sterically cooperative multi-point complexes (e.g., cyclic carboxylic-acid dimers) and concentrated electrolytes with strong long-range ionic correlations reduce accuracy, requiring explicit dimer species or extensions',
      'Nonpolar alkane mixtures always have >100× error',
      'Temperature dependence of solubility cannot be predicted',
      'Molecules below MW 100 cannot be treated',
    ],
    explanation:
      'Because pairwise contacts are treated independently, strongly cooperative chelated/cyclic dimers and concentrated ionic correlations need explicit associated species or electrostatic corrections.',
  },

  // ==================== EXPANDED NEB (9-10) ====================
  'neb-9': {
    question:
      'In Eyring\'s TST rate equation k = κ (k_B T / h) exp(−ΔG‡ / RT), what is the physical meaning of assuming transmission coefficient κ = 1?',
    options: [
      'Assuming no trajectories recross the dividing surface backward makes κ = 1 TST an upper bound to the true classical rate constant (and finite-T activation entropy ΔS‡ must be included alongside ΔH‡)',
      'Assuming κ = 1 guarantees 0.01% agreement with experiment even in viscous liquids',
      'Higher activation barrier ΔG‡ makes reaction rate k exponentially faster',
      'Rate constant k is independent of temperature T',
    ],
    explanation:
      'Solvent friction and flat barrier tops induce recrossing (κ < 1), making TST an upper bound; accurately evaluating ΔG‡ = ΔH‡ − TΔS‡ is also essential (Eyring, 1935).',
  },
  'neb-10': {
    question:
      'In Well-Tempered Metadynamics (Bussi & Laio, 2020), what classic warning sign reveals a "Missing Slow CV" (omitted slow degree of freedom)?',
    options: [
      'Gaussian heights decay creating an illusion of convergence, yet the CV trajectory shows very few back-and-forth state transitions (recrossings) and the free-energy difference ΔF(t) exhibits severe hysteresis/drift over time',
      'The system recrosses between states >100 times every femtosecond',
      'Free-energy barriers vanish only at bias factor γ = 1',
      'Adding >20 CV dimensions completes bias filling instantaneously',
    ],
    explanation:
      'Bussi & Laio (Nat. Rev. Phys. 2020) stress checking numerous diffusive recrossings and time-convergence of ΔF(t), noting that >3–4 CVs fail due to the curse of dimensionality.',
  },

  // ==================== EXPANDED CG-MD (9-10) ====================
  'cgmd-9': {
    question:
      'What key upgrades did Martini 3 (Souza et al., 2021) introduce to overcome major shortcomings of Martini 2 (Marrink et al., 2007)?',
    options: [
      'Added 2:1 Tiny (T) beads alongside R/S sizes, refined chemical-type hierarchies, and H-bond donor/acceptor adjustments—greatly improving aromatic packing, protein over-aggregation, and pore permeation',
      'Replaced 4:1 mapping with 100 atoms per bead',
      'Removed water beads to run membranes in vacuum',
      'Deleted all electrostatics leaving only LJ',
    ],
    explanation:
      'Martini 3\'s recalibrated R/S/T three-size system and rebalanced interaction matrix resolved Martini 2\'s protein stickiness and improved ring/steric fidelity (Nat. Methods 2021).',
  },
  'cgmd-10': {
    question:
      'What hydrodynamic strength and aqueous-system caveat (Schmidt number Sc) characterize Groot & Warren\'s (1997) DPD?',
    options: [
      'Pairwise action–reaction conservative/dissipative/random forces conserve momentum and capture hydrodynamics, yet soft repulsion gives standard Sc ≈ 1 (~10³ smaller than real water) and no vapor-liquid coexistence',
      'DPD violates momentum conservation and cannot capture Navier-Stokes flow',
      'Standard DPD automatically yields Sc = 1,000 matching real water',
      'Flory-Huggins χ has no relation to DPD repulsion Δa',
    ],
    explanation:
      'Groot & Warren (JCP 1997) established χ = 0.286 Δa (0.306 Δa for polymers) and Modified VV (λ = 0.5), while documenting no vapor-liquid coexistence and the 3-decade Schmidt-number gap.',
  },

  // ==================== EXPANDED MLIP (10-11) ====================
  'mlip-10': {
    question:
      'What is the most effective practical workflow for leveraging periodic-table universal foundation MLIPs (uMLIPs: MACE-MP-0, CHGNet, MatterSim)?',
    options: [
      'Run zero-shot relaxations, exploratory MD, and candidate screening immediately, then fine-tune with a small system-specific DFT dataset for quantitative barriers or specialized environments',
      'Skip all DFT checks because uMLIPs guarantee 0.000 eV error on every reaction',
      'Apply them only to single-crystal silicon',
      'Avoid them because they run 100× slower than DFT',
    ],
    explanation:
      'Pretrained on broad trajectories like MPtrj, uMLIPs provide strong zero-shot stability, while small-dataset DFT fine-tuning and uncertainty monitoring ensure quantitative accuracy for barriers and novel chemistries.',
  },
  'mlip-11': {
    question:
      'What core message in Fu et al. (2023, "Forces are not Enough") transformed MLIP benchmarking practices?',
    options: [
      'No matter how low static test energy/force RMSE appears, live long-time MD can still enter unvisited close-contact configurations and collapse—making dynamic MD stability, RDF, and diffusion validation mandatory',
      'Low force RMSE guarantees 1 μs MD will never diverge',
      'Training energy alone automatically drives force errors to zero',
      'Long-range electrostatics beyond cutoff never matter in MLIPs',
    ],
    explanation:
      'Static test accuracy does not guarantee dynamic stability; Query-by-Committee active learning plus dynamic property validation are essential.',
  },

  // ==================== EXPANDED PIML (10-11) ====================
  'piml-10': {
    question:
      'What is the biggest vulnerability of SINDy (Brunton et al., 2016) when discovering Ẋ = Θ(X)Ξ from noisy experimental time series, and how is it mitigated?',
    options: [
      'Plain finite differences severely amplify noise in time derivative Ẋ and leave spurious high-order terms; use Total Variation (TV) regularized differentiation, smoothing, or weak/integral formulations plus off-manifold transient trajectories',
      'More noise makes plain finite-difference derivatives more accurate',
      'SINDy recovers exact equations even when the true physical terms are missing from library Θ(X)',
      'SINDy cannot be applied to reduced-order fluid dynamics',
    ],
    explanation:
      'Brunton et al. (PNAS 2016) highlighted TV-regularized derivatives against noise amplification and showed off-slow-manifold transient data are required to avoid identifying false cubic terms in cylinder wakes.',
  },
  'piml-11': {
    question:
      'What happens when vanilla Hamiltonian Neural Networks (HNN; Greydanus et al., 2019) are applied unchanged to systems with friction/external driving or non-canonical generalized coordinates?',
    options: [
      'Hard-coded energy conservation hinders modeling dissipative/forced dynamics, and requiring canonical (q, p) coordinates necessitates extending to Lagrangian NNs (LNN) or Port-Hamiltonian NNs separating conservative and dissipative parts',
      'Vanilla HNN learns friction and external forces exactly without modification',
      'HNN had 1,600× worse energy error than baseline NNs on the two-body problem',
      'HNN never uses automatic differentiation',
    ],
    explanation:
      'Greydanus et al. (NeurIPS 2019) achieved up to 1,600× lower energy error on conservative systems, but non-conservative or non-canonical systems require mismatched inductive biases to be replaced with Port-Hamiltonian or Lagrangian NNs.',
  },

  // ==================== EXPANDED MI (11-12) ====================
  'mi-11': {
    question:
      'In inorganic crystal screening (Materials Project / CGCNN / solid-state MI), why include "metastable" candidates up to E_hull = 150–200 meV/atom rather than only E_hull = 0?',
    options: [
      'DFT convex hulls reflect 0 K and known phases only; finite-temperature entropy and synthesis pathways stabilize many real metastable crystals—capturing 95% of real ICSD perovskites requires 150 meV/atom (200 meV/atom to include PbMoO₃)',
      'Higher E_hull means greater absolute thermodynamic stability',
      'No E_hull = 0 crystal can ever be synthesized in a lab',
      'DFT E_hull is always negative',
    ],
    explanation:
      'Schmidt et al. (2019, Fig. 13) found 150 meV/atom captures 95% of ICSD perovskites, and Xie & Grossman (2018) noted synthesized PbMoO₃ sits at 0.18 eV/atom (motivating a 200 meV/atom cutoff).',
  },
  'mi-12': {
    question:
      'How did the SISSO-discovered perovskite tolerance factor τ (Schmidt et al., 2019, Eq. 42) from 10⁹ candidate expressions outperform classical Goldschmidt factor t?',
    options: [
      'By incorporating A-site oxidation state n_A and nonlinear ratio (r_A/r_B)/ln(r_A/r_B) alongside ionic radii (r_A, r_B, r_X), raising perovskite stability classification from 74% (Goldschmidt t) to >90%',
      'By ignoring ionic radii and summing atomic numbers for 100% accuracy',
      'By using a black-box deep net with no closed formula',
      'It works only on oxides and fails on fluorides or nitrides',
    ],
    explanation:
      'As explored in MI Lab ② (Perovskite Discovery), compressed-sensing symbolic regression SISSO discovered a concise, dimensionally consistent physical formula τ surpassing classical rules.',
  },

  // ==================== EXPANDED HISTORY (7-9) ====================
  'hist-7': {
    question:
      'Why was J.-C. Nédélec\'s 1980 invention of "Edge Elements" a historic breakthrough for high-frequency electromagnetic and microwave FEM?',
    options: [
      'Standard nodal elements produced abundant non-physical "spurious modes" in Maxwell eigenvalue problems, whereas edge elements enforce tangential E continuity while allowing normal jumps across dielectric interfaces, eliminating spurious modes completely',
      'Edge elements removed the need for finite-element meshes',
      'Edge elements work only for static structural mechanics',
      'They were invented 100 years before the magnetron',
    ],
    explanation:
      'Nédélec\'s H(curl)-conforming edge elements remain the mathematical engine powering modern 3D EM/microwave FEM solvers like COMSOL RF and Ansys HFSS.',
  },
  'hist-8': {
    question:
      'Which chronological progression accurately reflects the history of computational materials science and Materials Informatics (MI)?',
    options: [
      'Materials Project infrastructure (Jain, 2013) → Unified molecular MPNN (Gilmer, 2017) → Periodic crystal CGCNN (Xie, 2018) → Solid-state MI & active learning reviews (Schmidt / Lookman, 2019) → Universal uMLIPs & Self-Driving Labs (2023–Present)',
      'Universal uMLIPs (MACE-MP-0) finished in the 1960s before DFT was invented in the 2010s',
      'Metropolis Monte Carlo was invented alongside Transformers in 2020',
      'EGO (Jones, 1998) and Co-Kriging (Kennedy & O\'Hagan, 2000) came after deep learning',
    ],
    explanation:
      'Open high-throughput DFT infrastructure (Materials Project) directly catalyzed graph learning (MPNN/CGCNN), active learning, and periodic-table foundation MLIPs (CHGNet, MACE-MP-0).',
  },
  'hist-9': {
    question:
      'In the history of Scientific ML (SciML) and surrogate modeling, which pairing accurately captures the roles of Lagaris (1998), PMOR/MFMC (2015–2018), and PINNs/FNO/MeshGraphNets (2019–2021)?',
    options: [
      'Lagaris (1998) pioneered Hard-BC neural PDE solvers; Benner (2015) and Peherstorfer (2018) systematized certified projection-based reduction and unbiased multi-fidelity computing; and Raissi/Li/Pfaff (2019–2021) expanded into autodiff inverse problems, resolution-invariant operators, and unstructured-mesh GNNs',
      'No surrogate modeling or DACE computer-experiment theory existed before 1998',
      'MeshGraphNets (2021) abandoned unstructured meshes for regular-grid FFTs',
      'PINNs (2019) caused FEM to be permanently retired from engineering worldwide',
    ],
    explanation:
      'Modern SciML (PMOR, MFMC, PINNs, FNO, MeshGraphNets) builds directly atop classical statistical and numerical pillars—DACE (Sacks, 1989), EGO (Jones, 1998), Hard-BC NNs (Lagaris, 1998), and Co-Kriging (Kennedy & O\'Hagan, 2000).',
  },

  // ==================== EXTRA QUIZZES (36 NEW -> 200 TOTAL) ====================
  'dft-ex-1': {
    question:
      'In 3D molecular orbitals of H₂, what is the key physical difference between the bonding σ orbital and the antibonding σ* orbital?',
    options: [
      'σ constructively accumulates electron cloud density between the nuclei to stabilize the bond, whereas σ* forms a central nodal plane (zero density) causing repulsion',
      'σ* is always lower in energy and more stable than σ',
      'The σ orbital can hold up to 10 electrons simultaneously',
      'σ* orbitals exist only in metallic crystals',
    ],
    explanation:
      'In-phase overlap (σ bonding) bridges the two nuclei with electron density; out-of-phase overlap (σ* antibonding) creates a nodal plane between the nuclei that destabilizes the bond.',
  },
  'dft-ex-2': {
    question:
      'A plane-wave cutoff of E_cut = 400 eV resolves wavelengths down to ~0.6 Å, far coarser than ~0.01 Å core-electron oscillations. Why does plane-wave DFT still achieve high accuracy?',
    options: [
      'It multiplies the electron mass by 1,000',
      'Pseudopotentials (especially PAW) replace sharp core oscillations with smooth pseudo-wavefunctions while preserving exact all-electron physics',
      'Kohn–Sham equations automatically ignore core electrons as zero',
      'Using only the Γ-point yields infinite spatial resolution',
    ],
    explanation:
      'Pseudopotentials and Blöchl\'s PAW method smooth the core region so valence orbitals converge accurately around E_cut = 400–520 eV while reconstructing all-electron accuracy.',
  },
  'dft-ex-3': {
    question:
      'After optimizing an intended local energy minimum in DFT, vibrational frequency analysis reveals one imaginary mode at −45 cm⁻¹. What is the proper diagnosis and fix?',
    options: [
      'One imaginary mode proves a true minimum—publish as-is',
      'Changing temperature from 0 K to 1,000 K removes the imaginary mode automatically',
      'Suspect a coarse XC integration grid or a shallow symmetry saddle; tighten the grid & optimizer (TightOpt) and displace slightly along the imaginary mode to re-optimize',
      'Converting units from eV to Hartree turns the frequency positive',
    ],
    explanation:
      'True energy minima must have zero imaginary modes (all positive Hessian eigenvalues). Small lingering imaginary modes typically come from coarse numerical grids or symmetry-trapped saddles.',
  },
  'dft-ex-4': {
    question:
      'What is the exact relationship between the DFT total energy E_tot and the sum of occupied Kohn–Sham eigenvalues Σ f_i ε_i?',
    options: [
      'E_tot strictly equals Σ f_i ε_i',
      'E_tot is always larger than Σ f_i ε_i',
      'Σ f_i ε_i double-counts Hartree electron–electron repulsion, so double-counting corrections (−E_H + E_xc − ∫v_xc n dr) must be subtracted to obtain E_tot',
      'Eigenvalues ε_i contain only nuclear–nuclear repulsion E_nn',
    ],
    explanation:
      'Because v_H appears inside each electron\'s effective potential v_eff, summing eigenvalues counts electron–electron repulsion twice and requires exact double-counting subtraction.',
  },
  'md-ex-1': {
    question:
      'In 3D MD, the linear diffusive regime of MSD(t) increases by 1.38 nm² over Δt = 100 ps. Using Einstein\'s 3D relation (MSD = 6Dt), what is the self-diffusivity D?',
    options: [
      '2.30 × 10⁻⁹ m²/s (matching experimental room-temperature water)',
      '1.38 × 10⁻² m²/s',
      '6.00 × 10⁻¹² m²/s',
      '0 m²/s (crystalline solid)',
    ],
    explanation:
      'D = ΔMSD / (6Δt) = (1.38 × 10⁻¹⁸ m²) / (6 × 1.0 × 10⁻¹⁰ s) = 2.30 × 10⁻⁹ m²/s.',
  },
  'md-ex-2': {
    question:
      'A LAMMPS script with `units metal` and `timestep 1.0` crashes immediately with "ERROR: Lost atoms". What is the most likely cause?',
    options: [
      'Out of system RAM due to too many atoms',
      'In `units metal`, the time unit is picoseconds (not fs), so `timestep 1.0` sets a catastrophic 1,000 fs step instead of 1 fs (`0.001`)',
      'Periodic boundaries (p p p) are forbidden in `units metal`',
      '300 K is too cold for MD',
    ],
    explanation:
      'Classic LAMMPS units trap: `units real` uses femtoseconds (`1.0` = 1 fs), whereas `units metal` uses picoseconds (`0.001` = 1 fs; `1.0` = 1,000 fs → instant explosion!).',
  },
  'md-ex-3': {
    question:
      'Why is Particle Mesh Ewald (PME) used instead of a plain cutoff for 1/r electrostatics in MD, and what practical rule applies?',
    options: [
      'Because 1/r decays too slowly for plain cutoffs (causing severe artifacts), PME computes exact periodic electrostatics in O(N log N) via FFT, and total system charge should be kept neutral with counter-ions',
      'PME only accelerates short-range Lennard-Jones repulsion',
      'PME allows increasing Δt up to 100 fs',
      'PME is most accurate when net box charge is +100 e',
    ],
    explanation:
      'Ewald splitting plus reciprocal-space FFT (PME) resolves long-range electrostatics in O(N log N); neutralizing the cell with counter-ions prevents uniform background-charge artifacts.',
  },
  'md-ex-4': {
    question:
      'Which statement accurately describes the Yeh–Hummer finite-size correction when comparing periodic-box MD diffusivity D_PBC(L) against experiment (D_∞)?',
    options: [
      'Small PBC boxes always overestimate diffusivity, so the correction is subtracted',
      'Long-range hydrodynamic self-image interactions systematically underestimate D_PBC(L), so +ξ k_B T / (6πηL) must be added to recover D_∞',
      'Yeh–Hummer applies only to crystal lattice constants',
      'Halving Δt to 0.5 fs completely eliminates PBC finite-size error',
    ],
    explanation:
      'Periodic hydrodynamic image drag depresses apparent liquid diffusivity by 10–30% in small boxes; adding Yeh–Hummer\'s analytic term (or extrapolating vs. 1/L) restores true D_∞.',
  },
  'mc-ex-1': {
    question:
      'In NVT Metropolis Monte Carlo at 298 K (RT ≈ 2.48 kJ/mol), a trial displacement raises energy by ΔE = +5.0 kJ/mol. Roughly what is its acceptance probability?',
    options: [
      '0% (uphill moves are never accepted)',
      '~13% (exp(−5.0 / 2.48) ≈ 0.133)',
      '~50%',
      '100%',
    ],
    explanation:
      'Metropolis accepts moderate uphill moves with probability exp(−ΔE / RT) so the chain escapes local minima and samples the exact Boltzmann distribution.',
  },
  'mc-ex-2': {
    question:
      'When comparing high-pressure GCMC gas adsorption in a MOF/zeolite against gravimetric lab measurements, what conversion is essential?',
    options: [
      'Subtract (pore volume × bulk gas density) from GCMC Absolute uptake to obtain Excess uptake',
      'Multiply GCMC absolute uptake by 2',
      'Re-run GCMC with chemical potential μ fixed to 0',
      'Convert MC steps directly into experimental minutes',
    ],
    explanation:
      'Experiments measure Excess uptake (N_ex = N_abs − V_pore ρ_bulk), whereas GCMC directly counts Absolute molecules inside the pore—the gap grows large at high pressures.',
  },
  'mc-ex-3': {
    question:
      'In standard Metropolis MC, setting a tiny displacement step Δr yields a 99.5% acceptance rate. How should you diagnose this?',
    options: [
      'Optimal efficiency because almost zero moves are rejected',
      'Poor efficiency—particles barely move per step, inflating autocorrelation time; widen Δr to target ~30–50% acceptance',
      'Detailed balance has broken and temperature is diverging',
      'Real-time diffusivity D can now be extracted directly',
    ],
    explanation:
      'Near-100% acceptance means configurations hardly change per sweep; tuning Δr to ~30–50% acceptance maximizes phase-space exploration speed.',
  },
  'cosmo-ex-1': {
    question:
      'For the same solid drug solute, COSMO-RS predicts ln γ∞ = 0.60 in Solvent A and ln γ∞ = 5.20 in Solvent B. Approximately how many times higher is the dilute solubility in Solvent A vs. Solvent B?',
    options: [
      '~2×',
      '~8.7× (5.20 / 0.60)',
      '~100× (exp(5.20 − 0.60) ≈ 99.5)',
      '~1/100×',
    ],
    explanation:
      'Because solid fusion free energy ΔG_fus cancels between solvents, x_A/x_B ≈ γ_B/γ_A = exp(5.20 − 0.60) = e^4.60 ≈ 100×.',
  },
  'cosmo-ex-2': {
    question:
      'What fundamental physical advantage does COSMO-RS hold over Hansen Solubility Parameters (HSP: δ_D, δ_P, δ_H) for hydrogen-bonding solvents?',
    options: [
      'HSP assumes all three parameters equal zero',
      'COSMO-RS distinguishes H-bond donors (σ < 0) from acceptors (σ > 0) asymmetrically via σ-profiles, whereas HSP lumps both into a single δ_H value',
      'COSMO-RS avoids quantum chemistry and uses only boiling points',
      'COSMO-RS predicts absolute solid solubility to 0.1% without melting-point data',
    ],
    explanation:
      'Complementary donor–acceptor pairing (such as chloroform + acetone negative azeotropes) cannot be separated by a single symmetric δ_H but emerges naturally from COSMO-RS σ-profiles.',
  },
  'mlip-ex-1': {
    question:
      'For a 100-atom DFT snapshot, training an MLIP on total energy PLUS all atomic forces (3N) and stress tensor (6) provides how many times more scalar labels than energy alone?',
    options: ['~3×', '~10×', '307× (1 + 300 + 6)', 'Unchanged (1×)'],
    explanation:
      'Each DFT frame delivers 1 energy + 300 force components + 6 stress components (307× richer derivative supervision), explaining the extreme data efficiency of equivariant MLIPs.',
  },
  'mlip-ex-2': {
    question:
      'During high-temperature MLIP-MD, energy suddenly plunges to −10⁵ eV as two atoms overlap below 0.4 Å (bond collapse). What is the most reliable engineering fix?',
    options: [
      'Overlay an analytic short-range nuclear repulsion baseline (ZBL pair potential) onto the MLIP and augment close-contact snapshots via active learning',
      'Shrink the cutoff radius r_c to 1.0 Å',
      'Increase Δt to 10 fs',
      'Replace NVE with a Berendsen thermostat',
    ],
    explanation:
      'Outside training data as r → 0, neural PESs can bend downward into spurious holes; adding a physical ZBL repulsive core prevents unphysical atomic fusion.',
  },
  'mlip-ex-3': {
    question:
      'What is the recommended best practice when applying a pretrained universal foundation MLIP (e.g., MACE-MP-0, CHGNet) to a specialized battery interface or catalyst?',
    options: [
      'Publish zero-shot predictions directly without validation',
      'Fine-tune (transfer-learn) the uMLIP on tens to hundreds of target-specific DFT frames to eliminate systematic softening biases',
      'Randomly re-initialize all weights and train on 10 frames',
      'Avoid uMLIPs because they only support ≤10 atoms',
    ],
    explanation:
      'Pretrained uMLIPs encode broad periodic-table chemistry; lightweight fine-tuning on small target DFT datasets achieves near-DFT accuracy at ~1/10th the data cost of training from scratch.',
  },
  'fem-ex-1': {
    question:
      'In 2.45 GHz (λ₀ ≈ 12.24 cm) microwave FEM of pure water (ε\' = 78), roughly what maximum element size satisfies ≥8 elements per in-medium wavelength (h ≤ λ_m / 8)?',
    options: ['≤ 15 mm', '≤ 1.7 mm (1/8 of λ_m ≈ 13.9 mm)', '≤ 120 mm', '≤ 0.001 mm'],
    explanation:
      'High permittivity compresses wavelength by √78 ≈ 8.83× down to λ_m ≈ 13.9 mm, requiring maximum mesh elements ≤ 1.7 mm inside water.',
  },
  'fem-ex-2': {
    question:
      'COMSOL / FEM aborts immediately with "Failed to find a solution. Singular matrix. / Zero pivot." What is the most common cause?',
    options: [
      'The mesh is too fine',
      'Missing boundary constraints leave a floating shift or rigid-body mode (e.g., no fixed support, no CFD pressure reference, or all-insulated steady heat walls)',
      'Outdated GPU driver',
      'Selecting a rainbow colormap',
    ],
    explanation:
      'Pure Neumann boundaries leave the solution non-unique, making stiffness matrix K singular; verify every physics domain has at least one Dirichlet or Robin reference.',
  },
  'fem-ex-3': {
    question:
      'What is the exact relationship between electric-field skin depth δ and microwave power penetration depth D_p?',
    options: [
      'D_p = δ (identical)',
      'D_p = δ / 2 (heating power scales as |E|², decaying to 1/e in half the distance of field amplitude)',
      'D_p = 2 δ',
      'D_p = δ²',
    ],
    explanation:
      'Since E ∝ exp(−αz) and Q ∝ |E|² ∝ exp(−2αz), power penetration depth D_p = 1/(2α) is strictly half the field skin depth δ = 1/α.',
  },
  'fem-ex-4': {
    question:
      'When halving the mesh size h → h/2 uniformly across a 3D FEM domain, roughly how do DOF count and direct-solver (MUMPS) RAM scale?',
    options: [
      'Both DOFs and RAM simply double (2×)',
      'DOFs jump 8× (2³) and 3D direct-solver RAM jumps ~20–30× due to LU fill-in, motivating iterative solvers (GMRES + AMG) at large scale',
      'DOFs increase 4× while RAM drops by half',
      'DOFs remain unchanged',
    ],
    explanation:
      '3D uniform refinement scales DOFs as h⁻³ (8×) and direct-solver RAM as ~O(DOF^1.55); switch to GMRES + AMG or localized boundary refinement for million-DOF 3D runs.',
  },
  'ml-ex-1': {
    question:
      'In a 1,000-candidate screen with only 20 true hits (2%), a dummy "all-negative" classifier achieves 98% Accuracy. Which metrics expose this trap properly?',
    options: [
      'Accuracy alone is sufficient',
      'Precision, Recall, F1 Score, and PR-AUC',
      'Training sample count N',
      'Wall-clock training time',
    ],
    explanation:
      'The dummy model scores 98% Accuracy yet 0% Recall and F1 = 0 (zero discoveries); imbalanced materials screening requires F1, PR-AUC, or Enrichment Factor.',
  },
  'ml-ex-2': {
    question:
      'How do you prevent data leakage when combining `StandardScaler` with 5-fold cross-validation in scikit-learn?',
    options: [
      'Run `fit_transform()` on the entire dataset first, then split into 5 folds',
      'Wrap `StandardScaler` and the estimator inside a `Pipeline` so mean/std are fit strictly inside each training fold and applied to the validation fold',
      'Fit the scaler on the test set only',
      'Apply `StandardScaler` twice for Random Forests',
    ],
    explanation:
      'Fitting scalers, imputers, or feature selectors before splitting leaks validation statistics into training; always encapsulate preprocessing inside a CV `Pipeline`.',
  },
  'ml-ex-3': {
    question:
      'In Ridge regression w = (XᵀX + λI)⁻¹ Xᵀy, why does +λI dramatically stabilize collinear descriptors from a linear-algebra standpoint?',
    options: [
      'It doubles the number of rows in X',
      'It lifts near-zero eigenvalues of XᵀX above λ, slashing condition number κ and preventing explosive weight variance',
      'It forces irrelevant weights strictly to zero',
      'It automatically maps inputs into a nonlinear kernel space',
    ],
    explanation:
      'Collinearity creates tiny eigenvalues (λ_min ≈ 0) and huge κ; shifting the spectrum by +λ guarantees positive definiteness and stable low-variance solutions.',
  },
  'mi-ex-1': {
    question:
      'Candidate crystal AB has E_f = −0.42 eV/atom, while the competing equimolar mixture of A₂B (−0.30) and AB₂ (−0.60) sits at −0.45 eV/atom. What is E_hull and its synthesis outlook?',
    options: [
      'E_hull = +30 meV/atom (< 50 meV/atom → promising synthesizable metastable candidate)',
      'E_hull = −30 meV/atom',
      'E_hull = +450 meV/atom (unsynthesizable)',
      'E_hull = 0 meV/atom',
    ],
    explanation:
      'E_hull = −0.42 − (−0.45) = +0.030 eV/atom = 30 meV/atom, well within the typical ~50–100 meV/atom synthesizability window.',
  },
  'mi-ex-2': {
    question:
      'What is the primary purpose of evaluating the Applicability Domain (AD) before sending MI candidates to lab synthesis?',
    options: [
      'Flag candidates far outside the training chemical space (via feature distance or predictive σ) to avoid wasting synthesis budget on overconfident extrapolations',
      'Delete training rows to shrink CSV file size',
      'Convert decision trees automatically into neural networks',
      'Eliminate experimental measurement noise',
    ],
    explanation:
      'Reporting AD status or ±σ uncertainty alongside predictions keeps prospective lab campaigns grounded and trustworthy.',
  },
  'mi-ex-3': {
    question:
      'What is the biggest interpretation pitfall when analyzing a trained LightGBM model with TreeSHAP?',
    options: [
      'SHAP values never sum to the model prediction',
      'SHAP reflects correlations used by the trained model—under collinearity, attributions split across correlated descriptors and do not automatically prove physical causality',
      'SHAP cannot be applied to classification tasks',
      'Negative SHAP values indicate corrupted data',
    ],
    explanation:
      'While TreeSHAP satisfies exact local additivity, it explains model dependence rather than causal physics; audit findings with domain theory or controlled validation.',
  },
  'math-ex-1': {
    question:
      'You save N = 10,000 MD frames spaced by Δt = 1 ps, with observable autocorrelation τ_corr = 24.5 ps (statistical inefficiency g = 1 + 2τ/Δt = 50). What are N_eff and the naive error underestimation factor?',
    options: [
      'N_eff = 10,000 (no underestimation)',
      'N_eff = 200 effective samples; naive s/√N underestimates true error bars by ~7.1× (√50)',
      'N_eff = 500,000',
      'N_eff = 50',
    ],
    explanation:
      'N_eff = N / g = 10,000 / 50 = 200, so true SE is √50 ≈ 7.07× larger than naive SE. Saving frames more frequently does not reduce true statistical error—longer simulation time does.',
  },
  'math-ex-2': {
    question:
      'Why does Automatic Differentiation (PyTorch / JAX) vastly outperform finite differences for MLIP forces and PINN PDE residuals?',
    options: [
      'It applies the exact chain rule on the compute graph without truncation/roundoff error, computing gradients for millions of weights or all 3N coordinates in a single reverse pass',
      'It sets all derivatives to zero for speed',
      'It automatically turns step functions into quadratics',
      'It uses zero GPU memory',
    ],
    explanation:
      'Reverse-mode autodiff delivers machine-precision exact gradients in O(1) backward sweeps rather than 6N noisy finite-difference evaluations.',
  },
  'math-ex-3': {
    question:
      'Which statement is true for an ill-conditioned linear system Ax = b with condition number κ₂(A) = σ_max / σ_min = 10¹⁰?',
    options: [
      'Even double precision (~16 digits) can lose ~10 digits of accuracy and unpreconditioned gradient solvers stall, making nondimensionalization, preconditioning, or L2 regularization essential',
      'Larger κ₂ makes iterative solvers converge in 1 step',
      'Diagonal matrices always have infinite κ₂',
      'Input perturbations in b shrink by 10⁻¹⁰ in x',
    ],
    explanation:
      'κ(A) ≈ 10^k bounds worst-case relative error amplification; proper scaling, AMG/ILU preconditioning, and regularization tame ill-conditioning.',
  },
  'neb-ex-1': {
    question:
      'At 298.15 K (k_B T ≈ 0.0257 eV), a catalyst modification lowers the activation barrier ΔG‡ by just 0.10 eV (~2.3 kcal/mol). By roughly what factor does the Eyring rate constant k increase?',
    options: ['~1.1×', '~4×', '~49× (exp(0.10 / 0.0257) ≈ 49)', '~10,000×'],
    explanation:
      'Because ΔG‡ enters exponentially in Eyring TST, every 0.059 eV (1.36 kcal/mol) drop raises k by 10×—a 0.10 eV reduction accelerates the reaction ~49-fold.',
  },
  'cgmd-ex-1': {
    question:
      'In DPD at ρ = 3 with like-bead repulsion a_ii = 25, what cross-repulsion a_ij reproduces Flory–Huggins χ = 4.3 via Groot–Warren (χ ≈ 0.286 Δa)?',
    options: ['25.0', '29.3', '40.0 (25 + 4.3 / 0.286)', '100.0'],
    explanation:
      'Δa = χ / 0.286 ≈ 4.3 / 0.286 ≈ 15.0, giving a_ij = 25 + 15.0 = 40.0.',
  },
  'cgmd-ex-2': {
    question:
      'What is the technique for reconstructing all-atom coordinates inside a microsecond-equilibrated Martini coarse-grained structure to analyze H-bonds and atomistic details?',
    options: [
      'Backmapping (Reverse Coarse-Graining)',
      'Mesh Independence Study',
      'Detailed Balance',
      'Singular Value Decomposition (SVD)',
    ],
    explanation:
      'Backmapping projects atomistic templates into equilibrated CG beads followed by soft-core energy minimization and gently restrained AA-MD relaxation.',
  },
  'surr-ex-1': {
    question:
      'A POD-ROM snapshot matrix has singular values σ = [100, 30, 10, 2, 0.5] (all others 0). Retaining only the top r = 3 modes yields approximately what energy capture η(3) and relative L₂ error?',
    options: [
      '50% energy capture, 50% error',
      '99.96% energy capture, ~2.0% relative L₂ error',
      '70% energy capture, 30% error',
      '100.00% capture, 0% error',
    ],
    explanation:
      '∑σ_i² = 11,004.25; top-3 energy = 11,000 (99.96%), leaving relative L₂ error √(4.25/11004.25) ≈ 1.96% in just 3 dimensions.',
  },
  'piml-ex-1': {
    question:
      'On x ∈ [0, 1] with Dirichlet BCs u(0) = 20 and u(1) = 100, which Lagaris hard-BC trial solution enforces exact zero boundary error for ANY neural network N(x; θ)?',
    options: [
      'u_t(x; θ) = N(x; θ)',
      'u_t(x; θ) = 20 + 80x + x(1 − x) N(x; θ)',
      'u_t(x; θ) = 120 + N(x; θ)',
      'u_t(x; θ) = x² N(x; θ)',
    ],
    explanation:
      'A(x) = 20 + 80x matches both endpoints while D(x) = x(1 − x) vanishes at x = 0 and x = 1, locking BCs to machine precision without penalty weights.',
  },
  'piml-ex-2': {
    question:
      'Which statement accurately combines WHY Hamiltonian Neural Networks (HNNs) conserve energy with their key practical limitation?',
    options: [
      'dH_θ/dt = (∂H_θ/∂q)(∂H_θ/∂p) − (∂H_θ/∂p)(∂H_θ/∂q) ≡ 0 holds identically for any weights θ; however, forcing pure HNNs onto frictional/dissipative systems contradicts physics and requires dissipative extensions',
      'HNNs reset velocities to zero every step',
      'HNNs become more accurate as friction increases',
      'HNNs do not require canonical coordinates (q, p)',
    ],
    explanation:
      'Symplectic structure guarantees exact conservation on conservative dynamics, whereas dissipative/driven systems need Dissipative or Port-Hamiltonian NNs.',
  },
  'gen-ex-1': {
    question:
      'Which set of computational-science energy benchmarks is accurately matched?',
    options: [
      '1 kcal/mol ≈ 4.184 kJ/mol ≈ 43.4 meV · Room-T RT(298 K) ≈ 0.59 kcal/mol ≈ 25.7 meV · 1 Hartree ≈ 27.21 eV',
      '1 kcal/mol ≈ 27.21 eV · RT ≈ 100 eV · 1 Ha ≈ 1 kJ/mol',
      '1 kcal/mol ≈ 1 eV · RT ≈ 1 Ha',
      '1 kcal/mol ≈ 0.001 kJ/mol · 1 Ha ≈ 0.5 eV',
    ],
    explanation:
      'Essential multiscale energy conversions: RT(298 K) ≈ 25.7 meV ≈ 2.48 kJ/mol, chemical accuracy 1 kcal/mol ≈ 4.184 kJ/mol ≈ 43.4 meV, and 1 Ha = 2 Ry ≈ 27.211 eV.',
  },
};
