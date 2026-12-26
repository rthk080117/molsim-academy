export type MDPotentialType = 'lj' | 'wca' | 'morse' | 'buckingham' | 'ionic' | 'sw3body';

export interface MDPotentialParams {
  potential: MDPotentialType;
  temperature: number; // reduced T* (0.05..2.0)
  dt: number; // 0.002..0.01
  nParticles: number; // 36..64
  density: number; // 0.35..0.85
  // Potential-specific parameters
  epsilon: number; // well depth scale (0.5..2.0)
  morseAlpha: number; // Morse stiffness a (2.0..7.0)
  buckSafeCore: boolean; // Protect Buckingham r->0 catastrophe?
  ionicKappa: number; // Debye screening kappa (0.15..1.5)
  swLambda: number; // 3-body angular stiffness (0..18)
  swThetaDeg: number; // preferred bond angle (90 or 120 deg)
}

export interface MDMultiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number;
  fy: number;
  charge: number; // +1, -1 for ionic; 0 otherwise
}

export interface MDPotentialCurvePoint {
  r: number;
  V: number;
  F: number;
  Vopp?: number; // for ionic: opposite-sign (+-) curve
}

export interface MDPotentialTelemetry {
  step: number;
  temp: number;
  potentialEnergy: number;
  kineticEnergy: number;
  avgCoordNumber: number;
  structureHint: string;
  catastropheTriggered: boolean;
  rdfR: number[];
  rdfTotal: number[];
  rdfSame?: number[]; // ++ / -- for ionic
  rdfOpp?: number[]; // +- for ionic
}

export interface MDMultiState {
  boxL: number;
  particles: MDMultiParticle[];
  step: number;
  potentialEnergy: number;
  kineticEnergy: number;
  catastropheTriggered: boolean;
}

const RCUT = 2.6;

// Evaluate pair V(r) and scalar force F(r) = -dV/dr (>0 repulsive, <0 attractive)
export function evalPairPotential(
  r: number,
  params: MDPotentialParams,
  chargeProd = 0
): { V: number; F: number } {
  const eps = params.epsilon;
  const rSafe = Math.max(0.28, r);

  if (params.potential === 'lj') {
    if (rSafe >= RCUT) return { V: 0, F: 0 };
    const inv = 1 / rSafe;
    const inv6 = Math.pow(inv, 6);
    const inv12 = inv6 * inv6;
    const invC6 = Math.pow(1 / RCUT, 6);
    const vShift = 4 * eps * (invC6 * invC6 - invC6);
    return {
      V: 4 * eps * (inv12 - inv6) - vShift,
      F: 24 * eps * (2 * inv12 - inv6) * inv,
    };
  }

  if (params.potential === 'wca') {
    const rMin = Math.pow(2, 1 / 6); // 1.12246
    if (rSafe >= rMin) return { V: 0, F: 0 };
    const inv = 1 / rSafe;
    const inv6 = Math.pow(inv, 6);
    const inv12 = inv6 * inv6;
    return {
      V: 4 * eps * (inv12 - inv6) + eps,
      F: 24 * eps * (2 * inv12 - inv6) * inv,
    };
  }

  if (params.potential === 'morse') {
    if (rSafe >= RCUT) return { V: 0, F: 0 };
    const re = 1.122;
    const a = params.morseAlpha;
    const e1 = Math.exp(-a * (rSafe - re));
    const eC = Math.exp(-a * (RCUT - re));
    const vShift = eps * ((1 - eC) * (1 - eC) - 1);
    return {
      V: eps * ((1 - e1) * (1 - e1) - 1) - vShift,
      F: -2 * eps * a * (1 - e1) * e1,
    };
  }

  if (params.potential === 'buckingham') {
    if (rSafe >= RCUT) return { V: 0, F: 0 };
    // Exp-6 matched near r_min ~ 1.12, well depth ~ -eps
    const A = 1800 * eps;
    const rho = 0.148;
    const C = 3.2 * eps;
    const expTerm = A * Math.exp(-rSafe / rho);
    const r6 = Math.pow(rSafe, 6);
    let V = expTerm - C / r6;
    let F = expTerm / rho - (6 * C) / (r6 * rSafe);
    if (params.buckSafeCore && rSafe < 0.72) {
      // Soft repulsive wall preventing r->0 unphysical collapse
      const wall = 30 * eps * Math.pow(0.72 - rSafe, 2);
      V += wall;
      F += 60 * eps * (0.72 - rSafe);
    }
    const vShift = A * Math.exp(-RCUT / rho) - C / Math.pow(RCUT, 6);
    return { V: V - vShift, F };
  }

  if (params.potential === 'ionic') {
    if (rSafe >= RCUT) return { V: 0, F: 0 };
    // Born-Mayer exponential repulsion + screened Yukawa Coulomb
    const A = 950 * eps;
    const rho = 0.155;
    const Ke = 4.6 * eps;
    const kappa = params.ionicKappa;
    const expRep = A * Math.exp(-rSafe / rho);
    const expYuk = Math.exp(-kappa * rSafe);
    const vCoul = (Ke * chargeProd * expYuk) / rSafe;
    const fCoul = Ke * chargeProd * expYuk * (1 / (rSafe * rSafe) + kappa / rSafe);
    const vShift =
      A * Math.exp(-RCUT / rho) + (Ke * chargeProd * Math.exp(-kappa * RCUT)) / RCUT;
    return {
      V: expRep + vCoul - vShift,
      F: expRep / rho + fCoul,
    };
  }

  // sw3body: pair part (Stillinger-Weber-style short-range pair)
  const rPairCut = 1.85;
  if (rSafe >= rPairCut) return { V: 0, F: 0 };
  const inv = 1 / rSafe;
  const inv4 = Math.pow(inv, 4);
  const diff = rSafe - rPairCut;
  const expSmooth = Math.exp(1 / diff);
  const A = 5.2 * eps;
  const B = 0.62;
  const V = A * (B * inv4 - 1) * expSmooth;
  const dBracket = -4 * B * inv4 * inv;
  const dExp = -expSmooth / (diff * diff);
  const dVdr = A * (dBracket * expSmooth + (B * inv4 - 1) * dExp);
  return { V, F: -dVdr };
}

