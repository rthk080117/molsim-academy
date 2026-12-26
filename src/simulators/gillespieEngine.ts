/**
 * Exact Stochastic Simulation Algorithm (SSA) — Gillespie (1976) Direct Method (Eq. 27a–b)
 * J. Comput. Phys. 22(4), 403–434 (1976), DOI: 10.1016/0021-9991(76)90041-3
 *
 * Also illustrates the rejection-free event-driven kMC principle shared with
 * Bortz, Kalos, & Lebowitz (1975) Ten-Fold Way: Δt = -(1/a_tot) ln(r1).
 */

export type ReactionModelId = 'dimer' | 'consecutive' | 'enzyme' | 'lotka';

export interface GillespieParams {
  model: ReactionModelId;
  /** System volume / copy-number scale factor Ω (0.25 = nanoscale strong noise, 4.0 = near-ODE) */
  volumeScale: number;
  /** Multiplier on forward / primary reaction rate */
  rateMultiplier: number;
  /** Maximum simulation time */
  tMax: number;
  /** Number of independent stochastic trajectories to overlay (1–5) */
  numTrajectories: number;
  /** Deterministic seed for reproducible re-runs */
  seed: number;
}

export interface SpeciesMeta {
  key: string;
  label: string;
  color: string;
}

export interface ReactionChannelMeta {
  equation: string;
  rateLabel: string;
  initialPropensity: number;
  finalPropensity: number;
  firings: number;
}

export interface TimePoint {
  t: number;
  values: number[];
}

export interface GillespieResult {
  modelTitle: string;
  modelSummary: string;
  species: SpeciesMeta[];
  channels: ReactionChannelMeta[];
  primaryTrajectory: TimePoint[];
  extraTrajectories: TimePoint[][];
  odeTrajectory: TimePoint[];
  totalEvents: number;
  meanDeltaT: number;
  maxDeviationFromOde: number;
  extinctionDetected: boolean;
  tEnd: number;
  yMax: number;
}

interface InternalModelDef {
  title: string;
  summary: string;
  species: SpeciesMeta[];
  initCounts: (omega: number) => number[];
  channelEqs: string[];
  channelRateLabels: string[];
  propensities: (x: number[], omega: number, mult: number) => number[];
  /** Deterministic ODE derivatives dx/dt in count units (for direct visual comparison) */
  odeRates: (x: number[], omega: number, mult: number) => number[];
  stoichiometry: number[][];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return u <= 1e-12 ? 1e-12 : u;
  };
}

