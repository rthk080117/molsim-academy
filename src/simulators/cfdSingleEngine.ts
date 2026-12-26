export type CFDGeometry = 'channel' | 'cylinder' | 'step';
export type CFDTurbulenceMode = 'laminar' | 'rans';

export interface CFDSingleParams {
  geometry: CFDGeometry;
  inletVelocityCmS: number; // 0.5 .. 40 cm/s
  viscosityMpaS: number; // 0.3 .. 80 mPa·s (water ~0.89, glycerin ~50+)
  channelHeightCm: number; // 1.0 .. 6.0 cm
  densityKgM3: number; // 650 .. 1400 kg/m^3
  wallSlipRatio: number; // 0 (no-slip) .. 0.45
  turbulenceMode: CFDTurbulenceMode;
}

export interface CFDSingleResult {
  nx: number;
  ny: number;
  speedField: Float64Array; // m/s
  uField: Float64Array; // m/s
  vField: Float64Array; // m/s
  solidMask: Uint8Array; // 1 = solid obstacle
  reynoldsNumber: number;
  regimeLabel: string;
  pressureDropPa: number;
  wallShearPa: number;
  maxVelocityCmS: number;
  recirculationLenCm: number;
}

export function solveCFDSingle(params: CFDSingleParams): CFDSingleResult {
  const nx = 56;
  const ny = 28;
  const L = 0.16; // 16 cm length
  const H = params.channelHeightCm * 0.01; // m
  const U0 = params.inletVelocityCmS * 0.01; // m/s
  const mu = Math.max(1e-4, params.viscosityMpaS * 1e-3); // Pa·s
  const rho = params.densityKgM3;

  // Reynolds number Re = rho * U0 * H / mu
  const reynoldsNumber = (rho * U0 * H) / mu;

  // Laminar vs Turbulent RANS profile exponent:
  // Laminar Poiseuille: parabolic (1 - eta^2); Turbulent RANS: flatter 1/7th power law
  const isTurbEffect = params.turbulenceMode === 'rans' && reynoldsNumber > 1800;
  const slip = params.wallSlipRatio;

  // Effective eddy viscosity factor for RANS turbulence modeling
  const turbFactor = isTurbEffect ? 1 + 0.015 * Math.sqrt(reynoldsNumber - 1800) : 1.0;

  // Pressure drop (Hagen-Poiseuille for 2D parallel plates: ΔP = 12 * mu * L * U0 / H^2)
  // Adjusted for obstacle drag and turbulent friction factor
  const baseDeltaP = (12 * mu * L * U0) / (H * H) * (1 - 0.55 * slip);
  const geomDragMult =
    params.geometry === 'cylinder'
      ? 1.45 + Math.min(1.5, reynoldsNumber / 1800)
      : params.geometry === 'step'
      ? 1.28 + Math.min(1.0, reynoldsNumber / 2200)
      : 1.0;
  const pressureDropPa = baseDeltaP * geomDragMult * turbFactor;
  const wallShearPa = (pressureDropPa * H) / (2 * L);

  // Recirculation / wake length behind obstacle grows with Re
  const wakeRatio =
    params.geometry === 'channel'
      ? 0
      : Math.min(0.45, 0.05 + 0.36 * (1 - Math.exp(-reynoldsNumber / 600)));
  const recirculationLenCm = wakeRatio * 16;

  const speedField = new Float64Array(nx * ny);
  const uField = new Float64Array(nx * ny);
  const vField = new Float64Array(nx * ny);
  const solidMask = new Uint8Array(nx * ny);

  // Cylinder center in normalized coords (x in [0, 1], y in [-1, 1])
  const cylCx = 0.28;
  const cylCy = 0.0;
  const cylR = 0.24; // relative to half-height (aspect compensated)

  let maxVel = 0;

  for (let iy = 0; iy < ny; iy++) {
    const eta = (2 * iy) / (ny - 1) - 1; // -1 .. +1
    // Base developed velocity profile
    let baseProf: number;
    if (isTurbEffect) {
      // Flatter turbulent 1/7th power-law profile
      const distWall = Math.max(0, 1 - Math.abs(eta));
      baseProf = 1.14 * (slip + (1 - slip) * Math.pow(distWall, 1 / 7));
    } else {
      // Exact parabolic laminar Poiseuille profile
      baseProf = 1.5 * (slip + (1 - slip) * Math.max(0, 1 - eta * eta));
    }

    for (let ix = 0; ix < nx; ix++) {
      const idx = iy * nx + ix;
      const xn = ix / (nx - 1); // 0..1

      // Entry developing length blend (flat plug at inlet -> developed profile)
      const entryLen = Math.max(0.06, Math.min(0.65, 0.012 * (reynoldsNumber / 20 + 4)));
      const devWeight = 1 - Math.exp(-xn / entryLen);
      let u = U0 * ((1 - devWeight) * 1.0 + devWeight * baseProf);
      let v = 0;

      if (params.geometry === 'cylinder') {
        // Aspect-corrected distance to circular cylinder
        const dx = (xn - cylCx) * 2.1;
        const dy = eta - cylCy;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r < cylR) {
          solidMask[idx] = 1;
          u = 0;
          v = 0;
        } else {
          // Potential-flow acceleration around cylinder + viscous wake downstream
          const r2 = Math.max(cylR * cylR, r * r);
          const ratio2 = (cylR * cylR) / r2;
          const cos2t = (dx * dx - dy * dy) / r2;
          const sin2t = (2 * dx * dy) / r2;
          // Continuity speed-up in top/bottom constriction gap
          const gapBoost = 1 + 0.45 * Math.exp(-Math.pow((xn - cylCx) / 0.14, 2));
          u = u * gapBoost * (1 - ratio2 * cos2t);
          v = -U0 * 0.85 * ratio2 * sin2t;

          // Downstream viscous wake / recirculation zone
          if (xn > cylCx) {
            const xWake = xn - cylCx;
            const wakeSigma = 0.25 + 0.25 * xWake;
            const wakeDecay = Math.exp(-xWake / (0.12 + wakeRatio * 1.4));
            const wakeLat = Math.exp(-0.5 * Math.pow(dy / wakeSigma, 2));
            const reversal = reynoldsNumber > 60 ? 1.25 : 0.78;
            u -= U0 * reversal * wakeDecay * wakeLat;
            // Subtle vortex-shedding oscillation at higher Re
            if (reynoldsNumber > 180) {
              v += U0 * 0.24 * wakeDecay * Math.sin(xWake * 26) * wakeLat;
            }
          }
        }
      } else if (params.geometry === 'step') {
        // Backward-facing step: bottom half blocked for xn < 0.28
        if (xn < 0.28 && eta > 0.05) {
          solidMask[idx] = 1;
          u = 0;
          v = 0;
        } else if (xn < 0.28) {
          // Constricted upper inlet channel (2x velocity)
          const subEta = (eta + 1) / 1.05 * 2 - 1; // -1..1
          const subProf = 1.5 * Math.max(0, 1 - subEta * subEta);
          u = U0 * 1.95 * (slip + (1 - slip) * subProf);
        } else {
          // Expansion & recirculation bubble behind step (eta > 0.05, xn near 0.28..)
          const xAfter = xn - 0.28;
          const reattachX = 0.12 + wakeRatio * 1.1;
          if (eta > 0.05 && xAfter < reattachX) {
            const bubble = Math.sin((Math.PI * xAfter) / reattachX) * Math.sin(Math.PI * ((eta - 0.05) / 0.95));
            u = -U0 * 0.45 * bubble;
            v = U0 * 0.22 * Math.cos((Math.PI * xAfter) / reattachX) * Math.sin(Math.PI * ((eta - 0.05) / 0.95));
          } else {
            // Jet gradually expanding into full channel
            const expand = Math.exp(-xAfter / (reattachX * 1.1));
            const jetLat = Math.exp(-Math.pow((eta + 0.48) / 0.52, 2));
            u = u * (1 - expand) + U0 * 1.85 * jetLat * expand;
            v = U0 * 0.16 * expand * Math.exp(-Math.pow(eta / 0.6, 2));
          }
        }
      }

      const spd = Math.sqrt(u * u + v * v);
      uField[idx] = u;
      vField[idx] = v;
      speedField[idx] = spd;
      if (spd > maxVel) maxVel = spd;
    }
  }

  let regimeLabel = '層流（Laminar：粘性支配・滑らか）';
  if (reynoldsNumber > 4000) {
    regimeLabel = '乱流領域（Turbulent：慣性支配・渦混合）';
  } else if (reynoldsNumber > 2100) {
    regimeLabel = '遷移領域（Transitional：層流→乱流）';
  } else if (reynoldsNumber < 20) {
    regimeLabel = 'ストークス流（極低 Re：完全粘性支配）';
  }

  return {
    nx,
    ny,
    speedField,
    uField,
    vField,
    solidMask,
    reynoldsNumber,
    regimeLabel,
    pressureDropPa,
    wallShearPa,
    maxVelocityCmS: maxVel * 100,
    recirculationLenCm,
  };
}
