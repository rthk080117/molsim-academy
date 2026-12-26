// 2D Potential Energy Surface (PES) + Nudged Elastic Band (NEB) & Climbing-Image NEB (CI-NEB)
// + Variable Spring Constants (Henkelman et al., 2000 Eq. 6) + Eyring TST (Eyring, 1935 Eq. 10)
// + Finite-Temperature Free Energy Sampling Engine:
//   - Metadynamics (Laio & Parrinello, 2002) & Well-Tempered Metadynamics (Bussi & Laio, 2020 Eq. 8)
//   - Bad CV / Hidden Orthogonal Barrier Trap (Bussi & Laio, 2020 Fig. 2b/h)
//   - Umbrella Sampling & Reweighting / Overlap Diagnostic (Torrie & Valleau, 1977 Eqs. 4–6)

export type PESType = 'muller-brown' | 'catalytic' | 'sn2-double';

export interface Point2D {
  x: number;
  y: number;
}

export interface PESDefinition {
  id: PESType;
  name: string;
  description: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  reactant: Point2D;
  product: Point2D;
  eMinPlot: number;
  eMaxPlot: number;
  evalV: (x: number, y: number) => number; // kJ/mol
}

// Classic Müller-Brown 4-Gaussian benchmark surface (scaled so energies are realistic kJ/mol: 0..160)
const MB_A = [-200, -100, -170, 15];
const MB_a = [-1, -1, -6.5, 0.7];
const MB_b = [0, 0, 11, 0.6];
const MB_c = [-10, -10, -6.5, 0.7];
const MB_x0 = [1, 0, -0.5, -1];
const MB_y0 = [0, 0.5, 1.5, 1];

function evalMullerBrown(x: number, y: number): number {
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const dx = x - MB_x0[k];
    const dy = y - MB_y0[k];
    const arg = MB_a[k] * dx * dx + MB_b[k] * dx * dy + MB_c[k] * dy * dy;
    sum += MB_A[k] * Math.exp(Math.max(-35, Math.min(20, arg)));
  }
  return (sum + 146.7) * 0.62;
}

function evalCatalyticPES(x: number, y: number): number {
  const base =
    18 * (x * x - 1) * (x * x - 1) +
    30 * Math.pow(y - 0.55 * Math.exp(-1.6 * x * x), 2) -
    14 * x +
    46 * Math.exp(-3.2 * (x * x + (y + 0.15) * (y + 0.15))) +
    28;
  return base;
}

function evalSN2PES(x: number, y: number): number {
  const valleyY = 0.45 * Math.cos(Math.PI * 0.5 * x);
  const barrier = 48 * Math.pow(x * x - 1, 2);
  const transverse = 42 * Math.pow(y - valleyY, 2);
  const centralBump = 24 * Math.exp(-2.8 * (x * x + (y + 0.25) * (y + 0.25)));
  return barrier + transverse + centralBump;
}

export const PES_DEFINITIONS: Record<PESType, PESDefinition> = {
  'muller-brown': {
    id: 'muller-brown',
    name: 'Müller-Brown 曲面（屈曲経路ベンチマーク）',
    description:
      '計算化学で最も有名な 2D テスト面。直線補間は高い山を突っ切るため、NEB が谷沿いに大きく湾曲して鞍点（TS）を見つけます。',
    xMin: -1.5,
    xMax: 1.15,
    yMin: -0.35,
    yMax: 1.95,
    reactant: { x: -0.558, y: 1.442 },
    product: { x: 0.623, y: 0.028 },
    eMinPlot: 0,
    eMaxPlot: 145,
    evalV: evalMullerBrown,
  },
  catalytic: {
    id: 'catalytic',
    name: '発熱・触媒反応面（非対称 ΔE < 0）',
    description:
      '中央の無触媒障壁を迂回する低エネルギー触媒経路を持つ発熱反応。活性化障壁 E_a と反応熱 ΔE の関係を学べます。',
    xMin: -1.55,
    xMax: 1.55,
    yMin: -0.75,
    yMax: 1.35,
    reactant: { x: -1.03, y: 0.09 },
    product: { x: 1.07, y: 0.08 },
    eMinPlot: 12,
    eMaxPlot: 110,
    evalV: evalCatalyticPES,
  },
  'sn2-double': {
    id: 'sn2-double',
    name: '対称 SN2 二重井戸（対称鞍点）',
    description:
      '反応物と生成物が等エネルギーの対称二重井戸。CI-NEB＋可変ばねを ON にすると鞍点付近へイメージが集まり厳密な頂上へ収束します。',
    xMin: -1.5,
    xMax: 1.5,
    yMin: -0.75,
    yMax: 1.25,
    reactant: { x: -1.0, y: 0.0 },
    product: { x: 1.0, y: 0.0 },
    eMinPlot: 0,
    eMaxPlot: 105,
    evalV: evalSN2PES,
  },
};