const MODELS: Record<ReactionModelId, InternalModelDef> = {
  dimer: {
    title: '可逆二量化反応（2A ⇌ B）',
    summary:
      'Gillespie (1976) の基本例。2分子衝突の組合せ数 h₁ = N_A(N_A − 1)/2 は離散数で正確であり、分子数が少ないほど決定論的 ODE（N_A²/2）との差と平衡ゆらぎが顕著になります。',
    species: [
      { key: 'A', label: '単量体 A', color: '#2563eb' },
      { key: 'B', label: '二量体 B', color: '#dc2626' },
    ],
    initCounts: (om) => [Math.max(6, Math.round(40 * om)), 0],
    channelEqs: ['2A → B（二量化）', 'B → 2A（解離）'],
    channelRateLabels: ['c₁ = k₁ / Ω', 'c₂ = k₂'],
    propensities: ([a, b], om, mult) => {
      const c1 = (0.045 * mult) / om;
      const c2 = 0.35;
      return [c1 * 0.5 * a * Math.max(0, a - 1), c2 * b];
    },
    odeRates: ([a, b], om, mult) => {
      const k1 = (0.045 * mult) / om;
      const k2 = 0.35;
      const v1 = 0.5 * k1 * a * a;
      const v2 = k2 * b;
      return [-2 * v1 + 2 * v2, v1 - v2];
    },
    stoichiometry: [
      [-2, 1],
      [2, -1],
    ],
  },
  consecutive: {
    title: '逐次反応（A → B → C）',
    summary:
      '中間体 B が一度ピークを迎えてから生成物 C へ転換する反応ネットワーク。棄却ゼロの直接法により、任意反応チャネル数 M でも 1 ステップわずか 2 個の乱数で厳密時間発展を追跡します。',
    species: [
      { key: 'A', label: '反応物 A', color: '#2563eb' },
      { key: 'B', label: '中間体 B', color: '#d97706' },
      { key: 'C', label: '生成物 C', color: '#059669' },
    ],
    initCounts: (om) => [Math.max(8, Math.round(50 * om)), 0, 0],
    channelEqs: ['A → B（生成）', 'B → C（消費）'],
    channelRateLabels: ['c₁ = 0.45·m', 'c₂ = 0.28'],
    propensities: ([a, b], _om, mult) => [0.45 * mult * a, 0.28 * b],
    odeRates: ([a, b], _om, mult) => {
      const v1 = 0.45 * mult * a;
      const v2 = 0.28 * b;
      return [-v1, v1 - v2, v2];
    },
    stoichiometry: [
      [-1, 1, 0],
      [0, -1, 1],
    ],
  },
  enzyme: {
    title: 'Michaelis–Menten 酵素反応（E + S ⇌ ES → E + P）',
    summary:
      '細胞内ナノ空間のように酵素分子数 E が数個〜十数個しかない系では、酵素-基質複合体 ES の 1 分子ごとの結合・解離が生成物 P の立ち上がりに離散的な確率ゆらぎを生み出します。',
    species: [
      { key: 'S', label: '基質 S', color: '#2563eb' },
      { key: 'ES', label: '複合体 ES', color: '#7c3aed' },
      { key: 'P', label: '生成物 P', color: '#059669' },
    ],
    // State vector: [S, ES, P, E] — we display first 3, keep E internally
    initCounts: (om) => [
      Math.max(10, Math.round(50 * om)),
      0,
      0,
      Math.max(3, Math.round(10 * om)),
    ],
    channelEqs: ['E + S → ES（結合）', 'ES → E + S（解離）', 'ES → E + P（触媒生成）'],
    channelRateLabels: ['c₁ = k_on / Ω', 'c₂ = k_off', 'c₃ = k_cat'],
    propensities: ([s, es, _p, e], om, mult) => [
      ((0.05 * mult) / om) * e * s,
      0.22 * es,
      0.42 * mult * es,
    ],
    odeRates: ([s, es, _p, e], om, mult) => {
      const v1 = ((0.05 * mult) / om) * e * s;
      const v2 = 0.22 * es;
      const v3 = 0.42 * mult * es;
      return [-v1 + v2, v1 - v2 - v3, v3, -v1 + v2 + v3];
    },
    stoichiometry: [
      [-1, 1, 0, -1],
      [1, -1, 0, 1],
      [0, -1, 1, 1],
    ],
  },
  lotka: {
    title: 'Lotka–Volterra 振動系（X → 2X, X+Y → 2Y, Y → ∅）',
    summary:
      'Gillespie (1976, 1977) の象徴的ベンチマーク。決定論的 ODE は永遠に規則正しく振動し続けますが、有限分子数の確率過程では振幅が大きく揺らぎ、Ω が小さいと「確率的絶滅」が起こります！',
    species: [
      { key: 'X', label: '種 X（被食 / 自触媒）', color: '#2563eb' },
      { key: 'Y', label: '種 Y（捕食 / 消費）', color: '#dc2626' },
    ],
    initCounts: (om) => [Math.max(10, Math.round(50 * om)), Math.max(8, Math.round(35 * om))],
    channelEqs: ['X → 2X（自己増殖）', 'X + Y → 2Y（転換）', 'Y → ∅（消滅）'],
    channelRateLabels: ['c₁ = 0.70·m', 'c₂ = 0.018 / Ω', 'c₃ = 0.75'],
    propensities: ([x, y], om, mult) => [
      0.7 * mult * x,
      (0.018 / om) * x * y,
      0.75 * y,
    ],
    odeRates: ([x, y], om, mult) => {
      const v1 = 0.7 * mult * x;
      const v2 = (0.018 / om) * x * y;
      const v3 = 0.75 * y;
      return [v1 - v2, v2 - v3];
    },
    stoichiometry: [
      [1, 0],
      [-1, 1],
      [0, -1],
    ],
  },
};

function runSingleGillespie(
  def: InternalModelDef,
  omega: number,
  mult: number,
  tMax: number,
  seed: number,
  maxEvents = 25000
): {
  points: TimePoint[];
  events: number;
  firings: number[];
  initialProps: number[];
  finalProps: number[];
  extinction: boolean;
  tEnd: number;
} {
  const rng = mulberry32(seed);
  const state = def.initCounts(omega).slice();
  const displayCount = def.species.length;
  const firings = new Array(def.channelEqs.length).fill(0);
  const initialProps = def.propensities(state, omega, mult);

  const rawPoints: TimePoint[] = [{ t: 0, values: state.slice(0, displayCount) }];
  let t = 0;
  let events = 0;
  let extinction = false;

  while (t < tMax && events < maxEvents) {
    const props = def.propensities(state, omega, mult);
    let aTot = 0;
    for (let i = 0; i < props.length; i++) aTot += props[i];

    if (aTot <= 1e-12) {
      rawPoints.push({ t: tMax, values: state.slice(0, displayCount) });
      t = tMax;
      break;
    }

    // Gillespie (1976) Direct Method Eq. (27a): τ = (1/a) ln(1/r₁)
    const r1 = rng();
    const tau = -Math.log(r1) / aTot;
    if (t + tau > tMax) {
      rawPoints.push({ t: tMax, values: state.slice(0, displayCount) });
      t = tMax;
      break;
    }
    t += tau;

    // Gillespie (1976) Direct Method Eq. (27b): select reaction μ with r₂ * a_tot
    const threshold = rng() * aTot;
    let accum = 0;
    let chosen = props.length - 1;
    for (let i = 0; i < props.length; i++) {
      accum += props[i];
      if (accum >= threshold) {
        chosen = i;
        break;
      }
    }

    const stoich = def.stoichiometry[chosen];
    for (let s = 0; s < state.length; s++) {
      state[s] = Math.max(0, state[s] + stoich[s]);
    }
    firings[chosen] += 1;
    events += 1;

    // Detect Lotka-Volterra extinction or explosive runaway (keep y-axis readable!)
    if (def.channelEqs.length === 3 && def.species.length === 2) {
      if (state[0] === 0 || state[1] === 0) {
        extinction = true;
      }
      if (state[0] > Math.max(160, 260 * omega)) {
        rawPoints.push({ t, values: state.slice(0, displayCount) });
        break;
      }
    }

    rawPoints.push({ t, values: state.slice(0, displayCount) });
  }

  const finalProps = def.propensities(state, omega, mult);

  // Downsample cleanly to <= 260 points for smooth crisp SVG rendering
  let points = rawPoints;
  if (rawPoints.length > 260) {
    const step = (rawPoints.length - 1) / 259;
    points = [];
    for (let i = 0; i < 260; i++) {
      points.push(rawPoints[Math.round(i * step)]);
    }
  }

  return { points, events, firings, initialProps, finalProps, extinction, tEnd: t };
}