export function generatePotentialCurves(params: MDPotentialParams): MDPotentialCurvePoint[] {
  const pts: MDPotentialCurvePoint[] = [];
  for (let i = 0; i <= 110; i++) {
    const r = 0.45 + (i / 110) * 2.05;
    if (params.potential === 'ionic') {
      const same = evalPairPotential(r, params, +1);
      const opp = evalPairPotential(r, params, -1);
      pts.push({
        r,
        V: Math.max(-6, Math.min(8, same.V)),
        Vopp: Math.max(-6, Math.min(8, opp.V)),
        F: Math.max(-15, Math.min(18, opp.F)),
      });
    } else {
      const res = evalPairPotential(r, params, 0);
      pts.push({
        r,
        V: Math.max(-6, Math.min(8, res.V)),
        F: Math.max(-15, Math.min(18, res.F)),
      });
    }
  }
  return pts;
}

export function createMDMultiState(params: MDPotentialParams): MDMultiState {
  const N = params.nParticles;
  const boxL = Math.sqrt(N / Math.max(0.2, params.density));
  const cols = Math.ceil(Math.sqrt(N));
  const rows = Math.ceil(N / cols);
  const dx = boxL / cols;
  const dy = boxL / rows;

  const particles: MDMultiParticle[] = [];
  let vxSum = 0;
  let vySum = 0;

  for (let i = 0; i < N; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const jitterX = (Math.random() - 0.5) * 0.16 * dx;
    const jitterY = (Math.random() - 0.5) * 0.16 * dy;
    const vx = (Math.random() - 0.5) * Math.sqrt(params.temperature * 4);
    const vy = (Math.random() - 0.5) * Math.sqrt(params.temperature * 4);
    vxSum += vx;
    vySum += vy;
    // Alternating +1 / -1 checkerboard charges for ionic crystals
    const charge = params.potential === 'ionic' ? ((r + c) % 2 === 0 ? 1 : -1) : 0;
    particles.push({
      x: ((c + 0.5) * dx + jitterX + boxL) % boxL,
      y: ((r + 0.5) * dy + jitterY + boxL) % boxL,
      vx,
      vy,
      fx: 0,
      fy: 0,
      charge,
    });
  }

  for (const p of particles) {
    p.vx -= vxSum / N;
    p.vy -= vySum / N;
  }

  const state: MDMultiState = {
    boxL,
    particles,
    step: 0,
    potentialEnergy: 0,
    kineticEnergy: 0,
    catastropheTriggered: false,
  };
  computeForces(state, params);
  return state;
}

function minImage(d: number, L: number): number {
  if (d > 0.5 * L) return d - L;
  if (d < -0.5 * L) return d + L;
  return d;
}

