export interface DataPoint {
  x: number;
  y: number;
}

export type RegPenaltyType = 'l2' | 'l1' | 'elastic' | 'compare';

export interface RegressionResult {
  curveX: number[];
  trueY: number[];
  predY: number[];
  l2PredY: number[];
  l1PredY: number[];
  weights: number[];
  l2Weights: number[];
  l1Weights: number[];
  nonZeroCount: number;
  l2NonZeroCount: number;
  l1NonZeroCount: number;
  trainRmse: number;
  testRmse: number;
  l2TestRmse: number;
  l1TestRmse: number;
  trainR2: number;
  testR2: number;
  biasVarianceCurve: { degree: number; trainRmse: number; testRmse: number }[];
  statusLabel: string;
  statusTone: 'under' | 'good' | 'over';
}

// Deterministic pseudo-random generator for reproducible pedagogical datasets
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRand(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// True underlying chemical property trend on x in [-1, 1]
export function evalTrueProperty(x: number): number {
  return 0.65 * Math.sin(1.65 * Math.PI * x) + 0.35 * x - 0.25 * x * x;
}

export function generateDataset(
  numTrain: number,
  noiseStd: number,
  seed: number
): { train: DataPoint[]; test: DataPoint[] } {
  const rng = mulberry32(seed);
  const train: DataPoint[] = [];
  const test: DataPoint[] = [];

  for (let i = 0; i < numTrain; i++) {
    // Stratified jittered x across [-0.95, 0.95]
    const base = -0.95 + ((i + 0.5) / numTrain) * 1.9;
    const jitter = (rng() - 0.5) * (1.2 / numTrain);
    const x = Math.max(-0.98, Math.min(0.98, base + jitter));
    const y = evalTrueProperty(x) + noiseStd * gaussianRand(rng);
    train.push({ x, y });
  }

  const numTest = 24;
  for (let i = 0; i < numTest; i++) {
    const x = -0.94 + (i / (numTest - 1)) * 1.88;
    const y = evalTrueProperty(x) + noiseStd * gaussianRand(rng);
    test.push({ x, y });
  }

  return { train, test };
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    }
    if (piv !== col) {
      const tmp = M[col];
      M[col] = M[piv];
      M[piv] = tmp;
    }
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) continue;
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

// Chebyshev basis T_k(x) for numerically stable polynomial Ridge regression on [-1, 1]
function chebyshevFeatures(x: number, degree: number): number[] {
  const feats = new Array<number>(degree + 1).fill(0);
  feats[0] = 1;
  if (degree >= 1) feats[1] = x;
  for (let k = 2; k <= degree; k++) {
    feats[k] = 2 * x * feats[k - 1] - feats[k - 2];
  }
  return feats;
}

function fitRidgePolynomial(
  train: DataPoint[],
  degree: number,
  lambda: number
): number[] {
  const d = degree + 1;
  const XtX: number[][] = Array.from({ length: d }, () => new Array(d).fill(0));
  const Xty: number[] = new Array(d).fill(0);

  for (const pt of train) {
    const phi = chebyshevFeatures(pt.x, degree);
    for (let i = 0; i < d; i++) {
      Xty[i] += phi[i] * pt.y;
      for (let j = 0; j < d; j++) {
        XtX[i][j] += phi[i] * phi[j];
      }
    }
  }

  // L2 regularization (do not penalize bias term w_0; tiny jitter for numerical safety)
  XtX[0][0] += 1e-9;
  for (let i = 1; i < d; i++) {
    XtX[i][i] += lambda + 1e-8;
  }

  return solveLinearSystem(XtX, Xty);
}

// Coordinate Descent for L1 (Lasso) and ElasticNet (L1 + L2) on Chebyshev features
function softThreshold(z: number, gamma: number): number {
  if (z > gamma) return z - gamma;
  if (z < -gamma) return z + gamma;
  return 0;
}

function fitElasticNetPolynomial(
  train: DataPoint[],
  degree: number,
  lambda: number,
  l1Ratio: number // 1.0 = pure L1 Lasso, 0.5 = ElasticNet
): number[] {
  const n = Math.max(1, train.length);
  const d = degree + 1;
  const X: number[][] = train.map((pt) => chebyshevFeatures(pt.x, degree));
  const y: number[] = train.map((pt) => pt.y);
  const w = new Array<number>(d).fill(0);

  // Precompute column squared norms
  const colSq = new Array<number>(d).fill(0);
  for (let j = 0; j < d; j++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += X[i][j] * X[i][j];
    colSq[j] = s / n;
  }

  // Scale lambda cleanly to MSE objective: (1/2n)||y-Xw||^2 + l1*||w||_1 + 0.5*l2*||w||_2^2
  const l1Pen = (lambda / n) * l1Ratio * 0.55;
  const l2Pen = (lambda / n) * (1 - l1Ratio);

  const resid = [...y];
  const maxIter = 450;

  for (let iter = 0; iter < maxIter; iter++) {
    let maxChange = 0;
    for (let j = 0; j < d; j++) {
      const oldW = w[j];
      // Add back current feature contribution
      let rho = 0;
      for (let i = 0; i < n; i++) {
        const rWithJ = resid[i] + oldW * X[i][j];
        rho += X[i][j] * rWithJ;
      }
      rho /= n;

      let newW = oldW;
      if (j === 0) {
        // Unpenalized intercept
        newW = colSq[0] > 1e-12 ? rho / colSq[0] : 0;
      } else {
        const denom = colSq[j] + l2Pen + 1e-9;
        newW = softThreshold(rho, l1Pen) / denom;
      }

      const diff = newW - oldW;
      if (Math.abs(diff) > 1e-12) {
        w[j] = newW;
        for (let i = 0; i < n; i++) resid[i] -= diff * X[i][j];
        if (Math.abs(diff) > maxChange) maxChange = Math.abs(diff);
      }
    }
    if (maxChange < 1e-7) break;
  }
  return w;
}

