export type ClfDatasetType = 'moons' | 'circles' | 'linear';
export type ClfModelType = 'linear' | 'knn' | 'gp' | 'tree' | 'rf' | 'gbdt' | 'svm' | 'mlp';

export interface ClfPoint {
  x1: number; // [-1.5, 1.5]
  x2: number; // [-1.5, 1.5]
  y: 0 | 1;
}

export interface ClfModelParams {
  model: ClfModelType;
  // k-NN (Cover & Hart, 1967)
  knnK?: number;
  // Gaussian Process (Rasmussen & Williams, 2006)
  gpLengthScale?: number;
  gpNoise?: number;
  // Tree / Ensemble
  maxDepth: number;
  numTrees: number;
  learningRate: number;
  minSamplesLeaf?: number;
  // SVM
  svmC: number;
  svmGamma: number;
  // MLP
  hiddenUnits: number;
  epochs: number;
  mlpL2?: number;
}

export interface ClfRunResult {
  gridN: number;
  probGrid: Float32Array; // P(y=1) on [-1.5, 1.5]^2
  rawScoreGrid?: Float32Array; // SVM decision function f(x) for margin lines ±1
  trainAcc: number;
  testAcc: number;
  supportVectorIndices: number[];
  modelSummary: string;
  predictFn: (x1: number, x2: number) => number;
  rawScoreFn?: (x1: number, x2: number) => number;
  gpStdFn?: (x1: number, x2: number) => number;
  treeRuleFn?: (x1: number, x2: number) => string;
}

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

export function generateClfDataset(
  type: ClfDatasetType,
  noise = 0.16,
  seed = 101
): { train: ClfPoint[]; test: ClfPoint[] } {
  const rng = mulberry32(seed);
  const all: ClfPoint[] = [];
  const total = 96;

  for (let i = 0; i < total; i++) {
    const label: 0 | 1 = i % 2 === 0 ? 0 : 1;
    let x1 = 0;
    let x2 = 0;

    if (type === 'circles') {
      const angle = rng() * Math.PI * 2;
      const r = label === 1 ? 0.42 + randn(rng) * noise * 0.65 : 1.05 + randn(rng) * noise * 0.75;
      x1 = r * Math.cos(angle);
      x2 = r * Math.sin(angle);
    } else if (type === 'moons') {
      const t = rng() * Math.PI;
      if (label === 0) {
        x1 = Math.cos(t) - 0.35 + randn(rng) * noise;
        x2 = Math.sin(t) - 0.25 + randn(rng) * noise;
      } else {
        x1 = 1 - Math.cos(t) - 0.65 + randn(rng) * noise;
        x2 = 0.45 - Math.sin(t) - 0.2 + randn(rng) * noise;
      }
    } else {
      // Linear with slight overlap
      const base = label === 1 ? 0.55 : -0.55;
      x1 = base + randn(rng) * (0.42 + noise);
      x2 = base * 0.8 + randn(rng) * (0.45 + noise);
    }

    all.push({
      x1: Math.max(-1.42, Math.min(1.42, x1)),
      x2: Math.max(-1.42, Math.min(1.42, x2)),
      y: label,
    });
  }

  // Deterministic split: 68 train, 28 test
  return {
    train: all.slice(0, 68),
    test: all.slice(68),
  };
}

// ---------- 1. Logistic Regression (Linear) ----------
function trainLogistic(train: ClfPoint[]) {
  let w1 = 0;
  let w2 = 0;
  let b = 0;
  const lr = 0.25;
  const reg = 0.01;
  const n = train.length || 1;

  for (let ep = 0; ep < 250; ep++) {
    let g1 = 0;
    let g2 = 0;
    let gb = 0;
    for (const p of train) {
      const z = w1 * p.x1 + w2 * p.x2 + b;
      const pred = 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
      const err = pred - p.y;
      g1 += err * p.x1;
      g2 += err * p.x2;
      gb += err;
    }
    w1 -= lr * (g1 / n + reg * w1);
    w2 -= lr * (g2 / n + reg * w2);
    b -= lr * (gb / n);
  }

  return (x1: number, x2: number) => {
    const z = w1 * x1 + w2 * x2 + b;
    return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
  };
}

