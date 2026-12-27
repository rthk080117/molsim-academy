import { DeepChapter } from '../components/DeepTheorySection';

export const DEEP_THEORY_CONTINUUM_EN: Record<string, DeepChapter> = {
  // =========================================================================
  // 1. femTheory.ts (CFD, Microwave, FEM Core, FEM Surrogate unique chapter)
  // =========================================================================
  'cfd-beg-dimensionless': {
    id: 'cfd-beg-dimensionless',
    title: 'Intuitive Guide to Essential Dimensionless Numbers in CFD (Re, Pr, Pe, Nu)',
    paragraphs: [
      'Fluid flow and heat transfer phenomena exhibit complete physical similarity whenever their dimensionless numbers match, regardless of equipment scale or working fluid. In CFD analysis of chemical reactors and microwave flow heaters, estimating the following four dimensionless numbers first immediately reveals whether the flow turns turbulent and whether heat is carried downstream by convection or conducted to the walls.',
    ],
    table: {
      headers: ['Dimensionless Number', 'Definition (Physical Ratio)', 'When Small', 'When Large (Practical Interpretation)'],
      rows: [
        ['Reynolds Number Re', 'Inertial force / Viscous force = ρUL/μ', 'Laminar flow (smooth parabolic profile, slow mixing)', 'Turbulent flow (intense vortex mixing; heat transfer and ΔP surge)'],
        ['Prandtl Number Pr', 'Momentum diffusivity / Thermal diffusivity = μC_p/k', 'Liquid metals (heat spreads almost instantaneously)', 'Water (Pr ≈ 7), oils/glycerol (Pr > 100: very thin thermal boundary layer)'],
        ['Péclet Number Pe', 'Advective transport / Diffusive transport = UL/α = Re·Pr', 'Thermal conduction (diffusion) dominates', 'Advection (transport by bulk flow) dominates; hot spots are swept downstream'],
        ['Nusselt Number Nu', 'Convective heat transfer / Conductive heat transfer = hL/k', 'Pure conduction limit (laminar pipe flow Nu ≈ 3.66–7.54)', 'Turbulence and thin boundary layers yield dramatically higher wall cooling efficiency'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Scaling Intuition for Channel Size and Pressure Drop ΔP',
      text: 'When seeking rapid cooling in a microreactor (1 mm width), halving the channel height quadruples the pressure drop ΔP at the same flow velocity (and increases it 8–16× at constant volumetric flow rate!). Quantitatively designing this trade-off between heat transfer/uniformity and pumping load is the core strength of CFD.',
    },
  },

  'cfd-int-bc-yplus': {
    id: 'cfd-int-bc-yplus',
    title: 'Selecting CFD Boundary Conditions and Wall Boundary Layers (y⁺ and Law of the Wall)',
    paragraphs: [
      'Half of the success of a CFD simulation depends on setting physically valid boundary conditions and achieving adequate mesh resolution near solid walls. At a wall, the no-slip condition (u = 0) creates a steep velocity gradient (velocity boundary layer), where the wall shear stress τ_w governs both pressure drop and wall heat transfer coefficient.',
    ],
    formulas: [
      {
        label: 'Wall Shear Stress, Friction Velocity u_τ, and Dimensionless Wall Distance y⁺',
        tex: '\\tau_w = \\mu \\left.\\frac{\\partial u}{\\partial y}\\right|_{y=0}, \\qquad u_\\tau = \\sqrt{\\frac{\\tau_w}{\\rho}}, \\qquad y^+ = \\frac{\\rho u_\\tau y}{\\mu}',
        legend: [
          { symbol: 'y^+ < 5', meaning: 'Viscous sublayer (u⁺ = y⁺). When resolving the boundary layer directly with low-Re models such as k-ω SST, keep the first mesh layer at y⁺ < 1' },
          { symbol: '30 < y^+ < 300', meaning: 'Log-law region (u⁺ = (1/κ) ln y⁺ + B). Target range for first-layer placement when using wall functions in high-Re k-ε models' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Inlet Boundary Condition (Dirichlet)',
        text: 'Specify a uniform velocity or fully developed parabolic velocity profile, together with turbulence intensity I and turbulent length scale. Because an entrance length is required immediately after the inlet, extend an adequate upstream developing channel before the region of interest.',
      },
      {
        lead: 'Outlet Boundary Condition (Pressure Reference)',
        text: 'Zero gauge pressure (p = 0) with zero normal velocity gradient (∂u/∂n = 0) is standard. Because recirculating eddies crossing the outlet easily trigger divergence, extend the domain sufficiently far downstream of obstacles or expansions.',
      },
      {
        lead: 'Mesh Independence Verification (GCI)',
        text: 'Compare key quantities such as pressure drop ΔP and peak temperature across coarse, medium, and fine meshes; results are trustworthy only once the Grid Convergence Index (GCI) converges below 1–2%.',
      },
    ],
  },

  'cfd-adv-fem-stab-turb': {
    id: 'cfd-adv-fem-stab-turb',
    title: 'LBB (inf-sup) Condition, SUPG/PSPG Stabilization in FEM-CFD, and Turbulence Hierarchy (RANS / LES / DNS)',
    paragraphs: [
      'Discretizing the incompressible Navier–Stokes equations with standard Galerkin FEM introduces two fundamental numerical pathologies: (1) at high Péclet or Reynolds numbers (advection-dominated regimes), solutions suffer severe sawtooth numerical oscillations; and (2) using equal-order elements for velocity and pressure (e.g., P1/P1) causes checkerboard pressure instabilities due to violation of the Ladyzhenskaya–Babuška–Brezzi (LBB / inf-sup) condition.',
      'Modern FEM-CFD solvers such as COMSOL and FEniCSx achieve stable, high-accuracy solutions either via Taylor–Hood mixed elements (quadratic velocity P2, linear pressure P1) or residual-based SUPG (Streamline Upwind Petrov–Galerkin, adding consistent artificial diffusion along streamlines) combined with PSPG (Pressure-Stabilizing Petrov–Galerkin) stabilization.',
    ],
    formulas: [
      {
        label: 'Reynolds Stress in RANS Equations and Boussinesq Eddy-Viscosity Hypothesis (k-ω SST / k-ε)',
        tex: '-\\rho\\overline{u_i\' u_j\'} = \\mu_t\\left(\\frac{\\partial \\bar{u}_i}{\\partial x_j} + \\frac{\\partial \\bar{u}_j}{\\partial x_i}\\right) - \\frac{2}{3}\\rho k \\delta_{ij}, \\qquad N_{\\mathrm{DNS}} \\sim \\mathrm{Re}^{9/4}',
        legend: [
          { symbol: '\\mu_t', meaning: 'Turbulent eddy viscosity (μ_t = ρ C_μ k²/ε in k-ε). Reaches tens to thousands of times the molecular viscosity μ, dramatically enhancing mixing and heat transport' },
          { symbol: 'N_{\\mathrm{DNS}}', meaning: 'Number of grid points required for DNS to resolve all eddies directly (including time-stepping, total cost scales as ~Re³)' },
        ],
      },
    ],
  },

  'mw-beg-debye-temp': {
    id: 'mw-beg-debye-temp',
    title: 'Why Does Water Heat Rapidly at 2.45 GHz While Ice and Hexane Barely Warm?',
    paragraphs: [
      'At microwave frequencies (2.45 GHz), the electric field reverses direction 2.45 billion times per second. Liquid water molecules possess strong electric dipoles that attempt to rotate in alignment with the oscillating field, but viscous drag from hydrogen bonding introduces a slight phase lag; this rotational friction dissipates electromagnetic energy directly into heat (dielectric relaxation heating).',
      'In ice, however, water molecules are locked rigidly within the crystal lattice and cannot rotate freely, reducing the dielectric loss ε\'\' by more than 1,000-fold compared to liquid water (which explains uneven thawing of frozen food in a microwave oven). Nonpolar substances such as n-hexane and PTFE (Teflon) lack permanent electric dipoles altogether, so microwaves pass through them almost transparently.',
    ],
    table: {
      headers: ['Material (2.45 GHz, 25 °C)', 'Permittivity ε\'', 'Dielectric Loss ε\'\'', 'tan δ', 'Typical Penetration Depth D_p'],
      rows: [
        ['Pure water (25 °C)', '~78', '~9.5–12', '0.12–0.15', '~1.4–1.8 cm (at 80 °C, ε\'\' drops and D_p expands to ~4 cm)'],
        ['Ethanol', '~6–9', '~5–7', '0.7–0.9', '~0.8–1.2 cm (extremely high tan δ enables rapid heating)'],
        ['Aqueous NaCl (0.5–1 M)', '~70', 'Effective 25–60+', '0.4–0.9+', '~0.2–0.5 cm (ionic conductivity σ causes surface-confined heating)'],
        ['Ice (−10 °C)', '~3.2', '~0.003', '0.0009', '>10 m (nearly transparent, heats very poorly)'],
        ['n-Hexane / Quartz Glass / PTFE', '~1.9–3.8', '< 0.002', '< 0.0005', 'Meters to tens of meters (ideal vessel materials for microwave reactors)'],
      ],
    },
    callout: {
      tone: 'rose',
      title: 'Mechanism of Thermal Runaway',
      text: 'In pure water, rising temperature lowers viscosity so dipoles rotate more easily, decreasing ε\'\' and tending toward self-stabilization. By contrast, in ceramics (zirconia, SiC), ionic liquids, and certain polymers, ionic conductivity σ rises exponentially with temperature; slightly hotter regions absorb microwaves even more intensely, triggering runaway local melting ("thermal runaway").',
    },
  },

  'mw-int-debye-s-param': {
    id: 'mw-int-debye-s-param',
    title: 'Debye Dielectric Relaxation Model, Multiport S-Parameters, and Impedance Matching',
    paragraphs: [
      'The frequency dependence of the complex permittivity ε*(ω) of polar liquids is captured elegantly by the Debye model using the dipole relaxation time τ (characteristic reorientation time). The dielectric loss ε\'\'(ω) peaks at ωτ = 1 (relaxation frequency f_rel = 1/(2πτ)). Although pure water at 25 °C has a relaxation frequency around 19 GHz, 2.45 GHz provides an optimal practical balance between efficient volumetric heating and a penetration depth of several centimeters.',
    ],
    formulas: [
      {
        label: 'Debye Dielectric Relaxation Model and Effective Complex Permittivity Including Ionic Conductivity',
        tex: '\\varepsilon^*(\\omega) = \\varepsilon_\\infty + \\frac{\\varepsilon_s - \\varepsilon_\\infty}{1 + j\\omega\\tau} - j\\frac{\\sigma}{\\omega\\varepsilon_0}, \\qquad \\varepsilon\'\'_{\\mathrm{eff}}(\\omega) = \\frac{(\\varepsilon_s - \\varepsilon_\\infty)\\omega\\tau}{1 + (\\omega\\tau)^2} + \\frac{\\sigma}{\\omega\\varepsilon_0}',
        legend: [
          { symbol: '\\varepsilon_s, \\varepsilon_\\infty', meaning: 'Static (low-frequency) and high-frequency (optical) relative permittivities (computable from first principles via the MD dipole autocorrelation function)' },
          { symbol: '\\tau', meaning: 'Dipole reorientation relaxation time (decreases as viscosity drops at higher temperatures)' },
        ],
      },
      {
        label: 'In-Medium Wavelength Shortening and Return Loss (in dB)',
        tex: '\\lambda_m \\approx \\frac{\\lambda_0}{\\sqrt{\\varepsilon\'}}, \\qquad \\mathrm{RL}\\,[\\mathrm{dB}] = -20\\log_{10}|S_{11}|',
        legend: [
          { symbol: '\\lambda_m', meaning: 'Compared with the free-space wavelength λ₀ = 12.24 cm at 2.45 GHz, the wavelength in water (ε\' ≈ 78) shrinks nearly 9-fold to λ_m ≈ 1.38 cm, causing standing-wave hot spots even inside narrow reactor tubes' },
        ],
      },
    ],
  },

  'mw-adv-nedelec-pml': {
    id: 'mw-adv-nedelec-pml',
    title: 'Edge Elements (Nédélec Elements), PML Absorbing Boundaries, and Higher-Order Waveguide Modes in Electromagnetic FEM',
    paragraphs: [
      'Solving the vector Helmholtz equation ∇×(μ_r⁻¹ ∇×E) − k₀² ε_r* E = 0 with standard nodal Lagrange finite elements produces numerous non-physical eigenvalues (spurious modes) that violate ∇·E = 0 and corrupt the solution. This issue was resolved mathematically by H(curl)-conforming elements (Nédélec edge elements), which enforce continuity only of tangential field components across element edges.',
      'Furthermore, to truncate open-space electromagnetic radiation cleanly within a finite computational domain without artificial reflections, an artificial anisotropic attenuating medium with complex coordinate stretching—the Perfectly Matched Layer (PML)—is placed around the outer boundary.',
    ],
    formulas: [
      {
        label: 'Weak Form of the Vector Helmholtz Equation (Nédélec Edge Elements) and Rectangular Waveguide TE_mn Cutoff Frequency',
        tex: '\\int_\\Omega \\left[ \\mu_r^{-1}(\\nabla\\times\\mathbf{E})\\cdot(\\nabla\\times\\mathbf{W}) - k_0^2 \\varepsilon_r^* \\mathbf{E}\\cdot\\mathbf{W} \\right] d\\Omega = -j\\omega\\mu_0 \\int_{\\partial\\Omega_{\\mathrm{port}}} (\\mathbf{n}\\times\\mathbf{H})\\cdot\\mathbf{W}\\,d\\Gamma',
      },
      {
        tex: 'f_{c,mn} = \\frac{c}{2\\sqrt{\\mu_r \\varepsilon_r}} \\sqrt{\\left(\\frac{m}{a}\\right)^2 + \\left(\\frac{n}{b}\\right)^2}, \\qquad \\beta = \\sqrt{k^2 - k_c^2}',
        legend: [
          { symbol: 'a > b', meaning: 'Cross-sectional width and height of a rectangular waveguide. Standard design operates in the single-mode band between the fundamental TE₁₀ (m=1, n=0) and second TE₂₀ (m=2, n=0) modes' },
        ],
      },
    ],
  },

  'fem-core-beg-turner-hughes': {
    id: 'fem-core-beg-turner-hughes',
    title: 'Birth of the Finite Element Method (Turner et al., 1956) and CAD-Integrated Revolution (Hughes et al., 2005)',
    paragraphs: [
      'The engineering origin of modern FEM, Turner, Clough, Martin, & Topp (1956), analyzed deflection and vibration of thin swept aircraft wings by establishing the Direct Stiffness Method: partitioning a complex structure into simple basic elements (triangles, rectangles, beams) and assembling each element\'s stiffness matrix [K] at shared nodes to solve the global deformation. By discretizing the wing box into elements, they captured the ~25% additional deflection caused by shear lag and web deformation—missed by elementary beam theory—within ~2% of the best analytical reference.',
      'Half a century later, however, industrial CAE (automotive, aerospace, shipbuilding) faced a severe bottleneck: converting and repairing smooth CAD surfaces into polygonal/tetrahedral meshes consumed ~80% of total analysis time (roughly 4 months per vehicle). Isogeometric Analysis (IGA), introduced by Hughes, Cottrell, & Bazilevs (2005), uses the smooth NURBS basis functions native to CAD directly as the FEM basis functions, preserving exact geometry from the coarsest discretization and eliminating repeated trips back to CAD during mesh refinement.',
    ],
    callout: {
      tone: 'emerald',
      title: 'Why Polygonal Mesh Approximations Are Dangerous for Thin Shells and CFD (Hughes et al., 2005 Figs. 1–2)',
      text: 'Thin-walled structures such as cylindrical shells are acutely sensitive to tiny geometric imperfections; polyhedral mesh deviations of just 1–50% of shell thickness can severely distort buckling loads. Likewise, in compressible CFD, approximating curved airfoils with piecewise-linear facets generates non-physical spurious entropy layers that vanish completely under smooth exact geometric mappings.',
    },
  },

  'fem-core-beg-comsol-multiphysics': {
    id: 'fem-core-beg-comsol-multiphysics',
    title: 'Design Philosophy of COMSOL Multiphysics (Li et al., 2009; Dickinson et al., 2014) and Physical vs. Numerical Coupling (Keyes et al., 2013)',
    paragraphs: [
      'COMSOL Multiphysics (formerly FEMLAB before 2005), a flagship general-purpose multiphysics FEM platform, originated from a graduate student project under numerical analysis pioneer Prof. Germund Dahlquist at KTH Royal Institute of Technology (Li et al., 2009). Unlike legacy single-purpose simulators that hid governing equations inside black boxes, COMSOL\'s core innovation lets users freely couple predefined physics interfaces (fluid flow, heat transfer, electromagnetics, electrochemistry) with custom general-form or weak-form PDE interfaces on the same foundation. Because the equations remain transparent, it is invaluable both for engineering design and physics education.',
      'As a guiding principle for multiphysics simulation, Keyes et al. (2013) emphasize "Coupled until proven decoupled." In practice, it is essential to distinguish between physical coupling strength (Strong vs. Weak) and numerical coupling tightness (Tight vs. Loose), which are frequently conflated.',
    ],
    table: {
      headers: ['Classification Axis (Keyes et al., 2013 Sec. 2)', 'Strong / Tight', 'Weak / Loose', 'Key Practical Insight'],
      rows: [
        ['Physical Coupling (Strong vs. Weak)', 'Off-diagonal coupling terms (e.g., T → ε*(T), fluid pressure ↔ elastic wall deformation) drive strong bidirectional feedback', 'One-way influence (e.g., isothermal flow → dilute species transport) or small coupling amplitude', 'An intrinsic property of the physical system; cannot be eliminated by changing the solver'],
        ['Numerical Coupling (Tight vs. Loose)', 'Fully coupled (Monolithic / Newton / JFNK) or iterated to residual convergence within each time step', 'Operator splitting or single-pass sequential (Block Gauss–Seidel) execution of single-physics solvers', 'Applying loose numerical coupling to strongly coupled physics can cause unconditional instability (e.g., added-mass instability)'],
      ],
    },
    callout: {
      tone: 'amber',
      title: 'The "Black-Box Trap" in GUI-Based FEM Tools (Dickinson et al., 2014)',
      text: 'While intuitive GUIs allow anyone to generate visually striking color contours, neglecting mesh convergence studies or physical assumptions (electroneutrality, laminar vs. turbulent regime, boundary condition validity) easily produces "pretty but physically wrong" solutions. Dickinson et al. (2014) stress that responsibility for verifying physical validity always rests with the analyst.',
    },
  },

  'fem-core-int-direct-stiffness-iga': {
    id: 'fem-core-int-direct-stiffness-iga',
    title: 'Six Steps of the Direct Stiffness Method (Turner et al., 1956) and FEA vs. IGA (Hughes et al., 2005 Table 1)',
    paragraphs: [
      'The Direct Stiffness Method workflow formulated by Turner et al. (1956, Sec. VII) remains the internal architecture of modern solvers like COMSOL and ANSYS: (1) idealize the complex structure into basic elements joined at nodes; (2) derive each element stiffness matrix [K]_e (e.g., the constant-strain triangle CST constructs a 6×6 matrix [K] = [T][S] from 2n − 3 = 3 strain states, Eqs. 17–22); (3) assemble into the global stiffness matrix [K] (3n×3n), which is singular (det K = 0) prior to constraints due to rigid-body modes; (4) eliminate rows and columns corresponding to zero-displacement supports to obtain the nonsingular reduced matrix [A] (Eqs. 7c–9b); (5) solve {F} = [K]{δ} for nodal displacements and support reactions; and (6) recover element stresses and internal forces.',
      'The same landmark paper also introduced static condensation (Schur complement [K]_rect = [A] − [B][C]⁻¹[B]ᵀ, Eq. 26) to algebraically eliminate the load-free interior centroid node 5 (F_{x5} = F_{y5} = 0) when subdividing a quadrilateral into four triangles, as well as modal reduction [K*] = [P]ᵀ[K][P] (Eq. 37) for structural eigenvalue analysis.',
    ],
    formulas: [
      {
        label: 'Turner et al. (1956) Direct Stiffness Equation, Triangular Element, and Static Condensation (Schur Complement, Eqs. 3, 21, 26)',
        tex: '\\{\\mathbf{F}\\} = [\\mathbf{K}]\\{\\boldsymbol{\\delta}\\}, \\qquad [\\mathbf{K}]_{\\mathrm{tri}} = [\\mathbf{T}][\\mathbf{S}], \\qquad [\\mathbf{K}]_{\\mathrm{rect}} = [\\mathbf{A}] - [\\mathbf{B}][\\mathbf{C}]^{-1}[\\mathbf{B}]^\\top',
        legend: [
          { symbol: '[\\mathbf{K}]_{\\mathrm{rect}}', meaning: 'Static condensation formula eliminating the interior centroid node 5 under zero external load, reducing the 10×10 element matrix exactly to 8×8' },
        ],
      },
      {
        label: 'Hughes et al. (2005) NURBS Rational B-Spline Basis Functions (Eqs. 11–12)',
        tex: 'R_i^p(\\xi) = \\frac{N_{i,p}(\\xi)\\,w_i}{\\sum_{\\hat{i}=1}^{n} N_{\\hat{i},p}(\\xi)\\,w_{\\hat{i}}}, \\qquad \\mathbf{C}(\\xi) = \\sum_{i=1}^{n} R_i^p(\\xi)\\,\\mathbf{B}_i',
        legend: [
          { symbol: 'N_{i,p}(\\xi), w_i', meaning: 'Degree-p B-spline basis (non-negative, partition of unity) and projective weights w_i; rational weighting represents circles, ellipses, tori, and conic sections exactly' },
        ],
      },
    ],
    table: {
      headers: ['Comparison Criterion (Hughes et al., 2005 Table 1)', 'Conventional Finite Element Analysis (FEA)', 'Isogeometric Analysis (IGA / NURBS)'],
      rows: [
        ['Discretization Points & Variables', 'Nodal points and nodal variables', 'Control points and control variables'],
        ['Domain Partition & Interpolation', 'Element mesh (basis strictly interpolates nodal values)', 'Knot spans (basis generally does not interpolate control points)'],
        ['Geometric Representation', 'Piecewise polynomial approximation (requires CAD re-query upon refinement)', 'Exact CAD geometry preserved permanently from the coarsest mesh (e.g., 2 elements)'],
        ['Response to Discontinuous Data', 'Gibbs oscillations grow with higher-order Lagrange polynomials (Fig. 15a)', 'Variation-diminishing property ensures monotone, oscillation-free behavior (Fig. 15b)'],
        ['Mass Matrix Sign & Shared Properties', 'Higher-order elements produce negative entries (shared: compact support, partition of unity, patch test)', 'Non-negative basis at all orders (N_{i,p} ≥ 0) → every mass matrix entry is non-negative'],
      ],
    },
  },

  'fem-core-int-comsol-electrochem-pde': {
    id: 'fem-core-int-comsol-electrochem-pde',
    title: 'COMSOL Physics Interface Hierarchy, Singularity Meshing (Dickinson et al., 2014), and General PDE Coupling (Li et al., 2009)',
    paragraphs: [
      'Using electrochemistry as an exemplar, Dickinson, Ekström, & Fontes (2014) systematized COMSOL\'s hierarchical physics interface design. Model fidelity can be stepped up progressively as needed: from Primary Current Distribution (pure Ohm\'s law), to Secondary Current Distribution incorporating Butler–Volmer electrode kinetics, Electroanalysis (diffusion–convection with excess supporting electrolyte), Tertiary Current Distribution coupling ion migration and electroneutrality (Nernst–Planck), up to concentrated-solution Maxwell–Stefan transport.',
      'Furthermore, as Li et al. (2009) demonstrated for groundwater flow (Darcy, Brinkman, and Richards equations coupled with solute and heat transport), COMSOL expresses arbitrary time-dependent nonlinear PDEs in a unified Coefficient-Form PDE (Eq. 1). For instance, the nonlinear 2D unconfined-aquifer Boussinesq equation is implemented simply by setting the diffusion coefficient to c = k·u, and switching c = T immediately recovers the linear confined-aquifer model. On the circular island benchmark, it matched the analytical solution to an RMS error of 1.7×10⁻⁷ m, while supporting strongly coupled buoyancy-driven density/solute flow (Elder problem) and bidirectional LiveLink CAD integration (SolidWorks / Parasolid) in one environment.',
    ],
    formulas: [
      {
        label: 'COMSOL Coefficient-Form General PDE (Li et al., 2009 Eq. 1) and Electrochemical Nernst–Planck Transport (Dickinson et al., 2014 Eqs. 1, 7)',
        tex: 'e_a \\frac{\\partial^2 u}{\\partial t^2} + d_a \\frac{\\partial u}{\\partial t} + \\nabla\\cdot(-c\\nabla u - \\alpha u + \\gamma) + a u + \\boldsymbol{\\beta}\\cdot\\nabla u = f',
        legend: [
          { symbol: 'c, d_a, \\boldsymbol{\\beta}, f', meaning: 'Diffusion coefficient (may be nonlinear, e.g., c = k·u), damping coefficient, advection velocity, and source term; dependent variables from other physics can be entered directly for arbitrary coupling' },
        ],
      },
      {
        tex: '\\mathbf{N}_i = -D_i\\nabla c_i - z_i u_{m,i} F c_i \\nabla\\varphi_l + c_i \\mathbf{u}, \\qquad \\frac{\\partial c_i}{\\partial t} = D_i\\nabla^2 c_i - \\mathbf{u}\\cdot\\nabla c_i \\;(\\text{支持電解質過剰})',
      },
    ],
    table: {
      headers: ['COMSOL Microdisk Electrode Benchmark (Dickinson et al., 2014 Sec. 4)', 'DOF Scale & Meshing Strategy', 'Error vs. Analytical Solution', 'Runtime & Memory'],
      rows: [
        ['2D Axisymmetric (flux singularity at electrode edge)', 'Edge element size r_e/100, growth rate 1.1, exterior Infinite Elements', '0.7%', 'Seconds (low memory)'],
        ['3D Quarter-Symmetry (standard refinement)', '~4×10⁵ DOFs with local edge refinement', '0.8%', '~11 s / < 2 GB RAM'],
        ['3D Quarter-Symmetry (high-density mesh)', '~3×10⁶ DOFs', '0.5%', '~1 min / ~4 GB RAM'],
        ['Adaptive Mesh Refinement (AMR)', '20 iterations of error-estimator-driven automatic remeshing', '< 0.1%', 'Highest accuracy by concentrating resolution solely near the singularity'],
      ],
    },
  },

  'fem-core-adv-krefinement-boxbeam': {
    id: 'fem-core-adv-krefinement-boxbeam',
    title: 'Non-Commutative k-Refinement in IGA (Hughes et al., 2005 Sec. 2.6) and High-Order Structural/Fluid Benchmarks',
    paragraphs: [
      'Conventional FEM offers only two refinement modes: h-refinement (shrinking element size) and p-refinement (raising polynomial degree). Exploiting the non-commutativity of knot insertion (h) and order elevation (p) in B-splines, Hughes et al. (2005, Sec. 2.6, Fig. 10) created a third refinement paradigm—k-refinement—which elevates polynomial order r times first and inserts knots afterward.',
      'Whereas classical p-refinement (retaining C^{p-1} or C^0 inter-element continuity) inflates the basis count of n − p elements to (r+1)n − rp functions after r elevations, k-refinement achieves higher inter-element continuity C^{p+r-1} using only n + r basis functions—a dramatic DOF reduction of ((r+1)n − rp)^d vs. (n + r)^d in d dimensions. On plate-with-circular-hole stress concentration (σ_xx = 30) and pressurized cylinder tests, IGA attained optimal convergence rates of 2, 3, and 4 for p = 2, 3, 4 (Figs. 22, 27). Even more strikingly, on an advection-dominated SUPG fluid benchmark (Pe = 10⁶, skew inflow θ ≈ 63.4°, Fig. 73), a 45% outlet boundary-layer overshoot at p = 1 converged to a monotone solution under high-order k-refinement, overturning conventional numerical analysis wisdom.',
    ],
    table: {
      headers: ['Turner et al. (1956) Box-Beam Tip Deflection Benchmark (Sec. XI)', 'Tip Deflection w₁', 'Physical & Numerical Significance'],
      rows: [
        ['Elementary Beam Theory (neglecting shear & shear lag)', '6,900 / E', 'Ignores cover-plate shear lag in wide thin-walled wings, underestimating deflection by ~25%'],
        ['Reissner Shear-Lag Theory + Spar Web Shear Deformation (best analytical)', '8,740 / E', 'Reference solution capturing the ~25% added deflection from shear lag and web shear'],
        ['Direct Stiffness FEM (Fig. 15 coarse → Fig. 16a → 16b → 16c)', '11,041.6 → 8,558.0 → 8,591.2 → 8,548.4 / E', 'Converges within 0.5% upon nodal refinement and matches best analytical theory within ~2%'],
      ],
    },
  },

  'fem-core-adv-multiphysics-perils': {
    id: 'fem-core-adv-multiphysics-perils',
    title: 'Five Numerical Perils of Operator Splitting (M³OD), Atomistic–Continuum Coupling, and Exascale Arithmetic Intensity (Keyes et al., 2013)',
    paragraphs: [
      'In their comprehensive 80-page multiphysics review, Keyes et al. (2013) document concrete numerical pitfalls that arise when legacy single-physics solvers are naively glued together via loose coupling and operator splitting (M³OD: Multiphysics, Multiscale, Multidomain, Multirate). They also systematize coupling between discrete atomistic scales (DFT/MD) and continuum FEM—contrasting Hierarchical (RVE homogenization) vs. Concurrent (overlapping domain / quasicontinuum) approaches—along with "ghost forces" caused by energy-functional mismatch at interfaces and the 10⁻¹⁵ s atomic-vibration timestep barrier.',
      'Crucially for modern massively parallel GPU and exascale computing (Sec. 5.1), Keyes et al. emphasize that computational cost is dominated not by floating-point operations (flops), but by memory bandwidth, data movement, and power consumption. Operator splitting repeatedly reads and writes fields per physics component, degrading arithmetic intensity (flops/byte) and saturating memory bandwidth, whereas tightly coupled implicit solvers (Monolithic / JFNK) operate on all coupled variables simultaneously—improving both numerical stability and hardware efficiency.',
    ],
    table: {
      headers: ['Numerical Peril of Operator Splitting / Loose Coupling (Keyes et al., 2013 Secs. 2.1.1 & 3.4)', 'Observed Phenomenon & Quantitative Evidence', 'Fundamental Remedy'],
      rows: [
        ['Added-Mass Instability in Incompressible FSI', 'When structural mass is lighter than fluid added mass, loose coupling and Gauss–Seidel iteration are unconditionally unstable—worsening as Δt shrinks', 'Switch to tightly coupled simultaneous implicit (Monolithic / Newton) solves'],
        ['Multirate Splitting Failure in Reaction–Diffusion (Brusselator)', 'Using distinct time steps for slow and fast species causes non-physical divergence beyond a critical Δt (Fig. 20)', 'Adopt IMEX (implicit stiff / explicit non-stiff) or fully coupled implicit integration'],
        ['Advection–Diffusion Operator-Splitting Boundary Error', 'Inconsistent boundary conditions induce O(Δt / Δx²) local truncation error, causing accuracy to degrade on finer meshes (Sec. 3.4.2)', 'Use second-order Strang splitting with consistent boundary conditions, or monolithic discretization'],
        ['Loss of Spatial Convergence Order in Coupled Heat Transfer (Fig. 21)', 'Alternating first-order heat flux exchanges across interfaces degrades global spatial convergence even when subdomain FEM is high-order', 'Enforce interface continuity via Lagrange multipliers, Mortar methods, or monolithic coupling'],
        ['Adaptive Mesh Trap in One-Way Coupling (Fig. 23)', 'Refining downstream Component 2 while leaving upstream Component 1 coarse lowers estimated error to 0.0001 while true error explodes to 0.2244', 'Use coordinated goal-oriented AMR guided by coupled adjoint error estimation'],
      ],
    },
    callout: {
      tone: 'violet',
      title: 'Two Paradigms for Atomistic (MD/DFT) × Continuum (FEM) Coupling (Keyes et al., 2013 Secs. 2.1.4–2.1.5)',
      text: '(1) Hierarchical: Run molecular simulations on a microscopic Representative Volume Element (RVE) to extract constitutive properties (viscosity, elastic moduli, diffusivity) for macroscale FEM (highly effective under spatial scale separation). (2) Concurrent: Resolve critical localities such as crack tips atomistically while embedding them in surrounding FEM, where eliminating non-physical "ghost forces" at the handshake zone and bridging the 10⁻¹⁵ s timestep gap remain the primary challenges.',
    },
  },

  'fem-adv-rom-pinns-fno': {
    id: 'fem-adv-rom-pinns-fno',
    title: 'Mathematical Comparison and Selection Guide for Advanced Surrogates (POD-ROM / PINNs / FNO / MeshGraphNets)',
    table: {
      headers: ['Method', 'Mathematical Mechanism', 'Strengths', 'Limitations & Caveats'],
      rows: [
        ['POD-ROM (Proper Orthogonal Decomposition)', 'Extracts dominant spatial modes φ_k via snapshot-matrix SVD and performs Galerkin projection', 'Preserves physical PDE structure; ultra-fast and highly accurate with modest data', 'Mode count grows rapidly for advection-dominated flows, shocks, and moving boundaries (Kolmogorov n-width barrier)'],
        ['PINNs (Raissi 2019)', 'Mesh-free NN embedding PDE residuals L_PDE directly into the loss via automatic differentiation', 'Unmatched for inverse problems from sparse experimental data and data-free pressure field reconstruction', 'Spectral bias stalls training on high-frequency and multiscale PDEs'],
        ['DeepONet / FNO (Lu 2021; Li 2021)', 'Directly learns function-space operators via Branch/Trunk inner products or Fourier integral kernels', 'Resolution-invariant with zero-shot super-resolution; infers entire 2D/3D fields in milliseconds (440–1,000× speedup)', 'Requires upfront generation of hundreds to thousands of high-fidelity FEM/CFD cases and monitoring of OOD (W₂) degradation'],
        ['MeshGraphNets (Pfaff 2021)', 'Converts unstructured FEM nodes/edges into graphs and evolves dynamics via Encode–Process–Decode message passing', 'Accelerates practical FEM/CFD with complex CAD geometry, dynamic remeshing, and contact (World Edges) by 10–100×', 'Requires training-time noise injection or physical constraints to curb autoregressive rollout error accumulation'],
      ],
    },
  },

  // =========================================================================
  // 2. femMeshSolverTheory.ts (9 chapters)
  // =========================================================================
  'fem-ms-beg-mesh': {
    id: 'fem-ms-beg-mesh',
    title: 'What Is a Mesh? — Designing the Grid That Governs Accuracy and Runtime',
    paragraphs: [
      'In the Finite Element Method (FEM), complex 3D geometries such as chemical reactors and waveguides are partitioned into vast collections of small triangles, tetrahedra, or hexahedra (elements). This network of elements is called a "mesh," analogous to the pixel resolution of a digital photograph.',
      'Finer meshes bring the numerical solution closer to true physics, but in 3D, halving the element size increases element count and computational cost by a factor of 8 (2³). Consequently, effective mesh design avoids uniform refinement everywhere, instead concentrating fine resolution where physical gradients are steep while keeping quiescent regions coarse.',
    ],
    bullets: [
      {
        lead: 'Where to Refine in CFD (Fluid Flow)',
        text: 'Near solid walls, fluid velocity jumps rapidly from zero (velocity boundary layer), requiring multiple thin prism layers ("boundary-layer mesh") aligned with the wall. Wakes behind obstacles and sudden channel expansions also require fine resolution to capture vortices.',
      },
      {
        lead: 'Where to Refine in Microwaves (Electromagnetics)',
        text: 'Electromagnetic waves oscillate spatially, requiring at least 6–10 elements per wavelength to avoid distorting the wave profile. In high-permittivity media such as water (ε\' ≈ 78), the wavelength shrinks roughly 9-fold relative to air (~1.4 cm), demanding far finer meshes inside water than in air.',
      },
      {
        lead: 'Mesh Independence Verification (Mandatory Check)',
        text: 'Results are trustworthy and free of significant discretization error only when further mesh refinement changes target metrics—such as peak temperature or pressure drop ΔP—by less than 1–2%.',
      },
    ],
  },

  'fem-ms-beg-solver': {
    id: 'fem-ms-beg-solver',
    title: 'What Is a Solver? — The Computational Engine Solving Hundreds of Thousands of Simultaneous Equations',
    paragraphs: [
      'Applying physical laws (fluid dynamics, heat transfer, electromagnetics) over every element in a mesh produces a massive system of algebraic equations Ku = f—often with hundreds of thousands of unknowns and equations. The "solver" is the numerical engine that solves this system to compute temperatures, velocities, and electric fields.',
    ],
    table: {
      headers: ['Solver Category', 'Intuitive Mechanism', 'Strengths', 'Weaknesses & Best Use Cases'],
      rows: [
        ['Direct Solvers (MUMPS / PARDISO)', 'Executes ultra-fast sparse Gaussian elimination (LU factorization) in one shot', 'Robust even on stiff/ill-conditioned problems; minimal tuning required', 'RAM consumption escalates rapidly for 3D meshes beyond hundreds of thousands to millions of DOFs'],
        ['Iterative Solvers (GMRES / CG)', 'Starts from an initial guess and iteratively corrects it to reduce residuals', 'Very low memory footprint; scales to millions or tens of millions of 3D elements', 'Slow convergence or divergence if the preconditioner is poorly matched to the physics'],
        ['Nonlinear Solvers (Newton\'s Method)', 'Iteratively updates nonlinear problems (temperature/velocity-dependent properties) via tangent linearization', 'Rapid quadratic convergence near the solution', 'Can diverge from poor initial guesses; ramp power or flow rate gradually via continuation'],
        ['Time-Dependent Solvers (Implicit / Explicit)', 'Marches the solution forward in time (1 s, 2 s, …) after heating or flow starts', 'Captures transient heating, vortex shedding, and startup dynamics', 'Implicit methods allow large stable Δt; explicit methods require tiny Δt but are ultra-fast per step'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Three Golden Rules for Beginners Using COMSOL and Similar FEM Tools',
      text: 'Start with the software\'s default physics-controlled mesh and solver settings: (1) use a direct solver (MUMPS/PARDISO) for 2D and modest 3D models to obtain a reliable baseline; (2) switch to an iterative solver (GMRES + AMG) if memory runs out; and (3) refine the mesh one level further to verify that key outputs do not change.',
    },
  },

  'fem-ms-beg-mesh-diff': {
    id: 'fem-ms-beg-mesh-diff',
    title: 'How Mesh Choices Change Simulation Results — Intuitive Guide to the 4 Major Mesh Errors',
    paragraphs: [
      'Even when solving identical governing equations and boundary conditions, different meshing strategies can shift peak temperature by 20% or introduce non-physical oscillatory velocity profiles. Understanding the following four failure patterns—and exploring them in the Mesh Comparison Lab—prevents costly engineering mistakes.',
    ],
    table: {
      headers: ['Mesh Variation', 'Typical Artifact in Results', 'Root Cause', 'Proper Remedy'],
      rows: [
        ['Overly Coarse Uniform Mesh', 'Shifted microwave peaks; heating power or stress concentrations underestimated by 20–50%', 'Insufficient nodes per wavelength or steep gradient clip smooth peaks into coarse piecewise lines', 'Enforce ≤ λ_m/8 inside water for microwaves and apply local refinement near stress concentrations'],
        ['Uniform Mesh vs. Wall Boundary-Layer Mesh', 'Sawtooth velocity oscillations (wiggles) near CFD walls and severely distorted pressure drop ΔP', 'At high cell Péclet numbers (Pe_h > 1), coarse uniform elements cannot resolve thin boundary layers', 'Concentrate thin boundary-layer prism elements along walls at the same total element budget'],
        ['Linear (P1) vs. Quadratic (P2) Elements', 'At the same element count, P2 elements shrink curvature, wave, and stress-gradient errors by over an order of magnitude', 'P1 approximates fields linearly (piecewise-constant gradients); P2 captures quadratic curvature', 'Default to P2 elements (COMSOL standard); consider P1 only when memory or runtime is strictly limiting'],
        ['High-Quality vs. Skewed Mesh', 'Localized spurious temperature/stress spikes and drastically degraded solver convergence', 'Severely distorted elements degrade element Jacobians and inflate stiffness matrix condition number κ(K)', 'Maintain minimum element quality > 0.1 and average > 0.6; locally remesh narrow corners'],
      ],
    },
  },

  'fem-ms-int-mesh-types': {
    id: 'fem-ms-int-mesh-types',
    title: 'Element Shapes, Quality Metrics (Skewness / Aspect Ratio / Jacobian), and Physics-Specific Resolution Criteria',
    paragraphs: [
      'FEM accuracy depends not only on element count but strongly on element geometric quality. Even a single severely flattened triangle or tangled tetrahedron can inflate the stiffness matrix condition number, stall solver convergence, or produce localized spurious spikes in temperature or pressure.',
    ],
    table: {
      headers: ['Element Type', 'Characteristics & Ease of Generation', 'Accuracy & Memory Efficiency', 'Primary Applications'],
      rows: [
        ['Triangles / Tetrahedra (Unstructured Mesh)', 'Generated fully automatically and rapidly for arbitrary complex 3D CAD', 'Requires 3–5× more elements than hexahedra for comparable accuracy', 'Complex chemical reactors, microwave cavities, arbitrary 3D geometries'],
        ['Quadrilaterals / Hexahedra (Structured / Swept Mesh)', 'Requires geometry partitioning, but aligns naturally with flow or wave propagation', 'Minimal numerical diffusion; extremely high accuracy per DOF', 'Circular pipes, rectangular waveguides, flat channels, layered battery cells (Swept Mesh)'],
        ['Prisms / Wedges (Boundary-Layer Mesh)', 'Stacked in thin layers along walls, transitioning smoothly to interior tetrahedra', 'Resolves steep wall-normal gradients with high efficiency', 'CFD velocity/thermal boundary layers (y⁺ control), electromagnetic skin depth layers'],
      ],
    },
    formulas: [
      {
        label: 'Mandatory Physics-Specific Mesh Resolution Criteria (EM Wavelength, Skin Depth, CFD Boundary Layer)',
        tex: 'h_{\\mathrm{EM}} \\le \\frac{\\lambda_m}{6 \\sim 10} = \\frac{c}{8 f \\sqrt{\\varepsilon\'}}, \\qquad h_{\\mathrm{skin}} \\le \\frac{\\delta}{3}, \\qquad y^+ = \\frac{\\rho u_\\tau y_1}{\\mu}',
        legend: [
          { symbol: 'h_{\\mathrm{EM}}', meaning: 'Target element size: λ_m/5–λ_m/6 for quadratic elements, or ≤ λ_m/10–λ_m/12 for linear elements' },
          { symbol: 'y_1', meaning: 'First-layer wall mesh height in CFD: y⁺ < 1 for low-Re turbulence models without wall functions (SST), or 30 < y⁺ < 300 with wall functions' },
        ],
      },
      {
        label: 'Richardson Extrapolation and Grid Convergence Index (GCI: Quantitative Proof of Mesh Independence)',
        tex: '\\mathrm{GCI}_{\\mathrm{fine}} = \\frac{F_s \\left| (f_1 - f_2)/f_1 \\right|}{r^p - 1} \\times 100\\%',
        legend: [
          { symbol: 'f_1, f_2', meaning: 'Target engineering quantities (peak temperature, ΔP, |S₁₁|, etc.) on fine and medium meshes' },
          { symbol: 'r = h_2/h_1, p', meaning: 'Mesh refinement ratio and observed order of convergence (safety factor F_s = 1.25); GCI < 1–2% is the standard acceptance threshold' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Skewness and Minimum Angle',
        text: 'Measures deviation from an equilateral triangle or regular tetrahedron. Under COMSOL\'s quality metric (0 to 1, where 1 is ideal), maintaining minimum quality > 0.1 and average quality > 0.6 is the practical rule of thumb.',
      },
      {
        lead: 'Jacobian Determinant (det J > 0)',
        text: 'An "inverted element" whose reference-to-physical mapping Jacobian turns negative causes simulation breakdown. Curved quadratic elements along sharply curved boundaries require particular scrutiny.',
      },
      {
        lead: 'h-Refinement vs. p-Refinement (Element Order)',
        text: 'Whereas h-refinement shrinks element size, p-refinement elevates polynomial order (P1 → P2) and yields exponential error decay for smooth solutions—exemplified by Taylor–Hood CFD elements (P2 velocity / P1 pressure) and second-order Nédélec elements in electromagnetics.',
      },
    ],
  },

  'fem-ms-int-convergence-rate': {
    id: 'fem-ms-int-convergence-rate',
    title: 'Mesh Refinement Convergence Rate O(hᵖ) and the "Global Error vs. Local Peak Error" Trap',
    paragraphs: [
      'For smooth solutions, degree-p finite elements reduce the global L₂ field error at rate O(h^(p+1)) and the gradient error (heat flux, mechanical stress, wall shear stress, electric field) at rate O(h^p). Halving element size h with linear (P1) elements cuts global error by 1/4 and stress error by only 1/2, whereas quadratic (P2) elements drop global error to 1/8 and stress error to 1/4.',
      'A critical practical caveat arises near singularities such as electrode edges, sharp re-entrant corners, and notches: even when uniform refinement makes the global L₂ error appear tiny, the local error in design-critical peak stresses or peak fluxes remains stubbornly large (Dickinson et al., 2014). In such problems, graded local refinement around the singularity (growth rate 1.1–1.2) or Adaptive Mesh Refinement (AMR) achieves 1–2 orders of magnitude higher accuracy at the same DOF count.',
    ],
    formulas: [
      {
        label: 'FEM Convergence Rates (L₂ and Gradient H¹ Norms) and Advective Numerical Oscillations',
        tex: '\\|u - u_h\\|_{L^2} \\le C_1 h^{p+1}, \\qquad \\|\\nabla u - \\nabla u_h\\|_{L^2} \\le C_2 h^p, \\qquad \\mathrm{Pe}_h = \\frac{|\\mathbf{u}| h}{2 D} > 1 \\;\\Rightarrow\\; \\text{Galerkin 数値振動}',
        legend: [
          { symbol: 'p = 1, 2', meaning: 'Linear elements (P1) have O(h) gradient error, while quadratic elements (P2) achieve O(h²)—giving P2 a decisive advantage whenever stress or flux governs design' },
          { symbol: '\\mathrm{Pe}_h', meaning: 'Cell Péclet number. Exceeding 1 in advection-dominated CFD causes sawtooth oscillations in standard Galerkin solutions, requiring boundary-layer refinement or SUPG stabilization' },
        ],
      },
    ],
  },

  'fem-ms-int-solvers': {
    id: 'fem-ms-int-solvers',
    title: 'Practical Selection Guide for Linear Solvers (Direct vs. Preconditioned Iterative)',
    paragraphs: [
      'Although FEM stiffness matrices K are ultra-sparse (fewer than 0.1% nonzero entries), their mathematical structure varies dramatically by physics: symmetric positive definite (heat conduction, linear elasticity), nonsymmetric (CFD advection), or indefinite / complex-symmetric (high-frequency Maxwell and Navier–Stokes saddle-point systems). Matching the linear solver and preconditioner to matrix structure routinely changes runtime by 10–100×.',
    ],
    table: {
      headers: ['Physics Problem & Matrix Structure', 'Recommended Direct Solver', 'Recommended Iterative Solver + Preconditioner', 'Practical Notes'],
      rows: [
        ['Steady Heat Conduction / Static Elasticity (SPD)', 'PARDISO / MUMPS (Cholesky)', 'Conjugate Gradient (CG) + AMG (Algebraic Multigrid)', 'Most benign convergence; CG + AMG dominates large-scale 3D problems'],
        ['CFD (Incompressible NS: Nonsymmetric Saddle Point)', 'MUMPS / PARDISO (LU)', 'GMRES / FGMRES + Vanka / SIMPLE / AMG', 'Zero diagonal block (pressure constraint) causes naive ILU preconditioners to fail'],
        ['Microwaves / RF (Complex Indefinite Helmholtz)', 'MUMPS / PARDISO (Complex LU)', 'GMRES / BiCGSTAB + Geometric Multigrid (GMG)', 'Strong indefiniteness at high frequencies weakens standard AMG; prefer direct solvers or GMG where feasible'],
      ],
    },
  },

  'fem-ms-adv-complexity-precond': {
    id: 'fem-ms-adv-complexity-precond',
    title: 'Mathematics of Sparse Condition Number κ(K), Fill-In, and Multigrid Methods (GMG / AMG)',
    paragraphs: [
      'Discretizing a second-order elliptic PDE on a mesh of size h yields a stiffness matrix whose condition number worsens as κ(K) = λ_max / λ_min ∝ h⁻², causing unpreconditioned Krylov solvers (CG, GMRES) to require rapidly escalating iterations as the mesh is refined. Meanwhile, sparse direct LU factorization (even with nested dissection ordering) suffers "fill-in"—new nonzeros created during elimination—driving 3D complexity to O(N²) flops and O(N^(4/3)–N^(1.5)) memory, quickly hitting 64–256 GB RAM limits.',
      'Multigrid preconditioning (Geometric Multigrid GMG / Algebraic Multigrid AMG) breaks this scaling barrier. Smoothers (Jacobi, Gauss–Seidel, SOR) rapidly damp high-frequency error modes; the remaining smooth low-frequency error is restricted to coarser grids where it is solved cheaply and prolonged back in a V-cycle, achieving mesh-independent O(N) optimal complexity.',
    ],
    formulas: [
      {
        label: 'Right-Preconditioned Krylov System (GMRES) and Condition Number Scaling',
        tex: '\\mathbf{K}\\mathbf{M}^{-1}\\mathbf{y} = \\mathbf{f}, \\quad \\mathbf{u} = \\mathbf{M}^{-1}\\mathbf{y}, \\qquad \\kappa(\\mathbf{K}) \\propto h^{-2} \\;\\xrightarrow{\\text{AMG}}\\ \\kappa(\\mathbf{K}\\mathbf{M}^{-1}) = \\mathcal{O}(1)',
        legend: [
          { symbol: '\\mathbf{M}^{-1} \\approx \\mathbf{K}^{-1}', meaning: 'Preconditioner operator (ILU, AMG, GMG, block Schur complement preconditioners, etc.)' },
        ],
      },
    ],
  },

  'fem-ms-adv-nonlinear-coupled-time': {
    id: 'fem-ms-adv-nonlinear-coupled-time',
    title: 'Nonlinear Newton–Raphson, Monolithic vs. Segregated Coupling, and Implicit Time Integration',
    paragraphs: [
      'Nonlinear residual systems R(u) = 0—arising from CFD advection (u·∇)u or temperature-dependent permittivity ε*(T) and viscosity μ(T) in microwave heating—are solved via Newton–Raphson iteration. For multiphysics problems, choosing between assembling all coupled variables (E, T, u, p) into one monolithic block Jacobian ("Fully Coupled / Monolithic") versus solving each physics sequentially in an outer fixed-point loop ("Segregated") is critical to both convergence and memory.',
    ],
    formulas: [
      {
        label: 'Monolithic (Fully Coupled) Multiphysics Block-Jacobian System',
        tex: '\\begin{pmatrix} \\mathbf{J}_{EE} & \\mathbf{J}_{ET} & \\mathbf{0} \\\\ \\mathbf{J}_{TE} & \\mathbf{J}_{TT} & \\mathbf{J}_{Tu} \\\\ \\mathbf{0} & \\mathbf{J}_{uT} & \\mathbf{J}_{uu} \\end{pmatrix} \\begin{pmatrix} \\Delta \\mathbf{E} \\\\ \\Delta T \\\\ \\Delta \\mathbf{u} \\end{pmatrix} = -\\begin{pmatrix} \\mathbf{R}_E \\\\ \\mathbf{R}_T \\\\ \\mathbf{R}_u \\end{pmatrix}',
        legend: [
          { symbol: '\\mathbf{J}_{TE}, \\mathbf{J}_{ET}', meaning: 'Off-diagonal coupling blocks (bidirectional coupling between electric field → heating Q_rh and temperature → ε*(T)); monolithic coupling converges far more reliably in strong thermal runaway regimes' },
        ],
      },
      {
        label: 'Explicit CFL Stability Condition vs. Implicit BDF (Backward Differentiation Formula)',
        tex: '\\mathrm{Co} = \\frac{|\\mathbf{u}|\\Delta t}{h} \\le 1 \\;(\\text{陽解法}), \\qquad \\mathbf{M}\\frac{\\sum_{j=0}^{k} \\alpha_j \\mathbf{u}^{n+1-j}}{\\Delta t} + \\mathbf{K}(\\mathbf{u}^{n+1})\\mathbf{u}^{n+1} = \\mathbf{f}^{n+1} \\;(\\text{陰解法 BDF})',
        legend: [
          { symbol: '\\mathrm{Co}', meaning: 'Courant number (CFL condition); in explicit time stepping, waves or fluid cannot cross more than one element per step, forcing tiny Δt' },
          { symbol: '\\mathrm{BDF}', meaning: 'Adaptive-order (orders 1–5) implicit time integration (COMSOL default); advances stiff coupled heat, reaction, and CFD problems stably with large Δt' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Four Rescue Protocols When Strongly Nonlinear Solves Fail to Converge',
        text: '(1) Enable damped Newton iteration (automatic damping factor α_k < 1); (2) apply auxiliary continuation sweeps (gradually ramping power P or Reynolds number Re from 0.1 → 0.5 → 1.0 using each converged solution as the next initial guess); (3) add pseudo time-stepping to stabilize steady-state CFD; and (4) apply Adaptive Mesh Refinement (AMR) to automatically refine regions of concentrated residual error.',
      },
    ],
  },

  'fem-ms-adv-keyes-jfnk-schur': {
    id: 'fem-ms-adv-keyes-jfnk-schur',
    title: 'Modern Large-Scale Coupled Solver Strategies: JFNK, Schur Complements, ASPIN, and IMEX (Keyes et al., 2013)',
    paragraphs: [
      'In complex multiphysics systems, analytically deriving and storing the full monolithic Jacobian J(u) incurs severe software complexity and RAM overhead. As systematized by Keyes et al. (2013, Secs. 3.1–3.2, Eqs. 9–11), Jacobian-Free Newton–Krylov (JFNK) exploits the fact that Krylov methods (GMRES) require only matrix-vector products J(u)v rather than the matrix J(u) itself, approximating J(u)v via finite differences of residual evaluations (Eq. 9) to attain quadratic monolithic Newton convergence without assembling J.',
      'To accelerate JFNK, physics-based block Schur complement preconditioners (Eq. 10) reuse mature single-physics solvers (AMG, etc.) as modular building blocks, while Nonlinear Additive Schwarz Preconditioned Inexact Newton (ASPIN, Eq. 11) resolves localized severe nonlinearities (phase change, shocks) via subdomain nonlinear preconditioning—forming the backbone of modern HPC multiphysics frameworks (PETSc, Trilinos, MOOSE, SUNDIALS, Chombo, MOAB; Sec. 4.1.3).',
    ],
    formulas: [
      {
        label: 'Keyes et al. (2013) JFNK Matrix-Free Action (Eq. 9) and Block Schur Complement (Eq. 10)',
        tex: '\\mathbf{J}(\\mathbf{u}^k)\\mathbf{v} \\approx \\frac{\\mathbf{F}(\\mathbf{u}^k + \\sigma \\mathbf{v}) - \\mathbf{F}(\\mathbf{u}^k)}{\\sigma}, \\qquad \\mathbf{S} = \\mathbf{A}_{22} - \\mathbf{A}_{21}\\mathbf{A}_{11}^{-1}\\mathbf{A}_{12}',
        legend: [
          { symbol: '\\sigma', meaning: 'Finite-difference perturbation parameter (automatically chosen to balance truncation and roundoff error), enabling monolithic Newton updates without explicit Jacobian assembly' },
          { symbol: '\\mathbf{S}', meaning: 'Schur complement on physics 2 after eliminating physics 1; key to reusing fast single-physics solvers (e.g., AMG) inside block preconditioners' },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. mathStatsTheory.ts (11 chapters)
  // =========================================================================
  'math-beg-four-pillars': {
    id: 'math-beg-four-pillars',
    title: '1. Every Simulation Is Built on Four Core Mathematical Tools',
    paragraphs: [
      'Molecular dynamics (MD), quantum chemistry (DFT), finite element analysis (FEM), and machine learning (ML) may appear completely distinct, yet they share a remarkably unified mathematical foundation resting on four pillars: (1) calculus & partial derivatives (reading slopes to determine forces and optimization directions), (2) linear algebra (computing large atomistic or mesh systems simultaneously via matrices), (3) probability & statistics (quantifying thermal fluctuations and predictive uncertainty), and (4) Fourier transforms (switching between real space and frequency space).',
      'Consider a ball rolling downhill: in MD, atoms experience forces toward lower potential energy (F = −∇U), while in ML, parameters update toward lower loss (gradient descent). Mathematically, both are the exact same negative-gradient (−∇) computation.',
    ],
    table: {
      headers: ['Math / Statistics Pillar', 'Intuitive Picture', 'Where It Appears in Simulation'],
      rows: [
        ['Calculus & Partial Derivatives (Gradient ∇)', 'Slope of a hill and steepest descent direction', 'MD atomic forces F = −∇U, geometry optimization, NEB, ML gradient descent & backpropagation'],
        ['Linear Algebra (Matrices & Eigenvalues)', 'Stretching space and solving simultaneous equations at once', 'DFT Kohn–Sham eigenvalue problem, FEM stiffness system Ku = f, PCA'],
        ['Probability & Statistics', 'Spread, thermal fluctuations, and confidence quantification', 'MC/GCMC (Boltzmann distribution), Gaussian processes & Bayesian optimization, MD statistical error'],
        ['Fourier Transform (FFT)', 'Decomposing a complex wave into constituent frequencies', 'Plane-wave DFT, MD long-range electrostatics (PME) & vibrational spectra, FNO surrogates'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Grasping Physical Meaning First Is the Fastest Path',
      text: 'In the interactive lab, you can visually explore how changing the learning rate makes gradient descent oscillate or diverge, how a 2×2 matrix stretches a circle into an ellipse along its eigenvectors, and how Bayesian updating shifts beliefs during coin flips—all without heavy symbolic derivations.',
    },
  },

  'math-beg-stats-basics': {
    id: 'math-beg-stats-basics',
    title: '2. Fundamentals of Mean, Variance, Standard Deviation, and Correlation (Avoiding Statistical Pitfalls)',
    paragraphs: [
      'When measuring temperature, pressure, or diffusivity in MD or MC, instantaneous values constantly fluctuate due to thermal noise. Consequently, one must always report both a representative average (mean / expectation) and the spread (standard deviation σ, the square root of variance σ²). Without uncertainty bars, it is impossible to judge whether a computed difference reflects genuine physics or random noise.',
      'Similarly, the Pearson correlation coefficient r (−1 to +1) widely used in ML and materials informatics measures only linear association. Nonlinear U-shaped relationships can yield r ≈ 0, and correlation never proves causation (spurious correlation).',
    ],
    bullets: [
      {
        lead: 'Mean μ vs. Median',
        text: 'Because outliers heavily skew the arithmetic mean in experimental datasets, report the median and interquartile range alongside it.',
      },
      {
        lead: 'Standard Deviation σ vs. Standard Error SE = σ/√N',
        text: 'Distinguish strictly between the intrinsic spread of individual observations (σ) and the precision of the estimated mean (SE).',
      },
      {
        lead: 'Intuition for the Boltzmann Distribution',
        text: 'Whenever an energy gap ΔE exceeds the thermal energy k_B T, high-energy states become exponentially rarer.',
      },
    ],
  },

  'math-beg-optimization-map': {
    id: 'math-beg-optimization-map',
    title: '3. Introduction to Optimization in Simulation: Why No Single Algorithm Fits All',
    paragraphs: [
      'Almost every task in computational science and machine learning reduces to an optimization problem: finding x* that minimizes an objective function f(x) (molecular potential energy E, FEM design cost, or ML loss L). However, the optimal algorithm depends dramatically on whether gradients are available, problem dimensionality, how many local minima exist, and whether one evaluation takes milliseconds or hours.',
    ],
    table: {
      headers: ['Optimization Family', 'Representative Methods', 'Best-Suited Landscape / Conditions', 'Typical Simulation Use Cases'],
      rows: [
        ['First-Order Gradient (Local)', 'Steepest Descent (SD), Momentum, FIRE', 'Low memory and fast even with tens of thousands to billions of variables', 'Initial MD energy minimization, NEB path relaxation (FIRE)'],
        ['Second-Order / Quasi-Newton', 'Conjugate Gradient (CG), BFGS / L-BFGS', 'Rapidly traverses narrow, curved valleys using curvature information', 'DFT geometry optimization, CI-NEB, high-precision PINN fine-tuning (Raissi 2019)'],
        ['Stochastic Adaptive Gradient', 'SGD + Momentum, Adam / AdamW', 'Large-scale non-convex training with mini-batch gradient noise', 'Deep learning, MLIP (NequIP/MACE), FNO, MeshGraphNets training'],
        ['Global / Derivative-Free Search', 'Simulated Annealing (SA), GA, Nelder–Mead', 'Non-differentiable objectives or escaping numerous local minima', 'Crystal structure prediction, force-field parameter fitting, conformer search'],
        ['Surrogate Global Optimization', 'Bayesian Optimization (BO / EGO), Trust-Region', 'Expensive black-box evaluations taking hours to days per run', 'FEM reactor inverse design, autonomous MI experiments (Jones 1998; Lookman 2019)'],
      ],
    },
  },

  'math-int-vector-calc': {
    id: 'math-int-vector-calc',
    title: '1. Vector Calculus, Numerical Differentiation, and ODE Time Integration',
    paragraphs: [
      'Describing 3D physical fields (temperature T, velocity v, electric field E, electron density ρ) relies on four core differential operators: gradient (grad: ∇f) for scalar-field slope, divergence (div: ∇·v) for sources/sinks, curl (∇×E) for circulation/rotation, and Laplacian (∇²u = ∇·∇u) for curvature and diffusion. The Navier–Stokes, Maxwell, Schrödinger, and diffusion equations are all built from these four operators.',
      'In numerical differentiation, Taylor expansion shows that forward differences have O(h) error whereas central differences [f(x+h) − f(x−h)]/(2h) achieve O(h²) accuracy. For MD time integration, naive first-order Euler integration causes monotonic total-energy drift and blowup; therefore, time-reversible symplectic velocity Verlet integration (local O(Δt³), global O(Δt²)) is the universal standard.',
    ],
    formulas: [
      {
        label: 'Core Vector Calculus Operators and Central Finite Difference',
        tex: '\\nabla f = \\left(\\frac{\\partial f}{\\partial x},\\frac{\\partial f}{\\partial y},\\frac{\\partial f}{\\partial z}\\right), \\qquad \\nabla^2 u = \\frac{\\partial^2 u}{\\partial x^2}+\\frac{\\partial^2 u}{\\partial y^2}+\\frac{\\partial^2 u}{\\partial z^2}, \\qquad f\'(x) = \\frac{f(x+h)-f(x-h)}{2h} + O(h^2)',
        legend: [
          { symbol: '\\nabla f', meaning: 'Gradient (direction of steepest ascent; atomic force in MD is −∇U)' },
          { symbol: '\\nabla^2 u', meaning: 'Laplacian (core of DFT kinetic energy −½∇² and thermal diffusion κ∇²T)' },
          { symbol: 'O(h^2)', meaning: 'Second-order accuracy: halving step size h reduces truncation error by 4×' },
        ],
      },
    ],
  },

  'math-int-linalg': {
    id: 'math-int-linalg',
    title: '2. Linear Algebra: Eigenvalue Problems, Condition Number κ(A), and Singular Value Decomposition (SVD)',
    paragraphs: [
      'Every real symmetric matrix A—including DFT Hamiltonians, vibrational Hessians, PCA covariance matrices, and symmetric FEM stiffness matrices—admits real eigenvalues λ_i and mutually orthogonal eigenvectors v_i (Spectral Theorem). Geometrically, A maps the unit sphere onto an ellipsoid stretched by factors λ_i along each eigenvector axis.',
      'The single most important measure of numerical sensitivity when solving Ax = b is the condition number κ(A) = |λ_max| / |λ_min|. Severely skewed FEM meshes or strongly collinear ML features drive λ_min → 0, causing κ(A) to explode so that tiny roundoff errors or noise produce wild swings in x. L2 (Ridge) regularization adds λI to shift every eigenvalue up by +λ, explicitly stabilizing the condition number (Deisenroth et al., 2020).',
    ],
    formulas: [
      {
        label: 'Eigenvalue Equation, Condition Number, and Eigenvalue Shift of L2 Regularization',
        tex: 'A\\mathbf{v}_i = \\lambda_i \\mathbf{v}_i, \\qquad \\kappa(A) = \\frac{|\\lambda_{\\max}|}{|\\lambda_{\\min}|}, \\qquad (X^\\top X + \\lambda I)\\mathbf{w} = X^\\top \\mathbf{y}',
        legend: [
          { symbol: '\\lambda_i, \\mathbf{v}_i', meaning: 'Eigenvalues (energy levels, principal-component variances) and eigenvectors (orbitals, principal axes)' },
          { symbol: '\\kappa(A)', meaning: 'Condition number (larger values slow iterative solvers and amplify noise)' },
          { symbol: '\\lambda I', meaning: 'Ridge regularization term (lifts minimum eigenvalue to stabilize matrix inversion)' },
        ],
      },
    ],
  },

  'math-int-prob-bayes': {
    id: 'math-int-prob-bayes',
    title: '3. Probability Distributions, Central Limit Theorem, Maximum Likelihood (MLE), and Bayesian Inference',
    paragraphs: [
      'Regardless of the shape of the underlying distribution (uniform, skewed exponential, etc.), the sample mean of n independent and identically distributed (i.i.d.) random variables converges toward a normal distribution N(μ, σ²/n) as n grows (Central Limit Theorem, CLT; Illowsky & Dean, OpenStax), justifying confidence intervals and standard errors.',
      'Parameter estimation contrasts Maximum Likelihood Estimation (MLE)—maximizing the probability of observing the data—with Bayesian inference, which combines prior knowledge P(θ) with likelihood to form the posterior P(θ|D) ∝ P(D|θ)P(θ). Remarkably, Maximum A Posteriori (MAP) estimation with a Gaussian prior recovers L2 (Ridge) regularization, while a Laplace prior yields L1 (Lasso) regularization—an elegant bridge between statistics and machine learning.',
    ],
    formulas: [
      {
        label: 'Bayes\' Theorem and the Boltzmann Distribution of Statistical Mechanics',
        tex: 'P(\\theta \\mid D) = \\frac{P(D \\mid \\theta)\\,P(\\theta)}{P(D)}, \\qquad p_i = \\frac{e^{-E_i / k_B T}}{Z}, \\quad Z = \\sum_j e^{-E_j / k_B T}',
        legend: [
          { symbol: 'P(\\theta)', meaning: 'Prior distribution (prior hypothesis before observing data; corresponds to regularization)' },
          { symbol: 'P(D\\mid\\theta)', meaning: 'Likelihood (how well parameters θ explain observed data D)' },
          { symbol: 'Z', meaning: 'Partition function (generating function for Helmholtz free energy F = −k_B T ln Z)' },
        ],
      },
    ],
  },

  'math-int-optimization-gradient': {
    id: 'math-int-optimization-gradient',
    title: '4. Gradient-Based Optimization in Simulation: Mathematics of CG, BFGS / L-BFGS, FIRE, and Adam / AdamW',
    paragraphs: [
      'Plain steepest descent x_{k+1} = x_k − η∇f(x_k) suffers severe zig-zagging in narrow ill-conditioned valleys with large Hessian condition number κ (such as molecules combining stiff bond stretches with soft torsions). Classical remedies include: (1) Conjugate Gradient (CG), advancing along mutually conjugate directions; and (2) quasi-Newton BFGS—and limited-memory L-BFGS retaining only the last m ≈ 10 pairs at O(mN) memory (Nocedal & Wright)—which progressively approximate the inverse Hessian H_k ≈ (∇²f)⁻¹ purely from step differences s_k and gradient differences y_k.',
      'In MD and CI-NEB (Henkelman et al., 2000), FIRE (Fast Inertial Relaxation Engine; Bitzek et al., 2006) accelerates particles moving downhill along the force and resets velocity to zero whenever power P = F·v < 0 indicates overshooting a valley, proving extraordinarily robust. For mini-batch deep learning, PINNs, and MLIPs, Adam (Kingma & Ba, 2015)—scaling per-parameter learning rates via first and second gradient moments—and AdamW with decoupled weight decay (Loshchilov & Hutter, 2019) are the global standards.',
    ],
    formulas: [
      {
        label: 'BFGS Inverse-Hessian Update (Curvature Condition s_kᵀ y_k > 0) and Line Search (Armijo / Wolfe Conditions)',
        tex: '\\mathbf{H}_{k+1} = (\\mathbf{I} - \\rho_k \\mathbf{s}_k \\mathbf{y}_k^\\top)\\mathbf{H}_k(\\mathbf{I} - \\rho_k \\mathbf{y}_k \\mathbf{s}_k^\\top) + \\rho_k \\mathbf{s}_k \\mathbf{s}_k^\\top, \\qquad \\rho_k = \\frac{1}{\\mathbf{y}_k^\\top \\mathbf{s}_k}',
      },
      {
        tex: '\\mathbf{s}_k = \\mathbf{x}_{k+1} - \\mathbf{x}_k, \\qquad \\mathbf{y}_k = \\nabla f(\\mathbf{x}_{k+1}) - \\nabla f(\\mathbf{x}_k), \\qquad \\mathbf{p}_k = -\\mathbf{H}_k \\nabla f(\\mathbf{x}_k)',
        legend: [
          { symbol: '\\mathbf{H}_k', meaning: 'Approximate inverse Hessian achieving superlinear convergence from first-order gradient history alone without explicit second derivatives' },
          { symbol: '\\text{Adam} \\to \\text{L-BFGS}', meaning: 'Standard two-stage training protocol (e.g., Raissi et al., 2019 PINNs): global exploration with Adam followed by high-precision convergence with L-BFGS' },
        ],
      },
    ],
  },

  'math-adv-variational-ad': {
    id: 'math-adv-variational-ad',
    title: '1. Unified Perspective on Variational Principles, Weak Forms, and Automatic Differentiation (AD)',
    paragraphs: [
      'Most modern simulation methods are formulated as stationarity conditions of functionals (functions of functions). In DFT, setting the functional derivative δE[n]/δn(r) = μ yields the Kohn–Sham equations; in FEM, multiplying a PDE by a test function v and integrating by parts via the divergence theorem lowers second derivatives to first derivatives, yielding the Galerkin weak form.',
      'Meanwhile, force evaluation in MLIPs (F_i = −∂E_θ/∂R_i) and PDE residuals in PINNs rely on Automatic Differentiation (AD; Baydin et al., 2018)—avoiding both truncation/roundoff errors of finite differences and expression swell of symbolic differentiation. Reverse-mode AD computes all partial derivatives of a scalar output (energy E or loss L) with respect to tens of thousands of weights or 3N atomic coordinates to machine precision in a single backward pass costing only a small multiple of one forward evaluation.',
    ],
    formulas: [
      {
        label: 'Weak Formulation via the Divergence Theorem (Integration by Parts)',
        tex: '\\int_\\Omega (-\\nabla\\cdot(\\kappa\\nabla u))\\,v\\,d\\Omega = \\int_\\Omega \\kappa\\nabla u\\cdot\\nabla v\\,d\\Omega - \\int_{\\partial\\Omega} \\kappa(\\nabla u\\cdot\\mathbf{n})v\\,d\\Gamma',
        legend: [
          { symbol: 'v', meaning: 'Test (weight) function' },
          { symbol: '\\partial\\Omega', meaning: 'Domain boundary where natural Neumann boundary conditions (e.g., heat flux) appear automatically' },
        ],
      },
    ],
  },

  'math-adv-autocorr': {
    id: 'math-adv-autocorr',
    title: '2. Time-Series Autocorrelation and Block Averaging (The Truth About MD / MC Statistical Error)',
    paragraphs: [
      'Consecutive trajectory frames x_t and x_{t+1} in MD or MC are strongly correlated physically, violating the i.i.d. assumption. Computing a naive standard error σ/√N underestimates the true uncertainty by a factor of √g—often 3–10× or more—producing false claims of statistical significance in papers and engineering decisions (Grossfield et al., 2018).',
      'Rigorous error estimation requires computing the integrated autocorrelation time τ_int = Σ C(Δt) from the normalized autocorrelation function C(Δt) to obtain the statistical inefficiency g = 1 + 2τ_int and effective independent sample size N_eff = N / g, or applying Flyvbjerg–Petersen block averaging by increasing block length B until the variance of block means reaches a plateau.',
    ],
    formulas: [
      {
        label: 'Statistical Inefficiency g, Effective Sample Size N_eff, and True Standard Error',
        tex: 'g = 1 + 2\\sum_{\\Delta t=1}^{\\infty} C(\\Delta t) = 1 + 2\\tau_{\\mathrm{int}}, \\qquad N_{\\mathrm{eff}} = \\frac{N}{g}, \\qquad \\mathrm{SE}_{\\mathrm{true}} = \\sqrt{\\frac{g}{N}}\\,\\sigma',
        legend: [
          { symbol: 'C(\\Delta t)', meaning: 'Normalized autocorrelation function at lag Δt' },
          { symbol: 'g', meaning: 'Statistical inefficiency (number of correlated frames needed per effectively independent sample)' },
          { symbol: '\\mathrm{SE}_{\\mathrm{true}}', meaning: 'True uncertainty of the sample mean accounting for temporal autocorrelation' },
        ],
      },
    ],
  },

  'math-adv-fft-kl': {
    id: 'math-adv-fft-kl',
    title: '3. Fourier Space, Convolution Theorem, and Information Theory (KL Divergence)',
    paragraphs: [
      'The Fourier transform F[f](k) converts spatial differentiation ∂/∂x into simple multiplication by ik in wavevector space, and turns convolution integrals (f * g)(x) into pointwise products F[f](k)·F[g](k) (Convolution Theorem). Because the Fast Fourier Transform (FFT) lowers complexity from O(N²) to O(N log N), it underpins plane-wave DFT kinetic energy evaluation, long-range electrostatics in MD (PME), and spectral integral layers in Fourier Neural Operators (FNO).',
      'In probability and information theory, minimizing the Kullback–Leibler divergence D_KL(P ‖ Q) = Σ P(x) ln[P(x)/Q(x)] ≥ 0 between a true distribution P and model Q directly unifies cross-entropy classification loss, variational Bayesian inference (ELBO maximization), and error analysis of Free Energy Perturbation (FEP).',
    ],
    formulas: [
      {
        label: 'Convolution Theorem and Kullback–Leibler Divergence',
        tex: '\\mathcal{F}[f * g](k) = \\mathcal{F}[f](k)\\cdot\\mathcal{F}[g](k), \\qquad D_{\\mathrm{KL}}(P \\parallel Q) = \\sum_x P(x)\\ln\\frac{P(x)}{Q(x)} \\ge 0',
        legend: [
          { symbol: '\\mathcal{F}', meaning: 'Fourier transform (computed in O(N log N) via FFT)' },
          { symbol: 'D_{\\mathrm{KL}}', meaning: 'KL divergence (zero if and only if P = Q; asymmetric)' },
        ],
      },
    ],
  },

  'math-adv-constrained-global-opt': {
    id: 'math-adv-constrained-global-opt',
    title: '4. Constrained Optimization (KKT Conditions), Trust-Region Methods, Global Optimization (SA / EGO), and Pareto Optimality',
    paragraphs: [
      'Real-world engineering and molecular design inevitably involve equality and inequality constraints—such as T_max ≤ 120 °C, composition simplex ∑x_i = 1, or fixed bond lengths (SHAKE). Necessary optimality conditions generalizing Lagrange multipliers to inequalities are the Karush–Kuhn–Tucker (KKT) conditions (from which SVM support-vector sparsity follows directly via complementary slackness μ_j g_j(x*) = 0). Trust-Region methods adaptively control the validity radius Δ_k of a local approximation (quadratic Taylor or low-fidelity surrogate); when combined with first-order consistency in multifidelity optimization (Peherstorfer et al., 2018 Alg. 5.1), they rigorously guarantee global convergence to a high-fidelity optimum.',
      'For multimodal landscapes with numerous local minima, Simulated Annealing (SA)—accepting uphill moves with Metropolis probability exp(−ΔE / k_B T) (Metropolis et al., 1953) while annealing T—evolutionary algorithms (GA / CMA-ES), and EGO / Bayesian Optimization (Jones et al., 1998; Frazier, 2018; Lookman et al., 2019) excel when each FEM/DFT run takes hours. When competing objectives trade off (e.g., high yield vs. low cost vs. temperature uniformity), NSGA-II or EHVI map the non-dominated Pareto front.',
    ],
    formulas: [
      {
        label: 'Lagrangian and KKT Optimality Conditions for Constrained Optimization (Deisenroth et al., 2020)',
        tex: '\\mathcal{L}(\\mathbf{x}, \\boldsymbol{\\lambda}, \\boldsymbol{\\mu}) = f(\\mathbf{x}) + \\sum_i \\lambda_i h_i(\\mathbf{x}) + \\sum_j \\mu_j g_j(\\mathbf{x})',
      },
      {
        tex: '\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{0}, \\qquad g_j(\\mathbf{x}^*) \\le 0, \\qquad \\mu_j \\ge 0, \\qquad \\mu_j g_j(\\mathbf{x}^*) = 0 \\;\\text{（相補性条件）}',
        legend: [
          { symbol: '\\mu_j g_j(\\mathbf{x}^*) = 0', meaning: 'Complementary slackness: if the optimum lies strictly inside the feasible region (g_j < 0), multiplier μ_j = 0 (inactive); only active boundary constraints exert positive force μ_j > 0' },
          { symbol: 'P_{\\mathrm{SA}} = \\exp(-\\Delta f / T_k)', meaning: 'Metropolis acceptance probability in Simulated Annealing: crosses energy barriers at high T and freezes into deep global minima at low T' },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. mlTheory.ts (17 ML chapters; 3 shared MI chapters are in Section 7)
  // =========================================================================
  'ml-beg-prep-metrics': {
    id: 'ml-beg-prep-metrics',
    title: 'Data Preprocessing and Evaluation Metric Selection: The 80% That Determines Model Performance',
    paragraphs: [
      'In practical Materials Informatics (MI), achieving strong predictive accuracy depends far more on rigorous data cleansing, feature scaling, leak-free train/test splitting, and task-appropriate evaluation metrics than on picking the latest algorithm.',
    ],
    table: {
      headers: ['Task Type', 'Key Metric', 'Mathematical Meaning & Interpretation', 'Practical Usage Guidelines'],
      rows: [
        ['Regression (Continuous Property)', 'RMSE (Root Mean Squared Error)', 'Penalizes large outliers quadratically', 'Standard choice for design tasks where large prediction misses are unacceptable'],
        ['Regression (Continuous Property)', 'MAE (Mean Absolute Error)', 'Average absolute error; robust to outliers and directly interpretable', 'Ideal for judging typical error magnitude in noisy experimental datasets'],
        ['Regression (Continuous Property)', 'Coefficient of Determination R²', 'Fraction of variance explained relative to a constant mean predictor (1.0 = perfect)', 'Can look artificially high over wide target ranges; always pair with RMSE or MAE'],
        ['Classification (Pass / Fail)', 'ROC-AUC / PR-AUC / F1', 'Threshold-wide discrimination (ROC) and performance on rare positives (PR / F1)', 'Never rely on Accuracy for imbalanced datasets (e.g., <5% promising candidates)'],
      ],
    },
    callout: {
      tone: 'amber',
      title: 'Which Models Require Feature Scaling and Which Do Not?',
      text: 'Linear models (Ridge/Lasso), SVM, neural networks (MLP), Gaussian Process Regression (GPR), PCA, and k-means rely on distances or weight penalties and therefore require standardization (e.g., StandardScaler to zero mean and unit variance). Conversely, decision trees, Random Forests, LightGBM, and XGBoost split purely on value ordering and do not require scaling.',
    },
  },

  'ml-beg-transformer-intuition': {
    id: 'ml-beg-transformer-intuition',
    title: 'Intuition for Modern AI\'s Backbone: The Transformer ("Attention Is All You Need", Vaswani et al., 2017)',
    paragraphs: [
      'Traditional sequence models (RNNs / LSTMs) process text or SMILES strings strictly sequentially from left to right, creating two major bottlenecks: (1) slow training that cannot be parallelized across GPUs, and (2) gradual forgetting of long-range dependencies between distant tokens or atoms (such as ring-opening/closing atoms or long-range interactions).',
      'Vaswani et al. (2017) eliminated recurrence (RNN) and convolution (CNN) altogether, building the Transformer solely on Self-Attention—where every element directly computes pairwise relevance weights with every other element. Because any two positions exchange information in a single step (maximum path length O(1)), Transformers rapidly transformed not only NLP but also molecular SMILES, protein sequences, crystal graphs (Equivariant Graph Transformers), and physical-field surrogates.',
    ],
  },

  'ml-beg-dl-paradigms': {
    id: 'ml-beg-dl-paradigms',
    title: 'Three Core Machine Learning Paradigms (Jordan & Mitchell, 2015) and Deep Representation Learning (LeCun et al., 2015)',
    paragraphs: [
      'Jordan & Mitchell (2015, Science) organize machine learning into three pillars—(1) supervised learning (labeled input-to-output mapping), (2) unsupervised learning (discovering latent structure via clustering, manifold learning, or PCA), and (3) reinforcement learning (optimizing policies from delayed environmental rewards via MDPs/POMDPs)—plus hybrid regimes (semi-supervised, active learning, Bayesian optimization). They also highlight a crucial warning on correlation versus causation: elevated white blood cell counts strongly predict infection, yet infection causes high counts rather than vice versa, so intervening to lower white blood cells would be harmful.',
      'Complementarily, LeCun, Bengio, & Hinton (2015, Nature) explain how Deep Learning overcomes the bottleneck of manual feature engineering. By training stacked nonlinear layers end-to-end via backpropagation, deep networks automatically resolve the selectivity–invariance dilemma hierarchically—becoming sensitive to meaningful distinctions while remaining invariant to irrelevant shifts or noise.',
    ],
  },

  'ml-beg-breiman-rf': {
    id: 'ml-beg-breiman-rf',
    title: 'Why Random Forests Resist Overfitting as Trees Grow and Stay Robust to Noise (Breiman, 2001)',
    paragraphs: [
      'Random Forests—still among the strongest baselines for scientific and materials tabular data—were established by Breiman (2001), combining bootstrap aggregation (bagging) with random feature selection at each split to ensemble unpruned deep CART trees by voting or averaging.',
      'The seminal paper demonstrated four striking practical strengths: (1) by the Strong Law of Large Numbers (Theorem 1.2), generalization error converges to a finite limit as tree count grows, so adding more trees does not cause overfitting; (2) each bootstrap sample leaves out ~1/3 of observations (Out-of-Bag: OOB), yielding unbiased internal estimates of generalization error and variable importance without holding out a separate set; (3) training 100 trees on Zip-code data took only 4.0 minutes—~40× faster than AdaBoost (~3 hours); and (4) remarkable robustness to label noise (5% mislabeling).',
    ],
    table: {
      headers: ['Test Error Increase Under 5% Label Noise (Breiman, 2001 Table 4)', 'AdaBoost', 'Forest-RI (Random Input Selection)', 'Forest-RC (Random Linear Combinations)'],
      rows: [
        ['Breast cancer', '+43.2% (severe degradation)', '+1.8% (virtually unaffected)', '+11.1%'],
        ['Votes', '+48.9% (severe degradation)', '+6.3%', '+4.6%'],
        ['Ionosphere / Soybean', '+27.7% / +26.9%', '+3.8% / +3.2%', '+5.7% / +8.5%'],
        ['Sonar / Liver', '+15.1% / +10.3%', '−6.6% / −0.2% (actually improved)', '+4.2% / +4.8%'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Why AdaBoost Degrades Under Noise While Random Forests Remain Stable (Breiman, 2001 Sec. 8)',
      text: 'AdaBoost iteratively concentrates heavy sample weights on previously misclassified observations, obsessively chasing mislabeled noise points and distorting the decision boundary. Random Forests never over-weight individual points, ensuring high stability against experimental outliers and labeling errors.',
    },
  },

  'ml-beg-cv-methods': {
    id: 'ml-beg-cv-methods',
    title: 'Measuring True Model Performance: Cross-Validation and Data Splitting Fundamentals',
    paragraphs: [
      'Evaluating a machine learning model on its training data awards 100% to a model that merely memorized noise (overfitting). To measure true generalization performance on unseen samples, datasets are strictly partitioned into Training, Validation (for hyperparameter tuning), and final Test sets (untouched until final reporting).',
      'In scientific and materials datasets containing only tens to thousands of samples, a single hold-out split suffers high variance depending on the luck of the draw. Consequently, k-Fold Cross-Validation—dividing data into k blocks and rotating each block as the validation fold—is the standard evaluation methodology.',
    ],
    table: {
      headers: ['Cross-Validation / Splitting Method', 'Mechanism', 'When It Is Mandatory'],
      rows: [
        ['Hold-out (Single Split)', 'Split once, e.g., 80% train / 20% test', 'Large datasets (tens of thousands+ samples) and rapid deep-learning benchmarking'],
        ['k-Fold CV (k = 5 or 10)', 'Split into k equal folds; validate on each fold in turn and average k scores', 'Standard evaluation for small-to-medium datasets; uses every sample for validation'],
        ['Stratified k-Fold', 'Preserves original positive/negative class ratios in every fold', 'Essential for imbalanced classification (e.g., rare promising materials)'],
        ['GroupKFold / Scaffold / LOCO-CV', 'Keeps identical molecular scaffolds, chemical families, or lab batches strictly on one side', 'Golden rule in chemistry & MI to prevent near-duplicate derivative leakage'],
        ['TimeSeriesSplit', 'Always trains on past data and validates on future observations', 'Process time-series and sequential experimental logs'],
        ['Leave-One-Out (LOO-CV)', 'k = N (holds out 1 sample across N runs)', 'Often used on tiny datasets, but high variance and overly optimistic (discouraged by Schmidt et al., 2019)'],
      ],
    },
  },

  'ml-beg-nn-anatomy': {
    id: 'ml-beg-nn-anatomy',
    title: 'Understanding Neural Networks From Scratch: Weights, Activation Functions, and Backpropagation',
    paragraphs: [
      'A neural network chains layers of artificial neurons: each unit multiplies inputs x₁, x₂, … by learnable weights w, adds a bias b, and passes the sum through a nonlinear activation function σ before feeding the next layer.',
      'Training repeats four steps across the entire dataset (epochs) tens to hundreds of times: (1) Forward pass to compute predictions, (2) Loss evaluation quantifying prediction error, (3) Backpropagation propagating responsibility (gradients) backward from outputs to weights, and (4) Optimization (SGD, Adam, etc.) nudging weights slightly downward along the loss gradient.',
    ],
    bullets: [
      {
        lead: 'Why Are Nonlinear Activation Functions (e.g., ReLU) Essential?',
        text: 'Without nonlinear activations, stacking 100 linear layers collapses algebraically into a single linear transformation incapable of learning curves or complex boundaries. Inserting nonlinearities such as ReLU (zero for negatives, linear for positives) enables universal approximation of arbitrary surfaces.',
      },
      {
        lead: 'Mini-Batches and Epochs',
        text: 'Updating weights on small subsets (mini-batches of 32–256 samples) both accelerates GPU computation and injects beneficial stochasticity that helps escape shallow local minima. One full pass over the training dataset constitutes one epoch.',
      },
      {
        lead: 'Three Core Defenses Against Neural Network Overfitting',
        text: '(1) Early Stopping (halting training once validation loss begins rising), (2) Dropout (randomly silencing neurons during training to break co-adaptation), and (3) Weight Decay (L2 regularization penalizing excessively large weights).',
      },
    ],
  },

  'ml-int-tuning-guide': {
    id: 'ml-int-tuning-guide',
    title: 'Essential Hyperparameter Tuning Manual for Six Core Algorithms',
    paragraphs: [
      'To maximize generalization accuracy while avoiding overfitting, the table below summarizes the primary hyperparameters to tune first for each algorithm, together with their statistical behavior and practical tuning tips.',
    ],
    table: {
      headers: ['Algorithm', 'Primary Hyperparameters', 'Effect of Increasing', 'Practical Tuning Tips'],
      rows: [
        ['Ridge / Lasso', 'Regularization strength λ (alpha)', 'Higher bias, lower variance (smoother / sparser weights)', 'Search on a logarithmic grid (10⁻⁴ to 10⁴) via CV'],
        ['Random Forest', 'max_depth, min_samples_leaf, max_features', 'Shallower trees curb overfitting; larger n_estimators stabilizes predictions', 'Monitor Out-of-Bag (OOB) error for fast generalization checks'],
        ['GBDT (LightGBM / XGBoost)', 'learning_rate η, max_depth, num_leaves, reg_lambda', 'Smaller η and constrained num_leaves improve generalization', 'Always determine tree count automatically via Early Stopping + CV'],
        ['RBF-SVM / SVR', 'Penalty C, kernel width γ', 'Large C penalizes errors harshly; large γ yields narrow localized islands', 'Optimize (C, γ) jointly via 2D log-grid or Optuna'],
        ['MLP (Deep Net)', 'Depth/width, Weight Decay, Dropout, learning rate', 'Greater capacity (prone to overfitting on small datasets)', 'Combine AdamW + Cosine LR decay + Batch/LayerNorm + Early Stopping'],
        ['Gaussian Process Regression (GPR)', 'Kernel (RBF vs. Matérn-5/2), length scale ℓ, noise σ_n²', 'Larger ℓ yields smoother global trends; Matérn-5/2 suits realistic rough physics', 'Optimize via marginal log-likelihood maximization with multiple restarts'],
      ],
    },
  },

  'ml-int-transformer-architecture': {
    id: 'ml-int-transformer-architecture',
    title: 'Mathematical Core of the Transformer: Scaled Dot-Product Attention, Multi-Head Attention, and Complexity (Vaswani et al., 2017)',
    paragraphs: [
      'A Transformer linearly projects inputs into Queries (Q), Keys (K), and Values (V), computing similarity scores via QKᵀ to form weighted averages of V. The 1/√d_k scaling introduced by Vaswani et al. (2017, Eq. 1 & Footnote 4) has a precise statistical justification: if components of q and k are independent zero-mean unit-variance variables, the dot product q·k has zero mean and variance d_k. For large d_k, raw dot products push softmax into flat saturated regions with vanishing gradients; dividing by √d_k restores unit variance and stabilizes deep training.',
      'Rather than one large attention head, Multi-Head Attention runs h = 8 parallel heads (d_k = d_v = 64, d_model = 512, d_ff = 2048) to capture distinct representation subspaces simultaneously, paired with sinusoidal Positional Encodings to inject sequence order without recurrence. This architecture achieved 28.4 BLEU on WMT14 English–German and 41.8 BLEU on English–French at a fraction of prior compute (Base: 3.3×10¹⁸ FLOPs; Big: 2.3×10¹⁹ FLOPs, Table 2).',
    ],
    formulas: [
      {
        label: 'Scaled Dot-Product Attention (Vaswani et al., 2017 Eq. 1) and Multi-Head Projection',
        tex: '\\mathrm{Attention}(Q, K, V) = \\mathrm{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V, \\qquad \\mathrm{MultiHead}(Q,K,V) = \\mathrm{Concat}(\\mathrm{head}_1, \\dots, \\mathrm{head}_h) W^O',
        legend: [
          { symbol: '1/\\sqrt{d_k}', meaning: 'Scaling factor normalizing dot-product variance from d_k back to 1 to prevent softmax saturation and vanishing gradients (Footnote 4)' },
          { symbol: 'PE_{(pos,2i)} = \\sin(pos / 10000^{2i/d_{\\mathrm{model}}})', meaning: 'Sinusoidal positional encoding allowing any fixed relative offset k to be represented as a linear transformation (Sec. 3.5)' },
        ],
      },
    ],
    table: {
      headers: ['Layer Type (Vaswani et al., 2017 Table 1)', 'Complexity per Layer', 'Sequential Operations', 'Maximum Path Length', 'Strengths / Bottlenecks in Scientific Computing'],
      rows: [
        ['Self-Attention (Transformer)', 'O(n² · d)', 'O(1) (fully parallel)', 'O(1) (direct global coupling)', 'Ideal for long-range atomic/sequence correlations; O(n²) memory bottlenecks very long sequences'],
        ['Recurrent (RNN / LSTM)', 'O(n · d²)', 'O(n) (hard to parallelize)', 'O(n)', 'Prone to vanishing gradients and slow training on long sequences'],
        ['Convolutional (CNN, kernel width k)', 'O(k · n · d²)', 'O(1) (parallel)', 'O(log_k n) (dilated conv)', 'Strong local pattern extraction, but requires many layers for global coupling'],
      ],
    },
  },

  'ml-int-cnn-rnn-saddle': {
    id: 'ml-int-cnn-rnn-saddle',
    title: 'Three Pillars of Deep Learning Architectures (CNN, RNN/LSTM, Distributed Representations) and High-Dimensional Saddle Points (LeCun et al., 2015)',
    paragraphs: [
      'LeCun, Bengio, & Hinton (2015, Nature) synthesize three foundational building blocks of deep learning: (1) Convolutional Neural Networks (CNNs) exploit local connectivity, weight sharing, pooling, and hierarchical depth to extract translation-invariant features from images and 2D/3D physical fields (CFD, microscopy)—halving ImageNet error rates in 2012 via GPU training, ReLU (f(z) = max(z, 0)), and Dropout; (2) Distributed Representations encode up to 2ⁿ distinct concepts using n latent features, yielding an exponential advantage over N-gram tables that scale as V^N.',
      '(3) Recurrent Neural Networks (RNNs) unfolded across time behave like ultra-deep networks susceptible to exploding/vanishing gradients; Long Short-Term Memory (LSTM) overcomes this using a dedicated unit-weight self-connected memory cell regulated by forget and input gates. Addressing long-standing fears of poor local minima in non-convex losses, both theory and experiment reveal that in large networks nearly all local minima sit close to the global minimum—the true optimization bottleneck is the proliferation of high-dimensional saddle points.',
    ],
  },

  'ml-int-breiman-strength-oob': {
    id: 'ml-int-breiman-strength-oob',
    title: 'Random Forest Generalization Bound (Strength s × Correlation ρ̄: Theorem 2.3) and OOB Feature-Importance Pitfalls (Breiman, 2001)',
    paragraphs: [
      'Breiman (2001, Sec. 2.2) proved that Random Forest accuracy is governed by two competing factors—individual tree strength s and inter-tree correlation ρ̄—establishing the upper bound PE* ≤ ρ̄(1 − s²)/s² (Theorem 2.3) and ratio c/s² = ρ̄/s². Increasing the number of randomly sampled features F per split boosts strength s (plateauing around F ≈ 4 on Sonar, Fig. 1) while also increasing tree correlation ρ̄. Selecting small F such as F = 1 or F = ⌊log₂ M + 1⌋ drastically cuts correlation with remarkably low sensitivity (<1% average error difference between F = 1 and log₂ M + 1).',
      'When total feature count M is small, Forest-RC (Sec. 5) forms random linear combinations of L = 3 inputs with Uniform[−1, 1] coefficients to generate O(M³) candidate features, raising strength without inflating correlation and outperforming AdaBoost. Conversely, on a 10-class problem with 1,000 weak binary features (Sec. 9) where single trees suffer 60–80% error and AdaBoost breaks down completely, Forest-RI (F = 25) achieves 2.8% error purely through ultra-low correlation (ρ̄ = 0.065), approaching the theoretical Bayes error of 1.0% (vs. 6.2% for Naive Bayes).',
    ],
    formulas: [
      {
        label: 'Breiman (2001) Margin Function, Strength s, and Generalization Error Bound (Theorem 2.3 & Definition 2.4)',
        tex: 'mr(\\mathbf{X}, Y) = P_\\Theta(h(\\mathbf{X},\\Theta)=Y) - \\max_{j\\neq Y} P_\\Theta(h(\\mathbf{X},\\Theta)=j), \\qquad PE^* \\le \\frac{\\bar{\\rho}(1 - s^2)}{s^2}, \\qquad \\frac{c}{s^2} = \\frac{\\bar{\\rho}}{s^2}',
        legend: [
          { symbol: 's = E_{\\mathbf{X},Y}\\,mr(\\mathbf{X},Y)', meaning: 'Expected prediction margin (strength) of individual trees; higher is better' },
          { symbol: '\\bar{\\rho}', meaning: 'Mean correlation between raw margin functions of two trees Θ, Θ\'; lower values sharply tighten the error bound' },
        ],
      },
    ],
    callout: {
      tone: 'amber',
      title: 'The Correlated-Feature Trap in OOB Permutation Importance (Sec. 10)',
      text: 'Permuting feature m in each tree\'s OOB set estimates variable importance from the resulting error rise (e.g., on Voting Fig. 6, feature 4 alone matched the 4.3% error of all 16 features). However, when two redundant variables x₁, x₂ carry identical information, trees select both roughly equally so both appear highly important—even though adding x₂ after x₁ brings zero accuracy gain (as seen for variables 2 and 8 on Diabetes, Fig. 4).',
    },
  },

  'ml-int-cv-pipeline-hpo': {
    id: 'ml-int-cv-pipeline-hpo',
    title: 'Practical ML Methodology: Nested CV, Pipeline Leak Prevention, Feature Selection, and Hyperparameter Optimization',
    paragraphs: [
      'The two most common real-world errors are preprocessing leakage—fitting scalers (StandardScaler), imputers, or feature selectors on the full dataset prior to splitting—and validation leakage—tuning hyperparameters hundreds of times against a single CV score and reporting that same score as final generalization performance. Prevent the first by encapsulating every transformer inside a scikit-learn Pipeline fit exclusively per training fold, and eliminate the second via Nested CV separating the outer evaluation loop from the inner hyperparameter-search loop.',
      'For hyperparameter optimization (HPO), Random Search (Bergstra & Bengio, 2012) outperforms exponentially scaling Grid Search by sampling important dimensions more densely, while Bayesian/TPE search (Optuna; Akiba et al., 2019) focuses trials in high-performing regions. Feature selection falls into three families: Filter methods (correlation, mutual information), Wrapper methods (Recursive Feature Elimination, RFE), and Embedded methods (Lasso L1, tree importance, SISSO).',
    ],
    table: {
      headers: ['Practical ML Area', 'Representative Techniques', 'Failures Prevented & Key Practices'],
      rows: [
        ['Data Leakage Prevention', 'Scaler / Imputer / PCA / Feature Selection inside Pipeline', 'Completely blocks test-set mean, variance, and correlation statistics from leaking into training'],
        ['Rigorous Evaluation', 'Nested CV (outer k_out × inner k_in) & Repeated k-Fold', 'Removes optimistic HPO selection bias to estimate unbiased generalization error'],
        ['Hyperparameter Optimization (HPO)', 'Random Search / TPE (Optuna) / ASHA Early Pruning', 'Jointly tunes learning rate, regularization, and tree depth in fewer trials while pruning poor runs early'],
        ['Regression Diagnostics', 'Residual plots (y − ŷ vs. ŷ), extrapolation checks, normal Q-Q', 'Exposes missed curvature, heteroscedasticity (error growing with target), outliers, and extrapolation breakdown'],
      ],
    },
  },

  'ml-int-nn-deepdive': {
    id: 'ml-int-nn-deepdive',
    title: 'Deep Dive into Neural Networks: Activations, Initialization, Normalization (BN vs. LN), and Residual Connections (ResNet)',
    paragraphs: [
      'Simply stacking more layers stalls training due to vanishing or exploding gradients. Modern deep networks train stably across tens to hundreds of layers by combining four pillars: (1) smooth/non-saturating activations, (2) variance-preserving weight initialization, (3) intermediate layer normalization, and (4) residual skip connections.',
      'Activation choice is task-critical. ReLU is fast and avoids saturation for positive inputs, but zero output and gradient on the negative half can permanently silence units ("Dying ReLU"). Modern Transformers and physics surrogates (PINNs / MLIPs) favor smooth activations with continuous second derivatives such as GELU, SiLU (Swish), and tanh—in PINNs, evaluating second-order PDE residuals ∂²u/∂x² via automatic differentiation strictly forbids ReLU because its second derivative vanishes identically.',
    ],
    formulas: [
      {
        label: 'Key Activations (ReLU / SiLU), Residual Connections (ResNet), Initialization, and LayerNorm',
        tex: '\\mathrm{ReLU}(z) = \\max(0, z), \\qquad \\mathrm{SiLU}(z) = z\\,\\sigma(z), \\qquad \\mathbf{h}^{(l+1)} = \\mathbf{h}^{(l)} + \\mathcal{F}\\!\\left(\\mathbf{h}^{(l)}; \\theta_l\\right)',
      },
      {
        tex: '\\mathrm{Var}(W) = \\frac{2}{n_{\\mathrm{in}} + n_{\\mathrm{out}}}\\;\\text{（Xavier/tanh）}, \\qquad \\mathrm{Var}(W) = \\frac{2}{n_{\\mathrm{in}}}\\;\\text{（He/ReLU）}, \\qquad \\hat{h}_i = \\gamma \\frac{h_i - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} + \\beta',
        legend: [
          { symbol: '\\mathbf{h}^{(l)} + \\mathcal{F}(\\mathbf{h}^{(l)})', meaning: 'ResNet skip connection: creates an identity gradient highway (+1) during backpropagation, dramatically preventing vanishing gradients in deep networks' },
          { symbol: '\\mathrm{BN}\\text{ vs }\\mathrm{LN}', meaning: 'BatchNorm normalizes across the mini-batch (suited to CNN imagery; unstable at tiny batch sizes); LayerNorm normalizes across features of a single sample (standard for Transformers, GNNs, and variable-length sequences)' },
        ],
      },
    ],
    table: {
      headers: ['Supervised Model Comparison', 'Internal Training Mechanism', 'Extrapolation Behavior (See Interactive Lab ②)', 'Best-Suited Physical / Chemical Tasks'],
      rows: [
        ['Linear / Ridge / Lasso / PLS', 'Normal equations, SVD, coordinate descent (Lasso L1 soft-thresholding)', 'Extends linearly or polynomially (high-order polynomials blow up at edges)', 'Spectroscopy (PLS), interpretable small-descriptor physics models'],
        ['k-Nearest Neighbors (k-NN)', 'Distance lookup via KD-Tree / Ball-Tree (lazy learning)', 'Flattens to boundary neighbor averages', 'Low-dimensional local similarity search (distance collapses in high dimensions)'],
        ['SVM / SVR', 'Convex QP dual solved via SMO + kernel inner products', 'RBF kernel decays back toward zero (or intercept b) far from data', 'Small-to-medium high-dimensional features and fingerprints (Tanimoto)'],
        ['Decision Trees / RF / GBDT', 'Gini / variance-reduction splits (RF: parallel bagging; GBDT: residual boosting)', 'Strictly constant leaf value outside the training domain (cannot extrapolate!)', 'Tabular MI descriptors, heterogeneous variables, TreeSHAP interpretation'],
        ['Gaussian Process Regression (GPR)', 'Cholesky factorization O(N³) + marginal log-likelihood maximization', 'Smoothly reverts toward prior mean while uncertainty ±2σ widens', 'Small high-precision experiments, Bayesian Optimization (BO), Co-Kriging'],
        ['Neural Networks (MLP / Deep)', 'Mini-batch reverse-mode AD (VJP) + AdamW + LR schedule', 'Depends on activation (tanh saturates; ReLU extends piecewise-linearly)', 'Large datasets, images/graphs/spatial fields, differentiable physics (MLIP/PINN)'],
      ],
    },
  },

  'ml-adv-mi-rigor': {
    id: 'ml-adv-mi-rigor',
    title: 'MI-Specific Rigorous Validation (Scaffold / Group Splits), Applicability Domain (AD), and Multi-Objective Bayesian Optimization',
    paragraphs: [
      'Unlike standard vision or NLP benchmarks, chemical and materials datasets exhibit strong cluster structure—shared molecular scaffolds, identical research-group series, or single-instrument batches. Naive random k-fold CV leaks near-duplicate analogues into the test fold, leading to dramatic real-world failures where apparent R² = 0.90 plummets to 0.20 on novel chemistries.',
    ],
    formulas: [
      {
        label: 'Applicability Domain Metrics (Leverage h_* and Mahalanobis Distance D_M)',
        tex: 'h_* = \\mathbf{x}_*^\\top (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{x}_* > h_{\\mathrm{crit}} = \\frac{3(p+1)}{N}, \\qquad D_M(\\mathbf{x}_*) = \\sqrt{(\\mathbf{x}_* - \\boldsymbol{\\mu})^\\top \\boldsymbol{\\Sigma}^{-1} (\\mathbf{x}_* - \\boldsymbol{\\mu})}',
        legend: [
          { symbol: 'h_*', meaning: 'Leverage score; candidates exceeding critical threshold h_crit lie outside the Applicability Domain (AD) and must be flagged as extrapolations' },
          { symbol: 'D_M(\\mathbf{x}_*)', meaning: 'Mahalanobis distance from training distribution center; paired with GPR posterior σ(x_*) to detect out-of-distribution inputs' },
        ],
      },
      {
        label: 'Multi-Objective Bayesian Optimization (Expected Hypervolume Improvement, EHVI)',
        tex: '\\mathrm{EHVI}(\\mathbf{x}) = \\mathbb{E}_{\\mathbf{y} \\sim \\mathcal{N}(\\boldsymbol{\\mu}(\\mathbf{x}), \\boldsymbol{\\Sigma}(\\mathbf{x}))} \\left[ \\mathrm{HV}(\\mathcal{P} \\cup \\{\\mathbf{y}\\}) - \\mathrm{HV}(\\mathcal{P}) \\right]',
        legend: [
          { symbol: '\\mathrm{HV}(\\mathcal{P})', meaning: 'Hypervolume dominated by the current Pareto front P relative to a reference point—e.g., jointly optimizing high ionic conductivity, high mechanical strength, and low cost' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Rigorous MI Validation Protocols',
        text: 'Use Scaffold Split (grouping by Bemis–Murcko scaffolds) for organic molecules, Leave-One-Cluster-Out (LOCO) CV by composition family or space group for inorganic crystals, and Time-Split (training on past runs to predict future runs) for sequential lab logs.',
      },
      {
        lead: 'Physics Feature Engineering × Multiscale Integration',
        text: 'Pure SMILES or formulas struggle to learn physics from small datasets. Hybrid MI models injecting ab initio physical descriptors—COSMO-RS σ-moments, DFT HOMO/LUMO and adsorption energies, MD diffusivities and coordination numbers—into GBDT or GPR deliver the strongest small-data extrapolation reliability.',
      },
      {
        lead: 'Boundary Between SHAP Interpretation and Causality',
        text: 'SHAP faithfully explains model predictions, yet confounded experimental variables (e.g., always raising temperature and reaction time together) yield spurious attributions. Always cross-check SHAP findings against designed experiments (orthogonal arrays / LHS) or physical sensitivity analyses.',
      },
    ],
  },

  'ml-adv-transformer-physics': {
    id: 'ml-adv-transformer-physics',
    title: 'From Transformer Training Dynamics (Warmup Schedule) to Scientific Computing (Equivariant Graph Transformers & Operator Learning)',
    paragraphs: [
      'Vaswani et al. (2017, Sec. 5.3, Eq. 3) prevented gradient blowup in deep attention stacks (N = 6) by pairing Adam (β₁ = 0.9, β₂ = 0.98, ε = 10⁻⁹) with a Noam learning-rate schedule—ramping linearly over warmup_steps = 4,000 steps before decaying as 1/√step—alongside label smoothing (ε_ls = 0.1) and residual dropout (P_drop = 0.1).',
      'Mathematically, Self-Attention is a permutation-equivariant all-to-all set interaction, making it naturally suited to atomic point clouds (molecules/crystals) and FEM mesh node sets. Equivariant Graph Transformers (Equiformer, TorchMD-NET) incorporate interatomic distances and spherical harmonics as relative geometric biases, while Galerkin/Operator Transformers learn PDE solution operators—directly extending Vaswani et al.\'s architecture to physical symmetries.',
    ],
    formulas: [
      {
        label: 'Vaswani et al. (2017) Noam Warmup Learning-Rate Schedule (Eq. 3)',
        tex: '\\mathrm{lrate} = d_{\\mathrm{model}}^{-0.5} \\cdot \\min\\!\\left( \\mathrm{step\\_num}^{-0.5},\\; \\mathrm{step\\_num} \\cdot \\mathrm{warmup\\_steps}^{-1.5} \\right)',
        legend: [
          { symbol: '\\mathrm{warmup\\_steps} = 4000', meaning: 'Suppresses early gradient spikes until attention distributions stabilize, then decays smoothly as 1/√step' },
        ],
      },
    ],
  },

  'ml-adv-jordan-mitchell-theory': {
    id: 'ml-adv-jordan-mitchell-theory',
    title: 'Unified Theory of Sample Complexity × Computational Cost and Next-Generation Frontiers (Jordan & Mitchell, 2015)',
    paragraphs: [
      'Jordan & Mitchell (2015, Science) frame the theoretical frontier of machine learning as a unified trade-off between statistical sample complexity (how many observations are needed for error ε) and computational/communication complexity (how many FLOPs and bits are required). In the big-data regime, the "Time–Data Trade-off" dominates: rather than running expensive exact optimization on fixed data, ingesting more data with a simpler, cheaper algorithm (such as stochastic gradient descent, SGD) achieves the same statistical accuracy in less wall-clock time.',
    ],
    bullets: [
      {
        lead: 'Learning Under Distributed Communication and Privacy Constraints',
        text: 'Lower bounds on communication bit-rates across parallel clusters and optimal learning rates under Differential Privacy (protecting proprietary or personal data while retaining statistical accuracy) are pivotal for industrial deployment.',
      },
      {
        lead: 'Lifelong Learning and Human–AI Collaboration (Mixed-Initiative)',
        text: 'Moving beyond isolated single-task training toward lifelong continual transfer of physical/chemical representations and interactive mixed-initiative discovery—where human domain expertise and AI exploration mutually reinforce each other—represents the pinnacle of scientific ML.',
      },
    ],
  },

  'ml-adv-breiman-regression-adaboost': {
    id: 'ml-adv-breiman-regression-adaboost',
    title: 'Residual-Correlation Theorem for Regression Forests (Theorem 11.2) and the AdaBoost-as-Random-Forest Conjecture (Breiman, 2001)',
    paragraphs: [
      'Breiman (2001, Secs. 11–12) extended Random Forests to continuous regression, proving Strong-Law convergence (Theorem 11.1) and the residual-correlation bound PE*(forest) ≤ ρ̄ · PE*(tree) (Theorem 11.2): ensemble MSE compresses individual-tree MSE by the weighted correlation ρ̄ of tree residuals. Crucially for practice, in regression increasing candidate split features F raises ρ̄ only modestly while sharply lowering PE*(tree); therefore, larger F values (such as M/3 or 25 random linear combinations, Tables 6–7) outperform the smaller F ≈ √M or log₂ M + 1 defaults used in classification. Furthermore, injecting zero-mean Gaussian noise (std σ_y) into targets instead of bagging (Table 8) achieved the lowest error on Boston Housing and Ozone.',
      'In Sec. 7, Breiman further conjectured that AdaBoost\'s deterministic sample-weight dynamics w(k+1) = φ(w(k)) approach an ergodic invariant measure π(dw) at late iterations, rendering AdaBoost statistically equivalent to a Random Forest drawn over weight space (matching Breast Cancer test error: 2.91% AdaBoost vs. 2.94% weight-sampled forest)—illuminating why AdaBoost also resists overfitting across thousands of trees.',
    ],
    formulas: [
      {
        label: 'Breiman (2001) Regression Forest Convergence (Eq. 12) and Residual-Correlation Bound (Theorem 11.2, Eq. 14)',
        tex: 'PE^*(\\mathrm{forest}) \\le \\bar{\\rho}\\, PE^*(\\mathrm{tree}), \\qquad \\bar{\\rho} = \\frac{E_\\Theta E_{\\Theta\'}\\!\\left[\\rho(\\Theta,\\Theta\')\\,\\mathrm{sd}(\\Theta)\\,\\mathrm{sd}(\\Theta\')\\right]}{\\left(E_\\Theta\\,\\mathrm{sd}(\\Theta)\\right)^2}',
        legend: [
          { symbol: 'PE^*(\\mathrm{tree})', meaning: 'Expected squared error E_Θ E_{X,Y}(Y − h(X, Θ))² of a single tree; in regression, choosing moderately larger F to reduce this term dominates' },
        ],
      },
    ],
  },

  'ml-adv-nn-optimizers-architectures': {
    id: 'ml-adv-nn-optimizers-architectures',
    title: 'Mathematical Deepening of Deep Neural Networks: Reverse-Mode AD, Optimizers (AdamW vs. L-BFGS), Architectures, and Double Descent',
    paragraphs: [
      'Backpropagation is mathematically reverse-mode automatic differentiation propagating Vector–Jacobian Products (VJPs) from outputs back to inputs in a single pass (Baydin et al., 2018). Across L layers, layer-Jacobian singular values below 1 cause exponential gradient vanishing while values above 1 trigger explosion; ResNet identity shortcuts (centering Jacobian eigenvalues near I + ∂F/∂h), Pre-LayerNorm Transformers, and gradient clipping resolve this structurally.',
      'Among optimizers, Adam (Kingma & Ba, 2015) combines first-moment momentum m_t with adaptive second-moment scaling v_t, but naive L2 regularization couples undesirably with adaptive denominators; decoupling weight decay yields AdamW (Loshchilov & Hutter, 2019), the de facto standard for deep learning, Transformers, and MLIPs. For PINNs and high-precision small-scale regression, two-stage Adam → L-BFGS hybrid training combines global exploration with superlinear convergence. Moreover, modern overparameterized models exhibit "Double Descent," where test error drops again past the classical interpolation threshold.',
    ],
    formulas: [
      {
        label: 'AdamW (Decoupled Weight Decay) Update Rule (Kingma & Ba, 2015; Loshchilov & Hutter, 2019)',
        tex: 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t, \\qquad v_t = \\beta_2 v_{t-1} + (1-\\beta_2)g_t^2, \\qquad \\theta_t = \\theta_{t-1} - \\eta\\left(\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} + \\lambda \\theta_{t-1}\\right)',
        legend: [
          { symbol: '\\hat{m}_t, \\hat{v}_t', meaning: 'Bias-corrected first- and second-moment gradient estimates (typically β₁ = 0.9, β₂ = 0.999)' },
          { symbol: '\\lambda \\theta_{t-1}', meaning: 'Decoupled weight decay applied outside adaptive √v̂_t scaling (core innovation of AdamW)' },
        ],
      },
    ],
    table: {
      headers: ['Major Deep Neural Architecture', 'Core Operation & Inductive Bias', 'Training & Compute Considerations', 'Flagship Multiscale Scientific Applications'],
      rows: [
        ['MLP / ResNet-MLP', 'Fully connected layers + nonlinear activation + residual shortcuts', 'Suited to tabular/low-D coordinates; use Fourier features to overcome spectral bias', 'PINNs, HDNNP interatomic potentials, DeepONet Branch/Trunk networks'],
        ['CNN / U-Net', 'Translation-equivariant local weight sharing + multiscale pooling', 'Highly efficient on regular grids; requires adaptation for unstructured meshes or rotations', 'Microscopy analysis, 2D/3D regular-grid CFD surrogates, topology optimization'],
        ['RNN / LSTM / GRU', 'Sequential hidden-state update + forget/input gates for long memory', 'Sequential O(n) dependency limits GPU parallelization', 'Reaction-process time-series forecasting, path-dependent viscoelastic constitutive laws'],
        ['Transformer (Self-Attention)', 'O(1) all-to-all global coupling via Scaled Dot-Product Attention', 'Warmup + Cosine decay + Pre-LN + AdamW; watch O(n²) sequence scaling', 'SMILES reaction prediction, Equivariant Graph Transformers (Equiformer), physics foundation models'],
        ['GNN / MPNN / Equivariant GNN', 'Permutation-invariant node/edge message passing + E(3) tensor products', 'Excessive depth causes over-smoothing of node features', 'MPNN (molecules), CGCNN (crystals), NequIP/MACE (MLIP), MeshGraphNets (FEM)'],
        ['Generative Models (VAE / Diffusion)', 'Variational ELBO maximization / denoising score matching', 'Enables multimodal inverse design; preserving physical constraints/symmetries is key', 'De novo drug & stable crystal generation, protein structure prediction'],
      ],
    },
  },

  // =========================================================================
  // 5. surrogateTheory.ts (11 chapters; includes 6 shared with femTheory.ts)
  // =========================================================================
  'fem-beg-coupling-guide': {
    id: 'fem-beg-coupling-guide',
    title: 'Multiphysics Coupling (Weak vs. Strong Coupling) and Overview of Surrogate Deployment',
    paragraphs: [
      'In multiphysics FEM analyses such as COMSOL Multiphysics, determining whether two physical fields influence each other in one direction only (weak / one-way coupling) or form a mutual feedback loop (strong / two-way coupling) is the key to balancing accuracy against compute cost.',
    ],
    bullets: [
      {
        lead: 'One-Way Coupling (e.g., Isothermal Microwave → Heat Transfer)',
        text: 'Solving electromagnetics once to obtain the heat source Q(x) and passing it directly into the heat equation is fast, but becomes inaccurate whenever large temperature swings alter material properties.',
      },
      {
        lead: 'Two-Way Strong Coupling (e.g., Microwave ↔ Heat Transfer ↔ CFD with ε*(T) and μ(T))',
        text: 'Rising temperature shifts permittivity ε*(T), redistributing the electric field, while decreasing viscosity μ(T) accelerates Boussinesq natural convection—requiring simultaneous iterative convergence of electromagnetics, heat transfer, and fluid flow.',
      },
      {
        lead: 'When Surrogate Models Shine',
        text: 'Because one fully coupled FEM run takes tens of minutes to hours, optimizing 5,000 combinations of flow rate, power, tube diameter, and solvent composition to minimize hot spots becomes tractable by running only 50–200 Latin Hypercube Sampling (LHS) FEM cases and delegating exploration to GPR, POD-ROM, PINN, or FNO surrogates for >1,000× speedup.',
      },
    ],
  },

  'surr-beg-dace-piml': {
    id: 'surr-beg-dace-piml',
    title: 'Deterministic Computer Experiments (Sacks et al., 1989) and Three Pathways of Physics-Informed ML (Karniadakis et al., 2021)',
    paragraphs: [
      'The foundational paper of surrogate modeling—Design and Analysis of Computer Experiments (DACE) by Sacks, Welch, Mitchell, & Wynn (1989)—identified the decisive distinction between physical experiments and computer simulations. Because a deterministic FEM/CFD code returns identical outputs for identical inputs, random replication error is strictly zero. Consequently, classical experimental design principles (replication, randomization, blocking) are unnecessary; prediction error stems purely from systematic model approximation bias, making space-filling sampling (such as LHS) paired with exact interpolators (Kriging / Gaussian Process Regression) the gold standard.',
      'Systematizing modern Physics-Informed Machine Learning (PIML), Karniadakis et al. (2021, Nature Reviews Physics, Boxes 1–2) noted that most scientific engineering problems lie between the classical regime (abundant physics, sparse data) and pure big-data ML (abundant data, no physics)—namely "some data and some physics"—and classified physical integration into three pathways.',
    ],
    table: {
      headers: ['Physics Integration Pathway (Karniadakis et al., 2021 Box 2)', 'Mechanism', 'Representative Methods / Examples', 'Strengths & Trade-offs'],
      rows: [
        ['(1) Observational Bias', 'Implicitly learn physics from abundant physics-consistent simulation datasets or symmetry-augmented data', 'Supervised training of standard DNN / CNN / FNO / DeepONet', 'Most general to implement, but may violate physical laws under extrapolation'],
        ['(2) Inductive Bias', 'Embed symmetries, conservation laws, or divergence-free constraints strictly into network architecture', 'Streamfunction ψ guaranteeing ∇·u = 0, E(3)-equivariant GNNs, SympNet, FermiNet', 'Guarantees exact physical consistency and high data efficiency, but requires specialized architectures'],
        ['(3) Learning Bias', 'Add governing PDE residuals, boundary conditions, and initial conditions as soft penalty terms in the loss', 'PINNs (Raissi et al., 2019), physics-constrained operator learning', 'Flexibly applicable to arbitrary PDEs without meshes, but hard to optimize with no exact conservation guarantee'],
      ],
    },
    callout: {
      tone: 'emerald',
      title: 'Real-World Breakthroughs of PIML (Karniadakis et al., 2021 Figs. 2–5)',
      text: '(1) Hidden Fluid Mechanics (PINN) reconstructed 3D velocity and pressure fields solely from background-oriented schlieren (Tomo-BOS) temperature imagery above an espresso cup; (2) wall shear stress was recovered accurately from noisy 4D-flow MRI blood-flow scans; and (3) multifidelity learning combining low-fidelity FEM with sparse indentation experiments on 3D-printed Ti/Ni alloys slashed yield-stress error from >100% down to <5%—anchoring modern digital twins.',
    },
  },

  'surr-beg-multifidelity-concept': {
    id: 'surr-beg-multifidelity-concept',
    title: 'Acceleration Without Discarding High-Fidelity Physics: Three Multifidelity Strategies (Peherstorfer et al., 2018)',
    paragraphs: [
      'Relying solely on coarse meshes, simplified physics (RANS, potential flow, early-stopped solvers), or ML surrogates risks accumulating bias that compromises engineering safety margins. Peherstorfer, Willcox, & Gunzburger (2018, SIAM Review 60, 550–591) systematized multifidelity computing for "outer-loop" workflows—uncertainty propagation, statistical inference (inverse problems), and optimization—into three model-management strategies that leverage fast low-fidelity models while keeping true high-fidelity solvers in the loop to guarantee rigor.',
    ],
    table: {
      headers: ['Multifidelity Strategy (Peherstorfer et al., 2018 Fig. 3)', 'Mechanism (Role Division Between Low- and High-Fidelity Models)', 'Representative Algorithms'],
      rows: [
        ['(1) Adaptation', 'Iteratively corrects or updates the low-fidelity model using high-fidelity outputs acquired during optimization or inference', 'EGO, additive/multiplicative correction, trust-region optimization (first-order consistency), online adaptive ROM'],
        ['(2) Fusion', 'Statistically combines low- and high-fidelity outputs to achieve unbiasedness or variance reduction', 'Co-Kriging (Kennedy & O\'Hagan, 2000), Multifidelity Monte Carlo (MFMC control variates)'],
        ['(3) Filtering', 'Rapidly screens out unpromising candidates using the low-fidelity model, evaluating only promising ones at high fidelity', 'Two-stage Delayed Acceptance MCMC, Multifidelity Importance Sampling (MFIS)'],
      ],
    },
  },

  'fem-int-multiscale-bridge': {
    id: 'fem-int-multiscale-bridge',
    title: 'Multiscale Property Relay Blueprint: From Molecular Simulation (DFT / MD / COSMO) to Continuum FEM',
    table: {
      headers: ['Continuum Property Needed by FEM', 'Source Molecular Simulation Method', 'Formula / Extraction Protocol', 'Key Coupling Considerations'],
      rows: [
        ['Complex Permittivity ε*(ω, T)', 'MD (dipole moment correlation) or experimental interpolation', 'Laplace transform of total dipole M(t) autocorrelation function', 'Fit temperature dependence ε*(T) via polynomial/GPR for smooth FEM lookup'],
        ['Dynamic Viscosity μ(T) & Thermal Conductivity κ(T)', 'Equilibrium MD (Green–Kubo) or Non-Equilibrium NEMD', 'Time integral of off-diagonal pressure or heat-flux autocorrelation', 'For viscous liquids, long sampling or NEMD (Müller–Plathe) is more efficient'],
        ['Solubility, Phase Separation & Mixing Enthalpy', 'COSMO-RS / COSMO-SAC', 'Compute activity coefficients γ(x, T) and H^E from σ-profiles', 'Supply mass-transfer and phase-equilibrium boundary conditions for reactor/extraction FEM'],
        ['Reaction Rate Constant k(T) = A exp(−E_a/RT)', 'DFT (transition-state search) or MLIP-MD', 'Transition State Theory (TST) from activation free energy ΔG‡', 'Feed directly into reaction heat-generation and yield terms of CFD chemical reactors'],
      ],
    },
  },

  'surr-int-ego-jones': {
    id: 'surr-int-ego-jones',
    title: 'Global Optimization of Expensive Black-Box Functions: EGO, Model Diagnostics, and Functional ANOVA (Jones, Schonlau, & Welch, 1998)',
    paragraphs: [
      'Jones, Schonlau, & Welch (1998, J. Glob. Optim. 13, 455–492) elevated Sacks et al.\'s DACE stochastic process model—which captures spatially correlated errors via weighted distance d = Σ θ_h |x_h^(i) − x_h^(j)|^{p_h} to output BLUP prediction ŷ and variance s²—into Efficient Global Optimization (EGO). Greedily minimizing the surrogate surface ŷ(x) gets permanently trapped in local minima (e.g., x = 2.8, Fig. 8), whereas maximizing Expected Improvement E[I(x)] for I = max(f_min − Y, 0) autonomously jumps to unexplored global basins (x = 8.8, Fig. 11). To guarantee global maximization of multimodal E[I(x)], they derived a Branch-and-Bound solver based on αBB convex underestimators (Eq. 17).',
      'Equally valuable in practice are model validation diagnostics (Sec. 3) and functional ANOVA visualization (Sec. 5). Standardized leave-one-out (LOO) cross-validation residuals (y^(i) − ŷ_{−i}) / s_{−i} should fall within [−3, +3] alongside a linear normal Q-Q plot: on the 21-point Goldstein–Price function, raw Kriging exhibited systematic bias with residuals near 4, whereas log-transforming the response ln(y) brought all residuals inside [−3, +3] and dramatically improved accuracy (Figs. 6–7). Applying functional ANOVA to a 36-variable integrated-circuit simulation (120 runs) revealed that just two variables (T2: 19.1%, N2: 42.8%, interaction: 4.5%) accounted for 66.4% of total variance.',
    ],
    formulas: [
      {
        label: 'DACE Kriging Prediction & MSE (Eqs. 7, 9) and Closed-Form EGO Expected Improvement (Jones et al., 1998 Eq. 15)',
        tex: '\\hat{y}(\\mathbf{x}^*) = \\hat{\\mu} + \\mathbf{r}^\\top \\mathbf{R}^{-1}(\\mathbf{y} - \\mathbf{1}\\hat{\\mu}), \\qquad s^2(\\mathbf{x}^*) = \\sigma^2\\!\\left[1 - \\mathbf{r}^\\top \\mathbf{R}^{-1}\\mathbf{r} + \\frac{(1 - \\mathbf{1}^\\top \\mathbf{R}^{-1}\\mathbf{r})^2}{\\mathbf{1}^\\top \\mathbf{R}^{-1}\\mathbf{1}}\\right]',
      },
      {
        tex: '\\mathbb{E}[I(\\mathbf{x})] = (f_{\\min} - \\hat{y})\\,\\Phi\\!\\left(\\frac{f_{\\min} - \\hat{y}}{s}\\right) + s\\,\\phi\\!\\left(\\frac{f_{\\min} - \\hat{y}}{s}\\right)',
        legend: [
          { symbol: '\\theta_h, p_h \\in [1, 2]', meaning: 'Activity weight θ_h and smoothness exponent p_h of variable h, estimated from data via Maximum Likelihood (MLE)' },
          { symbol: 'n_{\\mathrm{init}} \\approx 10k', meaning: 'Practical rule of thumb for initial Latin Hypercube Sampling (LHS) points in k dimensions (2D: 21, 3D: 33, 6D: 65)' },
        ],
      },
    ],
    table: {
      headers: ['EGO Benchmark (Jones et al., 1998 Table I: 1% EI Stopping Criterion)', 'Dimension k / Initial LHS', 'Total Evaluations', 'Relative Error vs. True Global Optimum'],
      rows: [
        ['Branin function (3 global minima)', '2D / 21 pts', '28 runs', '0.2%'],
        ['Goldstein–Price function (with ln(y) transform)', '2D / 21 pts', '32 runs', '0.1%'],
        ['Hartman 3 function', '3D / 33 pts', '34 runs (38 with 2 consecutive stops)', '1.7% (0.5% with 2 consecutive stops)'],
        ['Hartman 6 function', '6D / 65 pts', '84 runs (121 with 2 consecutive stops)', '1.9% (0.6% with 2 consecutive stops)'],
      ],
    },
    callout: {
      tone: 'amber',
      title: 'Two Major Practical Pitfalls of EGO (Jones et al., 1998 Secs. 4.3 & 6)',
      text: '(1) Underestimation in the 1% stopping rule: treating plug-in MLE hyperparameters as exact underestimates predictive standard deviation s, and one-step EI underestimates multi-step improvement potential. (2) Ill-conditioning of correlation matrix R: as late-stage samples cluster tightly around the optimum, R approaches singularity, requiring numerical stabilization such as SVD truncation of tiny singular values.',
    },
  },

  'surr-int-cokriging-kennedy': {
    id: 'surr-int-cokriging-kennedy',
    title: 'Statistically Fusing Cheap Coarse Models with Sparse Fine Models: Autoregressive Co-Kriging (Kennedy & O\'Hagan, 2000)',
    paragraphs: [
      'When a fine-mesh FEM run requires 1–3 days while a coarse-mesh version runs 36× faster, Kennedy & O\'Hagan (2000, Biometrika 87, 1–13) established rigorous Bayesian fusion across code fidelities. Assuming the Markov property cov{z_t(x), z_{t−1}(x\') | z_{t−1}(x)} = 0 (for x\' ≠ x) yields the concise autoregressive model z_t(x) = ρ_{t−1} z_{t−1}(x) + δ_t(x) (Eq. 2). Choosing nested experimental designs (D_t ⊆ D_{t−1}) factorizes the full likelihood independently across levels (Eqs. 8–9), enabling low-cost estimation of scaling factor ρ_{t−1} and discrepancy GP δ_t.',
      'On a 10D hydrocarbon reservoir FEM benchmark (180-point LHS, 135 validation points), Co-Kriging with only 45 coarse runs + 7 fine runs (costing just 1.25 extra fine-run equivalents) estimated ρ̂₁ = 0.71 and achieved prediction RMSE 29.9 (32.3 via coarse surrogate ẑ₁)—far outperforming 7 fine runs alone (RMSE 51.3) and matching 15 fine runs (RMSE 29.2), effectively saving ~8 multi-day FEM simulations. Crucially, naively fixing ρ₁ = 1 (simple difference modeling) degraded RMSE to 52.4—worse than fine runs alone. For multilevel meshes, their Cumulative Roughness Model (Sec. 5) further lowered 3-level test RMSE to 1.19 vs. 1.44 (autoregressive) and 1.54 (fine alone).',
    ],
    formulas: [
      {
        label: 'Autoregressive Co-Kriging Model (Kennedy & O\'Hagan, 2000 Eq. 2) and Cumulative Roughness Covariance (Eq. 12)',
        tex: 'z_t(\\mathbf{x}) = \\rho_{t-1}\\, z_{t-1}(\\mathbf{x}) + \\delta_t(\\mathbf{x}), \\qquad D_t \\subseteq D_{t-1} \\;\\text{（ネスト実験計画）}',
      },
      {
        tex: '\\mathrm{cov}\\!\\left(z(\\mathbf{x}, t), z(\\mathbf{x}, t\')\\right) = \\frac{\\sigma_d^2}{k\\delta}\\left\\{1 - \\exp(-k\\delta\\, t^*)\\right\\}, \\qquad t^* = \\min(t, t\')',
        legend: [
          { symbol: '\\rho_{t-1}', meaning: 'Cross-fidelity scaling factor (fixing ρ = 1 is dangerous; estimating ρ̂₁ = 0.71 from data drove major reservoir-model gains)' },
          { symbol: '\\delta_t(\\mathbf{x})', meaning: 'Independent Gaussian process capturing systematic discrepancy (bias) between low- and high-fidelity models' },
        ],
      },
    ],
  },

  'surr-int-kriging-pinn': {
    id: 'surr-int-kriging-pinn',
    title: 'Exact DACE Kriging Interpolation (Sacks et al., 1989) and Continuous / Discrete PINNs (Raissi et al., 2019)',
    paragraphs: [
      'Sacks et al. (1989) modeled deterministic simulator outputs Y(x) as a regression trend plus a stationary Gaussian process Z(x), deriving the Best Linear Unbiased Predictor (BLUP, Eq. 7) and prediction MSE (Eq. 8). On a 6D circuit simulator (only 32 training runs, 100 test points), Kriging achieved RMSE 0.122 (max error 0.458), whereas a 28-term quadratic polynomial response surface reached only RMSE 0.674 (max error 1.71)—demonstrating that polynomial response surfaces offer merely 18–27% the data efficiency of Kriging.',
      'Meanwhile, Raissi, Perdikaris, & Karniadakis (2019) introduced Physics-Informed Neural Networks (PINNs) for both forward PDE solving and inverse parameter discovery (identifying unknown PDE parameters λ from data), establishing two architectures: (1) Continuous-time PINNs minimizing automatic-differentiation PDE residuals f := u_t + N[u; λ] at spatiotemporal collocation points (Eqs. 3–4), and (2) Discrete-time implicit Runge–Kutta PINNs outputting up to q = 100–500 RK stages simultaneously (Eqs. 7–11). On 2D Navier–Stokes cylinder wake flow (Re = 100), using just 1% of grid velocity data (5,000 points, zero pressure data), PINNs identified unknown coefficients λ₁, λ₂ within 0.078% / 4.67% error while reconstructing the entire pressure field.',
    ],
    formulas: [
      {
        label: 'Continuous-Time PINN Loss (Raissi et al., 2019 Eqs. 3–4) and 2D Incompressible NS Streamfunction Formulation (Sec. 4.1.1)',
        tex: '\\mathrm{MSE} = \\mathrm{MSE}_u + \\mathrm{MSE}_f = \\frac{1}{N_u}\\sum_{i=1}^{N_u}|u(t_u^i,x_u^i)-u^i|^2 + \\frac{1}{N_f}\\sum_{i=1}^{N_f}|f(t_f^i,x_f^i)|^2, \\qquad u = \\psi_y, \\; v = -\\psi_x',
        legend: [
          { symbol: 'u=\\psi_y, v=-\\psi_x', meaning: 'Predicting streamfunction ψ guarantees exact incompressibility ∇·u = u_x + v_y ≡ 0 via automatic differentiation (inductive bias)' },
        ],
      },
    ],
    callout: {
      tone: 'amber',
      title: 'Crucial Practical Guidance From the Original Authors (Raissi et al., 2019 Sec. 5)',
      text: 'Raissi et al. explicitly state that PINNs should not be viewed as replacements for decades-mature classical FEM or spectral forward solvers. When geometry and boundary conditions are fully known, FEM remains fastest and most accurate; PINNs excel at inverse problems from sparse noisy measurements, unknown-property identification, and data assimilation with incomplete boundary conditions.',
    },
  },

  'surr-adv-pmor-benner': {
    id: 'surr-adv-pmor-benner',
    title: 'Mathematical Framework of Projection-Based Parametric Model Order Reduction (PMOR): POD, BT, IRKA, DEIM, and Grassmann Manifolds (Benner, Gugercin, & Willcox, 2015)',
    paragraphs: [
      'Benner, Gugercin, & Willcox (2015, SIAM Review 57, 483–531) provide the definitive survey of Projection-Based Model Order Reduction (PMOR), compressing million-DOF (n ~ 10⁶) parametric PDE dynamical systems E(p)ẋ = A(p)x + B(p)u onto a low-dimensional subspace V ∈ ℝ^{n×r} (r ≪ n) while preserving physical structure and error bounds. Enforcing Petrov–Galerkin orthogonality Wᵀ(EVẋ_r − AVx_r − Bu) = 0 produces an r × r reduced system E_r ẋ_r = A_r x_r + B_r u.',
      'Decoupling online runtime from full dimension n relies on affine parameter decompositions A(p) = A₀ + Σ f_i(p) A_i; for nonlinear or non-affine terms, hyper-reduction via EIM / DEIM (Discrete Empirical Interpolation Method, Eqs. 2.13–2.15) evaluates nonlinearities only at sparse "magic points." Because naive linear interpolation between local bases V(p_i) fails (e.g., averaging V₁ and V₂ = −V₁ collapses to zero), geometric interpolation via Log/Exp maps on the tangent space of the Grassmann manifold (Eqs. 4.5–4.11) or orthogonal Procrustes alignment (Eqs. 4.12–4.18) is employed.',
    ],
    formulas: [
      {
        label: 'Petrov–Galerkin Projection (Eqs. 2.4–2.6), DEIM Oblique Projection (Eq. 2.14), and Balanced Truncation H∞ Bound (Eq. 3.16)',
        tex: '\\mathbf{E}_r(\\mathbf{p}) = \\mathbf{W}^\\top \\mathbf{E}(\\mathbf{p}) \\mathbf{V}, \\qquad \\mathbf{A}_r(\\mathbf{p}) = \\mathbf{W}^\\top \\mathbf{A}(\\mathbf{p}) \\mathbf{V}, \\qquad \\tilde{\\mathbf{a}}(\\mathbf{p}) = \\boldsymbol{\\Phi}(\\mathbf{Z}^\\top \\boldsymbol{\\Phi})^{-1}\\mathbf{Z}^\\top \\mathbf{a}(\\mathbf{p})',
      },
      {
        tex: '\\|\\mathbf{H} - \\mathbf{H}_r\\|_{\\mathcal{H}_\\infty} \\le 2\\sum_{i=r+1}^{n} \\eta_i \\;\\text{（BT 誤差上界）}, \\qquad \\frac{\\sum_{i=1}^{r}\\sigma_i^2}{\\sum_{i=1}^{n_s}\\sigma_i^2} > \\kappa \\;\\text{（POD エネルギー基準：例 }99.9\\%\\text{）}',
        legend: [
          { symbol: '\\eta_i,\\; \\sigma_i', meaning: 'Hankel singular values η_i of Balanced Truncation (BT) and snapshot-matrix SVD singular values σ_i of POD' },
          { symbol: '\\mathbf{Z}^\\top \\mathbf{a}(\\mathbf{p})', meaning: 'DEIM selection matrix Z evaluates nonlinear terms at only m selected indices instead of full dimension n, eliminating O(n) complexity' },
        ],
      },
    ],
    table: {
      headers: ['Three PMOR Basis-Generation Families & Industrial Benchmarks (Benner et al., 2015 Secs. 1.3 & 3)', 'Mathematical Guarantees & Strengths', 'Industrial Deployments & Speedups'],
      rows: [
        ['Rational Tangential Interpolation / IRKA (Krylov, Theorem 3.1)', 'Two-sided projection matches not only transfer functions but also parameter gradients ∇_p H and frequency derivatives H\' with zero derivative computations; H₂-optimal', 'Bosch EV motor thermal model (7–13 parameters): 300–500× speedup'],
        ['Balanced Truncation (Sec. 3.2)', 'Uses reachability/observability Gramians P, Q to guarantee asymptotic stability and a rigorous a priori H∞ error bound', 'Certified reduction of large linear control systems, circuits, and MEMS resonators'],
        ['POD (Proper Orthogonal Decomposition) + DEIM / Local Interpolation', 'Directly applicable to general nonlinear PDEs; extracts L₂-optimal spatial basis from snapshot SVD', 'Batch chromatography (54×), full F-16 aeroelasticity (2M CFD → r = 90, damping error <10%), 3D contaminant inverse problem (1M → 800, 3,000×), coronary bypass FSI (28–450×), nuclear reactor neutronics (133,810 DOFs → 30,000× at 10⁻⁴ accuracy)'],
      ],
    },
    callout: {
      tone: 'rose',
      title: 'The Fundamental Barrier of PMOR: Diffusion- vs. Advection-Dominated PDEs (Kolmogorov n-Width)',
      text: 'In heat conduction and elliptic diffusion PDEs, singular values σ_i decay exponentially so r = 3–10 modes capture 99.9% of energy. Conversely, moving shocks and advection-dominated transport exhibit slow singular-value decay, demanding large linear subspaces V (compare diffusion vs. advection directly in Interactive Lab Tab ③). Note also that general parametric projection does not automatically preserve stability of the full system.',
    },
  },

  'surr-adv-mfmc-peherstorfer': {
    id: 'surr-adv-mfmc-peherstorfer',
    title: 'Mathematical Guarantees of Multifidelity Computing: MFMC Control Variates, Trust-Region Optimization, and Two-Stage MCMC (Peherstorfer et al., 2018)',
    paragraphs: [
      'A centerpiece of Peherstorfer, Willcox, & Gunzburger (2018) is Multifidelity Monte Carlo (MFMC, Sec. 3.2, Eqs. 3.9–3.16), which optimally combines high-fidelity evaluations with k low-fidelity models. Regardless of how large the systematic bias of a low-fidelity model is, the control-variate estimator s̄^MF remains strictly unbiased with respect to the high-fidelity model while dramatically slashing variance whenever correlation ρ_i is high. Closed-form sample allocation ratios r_i and optimal weights α_i* minimize variance under total budget p, yielding an exact condition (Eq. 3.16) guaranteeing speedup over standard MC.',
      'Rigorous guarantees also cover the other two outer loops: (1) for statistical inference (inverse problems), Two-Stage Delayed Acceptance MCMC (Alg. 4.2) screens rejections using the low-fidelity model while preserving exact posterior invariance (with adaptive two-stage bounds d_Hell ≤ ε); (2) for optimization, enforcing first-order consistency (matching values and gradients) within a Trust-Region framework (Alg. 5.1) rigorously guarantees global convergence to a high-fidelity optimum. In closing (Sec. 6), the authors caution that nearly all multifidelity schemes treat the high-fidelity model as absolute ground truth, overlooking model inadequacy relative to physical reality.',
    ],
    formulas: [
      {
        label: 'MFMC Unbiased Estimator, Optimal Sample Ratio r_i, and Exact Speedup Condition (Peherstorfer et al., 2018 Eqs. 3.9, 3.13–3.16)',
        tex: '\\bar{s}^{\\mathrm{MF}} = \\bar{s}_{m_0}^{\\mathrm{hi}} + \\sum_{i=1}^{k} \\alpha_i\\!\\left(\\bar{s}_{m_i}^{(i)} - \\bar{s}_{m_{i-1}}^{(i)}\\right), \\qquad \\alpha_i^* = \\rho_i \\frac{\\sigma_{\\mathrm{hi}}}{\\sigma_i}, \\qquad r_i = \\sqrt{\\frac{c_{\\mathrm{hi}}(\\rho_i^2 - \\rho_{i+1}^2)}{c_{\\mathrm{lo}}^{(i)}(1 - \\rho_1^2)}}',
      },
      {
        tex: '\\frac{e(\\bar{s}^{\\mathrm{MF}})}{e(\\bar{s}^{\\mathrm{MC}})} = \\left(\\sqrt{1 - \\rho_1^2} + \\sum_{i=1}^{k}\\sqrt{\\frac{c_{\\mathrm{lo}}^{(i)}}{c_{\\mathrm{hi}}}(\\rho_i^2 - \\rho_{i+1}^2)}\\right)^2 < 1',
        legend: [
          { symbol: '\\rho_i,\\; c_{\\mathrm{lo}}^{(i)}/c_{\\mathrm{hi}}', meaning: 'Correlation coefficient and cost ratio between low-fidelity model i and high-fidelity model (e.g., ρ₁ = 0.99 and cost ratio 1/100 reduce variance ~20×, giving a 20× speedup)' },
        ],
      },
    ],
  },

  'surr-adv-deeponet-fno-spectral': {
    id: 'surr-adv-deeponet-fno-spectral',
    title: 'Two Landmark Neural Operators (DeepONet: Lu et al., 2021 / FNO: Li et al., 2021) and Spectral Bias',
    paragraphs: [
      'Whereas PINNs must retrain for each fixed boundary/initial condition to learn a single solution function u(x, t), neural operators learn the entire solution operator G mapping input functions u to PDE solutions G(u), enabling millisecond inference for novel conditions. Unstacked DeepONet (Lu et al., 2021, Nature Machine Intelligence) uses a Branch/Trunk inner product to reach MSE ~10⁻⁵ from just 100 input functions on nonlinear reaction–diffusion systems, while revealing that out-of-distribution (OOD) error grows exponentially with the 2-Wasserstein distance W₂ between input spaces.',
      'Fourier Neural Operator (FNO; Li et al., 2021, ICLR) applies FFT (O(n log n)) to multiply low-frequency Fourier modes k_max (e.g., 12 modes) by learned complex weights R_φ, while a local linear bypass W handles non-periodic boundaries. Achieving zero-shot super-resolution (trained on 64×64×20 and evaluated on 256×256×80) and 0.005 s per inference (440–1,000× speedup), FNO compressed a 30,000-sample Bayesian inverse MCMC run from >18 hours to 2.5 minutes.',
    ],
    formulas: [
      {
        label: 'DeepONet (Lu et al., 2021 Eq. 2) and FNO Spectral Integral Layer (Li et al., 2021 Eqs. 2, 4)',
        tex: 'G(u)(y) \\approx \\sum_{k=1}^{p} b_k\\!\\left(u(x_1),\\dots,u(x_m)\\right)\\, t_k(y) + b_0, \\qquad v_{t+1}(x) = \\sigma\\!\\left(W v_t(x) + \\mathcal{F}^{-1}\\!\\left(R_\\phi \\cdot (\\mathcal{F} v_t)\\right)(x)\\right)',
      },
    ],
  },

  'surr-adv-meshgraphnets': {
    id: 'surr-adv-meshgraphnets',
    title: 'Direct Learning on Unstructured FEM Meshes, Contact, and Adaptive Remeshing: MeshGraphNets (Pfaff et al., 2021)',
    paragraphs: [
      'Although FNO (Li et al., 2021) excels on regular grids, practical FEM/CFD solvers (COMSOL, ArcSim, SU2) modeling complex CAD geometries, boundary layers, and large deformations require unstructured meshes spanning orders of magnitude in element size (e.g., 2×10⁻⁴ m to 3.5 m on Airfoil). MeshGraphNets (Pfaff, Fortunato, Sanchez-Gonzalez, & Battaglia, 2021, ICLR / arXiv:2010.03409v4) learns continuum physics directly on unstructured meshes via an Encode–Process–Decode GNN (L = 15 message-passing steps, latent dimension 128, 2-layer ReLU + LayerNorm + residuals) operating simultaneously over mesh-space edges E^M and world-space proximity edges E^W.',
      'To automate dynamic local refinement, MeshGraphNets also integrates learned adaptive remeshing (Eq. 2), predicting a 2×2 sizing-field tensor S(u) per node to drive edge splitting, flipping, and collapsing under u_ijᵀ S_ij u_ij ≤ 1. Trained purely with one-step supervised loss plus small Gaussian input noise (γ = 0.1), it achieved stable rollouts up to 40,000 steps from 400-step training trajectories, plus zero-shot generalization from 2,000 training nodes to 20,000-node windsocks (10× larger) and unseen high angles of attack (±25° → ±35°) and Mach numbers (0.7–0.9).',
    ],
    table: {
      headers: ['MeshGraphNets Quantitative Benchmarks (Pfaff et al., 2021 Table 1 & A.5.1)', 'Reference Solver', 'V100 GPU Inference vs. Reference Solver', 'Speedup (Same-CPU Ratio)'],
      rows: [
        ['Airfoil (compressible flow; edge lengths 2×10⁻⁴–3.5 m)', 'SU2 CFD', '38 ms vs. 11,015 ms', '289× (CPU 22×)'],
        ['FlagSimple (cloth fluttering in wind; fixed mesh)', 'ArcSim', '19 ms vs. 4,090 ms', '215×'],
        ['DeformingPlate (3D hyperelastic solid + rigid contact)', 'COMSOL FEM', '33 ms vs. 2,893 ms', '89× (CPU 4×)'],
        ['CylinderFlow (2D incompressible Kármán vortex street)', 'COMSOL CFD', '23 ms vs. 820 ms', '35× (CPU 4×)'],
        ['FlagDynamic / SphereDynamic (dynamic remeshing + self-collision)', 'ArcSim', '81 ms / 138 ms', '31× / 11.5×'],
      ],
    },
    callout: {
      tone: 'amber',
      title: 'Essential Design Elements and Surprising Findings From Ablations (Pfaff et al., 2021 Fig. 5)',
      text: '(1) Removing dynamic World Edges (proximity threshold r_W) breaks contact/self-collision handling, worsening RMSE by +51% on FlagDynamic and +92% on SphereDynamic; (2) removing relative coordinate encoding destroys translation invariance, raising Airfoil RMSE from 11.5 to 26.5; (3) regular-grid CNNs (128×128 U-Net) lose in accuracy even with 4× more cells over a 16× smaller region; and (4) feeding multi-step history frames (h = 2–5) degrades accuracy via overfitting—h = 0/1 is optimal.',
    },
  },

  // =========================================================================
  // 6. pimlTheory.ts (6 chapters)
  // =========================================================================
  'piml-beg-what': {
    id: 'piml-beg-what',
    title: 'What Is Physics-Informed Machine Learning (PIML)? — Why "Physics × AI" Is Essential',
    paragraphs: [
      'Purely data-driven AI models (standard neural networks or decision trees) deliver extraordinary accuracy when interpolating dense training data, yet routinely violate fundamental principles—mass conservation, energy conservation, equations of motion—when extrapolating into data-sparse regimes or unseen operating conditions.',
      'Physics-Informed Machine Learning (PIML; Karniadakis et al., 2021; Cuomo et al., 2022) embeds centuries of accumulated PDEs, conservation laws, and symmetries directly into training objectives or architectures, unlocking three breakthroughs: (1) high accuracy from sparse experimental or simulation data, (2) physically consistent extrapolation, and (3) inverse discovery of unknown physical parameters or governing equations directly from observations. As tracked by Cuomo et al. (2022, Fig. 1), PINN publications surged explosively from ~30 papers in 2018 (1D nonlinear Schrödinger) to ~100 in 2019 (Euler), ~600 in 2020 (Navier–Stokes), and ~1,300 in 2021 (coupled fluid–thermal physics).',
      'Cuomo et al. (2022, Fig. 2) organize a PINN into three modular blocks: (1) a Neural Network approximator mapping spatiotemporal coordinates z = (x, t) to solution û_θ(z); (2) a Physics-Informed block computing PDE residuals r_F, boundary residuals r_B, and data loss via automatic differentiation; and (3) a Feedback Optimizer updating weights θ via two-stage Adam (global search) → L-BFGS-B (high-precision local convergence). Non-dimensionalizing and scaling input coordinates near [0, 1] is essential to prevent saturation of smooth activations such as tanh or Swish.',
    ],
    table: {
      headers: ['Four Pillars of PIML', 'How Physics Is Embedded', 'Seminal References', 'Best-Suited Scientific / Engineering Tasks'],
      rows: [
        ['PINNs (Physics-Informed NNs)', 'Adds PDE residuals and boundary conditions as loss penalties (learning bias)', 'Lagaris (1998) / Raissi (2019) / Wang (2021) / Cuomo (2022)', 'Inverse problems from sparse lab data, unknown parameter estimation, pressure reconstruction'],
        ['PI-DeepONet / FNO (Operator Learning)', 'Incorporates PDE residuals into function-space operators with zero or minimal labeled data', 'Lu (2021) / Li (2021) / Wang et al. (2021)', 'Millisecond real-time prediction across families of PDEs with varying BCs and parameters'],
        ['Hamiltonian NN / Equivariant GNN (Inductive Bias)', 'Hard-codes Hamilton\'s canonical equations or E(3) symmetries directly into network structure', 'Greydanus et al. (2019) / Batzner et al. (2022)', 'Long-horizon conservative dynamics and atomistic molecular simulation'],
        ['SINDy (Sparse Equation Discovery)', 'Applies STLSQ / L1 sparse regression over candidate function libraries to extract ODEs/PDEs', 'Brunton, Proctor, & Kutz (2016, PNAS)', 'Moving beyond black boxes to discover human-readable governing equations directly from data'],
      ],
    },
  },

  'piml-beg-history-hardbc': {
    id: 'piml-beg-history-hardbc',
    title: 'Its True Origin Was 1998! Lagaris et al.\'s Hard Boundary Conditions (Hard-BC) vs. Classical FEM',
    paragraphs: [
      'Solving differential equations with neural networks did not begin with 2019 PINNs. Already in 1998, Lagaris, Likas, & Fotiadis (IEEE Trans. Neural Networks, 9(5), 987–1000 / arXiv:physics/9705023) pioneered a landmark framework that enforces boundary conditions strictly by construction ("hard constraints") rather than approximating them via soft loss penalties.',
      'Their trial-solution ansatz is remarkably clean: Ψ_t(x) = A(x) + F(x, N(x, p)). The first term A(x) contains no trainable parameters and satisfies every boundary/initial condition exactly, while the second term F(x, N) vanishes identically on the boundary (e.g., x(1 − x)·N(x, p) on [0, 1]). This converts the problem into unconstrained optimization free of boundary violations, letting the neural network N focus exclusively on satisfying the interior differential equation.',
      'Astonishingly, Lagaris et al. (1998, Table 1) trained a tiny 1-hidden-layer network with just 10 sigmoid units (only 40 total parameters for 2D PDEs!) via BFGS and beat a 1,369-DOF (18×18 biquadratic) Galerkin FEM by ~30× in off-grid interpolation accuracy (5×10⁻⁷ vs. 1.5×10⁻⁵).',
    ],
    callout: {
      tone: 'emerald',
      title: 'Beginner Takeaway: Soft Constraints (Vanilla PINNs) vs. Hard Constraints (Lagaris 1998 / PCNN)',
      text: 'Because crafting analytical A(x) and distance functions F(x, N) manually on intricate 3D CAD shapes is difficult, soft boundary penalties became standard in modern PINNs. Yet soft penalties suffer gradient competition between PDE and boundary losses ("gradient pathology"), so enforcing hard constraints wherever feasible—such as simple geometries or streamfunctions—remains one of the strongest practical techniques today.',
    },
  },

  'piml-int-pinn-hnn-sindy': {
    id: 'piml-int-pinn-hnn-sindy',
    title: 'Governing Equations and Seminal Benchmarks of PINNs, Hamiltonian NNs (Greydanus 2019), and SINDy (Brunton 2016)',
    paragraphs: [
      'At the heart of PINNs is exact evaluation of partial derivatives ∂u_θ/∂t and ∂²u_θ/∂x² via automatic differentiation (AD) to penalize PDE residuals in the loss (Raissi et al., 2019). Soft loss constraints alone, however, cannot strictly guarantee long-term energy conservation.',
      'Hamiltonian Neural Networks (HNN; Greydanus, Dzamba, & Yosinski, 2019, NeurIPS / arXiv:1906.01563) predict a scalar Hamiltonian H_θ(q, p) instead of raw time derivatives, computing the symplectic gradient S_H = (∂H_θ/∂p, −∂H_θ/∂q) inside the computational graph (Eqs. 2–3). In Table 1, despite matching baseline NNs in single-step train/test loss on an ideal mass-spring (37 vs. 36 ×10⁻³), HNN reduced long-horizon energy MSE from 170 to 0.38 (~447× improvement) and from 6.3×10⁴ to 39 (~1,600× improvement) on two-body gravitation. On video-based Pixel Pendulum, pairing an Autoencoder + HNN with a canonical-coordinate auxiliary loss L_CC (Eq. 7) cut energy error 62-fold (9.3 → 0.15). HNNs preserve exact time reversibility via Liouville\'s theorem and even enable counterfactual energy-injection rollouts along the Riemannian gradient R_H = (∂H/∂q, ∂H/∂p) (Sec. 6, Fig. 5)—though as shown on real pendulum measurements (Schmidt & Lipson data, p. 5), standard HNNs assume conservation and cannot model friction/dissipation alone without explicit dissipative extensions.',
      'Meanwhile, SINDy (Brunton, Proctor, & Kutz, 2016, PNAS 113(15), 3932–3937) moves beyond "Keplerian curve-fitting" toward discovering generalizable "Newtonian governing laws" directly from trajectory data. Applying Sequential Thresholded Least Squares (STLSQ) or L1 regression over a candidate library Θ(X)—augmented with Total Variation Regularized differentiation (Chartrand, 2011) and optimal singular-value hard thresholding 4/√3 (Gavish & Donoho, 2014) for noisy data, plus state extensions for bifurcation parameters μ (μ̇ = 0), control inputs u(t) (SINDYc), and time t (ṫ = 1)—SINDy identified: (1) chaotic Lorenz coefficients within 0.03% from a 5th-order polynomial library (Fig. 1); (2) the quadratic mean-field slow manifold z = x² + y² of 2D Re = 100 cylinder wake flow (Noack et al., 2003, originally requiring ~30 years of expert analysis) from POD + shift modes (Fig. 2, Eq. 8); and (3) logistic-map and 2D Hopf bifurcation cascades within 0.1% (Fig. 3, Eq. 9). Pages 3936–3937 note three vital caveats: (1) naive finite differences amplify measurement noise (requiring TVR or weak-form integrals); (2) trajectories must include transients starting off the slow manifold to avoid spurious cubic terms; and (3) success depends strongly on suitable coordinates and sparse bases (using POD or time-delay coordinates). Likewise, HNNs generalize to Lagrangian NNs (LNNs) when canonical momenta are non-trivial, and Dissipative / Port-Hamiltonian NNs for non-conservative systems.',
    ],
    formulas: [
      {
        label: 'Composite PINN Loss (Learning Bias) and In-Graph Hamiltonian NN Loss (Greydanus et al., 2019 Eqs. 2–3)',
        tex: '\\mathcal{L}_{\\mathrm{PINN}}(\\theta) = \\mathcal{L}_{\\mathrm{data}} + \\lambda_{\\mathrm{PDE}}\\,\\frac{1}{N_f}\\sum_{i=1}^{N_f}\\left|\\frac{\\partial u_\\theta}{\\partial t} + \\mathcal{N}[u_\\theta; \\boldsymbol{\\lambda}]\\right|^2 + \\lambda_{\\mathrm{BC}}\\,\\mathcal{L}_{\\mathrm{BC}}',
      },
      {
        tex: '\\mathcal{L}_{\\mathrm{HNN}} = \\left\\|\\frac{\\partial H_\\theta}{\\partial \\mathbf{p}} - \\dot{\\mathbf{q}}\\right\\|_2 + \\left\\|\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}} + \\dot{\\mathbf{p}}\\right\\|_2 \\quad\\Rightarrow\\quad \\frac{d H_\\theta}{dt} = \\frac{\\partial H_\\theta}{\\partial \\mathbf{q}}\\frac{\\partial H_\\theta}{\\partial \\mathbf{p}} - \\frac{\\partial H_\\theta}{\\partial \\mathbf{p}}\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}} \\equiv 0',
        legend: [
          { symbol: '\\mathbf{S}_H = (\\partial H_\\theta/\\partial \\mathbf{p},\\,-\\partial H_\\theta/\\partial \\mathbf{q})', meaning: 'Symplectic gradient structurally guaranteeing exact energy conservation and time reversibility (requires dissipative extensions for frictional systems)' },
          { symbol: '\\mathcal{L}_{\\mathrm{CC}} = \\|z_p^t - (z_q^t - z_q^{t+1})\\|_2', meaning: 'Canonical-coordinate auxiliary loss in Pixel Pendulum (Eq. 7) aligning latent variables to canonical pairs, cutting energy error 62×' },
        ],
      },
      {
        label: 'SINDy (Brunton et al., 2016 PNAS Eqs. 1–6): Automated Discovery of Governing Equations via Sparse Regression',
        tex: '\\dot{\\mathbf{X}} = \\mathbf{\\Theta}(\\mathbf{X})\\,\\mathbf{\\Xi} + \\eta\\mathbf{Z}, \\qquad \\min_{\\boldsymbol{\\xi}_k} \\frac{1}{2}\\left\\|\\dot{\\mathbf{X}}_k - \\mathbf{\\Theta}(\\mathbf{X})\\boldsymbol{\\xi}_k\\right\\|_2^2 + \\lambda \\|\\boldsymbol{\\xi}_k\\|_1',
        legend: [
          { symbol: '\\mathbf{\\Theta}(\\mathbf{X})', meaning: 'Candidate function library (polynomials, trigonometric terms, etc.); STLSQ iteratively zeros sub-threshold coefficients to isolate true active terms' },
        ],
      },
    ],
    table: {
      headers: ['HNN Benchmark (Greydanus et al., 2019 Table 1)', 'Baseline NN Energy MSE', 'HNN Energy MSE', 'Improvement & Physical Insight'],
      rows: [
        ['Ideal mass-spring (×10⁻³)', '170 ± 20', '0.38 ± 0.1', '~447× better (matches 1-step loss yet dominates long-horizon conservation)'],
        ['Ideal simple pendulum (×10⁻³)', '42 ± 10', '25 ± 5', 'Maintains closed phase-space orbits even at large nonlinear amplitudes'],
        ['Real pendulum (Schmidt & Lipson, ×10⁻³)', '390 ± 7', '14 ± 5', '~28× better; however, subtle frictional damping cannot be represented by HNN alone'],
        ['Two-body gravitational orbit (×10⁻⁶)', '6.3 × 10⁴', '39', '~1,600× better (test loss also improves 10×: 30 → 2.8)'],
        ['Pixel pendulum video (Autoencoder + HNN, ×10⁻³)', '9.3', '0.15', '~62× better (learns energy conservation directly in latent space)'],
      ],
    },
  },

  'piml-int-lagaris-cuomo': {
    id: 'piml-int-lagaris-cuomo',
    title: 'Hard-BC Trial Functions (Lagaris 1998) and PINN Taxonomy & Two-Stage Training Protocol (Cuomo 2022)',
    paragraphs: [
      'Lagaris, Likas, & Fotiadis (1998, Eqs. 4, 11–20) systematically construct Hard-BC trial solutions by boundary-condition type: for a 1st-order IVP (Ψ(0) = A), Ψ_t(x) = A + x·N(x, p); for a 2nd-order Dirichlet BVP (Ψ(0) = A, Ψ(1) = B), Ψ_t(x) = A(1 − x) + Bx + x(1 − x)N(x, p); and for a 2D Dirichlet Poisson problem on [0, 1]², Ψ_t(x, y) = A(x, y) + x(1 − x)y(1 − y)N(x, y, p)—driving boundary error strictly to zero and reducing training to unconstrained BFGS optimization.',
      'In their comprehensive survey, Cuomo et al. (2022, Sec. 1.1 & Table 1) organize the modern PINN ecosystem spanning Lagaris-lineage PCNNs (Physics-Constrained NNs with hard BCs), weak-form VPINNs / hp-VPINNs and Deep Ritz Methods (DRM) lowering derivative orders via integration by parts, domain-decomposed cPINNs enforcing flux continuity across shocks/large domains, fractional fPINNs coupling AD with L1 schemes, uncertainty-aware B-PINNs (where HMC outperforms mean-field VI) and PI-GANs (WGAN-GP), as well as ultra-fast shallow linear-least-squares solvers (PIELM / X-TFC).',
    ],
    formulas: [
      {
        label: 'Lagaris et al. (1998, Eqs. 11–20) Hard-BC Trial Solution Construction (Unconstrained Optimization Reformulation)',
        tex: '\\Psi_t(\\mathbf{x}) = A(\\mathbf{x}) + F\\big(\\mathbf{x},\\, N(\\mathbf{x}, \\mathbf{p})\\big), \\qquad \\Psi_t^{2\\mathrm{D}}(x,y) = A(x,y) + x(1-x)y(1-y)\\,N(x,y,\\mathbf{p})',
        legend: [
          { symbol: 'A(\\mathbf{x})', meaning: 'Parameter-free smooth function satisfying all given boundary/initial conditions identically' },
          { symbol: 'F(\\mathbf{x}, N)', meaning: 'Structural factor vanishing identically on ∂Ω, strictly guaranteeing zero boundary error' },
        ],
      },
    ],
    table: {
      headers: ['Lagaris et al. (1998, Table 1) NN vs. FEM Benchmark', 'NN Training-Grid Error (40 Params)', 'NN Off-Grid Interpolation Error', 'Galerkin FEM (1,369 DOFs) Grid / Interpolation'],
      rows: [
        ['Problem 5 (2D Poisson, Dirichlet)', '5 × 10⁻⁷', '5 × 10⁻⁷', '2 × 10⁻⁸ / 1.5 × 10⁻⁵ (NN 30× better off-grid)'],
        ['Problem 7 (2D Mixed Dirichlet + Neumann)', '6 × 10⁻⁶', '6 × 10⁻⁶', '7 × 10⁻⁷ / 4 × 10⁻⁵ (NN 6.7× better off-grid)'],
        ['Problem 8 (2D Nonlinear PDE)', '1.5 × 10⁻⁵', '1.5 × 10⁻⁵', '6 × 10⁻⁷ / 4 × 10⁻⁵ (NN wins with ~34× fewer DOFs)'],
      ],
    },
  },

  'piml-adv-grad-pathology': {
    id: 'piml-adv-grad-pathology',
    title: 'Exact Analysis of PINN Gradient Pathology, Adaptive Loss Weighting (LR Annealing), Modified MLP, and Streamfunction Formulation (Wang et al., 2021)',
    paragraphs: [
      'Why do standard soft-constrained PINNs fail to satisfy boundary conditions on high-frequency or multiscale PDEs? Wang, Teng, & Perdikaris (2020/2021, SIAM J. Sci. Comput. / arXiv:2001.04536) diagnosed the root cause as gradient-flow stiffness and severe scale imbalance between loss gradients.',
      'For a 1D Poisson solution u(x) = sin(Cx), boundary-loss gradients scale as ‖∇_θ L_{u_b}‖_∞ ≤ 2ε‖∇_θ ε_θ‖_∞ whereas PDE residual gradients explode as O(C⁴)ε‖∇_θ ε_θ‖_∞ (Secs. 2.2–2.3, Eqs. 14–15). Backpropagated boundary gradients collapse near zero, causing optimizers to ignore boundary conditions while chasing PDE residuals (yielding 18.1% / 15.7% relative L² collapse on 2D Helmholtz a₁ = 1, a₂ = 4). Simultaneously, leading Hessian eigenvalues σ_max(∇_θ² L) reach ~10⁵ on the PDE residual, violating gradient-descent stability η < 2/σ_max and causing violent oscillations (Sec. 2.4, Figs. 4–5).',
      'Wang et al. introduced two remedies: (1) Algorithm 1 (Adaptive Learning Rate Annealing, Eqs. 40–41), updating boundary weights λ_i every 10 steps via a moving average (α = 0.9) of max|∇_θ L_r| / mean|∇_θ L_i| to balance gradient magnitudes; and (2) a Transformer-inspired Modified MLP encoding inputs through two encoders U, V gated across every hidden layer via H^{(k+1)} = (1 − Z^{(k)})⊙U + Z^{(k)}⊙V (Eqs. 43–47), cutting leading Hessian eigenvalue σ_max by ~3×. Combining both (M4) achieved 50–100× accuracy gains: 14.0% → 0.25% (55×) on 2D Helmholtz (5×50) and 17.9% → 0.28% (64×) on 1D Klein–Gordon (Tables 2–3).',
      'Crucially for fluid practitioners (Secs. 3.4–3.5, Figs. 17–18), solving 2D Lid-Driven Cavity flow (Re = 100) in naive velocity–pressure form (u, v, p) with soft ∇·u = 0 failed catastrophically across all methods M1–M4 (74.8–78.4% error) due to non-uniqueness; switching to a streamfunction–pressure formulation (u, v) = (∂ψ/∂y, −∂ψ/∂x) enforcing ∇·u ≡ 0 strictly by construction slashed M4 error from 75.3% to 3.42% (at the cost of third-order AD).',
    ],
    formulas: [
      {
        label: 'Wang et al. (2021, Eqs. 14–15 & 40–41): O(C⁴) Gradient Imbalance and Adaptive Learning-Rate Annealing',
        tex: '\\left\\|\\nabla_\\theta \\mathcal{L}_{u_b}\\right\\|_\\infty \\le 2\\epsilon\\|\\nabla_\\theta \\epsilon_\\theta\\|_\\infty \\quad\\ll\\quad \\left\\|\\nabla_\\theta \\mathcal{L}_r\\right\\|_\\infty \\le O(C^4)\\,\\epsilon\\|\\nabla_\\theta \\epsilon_\\theta\\|_\\infty',
      },
      {
        tex: '\\hat{\\lambda}_i = \\frac{\\max_\\theta\\{|\\nabla_\\theta \\mathcal{L}_r(\\theta_n)|\\}}{\\overline{|\\nabla_\\theta \\mathcal{L}_i(\\theta_n)|}}, \\qquad \\lambda_i \\leftarrow (1-\\alpha)\\lambda_i + \\alpha\\hat{\\lambda}_i \\quad(\\alpha = 0.9)',
        legend: [
          { symbol: '\\lambda_i', meaning: 'Dynamically balanced weight for each boundary/initial term, aligning gradient scales continuously with the PDE residual to prevent boundary neglect' },
        ],
      },
      {
        label: 'Modified MLP Gating Layer (Wang et al., 2021 Eqs. 43–47): Cuts Leading Hessian Eigenvalue by ~3×',
        tex: 'U = \\phi(XW^1 + b^1),\\; V = \\phi(XW^2 + b^2), \\qquad H^{(k+1)} = (1 - Z^{(k)}) \\odot U + Z^{(k)} \\odot V',
        legend: [
          { symbol: '\\odot', meaning: 'Elementwise (Hadamard) product preserving multiplicative feature interactions across all layers to alleviate gradient stiffness' },
        ],
      },
    ],
    table: {
      headers: ['Wang et al. (2021) Benchmark Comparison', 'M1 (Vanilla PINN)', 'M2 (+LR Annealing)', 'M3 (+Modified MLP)', 'M4 (M2 + M3 Combined)'],
      rows: [
        ['2D Helmholtz (5 layers × 50 units)', '1.40 × 10⁻¹ (14.0%)', '7.43 × 10⁻³ (0.74%)', '1.97 × 10⁻² (1.97%)', '2.54 × 10⁻³ (0.25%: 55× gain)'],
        ['2D Helmholtz (7 layers × 100 units)', '8.14 × 10⁻² (8.14%)', '3.98 × 10⁻³ (0.40%)', '1.48 × 10⁻² (1.48%)', '1.49 × 10⁻³ (0.15%: 55× gain)'],
        ['1D Klein–Gordon (5 layers × 50 units)', '1.79 × 10⁻¹ (17.9%)', '1.06 × 10⁻² (1.06%)', '1.97 × 10⁻² (1.97%)', '2.81 × 10⁻³ (0.28%: 64× gain)'],
        ['2D Cavity Flow Re = 100 (naive u, v, p)', '75.3% (collapse)', '78.4% (collapse)', '74.8% (collapse)', '75.3% (ill-posed formulation)'],
        ['2D Cavity Flow Re = 100 (streamfunction ψ, p)', '31.7%', '9.47%', '11.9%', '3.42% (hard ∇·u ≡ 0 breakthrough)'],
      ],
    },
  },

  'piml-adv-failure-pideeponet-bpinn': {
    id: 'piml-adv-failure-pideeponet-bpinn',
    title: 'Statistical Learning Error Bounds (Cuomo 2022), Failure-Mode Remedies (Krishnapriyan 2021), PI-DeepONet, and B-PINNs',
    paragraphs: [
      'Cuomo et al. (2022, Secs. 2.4.2–2.4.3, Eqs. 7–9) decompose total PINN generalization error via statistical learning theory as R[û_θ*] ≤ E_O + 2E_G + E_A (optimization + 2× generalization + approximation error; Kutyniok, 2022), clarifying when PDEs suffer the Curse of Dimensionality: nonlinear Navier–Stokes incurs exponential dimension dependence R[û_θ] ≤ (C·R̂ + O(N^{−1/d}))^{1/2} (De Ryck et al., 2022), whereas linear parabolic Kolmogorov PDEs (heat conduction, Black–Scholes) converge dimension-independently at O(N^{−1/2}) (De Ryck & Mishra, 2021), and 7D radiative transfer scales only logarithmically as (ln N)^{2d}/N (Mishra & Molinaro, 2021b).',
      'In sensitivity studies on the 1D nonlinear Schrödinger (NLS) equation (Cuomo et al., 2022 Sec. 3.4, Table 2), doubling boundary points N_b (50 → 100) barely moved relative L₂ error (0.025 → 0.024), whereas doubling initial-condition points N_0 (40 → 80) slashed error nearly 4× (0.025 ± 0.003 → 0.007 ± 0.001). Moreover, error grew monotonically from 5×10⁻⁴ at t = 0 to 0.01 at t = 1.18, quantitatively underscoring the primacy of temporal causality in evolutionary PDEs.',
      'To overcome stiff advection/evolutionary failures, Krishnapriyan et al. (2021, NeurIPS) introduced curriculum regularization (gradually increasing PDE stiffness) and sequence-to-sequence time-window marching. For parametric real-time inference without labeled input–output pairs, Wang, Wang, & Perdikaris (2021, Science Advances) developed PI-DeepONet (up to 1,000× speedup), while Yang, Meng, & Karniadakis (2021, JCP) introduced B-PINNs using Hamiltonian Monte Carlo (HMC) for robust uncertainty quantification under heavy observation noise.',
    ],
    formulas: [
      {
        label: 'Cuomo et al. (2022, Eqs. 7–9): Three-Component PINN Error Decomposition and PDE-Dependent Convergence Rates',
        tex: '\\mathcal{R}[\\hat{u}_\\theta^*] \\le \\mathcal{E}_O + 2\\mathcal{E}_G + \\mathcal{E}_A, \\qquad \\mathcal{R}_{\\mathrm{NS}} \\le \\big(C\\widehat{\\mathcal{R}} + O(N^{-1/d})\\big)^{1/2} \\;\\text{vs}\\; \\mathcal{R}_{\\mathrm{Kolm}} = O(N^{-1/2})',
        legend: [
          { symbol: '\\mathcal{E}_O,\\,\\mathcal{E}_G,\\,\\mathcal{E}_A', meaning: 'Optimization error (Adam/L-BFGS stagnation), generalization error (finite collocation points N), and approximation error (network width/depth)' },
        ],
      },
    ],
    table: {
      headers: ['Advanced PIML Reference / Theme', 'Core Bottleneck Addressed', 'Key Empirical Results & Practical Guidelines'],
      rows: [
        ['Cuomo et al. (2022, Comprehensive Review)', 'PINN error theory, variant taxonomy, initial-condition sensitivity', 'Doubling N₀ (40 → 80) cuts 1D NLS error 4× (0.025 → 0.007); Adam → L-BFGS-B is standard'],
        ['Wang et al. (2021, Gradient Pathology)', 'O(C⁴) gradient imbalance, 10⁵ Hessian stiffness, incompressible failure', 'LR Annealing + Modified MLP yield 50–100× gains; streamfunction (ψ, p) drops cavity error 75.3% → 3.42%'],
        ['Krishnapriyan et al. (2021)', 'Stiff optimization failure on high-convection / high-frequency PDEs', 'Curriculum regularization (progressive difficulty) + Seq2Seq time-domain decomposition'],
        ['Wang et al. (2021, PI-DeepONet)', 'Expensive labeled dataset generation for DeepONet', 'Trains PDE solution operators without paired labels; up to 10³× faster than classical solvers'],
        ['Yang et al. (2021, B-PINNs)', 'Overfitting and missing confidence intervals under noisy data', 'BNN + HMC (more accurate than VI) delivers noise robustness and posterior UQ'],
      ],
    },
  },

  // =========================================================================
  // 7. miTheory.ts (9 chapters; includes 3 shared with mlTheory.ts)
  // =========================================================================
  'mi-beg-butler-fourth-paradigm': {
    id: 'mi-beg-butler-fourth-paradigm',
    title: 'The Fourth Paradigm of Molecular & Materials Science: Overview of MI From Butler et al. (2018, Nature)',
    paragraphs: [
      'Butler, Davies, Cartwright, Isayev, & Walsh (2018, Nature 559, 547–555) establish Materials Informatics (MI) as the "fourth paradigm of science" (data-driven discovery alongside experiment, theory, and simulation), organizing the canonical workflow into four stages: (1) data acquisition & curation, (2) featurization (representation), (3) learner selection, and (4) error-decomposition-guided model optimization.',
      'A landmark practical insight is the immense value of failed experimental records: incorporating unsuccessful lab-notebook reactions alongside successes enabled 89% accuracy in predicting inorganic crystallization (Raccuglia et al.), while crystallization propensity across >20,000 organic compounds was predicted at ~80% accuracy. Pairing Active Learning with automated synthesis robots also explored 6× larger crystallization condition spaces within the same experimental budget.',
    ],
    callout: {
      tone: 'emerald',
      title: 'Never Take Databases at Face Value (Butler et al., 2018)',
      text: 'Even the premier Inorganic Crystal Structure Database (ICSD, ~188,000 structures) contains measurement artifacts and human entry errors. High-accuracy MI always starts with data auditing, deduplication, and outlier cleansing—well before choosing the latest algorithm.',
    },
  },

  'mi-beg-jain-materials-project': {
    id: 'mi-beg-jain-materials-project',
    title: 'The Materials Project (Jain et al., 2013): Open Computational Infrastructure Disrupting the 10–20 Year Discovery Cycle',
    paragraphs: [
      'Bringing a new material from discovery to deployment traditionally takes 10–20 years. Launched in October 2011 by MIT and Lawrence Berkeley National Laboratory (LBNL) as a centerpiece of the U.S. Materials Genome Initiative (MGI), the Materials Project (Jain et al., 2013, APL Mater. 1, 011002) systematized high-throughput DFT infrastructure around five pillars: (1) Compute (autonomous workflows) → (2) Validate (experimental benchmarking) → (3) Disseminate (open web & API) → (4) Analyse (automated tools) → (5) Design (new materials).',
      'To execute tens of thousands of VASP DFT calculations without manual intervention, the team developed the FireWorks workflow engine and the self-healing custodian agent (automatically diagnosing convergence errors, adjusting settings, and resubmitting jobs), consuming >15 million CPU-hours at NERSC to compute >33,000 ICSD inorganic crystals. Crucially, from launch they transparently documented raw outputs alongside known semi-local DFT limitations (e.g., silicon\'s computed band gap of 0.6143 eV vs. ~1.1 eV experimental, and van der Waals errors in layered solids), empowering researchers worldwide via REST APIs and the Python pymatgen ecosystem.',
    ],
    bullets: [
      {
        lead: 'Unified Thermodynamic Stability Metric: Energy Above Hull (E_hull)',
        text: 'Measures how far a compound\'s formation energy lies above the convex hull of competing stable phases, enabling systematic assessment of whether a predicted crystal is synthetically accessible or prone to phase decomposition.',
      },
      {
        lead: 'End-to-End In-Silico Design to Experimental Synthesis (Carbonophosphate Cathodes)',
        text: 'Stability screening predicted a novel carbonophosphate cathode family where the Li phase is unstable but the Na phase sits on the convex hull. Hydrothermal synthesis of the Na compound followed by Na → Li ion exchange produced a brand-new battery cathode matching computed voltage and capacity.',
      },
      {
        lead: 'Automated Extraction of Crystal-Chemistry Rules (Cr Oxidation State & Coordination)',
        text: 'Statistical mining over pymatgen-db (MongoDB) quantitatively rediscovered textbook crystal-chemistry rules directly from DFT data—showing Cr⁶⁺ strongly prefers 4-fold tetrahedral coordination whereas Cr³⁺ favors 6-fold octahedral environments.',
      },
    ],
  },

  'mi-beg-lookman-active-learning': {
    id: 'mi-beg-lookman-active-learning',
    title: 'Limits of One-Shot Screening and the Power of Active Learning (Lookman et al., 2019): Finding Optima From 0.01% Initial Data',
    paragraphs: [
      'The core lesson of Lookman, Balachandran, Xue, & Yuan (2019, npj Comput. Mater. 5, 21) is that training a single ML model on sparse data and picking top-ranked candidates ("one-shot screening") rarely discovers breakthrough materials far superior to existing records—because truly novel optima reside in unexplored regions characterized not only by high predicted mean μ, but also large predictive uncertainty σ.',
      'Closed-loop Active Learning (adaptive experimental design) overcomes this via an iterative cycle: (1) a surrogate predicts both μ and σ; (2) an acquisition (utility) function balances Exploitation (high predicted performance) against Exploration (high uncertainty) to propose the next candidate; and (3) synthesis/measurement feeds the new result back to retrain the model.',
    ],
    callout: {
      tone: 'emerald',
      title: 'Experimental Validation on BaTiO₃ Piezoelectrics (Lookman et al., 2019 Figs. 6–8)',
      text: 'Across a 605,000-composition (Ba,Ca)(Ti,Zr,Sn)O₃ space starting from just 61 initial measurements (~0.01%), 7 physical descriptors and a 1,000-bootstrap SVR-RBF ensemble compared EI (balanced), pure exploitation, pure exploration, and random selection experimentally. Across all 5 iterations (20 new samples), EI won every round, discovering the record electrostrain composition (Ba₀.₈₄Ca₀.₁₆)(Ti₀.₉₀Zr₀.₀₇Sn₀.₀₃)O₃ in iteration 3—with 9 of 20 new samples surpassing the best of the initial 61 (Fisher\'s test p < 0.001).',
    },
  },

  'mi-int-butler-featurisation-screening': {
    id: 'mi-int-butler-featurisation-screening',
    title: 'Symmetry-Aware Representation Design (Why Raw Lattice + Fractional Coordinates Fail) and Large-Scale Discovery (Butler et al., 2018)',
    paragraphs: [
      'Butler et al. (2018) identify symmetry-preserving featurization as the foremost hurdle in MI. Feeding raw lattice vectors and atomic fractional coordinates directly into an ML model fails because the exact same crystal maps to infinitely many distinct numerical arrays under alternative unit-cell choices, translations, rotations, or atom-index permutations.',
      'Instead, inputs must be encoded into translation-, rotation-, and permutation-invariant representations—such as Coulomb matrices, 2D graphs, SMILES, or ECFP fingerprints for molecules, and radial distribution functions (RDF), Voronoi tessellations, or Property-Labeled Materials Fragments (PLMF) for crystals. Total generalization error decomposes into Bias (underfitting) + Variance (overfitting) + Irreducible Error (measurement noise), balanced via cross-validation.',
    ],
    table: {
      headers: ['Landmark Materials Discovery Examples (Butler et al., 2018)', 'Target & Scale', 'ML Strategy & Impact'],
      rows: [
        ['Elpasolite (ABC₂D₆) Large-Scale Screening', '2 million (2×10⁶) candidate compositions', 'Trained on 10,000 DFT formation energies to identify 128 novel stable compounds'],
        ['Heusler Alloy Discovery (Magnetic / Thermoelectric)', 'Large ternary/quaternary space', 'ML-guided screening led to experimental synthesis of 12 new gallide materials'],
        ['Retrosynthesis Route Planning', '80 to thousands of reaction branches per step', 'Tackled search trees vastly wider than chess via neuro-symbolic planning and seq2seq SMILES'],
        ['De Novo Molecular Generation (e.g., ORGAN)', 'Property-constrained drug & organic design', 'Combined GANs with reinforcement learning (RL) to generate molecules with target solubility and synthesizability'],
      ],
    },
  },

  'mi-int-gilmer-mpnn': {
    id: 'mi-int-gilmer-mpnn',
    title: 'Unified Theory of Molecular Graph Learning: MPNN (Gilmer et al., 2017) and Chemical Accuracy on QM9',
    paragraphs: [
      'Moving beyond hand-crafted descriptors and fingerprints (ECFP4), Gilmer, Schoenholz, Riley, Vinyals, & Dahl (2017, ICML / arXiv:1704.01212) unified eight disparate graph neural architectures (Neural Fingerprints, GG-NN, Interaction Networks, Molecular Graph Convolutions, DTNN, Spectral/GCN, etc.) into Message Passing Neural Networks (MPNN) defined by three equations: Message M_t, Update U_t, and Readout R.',
      'On QM9 (130,462 molecules up to 9 heavy atoms, 13 DFT properties), MPNN achieved ~300,000× speedup over DFT (~10⁻² s vs. ~10³ s). Pairing an Edge Network (enn)—which maps edge features e_vw into linear matrices A(e_vw)—with permutation-invariant Set2Set readout (enn-s2s with explicit hydrogens, up to 29 nodes) set state-of-the-art across all 13 properties, beating chemical accuracy on 11 of 13 (mean error ratio to chemical accuracy: 0.68 single model, 0.52 for 5-model ensemble; vs. HDAD 1.35, GG-NN 1.36, BoB 2.08, Coulomb Matrix 3.37, and ECFP4 53.97).',
    ],
    formulas: [
      {
        label: 'Unified Three-Step MPNN Framework (Gilmer et al., 2017 Eqs. 1–3) with Edge Network / Multiple Towers',
        tex: 'm_v^{t+1} = \\sum_{w \\in N(v)} M_t\\!\\left(h_v^t, h_w^t, e_{vw}\\right), \\qquad h_v^{t+1} = U_t\\!\\left(h_v^t, m_v^{t+1}\\right), \\qquad \\hat{y} = R\\!\\left(\\{h_v^T \\mid v \\in G\\}\\right)',
        legend: [
          { symbol: 'M_t = A(e_{vw})\\,h_w^t', meaning: 'Edge Network (enn): maps interatomic distance and bond order e_vw to a matrix A generating edge-conditioned messages (slashing Pair Message error ratio from 3.98 to 1.53)' },
          { symbol: 'T \\in [3, 8],\\; R(\\cdot)', meaning: 'Number of message-passing rounds T and permutation-invariant global Readout function R (e.g., Set2Set)' },
        ],
      },
    ],
    bullets: [
      {
        lead: 'Three Innovations for Long-Range Interactions and Scalability',
        text: '(1) Add Virtual Edges between non-bonded atom pairs to pass spatial distance information; (2) add a global Master Node connected to all atoms to relay global context in O(|E|d² + n d_master²); and (3) split d-dimensional node states into k parallel Multiple Towers (towers8), compressing compute to O(n² d² / k) (2× faster while beating standard GG-NN on 12/13 targets: 1.37 vs. 1.53).',
      },
      {
        lead: 'How Far Can 2D Topology Alone (Without 3D Coordinates) Go?',
        text: 'Pure 2D GG-NN yields an error ratio of 3.47, improving via Virtual Edges (2.90) → Master Node (2.62) → Set2Set (2.57) to reach chemical accuracy on 5 of 13 targets. Yet 3D distances plus explicit hydrogens (0.68) remain decisively superior, with HOMO–LUMO gap (1.60/1.23) and ZPVE (1.27/1.10) remaining the hardest targets.',
      },
      {
        lead: 'Practical Pitfalls (Data Leakage & Multitask Degradation)',
        text: 'Page 7 explicitly warns against including DFT-computed Mulliken partial charges as inputs: although test error plummets artificially, unknown molecules lack DFT charges at inference, causing severe data leakage. Training all 13 targets jointly also degraded accuracy by up to 40% compared with single-task models, and dense distance graphs scale poorly to large molecules.',
      },
    ],
  },

  'mi-int-xie-cgcnn': {
    id: 'mi-int-xie-cgcnn',
    title: 'Multigraph Learning and Site-Level Interpretability for Periodic Crystals: CGCNN (Xie & Grossman, 2018)',
    paragraphs: [
      'Extending molecular MPNNs to infinitely periodic inorganic crystals, Xie & Grossman (2018, Phys. Rev. Lett. 120, 145301) introduced Crystal Graph Convolutional Neural Networks (CGCNN). Because periodic boundary conditions allow multiple distinct bonds (different distances via neighboring unit cells) between the same unit-cell atom pair (i, j), CGCNN represents crystals as undirected multigraphs with atom features v_i and one-hot bond-distance edge features u_{(i,j)_k}.',
      'Its defining innovation is the learned sigmoid interaction gate σ(·) in gated residual convolution (Eq. 5). Whereas unweighted convolution (Eq. 4) plateaued at formation-energy MAE 0.136 eV/atom, gating enabled automatic distinction between strong chemical bonds and weak distant neighbors—improving MAE 3.5-fold to 0.039 eV/atom (90% of test crystals within 0.08 eV/atom), surpassing the intrinsic error between DFT and experiment (0.081–0.136 eV/atom).',
    ],
    formulas: [
      {
        label: 'Gated Residual Crystal Graph Convolution in CGCNN (Xie & Grossman, 2018 Eq. 5)',
        tex: '\\mathbf{z}_{(i,j)_k}^{(t)} = \\mathbf{v}_i^{(t)} \\oplus \\mathbf{v}_j^{(t)} \\oplus \\mathbf{u}_{(i,j)_k}, \\qquad \\mathbf{v}_i^{(t+1)} = \\mathbf{v}_i^{(t)} + \\sum_{j,k} \\sigma\\!\\left(\\mathbf{z}_{(i,j)_k}^{(t)}\\mathbf{W}_f^{(t)} + \\mathbf{b}_f^{(t)}\\right) \\odot g\\!\\left(\\mathbf{z}_{(i,j)_k}^{(t)}\\mathbf{W}_s^{(t)} + \\mathbf{b}_s^{(t)}\\right)',
        legend: [
          { symbol: '\\sigma(\\cdot)', meaning: 'Sigmoid interaction gate dynamically weighting strong vs. weak interatomic interactions' },
          { symbol: '\\mathbf{u}_{(i,j)_k}', meaning: 'Bond-distance feature vector for the k-th periodic edge connecting atoms i and j' },
        ],
      },
    ],
    table: {
      headers: ['Materials Project Properties (46,744 Crystals, 87 Elements, 216 Space Groups, Table I)', 'Training Size', 'CGCNN Test MAE', 'Reference: DFT vs. Experiment'],
      rows: [
        ['Formation Energy', '28,046', '0.039 eV/atom', '0.081–0.136 eV/atom'],
        ['Absolute Energy', '28,046', '0.072 eV/atom', '—'],
        ['Band Gap', '16,458', '0.388 eV', '0.6 eV (semi-local DFT)'],
        ['Fermi Energy', '28,046', '0.363 eV', '—'],
        ['Bulk Modulus log(K) / Shear Modulus log(G)', '2,041', '0.054 / 0.087 log(GPa)', '0.050 / 0.069 log(GPa)'],
        ['Poisson Ratio', '2,041', '0.030', '—'],
        ['Metal / Semiconductor Classification (Fig. 2d Softmax)', '28,046', 'ROC-AUC 0.95 / Accuracy 90%', '(Metal 80% / Semiconductor 95%)'],
      ],
    },
    callout: {
      tone: 'violet',
      title: 'Site-Energy Decomposition in ABX₃ Perovskites and 7× Screening Efficiency (Fig. 3)',
      text: 'Trained solely on total E_hull of 18,928 perovskites with a linear average-pooling final layer (without L₂ regularization), CGCNN automatically extracted local energy contributions of 12-coordinated A-sites and 6-coordinated B-sites without supervision (MAE 0.130 eV/atom): (1) large ionic-radius elements stabilize the A-site (tiny Be, B, Si are least stable); (2) group 4–6 transition metals stabilize the B-site in agreement with crystal-field theory; and (3) overlooked group 13–15 elements can stabilize the A-site! Screening A ∈ {Groups 13–15} × B ∈ {Groups 4–6} at a 0.2 eV/atom metastability cutoff (synthesized PbMoO₃ sits at 0.18 eV/atom) yielded 33 stable candidates out of 378—~7× higher hit efficiency than the overall baseline (228/18,928).',
    },
  },

  'mi-adv-butler-frontiers-databases': {
    id: 'mi-adv-butler-frontiers-databases',
    title: 'Four Grand Frontiers of MI and Global Open Materials Databases (Butler et al., 2018 Tables 1–2)',
    paragraphs: [
      'Including quantum ML bypassing the Kohn–Sham equations to map electron density ρ(r) directly to energy (Brockherde et al.), Butler et al. (2018) highlight four grand frontiers for MI: (1) small-data learning (one-shot, meta-learning, transfer learning), (2) efficient unique symmetry-preserving descriptors, (3) Quantum ML targeting electronic structure and many-body physics, and (4) interpretable AI moving beyond black boxes to discover human-understandable physical laws and equations.',
    ],
    table: {
      headers: ['Open Materials Database (Butler et al., 2018 Table 2)', 'Scope & Scale', 'Primary Applications'],
      rows: [
        ['Materials Project / OQMD / AFLOWLIB', 'Hundreds of thousands to millions of DFT inorganic crystals, band structures, and elastic tensors', 'Inorganic screening, compositional descriptors (Magpie), uMLIP pretraining'],
        ['NOMAD Repository', 'Complete raw input/output files from ab initio codes (VASP, QE, FHI-aims, etc.)', 'Cross-code reproducibility checks and multi-code DFT data mining'],
        ['ICSD / CSD (Cambridge Structural DB)', 'Experimentally determined inorganic (~188k) and organic/MOF crystal structures', 'Synthesizability checks, polymorphism studies, structural validation'],
        ['PubChem / ChEMBL / ZINC', 'Tens to hundreds of millions of small molecules, bioactivities, and drug properties', 'QSAR, toxicity prediction, retrosynthesis, generative models (ORGAN/VAE)'],
      ],
    },
  },

  'mi-adv-schmidt-solid-state-mi': {
    id: 'mi-adv-schmidt-solid-state-mi',
    title: 'Comprehensive Solid-State MI Review (Schmidt et al., 2019): Descriptors, SISSO, Extrapolation (LOCO-CV), Metastability, and Interpretability',
    paragraphs: [
      'Covering a chemical composition space estimated at ~10¹⁰⁰ (a googol), Schmidt, Marques, Botti, & Marques (2019, npj Comput. Mater. 5, 83) survey FAIR data principles (Findable, Accessible, Interoperable, Repurposable, plus publishing negative results), descriptor mathematics, models, search algorithms, and interpretability. For validation, they strongly advise against overly optimistic Leave-One-Out CV (LOO-CV) in favor of Leave-One-Cluster-Out (LOCO) CV measuring true extrapolation to unseen material families. Strikingly, on 14,000 superconductors from SuperCon (Stanev et al., 2018), random splits reached F1 = 92% for T_c > 10 K, R² = 0.88 for log T_c, and even reproduced isotope effects—yet training solely on conventional superconductors failed completely to extrapolate to high-T_c cuprates.',
      'Sharp quantitative findings also guide descriptors and stability cutoffs: (1) Coulomb matrices suffer non-uniqueness (distinct distorted C₂H₂ structures can share identical matrices); (2) whereas Behler–Parrinello symmetry functions scale as O(S²) in element count S, Artrith\'s Chebyshev descriptors (Eqs. 20–23) retain constant dimension even across 11-element systems; (3) Ward\'s (2017) 2,500-D Voronoi descriptor matched composition-only models at 30k samples but cut error by 37% on 400k OQMD crystals; and (4) because 0 K E_hull ignores finite-temperature effects and unknown phases, capturing 95% of real synthesized ICSD perovskites requires widening the E_hull cutoff to 150 meV/atom (Fig. 13).',
    ],
    formulas: [
      {
        label: 'New Perovskite Tolerance Factor τ Discovered by SISSO (Compressed Sensing Over 10⁹ Features; Schmidt et al., 2019 Eq. 42)',
        tex: '\\tau = \\frac{r_X}{r_B} - n_A \\left( n_A - \\frac{r_A / r_B}{\\ln(r_A / r_B)} \\right), \\qquad t_{\\mathrm{Goldschmidt}} = \\frac{r_A + r_X}{\\sqrt{2}\\,(r_B + r_X)}',
        legend: [
          { symbol: 'r_A, r_B, r_X,\\; n_A', meaning: 'Ionic radii of A/B/X and oxidation state of A; SISSO-discovered τ boosted perovskite classification accuracy from 74% (classical Goldschmidt t) to >90%' },
        ],
      },
    ],
    table: {
      headers: ['Solid-State MI Challenge (Schmidt et al., 2019)', 'Typical Bottleneck / Limitation', 'Proven Remedies Demonstrated in Literature'],
      rows: [
        ['Computational Scaling (KRR / GPR / BO)', 'KRR scales as O(N²), GPR as O(N³) train / O(N²) inference; BO search runtime explodes above ~22 atoms (Fig. 17)', 'Tree ensembles (ExtraTrees: MAE 0.12 eV/atom across 250k cubic perovskites) and MCTS (MDTS) scale nearly constantly with system size'],
        ['Extreme Small Data (GW / Experiments)', 'High-level G₀W₀ calculations or lab measurements number only tens to hundreds', '(1) Active learning, (2) Transfer learning (65k OQMD Heuslers MAE 7 meV/atom → ICSD stability), (3) Δ-learning & Co-Kriging (PBE/mBJ → G₀W₀ RMSE 0.24 eV)'],
        ['Black-Box Opacity (Lipton\'s 4 Axes)', 'Even DFT and MC lack human hand-simulatability', 'Transparency (Simulatability / Decomposability / Algorithmic) + post-hoc tools (RF Gini, XRD Attentive Response Maps, CGCNN site decomposition, topological winding/Chern numbers)'],
      ],
    },
  },

  'mi-adv-lookman-utility-paradox': {
    id: 'mi-adv-lookman-utility-paradox',
    title: 'Three Acquisition Functions in Active Learning (EI / KG / MOCU) and Two Practical Paradoxes (Lookman et al., 2019)',
    paragraphs: [
      'Lookman et al. (2019) clearly delineate the mathematical domains of three core acquisition (utility) functions (Eqs. 1–4, Table 1): (1) Expected Improvement (E[I]), standard for noiseless deterministic simulations or low-noise labs; (2) Knowledge Gradient (KG), generalizing E[I] to noisy observations and decisions where the final recommendation need not be a previously measured point; and (3) Mean Objective Cost of Uncertainty (MOCU), a decision-theoretic criterion directly minimizing expected regret due to model uncertainty—reaching minimal thermal hysteresis in FePd shape-memory alloys in just 5 measurements versus >10 for pure exploitation or random search (Fig. 5).',
      'Through quantitative benchmarks—6D GaN LED quantum-well design (APSYS: 75% efficiency in 25 steps, optimum in 75 steps) and DFT band-gap search across 96 apatite A₁₀(BO₄)₆X₂ candidates (starting from 13 points with max 5.35 eV, locating the true optimum Ca₁₀(PO₄)₆F₂ = 5.67 eV on iteration 9)—they expose two critical real-world paradoxes.',
    ],
    formulas: [
      {
        label: 'Three Active-Learning Acquisition Functions: EI, Knowledge Gradient (KG), and MOCU (Lookman et al., 2019 Eqs. 1–4)',
        tex: 'E[I(x)] = (\\mu(x) - f(x^+))\\Phi(Z) + \\sigma(x)\\phi(Z), \\qquad \\mathrm{KG}(x) = \\mathbb{E}\\!\\left[\\mu_{n+1}^* - \\mu_n^* \\mid x\\right]',
      },
      {
        tex: '\\mathrm{MOCU} = \\mathbb{E}_\\theta\\!\\left[f_\\theta(x^+) - f_\\theta(x_{\\mathrm{robust}})\\right], \\qquad x^* = \\arg\\min_x \\mathbb{E}_{y \\mid x}\\!\\left[\\mathrm{MOCU} \\mid y\\right]',
        legend: [
          { symbol: 'f(x^+),\\; \\mu_n^*', meaning: 'EI benchmarks against the best observed point f(x⁺), whereas KG evaluates the expected lift in global predicted mean optimum μ_n^*, excelling under experimental noise' },
          { symbol: '\\mathrm{MOCU}', meaning: 'Expected objective regret caused by parameter uncertainty; picks next experiment x* minimizing expected posterior regret over physical parameters θ' },
        ],
      },
    ],
    callout: {
      tone: 'amber',
      title: 'Two Paradoxes of Active Learning (Lookman et al., 2019 Figs. 11–12)',
      text: '(1) Stopping-Criterion Trap (Non-Monotonic max E[I]): in the apatite search, although the global optimum was found at iteration 9, max E[I] oscillated repeatedly and only settled near zero after iteration 16—stopping on a single dip is premature. (2) Model-Accuracy Paradox (Prediction Accuracy ≠ Search Efficiency): an electronegativity model with superior CV MAE (0.19 eV) needed 17 iterations to locate the optimum, whereas a seemingly inferior 3-Shannon-radii model (MAE 0.54 eV) found it in just 9 iterations! Nor does global surrogate R² rise monotonically as samples cluster in promising basins—echoing the No Free Lunch theorem that the best predictor is not always the fastest discovery engine.',
    },
  },
};