function countNonZeroWeights(weights: number[]): number {
  let cnt = 0;
  for (let i = 1; i < weights.length; i++) {
    if (Math.abs(weights[i]) > 1e-3) cnt++;
  }
  return cnt;
}

function evalPoly(weights: number[], x: number): number {
  const phi = chebyshevFeatures(x, weights.length - 1);
  let sum = 0;
  for (let i = 0; i < weights.length; i++) sum += weights[i] * phi[i];
  return sum;
}

function computeMetrics(pts: DataPoint[], weights: number[]): { rmse: number; r2: number } {
  if (pts.length === 0) return { rmse: 0, r2: 0 };
  const meanY = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  let ssRes = 0;
  let ssTot = 0;
  for (const p of pts) {
    const pred = evalPoly(weights, p.x);
    ssRes += (p.y - pred) ** 2;
    ssTot += (p.y - meanY) ** 2;
  }
  return {
    rmse: Math.sqrt(ssRes / pts.length),
    r2: ssTot > 1e-12 ? 1 - ssRes / ssTot : 0,
  };
}

export function evaluateRegressionExperiment(
  train: DataPoint[],
  test: DataPoint[],
  degree: number,
  lambda: number,
  penalty: RegPenaltyType = 'l2',
  l1Ratio = 0.5
): RegressionResult {
  const l2Weights = fitRidgePolynomial(train, degree, lambda);
  const l1Weights = fitElasticNetPolynomial(train, degree, lambda, 1.0);
  const elasticWeights = fitElasticNetPolynomial(train, degree, lambda, l1Ratio);

  const weights =
    penalty === 'l1'
      ? l1Weights
      : penalty === 'elastic'
      ? elasticWeights
      : l2Weights;

  const trainM = computeMetrics(train, weights);
  const testM = computeMetrics(test, weights);
  const l2TestM = computeMetrics(test, l2Weights);
  const l1TestM = computeMetrics(test, l1Weights);

  const gridN = 100;
  const curveX: number[] = [];
  const trueY: number[] = [];
  const predY: number[] = [];
  const l2PredY: number[] = [];
  const l1PredY: number[] = [];

  for (let i = 0; i < gridN; i++) {
    const x = -1.0 + (i / (gridN - 1)) * 2.0;
    curveX.push(x);
    trueY.push(evalTrueProperty(x));
    predY.push(evalPoly(weights, x));
    l2PredY.push(evalPoly(l2Weights, x));
    l1PredY.push(evalPoly(l1Weights, x));
  }

  const biasVarianceCurve: { degree: number; trainRmse: number; testRmse: number }[] = [];
  for (let deg = 1; deg <= 11; deg++) {
    const w =
      penalty === 'l1'
        ? fitElasticNetPolynomial(train, deg, lambda, 1.0)
        : penalty === 'elastic'
        ? fitElasticNetPolynomial(train, deg, lambda, l1Ratio)
        : fitRidgePolynomial(train, deg, lambda);
    const tr = computeMetrics(train, w);
    const te = computeMetrics(test, w);
    biasVarianceCurve.push({
      degree: deg,
      trainRmse: Math.min(2.5, tr.rmse),
      testRmse: Math.min(2.5, te.rmse),
    });
  }

  let statusLabel = '良好な汎化バランス（未知データにも高精度）';
  let statusTone: 'under' | 'good' | 'over' = 'good';
  if (degree <= 2 && testM.rmse > 0.34) {
    statusLabel = '未学習（Underfitting：高バイアス・表現力不足）';
    statusTone = 'under';
  } else if (testM.rmse > trainM.rmse * 1.65 && testM.rmse > 0.32) {
    statusLabel = '過学習（Overfitting：訓練データに過度適合・高バリアンス）';
    statusTone = 'over';
  }

  return {
    curveX,
    trueY,
    predY,
    l2PredY,
    l1PredY,
    weights,
    l2Weights,
    l1Weights,
    nonZeroCount: countNonZeroWeights(weights),
    l2NonZeroCount: countNonZeroWeights(l2Weights),
    l1NonZeroCount: countNonZeroWeights(l1Weights),
    trainRmse: trainM.rmse,
    testRmse: testM.rmse,
    l2TestRmse: l2TestM.rmse,
    l1TestRmse: l1TestM.rmse,
    trainR2: trainM.r2,
    testR2: testM.r2,
    biasVarianceCurve,
    statusLabel,
    statusTone,
  };
}

// =========================================================================
// Bayesian Optimization (1D Black-box Reaction Yield / Catalyst Activity)
// =========================================================================

export interface BOPoint {
  x: number; // reaction condition in [0, 1] (e.g., catalyst composition / temp)
  y: number; // measured yield (%)
}

export interface BOGridState {
  gridX: number[];
  trueY: number[];
  meanY: number[];
  stdY: number[];
  ucbY: number[];
  rawEI: number[];
  maxEI: number;
  maxStd: number;
  nextX: number;
  bestObservedY: number;
  bestObservedX: number;
  globalMaxY: number;
  globalMaxX: number;
}

// Multimodal black-box yield landscape (0 .. 100%)
// Local maximum near x=0.22 (~68%), Global maximum near x=0.76 (~94%)
export function evalBlackBoxYield(x: number): number {
  const peak1 = 56 * Math.exp(-Math.pow((x - 0.22) / 0.13, 2));
  const peak2 = 82 * Math.exp(-Math.pow((x - 0.76) / 0.11, 2));
  const peak3 = 22 * Math.exp(-Math.pow((x - 0.50) / 0.15, 2));
  return Math.min(98, 12 + peak1 + peak2 + peak3);
}

