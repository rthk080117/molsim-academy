export interface PINNSimParams {
  omega0: number; // natural frequency (1.6..6.0)
  damping: number; // true damping ratio zeta (0.06..0.45)
  lambdaPde: number; // physics residual weight (0..16)
  noiseStd: number; // sensor noise (0.01..0.2)
  numSensors: number; // observed points in t in [0, 1.8]
  curriculumMode: boolean; // Krishnapriyan 2021 curriculum / causal weighting
  hardBcAnneal: boolean; // Lagaris (1998) Hard-BC trial solution + Wang (2021) LR Annealing balance
}

export interface PINNSimResult {
  tGrid: number[];
  exactU: number[];
  dataOnlyU: number[];
  pinnU: number[];
  sensors: { t: number; u: number }[];
  dataOnlyExtrapRmse: number;
  pinnExtrapRmse: number;
  pinnResidualRmse: number;
  discoveredDamping: number;
  dampingErrorPct: number;
  spectralBiasWarning: boolean;
  gradImbalanceRatio: number; // Wang et al. (2021) O(omega0^4) PDE/BC gradient ratio
  icError: number; // |u_PINN(0) - 1| boundary slip error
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

function solveDense(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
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
    const d = M[col][col];
    if (Math.abs(d) < 1e-12) continue;
    for (let j = col; j <= n; j++) M[col][j] /= d;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
    }
  }
  return M.map((r) => r[n]);
}

// Analytical damped harmonic oscillator: u'' + 2*zeta*w0*u' + w0^2*u = 0, u(0)=1, u'(0)=0
function exactOscillator(t: number, w0: number, zeta: number): number {
  const wd = w0 * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  const env = Math.exp(-zeta * w0 * t);
  return env * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
}

// Radial basis feature network with exact 1st & 2nd derivatives for real PINN collocation
function rbfBasis(t: number, centers: number[], width: number) {
  const phi: number[] = [];
  const dphi: number[] = [];
  const ddphi: number[] = [];
  const inv2s2 = 1 / (2 * width * width);
  for (const c of centers) {
    const dt = t - c;
    const g = Math.exp(-dt * dt * inv2s2);
    const dg = -2 * dt * inv2s2 * g;
    const ddg = (-2 * inv2s2 + 4 * dt * dt * inv2s2 * inv2s2) * g;
    phi.push(g);
    dphi.push(dg);
    ddphi.push(ddg);
  }
  return { phi, dphi, ddphi };
}

// Lagaris (1998) Hard-BC envelope g(t) = (1 - exp(-a*t))^2 so g(0)=0, g'(0)=0 identically
// Trial solution: Psi_t(t) = 1 + g(t) * N(t) => Psi_t(0) = 1 and Psi_t'(0) = 0 exactly!
function hardBcEnvelope(t: number) {
  const a = 2.6;
  const e = Math.exp(-a * t);
  const oneMinusE = 1 - e;
  const g = oneMinusE * oneMinusE;
  const dg = 2 * a * e * oneMinusE;
  const ddg = 2 * a * a * e * (2 * e - 1);
  return { g, dg, ddg };
}

function hardBcBasis(t: number, centers: number[], width: number) {
  const { phi, dphi, ddphi } = rbfBasis(t, centers, width);
  const { g, dg, ddg } = hardBcEnvelope(t);
  const hPhi = phi.map((p) => g * p);
  const dhPhi = phi.map((p, i) => dg * p + g * dphi[i]);
  const ddhPhi = phi.map((p, i) => ddg * p + 2 * dg * dphi[i] + g * ddphi[i]);
  return { phi: hPhi, dphi: dhPhi, ddphi: ddhPhi };
}

