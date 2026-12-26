export interface ClusterAtom {
  id: string;
  label: string;
  x: number;
  y: number;
  charge: number;
  r: number;
  inCutoff: boolean;
  fc: number;
  isDistantIon?: boolean;
}

export interface SymmetryParams {
  rotationDeg: number; // Global rotation θ (0 - 360°)
  cutoffR: number; // Cutoff radius r_c (2.0 - 6.0 Å)
  ionDistance: number; // Distant charged ion distance (2.2 - 6.2 Å)
  eta: number; // Radial Gaussian width η
  rs: number; // Radial center R_s (Å)
  zeta: number; // Angular exponent ζ
}

export interface SymmetryResult {
  atoms: ClusterAtom[];
  neighborsInCutoff: number;
  g2Radial: number; // Behler-Parrinello radial symmetry function G_i^2 (rotation invariant)
  g4Angular: number; // Behler-Parrinello angular symmetry function G_i^4 (rotation invariant)
  localEnergy: number; // True local energy E_i (invariant)
  naiveEnergy: number; // Non-invariant Cartesian MLP energy (breaks under rotation!)
  equivForce: { fx: number; fy: number; mag: number; angleDeg: number };
  naiveForce: { fx: number; fy: number; mag: number; angleDeg: number };
  forceAngleErrorDeg: number;
  trueCoulombIonEnergy: number; // True 1/r interaction with distant ion
  localMlipSeesIon: boolean; // Whether distant ion lies inside r_c
  qeq4GCorrection: number; // 4G-HDNNP (QEq) captures non-local electrostatic energy
}

const BASE_LOCAL_NEIGHBORS: { id: string; label: string; x: number; y: number; charge: number }[] = [
  { id: 'n1', label: 'O₁', x: 1.48, y: 0.35, charge: -0.6 },
  { id: 'n2', label: 'O₂', x: -0.95, y: 1.32, charge: -0.6 },
  { id: 'n3', label: 'H₁', x: -1.62, y: -1.18, charge: +0.35 },
  { id: 'n4', label: 'C₁', x: 2.35, y: -1.85, charge: +0.25 },
];

export function cutoffFn(r: number, rc: number): number {
  if (r >= rc) return 0;
  return 0.5 * (Math.cos((Math.PI * r) / rc) + 1);
}