// ---------- 2. Decision Tree (Classification & Regression for GBDT) ----------
interface TreeNode {
  leaf: boolean;
  value: number;
  feature?: 0 | 1;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
}

function buildClfTree(
  pts: ClfPoint[],
  depth: number,
  maxDepth: number,
  rng?: () => number,
  randomFeatureSplit = false,
  minLeaf = 3
): TreeNode {
  const n = pts.length;
  if (n === 0) return { leaf: true, value: 0.5 };
  let sumY = 0;
  for (const p of pts) sumY += p.y;
  const prob = sumY / n;
  if (depth >= maxDepth || n <= minLeaf || prob === 0 || prob === 1) {
    return { leaf: true, value: prob };
  }

  const giniOf = (c1: number, total: number) => {
    if (total === 0) return 0;
    const p1 = c1 / total;
    return 1 - p1 * p1 - (1 - p1) * (1 - p1);
  };

  let bestGain = 1e-6;
  let bestFeat: 0 | 1 = 0;
  let bestThresh = 0;
  let bestLeft: ClfPoint[] = [];
  let bestRight: ClfPoint[] = [];
  const parentGini = giniOf(sumY, n);

  const feats: (0 | 1)[] =
    randomFeatureSplit && rng && rng() < 0.45
      ? [rng() < 0.5 ? 0 : 1]
      : [0, 1];

  for (const feat of feats) {
    const sorted = [...pts].sort((a, b) => (feat === 0 ? a.x1 - b.x1 : a.x2 - b.x2));
    let leftPos = 0;
    for (let i = 0; i < n - 1; i++) {
      leftPos += sorted[i].y;
      const vCur = feat === 0 ? sorted[i].x1 : sorted[i].x2;
      const vNext = feat === 0 ? sorted[i + 1].x1 : sorted[i + 1].x2;
      if (Math.abs(vNext - vCur) < 1e-6) continue;

      const leftN = i + 1;
      const rightN = n - leftN;
      const rightPos = sumY - leftPos;
      const g = (leftN / n) * giniOf(leftPos, leftN) + (rightN / n) * giniOf(rightPos, rightN);
      const gain = parentGini - g;
      if (gain > bestGain) {
        bestGain = gain;
        bestFeat = feat;
        bestThresh = 0.5 * (vCur + vNext);
        bestLeft = sorted.slice(0, leftN);
        bestRight = sorted.slice(leftN);
      }
    }
  }

  if (bestLeft.length === 0 || bestRight.length === 0) {
    return { leaf: true, value: prob };
  }

  return {
    leaf: false,
    value: prob,
    feature: bestFeat,
    threshold: bestThresh,
    left: buildClfTree(bestLeft, depth + 1, maxDepth, rng, randomFeatureSplit, minLeaf),
    right: buildClfTree(bestRight, depth + 1, maxDepth, rng, randomFeatureSplit, minLeaf),
  };
}

function predictTree(node: TreeNode, x1: number, x2: number): number {
  if (node.leaf || node.threshold === undefined) return node.value;
  const v = node.feature === 0 ? x1 : x2;
  return v <= node.threshold
    ? predictTree(node.left!, x1, x2)
    : predictTree(node.right!, x1, x2);
}

