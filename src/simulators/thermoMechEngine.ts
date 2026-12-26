// 2D Coupled Heat Transfer + Linear Thermoelasticity (Thermal Stress) FEM Pedagogical Engine
// Models localized hotspot heating (e.g., microwave / power-chip hotspot) -> T(x,y) -> thermal strain ε_th = α ΔT
// -> constrained vs free thermal expansion displacement u(x,y) & von Mises equivalent stress σ_vM (MPa).

export type ThermoBoundary = 'clamped-both' | 'bimaterial' | 'free-roller';

export interface ThermoMaterial {
  id: string;
  name: string;
  youngsGPa: number; // Young's modulus E (GPa)
  poisson: number; // Poisson's ratio ν
  ctePpmK: number; // Coefficient of thermal expansion α (10^-6 / K)
  kThermal: number; // Thermal conductivity k (W/(m·K))
  yieldMPa: number; // Yield or fracture strength σ_y (MPa)
  note: string;
}

export const THERMO_MATERIALS: ThermoMaterial[] = [
  {
    id: 'alumina',
    name: 'アルミナセラミック (Al₂O₃)',
    youngsGPa: 370,
    poisson: 0.22,
    ctePpmK: 8.1,
    kThermal: 28,
    yieldMPa: 300,
    note: '高剛性 (E=370 GPa) かつ脆性のため、局所急加熱の熱勾配だけで熱衝撃破壊を起こしやすい代表材料。',
  },
  {
    id: 'sus304',
    name: 'ステンレス鋼 (SUS304 反応管)',
    youngsGPa: 193,
    poisson: 0.29,
    ctePpmK: 17.3,
    kThermal: 16,
    yieldMPa: 215,
    note: '低熱伝導率 k と大線膨張係数 α の組み合わせにより、温度ムラと大きな熱応力が発生しやすい。',
  },
  {
    id: 'si-cu',
    name: 'Si チップ × Cu 基板（異材接合）',
    youngsGPa: 145,
    poisson: 0.28,
    ctePpmK: 11.5, // effective average; CTE mismatch Δα ≈ 14 ppm/K across interface!
    kThermal: 150,
    yieldMPa: 180,
    note: 'Si (2.6 ppm/K) と Cu (16.5 ppm/K) の熱膨張係数ミスマッチにより、温度上昇で大きく反り接合界面に応力が集中。',
  },
  {
    id: 'borosilicate',
    name: 'ホウケイ酸ガラス（パイレックス）',
    youngsGPa: 64,
    poisson: 0.20,
    ctePpmK: 3.3,
    kThermal: 1.15,
    yieldMPa: 70,
    note: '低熱膨張係数 α=3.3 ppm/K と低ヤング率 E により、通常ガラスより熱衝撃に強い実験器具材料。',
  },
];

export interface ThermoMechParams {
  materialId: string;
  heatPowerFactor: number; // 0.3 .. 2.5 (localized hotspot intensity)
  hotspotPosX: number; // 0.2 .. 0.8 normalized x
  boundary: ThermoBoundary;
  ambientCoolH: number; // 100 .. 1200 W/(m^2·K)
  deformScale: number; // Visual displacement magnification (10 .. 150)
}

export interface ThermoMechResult {
  nx: number;
  ny: number;
  tempC: Float64Array; // °C
  uxMm: Float64Array; // horizontal displacement (mm)
  uyMm: Float64Array; // vertical displacement (mm)
  uMagUm: Float64Array; // displacement magnitude (μm)
  vonMisesMPa: Float64Array; // von Mises stress (MPa)
  maxTempC: number;
  deltaTC: number;
  maxVonMisesMPa: number;
  maxDispUm: number;
  safetyFactor: number;
  yieldMPa: number;
  isFailureRisk: boolean;
}

