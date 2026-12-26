export type DFTPotentialType = 'atom' | 'double-well' | 'harmonic';
export type DFTFunctionalType = 'non-interacting' | 'hartree' | 'lda';

export interface DFTParams {
  potential: DFTPotentialType;
  functional: DFTFunctionalType;
  numElectrons: number; // 2, 4, or 6 (spin-paired)
  nuclearCharge: number; // Z
  bondLength: number; // only for double-well (bohr)
  mixingAlpha: number; // linear mixing parameter (0.05 .. 1.0)
  gridN: number; // 32 | 64 | 96
  softCoulombA: number; // 0.35 .. 1.4 bohr
  scfTolerance: number; // 1e-3 | 1e-4 | 1e-6
  xcScale: number; // 0.5 .. 1.5 multiplier on LDA exchange-correlation
}

export interface SCFIterationRecord {
  iter: number;
  totalEnergy: number;
  densityError: number; // L1 norm integral |rho_out - rho_in| dx
}

export interface DFTState {
  x: number[];
  dx: number;
  vExt: number[];
  vHartree: number[];
  vXC: number[];
  vEff: number[];
  rho: number[];
  rhoOut: number[];
  eigenvalues: number[];
  orbitals: number[][];
  totalEnergy: number;
  kineticEnergy: number;
  extEnergy: number;
  hartreeEnergy: number;
  xcEnergy: number;
  iter: number;
  densityError: number;
  converged: boolean;
  oscillating: boolean;
  history: SCFIterationRecord[];
}

const X_MAX = 5.0; // bohr
const CX_LDA = 0.738558766; // (3/pi)^(1/3) style 1D/3D pedagogical Dirac exchange coeff

// Solve lowest k eigenvalues and eigenvectors of a symmetric tridiagonal matrix:
// main diagonal d[0..n-1], off-diagonal e[0..n-2] (all equal to -1/(2 dx^2))
function solveTridiagonalLowest(
  diag: number[],
  offDiag: number,
  k: number
): { values: number[]; vectors: number[][] } {
  const n = diag.length;
  const off2 = offDiag * offDiag;

  // Gershgorin bounds
  let low = Infinity;
  let high = -Infinity;
  for (let i = 0; i < n; i++) {
    const r = (i === 0 || i === n - 1 ? 1 : 2) * Math.abs(offDiag);
    low = Math.min(low, diag[i] - r);
    high = Math.max(high, diag[i] + r);
  }
  low -= 1.0;
  high += 1.0;

  // Sturm sequence: count eigenvalues strictly less than lambda
  const countLess = (lambda: number): number => {
    let count = 0;
    let d = diag[0] - lambda;
    if (d < 0) count++;
    for (let i = 1; i < n; i++) {
      if (Math.abs(d) < 1e-14) d = 1e-14;
      d = diag[i] - lambda - off2 / d;
      if (d < 0) count++;
    }
    return count;
  };

  const values: number[] = [];
  const vectors: number[][] = [];

  for (let m = 0; m < k; m++) {
    let lo = low;
    let hi = high;
    for (let iter = 0; iter < 55; iter++) {
      const mid = 0.5 * (lo + hi);
      if (countLess(mid) <= m) lo = mid;
      else hi = mid;
    }
    const eig = 0.5 * (lo + hi);
    values.push(eig);

    // Inverse iteration with shifted tridiagonal Thomas solver
    const shift = eig + 1e-7;
    let v = new Array<number>(n).fill(0).map((_, idx) => Math.sin(((m + 1) * Math.PI * (idx + 1)) / (n + 1)) + 0.05 * ((idx % 3) - 1));

    const cPrime = new Array<number>(n).fill(0);
    const dPrime = new Array<number>(n).fill(0);

    for (let rep = 0; rep < 4; rep++) {
      // Solve (T - shift I) w = v
      let denom = diag[0] - shift;
      if (Math.abs(denom) < 1e-12) denom = 1e-12;
      cPrime[0] = offDiag / denom;
      dPrime[0] = v[0] / denom;
      for (let i = 1; i < n; i++) {
        denom = diag[i] - shift - offDiag * cPrime[i - 1];
        if (Math.abs(denom) < 1e-12) denom = 1e-12;
        cPrime[i] = i < n - 1 ? offDiag / denom : 0;
        dPrime[i] = (v[i] - offDiag * dPrime[i - 1]) / denom;
      }
      const w = new Array<number>(n).fill(0);
      w[n - 1] = dPrime[n - 1];
      for (let i = n - 2; i >= 0; i--) {
        w[i] = dPrime[i] - cPrime[i] * w[i + 1];
      }
      // Normalize
      let norm2 = 0;
      for (let i = 0; i < n; i++) norm2 += w[i] * w[i];
      const invNorm = norm2 > 1e-24 ? 1 / Math.sqrt(norm2) : 1;
      v = w.map((val) => val * invNorm);
    }

    // Fix deterministic sign
    if (v[Math.floor(n / 3)] < 0) {
      v = v.map((val) => -val);
    }
    vectors.push(v);
  }

  return { values, vectors };
}

