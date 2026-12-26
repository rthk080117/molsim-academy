export type TrueSurfaceType = 'morse' | 'reaction';

export interface MLIPPoint {
  r: number;
  energy: number;
  force: number; // -dE/dr
}

export interface MLIPPrediction {
  r: number;
  trueE: number;
  trueF: number;
  harmonicE: number;
  predE: number;
  predF: number;
  stdE: number;
}

export interface MLIPSummary {
  predictions: MLIPPrediction[];
  rmseE: number;
  rmseF: number;
  maxStd: number;
  mostUncertainR: number;
}

export interface MLIPMDPoint {
  step: number;
  time: number;
  rTrue: number;
  rMLIP: number;
  eTrue: number;
  eMLIP: number;
  totalEMLIP: number;
  totalETrue: number;
}

export interface MLIPMDResult {
  points: MLIPMDPoint[];
  exploded: boolean;
  explodeStep: number | null;
  maxPosDiff: number;
  energyDriftMLIP: number;
  statusMessage: string;
}

export const R_MIN = 1.05;
export const R_MAX = 4.6;

export function evalTrueSurface(r: number, surface: TrueSurfaceType): { energy: number; force: number } {
  if (surface === 'morse') {
    const De = 4.2;
    const a = 1.35;
    const r0 = 1.65;
    const expTerm = Math.exp(-a * (r - r0));
    const energy = De * (1 - expTerm) * (1 - expTerm) - De;
    const dEdr = 2 * De * (1 - expTerm) * a * expTerm;
    return { energy, force: -dEdr };
  }
  // Asymmetric double-well reaction coordinate (reactant r≈1.6, TS r≈2.7, product r≈3.7)
  const u = (r - 2.65) / 1.1;
  const energy = 1.85 * (u * u - 1) * (u * u - 1) - 0.55 * u - 1.2 + 0.12 * Math.exp(-3.5 * (r - 1.0));
  const du = 1 / 1.1;
  const dEdr = (7.4 * u * (u * u - 1) - 0.55) * du - 0.42 * Math.exp(-3.5 * (r - 1.0));
  return { energy, force: -dEdr };
}

export function evalHarmonicApproximation(r: number, surface: TrueSurfaceType): number {
  if (surface === 'morse') {
    const De = 4.2;
    const a = 1.35;
    const r0 = 1.65;
    const k = 2 * De * a * a;
    return Math.min(4.5, -De + 0.5 * k * (r - r0) * (r - r0));
  }
  // Local harmonic around reactant well r0 ≈ 1.56
  const r0 = 1.58;
  const base = evalTrueSurface(r0, surface).energy;
  const k = 11.5;
  return Math.min(4.5, base + 0.5 * k * (r - r0) * (r - r0));
}

// Solve linear system A x = b via Gaussian elimination with partial pivoting
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) continue;
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

// RBF Kernel and its exact derivatives for Force-included Gaussian Process MLIP
function kEE(r1: number, r2: number, sf2: number, l2: number): number {
  const d = r1 - r2;
  return sf2 * Math.exp((-0.5 * d * d) / l2);
}

// Cov(E(r1), F(r2)) = Cov(E(r1), -dE/dr2) = -d/dr2 k(r1, r2) = -(r1 - r2)/l2 * k
function kEF(r1: number, r2: number, sf2: number, l2: number): number {
  const d = r1 - r2;
  return (-d / l2) * kEE(r1, r2, sf2, l2);
}

// Cov(F(r1), E(r2)) = -d/dr1 k(r1, r2) = (r1 - r2)/l2 * k
function kFE(r1: number, r2: number, sf2: number, l2: number): number {
  const d = r1 - r2;
  return (d / l2) * kEE(r1, r2, sf2, l2);
}

// Cov(F(r1), F(r2)) = d^2/(dr1 dr2) k(r1, r2) = (1/l2 - d^2/l2^2) * k
function kFF(r1: number, r2: number, sf2: number, l2: number): number {
  const d = r1 - r2;
  return ((1 - (d * d) / l2) / l2) * kEE(r1, r2, sf2, l2);
}

export interface MLIPAdvancedOptions {
  priorVariance?: number; // sf2 (default 4.5)
  noiseE?: number; // default 1e-4
  noiseF?: number; // default 4e-4
}