function computeForces(state: MDMultiState, params: MDPotentialParams): void {
  const { particles, boxL } = state;
  const N = particles.length;
  for (let i = 0; i < N; i++) {
    particles[i].fx = 0;
    particles[i].fy = 0;
  }
  let pe = 0;
  let catastrophe = false;

  // Pair interactions
  const neighbors: { j: number; dx: number; dy: number; r: number }[][] =
    params.potential === 'sw3body' ? Array.from({ length: N }, () => []) : [];
  const r3Cut = 1.65;

  for (let i = 0; i < N; i++) {
    const pi = particles[i];
    for (let j = i + 1; j < N; j++) {
      const pj = particles[j];
      const dx = minImage(pj.x - pi.x, boxL);
      const dy = minImage(pj.y - pi.y, boxL);
      const r2 = dx * dx + dy * dy;
      if (r2 >= RCUT * RCUT) continue;
      const r = Math.sqrt(Math.max(0.04, r2));

      if (params.potential === 'buckingham' && !params.buckSafeCore && r < 0.62) {
        catastrophe = true;
      }

      const qProd = pi.charge * pj.charge;
      const { V, F } = evalPairPotential(r, params, qProd);
      const fClamped = Math.max(-85, Math.min(85, F));
      const fx = (-fClamped * dx) / r;
      const fy = (-fClamped * dy) / r;
      pi.fx += fx;
      pi.fy += fy;
      pj.fx -= fx;
      pj.fy -= fy;
      pe += V;

      if (params.potential === 'sw3body' && r < r3Cut) {
        neighbors[i].push({ j, dx, dy, r });
        neighbors[j].push({ j: i, dx: -dx, dy: -dy, r });
      }
    }
  }

  // Stillinger-Weber-like 3-body angular potential for covalent open networks
  if (params.potential === 'sw3body' && params.swLambda > 0.01) {
    const cos0 = Math.cos((params.swThetaDeg * Math.PI) / 180);
    const gamma = 1.1;
    const lam = params.swLambda * params.epsilon;

    for (let i = 0; i < N; i++) {
      const nb = neighbors[i];
      const m = nb.length;
      for (let a = 0; a < m; a++) {
        const na = nb[a];
        const da = na.r - r3Cut;
        if (da >= -0.04) continue;
        const fa = Math.exp(gamma / da);
        const dfa = (-gamma / (da * da)) * fa;
        const uxA = na.dx / na.r;
        const uyA = na.dy / na.r;

        for (let b = a + 1; b < m; b++) {
          const nbB = nb[b];
          const db = nbB.r - r3Cut;
          if (db >= -0.04) continue;
          const fb = Math.exp(gamma / db);
          const dfb = (-gamma / (db * db)) * fb;
          const uxB = nbB.dx / nbB.r;
          const uyB = nbB.dy / nbB.r;

          const cosTh = Math.max(-1, Math.min(1, uxA * uxB + uyA * uyB));
          const dCos = cosTh - cos0;
          const v3 = lam * fa * fb * dCos * dCos;
          pe += v3;

          const preAng = 2 * lam * fa * fb * dCos;
          // d(cosTh)/d(r_j) = (u_k - cosTh * u_j) / r_j
          const dCos_dxJ = (uxB - cosTh * uxA) / na.r;
          const dCos_dyJ = (uyB - cosTh * uyA) / na.r;
          const dCos_dxK = (uxA - cosTh * uxB) / nbB.r;
          const dCos_dyK = (uyA - cosTh * uyB) / nbB.r;

          const fRadJ = lam * dfa * fb * dCos * dCos;
          const fRadK = lam * fa * dfb * dCos * dCos;

          const fJx = -(fRadJ * uxA + preAng * dCos_dxJ);
          const fJy = -(fRadJ * uyA + preAng * dCos_dyJ);
          const fKx = -(fRadK * uxB + preAng * dCos_dxK);
          const fKy = -(fRadK * uyB + preAng * dCos_dyK);

          const cJx = Math.max(-60, Math.min(60, fJx));
          const cJy = Math.max(-60, Math.min(60, fJy));
          const cKx = Math.max(-60, Math.min(60, fKx));
          const cKy = Math.max(-60, Math.min(60, fKy));

          particles[na.j].fx += cJx;
          particles[na.j].fy += cJy;
          particles[nbB.j].fx += cKx;
          particles[nbB.j].fy += cKy;
          particles[i].fx -= cJx + cKx;
          particles[i].fy -= cJy + cKy;
        }
      }
    }
  }

  state.potentialEnergy = pe;
  state.catastropheTriggered = state.catastropheTriggered || catastrophe;
}

