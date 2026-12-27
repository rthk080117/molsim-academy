import React, { useMemo, useState } from 'react';
import { Cpu, AlertTriangle, CheckCircle2, Clock, HardDrive, Layers } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

type HardwarePreset = 'laptop' | 'workstation' | 'hpc';
type EstimatorDomain = 'atomistic' | 'fem';

interface HardwareSpec {
  id: HardwarePreset;
  labelJa: string;
  labelEn: string;
  ramGb: number;
  vramGb: number;
  cpuSpeed: number; // relative throughput
  gpuSpeed: number; // relative GPU throughput (0.15 = CPU fallback)
}

const HARDWARE_SPECS: HardwareSpec[] = [
  {
    id: 'laptop',
    labelJa: 'ノート PC（8コア CPU / RAM 16 GB / GPU なし）',
    labelEn: 'Laptop (8-core CPU / 16 GB RAM / No GPU)',
    ramGb: 16,
    vramGb: 0,
    cpuSpeed: 1,
    gpuSpeed: 0.08,
  },
  {
    id: 'workstation',
    labelJa: '研究室 WS（32コア CPU / RAM 64 GB / RTX GPU 24 GB）',
    labelEn: 'Lab Workstation (32-core CPU / 64 GB RAM / 24 GB RTX GPU)',
    ramGb: 64,
    vramGb: 24,
    cpuSpeed: 4.5,
    gpuSpeed: 1.0,
  },
  {
    id: 'hpc',
    labelJa: 'HPC 1ノード（128コア CPU / RAM 512 GB / 4×H100/A100）',
    labelEn: 'HPC Node (128-core CPU / 512 GB RAM / 4×A100/H100)',
    ramGb: 512,
    vramGb: 320,
    cpuSpeed: 18,
    gpuSpeed: 6.0,
  },
];

function formatDuration(sec: number, isEn: boolean): string {
  if (!Number.isFinite(sec) || sec <= 0) return '< 1 ms';
  if (sec < 1) return `${(sec * 1000).toFixed(0)} ms`;
  if (sec < 60) return `${sec.toFixed(1)} ${isEn ? 's' : '秒'}`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} ${isEn ? 'min' : '分'}`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} ${isEn ? 'h' : '時間'}`;
  if (sec < 86400 * 365) return `${(sec / 86400).toFixed(1)} ${isEn ? 'days' : '日'}`;
  const yrs = sec / (86400 * 365);
  if (yrs > 1e6) return isEn ? '> 10⁶ years' : '100万年超';
  return `${yrs.toExponential(1)} ${isEn ? 'years' : '年'}`;
}

function formatMem(gb: number): string {
  if (gb < 0.01) return `${(gb * 1024).toFixed(1)} MB`;
  if (gb < 1) return `${(gb * 1024).toFixed(0)} MB`;
  if (gb < 1000) return `${gb.toFixed(1)} GB`;
  return `${(gb / 1024).toFixed(2)} TB`;
}

