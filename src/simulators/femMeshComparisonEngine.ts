export type FEMMeshScenario = 'microwave' | 'cfd' | 'singularity';
export type FEMElementOrder = 1 | 2;
export type FEMMeshDist = 'uniform' | 'graded' | 'skewed';

export interface FEMMeshParams {
  scenario: FEMMeshScenario;
  numElements: number; // 4..48
  order: FEMElementOrder; // 1 = P1 linear, 2 = P2 quadratic
  distribution: FEMMeshDist; // uniform, graded (boundary/singularity refined), skewed (poor quality)
  // Scenario-specific physics
  permittivity?: number; // microwave ε' (1 air, 9 ethanol, 78 water)
  peclet?: number; // CFD Péclet number (10..80)
  supg?: boolean; // CFD SUPG stabilization
  gradingStrength?: number; // 1.5..4.0 clustering factor for graded mesh
}

export interface FEMSamplePoint {
  x: number;
  exact: number;
  fem: number;
}

export interface FEMNodePoint {
  x: number;
  u: number;
}

export interface FEMConvergencePoint {
  numElements: number;
  dof: number;
  p1UniformErr: number;
  p2UniformErr: number;
  gradedErr: number;
}

export interface FEMMeshResult {
  scenario: FEMMeshScenario;
  dof: number;
  numElements: number;
  elementBounds: number[]; // length numElements + 1
  nodes: FEMNodePoint[];
  profile: FEMSamplePoint[]; // dense sampling for smooth plotting
  l2ErrorPct: number;
  peakGradientErrorPct: number;
  minQuality: number; // 0..1 mesh quality proxy
  elementsPerWavelength?: number; // for microwave
  maxCellPeclet?: number; // for CFD
  est3DMemoryMB: number;
  est3DTimeSec: number;
  gciEstimatePct: number;
  diagnosis: string;
  convergenceCurve: FEMConvergencePoint[];
}

// Gaussian elimination with partial pivoting for small dense systems (DOF <= 120)
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-14) continue;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const diag = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / diag;
      if (Math.abs(factor) < 1e-16) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = Math.abs(M[i][i]) > 1e-14 ? sum / M[i][i] : 0;
  }
  return x;
}

function buildElementBounds(
  numElements: number,
  scenario: FEMMeshScenario,
  distribution: FEMMeshDist,
  gradingStrength = 2.6
): number[] {
  const bounds: number[] = [];
  for (let i = 0; i <= numElements; i++) {
    const s = i / numElements;
    if (distribution === 'uniform') {
      bounds.push(s);
    } else if (distribution === 'graded') {
      if (scenario === 'cfd') {
        // Cluster strongly near x = 1 (wall boundary layer)
        bounds.push(1 - Math.pow(1 - s, gradingStrength));
      } else if (scenario === 'singularity') {
        // Cluster strongly near x = 0 (singularity / electrode edge)
        bounds.push(Math.pow(s, gradingStrength));
      } else {
        // Microwave: cluster slightly in high-gradient center & boundaries
        bounds.push(s - 0.06 * Math.sin(2 * Math.PI * s));
      }
    } else {
      // Skewed / poor-quality irregular alternating stretched mesh
      if (i === 0 || i === numElements) {
        bounds.push(s);
      } else {
        const jitter = (i % 2 === 1 ? 0.36 : -0.34) / numElements;
        bounds.push(Math.max(0.001, Math.min(0.999, s + jitter)));
      }
    }
  }
  bounds.sort((a, b) => a - b);
  bounds[0] = 0;
  bounds[bounds.length - 1] = 1;
  return bounds;
}

// 4-point Gauss-Legendre quadrature on [-1, 1]
const GAUSS_XI = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GAUSS_W = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

function shapeFuncs(order: FEMElementOrder, xi: number): { N: number[]; dNdxi: number[] } {
  if (order === 1) {
    return {
      N: [0.5 * (1 - xi), 0.5 * (1 + xi)],
      dNdxi: [-0.5, 0.5],
    };
  }
  // P2 quadratic Lagrange: nodes at xi = -1, 0, +1
  return {
    N: [0.5 * xi * (xi - 1), 1 - xi * xi, 0.5 * xi * (xi + 1)],
    dNdxi: [xi - 0.5, -2 * xi, xi + 0.5],
  };
}

