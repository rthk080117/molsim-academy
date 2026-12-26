export type PoreGeometry = 'pillars' | 'open' | 'slit';
export type GCMCTransientMode = 'compare' | 'gcmc' | 'diffusion';

export interface GCMCParams {
  pressureBar: number; // 0.05 .. 10.0 bar
  tempK: number; // 200 .. 450 K
  wallAffinityKJ: number; // 2 .. 18 kJ/mol (MOF/zeolite wall binding energy)
  gasGasAttrKJ: number; // 0 .. 4.5 kJ/mol (adsorbate-adsorbate attraction -> capillary condensation)
  geometry?: PoreGeometry;
  sweeps?: number;
}

export interface GCMCResult {
  size: number;
  occ: Uint8Array; // 0 = empty, 1 = adsorbed gas, 2 = solid framework wall
  loadingFrac: number; // occupied / available pore sites
  wallFrac: number;
  isotherm: { p: number; loading: number }[];
}

export interface TransientHistoryPoint {
  step: number;
  gcmcLoading: number;
  diffLoading: number;
  pressureBar: number;
}

export interface TransientEventFlash {
  idx: number;
  kind: 'insert' | 'delete' | 'move';
}

export interface TransientSnapshot {
  size: number;
  step: number;
  gcmcOcc: Uint8Array;
  diffOcc: Uint8Array;
  gcmcLoading: number;
  gcmcWallFrac: number;
  diffLoading: number;
  diffWallFrac: number;
  diffDepthProfile: number[]; // loading per column c = 1 .. L-2 (mouth -> deep pore)
  gcmcFlashes: TransientEventFlash[];
  diffFlashes: TransientEventFlash[];
  insertCount: number;
  deleteCount: number;
  moveCount: number;
  history: TransientHistoryPoint[];
}

const R_KJ = 0.00831446; // kJ/(mol·K)

function isWallCell(r: number, c: number, L: number, geom: PoreGeometry): boolean {
  if (r === 0 || r === L - 1 || c === 0 || c === L - 1) return true;
  if (geom === 'pillars') {
    if ((r === 5 || r === 10) && (c === 5 || c === 10)) return true;
  } else if (geom === 'slit') {
    if (r === 4 || r === 11) return c >= 2 && c <= L - 3;
  }
  return false;
}

function isWallAdjacent(r: number, c: number, L: number, geom: PoreGeometry): boolean {
  return (
    isWallCell(r - 1, c, L, geom) ||
    isWallCell(r + 1, c, L, geom) ||
    isWallCell(r, c - 1, L, geom) ||
    isWallCell(r, c + 1, L, geom)
  );
}

function buildPoreTopology(L: number, geom: PoreGeometry) {
  const baseWall = new Uint8Array(L * L);
  const poreIndices: number[] = [];
  const mouthIndices: number[] = [];
  const wallAdjMask = new Uint8Array(L * L);

  for (let r = 0; r < L; r++) {
    for (let c = 0; c < L; c++) {
      const idx = r * L + c;
      if (isWallCell(r, c, L, geom)) {
        baseWall[idx] = 2;
      } else {
        poreIndices.push(idx);
        if (c === 1) mouthIndices.push(idx);
        if (isWallAdjacent(r, c, L, geom)) wallAdjMask[idx] = 1;
      }
    }
  }
  return { baseWall, poreIndices, mouthIndices, wallAdjMask };
}

function countNeighborGas(occ: Uint8Array, r: number, c: number, L: number): number {
  let nn = 0;
  if (occ[(r - 1) * L + c] === 1) nn++;
  if (occ[(r + 1) * L + c] === 1) nn++;
  if (occ[r * L + (c - 1)] === 1) nn++;
  if (occ[r * L + (c + 1)] === 1) nn++;
  return nn;
}

export class TransientPoreEngine {
  readonly size = 16;
  params: GCMCParams;
  private geom: PoreGeometry;
  private poreIndices: number[] = [];
  private mouthIndices: number[] = [];
  private wallAdjMask: Uint8Array = new Uint8Array(256);
  private gcmcOcc: Uint8Array = new Uint8Array(256);
  private diffOcc: Uint8Array = new Uint8Array(256);
  private stepCount = 0;
  private insertCount = 0;
  private deleteCount = 0;
  private moveCount = 0;
  private history: TransientHistoryPoint[] = [];
  private lastGcmcFlashes: TransientEventFlash[] = [];
  private lastDiffFlashes: TransientEventFlash[] = [];

