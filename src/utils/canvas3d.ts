// Lightweight zero-dependency 3D projection, lighting, and painter's sort utilities for HTML5 Canvas.

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Camera3D {
  yaw: number;   // rotation around Y axis (rad)
  pitch: number; // rotation around X axis (rad)
  zoom: number;  // scale multiplier
  fov: number;   // perspective focal length
  dist: number;  // camera distance along +Z
}

export interface Projected2D {
  x: number;
  y: number;
  z: number;     // depth in view space (larger = closer to viewer)
  scale: number; // perspective scale factor
}

export function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  // Rotate around Y (yaw)
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const y1 = p.y;

  // Rotate around X (pitch)
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;

  return { x: x1, y: y2, z: z2 };
}

export function projectPoint(
  p: Vec3,
  cam: Camera3D,
  width: number,
  height: number
): Projected2D {
  const r = rotatePoint(p, cam.yaw, cam.pitch);
  const denom = Math.max(0.35, cam.dist - r.z);
  const scale = (cam.fov * cam.zoom) / denom;
  return {
    x: width * 0.5 + r.x * scale,
    y: height * 0.5 - r.y * scale,
    z: r.z,
    scale,
  };
}

export function drawShadedSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  baseHex: string,
  highlightHex = '#ffffff',
  alpha = 1
) {
  if (radius < 0.8) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(
    x - radius * 0.32,
    y - radius * 0.34,
    radius * 0.12,
    x,
    y,
    radius
  );
  grad.addColorStop(0, highlightHex);
  grad.addColorStop(0.35, baseHex);
  grad.addColorStop(1, '#090f1d');
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

export function thermalColor(t01: number): string {
  const t = Math.max(0, Math.min(1, t01));
  // Deep blue -> cyan -> emerald -> amber -> crimson
  const stops: [number, [number, number, number]][] = [
    [0.0, [29, 78, 216]],
    [0.25, [14, 165, 233]],
    [0.5, [16, 185, 129]],
    [0.75, [245, 158, 11]],
    [1.0, [239, 68, 68]],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, c0] = stops[i];
    const [p1, c1] = stops[i + 1];
    if (t >= p0 && t <= p1) {
      const f = (t - p0) / (p1 - p0);
      const r = Math.round(c0[0] + (c1[0] - c0[0]) * f);
      const g = Math.round(c0[1] + (c1[1] - c0[1]) * f);
      const b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
      return `rgb(${r},${g},${b})`;
    }
  }
  return 'rgb(239,68,68)';
}

export function drawWireBox(
  ctx: CanvasRenderingContext2D,
  halfSize: number,
  cam: Camera3D,
  width: number,
  height: number,
  strokeStyle = 'rgba(148, 163, 184, 0.36)'
) {
  const s = halfSize;
  const corners: Vec3[] = [
    { x: -s, y: -s, z: -s },
    { x: s, y: -s, z: -s },
    { x: s, y: s, z: -s },
    { x: -s, y: s, z: -s },
    { x: -s, y: -s, z: s },
    { x: s, y: -s, z: s },
    { x: s, y: s, z: s },
    { x: -s, y: s, z: s },
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const pts = corners.map((c) => projectPoint(c, cam, width, height));
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawAxesGizmo(
  ctx: CanvasRenderingContext2D,
  cam: Camera3D,
  x0: number,
  y0: number,
  len = 24
) {
  const axes: { v: Vec3; label: string; color: string }[] = [
    { v: { x: 1, y: 0, z: 0 }, label: 'x', color: '#f87171' },
    { v: { x: 0, y: 1, z: 0 }, label: 'y', color: '#34d399' },
    { v: { x: 0, y: 0, z: 1 }, label: 'z', color: '#38bdf8' },
  ];
  ctx.save();
  ctx.font = '700 10px ui-monospace, monospace';
  for (const ax of axes) {
    const r = rotatePoint(ax.v, cam.yaw, cam.pitch);
    const ex = x0 + r.x * len;
    const ey = y0 - r.y * len;
    ctx.strokeStyle = ax.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = ax.color;
    ctx.fillText(ax.label, ex + 3, ey + 3);
  }
  ctx.restore();
}