function explainTreePath(node: TreeNode, x1: number, x2: number): string {
  const steps: string[] = [];
  let cur: TreeNode = node;
  while (!cur.leaf && cur.threshold !== undefined && steps.length < 4) {
    const featName = cur.feature === 0 ? 'x₁' : 'x₂';
    const v = cur.feature === 0 ? x1 : x2;
    if (v <= cur.threshold) {
      steps.push(`${featName} ≤ ${cur.threshold.toFixed(2)}`);
      cur = cur.left!;
    } else {
      steps.push(`${featName} > ${cur.threshold.toFixed(2)}`);
      cur = cur.right!;
    }
  }
  return steps.length > 0
    ? `分岐ルール：${steps.join(' → ')}（葉の活性率 ${(cur.value * 100).toFixed(0)}%）`
    : `単一葉ノード（活性率 ${(cur.value * 100).toFixed(0)}%）`;
}

// ---------- 3. Random Forest (Bagging Ensemble) ----------
function trainRandomForest(train: ClfPoint[], numTrees: number, maxDepth: number, minLeaf = 3) {
  const rng = mulberry32(777);
  const trees: TreeNode[] = [];
  const n = train.length;
  for (let t = 0; t < numTrees; t++) {
    const bag: ClfPoint[] = [];
    for (let i = 0; i < n; i++) {
      bag.push(train[Math.floor(rng() * n)]);
    }
    trees.push(buildClfTree(bag, 0, maxDepth, rng, true, minLeaf));
  }
  return (x1: number, x2: number) => {
    let s = 0;
    for (const tr of trees) s += predictTree(tr, x1, x2);
    return s / trees.length;
  };
}

// ---------- 4. Gradient Boosted Decision Trees (GBDT — Boosting Ensemble) ----------
interface RegPt {
  x1: number;
  x2: number;
  target: number;
}

function buildRegTree(pts: RegPt[], depth: number, maxDepth: number): TreeNode {
  const n = pts.length;
  if (n === 0) return { leaf: true, value: 0 };
  let sum = 0;
  for (const p of pts) sum += p.target;
  const mean = sum / n;
  if (depth >= maxDepth || n <= 3) return { leaf: true, value: mean };

  let bestScore = Infinity;
  let bestFeat: 0 | 1 = 0;
  let bestThresh = 0;
  let bestLeft: RegPt[] = [];
  let bestRight: RegPt[] = [];

  for (const feat of [0, 1] as (0 | 1)[]) {
    const sorted = [...pts].sort((a, b) => (feat === 0 ? a.x1 - b.x1 : a.x2 - b.x2));
    let leftSum = 0;
    let leftSq = 0;
    let totalSq = 0;
    for (const p of sorted) totalSq += p.target * p.target;

    for (let i = 0; i < n - 1; i++) {
      const y = sorted[i].target;
      leftSum += y;
      leftSq += y * y;
      const vCur = feat === 0 ? sorted[i].x1 : sorted[i].x2;
      const vNext = feat === 0 ? sorted[i + 1].x1 : sorted[i + 1].x2;
      if (Math.abs(vNext - vCur) < 1e-6) continue;

      const leftN = i + 1;
      const rightN = n - leftN;
      const rightSum = sum - leftSum;
      const rightSq = totalSq - leftSq;
      const sse =
        (leftSq - (leftSum * leftSum) / leftN) +
        (rightSq - (rightSum * rightSum) / rightN);
      if (sse < bestScore) {
        bestScore = sse;
        bestFeat = feat;
        bestThresh = 0.5 * (vCur + vNext);
        bestLeft = sorted.slice(0, leftN);
        bestRight = sorted.slice(leftN);
      }
    }
  }

  if (bestLeft.length === 0 || bestRight.length === 0) return { leaf: true, value: mean };

  return {
    leaf: false,
    value: mean,
    feature: bestFeat,
    threshold: bestThresh,
    left: buildRegTree(bestLeft, depth + 1, maxDepth),
    right: buildRegTree(bestRight, depth + 1, maxDepth),
  };
}