export type BOAcquisitionType = 'ucb' | 'ei' | 'exploit' | 'explore';

export interface BOOptions {
  lengthScale?: number;
  noiseVar?: number;
  acquisition?: BOAcquisitionType;
}

// Standard normal PDF & CDF for Expected Improvement (EI)
function normPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

function normCdf(z: number): number {
  // Abramowitz & Stegun erf approximation
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}

export function evaluateBayesianOptimization(
  observed: BOPoint[],
  kappa: number, // UCB exploration parameter
  opts?: BOOptions
): BOGridState {
  const sf2 = 650;
  const ls = opts?.lengthScale ?? 0.11;
  const l2 = ls * ls;
  const noiseVar = opts?.noiseVar ?? 1.2;
  const acqType: BOAcquisitionType = opts?.acquisition ?? 'ucb';
  const priorMean = 40;

  let bestObsInit = -Infinity;
  for (const p of observed) if (p.y > bestObsInit) bestObsInit = p.y;
  const fBest = Number.isFinite(bestObsInit) ? bestObsInit : priorMean;

  const rbf = (a: number, b: number) => sf2 * Math.exp(-0.5 * ((a - b) ** 2) / l2);

  const n = observed.length;
  const K = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => rbf(observed[i].x, observed[j].x) + (i === j ? noiseVar : 0))
  );
  const yDiff = observed.map((p) => p.y - priorMean);
  const alpha = n > 0 ? solveLinearSystem(K, yDiff) : [];

  const gridN = 100;
  const gridX: number[] = [];
  const trueY: number[] = [];
  const meanY: number[] = [];
  const stdY: number[] = [];
  const ucbY: number[] = [];
  const rawEI: number[] = [];

  let bestUcb = -Infinity;
  let nextX = 0.5;
  let globalMaxY = -Infinity;
  let globalMaxX = 0.76;
  let maxEI = 0;
  let maxStd = 0;

  for (let i = 0; i < gridN; i++) {
    const x = i / (gridN - 1);
    const ty = evalBlackBoxYield(x);
    gridX.push(x);
    trueY.push(ty);
    if (ty > globalMaxY) {
      globalMaxY = ty;
      globalMaxX = x;
    }

    if (n === 0) {
      const m = priorMean;
      const s = Math.sqrt(sf2);
      meanY.push(m);
      stdY.push(s);
      ucbY.push(m + kappa * s);
      rawEI.push(s * 0.4);
      if (s > maxStd) maxStd = s;
      continue;
    }

    const kVec = observed.map((p) => rbf(x, p.x));
    let m = priorMean;
    for (let j = 0; j < n; j++) m += kVec[j] * alpha[j];

    const vVec = solveLinearSystem(K, kVec);
    let quad = 0;
    for (let j = 0; j < n; j++) quad += kVec[j] * vVec[j];
    const s = Math.sqrt(Math.max(1e-4, sf2 - quad));

    const imp = m - fBest - 0.2;
    const z = imp / s;
    const ei = Math.max(0, imp * normCdf(z) + s * normPdf(z));

    let acqVal = m + kappa * s;
    if (acqType === 'ei') {
      // Scale EI visually to fit the 0..120 plot smoothly
      acqVal = Math.min(122, fBest + ei * 3.0);
    } else if (acqType === 'exploit') {
      // Pure exploitation (Lookman et al., 2019: max mean μ)
      acqVal = m;
    } else if (acqType === 'explore') {
      // Pure exploration (Lookman et al., 2019: max uncertainty σ)
      acqVal = Math.min(122, 15 + s * 3.5);
    }

    meanY.push(m);
    stdY.push(s);
    ucbY.push(acqVal);
    rawEI.push(ei);

    if (ei > maxEI) maxEI = ei;
    if (s > maxStd) maxStd = s;

    // Avoid picking exact duplicate points
    const tooClose = observed.some((p) => Math.abs(p.x - x) < 0.015);
    if (!tooClose && acqVal > bestUcb) {
      bestUcb = acqVal;
      nextX = x;
    }
  }

  let bestObservedY = -Infinity;
  let bestObservedX = 0;
  for (const p of observed) {
    if (p.y > bestObservedY) {
      bestObservedY = p.y;
      bestObservedX = p.x;
    }
  }

  return {
    gridX,
    trueY,
    meanY,
    stdY,
    ucbY,
    rawEI,
    maxEI,
    maxStd,
    nextX,
    bestObservedY: Number.isFinite(bestObservedY) ? bestObservedY : 0,
    bestObservedX,
    globalMaxY,
    globalMaxX,
  };
}

// =========================================================================
// Binary Convex Hull (E_hull) & Metastability Lab (Jain 2013 / Schmidt 2019)
// =========================================================================

export interface ConvexHullPhase {
  id: string;
  formula: string;
  xB: number; // composition fraction in [0, 1]
  eFormMeV: number; // formation energy (meV/atom)
  eHullMeV: number; // energy above hull (meV/atom)
  onHull: boolean;
  status: 'stable' | 'metastable' | 'unstable';
  note: string;
}

export interface BinaryConvexHullResult {
  phases: ConvexHullPhase[];
  hullVertices: { xB: number; eFormMeV: number }[];
  stableCount: number;
  metastableCount: number;
  unstableCount: number;
}