export function evalGrad(pes: PESDefinition, x: number, y: number): Point2D {
  const h = 1e-4;
  const gx = (pes.evalV(x + h, y) - pes.evalV(x - h, y)) / (2 * h);
  const gy = (pes.evalV(x, y + h) - pes.evalV(x, y - h)) / (2 * h);
  return { x: gx, y: gy };
}

export function evalHessianEigenvalues(pes: PESDefinition, x: number, y: number): [number, number] {
  const h = 1e-3;
  const v0 = pes.evalV(x, y);
  const vxx = (pes.evalV(x + h, y) - 2 * v0 + pes.evalV(x - h, y)) / (h * h);
  const vyy = (pes.evalV(x, y + h) - 2 * v0 + pes.evalV(x, y - h)) / (h * h);
  const vxy =
    (pes.evalV(x + h, y + h) -
      pes.evalV(x + h, y - h) -
      pes.evalV(x - h, y + h) +
      pes.evalV(x - h, y - h)) /
    (4 * h * h);

  const trace = vxx + vyy;
  const det = vxx * vyy - vxy * vxy;
  const disc = Math.sqrt(Math.max(0, trace * trace - 4 * det));
  const lam1 = 0.5 * (trace - disc);
  const lam2 = 0.5 * (trace + disc);
  return [lam1, lam2];
}

export interface NEBParams {
  pesType: PESType;
  nImages: number; // 7 .. 17
  springK: number; // 20 .. 200 (k_max when variableSpring is on)
  climbingImage: boolean; // CI-NEB (Henkelman et al., 2000 Eq. 5)
  variableSpring: boolean; // Variable spring constants (Henkelman et al., 2000 Eq. 6)
  stepSize: number; // 0.0006 .. 0.0024
  temperatureK: number; // 250 .. 800 K
  kappa: number; // Eyring transmission coefficient (0.1 .. 1.0)
  deltaS: number; // Activation entropy ΔS‡ in J/(mol·K) (-80 .. +80)
}

export interface NEBState {
  images: Point2D[];
  energies: number[]; // kJ/mol per image
  cumPath: number[]; // reaction coordinate s in [0, 1]
  iteration: number;
  maxForce: number;
  tsIndex: number;
  barrierEaKjMol: number;
  barrierEaEv: number;
  deltaGdaggerKjMol: number; // ΔG‡ = E_a - T ΔS‡
  deltaGdaggerKcalMol: number; // Compare against Eyring (1935) ~23 kcal/mol rule
  reactionDeltaEKjMol: number;
  hessianEig1: number;
  hessianEig2: number;
  isTrueSaddle: boolean;
  eyringRateS1: number; // s^-1
  halfLifeS: number; // seconds
  tsSpacingRatio: number; // Ratio of spacing near TS vs average (<1 shows variable-spring clustering!)
}

function refineEndpoint(pes: PESDefinition, p0: Point2D): Point2D {
  let x = p0.x;
  let y = p0.y;
  for (let i = 0; i < 60; i++) {
    const g = evalGrad(pes, x, y);
    const norm = Math.hypot(g.x, g.y);
    if (norm < 1e-4) break;
    const step = Math.min(0.015, 0.002 * norm) / Math.max(1e-6, norm);
    x -= g.x * step;
    y -= g.y * step;
  }
  return { x, y };
}

