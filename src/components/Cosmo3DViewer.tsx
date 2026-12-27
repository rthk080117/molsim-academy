import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Rotate3d, Layers } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface Atom3D {
  el: 'H' | 'C' | 'O' | 'Cl' | 'S';
  x: number;
  y: number;
  z: number;
  sigma: number; // screening charge density (e/A^2): <0 H-donor (blue), ~0 nonpolar (green), >0 H-acceptor (red)
}

interface Molecule3DDef {
  atoms: Atom3D[];
  bonds: [number, number][];
}

const ATOM_RADIUS: Record<Atom3D['el'], number> = {
  H: 0.34,
  C: 0.56,
  O: 0.52,
  Cl: 0.68,
  S: 0.68,
};

const ATOM_COLOR: Record<Atom3D['el'], string> = {
  H: '#f8fafc',
  C: '#475569',
  O: '#ef4444',
  Cl: '#22c55e',
  S: '#eab308',
};

const MOLECULE_3D: Record<string, Molecule3DDef> = {
  water: {
    atoms: [
      { el: 'O', x: 0, y: 0.12, z: 0, sigma: 0.017 },
      { el: 'H', x: -0.76, y: -0.46, z: 0, sigma: -0.016 },
      { el: 'H', x: 0.76, y: -0.46, z: 0, sigma: -0.016 },
    ],
    bonds: [
      [0, 1],
      [0, 2],
    ],
  },
  ethanol: {
    atoms: [
      { el: 'C', x: -1.18, y: -0.18, z: 0, sigma: -0.002 },
      { el: 'C', x: 0.28, y: 0.25, z: 0, sigma: -0.003 },
      { el: 'O', x: 1.12, y: -0.88, z: 0, sigma: 0.0155 },
      { el: 'H', x: 2.02, y: -0.58, z: 0, sigma: -0.015 },
      { el: 'H', x: -1.78, y: 0.72, z: 0, sigma: -0.003 },
      { el: 'H', x: -1.42, y: -0.75, z: 0.89, sigma: -0.002 },
      { el: 'H', x: -1.42, y: -0.75, z: -0.89, sigma: -0.002 },
      { el: 'H', x: 0.52, y: 0.85, z: 0.89, sigma: -0.004 },
      { el: 'H', x: 0.52, y: 0.85, z: -0.89, sigma: -0.004 },
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [0, 5],
      [0, 6],
      [1, 7],
      [1, 8],
    ],
  },
  acetone: {
    atoms: [
      { el: 'C', x: 0, y: 0.15, z: 0, sigma: -0.002 },
      { el: 'O', x: 0, y: 1.38, z: 0, sigma: 0.014 },
      { el: 'C', x: -1.28, y: -0.64, z: 0, sigma: -0.004 },
      { el: 'C', x: 1.28, y: -0.64, z: 0, sigma: -0.004 },
      { el: 'H', x: -2.1, y: 0.06, z: 0, sigma: -0.005 },
      { el: 'H', x: -1.32, y: -1.25, z: 0.89, sigma: -0.005 },
      { el: 'H', x: -1.32, y: -1.25, z: -0.89, sigma: -0.005 },
      { el: 'H', x: 2.1, y: 0.06, z: 0, sigma: -0.005 },
      { el: 'H', x: 1.32, y: -1.25, z: 0.89, sigma: -0.005 },
      { el: 'H', x: 1.32, y: -1.25, z: -0.89, sigma: -0.005 },
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [2, 4],
      [2, 5],
      [2, 6],
      [3, 7],
      [3, 8],
      [3, 9],
    ],
  },
  chloroform: {
    atoms: [
      { el: 'C', x: 0, y: 0.12, z: 0, sigma: 0.0 },
      { el: 'H', x: 0, y: 1.21, z: 0, sigma: -0.012 },
      { el: 'Cl', x: 1.56, y: -0.45, z: 0, sigma: 0.003 },
      { el: 'Cl', x: -0.78, y: -0.45, z: 1.35, sigma: 0.003 },
      { el: 'Cl', x: -0.78, y: -0.45, z: -1.35, sigma: 0.003 },
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ],
  },
  hexane: {
    atoms: [
      { el: 'C', x: -2.55, y: -0.35, z: 0, sigma: 0.001 },
      { el: 'C', x: -1.53, y: 0.35, z: 0, sigma: -0.001 },
      { el: 'C', x: -0.51, y: -0.35, z: 0, sigma: 0.001 },
      { el: 'C', x: 0.51, y: 0.35, z: 0, sigma: -0.001 },
      { el: 'C', x: 1.53, y: -0.35, z: 0, sigma: 0.001 },
      { el: 'C', x: 2.55, y: 0.35, z: 0, sigma: -0.001 },
      { el: 'H', x: -2.95, y: -0.1, z: 0.88, sigma: -0.002 },
      { el: 'H', x: -2.95, y: -0.1, z: -0.88, sigma: -0.002 },
      { el: 'H', x: 2.95, y: 0.1, z: 0.88, sigma: -0.002 },
      { el: 'H', x: 2.95, y: 0.1, z: -0.88, sigma: -0.002 },
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [0, 6],
      [0, 7],
      [5, 8],
      [5, 9],
    ],
  },
  benzene: {
    atoms: [
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return {
          el: 'C' as const,
          x: 1.39 * Math.cos(a),
          y: 1.39 * Math.sin(a),
          z: 0,
          sigma: 0.0058,
        };
      }),
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return {
          el: 'H' as const,
          x: 2.46 * Math.cos(a),
          y: 2.46 * Math.sin(a),
          z: 0,
          sigma: -0.0058,
        };
      }),
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [0, 6],
      [1, 7],
      [2, 8],
      [3, 9],
      [4, 10],
      [5, 11],
    ],
  },
  dmso: {
    atoms: [
      { el: 'S', x: 0, y: 0.1, z: 0.25, sigma: -0.005 },
      { el: 'O', x: 0, y: 1.48, z: 0.6, sigma: 0.018 },
      { el: 'C', x: -1.42, y: -0.65, z: -0.45, sigma: -0.005 },
      { el: 'C', x: 1.42, y: -0.65, z: -0.45, sigma: -0.005 },
      { el: 'H', x: -2.2, y: -0.1, z: -0.1, sigma: -0.006 },
      { el: 'H', x: 2.2, y: -0.1, z: -0.1, sigma: -0.006 },
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [2, 4],
      [3, 5],
    ],
  },
};

