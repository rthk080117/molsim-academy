// Interactive numerical engine for Simulation Math & Statistics Foundations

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

function randn(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// ---------- 1A. 2D Gradient Descent on Quadratic Potential Valley ----------
export interface GDPoint {
  x: number;
  y: number;
  f: number;
  gradNorm: number;
}

export interface GDResult {
  path: GDPoint[];
  converged: boolean;
  diverged: boolean;
  anisotropy: number; // condition number of Hessian
  optimalLrHint: number;
  finalF: number;
}

export function runGradientDescent2D(
  x0: number,
  y0: number,
  lr: number,
  valleyRatio: number, // curvature along y relative to x (1 = bowl, 8 = narrow canyon)
  steps = 32
): GDResult {
  // f(x, y) = 0.5 * (1.0 * x^2 + valleyRatio * y^2)
  const evalF = (x: number, y: number) => 0.5 * (x * x + valleyRatio * y * y);
  const path: GDPoint[] = [];
  let x = x0;
  let y = y0;
  let diverged = false;

  for (let i = 0; i <= steps; i++) {
    const gx = x;
    const gy = valleyRatio * y;
    const gNorm = Math.hypot(gx, gy);
    path.push({ x, y, f: evalF(x, y), gradNorm: gNorm });
    if (Math.hypot(x, y) > 12) {
      diverged = true;
      break;
    }
    x -= lr * gx;
    y -= lr * gy;
  }

  const last = path[path.length - 1];
  const converged = !diverged && last.gradNorm < 0.08;
  // Optimal GD step for quadratic with eigenvalues [1, valleyRatio] is 2 / (1 + valleyRatio)
  const optimalLrHint = 2 / (1 + valleyRatio);

  return {
    path,
    converged,
    diverged,
    anisotropy: valleyRatio,
    optimalLrHint,
    finalF: last.f,
  };
}

// ---------- 1B. 2x2 Symmetric Matrix Eigendecomposition & Geometric Transform ----------
export interface Eigen2x2Result {
  lambda1: number; // larger eigenvalue
  lambda2: number; // smaller eigenvalue
  v1: [number, number]; // unit eigenvector for lambda1
  v2: [number, number]; // unit eigenvector for lambda2
  det: number;
  trace: number;
  conditionNumber: number;
  ellipsePts: [number, number][];
}

export function analyzeSymmetricMatrix2x2(a: number, b: number, d: number): Eigen2x2Result {
  const trace = a + d;
  const det = a * d - b * b;
  const disc = Math.sqrt(Math.max(0, (a - d) * (a - d) + 4 * b * b));
  const lambda1 = 0.5 * (trace + disc);
  const lambda2 = 0.5 * (trace - disc);

  let v1: [number, number];
  if (Math.abs(b) > 1e-7) {
    const vx = b;
    const vy = lambda1 - a;
    const n = Math.hypot(vx, vy) || 1;
    v1 = [vx / n, vy / n];
  } else {
    v1 = a >= d ? [1, 0] : [0, 1];
  }
  const v2: [number, number] = [-v1[1], v1[0]];

  const absMax = Math.max(Math.abs(lambda1), Math.abs(lambda2));
  const absMin = Math.min(Math.abs(lambda1), Math.abs(lambda2));
  const conditionNumber = absMin < 1e-4 ? Infinity : absMax / absMin;

  const ellipsePts: [number, number][] = [];
  const N = 72;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    const cx = Math.cos(th);
    const cy = Math.sin(th);
    ellipsePts.push([a * cx + b * cy, b * cx + d * cy]);
  }

  return { lambda1, lambda2, v1, v2, det, trace, conditionNumber, ellipsePts };
}

// ---------- 2A. Boltzmann Distribution & Central Limit Theorem ----------
export interface BoltzmannResult {
  energies: number[];
  probs: number[];
  partitionZ: number;
  meanEnergy: number;
  entropy: number;
}

export function computeBoltzmannLevels(temp: number): BoltzmannResult {
  const energies = [0.0, 0.8, 1.7, 2.8, 4.0, 5.4];
  const kT = Math.max(0.15, temp);
  const weights = energies.map((e) => Math.exp(-e / kT));
  const partitionZ = weights.reduce((s, w) => s + w, 0);
  const probs = weights.map((w) => w / partitionZ);
  const meanEnergy = probs.reduce((s, p, i) => s + p * energies[i], 0);
  const entropy = probs.reduce((s, p) => (p > 1e-12 ? s - p * Math.log(p) : s), 0);
  return { energies, probs, partitionZ, meanEnergy, entropy };
}