function runDeterministicOde(
  def: InternalModelDef,
  omega: number,
  mult: number,
  tMax: number,
  steps = 220
): TimePoint[] {
  const displayCount = def.species.length;
  const x = def.initCounts(omega).slice();
  const dt = tMax / steps;
  const out: TimePoint[] = [{ t: 0, values: x.slice(0, displayCount) }];

  for (let n = 1; n <= steps; n++) {
    const k1 = def.odeRates(x, omega, mult);
    const x2 = x.map((v, i) => Math.max(0, v + 0.5 * dt * k1[i]));
    const k2 = def.odeRates(x2, omega, mult);
    const x3 = x.map((v, i) => Math.max(0, v + 0.5 * dt * k2[i]));
    const k3 = def.odeRates(x3, omega, mult);
    const x4 = x.map((v, i) => Math.max(0, v + dt * k3[i]));
    const k4 = def.odeRates(x4, omega, mult);

    for (let i = 0; i < x.length; i++) {
      x[i] = Math.max(0, x[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    out.push({ t: n * dt, values: x.slice(0, displayCount) });
  }
  return out;
}

export function simulateGillespie(params: GillespieParams): GillespieResult {
  const def = MODELS[params.model];
  const omega = Math.max(0.2, Math.min(5, params.volumeScale));
  const mult = Math.max(0.2, Math.min(3, params.rateMultiplier));
  const tMax = Math.max(2, Math.min(40, params.tMax));
  const nTraj = Math.max(1, Math.min(5, Math.round(params.numTrajectories)));

  const primary = runSingleGillespie(def, omega, mult, tMax, params.seed);
  const extraTrajectories: TimePoint[][] = [];
  let anyExtinction = primary.extinction;

  for (let k = 1; k < nTraj; k++) {
    const extra = runSingleGillespie(def, omega, mult, tMax, params.seed + k * 7919);
    extraTrajectories.push(extra.points);
    if (extra.extinction) anyExtinction = true;
  }

  const odeTrajectory = runDeterministicOde(def, omega, mult, primary.tEnd || tMax);

  // Compute max deviation between primary trajectory and ODE on first species
  let maxDev = 0;
  let yMax = 10;
  for (const pt of odeTrajectory) {
    for (const v of pt.values) if (v > yMax) yMax = v;
  }
  for (const pt of primary.points) {
    for (const v of pt.values) if (v > yMax) yMax = v;
    // Find nearest ODE point
    const idx = Math.min(
      odeTrajectory.length - 1,
      Math.max(0, Math.round((pt.t / (primary.tEnd || tMax)) * (odeTrajectory.length - 1)))
    );
    const odePt = odeTrajectory[idx];
    for (let s = 0; s < pt.values.length; s++) {
      const d = Math.abs(pt.values[s] - odePt.values[s]);
      if (d > maxDev) maxDev = d;
    }
  }
  for (const tr of extraTrajectories) {
    for (const pt of tr) {
      for (const v of pt.values) if (v > yMax) yMax = v;
    }
  }

  const channels: ReactionChannelMeta[] = def.channelEqs.map((equation, idx) => ({
    equation,
    rateLabel: def.channelRateLabels[idx],
    initialPropensity: primary.initialProps[idx] ?? 0,
    finalPropensity: primary.finalProps[idx] ?? 0,
    firings: primary.firings[idx] ?? 0,
  }));

  return {
    modelTitle: def.title,
    modelSummary: def.summary,
    species: def.species,
    channels,
    primaryTrajectory: primary.points,
    extraTrajectories,
    odeTrajectory,
    totalEvents: primary.events,
    meanDeltaT: primary.events > 0 ? primary.tEnd / primary.events : 0,
    maxDeviationFromOde: maxDev,
    extinctionDetected: anyExtinction,
    tEnd: primary.tEnd || tMax,
    yMax: Math.ceil(yMax * 1.12),
  };
}