interface SingleSolve {
  dof: number;
  nodes: FEMNodePoint[];
  elementBounds: number[];
  evalFem: (x: number) => number;
  evalFemGrad: (x: number) => number;
  evalExact: (x: number) => number;
  evalExactGrad: (x: number) => number;
  l2ErrorPct: number;
  peakGradientErrorPct: number;
  minQuality: number;
  elementsPerWavelength?: number;
  maxCellPeclet?: number;
}

function runSingleFEM(params: FEMMeshParams): SingleSolve {
  const { scenario, numElements, order, distribution } = params;
  const grading = params.gradingStrength ?? 2.6;
  const bounds = buildElementBounds(numElements, scenario, distribution, grading);
  const dof = order === 1 ? numElements + 1 : 2 * numElements + 1;

  const nodeX: number[] = new Array(dof).fill(0);
  for (let e = 0; e < numElements; e++) {
    const xL = bounds[e];
    const xR = bounds[e + 1];
    if (order === 1) {
      nodeX[e] = xL;
      nodeX[e + 1] = xR;
    } else {
      nodeX[2 * e] = xL;
      nodeX[2 * e + 1] = 0.5 * (xL + xR);
      nodeX[2 * e + 2] = xR;
    }
  }

  const K: number[][] = Array.from({ length: dof }, () => new Array(dof).fill(0));
  const F: number[] = new Array(dof).fill(0);

  // Problem definitions
  // 1) Microwave: -E'' - k^2 E = 0, E(0) = 1, E(1) = cos(k) (standing wave in dielectric slab L = 3.5 cm)
  const epsR = params.permittivity ?? 78;
  // λ0 = 12.24 cm at 2.45 GHz -> λ_m = 12.24 / sqrt(epsR) cm. Domain L = 3.5 cm.
  const lambdaM = 12.24 / Math.sqrt(Math.max(1, epsR));
  const domainL = 3.5;
  const kWave = (2 * Math.PI * domainL) / lambdaM;
  // Slightly avoid exact Dirichlet resonance sin(k)=0
  const kSafe = Math.abs(Math.sin(kWave)) < 0.18 ? kWave + 0.35 : kWave;

  // 2) CFD advection-diffusion boundary layer: -u'' + Pe * u' = 0, u(0) = 0, u(1) = 1
  const Pe = params.peclet ?? 36;
  const useSupg = !!params.supg;

  // 3) Singularity / stress-flux concentration: -u'' = f(x) with u_exact(x) = ((x+δ)^0.5 - δ^0.5) / ((1+δ)^0.5 - δ^0.5)
  const deltaSing = 0.008;
  const singNorm = Math.sqrt(1 + deltaSing) - Math.sqrt(deltaSing);

  let evalExact: (x: number) => number;
  let evalExactGrad: (x: number) => number;
  let uLeft = 0;
  let uRight = 1;

  if (scenario === 'microwave') {
    evalExact = (x: number) => Math.cos(kSafe * x);
    evalExactGrad = (x: number) => -kSafe * Math.sin(kSafe * x);
    uLeft = 1;
    uRight = Math.cos(kSafe);
  } else if (scenario === 'cfd') {
    const denom = Math.exp(Pe) - 1;
    evalExact = (x: number) => (Math.exp(Pe * x) - 1) / denom;
    evalExactGrad = (x: number) => (Pe * Math.exp(Pe * x)) / denom;
    uLeft = 0;
    uRight = 1;
  } else {
    evalExact = (x: number) => (Math.sqrt(x + deltaSing) - Math.sqrt(deltaSing)) / singNorm;
    evalExactGrad = (x: number) => 0.5 / (Math.sqrt(x + deltaSing) * singNorm);
    uLeft = 0;
    uRight = 1;
  }

  // Assemble element matrices
  let maxCellPe = 0;
  let maxAspect = 1;
  const avgH = 1 / numElements;

  for (let e = 0; e < numElements; e++) {
    const xL = bounds[e];
    const xR = bounds[e + 1];
    const h = xR - xL;
    const J = h / 2;
    const localIds = order === 1 ? [e, e + 1] : [2 * e, 2 * e + 1, 2 * e + 2];

    const peCell = (Pe * h) / (2 * order);
    if (peCell > maxCellPe) maxCellPe = peCell;
    const ratio = Math.max(h / avgH, avgH / Math.max(1e-6, h));
    if (ratio > maxAspect) maxAspect = ratio;

    // SUPG artificial viscosity τ_supg for CFD
    let tauSupg = 0;
    if (scenario === 'cfd' && useSupg && peCell > 0.01) {
      const coth = 1 / Math.tanh(peCell);
      tauSupg = (h / (2 * Pe)) * Math.max(0, coth - 1 / peCell);
    }

    for (let gp = 0; gp < GAUSS_XI.length; gp++) {
      const xi = GAUSS_XI[gp];
      const w = GAUSS_W[gp] * J;
      const x = xL + 0.5 * (xi + 1) * h;
      const { N, dNdxi } = shapeFuncs(order, xi);
      const dNdx = dNdxi.map((d) => d / J);

      for (let a = 0; a < localIds.length; a++) {
        const ia = localIds[a];
        if (scenario === 'singularity') {
          // -u'' = 0.25 * (x + delta)^(-3/2) / singNorm
          const rhs = 0.25 * Math.pow(x + deltaSing, -1.5) / singNorm;
          F[ia] += N[a] * rhs * w;
        }
        for (let b = 0; b < localIds.length; b++) {
          const ib = localIds[b];
          if (scenario === 'microwave') {
            // Weak form of -E'' - k^2 E = 0 -> ∫ E' v' - k^2 E v dx = 0
            K[ia][ib] += (dNdx[a] * dNdx[b] - kSafe * kSafe * N[a] * N[b]) * w;
          } else if (scenario === 'cfd') {
            // Weak form of -u'' + Pe u' = 0 -> ∫ u' v' + Pe u' v dx + SUPG
            const testA = N[a] + tauSupg * Pe * dNdx[a];
            K[ia][ib] += (dNdx[a] * dNdx[b] + Pe * testA * dNdx[b]) * w;
          } else {
            // -u'' = f -> ∫ u' v' dx = ∫ f v dx
            K[ia][ib] += dNdx[a] * dNdx[b] * w;
          }
        }
      }
    }
  }

  // Apply Dirichlet BCs strongly at node 0 and node dof-1
  for (let j = 0; j < dof; j++) {
    K[0][j] = 0;
    K[dof - 1][j] = 0;
  }
  K[0][0] = 1;
  F[0] = uLeft;
  K[dof - 1][dof - 1] = 1;
  F[dof - 1] = uRight;

  const uVec = solveLinearSystem(K, F);
  const nodes: FEMNodePoint[] = nodeX.map((x, idx) => ({ x, u: uVec[idx] }));

  // Helper to evaluate FEM solution & gradient at any x ∈ [0, 1]
  const findElem = (x: number) => {
    let lo = 0;
    let hi = numElements - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (x <= bounds[mid + 1]) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  };

  const evalFem = (x: number) => {
    const e = findElem(x);
    const xL = bounds[e];
    const xR = bounds[e + 1];
    const xi = (2 * (x - xL)) / (xR - xL) - 1;
    const { N } = shapeFuncs(order, xi);
    if (order === 1) {
      return N[0] * uVec[e] + N[1] * uVec[e + 1];
    }
    return N[0] * uVec[2 * e] + N[1] * uVec[2 * e + 1] + N[2] * uVec[2 * e + 2];
  };

  const evalFemGrad = (x: number) => {
    const e = findElem(x);
    const xL = bounds[e];
    const xR = bounds[e + 1];
    const J = (xR - xL) / 2;
    const xi = (2 * (x - xL)) / (xR - xL) - 1;
    const { dNdxi } = shapeFuncs(order, xi);
    if (order === 1) {
      return (dNdxi[0] * uVec[e] + dNdxi[1] * uVec[e + 1]) / J;
    }
    return (dNdxi[0] * uVec[2 * e] + dNdxi[1] * uVec[2 * e + 1] + dNdxi[2] * uVec[2 * e + 2]) / J;
  };

  // Compute relative L2 error and peak gradient (flux / shear / field) error
  const nEval = 240;
  let errSq = 0;
  let refSq = 0;
  for (let i = 0; i <= nEval; i++) {
    const x = i / nEval;
    const ex = evalExact(x);
    const fm = evalFem(x);
    const wt = i === 0 || i === nEval ? 0.5 : 1;
    errSq += wt * (fm - ex) * (fm - ex);
    refSq += wt * ex * ex;
  }
  const l2ErrorPct = Math.min(250, (Math.sqrt(errSq / Math.max(1e-12, refSq))) * 100);

  // Peak gradient / engineering target quantity error
  let peakGradErrPct = 0;
  if (scenario === 'cfd') {
    const gEx = evalExactGrad(0.999);
    const gFm = evalFemGrad(0.999);
    peakGradErrPct = Math.min(250, (Math.abs(gFm - gEx) / Math.max(1e-9, Math.abs(gEx))) * 100);
  } else if (scenario === 'singularity') {
    const gEx = evalExactGrad(0.001);
    const gFm = evalFemGrad(0.001);
    peakGradErrPct = Math.min(250, (Math.abs(gFm - gEx) / Math.max(1e-9, Math.abs(gEx))) * 100);
  } else {
    // Microwave total absorbed power proxy ∫ |E|^2 dx
    let pEx = 0;
    let pFm = 0;
    for (let i = 0; i <= nEval; i++) {
      const x = i / nEval;
      pEx += evalExact(x) ** 2;
      pFm += evalFem(x) ** 2;
    }
    peakGradErrPct = Math.min(250, (Math.abs(pFm - pEx) / Math.max(1e-9, pEx)) * 100);
  }

  // Quality metric (1 = ideal uniform / smooth grading, < 0.35 = skewed)
  let minQuality = 0.96;
  if (distribution === 'skewed') {
    minQuality = Math.max(0.12, 1 / (maxAspect * 1.9));
  } else if (distribution === 'graded') {
    minQuality = Math.max(0.62, 0.92 - 0.04 * (grading - 1.5));
  }

  const elementsPerWavelength =
    scenario === 'microwave' ? (lambdaM / (domainL / numElements)) * order : undefined;

  return {
    dof,
    nodes,
    elementBounds: bounds,
    evalFem,
    evalFemGrad,
    evalExact,
    evalExactGrad,
    l2ErrorPct,
    peakGradientErrorPct: peakGradErrPct,
    minQuality,
    elementsPerWavelength,
    maxCellPeclet: scenario === 'cfd' ? maxCellPe : undefined,
  };
}