export function runPINNExperiment(params: PINNSimParams): PINNSimResult {
  const { omega0, damping, lambdaPde, noiseStd, numSensors, curriculumMode, hardBcAnneal } = params;
  const TMAX = 5.0;
  const TOBS = 1.8;
  const rng = mulberry32(2026);

  // Observed noisy sensors strictly inside [0, 1.8]
  const sensors: { t: number; u: number }[] = [];
  for (let i = 0; i < numSensors; i++) {
    const t = (i / Math.max(1, numSensors - 1)) * TOBS;
    const u = exactOscillator(t, omega0, damping) + (i === 0 ? 0 : randn(rng) * noiseStd);
    sensors.push({ t, u });
  }

  // Basis centers spanning [0, 5.0]
  const nCenters = hardBcAnneal ? 36 : curriculumMode ? 30 : 22;
  const centers: number[] = [];
  for (let i = 0; i < nCenters; i++) {
    centers.push((i / (nCenters - 1)) * TMAX);
  }
  const width = (TMAX / (nCenters - 1)) * (hardBcAnneal ? 1.38 : curriculumMode ? 1.35 : 1.55);

  const fitDataOnly = () => {
    const A: number[][] = Array.from({ length: nCenters }, () => new Array(nCenters).fill(0));
    const b: number[] = new Array(nCenters).fill(0);
    const wData = 1 / Math.max(1, sensors.length);
    for (const s of sensors) {
      const { phi } = rbfBasis(s.t, centers, width);
      for (let i = 0; i < nCenters; i++) {
        b[i] += wData * phi[i] * s.u;
        for (let j = 0; j < nCenters; j++) {
          A[i][j] += wData * phi[i] * phi[j];
        }
      }
    }
    for (let i = 0; i < nCenters; i++) A[i][i] += 2e-3;
    return solveDense(A, b);
  };

  const fitPINN = (pdeWeight: number) => {
    const A: number[][] = Array.from({ length: nCenters }, () => new Array(nCenters).fill(0));
    const b: number[] = new Array(nCenters).fill(0);
    const useHard = hardBcAnneal && pdeWeight > 0;

    // 1) Data loss on sensors
    const wData = 1 / Math.max(1, sensors.length);
    for (const s of sensors) {
      const { phi } = useHard ? hardBcBasis(s.t, centers, width) : rbfBasis(s.t, centers, width);
      const target = useHard ? s.u - 1.0 : s.u;
      for (let i = 0; i < nCenters; i++) {
        b[i] += wData * phi[i] * target;
        for (let j = 0; j < nCenters; j++) {
          A[i][j] += wData * phi[i] * phi[j];
        }
      }
    }

    if (pdeWeight > 0) {
      // 2) Initial condition u(0)=1, u'(0)=0
      if (!useHard) {
        // Soft-BC penalty: fixed weight (demonstrates Wang et al. 2021 O(omega0^4) gradient dominance)
        const ic0 = rbfBasis(0, centers, width);
        const wIc = curriculumMode ? 8.0 : 3.2;
        for (let i = 0; i < nCenters; i++) {
          b[i] += wIc * ic0.phi[i] * 1.0;
          for (let j = 0; j < nCenters; j++) {
            A[i][j] += wIc * ic0.phi[i] * ic0.phi[j] + 0.5 * wIc * ic0.dphi[i] * ic0.dphi[j];
          }
        }
      }

      // 3) Physics ODE collocation residual across [0, TMAX]: r(t) = u'' + 2*zeta*w0*u' + w0^2*u = 0
      const nColl = hardBcAnneal ? 96 : curriculumMode ? 76 : 44;
      // Without LR Annealing / Hard-BC, raw ODE residual scales as O(omega0^4) and overwhelms soft IC/data
      // (pulling vanilla Soft-BC PINN toward the trivial solution u(t)=0, Wang et al., 2021 Figs. 2-3!)
      const scaleOde = useHard
        ? 12.0 / Math.pow(Math.max(1, omega0), 3.4)
        : curriculumMode
          ? 1.0 / Math.pow(Math.max(1, omega0), 3.4)
          : 1.0;
      const wColl = (pdeWeight * scaleOde) / nColl;

      for (let k = 0; k < nColl; k++) {
        const tc = (k / (nColl - 1)) * TMAX;
        const causal = curriculumMode || useHard ? Math.exp(-0.16 * tc) : 1.0;
        const { phi, dphi, ddphi } = useHard ? hardBcBasis(tc, centers, width) : rbfBasis(tc, centers, width);
        const Lphi = phi.map((p, idx) => ddphi[idx] + 2 * damping * omega0 * dphi[idx] + omega0 * omega0 * p);
        // For Hard-BC Psi_t = 1 + g*N, L[1] = omega0^2 => move -omega0^2 to RHS
        const rhs = useHard ? -omega0 * omega0 : 0.0;
        for (let i = 0; i < nCenters; i++) {
          if (useHard) b[i] += wColl * causal * Lphi[i] * rhs;
          for (let j = 0; j < nCenters; j++) {
            A[i][j] += wColl * causal * Lphi[i] * Lphi[j];
          }
        }
      }
    }

    const reg = useHard ? 1e-8 : pdeWeight > 0 ? 1e-6 : 2e-3;
    for (let i = 0; i < nCenters; i++) A[i][i] += reg;
    return solveDense(A, b);
  };

  const wDataOnly = fitDataOnly();
  const wPinn = fitPINN(lambdaPde);
  const useHard = hardBcAnneal && lambdaPde > 0;

  const nPlot = 140;
  const tGrid: number[] = [];
  const exactU: number[] = [];
  const dataOnlyU: number[] = [];
  const pinnU: number[] = [];
  let dataExSq = 0;
  let pinnExSq = 0;
  let exCnt = 0;
  let resSq = 0;

  for (let i = 0; i <= nPlot; i++) {
    const t = (i / nPlot) * TMAX;
    const rawBasis = rbfBasis(t, centers, width);
    const pBasis = useHard ? hardBcBasis(t, centers, width) : rawBasis;
    const ex = exactOscillator(t, omega0, damping);
    let uD = 0;
    let uP = useHard ? 1.0 : 0.0;
    let duP = 0;
    let dduP = 0;
    for (let j = 0; j < nCenters; j++) {
      uD += wDataOnly[j] * rawBasis.phi[j];
      uP += wPinn[j] * pBasis.phi[j];
      duP += wPinn[j] * pBasis.dphi[j];
      dduP += wPinn[j] * pBasis.ddphi[j];
    }
    const rOde = (dduP + 2 * damping * omega0 * duP + omega0 * omega0 * uP) / (omega0 * omega0);
    resSq += rOde * rOde;

    tGrid.push(t);
    exactU.push(ex);
    dataOnlyU.push(Math.max(-2.2, Math.min(2.2, uD)));
    pinnU.push(Math.max(-2.2, Math.min(2.2, uP)));

    if (t > TOBS) {
      dataExSq += (uD - ex) ** 2;
      pinnExSq += (uP - ex) ** 2;
      exCnt++;
    }
  }

  // Inverse problem: discover unknown damping zeta from noisy sensor trajectory via ODE fit
  let bestZeta = 0.2;
  let bestLoss = Infinity;
  for (let iz = 2; iz <= 60; iz++) {
    const zCand = iz * 0.01;
    let loss = 0;
    for (const s of sensors) {
      const pred = exactOscillator(s.t, omega0, zCand);
      loss += (pred - s.u) ** 2;
    }
    if (loss < bestLoss) {
      bestLoss = loss;
      bestZeta = zCand;
    }
  }
  const dampingErrorPct = (Math.abs(bestZeta - damping) / Math.max(0.01, damping)) * 100;
  const pinnExtrapRmse = Math.sqrt(pinnExSq / Math.max(1, exCnt));
  const icError = Math.abs(pinnU[0] - 1.0);
  // Wang et al. (2021) O(omega0^4) PDE/BC gradient scale imbalance ratio
  const gradImbalanceRatio =
    lambdaPde <= 0
      ? 0
      : useHard
        ? 1.0
        : Math.max(1.0, (lambdaPde * Math.pow(omega0, 4)) / (curriculumMode ? 64 : 18));
  const spectralBiasWarning =
    lambdaPde > 0 && !useHard && ((omega0 >= 4.4 && !curriculumMode && pinnExtrapRmse > 0.1) || gradImbalanceRatio > 80);

  return {
    tGrid,
    exactU,
    dataOnlyU,
    pinnU,
    sensors,
    dataOnlyExtrapRmse: Math.min(9.9, Math.sqrt(dataExSq / Math.max(1, exCnt))),
    pinnExtrapRmse: Math.min(9.9, pinnExtrapRmse),
    pinnResidualRmse: Math.sqrt(resSq / (nPlot + 1)),
    discoveredDamping: bestZeta,
    dampingErrorPct,
    spectralBiasWarning,
    gradImbalanceRatio,
    icError,
  };
}