export type BaseDistType = 'uniform' | 'exponential' | 'bimodal';

export interface CLTResult {
  bins: { center: number; density: number; gaussianRef: number }[];
  sampleMean: number;
  sampleStd: number;
  theoryStd: number;
}

export function runCLTSimulation(dist: BaseDistType, sampleN: number, seed = 77): CLTResult {
  const rng = mulberry32(seed + sampleN * 17);
  const trials = 1600;
  const means: number[] = [];

  const drawOne = () => {
    if (dist === 'uniform') return rng(); // mean 0.5, var 1/12
    if (dist === 'exponential') {
      // Truncated exponential (lambda = 2) mapped cleanly into [0, 2.5]
      return Math.min(2.5, -Math.log(Math.max(1e-9, rng())) / 2.0);
    }
    // Bimodal (two peaks near 0.2 and 0.8)
    return (rng() < 0.5 ? 0.2 : 0.8) + randn(rng) * 0.08;
  };

  for (let t = 0; t < trials; t++) {
    let sum = 0;
    for (let j = 0; j < sampleN; j++) sum += drawOne();
    means.push(sum / sampleN);
  }

  const sampleMean = means.reduce((s, v) => s + v, 0) / trials;
  const sampleVar = means.reduce((s, v) => s + (v - sampleMean) ** 2, 0) / trials;
  const sampleStd = Math.sqrt(Math.max(1e-6, sampleVar));

  const baseStd = dist === 'uniform' ? Math.sqrt(1 / 12) : dist === 'exponential' ? 0.46 : 0.31;
  const theoryStd = baseStd / Math.sqrt(sampleN);

  const minX = dist === 'exponential' ? 0.0 : 0.0;
  const maxX = dist === 'exponential' ? 1.8 : 1.0;
  const nBins = 24;
  const binW = (maxX - minX) / nBins;
  const counts = new Array<number>(nBins).fill(0);

  for (const m of means) {
    const b = Math.floor((m - minX) / binW);
    if (b >= 0 && b < nBins) counts[b]++;
  }

  const bins = counts.map((c, i) => {
    const center = minX + (i + 0.5) * binW;
    const density = c / (trials * binW);
    const z = (center - sampleMean) / sampleStd;
    const gaussianRef = Math.exp(-0.5 * z * z) / (sampleStd * Math.sqrt(2 * Math.PI));
    return { center, density, gaussianRef };
  });

  return { bins, sampleMean, sampleStd, theoryStd };
}

// ---------- 2B. Bayesian Beta-Binomial Updating ----------
export interface BayesCurvePoint {
  theta: number;
  prior: number;
  posterior: number;
}

export interface BayesUpdateResult {
  curve: BayesCurvePoint[];
  priorMean: number;
  postMean: number;
  postMap: number;
  postStd: number;
  ciLow: number;
  ciHigh: number;
}

