import { TopicWorkflowDef, StepEvaluation } from '../types';

function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 91.7 + i * 217.3) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const MLIP_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'mlip',
  title: 'Machine Learning Interatomic Potential (MLIP) Implementation Workflow',
  subtitle:
    'Experience DFT dataset curation (diversity & force labels) → equivariant model architecture → training & parity verification → Active Learning & long-time MD stability testing.',
  softwareEcosystem: 'NequIP / MACE / DeePMD-kit / GAP + LAMMPS / ASE',
  defaultConfig: {
    sampling: 'diverse-aimd',
    forceLabels: 'yes',
    arch: 'e3-gnn',
    rcut: 5.5,
    lossRatio: 'force-heavy',
    activeLearning: 'on',
  },
  bestPracticeConfig: {
    sampling: 'diverse-aimd',
    forceLabels: 'yes',
    arch: 'e3-gnn',
    rcut: 5.5,
    lossRatio: 'force-heavy',
    activeLearning: 'on',
  },
  failureModeConfig: {
    sampling: 'eq-only',
    forceLabels: 'no',
    arch: 'hdnnp',
    rcut: 3.0,
    lossRatio: 'energy-only',
    activeLearning: 'off',
  },
  failureModeLabel: 'Failure Mode: Equilibrium-only + no force labels + r_c = 3.0 Å + no Active Learning',
  steps: [
    {
      id: 'mlip-1-data',
      stepNumber: 1,
      shortTitle: '1. DFT Dataset Design',
      title: 'Step 1: DFT Reference Dataset Construction (Configuration Diversity & Force Labels)',
      toolBadge: 'VASP / QE → extxyz Dataset',
      summary: {
        beginner:
          'Build the DFT textbook that teaches the ML model atomic physics. Include not just calm equilibrium snapshots, but also hot/strained structures and the exact force vector on every atom.',
        intermediate:
          'Each configuration provides 1 scalar energy but 3N force gradient components. Training on forces boosts data efficiency dramatically.',
        advanced:
          'As emphasized by Unke et al. (2021), equilibrium-only datasets create unphysical potential "holes" where production MD collapses. Cover high-T AIMD, strained cells, defects, and repulsive walls.',
      },
      params: [
        {
          key: 'sampling',
          label: 'DFT Configuration Sampling Strategy',
          type: 'select',
          options: [
            { value: 'diverse-aimd', label: 'High-T AIMD + Strained Cells + Defects (Recommended)', hint: 'Broad configuration-space coverage' },
            { value: 'eq-only', label: 'Room-T Equilibrium Only (High Extrapolation Risk)', hint: 'Fails on close contacts & reactions' },
          ],
        },
        {
          key: 'forceLabels',
          label: 'Include Atomic Force & Stress Labels',
          type: 'select',
          options: [
            { value: 'yes', label: 'Energy + Forces (3N) + Stress (Required)', hint: 'High-accuracy gradient supervision' },
            { value: 'no', label: 'Total Energy Only (No Forces)', hint: 'Oscillatory gradients → unstable MD' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const eqOnly = String(c.sampling) === 'eq-only';
        const noForce = String(c.forceLabels) === 'no';
        const status = noForce ? 'fail' : eqOnly ? 'warn' : 'ok';
        return {
          status,
          statusLabel: noForce
            ? 'Missing Force Labels (Unsuitable for MD)'
            : eqOnly
            ? 'Narrow Diversity (Extrapolation Hole Risk)'
            : 'High-Quality DFT Dataset Ready',
          feedback: noForce
            ? 'Training on total energies alone leaves the potential surface oscillatory between data points, ruining derivatives F = -∇E and destabilizing MD! Always include 3N DFT force labels.'
            : eqOnly
            ? 'Room-temperature equilibrium snapshots leave high-T collisions, strained states, and reactions outside the training domain, risking bond collapse in production MD.'
            : 'Curated 1,200 diverse DFT frames (72,000 force components) computed at consistent E_cut and k-point density.',
          metrics: [
            { label: 'DFT Frames', value: '1,200 frames', tone: 'neutral' },
            { label: 'Force Labels (3N)', value: noForce ? '0 (Missing!)' : '72,000 comps', tone: noForce ? 'fail' : 'ok' },
            { label: 'Space Coverage', value: eqOnly ? 'Narrow (Eq. only)' : 'Broad (High-T/Strain)', tone: eqOnly ? 'warn' : 'ok' },
          ],
          artifactTitle: 'train_dataset.extxyz (Educational Dataset Header)',
          artifactContent: `64\nLattice="10.8 0 0 0 10.8 0 0 0 10.8" Properties=species:S:1:pos:R:3${noForce ? '' : ':forces:R:3'} energy=-342.1842 pbc="T T T"\n# Dataset coverage: ${eqOnly ? '300K equilibrium only [HIGH EXTRAPOLATION RISK]' : '300K-1200K + ±8% strain + defects'}`,
          visual: {
            kind: 'bar-compare',
            title: 'Physical Information Richness in Reference Dataset',
            yLabel: 'Information Coverage (%)',
            bars: [
              { label: 'Near-Equilibrium', value: 95, color: '#0284c7' },
              { label: 'High-T / Repulsive', value: eqOnly ? 12 : 88, color: eqOnly ? '#d97706' : '#059669' },
              { label: 'Force & Stress', value: noForce ? 0 : 96, color: noForce ? '#e11d48' : '#7c3aed' },
            ],
          },
        };
      },
    },
    {
      id: 'mlip-2-arch',
      stepNumber: 2,
      shortTitle: '2. E(3) Model Design',
      title: 'Step 2: MLIP Architecture (E(3) Equivariance), Cutoff Radius & Loss Weighting',
      toolBadge: 'NequIP / MACE / HDNNP / GAP',
      summary: {
        beginner:
          'Pick a physics-aware architecture that gives identical energies when a molecule rotates or shifts, and choose how far each atom sees its neighbors (cutoff radius).',
        intermediate:
          'E(3)-equivariant GNNs (e.g., NequIP: Batzner et al., 2022; MACE) enforce rotational equivariance via spherical-harmonic tensor products, needing 10–100× less data than Behler-Parrinello (2007) descriptors.',
        advanced:
          'An undersized cutoff r_c misses second-shell coordination and medium-range interactions. Heavily weighting forces in L = w_E L_E + w_F L_F is standard practice for stable MD.',
      },
      params: [
        {
          key: 'arch',
          label: 'MLIP Architecture Generation',
          type: 'select',
          options: [
            { value: 'e3-gnn', label: 'E(3) Equivariant GNN (NequIP / MACE)', hint: 'Top accuracy & data efficiency' },
            { value: 'gap-soap', label: 'GAP + SOAP Kernel (Bartók 2010)', hint: 'Built-in GP uncertainty, strong on small data' },
            { value: 'hdnnp', label: 'Behler-Parrinello HDNNP (2007)', hint: 'Very fast; descriptors scale with species' },
          ],
        },
        {
          key: 'rcut',
          label: 'Local Cutoff Radius r_c',
          type: 'slider',
          min: 3.0,
          max: 7.0,
          step: 0.5,
          unit: 'Å',
        },
        {
          key: 'lossRatio',
          label: 'Loss Weight Ratio (w_E : w_F)',
          type: 'select',
          options: [
            { value: 'force-heavy', label: 'Force-Heavy (1 : 100 — Recommended)', hint: 'Sharp forces & NVE energy conservation' },
            { value: 'energy-only', label: 'Energy Only (1 : 0)', hint: 'Force errors skyrocket' },
          ],
        },
      ],
      evaluate: (c) => {
        const rcut = Number(c.rcut);
        const noForceLoss = String(c.lossRatio) === 'energy-only' || String(c.forceLabels) === 'no';
        const shortCut = rcut < 4.5;
        const arch = String(c.arch);
        const baseForceMae = arch === 'e3-gnn' ? 18 : arch === 'gap-soap' ? 35 : 52;
        const forceMae = Math.round(baseForceMae * (shortCut ? 2.4 : 1) * (noForceLoss ? 4.5 : 1));
        const status = noForceLoss || shortCut ? 'fail' : 'ok';

        return {
          status,
          statusLabel: noForceLoss
            ? 'Zero Force Loss (Force MAE > 200 meV/Å)'
            : shortCut
            ? 'Cutoff Too Short (2nd Shell Missing)'
            : 'E(3) Symmetry & Cutoff Well-Configured',
          feedback: noForceLoss
            ? 'With zero force supervision (or missing force labels), predicted force MAE explodes. Always weight forces heavily in the loss.'
            : shortCut
            ? `r_c = ${rcut.toFixed(1)} Å truncates 2nd-neighbor shells and H-bond chains, leaving local environments incomplete. Set r_c ≥ 5.0–6.0 Å.`
            : `${arch === 'e3-gnn' ? 'E(3) equivariant message passing' : arch === 'gap-soap' ? 'SOAP smooth atomic-density kernel' : 'Behler-Parrinello symmetry functions'} guarantees exact translation, rotation, and permutation symmetry with expected force MAE ≈ ${forceMae} meV/Å.`,
          metrics: [
            { label: 'Physical Symmetry', value: 'Exact E(3)', tone: 'ok' },
            { label: 'Est. Force MAE', value: `${forceMae} meV/Å`, tone: forceMae > 100 ? 'fail' : forceMae > 45 ? 'warn' : 'ok' },
            { label: 'Effective Receptive Field', value: arch === 'e3-gnn' ? `${(rcut * 2.5).toFixed(1)} Å (MP)` : `${rcut.toFixed(1)} Å`, tone: shortCut ? 'fail' : 'ok' },
          ],
          artifactTitle: 'mlip_config.yaml (Educational Model Config)',
          artifactContent: `model: ${arch}\nr_max: ${rcut.toFixed(1)}  # Angstrom\nl_max: ${arch === 'e3-gnn' ? '2  # Equivariant irreps (0e+1o+2e)' : 'N/A'}\nloss_coeffs:\n  total_energy: 1.0\n  forces: ${noForceLoss ? '0.0  # WARNING!' : '100.0'}`,
          visual: {
            kind: 'bar-compare',
            title: 'Predicted Force MAE Comparison (Lower is Better; Target < 50 meV/Å)',
            yLabel: 'Force MAE (meV/Å)',
            bars: [
              { label: 'Your Design', value: forceMae, color: status === 'fail' ? '#e11d48' : '#059669' },
              { label: 'MD Ready Target', value: 50, color: '#0284c7' },
            ],
          },
        };
      },
    },
    {
      id: 'mlip-3-train',
      stepNumber: 3,
      shortTitle: '3. Train & Parity Check',
      title: 'Step 3: Training & DFT vs MLIP Force Parity Verification',
      toolBadge: 'PyTorch / AdamW + EMA',
      summary: {
        beginner:
          'Check whether the MLIP’s predictions on unseen DFT test frames fall tightly along the ideal diagonal line (y = x).',
        intermediate:
          'Verify held-out Energy RMSE (< 2 meV/atom) and Force MAE (< 50 meV/Å), checking closely for outliers in high-force repulsive or reactive regimes.',
        advanced:
          'Randomly splitting correlated AIMD frames leaks temporal neighbors and inflates apparent accuracy. Always validate parity on independent trajectories.',
      },
      params: [],
      evaluate: (c) => {
        const noForce = String(c.lossRatio) === 'energy-only' || String(c.forceLabels) === 'no';
        const shortCut = Number(c.rcut) < 4.5;
        const arch = String(c.arch);
        const spread = (arch === 'e3-gnn' ? 0.08 : arch === 'gap-soap' ? 0.14 : 0.2) * (shortCut ? 2.2 : 1) * (noForce ? 3.5 : 1);

        const pts = Array.from({ length: 24 }, (_, i) => {
          const trueF = -2.2 + (i / 23) * 4.4;
          const predF = trueF + detNoise(77, i) * spread * (1 + Math.abs(trueF) * 0.25);
          return {
            x: Number(trueF.toFixed(2)),
            y: Number(Math.max(-3.5, Math.min(3.5, predF)).toFixed(2)),
            color: Math.abs(predF - trueF) > 0.45 ? '#e11d48' : '#0284c7',
          };
        });
        const status = noForce || shortCut ? 'fail' : spread > 0.25 ? 'warn' : 'ok';
        return {
          status,
          statusLabel: status === 'fail' ? 'Severe Parity Scatter (Poor Force Accuracy)' : 'DFT vs MLIP Parity Verified',
          feedback:
            status === 'fail'
              ? 'Multiple red outliers deviate sharply from the y = x parity line. Fix upstream force labels and cutoff radius.'
              : `Achieved R² = ${(1 - spread * 0.08).toFixed(4)} on the held-out test set. Remember: low static test MAE does not guarantee stable long-time MD — test dynamics in Step 4!`,
          metrics: [
            { label: 'Energy RMSE', value: `${(spread * 14).toFixed(1)} meV/atom`, tone: status },
            { label: 'Force R²', value: (1 - Math.min(0.45, spread * 0.12)).toFixed(4), tone: status },
            { label: 'Speedup vs DFT', value: arch === 'hdnnp' ? '50,000×' : '3,500×', tone: 'ok' },
          ],
          artifactTitle: 'training_metrics.json',
          artifactContent: `{\n  "arch": "${arch}",\n  "val_energy_rmse_meV_per_atom": ${(spread * 14).toFixed(2)},\n  "val_force_mae_meV_per_A": ${Math.round(spread * 240)},\n  "speedup_vs_dft": "${arch === 'hdnnp' ? '50000x' : '3500x'}"\n}`,
          visual: {
            kind: 'scatter-parity',
            title: 'DFT Reference vs MLIP Predicted Atomic Force F_x Parity Plot',
            xLabel: 'DFT Force F_true (eV/Å)',
            yLabel: 'MLIP Predicted Force F_pred (eV/Å)',
            points: pts,
            minVal: -3.2,
            maxVal: 3.2,
            annotation: 'Closer to y = x indicates higher accuracy (red dots mark > 0.45 eV/Å error)',
          },
        };
      },
    },
    {
      id: 'mlip-4-al',
      stepNumber: 4,
      shortTitle: '4. Active Learning & MD',
      title: 'Step 4: Active Learning Loop & Long-Time MD Stability / Energy Conservation',
      toolBadge: 'Query-by-Committee + LAMMPS Production',
      summary: {
        beginner:
          'Run long MD with your trained MLIP. Whenever the AI encounters an unfamiliar geometry, Active Learning pauses, queries DFT for ground truth, and patches the potential before it can blow up.',
        intermediate:
          'Monitor ensemble force disagreement (σ_F) on the fly; automatically trigger DFT labeling and retraining on high-uncertainty frames to eliminate unphysical extrapolation holes.',
        advanced:
          'Even models with tiny test MAE can suffer bond collapse during ns-scale MD. Deploy to production only after passing Active Learning, NVE energy conservation, and RDF reproduction.',
      },
      params: [
        {
          key: 'activeLearning',
          label: 'Active Learning (On-the-Fly Retraining Loop)',
          type: 'select',
          options: [
            { value: 'on', label: 'AL Loop ON (Monitor Ensemble σ_F — Recommended)', hint: 'Automatically patches potential holes' },
            { value: 'off', label: 'AL OFF (One-Shot Training Only)', hint: 'Extrapolation crash risk in long MD' },
          ],
        },
      ],
      evaluate: (c) => {
        const noForce = String(c.lossRatio) === 'energy-only' || String(c.forceLabels) === 'no';
        const shortCut = Number(c.rcut) < 4.5;
        const eqOnly = String(c.sampling) === 'eq-only';
        const alOn = String(c.activeLearning) === 'on';
        const crash = noForce || shortCut || (eqOnly && !alOn);
        const warn = !crash && !alOn;

        const driftPts = Array.from({ length: 20 }, (_, i) => {
          const ps = i * 50;
          if (crash) {
            return { x: ps, y: i < 6 ? Number((0.02 * i).toFixed(2)) : Number((0.4 + Math.pow(i - 5, 2) * 0.8).toFixed(1)) };
          }
          return { x: ps, y: Number((0.008 + i * (alOn ? 0.0004 : 0.004) + Math.abs(detNoise(88, i)) * 0.006).toFixed(3)) };
        });

        return {
          status: crash ? 'fail' : warn ? 'warn' : 'ok',
          statusLabel: crash
            ? 'Long MD Collapsed into Extrapolation Hole!'
            : warn
            ? 'Completed, but No AL Safety Net for New Regimes'
            : '1 ns MLIP-MD Stable & Energy Conservation Passed',
          feedback: crash
            ? 'Mid-trajectory, the simulation entered an unsampled high-energy collision, fell into an unphysical attractive hole (bond collapse), and blew up! Enable force labels, adequate cutoff, and Active Learning.'
            : warn
            ? 'This trajectory survived, but enabling Active Learning protects you automatically when extrapolating to higher temperatures or new compositions.'
            : 'After automatically labeling 34 high-uncertainty frames via DFT, 1 ns NVE-MD achieved < 0.02 meV/atom/ps energy drift and AIMD-level RDF accuracy!',
          metrics: [
            { label: '1 ns MD Stability', value: crash ? 'Crashed @ 300 ps' : 'Completed (Stable)', tone: crash ? 'fail' : 'ok' },
            { label: 'NVE Conservation', value: crash ? 'Diverged' : alOn ? 'Excellent (<0.02)' : 'Mild Drift', tone: crash ? 'fail' : warn ? 'warn' : 'ok' },
            { label: 'AL Queried DFT Frames', value: alOn ? '+34 frames' : '0 (Disabled)', tone: alOn ? 'ok' : 'warn' },
          ],
          artifactTitle: 'active_learning_md.log',
          artifactContent: crash
            ? `MD step 150000: max_force_uncertainty = 1.85 eV/A [EXTRAPOLATION!]\nMD step 152400: Atoms fused (r < 0.4 A) -> SIMULATION BLOWN UP`
            : `AL Cycle 1->3: +34 uncertain configs queried to DFT & retrained\nProduction 1 ns NVE-MD: Energy drift = 0.014 meV/atom/ps [PASS]\nRDF agreement vs AIMD : MAE = 0.03 [QUANTUM ACCURACY ACHIEVED]`,
          visual: {
            kind: 'line-chart',
            title: 'Cumulative Total-Energy Drift During MLIP-MD Production Test',
            xLabel: 'MD Time (ps)',
            yLabel: '|ΔE_tot| (meV/atom)',
            series: [{ name: crash ? 'Extrapolation Crash' : 'MLIP-MD Drift', color: crash ? '#e11d48' : '#059669', points: driftPts }],
            thresholdY: { value: 0.2, label: 'Stability Limit', color: '#0284c7' },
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
        ? 'Long-time MD collapsed due to missing force supervision, short cutoff, or no Active Learning'
        : 'Completed an end-to-end MLIP & Active Learning pipeline uniting DFT accuracy with MD speed!',
      analysis: `Config: data=${c.sampling} / forces=${c.forceLabels} / arch=${c.arch} / r_c=${c.rcut} Å / AL=${c.activeLearning}. Production MLIP validation requires both low test parity errors and active-learning-verified MD stability.`,
      referenceNote: 'References: Behler & Parrinello (2007), Bartók et al. (2010), Behler (2016), Unke et al. (2021), Batzner et al. (2022)',
    };
  },
};

export const NEB_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'neb',
  title: 'Reaction Path, Transition State & Free-Energy Surface (NEB / MetaD) Workflow',
  subtitle:
    'Optimize endpoints & interpolate path → configure CI-NEB or WT-MetaD → converge MEP / FES → verify single imaginary frequency & compute Eyring reaction rate k(T).',
  softwareEcosystem: 'VASP + VTST (CI-NEB) / ORCA / PLUMED + GROMACS',
  defaultConfig: {
    method: 'ci-neb',
    interp: 'idpp',
    nImages: 9,
    climbing: 'on',
    gamma: 10,
    tempK: 300,
  },
  bestPracticeConfig: {
    method: 'ci-neb',
    interp: 'idpp',
    nImages: 9,
    climbing: 'on',
    gamma: 10,
    tempK: 300,
  },
  failureModeConfig: {
    method: 'ci-neb',
    interp: 'linear',
    nImages: 3,
    climbing: 'off',
    gamma: 1,
    tempK: 300,
  },
  failureModeLabel: 'Failure Mode: Linear interpolation (clashes) + 3 images + CI OFF',
  steps: [
    {
      id: 'neb-1-init',
      stepNumber: 1,
      shortTitle: '1. Endpoints & Init Path',
      title: 'Step 1: Endpoint Optimization & Initial Reaction Path Interpolation',
      toolBadge: 'ASE NEB / IDPP Interpolator',
      summary: {
        beginner:
          'Prepare stable reactant and product geometries and create intermediate snapshots ("images") linking them. Straight-line interpolation often causes atoms to collide.',
        intermediate:
          'Cartesian linear interpolation frequently produces unphysical atomic overlaps during rotations, crashing DFT. IDPP (Image Dependent Pair Potential) interpolates interatomic distances cleanly.',
        advanced:
          'Following Henkelman et al. (2000), too few images degrade path tangent estimates τ̂ and miss narrow barriers; 7–11 intermediate images are standard.',
      },
      params: [
        {
          key: 'method',
          label: 'Path / Barrier Exploration Method',
          type: 'select',
          options: [
            { value: 'ci-neb', label: 'CI-NEB (0 K Static PES Saddle Search)', hint: 'Standard for catalysis & solid-state reactions' },
            { value: 'wt-metad', label: 'Well-Tempered MetaD (Finite-T FES)', hint: 'Includes entropy in solution & biomolecules' },
          ],
        },
        {
          key: 'interp',
          label: 'Initial Intermediate Image Interpolation',
          type: 'select',
          visibleWhen: (c) => String(c.method) === 'ci-neb',
          options: [
            { value: 'idpp', label: 'IDPP Distance Interpolation (Recommended)', hint: 'Avoids steric clashes cleanly' },
            { value: 'linear', label: 'Simple Cartesian Linear Interpolation', hint: 'Risks atomic clashes & SCF crash' },
          ],
        },
        {
          key: 'nImages',
          label: 'Movable Intermediate Images',
          type: 'slider',
          min: 3,
          max: 15,
          step: 2,
          unit: 'images',
          visibleWhen: (c) => String(c.method) === 'ci-neb',
        },
      ],
      evaluate: (c) => {
        const isNeb = String(c.method) === 'ci-neb';
        const lin = isNeb && String(c.interp) === 'linear';
        const few = isNeb && Number(c.nImages) < 5;
        const status = lin || few ? 'warn' : 'ok';
        const minDist = lin ? 0.54 : 1.12;
        return {
          status,
          statusLabel: lin
            ? 'Atomic Overlap in Initial Path'
            : few
            ? 'Too Few Images (Poor Tangent Resolution)'
            : 'Endpoints & Initial Path Ready',
          feedback: !isNeb
            ? 'Selected Well-Tempered Metadynamics for finite-temperature free-energy sampling. Configure collective variables (CVs) and bias factor γ next.'
            : lin
            ? `Linear Cartesian interpolation squeezed atoms down to ${minDist} Å in intermediate images! Switch to IDPP interpolation to preserve realistic bond lengths.`
            : few
            ? `Only ${c.nImages} images leave the barrier peak poorly resolved, degrading tangent estimates. Use 7–11 images.`
            : `IDPP interpolation produced ${c.nImages} smooth intermediate images with safe minimum atomic distance ${minDist} Å.`,
          metrics: [
            { label: 'Method', value: isNeb ? 'CI-NEB' : 'WT-MetaD', tone: 'neutral' },
            { label: 'Min Atom Distance', value: `${minDist.toFixed(2)} Å`, tone: lin ? 'warn' : 'ok' },
            { label: 'Path Resolution', value: isNeb ? `${c.nImages} images` : 'Continuous CV', tone: few ? 'warn' : 'ok' },
          ],
          artifactTitle: isNeb ? 'neb_init.py (Educational ASE-IDPP Script)' : 'plumed_cv_init.dat',
          artifactContent: isNeb
            ? `neb = NEB(images, climb=${c.climbing === 'on' ? 'True' : 'False'})\nneb.interpolate(method="${c.interp}")  # min_dist = ${minDist} A`
            : `# Collective Variable (CV) definition\nd1: DISTANCE ATOMS=1,2\nang: TORSION ATOMS=1,2,3,4`,
          visual: {
            kind: 'energy-profile',
            title: isNeb ? 'Initial Interpolated Path Energy Profile (Pre-Optimization)' : 'Target 1D Free-Energy Barrier Schematic',
            xLabel: 'Reaction Coordinate s',
            yLabel: 'Energy (eV)',
            curve: Array.from({ length: 21 }, (_, i) => {
              const s = i / 20;
              const base = 1.15 * Math.exp(-Math.pow((s - 0.5) / 0.18, 2)) - 0.25 * s;
              const bump = lin ? 1.4 * Math.exp(-Math.pow((s - 0.45) / 0.12, 2)) : 0;
              return { x: Number(s.toFixed(2)), y: Number((base + bump).toFixed(2)) };
            }),
            annotation: lin
              ? 'Unphysical steric-clash energy spike caused by linear interpolation'
              : 'Smooth initial band ready for safe MEP optimization',
          },
        };
      },
    },
    {
      id: 'neb-2-config',
      stepNumber: 2,
      shortTitle: '2. Saddle / Bias Setup',
      title: 'Step 2: Climbing Image (CI-NEB) or WT-MetaD Bias Factor γ Configuration',
      toolBadge: 'Henkelman (2000) / Bussi & Laio (2020)',
      summary: {
        beginner:
          'Pinpoint the exact mountain pass peak (saddle point). Regular NEB images often straddle the crest on either side, underestimating the reaction barrier.',
        intermediate:
          'CI-NEB removes spring forces on the highest-energy image and inverts its tangent force to climb directly onto the exact 1st-order saddle. WT-MetaD exponentially decays Gaussian hill heights via bias factor γ to guarantee convergence.',
        advanced:
          'Set WT-MetaD γ = (T + ΔT)/T to match expected barrier ΔF‡ (typically γ = 8–15). Unbounded γ → ∞ reverts to non-tempered MetaD and causes overfilling oscillations.',
      },
      params: [
        {
          key: 'climbing',
          label: 'Climbing Image (CI-NEB)',
          type: 'select',
          visibleWhen: (c) => String(c.method) === 'ci-neb',
          options: [
            { value: 'on', label: 'CI-NEB ON (Exact Saddle Convergence — Recommended)', hint: 'Zero extra cost for exact TS' },
            { value: 'off', label: 'Standard NEB Only (CI OFF)', hint: 'Images miss crest → underestimates barrier' },
          ],
        },
        {
          key: 'gamma',
          label: 'WT-MetaD Bias Factor γ',
          type: 'slider',
          min: 1,
          max: 30,
          step: 1,
          unit: '',
          visibleWhen: (c) => String(c.method) === 'wt-metad',
        },
      ],
      evaluate: (c) => {
        const isNeb = String(c.method) === 'ci-neb';
        const ciOn = String(c.climbing) === 'on';
        const gamma = Number(c.gamma);
        const fail = isNeb ? false : gamma <= 2;
        const warn = isNeb ? !ciOn : gamma > 22;
        return {
          status: fail ? 'fail' : warn ? 'warn' : 'ok',
          statusLabel: isNeb
            ? ciOn
              ? 'CI-NEB Exact Saddle Mode Active'
              : 'Standard NEB (Saddle Peak Missed Risk)'
            : fail
            ? 'γ Too Small to Escape Free-Energy Basin'
            : warn
            ? 'γ Very High (Over-Exploration Risk)'
            : `WT-MetaD Bias Factor γ = ${gamma} Optimal`,
          feedback: isNeb
            ? ciOn
              ? 'Applying F_CI = -∇E + 2(∇E·τ̂)τ̂ drives the highest-energy image rigorously onto the exact 1st-order saddle point.'
              : 'With CI OFF, discrete images straddle the barrier peak and systematically underestimate narrow activation barriers.'
            : fail
            ? 'With γ ≤ 2, effective sampling temperature is too low to escape the reactant basin. Increase γ to 8–15.'
            : `Effective CV temperature T_eff = ${gamma * Number(c.tempK)} K smoothly decays deposited hill heights to reconstruct a converged FES.`,
          metrics: [
            {
              label: isNeb ? 'Climbing Mode' : 'Bias Factor γ',
              value: isNeb ? (ciOn ? 'ON (Exact TS)' : 'OFF (Interpolated)') : `γ = ${gamma}`,
              tone: fail ? 'fail' : warn ? 'warn' : 'ok',
            },
            {
              label: 'Barrier Precision',
              value: isNeb ? (ciOn ? '±0.005 eV' : '±0.14 eV bias') : fail ? 'Trapped' : '±0.04 eV',
              tone: fail ? 'fail' : warn ? 'warn' : 'ok',
            },
          ],
          artifactTitle: isNeb ? 'INCAR_CINEB (Educational Config)' : 'plumed_wtmetad.dat',
          artifactContent: isNeb
            ? `IMAGES   = ${c.nImages}\nSPRING   = -5.0\nLCLIMB   = ${ciOn ? '.TRUE.   # Climbing Image ON' : '.FALSE.'}\nIBRION   = 3 ; IOPT = 7   # FIRE optimizer`
            : `METAD ARG=d1 PACE=500 HEIGHT=1.2 SIGMA=0.15 BIASFACTOR=${gamma} TEMP=${c.tempK}`,
          visual: {
            kind: 'energy-profile',
            title: isNeb ? 'Converged Reaction Path Image Placement (CI ON vs OFF)' : 'WT-MetaD Reconstructed Free-Energy Surface F(s)',
            xLabel: 'Reaction Coordinate s',
            yLabel: 'Energy / Free Energy (eV)',
            curve: Array.from({ length: 25 }, (_, i) => {
              const s = i / 24;
              return { x: Number(s.toFixed(2)), y: Number((1.05 * Math.exp(-Math.pow((s - 0.5) / 0.16, 2)) - 0.2 * s).toFixed(3)) };
            }),
            markers: isNeb
              ? Array.from({ length: Number(c.nImages) }, (_, idx) => {
                  const s = (idx + 1) / (Number(c.nImages) + 1);
                  const shiftedS = ciOn && Math.abs(s - 0.5) < 0.12 ? 0.5 : s === 0.5 && !ciOn ? 0.41 : s;
                  const y = Number((1.05 * Math.exp(-Math.pow((shiftedS - 0.5) / 0.16, 2)) - 0.2 * shiftedS).toFixed(3));
                  const isTop = Math.abs(shiftedS - 0.5) < 0.02;
                  return { x: Number(shiftedS.toFixed(2)), y, highlight: isTop, color: isTop ? '#e11d48' : '#0284c7', label: isTop ? 'TS (Saddle)' : undefined };
                })
              : [{ x: 0.5, y: 0.95, highlight: true, color: '#e11d48', label: 'ΔF‡' }],
            annotation: isNeb
              ? ciOn
                ? 'Red marker locks squarely onto the exact 1st-order saddle point'
                : 'Without CI, images straddle the peak and underestimate barrier height'
              : 'Reconstructs true FES from accumulated bias: -γ/(γ-1) V*(s)',
          },
        };
      },
    },
    {
      id: 'neb-3-verify',
      stepNumber: 3,
      shortTitle: '3. Freq Check & Rate k(T)',
      title: 'Step 3: Imaginary-Frequency Verification & Eyring Rate Constant k(T)',
      toolBadge: 'Hessian Frequency + Eyring TST (1935)',
      summary: {
        beginner:
          'Verify that the discovered peak is a genuine transition state by checking atomic vibrations: exactly one imaginary frequency along the reaction coordinate confirms a true saddle, ready for Eyring rate calculation.',
        intermediate:
          'A true 1st-order saddle has exactly one negative Hessian eigenvalue (1 imaginary mode). Plug ΔG‡ into Eyring’s equation k = (k_B T/h) exp(-ΔG‡/k_B T) to compute the rate constant.',
        advanced:
          'In Eyring TST (1935), κ ≈ 1 gives an upper-bound rate. Note exponential sensitivity: just 0.06 eV (~1.4 kcal/mol) of barrier error shifts k(T) by a full order of magnitude at 300 K.',
      },
      params: [
        {
          key: 'tempK',
          label: 'Reaction Temperature T (Eyring Evaluation)',
          type: 'slider',
          min: 250,
          max: 600,
          step: 25,
          unit: 'K',
        },
      ],
      evaluate: (c) => {
        const isNeb = String(c.method) === 'ci-neb';
        const ciOn = String(c.climbing) === 'on';
        const few = isNeb && Number(c.nImages) < 5;
        const metaFail = !isNeb && Number(c.gamma) <= 2;
        const T = Number(c.tempK);
        const trueBarrierEv = 0.95;
        const estBarrierEv = metaFail ? 0.2 : isNeb && !ciOn ? (few ? 0.72 : 0.83) : 0.95;
        const kB_eV = 8.617333e-5;
        const h_eVs = 4.135667e-15;
        const kTrue = ((kB_eV * T) / h_eVs) * Math.exp(-trueBarrierEv / (kB_eV * T));
        const kEst = ((kB_eV * T) / h_eVs) * Math.exp(-estBarrierEv / (kB_eV * T));
        const ratio = kEst / Math.max(kTrue, 1e-30);
        const status = metaFail ? 'fail' : ratio > 5 || ratio < 0.2 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: metaFail
            ? 'Rate Unavailable (Basin Not Escaped)'
            : status === 'warn'
            ? `Barrier Error Overestimated Rate by ${ratio.toFixed(1)}×!`
            : 'Single Imaginary Mode Confirmed & Eyring k(T) Computed',
          feedback: metaFail
            ? 'Step 2 γ was too small to cross the barrier. Increase γ ≥ 8.'
            : status === 'warn'
            ? `Underestimating the barrier by only ${(trueBarrierEv - estBarrierEv).toFixed(2)} eV amplified via exp(-ΔG‡/k_B T) into a ${ratio.toFixed(1)}× rate error at T = ${T} K! This highlights why CI-NEB ON and sufficient images are crucial.`
            : `Hessian analysis confirmed exactly 1 imaginary frequency (ν‡ = 482i cm⁻¹ along bond cleavage). With ΔG‡ = ${estBarrierEv.toFixed(2)} eV, Eyring rate k(${T} K) = ${kEst.toExponential(2)} s⁻¹.`,
          metrics: [
            { label: 'Est. Barrier ΔG‡', value: `${estBarrierEv.toFixed(2)} eV`, tone: status },
            { label: 'Imaginary Modes', value: isNeb && !ciOn ? '0 or >1 (Not TS!)' : '1 mode (482i cm⁻¹)', tone: isNeb && !ciOn ? 'warn' : 'ok' },
            { label: `Eyring k(${T} K)`, value: `${kEst.toExponential(2)} s⁻¹`, tone: status },
          ],
          artifactTitle: 'eyring_tst_summary.txt',
          artifactContent: `Transition State Verification:\n  Imaginary frequencies : ${isNeb && !ciOn ? '0 (NOT AT EXACT SADDLE POINT!)' : '1 (482i cm^-1 -> Verified 1st-order saddle)'}\n  Barrier dG_ddagger    : ${estBarrierEv.toFixed(3)} eV (Ref: ${trueBarrierEv.toFixed(3)} eV)\n  Temperature T         : ${T} K\n  Eyring k(T) [kappa=1] : ${kEst.toExponential(3)} s^-1`,
          visual: {
            kind: 'bar-compare',
            title: `Predicted vs Exact log10(Reaction Rate Constant k) at T = ${T} K`,
            yLabel: 'log10(k / s⁻¹)',
            bars: [
              { label: 'Your Computed Rate', value: Number(Math.log10(Math.max(kEst, 1e-20)).toFixed(2)), color: status === 'ok' ? '#059669' : '#d97706' },
              { label: 'Exact Saddle Ref.', value: Number(Math.log10(Math.max(kTrue, 1e-20)).toFixed(2)), color: '#0284c7' },
            ],
            annotation: 'Small barrier errors grow exponentially into orders-of-magnitude rate errors',
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(65, 100 - warns * 15);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Insufficient bias prevented crossing the transition barrier'
        : score >= 88
        ? 'Completed full reaction path → exact saddle/FES → imaginary mode → Eyring k(T) workflow!'
        : 'Path found, but enabling CI-NEB or IDPP prevents order-of-magnitude rate errors',
      analysis: `Method: ${c.method} (T = ${c.tempK} K). Because reaction rates depend exponentially on barrier height, exact 1st-order saddles (CI-NEB + 1 imaginary mode) or converged WT-MetaD are indispensable.`,
      referenceNote: 'References: Eyring (1935), Torrie & Valleau (1977), Henkelman et al. (2000), Laio & Parrinello (2002), Bussi & Laio (2020)',
    };
  },
};

export const CGMD_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'cgmd',
  title: 'Coarse-Grained MD (CG-MD / Martini / DPD) Implementation Workflow',
  subtitle:
    'Map atoms to CG beads → parameterize interactions (Martini 3 / DPD χ mapping) → run microsecond dynamics with time-scale calibration → validate structure & backmap to all-atom.',
  softwareEcosystem: 'GROMACS + Martini 3 / LAMMPS DPD / OpenMSCG',
  defaultConfig: {
    cgMethod: 'martini3',
    dtFs: 20,
    chiParam: 3.5,
    timeScaleCorr: 'on',
    backmap: 'yes',
  },
  bestPracticeConfig: {
    cgMethod: 'martini3',
    dtFs: 20,
    chiParam: 3.5,
    timeScaleCorr: 'on',
    backmap: 'yes',
  },
  failureModeConfig: {
    cgMethod: 'martini2',
    dtFs: 50,
    chiParam: 0.5,
    timeScaleCorr: 'off',
    backmap: 'no',
  },
  failureModeLabel: 'Failure Mode: Martini 2 over-stickiness + Δt = 50 fs blow-up + no time scaling',
  steps: [
    {
      id: 'cg-1-map',
      stepNumber: 1,
      shortTitle: '1. CG Mapping & FF',
      title: 'Step 1: All-Atom-to-Bead Mapping & Coarse-Grained Force Field Selection',
      toolBadge: 'Martinize2 / Polyply / DPD Builder',
      summary: {
        beginner:
          'Group 3–4 heavy atoms into a single "bead" to cut particle counts dramatically and reach microsecond self-assembly of lipid membranes and polymers (100–1000× longer than all-atom MD).',
        intermediate:
          'Choose between top-down thermodynamic models (Martini 3 / DPD matching partitioning free energies) and bottom-up force-matching (MS-CG) depending on your target property.',
        advanced:
          'Martini 3 (Souza et al., 2021) resolved the protein–protein over-stickiness of Martini 2.0 (Marrink et al., 2007) by introducing rebalanced small/tiny (S/T) bead sizes.',
      },
      params: [
        {
          key: 'cgMethod',
          label: 'Coarse-Grained Model / Force Field',
          type: 'select',
          options: [
            { value: 'martini3', label: 'Martini 3 (Recommended — 4:1 to 2:1)', hint: 'Fixes over-stickiness; bio & materials' },
            { value: 'dpd', label: 'DPD (Soft Potential Mesoscale Fluid)', hint: 'Flory-Huggins χ mapping, μm scale' },
            { value: 'martini2', label: 'Martini 2.0 (Legacy)', hint: 'Known over-aggregation bias' },
          ],
        },
        {
          key: 'chiParam',
          label: 'DPD Flory-Huggins χ Parameter (A–B Repulsion)',
          type: 'slider',
          min: 0.5,
          max: 8.0,
          step: 0.5,
          unit: '',
          visibleWhen: (c) => String(c.cgMethod) === 'dpd',
        },
      ],
      evaluate: (c) => {
        const m = String(c.cgMethod);
        const warnM2 = m === 'martini2';
        const chi = Number(c.chiParam);
        const aij = (25 + 3.27 * chi).toFixed(1);
        return {
          status: warnM2 ? 'warn' : 'ok',
          statusLabel: warnM2 ? 'Martini 2 Over-Stickiness Caution' : `${m === 'martini3' ? 'Martini 3' : 'DPD'} Mapping & Parameters Ready`,
          feedback: warnM2
            ? 'Martini 2.0 is known to over-aggregate soluble proteins and hydrophobic solutes (over-stickiness). Martini 3 is recommended for new studies.'
            : m === 'dpd'
            ? `Using Groot & Warren (1997) Δa_ij = 3.27 χ with a_ii = 25.0 yields cross-repulsion a_ij = ${aij} (χ = ${chi.toFixed(1)}).`
            : 'Mapped rings and polar headgroups using Martini 3 R/S/T bead sizes, reducing degrees of freedom by ~10× while preserving partitioning balance.',
          metrics: [
            { label: 'DOF Reduction', value: m === 'dpd' ? '≈ 1/40' : '≈ 1/10', tone: 'ok' },
            { label: 'Interaction Balance', value: m === 'dpd' ? `a_ij = ${aij}` : m === 'martini3' ? 'Martini 3 Balanced' : 'Martini 2 (Sticky)', tone: warnM2 ? 'warn' : 'ok' },
          ],
          artifactTitle: m === 'dpd' ? 'in.dpd (Educational LAMMPS DPD Input)' : 'martini_cg.top',
          artifactContent:
            m === 'dpd'
              ? `pair_style dpd 1.0 1.0 34387\npair_coeff 1 1 25.0 4.5  # a_ii = 25 (rho=3)\npair_coeff 1 2 ${aij} 4.5  # Groot-Warren chi=${chi.toFixed(1)}`
              : `#include "${m}.itp"\n; 4 heavy atoms -> 1 CG bead (S/T beads enabled in Martini 3)`,
          visual: {
            kind: 'bar-compare',
            title: 'Accessible Simulation Timescale Speedup vs All-Atom MD',
            yLabel: 'Timescale Factor',
            bars: [
              { label: 'All-Atom MD (Ref)', value: 1, color: '#64748b' },
              { label: 'Martini CG-MD', value: 250, color: '#0284c7' },
              { label: 'DPD Mesoscale', value: 1000, color: '#7c3aed' },
            ],
          },
        };
      },
    },
    {
      id: 'cg-2-run',
      stepNumber: 2,
      shortTitle: '2. CG-MD & Time Scale',
      title: 'Step 2: Coarse-Grained Dynamics (Large Δt & Speedup Time Calibration)',
      toolBadge: 'GROMACS / LAMMPS + Time-Scale Calibration',
      summary: {
        beginner:
          'Smoother free-energy landscapes let you use Δt = 20 fs (10× larger than all-atom MD!), simulating microsecond self-assembly effortlessly.',
        intermediate:
          'Coarse-graining removes atomic friction and artificially speeds up dynamics by ~4×. Always apply time-scale calibration (×4) when reporting diffusion or assembly kinetics.',
        advanced:
          'Keep Noid’s (2013) CG challenges (friction loss, transferability, representability) in mind, and stay within Δt ≤ 20–30 fs for Martini stability.',
      },
      params: [
        {
          key: 'dtFs',
          label: 'CG-MD Timestep Δt',
          type: 'slider',
          min: 10,
          max: 50,
          step: 5,
          unit: 'fs',
        },
        {
          key: 'timeScaleCorr',
          label: 'Dynamic Speedup Time-Scale Calibration (×4 Factor)',
          type: 'select',
          options: [
            { value: 'on', label: 'Time Calibration ON (Standard ×4 Scaling)', hint: 'Accurate physical diffusion & relaxation times' },
            { value: 'off', label: 'Uncalibrated (Raw CG Time)', hint: 'Overestimates kinetic rates by ~4×' },
          ],
        },
      ],
      evaluate: (c) => {
        const dt = Number(c.dtFs);
        const unstable = dt > 30 && String(c.cgMethod) !== 'dpd';
        const noCorr = String(c.timeScaleCorr) === 'off';
        const status = unstable ? 'fail' : noCorr ? 'warn' : 'ok';
        const orderPts = Array.from({ length: 20 }, (_, i) => ({
          x: i * 0.1,
          y: unstable ? (i < 5 ? 0.2 : 0) : Number((0.88 * (1 - Math.exp(-i / 4.5)) + detNoise(52, i) * 0.025).toFixed(2)),
        }));
        return {
          status,
          statusLabel: unstable
            ? `Martini Bonds Diverged at Δt = ${dt} fs!`
            : noCorr
            ? 'Self-Assembly Complete (Time Uncalibrated)'
            : 'Microsecond Self-Assembly & Time Calibration Complete',
          feedback: unstable
            ? `Δt = ${dt} fs is too large for Martini bonded/angle stiffness, blowing up integration! Reduce Δt to ≤ 20 fs.`
            : noCorr
            ? 'Self-assembled structure formed cleanly, but omitting the ~4× friction-loss calibration biases reported diffusion coefficients and kinetics.'
            : `Stably simulated 2.0 μs CG time (~8.0 μs effective physical time) at Δt = ${dt} fs, converging membrane/micelle order parameter to S = 0.88.`,
          metrics: [
            { label: 'Run Stability', value: unstable ? 'Diverged (Δt high)' : 'Stable', tone: unstable ? 'fail' : 'ok' },
            { label: 'Order Param. S', value: unstable ? 'NaN' : '0.88 (Assembled)', tone: unstable ? 'fail' : 'ok' },
            { label: 'Time Calibration', value: noCorr ? 'Uncalibrated (4× off)' : 'Calibrated (×4.0)', tone: noCorr ? 'warn' : 'ok' },
          ],
          artifactTitle: 'cg_prod.mdp',
          artifactContent: `dt = ${(dt / 1000).toFixed(3)} ; ${dt} fs\n; Effective physical time = ${noCorr ? 'RAW (uncalibrated)' : '4.0 x CG_time'}\n; Self-assembly order parameter S = ${unstable ? 'CRASHED' : '0.88'}`,
          visual: {
            kind: 'line-chart',
            title: 'Self-Assembly Order Parameter S(t) Evolution (Microsecond Scale)',
            xLabel: 'CG Simulation Time (μs)',
            yLabel: 'Order Parameter S',
            series: [{ name: 'Assembly Order S(t)', color: unstable ? '#e11d48' : '#059669', points: orderPts }],
            thresholdY: { value: 0.8, label: 'Assembled Threshold', color: '#0284c7' },
            yRange: [0, 1.05],
          },
        };
      },
    },
    {
      id: 'cg-3-backmap',
      stepNumber: 3,
      shortTitle: '3. Validate & Backmap',
      title: 'Step 3: Structural Validation (vs All-Atom Ref) & Backmapping',
      toolBadge: 'backward.py / CG2AT2',
      summary: {
        beginner:
          'Validate the assembled mesoscale structure against all-atom benchmarks, then reconstruct atomic detail (backmapping) whenever you need to inspect H-bonds or local reactions.',
        intermediate:
          'Check bilayer thickness, area per lipid, and RDF against all-atom references to rule out over-aggregation, then run CG2AT backmapping + short EM/NVT relaxation.',
        advanced:
          'Classic multiscale coupling: μs-scale CG-MD self-assembly → backmapping to all-atom → short all-atom MD or QM/MM for local chemical specificity.',
      },
      params: [
        {
          key: 'backmap',
          label: 'All-Atom Backmapping & Local Relaxation',
          type: 'select',
          options: [
            { value: 'yes', label: 'Run Backmapping (Multiscale Coupling)', hint: 'Enables atomic H-bond & local analysis' },
            { value: 'no', label: 'Finish at Coarse-Grained Level', hint: 'Mesoscale morphology & phase diagrams only' },
          ],
        },
      ],
      evaluate: (c) => {
        const unstable = Number(c.dtFs) > 30 && String(c.cgMethod) !== 'dpd';
        const warnM2 = String(c.cgMethod) === 'martini2';
        const back = String(c.backmap) === 'yes';
        const status = unstable ? 'fail' : warnM2 ? 'warn' : 'ok';
        return {
          status,
          statusLabel: unstable
            ? 'Cannot Validate (Upstream Crash)'
            : warnM2
            ? 'Over-Aggregation Bias Detected (Use Martini 3)'
            : 'Mesoscale Validation & Multiscale Hand-off Complete',
          feedback: unstable
            ? 'Step 2 CG-MD diverged, producing no final structure. Reduce Δt to ≤ 20 fs.'
            : warnM2
            ? 'Detected excessive aggregation compared to all-atom reference (over-stickiness). Switching to Martini 3 restores accurate thickness and association equilibria.'
            : back
            ? 'Matched all-atom reference bilayer thickness within 1% (3.82 vs 3.85 nm) and completed CG2AT backmapping + short EM/NVT relaxation with zero clashes!'
            : 'Completed mesoscale phase-separation and thickness validation (add backmapping whenever atomic H-bond resolution is needed).',
          metrics: [
            { label: 'Thickness Error', value: unstable ? '---' : warnM2 ? '9.2% (Sticky)' : '0.8% (Accurate)', tone: status },
            { label: 'All-Atom Backmap', value: unstable ? 'Unavailable' : back ? 'Done (EM Relaxed)' : 'Skipped', tone: unstable ? 'fail' : 'ok' },
          ],
          artifactTitle: 'cg_validation_backmap.log',
          artifactContent: `CG Method : ${c.cgMethod}\nMembrane thickness : ${unstable ? 'FAILED' : warnM2 ? '4.21 nm (Ref 3.85 nm)' : '3.82 nm (Ref 3.85 nm)'}\nBackmapping (CG->AA): ${back ? 'COMPLETED (0 steric clashes after 500-step EM)' : 'Not requested'}`,
          visual: {
            kind: 'bar-compare',
            title: 'Agreement Score vs All-Atom Reference (Structure / Thermo / Kinetics)',
            yLabel: 'Fidelity Score (%)',
            bars: [
              { label: 'Mesoscale Struct.', value: unstable ? 0 : warnM2 ? 72 : 96, color: '#0284c7' },
              { label: 'Partition ΔG', value: unstable ? 0 : warnM2 ? 78 : 94, color: '#059669' },
              { label: 'Dynamic Timescale', value: unstable ? 0 : String(c.timeScaleCorr) === 'on' ? 88 : 35, color: '#7c3aed' },
            ],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(68, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'CG-MD diverged due to oversized timestep Δt'
        : 'Completed coarse-grained mapping → μs dynamics → time calibration → backmapping!',
      analysis: `Config: ${c.cgMethod} / Δt=${c.dtFs} fs / time-calib=${c.timeScaleCorr} / backmap=${c.backmap}. Managing structural, thermodynamic, and kinetic trade-offs (Noid, 2013) is central to reliable coarse-grained simulations.`,
      referenceNote: 'References: Groot & Warren (1997), Izvekov & Voth (2005), Marrink et al. (2007), Noid (2013), Souza et al. (2021)',
    };
  },
};