function sigmaToColor(sigma: number): string {
  // Blue (donor, sigma < 0) -> Green (nonpolar, sigma ≈ 0) -> Red (acceptor, sigma > 0)
  const u = Math.max(-1, Math.min(1, sigma / 0.017));
  if (u < 0) {
    const t = -u;
    const r = Math.round(34 + t * (59 - 34));
    const g = Math.round(197 - t * (197 - 130));
    const b = Math.round(94 + t * (246 - 94));
    return `rgba(${r},${g},${b},0.62)`;
  }
  const t = u;
  const r = Math.round(34 + t * (244 - 34));
  const g = Math.round(197 - t * (197 - 63));
  const b = Math.round(94 - t * (94 - 94));
  return `rgba(${r},${g},${b},0.62)`;
}

interface Cosmo3DViewerProps {
  moleculeId: string;
  moleculeName: string;
}

export const Cosmo3DViewer: React.FC<Cosmo3DViewerProps> = ({
  moleculeId,
  moleculeName,
}) => {
  const { t } = useLanguage();
  const [autoRotate, setAutoRotate] = useState(true);
  const [showSurface, setShowSurface] = useState(true);
  const rotRef = useRef({ rx: 0.45, ry: 0.65 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const autoRef = useRef(autoRotate);
  const surfRef = useRef(showSurface);
  autoRef.current = autoRotate;
  surfRef.current = showSurface;

  const mol = MOLECULE_3D[moleculeId] ?? MOLECULE_3D.water;

  // Precompute COSMO cavity surface dots around atoms (filtered to outer shell)
  const surfaceDots = useMemo(() => {
    const dots: { x: number; y: number; z: number; sigma: number }[] = [];
    const ptsPerAtom = 26;
    const golden = Math.PI * (3 - Math.sqrt(5));

    mol.atoms.forEach((atom, aIdx) => {
      const rSurf = ATOM_RADIUS[atom.el] + 0.72;
      for (let k = 0; k < ptsPerAtom; k++) {
        const y = 1 - (k / (ptsPerAtom - 1)) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * k;
        const px = atom.x + rSurf * Math.cos(theta) * rad;
        const py = atom.y + rSurf * y;
        const pz = atom.z + rSurf * Math.sin(theta) * rad;

        // Exclude points buried inside neighboring atom spheres
        let buried = false;
        for (let j = 0; j < mol.atoms.length; j++) {
          if (j === aIdx) continue;
          const other = mol.atoms[j];
          const ro = ATOM_RADIUS[other.el] + 0.66;
          const d2 = (px - other.x) ** 2 + (py - other.y) ** 2 + (pz - other.z) ** 2;
          if (d2 < ro * ro) {
            buried = true;
            break;
          }
        }
        if (!buried) {
          dots.push({ x: px, y: py, z: pz, sigma: atom.sigma });
        }
      }
    });
    return dots;
  }, [mol]);

  useEffect(() => {
    let rafId = 0;
    const render = () => {
      if (autoRef.current && !dragRef.current.active) {
        rotRef.current.ry += 0.011;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          ctx.fillStyle = '#060b16';
          ctx.fillRect(0, 0, W, H);

          const { rx, ry } = rotRef.current;
          const cx = Math.cos(rx);
          const sx = Math.sin(rx);
          const cy = Math.cos(ry);
          const sy = Math.sin(ry);

          const project = (x: number, y: number, z: number) => {
            const x1 = x * cy + z * sy;
            const z1 = -x * sy + z * cy;
            const y2 = y * cx - z1 * sx;
            const z2 = y * sx + z1 * cx;
            const fov = 7.5;
            const scale = (fov / (fov - z2)) * 46;
            return {
              px: W * 0.5 + x1 * scale,
              py: H * 0.5 - y2 * scale,
              z: z2,
              scale,
            };
          };

          const projAtoms = mol.atoms.map((a, idx) => ({
            ...a,
            idx,
            p: project(a.x, a.y, a.z),
          }));

          // Draw bonds first
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.72)';
          ctx.lineWidth = 3.2;
          for (const [i, j] of mol.bonds) {
            const a = projAtoms[i];
            const b = projAtoms[j];
            if (!a || !b) continue;
            ctx.beginPath();
            ctx.moveTo(a.p.px, a.p.py);
            ctx.lineTo(b.p.px, b.p.py);
            ctx.stroke();
          }

          // Collect renderables (atoms + optional COSMO surface patches) sorted back-to-front
          type DrawItem =
            | { kind: 'atom'; z: number; px: number; py: number; r: number; el: Atom3D['el'] }
            | { kind: 'surf'; z: number; px: number; py: number; r: number; color: string };

          const items: DrawItem[] = projAtoms.map((a) => ({
            kind: 'atom',
            z: a.p.z,
            px: a.p.px,
            py: a.p.py,
            r: ATOM_RADIUS[a.el] * a.p.scale * 0.62,
            el: a.el,
          }));

          if (surfRef.current) {
            for (const dot of surfaceDots) {
              const p = project(dot.x, dot.y, dot.z);
              items.push({
                kind: 'surf',
                z: p.z,
                px: p.px,
                py: p.py,
                r: Math.max(3.5, 0.19 * p.scale),
                color: sigmaToColor(dot.sigma),
              });
            }
          }

          items.sort((a, b) => a.z - b.z);

          for (const it of items) {
            if (it.kind === 'atom') {
              const grad = ctx.createRadialGradient(
                it.px - it.r * 0.3,
                it.py - it.r * 0.3,
                it.r * 0.15,
                it.px,
                it.py,
                it.r
              );
              grad.addColorStop(0, '#ffffff');
              grad.addColorStop(0.35, ATOM_COLOR[it.el]);
              grad.addColorStop(1, '#0f172a');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(it.px, it.py, it.r, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = it.color;
              ctx.beginPath();
              ctx.arc(it.px, it.py, it.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mol, surfaceDots]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    rotRef.current.ry += dx * 0.012;
    rotRef.current.rx += dy * 0.012;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="sim-canvas-wrap" style={{ padding: 12 }}>
      <div className="sim-canvas-header" style={{ marginBottom: 8 }}>
        <strong style={{ fontSize: '0.82rem' }}>
          {t('3D COSMO 表面電荷マップ：', '3D COSMO Surface Charge Map: ')}{moleculeName}
        </strong>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className={`btn-secondary btn-sm ${showSurface ? 'active-pill' : ''}`}
            style={{ padding: '3px 8px', fontSize: '0.7rem', minHeight: 28 }}
            onClick={() => setShowSurface((v) => !v)}
          >
            <Layers size={12} /> {t('表面σ', 'Surface σ')}
          </button>
          <button
            className={`btn-secondary btn-sm ${autoRotate ? 'active-pill' : ''}`}
            style={{ padding: '3px 8px', fontSize: '0.7rem', minHeight: 28 }}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <Rotate3d size={12} /> {t('自動回転', 'Auto-rotate')}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={380}
        height={210}
        className="sim-canvas"
        style={{ cursor: 'grab', touchAction: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.7rem',
          color: '#94a3b8',
          marginTop: 6,
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <span>{t('ドラッグ/スワイプで360°回転', 'Drag / swipe for 360° rotation')}</span>
        <span>
          <span style={{ color: '#3b82f6' }}>●</span> {t('ドナー(σ<0)', 'Donor (σ<0)')} ·{' '}
          <span style={{ color: '#22c55e' }}>●</span> {t('非極性', 'Nonpolar')} ·{' '}
          <span style={{ color: '#f43f5e' }}>●</span> {t('アクセプタ(σ>0)', 'Acceptor (σ>0)')}
        </span>
      </div>
    </div>
  );
};