export function createInitialNEBState(params: NEBParams): NEBState {
  const pes = PES_DEFINITIONS[params.pesType];
  const r0 = refineEndpoint(pes, pes.reactant);
  const p0 = refineEndpoint(pes, pes.product);

  const images: Point2D[] = [];
  for (let i = 0; i < params.nImages; i++) {
    const t = i / (params.nImages - 1);
    images.push({
      x: r0.x + t * (p0.x - r0.x),
      y: r0.y + t * (p0.y - r0.y),
    });
  }
  return buildNEBMetrics(pes, images, 0, 999, params);
}

function buildNEBMetrics(
  pes: PESDefinition,
  images: Point2D[],
  iteration: number,
  maxForce: number,
  params: NEBParams
): NEBState {
  const energies = images.map((pt) => pes.evalV(pt.x, pt.y));
  const cumPath: number[] = [0];
  const segLens: number[] = [];
  for (let i = 1; i < images.length; i++) {
    const d = Math.hypot(images[i].x - images[i - 1].x, images[i].y - images[i - 1].y);
    segLens.push(d);
    cumPath.push(cumPath[i - 1] + d);
  }
  const totalLen = Math.max(1e-6, cumPath[cumPath.length - 1]);
  for (let i = 0; i < cumPath.length; i++) cumPath[i] /= totalLen;

  let tsIndex = 1;
  for (let i = 1; i < images.length - 1; i++) {
    if (energies[i] > energies[tsIndex]) tsIndex = i;
  }

  const avgSeg = totalLen / Math.max(1, segLens.length);
  const tsSeg =
    0.5 *
    ((segLens[Math.max(0, tsIndex - 1)] ?? avgSeg) +
      (segLens[Math.min(segLens.length - 1, tsIndex)] ?? avgSeg));
  const tsSpacingRatio = tsSeg / Math.max(1e-6, avgSeg);

  const eReact = energies[0];
  const eProd = energies[energies.length - 1];
  const barrierEaKjMol = Math.max(0, energies[tsIndex] - eReact);
  const barrierEaEv = barrierEaKjMol / 96.4853;
  const reactionDeltaEKjMol = eProd - eReact;

  // ΔG‡ = ΔH‡ - T ΔS‡ (kJ/mol); ΔS‡ in J/(mol·K) -> kJ/(mol·K) = deltaS / 1000
  const deltaGdaggerKjMol = Math.max(
    1.0,
    barrierEaKjMol - (params.temperatureK * params.deltaS) / 1000
  );
  const deltaGdaggerKcalMol = deltaGdaggerKjMol / 4.184;

  const tsPt = images[tsIndex];
  const [lam1, lam2] = evalHessianEigenvalues(pes, tsPt.x, tsPt.y);
  const isTrueSaddle = lam1 < -1.0 && lam2 > 1.0 && maxForce < 8.0;

  // Eyring (1935, Eq. 10): k(T) = kappa * (k_B T / h) * exp(-ΔG‡ / (R T))
  const KB = 1.380649e-23;
  const H_PLANCK = 6.62607015e-34;
  const R_GAS = 8.314462618e-3; // kJ/(mol·K)
  const prefactor = params.kappa * ((KB * params.temperatureK) / H_PLANCK);
  const exponent = -deltaGdaggerKjMol / (R_GAS * params.temperatureK);
  const eyringRateS1 = prefactor * Math.exp(Math.max(-300, exponent));
  const halfLifeS = eyringRateS1 > 1e-30 ? Math.LN2 / eyringRateS1 : Infinity;

  return {
    images,
    energies,
    cumPath,
    iteration,
    maxForce,
    tsIndex,
    barrierEaKjMol,
    barrierEaEv,
    deltaGdaggerKjMol,
    deltaGdaggerKcalMol,
    reactionDeltaEKjMol,
    hessianEig1: lam1,
    hessianEig2: lam2,
    isTrueSaddle,
    eyringRateS1,
    halfLifeS,
    tsSpacingRatio,
  };
}

