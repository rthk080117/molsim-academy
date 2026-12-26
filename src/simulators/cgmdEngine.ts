// 2D Dissipative Particle Dynamics (DPD) + Martini 2.0 / Martini 3 / MS-CG Comparison Engine
// Grounded in:
//  - Groot & Warren (1997, JCP 107, 4423): DPD Modified VV (λ=0.5) vs Euler, a_ii=25 (ρ=3),
//    Flory-Huggins χ = 0.286 Δa (monomer) / 0.306 Δa (polymer), Schmidt number Sc ≈ 1 vs 10^3
//  - Marrink et al. (2007, JPCB 111, 7812): Martini 2.0 P4 water room-temp freezing + 10% BP4 antifreeze
//  - Souza et al. (2021, Nat. Methods 18, 382): Martini 3 dedicated W water + protein stickiness solved
//  - Izvekov & Voth (2005) & Noid (2013): Bottom-up PMF representability & transferability

export type BeadType = 'W' | 'H' | 'T';
export type DPDIntegrator = 'mod-vv' | 'euler';

export interface CGBead {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number;
  fy: number;
  type: BeadType;
  molId: number;
}

export interface CGBond {
  i: number;
  j: number;
}

export interface CGMDParams {
  nChains: number; // Number of amphiphile chains (8 .. 34)
  tailLength: number; // Number of hydrophobic T beads per chain (1 .. 4)
  aWT: number; // Water-Tail repulsion parameter (25 .. 100)
  aWH: number; // Water-Head repulsion parameter (15 .. 35)
  kT: number; // Reduced thermal energy (0.4 .. 2.0)
  gammaDPD: number; // DPD dissipative friction coefficient γ (1.5 .. 8.0)
  dtReduced: number; // Integration step (0.015 .. 0.065)
  integrator: DPDIntegrator; // Groot & Warren (1997) Modified VV (λ=0.5) vs Euler
}

export interface CGMDState {
  boxL: number;
  beads: CGBead[];
  bonds: CGBond[];
  step: number;
  temperature: number;
  tempDriftPct: number; // (T_meas - kT) / kT * 100%
  floryChi: number; // Groot & Warren (1997 Eq. 24): χ = 0.286 * (aWT - 25)
  floryChiPolymer: number; // Eq. 27: χN = 0.306 * Δa * (tailLength + 1)
  schmidtNumber: number; // Sc = ν / D (~1.0 vs real water 10^3, Groot & Warren Eq. 37)
  clusterCount: number;
  avgClusterSize: number;
  segregationIndex: number; // 0 .. 1
  cgSpeedupRatio: number;
}

const RC = 1.0;
const A_SELF = 25.0; // Groot & Warren (1997): a_ii = 25 k_B T for ρ = 3, water κ⁻¹ ≈ 16
const K_BOND = 28.0;
const R0_BOND = 0.62;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrap(v: number, L: number): number {
  const r = v % L;
  return r < 0 ? r + L : r;
}

function minImg(d: number, L: number): number {
  if (d > 0.5 * L) return d - L;
  if (d < -0.5 * L) return d + L;
  return d;
}

// Groot & Warren (1997, Sec. VII Eq. 37): analytical estimate of DPD Schmidt number Sc = ν / D
// Real water has Sc ~ 10^3, whereas standard DPD (γ=4.5..6.75, ρ=3) yields Sc ~ 0.6..1.5!
export function estimateDPDSchmidt(gammaDPD: number, kT: number): number {
  const rho = 3.0;
  const D = (45 * kT) / (2 * Math.PI * gammaDPD * rho); // Groot & Warren Eq. 35
  const nuKin = D / 2;
  const nuDiss = (2 * Math.PI * gammaDPD * rho) / 1575; // Groot & Warren Eq. 36
  return (nuKin + nuDiss) / Math.max(1e-6, D);
}