export class OneDDFTEngine {
  x: number[];
  dx: number;
  params: DFTParams;
  state: DFTState;

  constructor(params: DFTParams) {
    this.params = { ...params };
    this.dx = (2 * X_MAX) / (params.gridN + 1);
    this.x = Array.from({ length: params.gridN }, (_, i) => -X_MAX + (i + 1) * this.dx);
    this.state = this.buildInitialState();
  }

  reset(nextParams?: Partial<DFTParams>): DFTState {
    if (nextParams) {
      this.params = { ...this.params, ...nextParams };
    }
    this.dx = (2 * X_MAX) / (this.params.gridN + 1);
    this.x = Array.from({ length: this.params.gridN }, (_, i) => -X_MAX + (i + 1) * this.dx);
    this.state = this.buildInitialState();
    return this.state;
  }

  private computeVExt(): number[] {
    const { potential, nuclearCharge: Z, bondLength: d, softCoulombA: a } = this.params;
    return this.x.map((xi) => {
      if (potential === 'harmonic') {
        const omega = 0.42 + 0.14 * Z;
        return 0.5 * omega * omega * xi * xi - 1.5;
      }
      if (potential === 'double-well') {
        const halfD = d * 0.5;
        return (
          -(Z * 0.5) / Math.sqrt((xi - halfD) ** 2 + a * a) -
          (Z * 0.5) / Math.sqrt((xi + halfD) ** 2 + a * a)
        );
      }
      // 1D soft-Coulomb atom
      return -Z / Math.sqrt(xi * xi + a * a);
    });
  }

  private computePotentials(rho: number[], vExt: number[]) {
    const { functional, softCoulombA: a, xcScale } = this.params;
    const n = this.params.gridN;
    const vHartree = new Array<number>(n).fill(0);
    const vXC = new Array<number>(n).fill(0);

    if (functional !== 'non-interacting') {
      for (let i = 0; i < n; i++) {
        let sum = 0;
        const xi = this.x[i];
        for (let j = 0; j < n; j++) {
          const dist = Math.sqrt((xi - this.x[j]) ** 2 + a * a);
          sum += (rho[j] / dist) * this.dx;
        }
        vHartree[i] = sum;
      }
    }

    if (functional === 'lda') {
      for (let i = 0; i < n; i++) {
        const r = Math.max(0, rho[i]);
        vXC[i] = xcScale * (-CX_LDA * Math.cbrt(r) - 0.12 * Math.sqrt(r));
      }
    }

    const vEff = vExt.map((ve, i) => ve + vHartree[i] + vXC[i]);
    return { vHartree, vXC, vEff };
  }

  private buildInitialState(): DFTState {
    const vExt = this.computeVExt();
    // Initial guess: broad Gaussian normalized to numElectrons
    const raw = this.x.map((xi) => Math.exp(-0.35 * xi * xi));
    const norm = raw.reduce((a, b) => a + b, 0) * this.dx;
    const rho0 = raw.map((v) => (v / norm) * this.params.numElectrons);

    const { vHartree, vXC, vEff } = this.computePotentials(rho0, vExt);
    return {
      x: this.x,
      dx: this.dx,
      vExt,
      vHartree,
      vXC,
      vEff,
      rho: rho0,
      rhoOut: [...rho0],
      eigenvalues: [],
      orbitals: [],
      totalEnergy: 0,
      kineticEnergy: 0,
      extEnergy: 0,
      hartreeEnergy: 0,
      xcEnergy: 0,
      iter: 0,
      densityError: 1.0,
      converged: false,
      oscillating: false,
      history: [],
    };
  }

