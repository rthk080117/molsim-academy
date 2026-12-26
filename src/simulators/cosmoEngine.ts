export interface CosmoMolecule {
  id: string;
  name: string;
  formula: string;
  category: string;
  description: string;
  area: number; // COSMO surface area (A^2)
  volume: number; // COSMO cavity volume (A^3)
  color: string;
  // Gaussian components [center (e/A^2), width (e/A^2), weight]
  peaks: [number, number, number][];
}

export type CosmoModelType = 'cosmo-rs' | 'cosmo-sac';

// 51 grid points from -0.025 to +0.025 e/A^2 (step 0.001)
export const SIGMA_GRID: number[] = Array.from(
  { length: 51 },
  (_, i) => Number((-0.025 + i * 0.001).toFixed(4))
);

export const COSMO_MOLECULES: CosmoMolecule[] = [
  {
    id: 'water',
    name: '水',
    formula: 'H₂O',
    category: 'プロトン性強極性',
    description:
      '強い水素結合ドナー（H側: σ < 0）と強いアクセプタ（O側: σ > 0）の両方を対称に持つ代表的極性溶媒。',
    area: 43.2,
    volume: 25.8,
    color: '#0ea5e9',
    peaks: [
      [-0.0155, 0.0028, 0.34],
      [0.0160, 0.0029, 0.36],
      [0.0, 0.0048, 0.30],
    ],
  },
  {
    id: 'ethanol',
    name: 'エタノール',
    formula: 'C₂H₅OH',
    category: '両親媒性・プロトン性',
    description:
      '中央の非極性エチル基と両端の -OH 水素結合領域を併せ持ち、水とも有機溶媒ともよく混ざります。',
    area: 87.5,
    volume: 67.4,
    color: '#10b981',
    peaks: [
      [-0.0145, 0.0025, 0.14],
      [-0.0032, 0.0032, 0.38],
      [0.0028, 0.0030, 0.31],
      [0.0155, 0.0026, 0.17],
    ],
  },
  {
    id: 'acetone',
    name: 'アセトン',
    formula: '(CH₃)₂CO',
    category: '非プロトン性極性（アクセプタ型）',
    description:
      'カルボニル酸素が明確な水素結合アクセプタ（σ > 0）を示す一方、強いドナーを持たないのが特徴です。',
    area: 98.0,
    volume: 79.2,
    color: '#f59e0b',
    peaks: [
      [-0.0055, 0.0030, 0.42],
      [0.0015, 0.0030, 0.34],
      [0.0135, 0.0025, 0.24],
    ],
  },
  {
    id: 'chloroform',
    name: 'クロロホルム',
    formula: 'CHCl₃',
    category: '弱極性（ドナー型）',
    description:
      '3つのCl原子に電子を引っ張られた H 原子が水素結合ドナー（σ < 0）となり、アセトン等のアクセプタ溶媒と強く引き合います。',
    area: 112.0,
    volume: 94.5,
    color: '#8b5cf6',
    peaks: [
      [-0.0115, 0.0024, 0.17],
      [0.0018, 0.0034, 0.72],
      [0.0062, 0.0025, 0.11],
    ],
  },
  {
    id: 'hexane',
    name: 'n-ヘキサン',
    formula: 'C₆H₁₄',
    category: '無極性炭化水素',
    description:
      'すべての表面電荷密度が σ ≈ 0 付近に集中。極性溶媒（水）とは静電・水素結合ミスマッチが大きく相分離します。',
    area: 158.0,
    volume: 138.0,
    color: '#64748b',
    peaks: [
      [-0.0026, 0.0022, 0.48],
      [0.0024, 0.0022, 0.52],
    ],
  },
  {
    id: 'benzene',
    name: 'ベンゼン',
    formula: 'C₆H₆',
    category: '芳香族（四重極）',
    description:
      '環の上下の π 電子雲（σ ≈ +0.006）と外周の H（σ ≈ -0.006）による穏やかな双峰性 σ-profile を持ちます。',
    area: 121.0,
    volume: 103.5,
    color: '#ec4899',
    peaks: [
      [-0.0056, 0.0023, 0.48],
      [0.0056, 0.0023, 0.52],
    ],
  },
  {
    id: 'dmso',
    name: 'DMSO',
    formula: '(CH₃)₂SO',
    category: '非プロトン性強極性',
    description:
      'S=O 酸素が非常に強い水素結合アクセプタ（σ ≈ +0.018）を示し、幅広い有機・無機物を溶かす高極性溶媒です。',
    area: 106.0,
    volume: 88.0,
    color: '#ef4444',
    peaks: [
      [-0.0065, 0.0032, 0.54],
      [0.0010, 0.0028, 0.18],
      [0.0175, 0.0026, 0.28],
    ],
  },
];