export function runFEMMeshComparison(params: FEMMeshParams): FEMMeshResult {
  const main = runSingleFEM(params);

  // Dense profile for smooth visualization
  const profile: FEMSamplePoint[] = [];
  const nPlot = 180;
  for (let i = 0; i <= nPlot; i++) {
    const x = i / nPlot;
    profile.push({
      x,
      exact: main.evalExact(x),
      fem: main.evalFem(x),
    });
  }

  // Real convergence curve across N = 6, 10, 16, 24, 36
  const sampleNs = [6, 10, 16, 24, 36];
  const convergenceCurve: FEMConvergencePoint[] = sampleNs.map((n) => {
    const p1u = runSingleFEM({ ...params, numElements: n, order: 1, distribution: 'uniform' });
    const p2u = runSingleFEM({ ...params, numElements: n, order: 2, distribution: 'uniform' });
    const gr = runSingleFEM({ ...params, numElements: n, order: params.order, distribution: 'graded' });
    return {
      numElements: n,
      dof: n * params.order + 1,
      p1UniformErr: p1u.l2ErrorPct,
      p2UniformErr: p2u.l2ErrorPct,
      gradedErr: gr.l2ErrorPct,
    };
  });

  // GCI estimate comparing N vs 2N (using theoretical p = order + 1 or effective)
  const finer = runSingleFEM({
    ...params,
    numElements: Math.min(60, params.numElements * 2),
  });
  const r = Math.min(60, params.numElements * 2) / params.numElements;
  const pOrder = params.order === 2 ? 3 : 2;
  const gciEstimatePct = Math.min(
    100,
    (1.25 * Math.abs(main.l2ErrorPct - finer.l2ErrorPct)) / Math.max(0.2, Math.pow(r, pOrder) - 1) +
      finer.l2ErrorPct * 0.25
  );

  // 3D equivalent scaling estimates (DOF_3D ~ N^3 * order^3, Direct LU RAM ~ DOF^1.35)
  const dof3D = Math.pow(params.numElements * params.order, 3);
  const est3DMemoryMB = Math.round(Math.max(12, 0.0022 * Math.pow(dof3D, 1.15)));
  const est3DTimeSec = Number(Math.max(0.2, 0.00004 * Math.pow(dof3D, 1.32)).toFixed(1));

  // Diagnostic message
  let diagnosis = '';
  if (params.scenario === 'microwave') {
    const epw = main.elementsPerWavelength ?? 0;
    if (epw < 6) {
      diagnosis = `波長あたり節点解像度が ${epw.toFixed(1)}（推奨 ≥ 8）と不足しているため、数値分散による位相ズレと発熱誤差（${main.peakGradientErrorPct.toFixed(1)}%）が発生しています。要素数を増やすか 2 次要素（P2）へ切り替えてください。`;
    } else if (main.l2ErrorPct < 1.5) {
      diagnosis = `波長解像度 ${epw.toFixed(1)}（λ_m/${epw.toFixed(0)}）を満たしており、定在波・発熱量とも解析解と ${main.l2ErrorPct.toFixed(2)}% 誤差で高精度一致しています。`;
    } else {
      diagnosis = `概ね波形を捉えていますが、${params.distribution === 'skewed' ? '要素品質（歪み）低下により誤差が増大しています。' : 'P2 要素への高次化またはメッシュ細分化でさらに 1 桁高精度化できます。'}`;
    }
  } else if (params.scenario === 'cfd') {
    const peH = main.maxCellPeclet ?? 0;
    if (peH > 1 && !params.supg && params.distribution === 'uniform') {
      diagnosis = `セルペクレ数 Pe_h = ${peH.toFixed(2)} > 1 のため、標準 Galerkin 一様メッシュでは非物理的な鋸歯状数値振動（Wiggles）と壁面せん断誤差（${main.peakGradientErrorPct.toFixed(1)}%）が発生しています！境界層メッシュへ切替または SUPG を有効化してください。`;
    } else if (params.distribution === 'graded') {
      diagnosis = `同じ要素数（N=${params.numElements}）でも壁面境界層へ要素を集中配置することで、数値振動を完全に消し壁面勾配誤差を ${main.peakGradientErrorPct.toFixed(2)}% まで劇的に削減できました。`;
    } else {
      diagnosis = `SUPG 安定化または十分な細分化により振動が抑制されています（L₂ 誤差 ${main.l2ErrorPct.toFixed(2)}%）。`;
    }
  } else {
    if (params.distribution === 'graded' && main.peakGradientErrorPct < 5) {
      diagnosis = `特異点（x = 0 付近）へ局所細分化を集中したため、少ない自由度（DOF=${main.dof}）でピーク応力・流束誤差を ${main.peakGradientErrorPct.toFixed(2)}% まで高精度化できました（Dickinson 2014 の r_e/100 戦略と同原理）。`;
    } else if (main.peakGradientErrorPct > 15) {
      diagnosis = `全体 L₂ 誤差は ${main.l2ErrorPct.toFixed(2)}% と小さく見えても、特異点ピーク勾配（応力集中・電極端流束）の誤差は ${main.peakGradientErrorPct.toFixed(1)}% も過小評価されています！局所細分化メッシュへの切替効果を確かめてください。`;
    } else {
      diagnosis = `高次要素または細分化により特異点近傍の勾配も良好に追従しています（ピーク勾配誤差 ${main.peakGradientErrorPct.toFixed(2)}%）。`;
    }
  }

  return {
    scenario: params.scenario,
    dof: main.dof,
    numElements: params.numElements,
    elementBounds: main.elementBounds,
    nodes: main.nodes,
    profile,
    l2ErrorPct: main.l2ErrorPct,
    peakGradientErrorPct: main.peakGradientErrorPct,
    minQuality: main.minQuality,
    elementsPerWavelength: main.elementsPerWavelength,
    maxCellPeclet: main.maxCellPeclet,
    est3DMemoryMB,
    est3DTimeSec,
    gciEstimatePct,
    diagnosis,
    convergenceCurve,
  };
}
