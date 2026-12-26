export interface MDParams {
  numParticles: number;
  boxSize: number; // reduced units (sigma = 1)
  targetTemp: number; // T*
  dt: number; // reduced time step
  epsilon: number; // LJ well depth
  thermostatOn: boolean;
  rCut: number; // cutoff radius in sigma
  thermostatTau: number; // relaxation time tau
  shiftPotential: boolean; // potential shift at rCut
}

export interface MDTelemetry {
  step: number;
  time: number;
  kinetic: number;
  potential: number;
  total: number;
  temperature: number;
  msd: number;
  diffusionCoeff: number;
  exploded: boolean;
}

export interface EnergyPoint {
  t: number;
  ke: number;
  pe: number;
  tot: number;
  msd: number;
}

export interface GrPoint {
  r: number;
  g: number;
}

export class LJMDEngine {
  x: Float64Array;
  y: Float64Array;
  ux: Float64Array; // unwrapped x for MSD
  uy: Float64Array; // unwrapped y for MSD
  ux0: Float64Array;
  uy0: Float64Array;
  vx: Float64Array;
  vy: Float64Array;
  fx: Float64Array;
  fy: Float64Array;
  params: MDParams;

  stepCount = 0;
  simTime = 0;
  potentialEnergy = 0;
  kineticEnergy = 0;
  exploded = false;

  energyHistory: EnergyPoint[] = [];
  grBins: Float64Array;
  grSamples = 0;
  readonly grNumBins = 45;
  readonly grMaxR = 4.5;

  constructor(params: MDParams) {
    this.params = { ...params };
    const n = params.numParticles;
    this.x = new Float64Array(n);
    this.y = new Float64Array(n);
    this.ux = new Float64Array(n);
    this.uy = new Float64Array(n);
    this.ux0 = new Float64Array(n);
    this.uy0 = new Float64Array(n);
    this.vx = new Float64Array(n);
    this.vy = new Float64Array(n);
    this.fx = new Float64Array(n);
    this.fy = new Float64Array(n);
    this.grBins = new Float64Array(this.grNumBins);
    this.initialize();
  }

  reset(newParams?: Partial<MDParams>) {
    if (newParams) {
      this.params = { ...this.params, ...newParams };
    }
    const n = this.params.numParticles;
    if (this.x.length !== n) {
      this.x = new Float64Array(n);
      this.y = new Float64Array(n);
      this.ux = new Float64Array(n);
      this.uy = new Float64Array(n);
      this.ux0 = new Float64Array(n);
      this.uy0 = new Float64Array(n);
      this.vx = new Float64Array(n);
      this.vy = new Float64Array(n);
      this.fx = new Float64Array(n);
      this.fy = new Float64Array(n);
    }
    this.initialize();
  }

  private initialize() {
    const n = this.params.numParticles;
    const L = this.params.boxSize;
    this.stepCount = 0;
    this.simTime = 0;
    this.exploded = false;
    this.energyHistory = [];
    this.grBins.fill(0);
    this.grSamples = 0;

    // Place on hexagonal-like lattice to avoid severe overlap
    const cols = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    const dx = L / cols;
    const dy = L / rows;

    let idx = 0;
    for (let r = 0; r < rows && idx < n; r++) {
      for (let c = 0; c < cols && idx < n; c++) {
        const offset = r % 2 === 1 ? dx * 0.5 : 0;
        this.x[idx] = (c * dx + dx * 0.25 + offset) % L;
        this.y[idx] = (r * dy + dy * 0.5) % L;
        this.ux[idx] = this.x[idx];
        this.uy[idx] = this.y[idx];
        this.ux0[idx] = this.x[idx];
        this.uy0[idx] = this.y[idx];
        idx++;
      }
    }

    // Assign Gaussian-like velocities and remove center-of-mass drift
    let sumVx = 0;
    let sumVy = 0;
    for (let i = 0; i < n; i++) {
      // Box-Muller
      const u1 = Math.max(1e-12, Math.random());
      const u2 = Math.random();
      const mag = Math.sqrt(-2.0 * Math.log(u1));
      this.vx[i] = mag * Math.cos(2 * Math.PI * u2);
      this.vy[i] = mag * Math.sin(2 * Math.PI * u2);
      sumVx += this.vx[i];
      sumVy += this.vy[i];
    }
    sumVx /= n;
    sumVy /= n;

    let ke = 0;
    for (let i = 0; i < n; i++) {
      this.vx[i] -= sumVx;
      this.vy[i] -= sumVy;
      ke += 0.5 * (this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i]);
    }