export function createCGMDState(params: CGMDParams, seed = 42): CGMDState {
  const rand = mulberry32(seed);
  const boxL = 10.5;
  const totalBeadsTarget = 220;
  const beads: CGBead[] = [];
  const bonds: CGBond[] = [];

  for (let c = 0; c < params.nChains; c++) {
    const hx = rand() * boxL;
    const hy = rand() * boxL;
    const angle = rand() * Math.PI * 2;
    const headIdx = beads.length;
    beads.push({
      x: hx,
      y: hy,
      vx: (rand() - 0.5) * Math.sqrt(params.kT),
      vy: (rand() - 0.5) * Math.sqrt(params.kT),
      fx: 0,
      fy: 0,
      type: 'H',
      molId: c,
    });

    let prevIdx = headIdx;
    for (let t = 1; t <= params.tailLength; t++) {
      const tx = wrap(hx + Math.cos(angle) * R0_BOND * t, boxL);
      const ty = wrap(hy + Math.sin(angle) * R0_BOND * t, boxL);
      const idx = beads.length;
      beads.push({
        x: tx,
        y: ty,
        vx: (rand() - 0.5) * Math.sqrt(params.kT),
        vy: (rand() - 0.5) * Math.sqrt(params.kT),
        fx: 0,
        fy: 0,
        type: 'T',
        molId: c,
      });
      bonds.push({ i: prevIdx, j: idx });
      prevIdx = idx;
    }
  }

  const nWater = Math.max(40, totalBeadsTarget - beads.length);
  for (let w = 0; w < nWater; w++) {
    beads.push({
      x: rand() * boxL,
      y: rand() * boxL,
      vx: (rand() - 0.5) * Math.sqrt(params.kT),
      vy: (rand() - 0.5) * Math.sqrt(params.kT),
      fx: 0,
      fy: 0,
      type: 'W',
      molId: -1,
    });
  }

  let vxSum = 0;
  let vySum = 0;
  for (const b of beads) {
    vxSum += b.vx;
    vySum += b.vy;
  }
  const invN = 1 / beads.length;
  for (const b of beads) {
    b.vx -= vxSum * invN;
    b.vy -= vySum * invN;
  }

  const deltaA = Math.max(0, params.aWT - A_SELF);
  const state: CGMDState = {
    boxL,
    beads,
    bonds,
    step: 0,
    temperature: params.kT,
    tempDriftPct: 0,
    floryChi: 0.286 * deltaA,
    floryChiPolymer: 0.306 * deltaA * (params.tailLength + 1),
    schmidtNumber: estimateDPDSchmidt(params.gammaDPD, params.kT),
    clusterCount: params.nChains,
    avgClusterSize: 1.0,
    segregationIndex: 0.25,
    cgSpeedupRatio: estimateCGSpeedup(params.dtReduced),
  };
  computeForces(state, params);
  analyzeMorphology(state);
  return state;
}

function pairRepulsion(t1: BeadType, t2: BeadType, p: CGMDParams): number {
  if (t1 === t2) return A_SELF;
  if ((t1 === 'W' && t2 === 'T') || (t1 === 'T' && t2 === 'W')) return p.aWT;
  if ((t1 === 'W' && t2 === 'H') || (t1 === 'H' && t2 === 'W')) return p.aWH;
  return Math.max(30, p.aWT * 0.72);
}

function estimateCGSpeedup(dtReduced: number): number {
  const dtFactor = dtReduced / 0.02;
  return Math.round(350 * dtFactor);
}