export const ComputeCostEstimator: React.FC = () => {
  const { isEn, t } = useLanguage();
  const [domain, setDomain] = useState<EstimatorDomain>('atomistic');
  const [hwId, setHwId] = useState<HardwarePreset>('workstation');

  // Atomistic controls (log10 atoms: 1 -> 10 atoms, 5.5 -> 316,000 atoms)
  const [logAtoms, setLogAtoms] = useState<number>(2.5); // ~316 atoms
  const [logSteps, setLogSteps] = useState<number>(4); // 10^4 steps (= 10 ps @ 1 fs)

  // FEM controls
  const [logDof, setLogDof] = useState<number>(5.3); // ~200,000 DOF
  const [femNonlinearSteps, setFemNonlinearSteps] = useState<number>(15);
  const [femDim, setFemDim] = useState<'2d' | '3d'>('3d');

  const hw = HARDWARE_SPECS.find((h) => h.id === hwId) ?? HARDWARE_SPECS[1];
  const nAtoms = Math.round(Math.pow(10, logAtoms));
  const nSteps = Math.round(Math.pow(10, logSteps));
  const nDof = Math.round(Math.pow(10, logDof));

  const atomisticRows = useMemo(() => {
    // Reference wall times per single energy+force step on Lab Workstation (order-of-magnitude educational scaling):
    // 1. DFT (PBE plane-wave): ~40 s for 100 atoms on 32-core WS, scales ~O(N^2.8)
    const dftStepSec = (40 / (hw.cpuSpeed / 4.5)) * Math.pow(nAtoms / 100, 2.8);
    const dftRamGb = 0.25 + 0.0005 * Math.pow(nAtoms, 2.0); // wavefunctions & FFT grids

    // 2. MLIP (Equivariant GNN e.g. MACE / NequIP): ~0.015 s per 1000 atoms on 1 RTX GPU, scales O(N)
    const mlipStepSec = (0.015 / hw.gpuSpeed) * Math.max(0.2, nAtoms / 1000);
    const mlipMemGb = 1.2 + (nAtoms / 10000) * 1.4; // VRAM/RAM

    // 3. Classical AA-MD (GROMACS / LAMMPS on GPU/CPU): ~0.00035 s per 10,000 atoms on RTX GPU, scales O(N)
    const mdStepSec = (0.00035 / hw.gpuSpeed) * Math.max(0.15, nAtoms / 10000);
    const mdRamGb = 0.15 + (nAtoms / 100000) * 0.4;

    // 4. Coarse-Grained MD (Martini 3, ~4x fewer particles + ~10x larger dt => ~40x faster for same physical time)
    const cgStepSec = mdStepSec / 40;
    const cgRamGb = Math.max(0.1, mdRamGb / 4);

    const buildRow = (
      id: string,
      nameJa: string,
      nameEn: string,
      scaling: string,
      stepSec: number,
      memGb: number,
      usesGpuVram: boolean,
      noteJa: string,
      noteEn: string
    ) => {
      const totalSec = stepSec * nSteps;
      const limitGb = usesGpuVram && hw.vramGb > 0 ? hw.vramGb : hw.ramGb;
      const memExceeded = memGb > limitGb;
      let status: 'ok' | 'warn' | 'fail' = 'ok';
      if (memExceeded || totalSec > 86400 * 14) status = 'fail';
      else if (totalSec > 3600 * 6 || memGb > limitGb * 0.75) status = 'warn';
      return {
        id,
        nameJa,
        nameEn,
        scaling,
        stepSec,
        totalSec,
        memGb,
        usesGpuVram,
        memExceeded,
        status,
        noteJa,
        noteEn,
      };
    };

    return [
      buildRow(
        'dft',
        '第一原理 DFT / AIMD (PBE)',
        'Ab Initio DFT / AIMD (PBE)',
        'O(N²·⁸–N³)',
        dftStepSec,
        dftRamGb,
        false,
        'N > 300 原子の長時間 MD は非現実的。少量構造の教師データ生成に特化。',
        'Long MD above ~300 atoms is impractical; dedicate DFT to reference labeling.'
      ),
      buildRow(
        'mlip',
        '機械学習ポテンシャル (MLIP: MACE 等)',
        'ML Interatomic Potential (MACE/NequIP)',
        'O(N)',
        mlipStepSec,
        mlipMemGb,
        true,
        'DFT 精度を保ちつつ 10³–10⁵ 倍高速化。GPU VRAM 容量が原子数上限を支配。',
        '10³–10⁵× speedup at DFT accuracy; GPU VRAM governs max atom count.'
      ),
      buildRow(
        'md',
        '古典全原子 MD (GROMACS / LAMMPS)',
        'Classical All-Atom MD (GROMACS/LAMMPS)',
        'O(N log N) ≈ O(N)',
        mdStepSec,
        mdRamGb,
        true,
        '10万原子・数百 ns を研究室 WS で実行可能。ただし結合開裂反応は不可。',
        '100k atoms over hundreds of ns feasible on a lab WS, but fixed-bond topology.'
      ),
      buildRow(
        'cgmd',
        '粗視化 MD (Martini 3 / 同一物理時間換算)',
        'Coarse-Grained MD (Martini 3, equal phys. time)',
        'O(N / 4) × 10× Δt',
        cgStepSec,
        cgRamGb,
        false,
        'ビーズ削減＋20 fs 刻みで μs 自己組織化に到達。原子詳細は Backmapping で補完。',
        'Fewer beads + 20 fs step unlocks μs self-assembly; recover atoms via backmapping.'
      ),
    ];
  }, [nAtoms, nSteps, hw]);

  const femRows = useMemo(() => {
    const cpuFactor = hw.cpuSpeed / 4.5;
    // Direct solver (MUMPS / PARDISO): 2D scales ~O(DOF^1.3) mem, 3D scales ~O(DOF^1.55) mem & O(DOF^1.9) time
    const directExpMem = femDim === '3d' ? 1.55 : 1.25;
    const directExpTime = femDim === '3d' ? 1.85 : 1.35;
    const directMemGb = (femDim === '3d' ? 1.8 : 0.45) * Math.pow(nDof / 1e5, directExpMem);
    const directSolveSec = ((femDim === '3d' ? 14 : 2.2) / cpuFactor) * Math.pow(nDof / 1e5, directExpTime) * femNonlinearSteps;

    // Iterative solver (GMRES + AMG): O(DOF^1.05) memory, O(DOF^1.15) time
    const iterMemGb = (femDim === '3d' ? 0.42 : 0.25) * Math.pow(nDof / 1e5, 1.05);
    const iterSolveSec = ((femDim === '3d' ? 6.5 : 1.8) / cpuFactor) * Math.pow(nDof / 1e5, 1.18) * femNonlinearSteps;

    // Trained Surrogate (POD-ROM / FNO): ~0.015 s inference once trained
    const surrMemGb = 0.8;
    const surrSec = 0.015 * Math.max(1, femNonlinearSteps / 10);

    const makeFemRow = (
      id: string,
      nameJa: string,
      nameEn: string,
      scaling: string,
      totalSec: number,
      memGb: number,
      noteJa: string,
      noteEn: string
    ) => {
      const memExceeded = memGb > hw.ramGb;
      let status: 'ok' | 'warn' | 'fail' = 'ok';
      if (memExceeded || totalSec > 86400 * 3) status = 'fail';
      else if (totalSec > 3600 * 4 || memGb > hw.ramGb * 0.75) status = 'warn';
      return { id, nameJa, nameEn, scaling, totalSec, memGb, memExceeded, status, noteJa, noteEn };
    };

    return [
      makeFemRow(
        'direct',
        'FEM 直接法（MUMPS / PARDISO）',
        'FEM Direct Solver (MUMPS / PARDISO)',
        femDim === '3d' ? 'RAM O(DOF¹·⁵⁵), Time O(DOF¹·⁸⁵)' : 'RAM O(DOF¹·²⁵), Time O(DOF¹·³⁵)',
        directSolveSec,
        directMemGb,
        '悪条件・強連成でも極めて安定だが、3D で 50万 DOF を超えるとメモリが爆発しやすい。',
        'Bulletproof for stiff/coupled physics, but 3D RAM explodes rapidly past ~500k DOFs.'
      ),
      makeFemRow(
        'iterative',
        'FEM 反復法（GMRES + AMG 予条件 / 分離解法）',
        'FEM Iterative Solver (GMRES + AMG / Segregated)',
        'RAM O(DOF), Time O(DOF¹·¹⁸)',
        iterSolveSec,
        iterMemGb,
        '省メモリで数百万 DOF に対応可能。メッシュ歪度改善と適切な予条件付けが収束の鍵。',
        'Memory-efficient to millions of DOFs; good mesh quality and preconditioning are critical.'
      ),
      makeFemRow(
        'surrogate',
        '学習済みサロゲート（POD-ROM / FNO 推論）',
        'Trained Surrogate (POD-ROM / FNO Inference)',
        'O(1) 推論（事前 FEM 学習済）',
        surrSec,
        surrMemGb,
        '1回あたり数十 ms で応答し逆設計・リアルタイム制御に最適（初期データ生成費が別途必要）。',
        'Millisecond inference ideal for inverse design & digital twins (requires upfront FEM training runs).'
      ),
    ];
  }, [nDof, femNonlinearSteps, femDim, hw]);

  const statusBadge = (status: 'ok' | 'warn' | 'fail', memExceeded: boolean) => {
    if (status === 'ok') {
      return (
        <span className="badge badge-beginner">
          <CheckCircle2 size={12} style={{ marginRight: 3 }} />
          {t('実用範囲', 'Feasible')}
        </span>
      );
    }
    if (status === 'warn') {
      return (
        <span className="badge badge-intermediate">
          <Clock size={12} style={{ marginRight: 3 }} />
          {t('長時間 / RAM注意', 'Heavy / Check RAM')}
        </span>
      );
    }
    return (
      <span className="badge badge-rose">
        <AlertTriangle size={12} style={{ marginRight: 3 }} />
        {memExceeded ? t('RAM/VRAM 超過', 'Exceeds RAM/VRAM') : t('現実的に不可', 'Impractical')}
      </span>
    );
  };

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h2 style={{ margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Cpu size={20} className="text-accent" />
          {t('計算コスト・メモリ・実行時間 概算シミュレータ', 'Compute Cost, Memory & Runtime Scaling Estimator')}
        </h2>
        <p className="text-secondary" style={{ fontSize: '0.86rem', margin: 0 }}>
          {t(
            '研究計画を立てる前に「この原子数・メッシュ自由度だと手元の PC で何時間かかり、メモリが足りるか？」をスケーリング則（DFT O(N³) vs MLIP/MD O(N)、FEM 直接法 vs 反復法）からオーダー見積もりできます。',
            'Before launching jobs, estimate order-of-magnitude wall time and RAM/VRAM requirements across scaling laws (DFT O(N³) vs. MLIP/MD O(N), FEM Direct vs. Iterative solvers) for your hardware.'
          )}
        </p>
      </div>

      {/* Mode & Hardware selectors */}
      <div className="grid-2" style={{ gap: 12 }}>
        <div className="control-group">
          <label className="control-label">{t('シミュレーション領域', 'Simulation Regime')}</label>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${domain === 'atomistic' ? 'active-pill' : ''}`}
              onClick={() => setDomain('atomistic')}
            >
              <Layers size={14} /> {t('分子・原子系（DFT / MLIP / MD / CG-MD）', 'Atomistic (DFT / MLIP / MD / CG-MD)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${domain === 'fem' ? 'active-pill' : ''}`}
              onClick={() => setDomain('fem')}
            >
              <HardDrive size={14} /> {t('連続体 FEM（直接法 vs 反復法 vs サロゲート）', 'Continuum FEM (Direct vs. Iterative vs. Surrogate)')}
            </button>
          </div>
        </div>

        <div className="control-group">
          <label className="control-label">{t('計算環境プリセット', 'Hardware Preset')}</label>
          <select
            className="sim-select"
            value={hwId}
            onChange={(e) => setHwId(e.target.value as HardwarePreset)}
          >
            {HARDWARE_SPECS.map((h) => (
              <option key={h.id} value={h.id}>
                {isEn ? h.labelEn : h.labelJa}
              </option>
            ))}
          </select>
        </div>
      </div>

      {domain === 'atomistic' ? (
        <>
          <div className="grid-2" style={{ gap: 14 }}>
            <div className="control-group">
              <label className="control-label">
                {t('系の原子数 N：', 'System Size N: ')}{' '}
                <strong className="mono text-accent">{nAtoms.toLocaleString()} {t('原子', 'atoms')}</strong>
              </label>
              <input
                type="range"
                min={1}
                max={5.3}
                step={0.1}
                value={logAtoms}
                onChange={(e) => setLogAtoms(parseFloat(e.target.value))}
              />
              <div className="preset-row" style={{ marginTop: 4 }}>
                <button className="btn-ghost btn-sm" onClick={() => setLogAtoms(1.8)}>~64 ({t('結晶セル', 'Crystal')})</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogAtoms(2.5)}>~300 ({t('AIMD上限', 'AIMD limit')})</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogAtoms(4.0)}>10,000 ({t('溶液箱', 'Solvent box')})</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogAtoms(5.0)}>100,000 ({t('生体膜', 'Membrane')})</button>
              </div>
            </div>

            <div className="control-group">
              <label className="control-label">
                {t('総ステップ数（1 fs 刻み換算）：', 'Total Steps (at 1 fs/step): ')}{' '}
                <strong className="mono text-accent">
                  {nSteps.toLocaleString()} {t('ステップ', 'steps')} ({nSteps >= 1e6 ? `${(nSteps / 1e6).toFixed(1)} ns` : `${(nSteps / 1e3).toFixed(1)} ps`})
                </strong>
              </label>
              <input
                type="range"
                min={0}
                max={7}
                step={0.5}
                value={logSteps}
                onChange={(e) => setLogSteps(parseFloat(e.target.value))}
              />
              <div className="preset-row" style={{ marginTop: 4 }}>
                <button className="btn-ghost btn-sm" onClick={() => setLogSteps(0)}>1 ({t('一点計算', 'Single-pt')})</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogSteps(2)}>100 ({t('構造緩和', 'Opt')})</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogSteps(4)}>10 ps</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogSteps(7)}>10 ns</button>
              </div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>{t('計算手法', 'Method')}</th>
                  <th>{t('スケーリング則', 'Scaling Law')}</th>
                  <th>{t('推定実行時間', 'Est. Wall Time')}</th>
                  <th>{t('推定メモリ (RAM/VRAM)', 'Est. Memory')}</th>
                  <th>{t('実行可否目安', 'Feasibility')}</th>
                </tr>
              </thead>
              <tbody>
                {atomisticRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{isEn ? row.nameEn : row.nameJa}</strong>
                      <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                        {isEn ? row.noteEn : row.noteJa}
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: '0.8rem' }}>{row.scaling}</td>
                    <td className="mono" style={{ fontWeight: 700, color: row.status === 'fail' ? 'var(--rose)' : 'var(--accent)' }}>
                      {formatDuration(row.totalSec, isEn)}
                    </td>
                    <td className="mono" style={{ fontWeight: 600, color: row.memExceeded ? 'var(--rose)' : 'var(--text-primary)' }}>
                      {formatMem(row.memGb)}{' '}
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                        ({row.usesGpuVram && hw.vramGb > 0 ? 'VRAM' : 'RAM'})
                      </span>
                    </td>
                    <td>{statusBadge(row.status, row.memExceeded)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="grid-3" style={{ gap: 14 }}>
            <div className="control-group">
              <label className="control-label">
                {t('メッシュ自由度 (DOF)：', 'Mesh Degrees of Freedom (DOF): ')}{' '}
                <strong className="mono text-accent">{nDof.toLocaleString()}</strong>
              </label>
              <input
                type="range"
                min={4}
                max={6.7}
                step={0.1}
                value={logDof}
                onChange={(e) => setLogDof(parseFloat(e.target.value))}
              />
              <div className="preset-row" style={{ marginTop: 4 }}>
                <button className="btn-ghost btn-sm" onClick={() => setLogDof(4.5)}>30k</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogDof(5.5)}>300k</button>
                <button className="btn-ghost btn-sm" onClick={() => setLogDof(6.3)}>2M</button>
              </div>
            </div>

            <div className="control-group">
              <label className="control-label">
                {t('非線形 / 時間ステップ反復数：', 'Nonlinear / Time Steps: ')}{' '}
                <strong className="mono text-accent">{femNonlinearSteps}</strong>
              </label>
              <input
                type="range"
                min={1}
                max={100}
                step={1}
                value={femNonlinearSteps}
                onChange={(e) => setFemNonlinearSteps(parseInt(e.target.value, 10))}
              />
            </div>

            <div className="control-group">
              <label className="control-label">{t('解析次元', 'Geometry Dimension')}</label>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${femDim === '2d' ? 'active-pill' : ''}`}
                  onClick={() => setFemDim('2d')}
                >
                  {t('2D / 軸対称', '2D / Axisymmetric')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${femDim === '3d' ? 'active-pill' : ''}`}
                  onClick={() => setFemDim('3d')}
                >
                  {t('3D フル形状', 'Full 3D')}
                </button>
              </div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>{t('ソルバー / 代理方式', 'Solver / Surrogate')}</th>
                  <th>{t('スケーリング則', 'Scaling Law')}</th>
                  <th>{t('推定実行時間', 'Est. Wall Time')}</th>
                  <th>{t('推定 RAM', 'Est. RAM')}</th>
                  <th>{t('実行可否目安', 'Feasibility')}</th>
                </tr>
              </thead>
              <tbody>
                {femRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{isEn ? row.nameEn : row.nameJa}</strong>
                      <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                        {isEn ? row.noteEn : row.noteJa}
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>{row.scaling}</td>
                    <td className="mono" style={{ fontWeight: 700, color: row.status === 'fail' ? 'var(--rose)' : 'var(--accent)' }}>
                      {formatDuration(row.totalSec, isEn)}
                    </td>
                    <td className="mono" style={{ fontWeight: 600, color: row.memExceeded ? 'var(--rose)' : 'var(--text-primary)' }}>
                      {formatMem(row.memGb)}
                    </td>
                    <td>{statusBadge(row.status, row.memExceeded)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.82rem' }}>
        {isEn ? (
          <>
            <strong>Estimation Disclaimer:</strong> Wall times and memory footprints are order-of-magnitude educational estimates illustrating asymptotic scaling laws (actual performance varies by 2×–10× depending on plane-wave cutoff E_cut, k-points, cutoff radius, GPU generation, and sparsity pattern). Always run a 10-step pilot benchmark on your target cluster before requesting large HPC allocations.
          </>
        ) : (
          <>
            <strong>概算の注意：</strong> 本ツールは計算量スケーリング則の直感理解を目的としたオーダー見積もりです（実測値は E_cut・k点数・カットオフ半径・GPU 世代・行列スパース性により数倍〜1 桁前後します）。大型ジョブ投入前には必ず実機で 10 ステップ程度のベンチマーク計測を行ってください。
          </>
        )}
      </div>
    </section>
  );
};