const RAW_HULL_PHASES = [
  { id: 'A', formula: 'A (純金属)', xB: 0.0, eFormMeV: 0, note: '基準単体相（E_form = 0）' },
  { id: 'A3B_s', formula: 'A₃B (安定相)', xB: 0.25, eFormMeV: -420, note: '凸包頂点：0 K 基底状態' },
  { id: 'A3B_m', formula: 'A₃B (準安定多形)', xB: 0.25, eFormMeV: -360, note: 'E_hull = 60 meV/atom（合成可能域）' },
  { id: 'A2B_m', formula: 'A₂B (仮想相)', xB: 0.333, eFormMeV: -380, note: 'A₃B + AB へ分解傾向（中程度準安定）' },
  { id: 'AB_s', formula: 'AB (最安定相)', xB: 0.5, eFormMeV: -640, note: '凸包最深頂点：強い化学結合' },
  { id: 'AB_m1', formula: 'AB (ペロブスカイト類縁)', xB: 0.5, eFormMeV: -500, note: 'E_hull = 140 meV/atom（Schmidt 2019: 150 meV 枠内）' },
  { id: 'AB_u', formula: 'AB (高エネルギー相)', xB: 0.5, eFormMeV: -350, note: 'E_hull = 290 meV/atom（分解リスク大）' },
  { id: 'AB2_s', formula: 'AB₂ (安定相)', xB: 0.667, eFormMeV: -520, note: '凸包頂点：0 K 基底状態' },
  { id: 'AB2_m', formula: 'AB₂ (窒化物系準安定)', xB: 0.667, eFormMeV: -340, note: 'E_hull = 180 meV/atom（Xie 2018: PbMoO₃ 級）' },
  { id: 'AB3_u', formula: 'AB₃ (不安定相)', xB: 0.75, eFormMeV: -210, note: 'AB₂ + B へ相分離しやすい' },
  { id: 'B', formula: 'B (純相)', xB: 1.0, eFormMeV: 0, note: '基準単体相（E_form = 0）' },
];

export function evaluateBinaryConvexHull(cutoffMeV: number): BinaryConvexHullResult {
  // Lower convex hull over (xB, eFormMeV)
  const minByX = new Map<number, number>();
  for (const p of RAW_HULL_PHASES) {
    const prev = minByX.get(p.xB);
    if (prev === undefined || p.eFormMeV < prev) minByX.set(p.xB, p.eFormMeV);
  }
  const sortedPts = Array.from(minByX.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([xB, eFormMeV]) => ({ xB, eFormMeV }));

  const hullVertices: { xB: number; eFormMeV: number }[] = [];
  for (const pt of sortedPts) {
    while (hullVertices.length >= 2) {
      const a = hullVertices[hullVertices.length - 2];
      const b = hullVertices[hullVertices.length - 1];
      const cross = (b.xB - a.xB) * (pt.eFormMeV - a.eFormMeV) - (b.eFormMeV - a.eFormMeV) * (pt.xB - a.xB);
      if (cross <= 0) hullVertices.pop();
      else break;
    }
    hullVertices.push(pt);
  }

  const evalHull = (x: number): number => {
    for (let i = 0; i < hullVertices.length - 1; i++) {
      const a = hullVertices[i];
      const b = hullVertices[i + 1];
      if (x >= a.xB - 1e-6 && x <= b.xB + 1e-6) {
        const t = (x - a.xB) / Math.max(1e-9, b.xB - a.xB);
        return a.eFormMeV + t * (b.eFormMeV - a.eFormMeV);
      }
    }
    return 0;
  };

  let stableCount = 0;
  let metastableCount = 0;
  let unstableCount = 0;

  const phases: ConvexHullPhase[] = RAW_HULL_PHASES.map((p) => {
    const eHull = Math.max(0, Math.round(p.eFormMeV - evalHull(p.xB)));
    const onHull = eHull === 0;
    let status: 'stable' | 'metastable' | 'unstable' = 'unstable';
    if (onHull) {
      status = 'stable';
      stableCount++;
    } else if (eHull <= cutoffMeV) {
      status = 'metastable';
      metastableCount++;
    } else {
      status = 'unstable';
      unstableCount++;
    }
    return { ...p, eHullMeV: eHull, onHull, status };
  });

  return { phases, hullVertices, stableCount, metastableCount, unstableCount };
}

// =========================================================================
// Perovskite ABX3 CGCNN Site Energy & SISSO Tolerance Factor τ
// (Xie & Grossman 2018 Fig. 3 / Schmidt et al. 2019 Eq. 42)
// =========================================================================

export interface PerovskiteIonOption {
  symbol: string;
  label: string;
  radiusA: number; // Shannon ionic radius (Å)
  oxidation: number;
  siteEnergyEV: number; // CGCNN linear-pooling illustrative site contribution (eV/atom)
  familyNote: string;
}

export const PEROVSKITE_A_IONS: PerovskiteIonOption[] = [
  { symbol: 'Ba', label: 'Ba²⁺ (2族・大半径)', radiusA: 1.61, oxidation: 2, siteEnergyEV: -0.06, familyNote: '12配位Aサイトに最適な大イオン半径（安定）' },
  { symbol: 'Sr', label: 'Sr²⁺ (2族・標準)', radiusA: 1.44, oxidation: 2, siteEnergyEV: -0.04, familyNote: '代表的ペロブスカイト安定Aサイト元素' },
  { symbol: 'Pb', label: 'Pb²⁺ (14族・CGCNN発見)', radiusA: 1.49, oxidation: 2, siteEnergyEV: -0.02, familyNote: 'Xie (2018) が注目した13–15族Aサイト候補（例：PbMoO₃）' },
  { symbol: 'La', label: 'La³⁺ (希土類・3価)', radiusA: 1.36, oxidation: 3, siteEnergyEV: -0.05, familyNote: '高酸化数かつ大半径で酸化物ペロブスカイトを安定化' },
  { symbol: 'Ca', label: 'Ca²⁺ (2族・やや小)', radiusA: 1.34, oxidation: 2, siteEnergyEV: 0.03, familyNote: 'やや小さく八面体傾斜（歪み）が生じやすい' },
  { symbol: 'Be', label: 'Be²⁺ (極小半径・不安定)', radiusA: 0.45, oxidation: 2, siteEnergyEV: 0.58, familyNote: 'Xie (2018) Fig. 3 で最不安定と抽出された極小Aサイト元素' },
];

