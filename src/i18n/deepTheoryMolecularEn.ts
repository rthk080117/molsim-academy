import { DeepChapter } from '../components/DeepTheorySection';

export const DEEP_THEORY_MOLECULAR_EN: Record<string, DeepChapter> = {
  // =========================================================================
  // 1. DFT (dftTheory.ts) — 11 chapters
  // =========================================================================
  'dft-beg-accuracy': {
    id: 'dft-beg-accuracy',
    title: 'What Can DFT Predict and How Accurate Is It? (Typical Errors vs. Experiment)',
    paragraphs: [
      'Density Functional Theory (DFT) predicts bond lengths and molecular/crystal geometries, reaction energetics, electronic character (metal, semiconductor, or insulator), optical absorption spectra, and catalytic surface adsorption solely from atomic numbers and initial coordinates—before any synthesis is performed.',
      'However, DFT is not a universal black box: each target property has distinct strengths, weaknesses, and typical error bars. In research and industrial practice, one selects the exchange-correlation functional (Jacob\'s ladder) and empirical or physics-based corrections with the error benchmarks below in mind.',
    ],
    table: {
      headers: ['Target Property', 'Typical Error of Standard GGA (PBE)', 'Accuracy with Hybrid / Corrections', 'Practical Caveats'],
      rows: [
        ['Covalent bond lengths & crystal lattice constants', '±0.01–0.03 Å (1–2% error)', '±0.005–0.01 Å (extremely high accuracy)', 'Geometry optimization of molecules and crystals is standard DFT\'s greatest strength'],
        ['Reaction enthalpies & activation barriers', '±0.2–0.4 eV (5–10 kcal/mol)', '±0.05–0.15 eV (1–3 kcal/mol)', 'PBE systematically underestimates barriers; hybrids or ωB97X-D are recommended for quantitative work'],
        ['Semiconductor band gaps', '30–50% underestimation (can falsely predict metals)', '±0.1–0.2 eV with HSE06 or GW', 'Driven primarily by self-interaction error (SIE); never use raw PBE band gaps quantitatively'],
        ['Intermolecular forces & layered materials (vdW)', 'Virtually uncaptured (no long-range attraction)', 'High accuracy with DFT-D3/D4 or r²SCAN+rVV10', 'Dispersion corrections are mandatory for organic crystals, graphite, and solvent/surface adsorption'],
        ['Vibrational frequencies (IR / Raman)', 'Systematic offset of a few percent', 'Close agreement with harmonic scaling factors (0.96–0.98)', 'Anharmonicity and finite-temperature corrections are beneficial'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Computational Cost and Hardware Intuition',
      text: 'Standard DFT scales approximately as the cube of the number of electrons, O(N³). Optimizing a 10-atom organic molecule takes only minutes on a laptop, whereas a 100–300 atom catalytic slab or battery interface requires hours to days on a multi-core server or supercomputer. Consequently, the modern standard workflow for simulating thousands of atoms over long timescales is to generate DFT reference data and bridge to a Machine Learning Interatomic Potential (MLIP).',
    },
  },

  'dft-beg-basis': {
    id: 'dft-beg-basis',
    title: 'Basis Sets (Atomic Orbitals vs. Plane Waves) and Intuition Behind Pseudopotentials',
    paragraphs: [
      'To represent continuous electronic wavefunctions (orbitals) on a computer, they must be expanded as linear combinations of predefined basis functions. Depending on whether the target is an isolated molecule or an infinitely periodic crystal, two fundamentally different basis paradigms are used.',
    ],
    bullets: [
      {
        lead: 'Gaussian-Type Orbitals (GTOs: ORCA, Gaussian, etc.)',
        text: 'Bell-shaped Gaussian functions are centered on each atomic nucleus. Because no computational effort is wasted on vacuum regions, GTOs are vastly faster for isolated molecules, drug discovery, and COSMO calculations (e.g., systematically improving accuracy via def2-SVP → def2-TZVP → def2-QZVP).',
      },
      {
        lead: 'Plane-Wave Basis (PW: VASP, Quantum ESPRESSO, etc.)',
        text: 'Sine and cosine waves of varying wavelengths fill the entire periodic boundary condition (PBC) simulation box. Accuracy is systematically controlled by a single parameter—the cutoff energy E_cut—making plane waves the standard for crystals, metals, and catalytic slabs.',
      },
      {
        lead: 'Pseudopotentials (Smart Treatment of Core Electrons)',
        text: 'Chemical bonding and material properties are governed by outermost valence electrons, while tightly bound core electrons near the nucleus remain almost invariant across chemical environments. Replacing the sharp nuclear potential and core electrons with a smooth effective potential (e.g., via the PAW method) drastically reduces the plane-wave basis size.',
      },
    ],
    table: {
      headers: ['Basis Set Notation Component', 'Physical Meaning (Intuition)', 'When Is It Essential?'],
      rows: [
        ['SZ / DZ / TZ / QZ (e.g., SVP, TZVP, QZVP)', 'Number of basis functions per valence orbital (2×, 3×, 4× resolution)', 'DZ (def2-SVP) for geometry optimization; TZ (def2-TZVP) or higher is standard for accurate energies'],
        ['Polarization functions: (d,p), *, P (e.g., 6-31G(d,p), def2-TZVP)', 'Adds p orbitals to s and d orbitals to p to capture electron cloud distortion/bending', 'Mandatory for chemical bonding, transition states, and dipole moments (omission severely distorts geometries)'],
        ['Diffuse functions: +, ++, aug-, ma- (e.g., 6-311++G**, aug-cc-pVTZ)', 'Adds slowly decaying Gaussians extending far from the nucleus', 'Strictly required for anions (e.g., F⁻), excited states, weak hydrogen bonds, and polarizabilities'],
        ['Plane-wave E_cut (e.g., 400–600 eV)', 'Kinetic energy ceiling incorporating short-wavelength oscillations (single-parameter control)', 'Standard for periodic crystals, metals, and catalytic slabs (inherently zero BSSE)'],
      ],
    },
  },

  'dft-beg-workflow': {
    id: 'dft-beg-workflow',
    title: 'Standard 5-Step Practical DFT Workflow',
    bullets: [
      {
        lead: '1. Initial Structure, Symmetry, Charge, and Spin Setup',
        text: 'Correctly specify the net molecular charge and spin multiplicity (closed-shell singlet vs. radical doublet, or magnetic state of transition metals). Errors here yield an entirely different physical system.',
      },
      {
        lead: '2. Single-Point Calculation and Convergence Tests (E_cut & k-points)',
        text: 'For periodic systems, progressively increase the plane-wave cutoff and k-point mesh until total energy differences converge to within < 1 meV/atom.',
      },
      {
        lead: '3. Geometry Optimization',
        text: 'Relax atomic coordinates (and lattice vectors when needed) until the Hellmann-Feynman forces on all atoms fall below 0.01–0.02 eV/Å.',
      },
      {
        lead: '4. Vibrational Frequency Analysis (Imaginary Frequency Check)',
        text: 'Confirm that a true local minimum has all real frequencies, whereas a first-order transition state (saddle point) exhibits exactly one imaginary frequency along the reaction coordinate.',
      },
      {
        lead: '5. Property Extraction & Multiscale Handoff',
        text: 'Pass computed electron densities, DOS, partial charges, .cosmo files, or energy/force datasets downstream to classical MD force fields, COSMO-RS, MLIPs, or FEM models.',
      },
    ],
  },

  'dft-beg-burke-lament': {
    id: 'dft-beg-burke-lament',
    title: 'Lessons from Burke (2012): The Pitfall of Functional Selection (Alphabet Soup Problem)',
    paragraphs: [
      'Kieron Burke\'s landmark perspective (J. Chem. Phys. 136, 150901, 2012) celebrates DFT\'s explosive growth to over 10,000 publications per year while candidly documenting users\' practical frustrations (Table I: Users\' Lament) and issuing a stark warning against the proliferation of hundreds of functionals ("Alphabet Soup").',
      'In practice, two workhorse functionals dominate the literature: the hybrid functional B3LYP in molecular chemistry and the non-empirical GGA PBE in solid-state physics and materials science (Burke 2012, Fig. 1).',
    ],
    callout: {
      tone: 'amber',
      title: '"Functional Shopping" Is Not First-Principles Calculation (Burke, 2012, Sec. VIII)',
      text: 'Blindly trying functional after functional until one matches a target experimental number constitutes the "worst form of empiricism" and destroys predictive power. The golden rule is to default to well-established standard functionals (e.g., PBE / r²SCAN for materials, B3LYP-D3 / ωB97X-D for molecules) and deviate only when a clear physical justification can be articulated.',
    },
  },

  'dft-int-hk-ks': {
    id: 'dft-int-hk-ks',
    title: 'Proof Structure of the Hohenberg-Kohn Theorems and the Kohn-Sham Auxiliary System',
    paragraphs: [
      'The first Hohenberg-Kohn theorem is proved by a remarkably concise reductio ad absurdum. Suppose two external potentials v₁(r) and v₂(r), differing by more than an additive constant, yielded the same non-degenerate ground-state electron density ρ(r). Applying the variational principle to their respective Hamiltonians H₁, H₂ and ground-state wavefunctions Ψ₁, Ψ₂ immediately leads to the contradiction E₁ + E₂ < E₁ + E₂. Thus, the electron density ρ(r) uniquely determines the external potential, and hence the Hamiltonian and all excited states.',
      'However, because the exact interacting kinetic energy functional T[ρ] is unknown in explicit form, direct density approximations such as Thomas-Fermi theory fail even to bind molecules. Kohn and Sham (1965) introduced a fictitious non-interacting fermion system sharing the exact ground-state density ρ(r), isolating the dominant kinetic contribution as an exact single-particle orbital sum T_s[ρ] and absorbing both the small residual (T − T_s) and all non-classical electron-electron interactions into E_xc[ρ], thereby unlocking practical quantum-chemical accuracy.',
    ],
    formulas: [
      {
        label: 'Kohn-Sham Single-Electron Equation and Effective Potential',
        tex: '\\left[ -\\frac{\\hbar^2}{2m_e}\\nabla^2 + v_{\\mathrm{ext}}(\\mathbf{r}) + v_H[\\rho](\\mathbf{r}) + v_{xc}[\\rho](\\mathbf{r}) \\right]\\psi_i(\\mathbf{r}) = \\varepsilon_i \\psi_i(\\mathbf{r})',
        legend: [
          { symbol: 'v_H(\\mathbf{r}) = \\int \\frac{\\rho(\\mathbf{r}\')}{|\\mathbf{r}-\\mathbf{r}\'|}d\\mathbf{r}\'', meaning: 'Classical Hartree electrostatic potential (mean-field Coulomb repulsion between electron clouds)' },
          { symbol: 'v_{xc}(\\mathbf{r}) = \\frac{\\delta E_{xc}[\\rho]}{\\delta \\rho(\\mathbf{r})}', meaning: 'Functional derivative of the exchange-correlation energy (Pauli exclusion + many-body correlation + kinetic residual)' },
        ],
      },
      {
        label: 'Electron Density Construction and Hellmann-Feynman Interatomic Forces',
        tex: '\\rho(\\mathbf{r}) = \\sum_{i=1}^{N_{\\mathrm{occ}}} f_i |\\psi_i(\\mathbf{r})|^2, \\qquad \\mathbf{F}_I = -\\frac{\\partial E}{\\partial \\mathbf{R}_I} = -\\langle \\Psi | \\frac{\\partial \\hat{H}}{\\partial \\mathbf{R}_I} | \\Psi \\rangle',
        legend: [
          { symbol: 'f_i', meaning: 'Occupation number of orbital i (smoothed continuously between 0 and 1 near the Fermi level via smearing in metals)' },
          { symbol: '\\mathbf{F}_I', meaning: 'Force acting on nucleus I; when atom-centered basis functions (e.g., GTOs) move with nuclei, Pulay force corrections are required' },
        ],
      },
    ],
  },

  'dft-int-pw-kpoints': {
    id: 'dft-int-pw-kpoints',
    title: 'Three Core Numerical Parameters of Periodic DFT: E_cut, k-Point Sampling, and Smearing',
    paragraphs: [
      'Under periodic boundary conditions (PBC), Bloch\'s theorem expresses electronic wavefunctions as plane-wave expansions indexed by the wavevector k inside the first Brillouin zone and reciprocal lattice vectors G. Accuracy and computational cost are governed by three principal numerical parameters.',
    ],
    formulas: [
      {
        label: 'Bloch Wavefunction and Plane-Wave Cutoff Criterion',
        tex: '\\psi_{n\\mathbf{k}}(\\mathbf{r}) = e^{i\\mathbf{k}\\cdot\\mathbf{r}} \\sum_{\\mathbf{G}} c_{n,\\mathbf{k}+\\mathbf{G}} e^{i\\mathbf{G}\\cdot\\mathbf{r}}, \\qquad \\frac{\\hbar^2}{2m_e}|\\mathbf{k}+\\mathbf{G}|^2 \\le E_{\\mathrm{cut}}',
        legend: [
          { symbol: 'E_{\\mathrm{cut}}', meaning: 'Plane-wave cutoff energy (typically 400–600 eV with PAW; ~1.3× higher is required for accurate stress tensors and cell optimization)' },
          { symbol: '\\mathbf{k}', meaning: 'Brillouin-zone sampling points in reciprocal space (commonly generated via Monkhorst-Pack meshes)' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Inverse Scaling Between k-Point Density and Cell Size',
        text: 'Larger real-space cell lengths L correspond to smaller reciprocal-space dimensions (2π/L), reducing the required number of k-points. Typical guidelines are k·L ≈ 30–50 Å for metals, k·L ≈ 20–30 Å for semiconductors/insulators, and Γ-point only (1×1×1) for isolated molecules or large supercells.',
      },
      {
        lead: 'Smearing (Thermal Smoothing of Orbital Occupations)',
        text: 'In metals, band occupations drop discontinuously from 1 to 0 across the Fermi surface, hindering k-point integration and SCF convergence. Methfessel-Paxton smearing (preferred for forces and structural relaxations in metals) or Gaussian/Fermi-Dirac smearing (width σ ≈ 0.05–0.2 eV) smooths the discontinuity, with final energies extrapolated to σ → 0.',
      },
      {
        lead: 'DIIS / Pulay Mixing and Kerker Preconditioning',
        text: 'Because simple linear density mixing α suffers from long-wavelength charge sloshing instabilities, production codes combine Pulay (DIIS) mixing—least-squares combination of prior residual vectors—with Kerker preconditioning q²/(q² + q₀²) to damp the 1/q² Coulomb divergence at q → 0 and achieve rapid SCF convergence.',
      },
    ],
  },

  'dft-int-gto-bsse': {
    id: 'dft-int-gto-bsse',
    title: 'Molecular Gaussian Basis Sets (GTOs) and Basis Set Superposition Error (BSSE)',
    paragraphs: [
      'Molecular quantum chemistry codes (ORCA, Gaussian, etc.) employ contracted Gaussian-type basis sets such as Pople (6-311++G(d,p)), Karlsruhe (def2-TZVP), and Dunning correlation-consistent (cc-pVTZ) families. For anions, hydrogen-bonded complexes, and non-covalent interactions, diffuse functions (+ or ma-) and polarization functions (d, p) are essential.',
    ],
    callout: {
      tone: 'amber',
      title: 'Basis Set Superposition Error (BSSE) and Counterpoise Correction',
      text: 'When computing the binding energy of a dimer AB with a finite basis set, monomer A artificially "borrows" basis functions centered on B to lower its energy, systematically overestimating binding energies (BSSE). This is mitigated by using sufficiently large basis sets (def2-TZVP or better) or applying the Boys-Bernardi counterpoise correction, where each monomer is evaluated in the presence of the partner\'s ghost basis functions (zero nuclear charge and zero electrons).',
    },
    table: {
      headers: ['Major Basis Set Family', 'Representative Progression (Low → High)', 'Design Philosophy & Traits', 'Recommended Use Cases'],
      rows: [
        ['Pople family (historical standard)', 'STO-3G → 6-31G(d) → 6-311++G(d,p)', '6-primitive core with 3-1-1 valence split; high compatibility with legacy literature', 'Preliminary organic studies and reproducing older B3LYP literature'],
        ['Karlsruhe def2 family (modern DFT workhorse)', 'def2-SVP → def2-TZVP → def2-QZVP', 'Consistently optimized across H–Rn; outstanding accuracy/cost ratio and RI auxiliary bases', 'First choice for modern molecular DFT and COSMO-RS in ORCA / TURBOMOLE'],
        ['Dunning correlation-consistent family', 'cc-pVDZ → cc-pVTZ → aug-cc-pVQZ', 'Strictly engineered for complete basis set (CBS) extrapolation of correlation energy', 'High-accuracy CCSD(T), MP2, and double-hybrid benchmarks'],
        ['Plane waves + PAW (periodic)', 'E_cut = 300 → 500 → 700 eV', 'Position-independent basis yields zero BSSE and zero Pulay forces; single-parameter convergence', 'Crystals, metals, catalytic surfaces, and battery materials in VASP / Quantum ESPRESSO'],
      ],
    },
  },

  'dft-int-pbe-becke-benchmarks': {
    id: 'dft-int-pbe-becke-benchmarks',
    title: 'Original Papers on PBE (1996) and Becke 3-Parameter Hybrid (1993): Formulation & Benchmarks',
    paragraphs: [
      'The two pillars of modern DFT—PBE (Perdew, Burke, & Ernzerhof, Phys. Rev. Lett. 77, 3865, 1996) and hybrid functionals (Becke, J. Chem. Phys. 98, 5648, 1993)—arose from contrasting design philosophies: strictly non-empirical derivation from fundamental physical constants versus adiabatic connection with minimal empirical fitting.',
      'PBE resolved six shortcomings of PW91 (overly intricate derivation, excessive parameters, non-smooth potentials hindering pseudopotential generation, high-density limit failure, degraded uniform-electron-gas linear response, etc.) using only fundamental physical constants beyond the uniform electron gas. Conversely, Becke (1993) leveraged the exact-exchange λ = 0 limit of the adiabatic connection formula to introduce 20% exact Hartree-Fock exchange in a three-parameter functional (Eq. 2), cutting molecular thermochemical errors in half and laying the direct foundation for B3LYP.',
    ],
    formulas: [
      {
        label: 'PBE (1996) Eq. (14): Non-Empirical Exchange Enhancement Factor F_X(s) (Uniquely Fixed by Lieb-Oxford Bound & Linear Response)',
        tex: 'F_X(s) = 1 + \\kappa - \\frac{\\kappa}{1 + \\mu s^2 / \\kappa}, \\qquad \\kappa = 0.804, \\quad \\mu = \\beta\\frac{\\pi^2}{3} \\approx 0.21951',
        legend: [
          { symbol: 's = |\\nabla n| / (2 k_F n)', meaning: 'Dimensionless reduced density gradient (typically 0 ≤ s ≤ 3 in real chemical systems)' },
          { symbol: '\\kappa = 0.804', meaning: 'Non-empirical constant rigorously satisfying the Lieb-Oxford bound F_X(s) ≤ 1.804' },
        ],
      },
      {
        label: 'Becke (1993) Eqs. (2)–(3): Three-Parameter Hybrid Exchange-Correlation Functional',
        tex: 'E_{xc} = E_{xc}^{\\mathrm{LSDA}} + a_0\\!\\left(E_x^{\\mathrm{exact}} - E_x^{\\mathrm{LSDA}}\\right) + a_X \\Delta E_x^{\\mathrm{B88}} + a_C \\Delta E_c^{\\mathrm{PW91}} \\quad (a_0 = 0.20,\\; a_X = 0.72,\\; a_C = 0.81)',
        legend: [
          { symbol: 'a_0 = 0.20', meaning: 'Least-squares optimum across the G1 dataset (56 atomization energies, 42 ionization potentials, 8 proton affinities, 10 atomic total energies); origin of the 20% HF exchange in B3LYP' },
        ],
      },
    ],
    table: {
      headers: ['Method (Original Benchmark Source)', 'Atomization Energy MAE (kcal/mol)', 'Ionization Potential MAE (eV)', 'Key Findings in Original Papers'],
      rows: [
        ['UHF (PBE 1996 Table I, 20 molecules)', '71.2', '—', 'Completely lacks electron correlation, severely underestimating bond energies'],
        ['LSD / LDA (PBE 1996 Table I, 20 molecules)', '31.4', '—', 'Overbinds molecular bonds by roughly 1 eV/bond (systematic overbinding)'],
        ['PW91 / PBE (PBE 1996 Table I, 20 molecules)', '8.0 (PW91) / 7.9 (PBE)', '—', 'Cuts LSD error by 4× with zero empirical parameters; standard for solids and metals'],
        ['Pure GGA (Becke 1993 Table V, G1 56 molecules)', '5.7', '0.15', 'Slight residual overbinding persists for non-hydrides'],
        ['Becke 3-Parameter Hybrid (Becke 1993 Table V)', '2.4', '0.14', '20% exact exchange halves GGA error, approaching chemical accuracy (~2 kcal/mol)'],
        ['Ab initio G2 theory (Becke 1993 Table V reference)', '1.2', '0.05', 'High-accuracy wavefunction method, but cost escalates steeply with system size'],
      ],
    },
  },

  'dft-adv-levy-adiabatic': {
    id: 'dft-adv-levy-adiabatic',
    title: 'Levy-Lieb Constrained Search and the Adiabatic Connection (Exact Physics of the XC Hole)',
    paragraphs: [
      'The original Hohenberg-Kohn theorem required densities to be v-representable (ground-state densities of some external potential). Levy (1979) and Lieb (1983) bypassed this restriction via a two-step constrained search over all antisymmetric N-electron wavefunctions Ψ yielding any N-representable density ρ, minimizing ⟨Ψ|T̂ + V̂_ee|Ψ⟩ and establishing a rigorous variational foundation that naturally accommodates degenerate ground states.',
      'Furthermore, continuously switching on the electron-electron interaction λ V̂_ee for λ ∈ [0, 1] while holding the density ρ(r) fixed via an external potential v_λ(r) yields the Adiabatic Connection formula. It expresses the exact exchange-correlation energy E_xc[ρ] as the Coulomb integral with the λ-averaged exchange-correlation hole n_xc(r, r\'), providing the rigorous theoretical justification for hybrid functionals interpolating between λ = 0 (exact Hartree-Fock exchange) and λ = 1 (semilocal DFT) (Becke, 1993).',
    ],
    formulas: [
      {
        label: 'Levy-Lieb Universal Functional and Adiabatic Connection Formula',
        tex: 'F_{\\mathrm{LL}}[\\rho] = \\min_{\\Psi \\to \\rho} \\langle \\Psi | \\hat{T} + \\hat{V}_{ee} | \\Psi \\rangle, \\qquad E_{xc}[\\rho] = \\int_0^1 \\! d\\lambda \\; \\langle \\Psi_\\lambda | \\hat{V}_{ee} | \\Psi_\\lambda \\rangle - E_H[\\rho]',
        legend: [
          { symbol: '\\Psi_\\lambda', meaning: 'Ground-state wavefunction reproducing the true density ρ(r) at interaction strength λ (λ = 0 is the Kohn-Sham determinant; λ = 1 is the fully interacting system)' },
          { symbol: '\\int n_{xc}(\\mathbf{r}, \\mathbf{r}\') d\\mathbf{r}\' = -1', meaning: 'Exact sum rule of the exchange-correlation hole (precisely one electron of charge is depleted around any reference electron)' },
        ],
      },
    ],
  },

  'dft-adv-sie-dftu-tddft': {
    id: 'dft-adv-sie-dftu-tddft',
    title: 'Self-Interaction Error (SIE), Fractional-Charge Linearity, DFT+U, TD-DFT, and DFPT',
    paragraphs: [
      'In exact DFT, total energy E(N) as a function of continuous electron number N is strictly piecewise linear between integer N, with a derivative discontinuity Δ_xc at integer values. In LDA and GGA, however, even a one-electron system fails to cancel its self-Hartree repulsion via the approximate exchange term (self-interaction error, SIE), making E(N) spuriously convex. This delocalization error is the root cause of underestimated band gaps, broken charge-transfer excitations, and erroneous metallic predictions for localized 3d/4f transition-metal oxides.',
    ],
    formulas: [
      {
        label: 'Dudarev-Type DFT+U (Hubbard Correction for Localized d/f Orbitals)',
        tex: 'E_{\\mathrm{DFT}+U} = E_{\\mathrm{DFT}} + \\frac{U_{\\mathrm{eff}}}{2} \\sum_{I, \\sigma} \\mathrm{Tr}\\!\\left[ \\mathbf{n}^{I\\sigma}(\\mathbf{1} - \\mathbf{n}^{I\\sigma}) \\right]',
        legend: [
          { symbol: '\\mathbf{n}^{I\\sigma}', meaning: 'Localized d/f orbital occupation matrix at atomic site I and spin σ; the penalty vanishes when eigenvalues approach integer 0 or 1, promoting localization' },
          { symbol: 'U_{\\mathrm{eff}} = U - J', meaning: 'Effective on-site Coulomb repulsion parameter, determinable from first principles via linear-response theory (Cococcioni & de Gironcoli)' },
        ],
      },
      {
        label: 'Grimme DFT-D3 Dispersion Correction and TD-DFT Linear Response (Casida Equation)',
        tex: 'E_{\\mathrm{disp}}^{\\mathrm{D3}} = -\\sum_{A<B}\\sum_{n=6,8} s_n \\frac{C_n^{AB}}{R_{AB}^n} f_{d,n}(R_{AB}), \\qquad \\begin{pmatrix} \\mathbf{A} & \\mathbf{B} \\\\ \\mathbf{B}^* & \\mathbf{A}^* \\end{pmatrix} \\begin{pmatrix} \\mathbf{X} \\\\ \\mathbf{Y} \\end{pmatrix} = \\omega \\begin{pmatrix} \\mathbf{1} & \\mathbf{0} \\\\ \\mathbf{0} & -\\mathbf{1} \\end{pmatrix} \\begin{pmatrix} \\mathbf{X} \\\\ \\mathbf{Y} \\end{pmatrix}',
        legend: [
          { symbol: 'C_6^{AB}, C_8^{AB}', meaning: 'Coordination-number-dependent dispersion coefficients; f_{d,n} is a damping function preventing short-range divergence (Becke-Johnson damping D3(BJ) is standard)' },
          { symbol: '\\omega', meaning: 'Vertical electronic excitation energies obtained from the TD-DFT Casida eigenvalue problem (UV-Vis absorption and fluorescence spectra)' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Range-Separated Hybrids (HSE06 / ωB97X-D)',
        text: 'Split the Coulomb operator 1/r into short-range erfc(μr)/r and long-range erf(μr)/r components. For molecular charge-transfer excitations, ωB97X-D employs 100% long-range HF exchange; for periodic solids (metals and semiconductors), HSE06 mixes 25% short-range HF exchange while screening out the computationally prohibitive long-range HF divergence.',
      },
      {
        lead: 'DFPT (Density Functional Perturbation Theory)',
        text: 'Solves directly for the first-order linear response of Kohn-Sham orbitals to atomic displacements or electric fields. Without constructing large supercells for finite differences, DFPT computes phonon dispersion at arbitrary wavevectors q, dielectric tensors ε_∞, Born effective charges, and Raman intensities.',
      },
      {
        lead: 'RPA and Double Hybrids (5th Rung of Jacob\'s Ladder)',
        text: 'Incorporate unoccupied (virtual) Kohn-Sham orbitals to evaluate MP2 correlation or the Random Phase Approximation (RPA). Despite O(N⁴–N⁵) scaling, they deliver exceptional accuracy for long-range dispersion, metal-surface adsorption, and polymorph energetics, serving increasingly as references for Δ-learning MLIPs.',
      },
    ],
    table: {
      headers: ['Representative Functional (Ladder Rung)', 'HF Exchange Mix', 'Dispersion Correction', 'Strengths & Typical Accuracy', 'Weaknesses & Cost'],
      rows: [
        ['LDA / LSDA (Rung 1)', '0%', 'None', 'Uniform metals & qualitative structural trends (very fast)', 'Overbinds molecules by ~30 kcal/mol'],
        ['PBE (Rung 2 GGA)', '0%', 'D3(BJ) recommended', 'Non-empirical standard for solids, metals, and catalytic slabs', 'Underestimates band gaps by 30–50% and reaction barriers'],
        ['r²SCAN (Rung 3 meta-GGA)', '0% (uses kinetic density τ)', '+rVV10 / D4', 'Markedly improves geometries, phase stability, and reaction energies at GGA-like cost', 'Requires somewhat denser integration grids'],
        ['B3LYP-D3 (Rung 4 Hybrid)', '20% (global)', 'D3(BJ) mandatory', 'Workhorse for organic thermochemistry, geometries, and IR (MAE ~2.4 kcal/mol)', 'Poor for charge-transfer excitations and metallic solids'],
        ['HSE06 (Rung 4 Screened Hybrid)', '25% short-range / 0% long-range', 'Compatible with D3', 'Accurate semiconductor & oxide band gaps (Si ≈ 1.14 eV)', '10–50× heavier than PBE in plane-wave calculations'],
        ['ωB97X-D (Rung 4 Long-Range Hybrid)', '22% short → 100% long-range', 'Built-in D2/D3', 'Top-tier for reaction barriers, non-covalent binding, and charge-transfer TD-DFT', 'Prohibitively expensive for periodic solids'],
        ['B2PLYP-D3 (Rung 5 Double Hybrid)', '53% HF + 27% MP2', 'D3(BJ)', 'Molecular reference energies approaching chemical accuracy (~1 kcal/mol)', 'O(N⁵) scaling; requires large basis sets (QZVP)'],
      ],
    },
  },

  'dft-adv-hk-ks-original': {
    id: 'dft-adv-hk-ks-original',
    title: 'Core Mathematics of the Seminal Papers: HK (1964) Gradient Limits, KS (1965) 2/3 Factor & Proof Note, and Burke (2012) Gap Theory',
    paragraphs: [
      'Hohenberg & Kohn (Phys. Rev. 136, B864, 1964) not only proved the existence of the universal functional F[n], but also demonstrated that because the uniform electron gas response kernel K(q) possesses a singularity at q = 2k_F (dK/dq → +∞), long-range Friedel oscillations cos(2k_F r + δ)/r³ and atomic electronic shell oscillations cannot in principle be captured by any power-series gradient expansion (extensions of Thomas-Fermi theory).',
      'The following year, Kohn & Sham (Phys. Rev. 140, A1133, 1965) resolved both the nuclear-cusp divergence and missing shell structure in one stroke by treating the non-interacting kinetic energy T_s[n] exactly via orbitals. They further proved that the local exchange potential is exactly 2/3 of Slater\'s (1951) Xα exchange, generalized the formalism to Mermin\'s finite-temperature grand potential Ω[n] in Sec. III, and in the famous "Note added in proof" (p. A1138) wrote down the exact functional derivative form v_xc(r) ≡ δE_xc[n]/δn(r).',
    ],
    formulas: [
      {
        label: 'Kohn-Sham (1965) Eqs. (2.18)–(2.19) and Exact Fundamental Gap Relation (Burke 2012, Sec. III)',
        tex: '\\mu_x(\\mathbf{r}) = -\\frac{1}{\\pi}\\left(3\\pi^2 n(\\mathbf{r})\\right)^{1/3} = \\frac{2}{3} v_x^{\\mathrm{Slater}}(\\mathbf{r}), \\qquad E_{\\mathrm{gap}}^{\\mathrm{fund}} = I - A = \\left(\\varepsilon_{\\mathrm{LUMO}}^{\\mathrm{KS}} - \\varepsilon_{\\mathrm{HOMO}}^{\\mathrm{KS}}\\right) + \\Delta_{xc}',
        legend: [
          { symbol: '\\frac{2}{3} v_x^{\\mathrm{Slater}}', meaning: 'The KS exchange potential equals the value on the Fermi surface k = k_F rather than the occupied-orbital average (Slater), because density redistribution occurs near the Fermi level' },
          { symbol: '\\Delta_{xc}', meaning: 'Derivative discontinuity of E_xc; explains why even with the exact E_xc, the raw KS orbital gap underestimates the fundamental gap I − A by roughly 50% (Burke, 2012)' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Three Approaches to Weak van der Waals Dispersion (Burke 2012, Sec. X)',
        text: 'Because semilocal functionals decay exponentially with density overlap, they miss the −C₆/R⁶ tail. Modern DFT relies on three frameworks: (1) non-empirical nonlocal functionals vdW-DF (Langreth–Lundqvist with Soler\'s fast algorithm), (2) empirical pairwise corrections DFT-D (Grimme), and (3) density-dependent polarizability schemes such as Tkatchenko–Scheffler (TS).',
      },
      {
        lead: 'Why Solids Were Called "DFT" and Molecules "Ab Initio" (Burke 2012, Sec. VIII)',
        text: 'In zero-gap metals, Hartree-Fock exhibits unphysical singularities at the Fermi surface, making DFT virtually the sole practical first-principles method in solid-state physics. In molecular chemistry, correlated wavefunction methods (e.g., CCSD(T)) provide gold-standard benchmarks for small molecules, while DFT serves as the complementary workhorse able to treat roughly 10× more atoms at the same computational budget.',
      },
    ],
  },

  // =========================================================================
  // 2. MD (mdTheory.ts) — 12 chapters
  // =========================================================================
  'md-beg-timescale': {
    id: 'md-beg-timescale',
    title: 'Why Must the Integration Timestep Δt Be 1–2 Femtoseconds (10⁻¹⁵ s)?',
    paragraphs: [
      'Molecular Dynamics (MD) advances atomic motion like stop-motion animation in tiny discrete increments Δt. Light covalent bonds such as O–H in water or C–H in organics vibrate at roughly 10¹⁴ Hz (a period of ~10 fs).',
      'Accurately resolving one oscillation requires at least ~10 frames per period, capping Δt around 1 fs (0.001 ps). Consequently, simulating just 10 nanoseconds (10⁻⁸ s) demands 10 million sequential force evaluations and integration steps.',
    ],
    table: {
      headers: ['Target Physical Phenomenon', 'Typical Timescale', 'Typical Length Scale', 'Practical MD Approach'],
      rows: [
        ['Bond vibrations & IR spectra', '10 fs – 10 ps', 'Few to hundreds of atoms', 'All-atom MD (Δt ≤ 0.5–1 fs, unconstrained) or AIMD / MLIP'],
        ['Liquid solvation structure & diffusion coefficient D', '100 ps – 10 ns', '1,000–20,000 atoms', 'All-atom MD (Δt = 1–2 fs) or MLIP-MD'],
        ['Polymer entanglement, viscosity & membrane permeation', '10 ns – 10 μs', '10⁴–10⁶ atoms', 'GPU all-atom MD or Coarse-Grained MD (e.g., Martini, Δt = 20–30 fs)'],
        ['Protein folding & crystal nucleation', 'μs – ms and beyond', '10⁴–10⁶ atoms', 'Enhanced sampling (REMD, Metadynamics, Umbrella Sampling)'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Standard 2× Speedup Technique: Hydrogen Bond Constraints (LINCS / SHAKE)',
      text: 'Mathematically constraining only the fastest motions—covalent bond lengths involving hydrogen atoms—allows doubling Δt from 1 fs to 2 fs with negligible loss of thermodynamic accuracy, effectively doubling reachable simulation time. For rigid water models (TIP3P, SPC/E), the analytical SETTLE constraint algorithm is standard.',
    },
  },

  'md-beg-pipeline': {
    id: 'md-beg-pipeline',
    title: 'Standard 4-Step Workflow for Running MD (Never Skip a Stage)',
    bullets: [
      {
        lead: 'Step 1: Energy Minimization',
        text: 'Randomly packed initial configurations inevitably contain severe atomic overlaps that trigger astronomical repulsive forces and instant numerical blow-up (LINCS warnings / NaN). Always relax steric clashes first via steepest descent or L-BFGS.',
      },
      {
        lead: 'Step 2: NVT Equilibration (Thermalization at Fixed Volume)',
        text: 'Applying pressure coupling immediately can cause violent box oscillations. First hold volume fixed and gently bring the system to the target temperature (e.g., 300 K) using a robust thermostat (Bussi CSVR or Langevin).',
      },
      {
        lead: 'Step 3: NPT Equilibration (Density Relaxation)',
        text: 'Activate a barostat (C-rescale or Parrinello-Rahman) at 1 atm and run until density, box volume, and potential energy plateau into a stationary equilibrium state.',
      },
      {
        lead: 'Step 4: Production Run & Block Error Analysis',
        text: 'Record observables (RDF g(r), MSD diffusion coefficient, viscosity) strictly after equilibration completes. Always partition the production trajectory into 3–5 independent blocks to quantify statistical uncertainty (standard error).',
      },
    ],
  },

  'md-beg-verlet-plimpton': {
    id: 'md-beg-verlet-plimpton',
    title: 'Two Landmark Breakthroughs in Classical MD: Verlet (1967) and LAMMPS Parallelization (Plimpton, 1995)',
    paragraphs: [
      'Lou Verlet (1967) laid the foundation of modern MD by simulating 864 Lennard-Jones particles representing argon (σ = 3.405 Å, ε/k = 119.8 K). Instead of checking all pairs every step, he maintained a neighbor list of atoms within a slightly larger radius r_M and reused it for n steps—achieving an ~10× speedup while conserving total energy to 10⁻⁷ accuracy.',
      'Subsequently, Steve Plimpton (1995) formulated the spatial decomposition parallel algorithm that underpins the world-standard LAMMPS code. By partitioning the simulation domain into 3D sub-boxes per processor and exchanging only thin surface layers of ghost atoms across the six faces, he demonstrated >90% parallel efficiency scaling from 500 atoms up to 10⁸ atoms.',
    ],
    callout: {
      tone: 'default',
      title: 'Why Does Spatial Decomposition (LAMMPS) Scale to Tens of Millions of Atoms?',
      text: 'In atom-decomposition schemes where all processors share global coordinates, communication scales as O(N) and saturates quickly. In spatial decomposition, each processor communicates only boundary ghost atoms proportional to its sub-box surface area, so both computation and communication per processor shrink as processor count P increases (Plimpton, 1995).',
    },
  },

  'md-beg-other-potentials': {
    id: 'md-beg-other-potentials',
    title: 'Beyond Lennard-Jones: A Practical Field Guide to MD Interatomic Potentials',
    paragraphs: [
      'While the Lennard-Jones (LJ) potential excels for noble gases like argon and nonpolar van der Waals fluids, attempting to model metals, covalent crystals (silicon, diamond), or ionic salts and oxide ceramics with LJ alone completely fails to reproduce real crystal structures and mechanical moduli.',
      'Matching the functional form of the potential to the underlying chemical bonding (ionic, covalent, metallic, or purely repulsive) is the first essential step of realistic MD. In the Potential Comparison Lab, switching between models transforms a 2D atomic crystal in real time from hexagonal close-packed (LJ) to checkerboard square lattices (ionic) to open covalent networks (3-body angular terms).',
    ],
    table: {
      headers: ['Potential Model', 'Primary Material Classes', 'Physical Intuition & Role', 'Key Difference from Lennard-Jones'],
      rows: [
        ['Lennard-Jones (12-6)', 'Noble gases, nonpolar liquids, biomolecular vdW terms', 'Steep r⁻¹² repulsion paired with gentle r⁻⁶ attraction', 'Isotropic central pair force inevitably packs into close-packed lattices (2D hex / 3D fcc) at low T'],
        ['WCA (Purely Repulsive)', 'Liquid-state theory models, hard-sphere references', 'Truncates LJ attraction, keeping only repulsion for r ≤ 2^(1/6)σ', 'Zero attraction prevents droplet condensation (proving short-range repulsion governs liquid structure)'],
        ['Morse Potential', 'Covalent bond stretching, simple metals, bond dissociation', 'Asymmetric exponential well allowing finite-energy bond rupture', 'Captures bond breaking and anharmonic thermal expansion unlike harmonic springs; width a tunes stiffness'],
        ['Buckingham (Exp-6)', 'Ionic crystals, oxide ceramics (SiO₂, MgO, etc.)', 'Physically realistic exponential Pauli repulsion A exp(−r/ρ) − C/r⁶', 'Softer repulsion improves high-pressure compressibility, but diverges to −∞ as r → 0 (catastrophe risk)'],
        ['Born–Mayer / Coulomb (Ionic)', 'NaCl, molten salts, ionic liquids, battery electrolytes', 'Long-range q_i q_j / r (or screened Yukawa) plus short-range repulsion', 'Like-charge repulsion & opposite-charge attraction form alternating square/rocksalt lattices; requires PME'],
        ['Many-Body (Stillinger–Weber / Tersoff / EAM)', 'Covalent semiconductors (Si, C) & metals (Cu, Fe, Al)', 'Depends on local coordination (electron density) or 3-body bond angles θ', 'Reproduces 4-coordinated tetrahedral Si and metallic defect energies / Cauchy violation (C₁₂ ≠ C₄₄)'],
      ],
    },
  },

  'md-int-longrange-pme': {
    id: 'md-int-longrange-pme',
    title: 'Non-Bonded Interactions: Mixing Rules, 1–4 Exclusions, and PME Long-Range Electrostatics',
    paragraphs: [
      'Evaluating pairwise non-bonded interactions (Lennard-Jones and Coulomb electrostatics) accounts for 80–90% of MD runtime. Because LJ decays rapidly as r⁻⁶, a cutoff r_c (10–12 Å) plus analytical tail correction suffices. In contrast, Coulomb forces decay slowly as 1/r, so naive truncation catastrophically corrupts ion pairing, dipole orientations, and dielectric constants.',
      'Ewald summation—and its O(N log N) Fast Fourier Transform acceleration, Particle Mesh Ewald (PME)—solves this exactly. By adding and subtracting neutralizing Gaussian screening clouds around each point charge, the conditionally convergent 1/r sum splits cleanly into a rapidly decaying real-space short-range sum and a smooth reciprocal-space long-range sum.',
    ],
    formulas: [
      {
        label: 'Exact Coulomb Evaluation via Ewald Splitting',
        tex: 'U_{\\mathrm{elec}} = \\frac{1}{2}\\sum_{i,j} \\frac{q_i q_j\\,\\mathrm{erfc}(\\alpha r_{ij})}{4\\pi\\varepsilon_0 r_{ij}} + \\frac{1}{2V\\varepsilon_0}\\sum_{\\mathbf{k}\\neq \\mathbf{0}} \\frac{e^{-k^2/(4\\alpha^2)}}{k^2}|S(\\mathbf{k})|^2 - \\frac{\\alpha}{\\sqrt{\\pi}}\\sum_i \\frac{q_i^2}{4\\pi\\varepsilon_0}',
        legend: [
          { symbol: '\\mathrm{erfc}(\\alpha r)', meaning: 'Complementary error function causing the real-space sum to vanish rapidly within r_c' },
          { symbol: 'S(\\mathbf{k}) = \\sum_j q_j e^{i\\mathbf{k}\\cdot\\mathbf{r}_j}', meaning: 'Charge structure factor; PME interpolates charges onto a 3D grid via B-splines for rapid FFT evaluation' },
        ],
      },
      {
        label: 'Cross-Species Mixing Rules (Lorentz-Berthelot vs. Geometric Mean)',
        tex: '\\sigma_{ij} = \\frac{\\sigma_i + \\sigma_j}{2} \\;\\text{(AMBER/CHARMM)}, \\qquad \\sigma_{ij} = \\sqrt{\\sigma_i \\sigma_j} \\;\\text{(OPLS)}, \\qquad \\varepsilon_{ij} = \\sqrt{\\varepsilon_i \\varepsilon_j}',
      },
    ],
    bullets: [
      {
        lead: '1–2, 1–3, and 1–4 Bonded Exclusion Rules',
        text: 'Pairs separated by 1 or 2 covalent bonds (1–2, 1–3) are already described by bond and angle potentials and are excluded from non-bonded sums. Pairs separated by 3 bonds (1–4) receive force-field-specific scaling factors (e.g., 0.5 for both LJ and electrostatics in OPLS; 1/2 LJ and 1/1.2 electrostatics in AMBER).',
      },
      {
        lead: 'O(N) Scaling via Verlet Neighbor Lists',
        text: 'To avoid O(N²) all-pair checks, neighbors within r_c + r_skin (r_skin ≈ 2 Å) are cached and reused until any atom displaces by more than r_skin/2.',
      },
    ],
  },

  'md-int-thermo-baro': {
    id: 'md-int-thermo-baro',
    title: 'Choosing the Right Thermostat and Barostat',
    paragraphs: [
      'Many algorithms exist to regulate temperature T₀ and pressure P₀, but the primary criterion for production simulations is whether the method rigorously generates the exact statistical-mechanical canonical (NVT) or isothermal-isobaric (NPT) ensemble.',
    ],
    table: {
      headers: ['Thermostat / Barostat', 'Mechanism', 'Exact Canonical Ensemble?', 'Impact on Dynamics (D, η)', 'Recommended Usage'],
      rows: [
        ['Berendsen thermostat / barostat', 'Exponentially rescales instantaneous T/P toward target', 'No (suppresses fluctuations)', 'Can cause artifacts such as the flying ice cube', 'Initial equilibration only (not for production)'],
        ['Bussi CSVR (V-rescale)', 'Adds exact stochastic kinetic-energy fluctuations to Berendsen', 'Yes (exact NVT)', 'Negligible (fast & stable)', 'First-choice thermostat in modern GROMACS workflows'],
        ['Nosé-Hoover (chains)', 'Introduces virtual friction variable ξ via extended Lagrangian', 'Yes (chains recommended for ergodicity)', 'Minimal (deterministic)', 'Precision transport properties and production NVT'],
        ['Langevin dynamics', 'Adds viscous friction −γv and random thermal noise R(t)', 'Yes (exact NVT)', 'Large γ severely damps diffusion D', 'Conformational sampling & equilibration (caution for transport)'],
        ['Parrinello-Rahman / C-rescale', 'Treats full cell matrix as dynamic variable (supports anisotropy)', 'Yes (exact NPT)', 'Small (PR can ring under high initial stress)', 'Production NPT for crystals & liquids (C-rescale is safer initially)'],
      ],
    },
  },

  'md-int-verlet-nose-plimpton': {
    id: 'md-int-verlet-nose-plimpton',
    title: 'Core Algorithms from Primary Literature: Verlet Integration, Nosé Unified Thermostat, and Plimpton Parallel Scaling',
    paragraphs: [
      'Verlet (1967, Eqs. 4–6) derived a velocity-free central-difference position update in which third-order error terms cancel, rebuilding the neighbor list (cutoff r_c = 2.5σ, bookkeeping skin r_M = 3.3σ) whenever r_M − r_c > n v̄ h to gain ~10× speedup. Long-range truncation errors in energy and pressure for r > r_c were analytically corrected assuming a uniform radial distribution (Eq. 8).',
      'Nosé (1984) introduced a time-scaling variable s (real time dt\' = dt/s, physical momenta p\'_i = p_i/s) in an extended Hamiltonian and rigorously proved why the thermostat potential must take the logarithmic form g k_B T ln s (Sec. II.C, Eq. 2.15). Whereas polynomial potentials or direct momentum rescaling (Haile–Gupta) leave O(N⁻¹/²)–O(N⁻¹) deviations from the canonical distribution, only ln s generates exact exp(−H₀/k_B T) sampling across all degrees of freedom. Table III further specifies the exact degree-of-freedom count g (3N+1, 3N, 3N−1, or 3N−3) depending on virtual vs. real time and center-of-mass momentum conservation.',
    ],
    formulas: [
      {
        label: 'Verlet (1967) Position Update (Eq. 4), Velocity Evaluation (Eq. 6), and Neighbor-List Criterion',
        tex: '\\mathbf{r}_i(t+h) = -\\mathbf{r}_i(t-h) + 2\\mathbf{r}_i(t) + \\sum_{j \\neq i} \\mathbf{f}(\\mathbf{r}_{ij}(t))\\,h^2, \\qquad \\mathbf{v}_i(t) = \\frac{\\mathbf{r}_i(t+h) - \\mathbf{r}_i(t-h)}{2h}, \\qquad r_M - r_c > n\\bar{v}h',
        legend: [
          { symbol: 'r_c, r_M', meaning: 'Force cutoff radius (2.5σ) and neighbor-list bookkeeping radius (3.3σ)' },
        ],
      },
      {
        label: 'Nosé (1984) Extended Hamiltonian (Eq. 2.5) and Thermostat Frequency for Mass Q (Eq. 5.12)',
        tex: 'H_{\\text{Nos\\\'e}} = \\sum_{i=1}^{N} \\frac{\\mathbf{p}_i^2}{2 m_i s^2} + \\phi(\\mathbf{q}) + \\frac{p_s^2}{2Q} + g k_B T \\ln s, \\qquad \\omega^2 = \\frac{2 g k_B T}{Q \\langle s \\rangle^2}',
        legend: [
          { symbol: 'g', meaning: 'g = 3N for real-time sampling (3N+1 in virtual time; 3N−3 for instantaneous temperature when total momentum is conserved: Nosé 1984 Table III & Eq. 5.10)' },
          { symbol: 'Q', meaning: 'Thermostat inertial mass: too small causes high-frequency decoupling of s; too large yields sluggish thermal equilibration and poor phase-space sampling' },
        ],
      },
    ],
    table: {
      headers: ['Parallelization Strategy (Plimpton, 1995 Table V)', 'Computation per Processor', 'Communication Cost (N atoms / P procs)', 'Memory / Proc', 'Optimal Regime & Traits'],
      rows: [
        ['Atom Decomposition (A1/A2)', 'N/P (N/2P via Newton\'s 3rd law)', 'O(N) (all-to-all Expand / Fold)', 'O(N)', 'Simplest to implement, but O(N) communication bottlenecks large-scale runs'],
        ['Force Decomposition (F1/F2)', 'N/P (N/2P via permuted blocks)', 'O(N / √P)', 'O(N / √P)', 'Partitions force matrix into √P×√P blocks; fastest for small N, long cutoffs, or chains'],
        ['Spatial Decomposition (S1 / LAMMPS)', 'N/2P + 6 r_s (N/P)^(2/3)', 'O(6 r_s (N/P)^(2/3)) (6-face ghost swap)', 'O(N / P)', 'Optimal O(N/P) for large N; >90% efficiency at 10⁸ atoms (165× faster than Cray C90)'],
      ],
    },
  },

  'md-int-nonlj-formulas': {
    id: 'md-int-nonlj-formulas',
    title: 'Key Non-LJ Potentials (Morse, Buckingham, Born–Mayer–Coulomb, WCA): Formulas & Numerical Caveats',
    paragraphs: [
      'The r⁻¹² repulsion of Lennard-Jones was chosen primarily for computational convenience (squaring r⁻⁶), whereas the true quantum-mechanical Pauli overlap repulsion decays exponentially as A exp(−r/ρ). Buckingham and Born–Mayer–Huggins potentials for ionic ceramics reflect this physical dependence.',
      'Similarly, approximating covalent bond stretching with a harmonic spring (1/2)k(r − r₀)² forbids bond cleavage and produces zero thermal expansion. The Morse potential uses just three parameters (dissociation energy D_e, equilibrium length r_e, stiffness width a) to capture both anharmonicity and bond dissociation.',
    ],
    formulas: [
      {
        label: 'Morse Potential (Anharmonic Stretch & Dissociation) and Buckingham (Exp-6) Potential',
        tex: 'V_{\\mathrm{Morse}}(r) = D_e \\left(1 - e^{-a(r - r_e)}\\right)^2 - D_e, \\qquad V_{\\mathrm{Buck}}(r) = A e^{-r/\\rho} - \\frac{C}{r^6}',
        legend: [
          { symbol: 'D_e, a', meaning: 'Morse dissociation energy and well steepness (harmonic spring constant near equilibrium is k = 2 D_e a²)' },
          { symbol: 'A, \\rho, C', meaning: 'Buckingham exponential repulsion prefactor, decay length, and dispersion constant; beware the Buckingham catastrophe (−C/r⁶ → −∞ as r → 0)!' },
        ],
      },
      {
        label: 'Ionic Born–Mayer + Screened Coulomb (Yukawa) and WCA Purely Repulsive Potentials',
        tex: 'V_{\\mathrm{ionic}}(r) = A e^{-r/\\rho} + \\frac{q_i q_j}{4\\pi\\varepsilon_0 r} e^{-\\kappa r}, \\qquad V_{\\mathrm{WCA}}(r) = \\begin{cases} V_{\\mathrm{LJ}}(r) + \\varepsilon & (r < 2^{1/6}\\sigma) \\\\ 0 & (r \\ge 2^{1/6}\\sigma) \\end{cases}',
        legend: [
          { symbol: '\\kappa^{-1}', meaning: 'Debye screening length (for unscreened Coulomb systems, set κ = 0 and evaluate rigorously via Ewald / PME)' },
        ],
      },
    ],
    callout: {
      tone: 'rose',
      title: 'The "Buckingham Catastrophe" Trap in High-Temperature MD',
      text: 'As r → 0, the exponential repulsion A exp(−r/ρ) remains finite at A while the −C/r⁶ dispersion term plunges to −∞, creating an unphysical infinitely deep well at tiny separations. In high-temperature MD or poorly minimized structures, particles can surmount the repulsive barrier and fuse catastrophically, triggering instant NaN explosions. Practical potentials smoothly splice a ZBL repulsive core or r⁻¹² wall at short range.',
    },
  },

  'md-adv-trotter-nose': {
    id: 'md-adv-trotter-nose',
    title: 'Rigorous Derivation of Symplectic Integrators via Liouville Operators and Trotter Factorization',
    paragraphs: [
      'The time evolution of any phase-space observable A(r, p) in a Hamiltonian system is governed by the Liouville operator iL = iL_r + iL_p (position drift plus momentum kick) via A(t) = exp(iLt) A(0). Although L_r and L_p do not commute, applying symmetric Trotter (Strang) factorization naturally yields the Velocity Verlet integrator, which is strictly symplectic (unit Jacobian det J = 1) and time-reversible.',
    ],
    formulas: [
      {
        label: 'Symmetric Trotter Factorization of the Liouville Propagator (Derivation of Velocity Verlet)',
        tex: 'e^{i(L_r + L_p)\\Delta t} = e^{iL_p \\frac{\\Delta t}{2}} \\, e^{iL_r \\Delta t} \\, e^{iL_p \\frac{\\Delta t}{2}} + \\mathcal{O}(\\Delta t^3)',
        legend: [
          { symbol: 'e^{iL_p \\Delta t/2}', meaning: 'Half-step momentum (velocity) update operator ("kick")' },
          { symbol: 'e^{iL_r \\Delta t}', meaning: 'Full-step position update operator ("drift"); since each sub-map is canonical, their composition is strictly symplectic' },
        ],
      },
      {
        label: 'Nosé-Hoover Equations of Motion and Conserved Extended Quantity',
        tex: '\\dot{\\mathbf{r}}_i = \\frac{\\mathbf{p}_i}{m_i}, \\qquad \\dot{\\mathbf{p}}_i = \\mathbf{F}_i - \\zeta \\mathbf{p}_i, \\qquad \\dot{\\zeta} = \\frac{1}{Q}\\left(\\sum_{i=1}^{N}\\frac{\\mathbf{p}_i^2}{m_i} - g k_B T_0\\right)',
        legend: [
          { symbol: '\\zeta, Q', meaning: 'Virtual thermostat friction coefficient ζ and thermal inertia mass Q (Q ~ g k_B T₀ τ_T²), with g degrees of freedom' },
        ],
      },
    ],
  },

  'md-adv-greenkubo-freeenergy': {
    id: 'md-adv-greenkubo-freeenergy',
    title: 'Green-Kubo Transport Relations, Free-Energy Calculations, and Enhanced Sampling',
    paragraphs: [
      'The fluctuation-dissipation theorem (Green-Kubo relations) connects integrals of equilibrium time-autocorrelation functions to linear-response transport coefficients. Thus, equilibrium MD alone yields self-diffusion D, shear viscosity η, thermal conductivity κ, and ionic conductivity σ. Notably, in ionic liquids and concentrated electrolytes where cation-anion cross-correlations are strong, the full charge-current Green-Kubo integral (or Onsager transport coefficients L_ij) must be used instead of the uncorrelated Nernst-Einstein approximation.',
    ],
    formulas: [
      {
        label: 'Green-Kubo Relations (Self-Diffusion D, Shear Viscosity η, Thermal Conductivity κ)',
        tex: 'D = \\frac{1}{3}\\int_0^\\infty \\langle \\mathbf{v}_i(0)\\cdot\\mathbf{v}_i(t)\\rangle\\,dt, \\qquad \\eta = \\frac{V}{k_B T}\\int_0^\\infty \\langle P_{\\alpha\\beta}(0) P_{\\alpha\\beta}(t)\\rangle\\,dt, \\qquad \\kappa = \\frac{V}{3 k_B T^2}\\int_0^\\infty \\langle \\mathbf{J}_q(0)\\cdot\\mathbf{J}_q(t)\\rangle\\,dt',
        legend: [
          { symbol: 'P_{\\alpha\\beta}', meaning: 'Off-diagonal pressure tensor components (α ≠ β); because stress is a collective observable (no per-particle averaging), viscosity requires much longer sampling than diffusion' },
          { symbol: '\\mathbf{J}_q', meaning: 'Microscopic heat flux vector; supplies first-principles thermal conductivity κ directly to continuum FEM heat-transfer models' },
        ],
      },
      {
        label: 'Thermodynamic Integration (TI) and Free-Energy Perturbation (Zwanzig FEP / Jarzynski Equality)',
        tex: '\\Delta F = \\int_0^1 \\left\\langle \\frac{\\partial U(\\lambda)}{\\partial \\lambda} \\right\\rangle_\\lambda d\\lambda, \\qquad \\Delta F = -k_B T \\ln \\left\\langle e^{-\\beta(U_B - U_A)} \\right\\rangle_A',
      },
    ],
    bullets: [
      {
        lead: 'Overcoming Rare Events (High Free-Energy Barriers)',
        text: 'Standard MD cannot cross barriers exceeding a few k_B T (chemical reactions, conformational transitions, nucleation, ligand unbinding). Three workhorse enhanced-sampling families address this: Well-Tempered Metadynamics (history-dependent Gaussian bias along collective variables), Umbrella Sampling + WHAM (harmonically restrained windows), and Replica Exchange MD (REMD, stochastic temperature swaps across parallel replicas).',
      },
      {
        lead: 'Coarse-Grained MD (CG-MD) and Multiscale QM/MM',
        text: 'Grouping heavy atoms into coarse-grained beads (e.g., Martini) unlocks microsecond scales, while hybrid QM/MM treats reactive centers with DFT inside a classical solvent bath—flexibly bridging length and time scales.',
      },
    ],
  },

  'md-adv-pr-cpmd': {
    id: 'md-adv-pr-cpmd',
    title: 'Variable-Cell Phase Transitions (Parrinello–Rahman, 1981) and the Ab Initio MD Revolution (Car–Parrinello, 1985)',
    paragraphs: [
      'Whereas Andersen\'s (1980) constant-pressure MD could only scale a cubic cell volume Ω isotropically, Parrinello & Rahman (1981) promoted the full 3×3 matrix of lattice vectors h = {a, b, c} (volume Ω = det h, metric tensor G = hᵀh, coordinates r_i = h s_i) to dynamic Lagrangian variables with fictitious mass W. This enabled the generalized constant-stress enthalpy ensemble (S, H_S, N) under arbitrary anisotropic external stress tensors S. In a 500-atom Ni crystal under [100] uniaxial compression, they captured the finite-temperature fcc → hcp polymorphic transition (⟨h₂₂*⟩/⟨h₁₁*⟩ = √3, ⟨h₃₃*⟩/⟨h₁₁*⟩ = √(8/3))—dynamics inaccessible to zero-temperature static bifurcation analysis.',
      'Car & Parrinello (1985, CPMD) subsequently revolutionized ab initio MD by assigning a fictitious mass μ to Kohn-Sham orbitals {ψ_i(r)} and propagating electrons and nuclei {R_I} simultaneously via Newton\'s equations under an extended Lagrangian with orthonormality constraints Λ_ik. Expanding N occupied orbitals in M plane waves (M ≫ N) avoids O(M³) direct diagonalization at every step, reducing complexity via FFTs to O(N M ln M) + O(N² M) (Footnote 5). For an 8-atom Si supercell (437 plane waves, 8 Ry cutoff), dynamical simulated annealing reached the ground state in ~200 steps, and finite-temperature MD (μ = 300, Δt = 10 a.u.) tracked the Born–Oppenheimer surface within < 7×10⁻⁶ a.u./atom while reproducing the 20 THz optical phonon frequency.',
    ],
    formulas: [
      {
        label: 'Parrinello–Rahman (1981) Anisotropic Cell Equations of Motion (Eq. 2.25) and Strain Tensor (Eq. 2.19)',
        tex: 'W \\ddot{\\mathbf{h}} = (\\boldsymbol{\\pi} - p)\\boldsymbol{\\sigma} - \\mathbf{h}\\boldsymbol{\\Sigma}, \\qquad \\boldsymbol{\\Sigma} = \\mathbf{h}_0^{-1}(\\mathbf{S} - p)\\mathbf{h}_0^{\\top -1}\\Omega_0, \\qquad \\boldsymbol{\\epsilon} = \\frac{1}{2}\\left(\\mathbf{h}_0^{\\top -1}\\mathbf{G}\\mathbf{h}_0^{-1} - \\mathbf{1}\\right)',
        legend: [
          { symbol: '\\boldsymbol{\\pi}, \\boldsymbol{\\sigma}', meaning: 'Instantaneous internal stress tensor π and area-vector matrix σ = Ω (hᵀ)⁻¹; reduces to Σ = 0 under purely hydrostatic pressure p' },
          { symbol: 'H_S = E + p\\Omega + V_{\\mathrm{el}}', meaning: 'Generalized enthalpy including elastic strain work (conserved invariant, Eq. 2.26)' },
        ],
      },
      {
        label: 'Car–Parrinello (1985) Unified Extended Lagrangian (Eq. 3) and Orthonormality Constraint (Eq. 4)',
        tex: '\\mathcal{L} = \\sum_i \\frac{1}{2}\\mu \\int |\\dot{\\psi}_i(\\mathbf{r})|^2 d^3r + \\sum_I \\frac{1}{2}M_I \\dot{\\mathbf{R}}_I^2 - E[\\{\\psi_i\\}, \\{\\mathbf{R}_I\\}], \\qquad \\int \\psi_i^*(\\mathbf{r})\\psi_j(\\mathbf{r})\\,d^3r = \\delta_{ij}',
        legend: [
          { symbol: '\\mu', meaning: 'Fictitious electronic orbital mass, chosen small enough that electronic frequencies stay well above ionic vibrations for adiabatic Born–Oppenheimer tracking' },
          { symbol: '\\mathcal{O}(NM\\ln M) + \\mathcal{O}(N^2M)', meaning: 'Computational complexity of CPMD avoiding O(M³) diagonalization (Footnote 5)' },
        ],
      },
    ],
  },

  'md-adv-manybody-eam-sw': {
    id: 'md-adv-manybody-eam-sw',
    title: 'Why Pair Potentials Fail for Metals and Semiconductors: EAM, Stillinger–Weber, and Tersoff Many-Body Potentials',
    paragraphs: [
      'Central two-body potentials depending solely on pair distance r_ij (LJ, Morse, Buckingham) suffer from two fatal physical limitations. First, in cubic metals, any central pair potential strictly enforces the Cauchy relation (C₁₂ = C₄₄), whereas real metals strongly violate it (e.g., Cu has C₁₂ ≈ 121 GPa vs. C₄₄ ≈ 75 GPa; Au has C₁₂/C₄₄ ≈ 3.8), and pair models also fail to reproduce the vacancy-formation-to-cohesive energy ratio. The Embedded Atom Method (EAM) solves this by adding a nonlinear embedding energy F_i(ρ̄_i) that depends on the local host electron density ρ̄_i contributed by surrounding atoms.',
      'Second, in directional covalent crystals such as Si and diamond (C), central pair forces always favor 12-coordinated close packing (fcc/hcp), collapsing the open 4-coordinated sp³ tetrahedral diamond lattice (bond angle 109.47°). The Stillinger–Weber potential penalizes deviations from ideal bond angles via a 3-body term h(r_ij, r_ik, θ_jik), while bond-order potentials (Tersoff, Brenner/AIREBO, ReaxFF) modulate bond strength b_ij continuously with local coordination, enabling classical MD to model bond formation/scission and sp/sp²/sp³ rehybridization—serving as the direct conceptual ancestors of modern MLIPs.',
    ],
    formulas: [
      {
        label: 'EAM Metallic Many-Body Potential and Stillinger–Weber 3-Body Covalent Potential',
        tex: 'U_{\\mathrm{EAM}} = \\sum_i F_i\\!\\left(\\sum_{j\\neq i} \\rho_j(r_{ij})\\right) + \\frac{1}{2}\\sum_{i\\neq j} \\phi_{ij}(r_{ij})',
      },
      {
        tex: 'U_{\\mathrm{SW}} = \\sum_{i<j} f_2(r_{ij}) + \\sum_{i<j<k} \\lambda\\, \\exp\\!\\left(\\frac{\\gamma}{r_{ij}-a} + \\frac{\\gamma}{r_{ik}-a}\\right) \\left(\\cos\\theta_{jik} - \\cos\\theta_0\\right)^2',
        legend: [
          { symbol: 'F_i(\\bar{\\rho}_i)', meaning: 'Nonlinear embedding function of local electron density; its downward convexity weakens individual bonds as coordination increases, accurately reproducing surface contraction and C₁₂ ≠ C₄₄' },
          { symbol: '\\cos\\theta_0', meaning: 'cos(109.47°) = −1/3 for 3D tetrahedral Si (in the 2D interactive lab, 120° honeycomb or 90° square networks can be selected)' },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. MC (mcTheory.ts) — 9 chapters
  // =========================================================================
  'mc-beg-vs-md': {
    id: 'mc-beg-vs-md',
    title: 'How to Choose Between Monte Carlo (MC) and Molecular Dynamics (MD)',
    paragraphs: [
      'While MD advances atoms chronologically femtosecond by femtosecond according to Newton\'s laws, Monte Carlo (MC) uses random numbers to propose bold configurational trial moves and accepts or rejects them according to Boltzmann probability. By trading away real-time trajectories, MC can execute unphysical jumps—such as inserting a gas molecule deep inside a nanopore or swapping chemical identities in a solid alloy—in a single step, overcoming barriers that would take milliseconds in MD.',
    ],
    table: {
      headers: ['Comparison Criterion', 'Monte Carlo (MC / GCMC)', 'Molecular Dynamics (MD)'],
      rows: [
        ['Driving mechanism', 'Stochastic trial transitions (Boltzmann acceptance)', 'Numerical integration of Newton\'s equations F = ma'],
        ['Real-time dynamics (diffusion, viscosity)', 'Not directly accessible (MC step ≠ physical time)', 'Directly computable (MSD, Green-Kubo)'],
        ['Particle number fluctuations (gas adsorption μVT)', 'Exceptionally well suited (direct insertion/deletion)', 'Difficult standalone (requires hybrid GCMC/MD)'],
        ['High energy barriers & phase equilibria', 'Fast crossing via unphysical moves (swaps, jumps)', 'Prone to trapping (requires enhanced sampling)'],
        ['Force evaluation (gradient −∇U)', 'Not required (only energy difference ΔU needed)', 'Mandatory (force vector on every atom)'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Why Naive Uniform Random Sampling Always Fails',
      text: 'Dropping 100 atoms uniformly at random into a box results in overlapping cores with practically infinite energy in >99.999999% of configurations, yielding useless samples with exp(−E/k_B T) ≈ 0. The Metropolis algorithm conquers this curse of dimensionality via importance sampling—concentrating random walks selectively within the thermodynamically relevant low-energy valleys.',
    },
  },

  'mc-beg-iupac': {
    id: 'mc-beg-iupac',
    title: 'Guide to Reading GCMC Adsorption Isotherms (IUPAC Classification)',
    paragraphs: [
      'The shape of the adsorption isotherm (uptake N versus pressure P) observed in Interactive Lab 2 (GCMC nanoporous gas adsorption) directly reflects pore size and the balance between wall–gas attraction and gas–gas cohesion.',
    ],
    bullets: [
      {
        lead: 'Type I (Langmuir-like: Micropore Filling)',
        text: 'Characteristic of strong wall–gas attractions such as CO₂ adsorption in zeolites or narrow-pore MOFs. Uptake rises sharply at very low pressures and plateaus horizontally once micropores saturate.',
      },
      {
        lead: 'Type III / Type V (S-Shaped Curve & Capillary Condensation)',
        text: 'Occurs in hydrophobic mesopores where gas–gas cohesion (e.g., hydrogen bonding or dispersion) outweighs wall attraction, such as water vapor in activated carbon. Little gas enters at low pressure until cooperative condensation triggers a steep jump above a critical threshold.',
      },
      {
        lead: 'Adsorption Isotherms and Hysteresis',
        text: 'In mesopores (2–50 nm diameter), capillary condensation on adsorption occurs at a higher pressure than evaporation on desorption, forming a metastable hysteresis loop that serves as a diagnostic fingerprint of pore-size distribution.',
      },
    ],
  },

  'mc-beg-metropolis-kmc-origins': {
    id: 'mc-beg-metropolis-kmc-origins',
    title: 'The Golden Rule of Metropolis (1953) and Rejection-Free Kinetic MC (BKL 1975 / Gillespie 1976)',
    paragraphs: [
      'In 1953, Metropolis, the Rosenbluths, and the Tellers computed the equation of state of 224 two-dimensional hard disks on the Los Alamos MANIAC computer (~3 minutes per cycle, 4–5 hours per state point), establishing importance-sampling MC. The original paper (p. 1089) emphasizes the single most commonly violated rule among beginners: when a trial move is rejected, the old configuration MUST be counted again as a new sample in the ensemble average. Discarding rejected steps violates detailed balance and systematically biases averages toward high-energy states.',
      'Conversely, in low-temperature magnets or rare chemical reactions where >99% of standard Metropolis proposals are rejected, computation stalls. Bortz, Kalos, & Lebowitz (1975, n-Fold Way / kinetic Monte Carlo) and Gillespie (1976, stochastic chemical kinetics) inverted the paradigm into rejection-free simulation: at every step, exactly one event is selected in proportion to its transition rate, and physical elapsed time Δt is drawn from the exact exponential waiting-time distribution −(1/a) ln r, achieving massive acceleration and exact real-time kinetics.',
    ],
    callout: {
      tone: 'default',
      title: 'Experience Gillespie (1976) Stochastic Kinetics in Interactive Lab 3',
      text: 'When thousands of molecules are present, discrete kinetics converges to deterministic ODEs. In low-copy-number regimes such as living cells or nanoreactors (tens to hundreds of molecules), discrete collision noise dominates, producing stochastic extinction and amplitude fluctuations impossible in deterministic ODEs (Gillespie, 1976).',
    },
  },

  'mc-int-markov-balance': {
    id: 'mc-int-markov-balance',
    title: 'Stationary Distributions of Markov Chains, Detailed Balance, and Metropolis-Hastings Generalization',
    paragraphs: [
      'For an MC Markov chain to converge to the exact equilibrium distribution π(x) ∝ exp(−βE(x)), it must satisfy (1) ergodicity (irreducibility—every state reachable from any other in finite steps—plus aperiodicity) and (2) global balance. In practice, transition rules are constructed to satisfy the stronger, easily enforced sufficient condition known as Detailed Balance.',
    ],
    formulas: [
      {
        label: 'Detailed Balance Condition and Metropolis-Hastings Acceptance Rule',
        tex: '\\pi(A)\\,T(A \\to B)\\,P_{\\mathrm{acc}}(A \\to B) = \\pi(B)\\,T(B \\to A)\\,P_{\\mathrm{acc}}(B \\to A)',
      },
      {
        label: 'Generalized Acceptance Formula for Asymmetric Proposal Distributions T(A → B) ≠ T(B → A)',
        tex: 'P_{\\mathrm{acc}}(A \\to B) = \\min\\!\\left( 1,\\; \\frac{\\pi(B)\\,T(B \\to A)}{\\pi(A)\\,T(A \\to B)} \\right)',
        legend: [
          { symbol: 'T(A \\to B)', meaning: 'Proposal probability of suggesting candidate state B from A (reduces to standard Metropolis when symmetric)' },
          { symbol: '\\pi(B)/\\pi(A)', meaning: 'The intractable partition function Z cancels out identically in the ratio, enabling exact sampling without knowing Z!' },
        ],
      },
    ],
  },

  'mc-int-ensembles-errors': {
    id: 'mc-int-ensembles-errors',
    title: 'Acceptance Criteria Across Ensembles (NPT / μVT / Gibbs) and Autocorrelation Error Analysis',
    paragraphs: [
      'MC adapts directly to experimental conditions through ensemble-specific acceptance rules. Moreover, because consecutive MC configurations are strongly correlated, naive standard errors σ/√N_step underestimate true statistical uncertainty by an order of magnitude or more.',
    ],
    formulas: [
      {
        label: 'Volume-Change Trial Acceptance Probability in NPT-MC (V → V\')',
        tex: 'P_{\\mathrm{acc}}(V \\to V\') = \\min\\!\\left( 1,\\; \\exp\\!\\left[ -\\beta\\left( \\Delta U + P(V\' - V) - N k_B T \\ln\\frac{V\'}{V} \\right) \\right] \\right)',
        legend: [
          { symbol: 'N k_B T \\ln(V\'/V)', meaning: 'Entropic term arising from the coordinate scaling Jacobian (V\'/V)^N' },
        ],
      },
      {
        label: 'Proper Statistical Error via Block Averaging and Integrated Autocorrelation Time τ_int',
        tex: '\\sigma_{\\bar{A}} = \\sqrt{\\frac{1 + 2\\tau_{\\mathrm{int}}}{N_{\\mathrm{samples}}}} \\, \\sigma_A \\approx \\sqrt{\\frac{1}{M(M-1)}\\sum_{b=1}^{M} (\\bar{A}_b - \\bar{A})^2}',
        legend: [
          { symbol: '\\tau_{\\mathrm{int}}', meaning: 'Number of steps required for correlations to decay; when block size substantially exceeds τ_int, the block standard error plateaus at the true uncertainty' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Gibbs Ensemble Monte Carlo (GEMC)',
        text: 'Couples two simulation boxes (vapor and liquid) directly without a physical interface via particle transfers and constant-total-volume exchanges, determining vapor-liquid coexistence curves and critical points free of interfacial tension artifacts.',
      },
      {
        lead: 'Caution When Dynamically Tuning Step Sizes',
        text: 'Adjusting maximum displacement Δr_max during equilibration to maintain a 30–50% acceptance ratio is good practice, but Δr_max must be strictly frozen during production to preserve detailed balance.',
      },
    ],
  },

  'mc-int-hastings-bkl-gillespie': {
    id: 'mc-int-hastings-bkl-gillespie',
    title: 'Rigorous Formulations from Primary Papers: Hastings Asymmetric Proposals, BKL 10-Fold Way, and Gillespie Direct Method',
    paragraphs: [
      'Hastings (1970) generalized Metropolis\'s (1953) symmetric proposals to arbitrary transition matrices Q = {q_ij} via the test ratio (π_j q_ji)/(π_i q_ij) (Sec. 2.2). Comparing Metropolis acceptance α^(M)_ij = min(1, π_j q_ji / π_i q_ij) against Barker\'s (1965) α^(B)_ij = π_j/(π_i + π_j), he proved that for isoenergetic states (π_j = π_i) Metropolis moves with probability 1 whereas Barker moves only with probability 1/2—yielding faster mixing and lower variance for Metropolis. He also formalized block-variance estimators (Eq. 2) to correct Markov-chain autocorrelation bias.',
      'Bortz, Kalos, & Lebowitz (1975) grouped all spins of the 2D square-lattice Ising model into 10 classes by orientation and number of up neighbors (Ten-Fold Way, Table I), flipping exactly one spin per step via cumulative rates Q_i = Σ_{j=1}^i n_j P_j while advancing real time by Δt = −(τ/Q_10) ln R. On an 80×80 (6,400-spin) benchmark at T/T_c = 0.588 (Table II), BKL required only 2.3×10⁵ flips (92 s) versus 1.1×10⁷ trials (700 s) for standard MC—an order-of-magnitude speedup.',
      'Gillespie (1976) proved that for well-mixed coupled chemical reactions (where non-reactive elastic collisions vastly outnumber reactive ones, maintaining spatially uniform positions and Maxwell-Boltzmann velocities: Sec. 2), the reaction probability density P(τ, μ) = a_μ exp(−a τ) (a_μ = h_μ c_μ, a = Σ a_μ, Eq. 17) is mathematically exact and equivalent to the Chemical Master Equation (CME, Eq. 35) with zero time-discretization error. Conventional deterministic rate laws implicitly invoke the uncorrelated factorization ⟨x_i x_j⟩ = ⟨x_i⟩⟨x_j⟩ (Eqs. 7a–b), which breaks down at small copy numbers or near nonlinear instabilities.',
    ],
    formulas: [
      {
        label: 'BKL (1975) Ten-Fold Way Cumulative Rates and Physical Time Step (Eqs. 4–5)',
        tex: 'Q_i = \\sum_{j=1}^{i} n_j P_j \\;(i = 1, \\dots, 10), \\qquad \\Delta t = -\\frac{\\tau}{Q_{10}} \\ln R',
        legend: [
          { symbol: 'n_j, P_j', meaning: 'Number of spins in class j and per-unit-time flip rate; uniform random draw R ∈ (0, 1] generates the exact exponential waiting time' },
        ],
      },
      {
        label: 'Gillespie (1976) Reaction Probability Density (Eq. 17) and Direct Method (Eqs. 27a–b)',
        tex: 'P(\\tau, \\mu) = a_\\mu e^{-a \\tau}, \\qquad \\tau = \\frac{1}{a}\\ln\\!\\left(\\frac{1}{r_1}\\right), \\qquad \\sum_{\\nu=1}^{\\mu-1} a_\\nu < r_2 a \\le \\sum_{\\nu=1}^{\\mu} a_\\nu',
        legend: [
          { symbol: 'a_\\mu = h_\\mu c_\\mu', meaning: 'Propensity function of reaction channel μ, combining distinct reactant combinations h_μ and stochastic rate constant c_μ' },
          { symbol: 'r_1, r_2', meaning: 'Uniform random numbers in (0, 1]; the Direct Method requires only 2 random numbers per step regardless of channel count M, outperforming the First-Reaction Method (M draws) for M ≥ 3' },
        ],
      },
    ],
  },

  'mc-adv-critical-cluster': {
    id: 'mc-adv-critical-cluster',
    title: '2D Ising Criticality, Critical Exponents, Critical Slowing Down, and the Wolff Cluster Algorithm',
    paragraphs: [
      'Approaching a continuous (second-order) phase transition T → T_c, the correlation length diverges as ξ ~ |T − T_c|^{−ν}, and observables obey universal power laws (universality class): magnetization M ~ (T_c − T)^β (exact 2D Ising β = 1/8), susceptibility χ ~ |T − T_c|^{−γ} (γ = 7/4), correlation length exponent ν = 1, and specific heat C_v ~ ln|T − T_c| (α = 0 logarithmic divergence).',
      'Under single-spin-flip Metropolis dynamics, large correlated domains can only evolve by eroding spin-by-spin along their boundaries, causing autocorrelation times to diverge with lattice size L as τ ~ L^z (z ≈ 2.17)—known as Critical Slowing Down. The Wolff (1989) and Swendsen-Wang (1987) cluster algorithms stochastically bond aligned neighboring spins with probability p_add = 1 − exp(−2βJ) and flip entire clusters at once with 100% acceptance, slashing the dynamic critical exponent to z ≈ 0.25.',
    ],
    formulas: [
      {
        label: 'Wolff Cluster Bond Probability and Finite-Size Scaling Law',
        tex: 'p_{\\mathrm{add}} = 1 - e^{-2\\beta J}, \\qquad \\chi(T, L) = L^{\\gamma/\\nu} \\, \\tilde{\\chi}\\!\\left( (T - T_c) L^{1/\\nu} \\right)',
        legend: [
          { symbol: 'p_{\\mathrm{add}}', meaning: 'Choosing p_add = 1 − exp(−2βJ) exactly cancels the cluster-boundary energy change against the proposal probability ratio, making the acceptance rate identically 1' },
          { symbol: '\\tilde{\\chi}', meaning: 'Universal scaling function: plotting χ L^{−γ/ν} vs. (T − T_c)L^{1/ν} collapses data from multiple lattice sizes L onto a single master curve' },
        ],
      },
    ],
  },

  'mc-adv-cbmc-wanglandau': {
    id: 'mc-adv-cbmc-wanglandau',
    title: 'Advanced MC Methods for Complex Molecules and High Barriers: CBMC, Wang-Landau, and Parallel Tempering',
    bullets: [
      {
        lead: 'Configurational-Bias Monte Carlo (CBMC)',
        text: 'Randomly inserting long-chain alkanes or polymers into narrow pores almost always results in steric clashes. CBMC grows chains segment-by-segment from k Boltzmann-weighted trial orientations and rigorously removes generation bias via the Rosenbluth weight ratio W_new / W_old, enabling GCMC adsorption and phase-equilibrium studies of chain molecules.',
      },
      {
        lead: 'Wang-Landau Sampling (Direct Density of States g(E))',
        text: 'Performs a flat-histogram random walk in energy space by multiplicatively updating the estimated density of states upon each visit (g(E) ← f · g(E)). Once g(E) converges, partition functions, heat capacities, and free-energy barriers are recovered analytically at every temperature from a single run.',
      },
      {
        lead: 'Parallel Tempering (Replica Exchange MC)',
        text: 'Runs multiple replicas simultaneously across a temperature ladder T₁ < … < T_M and attempts configuration swaps between neighboring temperatures with acceptance P_swap = min(1, exp((β_i − β_j)(E_i − E_j))). Highly effective for frustrated rugged landscapes such as spin glasses and protein folding.',
      },
    ],
  },

  'mc-adv-wanglandau-exact': {
    id: 'mc-adv-wanglandau-exact',
    title: 'Exact Algorithm of Wang–Landau Sampling (2001) and Tunneling Across First-Order Barriers',
    paragraphs: [
      'Wang & Landau (2001, Phys. Rev. Lett. 86, 2050) introduced a temperature-independent energy-space random walk that computes the exact density of states g(E) directly. Transitions E₁ → E₂ are accepted with probability p(E₁ → E₂) = min[g(E₁)/g(E₂), 1] (Eq. 1), and each visited bin updates g(E) → g(E)·f (starting from f₀ = e¹ ≈ 2.71828) and histogram H(E) → H(E) + 1.',
      'Whenever every bin in H(E) reaches at least 80% of the mean ("flatness" criterion), H(E) is reset and the modification factor is tightened via f_{i+1} = √f_i. Because detailed-balance violation scales with ln f (Eq. 2), iterating until f_final = exp(10⁻⁸) ≈ 1.00000001 guarantees convergence to the exact g(E). On the 256×256 2D Ising model, 6.1×10⁶ sweeps achieved <0.0008% free-energy error, and on the first-order 2D 10-state Potts model (L = 200, Fig. 4)—where standard and cluster MC freeze—Wang–Landau effortlessly tunneled across a free-energy valley of depth 9×10⁻¹⁰.',
    ],
    formulas: [
      {
        label: 'Wang–Landau (2001) Transition Probability (Eq. 1) and All-Temperature Free Energy from g(E) (Eq. 3)',
        tex: 'p(E_1 \\to E_2) = \\min\\!\\left[ \\frac{g(E_1)}{g(E_2)},\\; 1 \\right], \\qquad F(T) = -k_B T \\ln\\!\\left( \\sum_E g(E)\\, e^{-E / k_B T} \\right)',
        legend: [
          { symbol: 'f_{i+1} = \\sqrt{f_i}', meaning: 'Modification factor is reduced by square root after each flat histogram (H(E) ≥ 0.8 ⟨H⟩), converging once ln f ≤ 10⁻⁸' },
          { symbol: 'F(T), S(T), C(T)', meaning: 'Free energy, entropy, and heat capacity at any temperature T are obtained analytically from a single converged g(E)' },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. COSMO-RS / COSMO-SAC (cosmoTheory.ts) — 11 chapters
  // =========================================================================
  'cosmo-beg-why-fast': {
    id: 'cosmo-beg-why-fast',
    title: 'Why Are COSMO-RS and COSMO-SAC Orders of Magnitude Faster Than MD for Solubility Prediction?',
    paragraphs: [
      'Evaluating the solubility of a drug or solute across 100 candidate solvents via MD free-energy calculations (TI / FEP) requires solvating each case in thousands of explicit solvent molecules and running tens of nanoseconds per system—taking weeks to months.',
      'COSMO-RS and COSMO-SAC fundamentally change the workflow: a single continuum-solvent DFT calculation (COSMO) is run once per molecule to store its screening surface charge histogram (σ-profile) in a database. Thereafter, solving a 1D statistical-thermodynamic integral equation takes only milliseconds, instantly predicting activity coefficients, solubilities, vapor-liquid equilibria, and liquid-liquid extraction across all 100 solvents, arbitrary temperatures, and arbitrary compositions.',
    ],
    table: {
      headers: ['Representative Molecule', 'Characteristic σ-Profile Peak Positions', 'Chemical Character', 'Miscibility Intuition'],
      rows: [
        ['Water (H₂O)', 'Huge peaks at far left (−0.016) & far right (+0.017); sparse center', 'Strongest amphoteric H-bond donor & acceptor', 'Strongly solvates polar/H-bonding solutes; strongly repels nonpolar oils (hydrophobic effect)'],
        ['n-Hexane / Toluene', 'Sharp single peak strictly around the center (σ ≈ 0)', 'Purely nonpolar (dispersion-dominated)', 'Strongly phase-separates from water (ln γ∞ > 6); near-ideal mixing with other nonpolars'],
        ['Ethanol / Methanol', 'Center (alkyl tail) + both polar tails (OH group)', 'Amphiphilic (polar + nonpolar)', 'Compatible with both water and oils; versatile cosolvents and extractants'],
        ['Acetone / DMSO / THF', 'Center + strong right-hand peak (σ > +0.012) only', 'Aprotic H-bond acceptor', 'Cannot self-H-bond, but strongly stabilizes H-bond donors (chloroform, water, phenols)'],
        ['Chloroform (CHCl₃)', 'Center + left-hand shoulder (σ ≈ −0.010)', 'Dedicated weak H-bond donor', 'Exhibits negative deviation (γ∞ < 1, exothermic mixing) with acceptors like acetone or ethyl acetate'],
      ],
    },
    callout: {
      tone: 'amber',
      title: 'When Ignoring Conformers Causes Major Prediction Errors',
      text: 'Flexible molecules capable of intramolecular hydrogen bonding—such as ethylene glycol, carboxylic acids, and pharmaceuticals—adopt extended conformations in polar water but fold into internally H-bonded rings in nonpolar hexane. Including multiple low-energy conformers in COSMO-RS calculations dramatically improves quantitative accuracy.',
    },
  },

  'cosmo-beg-strengths': {
    id: 'cosmo-beg-strengths',
    title: 'Strengths and Limitations of COSMO-RS / COSMO-SAC (Practical Scope Guide)',
    bullets: [
      {
        lead: 'Where COSMO-RS / SAC Excels',
        text: 'High-throughput solvent screening (ranking 1,000 solvents in minutes), vapor-liquid equilibrium (VLE) and azeotrope prediction, liquid-liquid extraction (log P / K_ow), ionic liquid and deep eutectic solvent (DES) design, and de novo property prediction for newly synthesized intermediates lacking experimental data.',
      },
      {
        lead: 'Where Caution or Auxiliary Data Is Needed',
        text: '(1) Absolute solid solubility requires crystal melting point T_m and enthalpy of fusion ΔH_fus (one experimental anchor or external estimate); (2) concentrated strong electrolytes require Pitzer / e-COSMO long-range ionic extensions; (3) polymer chain entanglement and chemical reaction barriers belong to MD and DFT.',
      },
    ],
  },

  'cosmo-beg-virtual-cubic-dielectric': {
    id: 'cosmo-beg-virtual-cubic-dielectric',
    title: 'Why Continuum Models (COSMO) Succeed for Water Yet Struggle with Acetone (Klamt, 1995)',
    paragraphs: [
      'Using a thought experiment of "virtual cubic molecules" (Fig. 1), Klamt (1995) lucidly explained both the failure of dielectric continuum models and the necessity of COSMO-RS. Because water possesses balanced positive and negative screening charge densities (σ ∈ [−0.03, +0.03] e/Å²), pairing water molecules leaves only ~1% residual charge mismatch in the ground state—closely mimicking an ideal conductor (ε → ∞).',
      'By contrast, acetone has abundant negative polar surface (carbonyl oxygen) but lacks matching strong positive hydrogen-bond donor surface; consequently, roughly 1/3 of its surface charge mismatch remains uncompensated even in pure liquid acetone (dielectric saturation). Klamt et al. (1998, Appendix 1) confirmed that while water requires 80% dipole alignment, orientational screening in acetone and methanol saturates at 50%. COSMO-RS quantifies precisely this residual solvent–solvent surface mismatch via pairwise segment statistical thermodynamics.',
    ],
  },

  'cosmo-beg-klamt2011-dcsm-critique': {
    id: 'cosmo-beg-klamt2011-dcsm-critique',
    title: 'Fundamental Breakdown of Dielectric Continuum Models (7 kT Saturation) and the "North Pole = Conductor" Paradigm (Klamt, 2011 WIREs Review)',
    paragraphs: [
      'Klamt (2011, WIREs Comput. Mol. Sci. 1, 699–709) demonstrated via elementary statistical mechanics why dielectric continuum solvation models (DCSMs such as PCM) fundamentally fail to distinguish solvents with nearly identical dielectric constants ε but vastly different chemistries (e.g., cyclohexane vs. benzene, methoxyphenol vs. heptanone). Treating a polar liquid as a linear homogeneous dielectric ε requires the reorientation energy of nearest-neighbor solvent dipoles around a solute dipole to be much smaller than kT (~2.5 kJ/mol at room temperature).',
      'In reality, two typical 2-Debye dipoles (radius 2 Å, separation 4 Å) exhibit a reorientation energy of 17 kJ/mol (~7 kT!), reduced by at most 20% by outer conductor screening and further amplified by 10–30 kJ/mol of hydrogen bonding. Thus, the first solvation shell of polar solvents is deeply in the nonlinear "orientational saturation" regime, invalidating ε as a microscopic descriptor. COSMO-RS instead anchors its reference state at the "North Pole" (non-interacting solute inside an ideal conductor) rather than vacuum (the "South Pole"), achieving a mean absolute error of 0.5 kcal/mol across 2,436 experimental solvation free energies—approaching the experimental uncertainty floor.',
    ],
    bullets: [
      {
        lead: 'Self-Consistent Treatment of Multiple Conformations (Klamt, 2011 Sidebar)',
        text: 'Low-polarity internally H-bonded conformers and open high-polarity conformers shift populations drastically between water and hexane. COSMOtherm evaluates the conformer partition function self-consistently from each conformer\'s solvent-dependent chemical potential μ_S^X (Eq. 11).',
      },
      {
        lead: 'Broad Applications Without Re-Parameterizing Neutral-Molecule Constants (pp. 706–707)',
        text: 'Using the same neutral-molecule parameterization, COSMO-RS extends seamlessly to ionic liquids (modeled as equimolar cation + anion mixtures since 2002), aqueous/non-aqueous pK_a, fluid interfaces, micelles, and biomembranes (COSMOmic), as well as σ-moment QSAR descriptors (blood–brain barrier partitioning, soil sorption, activated-carbon adsorption).',
      },
    ],
  },

  'cosmo-int-cavity-averaging': {
    id: 'cosmo-int-cavity-averaging',
    title: 'From the COSMO Conductor Cavity Equation to σ-Profile Construction',
    paragraphs: [
      'A COSMO calculation constructs a molecular cavity surface (SAS / Connolly surface) by overlapping atom-centered spheres with radii ~1.17× Bondi van der Waals radii, tessellated into ~500–2,000 tiny surface segments. Enforcing zero total electrostatic potential on the ideal conductor boundary yields the linear system determining the screening charge vector q* that cancels the quantum-chemical solute potential.',
      'To smooth numerical discretization noise in raw segment charge densities σ_m = q_m* / a_m, an area-weighted Gaussian averaging kernel with effective contact radius r_av (typically 0.5–0.817 Å) produces averaged densities σ_ave, whose area histogram defines the molecular σ-profile (Bell et al., 2020).',
    ],
    formulas: [
      {
        label: 'Ideal-Conductor Screening Charge Equation and Surface Charge Averaging Formula',
        tex: '\\mathbf{A}\\mathbf{q}^* = -\\boldsymbol{\\Phi}_{\\mathrm{solute}}, \\qquad \\sigma_m = \\frac{\\sum_n \\sigma_n^* \\frac{r_n^2 r_{\\mathrm{av}}^2}{r_n^2 + r_{\\mathrm{av}}^2} \\exp\\!\\left(-\\frac{d_{mn}^2}{r_n^2 + r_{\\mathrm{av}}^2}\\right)}{\\sum_n \\frac{r_n^2 r_{\\mathrm{av}}^2}{r_n^2 + r_{\\mathrm{av}}^2} \\exp\\!\\left(-\\frac{d_{mn}^2}{r_n^2 + r_{\\mathrm{av}}^2}\\right)}',
        legend: [
          { symbol: 'd_{mn}', meaning: 'Three-dimensional Euclidean distance between surface segments m and n' },
          { symbol: 'r_{\\mathrm{av}}', meaning: 'Effective radius of a physical intermolecular surface contact patch (averaging length scale)' },
        ],
      },
    ],
  },

  'cosmo-int-thermo-apps': {
    id: 'cosmo-int-thermo-apps',
    title: 'Converting Activity Coefficients γ_i into Practical Phase Equilibria (VLE, LLE, SLE, log P)',
    paragraphs: [
      'Activity coefficients γ_i(x, T) and chemical potentials μ_i^S predicted by COSMO-RS / COSMO-SAC feed directly into exact thermodynamic phase-equilibrium relations across chemical engineering and pharmaceutical science.',
    ],
    formulas: [
      {
        label: 'Vapor-Liquid Equilibrium (VLE), Liquid-Liquid Equilibrium (LLE), Solid Solubility (SLE), and Partition Coefficient (log P)',
        tex: 'y_i P = x_i \\gamma_i P_i^{\\mathrm{sat}} \\;(\\text{VLE}), \\qquad x_i^{\\alpha}\\gamma_i^{\\alpha} = x_i^{\\beta}\\gamma_i^{\\beta} \\;(\\text{LLE})',
      },
      {
        tex: '\\ln x_i^{\\mathrm{sat}} = -\\frac{\\Delta H_{\\mathrm{fus}}}{R}\\left(\\frac{1}{T} - \\frac{1}{T_m}\\right) - \\ln \\gamma_i(x_i^{\\mathrm{sat}}, T) \\;(\\text{SLE}), \\qquad \\log_{10} P_{\\mathrm{ow}} = \\log_{10}\\!\\left(\\frac{\\gamma_i^{\\mathrm{water},\\infty}\\, V_m^{\\mathrm{water}}}{\\gamma_i^{\\mathrm{octanol},\\infty}\\, V_m^{\\mathrm{octanol}}}\\right)',
        legend: [
          { symbol: 'P_i^{\\mathrm{sat}}', meaning: 'Pure-component saturation vapor pressure (from gas-phase chemical potential difference or Antoine equation)' },
          { symbol: '\\Delta H_{\\mathrm{fus}}, T_m', meaning: 'Enthalpy of fusion and melting temperature of the crystalline solute; for relative solvent ranking of a single solute, ΔG_fus cancels out so ln γ_i alone determines the ranking!' },
        ],
      },
    ],
  },

  'cosmo-int-klamt-1993-1998': {
    id: 'cosmo-int-klamt-1993-1998',
    title: 'Primary-Literature Foundations: From COSMO (1993) to Quantitative COSMO-RS (1998)',
    paragraphs: [
      'Klamt & Schüürmann (1993) simplified continuum electrostatics by replacing exact finite-ε boundary conditions with the ideal-conductor (ε = ∞) condition Φ = B Q + A q* = 0, giving q* = −A⁻¹ B Q (Eqs. 9–10) scaled by f(ε) = (ε − 1)/(ε + 1/2) (Appendix A) with relative error below 1/(2ε) (<0.6% in water). Crucially, analytical nuclear gradients of ΔE (Eqs. 13–16) became inexpensive, making in-solution geometry optimization practical for the first time (e.g., capturing the 7.3 kcal/mol stabilization of open glycine zwitterion in water).',
      'Next, Klamt, Jonas, Bürger, & Lohrenz (1998) validated DFT-based COSMO-RS (DMol BPW91/DNP) against 642 experimental data points across 217 compounds and six properties. Using just 8 universal parameters (Table 4: r_av = 0.5 Å, a_eff = 7.1 Å², α\' = 1288, f_corr = 2.4, c_hb = 7400, σ_hb = 0.0082 e/Å², λ = 0.14, etc.) plus two element-specific constants (cavity radius ≈ 120% vdW and dispersion τ_k, Table 3), they achieved an overall RMS error of 0.40 kcal/mol (~factor of 2 in equilibrium constants). Notably, introducing the explicit hydrogen-bond term E_hb (Eq. 22) halved the RMS error from 0.8 to 0.4 kcal/mol, while omitting the outlying charge correction caused errors up to 25%.',
    ],
    formulas: [
      {
        label: 'Klamt & Schüürmann (1993) COSMO Screening Charges, Energy (Eqs. 10, 12), and Dielectric Scaling',
        tex: '\\mathbf{q}^* = -\\mathbf{A}^{-1}\\mathbf{B}\\mathbf{Q}, \\qquad \\Delta E_{\\mathrm{COSMO}} = -\\frac{1}{2} f(\\varepsilon)\\, \\mathbf{Q}^\\top \\mathbf{B}^\\top \\mathbf{A}^{-1}\\mathbf{B}\\mathbf{Q}, \\qquad f(\\varepsilon) = \\frac{\\varepsilon - 1}{\\varepsilon + 1/2}',
        legend: [
          { symbol: 'f(\\varepsilon)', meaning: 'Dielectric scaling factor mapping the ideal-conductor solution to finite ε (relative error < 1/(2ε), < 0.6% for water)' },
        ],
      },
      {
        label: 'Klamt et al. (1998) Electrostatic Misfit + Hydrogen-Bonding Term (Eq. 22)',
        tex: 'E_{\\mathrm{misfit}} = \\frac{\\alpha\'}{2}(\\sigma + \\sigma\')^2, \\qquad E_{\\mathrm{hb}} = c_{\\mathrm{hb}} \\max\\!\\left[0,\\; \\sigma_{\\mathrm{acc}} - \\sigma_{\\mathrm{hb}}\\right] \\min\\!\\left[0,\\; \\sigma_{\\mathrm{don}} + \\sigma_{\\mathrm{hb}}\\right]',
        legend: [
          { symbol: 'c_{\\mathrm{hb}}, \\sigma_{\\mathrm{hb}}', meaning: 'Optimized Klamt et al. (1998) Table 4 values: c_hb = 7400, σ_hb = 0.0082 e/Å² (corresponding to electronic polarization factor f_pol ≈ 0.64)' },
        ],
      },
    ],
  },

  'cosmo-int-klamt2011-oce-cavity': {
    id: 'cosmo-int-klamt2011-oce-cavity',
    title: 'COSMO vs. PCM / IEFPCM: Outlying Charge Resilience, the x = 0.5 Misconception, and Klamt Cavity Radii (Klamt, 2011)',
    paragraphs: [
      'Klamt (2011, pp. 700–702) traced COSMO\'s numerical superiority over classical dielectric PCM directly to the boundary-condition operator. Exact dielectric PCM (Eq. 1) requires the normal electric-field operator E⊥ (potential gradient projected onto surface normals), making it hypersensitive to electron density tails escaping the cavity—yielding outlying charge errors (OCE) of 20% for neutral molecules and >100% for anions. COSMO (Eq. 2) relies solely on the electrostatic potential operator V standard in every quantum chemistry code, cutting OCE sensitivity by an order of magnitude and matching later IEFPCM / SS(V)PE accuracy at lower computational cost.',
      'A pervasive practical myth claims that "COSMO is valid only for high-dielectric polar solvents." This arose solely because certain C-PCM re-implementations hardcoded x = 0 in f(ε) = (ε − 1)/(ε + x) (Eq. 3). With the original optimal value x = 0.5, COSMO remains highly accurate for neutral solutes all the way down to nonpolar alkanes (ε = 2), and Barone et al. verified that C-PCM (x = 0.5 for neutrals, x = 0 for ions) is virtually indistinguishable from IEFPCM. For cavity construction, expensive isodensity cavities offer no quantitative gain and suffer SCF convergence instability; element-specific atom-centered spheres (~1.2× Bondi radii for DFT, larger for HF due to electrostatic overestimation) with smooth triangle closure at sphere intersections remain the most robust and accurate choice.',
    ],
    formulas: [
      {
        label: 'Exact Dielectric PCM (Eq. 1) vs. COSMO Conductor Operator (Eq. 2) and Scaling Function (Eq. 3, Klamt 2011)',
        tex: '\\mathbf{A}_D = \\mathbf{E}^\\perp - \\frac{4\\pi\\varepsilon}{\\varepsilon - 1}\\mathbf{S}^{-1} \\;(\\text{PCM}) \\quad\\text{vs}\\quad \\mathbf{A}_C = \\mathbf{V}, \\; \\mathbf{B}_C = f(\\varepsilon)\\tilde{\\mathbf{V}}, \\; f(\\varepsilon) = \\frac{\\varepsilon - 1}{\\varepsilon + x}',
        legend: [
          { symbol: 'x = 0.5', meaning: 'Optimal scaling constant for neutral solutes, preserving accuracy down to nonpolar solvents (ε = 2); x = 0 applies specifically to ions in low-dielectric media' },
        ],
      },
    ],
  },

  'cosmo-adv-statmech-comparison': {
    id: 'cosmo-adv-statmech-comparison',
    title: 'Statistical Mechanics of Independent Surface-Segment Pairs and Rigorous Comparison of COSMO-RS vs. COSMO-SAC Variants',
    paragraphs: [
      'Both COSMO-RS and COSMO-SAC treat the liquid phase as an ensemble of independently interacting surface-segment pairs of area a_eff (the quasichemical / Guggenheim local-composition limit). Minimizing the total free energy of pairwise segment contacts yields the self-consistent integral equations for the σ-potential μ_S(σ) or segment activity coefficient Γ_S(σ).',
      'While sharing the same physical core, Klamt\'s COSMO-RS and Lin & Sandler\'s COSMO-SAC (including NIST COSMO-SAC-2010 / COSMO-SAC-dsp, Bell et al., 2020) differ in four refined respects: (1) reference state (ideal conductor μ_S(σ) in COSMO-RS vs. pure-liquid segment activity Γ_S(σ) in COSMO-SAC), (2) explicit separation of H-bond surface types into OH, other H-bond (OT), and non-H-bond (NHB) profiles, (3) explicit dispersion treatment, and (4) Staverman-Guggenheim combinatorial parameterization.',
    ],
    formulas: [
      {
        label: 'COSMO-SAC Segment Activity Coefficient Γ_S(σ) and Staverman-Guggenheim Combinatorial Term',
        tex: '\\ln \\Gamma_S(\\sigma_m) = -\\ln\\!\\left[ \\sum_n p_S(\\sigma_n)\\,\\Gamma_S(\\sigma_n)\\exp\\!\\left(-\\frac{\\Delta W(\\sigma_m, \\sigma_n)}{RT}\\right) \\right]',
      },
      {
        tex: '\\ln \\gamma_i^{\\mathrm{comb,SG}} = \\ln\\frac{\\phi_i}{x_i} + \\frac{z}{2} q_i \\ln\\frac{\\theta_i}{\\phi_i} + l_i - \\frac{\\phi_i}{x_i}\\sum_j x_j l_j, \\qquad l_i = \\frac{z}{2}(r_i - q_i) - (r_i - 1)',
        legend: [
          { symbol: '\\phi_i, \\theta_i', meaning: 'Volume and surface-area fractions of component i (r_i = V_i/V_std, q_i = A_i/A_std, coordination number z = 10)' },
          { symbol: '\\Delta W(\\sigma_m, \\sigma_n)', meaning: 'Segment exchange energy = (α\'/2)(σ_m+σ_n)² + c_HB(t_m, t_n)(σ_acc − σ_HB)(σ_don + σ_HB) (COSMO-SAC-2010 distinguishes c_HB for OH–OH, OH–OT, and OT–OT pairs)' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'COSMO-SAC-dsp (Explicit Dispersion Extension)',
        text: 'Standard COSMO-SAC struggled with dispersion differences between nonpolar species (e.g., perfluoroalkane–hydrocarbon immiscibility). Introducing element-specific dispersion parameters w_i in COSMO-SAC-dsp (Hsieh et al. / Bell et al., 2020) substantially improves fluorinated and water–alkane mixtures.',
      },
      {
        lead: 'Strict DFT Functional & Basis Consistency Rule',
        text: 'Parameters (α\', c_HB, σ_HB, a_eff) are calibrated to σ distributions generated at one specific DFT level (e.g., DMol3 VWN-BP/DNP, TURBOMOLE BP86/TZVP, or ORCA BP86/def2-TZVP). Mixing .cosmo files from different functionals (such as B3LYP or HF) shifts charge polarization scales by several percent and introduces systematic activity-coefficient errors (openCOSMO-RS, Gerlach et al., 2024).',
      },
      {
        lead: 'Extensions to Ionic Liquids, Deep Eutectic Solvents (DES), and Electrolytes',
        text: 'Treating ionic liquids as equimolar independent cations and anions ("electroneutral ion approach") enables de novo screening of countless cation × anion combinations for gas absorption (e.g., CO₂ capture). For concentrated strong electrolytes, coupling with a Pitzer–Debye–Hückel long-range electrostatic term is standard.',
      },
    ],
  },

  'cosmo-adv-lin-sandler-gibbs-duhem': {
    id: 'cosmo-adv-lin-sandler-gibbs-duhem',
    title: 'Thermodynamic Consistency (Gibbs–Duhem Proof) of Lin & Sandler (2002) COSMO-SAC and UNIFAC Benchmarks',
    paragraphs: [
      'Lin & Sandler (2002, Ind. Eng. Chem. Res. 41, 899–913) proved mathematically (Appendix 2, Eq. A2.2) that the original COSMO-RS combinatorial expression (Klamt 1998, Eq. 17) overcounted degeneracy by treating surface segments as distinguishable, violating the fundamental Gibbs–Duhem identity for binary mixtures of unequal molecular surface areas (A₁ ≠ A₂).',
      'To restore exact thermodynamic consistency, Lin & Sandler formulated COSMO-SAC by coupling pure-liquid-referenced segment activity coefficients Γ_S(σ_m) (Eq. 10) with the strictly Gibbs–Duhem-consistent Staverman–Guggenheim combinatorial term (Eqs. 3, 12). Remarkably, whereas UNIFAC requires 168 and Modified UNIFAC requires 612 functional-group interaction parameters, COSMO-SAC uses only 2 adjustable segment parameters (a_eff = 7.50 Å² and c_hb = 85,580 kcal/mol·Å⁴/e²). The authors also candidly noted a known caveat: continuum overpolarization in certain halogenated hydrocarbons such as chloroform.',
    ],
    formulas: [
      {
        label: 'Lin & Sandler (2002) Appendix 2 (Eq. A2.2): Gibbs–Duhem Violation of the Original COSMO-RS Combinatorial Term',
        tex: 'x_1 \\frac{\\partial \\ln \\gamma_1}{\\partial x_1} + x_2 \\frac{\\partial \\ln \\gamma_2}{\\partial x_1} = \\frac{-\\lambda (A_1 - A_2)}{x_1 A_1 + x_2 A_2} \\neq 0 \\quad (A_1 \\neq A_2)',
        legend: [
          { symbol: 'A_1, A_2', meaning: 'Molecular surface areas of components 1 and 2; in COSMO-SAC, combining Staverman–Guggenheim with self-consistent Γ_S(σ) makes the right-hand side identically zero' },
        ],
      },
    ],
    table: {
      headers: ['Benchmark Metric (Lin & Sandler, 2002 Tables 1 & 2)', 'COSMO-SAC (2 params)', 'UNIFAC (168 params)', 'Modified UNIFAC (612 params)'],
      rows: [
        ['Blind binary VLE (243 mixtures)', 'Vapor comp. AAD y = 0.03 / Pressure AAD% P = 9%', 'Fails on unparameterized groups', 'Fails on unparameterized groups'],
        ['Octanol/water partition log K_ow (64 compounds RMS)', '0.48 (best)', '0.65', '0.83'],
        ['Infinite-dilution activity in water ln γ∞_water (RMS)', '1.65 (best)', '1.92', '2.43'],
        ['Infinite-dilution activity in hexane ln γ∞_hexane (RMS)', '0.50', '0.32', '0.26'],
      ],
    },
  },

  'cosmo-adv-klamt2011-dcosmors': {
    id: 'cosmo-adv-klamt2011-dcosmors',
    title: 'Direct COSMO-RS (D-COSMO-RS): Incorporating σ-Potentials into the Fock Matrix and DFT Validation of Bilinear H-Bonding (Klamt, 2011)',
    paragraphs: [
      'Standard COSMO-RS achieves extraordinary screening speed precisely because quantum chemistry is executed only once in the ε = ∞ ideal-conductor reference state. However, this prevents direct prediction of electronic response properties that depend on how a specific real solvent perturbs the solute wavefunction—such as solvatochromic shifts in UV-Vis/fluorescence spectra, NMR chemical shifts, or EPR g-tensors.',
      'Direct COSMO-RS (D-COSMO-RS, Sinnecker et al., 2006; Klamt, 2011 p. 707) overcomes this limitation by translating the solvent-specific σ-potential μ_S(σ) directly into a Fock-matrix operator inside the SCF loop, converging the solute electron density self-consistently with the solvent\'s full electrostatic and hydrogen-bonding response. This unlocks spectroscopic accuracy previously attainable only via expensive explicit-solvent QM/MM calculations, at continuum cost. Klamt (2011, Eq. 6) also highlights large-scale DFT validation across thousands of donor–acceptor complexes confirming the bilinear hydrogen-bonding law ΔE_HB = a_contact c_HB min(0, σσ\' − σ_HB²).',
    ],
    formulas: [
      {
        label: 'Klamt (2011) Dispersion and Bilinear Hydrogen-Bonding Contact Energies Relative to the Conductor Reference (Eqs. 4–7)',
        tex: 'E_{\\mathrm{vdW}}^X \\cong \\sum_\\alpha \\tau_{\\mathrm{el}(\\alpha)} A_\\alpha^X, \\qquad \\Delta E_{\\mathrm{HB}} \\cong a_{\\mathrm{contact}}\\, c_{\\mathrm{HB}} \\min\\!\\left(0,\\; \\sigma\\sigma\' - \\sigma_{\\mathrm{HB}}^2\\right)',
        legend: [
          { symbol: '\\sigma\\sigma\' - \\sigma_{\\mathrm{HB}}^2', meaning: 'Activates strictly for opposite-sign polar donor–acceptor contacts exceeding threshold σ_HB and scales bilinearly with polarity (verified across thousands of DFT complexes)' },
        ],
      },
    ],
  },

  // =========================================================================
  // 5. MLIP (mlipTheory.ts) — 6 chapters
  // =========================================================================
  'mlip-beg-decision': {
    id: 'mlip-beg-decision',
    title: 'When to Choose Classical Force Fields, DFT, or MLIPs? (Practical Decision Flowchart)',
    paragraphs: [
      'Although MLIPs are extraordinarily powerful, they are not the optimal tool for every problem. For a 1-microsecond MD simulation of a 500,000-atom solvated protein, classical force fields (AMBER / CHARMM) remain >100× faster; conversely, for electronic excitations or spin-state analysis of a 20-atom complex, solving DFT / TD-DFT directly is definitive.',
    ],
    table: {
      headers: ['Research / Engineering Question', 'Most Suitable Method', 'Rationale & Key Considerations'],
      rows: [
        ['Non-reactive dynamics of >10⁵ atoms over μs timescales', 'Classical Force-Field MD', 'MLIPs are 10–100× slower than classical force fields; classical MD still dominates huge non-reactive biomolecular/polymer systems'],
        ['Catalysis, battery degradation, or phase transitions (10³ atoms, ns)', 'MLIP (MACE, DeePMD, etc.)', 'The sweet spot of MLIPs: directly simulates bond breaking/formation ~10⁴× faster than DFT'],
        ['Rank solubilities across 100 candidate solvents in minutes', 'COSMO-RS / COSMO-SAC', 'Continuum statistical thermodynamics outperforms MD/MLIP by orders of magnitude for phase-equilibrium screening'],
        ['Electronic band structures, UV-Vis absorption, or spin density', 'DFT / TD-DFT', 'Standard MLIPs output the nuclear potential energy surface E(R), not explicit electronic orbitals'],
        ['Immediate relaxation or exploratory MD of an unknown crystal today', 'Universal uMLIP (MACE-MP-0 / CHGNet)', 'Run zero-shot immediately, then verify top candidates with DFT or light fine-tuning'],
      ],
    },
    callout: {
      tone: 'violet',
      title: 'MLIP Accuracy Benchmarks: "Chemical Accuracy" and "1 meV/atom"',
      text: 'Quantitative "chemical accuracy" for reaction energetics is 1 kcal/mol ≈ 43 meV (0.043 eV). State-of-the-art MLIPs (MACE, NequIP, Allegro) routinely achieve energy errors of 1–5 meV/atom and force errors of 20–60 meV/Å within their training domain—closely matching reference DFT.',
    },
  },

  'mlip-beg-definition-workflow': {
    id: 'mlip-beg-definition-workflow',
    title: 'Rigorous Definition of ML Potentials and Pitfalls to Avoid (Behler 2016 / Unke et al. 2021)',
    paragraphs: [
      'Behler (2016) defines an ML potential as (1) a direct functional mapping from atomic coordinates to potential energy learned via ML, (2) introducing no physical approximations beyond the reference electronic-structure method, and (3) trained exclusively on a completely consistent, single-level electronic-structure dataset. Mixing different DFT functionals, basis sets, software versions, or experimental values injects massive contradictory noise and destroys accuracy (Unke et al., 2021, Sec. 3.3.7).',
      'Unke et al. (2021, Chem. Rev.) further codified practical best practices and failure modes. For example, training solely on 300 K AIMD trajectories to run 300 K production MLIP-MD almost guarantees extrapolation into unvisited regions and structural collapse ("holes"); one must proactively build a safety buffer using high-temperature AIMD (≥500 K), metadynamics, or active learning (Query-by-Committee).',
    ],
    bullets: [
      {
        lead: 'Automatic Capture of Electronic Effects Missed by Classical Force Fields (Unke et al., 2021, Sec. 4.1)',
        text: 'Ethanol lone-pair attractions, sp² ↔ sp³ nitrogen rehybridization in paracetamol, and n → π* orbital donation in aspirin cannot be captured by fixed classical force fields, yet sGDML trained on just 1,000 CCSD(T) configurations reproduces all of them automatically—up to 10⁹× faster than direct AIMD.',
      },
      {
        lead: 'Practicability Check and the "No-ReLU" Rule',
        text: 'If only a single short trajectory is needed, running AIMD directly may be cheaper than building a full MLIP dataset. Moreover, because forces F = −∇E must be continuously differentiable for energy-conserving MD, standard vision activations like ReLU (discontinuous derivative at x = 0) are forbidden; smooth activations (tanh, SiLU, Shifted Softplus) must be used.',
      },
    ],
  },

  'mlip-int-receptive-scaling': {
    id: 'mlip-int-receptive-scaling',
    title: 'Cutoff Radius r_c, Effective Receptive Field, Neighbor Lists, and Learning Scaling Laws',
    paragraphs: [
      'In message-passing graph neural networks (MPNNs), each layer aggregates information from neighbors within cutoff r_c. Stacking L message-passing layers expands atom i\'s effective receptive field to R_eff = L × r_c. While deeper networks capture longer-range correlations, they impose a severe communication bottleneck in multi-GPU domain-decomposed parallel MD.',
    ],
    formulas: [
      {
        label: 'Effective Receptive Field and Ghost-Atom Communication Halo Growth in Parallel MD',
        tex: 'R_{\\mathrm{eff}} = L \\cdot r_c, \\qquad N_{\\mathrm{ghost}} \\propto (L_{\\mathrm{box}} + 2 L r_c)^3 - L_{\\mathrm{box}}^3',
        legend: [
          { symbol: 'L, r_c', meaning: 'Number of message-passing layers L and single-layer cutoff r_c (e.g., r_c = 5 Å with L = 6 expands R_eff to 30 Å!)' },
          { symbol: 'N_{\\mathrm{ghost}}', meaning: 'Boundary halo atoms requiring inter-GPU communication; compact models like MACE (L = 2) or strictly local Allegro (L_eff = 1) scale smoothly to millions of atoms' },
        ],
      },
      {
        label: 'Log-Log Learning Curve Power-Law Scaling of MLIPs',
        tex: '\\mathrm{RMSE}(N_{\\mathrm{train}}) \\approx A \\cdot N_{\\mathrm{train}}^{-\\alpha}',
        legend: [
          { symbol: '\\alpha', meaning: 'Scaling exponent governing data efficiency; equivariant GNNs (NequIP / MACE) exhibit significantly steeper exponents α than invariant models, cutting error rapidly with little data (Batzner et al., 2022)' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Virial Stress and NPT-MD Fidelity',
        text: 'To accurately reproduce crystal lattice constants, elastic moduli, and liquid densities under NPT-MD, the training loss must include all 6 components of the DFT stress tensor alongside energies and forces; omitting stress can cause pressure errors of several GPa.',
      },
      {
        lead: 'Realistic Inference-Speed Benchmarks',
        text: 'For a 1,000-atom system on one modern GPU (A100 / RTX 4090), typical per-step runtimes are ~0.05 ms for classical force fields, ~1–5 ms for fast local MLIPs (DeePMD, MTP, ACE, Allegro), ~5–20 ms for MACE, and ~10,000–100,000 ms (10–100 s) for plane-wave DFT.',
      },
    ],
  },

  'mlip-int-descriptors-hdnnp-gap': {
    id: 'mlip-int-descriptors-hdnnp-gap',
    title: 'Two Founding Milestones of High-Dimensional MLIPs (HDNNP 2007 / GAP 2010) and Model Selection (Behler 2016 / Unke 2021)',
    paragraphs: [
      'Behler & Parrinello (2007, Phys. Rev. Lett. 98, 146401) pioneered High-Dimensional Neural Network Potentials (HDNNP) by decomposing total energy into atomic contributions E = Σ E_i, encoding local environments with radial and angular Atom-Centered Symmetry Functions (ACSF: 48 inputs, 2 hidden layers × 40 tanh units) damped by a smooth cosine cutoff f_c(R_ij) = (1/2)[cos(πR_ij/R_c) + 1] (R_c = 6 Å), and sharing weights across atoms of the same element for O(N) scaling to arbitrary system sizes. Trained on 9,000 LDA bulk-Si structures (64 atoms), it achieved 5–6 meV/atom energy RMSE and ~0.2 eV/Å force RMSE, reproducing 3000 K liquid-Si RDFs and 15 GPa β-Sn phase-transition metadynamics ~10⁵× faster than DFT.',
      'In parallel, Bartók, Payne, Kondor, & Csányi (2010, Phys. Rev. Lett. 104, 136403) introduced Gaussian Approximation Potentials (GAP), projecting local neighbor density onto the 4D hypersphere (φ, θ, θ₀) and feeding three-point bispectrum invariants B_{j₁,j₂,j} of Wigner matrices U^j_{m\'m} (preserving angular phase information lost in two-point power spectra) into sparse Gaussian Process Regression (300 sparse points). GAP achieved <1 meV/atom accuracy for C, Si, Ge, and Fe, faithfully reproducing diamond elastic constants (where Brenner/Tersoff erred by >25%) and the graphite → diamond sp² → sp³ transition at 2×10⁴–10⁶× DFT speedup.',
    ],
    formulas: [
      {
        label: 'Behler–Parrinello (2007) Local Energy Decomposition and Radial/Angular ACSFs (Eqs. 2–5)',
        tex: 'E = \\sum_{i=1}^{N} E_i(\\mathbf{G}_i), \\qquad G_i^{\\mathrm{rad}} = \\sum_{j \\neq i} e^{-\\eta(R_{ij}-R_s)^2} f_c(R_{ij}), \\qquad G_i^{\\mathrm{ang}} = 2^{1-\\zeta}\\sum_{j,k \\neq i} (1+\\lambda\\cos\\theta_{ijk})^\\zeta e^{-\\eta(R_{ij}^2+R_{ik}^2+R_{jk}^2)} f_c(R_{ij}) f_c(R_{ik}) f_c(R_{jk})',
        legend: [
          { symbol: 'f_c(R_{ij})', meaning: 'Cosine cutoff function whose value and first derivative vanish smoothly at R_ij = R_c, preventing force discontinuities' },
        ],
      },
      {
        label: 'Unke et al. (2021) sGDML Conservative Force Kernel (Eq. 17) and Hybrid Energy + Force Loss (Eq. 27)',
        tex: '\\mathbf{K}_{\\mathrm{force}}(\\mathbf{x}, \\mathbf{x}\') = \\nabla_{\\mathbf{x}} K_E(\\mathbf{x}, \\mathbf{x}\') \\nabla_{\\mathbf{x}\'}^\\top, \\qquad \\mathcal{L} = \\frac{1}{N}\\sum_{i=1}^{N} \\left( \\|\\hat{\\mathbf{F}}_i - \\mathbf{F}_i\\|^2 + \\eta (\\hat{E}_i - E_i)^2 \\right)',
        legend: [
          { symbol: '\\nabla_{\\mathbf{x}} K_E \\nabla_{\\mathbf{x}\'}^\\top', meaning: 'Hessian kernel directly learning force fields while enforcing exact energy conservation a priori' },
          { symbol: '\\eta', meaning: 'Relative weighting of energy vs. force terms; NequIP (Batzner et al., 2022, Eq. 9) reports λ_F / λ_E = N_atoms² as effective' },
        ],
      },
    ],
    table: {
      headers: ['Criterion (Behler 2016 / Unke et al. 2021 Sec. 3)', 'Kernel Methods (GAP / sGDML / FCHL)', 'Neural Networks (HDNNP / SchNet / NequIP / MACE)'],
      rows: [
        ['Recommended dataset size', '< 10³–10⁴ structures (unmatched for scarce, high-level CCSD(T) data)', '> 10³–10⁴ structures (evaluation cost independent of training-set size O(1))'],
        ['Training & inference scaling', 'Exact O(M³) training / O(M) inference (O(ML²) with Nyström/sparsification)', 'SGD/Adam training scales linearly; inference cost independent of M'],
        ['Splitting & preprocessing rules', 'Never randomly split MD time series—use time splits (e.g., 80/20) to prevent leakage', 'Subtracting mean energy is safe, but adding a constant offset to forces breaks E–F consistency'],
        ['Multi-element & large systems', 'Fixed-length inverse distances in sGDML target single molecules; GAP/SOAP decomposes locally', 'End-to-end GNN element embeddings avoid combinatorial blow-up across many periodic-table species'],
      ],
    },
  },

  'mlip-adv-wigner-parity': {
    id: 'mlip-adv-wigner-parity',
    title: 'SO(3) / O(3) Group Representation Theory, Wigner D-Matrices, Parity Conservation, and Modern Architectures',
    paragraphs: [
      'Irreducible representations of the 3D rotation group SO(3) are indexed by angular momentum quantum numbers ℓ = 0, 1, 2, … (dimension 2ℓ+1), transforming under any rotation R ∈ SO(3) via the (2ℓ+1)×(2ℓ+1) Wigner D-matrix D^(ℓ)(R). Extending to O(3) by including spatial inversion (parity P: r → −r) distinguishes even-parity tensors (p = +1: true scalars 0e, pseudovectors/axial vectors 1e) from odd-parity tensors (p = −1: polar vectors 1o, pseudoscalars 0o).',
      'Potential energy must transform as an invariant even scalar (0e), while forces F = −∇E transform as an equivariant odd polar vector (1o). Every Clebsch–Gordan tensor product (ℓ₁, p₁) ⊗ (ℓ₂, p₂) → (L, p₁p₂) strictly enforces the triangle inequality |ℓ₁ − ℓ₂| ≤ L ≤ ℓ₁ + ℓ₂ and multiplicative parity p = p₁p₂, mathematically forbidding unphysical symmetry-breaking couplings.',
    ],
    formulas: [
      {
        label: 'O(3) Irreducible Transformation Law and Tensor-Product Selection Rules',
        tex: '\\mathbf{h}^{(\\ell, p)}(\\mathbf{R}\\mathbf{r}) = p^{\\det\\mathbf{R}} \\, \\mathbf{D}^{(\\ell)}(\\mathbf{R}) \\, \\mathbf{h}^{(\\ell, p)}(\\mathbf{r}), \\qquad |\\ell_1 - \\ell_2| \\le L \\le \\ell_1 + \\ell_2, \\quad p_{\\mathrm{out}} = p_1 p_2',
        legend: [
          { symbol: '\\mathbf{D}^{(\\ell)}(\\mathbf{R})', meaning: '(2ℓ+1)-dimensional Wigner D-matrix for angular momentum ℓ (ℓ = 0 is 1; ℓ = 1 is the standard 3×3 rotation matrix R)' },
          { symbol: 'p_{\\mathrm{out}} = p_1 p_2', meaning: 'Parity conservation rule guaranteeing identical energies for mirror-image enantiomers and exact inversion symmetry' },
        ],
      },
    ],
    table: {
      headers: ['Modern Architecture', 'Symmetry & Feature Structure', 'Parallel Scalability', 'Key Strengths'],
      rows: [
        ['MACE', 'E(3)-equivariant + ACE higher-order many-body expansion (2 layers)', 'High (compact receptive field 2r_c)', 'De facto modern standard for accuracy, data efficiency, and foundation models (MACE-MP-0)'],
        ['NequIP', 'E(3)-equivariant convolutions (4–6 layers)', 'Moderate (deeper MP increases halo comms)', 'Pioneered breakthrough data efficiency on just 100–1,000 structures'],
        ['Allegro', 'Strictly local E(3)-equivariant edge features (no MP)', 'Exceptional (scales to tens of millions of atoms)', 'Eliminates message passing while retaining many-body equivariant expressivity within one cutoff'],
        ['DeePMD-kit (DPA-2)', 'Local coordinate frame embedding + attention', 'Exceptional (highly optimized for LAMMPS/GPUs)', 'Extensive industrial MD track record and automated active-learning suite (DP-GEN)'],
        ['CHGNet / SevenNet / MatterSim', 'Crystal graphs + magnetic moments / equivariant MP', 'High', 'Universal uMLIP foundation models pretrained on massive databases such as Materials Project'],
      ],
    },
    bullets: [
      {
        lead: 'Frontiers in Long-Range Interactions',
        text: 'Beyond 4G-HDNNP (charge equilibration, QEq), cutting-edge methods overcome the local cutoff barrier via Ewald Message Passing (embedding reciprocal-space Fourier sums inside GNNs), Latent Ewald Summation (LES, learning long-range electrostatics from latent charges without explicit charge labels), and explicit Coulomb + D4 separation (SpookyNet / SO3LR).',
      },
      {
        lead: 'Nuclear Quantum Effects (PIMD), Anharmonic Phonons, and Reaction Networks',
        text: 'Combining MLIPs with Path-Integral MD (PIMD) makes nanosecond-scale quantum dynamics feasible for light elements (H, Li) where zero-point energy and tunneling dominate—previously impossible with AIMD-PIMD. MLIPs have also become standard engines for automated NEB and metadynamics reaction-network discovery.',
      },
    ],
  },

  'mlip-adv-nequip-unke-limits': {
    id: 'mlip-adv-nequip-unke-limits',
    title: 'NequIP\'s (Batzner et al., 2022) E(3)-Equivariant Power-Law Breakthrough and Fundamental Locality Limits (Unke et al., 2021, Sec. 5)',
    paragraphs: [
      'NequIP (Batzner et al., 2022, Nature Communications 13, 2453) lifted node features to E(3)-equivariant geometric tensors V^(l,p) (l = 0, 1, 2, 3) coupled via Clebsch–Gordan tensor-product convolutions with learnable Bessel radial bases and spherical-harmonic filters S^(l)_m(r_ij) = R(r_ij) Y^(l)_m(r̂_ij). Strikingly, equivariance altered the power-law exponent of the learning curve itself (Fig. 5): the log-log slope doubled from −0.106 (invariant l = 0) to −0.24 to −0.258 (equivariant l = 1, 2, 3), slashing revMD-17 aspirin force MAE from 42.2 (l = 0) → 12.6 (l = 1) → 8.5 (l = 2) → 8.2 meV/Å (l = 3).',
      'On four phases of water and ice (PBE0-TS, Table 3), NequIP trained on just 133 structures (<0.1% of DeepMD\'s 133,500 structures—1,000× less data!) outperformed DeepMD with a liquid-water force RMSE of 11.6 vs. 40.4 meV/Å. Trained exclusively on 3000 K molten Li₄P₂O₇, it accurately reproduced 600 K amorphous glass RDFs/ADFs, and for the Li₆.₇₅P₃S₁₁ (LiPS) solid electrolyte it predicted a Li diffusivity of 1.25×10⁻⁵ cm²/s vs. 1.37×10⁻⁵ cm²/s from AIMD (9% error).',
      'Conversely, Unke et al. (2021, Sec. 5) pinpointed two fundamental limits still confronting modern MLIPs: (1) during terminal-methylene dihedral rotation of cumulenes (C_{2+n}H₄, Fig. 20), nonlocal π-conjugation and a sharp electronic state-crossing cusp prevent both local NNPs (SchNet / PhysNet) and sGDML from capturing the torsional barrier by n = 7; (2) even on a 1D Lennard-Jones curve, multi-order curvature variation between steep short-range repulsion, equilibrium well, and long-range tail degrades a single Gaussian kernel (optimal γ = 22.12) by an order of magnitude compared to piecewise-lengthscale models (γ = 198.88 / 75.47 / 0.08), underscoring the necessity of inverse-distance r⁻¹ descriptors and explicit physical energy partitioning (E = Σ E_i + E_elec + E_D3, Fig. 21).',
    ],
    table: {
      headers: ['Benchmark (Batzner et al., 2022)', 'Baseline Comparison', 'NequIP (E(3)-Equivariant GNN)', 'Physical & Practical Impact'],
      rows: [
        ['Water + 4 ice phases (PBE0-TS, Table 3)', 'DeepMD: 133,500 structures / liquid force 40.4 meV/Å', 'Only 133 structures / liquid force 11.6 meV/Å', 'Beats baseline across all 4 phases with 1,000× less DFT data'],
        ['revMD-17 Aspirin (1,000 configs, Table 2)', 'GAP 44.9 / ANI 40.6 / FCHL19 20.9 / ACE 17.9', 'l=0: 42.2 → l=1: 12.6 → l=3: 8.2 meV/Å', 'Equivariance (l ≥ 1) doubles log-log learning-curve slope (−0.106 → −0.258)'],
        ['LiPS solid electrolyte Li diffusivity (520 K)', 'AIMD reference: 1.37×10⁻⁵ cm²/s', '1.25×10⁻⁵ cm²/s (9% error)', 'Quantitatively reproduces long-time dynamical transport beyond static errors'],
      ],
    },
  },

  // =========================================================================
  // 6. NEB & Enhanced Sampling (nebTheory.ts) — 7 chapters
  // =========================================================================
  'neb-beg-rare-events': {
    id: 'neb-beg-rare-events',
    title: 'Why Standard MD and Geometry Optimization Cannot Track Chemical Reactions: The "Rare Events" Wall',
    paragraphs: [
      'After obtaining stable reactant and product structures with DFT or an MLIP, the crucial next question is how fast a chemical reaction or atomic diffusion event occurs (rate constant and activation barrier). Standard geometry optimization always rolls strictly downhill into local basins (reactant or product) and can never rest atop the mountain pass (transition state = first-order saddle point) separating them.',
      'Can brute-force MD simply wait for the system to cross naturally? As highlighted by Henkelman, Uberuaga, & Jónsson (2000, J. Chem. Phys. 113, 9901), while atomic vibrations oscillate on a ~10⁻¹³ s (0.1 ps) period, crossing even a modest 0.5 eV (~48 kJ/mol) barrier at room temperature takes an average wait time requiring ~10⁴ years of classical MD simulation! This timescale gap is the "Rare Events" wall.',
      'Historically, Eyring (1935, J. Chem. Phys. 3, 107–115) showed that chemical species isolable at room temperature typically require barriers around ~23 kcal/mol (~96 kJ/mol), and first solved the mystery of empirical "steric factors" (10⁻¹–10⁻⁸ deviations from hard-sphere collision theory) via the statistical mechanics of the activated complex at a potential energy surface (PES) saddle point.',
    ],
    table: {
      headers: ['Method', 'Target Scale & Temperature', 'Landmark Paper', 'Core Intuition & Greatest Strength'],
      rows: [
        ['Transition State Theory (TST)', 'Rate constant k(T) from a single saddle point', 'Eyring (1935, JCP)', 'Predicts absolute reaction rates k_B T/h · exp(−ΔG‡/RT) from crossing flux atop the activated-complex ridge'],
        ['NEB / CI-NEB', '0 K static potential energy surface (PES)', 'Henkelman et al. (2000, JCP)', 'Relaxes a spring-linked "mountaineering chain" between reactant and product to pinpoint the exact 1st-order saddle point and MEP'],
        ['Umbrella Sampling', 'Finite-temperature (e.g., 300 K) free-energy surface (FES)', 'Torrie & Valleau (1977, JCP)', 'Places harmonic "umbrellas" across high barriers to sample 10⁻⁸-probability states and recovers exact FES by reweighting'],
        ['Metadynamics (MetaD / WT-MetaD)', 'Finite temperature & unknown multidimensional FES', 'Laio & Parrinello (2002) / Bussi & Laio (2020)', 'Deposits repulsive "Gaussian sand" into visited basins until valleys fill and the system autonomously escapes over unknown passes'],
      ],
    },
    callout: {
      tone: 'amber',
      title: 'Key Distinction: 0 K Potential Barrier (E_a) vs. Finite-Temperature Free-Energy Barrier (ΔG‡)',
      text: 'At 300 K, lowering an activation barrier by just 5.7 kJ/mol (0.06 eV) accelerates a reaction roughly 10-fold. For solid surfaces and small gas-phase reactions, one typically locates the exact 0 K saddle point with CI-NEB (adding zero-point energy ZPE and harmonic entropy from vibrational frequencies); for solvent reorganization or protein conformational transitions dominated by entropy and multiple pathways, Umbrella Sampling or Metadynamics directly computes the finite-temperature free-energy surface F(s).',
    },
  },

  'neb-beg-intuition': {
    id: 'neb-beg-intuition',
    title: 'Intuitive Mental Models of the Three Search Algorithms (Spring Chain, Umbrellas, and Filling Sand)',
    paragraphs: [
      '(1) NEB / CI-NEB (Spring-Linked Mountaineering Team): Place a chain of structural replicas (images) along a straight line between reactant and product valleys and tie neighbors with virtual springs. Relaxing sideways down the slopes settles the team neatly onto the lowest mountain pass (Minimum Energy Path, MEP). In CI-NEB, the single highest climber unties its springs and climbs directly to the exact summit of the pass.',
      '(2) Umbrella Sampling (Bridging with Restraining Umbrellas): In finite-temperature MD/MC, trajectories linger in deep basins and rarely visit barrier tops. By placing overlapping harmonic biasing potentials ("umbrellas") along the reaction coordinate, one forces uniform sampling across the entire barrier and analytically unbiases (reweights) the resulting histograms into the true free-energy curve.',
      '(3) Metadynamics (Filling Valleys with Sand): Even when the product basin or pass location is unknown beforehand, periodically dropping small repulsive Gaussian hills ("sand") wherever the trajectory dwells gradually fills the current basin until the system overflows naturally across the lowest saddle into neighboring valleys. Inverting the final accumulated sand pile directly reveals the underlying free-energy map.',
    ],
    callout: {
      tone: 'emerald',
      title: 'What to Explore in the Interactive Labs',
      text: 'In Lab 1, compare Standard NEB vs. CI-NEB with variable springs on a curved 2D PES alongside an Eyring rate calculator (temperature, ΔS‡, and transmission coefficient κ). In Lab 2, experience standard MetaD overfilling vs. Well-Tempered MetaD, deceptive apparent convergence under a poor CV, and insufficient window overlap in Umbrella Sampling in real time.',
    },
  },

  'neb-int-eyring-tst': {
    id: 'neb-int-eyring-tst',
    title: 'Eyring (1935) Transition State Theory (TST): Derivation of the Universal Factor k_B T / h and Physical Insights',
    paragraphs: [
      'Eyring (1935, J. Chem. Phys. 3(2), 107–115) defined the "activated complex" in quasi-equilibrium with reactants on the lowest electronic PES. For a nonlinear n-atom complex, 3n − 7 of its 3n − 6 internal coordinates are positive-curvature vibrations, while the single negative-curvature mode along the decomposition coordinate (first-order saddle point) behaves statistically as a 1D translation across a narrow barrier width δ (3n − 6 vibrations for linear species).',
      'Multiplying the 1D translational partition function (2π m* k_B T)^(1/2) δ / h by the mean forward crossing velocity v̄ = p̄/m* = k_B T / (2π m* k_B T)^(1/2) produces a remarkable cancellation: both the unknown effective mass m* and width δ vanish identically, leaving the universal frequency factor k_B T / h (~6.21×10¹² s⁻¹ at 298 K) independent of reaction identity (p. 110, Eq. 10).',
      'Eyring\'s original paper (pp. 111, 113–115) also established three subtle insights often overlooked today: (1) when bending vibrations in the activated complex are stiff and quantized, the H/D kinetic isotope ratio increases from the classical 2^(1/2) to 2^(3/2); (2) in termolecular reactions, converting numerous translational/rotational degrees of freedom into stiff vibrations gives the pre-exponential factor a steep negative temperature dependence, naturally producing negative temperature coefficients (reactions slowing down upon heating) when E₀ is small; and (3) hard-sphere collision theory (Eqs. 11–13) is recovered only if internal frequencies stay unchanged and two modes remain free rotations/bends—stiffening those bends shrinks the effective reaction diameter by 8π² I k_B T / h² ≈ 100×, explaining empirical steric factors of 10⁻¹–10⁻⁸.',
    ],
    formulas: [
      {
        label: 'General Eyring Transition State Theory Rate Equation (Eyring, 1935, Eq. 10 & Thermodynamic Form)',
        tex: 'k = \\kappa\\,\\frac{k_B T}{h}\\,\\frac{F_a\'}{F_n}\\,e^{-E_0/(k_B T)} = \\kappa\\,\\frac{k_B T}{h}\\exp\\!\\left(-\\frac{\\Delta G^\\ddagger}{R T}\\right) = \\kappa\\,\\frac{k_B T}{h}\\exp\\!\\left(\\frac{\\Delta S^\\ddagger}{R}\\right)\\exp\\!\\left(-\\frac{\\Delta H^\\ddagger}{R T}\\right)',
        legend: [
          { symbol: '\\kappa\\text{ (orig. } c)', meaning: 'Transmission coefficient (reciprocal of average barrier crossings per reactive event); κ < 1 in condensed phases or flat barriers with recrossing, so κ = 1 sets an upper bound' },
          { symbol: 'k_B T / h', meaning: 'Universal frequency factor emerging from exact cancellation of effective mass m* and width δ (6.25×10¹² s⁻¹ at 300 K)' },
          { symbol: '\\Delta S^\\ddagger', meaning: 'Activation entropy: negative for bimolecular association (lower prefactor), positive for dissociation; substituting 0 K E_a alone can err by orders of magnitude' },
        ],
      },
      {
        label: 'Harmonic Transition State Theory (hTST: Henkelman et al., 2000, Eq. 1)',
        tex: 'k^{\\mathrm{hTST}} = \\frac{\\prod_{i=1}^{3N} \\nu_i^{\\mathrm{init}}}{\\prod_{i=1}^{3N-1} \\nu_i^{\\ddagger}}\\,\\exp\\!\\left(-\\frac{E^\\ddagger - E^{\\mathrm{init}}}{k_B T}\\right)',
        legend: [
          { symbol: '\\nu_i^{\\mathrm{init}},\\,\\nu_i^{\\ddagger}', meaning: 'Harmonic normal-mode frequencies at the initial minimum (3N modes) and saddle point (3N − 1 real modes, excluding the single imaginary mode); standard for surface diffusion and heterogeneous catalysis' },
        ],
      },
    ],
  },

  'neb-int-cineb': {
    id: 'neb-int-cineb',
    title: 'Henkelman, Uberuaga, & Jónsson (2000): Climbing-Image NEB (CI-NEB), Variable Springs, and DFT Benchmarks',
    paragraphs: [
      'A naive elastic band summing true potential forces and spring forces suffers from "corner-cutting" (springs pulling the path inside curves) and "sliding-down" (tangential true forces dragging images into minima). NEB (Eqs. 2–4) applies orthogonal force projection ("nudging") along the path unit tangent τ̂_i—retaining only the perpendicular component of the true force and the parallel component of the spring force—while Henkelman & Jónsson\'s (2000) improved tangent (pointing toward the higher-energy neighbor) eliminates kinks on steep slopes.',
      'Even so, equally spaced standard NEB images often straddle narrow barriers and underestimate the activation energy. Henkelman et al. (2000) introduced Climbing-Image NEB (CI-NEB, Eq. 5), which strips spring forces from the highest-energy image i_max and inverts its tangential true force so it climbs directly to the exact first-order saddle point—and variable spring constants (Eq. 6) that stiffen near the barrier to concentrate resolution around the saddle, converging at less than ~10% extra cost over standard NEB.',
      'Their plane-wave DFT benchmarks (VASP, PW91, 8 movable images) yield classic practical lessons: (1) for CH₄ dissociative adsorption on Ir(111) (350 eV, Fig. 1), standard NEB underestimated the narrow barrier whereas CI-NEB converged precisely to ~0.4 eV (close to the 0.28 eV experiment prior to ZPE/dispersion) and uncovered unexpected 0.5 Å upward buckling of the underlying Ir surface atom plus a bridge-site H intermediate more stable than on-top; (2) for H₂ dissociation on Si(100) (200 eV, Fig. 2), force evaluations to reach 0.03 eV/Å were 179 (standard NEB), 190 (fixed-spring CI-NEB), and 178 (variable-spring CI-NEB)—demonstrating highest accuracy at lowest cost.',
    ],
    formulas: [
      {
        label: 'Climbing-Image NEB Saddle-Climbing Force (Henkelman et al., 2000, Eq. 5)',
        tex: '\\mathbf{F}_{i_{\\max}}^{\\mathrm{CI}} = -\\nabla E(\\mathbf{R}_{i_{\\max}}) + 2\\Big(\\nabla E(\\mathbf{R}_{i_{\\max}})\\cdot \\hat{\\boldsymbol{\\tau}}_{i_{\\max}}\\Big)\\hat{\\boldsymbol{\\tau}}_{i_{\\max}}',
      },
      {
        label: 'Variable Spring Constant Concentrating Images Near the Saddle (Henkelman et al., 2000, Eq. 6)',
        tex: 'k\'_i = \\begin{cases} k_{\\max} - \\Delta k\\,\\dfrac{E_{\\max} - E_i}{E_{\\max} - E_{\\mathrm{ref}}} & (E_i > E_{\\mathrm{ref}}) \\\\ k_{\\max} - \\Delta k & (E_i \\le E_{\\mathrm{ref}}) \\end{cases}, \\qquad E_i = \\max(E_i, E_{i-1})',
        legend: [
          { symbol: 'E_{\\mathrm{ref}}', meaning: 'Higher energy of the two endpoints; stronger springs near the barrier boost tangent τ̂ accuracy around the saddle point' },
        ],
      },
    ],
  },

  'neb-int-umbrella-metad': {
    id: 'neb-int-umbrella-metad',
    title: 'Torrie & Valleau (1977) Umbrella Sampling and Laio & Parrinello (2002) Metadynamics',
    paragraphs: [
      '[Umbrella Sampling — Torrie & Valleau, 1977, J. Comput. Phys. 23, 187–199] Direct Boltzmann evaluation of free-energy differences ΔA/kT = −ln⟨exp(−ΔU*)⟩₀ fails because the integrand f₀(ΔU*)exp(−ΔU*) peaks in virtually unsampled distribution tails (Eqs. 1–3). Sampling instead from a biased Markov chain π ∝ w(q^N)exp(−U₀/kT₀) and recovering unbiased averages via the exact ratio estimator ⟨θ⟩₀ = ⟨θ/w⟩_w / ⟨1/w⟩_w (Eqs. 4–6) spans ~3× wider ΔU* ranges and resolves probabilities down to 10⁻⁸. On the Lennard-Jones fluid (Tables I–IV, Figs. 1–3), flattening W(U₆/ε) over six orders of magnitude (1.00 to 1,500,000) enabled just 2 umbrella runs (N = 32; 4 runs for N = 108) to match thermodynamic integration (TI, N = 864) within ~0.005 NkT across 0.7 ≤ kT/ε ≤ 2.8 (triple point to 2× critical temperature)—even inside the unstable two-phase loop (∂²A/∂V² < 0, p. 196) where TI fails, exposing a 20% error (10¹⁶ partition-function factor) in free-volume approximations. The paper (p. 197, Eq. 18) also warns of ratio-estimator correlation bias for short blocks and trial-and-error tuning of W.',
      '[Metadynamics — Laio & Parrinello, 2002, PNAS 99, 12562–12566] Whereas Umbrella Sampling requires pre-placing windows along the full pathway, Metadynamics performs non-Markovian coarse-grained dynamics in a low-dimensional collective variable (CV) space σ_i = s_i / Δs_i by sequentially dropping repulsive Gaussians onto visited points (Eqs. 1–3, formally analogous to sequential polymer bead deposition). Because Gaussian counts grow exponentially as (1/δσ)^n, CVs are typically kept to 1–3 dimensions; yet under force balance W/δσ · e^(−1/2) = α⟨F_i²⟩^(1/2) (α ≈ 0.5), MetaD exhibits remarkable "self-healing"—functioning reliably even under 20–30% mean-force noise where Blue Moon and TI fail, while parallelizing naturally across P replicas (p. 12565).',
      'Two landmark benchmarks in Laio & Parrinello (2002) highlight practical lessons: (1) NaCl dissociation in 215 TIP3P waters (Fig. 2) used 3 CVs (r_{Na–Cl} plus solvent coordination numbers V_Na, V_Cl) to dissociate in 120 steps (vs. >1,000 in simulated annealing), matching the TI barrier (3.4 vs. 3.3 kcal/mol) at TS r ≈ 4.02 Å, V_Na = 5.28—crucially revealing an oblique saddle where omitting solvent coordination CVs corrupts the pathway; (2) alanine dipeptide in 287 waters (Fig. 3) filled the C7eq basin in (Φ, Ψ) space in just 45 steps (~120 ps), matching the TI barrier (2.0 vs. 2.1 kcal/mol) and 1D Ψ profile within 0.2 kcal/mol.',
    ],
    formulas: [
      {
        label: 'Exact Umbrella Reweighting (Torrie & Valleau, 1977, Eqs. 4–6) and Harmonic Window Form',
        tex: '\\langle \\theta \\rangle_0 = \\frac{\\langle \\theta / w \\rangle_w}{\\langle 1 / w \\rangle_w}, \\qquad F_k(s) = -k_B T\\ln P_k^b(s) - \\frac{1}{2}\\kappa_k(s - s_k)^2 + C_k',
        legend: [
          { symbol: 'w(\\mathbf{q}^N),\\, \\kappa_k', meaning: 'Biasing weight function / harmonic spring constant of window k; inadequate overlap between adjacent windows prevents WHAM/MBAR from fixing offsets C_k and produces discontinuities' },
        ],
      },
      {
        label: 'History-Dependent Cumulative Gaussian Bias in Metadynamics (Laio & Parrinello, 2002, Eqs. 1–3)',
        tex: 'V_G(\\mathbf{s}, t) = \\sum_{t\' = \\tau_G, 2\\tau_G, \\dots < t} W \\exp\\!\\left(-\\frac{\\|\\mathbf{s} - \\mathbf{s}(t\')\\|^2}{2\\,\\delta s^2}\\right), \\qquad F(\\mathbf{s}) \\approx -V_G(\\mathbf{s}, t) + C',
      },
    ],
  },

  'neb-adv-wtmetad-cv': {
    id: 'neb-adv-wtmetad-cv',
    title: 'Bussi & Laio (2020, Nat. Rev. Phys.): Exact Convergence of Well-Tempered MetaD, Paradoxes, and 3 CV Failure Regimes',
    paragraphs: [
      'In their authoritative technical review (Nature Reviews Physics 2, 200–212, 2020), Bussi & Laio unify MetaD as the continuum limit of Adaptive Umbrella Sampling (AUS, Eqs. 4–7) and clarify the decisive gap between standard MetaD and Well-Tempered MetaD (WT-MetaD, Barducci et al., 2008, Eq. 8). Constant-height MetaD never strictly converges and requires post-filling time averaging (Eq. 9) plus adiabatic separation to curb overfilling and oscillations. WT-MetaD decays Gaussian height exponentially with accumulated bias as exp(−B_t(s)/ΔT) (asymptotically ∝ 1/t), smoothly and rigorously converging to −[ΔT/(T + ΔT)]F(s) = −[(γ − 1)/γ]F(s) while sampling CVs at effective temperature γT.',
      'However, Bussi & Laio (2020, Fig. 5a–b) warn of an overlooked paradox: when an imperfect 1D CV projects onto a flat F(x) hiding a deep orthogonal 2D barrier, WT-MetaD\'s decaying Gaussian height can freeze before crossing, whereas constant-height MetaD (especially multi-replica Bias-Exchange MetaD) can still force transitions through bias fluctuations! Likewise, declaring convergence merely because Gaussian heights become tiny is a classic error; rigorous validation requires monitoring ΔF(t) stability and performing block error analysis on the WT-MetaD reweighted histogram N(s) ∝ C + exp(V(s)/ΔT) (Eq. 10).',
      'Fig. 2a–i further categorizes CV quality into three diagnostic regimes: (1) Complete Failure (Fig. 2a/d/g)—CV cannot even separate reactant R from product P, collapsing to one basin; (2) Most Dangerous Trap (Fig. 2b/e/h)—CV separates R and P cleanly but fails to resolve the transition state TS (hidden orthogonal barrier), producing diffusive-looking traces yet severe hysteresis and a falsely converged wrong FES; (3) Ideal Regime (Fig. 2c/f/i)—CV resolves R, P, and TS simultaneously, exhibiting frequent diffusive recrossings R ↔ P and rapid convergence to the exact FES.',
    ],
    formulas: [
      {
        label: 'Well-Tempered Metadynamics (WT-MetaD) Exponential Decay Rule and FES Reconstruction (Bussi & Laio, 2020, Eq. 8)',
        tex: 'w(t) = w_0 \\exp\\!\\left(-\\frac{V(\\mathbf{s}(t), t)}{k_B \\Delta T}\\right), \\qquad \\gamma = \\frac{T + \\Delta T}{T}, \\qquad F(\\mathbf{s}) = -\\frac{\\gamma}{\\gamma - 1}\\,V^*(\\mathbf{s}) + C',
        legend: [
          { symbol: '\\gamma = (T+\\Delta T)/T', meaning: 'Bias factor: γ → 1 recovers unbiased MD and γ → ∞ recovers standard MetaD; typically set to 5–20 according to barrier height' },
          { symbol: '\\bar{V}(\\mathbf{s}) = \\frac{1}{t_{\\mathrm{tot}} - t_{\\mathrm{fill}}}\\int_{t_{\\mathrm{fill}}}^{t_{\\mathrm{tot}}} V(\\mathbf{s}, t\')\\,dt\'', meaning: 'Post-filling time-averaged bias used to suppress oscillations in standard (non-tempered) MetaD (Bussi & Laio, 2020, Eq. 9)' },
        ],
      },
      {
        label: 'Path CVs (Progress s and Deviation z from a Reference Pathway: Bussi & Laio, 2020, Eq. 11)',
        tex: 's(\\mathbf{R}) = \\frac{\\sum_{i=1}^{M} i\\,\\exp\\!\\left(-\\lambda\\,\\|\\mathbf{R} - \\mathbf{R}_i\\|^2\\right)}{\\sum_{i=1}^{M} \\exp\\!\\left(-\\lambda\\,\\|\\mathbf{R} - \\mathbf{R}_i\\|^2\\right)}, \\qquad z(\\mathbf{R}) = -\\frac{1}{\\lambda}\\ln\\sum_{i=1}^{M} \\exp\\!\\left(-\\lambda\\,\\|\\mathbf{R} - \\mathbf{R}_i\\|^2\\right)',
      },
    ],
  },

  'neb-adv-auto-cv-workflow': {
    id: 'neb-adv-auto-cv-workflow',
    title: 'Automated CV Discovery (TICA / SGOOP / ML-CV), Complex C2-NEB, and MLIP-Accelerated Production Protocols',
    paragraphs: [
      'To build robust CVs in high-dimensional molecular systems without relying solely on intuition, Bussi & Laio (2020, Table 1 & Fig. 3) organize modern automated CV discovery into two paradigms: (1) distribution-based methods extracting low-dimensional manifolds from structural ensembles (Path CVs, committor functions, Diffusion Maps, Sketch-map, supervised HLDA / SVM), and (2) dynamics-based methods isolating slow relaxation modes directly from time-lagged correlations (TICA: Time-lagged Independent Component Analysis, SGOOP: Spectral Gap Optimization of Order Parameters—where the optimal CV maximizes barrier height and spectral gap, time-lagged autoencoders, and Past–Future Information Bottleneck [PIB]).',
      'On the software front (Bussi & Laio, 2020, Tables 2–3), PLUMED is the most comprehensive ecosystem, plugging seamlessly into GROMACS, LAMMPS, NAMD, Amber, OpenMM, CP2K, and Quantum ESPRESSO alongside the reproducible protocol repository PLUMED-NEST, while COLVARS is natively built into LAMMPS and NAMD and SSAGES supports multiple engines. A critical practical performance trap (p. 9): evaluating complex CVs or biasing forces on the CPU while running MD on the GPU introduces severe per-step GPU–CPU coordinate-transfer overhead.',
      'Finally, modern multiscale workflows bridging 0 K pathway search (CI-NEB) and finite-temperature sampling (US / WT-MetaD) combine two key practices: (1) for serpentine MEPs or multi-intermediate mechanisms where single-climbing-image C1-NEB oscillates due to image-index swaps, deploy two-climbing-image C2-NEB (Zarkevich & Johnson, 2015) initialized with Image Dependent Pair Potential (IDPP) interpolation to avoid steric clashes; and (2) rapidly screen NEB pathways, TS candidates, and initial Path CVs using universal MLIPs (MACE / SevenNet), then refine only the final TS with DFT + Hessian verification (exactly one negative eigenvalue λ₁ < 0 and IRC check) or pass the Path CV directly into PLUMED WT-MetaD for finite-temperature free energies.',
    ],
    table: {
      headers: ['Automated CV / Pathway & Diagnostic Method', 'Category (Bussi & Laio, 2020)', 'Physical Focus & Best Use Case'],
      rows: [
        ['Path CV (s, z)', 'Reference-path based (Eq. 11)', 'Directly promotes M discrete CI-NEB intermediates into a 2D CV for finite-temperature WT-MetaD'],
        ['SGOOP (Spectral Gap Optimization)', 'Dynamics & spectral optimization', 'Searches linear combinations of candidate CVs to maximize spectral gap (= highest barrier = slowest mode)'],
        ['TICA / Time-Lagged Autoencoders', 'Dynamics-based ML-CV', 'Extracts the slowest collective relaxation modes from time-lagged correlation matrices of short MD trajectories'],
        ['Diffusion Map / Sketch-map / HLDA', 'Distribution / discriminant ML-CV', 'Constructs low-dimensional coordinates that maximally separate known reactant and product clusters'],
        ['WT-MetaD Block Error Analysis (Eq. 10)', 'Convergence verification protocol', 'Diagnoses true convergence via block-variance plateaus of reweighted histograms and recrossing counts—not merely small Gaussian heights'],
      ],
    },
  },

  // =========================================================================
  // 7. CG-MD (cgmdTheory.ts) — 5 chapters
  // =========================================================================
  'cgmd-beg-why': {
    id: 'cgmd-beg-why',
    title: 'Why Does Grouping Atoms (Coarse-Graining) Unlock Hundreds- to Thousands-Fold Speedups and Mesoscales?',
    paragraphs: [
      'All-atom MD faithfully tracks individual nuclei, but keeping fast hydrogen-bond vibrations numerically stable pins the timestep to 1–2 fs (10⁻¹⁵ s). Reaching mesoscale phenomena (10 nm–μm, μs–ms)—lipid bilayer self-assembly, surfactant micelles, block-copolymer microphase separation, or protein clustering—therefore demands prohibitive compute.',
      'Coarse-Grained Molecular Dynamics (CG-MD) groups multiple atoms into single "beads," delivering a threefold compounding speedup: (1) particle counts drop ~10× (e.g., Martini\'s standard 4:1 mapping compresses 4 water molecules = 12 atoms into 1 bead); (2) eliminating stiff bond vibrations smooths interactions, expanding Δt by 15–20× to 20–40 fs (and effectively tens of picoseconds in DPD); and (3) reduced atomic friction accelerates effective diffusion and structural relaxation by another 3–10× (Marrink et al., 2007, Sec. 2.7). Groot & Warren (1997, p. 4433) showed that scaling polymer chains from N = 10⁴ to 10 in DPD achieves up to 5×10⁵× faster equilibration.',
      'Yet coarser is not blindly better. As synthesized by Noid (2013, J. Chem. Phys. 139, 090901), integrating out atomistic degrees of freedom produces a state-dependent free-energy surface (Potential of Mean Force, PMF)—not a pure potential energy. Choosing appropriately between top-down thermodynamically calibrated models (Martini / DPD) and bottom-up statistically derived models (MS-CG / IBI / Relative Entropy) is essential.',
    ],
    table: {
      headers: ['Coarse-Graining Family', 'Design Philosophy (Noid 2013 Taxonomy)', 'Landmark Paper', 'Best Applications & Traits'],
      rows: [
        ['DPD (Dissipative Particle Dynamics)', 'Top-down (generic fluids & mesoscale)', 'Groot & Warren (1997, JCP)', 'Ultrasoft linear repulsion + momentum-conserving pairwise thermostat; maps Flory–Huggins χ to polymer phase separation, emulsions, and hydrodynamics'],
        ['Martini 2.0 / Martini 3', 'Top-down (chemically specific, calibrated to experimental ΔG)', 'Marrink et al. (2007) / Souza et al. (2021)', '"Lego-block" 2–4 heavy atoms/bead framework; universal standard for lipid membranes, membrane proteins, ionic liquids, and polymers'],
        ['MS-CG (Force Matching)', 'Bottom-up (rigorously fitted to all-atom MD forces)', 'Izvekov & Voth (2005, JPCB)', 'Derives approximate many-body PMF via QR least-squares matching to instantaneous atomistic forces; faithfully reproduces RDF structure'],
        ['Structure-Based / Gō & ENM Models', 'Native-structure based (biopolymers)', 'Noid (2013, JCP Sec. V)', 'Encodes native crystal contacts or elastic networks to model folding and large-scale fluctuations of huge protein complexes'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Beginner Rule: Always Convert CG "Speedup Time" into Effective Physical Time',
      text: 'In the original Martini 2.0 paper (Marrink et al., 2007, Sec. 2.7), energy-landscape smoothing makes CG water diffuse ~4× faster than real water, motivating the standard rule of thumb "effective time ≈ 4 × simulation time." However, as Noid (2013, Sec. VIII) cautions, acceleration factors vary across chemical species and dynamical modes, requiring care when interpreting quantitative kinetics or diffusivities.',
    },
  },

  'cgmd-int-dpd': {
    id: 'cgmd-int-dpd',
    title: 'Groot & Warren (1997) DPD Formulation, Flory–Huggins χ Mapping, Integrator Stability, and the Schmidt-Number Barrier',
    paragraphs: [
      'Groot & Warren (1997, J. Chem. Phys. 107, 4423–4435) elevated Dissipative Particle Dynamics (DPD) from a toy model into a quantitative mesoscale tool for chemical engineering and polymer physics. All three pairwise forces—soft linear conservative repulsion F^C = a_ij(1 − r/r_c)r̂, velocity-dependent dissipation F^D, and thermal noise F^R—obey Newton\'s third law (F_ij = −F_ji), preserving exact local momentum conservation (Navier–Stokes hydrodynamics) while maintaining canonical temperature T via the fluctuation-dissipation theorem w^D = (w^R)² and σ² = 2γ k_B T.',
      '[Integrator & Timestep — Sec. III, Eq. 9, Fig. 1] While Euler integration breaks temperature control above Δt ≈ 0.001, Groot & Warren\'s modified Velocity-Verlet scheme (predictor parameter λ = 0.5) enables ~50× larger timesteps (only 2% temperature drift at Δt = 0.04, 3% at Δt = 0.05; up to Δt = 0.06 with optimal λ = 0.65). Cheap uniform random numbers perform identically to Gaussian noise, with optimal noise amplitude σ = 3 (thermalizing in ~10 steps vs. ~90 steps for σ = 1, while σ > 8 goes unstable).',
      '[Equation of State, Water Compressibility, χ Mapping & Two Fundamental Limits — Secs. IV–VII] For density ρ > 2, DPD fluids obey a clean quadratic equation of state p = ρ k_B T + α a ρ² (α = 0.101 ± 0.001, Fig. 4). Matching room-temperature water\'s dimensionless inverse compressibility κ⁻¹ = 15.9835 ≈ 16 fixes aρ/k_B T ≈ 75, giving the iconic value a_ii = 25 k_B T at standard density ρ = 3 (or 75 k_B T for 3 waters/bead). Matching Flory–Huggins theory establishes χ = 0.286 Δa for monomers (ρ = 3; 0.689 Δa at ρ = 5) and χN k_B T / Δa = 0.306 N for polymer chains (2 < N < 10, spring C = 2, Eqs. 24 & 27, Figs. 7–8), reproducing PS/PMMA melt interfacial tension via σ = 0.583 ρ k_B T r_c χ^0.4 [1 − 2/(χN)]^(3/2) (Eq. 33, Fig. 11; non-mean-field monomer critical value χ_crit = 2.36 instead of 2). Crucially, the authors also highlighted two intrinsic limits: (1) lacking a ρ³ term, purely repulsive soft DPD cannot represent vapor–liquid coexistence / free surfaces (Sec. V, p. 4428; later solved by many-body MDPD); and (2) standard DPD (γ = 6.75, ρ = 3) yields a Schmidt number Sc = ν/D = 1.00 ± 0.03—three orders of magnitude below real water (~10³) (Sec. VII, Eq. 37), meaning particles diffuse nearly as fast as momentum!',
    ],
    formulas: [
      {
        label: 'DPD Three Forces, Equation of State, and Flory–Huggins χ Mapping (Groot & Warren, 1997, Eqs. 2–6, 14–16, 24, 27)',
        tex: '\\mathbf{F}_{ij} = a_{ij}\\!\\left(1 - \\frac{r_{ij}}{r_c}\\right)\\hat{\\mathbf{r}}_{ij} - \\gamma\\,w^D(r_{ij})(\\hat{\\mathbf{r}}_{ij}\\cdot\\mathbf{v}_{ij})\\hat{\\mathbf{r}}_{ij} + \\sigma\\,w^R(r_{ij})\\zeta_{ij}\\Delta t^{-1/2}\\hat{\\mathbf{r}}_{ij}',
      },
      {
        tex: 'p = \\rho k_B T + 0.101\\,a\\,\\rho^2 \\;\\Rightarrow\\; a_{ii} = 25\\,k_B T\\;(\\rho = 3), \\qquad \\chi = \\begin{cases} 0.286\\,\\Delta a & (\\text{モノマー},\\;\\rho=3) \\\\ 0.306\\,\\Delta a & (\\text{高分子},\\;\\rho=3) \\end{cases}',
        legend: [
          { symbol: 'w^D(r) = [w^R(r)]^2,\\; \\sigma^2 = 2\\gamma k_B T', meaning: 'Fluctuation-dissipation theorem (Español–Warren relation) simultaneously guaranteeing local momentum conservation and canonical NVT equilibrium' },
          { symbol: '\\mathrm{Sc} = \\nu / D \\approx 1.00\\;(\\text{real water } 10^3)', meaning: 'Three-order-of-magnitude Schmidt-number gap of standard DPD identified in Groot & Warren (1997, Eq. 37); care is needed for hydrodynamic Reynolds numbers and timescales' },
        ],
      },
    ],
  },

  'cgmd-int-martini2-3': {
    id: 'cgmd-int-martini2-3',
    title: 'Evolution from Martini 2.0 (Marrink et al., 2007) to Martini 3 (Souza et al., 2021) and Remaining Limits',
    paragraphs: [
      '[Martini 2.0 — Marrink et al., 2007, J. Phys. Chem. B 111, 7812–7824] Built on a 4-heavy-atoms-to-1-bead rule, Martini 2.0 grouped chemistry into 4 main classes (Q: charged, P: polar, N: nonpolar, C: apolar) across 18 subtypes, interacting through 10 discrete LJ levels (Level O: ε = 5.6 kJ/mol down to VIII/IX: 2.0 kJ/mol; σ = 0.47 nm, except super-repulsive IX at 0.62 nm, Table 1) plus shifted electrostatics (ε_r = 15, r_cut = 1.2 nm, Δt = 30–40 fs). Smaller ring beads S (2:1/3:1 mapping, σ = 0.43 nm, 75% scaled S–S ε, Sec. 2.4) modeled benzene, cyclohexane, and 8-bead cholesterol, matching experimental oil/water partitioning within 1–2 kT (Table 3). Yet four famous drawbacks emerged: (1) P4 water beads artificially froze at 280–300 K near bilayers/surfaces, requiring 10 mol% oversized "antifreeze" BP4 beads (σ_{BP4–P4} = 0.57 nm, Level O) to push freezing below 250 K (Sec. 2.5); (2) while water/dodecane interfacial tension matched (50 vs. 52 mN/m), water/vapor surface tension was less than half of experiment (30 vs. 73 mN/m, Table 4); (3) uniform ε_r = 15 prevented transmembrane water-pore formation during lipid flip-flop (p. 7823); and (4) soluble and membrane proteins suffered unphysical over-aggregation ("protein stickiness").',
      '[Martini 3 — Souza, Alessandri, …, & Marrink, 2021, Nature Methods 18, 382–388] Martini 3 completely re-parameterized the interaction matrix from scratch after more than a decade, rigorously balancing three bead sizes—R (4:1), S (3:1), and T (2:1)—across three distinct blocks: organic groups (P/N/C plus new halogens X), ions (Hofmeister-series Q1–Q5 plus divalent D), and dedicated water beads W independently calibrated at all three sizes. Key breakthroughs included: (1) dedicated W beads completely eliminated room-temperature water freezing without BP4 (near-ideal multi-resolution water mixing with Kirkwood–Buff ΔG_ij ≈ −0.3 cm³ mol⁻¹, Fig. 1b); (2) transfer free-energy MAE = 2 kJ/mol across ~260 compounds (86% within 3 kJ/mol, Fig. 1c); (3) cured nucleobase-pair (C–G vs. G–G ~8 kJ/mol) desolvation-barrier defects (Fig. 1d); (4) added polarizability tags e/v (DAN–NDI stacking), naked Na⁺ inside GPCR pockets (TQ5), cation–π interactions (Q1), and volume-conserving bond lengths preserving FraC nanopore opening and P3HT/PCBM organic-photovoltaic scattering peaks (q ≈ 0.45, 1.65 Å⁻¹, Figs. 2–3a,b); and (5) dramatically resolved protein stickiness—preserving monomeric soluble proteins (villin salting-in, EXG-CBM salting-out) and reproducing transmembrane helix dimerization ΔG and NMR binding modes (ErbB1/EphA1/GpA, Fig. 3c–e; standard settings Δt = 20 fs, r_cut = 1.1 nm).',
      'Even so, Souza et al. (2021, p. 386) candidly note intrinsic coarse-graining limits: mapping 4 waters to 1 isotropic sphere erases tetrahedral hydrogen-bond networks, and entropy–enthalpy compensation from eliminated atomistic degrees of freedom can invert the temperature dependence of the hydrophobic effect even with S/T beads. Outside 270–330 K or whenever directional hydrogen bonding is critical, backmapping to all-atom MD remains essential.',
    ],
    table: {
      headers: ['Comparison Criterion', 'Martini 2.0 (Marrink et al., 2007)', 'Martini 3 (Souza et al., 2021)'],
      rows: [
        ['Bead-size framework', 'Standard 4:1 + ring-specific S beads (75% ε scaling)', 'R (4:1), S (3:1), and T (2:1) strictly rebalanced across all chemistries'],
        ['Water model & freezing', 'P4 freezes at 280–300 K → requires 10% BP4 antifreeze beads', 'Dedicated W beads (3 sizes) eliminate freezing without BP4'],
        ['Chemical coverage', 'Q/P/N/C (18 subtypes, 10 LJ levels)', 'Adds halogens X, Hofmeister Q1–Q5, divalent D, polarizability e/v, cation–π'],
        ['Protein–protein interactions', 'Excessive aggregation ("protein stickiness")', 'Preserves soluble monomers (villin/EXG-CBM) & matches membrane dimer ΔG and NMR modes'],
        ['Standard cutoff & Δt', 'r_cut = 1.2 nm, Δt = 30–40 fs, ε_r = 15', 'r_cut = 1.1 nm, Δt = 20 fs, ε_r = 15 (compatible with Gō models)'],
        ['Residual intrinsic limits', 'Low water/vapor tension (30 vs. 73); no membrane water pores', 'No tetrahedral water network; inverted hydrophobic temperature slope (entropy compensation)'],
      ],
    },
  },

  'cgmd-adv-mscg-noid': {
    id: 'cgmd-adv-mscg-noid',
    title: 'Unified Statistical Mechanics of Bottom-Up Coarse-Graining (Izvekov & Voth 2005 / Noid 2013)',
    paragraphs: [
      'While top-down models (Martini / DPD) offer broad transferability, Noid (2013, J. Chem. Phys. 139, 090901, Fig. 2) observes that they are fundamentally "under-constrained" by experimental observables, making it hard to verify whether they get the right answer for the right microscopic reasons. Bottom-up approaches derived systematically from all-atom MD trajectories instead operate on an "over-constrained" statistical-mechanical foundation.',
      'Its theoretical centerpiece is the exact Many-Body Potential of Mean Force (PMF) W(R) (Noid 2013, Eqs. 2–3). Under a mapping R = M(r) from atomistic to CG coordinates, the unique effective potential W(R) reproducing the exact equilibrium distribution P_R(R) ∝ exp(−W(R)/k_B T) is a state-dependent free energy incorporating the configurational entropy of eliminated degrees of freedom—and inherently contains irreducible many-body (3-body, 4-body, …) terms.',
      'Multiscale Coarse-Graining (MS-CG / Force Matching), pioneered by Izvekov & Voth (2005, J. Phys. Chem. B 109, 2469–2473), determines CG forces F_I^CG(R) by least-squares matching to instantaneous atomistic forces F_I(r) on CG sites. Expanding forces in linear spline bases {f, f′′, q} reduces parameterization to an overdetermined linear system solved exactly via QR decomposition with trajectory block averaging (p. 2470). On a DMPC lipid bilayer benchmark (64 DMPC + 1,312 TIP3P waters, 308 K, 4,000 frames, Figs. 1–4), they demonstrated: (1) for mass-asymmetric TIP3P water, geometric-center (GC) mapping reproduces liquid structure far better than center-of-mass (CM) mapping (p. 2470); and (2) even without explicit Coulomb terms due to screening, MS-CG faithfully reproduced atomistic RDFs and first-shell hydration numbers (choline CH: 15.6 vs. 15.9; ester E1: 2.1 vs. 2.7) at ~50× speedup even at identical Δt = 2 fs. Candidly, the authors also reported three fundamental issues: (1) CG water failed to reproduce density in NPT, forcing constant-volume NVT runs (representability problem, p. 2471); (2) insufficient water–water/water–lipid cutoffs caused slow bilayer dissolution over nanoseconds (p. 2472); and (3) standard MD on a PMF samples equilibrium configurations only—true CG dynamics requires Generalized Langevin Equation (GLE) friction and random forces obeying fluctuation-dissipation (p. 2472).',
    ],
    formulas: [
      {
        label: 'Exact Many-Body Potential of Mean Force (Many-Body PMF: Noid, 2013, Eqs. 2–3)',
        tex: 'W(\\mathbf{R}) = -k_B T \\ln \\int d\\mathbf{r}\\; e^{-u(\\mathbf{r})/(k_B T)}\\,\\delta\\big(\\mathbf{M}(\\mathbf{r}) - \\mathbf{R}\\big)',
      },
      {
        label: 'MS-CG Force-Matching Variational Principle (Izvekov & Voth 2005 / Noid 2013, Eqs. 18–20) and Relative Entropy Minimization (Eqs. 16–17)',
        tex: '\\chi^2[\\mathbf{F}^{\\mathrm{CG}}] = \\frac{1}{3N}\\left\\langle \\sum_{I=1}^{N} \\left|\\mathbf{F}_I^{\\mathrm{CG}}(\\mathbf{M}(\\mathbf{r})) - \\mathbf{f}_I(\\mathbf{r})\\right|^2 \\right\\rangle_{\\mathrm{AA}}, \\qquad S_{\\mathrm{rel}}[U] = \\int d\\mathbf{r}\\, p_r(\\mathbf{r})\\ln\\frac{p_r(\\mathbf{r})}{P_R(\\mathbf{M}(\\mathbf{r})|U)} + \\langle S_{\\mathrm{map}}\\rangle',
        legend: [
          { symbol: 'S_{\\mathrm{rel}}[U] \\text{ vs } \\chi^2[\\mathbf{F}^{\\mathrm{CG}}]', meaning: 'Noid\'s (2013, Sec. VII) unification theorem: defining the error functional Φ = U − W, relative-entropy minimization minimizes ⟨Φ⟩ (Newton step = IMC), while MS-CG minimizes ⟨|∇Φ|²⟩ (mathematically equivalent to the generalized Yvon–Born–Green [g-YBG] equation, Eq. 10!)' },
        ],
      },
    ],
  },

  'cgmd-adv-5-challenges': {
    id: 'cgmd-adv-5-challenges',
    title: 'Noid\'s (2013, Sec. IX) Five Grand Challenges of Coarse-Grained Modeling and Unified Method Comparison',
    paragraphs: [
      'Noid (2013, Sec. VII) also unified the five major bottom-up methods into one coherent mathematical framework: (1) Direct Boltzmann Inversion (DBI: U = −k_B T ln g(r), Eqs. 8–9) fails in dense coupled liquids by neglecting indirect cavity correlations in g-YBG (Eq. 10); (2) Iterative Boltzmann Inversion (IBI, Eqs. 12–13) iteratively fits pair RDFs but struggles with cross-coupled interactions; (3) Inverse Monte Carlo (IMC, Eqs. 14–15) resolves cross-coupling simultaneously via the susceptibility matrix K_{ζζ′}; (4) Newton–Raphson optimization of Shell\'s Relative Entropy S_rel (Eqs. 16–17) is mathematically identical to IMC; and (5) the linear metric-tensor equation G_{ζζ′} of MS-CG (Eqs. 18–20) is rigorously equivalent to the force-free g-YBG structural equation (Eq. 10) determined solely by two- and three-body structural correlations.',
      'Furthermore, Noid (2013, Sec. IX) codified Five Grand Challenges that every CG-MD practitioner must understand to diagnose why CG pressures, melting points, or temperature trends diverge from all-atom simulations.',
    ],
    table: {
      headers: ['Noid (2013) Five Grand Challenges', 'Physical Origin (Why It Happens)', 'Typical Failure Modes & Mitigations'],
      rows: [
        ['A. Basis Set (Pair-Potential Limit)', 'True PMF W(R) is inherently many-body, yet most CG models approximate it with pair potentials U(r)', 'Pair potentials cannot simultaneously match water/ion coordination and bulk modulus → adopt local-density potentials, MDPD, or ML-CG'],
        ['B. Mapping Choice', 'Finer resolution does not automatically guarantee higher accuracy or transferability (e.g., GC vs. CM in Izvekov 2005)', 'Preserve rigid chemical moieties and symmetry; benchmark CM vs. GC structural impact beforehand'],
        ['C. Assessment Criteria', 'Models matching pair RDFs perfectly represent maximum-entropy distributions that can still miss 3D higher-order structure', 'Validate beyond RDFs: check 3-body angle distributions, secondary/tertiary folds, interfacial tensions, coordination, and compressibility'],
        ['D. Representability', 'Eliminating internal degrees of freedom breaks standard microscopic formulas for entropy and virial pressure', 'Classic example: NPT water-density failure in Izvekov & Voth (2005); apply pressure corrections, volume-dependent terms, or property-targeted designs'],
        ['E. Transferability', 'W(R) is a state-dependent free-energy surface tied to specific T, P, concentration, and pH', 'Bulk-fitted models fail when extrapolated to interfaces or outside 270–330 K → use multistate fitting and verify via all-atom backmapping'],
      ],
    },
  },
};