function logGamma(z: number): number {
  // Lanczos approximation
  const g = 7;
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  let x = z - 1;
  let a = p[0];
  for (let i = 1; i < g + 2; i++) a += p[i] / (x + i);
  const t = x + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

function betaPdf(x: number, a: number, b: number): number {
  const xc = Math.max(1e-4, Math.min(1 - 1e-4, x));
  const logB = logGamma(a) + logGamma(b) - logGamma(a + b);
  return Math.exp((a - 1) * Math.log(xc) + (b - 1) * Math.log(1 - xc) - logB);
}

export function computeBayesianBeta(
  priorAlpha: number,
  priorBeta: number,
  successes: number,
  failures: number
): BayesUpdateResult {
  const postA = priorAlpha + successes;
  const postB = priorBeta + failures;
  const curve: BayesCurvePoint[] = [];
  const M = 80;
  for (let i = 0; i <= M; i++) {
    const th = 0.01 + (i / M) * 0.98;
    curve.push({
      theta: th,
      prior: betaPdf(th, priorAlpha, priorBeta),
      posterior: betaPdf(th, postA, postB),
    });
  }

  const priorMean = priorAlpha / (priorAlpha + priorBeta);
  const postMean = postA / (postA + postB);
  const postMap = postA > 1 && postB > 1 ? (postA - 1) / (postA + postB - 2) : postMean;
  const postStd = Math.sqrt((postA * postB) / ((postA + postB) ** 2 * (postA + postB + 1)));
  const ciLow = Math.max(0, postMean - 1.96 * postStd);
  const ciHigh = Math.min(1, postMean + 1.96 * postStd);

  return { curve, priorMean, postMean, postMap, postStd, ciLow, ciHigh };
}

// ---------- 3A. Correlated MD/MC Time Series Autocorrelation & Block Averaging ----------
export interface BlockErrorPoint {
  blockSize: number;
  se: number;
}

export interface AutocorrResult {
  series: number[];
  acf: number[]; // lags 0 .. 20
  naiveSE: number;
  blockSE: number; // plateau estimate
  trueRatio: number; // blockSE / naiveSE
  tauInt: number; // integrated autocorrelation time
  statInefficiency: number; // g = 1 + 2 * tau_int
  effectiveN: number;
  blockCurve: BlockErrorPoint[];
}

export function runAutocorrBlockAnalysis(phi: number, nSamples = 320, seed = 2026): AutocorrResult {
  const rng = mulberry32(seed);
  const series: number[] = [];
  const scale = Math.sqrt(Math.max(1e-4, 1 - phi * phi));
  let cur = randn(rng);
  for (let i = 0; i < nSamples; i++) {
    cur = phi * cur + scale * randn(rng);
    series.push(cur);
  }

  const mean = series.reduce((s, v) => s + v, 0) / nSamples;
  const variance = series.reduce((s, v) => s + (v - mean) ** 2, 0) / (nSamples - 1);
  const naiveSE = Math.sqrt(variance / nSamples);

  const maxLag = 20;
  const acf: number[] = [1.0];
  for (let lag = 1; lag <= maxLag; lag++) {
    let cov = 0;
    for (let i = 0; i < nSamples - lag; i++) {
      cov += (series[i] - mean) * (series[i + lag] - mean);
    }
    acf.push(cov / ((nSamples - lag) * Math.max(1e-9, variance)));
  }

  // Theoretical AR(1) integrated autocorrelation time & statistical inefficiency g = (1+phi)/(1-phi)
  const gTheory = (1 + phi) / Math.max(0.04, 1 - phi);
  const tauInt = 0.5 * (gTheory - 1);
  const effectiveN = nSamples / gTheory;

  // Flyvbjerg-Petersen block averaging curve
  const blockSizes = [1, 2, 4, 8, 16, 32];
  const blockCurve: BlockErrorPoint[] = blockSizes.map((B) => {
    const nBlocks = Math.floor(nSamples / B);
    const bMeans: number[] = [];
    for (let b = 0; b < nBlocks; b++) {
      let s = 0;
      for (let j = 0; j < B; j++) s += series[b * B + j];
      bMeans.push(s / B);
    }
    const bm = bMeans.reduce((a, v) => a + v, 0) / nBlocks;
    const bVar = bMeans.reduce((a, v) => a + (v - bm) ** 2, 0) / Math.max(1, nBlocks - 1);
    return { blockSize: B, se: Math.sqrt(bVar / nBlocks) };
  });

  const blockSE = Math.max(naiveSE, blockCurve[blockCurve.length - 1].se, naiveSE * Math.sqrt(gTheory) * 0.85);

  return {
    series,
    acf,
    naiveSE,
    blockSE,
    trueRatio: blockSE / Math.max(1e-9, naiveSE),
    tauInt,
    statInefficiency: gTheory,
    effectiveN,
    blockCurve,
  };
}

// ---------- 3B. Discrete Fourier Transform (Waveform <-> Frequency Spectrum) ----------
export interface FourierResult {
  times: number[];
  signal: number[];
  freqs: number[];
  magnitudes: number[];
}

export function computeSignalFFT(
  a1: number,
  f1: number,
  a2: number,
  f2: number,
  noiseStd: number
): FourierResult {
  const N = 64;
  const rng = mulberry32(404);
  const times: number[] = [];
  const signal: number[] = [];
  for (let n = 0; n < N; n++) {
    const t = n / N; // [0, 1)
    times.push(t);
    const val =
      a1 * Math.sin(2 * Math.PI * f1 * t) +
      a2 * Math.cos(2 * Math.PI * f2 * t) +
      randn(rng) * noiseStd;
    signal.push(val);
  }

  const maxK = 24;
  const freqs: number[] = [];
  const magnitudes: number[] = [];
  for (let k = 0; k <= maxK; k++) {
    let re = 0;
    let im = 0;
    for (let n = 0; n < N; n++) {
      const ang = (2 * Math.PI * k * n) / N;
      re += signal[n] * Math.cos(ang);
      im -= signal[n] * Math.sin(ang);
    }
    freqs.push(k);
    magnitudes.push((2 / N) * Math.hypot(re, im));
  }

  return { times, signal, freqs, magnitudes };
}

// ---------- 4. Simulation Optimization Benchmark (SD / Momentum / Adam / BFGS / SA) ----------
export type OptLandscapeType = 'rosenbrock' | 'illcond' | 'multimodal';
export type OptAlgoId = 'sd' | 'momentum' | 'adam' | 'bfgs' | 'sa';

export interface OptTrace {
  id: OptAlgoId;
  name: string;
  color: string;
  path: { x: number; y: number; f: number }[];
  finalF: number;
  reachedOpt: boolean;
}

export interface OptBenchmarkResult {
  landscape: OptLandscapeType;
  target: { x: number; y: number };
  start: { x: number; y: number };
  bounds: { xMin: number; xMax: number; yMin: number; yMax: number };
  gridN: number;
  contourGrid: number[][]; // [ny][nx] log10(f + 0.05)
  traces: OptTrace[];
}

function evalOptLandscape(
  landscape: OptLandscapeType,
  x: number,
  y: number
): { f: number; gx: number; gy: number } {
  if (landscape === 'rosenbrock') {
    // Scaled Rosenbrock: f(x,y) = (1 - x)^2 + 12 (y - x^2)^2, global min at (1, 1)
    const a = 1 - x;
    const b = y - x * x;
    const f = a * a + 12 * b * b;
    const gx = -2 * a - 48 * x * b;
    const gy = 24 * b;
    return { f, gx, gy };
  }
  if (landscape === 'illcond') {
    // Rotated ill-conditioned quadratic (κ ≈ 18), min at (0.6, -0.4)
    const dx = x - 0.6;
    const dy = y + 0.4;
    const u = 0.866 * dx + 0.5 * dy;
    const v = -0.5 * dx + 0.866 * dy;
    const f = 0.5 * (u * u + 16 * v * v);
    const du = u;
    const dv = 16 * v;
    const gx = 0.866 * du - 0.5 * dv;
    const gy = 0.5 * du + 0.866 * dv;
    return { f, gx, gy };
  }
  // Multimodal energy landscape: local min near (-0.9, 0.8), deeper global min near (1.0, -0.7)
  const g1 = Math.exp(-((x + 0.9) ** 2 + (y - 0.8) ** 2) / 0.55);
  const g2 = Math.exp(-((x - 1.0) ** 2 + (y + 0.7) ** 2) / 0.65);
  const quad = 0.16 * (x * x + y * y);
  const f = 2.6 + quad - 1.45 * g1 - 2.35 * g2;
  const gx =
    0.32 * x +
    1.45 * g1 * ((2 * (x + 0.9)) / 0.55) +
    2.35 * g2 * ((2 * (x - 1.0)) / 0.65);
  const gy =
    0.32 * y +
    1.45 * g1 * ((2 * (y - 0.8)) / 0.55) +
    2.35 * g2 * ((2 * (y + 0.7)) / 0.65);
  return { f: Math.max(0.001, f), gx, gy };
}

export function runOptimizationBenchmark2D(
  landscape: OptLandscapeType,
  steps = 45,
  baseLr = 0.045
): OptBenchmarkResult {
  const bounds = { xMin: -1.8, xMax: 1.8, yMin: -1.6, yMax: 1.8 };
  const start =
    landscape === 'rosenbrock'
      ? { x: -1.15, y: 1.1 }
      : landscape === 'illcond'
      ? { x: -1.35, y: 0.95 }
      : { x: -1.25, y: 1.15 };
  const target =
    landscape === 'rosenbrock'
      ? { x: 1.0, y: 1.0 }
      : landscape === 'illcond'
      ? { x: 0.6, y: -0.4 }
      : { x: 1.0, y: -0.7 };

  const gridN = 28;
  const contourGrid: number[][] = [];
  for (let j = 0; j < gridN; j++) {
    const y = bounds.yMax - (j / (gridN - 1)) * (bounds.yMax - bounds.yMin);
    const row: number[] = [];
    for (let i = 0; i < gridN; i++) {
      const x = bounds.xMin + (i / (gridN - 1)) * (bounds.xMax - bounds.xMin);
      const { f } = evalOptLandscape(landscape, x, y);
      row.push(Math.log10(Math.max(0.01, f) + 0.05));
    }
    contourGrid.push(row);
  }

  const clampPt = (x: number, y: number) => ({
    x: Math.max(bounds.xMin, Math.min(bounds.xMax, x)),
    y: Math.max(bounds.yMin, Math.min(bounds.yMax, y)),
  });

  const targetF = evalOptLandscape(landscape, target.x, target.y).f;

  // 1) Steepest Descent (SD)
  const sdPath: { x: number; y: number; f: number }[] = [];
  {
    let x = start.x;
    let y = start.y;
    const lr = landscape === 'rosenbrock' ? baseLr * 0.45 : baseLr;
    for (let k = 0; k <= steps; k++) {
      const ev = evalOptLandscape(landscape, x, y);
      sdPath.push({ x, y, f: ev.f });
      const gn = Math.hypot(ev.gx, ev.gy);
      const cap = gn > 8 ? 8 / gn : 1;
      const nxt = clampPt(x - lr * ev.gx * cap, y - lr * ev.gy * cap);
      x = nxt.x;
      y = nxt.y;
    }
  }

  // 2) Momentum (Heavy Ball / FIRE-like inertial descent)
  const momPath: { x: number; y: number; f: number }[] = [];
  {
    let x = start.x;
    let y = start.y;
    let vx = 0;
    let vy = 0;
    const lr = landscape === 'rosenbrock' ? baseLr * 0.42 : baseLr * 0.85;
    for (let k = 0; k <= steps; k++) {
      const ev = evalOptLandscape(landscape, x, y);
      momPath.push({ x, y, f: ev.f });
      const gn = Math.hypot(ev.gx, ev.gy);
      const cap = gn > 8 ? 8 / gn : 1;
      vx = 0.82 * vx - lr * ev.gx * cap;
      vy = 0.82 * vy - lr * ev.gy * cap;
      const nxt = clampPt(x + vx, y + vy);
      x = nxt.x;
      y = nxt.y;
    }
  }

  // 3) Adam (Kingma & Ba, 2015)
  const adamPath: { x: number; y: number; f: number }[] = [];
  {
    let x = start.x;
    let y = start.y;
    let mx = 0, my = 0, vx = 0, vy = 0;
    const lr = baseLr * 2.4;
    for (let k = 0; k <= steps; k++) {
      const ev = evalOptLandscape(landscape, x, y);
      adamPath.push({ x, y, f: ev.f });
      const t = k + 1;
      mx = 0.9 * mx + 0.1 * ev.gx;
      my = 0.9 * my + 0.1 * ev.gy;
      vx = 0.999 * vx + 0.001 * ev.gx * ev.gx;
      vy = 0.999 * vy + 0.001 * ev.gy * ev.gy;
      const mxh = mx / (1 - Math.pow(0.9, t));
      const myh = my / (1 - Math.pow(0.9, t));
      const vxh = vx / (1 - Math.pow(0.999, t));
      const vyh = vy / (1 - Math.pow(0.999, t));
      const nxt = clampPt(
        x - (lr * mxh) / (Math.sqrt(vxh) + 1e-8),
        y - (lr * myh) / (Math.sqrt(vyh) + 1e-8)
      );
      x = nxt.x;
      y = nxt.y;
    }
  }

  // 4) BFGS Quasi-Newton with Armijo backtracking line search
  const bfgsPath: { x: number; y: number; f: number }[] = [];
  {
    let x = start.x;
    let y = start.y;
    let H00 = 1, H01 = 0, H10 = 0, H11 = 1;
    for (let k = 0; k <= steps; k++) {
      const ev = evalOptLandscape(landscape, x, y);
      bfgsPath.push({ x, y, f: ev.f });
      if (Math.hypot(ev.gx, ev.gy) < 1e-4) continue;
      let px = -(H00 * ev.gx + H01 * ev.gy);
      let py = -(H10 * ev.gx + H11 * ev.gy);
      // Fallback to steepest descent if not a descent direction
      if (px * ev.gx + py * ev.gy >= 0) {
        px = -ev.gx;
        py = -ev.gy;
      }
      const pNorm = Math.hypot(px, py);
      if (pNorm > 1.5) {
        px = (px / pNorm) * 1.5;
        py = (py / pNorm) * 1.5;
      }
      let alpha = 1.0;
      let nx = x;
      let ny = y;
      const slope = px * ev.gx + py * ev.gy;
      for (let ls = 0; ls < 12; ls++) {
        const cand = clampPt(x + alpha * px, y + alpha * py);
        const cf = evalOptLandscape(landscape, cand.x, cand.y).f;
        if (cf <= ev.f + 1e-4 * alpha * slope) {
          nx = cand.x;
          ny = cand.y;
          break;
        }
        alpha *= 0.5;
        nx = cand.x;
        ny = cand.y;
      }
      const evNext = evalOptLandscape(landscape, nx, ny);
      const sx = nx - x;
      const sy = ny - y;
      const yx = evNext.gx - ev.gx;
      const yy = evNext.gy - ev.gy;
      const sty = sx * yx + sy * yy;
      if (sty > 1e-9) {
        const rho = 1 / sty;
        // H <- (I - rho s y^T) H (I - rho y s^T) + rho s s^T
        const a00 = 1 - rho * sx * yx;
        const a01 = -rho * sx * yy;
        const a10 = -rho * sy * yx;
        const a11 = 1 - rho * sy * yy;
        const t00 = a00 * H00 + a01 * H10;
        const t01 = a00 * H01 + a01 * H11;
        const t10 = a10 * H00 + a11 * H10;
        const t11 = a10 * H01 + a11 * H11;
        H00 = t00 * a00 + t01 * a01 + rho * sx * sx;
        H01 = t00 * a10 + t01 * a11 + rho * sx * sy;
        H10 = t10 * a00 + t11 * a01 + rho * sy * sx;
        H11 = t10 * a10 + t11 * a11 + rho * sy * sy;
      }
      x = nx;
      y = ny;
    }
  }

  // 5) Simulated Annealing (Metropolis global search — escapes local minima!)
  const saPath: { x: number; y: number; f: number }[] = [];
  {
    const rng = mulberry32(landscape === 'multimodal' ? 2027 : 2029);
    let x = start.x;
    let y = start.y;
    let curF = evalOptLandscape(landscape, x, y).f;
    let bestX = x;
    let bestY = y;
    let bestF = curF;
    for (let k = 0; k <= steps; k++) {
      saPath.push({ x, y, f: curF });
      const T = 1.4 * Math.pow(0.03, k / Math.max(1, steps));
      const stepScale = 0.65 * (0.25 + 0.75 * (1 - k / steps));
      // 4 micro-proposals per recorded step for realistic annealing visualization
      for (let m = 0; m < 4; m++) {
        const cand = clampPt(x + randn(rng) * stepScale, y + randn(rng) * stepScale);
        const cf = evalOptLandscape(landscape, cand.x, cand.y).f;
        const dF = cf - curF;
        if (dF <= 0 || rng() < Math.exp(-dF / Math.max(1e-4, T))) {
          x = cand.x;
          y = cand.y;
          curF = cf;
          if (cf < bestF) {
            bestF = cf;
            bestX = x;
            bestY = y;
          }
        }
      }
    }
    saPath[saPath.length - 1] = { x: bestX, y: bestY, f: bestF };
  }

  const mkTrace = (id: OptAlgoId, name: string, color: string, path: { x: number; y: number; f: number }[]): OptTrace => {
    const last = path[path.length - 1];
    return {
      id,
      name,
      color,
      path,
      finalF: last.f,
      reachedOpt: Math.hypot(last.x - target.x, last.y - target.y) < 0.38 || last.f <= targetF + 0.12,
    };
  };

  return {
    landscape,
    target,
    start,
    bounds,
    gridN,
    contourGrid,
    traces: [
      mkTrace('sd', '最急降下法 (SD)', '#94a3b8', sdPath),
      mkTrace('momentum', 'Momentum / FIRE', '#f59e0b', momPath),
      mkTrace('adam', 'Adam（適応モーメント）', '#38bdf8', adamPath),
      mkTrace('bfgs', '準ニュートン法 (BFGS)', '#34d399', bfgsPath),
      mkTrace('sa', '焼きなまし法 (SA)', '#c084fc', saPath),
    ],
  };
}
