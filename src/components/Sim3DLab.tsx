import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Play, Pause, RotateCcw, Compass, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Camera3D,
  Vec3,
  drawAxesGizmo,
  drawShadedSphere,
  drawWireBox,
  projectPoint,
  thermalColor,
} from '../utils/canvas3d';

export type Sim3DMode = 'md' | 'dft' | 'fes' | 'fem';

interface Sim3DLabProps {
  mode: Sim3DMode;
}

// ==================== MD 3D PHYSICS HELPERS ====================
interface MDAtom3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  x0: number;
  y0: number;
  z0: number;
  trail: Vec3[];
}

function createMDLattice(nSide: number, temp: number): MDAtom3D[] {
  const atoms: MDAtom3D[] = [];
  const L = 2.0; // box [-1, 1]^3
  const step = L / nSide;
  const vScale = Math.sqrt(Math.max(0.02, temp)) * 0.55;
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let ix = 0; ix < nSide; ix++) {
    for (let iy = 0; iy < nSide; iy++) {
      for (let iz = 0; iz < nSide; iz++) {
        const x = -1 + (ix + 0.5) * step;
        const y = -1 + (iy + 0.5) * step;
        const z = -1 + (iz + 0.5) * step;
        atoms.push({
          x,
          y,
          z,
          vx: (rand() - 0.5) * 2 * vScale,
          vy: (rand() - 0.5) * 2 * vScale,
          vz: (rand() - 0.5) * 2 * vScale,
          x0: x,
          y0: y,
          z0: z,
          trail: [],
        });
      }
    }
  }
  return atoms;
}

function stepMD3D(atoms: MDAtom3D[], targetTemp: number, dt = 0.014, recordTrail = false) {
  const n = atoms.length;
  const L = 2.0;
  const sigma = n <= 27 ? 0.52 : 0.39;
  const sig2 = sigma * sigma;
  const rc2 = (sigma * 2.1) ** 2;
  const fx = new Float64Array(n);
  const fy = new Float64Array(n);
  const fz = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let dx = atoms[i].x - atoms[j].x;
      let dy = atoms[i].y - atoms[j].y;
      let dz = atoms[i].z - atoms[j].z;
      // Minimum image convention
      if (dx > 1) dx -= L;
      else if (dx < -1) dx += L;
      if (dy > 1) dy -= L;
      else if (dy < -1) dy += L;
      if (dz > 1) dz -= L;
      else if (dz < -1) dz += L;

      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 < rc2 && r2 > 1e-4) {
        const r2Clamp = Math.max(r2, sig2 * 0.58);
        const sr2 = sig2 / r2Clamp;
        const sr6 = sr2 * sr2 * sr2;
        const fMag = Math.min(45, (24 * (2 * sr6 * sr6 - sr6)) / r2Clamp);
        fx[i] += fMag * dx;
        fy[i] += fMag * dy;
        fz[i] += fMag * dz;
        fx[j] -= fMag * dx;
        fy[j] -= fMag * dy;
        fz[j] -= fMag * dz;
      }
    }
  }

  let keSum = 0;
  for (let i = 0; i < n; i++) {
    const a = atoms[i];
    a.vx += fx[i] * dt * 0.14;
    a.vy += fy[i] * dt * 0.14;
    a.vz += fz[i] * dt * 0.14;

    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.z += a.vz * dt;

    // Periodic wrap
    if (a.x > 1) a.x -= L;
    else if (a.x < -1) a.x += L;
    if (a.y > 1) a.y -= L;
    else if (a.y < -1) a.y += L;
    if (a.z > 1) a.z -= L;
    else if (a.z < -1) a.z += L;

    keSum += 0.5 * (a.vx * a.vx + a.vy * a.vy + a.vz * a.vz);

    if (recordTrail) {
      if (a.trail.length > 0) {
        const prev = a.trail[a.trail.length - 1];
        if (Math.hypot(a.x - prev.x, a.y - prev.y, a.z - prev.z) > 0.7) {
          a.trail = [];
        }
      }
      a.trail.push({ x: a.x, y: a.y, z: a.z });
      if (a.trail.length > 14) a.trail.shift();
    } else if (a.trail.length > 0) {
      a.trail = [];
    }
  }

  // Soft velocity rescaling thermostat (Berendsen-like visual stability)
  const instT = Math.max(1e-4, (2 * keSum) / (3 * n));
  const lam = Math.sqrt(1 + 0.12 * (targetTemp / instT - 1));
  const clampedLam = Math.max(0.85, Math.min(1.15, lam));
  for (let i = 0; i < n; i++) {
    atoms[i].vx *= clampedLam;
    atoms[i].vy *= clampedLam;
    atoms[i].vz *= clampedLam;
  }

  // Mean displacement from initial lattice (visual melting metric)
  let disp = 0;
  for (let i = 0; i < n; i++) {
    let dx = atoms[i].x - atoms[i].x0;
    let dy = atoms[i].y - atoms[i].y0;
    let dz = atoms[i].z - atoms[i].z0;
    if (dx > 1) dx -= L;
    else if (dx < -1) dx += L;
    if (dy > 1) dy -= L;
    else if (dy < -1) dy += L;
    if (dz > 1) dz -= L;
    else if (dz < -1) dz += L;
    disp += Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  return { instT, meanDisp: disp / n };
}

// ==================== DFT 3D ORBITAL CLOUD GENERATOR ====================
type OrbitalPreset = '1s' | '2pz' | '3dz2' | '3dx2y2' | 'sigma-bond' | 'sigma-star' | 'h2o-esp';

interface CloudDot {
  x: number;
  y: number;
  z: number;
  phase: number; // +1 or -1 (or ESP value in [-1, 1])
  weight: number;
}