function trainGBDT(train: ClfPoint[], numRounds: number, maxDepth: number, lr: number) {
  const n = train.length;
  const fVals = new Float64Array(n); // log-odds F(x)
  const trees: TreeNode[] = [];
  const treeDepth = Math.min(maxDepth, 4);

  for (let m = 0; m < numRounds; m++) {
    // Negative gradient of binary cross-entropy: r_i = y_i - sigmoid(F_i)
    const regPts: RegPt[] = train.map((p, i) => {
      const prob = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, fVals[i]))));
      return { x1: p.x1, x2: p.x2, target: p.y - prob };
    });
    const tree = buildRegTree(regPts, 0, treeDepth);
    trees.push(tree);
    for (let i = 0; i < n; i++) {
      fVals[i] += lr * 2.2 * predictTree(tree, train[i].x1, train[i].x2);
    }
  }

  return (x1: number, x2: number) => {
    let f = 0;
    for (const tr of trees) f += lr * 2.2 * predictTree(tr, x1, x2);
    return 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, f))));
  };
}

// ---------- 5. Support Vector Machine (RBF Kernel SVM via Simplified SMO) ----------
function trainRbfSVM(train: ClfPoint[], C: number, gamma: number) {
  const n = train.length;
  const y = train.map((p) => (p.y === 1 ? 1 : -1));
  const K: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const d1 = train[i].x1 - train[j].x1;
      const d2 = train[i].x2 - train[j].x2;
      return Math.exp(-gamma * (d1 * d1 + d2 * d2));
    })
  );

  const alpha = new Float64Array(n);
  let b = 0;
  const tol = 1e-3;
  const rng = mulberry32(314);

  const evalF = (idx: number) => {
    let s = b;
    for (let j = 0; j < n; j++) {
      if (alpha[j] > 0) s += alpha[j] * y[j] * K[j][idx];
    }
    return s;
  };

  let passes = 0;
  const maxPasses = 18;
  let totalIters = 0;

  while (passes < maxPasses && totalIters < 260) {
    totalIters++;
    let changed = 0;
    for (let i = 0; i < n; i++) {
      const Ei = evalF(i) - y[i];
      if ((y[i] * Ei < -tol && alpha[i] < C) || (y[i] * Ei > tol && alpha[i] > 0)) {
        let j = Math.floor(rng() * (n - 1));
        if (j >= i) j++;
        const Ej = evalF(j) - y[j];

        const aiOld = alpha[i];
        const ajOld = alpha[j];
        let L = 0;
        let H = C;
        if (y[i] !== y[j]) {
          L = Math.max(0, ajOld - aiOld);
          H = Math.min(C, C + ajOld - aiOld);
        } else {
          L = Math.max(0, aiOld + ajOld - C);
          H = Math.min(C, aiOld + ajOld);
        }
        if (Math.abs(H - L) < 1e-6) continue;

        const eta = 2 * K[i][j] - K[i][i] - K[j][j];
        if (eta >= 0) continue;

        let ajNew = ajOld - (y[j] * (Ei - Ej)) / eta;
        ajNew = Math.max(L, Math.min(H, ajNew));
        if (Math.abs(ajNew - ajOld) < 1e-4) continue;

        const aiNew = aiOld + y[i] * y[j] * (ajOld - ajNew);
        const b1 =
          b - Ei - y[i] * (aiNew - aiOld) * K[i][i] - y[j] * (ajNew - ajOld) * K[i][j];
        const b2 =
          b - Ej - y[i] * (aiNew - aiOld) * K[i][j] - y[j] * (ajNew - ajOld) * K[j][j];

        if (aiNew > 0 && aiNew < C) b = b1;
        else if (ajNew > 0 && ajNew < C) b = b2;
        else b = 0.5 * (b1 + b2);

        alpha[i] = aiNew;
        alpha[j] = ajNew;
        changed++;
      }
    }
    passes = changed === 0 ? passes + 1 : 0;
  }

  const svIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    if (alpha[i] > 1e-3) svIndices.push(i);
  }

  const rawScore = (x1: number, x2: number) => {
    let s = b;
    for (const i of svIndices) {
      const d1 = x1 - train[i].x1;
      const d2 = x2 - train[i].x2;
      s += alpha[i] * y[i] * Math.exp(-gamma * (d1 * d1 + d2 * d2));
    }
    return s;
  };

  return {
    predictProb: (x1: number, x2: number) => {
      const f = rawScore(x1, x2);
      return 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, f * 2.2))));
    },
    rawScore,
    svIndices,
  };
}