export function fitAndPredictMLIP(
  trainPoints: MLIPPoint[],
  surface: TrueSurfaceType,
  useForces: boolean,
  lengthScale: number,
  adv?: MLIPAdvancedOptions
): MLIPSummary {
  const sf2 = adv?.priorVariance ?? 4.5;
  const l2 = lengthScale * lengthScale;
  const noiseE = adv?.noiseE ?? 1e-4;
  const noiseF = adv?.noiseF ?? 4e-4;
  const priorMean = -0.8;

  const n = trainPoints.length;
  const dim = useForces ? 2 * n : n;

  // Build covariance matrix K and target vector y
  const K: number[][] = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const y: number[] = new Array(dim).fill(0);

  for (let i = 0; i < n; i++) {
    y[i] = trainPoints[i].energy - priorMean;
    if (useForces) y[n + i] = trainPoints[i].force;

    for (let j = 0; j < n; j++) {
      const ri = trainPoints[i].r;
      const rj = trainPoints[j].r;
      K[i][j] = kEE(ri, rj, sf2, l2) + (i === j ? noiseE : 0);
      if (useForces) {
        K[i][n + j] = kEF(ri, rj, sf2, l2);
        K[n + i][j] = kFE(ri, rj, sf2, l2);
        K[n + i][n + j] = kFF(ri, rj, sf2, l2) + (i === j ? noiseF : 0);
      }
    }
  }

  const alpha = dim > 0 ? solveLinearSystem(K, y) : [];

  const gridCount = 96;
  const predictions: MLIPPrediction[] = [];
  let sumSqErrE = 0;
  let sumSqErrF = 0;
  let maxStd = -1;
  let mostUncertainR = 2.5;

  for (let g = 0; g < gridCount; g++) {
    const r = R_MIN + (g / (gridCount - 1)) * (R_MAX - R_MIN);
    const truth = evalTrueSurface(r, surface);
    const harmonicE = evalHarmonicApproximation(r, surface);

    if (dim === 0) {
      predictions.push({
        r,
        trueE: truth.energy,
        trueF: truth.force,
        harmonicE,
        predE: priorMean,
        predF: 0,
        stdE: Math.sqrt(sf2),
      });
      continue;
    }

    const kVecE = new Array<number>(dim).fill(0);
    const kVecF = new Array<number>(dim).fill(0);
    for (let j = 0; j < n; j++) {
      const rj = trainPoints[j].r;
      kVecE[j] = kEE(r, rj, sf2, l2);
      kVecF[j] = kFE(r, rj, sf2, l2);
      if (useForces) {
        kVecE[n + j] = kEF(r, rj, sf2, l2);
        kVecF[n + j] = kFF(r, rj, sf2, l2);
      }
    }

    let predE = priorMean;
    let predF = 0;
    for (let j = 0; j < dim; j++) {
      predE += kVecE[j] * alpha[j];
      predF += kVecF[j] * alpha[j];
    }

    // Posterior variance: k(r,r) - kVecE^T K^-1 kVecE
    const vVec = solveLinearSystem(K, kVecE);
    let quad = 0;
    for (let j = 0; j < dim; j++) quad += kVecE[j] * vVec[j];
    const variance = Math.max(1e-6, sf2 - quad);
    const stdE = Math.sqrt(variance);

    sumSqErrE += (predE - truth.energy) ** 2;
    sumSqErrF += (predF - truth.force) ** 2;

    // Avoid picking extreme boundary repulsion r < 1.05 for active learning suggestions
    if (r >= 1.05 && r <= 4.45 && stdE > maxStd) {
      maxStd = stdE;
      mostUncertainR = r;
    }

    predictions.push({
      r,
      trueE: truth.energy,
      trueF: truth.force,
      harmonicE,
      predE,
      predF,
      stdE,
    });
  }

  return {
    predictions,
    rmseE: Math.sqrt(sumSqErrE / gridCount),
    rmseF: Math.sqrt(sumSqErrF / gridCount),
    maxStd: Math.max(0, maxStd),
    mostUncertainR,
  };
}

/**
 * Run a 1D Velocity Verlet MD trajectory comparing the trained GP-MLIP against True DFT.
 * Demonstrates "Forces are not Enough" (Fu et al., 2023): even small extrapolation holes can cause
 * unphysical drift or bond-escape collapse during MD.
 */