  constructor(params: GCMCParams) {
    this.params = { ...params };
    this.geom = params.geometry ?? 'pillars';
    this.reset('empty', params);
  }

  updateParams(next: GCMCParams) {
    const nextGeom = next.geometry ?? 'pillars';
    const geomChanged = nextGeom !== this.geom;
    this.params = { ...next };
    if (geomChanged) {
      this.geom = nextGeom;
      this.reset('empty', next);
    }
  }

  reset(initial: 'empty' | 'full' = 'empty', nextParams?: GCMCParams) {
    if (nextParams) {
      this.params = { ...nextParams };
      this.geom = nextParams.geometry ?? 'pillars';
    }
    const topo = buildPoreTopology(this.size, this.geom);
    this.poreIndices = topo.poreIndices;
    this.mouthIndices = topo.mouthIndices;
    this.wallAdjMask = topo.wallAdjMask;
    this.gcmcOcc = new Uint8Array(topo.baseWall);
    this.diffOcc = new Uint8Array(topo.baseWall);

    if (initial === 'full') {
      for (const idx of this.poreIndices) {
        this.gcmcOcc[idx] = 1;
        this.diffOcc[idx] = 1;
      }
    }

    this.stepCount = 0;
    this.insertCount = 0;
    this.deleteCount = 0;
    this.moveCount = 0;
    this.lastGcmcFlashes = [];
    this.lastDiffFlashes = [];
    const initLoad = initial === 'full' ? 1 : 0;
    this.history = [
      {
        step: 0,
        gcmcLoading: initLoad,
        diffLoading: initLoad,
        pressureBar: this.params.pressureBar,
      },
    ];
  }