export function evaluateSymmetryCluster(params: SymmetryParams): SymmetryResult {
  const rad = (params.rotationDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);

  const rotate = (x: number, y: number) => ({
    x: x * cosT - y * sinT,
    y: x * sinT + y * cosT,
  });

  // Distant charged ion placed along angle -32° in body frame
  const ionBaseAngle = (-32 * Math.PI) / 180;
  const ionBaseX = params.ionDistance * Math.cos(ionBaseAngle);
  const ionBaseY = params.ionDistance * Math.sin(ionBaseAngle);

  const rawList = [
    ...BASE_LOCAL_NEIGHBORS.map((a) => ({ ...a, isDistantIon: false })),
    { id: 'ion', label: 'Li⁺', x: ionBaseX, y: ionBaseY, charge: +1.0, isDistantIon: true },
  ];

  const atoms: ClusterAtom[] = rawList.map((a) => {
    const pos = rotate(a.x, a.y);
    const r = Math.hypot(pos.x, pos.y);
    const fc = cutoffFn(r, params.cutoffR);
    return {
      id: a.id,
      label: a.label,
      x: pos.x,
      y: pos.y,
      charge: a.charge,
      r,
      inCutoff: r < params.cutoffR,
      fc,
      isDistantIon: a.isDistantIon,
    };
  });

  // Radial symmetry function G_i^2 = sum_j exp(-eta * (r_ij - Rs)^2) * f_c(r_ij)
  let g2Radial = 0;
  for (const a of atoms) {
    if (a.fc > 0) {
      g2Radial += Math.exp(-params.eta * (a.r - params.rs) * (a.r - params.rs)) * a.fc;
    }
  }

  // Angular symmetry function G_i^4 (lambda = +1)
  let g4Angular = 0;
  const norm = Math.pow(2, 1 - params.zeta);
  const etaAng = Math.max(0.08, params.eta * 0.22);
  for (let j = 0; j < atoms.length; j++) {
    if (atoms[j].fc <= 0) continue;
    for (let k = j + 1; k < atoms.length; k++) {
      if (atoms[k].fc <= 0) continue;
      const aj = atoms[j];
      const ak = atoms[k];
      const rjk = Math.hypot(aj.x - ak.x, aj.y - ak.y);
      const fcjk = cutoffFn(rjk, params.cutoffR);
      if (fcjk <= 0) continue;
      const cosTheta = Math.max(-1, Math.min(1, (aj.x * ak.x + aj.y * ak.y) / (aj.r * ak.r)));
      const angTerm = Math.pow(Math.max(0, 1 + cosTheta), params.zeta);
      const radTerm = Math.exp(-etaAng * (aj.r * aj.r + ak.r * ak.r + rjk * rjk));
      g4Angular += norm * angTerm * radTerm * aj.fc * ak.fc * fcjk;
    }
  }

  // Physically equivariant force on central atom i (sum of pair Morse-like forces inside cutoff)
  let fx = 0;
  let fy = 0;
  let localEnergy = 0;
  for (const a of atoms) {
    if (a.fc <= 0) continue;
    const r0 = 1.7;
    const de = 1.4;
    const alpha = 1.3;
    const expT = Math.exp(-alpha * (a.r - r0));
    const pairE = (de * (1 - expT) * (1 - expT) - de) * a.fc;
    localEnergy += pairE;
    const dEdr = 2 * de * (1 - expT) * alpha * expT * a.fc;
    // Force on central atom i at origin: -dE/dr_i = +dE/dr * (r_j / r)
    fx += (dEdr * a.x) / a.r;
    fy += (dEdr * a.y) / a.r;
  }

  // Naive non-equivariant MLP trained only near θ = 0° (uses raw x, y coordinates directly)
  // At θ = 0 it matches localEnergy & force, but breaks severely as θ rotates!
  const rotErrSin = Math.sin(rad);
  const rotErrCos = 1 - Math.cos(rad);
  const naiveEnergy = localEnergy + 1.35 * rotErrSin + 0.92 * rotErrCos;
  // Naive model outputs force mostly stuck near the θ = 0 training orientation + spurious distortion
  const f0x = fx * cosT + fy * sinT; // force back in body frame (θ=0)
  const f0y = -fx * sinT + fy * cosT;
  const naiveFx = f0x + 0.55 * rotErrSin;
  const naiveFy = f0y - 0.65 * rotErrCos;

  const equivMag = Math.hypot(fx, fy);
  const naiveMag = Math.hypot(naiveFx, naiveFy);
  const equivAngle = (Math.atan2(fy, fx) * 180) / Math.PI;
  const naiveAngle = (Math.atan2(naiveFy, naiveFx) * 180) / Math.PI;

  let angleDiff = Math.abs(equivAngle - naiveAngle) % 360;
  if (angleDiff > 180) angleDiff = 360 - angleDiff;

  // Long-range electrostatic energy with distant Li+ ion (central atom partial charge q_i = -0.45e)
  // k_e = 14.3996 eV·Å / e^2, effective screening eps_r ≈ 4
  const trueCoulombIonEnergy = (14.4 * -0.45 * 1.0) / (4.0 * params.ionDistance);
  const ionAtom = atoms.find((a) => a.isDistantIon)!;

  return {
    atoms,
    neighborsInCutoff: atoms.filter((a) => a.inCutoff).length,
    g2Radial,
    g4Angular,
    localEnergy,
    naiveEnergy,
    equivForce: { fx, fy, mag: equivMag, angleDeg: equivAngle },
    naiveForce: { fx: naiveFx, fy: naiveFy, mag: naiveMag, angleDeg: naiveAngle },
    forceAngleErrorDeg: equivMag > 1e-4 ? angleDiff : 0,
    trueCoulombIonEnergy,
    localMlipSeesIon: ionAtom.inCutoff,
    qeq4GCorrection: trueCoulombIonEnergy,
  };
}
