export type MicrowaveTermination = 'open' | 'metal';

export interface MicrowaveSingleParams {
  freqGHz: number; // 0.915 .. 5.8 GHz
  slabThicknessCm: number; // 0.5 .. 8.0 cm
  epsReal: number; // 1.0 .. 90
  tanDelta: number; // 0.0005 .. 0.5
  conductivitySm: number; // ionic conductivity σ (S/m), e.g., salt water
  termination: MicrowaveTermination; // 'open' (air behind slab) or 'metal' (PEC cavity wall)
  waveguideWidthCm: number; // WR-340 ≈ 8.64 cm -> TE10 cutoff ≈ 1.736 GHz
  useWaveguideCutoff: boolean;
}

interface Complex {
  re: number;
  im: number;
}

const cAdd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
const cSub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im });
const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
const cDiv = (a: Complex, b: Complex): Complex => {
  const den = b.re * b.re + b.im * b.im || 1e-30;
  return {
    re: (a.re * b.re + a.im * b.im) / den,
    im: (a.im * b.re - a.re * b.im) / den,
  };
};
const cAbs = (a: Complex): number => Math.hypot(a.re, a.im);
const cSqrt = (a: Complex): Complex => {
  const r = Math.hypot(a.re, a.im);
  const theta = Math.atan2(a.im, a.re) * 0.5;
  return { re: Math.sqrt(r) * Math.cos(theta), im: Math.sqrt(r) * Math.sin(theta) };
};
const cExp = (a: Complex): Complex => {
  const e = Math.exp(Math.max(-40, Math.min(40, a.re)));
  return { re: e * Math.cos(a.im), im: e * Math.sin(a.im) };
};

export interface MicrowaveSingleResult {
  xCm: number[]; // total domain: Air(0..4cm) + Slab(4..4+d) + BackAir(4+d..14cm)
  slabStartCm: number;
  slabEndCm: number;
  domainEndCm: number;
  eComplex: Complex[]; // complex E(x) phasor for real-time wave animation
  eMag: number[]; // |E(x)| envelope
  heatProfile: number[]; // relative volumetric heating Q(x)
  reflectanceR: number; // |S11|^2 (0..1)
  transmittanceT: number; // |S21|^2 (0..1)
  absorptanceA: number; // 1 - R - T (0..1)
  vswr: number;
  penetrationDepthCm: number;
  wavelengthMediumCm: number;
  cutoffFreqGHz: number;
  belowCutoff: boolean;
  effectiveTanDelta: number;
}

const C_LIGHT = 2.99792458e8;
const EPS0 = 8.8541878128e-12;