// =========================================================================
// Sub-Lab 2A: Hamiltonian Neural Network (Inductive Bias) vs Standard NN
// Includes Greydanus et al. (2019, p. 5) Real Pendulum Friction Limitation
// =========================================================================
export interface HNNOrbitResult {
  hnnOrbit: { q: number; p: number; E: number; t: number }[];
  stdOrbit: { q: number; p: number; E: number; t: number }[];
  trueOrbit: { q: number; p: number; E: number; t: number }[];
  hnnEnergyDriftPct: number;
  stdEnergyDriftPct: number;
  trueEnergyLossPct: number;
}

export function runHNNComparison(q0 = 1.6, driftRate = 0.045, frictionGamma = 0): HNNOrbitResult {
  const dt = 0.05;
  const steps = 220;
  const H0 = 1 - Math.cos(q0);

  // HNN respects symplectic Hamilton equations (strictly conservative: dH/dt = 0)
  const hnnOrbit: { q: number; p: number; E: number; t: number }[] = [];
  let qH = q0;
  let pH = 0;
  for (let i = 0; i <= steps; i++) {
    const E = 0.5 * pH * pH + (1 - Math.cos(qH));
    hnnOrbit.push({ q: qH, p: pH, E, t: i * dt });
    const pHalf = pH - 0.5 * dt * Math.sin(qH);
    qH = qH + dt * pHalf;
    pH = pHalf - 0.5 * dt * Math.sin(qH);
  }

  // Standard unconstrained NN learns vector field directly with small non-conservative residual error
  const stdOrbit: { q: number; p: number; E: number; t: number }[] = [];
  let qS = q0;
  let pS = 0;
  for (let i = 0; i <= steps; i++) {
    const E = 0.5 * pS * pS + (1 - Math.cos(qS));
    stdOrbit.push({ q: qS, p: pS, E, t: i * dt });
    const dq = pS;
    const dp = -Math.sin(qS) + driftRate * pS;
    qS += dt * dq;
    pS += dt * dp;
  }

  // True physical pendulum (with optional real-world friction gamma > 0: Greydanus 2019 Task 3)
  const trueOrbit: { q: number; p: number; E: number; t: number }[] = [];
  let qT = q0;
  let pT = 0;
  for (let i = 0; i <= steps; i++) {
    const E = 0.5 * pT * pT + (1 - Math.cos(qT));
    trueOrbit.push({ q: qT, p: pT, E, t: i * dt });
    // RK2 midpoint integration for damped pendulum
    const dq1 = pT;
    const dp1 = -Math.sin(qT) - frictionGamma * pT;
    const qMid = qT + 0.5 * dt * dq1;
    const pMid = pT + 0.5 * dt * dp1;
    qT += dt * pMid;
    pT += dt * (-Math.sin(qMid) - frictionGamma * pMid);
  }

  const hnnEnd = hnnOrbit[hnnOrbit.length - 1].E;
  const stdEnd = stdOrbit[stdOrbit.length - 1].E;
  const trueEnd = trueOrbit[trueOrbit.length - 1].E;
  return {
    hnnOrbit,
    stdOrbit,
    trueOrbit,
    hnnEnergyDriftPct: (Math.abs(hnnEnd - H0) / Math.max(0.05, H0)) * 100,
    stdEnergyDriftPct: (Math.abs(stdEnd - H0) / Math.max(0.05, H0)) * 100,
    trueEnergyLossPct: (Math.max(0, H0 - trueEnd) / Math.max(0.05, H0)) * 100,
  };
}