export const PEROVSKITE_B_IONS: PerovskiteIonOption[] = [
  { symbol: 'Ti', label: 'Ti⁴⁺ (4族・d⁰)', radiusA: 0.605, oxidation: 4, siteEnergyEV: -0.07, familyNote: '4–6族遷移金属：6配位八面体Bサイトの王道安定元素' },
  { symbol: 'Zr', label: 'Zr⁴⁺ (4族・d⁰)', radiusA: 0.72, oxidation: 4, siteEnergyEV: -0.04, familyNote: 'BaZrO₃ 等の安定ペロブスカイトBサイト' },
  { symbol: 'Mo', label: 'Mo⁴⁺ (6族・d²)', radiusA: 0.65, oxidation: 4, siteEnergyEV: 0.06, familyNote: 'PbMoO₃ 等で準安定合成可能（E_hull ≈ 0.18 eV/atom）' },
  { symbol: 'Nb', label: 'Nb⁵⁺ (5族・d⁰)', radiusA: 0.64, oxidation: 5, siteEnergyEV: -0.05, familyNote: '5族遷移金属：誘電体・圧電体で高安定' },
  { symbol: 'Fe', label: 'Fe³⁺ (8族・d⁵)', radiusA: 0.645, oxidation: 3, siteEnergyEV: 0.04, familyNote: '後期遷移金属（d電子多め・やや準安定寄り）' },
  { symbol: 'Cs', label: 'Cs⁺ (1族・巨大半径)', radiusA: 1.67, oxidation: 1, siteEnergyEV: 0.49, familyNote: '6配位Bサイトには大きすぎてペロブスカイト格子崩壊' },
];

export const PEROVSKITE_X_IONS: PerovskiteIonOption[] = [
  { symbol: 'O', label: 'O²⁻ (酸化物)', radiusA: 1.40, oxidation: -2, siteEnergyEV: 0.0, familyNote: '標準酸化物アニオン（r_X = 1.40 Å）' },
  { symbol: 'F', label: 'F⁻ (フッ化物)', radiusA: 1.33, oxidation: -1, siteEnergyEV: 0.01, familyNote: '強電気陰性度ハロゲン化物アニオン' },
  { symbol: 'N', label: 'N³⁻ (窒化物)', radiusA: 1.46, oxidation: -3, siteEnergyEV: 0.08, familyNote: '共有結合性が強く準安定カットオフ 0.2 eV/atom が重要' },
];

export interface PerovskiteEvaluation {
  formula: string;
  goldschmidtT: number;
  goldschmidtPredictsPerovskite: boolean;
  sissoTau: number | null;
  sissoPredictsPerovskite: boolean;
  cgcnnSiteSumEV: number;
  cgcnnPredEHullEV: number;
  aIon: PerovskiteIonOption;
  bIon: PerovskiteIonOption;
  xIon: PerovskiteIonOption;
  verdictLabel: string;
  verdictTone: 'emerald' | 'amber' | 'rose';
}

export function evaluatePerovskiteCGCNN(
  aSymbol: string,
  bSymbol: string,
  xSymbol: string
): PerovskiteEvaluation {
  const aIon = PEROVSKITE_A_IONS.find((o) => o.symbol === aSymbol) ?? PEROVSKITE_A_IONS[0];
  const bIon = PEROVSKITE_B_IONS.find((o) => o.symbol === bSymbol) ?? PEROVSKITE_B_IONS[0];
  const xIon = PEROVSKITE_X_IONS.find((o) => o.symbol === xSymbol) ?? PEROVSKITE_X_IONS[0];

  const rA = aIon.radiusA;
  const rB = bIon.radiusA;
  const rX = xIon.radiusA;
  const nA = aIon.oxidation;

  // Classical Goldschmidt tolerance factor t
  const goldschmidtT = (rA + rX) / (Math.SQRT2 * (rB + rX));
  const goldschmidtPredictsPerovskite = goldschmidtT >= 0.82 && goldschmidtT <= 1.07;

  // SISSO tolerance factor τ (Bartel et al. / Schmidt et al. 2019 Eq. 42)
  // Valid when rA > rB; τ < 4.18 predicts perovskite (>90% accuracy vs Goldschmidt 74%)
  const ratio = rA / rB;
  let sissoTau: number | null = null;
  let sissoPredictsPerovskite = false;
  if (ratio > 1.05) {
    sissoTau = rX / rB - nA * (nA - ratio / Math.log(ratio));
    sissoPredictsPerovskite = sissoTau < 4.18;
  }

  // Illustrative CGCNN linear-pooling site decomposition + geometric mismatch penalty
  const mismatchPenalty = Math.abs(goldschmidtT - 0.98) * 0.42 + (ratio <= 1.05 ? 0.35 : 0);
  const rawSum = 0.08 + aIon.siteEnergyEV + bIon.siteEnergyEV + xIon.siteEnergyEV + mismatchPenalty;
  const cgcnnPredEHullEV = Math.max(0, Number(rawSum.toFixed(3)));

  let verdictLabel = '安定ペロブスカイト候補（合成有望）';
  let verdictTone: 'emerald' | 'amber' | 'rose' = 'emerald';
  if (cgcnnPredEHullEV > 0.2 || !sissoPredictsPerovskite) {
    verdictLabel = '非ペロブスカイト／不安定領域（構造崩壊リスク）';
    verdictTone = 'rose';
  } else if (cgcnnPredEHullEV > 0.08) {
    verdictLabel = '準安定候補（E_hull ≤ 0.20 eV/atom：条件次第で合成可能）';
    verdictTone = 'amber';
  }

  return {
    formula: `${aIon.symbol}${bIon.symbol}${xIon.symbol}₃`,
    goldschmidtT,
    goldschmidtPredictsPerovskite,
    sissoTau,
    sissoPredictsPerovskite,
    cgcnnSiteSumEV: Number((aIon.siteEnergyEV + bIon.siteEnergyEV + xIon.siteEnergyEV).toFixed(3)),
    cgcnnPredEHullEV,
    aIon,
    bIon,
    xIon,
    verdictLabel,
    verdictTone,
  };
}

