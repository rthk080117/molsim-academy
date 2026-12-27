import { TopicWorkflowDef, StepEvaluation } from '../types';

function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 67.3 + i * 193.1) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const FEM_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'fem',
  title: 'Finite Element Method (FEM: COMSOL-Style) Implementation Workflow',
  subtitle:
    'Follow the exact 5-step engineering FEM workflow: 1. Geometry → 2. Materials & BCs → 3. Meshing & quality → 4. Solver & residual monitoring → 5. Post-processing & mesh-independence verification.',
  softwareEcosystem: 'COMSOL Multiphysics / FreeFEM / FEniCS / OpenFOAM',
  defaultConfig: {
    physics: 'microwave',
    geometry: 'cavity',
    inletVal: 500,
    wallBc: 'physical',
    outletBc: 'defined',
    meshType: 'quad-bl',
    meshDensity: 'fine',
    solver: 'mumps',
    relTol: '1e-6',
  },
  bestPracticeConfig: {
    physics: 'microwave',
    geometry: 'cavity',
    inletVal: 500,
    wallBc: 'physical',
    outletBc: 'defined',
    meshType: 'quad-bl',
    meshDensity: 'fine',
    solver: 'mumps',
    relTol: '1e-6',
  },
  failureModeConfig: {
    physics: 'cfd',
    geometry: 'step',
    inletVal: 200,
    wallBc: 'slip',
    outletBc: 'unset',
    meshType: 'tri',
    meshDensity: 'coarse',
    solver: 'gmres',
    relTol: '1e-2',
  },
  failureModeLabel: 'Failure Mode: Unset CFD outlet pressure (singular matrix) + coarse tri mesh + loose tolerance',
  steps: [
    {
      id: 'fem-1-geom',
      stepNumber: 1,
      shortTitle: '1. Geometry',
      title: 'Step 1: Physics Selection & Computational Geometry (Domain Ω & Boundaries)',
      toolBadge: 'COMSOL Geometry Kernel / CAD',
      summary: {
        beginner:
          'Select the governing physics (fluid CFD or microwave heating) and define the vessel/channel geometry. Cleaning tiny gaps and sharp slivers early ensures clean meshing later.',
        intermediate:
          'Define domain Ω and topological boundary IDs (B1 inlet/port, B2 walls, B3 outlet/symmetry). Exploiting symmetry planes cuts degrees of freedom by 50% or more.',
        advanced:
          'Defeaturing sliver faces after CAD import prevents severely skewed elements in Step 3 that degrade stiffness-matrix conditioning.',
      },
      params: [
        {
          key: 'physics',
          label: 'Target Multiphysics',
          type: 'select',
          options: [
            { value: 'microwave', label: '2.45 GHz Microwave Heating (EM + Heat Transfer)', hint: 'Waveguide & solvent dielectric heating' },
            { value: 'cfd', label: 'Incompressible Viscous Flow (CFD: Navier-Stokes)', hint: 'Velocity, pressure drop & separation vortex' },
          ],
        },
        {
          key: 'geometry',
          label: 'Domain Geometry',
          type: 'select',
          options: [
            { value: 'cavity', label: 'Waveguide + Reactor Tube Cavity', hint: 'Standard microwave reactor layout' },
            { value: 'step', label: 'Backward-Facing Step Channel', hint: 'Classic vortex & boundary-layer benchmark' },
            { value: 'pipe', label: 'Straight Pipe / Microchannel', hint: 'Poiseuille flow verification' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const mismatch = phys === 'microwave' && geom === 'step';
        return {
          status: mismatch ? 'warn' : 'ok',
          statusLabel: mismatch ? 'Geometry / Physics Pairing Caution' : 'Geometry & Boundary IDs Defined',
          feedback: mismatch
            ? 'Microwave heating normally uses a waveguide cavity or cylindrical reactor geometry (a step channel is solvable, but a cavity is ideal for inspecting resonant modes).'
            : `Built 2D domain Ω for ${phys === 'microwave' ? '2.45 GHz EM + Heat Transfer' : 'Steady Incompressible CFD'} and assigned boundary IDs (B1 inlet/port, B2 walls, B3 outlet/termination).`,
          metrics: [
            { label: 'Domains', value: geom === 'cavity' ? '2 (Air + Solvent)' : '1 (Fluid)', tone: 'ok' },
            { label: 'Boundaries', value: 'B1 / B2 / B3', tone: 'ok' },
            { label: 'Sliver Faces', value: '0 (Clean)', tone: 'ok' },
          ],
          artifactTitle: 'geometry_def.mph_log (Educational Geometry Definition)',
          artifactContent: `Physics  : ${phys === 'microwave' ? 'Electromagnetic Waves (emw) + Heat Transfer (ht)' : 'Laminar/Turbulent Flow (spf)'}\nGeometry : ${geom} (2D domain, L = 120 mm, H = 40 mm)\nBoundaries:\n  B1 -> ${phys === 'microwave' ? 'WR-340 Waveguide Port (TE10)' : 'Fluid Inlet'}\n  B2 -> ${phys === 'microwave' ? 'Cavity Wall (Copper)' : 'Channel Walls'}\n  B3 -> ${phys === 'microwave' ? 'Symmetry / Matched Load' : 'Fluid Outlet'}`,
          visual: {
            kind: 'fem-blueprint',
            title: 'Step 1 Domain Geometry & Boundary Labels (B1 / B2 / B3)',
            physicsMode: phys,
            stage: 'geometry',
            geometryType: geom,
            meshType: String(c.meshType) === 'tri' ? 'tri' : 'quad-bl',
            meshDensity: (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine',
            fieldIntensity: 0.6,
            inletLabel: phys === 'microwave' ? 'B1: MW Port' : 'B1: Inlet',
            wallLabel: 'B2: Wall',
            outletLabel: phys === 'microwave' ? 'B3: Load/Wall' : 'B3: Outlet',
            annotation: 'Physical boundary conditions will be assigned to B1–B3 in Step 2',
          },
        };
      },
    },
    {
      id: 'fem-2-bc',
      stepNumber: 2,
      shortTitle: '2. Materials & BCs',
      title: 'Step 2: Material Properties (Permittivity / Viscosity) & Boundary Conditions',
      toolBadge: 'Boundary Conditions & Material Link',
      summary: {
        beginner:
          'Set inlet velocity or microwave power, wall behavior (no-slip / heat loss), and a reference pressure at the outlet. Omitting even one boundary condition leaves the PDE unsolvable.',
        intermediate:
          'Because Navier-Stokes only contains pressure gradients ∇p, leaving outlet pressure P = 0 unset produces a singular stiffness matrix. No-slip walls are essential for viscous flows.',
        advanced:
          'For microwave heating, temperature-dependent complex permittivity ε*(T) = ε\'(T) - j ε"(T) (the trigger of thermal runaway), port S₁₁ reflection, and impedance BCs govern accuracy.',
      },
      params: [
        {
          key: 'inletVal',
          label: 'Input Drive (MW Port Power W / CFD Inlet Re)',
          type: 'slider',
          min: 100,
          max: 1000,
          step: 100,
          unit: '',
        },
        {
          key: 'wallBc',
          label: 'Wall Boundary Condition (B2)',
          type: 'select',
          options: [
            { value: 'physical', label: 'Physical Standard (CFD: No-slip / MW: Impedance + Conv.)', hint: 'Captures realistic wall boundary layers' },
            { value: 'slip', label: 'Ideal Slip / Adiabatic Wall', hint: 'Ignores wall shear & heat loss' },
          ],
        },
        {
          key: 'outletBc',
          label: 'Outlet / Reference Boundary Condition (B3)',
          type: 'select',
          options: [
            { value: 'defined', label: 'Reference Defined (CFD: P = 0 Pa / MW: Matched Load)', hint: 'Non-singular matrix, unique solution' },
            { value: 'unset', label: 'Unset (No Pressure Reference — Error!)', hint: 'Singular matrix → solver diverges!' },
          ],
        },
      ],
      evaluate: (c) => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const unset = String(c.outletBc) === 'unset';
        const slip = String(c.wallBc) === 'slip';
        const status = unset ? 'fail' : slip ? 'warn' : 'ok';

        return {
          status,
          statusLabel: unset
            ? 'Missing Boundary Condition (Singular Matrix!)'
            : slip
            ? 'Wall Approximation Warning (Boundary Layer Ignored)'
            : 'Materials & Boundary Conditions Well-Posed',
          feedback: unset
            ? phys === 'cfd'
              ? '[Critical Error] Outlet reference pressure (P = 0 Pa) is unset! Since Navier-Stokes contains only ∇p, the absolute pressure level is undetermined (Singular Matrix) and the solver fails.'
              : '[Critical Error] Electromagnetic termination boundary B3 is unset, making the wave-equation BVP ill-posed.'
            : slip
            ? 'Ideal slip / adiabatic walls underestimate pressure drop and thermal gradients. Use physical No-slip / convective cooling for realistic reactor predictions.'
            : `Assigned physically consistent BCs across B1–B3 (drive = ${c.inletVal}${phys === 'microwave' ? ' W' : ' Re'}). The linear system is well-posed and non-singular.`,
          metrics: [
            { label: 'Inlet / Port B1', value: phys === 'microwave' ? `${c.inletVal} W (2.45 GHz)` : `Re = ${c.inletVal}`, tone: 'ok' },
            { label: 'Wall B2', value: slip ? 'Slip / Adiabatic' : 'No-slip / Conv.', tone: slip ? 'warn' : 'ok' },
            { label: 'Ref / Outlet B3', value: unset ? 'Unset (Singular!)' : 'Defined (Well-posed)', tone: unset ? 'fail' : 'ok' },
          ],
          artifactTitle: 'boundary_conditions.txt (Educational BC Table)',
          artifactContent: `B1 (${phys === 'microwave' ? 'Port 1' : 'Inlet'})  : ${phys === 'microwave' ? `P_in = ${c.inletVal} W, f = 2.45 GHz` : `U_in = ${(Number(c.inletVal) / 400).toFixed(2)} m/s (Re=${c.inletVal})`}\nB2 (Wall)    : ${slip ? 'Slip / Adiabatic [APPROX]' : phys === 'microwave' ? 'Impedance BC + h=15 W/m2K' : 'No-slip (u = 0)'}\nB3 (Outlet)  : ${unset ? 'UNSET -> WARNING: SINGULAR SYSTEM MATRIX!' : phys === 'microwave' ? 'Matched PML / PEC' : 'Pressure p = 0 Pa (Reference)'}`,
          visual: {
            kind: 'fem-blueprint',
            title: 'Step 2 Boundary Condition Assignment Map',
            physicsMode: phys,
            stage: 'bc',
            geometryType: geom,
            meshType: String(c.meshType) === 'tri' ? 'tri' : 'quad-bl',
            meshDensity: (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine',
            bcWarning: unset ? 'B3 Unset (Singular Matrix!)' : undefined,
            fieldIntensity: Number(c.inletVal) / 1000,
            inletLabel: phys === 'microwave' ? `Port ${c.inletVal}W` : `Inlet Re=${c.inletVal}`,
            wallLabel: slip ? 'Slip / Adiab.' : 'No-slip / Cool',
            outletLabel: unset ? '⚠ Unset!' : phys === 'microwave' ? 'Matched' : 'P = 0 Pa',
          },
        };
      },
    },
    {
      id: 'fem-3-mesh',
      stepNumber: 3,
      shortTitle: '3. Mesh & Quality',
      title: 'Step 3: Mesh Element Type, Resolution, Boundary Layers & Quality Audit',
      toolBadge: 'COMSOL Mesh / Boundary Layers / λ/10 Rule',
      summary: {
        beginner:
          'Divide the domain into small triangular or quadrilateral tiles (mesh). Coarse meshes blur out wall eddies and microwave standing waves.',
        intermediate:
          'Enforce boundary-layer inflation along walls for CFD, and h ≤ λ/10 inside high-permittivity media for microwave waves.',
        advanced:
          'Low skewness quality (< 0.1) inflates matrix condition numbers. Structured Quad + boundary-layer inflation resolves steep wall gradients with far fewer DOFs than isotropic triangles.',
      },
      params: [
        {
          key: 'meshType',
          label: 'Mesh Element Type',
          type: 'select',
          options: [
            { value: 'quad-bl', label: 'Structured Quad + Wall Boundary Layers (Recommended)', hint: 'Superior boundary-gradient accuracy' },
            { value: 'tri', label: 'Unstructured Free Triangular Only', hint: 'Flexible for complex CAD; needs more elements near walls' },
          ],
        },
        {
          key: 'meshDensity',
          label: 'Mesh Resolution (Element Size h)',
          type: 'select',
          options: [
            { value: 'fine', label: 'Fine (h ≤ λ/12 — High Accuracy)', hint: 'Mesh-independent results' },
            { value: 'normal', label: 'Normal (h ≈ λ/8)', hint: 'Exploratory screening' },
            { value: 'coarse', label: 'Coarse (h ≈ λ/3 — Under-Resolved)', hint: 'Waves & vortices smeared out!' },
          ],
        },
      ],
      evaluate: (c) => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const mType = String(c.meshType) === 'tri' ? 'tri' : 'quad-bl';
        const mDens = (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine';

        const elems = (mDens === 'fine' ? 18400 : mDens === 'normal' ? 5200 : 840) * (mType === 'tri' ? 1.6 : 1);
        const minQual = mType === 'quad-bl' ? (mDens === 'coarse' ? 0.42 : 0.78) : mDens === 'coarse' ? 0.19 : 0.56;
        const ptsPerLambda = mDens === 'fine' ? 14 : mDens === 'normal' ? 8 : 3.2;
        const tooCoarse = mDens === 'coarse';
        const blWarn = phys === 'cfd' && mType === 'tri' && mDens !== 'fine';
        const status = tooCoarse ? 'fail' : blWarn || mDens === 'normal' ? 'warn' : 'ok';

        return {
          status,
          statusLabel: tooCoarse
            ? 'Under-Resolved Mesh (Fails λ/10 & BL Rules!)'
            : blWarn
            ? 'Triangular Mesh Slightly Coarse Near Walls'
            : `High-Quality Mesh Generated (Min Quality ${minQual.toFixed(2)})`,
          feedback: tooCoarse
            ? phys === 'microwave'
              ? `Only ${ptsPerLambda} elements per wavelength (target ≥ 10/λ) cannot resolve standing waves inside high-permittivity solvent (> 25% dispersion error)! Switch to Fine.`
              : 'Coarse elements smear out wall shear layers and recirculation vortices via numerical diffusion! Switch to Quad+BL and Fine.'
            : `${Math.round(elems).toLocaleString()} elements with minimum skewness quality ${minQual.toFixed(2)} (> 0.10 pass). ${
                mType === 'quad-bl'
                  ? 'Six wall boundary-layer inflation rows efficiently resolve steep gradients.'
                  : 'Generated unstructured triangles (adding wall boundary layers improves accuracy further).'
              }`,
          metrics: [
            { label: 'Total Elements', value: Math.round(elems).toLocaleString(), tone: 'neutral' },
            { label: 'Min Skewness', value: minQual.toFixed(2), tone: minQual < 0.25 ? 'fail' : minQual < 0.5 ? 'warn' : 'ok' },
            {
              label: phys === 'microwave' ? 'Wave Res. (el/λ)' : 'Wall BL',
              value: phys === 'microwave' ? `${ptsPerLambda} / λ` : mType === 'quad-bl' ? '6-Layer BL (y+≈1)' : 'No BL',
              tone: status,
            },
          ],
          artifactTitle: 'mesh_quality_stats.log',
          artifactContent: `Mesh Type        : ${mType === 'quad-bl' ? 'Structured Quad + 6 Boundary Layers' : 'Free Triangular'}\nDensity Preset   : ${mDens.toUpperCase()}\nNumber of elems  : ${Math.round(elems)}\nMin Skewness     : ${minQual.toFixed(3)} (Target > 0.10)\nResolution Check : ${tooCoarse ? 'FAIL (coarse!)' : 'PASS'}`,
          visual: {
            kind: 'fem-blueprint',
            title: `Step 3 Mesh Preview (${mType === 'quad-bl' ? 'Quad + BL' : 'Free Tri'} / ${mDens})`,
            physicsMode: phys,
            stage: 'mesh',
            geometryType: geom,
            meshType: mType,
            meshDensity: mDens,
            fieldIntensity: 0.5,
            inletLabel: phys === 'microwave' ? 'Port' : 'Inlet',
            wallLabel: mType === 'quad-bl' ? 'Wall (6-Layer BL)' : 'Wall (No BL)',
            outletLabel: 'Outlet',
            annotation: tooCoarse
              ? 'Mesh is too coarse to resolve spatial field gradients!'
              : 'Fine wall layers capture steep velocity/thermal gradients cleanly',
          },
        };
      },
    },
    {
      id: 'fem-4-solver',
      stepNumber: 4,
      shortTitle: '4. Solver & Residuals',
      title: 'Step 4: Linear/Nonlinear Solver (Direct vs Iterative) & Residual Monitoring',
      toolBadge: 'MUMPS (Direct) / GMRES + AMG (Iterative)',
      summary: {
        beginner:
          'Choose the linear-system engine solving tens of thousands of coupled equations: robust Direct solvers (higher RAM) vs memory-saving Iterative solvers for large 3D domains.',
        intermediate:
          'Direct MUMPS is the most reliable choice for 2D/medium-3D strongly coupled multiphysics. Loose tolerances (10⁻²) stop prematurely with unconverged flux balances.',
        advanced:
          'As outlined by Keyes et al. (2013), strongly nonlinear multiphysics requires Fully Coupled Newton-Raphson with preconditioned GMRES or direct LU and relative tolerance ≤ 10⁻⁶.',
      },
      params: [
        {
          key: 'solver',
          label: 'Linear Solver',
          type: 'select',
          options: [
            { value: 'mumps', label: 'Direct MUMPS (Robust — Recommended for 2D/Coupled)', hint: 'Converges reliably even for ill-conditioned matrices' },
            { value: 'gmres', label: 'Iterative GMRES + AMG Preconditioner', hint: 'Low RAM for huge 3D meshes' },
          ],
        },
        {
          key: 'relTol',
          label: 'Relative Convergence Tolerance',
          type: 'select',
          options: [
            { value: '1e-6', label: '10⁻⁶ (Tight — Recommended)', hint: 'Strict conservation & flux accuracy' },
            { value: '1e-4', label: '10⁻⁴ (Standard)', hint: 'Routine engineering baseline' },
            { value: '1e-2', label: '10⁻² (Too Loose — Premature Stop)', hint: 'Large conservation residuals remain' },
          ],
        },
      ],
      evaluate: (c) => {
        const unset = String(c.outletBc) === 'unset';
        const loose = String(c.relTol) === '1e-2';
        const isDirect = String(c.solver) === 'mumps';
        const coarse = String(c.meshDensity) === 'coarse';

        const iterCount = isDirect ? 8 : 22;
        const targetLog = c.relTol === '1e-6' ? -6 : c.relTol === '1e-4' ? -4 : -2;
        const pts = Array.from({ length: iterCount }, (_, i) => {
          const it = i + 1;
          if (unset) {
            return { x: it, y: Number((0.5 + it * 0.25 + detNoise(19, i) * 0.4).toFixed(2)) };
          }
          const rate = isDirect ? 0.92 : coarse ? 0.26 : 0.34;
          return { x: it, y: Number(Math.max(targetLog - 0.5, -0.2 - it * rate + detNoise(19, i) * 0.08).toFixed(2)) };
        });
        const status = unset ? 'fail' : loose ? 'warn' : 'ok';

        return {
          status,
          statusLabel: unset
            ? 'Solver Diverged — Singular Matrix!'
            : loose
            ? 'Stopped Early at 10⁻² (Conservation Error Remains)'
            : `Converged Cleanly with ${isDirect ? 'MUMPS Direct' : 'GMRES+AMG'}`,
          feedback: unset
            ? '[Solver Aborted] Leaving boundary B3 unset in Step 2 created a zero pivot (Singular Matrix), causing residuals to blow up! Return to Step 2 and define B3.'
            : loose
            ? 'A 10⁻² tolerance stops after a few iterations, leaving several percent error in mass/energy conservation. Tighten to 10⁻⁵–10⁻⁶.'
            : `${isDirect ? 'MUMPS Direct LU' : 'GMRES + AMG Preconditioning'} monotonically drove Newton residuals below ${c.relTol}, ensuring strict physical conservation.`,
          metrics: [
            { label: 'Convergence', value: unset ? 'Diverged (Zero Pivot)' : `Converged (${iterCount} iter)`, tone: unset ? 'fail' : 'ok' },
            { label: 'Final Residual', value: unset ? '1.8×10⁺³' : `${c.relTol}`, tone: status },
            { label: 'Est. RAM', value: isDirect ? '1.4 GB' : '0.35 GB (Low RAM)', tone: 'neutral' },
          ],
          artifactTitle: 'solver_convergence.log',
          artifactContent: unset
            ? `Linear solver: ${String(c.solver).toUpperCase()}\nERROR: Failed to find a solution.\nSingular matrix. There are 1 void equations (empty rows) for pressure/field reference at B3.`
            : `Stationary Solver (Fully Coupled Newton-Raphson)\nLinear Solver : ${isDirect ? 'MUMPS Direct' : 'GMRES + AMG'}\nIter 1: res = 1.2e-1 | Iter ${Math.floor(iterCount / 2)}: res = 3.4e-4 | Iter ${iterCount}: res = ${c.relTol}\nStatus: CONVERGED in ${isDirect ? '4.2 s' : '6.8 s'}`,
          visual: {
            kind: 'line-chart',
            title: 'Solver Residual Decay Curve (log10 Relative Residual vs Iteration)',
            xLabel: 'Iteration',
            yLabel: 'log10(Rel. Residual)',
            series: [{ name: unset ? 'Singular Divergence' : `${String(c.solver).toUpperCase()} Residual`, color: unset ? '#e11d48' : '#059669', points: pts }],
            thresholdY: { value: targetLog, label: `Tolerance ${c.relTol}`, color: '#0284c7' },
            yRange: unset ? [-1, 4] : [-7.5, 0.5],
          },
        };
      },
    },
    {
      id: 'fem-5-post',
      stepNumber: 5,
      shortTitle: '5. Post & Grid Check',
      title: 'Step 5: 2D Field Visualization & Mesh-Independence Verification',
      toolBadge: 'Post-Processing & Grid Independence Study',
      summary: {
        beginner:
          'Visualize the resulting temperature, velocity, or electric field maps, and verify that refining the mesh further no longer changes the answer (mesh independence).',
        intermediate:
          'The #1 trap in FEM is mistaking "pretty colored plots" for accurate physics. Confirm that key quantities (T_max or ΔP) vary by < 1–2% across coarse, normal, and fine meshes.',
        advanced:
          'Quantify discretization error via Richardson extrapolation / Grid Convergence Index (GCI) alongside global mass/energy conservation checks (< 0.1%).',
      },
      params: [],
      evaluate: (c) => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const unset = String(c.outletBc) === 'unset';
        const coarse = String(c.meshDensity) === 'coarse';
        const loose = String(c.relTol) === '1e-2';
        const slip = String(c.wallBc) === 'slip';
        const mType = String(c.meshType) === 'tri' ? 'tri' : 'quad-bl';
        const mDens = (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine';

        const gridErrPct = coarse ? 24.5 : mDens === 'normal' ? 4.8 : mType === 'quad-bl' ? 0.7 : 1.9;
        const maxTemp = (25 + Number(c.inletVal) * 0.14 * (coarse ? 0.76 : 1)).toFixed(1);
        const deltaP = (Number(c.inletVal) * 0.42 * (slip ? 0.35 : 1) * (coarse ? 1.25 : 1)).toFixed(1);
        const status = unset || coarse ? 'fail' : loose || slip || gridErrPct > 2.5 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: unset
            ? 'No Solution (Fix Step 2 BCs)'
            : coarse
            ? `Mesh Error ${gridErrPct}% (Coarse Mesh Failed!)`
            : status === 'warn'
            ? 'Visualized (Minor Approx. / Residual Error)'
            : 'Mesh Independence & Conservation Verified!',
          feedback: unset
            ? 'Step 4 diverged, leaving no physical field to visualize. Define boundary B3 in Step 2 and rerun.'
            : coarse
            ? `A colorful map renders, yet grid-independence auditing reveals a ${gridErrPct}% deviation from the fine reference! Classic "pretty picture ≠ accurate physics." Upgrade to Fine mesh in Step 3.`
            : `${phys === 'microwave' ? `Peak temperature ${maxTemp} °C & hotspot location` : `Pressure drop ΔP = ${deltaP} Pa & vortex length`} converged within ${gridErrPct}% (< 2% target), delivering design-ready FEM accuracy!`,
          metrics: [
            { label: phys === 'microwave' ? 'Peak Temp.' : 'Pressure Drop ΔP', value: unset ? '---' : phys === 'microwave' ? `${maxTemp} °C` : `${deltaP} Pa`, tone: status },
            { label: 'Mesh-Indep. Error', value: unset ? '---' : `${gridErrPct}%`, tone: gridErrPct > 5 ? 'fail' : gridErrPct > 2 ? 'warn' : 'ok' },
            { label: 'Flux Balance Err', value: unset ? '---' : loose ? '3.8% (Loose)' : '0.04% (Strict)', tone: unset ? 'fail' : loose ? 'warn' : 'ok' },
          ],
          artifactTitle: 'fem_post_verification.md',
          artifactContent: `=== FEM Multiphysics Post-Processing Audit ===\nPhysics     : ${phys.toUpperCase()} | Geometry: ${geom}\nMesh        : ${mType} / ${mDens} -> Grid Independence Error = ${gridErrPct}%\nSolver      : ${String(c.solver).toUpperCase()} (tol=${c.relTol})\nKey Output  : ${unset ? 'NO SOLUTION' : phys === 'microwave' ? `T_max = ${maxTemp} C` : `Delta_P = ${deltaP} Pa`}`,
          visual: {
            kind: 'fem-blueprint',
            title: unset
              ? 'No Solution (Diverged)'
              : `Step 5 Post-Processing: ${phys === 'microwave' ? '2D Temperature & Standing-Wave E-Field Hotspots' : '2D Velocity Field & Wall Separation Vortex'}`,
            physicsMode: phys,
            stage: 'field',
            geometryType: geom,
            meshType: mType,
            meshDensity: mDens,
            bcWarning: unset ? 'No Solution: Set Step 2 B3' : undefined,
            fieldIntensity: unset ? 0 : Number(c.inletVal) / 1000,
            inletLabel: phys === 'microwave' ? `${c.inletVal}W` : `Re=${c.inletVal}`,
            wallLabel: slip ? 'Slip' : 'No-slip',
            outletLabel: unset ? 'Error' : 'P=0',
            annotation: unset ? 'Field unavailable due to boundary error' : `Mesh-independence error ${gridErrPct}% (target < 2.0%)`,
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 22 : Math.max(66, 100 - warns * 13);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Analysis failed quality audit due to missing boundary condition or coarse mesh'
        : score >= 88
        ? 'Mastered all 5 COMSOL-style FEM stages (Geometry → BCs → Mesh → Solver → Grid Independence)!'
        : 'Converged solution obtained; tighten wall BCs, tolerance, or mesh density for design precision',
      analysis: `Config: ${c.physics} / ${c.geometry} / wall=${c.wallBc} / ref=${c.outletBc} / mesh=${c.meshType}(${c.meshDensity}) / solver=${c.solver}(${c.relTol}). Always verify well-posed boundary conditions and quantitative mesh independence.`,
      referenceNote: 'References: Turner et al. (1956), Hughes (2005), Li et al. (2009), Dickinson et al. (2014), Keyes et al. (2013)',
    };
  },
};

export const SURROGATE_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'surrogate',
  title: 'Surrogate Modeling, ROM & EGO Inverse-Design Workflow',
  subtitle:
    'Design of Experiments (LHS) & high-fidelity snapshots → surrogate architecture (Co-Kriging / POD-ROM / FNO) → accuracy & speedup audit → EGO inverse design & high-fidelity verification.',
  softwareEcosystem: 'BoTorch / SMT / PyMOR / Modulus / NeuralOperator',
  defaultConfig: {
    doe: 'lhs',
    nHigh: 25,
    method: 'co-kriging',
    podModes: 8,
    verifyHigh: 'yes',
  },
  bestPracticeConfig: {
    doe: 'lhs',
    nHigh: 30,
    method: 'co-kriging',
    podModes: 10,
    verifyHigh: 'yes',
  },
  failureModeConfig: {
    doe: 'clustered',
    nHigh: 5,
    method: 'pod-rom',
    podModes: 2,
    verifyHigh: 'no',
  },
  failureModeLabel: 'Failure Mode: Clustered 5 samples + 2-mode POD truncation + no HF verification',
  steps: [
    {
      id: 'surr-1-doe',
      stepNumber: 1,
      shortTitle: '1. DoE Sampling',
      title: 'Step 1: Design of Experiments (Latin Hypercube) & High-Fidelity Data Generation',
      toolBadge: 'LHS / Sobol Sequence + FEM Batch',
      summary: {
        beginner:
          'Because expensive FEM runs are limited, spread sample points evenly across the entire design space using Latin Hypercube Sampling (LHS) instead of clustering around past trials.',
        intermediate:
          'Following Sacks et al. (1989) DACE principles, space-filling LHS or Sobol sequences maximize information per high-fidelity evaluation.',
        advanced:
          'Under tight budgets, fuse many inexpensive low-fidelity runs (coarse FEM) with a handful of high-fidelity runs via multi-fidelity plans (Kennedy & O\'Hagan, 2000; Peherstorfer et al., 2018).',
      },
      params: [
        {
          key: 'doe',
          label: 'Sampling Plan (DoE)',
          type: 'select',
          options: [
            { value: 'lhs', label: 'Latin Hypercube / Sobol Sequence (Recommended)', hint: 'Uniform space-filling coverage' },
            { value: 'clustered', label: 'Clustered Around Prior Experience', hint: 'Severe extrapolation errors outside cluster' },
          ],
        },
        {
          key: 'nHigh',
          label: 'High-Fidelity FEM Sample Budget N_HF',
          type: 'slider',
          min: 5,
          max: 50,
          step: 5,
          unit: 'pts',
        },
      ],
      evaluate: (c) => {
        const clustered = String(c.doe) === 'clustered';
        const nH = Number(c.nHigh);
        const tooFew = nH < 15;
        const status = clustered || tooFew ? (clustered && tooFew ? 'fail' : 'warn') : 'ok';
        const cov = clustered ? 28 : Math.min(98, Math.round(35 + nH * 1.4));
        return {
          status,
          statusLabel: status === 'fail' ? 'Poor Space Filling (Extreme Extrapolation Risk)' : status === 'warn' ? 'Sample Budget / Spread Can Improve' : `LHS Space-Filling Coverage ${cov}% Achieved`,
          feedback: clustered
            ? 'Samples clustered around prior trials leave most of the design space unobserved, degrading both surrogate predictions and uncertainty estimates.'
            : tooFew
            ? `N_HF = ${nH} points are too sparse to capture nonlinear curvature; a rule of thumb is ~10 points per design dimension (or multi-fidelity fusion).`
            : `Generated ${nH} space-filling Latin Hypercube designs and completed parallel high-fidelity FEM batch runs.`,
          metrics: [
            { label: 'Space Coverage', value: `${cov}%`, tone: status },
            { label: 'HF FEM Runs', value: `${nH} runs`, tone: tooFew ? 'warn' : 'ok' },
          ],
          artifactTitle: 'doe_design_matrix.csv',
          artifactContent: `design_method = ${c.doe}\nn_high_fidelity = ${nH}\nspace_filling_coverage = ${cov}%\n# Passing snapshot matrix Y (N_dof x ${nH}) to Step 2...`,
          visual: {
            kind: 'bar-compare',
            title: 'Design-Space Coverage & Extrapolation Safety',
            yLabel: 'Score (%)',
            bars: [
              { label: 'Space Coverage', value: cov, color: status === 'fail' ? '#e11d48' : '#0284c7' },
              { label: 'Extrap. Safety', value: clustered ? 20 : Math.min(95, cov), color: '#059669' },
            ],
          },
        };
      },
    },
    {
      id: 'surr-2-model',
      stepNumber: 2,
      shortTitle: '2. Surrogate Model',
      title: 'Step 2: Surrogate Architecture (Co-Kriging / POD-ROM / FNO) & Training',
      toolBadge: 'Kriging / POD-Galerkin / FNO',
      summary: {
        beginner:
          'Train a millisecond proxy model from your snapshots: Co-Kriging for scalar optimization, or POD-ROM / FNO to predict entire 2D physical fields instantaneously.',
        intermediate:
          'In POD-ROM (Benner et al., 2015), retain enough SVD modes r to capture ≥ 99.9% cumulative energy. Co-Kriging exploits cross-fidelity correlation ρ for extreme data efficiency.',
        advanced:
          'Neural operators like FNO (Li et al., 2021) and MeshGraphNets (Pfaff et al., 2021) learn mappings between function spaces for resolution-invariant field prediction.',
      },
      params: [
        {
          key: 'method',
          label: 'Surrogate Architecture',
          type: 'select',
          options: [
            { value: 'co-kriging', label: 'Multi-Fidelity Co-Kriging (Best for Small Data)', hint: 'Exact uncertainty σ(x), links directly to EGO' },
            { value: 'pod-rom', label: 'Projection-Based POD-ROM (Field Conservation)', hint: 'SVD mode count r is critical' },
            { value: 'fno', label: 'FNO Neural Operator (Ultra-Fast 2D Fields)', hint: 'Resolution-invariant; prefers medium datasets' },
          ],
        },
        {
          key: 'podModes',
          label: 'Retained POD Modes r (when POD-ROM selected)',
          type: 'slider',
          min: 2,
          max: 16,
          step: 2,
          unit: 'modes',
          visibleWhen: (c) => String(c.method) === 'pod-rom',
        },
      ],
      evaluate: (c) => {
        const m = String(c.method);
        const r = Number(c.podModes);
        const nH = Number(c.nHigh);
        const clustered = String(c.doe) === 'clustered';
        const podUnder = m === 'pod-rom' && r < 6;
        const fnoFew = m === 'fno' && nH < 20;
        const relL2 = Number(
          (
            (podUnder ? 18.5 : m === 'co-kriging' ? 1.4 : m === 'pod-rom' ? 1.8 : 2.6) *
            (clustered ? 2.4 : 1) *
            (nH < 15 ? 1.8 : 1)
          ).toFixed(1)
        );
        const status = relL2 > 12 ? 'fail' : relL2 > 4 || fnoFew ? 'warn' : 'ok';

        const svdPts = Array.from({ length: 12 }, (_, i) => ({
          x: i + 1,
          y: Number((100 * (1 - Math.exp(-(i + 1) * 0.42))).toFixed(1)),
        }));

        return {
          status,
          statusLabel:
            status === 'fail'
              ? `Surrogate Rel. L2 Error ${relL2}% (Insufficient Accuracy!)`
              : status === 'warn'
              ? `Rel. L2 Error ${relL2}% (Tune Data / Modes)`
              : `High-Accuracy Surrogate Ready (L2 Error ${relL2}%, 11,250× Faster)`,
          feedback: podUnder
            ? `Retaining only r = ${r} POD modes captures < 60% of snapshot energy, discarding essential higher-order spatial variation! Increase r ≥ 8 (> 99% energy).`
            : fnoFew
            ? `FNO is powerful for full fields, but N_HF = ${nH} risks overfitting. Co-Kriging or POD-ROM excels in low-data regimes.`
            : `${m.toUpperCase()} converged with ${relL2}% test relative L2 error, accelerating a 15-minute FEM solve down to 0.08 ms (~11,250× speedup)!`,
          metrics: [
            { label: 'Test Rel. L2 Error', value: `${relL2}%`, tone: status },
            { label: 'Inference Speedup', value: '11,250×', tone: 'ok' },
            { label: 'Uncertainty (UQ)', value: m === 'co-kriging' ? 'Exact σ(x)' : 'Ensemble Needed', tone: 'neutral' },
          ],
          artifactTitle: 'surrogate_fit.log',
          artifactContent: `Model : ${m.toUpperCase()} | N_HF = ${nH} | DoE = ${c.doe}\nTest Relative L2 Error : ${relL2}%\nInference Latency      : 0.08 ms/query (vs 900 s FEM -> 11,250x speedup)`,
          visual: {
            kind: 'line-chart',
            title: 'POD Cumulative Singular-Value Energy Spectrum',
            xLabel: 'Retained Modes r',
            yLabel: 'Cumulative Energy (%)',
            series: [{ name: 'Cumulative Energy', color: '#7c3aed', points: svdPts }],
            thresholdY: { value: 99, label: 'Target 99% Line', color: '#059669' },
            yRange: [30, 102],
          },
        };
      },
    },
    {
      id: 'surr-3-ego',
      stepNumber: 3,
      shortTitle: '3. EGO & HF Audit',
      title: 'Step 3: EGO Inverse Design Optimization & Final High-Fidelity FEM Check',
      toolBadge: 'Jones EGO (1998) + Final HF Verification',
      summary: {
        beginner:
          'Search thousands of candidate designs in seconds using your surrogate, then run one final "ground-truth" high-fidelity FEM check on the winning design.',
        intermediate:
          'Jones et al. (1998) Efficient Global Optimization (EGO) balances exploration and exploitation via Expected Improvement. Never accept a surrogate optimum without high-fidelity verification.',
        advanced:
          'High-fidelity infill verification catches false optima in extrapolation regions and feeds discrepancies straight back to retrain the surrogate.',
      },
      params: [
        {
          key: 'verifyHigh',
          label: 'High-Fidelity FEM Verification of Optimal Candidate',
          type: 'select',
          options: [
            { value: 'yes', label: 'Run Final High-Fidelity FEM Check (Required)', hint: 'Eliminates false optima & extrapolation bugs' },
            { value: 'no', label: 'Trust Surrogate Alone (Unsafe)', hint: 'Misses hidden extrapolation errors' },
          ],
        },
      ],
      evaluate: (c) => {
        const ver = String(c.verifyHigh) === 'yes';
        const badUp = String(c.doe) === 'clustered' || (String(c.method) === 'pod-rom' && Number(c.podModes) < 6);
        const status = !ver || badUp ? (badUp && !ver ? 'fail' : 'warn') : 'ok';
        return {
          status,
          statusLabel: !ver
            ? 'HF Verification Skipped (Extrapolation Risk!)'
            : badUp
            ? 'HF Check Caught Surrogate Discrepancy (Retrain Ready)'
            : 'Inverse Design & High-Fidelity Audit Passed!',
          feedback: !ver
            ? 'Finalizing an engineering design solely on surrogate predictions is unsafe — surrogates can hallucinate false peaks in extrapolation! Always verify the optimum with a high-fidelity run.'
            : badUp
            ? 'Running the high-fidelity check caught a 16% surrogate discrepancy before production! Adding this point to the training set (EGO infill) fixes the model safely.'
            : 'High-fidelity FEM verification matched the EGO optimal candidate within 0.9%, cutting total optimization cost by 97.5%!',
          metrics: [
            { label: 'Total Cost Saved', value: '97.5% Saved', tone: 'ok' },
            { label: 'Final HF Check', value: ver ? (badUp ? 'Bias Caught → Fix' : '0.9% Err (Pass)') : 'Skipped (Unsafe)', tone: status },
          ],
          artifactTitle: 'ego_inverse_design.out',
          artifactContent: `EGO Optimal Candidate : x* = [Power=640W, Flow=0.38 m/s]\nSurrogate Prediction  : Uniformity = 94.2%\nHigh-Fidelity Check   : ${ver ? (badUp ? '78.4% [DISCREPANCY CAUGHT -> RETRAIN]' : '93.4% [VERIFIED < 1% ERROR]') : 'SKIPPED [UNSAFE]'}`,
          visual: {
            kind: 'bar-compare',
            title: 'Optimal Design Candidate: Surrogate Prediction vs High-Fidelity FEM',
            yLabel: 'Heating Uniformity (%)',
            bars: [
              { label: 'Surrogate Pred.', value: 94.2, color: '#7c3aed' },
              { label: 'HF FEM Ground Truth', value: badUp ? 78.4 : 93.4, color: badUp ? '#e11d48' : '#059669' },
            ],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 28 : Math.max(68, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Inverse design reliability compromised by clustered DoE, truncated POD, or skipped HF check'
        : 'Completed the full DoE → Surrogate → EGO Inverse Design → High-Fidelity Verification loop!',
      analysis: `Config: DoE=${c.doe} (N=${c.nHigh}) / model=${c.method} / HF-verify=${c.verifyHigh}. Reliable surrogate engineering combines space-filling sampling with mandatory high-fidelity verification of optimal designs.`,
      referenceNote: 'References: Sacks et al. (1989), Jones et al. (1998), Kennedy & O\'Hagan (2000), Benner et al. (2015), Peherstorfer et al. (2018), Pfaff et al. (2021)',
    };
  },
};

export const PIML_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'piml',
  title: 'Physics-Informed Machine Learning (PIML) Implementation Workflow',
  subtitle:
    'Select physics task (PINN / HNN / SINDy) → embed physics constraints (Lagaris hard BCs & Wang gradient balancing) → diagnose gradient pathology → verify conservation & extrapolation.',
  softwareEcosystem: 'DeepXDE / NVIDIA Modulus / PySINDy / JAX',
  defaultConfig: {
    task: 'pinn-helmholtz',
    bcMode: 'hard-lagaris',
    gradBalance: 'wang-annealing',
    curriculum: 'on',
  },
  bestPracticeConfig: {
    task: 'pinn-helmholtz',
    bcMode: 'hard-lagaris',
    gradBalance: 'wang-annealing',
    curriculum: 'on',
  },
  failureModeConfig: {
    task: 'pinn-helmholtz',
    bcMode: 'soft',
    gradBalance: 'fixed',
    curriculum: 'off',
  },
  failureModeLabel: 'Failure Mode: Soft BCs + fixed loss weights + no curriculum (Gradient Pathology!)',
  steps: [
    {
      id: 'piml-1-task',
      stepNumber: 1,
      shortTitle: '1. Task & Physics Law',
      title: 'Step 1: Physics Problem & Paradigm Selection (PINN / HNN / SINDy)',
      toolBadge: 'Cuomo et al. (2022) SciML Taxonomy',
      summary: {
        beginner:
          'Match your problem to the right PIML family: PINNs for PDE inverse problems, HNNs for energy-conserving mechanics, or SINDy to discover governing equations directly from data.',
        intermediate:
          'As Cuomo et al. (2022) note, classical FEM still dominates single well-posed forward PDE solves. PIML shines in sparse noisy inverse problems, data assimilation, and conservation-preserving rollouts.',
        advanced:
          'Choose among architectural hard constraints (Lagaris 1998 / Greydanus HNN 2019), physics-loss biases (Raissi PINN 2019), and sparse symbolic regression (Brunton SINDy 2016).',
      },
      params: [
        {
          key: 'task',
          label: 'PIML Target Task',
          type: 'select',
          options: [
            { value: 'pinn-helmholtz', label: '2D Helmholtz / Advection PDE (PINN Pathology Fix)', hint: 'Wang et al. (2021) benchmark' },
            { value: 'hnn-pendulum', label: 'Conservative Dynamics Rollout (Hamiltonian NN)', hint: 'Greydanus et al. (2019) conservation test' },
            { value: 'sindy-lorenz', label: 'Equation Discovery from Noisy Time Series (SINDy)', hint: 'Brunton et al. (2016) STLSQ' },
          ],
        },
      ],
      evaluate: (c) => {
        const t = String(c.task);
        return {
          status: 'ok',
          statusLabel: `PIML Task Configured (${t})`,
          feedback:
            t === 'pinn-helmholtz'
              ? 'Solving the oscillatory 2D Helmholtz PDE with a PINN — a famous benchmark where vanilla soft-BC fixed-weight PINNs fail at 15–30% error due to gradient imbalance.'
              : t === 'hnn-pendulum'
              ? 'Learning long-horizon pendulum/oscillator dynamics. Standard MLPs dissipate energy and spiral inward, whereas HNNs enforce symplectic Hamiltonian conservation.'
              : 'Discovering governing Lorenz equations from noisy trajectories via candidate library Θ(X) and STLSQ sparse regression.',
          metrics: [
            { label: 'Physics Embedding', value: t === 'pinn-helmholtz' ? 'PDE Residual + BC' : t === 'hnn-pendulum' ? 'Symplectic Form' : 'Sparse Regression', tone: 'ok' },
            { label: 'Key Reference', value: t === 'pinn-helmholtz' ? 'Wang 2021' : t === 'hnn-pendulum' ? 'Greydanus 2019' : 'Brunton 2016', tone: 'neutral' },
          ],
          artifactTitle: 'piml_problem_spec.py',
          artifactContent: `# MolSim Academy — PIML Problem Definition\ntask = "${t}"\n# Ready to configure physics embedding & training stabilizers in Step 2`,
          visual: {
            kind: 'bar-compare',
            title: 'Data Efficiency & Extrapolation Robustness: Pure ML vs PIML',
            yLabel: 'Robustness Score',
            bars: [
              { label: 'Pure ML (Extrap.)', value: 22, color: '#e11d48' },
              { label: 'Vanilla PINN', value: 58, color: '#d97706' },
              { label: 'Stabilized PIML', value: 94, color: '#059669' },
            ],
          },
        };
      },
    },
    {
      id: 'piml-2-embed',
      stepNumber: 2,
      shortTitle: '2. Constraints & Weights',
      title: 'Step 2: Boundary Enforcement (Hard vs Soft), Wang Adaptive Weights & Curriculum',
      toolBadge: 'Lagaris (1998) + Wang et al. (2021)',
      summary: {
        beginner:
          'Prevent PINNs from ignoring boundary conditions while chasing PDE residuals (gradient pathology) by enforcing hard boundaries or automatically rebalancing loss weights.',
        intermediate:
          'Wang et al. (2021) proved that |∇L_PDE| overwhelms |∇L_BC| by orders of magnitude in fixed-weight PINNs. Learning-rate annealing λ̂ = max|∇L_r|/mean|∇L_b| + modified MLP cuts errors by 50–100×.',
        advanced:
          'For simple geometries, Lagaris (1998) trial functions Ψ_t = A(x) + D(x)N(x;θ) zero out boundary residuals exactly; curriculum / seq2seq time-marching avoids trivial solutions in stiff advection.',
      },
      params: [
        {
          key: 'bcMode',
          label: 'Boundary / Structural Constraint Mode',
          type: 'select',
          options: [
            { value: 'hard-lagaris', label: 'Hard Constraint (Lagaris Trial / HNN / TV-Diff — Recommended)', hint: 'Guarantees exact BCs & conservation by construction' },
            { value: 'soft', label: 'Soft Penalty Only (Standard MLP / Raw FD)', hint: 'Risks BC slip, energy drift & noise amplification' },
          ],
        },
        {
          key: 'gradBalance',
          label: 'Composite Loss Gradient Balancing (Wang 2021)',
          type: 'select',
          options: [
            { value: 'wang-annealing', label: 'Adaptive Weight Annealing + Modified MLP (Recommended)', hint: 'Resolves gradient pathology (50–100× error drop)' },
            { value: 'fixed', label: 'Fixed Weight λ = 1.0 (Vanilla PINN)', hint: 'PDE gradients crush BC gradients → stalls' },
          ],
        },
        {
          key: 'curriculum',
          label: 'Curriculum Training / Time-Marching (seq2seq)',
          type: 'select',
          options: [
            { value: 'on', label: 'Curriculum Training ON (Easy → Hard Staging)', hint: 'Avoids flat trivial local minima' },
            { value: 'off', label: 'All-at-Once Training OFF', hint: 'Prone to trivial solutions at high frequency' },
          ],
        },
      ],
      evaluate: (c) => {
        const hard = String(c.bcMode) === 'hard-lagaris';
        const wang = String(c.gradBalance) === 'wang-annealing';
        const curr = String(c.curriculum) === 'on';
        const pathology = !hard && !wang;
        const gradRatio = pathology ? 480 : wang ? 1.15 : 18;
        const relErrPct = pathology ? 24.8 : hard && wang && curr ? 0.19 : hard || wang ? 1.4 : 8.5;
        const status = pathology ? 'fail' : relErrPct > 2.5 ? 'warn' : 'ok';

        const lossCurve = Array.from({ length: 20 }, (_, i) => {
          const ep = (i + 1) * 500;
          const val = pathology
            ? Number((-0.4 - Math.log10(i + 1) * 0.45 + detNoise(99, i) * 0.08).toFixed(2))
            : Number((-0.4 - i * (hard && wang ? 0.24 : 0.15) + detNoise(99, i) * 0.05).toFixed(2));
          return { x: ep, y: val };
        });

        return {
          status,
          statusLabel: pathology
            ? 'Gradient Flow Pathology! (Rel. L2 Error 24.8%)'
            : status === 'warn'
            ? `Rel. L2 Error ${relErrPct}% (Combine Remedies for 0.2%)`
            : `Balanced Gradients & High Accuracy (Rel. L2 Error ${relErrPct}%)`,
          feedback: pathology
            ? '[Reproduced Wang et al. (2021) Gradient Pathology!] PDE residual gradients overwhelmed boundary gradients by 480×, leaving BCs unsatisfied at 24.8% error! Enable Lagaris hard BCs or Wang adaptive weighting.'
            : hard && wang && curr
            ? `Combining Lagaris hard constraints, Wang adaptive weighting (grad ratio ${gradRatio}×), and curriculum staging cut error ~130× vs vanilla PINN down to ${relErrPct}%!`
            : `Partial stabilization lowered error to ${relErrPct}%. Combining hard constraints, Wang adaptive weights, and curriculum training pushes accuracy to ~0.2%.`,
          metrics: [
            { label: 'Grad Ratio |∇L_r|/|∇L_b|', value: `${gradRatio}×`, tone: gradRatio > 50 ? 'fail' : gradRatio > 5 ? 'warn' : 'ok' },
            { label: 'Rel. L2 Error', value: `${relErrPct}%`, tone: status },
            { label: 'BC Residual', value: hard ? '0.000 (Exact)' : pathology ? '0.19 (Broken)' : '0.004', tone: hard ? 'ok' : pathology ? 'fail' : 'warn' },
          ],
          artifactTitle: 'piml_training_loop.py',
          artifactContent: `# Physics-Informed Training Config\nbc_enforcement = "${c.bcMode}"\ngrad_balancing = "${c.gradBalance}"  # grad_ratio = ${gradRatio}x\ncurriculum     = "${c.curriculum}"\n# Final Relative L2 Error = ${relErrPct}%`,
          visual: {
            kind: 'line-chart',
            title: 'PIML Training Curve (log10 Relative L2 Error vs Epochs)',
            xLabel: 'Epochs',
            yLabel: 'log10(Rel. L2 Error)',
            series: [{ name: pathology ? 'Vanilla PINN (Pathology)' : 'Stabilized PIML', color: pathology ? '#e11d48' : '#059669', points: lossCurve }],
            thresholdY: { value: -2, label: '1% Error Line', color: '#0284c7' },
            yRange: [-4.5, 0],
          },
        };
      },
    },
    {
      id: 'piml-3-verify',
      stepNumber: 3,
      shortTitle: '3. Conservation & Audit',
      title: 'Step 3: Conservation Laws, Extrapolation Test & FEM vs PIML Selection Audit',
      toolBadge: 'Conservation Audit & FEM Comparison',
      summary: {
        beginner:
          'Test whether conservation laws (like total energy) still hold outside the training window, and confirm whether FEM or PIML is the right tool for your application.',
        intermediate:
          'Low training loss does not guarantee safe extrapolation; audit against independent FEM solutions, energy-drift metrics, and measurement noise.',
        advanced:
          'Avoid forcing purely conservative HNNs onto dissipative systems, and deploy PINNs where they beat FEM: sparse noisy inverse problems, data assimilation, and parametric queries.',
      },
      params: [],
      evaluate: (c) => {
        const hard = String(c.bcMode) === 'hard-lagaris';
        const wang = String(c.gradBalance) === 'wang-annealing';
        const pathology = !hard && !wang;
        const status = pathology ? 'fail' : hard && wang ? 'ok' : 'warn';
        const energyDrift = hard ? 0.38 : pathology ? 170 : 12;
        return {
          status,
          statusLabel: pathology
            ? 'Failed Extrapolation & Conservation Audit'
            : status === 'ok'
            ? 'Conservation Laws & Extrapolation Passed!'
            : 'Acceptable (Combine Hard BCs + Wang Weights for Best Robustness)',
          feedback: pathology
            ? 'Unresolved gradient pathology causes massive extrapolation and energy conservation error (170×10⁻³), making predictions physically unusable. Enable hard constraints or adaptive weights in Step 2.'
            : `Maintained physical conservation well into extrapolation (energy MSE = ${energyDrift}×10⁻³, ~${Math.round(170 / energyDrift)}× better than baseline MLP) in tight agreement with FEM reference!`,
          metrics: [
            { label: 'Energy Conserv. MSE', value: `${energyDrift} ×10⁻³`, tone: status },
            { label: 'Gain vs Baseline MLP', value: `${Math.max(1, Math.round(170 / energyDrift))}×`, tone: status },
          ],
          artifactTitle: 'piml_audit_report.txt',
          artifactContent: `Task : ${c.task}\nEnergy Conservation MSE : ${energyDrift}e-3 (Baseline MLP: 170e-3)\nFEM vs PIML Guidance    : Use FEM for single well-posed forward PDE; use PIML for sparse noisy inverse problems & conservation-preserving surrogates.`,
          visual: {
            kind: 'bar-compare',
            title: 'Long-Horizon Extrapolation Conservation Error (Lower is Better)',
            yLabel: 'Energy MSE (×10⁻³)',
            bars: [
              { label: 'Pure Data MLP', value: 170, color: '#94a3b8' },
              { label: 'Your PIML Config', value: energyDrift, color: status === 'fail' ? '#e11d48' : '#059669' },
            ],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(70, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Gradient flow pathology broke boundary satisfaction and conservation'
        : 'Completed the full PIML implementation workflow (physics embedding → gradient balancing → conservation audit)!',
      analysis: `Config: ${c.task} / constraint=${c.bcMode} / grad-balance=${c.gradBalance} / curriculum=${c.curriculum}. Practical PIML success hinges on neutralizing gradient imbalance via hard constraints or adaptive loss weighting.`,
      referenceNote: 'References: Lagaris et al. (1998), Brunton et al. (2016), Greydanus et al. (2019), Wang et al. (2021), Cuomo et al. (2022)',
    };
  },
};