  stepSweeps(sweeps = 1) {
    const L = this.size;
    const RT = R_KJ * this.params.tempK;
    const z = Math.max(1e-4, this.params.pressureBar / 12.0);
    const epsWall = this.params.wallAffinityKJ;
    const epsGG = this.params.gasGasAttrKJ;
    const nPore = this.poreIndices.length;
    const nMouth = this.mouthIndices.length;
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    const gFlashes: TransientEventFlash[] = [];
    const dFlashes: TransientEventFlash[] = [];

    for (let s = 0; s < sweeps; s++) {
      // ---- A. Standard GCMC sweep (Insert / Delete / Translate anywhere in pore) ----
      const attempts = Math.max(24, Math.floor(nPore * 0.45));
      for (let a = 0; a < attempts; a++) {
        const moveRoll = Math.random();
        if (moveRoll < 0.72) {
          // Insert / Delete warp attempt
          const idx = this.poreIndices[(Math.random() * nPore) | 0];
          const r = (idx / L) | 0;
          const c = idx - r * L;
          const nnGas = countNeighborGas(this.gcmcOcc, r, c, L);
          const bindE = -(this.wallAdjMask[idx] ? epsWall : 0) - nnGas * epsGG;

          if (this.gcmcOcc[idx] === 0) {
            const pAcc = z * Math.exp(-bindE / RT);
            if (pAcc >= 1 || Math.random() < pAcc) {
              this.gcmcOcc[idx] = 1;
              this.insertCount++;
              if (gFlashes.length < 18) gFlashes.push({ idx, kind: 'insert' });
            }
          } else if (this.gcmcOcc[idx] === 1) {
            const pAcc = (1 / z) * Math.exp(bindE / RT);
            if (pAcc >= 1 || Math.random() < pAcc) {
              this.gcmcOcc[idx] = 0;
              this.deleteCount++;
              if (gFlashes.length < 18) gFlashes.push({ idx, kind: 'delete' });
            }
          }
        } else {
          // Local translation move
          const idx = this.poreIndices[(Math.random() * nPore) | 0];
          if (this.gcmcOcc[idx] !== 1) continue;
          const r = (idx / L) | 0;
          const c = idx - r * L;
          const [dr, dc] = dirs[(Math.random() * 4) | 0];
          const nr = r + dr;
          const nc = c + dc;
          const nIdx = nr * L + nc;
          if (this.gcmcOcc[nIdx] !== 0) continue;

          const eOld = -(this.wallAdjMask[idx] ? epsWall : 0) - countNeighborGas(this.gcmcOcc, r, c, L) * epsGG;
          this.gcmcOcc[idx] = 0;
          const eNew = -(this.wallAdjMask[nIdx] ? epsWall : 0) - countNeighborGas(this.gcmcOcc, nr, nc, L) * epsGG;
          const dE = eNew - eOld;
          if (dE <= 0 || Math.random() < Math.exp(-dE / RT)) {
            this.gcmcOcc[nIdx] = 1;
            this.moveCount++;
            if (gFlashes.length < 18) gFlashes.push({ idx: nIdx, kind: 'move' });
          } else {
            this.gcmcOcc[idx] = 1;
          }
        }
      }

      // ---- B. Real-Time Open-Mouth Diffusion Adsorption (kMC / DCV-like boundary) ----
      // 1) Exchange with bulk gas ONLY at the left pore mouth (c === 1)
      for (let m = 0; m < nMouth; m++) {
        const idx = this.mouthIndices[(Math.random() * nMouth) | 0];
        const r = (idx / L) | 0;
        const c = idx - r * L;
        const nnGas = countNeighborGas(this.diffOcc, r, c, L);
        const bindE = -(this.wallAdjMask[idx] ? epsWall : 0) - nnGas * epsGG;
        if (this.diffOcc[idx] === 0) {
          const pAcc = z * Math.exp(-bindE / RT);
          if (pAcc >= 1 || Math.random() < pAcc) {
            this.diffOcc[idx] = 1;
            if (dFlashes.length < 16) dFlashes.push({ idx, kind: 'insert' });
          }
        } else if (this.diffOcc[idx] === 1) {
          const pAcc = (1 / z) * Math.exp(bindE / RT);
          if (pAcc >= 1 || Math.random() < pAcc) {
            this.diffOcc[idx] = 0;
            if (dFlashes.length < 16) dFlashes.push({ idx, kind: 'delete' });
          }
        }
      }

      // 2) Thermally activated site-to-site surface/pore diffusion inside nanopore
      const hopAttempts = Math.floor(nPore * 1.1);
      for (let h = 0; h < hopAttempts; h++) {
        const idx = this.poreIndices[(Math.random() * nPore) | 0];
        if (this.diffOcc[idx] !== 1) continue;
        const r = (idx / L) | 0;
        const c = idx - r * L;
        const [dr, dc] = dirs[(Math.random() * 4) | 0];
        const nr = r + dr;
        const nc = c + dc;
        const nIdx = nr * L + nc;
        if (this.diffOcc[nIdx] !== 0) continue;

        const eOld = -(this.wallAdjMask[idx] ? epsWall : 0) - countNeighborGas(this.diffOcc, r, c, L) * epsGG;
        this.diffOcc[idx] = 0;
        const eNew = -(this.wallAdjMask[nIdx] ? epsWall : 0) - countNeighborGas(this.diffOcc, nr, nc, L) * epsGG;
        // Activation barrier slows desorption from strong wall sites (realistic surface-diffusion trapping!)
        const dE = eNew - eOld;
        const barrierScale = this.wallAdjMask[idx] && !this.wallAdjMask[nIdx] ? 0.55 : 0.45;
        const pHop = dE <= 0 ? 0.85 : Math.exp((-dE * barrierScale) / RT);
        if (Math.random() < pHop) {
          this.diffOcc[nIdx] = 1;
          if (dFlashes.length < 16) dFlashes.push({ idx: nIdx, kind: 'move' });
        } else {
          this.diffOcc[idx] = 1;
        }
      }

      this.stepCount++;
      const { loading: gL } = this.measureOcc(this.gcmcOcc);
      const { loading: dL } = this.measureOcc(this.diffOcc);
      this.history.push({
        step: this.stepCount,
        gcmcLoading: gL,
        diffLoading: dL,
        pressureBar: this.params.pressureBar,
      });
      if (this.history.length > 160) {
        this.history.shift();
      }
    }

    this.lastGcmcFlashes = gFlashes;
    this.lastDiffFlashes = dFlashes;
  }

  private measureOcc(occ: Uint8Array) {
    let count = 0;
    let wallCount = 0;
    let wallSites = 0;
    for (const idx of this.poreIndices) {
      if (occ[idx] === 1) count++;
      if (this.wallAdjMask[idx]) {
        wallSites++;
        if (occ[idx] === 1) wallCount++;
      }
    }
    return {
      loading: this.poreIndices.length > 0 ? count / this.poreIndices.length : 0,
      wallFrac: wallSites > 0 ? wallCount / wallSites : 0,
    };
  }