function computeForces(state: CGMDState, params: CGMDParams): void {
  const { beads, bonds, boxL } = state;
  const n = beads.length;
  for (let i = 0; i < n; i++) {
    beads[i].fx = 0;
    beads[i].fy = 0;
  }

  const sigma = Math.sqrt(2 * params.gammaDPD * params.kT);
  const invSqrtDt = 1 / Math.sqrt(Math.max(1e-4, params.dtReduced));

  for (let i = 0; i < n; i++) {
    const bi = beads[i];
    for (let j = i + 1; j < n; j++) {
      const bj = beads[j];
      const dx = minImg(bi.x - bj.x, boxL);
      const dy = minImg(bi.y - bj.y, boxL);
      const r2 = dx * dx + dy * dy;
      if (r2 >= RC * RC || r2 < 1e-8) continue;

      const r = Math.sqrt(r2);
      const invR = 1 / r;
      const ex = dx * invR;
      const ey = dy * invR;
      const wR = 1 - r / RC;
      const wD = wR * wR;

      const aij = pairRepulsion(bi.type, bj.type, params);
      const fC = aij * wR;

      const dvx = bi.vx - bj.vx;
      const dvy = bi.vy - bj.vy;
      const rDotV = ex * dvx + ey * dvy;
      const fD = -params.gammaDPD * wD * rDotV;

      // Groot & Warren (1997): uniform random number with variance 1 matches Gaussian at lower CPU cost
      const zeta = (Math.random() - 0.5) * 3.4641;
      const fR = sigma * wR * zeta * invSqrtDt;

      const fTot = fC + fD + fR;
      const fx = fTot * ex;
      const fy = fTot * ey;

      bi.fx += fx;
      bi.fy += fy;
      bj.fx -= fx;
      bj.fy -= fy;
    }
  }

  for (const bond of bonds) {
    const bi = beads[bond.i];
    const bj = beads[bond.j];
    const dx = minImg(bi.x - bj.x, boxL);
    const dy = minImg(bi.y - bj.y, boxL);
    const r = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    const fMag = -K_BOND * (r - R0_BOND);
    const fx = (fMag * dx) / r;
    const fy = (fMag * dy) / r;
    bi.fx += fx;
    bi.fy += fy;
    bj.fx -= fx;
    bj.fy -= fy;
  }
}

export function stepCGMD(state: CGMDState, params: CGMDParams, substeps = 3): void {
  const dt = params.dtReduced;
  const halfDt = 0.5 * dt;
  const { beads, boxL } = state;

  for (let s = 0; s < substeps; s++) {
    if (params.integrator === 'euler') {
      // Standard explicit Euler: exhibits rapid temperature drift at larger Δt (Groot & Warren Fig. 1)
      computeForces(state, params);
      let ke2 = 0;
      for (const b of beads) {
        b.x = wrap(b.x + dt * b.vx + 0.5 * dt * dt * b.fx, boxL);
        b.y = wrap(b.y + dt * b.vy + 0.5 * dt * dt * b.fy, boxL);
        b.vx += dt * b.fx;
        b.vy += dt * b.fy;
        const v2 = b.vx * b.vx + b.vy * b.vy;
        if (v2 > 48) {
          const sc = Math.sqrt(48 / v2);
          b.vx *= sc;
          b.vy *= sc;
        }
        ke2 += b.vx * b.vx + b.vy * b.vy;
      }
      state.step += 1;
      state.temperature = ke2 / (2 * beads.length);
    } else {
      // Groot & Warren (1997, Eq. 9) Modified Velocity-Verlet (λ = 0.5)
      for (const b of beads) {
        b.vx += halfDt * b.fx;
        b.vy += halfDt * b.fy;
        const v2 = b.vx * b.vx + b.vy * b.vy;
        if (v2 > 36) {
          const sc = 6 / Math.sqrt(v2);
          b.vx *= sc;
          b.vy *= sc;
        }
        b.x = wrap(b.x + dt * b.vx, boxL);
        b.y = wrap(b.y + dt * b.vy, boxL);
      }

      computeForces(state, params);

      let ke2 = 0;
      for (const b of beads) {
        b.vx += halfDt * b.fx;
        b.vy += halfDt * b.fy;
        ke2 += b.vx * b.vx + b.vy * b.vy;
      }
      state.step += 1;
      state.temperature = ke2 / (2 * beads.length);
    }
  }

  const deltaA = Math.max(0, params.aWT - A_SELF);
  state.tempDriftPct = ((state.temperature - params.kT) / Math.max(0.1, params.kT)) * 100;
  state.floryChi = 0.286 * deltaA;
  state.floryChiPolymer = 0.306 * deltaA * (params.tailLength + 1);
  state.schmidtNumber = estimateDPDSchmidt(params.gammaDPD, params.kT);
  state.cgSpeedupRatio = estimateCGSpeedup(params.dtReduced);
  analyzeMorphology(state);
}