export function stepMDMulti(
  state: MDMultiState,
  params: MDPotentialParams,
  subSteps = 4
): MDPotentialTelemetry {
  const { particles, boxL } = state;
  const N = particles.length;
  const dt = params.dt;

  for (let s = 0; s < subSteps; s++) {
    // Half-kick & drift
    for (let i = 0; i < N; i++) {
      const p = particles[i];
      p.vx += 0.5 * p.fx * dt;
      p.vy += 0.5 * p.fy * dt;
      p.x = (p.x + p.vx * dt + 10 * boxL) % boxL;
      p.y = (p.y + p.vy * dt + 10 * boxL) % boxL;
    }

    computeForces(state, params);

    // Second half-kick + kinetic energy
    let ke = 0;
    for (let i = 0; i < N; i++) {
      const p = particles[i];
      p.vx += 0.5 * p.fx * dt;
      p.vy += 0.5 * p.fy * dt;
      // Soft velocity cap for browser numerical stability
      const v2 = p.vx * p.vx + p.vy * p.vy;
      if (v2 > 144) {
        const sc = 12 / Math.sqrt(v2);
        p.vx *= sc;
        p.vy *= sc;
      }
      ke += 0.5 * (p.vx * p.vx + p.vy * p.vy);
    }

    // Gentle Berendsen thermostat toward params.temperature
    const curT = ke / Math.max(1, N);
    if (curT > 1e-6) {
      const lambda = Math.sqrt(1 + (dt / 0.14) * (params.temperature / curT - 1));
      const clampedLam = Math.max(0.85, Math.min(1.18, lambda));
      for (let i = 0; i < N; i++) {
        particles[i].vx *= clampedLam;
        particles[i].vy *= clampedLam;
      }
      ke *= clampedLam * clampedLam;
    }
    state.kineticEnergy = ke;
    state.step += 1;
  }

  // Compute RDF & coordination number
  const nBins = 40;
  const rMax = Math.min(2.6, boxL * 0.48);
  const dr = rMax / nBins;
  const histTot = new Array(nBins).fill(0);
  const histSame = new Array(nBins).fill(0);
  const histOpp = new Array(nBins).fill(0);
  let coordCount = 0;
  const rCoordCut = params.potential === 'sw3body' ? 1.48 : 1.42;

  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = minImage(particles[j].x - particles[i].x, boxL);
      const dy = minImage(particles[j].y - particles[i].y, boxL);
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r < rCoordCut) coordCount += 2;
      if (r < rMax) {
        const bin = Math.min(nBins - 1, Math.floor(r / dr));
        histTot[bin] += 2;
        if (params.potential === 'ionic') {
          if (particles[i].charge === particles[j].charge) histSame[bin] += 2;
          else histOpp[bin] += 2;
        }
      }
    }
  }

  const rho = N / (boxL * boxL);
  const rdfR: number[] = [];
  const rdfTotal: number[] = [];
  const rdfSame: number[] = [];
  const rdfOpp: number[] = [];

  for (let b = 0; b < nBins; b++) {
    const rCenter = (b + 0.5) * dr;
    const shellArea = 2 * Math.PI * rCenter * dr;
    const norm = Math.max(1e-6, N * rho * shellArea);
    rdfR.push(rCenter);
    rdfTotal.push(histTot[b] / norm);
    if (params.potential === 'ionic') {
      rdfSame.push(histSame[b] / (norm * 0.5));
      rdfOpp.push(histOpp[b] / (norm * 0.5));
    }
  }

  const avgCoordNumber = coordCount / N;
  let structureHint = '等方液体 / ランダム流体';
  if (state.catastropheTriggered) {
    structureHint = '⚠ Buckingham 短距離破綻（r→0 異常凝集）発生中！';
  } else if (params.potential === 'wca') {
    structureHint = '無凝集・純斥力流体（引力ゼロのため液滴形成しない）';
  } else if (params.potential === 'ionic') {
    structureHint =
      avgCoordNumber >= 3.2 && params.temperature < 0.45
        ? '岩塩型（＋/− 交互正方格子：配位数 ≈ 4）'
        : '溶融塩イオン液体（異符号配位殻が発達）';
  } else if (params.potential === 'sw3body' && params.swLambda >= 5) {
    structureHint =
      avgCoordNumber < 4.3
        ? `共有結合・開放ネットワーク（角度 ${params.swThetaDeg}° 配向、低配位数 z ≈ ${avgCoordNumber.toFixed(1)}）`
        : '高密度共有結合流体';
  } else if (avgCoordNumber >= 5.1 && params.temperature < 0.45) {
    structureHint = '最密充填・六方格子結晶（配位数 ≈ 6）';
  }

  return {
    step: state.step,
    temp: state.kineticEnergy / Math.max(1, N),
    potentialEnergy: state.potentialEnergy / N,
    kineticEnergy: state.kineticEnergy / N,
    avgCoordNumber,
    structureHint,
    catastropheTriggered: state.catastropheTriggered,
    rdfR,
    rdfTotal,
    rdfSame: params.potential === 'ionic' ? rdfSame : undefined,
    rdfOpp: params.potential === 'ionic' ? rdfOpp : undefined,
  };
}