export function run1DMLIPMD(
  trainPoints: MLIPPoint[],
  surface: TrueSurfaceType,
  useForces: boolean,
  lengthScale: number,
  adv?: MLIPAdvancedOptions,
  options?: { r0?: number; v0?: number; steps?: number; dt?: number }
): MLIPMDResult {
  const sf2 = adv?.priorVariance ?? 4.5;
  const l2 = lengthScale * lengthScale;
  const noiseE = adv?.noiseE ?? 1e-4;
  const noiseF = adv?.noiseF ?? 4e-4;
  const priorMean = -0.8;

  const n = trainPoints.length;
  const dim = useForces ? 2 * n : n;
  const K: number[][] = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const y: number[] = new Array(dim).fill(0);

  for (let i = 0; i < n; i++) {
    y[i] = trainPoints[i].energy - priorMean;
    if (useForces) y[n + i] = trainPoints[i].force;
    for (let j = 0; j < n; j++) {
      const ri = trainPoints[i].r;
      const rj = trainPoints[j].r;
      K[i][j] = kEE(ri, rj, sf2, l2) + (i === j ? noiseE : 0);
      if (useForces) {
        K[i][n + j] = kEF(ri, rj, sf2, l2);
        K[n + i][j] = kFE(ri, rj, sf2, l2);
        K[n + i][n + j] = kFF(ri, rj, sf2, l2) + (i === j ? noiseF : 0);
      }
    }
  }
  const alpha = dim > 0 ? solveLinearSystem(K, y) : [];

  const evalMLIP = (r: number): { energy: number; force: number } => {
    let e = priorMean;
    let f = 0;
    for (let j = 0; j < n; j++) {
      const rj = trainPoints[j].r;
      e += kEE(r, rj, sf2, l2) * alpha[j];
      f += kFE(r, rj, sf2, l2) * alpha[j];
      if (useForces) {
        e += kEF(r, rj, sf2, l2) * alpha[n + j];
        f += kFF(r, rj, sf2, l2) * alpha[n + j];
      }
    }
    return { energy: e, force: f };
  };

  const r0 = options?.r0 ?? (surface === 'morse' ? 1.65 : 1.6);
  const v0 = options?.v0 ?? (surface === 'morse' ? 2.65 : 2.25);
  const steps = options?.steps ?? 140;
  const dt = options?.dt ?? 0.04;
  const mass = 1.0;

  let rT = r0;
  let vT = v0;
  let rM = r0;
  let vM = v0;

  let stateT = evalTrueSurface(rT, surface);
  let stateM = evalMLIP(rM);

  const e0M = stateM.energy + 0.5 * mass * vM * vM;
  let maxDriftM = 0;
  let maxPosDiff = 0;
  let exploded = false;
  let explodeStep: number | null = null;
  const points: MLIPMDPoint[] = [];

  for (let s = 0; s <= steps; s++) {
    const totalET = stateT.energy + 0.5 * mass * vT * vT;
    const totalEM = stateM.energy + 0.5 * mass * vM * vM;
    maxDriftM = Math.max(maxDriftM, Math.abs(totalEM - e0M));
    maxPosDiff = Math.max(maxPosDiff, Math.abs(rM - rT));

    if (s % 2 === 0) {
      points.push({
        step: s,
        time: s * dt,
        rTrue: rT,
        rMLIP: rM,
        eTrue: stateT.energy,
        eMLIP: stateM.energy,
        totalETrue: totalET,
        totalEMLIP: totalEM,
      });
    }

    // Velocity Verlet step for True DFT
    const aT = stateT.force / mass;
    rT = rT + vT * dt + 0.5 * aT * dt * dt;
    // Soft safety wall for true surface if extreme
    if (rT < 0.7) {
      rT = 0.7;
      vT = Math.abs(vT);
    }
    const nextT = evalTrueSurface(rT, surface);
    vT = vT + 0.5 * (aT + nextT.force / mass) * dt;
    stateT = nextT;

    // Velocity Verlet step for MLIP (if not already collapsed)
    if (!exploded) {
      const aM = stateM.force / mass;
      rM = rM + vM * dt + 0.5 * aM * dt * dt;
      if (rM < 0.55 || rM > 5.4 || !Number.isFinite(rM)) {
        exploded = true;
        explodeStep = s;
        rM = Math.max(0.55, Math.min(5.4, Number.isFinite(rM) ? rM : 5.4));
        vM = 0;
      } else {
        const nextM = evalMLIP(rM);
        vM = vM + 0.5 * (aM + nextM.force / mass) * dt;
        stateM = nextM;
      }
    }
  }

  let statusMessage = '';
  if (exploded) {
    statusMessage = `Step ${explodeStep} で外挿崩壊！未学習領域（ポテンシャルの穴）へ飛び出し、結合が非物理的に発散しました。アクティブラーニングでデータ点を補ってください。`;
  } else if (maxPosDiff > 0.35) {
    statusMessage = `MD 軌道は破綻しませんでしたが、真の DFT 軌道から最大 ${maxPosDiff.toFixed(2)} Å ズレています（外挿誤差による位相・障壁ズレ）。`;
  } else {
    statusMessage = `安定かつ高精度！140 ステップの Velocity Verlet MD 全体で真の DFT 軌道とほぼ一致（最大位置差 ${maxPosDiff.toFixed(3)} Å、保存エネルギー揺らぎ ${maxDriftM.toFixed(4)} eV）。`;
  }

  return {
    points,
    exploded,
    explodeStep,
    maxPosDiff,
    energyDriftMLIP: maxDriftM,
    statusMessage,
  };
}