function evalOrbitalWavefunction(preset: OrbitalPreset, x: number, y: number, z: number): number {
  const r = Math.sqrt(x * x + y * y + z * z) + 1e-6;
  if (preset === '1s') {
    return Math.exp(-1.75 * r);
  }
  if (preset === '2pz') {
    return z * Math.exp(-1.55 * r);
  }
  if (preset === '3dz2') {
    return ((3 * z * z - r * r) / (r * r)) * r * Math.exp(-1.55 * r);
  }
  if (preset === '3dx2y2') {
    return ((x * x - y * y) / (r * r)) * r * Math.exp(-1.55 * r);
  }
  if (preset === 'sigma-bond') {
    const r1 = Math.sqrt((x + 0.55) ** 2 + y * y + z * z);
    const r2 = Math.sqrt((x - 0.55) ** 2 + y * y + z * z);
    return Math.exp(-2.1 * r1) + Math.exp(-2.1 * r2);
  }
  if (preset === 'sigma-star') {
    const r1 = Math.sqrt((x + 0.58) ** 2 + y * y + z * z);
    const r2 = Math.sqrt((x - 0.58) ** 2 + y * y + z * z);
    return Math.exp(-2.1 * r1) - Math.exp(-2.1 * r2);
  }
  // H2O electrostatic potential shell
  const rO = Math.sqrt(x * x + (y - 0.25) ** 2 + z * z);
  const rH1 = Math.sqrt((x + 0.62) ** 2 + (y + 0.32) ** 2 + z * z);
  const rH2 = Math.sqrt((x - 0.62) ** 2 + (y + 0.32) ** 2 + z * z);
  const env = Math.exp(-2.3 * Math.min(rO, rH1, rH2));
  const esp = -0.82 / (rO + 0.25) + 0.41 / (rH1 + 0.25) + 0.41 / (rH2 + 0.25);
  return env > 0.14 ? Math.tanh(esp * 0.9) * env : 0;
}

function generateOrbitalCloud(preset: OrbitalPreset, isoLevel: number): CloudDot[] {
  const dots: CloudDot[] = [];
  let seed = 424242;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const maxVal = preset === '1s' ? 1.0 : preset === '2pz' ? 0.24 : preset === '3dz2' ? 0.42 : preset === '3dx2y2' ? 0.24 : preset === 'h2o-esp' ? 0.55 : 0.95;
  const thresh = maxVal * isoLevel;
  let attempts = 0;
  while (dots.length < 480 && attempts < 24000) {
    attempts++;
    const x = (rand() - 0.5) * 3.0;
    const y = (rand() - 0.5) * 3.0;
    const z = (rand() - 0.5) * 3.0;
    const val = evalOrbitalWavefunction(preset, x, y, z);
    const mag = Math.abs(val);
    if (mag >= thresh && rand() < Math.min(1, (mag / maxVal) * 2.2)) {
      dots.push({
        x,
        y,
        z,
        phase: val >= 0 ? 1 : -1,
        weight: Math.min(1, mag / maxVal),
      });
    }
  }
  return dots;
}

// ==================== FES 3D SURFACE FUNCTION ====================
function evalFES(u: number, v: number): number {
  // Double-well curved valley with saddle near (0, 0.25) and central barrier hill near (0, -0.35)
  const basinA = -1.15 * Math.exp(-((u + 0.72) ** 2 / 0.22 + (v + 0.12) ** 2 / 0.28));
  const basinB = -1.05 * Math.exp(-((u - 0.72) ** 2 / 0.22 + (v + 0.08) ** 2 / 0.28));
  const centralPeak = 0.85 * Math.exp(-(u * u / 0.22 + (v + 0.32) ** 2 / 0.22));
  const walls = 0.28 * (u * u * u * u + v * v * v * v);
  return basinA + basinB + centralPeak + walls;
}