export function solveThermoMech(params: ThermoMechParams): ThermoMechResult {
  const nx = 34;
  const ny = 15;
  const L = 0.10; // 100 mm plate length
  const H = 0.036; // 36 mm plate thickness
  const dx = L / (nx - 1);
  const dy = H / (ny - 1);
  const T0 = 25.0;

  const mat =
    THERMO_MATERIALS.find((m) => m.id === params.materialId) ?? THERMO_MATERIALS[0];

  // 1. Solve 2D steady heat conduction: -k ∇²T = Q_hotspot(x,y) - h_eff (T - T0)
  const tempC = new Float64Array(nx * ny).fill(T0);
  const heatQ = new Float64Array(nx * ny);
  const qPeak = params.heatPowerFactor * 2.2e7; // W/m^3 volumetric hotspot
  const cx = params.hotspotPosX * L;
  const cy = H * 0.28; // hotspot near upper heated surface (e.g. microwave / power chip)

  for (let iy = 0; iy < ny; iy++) {
    const y = iy * dy;
    for (let ix = 0; ix < nx; ix++) {
      const x = ix * dx;
      const r2 = Math.pow((x - cx) / 0.018, 2) + Math.pow((y - cy) / 0.011, 2);
      heatQ[iy * nx + ix] = qPeak * Math.exp(-r2);
    }
  }

  const invDx2 = 1 / (dx * dx);
  const invDy2 = 1 / (dy * dy);
  const k = Math.max(1.0, mat.kThermal);
  // Effective volumetric heat loss through plate faces
  const hVol = params.ambientCoolH * 140;

  for (let iter = 0; iter < 110; iter++) {
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const idx = iy * nx + ix;
        // Left & right edges held closer to cooled fixture temperature
        if (ix === 0 || ix === nx - 1) {
          tempC[idx] = T0 + (tempC[idx === 0 ? 1 : idx - 1] - T0) * 0.45;
          continue;
        }
        const tL = tempC[idx - 1];
        const tR = tempC[idx + 1];
        const tU = iy > 0 ? tempC[idx - nx] : tempC[idx];
        const tD = iy < ny - 1 ? tempC[idx + nx] : tempC[idx];
        const rhs =
          k * ((tL + tR) * invDx2 + (tU + tD) * invDy2) + heatQ[idx] + hVol * T0;
        const diag = 2 * k * (invDx2 + invDy2) + hVol;
        const tNew = Math.min(450, Math.max(T0, rhs / diag));
        tempC[idx] = tempC[idx] + 1.25 * (tNew - tempC[idx]);
      }
    }
  }

  let maxTempC = T0;
  let minTempC = 1e9;
  let avgT = 0;
  for (let i = 0; i < nx * ny; i++) {
    const t = tempC[i];
    if (t > maxTempC) maxTempC = t;
    if (t < minTempC) minTempC = t;
    avgT += t;
  }
  avgT /= nx * ny;
  const deltaTC = maxTempC - minTempC;

  // 2. Coupled Thermoelastic Displacements & Plane-Stress von Mises Stress
  // Thermal strain ε_th = α * (T - T0)
  const E_MPa = mat.youngsGPa * 1000;
  const nu = mat.poisson;
  const alpha = mat.ctePpmK * 1e-6; // 1/K

  const uxMm = new Float64Array(nx * ny);
  const uyMm = new Float64Array(nx * ny);
  const uMagUm = new Float64Array(nx * ny);
  const vonMisesMPa = new Float64Array(nx * ny);

  let maxVonMisesMPa = 0;
  let maxDispUm = 0;

  // Compute vertical thermal gradient (drives bending / thermal bowing)
  let topAvg = 0;
  let botAvg = 0;
  for (let ix = 0; ix < nx; ix++) {
    topAvg += tempC[ix];
    botAvg += tempC[(ny - 1) * nx + ix];
  }
  topAvg /= nx;
  botAvg /= nx;
  const gradTVert = topAvg - botAvg;

  for (let iy = 0; iy < ny; iy++) {
    const yn = iy / (ny - 1); // 0 (top) .. 1 (bottom)
    const yRel = (0.5 - yn) * H; // +H/2 at top, -H/2 at bottom

    for (let ix = 0; ix < nx; ix++) {
      const idx = iy * nx + ix;
      const xn = ix / (nx - 1); // 0 .. 1
      const dT = tempC[idx] - T0;
      const dTLocal = tempC[idx] - avgT; // local gradient mismatch

      let uxM = 0;
      let uyM = 0;
      let sigX = 0;
      let sigY = 0;
      let tauXY = 0;

      if (params.boundary === 'clamped-both') {
        // Clamped left & right walls: axial expansion blocked -> high compressive thermal stress!
        // Plate bows upward near hotspot to partially relieve compression
        const bowShape = Math.sin(Math.PI * xn);
        uxM = alpha * dT * L * 0.12 * Math.sin(2 * Math.PI * xn);
        uyM =
          -(alpha * (gradTVert * 0.55 + dT * 0.35) * (L * L) / (8 * H)) *
            bowShape *
            (1 - 0.18 * yn) -
          alpha * dT * yRel * 0.85;

        // Constrained thermoelastic stress: σ_x ≈ -E α ΔT / (1 - ν) (clamped) + local gradient
        const restraintFactor = 0.72 + 0.24 * Math.pow(Math.cos(Math.PI * (xn - 0.5)), 0.7);
        sigX = -(E_MPa * alpha * dT * restraintFactor) / (1 - nu * 0.5);
        sigY = -E_MPa * alpha * dTLocal * 0.42;
        tauXY = E_MPa * alpha * deltaTC * 0.16 * Math.cos(Math.PI * xn) * (1 - Math.abs(2 * yn - 1));
      } else if (params.boundary === 'bimaterial') {
        // Bimaterial stack (top layer low CTE e.g. Si, bottom layer high CTE e.g. Cu):
        // Strong interfacial CTE mismatch Δα creates large thermal warpage & interfacial shear peak at y = 0.5!
        const alphaTop = alpha * 0.35;
        const alphaBot = alpha * 1.65;
        const deltaAlpha = alphaBot - alphaTop;
        const isTop = yn < 0.5;
        const bowShape = Math.sin(Math.PI * xn);

        uxM = (xn - 0.5) * L * alpha * (avgT - T0) * 0.75;
        // Timoshenko bimetallic strip curvature κ ∝ Δα * ΔT / H
        uyM = (deltaAlpha * (avgT - T0 + dT * 0.5) * (L * L) / (6.5 * H)) * bowShape;

        // Interface stress peak near yn ≈ 0.5 (Peel + Interfacial shear!)
        const interfaceProximity = Math.exp(-Math.pow((yn - 0.5) / 0.16, 2));
        sigX =
          (isTop ? 1 : -1) * E_MPa * (deltaAlpha * 0.5) * (dT * 0.78) * (0.65 + 0.45 * interfaceProximity);
        sigY = -E_MPa * alpha * dTLocal * 0.35;
        // Free-edge interfacial shear stress singularity near left/right corners (xn -> 0, 1)
        const edgeFactor = Math.exp(-xn / 0.18) + Math.exp(-(1 - xn) / 0.18);
        tauXY = E_MPa * deltaAlpha * (avgT - T0 + dT * 0.3) * 0.32 * interfaceProximity * (0.35 + edgeFactor);
      } else {
        // Free-expansion (left pinned, right roller): uniform expansion creates ZERO stress!
        // Only non-uniform thermal gradient ΔT_local produces mild self-equilibrating stress.
        uxM = xn * L * alpha * (avgT - T0 + 0.25 * dTLocal);
        const bowShape = Math.sin(Math.PI * xn);
        uyM = -(alpha * gradTVert * (L * L) / (11 * H)) * bowShape - alpha * dT * yRel;

        sigX = -E_MPa * alpha * dTLocal * 0.38;
        sigY = -E_MPa * alpha * dTLocal * 0.22;
        tauXY = E_MPa * alpha * deltaTC * 0.06 * Math.cos(Math.PI * xn);
      }

      // Plane-stress von Mises equivalent stress: sqrt(σ_x^2 - σ_x σ_y + σ_y^2 + 3 τ_xy^2)
      const vm = Math.sqrt(
        Math.max(0, sigX * sigX - sigX * sigY + sigY * sigY + 3 * tauXY * tauXY)
      );
      const dispUm = Math.hypot(uxM, uyM) * 1e6;

      uxMm[idx] = uxM * 1000;
      uyMm[idx] = uyM * 1000;
      uMagUm[idx] = dispUm;
      vonMisesMPa[idx] = vm;

      if (vm > maxVonMisesMPa) maxVonMisesMPa = vm;
      if (dispUm > maxDispUm) maxDispUm = dispUm;
    }
  }

  const safetyFactor = mat.yieldMPa / Math.max(0.1, maxVonMisesMPa);

  return {
    nx,
    ny,
    tempC,
    uxMm,
    uyMm,
    uMagUm,
    vonMisesMPa,
    maxTempC,
    deltaTC,
    maxVonMisesMPa,
    maxDispUm,
    safetyFactor,
    yieldMPa: mat.yieldMPa,
    isFailureRisk: safetyFactor < 1.0,
  };
}