export function solveMicrowaveSingle(params: MicrowaveSingleParams): MicrowaveSingleResult {
  const freqHz = params.freqGHz * 1e9;
  const omega = 2 * Math.PI * freqHz;
  const k0 = omega / C_LIGHT;

  // TE10 waveguide cutoff frequency f_c = c / (2 a)
  const aM = Math.max(0.02, params.waveguideWidthCm * 0.01);
  const cutoffFreqHz = C_LIGHT / (2 * aM);
  const cutoffFreqGHz = cutoffFreqHz / 1e9;
  const kc = Math.PI / aM;

  // Effective dielectric loss including ionic conductivity σ: ε''_eff = ε' tanδ + σ / (ω ε0)
  const epsR = Math.max(1.0, params.epsReal);
  const epsDoublePrime = epsR * params.tanDelta + params.conductivitySm / (omega * EPS0);
  const effectiveTanDelta = epsDoublePrime / epsR;

  // Propagation constants γ = α + j β (with e^{+j ω t - γ x})
  // In waveguide TE10: γ^2 = kc^2 - k0^2 * ε_c, where ε_c = ε' - j ε''_eff
  // In free space (air): ε_c = 1
  const kc2 = params.useWaveguideCutoff ? kc * kc : 0;

  const gammaAirSq: Complex = { re: kc2 - k0 * k0, im: 0 };
  const gammaAir = cSqrt(gammaAirSq);
  // Ensure Re(gamma) >= 0 and Im(gamma) >= 0 for forward decaying/propagating wave
  if (gammaAir.re < 0) {
    gammaAir.re = -gammaAir.re;
    gammaAir.im = -gammaAir.im;
  }
  if (gammaAir.im < 0) {
    gammaAir.im = -gammaAir.im;
  }

  const belowCutoff = params.useWaveguideCutoff && params.freqGHz < cutoffFreqGHz;

  const gammaSlabSq: Complex = {
    re: kc2 - k0 * k0 * epsR,
    im: k0 * k0 * epsDoublePrime,
  };
  let gammaSlab = cSqrt(gammaSlabSq);
  if (gammaSlab.re < 0) {
    gammaSlab.re = -gammaSlab.re;
    gammaSlab.im = -gammaSlab.im;
  }

  const penetrationDepthCm = gammaSlab.re > 1e-6 ? (1 / (2 * gammaSlab.re)) * 100 : 999;
  const wavelengthMediumCm = gammaSlab.im > 1e-6 ? ((2 * Math.PI) / gammaSlab.im) * 100 : 999;

  // Wave impedances Z ∝ j ω μ0 / γ  => ratio Z_slab / Z_air = γ_air / γ_slab
  const zRatio = cDiv(gammaAir, gammaSlab); // Z2 / Z1

  const dM = params.slabThicknessCm * 0.01;
  const slabStartCm = 4.0;
  const slabEndCm = slabStartCm + params.slabThicknessCm;
  const domainEndCm = Math.max(13.5, slabEndCm + 3.0);

  // Solve 3-region boundary value problem exactly:
  // Region 1 (x < 0 relative to slab): E1(z) = e^{-γ1 z} + r e^{+γ1 z}
  // Region 2 (0 <= z <= d):            E2(z) = A e^{-γ2 z} + B e^{+γ2 z}
  // Region 3 (z > d):                  Open -> E3(z) = t e^{-γ1 (z - d)}; Metal -> E2(d) = 0
  // Reflection coefficient at back interface z = d:
  let gammaBack: Complex;
  if (params.termination === 'metal') {
    gammaBack = { re: -1, im: 0 }; // PEC wall: E_total(d) = 0
  } else {
    // Slab -> Air Fresnel reflection: (Z1 - Z2) / (Z1 + Z2) = (1 - zRatio) / (1 + zRatio)
    gammaBack = cDiv(cSub({ re: 1, im: 0 }, zRatio), cAdd({ re: 1, im: 0 }, zRatio));
  }

  // Front interface Air -> Slab Fresnel reflection r12 = (Z2 - Z1) / (Z2 + Z1)
  const r12 = cDiv(cSub(zRatio, { re: 1, im: 0 }), cAdd(zRatio, { re: 1, im: 0 }));
  const t12 = cAdd({ re: 1, im: 0 }, r12);
  const expNeg2g2d = cExp({ re: -2 * gammaSlab.re * dM, im: -2 * gammaSlab.im * dM });
  const expNegG2d = cExp({ re: -gammaSlab.re * dM, im: -gammaSlab.im * dM });

  // Total reflection S11 = (r12 + gammaBack * e^{-2 γ2 d}) / (1 + r12 * gammaBack * e^{-2 γ2 d})
  const termBack = cMul(gammaBack, expNeg2g2d);
  const S11 = cDiv(cAdd(r12, termBack), cAdd({ re: 1, im: 0 }, cMul(r12, termBack)));

  // Inside slab amplitudes: A = t12 / (1 + r12 * gammaBack * e^{-2 γ2 d}), B = A * gammaBack * e^{-2 γ2 d}
  const A = cDiv(t12, cAdd({ re: 1, im: 0 }, cMul(r12, termBack)));
  const B = cMul(A, termBack);

  // Transmitted amplitude S21 at z = d
  const S21 =
    params.termination === 'metal'
      ? { re: 0, im: 0 }
      : cAdd(cMul(A, expNegG2d), cMul(B, cExp({ re: gammaSlab.re * dM, im: gammaSlab.im * dM })));

  const reflectanceR = belowCutoff ? 1.0 : Math.min(1, cAbs(S11) ** 2);
  const transmittanceT =
    belowCutoff || params.termination === 'metal' ? 0.0 : Math.min(1, cAbs(S21) ** 2);
  const absorptanceA = Math.max(0, 1 - reflectanceR - transmittanceT);

  const absS11 = Math.min(0.995, cAbs(S11));
  const vswr = (1 + absS11) / Math.max(0.005, 1 - absS11);

  // Sample spatial field across domain
  const N = 160;
  const xCm: number[] = [];
  const eComplex: Complex[] = [];
  const eMag: number[] = [];
  const heatProfile: number[] = [];

  for (let i = 0; i < N; i++) {
    const x = (i / (N - 1)) * domainEndCm;
    xCm.push(x);
    const zM = (x - slabStartCm) * 0.01;
    let E: Complex;
    let q = 0;

    if (belowCutoff) {
      // Evanescent decay from input port x = 0
      E = cExp({ re: -gammaAir.re * (x * 0.01), im: 0 });
      q = 0;
    } else if (x < slabStartCm) {
      // Air before slab (zM < 0)
      const fwd = cExp({ re: -gammaAir.re * zM, im: -gammaAir.im * zM });
      const bwd = cMul(S11, cExp({ re: gammaAir.re * zM, im: gammaAir.im * zM }));
      E = cAdd(fwd, bwd);
      q = 0;
    } else if (x <= slabEndCm) {
      // Inside dielectric slab (0 <= zM <= dM)
      const fwd = cMul(A, cExp({ re: -gammaSlab.re * zM, im: -gammaSlab.im * zM }));
      const bwd = cMul(B, cExp({ re: gammaSlab.re * zM, im: gammaSlab.im * zM }));
      E = cAdd(fwd, bwd);
      const mag2 = cAbs(E) ** 2;
      q = epsDoublePrime * mag2 * params.freqGHz;
    } else {
      // Behind slab
      if (params.termination === 'metal') {
        E = { re: 0, im: 0 };
      } else {
        const zBack = (x - slabEndCm) * 0.01;
        E = cMul(S21, cExp({ re: -gammaAir.re * zBack, im: -gammaAir.im * zBack }));
      }
      q = 0;
    }

    eComplex.push(E);
    eMag.push(cAbs(E));
    heatProfile.push(q);
  }

  return {
    xCm,
    slabStartCm,
    slabEndCm,
    domainEndCm,
    eComplex,
    eMag,
    heatProfile,
    reflectanceR,
    transmittanceT,
    absorptanceA,
    vswr,
    penetrationDepthCm: Math.min(999, penetrationDepthCm),
    wavelengthMediumCm: Math.min(999, wavelengthMediumCm),
    cutoffFreqGHz,
    belowCutoff,
    effectiveTanDelta,
  };
}
