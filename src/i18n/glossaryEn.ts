import { GlossaryTerm } from '../types';

export interface GlossaryEnEntry {
  shortDef: string;
  detailDef: string;
  mechanism?: string;
  practicalTips?: string;
  examples?: string;
  formulaNote?: string;
}

export const GLOSSARY_CAT_EN: Record<GlossaryTerm['category'], string> = {
  'MD / 力場': 'MD / Force Fields',
  'DFT / 量子化学': 'DFT / Quantum Chemistry',
  'COSMO-RS / SAC': 'COSMO-RS / SAC',
  '統計力学 / MC': 'Statistical Mechanics / MC',
  'FEM / CFD / 電磁波': 'FEM / CFD / Electromagnetics',
  'MLIP / サロゲート': 'MLIP / Surrogates & ML',
};

export const GLOSSARY_EN: Record<string, GlossaryEnEntry> = {
  // ==================== MD / FORCE FIELDS & DFT (14) ====================
  md: {
    shortDef:
      'Numerically integrates Newton\'s equations of motion from interatomic forces to track molecular trajectories in real physical time like a virtual microscope.',
    detailDef:
      'Molecular Dynamics (MD) computes forces F_i = −∇_i U from the negative gradient of the potential energy surface U(r^N) and integrates Newton\'s equations of motion iteratively with a small timestep Δt. Unlike Monte Carlo, MD produces trajectories along real physical time, enabling direct evaluation of dynamic transport properties—self-diffusion coefficients, viscosity, thermal conductivity, ionic conductivity, and structural relaxation times—as well as non-equilibrium processes like protein folding, interfacial wetting, and crystal nucleation. By the ergodic hypothesis of statistical mechanics, sufficiently long time averages reproduce macroscopic laboratory thermodynamics (temperature, pressure, heat capacity, density).',
    mechanism:
      'A standard MD workflow proceeds in five stages: (1) initial configuration setup (e.g., Packmol), (2) energy minimization to relieve severe atomic overlaps, (3) NVT thermal equilibration, (4) NPT pressure/density equilibration, and (5) production run & trajectory analysis. At each step, neighbor lists (Verlet or cell lists) reduce short-range non-bonded evaluation to O(N), and positions/velocities are propagated with Velocity Verlet.',
    practicalTips:
      'The timestep Δt must stay below ~1/10 of the fastest vibrational period (typically O-H / C-H bond stretching at ~10 fs): 0.5–1 fs unconstrained, or 2 fs when constraining H-bonds with LINCS/SHAKE. Excessively large Δt drives atoms into steep repulsive walls, causing energy explosion. Always discard the initial non-equilibrium transient until temperature, pressure, and potential energy stabilize before collecting averages.',
    examples:
      'Li⁺ diffusion and solvation shells in battery electrolytes, post-docking stability of drug-protein complexes, polymer melt viscosity and glass transition T_g, thermal conductivity of metals and ceramics. Major codes: GROMACS, LAMMPS, OpenMM, AMBER, NAMD.',
    formulaNote:
      'm_i is the mass of atom i, r_i is its position vector, and U is the potential energy function (classical force field, DFT, or MLIP).',
  },
  lj: {
    shortDef:
      'Standard non-bonded pair potential combining steep short-range Pauli repulsion (r⁻¹²) with medium-range van der Waals dispersion attraction (r⁻⁶).',
    detailDef:
      'The Lennard-Jones (12-6) potential models non-bonded interactions between neutral atoms or molecules using just two physical parameters: ε (potential well depth / attraction strength) and σ (collision diameter where V = 0). The r⁻⁶ term follows the exact quantum-mechanical asymptotic form of London dispersion forces (instantaneous dipole–induced dipole), while the r⁻¹² term approximates exponential Pauli overlap repulsion for computational speed since (σ/r)¹² is simply the square of (σ/r)⁶.',
    mechanism:
      'Solving dV/dr = 0 gives the equilibrium distance r_min = 2^(1/6)σ ≈ 1.122σ where V = −ε. Below σ, repulsion rises steeply to prevent atomic overlap; beyond 2.5σ, attraction decays rapidly so practical MD truncates interactions at a cutoff radius r_c (typically 2.5σ–3.5σ or 10–12 Å). Cross-species parameters A–B are usually generated via Lorentz-Berthelot combining rules: σ_AB = (σ_A+σ_B)/2 and ε_AB = √(ε_A ε_B).',
    practicalTips:
      'Plain truncation at r_c introduces a discontinuity in energy and force, causing energy drift in NVE-MD. In practice, apply potential shifting (shifting V(r_c) = 0) or switching functions, and enable analytic long-range dispersion tail corrections to eliminate systematic errors in liquid density and surface tension.',
    examples:
      'Noble-gas phase diagrams and critical points (Rahman, 1964), non-bonded vdW terms in OPLS / AMBER / CHARMM / GROMOS force fields, and bead-bead interactions in coarse-grained MD (Martini).',
    formulaNote:
      'ε is the well depth (binding strength), σ is the effective diameter where V(σ) = 0, and r_min is the energy minimum.',
  },
  pbc: {
    shortDef:
      'Tiles identical periodic images of the simulation cell infinitely in 3D to model bulk materials free of artificial walls or surfaces using a finite number of atoms.',
    detailDef:
      'Confining a few thousand to hundreds of thousands of atoms in vacuum or inside hard walls causes a huge fraction of particles to sit at surfaces, strongly distorting bulk liquid or crystal properties. Periodic Boundary Conditions (PBC) eliminate surface artifacts by surrounding the primary box with infinite tiled periodic copies; any particle exiting one face re-enters simultaneously through the opposite face with identical velocity, strictly conserving particle count and momentum.',
    mechanism:
      'Pairwise distances between atoms i and j are computed via the Minimum Image Convention (MIC), taking the shortest distance across the primary box and neighboring periodic images. To guarantee that no particle interacts with its own image or with multiple images of the same partner, the potential cutoff r_c must strictly satisfy r_c < L_min / 2 (half the shortest box edge).',
    practicalTips:
      'Finite-size effects persist even under PBC if the box L is too small. For example, hydrodynamic self-image interactions systematically underestimate self-diffusion by D(L) = D(∞) − k_B T ξ / (6πηL) (Yeh-Hummer correction), making box-size checks or corrections essential for precision transport work. Always unwrap coordinates (undo PBC wrapping) before computing MSD.',
    examples:
      'Bulk water and organic solvent density/diffusion, crystal phonons and elastic constants, Bloch-theorem plane-wave DFT (VASP / Quantum ESPRESSO), and 2D slab interfaces (vacuum added along Z only).',
    formulaNote:
      'L_x, L_y, L_z are orthorhombic box dimensions; MIC wraps coordinate differences into [−L/2, +L/2].',
  },
  verlet: {
    shortDef:
      'Standard 2nd-order MD time integrator satisfying time reversibility and symplecticity (phase-space volume conservation) for long-term energy stability.',
    detailDef:
      'Even though 4th-order Runge-Kutta (RK4) has smaller single-step local truncation error, MD almost universally uses Velocity Verlet (or the equivalent Leap-Frog scheme). Velocity Verlet strictly preserves two fundamental symmetries of Hamiltonian mechanics—time reversibility and symplecticity (Liouville\'s theorem)—conserving a nearby "shadow Hamiltonian" so that total energy stays bounded in small oscillations over millions of steps rather than drifting monotonically.',
    mechanism:
      'It requires only one expensive force evaluation F(t+Δt) per step: (1) half-step velocity v(t+Δt/2) = v(t) + ½a(t)Δt, (2) full position update r(t+Δt) = r(t) + v(t+Δt/2)Δt, (3) evaluate new forces/accelerations a(t+Δt) = F(r(t+Δt))/m, and (4) complete velocity update v(t+Δt) = v(t+Δt/2) + ½a(t+Δt)Δt.',
    practicalTips:
      'The golden validation test for any new force field or MLIP is running NVE Velocity Verlet (no thermostat) and checking total energy conservation. Monotonic energy drift signals (1) Δt too large, (2) cutoff discontinuities, (3) non-conservative MLIP forces not equal to −∇E, or (4) poorly converged DFT SCF forces.',
    examples:
      'Default integrator in LAMMPS (run_style verlet), GROMACS (md-vv / Leap-Frog md), ASE (VelocityVerlet), AIMD, and MLIP-MD.',
    formulaNote:
      'Positions and velocities are synchronous at t+Δt, allowing kinetic and potential energies to be summed at the exact same instant.',
  },
  rdf: {
    shortDef:
      'Relative probability density of finding another particle in a spherical shell at distance r; a structural fingerprint of phase state and solvation coordination.',
    detailDef:
      'The Radial Distribution Function g(r) (pair correlation function) measures the local particle density within a thin spherical shell of volume 4πr²dr at distance r from a reference atom, normalized by the bulk average density ρ. Because g(r) is directly related via Fourier transform to the static structure factor S(q) measured by X-ray and neutron diffraction, it is the primary metric for quantitatively validating MD liquid and solid structures against experiment.',
    mechanism:
      'At r < σ, repulsive overlap exclusion yields g(r) = 0. Liquids display a sharp first coordination peak (around r ≈ 1.12σ for LJ fluids) followed by damped second and third shells converging to g(r) → 1 as r → ∞. Gases decay quickly to 1 with a weak first peak, while crystals maintain sharp periodic peaks out to long range. Integrating 4πr²ρ g(r) up to the first minimum r_min directly gives the first-shell coordination number.',
    practicalTips:
      'Under PBC, g(r) is valid only up to half the minimum box length L_min / 2 (larger shells overlap periodic images). Choose bin width Δr carefully—too fine causes statistical noise, too coarse smears peaks—typically Δr = 0.02–0.05 Å averaged over hundreds to thousands of frames.',
    examples:
      'First-shell Li⁺–O(solvent) coordination numbers in electrolytes, O–O / O–H hydrogen-bond structure in liquid water, short- and medium-range order in amorphous glasses, and dynamic benchmarks for MLIP-MD.',
    formulaNote:
      'ρ = N/V is the number density, r_min is the first minimum after the primary peak, and n_coord is the average first-shell coordination number.',
  },
  msd: {
    shortDef:
      'Mean squared distance traveled by particles over time interval t; its long-time linear slope yields the self-diffusion coefficient D via Einstein\'s relation.',
    detailDef:
      'Mean Squared Displacement (MSD) quantifies how far particles spread from their initial positions over lag time t as ⟨|r(t₀+t) − r(t₀)|²⟩. In the diffusive Brownian regime, MSD(t) grows linearly with t and its slope yields the self-diffusion coefficient D via the Einstein relation. In crystalline solids where atoms only vibrate around lattice sites, MSD plateaus at a small constant (linked to the Debye-Waller factor), giving D ≈ 0.',
    mechanism:
      'At sub-picosecond timescales prior to collisions (ballistic regime), particles move at nearly constant velocity so MSD(t) ∝ t². After caging and collisions, the system enters the diffusive regime where MSD(t) ∝ t. Fitting the linear region where log(MSD) vs. log(t) has slope 1.0 yields D = slope / (2d) (1/6 in 3D, 1/4 in 2D).',
    practicalTips:
      '(1) Always compute MSD from unwrapped continuous coordinates—wrapped PBC coordinates falsely plateau at box size, yielding D = 0. (2) Subtract center-of-mass drift (flying ice-cube effect). (3) Average over multiple time origins t₀ and exclude the noisy tail of the trajectory where sample counts drop.',
    examples:
      'Li⁺ ionic conductivity in solid electrolytes (LLZO, LGPS) via Nernst-Einstein or Onsager transport analysis, gas permeability in polymer membranes, and electrolyte transport design.',
    formulaNote:
      'd is spatial dimensionality (2d = 6 in 3D, 4 in 2D). Converting D to ionic conductivity σ requires accounting for ion-ion correlations (Haven ratio).',
  },
  forcefield: {
    shortDef:
      'Fast empirical potential energy model folding electronic degrees of freedom into analytic bond, angle, dihedral, electrostatic, and vdW functions.',
    detailDef:
      'Classical (empirical) force fields absorb electronic degrees of freedom under the Born-Oppenheimer approximation into fitted parameters, representing atoms as charged beads connected by springs to enable ultra-fast million-atom MD. Total energy sums intramolecular bonded terms (bond stretching, angle bending, torsional dihedrals, improper out-of-plane terms) and intermolecular/long-range non-bonded terms (Lennard-Jones repulsion/dispersion plus Coulomb electrostatics between fixed partial charges).',
    mechanism:
      'Bonds and angles use harmonic springs ½k(r−r₀)² around equilibrium values, while torsions use periodic Fourier series. Because 1/r Coulomb forces are long-ranged, periodic systems use O(N log N) reciprocal-space summation via Particle Mesh Ewald (PME) or PPPM instead of plain cutoffs. Partial charges are typically fitted to quantum electrostatic potentials (RESP) or AM1-BCC.',
    practicalTips:
      'Fixed bonding topologies generally preclude bond breaking/formation (chemical reactions), and fixed partial charges miss electronic polarization (addressed by polarizable force fields like AMOEBA/Drude, reactive ReaxFF, or MLIPs). Never mix incompatible force-field families (e.g., AMBER protein with OPLS solvent), as mismatched 1–4 non-bonded scaling rules will corrupt accuracy.',
    examples:
      'Biomolecules: AMBER (ff19SB + GAFF2), CHARMM36m + CGenFF. Organic liquids/polymers: OPLS-AA / OPLS4, COMPASS, TraPPE. Inorganics/metals: EAM / MEAM, ReaxFF, Buckingham.',
    formulaNote:
      'First three sums represent intramolecular bonded topology; final sum captures non-bonded vdW and Coulomb interactions.',
  },
  dft: {
    shortDef:
      'Standard quantum computational method that solves ground states using the 3D electron density ρ(r) instead of the intractable 3N-dimensional wavefunction.',
    detailDef:
      'The many-electron Schrödinger equation requires a 3N-dimensional wavefunction for N electrons, hitting an "exponential wall" beyond a few dozen electrons. The Hohenberg-Kohn theorems (1964) proved that ground-state energy and all observables are uniquely determined by the 3D electron density ρ(r), and the Kohn-Sham equations (1965) turned this into a practical algorithm. Balancing O(N³) scaling with versatile accuracy, DFT is the workhorse first-principles method across chemistry, materials, and physics.',
    mechanism:
      'Kohn-Sham DFT constructs a fictitious system of non-interacting electrons having the exact same density ρ(r) as the interacting system, solving single-particle eigenvalue equations for orbitals φ_i(r). Because ρ determines the effective potential (external + Hartree + v_xc) and that potential yields the next ρ, the equations are solved iteratively via a Self-Consistent Field (SCF) cycle until input and output densities match.',
    practicalTips:
      'While exact in principle, practical accuracy depends on the approximate exchange-correlation functional E_xc[ρ]. Standard GGA (PBE) excels for structures and trends but underestimates semiconductor band gaps by 30–50% and lacks van der Waals dispersion (remedied with DFT-D3/D4, hybrids HSE06/B3LYP, or DFT+U for correlated d/f metals). In plane-wave DFT, always check convergence with respect to cutoff energy E_cut and k-point mesh.',
    examples:
      'Catalytic activation barriers, battery cathode voltages and electronic band structures/DOS, COSMO-RS surface charge (.cosmo) generation, and energy/force/stress training datasets for MLIPs. Major codes: Quantum ESPRESSO, VASP, ORCA, Gaussian, CP2K, GPAW.',
    formulaNote:
      'T_s is the non-interacting kinetic energy, the second term is nuclear attraction, the third is classical Hartree repulsion, and E_xc collects all quantum many-body exchange and correlation.',
  },
  xc: {
    shortDef:
      'The DFT energy term encapsulating all quantum Pauli exchange and many-body electron correlation; unknown in exact form and approximated hierarchically.',
    detailDef:
      'The exchange-correlation functional E_xc[ρ] is the sole approximation in Kohn-Sham DFT. John Perdew organized functional hierarchies by increasing density-information richness—and corresponding accuracy and cost—into "Jacob\'s Ladder": Rung 1 LDA (local ρ only) → Rung 2 GGA (adds gradient ∇ρ) → Rung 3 meta-GGA (adds kinetic energy density τ) → Rung 4 Hybrid functionals (mix exact Hartree-Fock exchange) → Rung 5 Double-hybrids / RPA (include unoccupied orbitals), climbing progressively toward chemical accuracy (1 kcal/mol ≈ 43 meV).',
    mechanism:
      'LDA and GGA suffer from Self-Interaction Error (SIE)—an electron spuriously repelling its own Hartree density—causing excessive delocalization, underestimated reaction barriers, and shrunken band gaps. Hybrids (e.g., 20% HF exchange in B3LYP, 25% in PBE0, short-range 25% in HSE06) cancel much of this error. Missing long-range dispersion is restored via Grimme\'s DFT-D3/D4 or nonlocal vdW-DF functionals.',
    practicalTips:
      'Match functional to task: (1) PBE+D3 or r²SCAN for periodic solids, geometry relaxation, and large MLIP datasets; (2) ωB97X-D, B3LYP-D3BJ, or M06-2X for molecular reaction barriers and spectroscopy; (3) HSE06 for accurate semiconductor band gaps; (4) strict adherence to the parameterized functional (e.g., BP86/TZVP) for COSMO-RS. Never subtract total energies computed with different functionals.',
    examples:
      'LDA (VWN/PZ), GGA (PBE, BP86, BLYP), meta-GGA (SCAN, r²SCAN, TPSS), Hybrid (B3LYP, PBE0, HSE06, ωB97X-D), Double-Hybrid (B2PLYP).',
    formulaNote:
      'Basic hybrid functional form; mixing exact HF exchange fraction α (typically 0.20–0.25) mitigates self-interaction error.',
  },
  scf: {
    shortDef:
      'Iterative procedure solving nonlinear equations where the unknown quantity (electron density or σ-potential) enters the operator itself until input and output match.',
    detailDef:
      'In Hartree-Fock and Kohn-Sham DFT, the effective potential v_eff[ρ] felt by electrons depends on the electron density ρ(r), which in turn is constructed from the output orbitals of the eigenvalue equation. Solving this "chicken-and-egg" nonlinear eigenvalue problem requires a Self-Consistent Field (SCF) cycle. An analogous self-consistent fixed-point loop is also used in COSMO-RS / COSMO-SAC to solve for the segment chemical potential μ_S(σ).',
    mechanism:
      '(1) Construct an initial guess ρ_in^(0) (e.g., superposition of atomic densities); (2) build v_eff[ρ_in]; (3) diagonalize the Kohn-Sham equations to get ρ_out; (4) check if residual ||ρ_out − ρ_in|| and |ΔE| are below tolerance (e.g., 10⁻⁶–10⁻⁸ eV); otherwise mix prior iterations optimally (DIIS / Pulay / Broyden mixing) to form the next ρ_in and repeat.',
    practicalTips:
      'Setting simple linear mixing α too high triggers "charge sloshing" (oscillating electron density that fails to converge), especially in metals and elongated slabs. Remedies include lowering α to 0.1–0.3, using Kerker preconditioning to damp long-wavelength fluctuations, applying electronic smearing (Fermi-Dirac / Methfessel-Paxton) for metals, and tightening SCF tolerances by 2 orders of magnitude when generating clean force labels for MLIP training.',
    examples:
      'Electronic structure optimization in DFT, self-consistent σ-potential iteration in COSMO-RS/SAC, and self-consistent charges in 4G-HDNNP. Observe charge sloshing interactively in the 1D Kohn-Sham SCF Lab.',
    formulaNote:
      'α ∈ (0, 1] is the linear mixing factor; production DFT codes typically employ Pulay DIIS mixing over the previous m residuals.',
  },
  cgmd: {
    shortDef:
      'Mesoscale MD grouping multiple atoms into single "beads" to eliminate fast vibrations, reaching hundreds to thousands of times larger time and length scales (μs, tens of nm).',
    detailDef:
      'All-atom MD is limited to Δt ≈ 1–2 fs by fast hydrogen bond vibrations, making mesoscale self-assembly such as micelle formation, lipid bilayer fusion, and block-copolymer microphase separation hard to reach. Coarse-Grained MD (e.g., Martini 3) merges 2–4 heavy atoms (or 4 water molecules) into one bead, cutting particle counts ~10× and smoothing potentials so timesteps of Δt = 20–40 fs become stable.',
    mechanism:
      'Parameterization follows two paradigms: top-down (fitting experimental thermodynamic data such as water/octanol partitioning ΔG_ow and densities, as in Martini 3) and bottom-up (deriving effective potentials from all-atom MD via IBI, IMC, or Force Matching / MS-CG).',
    practicalTips:
      'Smoother free-energy landscapes speed up effective diffusion and kinetics by ~3–4× relative to real time (requiring time-scaling interpretation). When atomistic detail is needed afterward, backmapping restores all-atom coordinates from CG frames.',
    examples:
      'Lipid bilayers and membrane-protein complexes in Martini 3, surfactant micellization, and polymer-blend self-assembly.',
  },
  dpd: {
    shortDef:
      'Mesoscale particle method using soft pairwise conservative, dissipative, and random forces that strictly conserve local momentum to capture hydrodynamics and phase separation.',
    detailDef:
      'Dissipative Particle Dynamics (DPD) represents clusters of monomers or fluid elements as soft interacting beads subject to three pairwise forces—conservative F^C, dissipative F^D, and random F^R—obeying Newton\'s third law (action–reaction). Unlike standard Langevin thermostats, pairwise friction conserves local linear momentum, naturally recovering Navier-Stokes hydrodynamic behavior such as shear flow and droplet coalescence.',
    formulaNote:
      'Enforcing the fluctuation-dissipation theorem σ² = 2γ k_B T and w^D = (w^R)² guarantees exact sampling of the canonical NVT distribution.',
  },
  neb: {
    shortDef:
      'Standard method linking reactant and product via spring-connected images to locate the Minimum Energy Path (MEP) and exact Transition State (activation barrier E_a).',
    detailDef:
      'Chemical reaction rates and solid-state diffusion constants k(T) are governed by the height E_a of the lowest mountain pass—the Transition State (first-order saddle point)—separating reactant and product basins. Nudged Elastic Band (NEB) arranges a chain of intermediate images and "nudges" them by projecting true potential forces perpendicular to the path and spring forces parallel to the path, converging cleanly onto the MEP. Climbing-Image NEB (CI-NEB), which drives the highest image directly up to the exact saddle point, is the modern standard.',
    formulaNote:
      'CI-NEB climbing force and Eyring TST rate constant. A true transition state possesses exactly one negative Hessian eigenvalue (one imaginary vibrational frequency).',
  },
  'thermal-stress': {
    shortDef:
      'Internal stress arising when thermal expansion (ε_th = αΔT) is constrained by supports, temperature gradients, or CTE mismatch, evaluated against yield via scalar von Mises stress.',
    detailDef:
      'Heating a material induces thermal strain ε_th = α(T − T₀) proportional to its coefficient of thermal expansion α. Free uniform expansion produces zero stress, but mechanical constraints, localized hotspot temperature gradients, or bimaterial interfaces with mismatched CTEs (such as Si on Cu) obstruct expansion—generating large thermal stresses that cause warping, delamination, and thermal-shock cracking.',
    formulaNote:
      'Plane-stress von Mises equivalent stress. Exceeding yield strength σ_y (safety factor S_F = σ_y / σ_vM < 1) indicates plastic deformation or failure risk.',
  },

  // ==================== COSMO-RS / SAC & MC (8) ====================
  cosmo: {
    shortDef:
      'Quantum-chemical continuum solvation model embedding a solute inside an ideal conductor (ε = ∞) cavity to compute surface screening charge densities σ rapidly and stably.',
    detailDef:
      'Proposed by Andreas Klamt and G. Schüürmann in 1993, COSMO replaces explicit solvent molecules with a cavity carved out of an ideal conductor (ε → ∞). Whereas finite-dielectric PCM requires sensitive normal electric-field boundary conditions, an ideal conductor imposes the simple Dirichlet condition of zero total surface potential (Φ_total = 0), yielding dramatic gains in speed and numerical stability. The resulting surface screening charge distribution (.cosmo file) serves as the sole quantum input to COSMO-RS and COSMO-SAC.',
    mechanism:
      'A cavity built from scaled van der Waals radii (~1.17× Bondi radii) is tessellated into hundreds to thousands of surface segments. Linear system A q* = −Φ_solute solves for conductor screening charges q* canceling the solute potential, yielding charge densities σ_i = q_i* / a_i. These charges feed back into the solute Hamiltonian until SCF convergence.',
    practicalTips:
      'COSMO-RS / SAC accuracy depends strongly on matching the DFT functional, basis set, and cavity radii used to generate .cosmo files with the model\'s parameterization (e.g., BP86/def2-TZVP or BVP86/TZVP). For flexible molecules capable of intramolecular hydrogen bonding (diols, pharmaceuticals), always compute multiple conformers and Boltzmann-weight them.',
    examples:
      'Generating .cosmo / .cpcm files in ORCA (CPCM), TURBOMOLE, DMol3, and ADF/AMS as preprocessing for COSMO-RS / COSMO-SAC solvent screening and solubility prediction.',
    formulaNote:
      'A is the segment Coulomb matrix, q* are ideal-conductor screening charges, and f(ε) scales to finite dielectric constant ε.',
  },
  'sigma-profile': {
    shortDef:
      'Area histogram of molecular surface screening charge density σ; a compact molecular fingerprint revealing polarity, nonpolarity, and hydrogen-bond donor/acceptor strength.',
    detailDef:
      'The σ-profile P_i(σ) compresses the 3D molecular surface screening charge density σ (in e/Å²) from a COSMO DFT calculation into a 1D area distribution histogram. By discarding fine 3D coordinate details and retaining how much surface area carries each polarity strength, it enables millisecond thermodynamic calculations for any solvent mixture and temperature—and also provides physically interpretable descriptors (σ-moments) for Materials Informatics.',
    mechanism:
      'Raw segment densities σ_m are smoothed over an effective contact radius r_av (~0.5–0.8 Å) to suppress numerical noise, then binned across −0.025 to +0.025 e/Å² (typically 51 bins of width 0.001 e/Å²). Because screening charges have opposite sign to solute charges, positively polarized H-bond donors (H) appear on the left (σ < −0.0084 e/Å²), nonpolar C–H groups sit in the middle (σ ≈ 0), and negatively polarized H-bond acceptors (O/N lone pairs) appear on the right (σ > +0.0084 e/Å²).',
    practicalTips:
      'Water exhibits strong peaks on both wings (amphoteric, highly polar), hexane shows a single sharp central peak (nonpolar), acetone peaks only on the right (acceptor-only), and chloroform peaks weakly on the left (donor-only). Extensions like COSMO-SAC-2010 split σ-profiles into OH, OT, and NHB subsets to sharpen hydrogen-bonding accuracy.',
    examples:
      'Solvent miscibility screening, ionic-liquid cation/anion design, co-crystal screening, and σ-moment features for ML. Inspect 3D surface colors alongside σ-profile peaks in the 3D COSMO Surface Viewer lab.',
    formulaNote:
      'A_i is total cavity surface area of species i, p_i(σ) is its normalized σ-profile, and p_S(σ) is the area-weighted mixture profile.',
  },
  'sigma-potential': {
    shortDef:
      'Thermodynamic function measuring the chemical affinity (free-energy change) of solvent S for a surface patch carrying screening charge density σ.',
    detailDef:
      'The σ-potential μ_S(σ) is the central solvent-characterization curve in COSMO-RS / SAC, giving the chemical potential of inserting an infinitesimal surface segment of charge density σ into solvent S. Strongly negative μ_S(σ) indicates favorable stabilization by the solvent, while positive μ_S(σ) indicates unfavorable repulsion and poor solvation.',
    mechanism:
      'When segments σ and σ\' meet in the liquid, their pair interaction e(σ, σ\') sums electrostatic misfit energy—proportional to (σ+σ\')², penalizing uncompensated charge mismatch—and hydrogen-bonding stabilization (−c_HB) whenever a donor (σ < −σ_HB) meets an acceptor (σ\' > +σ_HB). Integrating Boltzmann-weighted pair energies against mixture profile p_S(σ\') yields a self-consistent integral equation solved iteratively for μ_S(σ).',
    practicalTips:
      'Water\'s μ_S(σ) arches high and positive near σ ≈ 0 (the hydrophobic effect repelling nonpolar surfaces) and plunges negative at both wings (strongly hydrating both donors and acceptors). Acetone plunges negative only on the left (σ < 0), strongly attracting donor-like chloroform. Reading μ_S(σ) curves immediately explains why a given solute dissolves in a given solvent.',
    examples:
      'Optimal co-solvent design for poorly soluble drugs, extractive distillation and liquid-liquid extraction solvent selection, and polarity profiling of ionic liquids and deep eutectic solvents (DES).',
    formulaNote:
      'a_eff is the effective contact segment area (~7.5 Å²); e(σ, σ\') combines electrostatic misfit (α\'/2)(σ+σ\')² and hydrogen bonding.',
  },
  'activity-coeff': {
    shortDef:
      'Dimensionless measure of a real solution\'s deviation from Raoult\'s-law ideality; the cornerstone of solubility, vapor-liquid equilibria, and extraction design.',
    detailDef:
      'In an ideal solution, unlike interactions equal like interactions so γ_i = 1 (ln γ_i = 0). In real mixtures, polarity mismatch, hydrogen bonding, and size differences drive non-ideality: γ_i > 1 (ln γ_i > 0, positive deviation) signals an unfavorable environment leading to low solubility, phase splitting, or higher volatility; γ_i < 1 (ln γ_i < 0, negative deviation) signals favorable solute-solvent stabilization and negative azeotropes. The infinite-dilution limit γ_i^∞ (as x_i → 0) is the sharpest probe of solute-solvent affinity.',
    mechanism:
      'COSMO-RS / SAC splits ln γ_i into a residual term (ln γ_i^res from surface charge misfit and hydrogen bonding) and a combinatorial term (ln γ_i^comb via Staverman-Guggenheim for molecular volume/area entropy differences). The residual term is simply the integral over solute profile p_i(σ) of the σ-potential shift between mixture S and pure solute i.',
    practicalTips:
      'ln γ_i links directly to industrial properties: (1) LLE via iso-activity γ_i x_i (ln γ^∞ > 2 signals strong immiscibility risk), (2) VLE via modified Raoult\'s law y_i P = x_i γ_i P_i^sat, and (3) solid solubility via ln x_i^sat = −(ΔH_fus/R)(1/T − 1/T_m) − ln γ_i. Because solid-state lattice terms (ΔH_fus, T_m) often dominate absolute errors, start with relative solubility screening across solvents.',
    examples:
      'Ethanol/water (ln γ^∞ ≈ +0.9, positive deviation yet miscible), hexane/water (ln γ^∞ > +6, strong phase separation), chloroform/acetone (ln γ^∞ ≈ −1.2, negative deviation via cross H-bonding).',
    formulaNote:
      'Integrating the chemical-potential transfer of every solute surface segment from pure solute (μ_i) into mixture (μ_S) gives ln γ_i^res.',
  },
  ensemble: {
    shortDef:
      'Statistical-mechanical probability distribution defined by which macroscopic variables—N, V, E, T, P, or μ—are held constant.',
    detailDef:
      'An ensemble in statistical mechanics is the probability distribution over all microstates compatible with fixed macroscopic constraints. Simulations select the ensemble matching the physical setting: microcanonical (NVE) to test energy conservation, canonical (NVT) for constant-temperature structure at fixed volume, isothermal-isobaric (NPT) for laboratory conditions (300 K, 1 atm) and densities, and grand canonical (μVT) for open-system gas adsorption.',
    mechanism:
      'In MD, rigorous NVT sampling requires thermostats that reproduce the exact Boltzmann distribution (Nosé-Hoover, Bussi-Donadio-Parrinello CSVR, or Langevin—not naive velocity rescaling), paired in NPT with barostats (Parrinello-Rahman, MTK, or C-rescale) that fluctuate box volume. In MC, acceptance probabilities are crafted directly for the target ensemble (e.g., volume-change moves with PΔV − N k_B T ln(V\'/V) in NPT).',
    practicalTips:
      '(1) Berendsen thermostats/barostats relax quickly toward target values but suppress energy and volume fluctuations, failing to sample true canonical distributions—use them only for initial pre-equilibration and switch to Nosé-Hoover/CSVR + Parrinello-Rahman/C-rescale for production. (2) When measuring transport coefficients (diffusion, viscosity), strong Langevin friction perturbs dynamics; equilibrate density in NPT, then run gently coupled NVT or NVE for production.',
    examples:
      'NVE (force-field/MLIP stability tests), NVT (diffusion and vibrational spectra), NPT (liquid density, thermal expansion, polymorph transitions), μVT (GCMC CO₂ uptake in MOFs/zeolites).',
    formulaNote:
      'β = 1/(k_B T) and Λ is the thermal de Broglie wavelength. Partition functions link fluctuations directly to heat capacity and compressibility.',
  },
  mc: {
    shortDef:
      'Stochastic importance-sampling method using random trial moves and Boltzmann acceptance criteria to compute equilibrium statistical averages efficiently.',
    detailDef:
      'Introduced by Metropolis, Rosenbluth, and Teller (1953), Markov Chain Monte Carlo (MCMC) avoids brute-force integration of high-dimensional partition functions by sampling states preferentially in proportion to their Boltzmann weight exp(−E/k_B T). Unbound by Newton\'s equations of motion, MC freely deploys non-physical moves—particle teleports, insertions/deletions, species swaps, spin flips, and cluster updates—that reach equilibrium dramatically faster than MD.',
    mechanism:
      'From current state A, a trial state B is proposed with energy change ΔE = E_B − E_A. Downhill moves (ΔE ≤ 0) are accepted with probability 1; uphill moves (ΔE > 0) are accepted with probability exp(−ΔE / k_B T) (drawn against uniform random u ∈ [0,1); if rejected, state A is retained and recounted). This simple rule satisfies detailed balance P(A)W(A→B) = P(B)W(B→A), guaranteeing convergence to the exact Boltzmann distribution.',
    practicalTips:
      '(1) Too-small trial step Δr_max yields ~99% acceptance yet barely explores space; too-large steps hit repulsive walls with <1% acceptance. Aim for 30–50% acceptance. (2) Always recount the unchanged state A upon rejection, or detailed balance breaks and averages become biased. (3) MC steps are not physical time, so dynamic transport properties cannot be read directly.',
    examples:
      '2D/3D Ising phase transitions, polymer chain conformational statistics (pivot moves, CBMC), porous gas adsorption (GCMC), and vapor-liquid coexistence (Gibbs Ensemble MC). Codes: RASPA, Cassandra, Towhee.',
    formulaNote:
      'For symmetric proposals, Metropolis acceptance guarantees detailed balance with the Boltzmann distribution as its stationary distribution.',
  },
  ising: {
    shortDef:
      'Prototypical lattice model of binary spins (+1 / −1) with nearest-neighbor coupling J demonstrating collective ordering and phase transitions at critical temperature T_c.',
    detailDef:
      'The Ising model places binary spins (+1 or −1) on lattice sites with nearest-neighbor coupling J (J > 0 ferromagnetic, J < 0 antiferromagnetic) and external field h. Despite its stark simplicity, in two or more dimensions the competition between energy minimization (order) and entropy maximization (disorder) drives spontaneous symmetry breaking (second-order phase transition), mapping mathematically onto binary-alloy order-disorder transitions and lattice-gas condensation.',
    mechanism:
      'In 1944, Lars Onsager solved the zero-field 2D square-lattice Ising model exactly, deriving critical temperature k_B T_c / J = 2 / ln(1 + √2) ≈ 2.269185. Below T_c, spontaneous magnetization |M| > 0 forms macroscopic domains; above T_c, thermal agitation creates a disordered paramagnetic phase (M ≈ 0). At T_c, susceptibility χ, heat capacity C_v, and correlation length ξ diverge with fractal spin clusters across all scales.',
    practicalTips:
      'Near T_c, single-spin Metropolis suffers "critical slowing down" with autocorrelation time scaling as τ ~ L^z (z ≈ 2.17). Cluster algorithms like Wolff or Swendsen-Wang flip entire correlated domains with bond probability p = 1 − exp(−2J/k_B T), slashing z to ≈ 0.25. On finite lattices, use finite-size scaling across multiple sizes L to extrapolate the true T_c.',
    examples:
      'Benchmark for phase-transition physics and MCMC algorithms, lattice-gas pore adsorption, and alloy phase diagrams (Cluster Expansion × MC). Explore the T_c ≈ 2.27 transition interactively in the 2D Ising Lab.',
    formulaNote:
      's_i ∈ {−1, +1} and ⟨i,j⟩ sums nearest-neighbor pairs. T_c is Onsager\'s exact zero-field 2D square-lattice critical temperature.',
  },
  gcmc: {
    shortDef:
      'Open-system MC holding chemical potential μ, volume V, and temperature T fixed while inserting, deleting, and moving particles to compute gas adsorption equilibria.',
    detailDef:
      'Grand Canonical Monte Carlo (GCMC) simulates a porous host connected to an infinite external gas reservoir (μVT ensemble). Because standard MD and NVT-MC fix particle count N, they cannot directly determine how many gas molecules fill a nanopore at a given pressure P. By proposing molecule insertions and deletions inside the pore, GCMC predicts full adsorption isotherms from low to high pressure directly from statistical mechanics.',
    mechanism:
      'Each GCMC cycle stochastically performs (1) translation/rotation moves, (2) random molecule insertions, and (3) random molecule deletions. Acceptance rules use P_ins = min(1, [V/(Λ³(N+1))] exp(β(μ−ΔU))) and P_del = min(1, [NΛ³/V] exp(−β(μ+ΔU))). Practically, chemical potential μ is replaced by bulk gas fugacity f computed from an equation of state (e.g., Peng-Robinson), substituting βfV/(N+1).',
    practicalTips:
      '(1) At high pressure or for chain molecules (alkanes), random insertions collide with existing atoms and fail ~100% of the time—use Configurational-Bias MC (CBMC) to grow chains segment by segment. (2) Tuning wall-fluid vs. fluid-fluid attraction spans IUPAC Type I micropore filling to Type V S-shaped capillary condensation with hysteresis. (3) Carefully distinguish simulated absolute uptake from experimental excess uptake (absolute − bulk gas density × pore volume).',
    examples:
      'Screening MOFs and zeolites for CO₂ capture (DAC / flue gas), H₂ and CH₄ storage design, VOC adsorption on activated carbon, and confined shale-gas phase behavior. Codes: RASPA, Cassandra.',
    formulaNote:
      'f is bulk gas fugacity (equals P for an ideal gas), V is pore volume, and ΔU is the potential energy change of insertion/deletion.',
  },

  // ==================== FEM / CFD / EM / MLIP / ML (23) ====================
  mlip: {
    shortDef:
      'Symmetry-preserving ML model trained on DFT energies, forces, and stresses to run large-scale MD at near-first-principles accuracy with O(N) scaling.',
    detailDef:
      'Machine Learning Interatomic Potentials (MLIPs / MLFFs) unite DFT\'s quantum accuracy—including bond breaking and chemical reactivity—with classical force fields\' linear O(N) scalability. By decomposing total energy into local atomic contributions E = Σ E_i(G_i) and obtaining forces via exact automatic differentiation F_i = −∇_i E, MLIPs scale to arbitrary system sizes while strictly conserving energy in MD. Recently, periodic-table universal foundation models (uMLIPs such as MACE-MP-0 and CHGNet) have dramatically accelerated adoption via zero-shot use and few-shot DFT fine-tuning.',
    mechanism:
      'Every single DFT calculation yields 1 total energy, 3N force components, and 6 stress tensor components, boosting data efficiency enormously. Architectures evolved from 2nd-generation hand-crafted invariant descriptors (Behler-Parrinello symmetry functions, SOAP/GAP) through 3rd/4th-generation long-range electrostatics and charge transfer (4G-HDNNP / QEq) to modern E(3)-equivariant message-passing GNNs (NequIP, MACE, Allegro).',
    practicalTips:
      'As demonstrated by "Forces are not Enough" (Fu et al., 2023), low static test force RMSE does not guarantee stable MD—untrained extrapolation regions can harbor unphysical "energy holes" causing catastrophic collapse. Always validate dynamically via NVE energy conservation, g(r), and diffusion; patch weak regions using Query-by-Committee active learning; and pair with ZBL short-range repulsion and DFT-D3 dispersion corrections where needed.',
    examples:
      'Li⁺ transport and SEI decomposition in solid-state batteries, dynamic heterogeneous catalysis, amorphous phases and phase transitions, and conformational energetics in drug discovery. Codes: MACE, NequIP/Allegro, DeePMD-kit, SevenNet, CHGNet, Matlantis (PFP).',
    formulaNote:
      'Atomic energies predicted from local environments G_i yield conservative forces and virial stresses simultaneously via autodiff.',
  },
  equivariance: {
    shortDef:
      '3D geometric symmetry ensuring energy stays invariant under translation, rotation, and inversion while force vectors and tensor features rotate identically with the system.',
    detailDef:
      'Physical laws do not depend on coordinate-frame choice. Rotating a molecule by orthogonal matrix R must leave scalar potential energy strictly unchanged (Invariance), while rotating force vectors and dipole moments by the exact same matrix R (Equivariance). Feeding raw Cartesian coordinates (x, y, z) into a naive neural network breaks down immediately under rotation; modern MLIPs (NequIP, MACE, PaiNN) therefore embed strict E(3) Euclidean-group equivariance directly into their algebraic layers.',
    mechanism:
      'While 2nd-generation MLIPs relied solely on scalar invariants (ℓ = 0: distances, angles), discarding directional information inside hidden layers caused geometric degeneracies and lower data efficiency. E(3)-equivariant GNNs carry spherical-harmonic irreducible tensor features (ℓ = 0 scalars, ℓ = 1 vectors, ℓ = 2 rank-2 tensors, ...) and couple them with relative direction harmonics Y_ℓ^m(r̂_ij) via Clebsch-Gordan tensor products, preserving exact directional symmetry across message passing.',
    practicalTips:
      'Equivariant architectures need zero rotational data augmentation and reach chemical accuracy with 1–3 orders of magnitude fewer DFT frames than invariant models (Batzner et al., 2022). Because higher angular momenta (ℓ_max = 2, 3) increase compute cost, ℓ_max = 1–2 paired with MACE\'s compact 2-layer many-body expansion offers an excellent accuracy-speed balance for large parallel MD.',
    examples:
      'NequIP, MACE, Allegro, PaiNN, EquiformerV2, SevenNet. Compare equivariant forces vs. naive coordinate NN collapse upon rotation in MLIP Lab ②.',
    formulaNote:
      'For any orthogonal rotation/inversion R ∈ O(3) and translation t ∈ ℝ³, energy is invariant and force vectors are equivariant.',
  },
  'active-learning': {
    shortDef:
      'Iterative training loop that autonomously detects high-uncertainty atomic configurations during MD and labels only those structures with DFT to prevent extrapolation collapse.',
    detailDef:
      'Two main hurdles in MLIP development are expensive DFT dataset generation and trajectory collapse when MD enters unseen extrapolation configurations. Active learning runs fast exploratory MD (e.g., at elevated temperature) with an initial MLIP, automatically flags only structures where model uncertainty is high, labels them via DFT, and retrains—producing robust potentials at 1/10 to 1/100 the cost of brute-force AIMD.',
    mechanism:
      'Query-by-Committee (ensemble disagreement) is the most popular uncertainty estimator: M models (typically 3–5) trained with different random seeds or splits are evaluated during MD, tracking atomic force standard deviation σ_{F,i}. Kernel MLIPs (GAP / FLARE) obtain analytic predictive variance directly from a single Gaussian Process posterior.',
    practicalTips:
      'Use a dual-threshold window [σ_low, σ_high]: skip well-known frames (σ_F < σ_low), send moderately uncertain frames (σ_low < σ_F < σ_high) to DFT, and reject severely corrupted frames (σ_F > σ_high) where atoms have already collided unphysically (where DFT SCF often fails)—capturing precursor frames just before collapse instead.',
    examples:
      'DP-GEN (automated active learning for DeePMD), FLARE (on-the-fly GP-MLIP), and MACE ensemble monitoring. Try fixing MD collapse by adding maximum-uncertainty points in MLIP Lab ①.',
    formulaNote:
      'Force standard deviation across M ensemble members; only frames inside the uncertainty window are dispatched to DFT.',
  },
  qeq: {
    shortDef:
      'Global charge-redistribution scheme solving environment-dependent electronegativities to capture long-range electrostatics and non-local charge transfer beyond cutoff r_c.',
    detailDef:
      'Purely local 2nd-generation MLIPs depend only on neighbors within cutoff radius r_c (~5–6 Å), making them blind to long-range 1/r electrostatics and non-local charge transfer (redox reactions, charged defects, electrochemical interfaces). Fourth-generation HDNNP (4G-HDNNP; Ko et al., 2021) overcomes this by predicting atomic electronegativities χ_i with a neural network and solving global Charge Equilibration (QEq) across the entire system.',
    mechanism:
      'QEq minimizes total electrostatic energy E_elec(q) plus atomic self-energies (χ_i q_i + ½J_i q_i²) subject to global charge conservation Σ q_i = Q_tot via a linear system. The resulting global partial charges q_i not only compute long-range Coulomb interactions, but also feed back into the short-range energy NN so local bond strengths respond properly to oxidation-state changes.',
    practicalTips:
      'Local invariant or equivariant GNNs are faster and sufficient for neutral covalent molecules or bulk metals. Long-range schemes (4G-HDNNP, Ewald Message Passing, LES) shine when (1) multiple total charge states share one model, (2) oxide clusters or supported catalysts undergo charge transfer, or (3) electrochemical double layers are modeled. Note that QEq adds O(N³) direct or O(N log N) iterative overhead.',
    examples:
      'Charged NaCl clusters, Au clusters supported on MgO surfaces, and conjugated-chain substituent effects (Ko et al., 2021). See the local-cutoff blind spot toward distant Li⁺ ions in MLIP Lab ②.',
    formulaNote:
      'χ_i is the NN-predicted local electronegativity, J_i is element hardness, and Q_tot is total system charge.',
  },
  fem: {
    shortDef:
      'Continuum numerical method partitioning complex geometries into finite elements (a mesh) and solving PDE weak forms as sparse matrix equations.',
    detailDef:
      'The Finite Element Method (FEM) models millimeter-to-meter scale devices and reactors as continua, solving governing PDEs across fluid flow (CFD), electromagnetics (microwaves), heat transfer, structural mechanics, electrochemistry, and species transport. Unlike structured-grid finite differences, unstructured triangle/tetrahedron meshes conform cleanly to curved reactor geometries and enable direct monolithic multiphysics coupling on a shared mesh—the hallmark of tools like COMSOL Multiphysics.',
    mechanism:
      '(1) Multiply the strong-form PDE by a test function v, integrate over domain Ω, and integrate by parts (Green\'s theorem) to obtain the weak (variational) form; (2) partition Ω into elements approximating solutions with piecewise polynomials (Lagrange or H(curl) Nédélec edge elements); (3) assemble element stiffness matrices into global sparse system K u = f (or Newton-Raphson iterations if nonlinear) and solve via direct (MUMPS/PARDISO) or iterative (GMRES/AMG) solvers.',
    practicalTips:
      'FEM reliability hinges on mesh quality and mesh-independence verification. Refine locally in high-gradient zones (CFD wall boundary layers, microwave penetration skin, sharp corners) and verify that doubling resolution shifts key outputs (peak T, ΔP, S₁₁) by <1–2%. Feeding DFT/MD/COSMO-RS transport and dielectric properties into FEM forms the heart of multiscale engineering.',
    examples:
      'Coupled EM-thermal-CFD design of microwave chemical reactors, Li-ion cell electro-thermal modeling, semiconductor heat-sink cooling, and structural stress analysis. Codes: COMSOL Multiphysics, Ansys, FEniCSx, Elmer FEM, FreeFEM.',
    formulaNote:
      'Weak formulation lowers 2nd derivatives to 1st derivatives, naturally incorporating Neumann flux boundary conditions g on the right-hand side.',
  },
  'fem-mesh': {
    shortDef:
      'Computational grid subdividing a domain into triangles, tetrahedra, hexahedra, or boundary prisms—directly controlling both discretization accuracy and runtime.',
    detailDef:
      'FEM discretizes continuous CAD geometry into finite elements and interpolates field variables with polynomials over each element\'s nodes or edges. Too coarse a mesh misses sharp velocity, thermal, or electromagnetic gradients and introduces severe discretization error; refining everywhere blindly explodes 3D degrees of freedom as h⁻³ and exhausts memory. Targeted local refinement in steep-gradient zones is the key craft of FEM engineering.',
    mechanism:
      'Combines flexible unstructured meshes (triangles/tetrahedra), accurate memory-efficient structured meshes (quads/hexahedra), and thin inflated boundary-layer prism meshes along walls. Mesh health is monitored via skewness, aspect ratio, and element Jacobian determinant (negative Jacobians invert elements and halt solvers).',
    practicalTips:
      '(1) In turbulent CFD, set first-cell wall thickness to match dimensionless wall distance y⁺ (y⁺ < 1 for wall-resolved low-Re SST; 30 < y⁺ < 300 for wall-function k-ε). (2) In microwave/RF FEM, resolve shortened dielectric wavelength λ_m = λ₀/√ε\' with at least 6–10 elements per wavelength (h ≤ λ_m/8) and ≥3 layers within penetration depth δ. (3) Perform a 3-mesh (coarse/medium/fine) Grid Convergence Index (GCI) check.',
    examples:
      'COMSOL physics-controlled meshing (automatic fluid boundary layers), Gmsh, Netgen, Ansys Meshing, Salome.',
    formulaNote:
      'h is element size and p is polynomial order (h-refinement vs. p-refinement). Halving h in 3D increases DOF by 8×.',
  },
  'fem-solver': {
    shortDef:
      'Numerical engines solving massive assembled sparse systems Ku = f and nonlinear coupled multiphysics equations rapidly and stably.',
    detailDef:
      'FEM assembly produces enormous sparse stiffness matrices K of dimension 10⁴–10⁸. Solvers are designed across four layers: (1) linear solvers (direct vs. preconditioned iterative), (2) nonlinear solvers (damped Newton-Raphson), (3) multiphysics coupling strategies (monolithic Fully Coupled vs. Segregated), and (4) time integrators (implicit BDF vs. explicit).',
    mechanism:
      'Direct solvers (MUMPS, PARDISO, SPOOLES) perform exact sparse LU/Cholesky factorization—extremely robust for ill-conditioned, high-contrast, or Helmholtz RF matrices, though 3D fill-in scales memory as O(DOF^1.5–2). Iterative solvers (CG for SPD, GMRES/BiCGSTAB for nonsymmetric CFD/RF) use O(DOF) memory and scale to millions of DOFs, but require strong preconditioners like Algebraic Multigrid (AMG) or ILU to converge.',
    practicalTips:
      '(1) Start with direct solvers (MUMPS/PARDISO) for 2D and moderate 3D (<few hundred thousand DOF) problems for maximum robustness. (2) Switch to GMRES + AMG/GMG when RAM runs out. (3) When strongly nonlinear EM-thermal-CFD Newton iterations diverge, switch from Fully Coupled to Segregated updates or ramp power/flow gradually via auxiliary continuation sweeps.',
    examples:
      'Direct: MUMPS, Intel PARDISO, UMFPACK, SuperLU. Iterative & preconditioners: PETSc (GMRES/CG/Hypre BoomerAMG), Trilinos, COMSOL automated solvers.',
    formulaNote:
      'Nonlinear FEM Newton-Raphson step: J = ∂R/∂u is the tangent Jacobian and α_k ∈ (0, 1] is the stabilizing damping factor.',
  },
  cfd: {
    shortDef:
      'Numerical solution of the Navier-Stokes and continuity equations to predict fluid velocity, pressure, mixing, and convective heat transport.',
    detailDef:
      'Computational Fluid Dynamics (CFD) discretizes conservation of mass (continuity), momentum (Navier-Stokes), and energy via the Finite Volume Method (FVM) or FEM. It is indispensable in chemical engineering for predicting reactor mixing efficiency, residence-time distribution (RTD), pressure drop ΔP, heat exchange, and hotspot mitigation during microwave heating and scale-up.',
    mechanism:
      'In incompressible Newtonian flow, velocity u and pressure p are tightly coupled via ∇·u = 0. Naive equal-order FEM interpolation (P1/P1) causes severe checkerboard pressure oscillations; stability requires LBB (inf-sup)-conforming Taylor-Hood elements (P2 velocity / P1 pressure) or PSPG stabilization, paired with SUPG (Streamline Upwind Petrov-Galerkin) to damp high-velocity convective oscillations.',
    practicalTips:
      'Always estimate the Reynolds number Re = ρUL/μ first to decide between laminar flow and turbulence modeling (RANS k-ε / k-ω SST, or LES). Remember Hagen-Poiseuille scaling: ΔP = 12μLU/H² (2D parallel plates) or 32μLU/D² (pipes)—halving channel height quadruples ΔP at fixed velocity (16× at fixed flow rate!). Non-Newtonian melts/slurries and temperature-dependent μ(T) require strong thermal coupling.',
    examples:
      'Microreactor mixing and pressure-drop design, continuous-flow microwave reactor cooling, stirred-tank and bubble-column scale-up, aerodynamics. Codes: OpenFOAM, COMSOL CFD, Ansys Fluent, SU2.',
    formulaNote:
      'Nonlinear convective inertia (u·∇)u vs. viscous diffusion μ∇²u determines the Reynolds number Re.',
  },
  reynolds: {
    shortDef:
      'Dimensionless ratio of fluid inertial forces to viscous forces; the primary criterion distinguishing smooth laminar flow from swirling turbulent flow.',
    detailDef:
      'The Reynolds number Re = ρUL/μ governs flow regimes. At low Re, viscosity dominates and fluid glides in orderly layers (laminar flow with parabolic Hagen-Poiseuille profiles). Beyond a critical threshold (Re ≈ 2,300 in circular pipes; ~2,000–2,800 in parallel channels), small disturbances amplify into 3D chaotic eddies (turbulent flow), flattening mean velocity profiles (1/7-power law) while dramatically increasing mixing, heat transfer, and wall friction.',
    mechanism:
      'Direct Numerical Simulation (DNS) down to the smallest Kolmogorov eddies (η_K ~ L Re^(−3/4)) scales as Re^(9/4)–Re³, prohibitive for most industrial flows. Practical CFD therefore solves Reynolds-Averaged Navier-Stokes (RANS) equations, modeling unknown Reynolds stresses via eddy viscosity μ_t (k-ε, or k-ω SST blending accurate near-wall and freestream behavior), or uses intermediate Large Eddy Simulation (LES) when unsteady large eddies matter.',
    practicalTips:
      'The most common turbulent CFD error is mismatching near-wall mesh resolution (y⁺) to the turbulence model: high-Re k-ε with wall functions needs 30 < y⁺ < 300, whereas low-Re wall-resolved k-ω SST needs thin prism layers with y⁺ < 1. For Re ≪ 1 (microfluidics, viscous glycerin), inertial terms vanish into linear Stokes flow.',
    examples:
      'Microreactors (Re ≈ 1–100, diffusion-limited laminar), pipes and heat exchangers (Re > 10⁴, enhanced turbulent heat transfer), polymer extrusion (Re < 10⁻²). Compare low-Re glycerin vs. RANS turbulence in FEM Lab ①.',
    formulaNote:
      'ρ is density, U characteristic velocity, L (or hydraulic diameter D_h) characteristic length, μ dynamic viscosity, and ν = μ/ρ kinematic viscosity.',
  },
  'microwave-heating': {
    shortDef:
      'Efficiency of converting microwave electric fields into volumetric heat (ε\'\', tan δ) and penetration depth D_p where microwave power decays to 1/e (~37%).',
    detailDef:
      'Unlike conventional surface-inward thermal conduction, 2.45 GHz ISM-band microwave heating generates volumetric heat directly inside polar materials via dipolar orientational relaxation friction (dielectric loss) and ionic conduction (ohmic loss). This response is governed by complex relative permittivity ε* = ε\' − j ε\'\'_eff: real part ε\' stores electric energy (and shortens internal wavelength), while imaginary part ε\'\'_eff converts field energy into heat.',
    mechanism:
      'Solving the frequency-domain Maxwell / complex Helmholtz equation for electric field E(r) yields time-averaged volumetric heating Q = ½ ω ε₀ ε\'\'_eff |E|² (with ε\'\'_eff = ε\'\'_dip + σ/(ωε₀)). As waves propagate into a lossy medium with attenuation constant α, power (∝ |E|²) decays to 1/e (~36.8%) at penetration depth D_p = 1/(2α)—exactly half the electric-field skin depth δ = 1/α.',
    practicalTips:
      'D_p is the #1 scale-up trap. At 2.45 GHz, room-temperature pure water has D_p ≈ 1.4–1.8 cm, and salty ionic solutions shrink to a few millimeters—meaning large 30 cm batch reactors heat only a thin outer crust while cores stay cold (remedied via narrow-channel continuous flow + CFD or lower 915 MHz frequency). Nonpolar solvents like hexane or toluene have tan δ ≈ 0 and remain virtually microwave-transparent.',
    examples:
      'Microwave organic synthesis and catalysis, food heating/drying, rapid ceramic sintering, and selective continuous-flow heating. Explore D_p, skin depth, and hotspots in FEM Labs ② and ③.',
    formulaNote:
      'ω = 2πf is angular frequency, tan δ = ε\'\'_eff / ε\' is loss tangent, and σ is ionic conductivity.',
  },
  waveguide: {
    shortDef:
      'Minimum cutoff frequency f_c required for electromagnetic wave propagation in a waveguide, plus S-parameters quantifying port reflection (S₁₁) and transmission (S₂₁).',
    detailDef:
      'Microwave applicators deliver power from magnetrons or solid-state generators via metallic rectangular waveguides (standard WR-340 for 2.45 GHz, width a = 86.36 mm). Metallic wall boundary conditions impose a lower cutoff frequency f_c = c/(2a) on the fundamental TE₁₀ mode: frequencies below f_c cannot propagate and decay exponentially as evanescent waves with near-total reflection. Overall impedance matching is measured by scattering (S) parameters.',
    mechanism:
      'S₁₁ is the complex amplitude ratio of reflected to incident wave at Port 1, and S₂₁ is transmission to Port 2. Energy conservation gives reflectance R = |S₁₁|², transmittance T = |S₂₁|², and sample absorption A = 1 − R − T. Standing-wave intensity is measured by VSWR = (1+|S₁₁|)/(1−|S₁₁|); perfect matching gives S₁₁ = 0 (return loss −∞ dB) and VSWR = 1.',
    practicalTips:
      'The tiny metallic mesh holes in a microwave-oven door act as ultra-narrow waveguide arrays with f ≪ f_c at 2.45 GHz (λ = 12.2 cm), passing visible light while blocking microwaves via evanescent decay. In reactor design, high-ε\' loads reflect strongly at interfaces (e.g., R ≈ 69% on a plain water slab), requiring 3-stub tuners or cavity positioning to achieve |S₁₁| < −10 dB (<10% reflection).',
    examples:
      'WR-340 waveguides (f_c = 1.736 GHz, single-mode TE₁₀ at 2.45 GHz) and COMSOL RF port/S-parameter matching sweeps. Test waveguide cutoff directly in FEM Lab ②.',
    formulaNote:
      'a is the waveguide broad-wall width; return loss is RL = −20 log₁₀|S₁₁| [dB].',
  },
  surrogate: {
    shortDef:
      'Fast ML or reduced-order approximation of expensive FEM, CFD, or molecular simulations enabling millisecond prediction, optimization, and inverse design.',
    detailDef:
      'Because 3D coupled multiphysics FEM or MD runs take hours to days each, evaluating thousands of design variations or running real-time digital twins directly is impractical. Surrogate models (metamodels) sample tens to hundreds of high-fidelity runs via Design of Experiments (e.g., Latin Hypercube Sampling) and fit GPR, GBDT, neural networks, or neural operators—accelerating prediction and inverse design by 10³–10⁶×.',
    mechanism:
      'Two major families exist: (1) scalar-output surrogates (mapping flow rate, power, permittivity → peak T, ΔP, yield) using GPR, GBDT, or MLP paired with Bayesian optimization; and (2) full-field surrogates (mapping geometry/properties → 2D/3D temperature or velocity fields) using POD-ROM, PINNs, FNO, or DeepONet.',
    practicalTips:
      'Because surrogates struggle with extrapolation outside training bounds: (1) cover the domain evenly initially using LHS/Sobol sequences, (2) quantify predictive uncertainty σ with GPR/ensembles, and (3) always verify surrogate-proposed optimal designs with an actual high-fidelity FEM/DFT run and append them iteratively (active surrogate optimization).',
    examples:
      'Inverse design minimizing microwave reactor hotspots, porous battery electrode optimization, and real-time chemical-plant digital twins. Try millisecond inverse design in FEM Lab ④.',
    formulaNote:
      'Replaces expensive physics solver f_FEM with fast surrogate ŷ to optimize objective J (e.g., minimum ΔT, maximum yield) instantaneously.',
  },
  pinns: {
    shortDef:
      'Deep learning framework embedding governing PDE residuals and boundary/initial conditions directly into the loss function via automatic differentiation.',
    detailDef:
      'Formalized by Raissi, Perdikaris, and Karniadakis (2017–2019), Physics-Informed Neural Networks (PINNs) map spacetime coordinates (x, t) to physical fields u(x, t) while penalizing both mismatch to observations and violation of governing PDEs (Navier-Stokes, heat equation, Maxwell, etc.). Mesh-free by construction, PINNs excel particularly at ill-posed inverse problems—inferring hidden physical fields and unknown material parameters (viscosity, diffusivity, permittivity) from sparse, noisy sensor measurements.',
    mechanism:
      'Automatic differentiation (PyTorch/JAX) computes exact derivatives ∂û/∂t, ∇û, ∇²û of network output û_θ(x, t), evaluating PDE residuals R = N[û_θ] − f across collocation points to form L_PDE. Total loss L_total = L_data + λ_PDE L_PDE + λ_BC L_BC + λ_IC L_IC is minimized with Adam followed by L-BFGS.',
    practicalTips:
      'For standard single-run forward PDEs with known geometry and parameters, mature FEM/FVM solvers usually remain faster and more accurate. PINNs shine in sparse-sensor data assimilation, inverse parameter identification, and parametric surrogates. Watch for "gradient pathologies" where L_PDE swamps L_BC; non-dimensionalization and adaptive loss weighting (LR annealing / NTK) are crucial.',
    examples:
      'Reconstructing 3D reactor temperatures and inferring unknown heat-transfer coefficients from sparse thermocouples, MRI blood-flow data assimilation, and DeepXDE / NVIDIA Modulus workflows.',
    formulaNote:
      'N[u] = 0 denotes the governing PDE; autodiff evaluates high-order spatial/temporal derivatives without a mesh.',
  },
  fno: {
    shortDef:
      'Resolution-invariant deep surrogate directly learning mappings from input functions (boundary conditions, property fields) to full PDE solution fields.',
    detailDef:
      'While standard CNNs and MLPs learn mappings between fixed-grid finite vectors, Neural Operators—notably Fourier Neural Operator (FNO; Li et al., 2020) and DeepONet—approximate infinite-dimensional function-to-function operators. Once pretrained on FEM/CFD solutions, they predict entire new 2D/3D fields for altered inputs in milliseconds (1,000–10,000× faster than CFD) and generalize zero-shot to finer grid resolutions (discretization invariance).',
    mechanism:
      'Each Fourier layer transforms feature field v(x) into frequency space via FFT, multiplies dominant low-to-mid frequency modes by learnable complex weights R, transforms back via inverse FFT, adds a local linear bypass W v(x) (handling non-periodic boundaries), and applies a nonlinearity. Spectral multiplication corresponds to global convolution in physical space, capturing long-range pressure or electromagnetic waves in just a few layers.',
    practicalTips:
      'Standard FNO relies on FFT and therefore works best on uniform Cartesian grids. For curved CAD reactors or airfoils, use Geo-FNO (coordinate mapping), Graph Neural Operators (GNO / MeshGraphNets), or DeepONet. Generating hundreds to thousands of training FEM/CFD cases carries upfront cost, paying off rapidly in multi-query design exploration.',
    examples:
      'Ultra-fast 2D/3D Navier-Stokes turbulence prediction, global weather forecasting (FourCastNet), microwave/EM scattering surrogates, and thermal stress field prediction.',
    formulaNote:
      'F and F⁻¹ are forward and inverse FFTs; R_φ are learnable complex spectral kernel weights for low-frequency modes.',
  },
  overfitting: {
    shortDef:
      'Memorizing random training noise at the expense of unseen-data accuracy, mitigated by adding weight penalties (regularization) to keep models smooth.',
    detailDef:
      'Machine learning aims not to fit training data perfectly, but to maximize generalization on unseen materials and conditions. When model complexity (polynomial degree, tree depth, NN parameters) exceeds what small datasets (often N = 20–200 in chemistry/materials) can constrain, training error drops near zero while test error explodes (overfitting / high variance). Overly simple models suffer underfitting (high bias); balancing the two is the bias-variance tradeoff.',
    mechanism:
      'Ridge regression (L2 regularization) adds λ‖w‖₂² to squared error, shrinking extreme weights to smooth curves (closed form w = (XᵀX + λI)⁻¹ Xᵀy also cures multicollinearity). Lasso (L1: λ‖w‖₁) drives irrelevant weights to exact zero for automatic feature selection. Optimal λ and model complexity are tuned via k-fold Cross-Validation (CV / LOOCV).',
    practicalTips:
      'Data leakage is the #1 MI pitfall: fitting StandardScaler or feature selection on the full dataset before splitting, or randomly splitting similar analogs or adjacent AIMD frames across train/test, inflates CV scores falsely. Always fit preprocessing inside each training fold (Pipeline) and split by molecular Scaffold or GroupKFold.',
    examples:
      'Ridge / Lasso / ElasticNet on high-dimensional molecular descriptors (200+ features) with small experimental sets; NN weight decay, dropout, and early stopping. Watch L2 tame a wild degree-11 polynomial in ML Lab ②.',
    formulaNote:
      'Second equation shows bias-variance decomposition; increasing λ lowers variance while raising bias, optimized via CV.',
  },
  gpr: {
    shortDef:
      'Non-parametric probabilistic regression outputting both predicted mean μ and exact analytic uncertainty σ, ideal for small data and Bayesian optimization.',
    detailDef:
      'Gaussian Process Regression (GPR / Kriging) places a probability distribution directly over functions and applies Bayesian conditioning on observed data to yield closed-form predictive mean μ(x_*) and variance σ²(x_*) at any query point x_*. Because uncertainty σ(x_*) widens naturally away from training points, GPR explicitly signals where the AI is uncertain—powering small-data MI (N = 10–500), Bayesian optimization, and kernel MLIPs (GAP / FLARE).',
    mechanism:
      'Similarity between inputs is measured by a kernel function k(x, x\') (e.g., infinitely smooth RBF or physically realistic Matérn-5/2) forming covariance matrix K. Hyperparameters (lengthscale ℓ, signal variance σ_f², noise variance σ_n²) are learned by maximizing Marginal Log-Likelihood, which automatically balances data fit against model complexity.',
    practicalTips:
      'Standard GPR scales as O(N³) in compute (Cholesky decomposition) and O(N²) in memory, working smoothly up to a few thousand points (use Sparse GP or GBDT beyond that). Always standardize input feature scales so lengthscale optimization converges, and consider ARD kernels (one lengthscale per feature) for automatic relevance weighting.',
    examples:
      'Surrogate engine in Bayesian optimization, Kriging response surfaces, uncertainty-aware small-data property prediction, and on-the-fly GAP-SOAP / FLARE MLIPs.',
    formulaNote:
      'k_* is the kernel similarity vector between query x_* and training points; far from data (k_* → 0), variance reverts to prior k(x_*, x_*).',
  },
  'bayesian-opt': {
    shortDef:
      'Autonomous search strategy using GPR mean and uncertainty via an acquisition function to optimize expensive experiments or simulations in minimal evaluations.',
    detailDef:
      'Materials synthesis and 3D FEM/DFT runs are expensive "black-box" evaluations taking hours to days. Bayesian Optimization (BO) builds a GPR surrogate from existing trials and uses an Acquisition Function to score which candidate to evaluate next—locating optima in <1/10 the trials of grid search and serving as the brain of MI and Self-Driving Laboratories.',
    mechanism:
      'Acquisition functions mathematically balance Exploitation (sampling high predicted mean μ(x)) against Exploration (sampling high uncertainty σ(x)). UCB maximizes μ(x) + κσ(x) (larger κ favors exploration), while Expected Improvement (EI) analytically computes expected gain over current best f_best with minimal hyperparameter tuning.',
    practicalTips:
      '(1) Seed the first 5–10 trials broadly with Latin Hypercube Sampling (LHS) to avoid premature local-minimum lock-in. (2) Use batch BO (q-EI / Kriging Believer) for parallel lab runs, and multi-objective BO (EHVI) for competing objectives (e.g., high conductivity vs. low cost). (3) Beyond ~20 dimensions, standard GPR degrades—combine with TPE (Optuna) or dimensionality reduction.',
    examples:
      'Automated catalyst composition/calcination tuning, electrolyte formulation search, microwave reactor inverse design, and ML hyperparameter tuning (Optuna). Compare UCB and EI in ML Lab ③.',
    formulaNote:
      'Φ(Z) and φ(Z) are standard normal CDF and PDF; κ tunes the exploration–exploitation tradeoff.',
  },
  'molecular-descriptor': {
    shortDef:
      'Methods converting chemical structures into fixed-length numerical feature vectors (descriptors / fingerprints) or atom-bond graphs for machine learning.',
    detailDef:
      'Because ML models cannot read chemical drawings directly, molecules must be encoded numerically. Two major paradigms dominate: (1) hand-crafted or physics-derived "molecular descriptors" (MW, LogP, TPSA, Morgan/ECFP fingerprints, COSMO σ-moments, DFT HOMO/LUMO) fed to tabular models (GBDT/GPR), and (2) Graph Neural Networks (GNN / MPNN; Gilmer et al., 2017) that take atom-node / bond-edge graphs directly and learn task-specific representations end-to-end.',
    mechanism:
      'Message Passing Neural Networks (MPNN) iteratively update each atom\'s hidden vector h_v using neighbor messages m_v = Σ M(h_v, h_w, e_vw) over t hops to capture multi-atom functional environments, followed by a permutation-invariant Readout (sum/mean) for property prediction. 3D GNNs (SchNet, DimeNet, MACE) incorporate distances and angles to distinguish stereoisomers and conformers.',
    practicalTips:
      'Choose based on dataset size: for small-to-medium MI datasets (tens to a few thousand entries), RDKit descriptors + Morgan FP (or COSMO σ-moments) paired with LightGBM/GPR usually outperform deep GNNs with less overfitting and faster training. GNNs and equivariant 3D GNNs shine on large datasets (QM9, Materials Project) and 3D structure-dependent properties or MLIPs.',
    examples:
      'RDKit 2D descriptors (200+), Morgan/ECFP4 fingerprints, Mordred, COSMO σ-moments, Chemprop (D-MPNN), SchNet, MACE.',
    formulaNote:
      'M_t is the message function and U_t the node update function, aggregating local-to-global molecular graph structure over t layers.',
  },
  svm: {
    shortDef:
      'Maximum-margin classifier/regressor driven by boundary support vectors, using the kernel trick to construct smooth nonlinear decision boundaries.',
    detailDef:
      'Support Vector Machines (classification: SVM; regression: SVR) maximize the margin (buffer zone) between the decision boundary and the closest training points (support vectors), achieving strong generalization on small, high-dimensional datasets. Via the "kernel trick," nonlinear patterns like concentric rings are separated cleanly without explicitly computing high-dimensional feature coordinates.',
    mechanism:
      'Formulated as a convex quadratic program, SVM always finds a unique global optimum (unlike non-convex neural networks). Predictions depend only on support vectors—all distant points carry exact weight α_i = 0 (sparse solution). With the versatile RBF (Gaussian) kernel, penalty C and kernel width γ govern boundary smoothness.',
    practicalTips:
      '(1) Because SVM/SVR relies on Euclidean distances, failing to standardize features (zero mean, unit variance) lets large-scale columns dominate and ruins accuracy. (2) Excessively large γ creates isolated overfitting islands around training points; excessive C over-fits outliers. (3) Above tens of thousands of samples, O(N²–N³) training slows down—switch to GBDT or MLP.',
    examples:
      'QSAR active/inactive classification in drug discovery, IR/Raman/XPS spectral material sorting, and small-data nonlinear SVR (N = 50–1,000). Explore support vectors and concentric-ring separation in ML Lab ①.',
    formulaNote:
      'SV is the set of support vectors; soft-margin penalty C and RBF locality γ are tuned via cross-validation.',
  },
  'ensemble-ml': {
    shortDef:
      'Strategic combination of multiple weak learners (typically decision trees) achieving far higher accuracy and stability than any single model.',
    detailDef:
      'While single decision trees are easy to interpret, tiny data perturbations alter splits drastically, causing high variance and overfitting. Ensemble learning combines diverse models into a "wisdom of the crowd" via two primary families: Bagging (growing many independent trees in parallel and averaging, e.g., Random Forest) and Boosting (growing shallow trees sequentially to correct prior residuals, e.g., GBDT: LightGBM / XGBoost).',
    mechanism:
      'Random Forests (Breiman, 2001) train hundreds of deep trees on bootstrapped data subsamples and random feature subsets, decorrelating trees to slash variance roughly by 1/M. Gradient Boosted Decision Trees (GBDT) iteratively fit shallow trees to the negative loss gradient (residuals), aggressively reducing bias for top tabular accuracy.',
    practicalTips:
      '(1) Random Forest is a safe, low-tuning, overfitting-resistant baseline. (2) LightGBM / XGBoost typically deliver peak accuracy on tabular MI datasets. (3) Crucial limitation: tree ensembles cannot extrapolate trends beyond the training range (they flatten to constant leaf values)—pair with Ridge, GPR, or physics-informed models when extrapolating to new temperature or composition regimes.',
    examples:
      'Random Forest (scikit-learn), ExtraTrees, LightGBM, XGBoost, CatBoost, and heterogeneous stacking (GBDT + GPR + Ridge). Compare single Tree vs. RF vs. GBDT boundaries in ML Lab ①.',
    formulaNote:
      'RF averages independent trees T_m in parallel (variance reduction); GBDT sums sequential residual trees h_m scaled by learning rate η (bias reduction).',
  },
  gbdt: {
    shortDef:
      'Top-performing tabular ML family that sequentially fits shallow decision trees to previous loss gradients (residuals) with built-in regularization.',
    detailDef:
      'Gradient Boosted Decision Trees (GBDT) perform gradient descent directly in function space using decision trees. Modern engines—XGBoost (Chen & Guestrin, 2016), LightGBM, and CatBoost—handle missing values natively, need no feature scaling, capture nonlinear feature interactions automatically, and train rapidly, frequently outperforming deep learning on tabular Materials Informatics data (formulations, process conditions, molecular descriptors).',
    mechanism:
      'When adding tree h_m, XGBoost and LightGBM apply a 2nd-order Taylor expansion using loss gradients g_i and Hessians h_i, selecting splits that maximize gain while penalizing leaf count T and leaf-weight L2 norm λ‖w‖². LightGBM further accelerates training via histogram binning and leaf-wise tree growth.',
    practicalTips:
      'Default GBDT settings easily overfit small datasets (N < 200). Best practices: (1) cap max_depth (3–5) and num_leaves (7–31); (2) use a low learning rate η (0.01–0.05) with CV early stopping; (3) tune min_child_samples, colsample_bytree, and L2 reg_lambda; and (4) inspect feature attributions with TreeSHAP.',
    examples:
      'Alloy strength and corrosion prediction, polymer T_g and dielectric prediction, reaction yield/selectivity analysis, and COSMO σ-moment solubility models. Try it on your own CSV in ML Lab ④.',
    formulaNote:
      'g_i, h_i are 1st/2nd loss derivatives, T is leaf count, w_j are leaf weights, and γ, λ regularize tree complexity.',
  },
  'neural-network': {
    shortDef:
      'Flexible deep function approximator stacking affine layers and nonlinear activations, trained via the chain rule (Backpropagation) across thousands to billions of weights.',
    detailDef:
      'Neural networks hierarchically extract rich representations from raw inputs and can approximate any continuous function (universal approximation theorem). Expanding from tabular Multi-Layer Perceptrons (MLPs) to Convolutional NNs (CNNs) for images/fields, GNNs for molecules/crystals, and Transformers for sequences, they underpin MLIPs, PINNs, FNOs, and generative materials design.',
    mechanism:
      'Each layer applies an affine transform z = Wh + b followed by a nonlinear activation σ(z) (ReLU, SiLU/Swish, GELU, tanh)—without nonlinearity, any stack of layers collapses to one linear map. After computing loss L in the forward pass, Backpropagation applies the calculus chain rule backward from output to input to compute all gradients ∂L/∂W in one sweep for Adam/AdamW updates.',
    practicalTips:
      '(1) Always standardize inputs to zero mean and unit variance. (2) For MLIPs (forces via −∇E) and PINNs (2nd-order PDE derivatives), avoid piecewise-linear ReLU (zero 2nd derivative) and use smooth SiLU/Swish, tanh, or GELU. (3) On small tabular datasets (N < 500), prefer GBDT or GPR over MLPs; deploy deep learning for images, spectra, graphs, large datasets, or differentiable physics.',
    examples:
      '1D CNNs for XRD/NMR/IR spectra, 2D CNNs for SEM/TEM micrographs, equivariant GNNs (MACE/NequIP), PINNs, and FNO. Observe live 2-layer MLP backprop training in ML Lab ①.',
    formulaNote:
      'σ is a nonlinear activation and η is learning rate; the chain rule computes millions of weight gradients in one backward pass.',
  },
  shap: {
    shortDef:
      'Explainable AI framework grounded in cooperative game theory\'s Shapley values, decomposing each individual prediction additively into exact feature contributions.',
    detailDef:
      'While GBDTs, Random Forests, and neural networks achieve high accuracy, understanding why a specific candidate material received a high score is crucial for scientific trust. Introduced by Lundberg & Lee (2017), SHAP applies game theory\'s unique fair payoff allocation—Shapley values—to decompose every prediction f(x) exactly into the dataset baseline mean φ₀ plus each feature j\'s signed contribution φ_j(x).',
    mechanism:
      'Feature j\'s SHAP value φ_j(x) averages its marginal change to the prediction across all subsets S of other features. While exact computation is exponential in general, TreeSHAP computes exact Shapley values in polynomial time for tree ensembles (LightGBM, XGBoost, Random Forest).',
    practicalTips:
      'Use both views: (1) Waterfall plots (local explanation for one candidate material) and (2) Beeswarm / Summary plots (global feature impact and sign across the dataset). Remember that SHAP explains the trained model\'s learned correlations—under strong multicollinearity contributions split across correlated features and do not automatically prove physical causality, so always verify with domain knowledge.',
    examples:
      'Decomposing why a novel electrolyte is predicted to have high ionic conductivity, and auditing models for data leakage or spurious correlations. Generate automatic SHAP waterfalls in ML Lab ④.',
    formulaNote:
      'φ₀ is the baseline expected prediction and φ_j(x) is feature j\'s contribution; all contributions sum exactly to f(x) (local accuracy).',
  },
};