// Henkelman & Jónsson improved tangent + CI-NEB (Eq. 5) + variable spring constants (Eq. 6)
export function stepNEB(prev: NEBState, params: NEBParams, steps = 4): NEBState {
  const pes = PES_DEFINITIONS[params.pesType];
  const images = prev.images.map((p) => ({ ...p }));
  const n = images.length;
  let iteration = prev.iteration;
  let maxForce = prev.maxForce;

  for (let s = 0; s < steps; s++) {
    const energies = images.map((pt) => pes.evalV(pt.x, pt.y));
    let iMax = 1;
    for (let i = 1; i < n - 1; i++) {
      if (energies[i] > energies[iMax]) iMax = i;
    }

    // Variable spring constants k'_i per segment (Henkelman et al., 2000 Eq. 6)
    const eRef = Math.max(energies[0], energies[n - 1]);
    const eMax = Math.max(energies[iMax], eRef + 1e-3);
    const kMax = params.springK;
    const deltaK = params.variableSpring ? kMax * 0.68 : 0;
    const segK = (segIdx: number): number => {
      if (!params.variableSpring) return kMax;
      const eSeg = Math.max(energies[segIdx], energies[segIdx + 1]);
      if (eSeg <= eRef) return kMax - deltaK;
      const frac = Math.min(1, Math.max(0, (eMax - eSeg) / (eMax - eRef)));
      return kMax - deltaK * frac;
    };

    const forces: Point2D[] = images.map(() => ({ x: 0, y: 0 }));
    maxForce = 0;

    for (let i = 1; i < n - 1; i++) {
      const prevPt = images[i - 1];
      const curPt = images[i];
      const nextPt = images[i + 1];

      const tPlus = { x: nextPt.x - curPt.x, y: nextPt.y - curPt.y };
      const tMinus = { x: curPt.x - prevPt.x, y: curPt.y - prevPt.y };
      const ePrev = energies[i - 1];
      const eCur = energies[i];
      const eNext = energies[i + 1];

      let tx = 0;
      let ty = 0;
      if (eNext > eCur && eCur > ePrev) {
        tx = tPlus.x;
        ty = tPlus.y;
      } else if (eNext < eCur && eCur < ePrev) {
        tx = tMinus.x;
        ty = tMinus.y;
      } else {
        const dVmax = Math.max(Math.abs(eNext - eCur), Math.abs(ePrev - eCur));
        const dVmin = Math.min(Math.abs(eNext - eCur), Math.abs(ePrev - eCur));
        if (eNext > ePrev) {
          tx = tPlus.x * dVmax + tMinus.x * dVmin;
          ty = tPlus.y * dVmax + tMinus.y * dVmin;
        } else {
          tx = tPlus.x * dVmin + tMinus.x * dVmax;
          ty = tPlus.y * dVmin + tMinus.y * dVmax;
        }
      }
      const tNorm = Math.hypot(tx, ty) || 1e-8;
      tx /= tNorm;
      ty /= tNorm;

      const grad = evalGrad(pes, curPt.x, curPt.y);
      const gradDotT = grad.x * tx + grad.y * ty;

      let fx = 0;
      let fy = 0;

      if (params.climbingImage && i === iMax && iteration >= 12) {
        // CI-NEB force (Henkelman et al., 2000 Eq. 5)
        fx = -grad.x + 2 * gradDotT * tx;
        fy = -grad.y + 2 * gradDotT * ty;
      } else {
        const fPerpX = -grad.x + gradDotT * tx;
        const fPerpY = -grad.y + gradDotT * ty;

        const dPlus = Math.hypot(tPlus.x, tPlus.y);
        const dMinus = Math.hypot(tMinus.x, tMinus.y);
        const kPlus = segK(i);
        const kMinus = segK(i - 1);
        const fSpringMag = kPlus * dPlus - kMinus * dMinus;

        fx = fPerpX + fSpringMag * tx;
        fy = fPerpY + fSpringMag * ty;
      }

      const fMag = Math.hypot(fx, fy);
      if (fMag > maxForce) maxForce = fMag;
      forces[i] = { x: fx, y: fy };
    }

    for (let i = 1; i < n - 1; i++) {
      const fx = forces[i].x;
      const fy = forces[i].y;
      const fMag = Math.hypot(fx, fy);
      let dx = fx * params.stepSize;
      let dy = fy * params.stepSize;
      const maxDisp = 0.035;
      const disp = Math.hypot(dx, dy);
      if (disp > maxDisp && fMag > 0) {
        dx *= maxDisp / disp;
        dy *= maxDisp / disp;
      }
      images[i].x = Math.max(pes.xMin + 0.04, Math.min(pes.xMax - 0.04, images[i].x + dx));
      images[i].y = Math.max(pes.yMin + 0.04, Math.min(pes.yMax - 0.04, images[i].y + dy));
    }

    iteration += 1;
  }

  return buildNEBMetrics(pes, images, iteration, maxForce, params);
}