function analyzeMorphology(state: CGMDState): void {
  const { beads, boxL } = state;
  const tails = beads.filter((b) => b.type === 'T');
  if (tails.length === 0) {
    state.clusterCount = 0;
    state.avgClusterSize = 0;
    state.segregationIndex = 0;
    return;
  }

  const molIds = Array.from(new Set(tails.map((b) => b.molId)));
  const parent = new Map<number, number>(molIds.map((id) => [id, id]));
  const find = (x: number): number => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    let cur = x;
    while (parent.get(cur) !== r) {
      const nxt = parent.get(cur)!;
      parent.set(cur, r);
      cur = nxt;
    }
    return r;
  };
  const unite = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  let ttContacts = 0;
  let wtContacts = 0;
  const cut2 = 1.15 * 1.15;

  for (let i = 0; i < tails.length; i++) {
    const ti = tails[i];
    for (let j = i + 1; j < tails.length; j++) {
      const tj = tails[j];
      const dx = minImg(ti.x - tj.x, boxL);
      const dy = minImg(ti.y - tj.y, boxL);
      if (dx * dx + dy * dy < cut2) {
        if (ti.molId !== tj.molId) {
          unite(ti.molId, tj.molId);
          ttContacts++;
        }
      }
    }
  }

  const waters = beads.filter((b) => b.type === 'W');
  for (const t of tails) {
    for (const w of waters) {
      const dx = minImg(t.x - w.x, boxL);
      const dy = minImg(t.y - w.y, boxL);
      if (dx * dx + dy * dy < cut2) {
        wtContacts++;
      }
    }
  }

  const roots = new Set(molIds.map((id) => find(id)));
  state.clusterCount = roots.size;
  state.avgClusterSize = molIds.length / Math.max(1, roots.size);
  const totalContacts = ttContacts * 2 + wtContacts;
  state.segregationIndex = totalContacts > 0 ? Math.min(1, (ttContacts * 2) / totalContacts) : 0;
}

// ============================================================================
// LAB 2 ENGINE: Martini 2.0 (Marrink 2007) vs Martini 3 (Souza 2021)
//   + Bottom-Up PMF Transferability Diagnostic (Izvekov & Voth 2005 / Noid 2013)
// ============================================================================
export type MartiniScenario = 'm2-water' | 'm2-antifreeze' | 'm2-sticky-protein' | 'm3-balanced';

export interface MartiniBead {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'P4' | 'BP4' | 'W3' | 'PROT';
  protId: number; // >=0 for protein beads
}

export interface MartiniLabState {
  boxL: number;
  beads: MartiniBead[];
  step: number;
  psi6Order: number; // Hexagonal crystal order (0..1; high = frozen water!)
  proteinContacts: number; // Inter-protein bead contacts (high = artificial stickiness!)
  phaseLabel: string;
}

export function createMartiniLabState(scenario: MartiniScenario, seed = 77): MartiniLabState {
  const rand = mulberry32(seed);
  const boxL = 10.0;
  const beads: MartiniBead[] = [];

  const isProteinMode = scenario === 'm2-sticky-protein' || scenario === 'm3-balanced';
  if (isProteinMode) {
    // 4 soluble globular protein clusters (each 4 beads tightly grouped)
    const centers = [
      [2.6, 2.8],
      [7.2, 2.7],
      [2.8, 7.3],
      [7.3, 7.1],
    ];
    centers.forEach(([cx, cy], pid) => {
      const offsets = [
        [-0.32, -0.22],
        [0.32, -0.22],
        [-0.28, 0.28],
        [0.28, 0.28],
      ];
      offsets.forEach(([ox, oy]) => {
        beads.push({
          x: wrap(cx + ox, boxL),
          y: wrap(cy + oy, boxL),
          vx: (rand() - 0.5) * 0.4,
          vy: (rand() - 0.5) * 0.4,
          kind: 'PROT',
          protId: pid,
        });
      });
    });
  }

  // Fill water beads on jittered hex grid so nucleation / melting is physically responsive
  const rows = 10;
  const cols = 10;
  const dx = boxL / cols;
  const dy = boxL / rows;
  let wCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = wrap((c + (r % 2 === 0 ? 0.25 : 0.75)) * dx + (rand() - 0.5) * 0.35, boxL);
      const y = wrap((r + 0.5) * dy + (rand() - 0.5) * 0.35, boxL);
      // Avoid direct overlap with proteins
      if (isProteinMode && beads.some((b) => Math.hypot(minImg(b.x - x, boxL), minImg(b.y - y, boxL)) < 0.6)) {
        continue;
      }
      const isBP4 = scenario === 'm2-antifreeze' && wCount % 10 === 0; // 10 mol% BP4 (Marrink 2007 Sec. 2.5)
      beads.push({
        x,
        y,
        vx: (rand() - 0.5) * 0.6,
        vy: (rand() - 0.5) * 0.6,
        kind: isBP4 ? 'BP4' : scenario === 'm3-balanced' ? 'W3' : 'P4',
        protId: -1,
      });
      wCount++;
    }
  }

  return {
    boxL,
    beads,
    step: 0,
    psi6Order: 0.22,
    proteinContacts: 0,
    phaseLabel: '初期化済み',
  };
}