// =========================================================================
// 8-Model Supervised Regression Comparator & Extrapolation Lab
// =========================================================================

export type MLRegModelType =
  | 'linear'
  | 'poly_ridge'
  | 'knn'
  | 'tree'
  | 'rf'
  | 'gbdt'
  | 'gpr'
  | 'mlp';

export type MLRegDatasetType = 'sine' | 'step' | 'exp_extrap' | 'bimodal';

export interface MLRegModelOutput {
  model: MLRegModelType;
  gridY: number[];
  gridStd?: number[]; // GPR ±2σ uncertainty
  trainRmse: number;
  interpRmse: number;
  extrapRmse: number;
  r2Interp: number;
}

export interface MLRegComparisonResult {
  train: DataPoint[];
  testInterp: DataPoint[];
  testExtrap: DataPoint[];
  gridX: number[];
  trueY: number[];
  extrapStartX: number;
  primary: MLRegModelOutput;
  secondary?: MLRegModelOutput;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function evalRegTrueFn(dataset: MLRegDatasetType, x: number): number {
  if (dataset === 'sine') {
    return 0.85 * Math.sin(2.4 * Math.PI * x) + 0.35 * x;
  }
  if (dataset === 'step') {
    if (x < 0.25) return -0.75;
    if (x < 0.55) return 0.25;
    if (x < 0.8) return 0.95;
    return 0.45;
  }
  if (dataset === 'exp_extrap') {
    return -0.7 + 0.48 * Math.exp(1.65 * x) + 0.14 * Math.sin(7 * x);
  }
  // bimodal property curve (e.g., volcano catalysis / glass transition)
  const p1 = 1.25 * Math.exp(-Math.pow((x - 0.28) / 0.12, 2));
  const p2 = 0.95 * Math.exp(-Math.pow((x - 0.68) / 0.13, 2));
  return -0.65 + p1 + p2 + 0.25 * x;
}

interface TreeNode1D {
  isLeaf: boolean;
  value: number;
  threshold?: number;
  left?: TreeNode1D;
  right?: TreeNode1D;
}

function fitRegressionTree1D(pts: DataPoint[], maxDepth: number, minLeaf = 2): TreeNode1D {
  const mean = pts.length > 0 ? pts.reduce((a, p) => a + p.y, 0) / pts.length : 0;
  if (maxDepth <= 0 || pts.length < minLeaf * 2) {
    return { isLeaf: true, value: mean };
  }
  const sorted = [...pts].sort((a, b) => a.x - b.x);
  let bestScore = Infinity;
  let bestThr: number | null = null;
  let bestIdx = -1;

  for (let i = minLeaf; i <= sorted.length - minLeaf; i++) {
    if (Math.abs(sorted[i].x - sorted[i - 1].x) < 1e-6) continue;
    let lSum = 0;
    let rSum = 0;
    for (let j = 0; j < i; j++) lSum += sorted[j].y;
    for (let j = i; j < sorted.length; j++) rSum += sorted[j].y;
    const lMean = lSum / i;
    const rMean = rSum / (sorted.length - i);
    let sse = 0;
    for (let j = 0; j < i; j++) sse += (sorted[j].y - lMean) ** 2;
    for (let j = i; j < sorted.length; j++) sse += (sorted[j].y - rMean) ** 2;
    if (sse < bestScore) {
      bestScore = sse;
      bestThr = 0.5 * (sorted[i - 1].x + sorted[i].x);
      bestIdx = i;
    }
  }

  if (bestThr === null || bestIdx < 0) {
    return { isLeaf: true, value: mean };
  }
  return {
    isLeaf: false,
    value: mean,
    threshold: bestThr,
    left: fitRegressionTree1D(sorted.slice(0, bestIdx), maxDepth - 1, minLeaf),
    right: fitRegressionTree1D(sorted.slice(bestIdx), maxDepth - 1, minLeaf),
  };
}

function predictTree1D(node: TreeNode1D, x: number): number {
  let cur = node;
  while (!cur.isLeaf && cur.threshold !== undefined && cur.left && cur.right) {
    cur = x <= cur.threshold ? cur.left : cur.right;
  }
  return cur.value;
}

function fitAndPredictRegModel(
  model: MLRegModelType,
  train: DataPoint[],
  gridX: number[],
  complexity: number, // normalized 1..10
  seed: number
): { predict: (x: number) => number; gridY: number[]; gridStd?: number[] } {
  const n = Math.max(1, train.length);

  if (model === 'linear') {
    const mx = train.reduce((a, p) => a + p.x, 0) / n;
    const my = train.reduce((a, p) => a + p.y, 0) / n;
    let num = 0;
    let den = 1e-8;
    for (const p of train) {
      num += (p.x - mx) * (p.y - my);
      den += (p.x - mx) ** 2;
    }
    const w = num / den;
    const b = my - w * mx;
    const predict = (x: number) => w * x + b;
    return { predict, gridY: gridX.map(predict) };
  }

  if (model === 'poly_ridge') {
    const deg = Math.max(2, Math.min(8, Math.round(1 + complexity * 0.7)));
    const lambda = Math.pow(10, -0.5 - complexity * 0.35);
    const phi = (x: number) => {
      const z = (x - 0.5) * 2;
      const row = [1];
      for (let d = 1; d <= deg; d++) row.push(Math.pow(z, d));
      return row;
    };
    const pDim = deg + 1;
    const XtX = Array.from({ length: pDim }, () => Array(pDim).fill(0));
    const Xty = Array(pDim).fill(0);
    for (const pt of train) {
      const f = phi(pt.x);
      for (let i = 0; i < pDim; i++) {
        Xty[i] += f[i] * pt.y;
        for (let j = 0; j < pDim; j++) XtX[i][j] += f[i] * f[j];
      }
    }
    for (let i = 1; i < pDim; i++) XtX[i][i] += lambda;
    const w = solveLinearSystem(XtX, Xty);
    const predict = (x: number) => {
      const f = phi(x);
      let s = 0;
      for (let i = 0; i < pDim; i++) s += w[i] * f[i];
      return Math.max(-2.6, Math.min(2.8, s));
    };
    return { predict, gridY: gridX.map(predict) };
  }

  if (model === 'knn') {
    const k = Math.max(1, Math.min(train.length, Math.round(11 - complexity)));
    const predict = (x: number) => {
      const dists = train
        .map((p) => ({ d: Math.abs(p.x - x), y: p.y }))
        .sort((a, b) => a.d - b.d)
        .slice(0, k);
      let wSum = 0;
      let ySum = 0;
      for (const item of dists) {
        const w = 1 / (item.d + 0.015);
        wSum += w;
        ySum += w * item.y;
      }
      return ySum / Math.max(1e-8, wSum);
    };
    return { predict, gridY: gridX.map(predict) };
  }

  if (model === 'tree') {
    const depth = Math.max(1, Math.min(7, Math.round(complexity * 0.7)));
    const root = fitRegressionTree1D(train, depth, complexity >= 8 ? 1 : 2);
    const predict = (x: number) => predictTree1D(root, x);
    return { predict, gridY: gridX.map(predict) };
  }

  if (model === 'rf') {
    const rng = seededRand(seed + 71);
    const nTrees = 18;
    const depth = Math.max(2, Math.min(6, Math.round(1 + complexity * 0.55)));
    const trees: TreeNode1D[] = [];
    for (let t = 0; t < nTrees; t++) {
      const boot: DataPoint[] = [];
      for (let i = 0; i < train.length; i++) {
        boot.push(train[Math.floor(rng() * train.length)]);
      }
      trees.push(fitRegressionTree1D(boot, depth, 2));
    }
    const predict = (x: number) =>
      trees.reduce((acc, tr) => acc + predictTree1D(tr, x), 0) / trees.length;
    return { predict, gridY: gridX.map(predict) };
  }

  if (model === 'gbdt') {
    const nRounds = Math.max(4, Math.min(28, Math.round(complexity * 2.6)));
    const lr = 0.22;
    const base = train.reduce((a, p) => a + p.y, 0) / n;
    const preds = train.map(() => base);
    const trees: TreeNode1D[] = [];
    for (let r = 0; r < nRounds; r++) {
      const residuals: DataPoint[] = train.map((p, i) => ({ x: p.x, y: p.y - preds[i] }));
      const tr = fitRegressionTree1D(residuals, complexity >= 6 ? 2 : 1, 2);
      trees.push(tr);
      for (let i = 0; i < train.length; i++) {
        preds[i] += lr * predictTree1D(tr, train[i].x);
      }
    }
    const predict = (x: number) => {
      let y = base;
      for (const tr of trees) y += lr * predictTree1D(tr, x);
      return y;
    };
    return { predict, gridY: gridX.map(predict) };
  }

  if (model === 'gpr') {
    const ls = Math.max(0.05, 0.28 - complexity * 0.022);
    const l2 = ls * ls;
    const sf2 = 0.75;
    const noise = Math.max(0.008, 0.08 - complexity * 0.006);
    const priorMean = train.reduce((a, p) => a + p.y, 0) / n;
    const kern = (a: number, b: number) => sf2 * Math.exp(-0.5 * ((a - b) ** 2) / l2);
    const K = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => kern(train[i].x, train[j].x) + (i === j ? noise : 0))
    );
    const alpha = solveLinearSystem(K, train.map((p) => p.y - priorMean));
    const predictWithStd = (x: number) => {
      const kVec = train.map((p) => kern(x, p.x));
      let m = priorMean;
      for (let j = 0; j < n; j++) m += kVec[j] * alpha[j];
      const vVec = solveLinearSystem(K, kVec);
      let q = 0;
      for (let j = 0; j < n; j++) q += kVec[j] * vVec[j];
      const s = Math.sqrt(Math.max(1e-4, sf2 - q));
      return { m, s };
    };
    const gridOut = gridX.map(predictWithStd);
    return {
      predict: (x: number) => predictWithStd(x).m,
      gridY: gridOut.map((o) => o.m),
      gridStd: gridOut.map((o) => o.s),
    };
  }

  // MLP (1 hidden layer tanh network trained with mini-Adam)
  const rng = seededRand(seed + 131);
  const H = Math.max(4, Math.min(20, Math.round(3 + complexity * 1.6)));
  const w1 = Array.from({ length: H }, () => (rng() * 2 - 1) * 2.2);
  const b1 = Array.from({ length: H }, () => (rng() * 2 - 1) * 1.2);
  const w2 = Array.from({ length: H }, () => (rng() * 2 - 1) * 0.45);
  let b2 = 0;

  // Adam state
  const mW1 = Array(H).fill(0), vW1 = Array(H).fill(0);
  const mB1 = Array(H).fill(0), vB1 = Array(H).fill(0);
  const mW2 = Array(H).fill(0), vW2 = Array(H).fill(0);
  let mB2 = 0, vB2 = 0;
  const epochs = 260;
  const lr = 0.04;
  const wd = Math.max(1e-4, 0.012 / complexity);

  for (let ep = 1; ep <= epochs; ep++) {
    const gW1 = Array(H).fill(0);
    const gB1 = Array(H).fill(0);
    const gW2 = Array(H).fill(0);
    let gB2 = 0;

    for (const pt of train) {
      const z = (pt.x - 0.5) * 2;
      const h = Array(H);
      let out = b2;
      for (let j = 0; j < H; j++) {
        h[j] = Math.tanh(w1[j] * z + b1[j]);
        out += w2[j] * h[j];
      }
      const err = (2 * (out - pt.y)) / n;
      gB2 += err;
      for (let j = 0; j < H; j++) {
        gW2[j] += err * h[j];
        const dh = err * w2[j] * (1 - h[j] * h[j]);
        gW1[j] += dh * z;
        gB1[j] += dh;
      }
    }

    const bc1 = 1 - Math.pow(0.9, ep);
    const bc2 = 1 - Math.pow(0.999, ep);
    for (let j = 0; j < H; j++) {
      gW1[j] += wd * w1[j];
      gW2[j] += wd * w2[j];
      mW1[j] = 0.9 * mW1[j] + 0.1 * gW1[j];
      vW1[j] = 0.999 * vW1[j] + 0.001 * gW1[j] * gW1[j];
      w1[j] -= (lr * (mW1[j] / bc1)) / (Math.sqrt(vW1[j] / bc2) + 1e-8);

      mB1[j] = 0.9 * mB1[j] + 0.1 * gB1[j];
      vB1[j] = 0.999 * vB1[j] + 0.001 * gB1[j] * gB1[j];
      b1[j] -= (lr * (mB1[j] / bc1)) / (Math.sqrt(vB1[j] / bc2) + 1e-8);

      mW2[j] = 0.9 * mW2[j] + 0.1 * gW2[j];
      vW2[j] = 0.999 * vW2[j] + 0.001 * gW2[j] * gW2[j];
      w2[j] -= (lr * (mW2[j] / bc1)) / (Math.sqrt(vW2[j] / bc2) + 1e-8);
    }
    mB2 = 0.9 * mB2 + 0.1 * gB2;
    vB2 = 0.999 * vB2 + 0.001 * gB2 * gB2;
    b2 -= (lr * (mB2 / bc1)) / (Math.sqrt(vB2 / bc2) + 1e-8);
  }

  const predict = (x: number) => {
    const z = (x - 0.5) * 2;
    let out = b2;
    for (let j = 0; j < H; j++) out += w2[j] * Math.tanh(w1[j] * z + b1[j]);
    return out;
  };
  return { predict, gridY: gridX.map(predict) };
}