    // Rescale to target temperature: in 2D, KE = (N - 1) * T* (2 degrees of freedom per particle minus COM)
    const dof = Math.max(2, 2 * n - 2);
    const currentT = (2 * ke) / dof;
    const scale = currentT > 1e-12 ? Math.sqrt(this.params.targetTemp / currentT) : 0;
    for (let i = 0; i < n; i++) {
      this.vx[i] *= scale;
      this.vy[i] *= scale;
    }

    this.computeForces();
    this.computeKinetic();
    this.recordTelemetry();
  }

  private computeForces() {
    const n = this.params.numParticles;
    const L = this.params.boxSize;
    const halfL = L * 0.5;
    const eps = this.params.epsilon;
    const rc = Math.min(this.params.rCut, halfL * 0.95);
    const rc2 = rc * rc;
    const invRc2 = 1.0 / rc2;
    const invRc6 = invRc2 * invRc2 * invRc2;
    const vShift = this.params.shiftPotential
      ? 4.0 * eps * invRc6 * (invRc6 - 1.0)
      : 0.0;

    this.fx.fill(0);
    this.fy.fill(0);
    let pe = 0;

    for (let i = 0; i < n - 1; i++) {
      const xi = this.x[i];
      const yi = this.y[i];
      for (let j = i + 1; j < n; j++) {
        let dx = xi - this.x[j];
        let dy = yi - this.y[j];

        // Minimum image convention
        if (dx > halfL) dx -= L;
        else if (dx < -halfL) dx += L;
        if (dy > halfL) dy -= L;
        else if (dy < -halfL) dy += L;

        const r2 = dx * dx + dy * dy;
        if (r2 < rc2) {
          const safeR2 = Math.max(r2, 0.04); // prevent NaN during blowup demonstration
          const invR2 = 1.0 / safeR2;
          const invR6 = invR2 * invR2 * invR2;
          const fScalar = 24.0 * eps * invR2 * invR6 * (2.0 * invR6 - 1.0);

          const fxij = fScalar * dx;
          const fyij = fScalar * dy;
          this.fx[i] += fxij;
          this.fy[i] += fyij;
          this.fx[j] -= fxij;
          this.fy[j] -= fyij;

          pe += 4.0 * eps * invR6 * (invR6 - 1.0) - vShift;
        }
      }
    }
    this.potentialEnergy = pe;
  }

  private computeKinetic() {
    const n = this.params.numParticles;
    let ke = 0;
    for (let i = 0; i < n; i++) {
      ke += 0.5 * (this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i]);
    }
    this.kineticEnergy = ke;
  }

  step(substeps = 1) {
    if (this.exploded) return;
    const n = this.params.numParticles;
    const L = this.params.boxSize;
    const dt = this.params.dt;
    const halfDt = 0.5 * dt;

    for (let s = 0; s < substeps; s++) {
      // Velocity Verlet: half-step velocity & full-step position
      for (let i = 0; i < n; i++) {
        this.vx[i] += halfDt * this.fx[i];
        this.vy[i] += halfDt * this.fy[i];

        const dispX = dt * this.vx[i];
        const dispY = dt * this.vy[i];
        this.ux[i] += dispX;
        this.uy[i] += dispY;

        let nx = this.x[i] + dispX;
        let ny = this.y[i] + dispY;

        // Wrap PBC
        nx = ((nx % L) + L) % L;
        ny = ((ny % L) + L) % L;
        this.x[i] = nx;
        this.y[i] = ny;
      }

      this.computeForces();

      // Second half-step velocity
      for (let i = 0; i < n; i++) {
        this.vx[i] += halfDt * this.fx[i];
        this.vy[i] += halfDt * this.fy[i];
      }

      this.computeKinetic();

      // Berendsen-like gentle thermostat when ON
      if (this.params.thermostatOn) {
        const dof = Math.max(2, 2 * n - 2);
        const currentT = (2 * this.kineticEnergy) / dof;
        if (currentT > 1e-8) {
          const tau = Math.max(0.02, this.params.thermostatTau);
          const factor = Math.sqrt(
            Math.max(0.2, 1 + (dt / tau) * (this.params.targetTemp / currentT - 1))
          );
          for (let i = 0; i < n; i++) {
            this.vx[i] *= factor;
            this.vy[i] *= factor;
          }
          this.computeKinetic();
        }
      }

      this.stepCount++;
      this.simTime += dt;

      // Detect numerical explosion (e.g., dt too large)
      const totalPerParticle = (this.kineticEnergy + this.potentialEnergy) / n;
      if (!Number.isFinite(totalPerParticle) || Math.abs(totalPerParticle) > 150) {
        this.exploded = true;
        break;
      }
    }

    if (this.stepCount % 2 === 0) {
      this.sampleGr();
      this.recordTelemetry();
    }
  }

  private sampleGr() {
    const n = this.params.numParticles;
    const L = this.params.boxSize;
    const halfL = L * 0.5;
    const maxR = Math.min(this.grMaxR, halfL);
    const dr = maxR / this.grNumBins;

    // Exponential decay on old samples so g(r) responds smoothly to temperature changes
    if (this.grSamples > 80) {
      for (let b = 0; b < this.grNumBins; b++) {
        this.grBins[b] *= 0.96;
      }
      this.grSamples *= 0.96;
    }

    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = this.x[i] - this.x[j];
        let dy = this.y[i] - this.y[j];
        if (dx > halfL) dx -= L;
        else if (dx < -halfL) dx += L;
        if (dy > halfL) dy -= L;
        else if (dy < -halfL) dy += L;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r < maxR) {
          const bin = Math.floor(r / dr);
          if (bin >= 0 && bin < this.grNumBins) {
            this.grBins[bin] += 2;
          }
        }
      }
    }
    this.grSamples += 1;
  }

  getGrCurve(): GrPoint[] {
    const n = this.params.numParticles;
    const L = this.params.boxSize;
    const halfL = L * 0.5;
    const maxR = Math.min(this.grMaxR, halfL);
    const dr = maxR / this.grNumBins;
    const rho = n / (L * L);
    const points: GrPoint[] = [];

    for (let b = 0; b < this.grNumBins; b++) {
      const rInner = b * dr;
      const rOuter = (b + 1) * dr;
      const rMid = (rInner + rOuter) * 0.5;
      const shellArea = Math.PI * (rOuter * rOuter - rInner * rInner);
      const idealCount = shellArea * rho * n * Math.max(1, this.grSamples);
      const g = idealCount > 0 ? this.grBins[b] / idealCount : 0;
      points.push({ r: rMid, g: Math.min(g, 8) });
    }
    return points;
  }

  private computeMsd(): number {
    const n = this.params.numParticles;
    let sumSq = 0;
    for (let i = 0; i < n; i++) {
      const dx = this.ux[i] - this.ux0[i];
      const dy = this.uy[i] - this.uy0[i];
      sumSq += dx * dx + dy * dy;
    }
    return sumSq / Math.max(1, n);
  }

  private estimateDiffusion(): number {
    if (this.energyHistory.length < 8) return 0;
    const a = this.energyHistory[Math.floor(this.energyHistory.length * 0.35)];
    const b = this.energyHistory[this.energyHistory.length - 1];
    const dt = b.t - a.t;
    if (dt < 1e-4) return 0;
    // 2D Einstein relation: MSD(t) = 4 D t
    return Math.max(0, (b.msd - a.msd) / (4 * dt));
  }

  private recordTelemetry() {
    const n = this.params.numParticles;
    const ke = this.kineticEnergy / n;
    const pe = this.potentialEnergy / n;
    const msd = this.computeMsd();
    this.energyHistory.push({
      t: this.simTime,
      ke,
      pe,
      tot: ke + pe,
      msd,
    });
    if (this.energyHistory.length > 140) {
      this.energyHistory.shift();
    }
  }

  getTelemetry(): MDTelemetry {
    const n = this.params.numParticles;
    const dof = Math.max(2, 2 * n - 2);
    return {
      step: this.stepCount,
      time: this.simTime,
      kinetic: this.kineticEnergy / n,
      potential: this.potentialEnergy / n,
      total: (this.kineticEnergy + this.potentialEnergy) / n,
      temperature: (2 * this.kineticEnergy) / dof,
      msd: this.computeMsd(),
      diffusionCoeff: this.estimateDiffusion(),
      exploded: this.exploded,
    };
  }

  heatPulseAt(normX: number, normY: number) {
    const L = this.params.boxSize;
    const tx = normX * L;
    const ty = normY * L;
    const n = this.params.numParticles;
    for (let i = 0; i < n; i++) {
      let dx = this.x[i] - tx;
      let dy = this.y[i] - ty;
      if (dx > L * 0.5) dx -= L;
      if (dx < -L * 0.5) dx += L;
      if (dy > L * 0.5) dy -= L;
      if (dy < -L * 0.5) dy += L;
      const d2 = dx * dx + dy * dy;
      if (d2 < 3.0) {
        const push = 2.2 / (Math.sqrt(d2) + 0.4);
        this.vx[i] += (dx / (Math.sqrt(d2) + 0.1)) * push;
        this.vy[i] += (dy / (Math.sqrt(d2) + 0.1)) * push;
      }
    }
  }
}