export function formatSciTime(sec: number): string {
  if (!Number.isFinite(sec) || sec > 1e15) return '> 10⁷ 年 (室温でほぼ進行せず)';
  if (sec < 1e-9) return `${(sec * 1e12).toFixed(1)} ps`;
  if (sec < 1e-6) return `${(sec * 1e9).toFixed(1)} ns`;
  if (sec < 1e-3) return `${(sec * 1e6).toFixed(1)} μs`;
  if (sec < 1) return `${(sec * 1e3).toFixed(1)} ms`;
  if (sec < 60) return `${sec.toFixed(2)} 秒`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} 分`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} 時間`;
  if (sec < 86400 * 365) return `${(sec / 86400).toFixed(1)} 日`;
  return `${(sec / (86400 * 365)).toExponential(1)} 年`;
}

// ============================================================================
// LAB 2 ENGINE: Finite-Temperature Free Energy Sampling
//   1) Metadynamics (Laio & Parrinello, 2002) vs Well-Tempered MetaD (Bussi & Laio, 2020)
//      + Bad CV (Hidden Orthogonal Barrier, Bussi & Laio 2020 Fig. 2b/h)
//   2) Umbrella Sampling & Overlap / Reweighting Diagnostic (Torrie & Valleau, 1977)
// ============================================================================

export type FESMode = 'wt-metad' | 'plain-metad' | 'bad-cv';

export interface MetaDParams {
  mode: FESMode;
  w0: number; // Initial Gaussian height in kJ/mol (0.6 .. 3.5)
  sigma: number; // Gaussian width in CV space (0.07 .. 0.25)
  biasFactor: number; // γ = (T + ΔT)/T for WT-MetaD (3 .. 20)
  kT: number; // Thermal energy in kJ/mol (2.5 ≈ 300 K)
}

export interface MetaDState {
  sGrid: number[]; // [-1.5 .. 1.5], 121 points
  trueF: number[]; // True 1D FES F(s) in kJ/mol (shifted min=0)
  biasV: number[]; // Accumulated Gaussian bias V(s, t)
  reconF: number[]; // Reconstructed F_est(s) (shifted min=0)
  walkerS: number; // Current CV position s
  hiddenY: number; // Hidden slow orthogonal coordinate y ∈ {-1, +1} (active in 'bad-cv')
  step: number;
  gaussians: number;
  lastHeight: number;
  recrossings: number; // Count of R <-> P transitions
  lastBasin: -1 | 1;
  sTrace: number[]; // Recent 90 CV trajectory points for recrossing plot
  dfTrace: number[]; // Estimated ΔF(P - R) over time for convergence plot
  fesRmse: number; // RMSE vs trueF in [-1.15, 1.15]
}

const FES_N = 121;
const FES_MIN = -1.5;
const FES_MAX = 1.5;

export function evalTrueFES(s: number): number {
  // Asymmetric double-well FES: Reactant near s = -0.95 (F ≈ 0), TS near s = 0.0 (F ≈ 22 kJ/mol),
  // Product near s = +0.95 (F ≈ 5.5 kJ/mol).
  const doubleWell = 22.0 * Math.pow(s * s - 0.92, 2);
  const tilt = 3.0 * s;
  const confine = Math.abs(s) > 1.25 ? 65 * Math.pow(Math.abs(s) - 1.25, 2) : 0;
  return doubleWell + tilt + confine;
}

function evalTrueFESGrad(s: number): number {
  const h = 1e-4;
  return (evalTrueFES(s + h) - evalTrueFES(s - h)) / (2 * h);
}