export function stepMartiniLab(
  state: MartiniLabState,
  scenario: MartiniScenario,
  temperatureK: number,
  substeps = 3
): void {
  const { beads, boxL } = state;
  const n = beads.length;
  const dt = 0.025;

  // Freezing threshold modeling Marrink et al. (2007 Sec. 2.5) & Souza et al. (2021):
  // - m2-water: freezes spontaneously below ~298 K!
  // - m2-antifreeze (10% BP4, σ=0.57 nm): freezing suppressed down to ~248 K
  // - m3-balanced (dedicated W): stays liquid above ~255 K, proteins stay monomeric
  const freezeT =
    scenario === 'm2-water'
      ? 298
      : scenario === 'm2-antifreeze'
        ? 248
        : scenario === 'm3-balanced'
          ? 252
          : 270;

  const isFreezing = temperatureK < freezeT;
  const thermalAmp = Math.max(0.18, ((temperatureK - 220) / 100) * 0.95);
  const wAttract =
    scenario === 'm2-water'
      ? isFreezing
        ? 3.8
        : 0.9
      : scenario === 'm2-antifreeze'
        ? isFreezing
          ? 2.8
          : 0.65
        : isFreezing
          ? 2.6
          : 0.6;

  // Protein-protein attraction: Martini 2.0 over-attractive (stickiness!) vs Martini 3 balanced
  const protAttract = scenario === 'm2-sticky-protein' ? 4.4 : 0.35;

  for (let s = 0; s < substeps; s++) {
    const fxArr = new Float64Array(n);
    const fyArr = new Float64Array(n);

    for (let i = 0; i < n; i++) {
      const bi = beads[i];
      for (let j = i + 1; j < n; j++) {
        const bj = beads[j];
        const dx = minImg(bi.x - bj.x, boxL);
        const dy = minImg(bi.y - bj.y, boxL);
        const r2 = dx * dx + dy * dy;
        if (r2 > 2.4 * 2.4 || r2 < 1e-6) continue;
        const r = Math.sqrt(r2);
        const ex = dx / r;
        const ey = dy / r;

        let f = 0;
        if (bi.kind === 'PROT' && bj.kind === 'PROT') {
          if (bi.protId === bj.protId) {
            // Keep each globular protein intact
            const rEq = 0.58;
            f = -26 * (r - rEq);
          } else {
            // Inter-protein interaction: Martini 2.0 stickiness vs Martini 3 monomeric balance
            const sigma = 0.72;
            if (r < sigma) {
              f = 22 * (sigma - r);
            } else if (r < 2.2) {
              f = -protAttract * Math.exp(-1.1 * (r - sigma));
            }
          }
        } else if (bi.kind !== 'PROT' && bj.kind !== 'PROT') {
          // Water-water or BP4-water (Marrink 2007: BP4 has larger σ = 0.57 nm vs 0.47 nm -> disrupts crystal!)
          const hasBP4 = bi.kind === 'BP4' || bj.kind === 'BP4';
          const sigma = hasBP4 ? 1.18 : 0.95;
          if (r < sigma) {
            f = 18 * (sigma - r);
          } else if (r < 1.65) {
            // Stronger hex-locking attraction below freezeT for pure P4
            const well = hasBP4 ? 0.5 : wAttract;
            f = -well * Math.sin(((r - sigma) / (1.65 - sigma)) * Math.PI);
          }
        } else {
          // Protein-water excluded volume
          const sigma = 0.78;
          if (r < sigma) f = 18 * (sigma - r);
        }

        fxArr[i] += f * ex;
        fyArr[i] += f * ey;
        fxArr[j] -= f * ex;
        fyArr[j] -= f * ey;
      }
    }

    const damping = isFreezing && (scenario === 'm2-water') ? 0.86 : 0.9;
    for (let i = 0; i < n; i++) {
      const b = beads[i];
      const noiseScale = b.kind === 'PROT' ? thermalAmp * 0.45 : thermalAmp * (isFreezing && scenario === 'm2-water' ? 0.32 : 1.0);
      b.vx = b.vx * damping + fxArr[i] * dt + (Math.random() - 0.5) * noiseScale;
      b.vy = b.vy * damping + fyArr[i] * dt + (Math.random() - 0.5) * noiseScale;
      const v2 = b.vx * b.vx + b.vy * b.vy;
      if (v2 > 9) {
        const sc = 3 / Math.sqrt(v2);
        b.vx *= sc;
        b.vy *= sc;
      }
      b.x = wrap(b.x + b.vx * dt, boxL);
      b.y = wrap(b.y + b.vy * dt, boxL);
    }
    state.step += 1;
  }

  // Compute hexagonal order parameter |ψ₆| for water beads & inter-protein contacts
  let psiSum = 0;
  let wNodes = 0;
  let protContacts = 0;

  for (let i = 0; i < n; i++) {
    const bi = beads[i];
    if (bi.kind === 'PROT') {
      for (let j = i + 1; j < n; j++) {
        const bj = beads[j];
        if (bj.kind === 'PROT' && bj.protId !== bi.protId) {
          const d = Math.hypot(minImg(bi.x - bj.x, boxL), minImg(bi.y - bj.y, boxL));
          if (d < 1.1) protContacts++;
        }
      }
    } else {
      let re = 0;
      let im = 0;
      let nb = 0;
      for (let j = 0; j < n; j++) {
        if (i === j || beads[j].kind === 'PROT') continue;
        const dx = minImg(beads[j].x - bi.x, boxL);
        const dy = minImg(beads[j].y - bi.y, boxL);
        const d = Math.hypot(dx, dy);
        if (d > 0.2 && d < 1.32) {
          const theta = Math.atan2(dy, dx);
          re += Math.cos(6 * theta);
          im += Math.sin(6 * theta);
          nb++;
        }
      }
      if (nb >= 3) {
        psiSum += Math.hypot(re, im) / nb;
        wNodes++;
      }
    }
  }

  state.psi6Order = wNodes > 0 ? psiSum / wNodes : 0;
  state.proteinContacts = protContacts;

  if (scenario === 'm2-water') {
    state.phaseLabel =
      temperatureK < 298
        ? '⚠ 人工凍結中（P4 水が室温付近で結晶化：Marrink 2007 Sec. 2.5）'
        : '液体水（300 K 超で融解）';
  } else if (scenario === 'm2-antifreeze') {
    state.phaseLabel =
      temperatureK < 248
        ? '低温凝固域（<248 K）'
        : '✓ 液体維持（10% BP4 不凍水が格子配列を破壊して凍結防止）';
  } else if (scenario === 'm2-sticky-protein') {
    state.phaseLabel =
      protContacts >= 6
        ? '⚠ 過剰凝集発生（Martini 2.0 タンパク質粘着性 stickiness 欠陥）'
        : '凝集進行中（Martini 2.0 可溶性タンパク質）';
  } else {
    state.phaseLabel =
      '✓ Martini 3 正常（専用 W 水は凍結せず、可溶性タンパク質も単量体維持）';
  }
}