// Compute normalized probability distribution p_i(sigma) (sum p = 1) and area-weighted P_i(sigma) = A_i * p_i(sigma)
export function computeSigmaProfile(mol: CosmoMolecule): {
  prob: number[];
  areaProfile: number[];
} {
  const raw = SIGMA_GRID.map((s) => {
    let val = 0;
    for (const [center, width, weight] of mol.peaks) {
      const z = (s - center) / width;
      val += (weight / (width * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
    }
    return val;
  });
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  const prob = raw.map((v) => v / sum);
  const areaProfile = prob.map((v) => v * mol.area);
  return { prob, areaProfile };
}

interface ModelConstants {
  aEff: number; // effective segment contact area (A^2)
  alphaPrime: number; // misfit energy constant (kcal * A^4 / (mol * e^2))
  cHB: number; // hydrogen bonding constant (kcal * A^4 / (mol * e^2))
  sigmaHB: number; // HB threshold (e/A^2)
  rStd: number; // standard volume for SG term (A^3)
  qStd: number; // standard area for SG term (A^2)
  zCoord: number; // coordination number
}

function getModelConstants(model: CosmoModelType): ModelConstants {
  if (model === 'cosmo-rs') {
    return {
      aEff: 7.5,
      alphaPrime: 3850,
      cHB: 24500,
      sigmaHB: 0.0084,
      rStd: 66.69,
      qStd: 79.53,
      zCoord: 10,
    };
  }
  // COSMO-SAC (Lin & Sandler style parameterization)
  return {
    aEff: 7.5,
    alphaPrime: 4100,
    cHB: 21500,
    sigmaHB: 0.0085,
    rStd: 66.69,
    qStd: 79.53,
    zCoord: 10,
  };
}

// Pair interaction energy ΔW(sigma_m, sigma_n) in kcal/mol per effective segment
function buildInteractionMatrix(c: ModelConstants): number[][] {
  const N = SIGMA_GRID.length;
  const mat: number[][] = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let i = 0; i < N; i++) {
    const sm = SIGMA_GRID[i];
    for (let j = 0; j < N; j++) {
      const sn = SIGMA_GRID[j];
      const eMisfit = 0.5 * c.alphaPrime * (sm + sn) * (sm + sn);
      const sAcc = Math.max(sm, sn);
      const sDon = Math.min(sm, sn);
      const eHB =
        c.cHB * Math.max(0, sAcc - c.sigmaHB) * Math.min(0, sDon + c.sigmaHB);
      mat[i][j] = eMisfit + eHB;
    }
  }
  return mat;
}

// Self-consistent solution for ln(Gamma_S(sigma)) (dimensionless) and sigma-potential mu_S(sigma) (kcal/mol per segment)
function solveSegmentActivity(
  pMix: number[],
  wMat: number[][],
  tempK: number
): { lnGammaSeg: number[]; muSeg: number[] } {
  const R_KCAL = 0.001987204; // kcal / (mol K)
  const RT = R_KCAL * tempK;
  const N = SIGMA_GRID.length;

  let lnGamma = new Array<number>(N).fill(0);

  for (let iter = 0; iter < 120; iter++) {
    const nextLnGamma = new Array<number>(N).fill(0);
    let maxDiff = 0;

    for (let m = 0; m < N; m++) {
      let sum = 0;
      const row = wMat[m];
      for (let n = 0; n < N; n++) {
        if (pMix[n] <= 1e-12) continue;
        sum += pMix[n] * Math.exp(lnGamma[n] - row[n] / RT);
      }
      const val = sum > 1e-30 ? -Math.log(sum) : 0;
      const updated = 0.5 * lnGamma[m] + 0.5 * val;
      maxDiff = Math.max(maxDiff, Math.abs(updated - lnGamma[m]));
      nextLnGamma[m] = updated;
    }
    lnGamma = nextLnGamma;
    if (maxDiff < 1e-7) break;
  }

  // mu_S(sigma) = RT * ln(Gamma_S(sigma)) in kcal/mol per effective segment
  const muSeg = lnGamma.map((v) => v * RT);
  return { lnGammaSeg: lnGamma, muSeg };
}

// Staverman-Guggenheim combinatorial term for binary mixture
function computeSGCombinatorial(
  mol1: CosmoMolecule,
  mol2: CosmoMolecule,
  x1: number,
  c: ModelConstants
): { lnGammaComb1: number; lnGammaComb2: number } {
  const x2 = 1 - x1;
  const r1 = mol1.volume / c.rStd;
  const r2 = mol2.volume / c.rStd;
  const q1 = mol1.area / c.qStd;
  const q2 = mol2.area / c.qStd;

  const sumXR = x1 * r1 + x2 * r2;
  const sumXQ = x1 * q1 + x2 * q2;

  const phiOverX1 = r1 / sumXR;
  const phiOverX2 = r2 / sumXR;
  const thetaOverX1 = q1 / sumXQ;
  const thetaOverX2 = q2 / sumXQ;

  const l1 = (c.zCoord / 2) * (r1 - q1) - (r1 - 1);
  const l2 = (c.zCoord / 2) * (r2 - q2) - (r2 - 1);
  const sumXL = x1 * l1 + x2 * l2;

  const lnGammaComb1 =
    Math.log(phiOverX1) +
    (c.zCoord / 2) * q1 * Math.log(thetaOverX1 / phiOverX1) +
    l1 -
    phiOverX1 * sumXL;

  const lnGammaComb2 =
    Math.log(phiOverX2) +
    (c.zCoord / 2) * q2 * Math.log(thetaOverX2 / phiOverX2) +
    l2 -
    phiOverX2 * sumXL;

  return { lnGammaComb1, lnGammaComb2 };
}

export interface BinaryPoint {
  x1: number;
  lnGamma1: number;
  lnGamma2: number;
  geOverRT: number;
}

export interface CosmoAnalysisResult {
  soluteProfile: number[]; // area-weighted P(sigma)
  solventProfile: number[]; // area-weighted P(sigma)
  solventMu: number[]; // sigma-potential of pure solvent (kcal/mol per segment)
  soluteMu: number[]; // sigma-potential of pure solute
  lnGammaInf: number; // ln(gamma_1^inf) of solute(1) in solvent(2)
  lnGammaInfRes: number;
  lnGammaInfComb: number;
  gammaInf: number;
  binaryCurve: BinaryPoint[];
  miscibilityLabel: string;
  miscibilityTone: 'good' | 'neutral' | 'poor';
}

export interface CosmoAdvancedOptions {
  sigmaHB?: number; // e/A^2 (default ~0.0084)
  cHBScale?: number; // 0 .. 1.8 multiplier
  alphaScale?: number; // 0.5 .. 1.8 multiplier
  includeCombinatorial?: boolean;
}

export function analyzeCosmoPair(
  solute: CosmoMolecule,
  solvent: CosmoMolecule,
  tempK: number,
  model: CosmoModelType,
  adv?: CosmoAdvancedOptions
): CosmoAnalysisResult {
  const baseC = getModelConstants(model);
  const c: ModelConstants = {
    ...baseC,
    sigmaHB: adv?.sigmaHB ?? baseC.sigmaHB,
    cHB: baseC.cHB * (adv?.cHBScale ?? 1.0),
    alphaPrime: baseC.alphaPrime * (adv?.alphaScale ?? 1.0),
  };
  const useComb = adv?.includeCombinatorial ?? true;
  const wMat = buildInteractionMatrix(c);

  const prof1 = computeSigmaProfile(solute);
  const prof2 = computeSigmaProfile(solvent);

  // Pure component segment activity coefficients
  const pure1 = solveSegmentActivity(prof1.prob, wMat, tempK);
  const pure2 = solveSegmentActivity(prof2.prob, wMat, tempK);

  const nSeg1 = solute.area / c.aEff;
  const nSeg2 = solvent.area / c.aEff;

  // Infinite dilution of solute (1) in solvent (2): mixture profile = pure solvent profile
  let lnGammaInfRes = 0;
  for (let m = 0; m < SIGMA_GRID.length; m++) {
    lnGammaInfRes += nSeg1 * prof1.prob[m] * (pure2.lnGammaSeg[m] - pure1.lnGammaSeg[m]);
  }
  const sgInf = computeSGCombinatorial(solute, solvent, 1e-6, c);
  const lnGammaInfComb = useComb ? sgInf.lnGammaComb1 : 0;
  const lnGammaInf = solute.id === solvent.id ? 0 : lnGammaInfRes + lnGammaInfComb;
  const gammaInf = Math.exp(Math.min(lnGammaInf, 25));

  // Binary mixture curve x1 = 0 .. 1
  const binaryCurve: BinaryPoint[] = [];
  const steps = 20;
  for (let k = 0; k <= steps; k++) {
    const x1 = k === 0 ? 1e-4 : k === steps ? 1 - 1e-4 : k / steps;
    const x2 = 1 - x1;

    // Area-weighted mixture sigma profile
    const totalArea = x1 * solute.area + x2 * solvent.area;
    const pMix = SIGMA_GRID.map(
      (_, m) => (x1 * prof1.areaProfile[m] + x2 * prof2.areaProfile[m]) / totalArea
    );

    const mixSolved = solveSegmentActivity(pMix, wMat, tempK);

    let lnG1Res = 0;
    let lnG2Res = 0;
    for (let m = 0; m < SIGMA_GRID.length; m++) {
      lnG1Res += nSeg1 * prof1.prob[m] * (mixSolved.lnGammaSeg[m] - pure1.lnGammaSeg[m]);
      lnG2Res += nSeg2 * prof2.prob[m] * (mixSolved.lnGammaSeg[m] - pure2.lnGammaSeg[m]);
    }
    const sgBin = computeSGCombinatorial(solute, solvent, x1, c);
    const lnGammaComb1 = useComb ? sgBin.lnGammaComb1 : 0;
    const lnGammaComb2 = useComb ? sgBin.lnGammaComb2 : 0;

    const lnGamma1 = solute.id === solvent.id ? 0 : lnG1Res + lnGammaComb1;
    const lnGamma2 = solute.id === solvent.id ? 0 : lnG2Res + lnGammaComb2;
    const geOverRT = x1 * lnGamma1 + x2 * lnGamma2;

    binaryCurve.push({
      x1: k / steps,
      lnGamma1,
      lnGamma2,
      geOverRT,
    });
  }

  let miscibilityLabel = '理想混合に近い（良好な相溶性）';
  let miscibilityTone: 'good' | 'neutral' | 'poor' = 'good';

  if (solute.id === solvent.id) {
    miscibilityLabel = '同一成分（理想混合: γ∞ = 1.00）';
    miscibilityTone = 'good';
  } else if (lnGammaInf < -0.1) {
    miscibilityLabel = '負の偏差：異種分子同士が強く引き合う（極めてよく溶ける）';
    miscibilityTone = 'good';
  } else if (lnGammaInf < 1.9) {
    miscibilityLabel = '良好な相溶性（よく混ざりやすい）';
    miscibilityTone = 'good';
  } else if (lnGammaInf < 3.4) {
    miscibilityLabel = '中程度の正の偏差（部分溶解・温度依存性あり）';
    miscibilityTone = 'neutral';
  } else {
    miscibilityLabel = '強い正の偏差：静電・水素結合ミスマッチが大きく難溶／相分離傾向';
    miscibilityTone = 'poor';
  }

  return {
    soluteProfile: prof1.areaProfile,
    solventProfile: prof2.areaProfile,
    solventMu: pure2.muSeg,
    soluteMu: pure1.muSeg,
    lnGammaInf,
    lnGammaInfRes,
    lnGammaInfComb,
    gammaInf,
    binaryCurve,
    miscibilityLabel,
    miscibilityTone,
  };
}