  stepSCF(): DFTState {
    const prev = this.state;
    const vExt = this.computeVExt();
    const { vHartree, vXC, vEff } = this.computePotentials(prev.rho, vExt);

    const numOrbitals = Math.ceil(this.params.numElectrons / 2);
    const kineticDiag = 1.0 / (this.dx * this.dx);
    const offDiag = -0.5 / (this.dx * this.dx);
    const diag = vEff.map((v) => kineticDiag + v);

    const { values, vectors } = solveTridiagonalLowest(diag, offDiag, numOrbitals);

    // Convert discrete eigenvectors (sum v_i^2 = 1) to continuous orbitals (integral |psi|^2 dx = 1)
    const invSqrtDx = 1 / Math.sqrt(this.dx);
    const orbitals = vectors.map((vec) => vec.map((c) => c * invSqrtDx));

    // Build output density rho_out(x) = sum_i f_i |psi_i(x)|^2
    const nGrid = this.params.gridN;
    const rhoOut = new Array<number>(nGrid).fill(0);
    let remElectrons = this.params.numElectrons;
    let sumEig = 0;

    for (let o = 0; o < numOrbitals; o++) {
      const occ = Math.min(2, remElectrons);
      remElectrons -= occ;
      sumEig += occ * values[o];
      const psi = orbitals[o];
      for (let i = 0; i < nGrid; i++) {
        rhoOut[i] += occ * psi[i] * psi[i];
      }
    }

    // L1 density residual
    let densityError = 0;
    for (let i = 0; i < nGrid; i++) {
      densityError += Math.abs(rhoOut[i] - prev.rho[i]) * this.dx;
    }

    let extEnergy = 0;
    let hartreeEnergy = 0;
    let xcEnergy = 0;
    let vxcInt = 0;
    let vEffInt = 0;

    for (let i = 0; i < nGrid; i++) {
      const r = Math.max(0, rhoOut[i]);
      extEnergy += vExt[i] * r * this.dx;
      hartreeEnergy += 0.5 * vHartree[i] * r * this.dx;
      if (this.params.functional === 'lda') {
        xcEnergy +=
          this.params.xcScale *
          (-0.75 * CX_LDA * Math.pow(r, 4 / 3) - 0.08 * Math.pow(r, 1.5)) *
          this.dx;
      }
      vxcInt += vXC[i] * r * this.dx;
      vEffInt += vEff[i] * r * this.dx;
    }

    const kineticEnergy = sumEig - vEffInt;
    const totalEnergy = kineticEnergy + extEnergy + hartreeEnergy + xcEnergy;

    // Linear density mixing
    const alpha = this.params.mixingAlpha;
    const rhoNext = prev.rho.map((rIn, i) => (1 - alpha) * rIn + alpha * rhoOut[i]);

    const nextIter = prev.iter + 1;
    const history = [
      ...prev.history,
      { iter: nextIter, totalEnergy, densityError },
    ].slice(-40);

    const converged = densityError < this.params.scfTolerance;
    const oscillating =
      history.length >= 6 &&
      !converged &&
      history[history.length - 1].densityError > history[history.length - 3].densityError * 0.98 &&
      densityError > 0.05;

    const nextPot = this.computePotentials(rhoNext, vExt);

    this.state = {
      x: this.x,
      dx: this.dx,
      vExt,
      vHartree: nextPot.vHartree,
      vXC: nextPot.vXC,
      vEff: nextPot.vEff,
      rho: rhoNext,
      rhoOut,
      eigenvalues: values,
      orbitals,
      totalEnergy,
      kineticEnergy,
      extEnergy,
      hartreeEnergy,
      xcEnergy,
      iter: nextIter,
      densityError,
      converged,
      oscillating,
      history,
    };
    return this.state;
  }

  runToConvergence(maxSteps = 30): DFTState {
    for (let i = 0; i < maxSteps; i++) {
      this.stepSCF();
      if (this.state.converged) break;
    }
    return this.state;
  }
}

export interface BondCurvePoint {
  bondLength: number;
  electronicEnergy: number;
  nuclearRepulsion: number;
  totalEnergy: number;
}

export function computeNuclearRepulsion(params: DFTParams, R = params.bondLength): number {
  if (params.potential !== 'double-well') return 0;
  const q = params.nuclearCharge * 0.5;
  return (q * q) / Math.sqrt(R * R + params.softCoulombA * params.softCoulombA);
}

export function scanBondEnergyCurve(params: DFTParams): {
  points: BondCurvePoint[];
  rEq: number;
  eMin: number;
} {
  const rs = [0.8, 1.0, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0, 3.4, 3.8, 4.2, 4.6];
  const points: BondCurvePoint[] = [];
  let rEq = rs[0];
  let eMin = Infinity;

  for (const r of rs) {
    const scanParams: DFTParams = {
      ...params,
      potential: 'double-well',
      bondLength: r,
      gridN: 40,
      mixingAlpha: 0.35,
      scfTolerance: 1e-3,
    };
    const eng = new OneDDFTEngine(scanParams);
    const st = eng.runToConvergence(20);
    const eNN = computeNuclearRepulsion(scanParams, r);
    const eTot = st.totalEnergy + eNN;
    points.push({
      bondLength: r,
      electronicEnergy: st.totalEnergy,
      nuclearRepulsion: eNN,
      totalEnergy: eTot,
    });
    if (eTot < eMin) {
      eMin = eTot;
      rEq = r;
    }
  }

  return { points, rEq, eMin };
}