  getSnapshot(): TransientSnapshot {
    const L = this.size;
    const gM = this.measureOcc(this.gcmcOcc);
    const dM = this.measureOcc(this.diffOcc);

    const diffDepthProfile: number[] = [];
    for (let c = 1; c <= L - 2; c++) {
      let avail = 0;
      let filled = 0;
      for (let r = 1; r <= L - 2; r++) {
        const v = this.diffOcc[r * L + c];
        if (v !== 2) {
          avail++;
          if (v === 1) filled++;
        }
      }
      diffDepthProfile.push(avail > 0 ? filled / avail : 0);
    }

    return {
      size: L,
      step: this.stepCount,
      gcmcOcc: new Uint8Array(this.gcmcOcc),
      diffOcc: new Uint8Array(this.diffOcc),
      gcmcLoading: gM.loading,
      gcmcWallFrac: gM.wallFrac,
      diffLoading: dM.loading,
      diffWallFrac: dM.wallFrac,
      diffDepthProfile,
      gcmcFlashes: this.lastGcmcFlashes,
      diffFlashes: this.lastDiffFlashes,
      insertCount: this.insertCount,
      deleteCount: this.deleteCount,
      moveCount: this.moveCount,
      history: [...this.history],
    };
  }
}

function runGCMCSinglePoint(params: GCMCParams, sweeps: number): {
  occ: Uint8Array;
  loadingFrac: number;
  wallFrac: number;
} {
  const L = 16;
  const geom: PoreGeometry = params.geometry ?? 'pillars';
  const { baseWall, poreIndices, wallAdjMask } = buildPoreTopology(L, geom);
  const occ = new Uint8Array(baseWall);

  const RT = R_KJ * params.tempK;
  const z = Math.max(1e-4, params.pressureBar / 12.0);
  const epsWall = params.wallAffinityKJ;
  const epsGG = params.gasGasAttrKJ;
  const nPore = poreIndices.length;

  let loadingAccum = 0;
  let samples = 0;
  const burnIn = Math.floor(sweeps * 0.45);

  for (let s = 0; s < sweeps; s++) {
    for (let step = 0; step < nPore; step++) {
      const idx = poreIndices[(Math.random() * nPore) | 0];
      const r = (idx / L) | 0;
      const c = idx - r * L;
      const nnGas = countNeighborGas(occ, r, c, L);
      const bindE = -(wallAdjMask[idx] ? epsWall : 0) - nnGas * epsGG;

      if (occ[idx] === 0) {
        const pAcc = z * Math.exp(-bindE / RT);
        if (pAcc >= 1 || Math.random() < pAcc) {
          occ[idx] = 1;
        }
      } else if (occ[idx] === 1) {
        const pAcc = (1 / z) * Math.exp(bindE / RT);
        if (pAcc >= 1 || Math.random() < pAcc) {
          occ[idx] = 0;
        }
      }
    }

    if (s >= burnIn) {
      let count = 0;
      for (const idx of poreIndices) {
        if (occ[idx] === 1) count++;
      }
      loadingAccum += count / nPore;
      samples++;
    }
  }

  let wallCount = 0;
  let wallSites = 0;
  for (const idx of poreIndices) {
    if (wallAdjMask[idx]) {
      wallSites++;
      if (occ[idx] === 1) wallCount++;
    }
  }

  return {
    occ,
    loadingFrac: samples > 0 ? loadingAccum / samples : 0,
    wallFrac: wallSites > 0 ? wallCount / wallSites : 0,
  };
}

export function simulateGCMC(params: GCMCParams): GCMCResult {
  const sw = params.sweeps ?? 90;
  const main = runGCMCSinglePoint(params, sw);

  const pressures = [0.05, 0.15, 0.35, 0.7, 1.2, 2.0, 3.2, 4.8, 6.5, 8.2, 10.0];
  const isotherm = pressures.map((p) => {
    const pt = runGCMCSinglePoint({ ...params, pressureBar: p }, Math.max(25, Math.round(sw * 0.5)));
    return { p, loading: pt.loadingFrac };
  });

  return {
    size: 16,
    occ: main.occ,
    loadingFrac: main.loadingFrac,
    wallFrac: main.wallFrac,
    isotherm,
  };
}