export const Sim3DLab: React.FC<Sim3DLabProps> = ({ mode }) => {
  const { isEn, t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Shared 3D camera state (stored in ref for 60fps drag + smooth animation)
  const camRef = useRef<Camera3D>({
    yaw: mode === 'fes' ? 0.62 : 0.55,
    pitch: mode === 'fes' ? 0.58 : 0.34,
    zoom: 1.0,
    fov: 370,
    dist: 4.5,
  });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  const [autoRotate, setAutoRotate] = useState<boolean>(mode === 'dft');
  const [playing, setPlaying] = useState<boolean>(true);

  // Mode-specific controls
  // 1. MD 3D
  const [mdTemp, setMdTemp] = useState<number>(0.45);
  const [mdSize, setMdSize] = useState<3 | 4>(3); // 27 or 64 atoms
  const [mdTrail, setMdTrail] = useState<boolean>(true);
  const [mdStats, setMdStats] = useState<{ instT: number; meanDisp: number }>({ instT: 0.45, meanDisp: 0.05 });
  const mdAtomsRef = useRef<MDAtom3D[]>(createMDLattice(3, 0.45));

  // 2. DFT 3D
  const [orbPreset, setOrbPreset] = useState<OrbitalPreset>('sigma-bond');
  const [orbIso, setOrbIso] = useState<number>(0.22);
  const [orbCutaway, setOrbCutaway] = useState<boolean>(false);
  const orbDots = useMemo(() => generateOrbitalCloud(orbPreset, orbIso), [orbPreset, orbIso]);

  // 3. FES 3D (CI-NEB / WT-MetaD)
  const [fesSubMode, setFesSubMode] = useState<'neb' | 'metad'>('neb');
  const [nebRelax, setNebRelax] = useState<number>(0.85); // 0 = straight line over peak, 1 = curved MEP through saddle
  const [metaHills, setMetaHills] = useState<number>(18); // number of deposited Gaussians (0..40)

  // 4. FEM 3D Cylinder Reactor
  const [femMeshRes, setFemMeshRes] = useState<'coarse' | 'medium' | 'fine'>('medium');
  const [femDp, setFemDp] = useState<number>(0.45); // normalized penetration depth (0.15 skin .. 1.2 bulk)
  const [femFlow, setFemFlow] = useState<number>(0.35); // convection smoothing
  const [femSlice, setFemSlice] = useState<'90' | '180' | '360'>('90');

  // Reset MD atoms when size changes
  useEffect(() => {
    if (mode === 'md') {
      mdAtomsRef.current = createMDLattice(mdSize, mdTemp);
    }
  }, [mdSize, mode]);

  const handleResetView = () => {
    camRef.current = {
      yaw: mode === 'fes' ? 0.62 : 0.55,
      pitch: mode === 'fes' ? 0.58 : 0.34,
      zoom: 1.0,
      fov: 370,
      dist: 4.5,
    };
    if (mode === 'md') {
      mdAtomsRef.current = createMDLattice(mdSize, mdTemp);
    }
  };

  // Pointer drag + wheel zoom handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    camRef.current.yaw += dx * 0.0085;
    camRef.current.pitch = Math.max(-1.25, Math.min(1.35, camRef.current.pitch + dy * 0.0085));
  };
  const handlePointerUp = () => {
    dragRef.current.active = false;
  };
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.92 : 1.08;
    camRef.current.zoom = Math.max(0.55, Math.min(2.1, camRef.current.zoom * factor));
  };

  // Main 3D animation/render loop
  useEffect(() => {
    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame++;
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const W = canvas.width;
      const H = canvas.height;
      const cam = camRef.current;
      if (autoRotate && !dragRef.current.active) {
        cam.yaw += 0.0065;
      }

      // Deep dark scientific backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#070d1b');
      bg.addColorStop(1, '#0f172a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (mode === 'md') {
        if (playing) {
          const st = stepMD3D(mdAtomsRef.current, mdTemp, 0.015, mdTrail);
          if (frame % 12 === 0) setMdStats(st);
        }
        drawWireBox(ctx, 1.02, cam, W, H, 'rgba(56, 189, 248, 0.35)');

        // Draw trails first
        if (mdTrail) {
          ctx.save();
          ctx.lineWidth = 1.2;
          for (const a of mdAtomsRef.current) {
            if (a.trail.length < 2) continue;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.beginPath();
            a.trail.forEach((pt, idx) => {
              const p = projectPoint(pt, cam, W, H);
              if (idx === 0) ctx.moveTo(p.x, p.y);
              else ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
          }
          ctx.restore();
        }

        // Depth-sort atoms
        const items = mdAtomsRef.current.map((a) => {
          const p = projectPoint(a, cam, W, H);
          const speed = Math.hypot(a.vx, a.vy, a.vz);
          return { p, speed };
        });
        items.sort((a, b) => a.p.z - b.p.z);

        const atomRadiusWorld = mdSize === 3 ? 0.135 : 0.102;
        for (const it of items) {
          const rPx = atomRadiusWorld * it.p.scale;
          const col = thermalColor(Math.min(1, it.speed / 1.8));
          drawShadedSphere(ctx, it.p.x, it.p.y, rPx, col, '#e0f2fe', 0.96);
        }
      } else if (mode === 'dft') {
        // Subtle reference box
        drawWireBox(ctx, 1.25, cam, W, H, 'rgba(148, 163, 184, 0.14)');

        interface DrawItem {
          z: number;
          draw: () => void;
        }
        const drawables: DrawItem[] = [];

        // Nuclei
        const nucleiList: { pos: Vec3; r: number; col: string; lbl: string }[] =
          orbPreset === 'sigma-bond' || orbPreset === 'sigma-star'
            ? [
                { pos: { x: -0.56, y: 0, z: 0 }, r: 0.13, col: '#f43f5e', lbl: 'H' },
                { pos: { x: 0.56, y: 0, z: 0 }, r: 0.13, col: '#f43f5e', lbl: 'H' },
              ]
            : orbPreset === 'h2o-esp'
            ? [
                { pos: { x: 0, y: 0.25, z: 0 }, r: 0.19, col: '#ef4444', lbl: 'O' },
                { pos: { x: -0.62, y: -0.32, z: 0 }, r: 0.12, col: '#e2e8f0', lbl: 'H' },
                { pos: { x: 0.62, y: -0.32, z: 0 }, r: 0.12, col: '#e2e8f0', lbl: 'H' },
              ]
            : [{ pos: { x: 0, y: 0, z: 0 }, r: 0.14, col: '#f59e0b', lbl: '+' }];

        for (const n of nucleiList) {
          const p = projectPoint(n.pos, cam, W, H);
          drawables.push({
            z: p.z,
            draw: () => {
              drawShadedSphere(ctx, p.x, p.y, n.r * p.scale, n.col, '#ffffff', 1);
              ctx.fillStyle = '#0f172a';
              ctx.font = '800 10px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(n.lbl, p.x, p.y + 3.5);
            },
          });
        }

        // Orbital cloud points
        for (const d of orbDots) {
          if (orbCutaway && d.z > 0.05) continue;
          const p = projectPoint(d, cam, W, H);
          const rPx = (0.042 + 0.036 * d.weight) * p.scale;
          const color =
            orbPreset === 'h2o-esp'
              ? d.phase > 0
                ? '#38bdf8' // delta+ near H
                : '#fb7185' // delta- near O
              : d.phase > 0
              ? '#38bdf8' // + phase lobe
              : '#f43f5e'; // - phase lobe
          drawables.push({
            z: p.z,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = 0.28 + 0.45 * d.weight;
              ctx.beginPath();
              ctx.arc(p.x, p.y, Math.max(1.6, rPx), 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.fill();
              ctx.restore();
            },
          });
        }

        drawables.sort((a, b) => a.z - b.z);
        for (const item of drawables) item.draw();
      } else if (mode === 'fes') {
        // 3D Free Energy Surface + CI-NEB or WT-MetaD overlay
        const N = 22;
        const gridPts: { u: number; v: number; f: number; p: ReturnType<typeof projectPoint> }[][] = [];

        // Precompute WT-MetaD deposited Gaussian hills inside left basin
        const hillList: { u: number; v: number; h: number }[] = [];
        if (fesSubMode === 'metad') {
          for (let k = 0; k < metaHills; k++) {
            const frac = k / 40;
            const hu = -0.72 + Math.sin(k * 1.7) * 0.24 + Math.max(0, frac - 0.55) * 1.45;
            const hv = -0.1 + Math.cos(k * 2.3) * 0.24 + (frac > 0.55 ? 0.35 : 0);
            const hh = 0.14 * Math.exp(-k * 0.032); // well-tempered decay
            hillList.push({ u: hu, v: hv, h: hh });
          }
        }

        const evalBias = (u: number, v: number) => {
          let b = 0;
          for (const hl of hillList) {
            b += hl.h * Math.exp(-((u - hl.u) ** 2 + (v - hl.v) ** 2) / 0.11);
          }
          return b;
        };

        for (let i = 0; i <= N; i++) {
          const row: { u: number; v: number; f: number; p: ReturnType<typeof projectPoint> }[] = [];
          const u = -1.25 + (2.5 * i) / N;
          for (let j = 0; j <= N; j++) {
            const v = -1.25 + (2.5 * j) / N;
            const fRaw = evalFES(u, v);
            const fBiased = fesSubMode === 'metad' ? fRaw + evalBias(u, v) : fRaw;
            const y3d = Math.max(-1.0, Math.min(1.1, fBiased * 0.65));
            row.push({
              u,
              v,
              f: fBiased,
              p: projectPoint({ x: u, y: y3d, z: v }, cam, W, H),
            });
          }
          gridPts.push(row);
        }

        // Collect quads and painter-sort
        const quads: { z: number; pts: ReturnType<typeof projectPoint>[]; fAvg: number }[] = [];
        for (let i = 0; i < N; i++) {
          for (let j = 0; j < N; j++) {
            const a = gridPts[i][j];
            const b = gridPts[i + 1][j];
            const c = gridPts[i + 1][j + 1];
            const d = gridPts[i][j + 1];
            const zAvg = (a.p.z + b.p.z + c.p.z + d.p.z) * 0.25;
            const fAvg = (a.f + b.f + c.f + d.f) * 0.25;
            quads.push({ z: zAvg, pts: [a.p, b.p, c.p, d.p], fAvg });
          }
        }
        quads.sort((a, b) => a.z - b.z);

        for (const q of quads) {
          const norm = (q.fAvg + 1.1) / 2.2;
          ctx.beginPath();
          ctx.moveTo(q.pts[0].x, q.pts[0].y);
          ctx.lineTo(q.pts[1].x, q.pts[1].y);
          ctx.lineTo(q.pts[2].x, q.pts[2].y);
          ctx.lineTo(q.pts[3].x, q.pts[3].y);
          ctx.closePath();
          ctx.fillStyle = thermalColor(norm);
          ctx.globalAlpha = 0.78;
          ctx.fill();
          ctx.globalAlpha = 0.28;
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        if (fesSubMode === 'neb') {
          // 9 NEB images transitioning from straight line (v=-0.1) to curved MEP over saddle (v=+0.38)
          const nImg = 9;
          const imgProj: { p: ReturnType<typeof projectPoint>; isCI: boolean }[] = [];
          for (let k = 0; k < nImg; k++) {
            const s = k / (nImg - 1);
            const u = -0.72 + 1.44 * s;
            const vStraight = -0.12 + 0.04 * s;
            const vMEP = vStraight + 0.56 * Math.sin(Math.PI * s);
            const v = vStraight * (1 - nebRelax) + vMEP * nebRelax;
            const f = evalFES(u, v);
            const y3d = Math.max(-1.0, Math.min(1.1, f * 0.65)) + 0.08;
            imgProj.push({
              p: projectPoint({ x: u, y: y3d, z: v }, cam, W, H),
              isCI: k === 4,
            });
          }
          // Draw elastic springs
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          imgProj.forEach((im, idx) => {
            if (idx === 0) ctx.moveTo(im.p.x, im.p.y);
            else ctx.lineTo(im.p.x, im.p.y);
          });
          ctx.stroke();

          for (const im of imgProj) {
            drawShadedSphere(
              ctx,
              im.p.x,
              im.p.y,
              im.isCI ? 9.5 : 6.2,
              im.isCI ? '#f43f5e' : '#38bdf8',
              '#ffffff',
              1
            );
          }
        } else {
          // WT-MetaD walker position moving out of filled valley as hills accumulate
          const progress = Math.min(1, metaHills / 36);
          const wu = -0.72 + (progress > 0.6 ? (progress - 0.6) * 3.5 : Math.sin(frame * 0.07) * 0.25);
          const wv = progress > 0.6 ? 0.32 * Math.sin(((progress - 0.6) / 0.4) * Math.PI) : -0.1 + Math.cos(frame * 0.06) * 0.2;
          const wf = evalFES(wu, wv) + evalBias(wu, wv);
          const wp = projectPoint({ x: wu, y: Math.max(-1, Math.min(1.1, wf * 0.65)) + 0.1, z: wv }, cam, W, H);
          drawShadedSphere(ctx, wp.x, wp.y, 9.5, '#c084fc', '#ffffff', 1);
        }
      } else if (mode === 'fem') {
        // 3D Cylindrical Microwave Reactor with Cutaway Slice & Mesh Resolution
        const nR = femMeshRes === 'coarse' ? 3 : femMeshRes === 'medium' ? 5 : 8;
        const nZ = femMeshRes === 'coarse' ? 5 : femMeshRes === 'medium' ? 9 : 14;
        const nTheta = femMeshRes === 'coarse' ? 12 : femMeshRes === 'medium' ? 20 : 32;
        const maxAngle = femSlice === '90' ? Math.PI * 1.5 : femSlice === '180' ? Math.PI : Math.PI * 2;
        const R = 0.88;
        const Hcyl = 1.75;

        const evalTemp01 = (rNorm: number, zNorm: number) => {
          // Microwave absorption decays from outer wall with penetration depth femDp, plus axial standing wave
          const wallDist = 1 - rNorm;
          const skinHeat = Math.exp(-wallDist / Math.max(0.12, femDp));
          const focusCore = femDp > 0.65 ? 0.55 * Math.exp(-rNorm * rNorm * 4.5) * (femDp - 0.5) : 0;
          const standing = 0.72 + 0.28 * Math.sin(zNorm * Math.PI * 2.5);
          const raw = (skinHeat + focusCore) * standing;
          // Convection (femFlow) mixes radial gradient and shifts heat downstream (+z)
          const mixed = raw * (1 - femFlow * 0.55) + 0.42 * femFlow * (0.5 + 0.5 * zNorm);
          return Math.max(0, Math.min(1, mixed));
        };

        interface FemFace {
          z: number;
          pts: ReturnType<typeof projectPoint>[];
          temp: number;
        }
        const faces: FemFace[] = [];

        // 1. Outer cylindrical shell
        const dTh = maxAngle / nTheta;
        for (let it = 0; it < nTheta; it++) {
          const th0 = it * dTh;
          const th1 = (it + 1) * dTh;
          for (let iz = 0; iz < nZ; iz++) {
            const z0 = -Hcyl * 0.5 + (Hcyl * iz) / nZ;
            const z1 = -Hcyl * 0.5 + (Hcyl * (iz + 1)) / nZ;
            const p00 = projectPoint({ x: R * Math.cos(th0), y: z0, z: R * Math.sin(th0) }, cam, W, H);
            const p10 = projectPoint({ x: R * Math.cos(th1), y: z0, z: R * Math.sin(th1) }, cam, W, H);
            const p11 = projectPoint({ x: R * Math.cos(th1), y: z1, z: R * Math.sin(th1) }, cam, W, H);
            const p01 = projectPoint({ x: R * Math.cos(th0), y: z1, z: R * Math.sin(th0) }, cam, W, H);
            faces.push({
              z: (p00.z + p10.z + p11.z + p01.z) * 0.25,
              pts: [p00, p10, p11, p01],
              temp: evalTemp01(1.0, (iz + 0.5) / nZ),
            });
          }
        }

        // 2. Top cap & internal radial cutaway planes (when slice < 360)
        for (let ir = 0; ir < nR; ir++) {
          const r0 = (R * ir) / nR;
          const r1 = (R * (ir + 1)) / nR;
          const rMid = (ir + 0.5) / nR;
          // Top cap
          for (let it = 0; it < nTheta; it++) {
            const th0 = it * dTh;
            const th1 = (it + 1) * dTh;
            const yTop = Hcyl * 0.5;
            const p00 = projectPoint({ x: r0 * Math.cos(th0), y: yTop, z: r0 * Math.sin(th0) }, cam, W, H);
            const p10 = projectPoint({ x: r1 * Math.cos(th0), y: yTop, z: r1 * Math.sin(th0) }, cam, W, H);
            const p11 = projectPoint({ x: r1 * Math.cos(th1), y: yTop, z: r1 * Math.sin(th1) }, cam, W, H);
            const p01 = projectPoint({ x: r0 * Math.cos(th1), y: yTop, z: r0 * Math.sin(th1) }, cam, W, H);
            faces.push({
              z: (p00.z + p10.z + p11.z + p01.z) * 0.25,
              pts: [p00, p10, p11, p01],
              temp: evalTemp01(rMid, 1.0),
            });
          }
          // Cutaway internal planes at theta = 0 and theta = maxAngle
          if (femSlice !== '360') {
            for (const cutAngle of [0, maxAngle]) {
              const ca = Math.cos(cutAngle);
              const sa = Math.sin(cutAngle);
              for (let iz = 0; iz < nZ; iz++) {
                const z0 = -Hcyl * 0.5 + (Hcyl * iz) / nZ;
                const z1 = -Hcyl * 0.5 + (Hcyl * (iz + 1)) / nZ;
                const p00 = projectPoint({ x: r0 * ca, y: z0, z: r0 * sa }, cam, W, H);
                const p10 = projectPoint({ x: r1 * ca, y: z0, z: r1 * sa }, cam, W, H);
                const p11 = projectPoint({ x: r1 * ca, y: z1, z: r1 * sa }, cam, W, H);
                const p01 = projectPoint({ x: r0 * ca, y: z1, z: r0 * sa }, cam, W, H);
                faces.push({
                  z: (p00.z + p10.z + p11.z + p01.z) * 0.25,
                  pts: [p00, p10, p11, p01],
                  temp: evalTemp01(rMid, (iz + 0.5) / nZ),
                });
              }
            }
          }
        }

        faces.sort((a, b) => a.z - b.z);
        for (const f of faces) {
          ctx.beginPath();
          ctx.moveTo(f.pts[0].x, f.pts[0].y);
          ctx.lineTo(f.pts[1].x, f.pts[1].y);
          ctx.lineTo(f.pts[2].x, f.pts[2].y);
          ctx.lineTo(f.pts[3].x, f.pts[3].y);
          ctx.closePath();
          ctx.fillStyle = thermalColor(f.temp);
          ctx.globalAlpha = 0.88;
          ctx.fill();
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = '#090f1d';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Draw orientation gizmo & hint overlay
      drawAxesGizmo(ctx, cam, 36, H - 30, 22);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        isEn ? 'Drag to rotate 360° · Scroll to zoom' : 'ドラッグで 360° 回転 · ホイールで拡大縮小',
        W - 14,
        H - 12
      );

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode, autoRotate, playing, mdTemp, mdSize, mdTrail, orbPreset, orbDots, orbCutaway, fesSubMode, nebRelax, metaHills, femMeshRes, femDp, femFlow, femSlice, isEn]);

  const titles: Record<Sim3DMode, { ja: string; en: string; subJa: string; subEn: string }> = {
    md: {
      ja: '3D 分子動力学（MD）周期セル体験ラボ',
      en: '3D Molecular Dynamics (MD) Periodic Box Lab',
      subJa: '3次元 PBC 立方体ボックス内で Lennard-Jones 粒子をリアルタイム時間積分。温度 T* を上げて結晶格子振動 → 液体融解 → 気体拡散を 360° 観察できます。',
      subEn: 'Real-time 3D Lennard-Jones dynamics in a periodic cube. Raise temperature T* to watch crystal vibration melt into liquid diffusion and gas expansion from any angle.',
    },
    dft: {
      ja: '3D 量子軌道・電子雲ビューア（s / p / d・σ結合・H₂O 極性）',
      en: '3D Molecular Orbital & Electron Cloud Viewer',
      subJa: '1D モデルでは見えない 3次元空間の軌道形状（節面・正負位相の赤/青ローブ）と、共有結合性 σ 軌道 vs 反結合性 σ* 軌道の違いを 360° 回転観察できます。',
      subEn: 'Rotate 3D atomic/molecular orbitals (positive cyan vs. negative coral phase lobes) and compare bonding σ vs. antibonding σ* nodal planes and H₂O polarity.',
    },
    fes: {
      ja: '3D 自由エネルギー曲面（FES）＆ CI-NEB / WT-MetaD 立体体験',
      en: '3D Free Energy Surface (FES): CI-NEB & WT-MetaD',
      subJa: '2つの集団変数 (s₁, s₂) 上の立体的な山谷地形で、CI-NEB が峠（1次鞍点・赤球）へ登る様子と、WT-MetaD がガウス丘で谷を埋めて脱出する様子を回転観察できます。',
      subEn: 'Explore a 3D landscape over two CVs (s₁, s₂): watch CI-NEB climb onto the 1st-order saddle point (red) or WT-MetaD fill a valley with Gaussian hills to escape.',
    },
    fem: {
      ja: '3D FEM 円筒反応器メッシュ ＆ マイクロ波加熱 断面スライス',
      en: '3D FEM Cylindrical Reactor Mesh & Microwave Thermal Slice',
      subJa: '3D メッシュ解像度（要素数・DOF 増大）と、マイクロ波浸透深さ D_p・対流流速による内部ホットスポット分布を断面カットで 360° 覗き込めます。',
      subEn: 'Inspect 3D mesh resolution (DOF scaling) and internal thermal hotspots controlled by microwave penetration depth D_p and convective flow via cutaway slices.',
    },
  };

  const meta = titles[mode];
  const femElements = femMeshRes === 'coarse' ? 180 : femMeshRes === 'medium' ? 900 : 3584;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <strong style={{ fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Box size={17} className="text-accent" /> {isEn ? meta.en : meta.ja}
          </strong>
          <div className="text-secondary" style={{ fontSize: '0.82rem', marginTop: 3 }}>
            {isEn ? meta.subEn : meta.subJa}
          </div>
        </div>
        <div className="preset-row">
          <button
            className={`btn-secondary btn-sm ${autoRotate ? 'active-pill' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <Compass size={14} /> {t('自動回転', 'Auto-Rotate')}: {autoRotate ? 'ON' : 'OFF'}
          </button>
          <button className="btn-ghost btn-sm" onClick={handleResetView}>
            <RotateCcw size={14} /> {t('視点リセット', 'Reset View')}
          </button>
        </div>
      </div>

      <div className="sim-layout">
        {/* Interactive 3D Canvas */}
        <div className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <canvas
            ref={canvasRef}
            width={560}
            height={380}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 12,
              cursor: 'grab',
              touchAction: 'none',
              display: 'block',
            }}
          />
          {mode === 'md' && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <button className="btn-primary btn-sm" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause size={14} /> : <Play size={14} />}
                {playing ? t('一時停止', 'Pause') : t('再開', 'Resume')}
              </button>
              <div className="mono text-secondary" style={{ fontSize: '0.78rem' }}>
                {t('実測 T*:', 'Inst. T*:')} <strong>{mdStats.instT.toFixed(2)}</strong> ·{' '}
                {t('格子変位:', 'Displacement:')} <strong>{mdStats.meanDisp.toFixed(2)}</strong>{' '}
                ({mdStats.meanDisp < 0.16 ? t('結晶相', 'Crystal') : mdStats.meanDisp < 0.42 ? t('融解・液体相', 'Liquid') : t('気体・高拡散', 'Gas / Diffusive')})
              </div>
            </div>
          )}
        </div>

        {/* Mode-specific Controls */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          {mode === 'md' && (
            <>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('目標温度 T*（結晶 → 液体 → 気体）', 'Target Temperature T* (Solid → Liquid → Gas)')}</span>
                  <span className="control-value">{mdTemp.toFixed(2)}</span>
                </div>
                <input type="range" min={0.05} max={2.4} step={0.05} value={mdTemp} onChange={(e) => setMdTemp(parseFloat(e.target.value))} />
                <div className="preset-row" style={{ marginTop: 6 }}>
                  <button className="btn-secondary btn-sm" onClick={() => setMdTemp(0.08)}>{t('低温・結晶 (0.08)', 'Crystal (0.08)')}</button>
                  <button className="btn-secondary btn-sm" onClick={() => setMdTemp(0.75)}>{t('中温・液体 (0.75)', 'Liquid (0.75)')}</button>
                  <button className="btn-secondary btn-sm" onClick={() => setMdTemp(2.0)}>{t('高温・気体 (2.0)', 'Gas (2.0)')}</button>
                </div>
              </div>

              <div className="control-group">
                <label className="control-label">{t('3D 格子サイズ（粒子数 N）', '3D Lattice Size (Atoms N)')}</label>
                <div className="preset-row">
                  <button className={`btn-secondary btn-sm ${mdSize === 3 ? 'active-pill' : ''}`} onClick={() => setMdSize(3)}>3×3×3 (27 {t('原子', 'atoms')})</button>
                  <button className={`btn-secondary btn-sm ${mdSize === 4 ? 'active-pill' : ''}`} onClick={() => setMdSize(4)}>4×4×4 (64 {t('原子', 'atoms')})</button>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={mdTrail} onChange={(e) => setMdTrail(e.target.checked)} />
                {t('原子の 3D 移動軌跡（トレイル）を表示', 'Show 3D atomic motion trails')}
              </label>

              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>{t('観察ポイント：', 'What to Observe: ')}</strong>
                {t(
                  '粒子が青い枠の壁を突き抜けると、反対側の面から同じ速度で現れます（3次元周期境界条件 PBC）。T* = 0.08 では各原子が格子点の周りで振動するだけですが、T* ≥ 0.7 では格子が崩れて 3D 拡散を始めます。',
                  'When an atom exits one face of the cyan cube, it re-enters from the opposite face (3D PBC). At T* = 0.08 atoms vibrate around lattice sites; above T* ≈ 0.7 the crystal melts into 3D liquid diffusion.'
                )}
              </div>
            </>
          )}

          {mode === 'dft' && (
            <>
              <div className="control-group">
                <label className="control-label">{t('表示する 3D 軌道 / 分子モデル', 'Select 3D Orbital / Molecule')}</label>
                <div className="preset-row">
                  {(
                    [
                      ['1s', '1s 軌道', '1s Orbital'],
                      ['2pz', '2p_z 軌道', '2p_z Orbital'],
                      ['3dz2', '3d_z² 軌道', '3d_z² Orbital'],
                      ['3dx2y2', '3d_x²-y² 軌道', '3d_x²-y² Orbital'],
                      ['sigma-bond', 'H₂ σ 結合性', 'H₂ σ Bonding'],
                      ['sigma-star', 'H₂ σ* 反結合性', 'H₂ σ* Antibonding'],
                      ['h2o-esp', 'H₂O 静電マップ', 'H₂O ESP Map'],
                    ] as [OrbitalPreset, string, string][]
                  ).map(([id, ja, en]) => (
                    <button
                      key={id}
                      className={`btn-secondary btn-sm ${orbPreset === id ? 'active-pill' : ''}`}
                      onClick={() => setOrbPreset(id)}
                    >
                      {isEn ? en : ja}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('等値面しきい値（雲の濃さ）', 'Isosurface Threshold')}</span>
                  <span className="control-value">{orbIso.toFixed(2)}</span>
                </div>
                <input type="range" min={0.08} max={0.45} step={0.02} value={orbIso} onChange={(e) => setOrbIso(parseFloat(e.target.value))} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={orbCutaway} onChange={(e) => setOrbCutaway(e.target.checked)} />
                {t('手前半分を断面カット（内部の原子核と節面を見る）', 'Cutaway front half (inspect core & nodal plane)')}
              </label>

              <div className="callout" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>{t('色と物理の意味：', 'Color Legend: ')}</strong>
                {orbPreset === 'h2o-esp'
                  ? t('赤（δ−）は酸素側の電子が豊富な負極性領域、青（δ+）は水素側の正極性領域を表します（COSMO-RS の σ-profile の立体イメージです）。', 'Coral (δ−) highlights electron-rich negative polarity on oxygen; cyan (δ+) highlights positive polarity on hydrogens (the 3D origin of COSMO σ-profiles).')
                  : t('青が波動関数の正位相（ψ > 0）、赤が負位相（ψ < 0）です。H₂ の σ 結合性軌道は 2 核の間に雲が重なりますが、σ* 反結合性軌道では中央に「節面（電子密度ゼロ）」が現れて反発します。', 'Cyan = positive phase (ψ > 0); coral = negative phase (ψ < 0). Notice how H₂ σ bonding builds cloud density between nuclei, whereas σ* creates a central nodal plane that destabilizes the bond.')}
              </div>
            </>
          )}

          {mode === 'fes' && (
            <>
              <div className="control-group">
                <label className="control-label">{t('3D 探索アルゴリズム切替', '3D Exploration Mode')}</label>
                <div className="preset-row">
                  <button className={`btn-secondary btn-sm ${fesSubMode === 'neb' ? 'active-pill' : ''}`} onClick={() => setFesSubMode('neb')}>
                    <Sparkles size={13} /> {t('CI-NEB 鞍点探索', 'CI-NEB Saddle Search')}
                  </button>
                  <button className={`btn-secondary btn-sm ${fesSubMode === 'metad' ? 'active-pill' : ''}`} onClick={() => setFesSubMode('metad')}>
                    <Sparkles size={13} /> {t('WT-MetaD 谷埋め脱出', 'WT-MetaD Valley Filling')}
                  </button>
                </div>
              </div>

              {fesSubMode === 'neb' ? (
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('NEB 最適化の進行（0: 初期直線 → 1: 最小エネルギー経路）', 'NEB Convergence (0: Linear Guess → 1: MEP)')}</span>
                    <span className="control-value">{Math.round(nebRelax * 100)}%</span>
                  </div>
                  <input type="range" min={0} max={1} step={0.02} value={nebRelax} onChange={(e) => setNebRelax(parseFloat(e.target.value))} />
                  <div className="callout callout-emerald" style={{ marginTop: 8, marginBottom: 0, fontSize: '0.82rem' }}>
                    {t(
                      '0% では反応物と生成物を直線で結ぶため中央の高い山（赤橙）を乗り越えてしまいます。100% に近づけると弾性バンドが回り込み、赤いクライミングイメージが厳密な峠（1次鞍点）に収束します。',
                      'At 0%, linear interpolation cuts straight over the high central peak. Moving to 100% relaxes the elastic band around the barrier until the red climbing image locks onto the exact 1st-order saddle pass.'
                    )}
                  </div>
                </div>
              ) : (
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('投下したガウスバイアス丘の個数（時間進行）', 'Deposited Gaussian Bias Hills (Time)')}</span>
                    <span className="control-value">{metaHills} {t('個', 'hills')}</span>
                  </div>
                  <input type="range" min={0} max={40} step={1} value={metaHills} onChange={(e) => setMetaHills(parseInt(e.target.value, 10))} />
                  <div className="callout callout-emerald" style={{ marginTop: 8, marginBottom: 0, fontSize: '0.82rem' }}>
                    {t(
                      'スライダーを右へ進めると、左の深い谷がガウス型バイアスで少しずつ持ち上がって平坦になり、紫色の系（ウォーカー）が障壁を越えて右の生成物谷へ自律的に脱出します。',
                      'Slide right to deposit decaying Gaussian hills that gradually lift and flatten the left basin, allowing the purple walker to cross the pass into the right product basin.'
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'fem' && (
            <>
              <div className="control-group">
                <label className="control-label">{t('3D メッシュ解像度（要素数 ∝ h⁻³）', '3D Mesh Resolution (Elements ∝ h⁻³)')}</label>
                <div className="preset-row">
                  <button className={`btn-secondary btn-sm ${femMeshRes === 'coarse' ? 'active-pill' : ''}`} onClick={() => setFemMeshRes('coarse')}>{t('粗 (180要素)', 'Coarse (180)')}</button>
                  <button className={`btn-secondary btn-sm ${femMeshRes === 'medium' ? 'active-pill' : ''}`} onClick={() => setFemMeshRes('medium')}>{t('中 (900要素)', 'Medium (900)')}</button>
                  <button className={`btn-secondary btn-sm ${femMeshRes === 'fine' ? 'active-pill' : ''}`} onClick={() => setFemMeshRes('fine')}>{t('細 (3,584要素)', 'Fine (3,584)')}</button>
                </div>
              </div>

              <div className="control-group">
                <label className="control-label">{t('3D 断面カット（内部温度を覗く）', '3D Cutaway Slice (Inspect Core T)')}</label>
                <div className="preset-row">
                  <button className={`btn-secondary btn-sm ${femSlice === '90' ? 'active-pill' : ''}`} onClick={() => setFemSlice('90')}>{t('90° 断面カット', '90° Cutaway')}</button>
                  <button className={`btn-secondary btn-sm ${femSlice === '180' ? 'active-pill' : ''}`} onClick={() => setFemSlice('180')}>{t('180° 半断面', '180° Half-Cut')}</button>
                  <button className={`btn-secondary btn-sm ${femSlice === '360' ? 'active-pill' : ''}`} onClick={() => setFemSlice('360')}>{t('フル 360°', 'Full 360°')}</button>
                </div>
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('マイクロ波浸透深さ D_p / R（小＝表皮加熱、大＝中心集中）', 'Normalized Penetration Depth D_p / R')}</span>
                  <span className="control-value">{femDp.toFixed(2)}</span>
                </div>
                <input type="range" min={0.15} max={1.15} step={0.05} value={femDp} onChange={(e) => setFemDp(parseFloat(e.target.value))} />
              </div>

              <div className="control-group">
                <div className="control-label">
                  <span>{t('CFD 対流・攪拌強度（温度ムラ緩和）', 'CFD Convection / Mixing Strength')}</span>
                  <span className="control-value">{Math.round(femFlow * 100)}%</span>
                </div>
                <input type="range" min={0} max={1} step={0.05} value={femFlow} onChange={(e) => setFemFlow(parseFloat(e.target.value))} />
              </div>

              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>{t(`現在の 3D 要素数 ≈ ${femElements.toLocaleString()}：`, `Current 3D Elements ≈ ${femElements.toLocaleString()}: `)}</strong>
                {t(
                  'D_p / R が小さい（高損失食塩水など）と外周表皮だけが真っ赤になり中心が冷たいままですが、対流強度を上げると熱が内部へ運ばれて均一化されます。',
                  'Low D_p/R (lossy brine) heats only a thin red outer skin leaving a cold blue core; increasing convective mixing homogenizes the 3D thermal field.'
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