// ---------- 6. Neural Network (2-Layer MLP with Backpropagation) ----------
function trainMLP(train: ClfPoint[], hiddenUnits: number, epochs: number, reg = 0.0015) {
  const rng = mulberry32(2026);
  const H = Math.max(2, Math.min(18, hiddenUnits));
  const scale = Math.sqrt(2 / (2 + H));

  // Weights: input(2) -> hidden(H) -> output(1)
  const W1 = Array.from({ length: H }, () => [randn(rng) * scale, randn(rng) * scale]);
  const b1 = new Float64Array(H);
  const W2 = Float64Array.from({ length: H }, () => randn(rng) * Math.sqrt(1 / H));
  let b2 = 0;

  // Momentum buffers
  const vW1 = Array.from({ length: H }, () => [0, 0]);
  const vb1 = new Float64Array(H);
  const vW2 = new Float64Array(H);
  let vb2 = 0;

  const lr = 0.16;
  const mom = 0.85;
  const n = train.length || 1;
  const hiddenAct = new Float64Array(H);

  for (let ep = 0; ep < epochs; ep++) {
    const gW1 = Array.from({ length: H }, () => [0, 0]);
    const gb1 = new Float64Array(H);
    const gW2 = new Float64Array(H);
    let gb2 = 0;

    for (const p of train) {
      // Forward
      let zOut = b2;
      for (let h = 0; h < H; h++) {
        const zh = W1[h][0] * p.x1 + W1[h][1] * p.x2 + b1[h];
        const ah = Math.tanh(zh);
        hiddenAct[h] = ah;
        zOut += W2[h] * ah;
      }
      const prob = 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, zOut))));
      const dOut = prob - p.y; // dL/dzOut

      // Backward
      gb2 += dOut;
      for (let h = 0; h < H; h++) {
        gW2[h] += dOut * hiddenAct[h];
        const dHidden = dOut * W2[h] * (1 - hiddenAct[h] * hiddenAct[h]);
        gb1[h] += dHidden;
        gW1[h][0] += dHidden * p.x1;
        gW1[h][1] += dHidden * p.x2;
      }
    }

    // Momentum update
    vb2 = mom * vb2 - lr * (gb2 / n);
    b2 += vb2;
    for (let h = 0; h < H; h++) {
      vW2[h] = mom * vW2[h] - lr * (gW2[h] / n + reg * W2[h]);
      W2[h] += vW2[h];
      vb1[h] = mom * vb1[h] - lr * (gb1[h] / n);
      b1[h] += vb1[h];
      vW1[h][0] = mom * vW1[h][0] - lr * (gW1[h][0] / n + reg * W1[h][0]);
      vW1[h][1] = mom * vW1[h][1] - lr * (gW1[h][1] / n + reg * W1[h][1]);
      W1[h][0] += vW1[h][0];
      W1[h][1] += vW1[h][1];
    }
  }

  return (x1: number, x2: number) => {
    let zOut = b2;
    for (let h = 0; h < H; h++) {
      zOut += W2[h] * Math.tanh(W1[h][0] * x1 + W1[h][1] * x2 + b1[h]);
    }
    return 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, zOut))));
  };
}

// ---------- 7. k-Nearest Neighbors (Cover & Hart, 1967) ----------
function trainKNN(train: ClfPoint[], k: number) {
  const kEff = Math.max(1, Math.min(train.length, Math.round(k)));
  return (x1: number, x2: number) => {
    const dists = train.map((p) => {
      const dx = p.x1 - x1;
      const dy = p.x2 - x2;
      return { d2: dx * dx + dy * dy, y: p.y };
    });
    dists.sort((a, b) => a.d2 - b.d2);
    let sum = 0;
    for (let i = 0; i < kEff; i++) sum += dists[i].y;
    return sum / kEff;
  };
}