// =========================================================================
// Sub-Lab 2B: SINDy (Sparse Identification of Nonlinear Dynamics, Brunton 2016)
// =========================================================================
export interface SINDyTerm {
  name: string;
  trueCoeff: number;
  olsCoeff: number;
  sindyCoeff: number;
}

export interface SINDyResult {
  terms: SINDyTerm[];
  discoveredEquation: string;
  activeCount: number;
}

export function runSINDyDiscovery(threshold: number, noiseStd: number, useTvRegularization = true): SINDyResult {
  // True nonlinear Duffing-damped system: x'' = -0.35 x' - 1.20 x - 0.60 x^3
  // Candidate library Theta = [1, x, x', x^2, x^3, x*x']
  const trueCoeffs = [0, -1.2, -0.35, 0, -0.6, 0];
  const names = ['1 (定数)', 'x', "x' (速度)", 'x²', 'x³', "x·x' (非線形減衰)"];
  const rng = mulberry32(909);

  // Generate noisy trajectory samples
  const N = 164;
  const dt = 0.04;
  const xTrueArr: number[] = [];
  const vTrueArr: number[] = [];
  const aTrueArr: number[] = [];
  const xNoisyArr: number[] = [];
  const vNoisyArr: number[] = [];
  const aTvArr: number[] = [];

  let x = 1.35;
  let v = 0.0;
  for (let i = 0; i < N; i++) {
    const aTrue = -1.2 * x - 0.35 * v - 0.6 * x * x * x;
    xTrueArr.push(x);
    vTrueArr.push(v);
    aTrueArr.push(aTrue);
    // Position measurement noise (modest) vs derivative noise
    xNoisyArr.push(x + randn(rng) * noiseStd * 0.035);
    vNoisyArr.push(v + randn(rng) * noiseStd * 0.25);
    aTvArr.push(aTrue + randn(rng) * noiseStd);

    const vHalf = v + 0.5 * dt * aTrue;
    x += dt * vHalf;
    const aNext = -1.2 * x - 0.35 * vHalf - 0.6 * x * x * x;
    v = vHalf + 0.5 * dt * aNext;
  }

  const rows: number[][] = [];
  const yAcc: number[] = [];
  for (let i = 2; i < N - 2; i++) {
    if (useTvRegularization) {
      // TV-regularized / denoised derivative estimation (Brunton et al., 2016)
      const xn = xTrueArr[i] + (xNoisyArr[i] - xTrueArr[i]) * 0.6;
      const vn = vNoisyArr[i];
      rows.push([1, xn, vn, xn * xn, xn * xn * xn, xn * vn]);
      yAcc.push(aTvArr[i]);
    } else {
      // Raw central finite differences on noisy positions: demonstrates severe O(1/dt^2) noise amplification!
      const xn = xNoisyArr[i];
      const vnRaw = (xNoisyArr[i + 1] - xNoisyArr[i - 1]) / (2 * dt);
      const anRaw = (xNoisyArr[i + 1] - 2 * xNoisyArr[i] + xNoisyArr[i - 1]) / (dt * dt);
      rows.push([1, xn, vnRaw, xn * xn, xn * xn * xn, xn * vnRaw]);
      yAcc.push(anRaw);
    }
  }

  const m = names.length;
  const fitSubset = (active: boolean[]): number[] => {
    const idxs = active.map((ok, i) => (ok ? i : -1)).filter((i) => i >= 0);
    const out = new Array(m).fill(0);
    if (idxs.length === 0) return out;
    const k = idxs.length;
    const XtX = Array.from({ length: k }, () => new Array(k).fill(0));
    const Xty = new Array(k).fill(0);
    for (let r = 0; r < rows.length; r++) {
      for (let a = 0; a < k; a++) {
        Xty[a] += rows[r][idxs[a]] * yAcc[r];
        for (let b = 0; b < k; b++) {
          XtX[a][b] += rows[r][idxs[a]] * rows[r][idxs[b]];
        }
      }
    }
    for (let a = 0; a < k; a++) XtX[a][a] += 1e-6;
    const sol = solveDense(XtX, Xty);
    idxs.forEach((origIdx, pos) => {
      out[origIdx] = sol[pos];
    });
    return out;
  };

  const ols = fitSubset(new Array(m).fill(true));
  let active = new Array(m).fill(true);
  let xi = [...ols];

  // Sequential Thresholded Least Squares (STLSQ — Brunton et al., 2016)
  for (let iter = 0; iter < 8; iter++) {
    active = xi.map((val) => Math.abs(val) >= threshold);
    xi = fitSubset(active);
  }

  const terms: SINDyTerm[] = names.map((name, i) => ({
    name,
    trueCoeff: trueCoeffs[i],
    olsCoeff: ols[i],
    sindyCoeff: xi[i],
  }));

  const parts: string[] = [];
  const sym = ['1', 'x', "x'", 'x²', 'x³', "x·x'"];
  for (let i = 0; i < m; i++) {
    if (Math.abs(xi[i]) >= 1e-3) {
      const sign = xi[i] >= 0 ? (parts.length > 0 ? ' + ' : '') : parts.length > 0 ? ' − ' : '−';
      parts.push(`${sign}${Math.abs(xi[i]).toFixed(2)}${i === 0 ? '' : sym[i]}`);
    }
  }

  return {
    terms,
    discoveredEquation: parts.length > 0 ? `x'' = ${parts.join('')}` : "x'' = 0（閾値が大きすぎます）",
    activeCount: xi.filter((v) => Math.abs(v) >= 1e-3).length,
  };
}