export function evaluateMLRegressionComparison(
  dataset: MLRegDatasetType,
  primaryModel: MLRegModelType,
  secondaryModel: MLRegModelType | 'none',
  complexity: number,
  noiseStd: number,
  numTrain: number,
  seed: number,
  extraPoints: DataPoint[] = []
): MLRegComparisonResult {
  const rng = seededRand(seed);
  const gauss = () => {
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  const extrapStartX = 0.74;
  const train: DataPoint[] = [];
  for (let i = 0; i < numTrain; i++) {
    const x = Math.max(0.02, Math.min(extrapStartX - 0.01, (i + 0.35 + rng() * 0.3) / numTrain * extrapStartX));
    train.push({ x, y: evalRegTrueFn(dataset, x) + gauss() * noiseStd });
  }
  const allTrain = [...train, ...extraPoints];

  const testInterp: DataPoint[] = [];
  for (let i = 0; i < 24; i++) {
    const x = 0.03 + (i / 23) * (extrapStartX - 0.06);
    testInterp.push({ x, y: evalRegTrueFn(dataset, x) });
  }

  const testExtrap: DataPoint[] = [];
  for (let i = 0; i < 12; i++) {
    const x = extrapStartX + 0.02 + (i / 11) * (0.97 - extrapStartX - 0.02);
    testExtrap.push({ x, y: evalRegTrueFn(dataset, x) });
  }

  const gridN = 110;
  const gridX = Array.from({ length: gridN }, (_, i) => i / (gridN - 1));
  const trueY = gridX.map((x) => evalRegTrueFn(dataset, x));

  const buildOut = (m: MLRegModelType): MLRegModelOutput => {
    const fitted = fitAndPredictRegModel(m, allTrain, gridX, complexity, seed);
    const rmse = (pts: DataPoint[]) =>
      Math.sqrt(pts.reduce((acc, p) => acc + (fitted.predict(p.x) - p.y) ** 2, 0) / Math.max(1, pts.length));
    const meanInterp = testInterp.reduce((a, p) => a + p.y, 0) / testInterp.length;
    const ssTot = testInterp.reduce((a, p) => a + (p.y - meanInterp) ** 2, 0) || 1;
    const ssRes = testInterp.reduce((a, p) => a + (fitted.predict(p.x) - p.y) ** 2, 0);
    return {
      model: m,
      gridY: fitted.gridY,
      gridStd: fitted.gridStd,
      trainRmse: rmse(allTrain),
      interpRmse: rmse(testInterp),
      extrapRmse: rmse(testExtrap),
      r2Interp: Math.max(-1, 1 - ssRes / ssTot),
    };
  };

  return {
    train: allTrain,
    testInterp,
    testExtrap,
    gridX,
    trueY,
    extrapStartX,
    primary: buildOut(primaryModel),
    secondary: secondaryModel !== 'none' ? buildOut(secondaryModel) : undefined,
  };
}