// ---------- 8. Gaussian Process Classifier (RBF Kernel + Posterior Variance, Rasmussen & Williams 2006) ----------
function solveSymmetricLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let pRow = c;
    let best = Math.abs(M[c][c]);
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(M[r][c]) > best) {
        best = Math.abs(M[r][c]);
        pRow = r;
      }
    }
    if (pRow !== c) {
      const t = M[c];
      M[c] = M[pRow];
      M[pRow] = t;
    }
    const diag = M[c][c];
    if (Math.abs(diag) < 1e-12) continue;
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / diag;
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = Math.abs(M[i][i]) > 1e-12 ? s / M[i][i] : 0;
  }
  return x;
}

function trainGaussianProcessClf(train: ClfPoint[], lengthScale: number, noiseVar: number) {
  const n = train.length;
  const ell2 = Math.max(0.02, lengthScale * lengthScale);
  const K: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const ySigned = train.map((p) => (p.y === 1 ? 1 : -1));

  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      const dx = train[i].x1 - train[j].x1;
      const dy = train[i].x2 - train[j].x2;
      const v = Math.exp(-(dx * dx + dy * dy) / (2 * ell2));
      K[i][j] = v;
      K[j][i] = v;
    }
    K[i][i] += Math.max(0.01, noiseVar);
  }

  const alpha = solveSymmetricLinear(K, ySigned);

  const predictProb = (x1: number, x2: number) => {
    let mu = 0;
    for (let i = 0; i < n; i++) {
      const dx = x1 - train[i].x1;
      const dy = x2 - train[i].x2;
      const kStar = Math.exp(-(dx * dx + dy * dy) / (2 * ell2));
      mu += kStar * alpha[i];
    }
    return 1 / (1 + Math.exp(-3.4 * mu));
  };

  const predictStd = (x1: number, x2: number) => {
    const kVec = new Array<number>(n);
    for (let i = 0; i < n; i++) {
      const dx = x1 - train[i].x1;
      const dy = x2 - train[i].x2;
      kVec[i] = Math.exp(-(dx * dx + dy * dy) / (2 * ell2));
    }
    const v = solveSymmetricLinear(K, kVec);
    let quad = 0;
    for (let i = 0; i < n; i++) quad += kVec[i] * v[i];
    return Math.sqrt(Math.max(0.001, 1.0 + Math.max(0.01, noiseVar) - quad));
  };

  return { predictProb, predictStd };
}