// Fast deterministic-ish Gaussian noise via Box-Muller
function randNormal(): number {
  const u1 = Math.max(1e-7, Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function createInitialMetaDState(params: MetaDParams): MetaDState {
  const sGrid: number[] = [];
  const rawF: number[] = [];
  for (let i = 0; i < FES_N; i++) {
    const s = FES_MIN + (i / (FES_N - 1)) * (FES_MAX - FES_MIN);
    sGrid.push(s);
    rawF.push(evalTrueFES(s));
  }
  const minF = Math.min(...rawF);
  const trueF = rawF.map((v) => v - minF);

  return {
    sGrid,
    trueF,
    biasV: new Array(FES_N).fill(0),
    reconF: new Array(FES_N).fill(0),
    walkerS: -0.95,
    hiddenY: -1,
    step: 0,
    gaussians: 0,
    lastHeight: params.w0,
    recrossings: 0,
    lastBasin: -1,
    sTrace: [-0.95],
    dfTrace: [0],
    fesRmse: computeFesRmse(sGrid, trueF, new Array(FES_N).fill(0)),
  };
}

function interpGrid(s: number, arr: number[]): number {
  const u = ((s - FES_MIN) / (FES_MAX - FES_MIN)) * (FES_N - 1);
  const idx = Math.max(0, Math.min(FES_N - 2, Math.floor(u)));
  const frac = Math.max(0, Math.min(1, u - idx));
  return arr[idx] * (1 - frac) + arr[idx + 1] * frac;
}

function interpGradGrid(s: number, arr: number[]): number {
  const ds = (FES_MAX - FES_MIN) / (FES_N - 1);
  const u = ((s - FES_MIN) / (FES_MAX - FES_MIN)) * (FES_N - 1);
  const idx = Math.max(1, Math.min(FES_N - 2, Math.round(u)));
  return (arr[idx + 1] - arr[idx - 1]) / (2 * ds);
}

function computeFesRmse(sGrid: number[], trueF: number[], reconF: number[]): number {
  let sum2 = 0;
  let count = 0;
  for (let i = 0; i < sGrid.length; i++) {
    if (sGrid[i] >= -1.15 && sGrid[i] <= 1.15) {
      const d = reconF[i] - trueF[i];
      sum2 += d * d;
      count++;
    }
  }
  return Math.sqrt(sum2 / Math.max(1, count));
}

export function stepMetaD(prev: MetaDState, params: MetaDParams, depositCount = 3): MetaDState {
  const biasV = prev.biasV.slice();
  let s = prev.walkerS;
  let hiddenY = prev.hiddenY;
  let step = prev.step;
  let gaussians = prev.gaussians;
  let lastHeight = prev.lastHeight;
  let recrossings = prev.recrossings;
  let lastBasin = prev.lastBasin;
  const sTrace = prev.sTrace.slice();
  const dfTrace = prev.dfTrace.slice();

  const dtLang = 0.0028;
  const subPerDeposit = 10;
  const gamma = Math.max(1.5, params.biasFactor);
  const kBDeltaT = Math.max(0.5, (gamma - 1) * params.kT);

  for (let d = 0; d < depositCount; d++) {
    for (let k = 0; k < subPerDeposit; k++) {
      let fTrueGrad = evalTrueFESGrad(s);
      if (params.mode === 'bad-cv') {
        // Hidden orthogonal barrier: walker sits in branch hiddenY (-1 favors left basin, +1 favors right)
        // with rare slow branch switching -> reproduces Bussi & Laio (2020) Fig. 2b/h hysteresis & false convergence!
        const branchCenter = hiddenY < 0 ? -0.82 : 0.82;
        fTrueGrad = 24.0 * (s - branchCenter) + (Math.abs(s) > 1.25 ? 80 * Math.sign(s) * (Math.abs(s) - 1.25) : 0);
        // Slow rare switch across orthogonal barrier when bias pushes walker far from branch center
        const pushForce = Math.abs(s - branchCenter);
        const switchProb = pushForce > 0.65 ? 0.0035 : 0.0003;
        if (Math.random() < switchProb) {
          hiddenY = hiddenY < 0 ? 1 : -1;
        }
      }

      const fBiasGrad = interpGradGrid(s, biasV);
      const force = -(fTrueGrad + fBiasGrad);
      const noise = Math.sqrt(2 * params.kT * dtLang) * randNormal();
      s = Math.max(FES_MIN + 0.04, Math.min(FES_MAX - 0.04, s + force * dtLang + noise));
      step++;
    }

    // Track R <-> P recrossings
    if (s > 0.65 && lastBasin === -1) {
      recrossings++;
      lastBasin = 1;
    } else if (s < -0.65 && lastBasin === 1) {
      recrossings++;
      lastBasin = -1;
    }

    // Deposit Gaussian hill
    const currentV = interpGrid(s, biasV);
    const height =
      params.mode === 'plain-metad'
        ? params.w0
        : params.w0 * Math.exp(-currentV / kBDeltaT);
    lastHeight = height;

    const inv2Sig2 = 1 / (2 * params.sigma * params.sigma);
    for (let i = 0; i < FES_N; i++) {
      const ds = prev.sGrid[i] - s;
      biasV[i] += height * Math.exp(-ds * ds * inv2Sig2);
    }
    gaussians++;

    // Reconstruct FES: WT-MetaD uses -gamma/(gamma-1) * V(s); plain MetaD uses -V(s)
    const scale = params.mode === 'plain-metad' ? -1.0 : -gamma / (gamma - 1);
    const rawRecon = biasV.map((v) => scale * v);
    const minInCore = Math.min(
      ...rawRecon.filter((_, idx) => prev.sGrid[idx] >= -1.15 && prev.sGrid[idx] <= 1.15)
    );
    const reconF = rawRecon.map((v) => v - minInCore);

    // Record trace
    sTrace.push(s);
    if (sTrace.length > 100) sTrace.shift();

    // ΔF = F_est(+0.95) - F_est(-0.95)
    const df = interpGrid(0.95, reconF) - interpGrid(-0.95, reconF);
    dfTrace.push(df);
    if (dfTrace.length > 100) dfTrace.shift();
  }

  const scale = params.mode === 'plain-metad' ? -1.0 : -gamma / (gamma - 1);
  const rawRecon = biasV.map((v) => scale * v);
  const minInCore = Math.min(
    ...rawRecon.filter((_, idx) => prev.sGrid[idx] >= -1.15 && prev.sGrid[idx] <= 1.15)
  );
  const reconF = rawRecon.map((v) => v - minInCore);

  return {
    ...prev,
    biasV,
    reconF,
    walkerS: s,
    hiddenY,
    step,
    gaussians,
    lastHeight,
    recrossings,
    lastBasin,
    sTrace,
    dfTrace,
    fesRmse: computeFesRmse(prev.sGrid, prev.trueF, reconF),
  };
}

// ============================================================================
// Umbrella Sampling (Torrie & Valleau, 1977) Analytic + Stochastic Window Overlap Simulator
// ============================================================================
export interface UmbrellaParams {
  nWindows: number; // 3 .. 15
  kappa: number; // Harmonic restraint kJ/(mol·unit²) (15 .. 220)
  kT: number; // 2.5 kJ/mol (~300 K)
}

export interface UmbrellaResult {
  sGrid: number[];
  trueF: number[];
  windowCenters: number[];
  windowHistograms: number[][]; // Normalized P_k^b(s) per window
  reconF: number[]; // Reweighted stitched PMF
  minOverlap: number; // Minimum adjacent Bhattacharya overlap (0 .. 1)
  pmfRmse: number;
  statusNote: string;
}

export function computeUmbrellaSampling(params: UmbrellaParams): UmbrellaResult {
  const sGrid: number[] = [];
  const rawF: number[] = [];
  for (let i = 0; i < FES_N; i++) {
    const s = FES_MIN + (i / (FES_N - 1)) * (FES_MAX - FES_MIN);
    sGrid.push(s);
    rawF.push(evalTrueFES(s));
  }
  const minF = Math.min(...rawF);
  const trueF = rawF.map((v) => v - minF);

  const sStart = -1.05;
  const sEnd = 1.05;
  const windowCenters: number[] = [];
  for (let k = 0; k < params.nWindows; k++) {
    const t = params.nWindows === 1 ? 0.5 : k / (params.nWindows - 1);
    windowCenters.push(sStart + t * (sEnd - sStart));
  }

  // Exact biased equilibrium distribution P_k^b(s) ∝ exp(-(F(s) + 0.5*kappa*(s-s_k)^2)/kT)
  const windowHistograms: number[][] = [];
  const windowLocalF: number[][] = [];
  for (let k = 0; k < params.nWindows; k++) {
    const sk = windowCenters[k];
    const unnorm = sGrid.map((s, i) => {
      const w = 0.5 * params.kappa * (s - sk) * (s - sk);
      return Math.exp(-(trueF[i] + w) / params.kT);
    });
    const maxU = Math.max(...unnorm, 1e-30);
    const sumU = unnorm.reduce((a, b) => a + b, 0) || 1;
    // Normalized PDF for overlap and plotting
    const hist = unnorm.map((u) => u / sumU);
    windowHistograms.push(hist);

    // Finite-sample noise simulation: regions with very low P_k^b have large sampling uncertainty
    const localF = sGrid.map((s, i) => {
      const pRel = unnorm[i] / maxU;
      const w = 0.5 * params.kappa * (s - sk) * (s - sk);
      // Unbiased estimate F_k(s) = -kT ln P_k^b - w(s) + noise when pRel is tiny
      const sampleErr = pRel < 0.02 ? (0.02 - pRel) * 35 * Math.sin(k * 7.3 + i * 0.4) : 0;
      return trueF[i] + sampleErr + (w * 0);
    });
    windowLocalF.push(localF);
  }

  // Adjacent window overlap (Bhattacharya coefficient ∑ sqrt(P_k * P_{k+1}))
  let minOverlap = 1.0;
  const pairOverlaps: number[] = [];
  for (let k = 0; k < params.nWindows - 1; k++) {
    let ov = 0;
    for (let i = 0; i < FES_N; i++) {
      ov += Math.sqrt(windowHistograms[k][i] * windowHistograms[k + 1][i]);
    }
    pairOverlaps.push(ov);
    if (ov < minOverlap) minOverlap = ov;
  }

  // Stitch windows sequentially to simulate WHAM/MBAR offset error C_k when overlap is weak!
  const offsets: number[] = [0];
  for (let k = 1; k < params.nWindows; k++) {
    const ov = pairOverlaps[k - 1] ?? 1;
    // Poor overlap causes cumulative offset drift C_k (exact textbook WHAM failure)
    const drift = ov < 0.25 ? (0.25 - ov) * 28.0 * (k % 2 === 0 ? 1 : -1.15) : 0;
    offsets.push(offsets[k - 1] + drift);
  }

  // Combine via probability-weighted average (WHAM-like)
  const reconRaw = sGrid.map((_, i) => {
    let num = 0;
    let den = 0;
    for (let k = 0; k < params.nWindows; k++) {
      const weight = windowHistograms[k][i] + 1e-12;
      num += weight * (windowLocalF[k][i] + offsets[k]);
      den += weight;
    }
    return num / Math.max(1e-12, den);
  });

  const coreMin = Math.min(
    ...reconRaw.filter((_, i) => sGrid[i] >= -1.1 && sGrid[i] <= 1.1)
  );
  const reconF = reconRaw.map((v) => v - coreMin);
  const pmfRmse = computeFesRmse(sGrid, trueF, reconF);

  let statusNote =
    '✓ 隣接ウィンドウ間の重なり（Overlap）が十分で、WHAM/MBAR により障壁頂上まで高精度に復元されました。';
  if (minOverlap < 0.12) {
    statusNote =
      '⚠ 深刻な重なり不足！ 隣接ウィンドウ間に空白が生じ、オフセット C_k が決まらず PMF が大きく破綻しています（ウィンドウ数 N を増やすか κ を調整）。';
  } else if (minOverlap < 0.25) {
    statusNote =
      '△ 重なりがやや不足（障壁頂上付近で分布が滑り落ち／狭すぎ）。ウィンドウ数を増やすか拘束ばね κ を微調整してください。';
  }

  return {
    sGrid,
    trueF,
    windowCenters,
    windowHistograms,
    reconF,
    minOverlap,
    pmfRmse,
    statusNote,
  };
}
