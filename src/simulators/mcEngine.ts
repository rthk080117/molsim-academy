export interface MCParams {
  size: number; // L x L lattice
  temperature: number; // k_B T / |J|
  fieldH: number; // external magnetic field h
  couplingJ: number; // >0 ferromagnetic, <0 antiferromagnetic
}

export interface MCTelemetry {
  sweeps: number;
  magnetization: number; // signed M in [-1, 1]
  absMagnetization: number; // |M|
  energyPerSpin: number;
  acceptanceRate: number;
}

export interface MCHistoryPoint {
  sweep: number;
  absM: number;
  energy: number;
}

export const ONSAGER_TC = 2 / Math.log(1 + Math.sqrt(2)); // ≈ 2.269185

export class IsingMCEngine {
  spins: Int8Array;
  params: MCParams;
  sweeps = 0;
  lastAcceptanceRate = 0;
  history: MCHistoryPoint[] = [];

  constructor(params: MCParams) {
    this.params = { ...params };
    this.spins = new Int8Array(params.size * params.size);
    this.reset('random');
  }

  reset(initMode: 'random' | 'aligned' = 'random', nextParams?: Partial<MCParams>) {
    if (nextParams) {
      this.params = { ...this.params, ...nextParams };
    }
    const n = this.params.size * this.params.size;
    if (this.spins.length !== n) {
      this.spins = new Int8Array(n);
    }
    for (let i = 0; i < n; i++) {
      this.spins[i] = initMode === 'aligned' ? 1 : Math.random() < 0.5 ? 1 : -1;
    }
    this.sweeps = 0;
    this.lastAcceptanceRate = 0;
    this.history = [];
    this.recordHistory();
  }

  sweep(numSweeps = 1) {
    const L = this.params.size;
    const N = L * L;
    const invT = 1 / Math.max(0.05, this.params.temperature);
    const h = this.params.fieldH;
    let accepted = 0;
    const totalTrials = numSweeps * N;

    for (let s = 0; s < numSweeps; s++) {
      for (let t = 0; t < N; t++) {
        const idx = (Math.random() * N) | 0;
        const r = (idx / L) | 0;
        const c = idx - r * L;

        const up = r === 0 ? L - 1 : r - 1;
        const down = r === L - 1 ? 0 : r + 1;
        const left = c === 0 ? L - 1 : c - 1;
        const right = c === L - 1 ? 0 : c + 1;

        const sumNeighbors =
          this.spins[up * L + c] +
          this.spins[down * L + c] +
          this.spins[r * L + left] +
          this.spins[r * L + right];

        const spin = this.spins[idx];
        const dE = 2 * spin * (this.params.couplingJ * sumNeighbors + h);

        if (dE <= 0 || Math.random() < Math.exp(-dE * invT)) {
          this.spins[idx] = -spin as -1 | 1;
          accepted++;
        }
      }
      this.sweeps++;
    }

    this.lastAcceptanceRate = totalTrials > 0 ? accepted / totalTrials : 0;
    this.recordHistory();
  }

  getTelemetry(): MCTelemetry {
    const L = this.params.size;
    const N = L * L;
    const h = this.params.fieldH;
    let sumSpin = 0;
    let totalE = 0;

    for (let r = 0; r < L; r++) {
      const down = r === L - 1 ? 0 : r + 1;
      for (let c = 0; c < L; c++) {
        const right = c === L - 1 ? 0 : c + 1;
        const s = this.spins[r * L + c];
        sumSpin += s;
        // Count right and down bonds once each
        totalE -=
          this.params.couplingJ * s * (this.spins[r * L + right] + this.spins[down * L + c]) +
          h * s;
      }
    }

    const magnetization = sumSpin / N;
    return {
      sweeps: this.sweeps,
      magnetization,
      absMagnetization: Math.abs(magnetization),
      energyPerSpin: totalE / N,
      acceptanceRate: this.lastAcceptanceRate,
    };
  }

  private recordHistory() {
    const tel = this.getTelemetry();
    this.history.push({
      sweep: this.sweeps,
      absM: tel.absMagnetization,
      energy: tel.energyPerSpin,
    });
    if (this.history.length > 140) {
      this.history.shift();
    }
  }
}