// ---------- Unified Runner ----------
export function runClassifierBattle(
  train: ClfPoint[],
  test: ClfPoint[],
  params: ClfModelParams,
  gridN = 44
): ClfRunResult {
  let predictProb: (x1: number, x2: number) => number;
  let rawScoreFn: ((x1: number, x2: number) => number) | undefined;
  let gpStdFn: ((x1: number, x2: number) => number) | undefined;
  let treeRuleFn: ((x1: number, x2: number) => string) | undefined;
  let supportVectorIndices: number[] = [];
  let modelSummary = '';

  if (params.model === 'linear') {
    predictProb = trainLogistic(train);
    modelSummary = '直線のみで分離するため高速・解釈性抜群ですが、同心円や三日月型の非線形境界は表現できません。';
  } else if (params.model === 'knn') {
    const kVal = params.knnK ?? 5;
    predictProb = trainKNN(train, kVal);
    modelSummary = `k 近傍法（Cover & Hart, 1967）：未知点の周囲 k = ${kVal} 点の多数決で分類。k = 1 はノイズに過学習し、k を増やすほど滑らかな境界になります。`;
  } else if (params.model === 'gp') {
    const ell = params.gpLengthScale ?? 0.55;
    const nv = params.gpNoise ?? 0.12;
    const gp = trainGaussianProcessClf(train, ell, nv);
    predictProb = gp.predictProb;
    gpStdFn = gp.predictStd;
    modelSummary = `ガウス過程（Rasmussen & Williams, 2006）：RBF カーネル相関長 ℓ = ${ell.toFixed(2)} で滑らかな関数事後分布を構成。データのない外挿領域では予測確率が自動的に 0.5（高不確実性）へ戻るのが最大の特徴です。`;
  } else if (params.model === 'tree') {
    const tree = buildClfTree(train, 0, params.maxDepth, undefined, false, params.minSamplesLeaf ?? 3);
    predictProb = (x1, x2) => predictTree(tree, x1, x2);
    treeRuleFn = (x1, x2) => explainTreePath(tree, x1, x2);
    modelSummary = `座標軸に平行な階段状境界を作ります（最大深さ ${params.maxDepth}）。深すぎるとノイズに過学習しやすくなります。`;
  } else if (params.model === 'rf') {
    predictProb = trainRandomForest(train, params.numTrees, params.maxDepth, params.minSamplesLeaf ?? 3);
    modelSummary = `${params.numTrees} 本の決定木をブートストラップ標本で並列学習し平均化（バギング）。単一決定木のバリアンスを大幅に低減します。`;
  } else if (params.model === 'gbdt') {
    predictProb = trainGBDT(train, params.numTrees, params.maxDepth, params.learningRate);
    modelSummary = `${params.numTrees} ラウンドにわたり前段の予測残差（負の勾配）を逐次修正（ブースティング）。表形式データで極めて高い精度を発揮します。`;
  } else if (params.model === 'svm') {
    const res = trainRbfSVM(train, params.svmC, params.svmGamma);
    predictProb = res.predictProb;
    rawScoreFn = res.rawScore;
    supportVectorIndices = res.svIndices;
    modelSummary = `RBFカーネルによる高次元写像とマージン最大化。全 ${train.length} 点のうち ${res.svIndices.length} 個の「サポートベクター（白枠の点）」だけで滑らかな境界を支えています。`;
  } else {
    predictProb = trainMLP(train, params.hiddenUnits, params.epochs, params.mlpL2 ?? 0.0015);
    modelSummary = `隠れ層 ${params.hiddenUnits} ニューロン（tanh活性化）を誤差逆伝播法で ${params.epochs} エポック学習。非線形な曲線境界を柔軟に合成します。`;
  }

  const probGrid = new Float32Array(gridN * gridN);
  const rawScoreGrid = rawScoreFn ? new Float32Array(gridN * gridN) : undefined;

  for (let iy = 0; iy < gridN; iy++) {
    const x2 = 1.5 - (iy / (gridN - 1)) * 3.0; // top = +1.5, bottom = -1.5
    for (let ix = 0; ix < gridN; ix++) {
      const x1 = -1.5 + (ix / (gridN - 1)) * 3.0;
      const idx = iy * gridN + ix;
      probGrid[idx] = predictProb(x1, x2);
      if (rawScoreGrid && rawScoreFn) {
        rawScoreGrid[idx] = rawScoreFn(x1, x2);
      }
    }
  }

  const evalAcc = (pts: ClfPoint[]) => {
    if (pts.length === 0) return 0;
    let ok = 0;
    for (const p of pts) {
      const pred = predictProb(p.x1, p.x2) >= 0.5 ? 1 : 0;
      if (pred === p.y) ok++;
    }
    return (ok / pts.length) * 100;
  };

  return {
    gridN,
    probGrid,
    rawScoreGrid,
    trainAcc: evalAcc(train),
    testAcc: evalAcc(test),
    supportVectorIndices,
    modelSummary,
    predictFn: predictProb,
    rawScoreFn,
    gpStdFn,
    treeRuleFn,
  };
}
