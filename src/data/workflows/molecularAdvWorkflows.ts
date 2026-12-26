import { TopicWorkflowDef, StepEvaluation } from './types';

function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 91.7 + i * 217.3) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const MLIP_WORKFLOW: TopicWorkflowDef = {
  topicId: 'mlip',
  title: '機械学習ポテンシャル（MLIP）実装体験ワークフロー',
  subtitle: 'DFT 教師データ生成（多様性・力ラベル）→ 対称性アーキテクチャ設計 → 学習・パリティ検証 → 能動学習（Active Learning）＆ 長時間 MD 安定性検証までを体験します。',
  softwareEcosystem: 'NequIP / MACE / DeePMD-kit / GAP + LAMMPS / ASE',
  defaultConfig: {
    sampling: 'diverse-aimd',
    forceLabels: 'yes',
    arch: 'e3-gnn',
    rcut: 5.5,
    lossRatio: 'force-heavy',
    activeLearning: 'on',
  },
  bestPracticeConfig: {
    sampling: 'diverse-aimd',
    forceLabels: 'yes',
    arch: 'e3-gnn',
    rcut: 5.5,
    lossRatio: 'force-heavy',
    activeLearning: 'on',
  },
  failureModeConfig: {
    sampling: 'eq-only',
    forceLabels: 'no',
    arch: 'hdnnp',
    rcut: 3.0,
    lossRatio: 'energy-only',
    activeLearning: 'off',
  },
  failureModeLabel: '失敗例：平衡構造のみ＋力ラベルなし＋カットオフ 3.0 Å＋AL なし',
  steps: [
    {
      id: 'mlip-1-data',
      stepNumber: 1,
      shortTitle: '① DFT 教師データ設計',
      title: 'Step 1：DFT 教師データセット構築（構造多様性 ＆ エネルギー＋力ラベル）',
      toolBadge: 'VASP / QE → extxyz Dataset',
      summary: {
        beginner: 'AI に原子の世界を教えるための「教科書（DFT 計算結果）」を作ります。穏やかな状態だけでなく、高温で歪んだ状態や「原子にかかる力」まで教えるのがポイントです。',
        intermediate: '1 構造あたりエネルギーは 1 スカラーですが、原子間力は 3N 個の勾配情報を含みます。力ラベルを学習に含めることでデータ効率が劇的に向上します。',
        advanced: 'Unke et al. (2021) が強調する通り、平衡近傍のみの教師データでは MD 実行時に少し外れた配置で「ポテンシャル穴（hole）」に落ちて爆発します。高温・歪み・反応中間体の網羅が不可欠です。',
      },
      params: [
        {
          key: 'sampling',
          label: 'DFT 構造サンプリング戦略',
          type: 'select',
          options: [
            { value: 'diverse-aimd', label: '高温 AIMD + 歪みセル + 欠陥（推奨）', hint: '広い配置空間をカバー' },
            { value: 'eq-only', label: '室温平衡構造のみ（外挿リスク大）', hint: '未知の接近・反応で破綻' },
          ],
        },
        {
          key: 'forceLabels',
          label: '原子間力 (Force) ＆ 応力ラベルの含有',
          type: 'select',
          options: [
            { value: 'yes', label: 'エネルギー + 力(3N) + 応力（必須）', hint: '高精度な勾配学習' },
            { value: 'no', label: '全エネルギーのみ（力なし）', hint: '勾配が波打ち MD 不安定' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const eqOnly = String(c.sampling) === 'eq-only';
        const noForce = String(c.forceLabels) === 'no';
        const status = noForce ? 'fail' : eqOnly ? 'warn' : 'ok';
        return {
          status,
          statusLabel: noForce ? '力ラベル欠落（MD 用ポテンシャルに不適）' : eqOnly ? '配置多様性不足（外挿ホール注意）' : '高品質 DFT 教師データ構築完了',
          feedback: noForce
            ? '全エネルギーのみを学習させると、ポテンシャル曲面がデータ点の間で振動し、微分値である原子間力 F = -∇E が不正確になって MD が安定しません！必ず DFT の力ラベル（3N 成分）を含めてください。'
            : eqOnly
            ? '室温平衡構造だけでは、高温や化学反応・原子接近領域が学習範囲外（外挿）となり、後段の MD で結合崩壊を起こしやすくなります。'
            : '高温・歪み構造を含む 1,200 フレーム（計 72,000 個の力ベクトル成分）を統一 DFT 設定（同一 E_cut・k密度）で整備しました。',
          metrics: [
            { label: 'DFT フレーム数', value: '1,200 frames', tone: 'neutral' },
            { label: '勾配ラベル数 (3N)', value: noForce ? '0 (欠落!)' : '72,000 成分', tone: noForce ? 'fail' : 'ok' },
            { label: '配置空間カバレッジ', value: eqOnly ? '狭 (平衡のみ)' : '広 (高温・歪み含)', tone: eqOnly ? 'warn' : 'ok' },
          ],
          artifactTitle: 'train_dataset.extxyz（学習用データセットヘッダ）',
          artifactContent: `64\nLattice="10.8 0 0 0 10.8 0 0 0 10.8" Properties=species:S:1:pos:R:3${noForce ? '' : ':forces:R:3'} energy=-342.1842 pbc="T T T"\n# Dataset coverage: ${eqOnly ? '300K equilibrium only [HIGH EXTRAPOLATION RISK]' : '300K-1200K + ±8% strain + defects'}`,
          visual: {
            kind: 'bar-compare',
            title: '教師データに含まれる物理情報の豊富さ',
            yLabel: '情報カバー率 (%)',
            bars: [
              { label: '平衡近傍構造', value: 95, color: '#0284c7' },
              { label: '高温・反発壁', value: eqOnly ? 12 : 88, color: eqOnly ? '#d97706' : '#059669' },
              { label: '力・応力勾配', value: noForce ? 0 : 96, color: noForce ? '#e11d48' : '#7c3aed' },
            ],
          },
        };
      },
    },
    {
      id: 'mlip-2-arch',
      stepNumber: 2,
      shortTitle: '② 対称性モデル設計',
      title: 'Step 2：MLIP アーキテクチャ（E(3) 等変性）・カットオフ・損失重み設計',
      toolBadge: 'NequIP / MACE / HDNNP / GAP',
      summary: {
        beginner: '分子を回転させたり移動させても同じエネルギーを返す「物理の対称性」を内蔵した AI モデルを選び、どの距離までの隣人原子を見るか（カットオフ半径）を決めます。',
        intermediate: 'E(3) 等変 GNN（NequIP：Batzner et al., 2022 等）は球面調和関数テンソル積で回転等変性を厳密保証し、従来の対称関数（Behler-Parrinello, 2007）より 1〜2 桁少ないデータで高精度に達します。',
        advanced: 'カットオフ半径 r_c が短すぎると第 2 近接配位や中距離相互作用を見落とします。また損失関数 L = w_E L_E + w_F L_F では力重み w_F を厚めに置くのが MD 安定化の定石です。',
      },
      params: [
        {
          key: 'arch',
          label: 'MLIP アーキテクチャ世代',
          type: 'select',
          options: [
            { value: 'e3-gnn', label: 'E(3) 等変 GNN (NequIP / MACE)', hint: '最高精度・高データ効率' },
            { value: 'gap-soap', label: 'GAP + SOAP カーネル (Bartók 2010)', hint: '不確実性推定内蔵・小データ強' },
            { value: 'hdnnp', label: 'Behler-Parrinello HDNNP (2007)', hint: '超高速・多元素で記述子増' },
          ],
        },
        {
          key: 'rcut',
          label: '局所環境カットオフ半径 r_c',
          type: 'slider',
          min: 3.0,
          max: 7.0,
          step: 0.5,
          unit: 'Å',
        },
        {
          key: 'lossRatio',
          label: '損失重みバランス (w_E : w_F)',
          type: 'select',
          options: [
            { value: 'force-heavy', label: '力重視 (1 : 100・推奨)', hint: 'MD の力精度・エネルギー保存◎' },
            { value: 'energy-only', label: 'エネルギーのみ (1 : 0)', hint: '力誤差が激増' },
          ],
        },
      ],
      evaluate: (c) => {
        const rcut = Number(c.rcut);
        const noForceLoss = String(c.lossRatio) === 'energy-only' || String(c.forceLabels) === 'no';
        const shortCut = rcut < 4.5;
        const arch = String(c.arch);
        const baseForceMae = arch === 'e3-gnn' ? 18 : arch === 'gap-soap' ? 35 : 52;
        const forceMae = Math.round(baseForceMae * (shortCut ? 2.4 : 1) * (noForceLoss ? 4.5 : 1));
        const status = noForceLoss || shortCut ? 'fail' : 'ok';

        return {
          status,
          statusLabel: noForceLoss ? '力損失ゼロ（力誤差 > 200 meV/Å）' : shortCut ? 'カットオフ過小（第2近接欠落）' : 'E(3) 対称性 ＆ カットオフ設定良好',
          feedback: noForceLoss
            ? '損失関数に力項が入っていない（またはデータに力ラベルがない）ため、予測力 MAE が激増しています。必ず力重みを設定してください。'
            : shortCut
            ? `r_c = ${rcut.toFixed(1)} Å では第 2 近接原子や水素結合鎖が見えず、局所環境記述が不完全です。通常 5.0〜6.0 Å 以上に設定します。`
            : `${arch === 'e3-gnn' ? 'E(3) 等変メッセージパッシング' : arch === 'gap-soap' ? 'SOAP 滑らか原子密度カーネル' : 'Behler-Parrinello 対称関数'}により並進・回転・置換対称性を厳密保証し、予測力 MAE ≈ ${forceMae} meV/Å を達成見込みです。`,
          metrics: [
            { label: '物理対称性', value: 'E(3) 厳密保証', tone: 'ok' },
            { label: '予測力 MAE 目安', value: `${forceMae} meV/Å`, tone: forceMae > 100 ? 'fail' : forceMae > 45 ? 'warn' : 'ok' },
            { label: '実効受容野', value: arch === 'e3-gnn' ? `${(rcut * 2.5).toFixed(1)} Å (多層)` : `${rcut.toFixed(1)} Å`, tone: shortCut ? 'fail' : 'ok' },
          ],
          artifactTitle: 'mlip_config.yaml（学習用モデル構成プレビュー）',
          artifactContent: `model: ${arch}\nr_max: ${rcut.toFixed(1)}  # Angstrom\nl_max: ${arch === 'e3-gnn' ? '2  # Equivariant irreps (0e+1o+2e)' : 'N/A'}\nloss_coeffs:\n  total_energy: 1.0\n  forces: ${noForceLoss ? '0.0  # WARNING!' : '100.0'}`,
          visual: {
            kind: 'bar-compare',
            title: '予測力 MAE の比較（低いほど高精度・目安 < 50 meV/Å）',
            yLabel: 'Force MAE (meV/Å)',
            bars: [
              { label: 'あなたの設計', value: forceMae, color: status === 'fail' ? '#e11d48' : '#059669' },
              { label: '実用MD合格目安', value: 50, color: '#0284c7' },
            ],
          },
        };
      },
    },
    {
      id: 'mlip-3-train',
      stepNumber: 3,
      shortTitle: '③ 学習・パリティ検証',
      title: 'Step 3：モデル学習 ＆ DFT vs MLIP パリティプロット検証',
      toolBadge: 'PyTorch / AdamW + EMA',
      summary: {
        beginner: 'テスト用の未知 DFT データに対して、AI の予測値と本物の DFT 値が一直線（y=x）上に乗るかを確認します。',
        intermediate: 'エネルギー RMSE（目安 < 2 meV/atom）と力 MAE（目安 < 50 meV/Å）を独立テストセットで検証し、高力領域（反発壁・反応中）での外れ値がないか点検します。',
        advanced: '時系列 AIMD フレームをランダム分割すると近接スナップショットのリークで見かけ精度が過大評価されます。独立軌道のテストセットでのパリティ確認が必須です。',
      },
      params: [],
      evaluate: (c) => {
        const noForce = String(c.lossRatio) === 'energy-only' || String(c.forceLabels) === 'no';
        const shortCut = Number(c.rcut) < 4.5;
        const arch = String(c.arch);
        const spread = (arch === 'e3-gnn' ? 0.08 : arch === 'gap-soap' ? 0.14 : 0.2) * (shortCut ? 2.2 : 1) * (noForce ? 3.5 : 1);

        const pts = Array.from({ length: 24 }, (_, i) => {
          const trueF = -2.2 + (i / 23) * 4.4;
          const predF = trueF + detNoise(77, i) * spread * (1 + Math.abs(trueF) * 0.25);
          return {
            x: Number(trueF.toFixed(2)),
            y: Number(Math.max(-3.5, Math.min(3.5, predF)).toFixed(2)),
            color: Math.abs(predF - trueF) > 0.45 ? '#e11d48' : '#0284c7',
          };
        });
        const status = noForce || shortCut ? 'fail' : spread > 0.25 ? 'warn' : 'ok';
        return {
          status,
          statusLabel: status === 'fail' ? 'パリティ乖離大（力精度不足）' : 'DFT vs MLIP パリティ良好',
          feedback:
            status === 'fail'
              ? 'パリティプロットで y = x 対角線から大きく外れる点（赤）が多発しています。上流の力ラベル・カットオフ設定を修正してください。'
              : `独立テストセット上で R² = ${(1 - spread * 0.08).toFixed(4)}、対角線 y = x に極めて密に一致しました。ただし「テスト MAE が低い＝長時間 MD が安定」とは限らないため、Step 4 で実際の MD 安定性を検証します！`,
          metrics: [
            { label: 'Energy RMSE', value: `${(spread * 14).toFixed(1)} meV/atom`, tone: status },
            { label: 'Force R²', value: (1 - Math.min(0.45, spread * 0.12)).toFixed(4), tone: status },
            { label: '推論速度比 (vs DFT)', value: arch === 'hdnnp' ? '50,000×' : '3,500×', tone: 'ok' },
          ],
          artifactTitle: 'training_metrics.json',
          artifactContent: `{\n  "arch": "${arch}",\n  "val_energy_rmse_meV_per_atom": ${(spread * 14).toFixed(2)},\n  "val_force_mae_meV_per_A": ${Math.round(spread * 240)},\n  "speedup_vs_dft": "${arch === 'hdnnp' ? '50000x' : '3500x'}"\n}`,
          visual: {
            kind: 'scatter-parity',
            title: 'DFT 真値 vs MLIP 予測値（原子間力 F_x パリティプロット）',
            xLabel: 'DFT 力 F_true (eV/Å)',
            yLabel: 'MLIP 予測力 F_pred (eV/Å)',
            points: pts,
            minVal: -3.2,
            maxVal: 3.2,
            annotation: '対角線 y = x に近いほど高精度（赤点は誤差 > 0.45 eV/Å の危険領域）',
          },
        };
      },
    },
    {
      id: 'mlip-4-al',
      stepNumber: 4,
      shortTitle: '④ 能動学習＆MD検証',
      title: 'Step 4：能動学習（Active Learning）＆ 長時間 MD 安定性・エネルギー保存検証',
      toolBadge: 'Query-by-Committee + LAMMPS Production',
      summary: {
        beginner: '作った AI ポテンシャルで実際に MD を長時間走らせます。AI が「見たことがない怪しい形」に遭遇したら自動で止めて DFT に聞き直す（能動学習）ことで、爆発を防ぎます。',
        intermediate: '複数モデルの予測力のばらつき（アンサンブル不確実性 σ_F）を監視し、閾値を超えたフレームだけ DFT 追加計算して再学習する Active Learning ループが実用化の鍵です。',
        advanced: 'Fu et al. らが報告した通り、テスト力 MAE が優れていても長時間 MD で結合崩壊が起きることがあります。能動学習＋NVE エネルギー保存＋RDF 再現の 3 点合格で本番投入します。',
      },
      params: [
        {
          key: 'activeLearning',
          label: '能動学習（Active Learning 再ラベル付けループ）',
          type: 'select',
          options: [
            { value: 'on', label: 'AL ループ ON（不確実性 σ_F 監視・推奨）', hint: '未知ホールの自動修復' },
            { value: 'off', label: 'AL なし（1 回学習のみで本番 MD）', hint: '長時間 MD で外挿崩壊リスク' },
          ],
        },
      ],
      evaluate: (c) => {
        const noForce = String(c.lossRatio) === 'energy-only' || String(c.forceLabels) === 'no';
        const shortCut = Number(c.rcut) < 4.5;
        const eqOnly = String(c.sampling) === 'eq-only';
        const alOn = String(c.activeLearning) === 'on';
        const crash = noForce || shortCut || (eqOnly && !alOn);
        const warn = !crash && !alOn;

        const driftPts = Array.from({ length: 20 }, (_, i) => {
          const ps = i * 50;
          if (crash) {
            return { x: ps, y: i < 6 ? Number((0.02 * i).toFixed(2)) : Number((0.4 + Math.pow(i - 5, 2) * 0.8).toFixed(1)) };
          }
          return { x: ps, y: Number((0.008 + i * (alOn ? 0.0004 : 0.004) + Math.abs(detNoise(88, i)) * 0.006).toFixed(3)) };
        });

        return {
          status: crash ? 'fail' : warn ? 'warn' : 'ok',
          statusLabel: crash ? '長時間 MD で外挿ホール崩壊！' : warn ? '完走したが AL なしのため高温外挿に注意' : '1 ns MLIP-MD 安定完走 ＆ エネルギー保存合格',
          feedback: crash
            ? 'テスト MD の途中で訓練データ外の高エネルギー衝突配置に入り、非物理的な引力ホール（bond collapse）が発生してエネルギーが発散しました！力ラベル・カットオフ・能動学習（AL）を有効化してください。'
            : warn
            ? '今回は安定しましたが、能動学習（AL）を ON にしておくと新温度・新組成でも自動的に不確実フレームを検出して自己修復できます。'
            : 'アンサンブル不確実性監視により 34 フレームを自動 DFT 追加学習した後、1 ns の NVE-MD でエネルギードリフト < 0.02 meV/atom/ps・DFT 並みの RDF 再現を達成しました！',
          metrics: [
            { label: '1 ns MD 安定性', value: crash ? '300 ps で崩壊' : '完走 (安定)', tone: crash ? 'fail' : 'ok' },
            { label: 'NVE エネルギー保存', value: crash ? '発散' : alOn ? '優秀 (<0.02)' : '軽微ドリフト', tone: crash ? 'fail' : warn ? 'warn' : 'ok' },
            { label: 'AL 追加 DFT 点数', value: alOn ? '+34 frames' : '0 (無効)', tone: alOn ? 'ok' : 'warn' },
          ],
          artifactTitle: 'active_learning_md.log',
          artifactContent: crash
            ? `MD step 150000: max_force_uncertainty = 1.85 eV/A [EXTRAPOLATION!]\nMD step 152400: Atoms fused (r < 0.4 A) -> SIMULATION BLOWN UP`
            : `AL Cycle 1->3: +34 uncertain configs queried to DFT & retrained\nProduction 1 ns NVE-MD: Energy drift = 0.014 meV/atom/ps [PASS]\nRDF agreement vs AIMD : MAE = 0.03 [QUANTUM ACCURACY ACHIEVED]`,
          visual: {
            kind: 'line-chart',
            title: 'MLIP-MD テスト運転における全エネルギー累積ドリフト',
            xLabel: 'MD 時間 (ps)',
            yLabel: '|ΔE_tot| (meV/atom)',
            series: [{ name: crash ? '外挿崩壊軌道' : 'MLIP-MD ドリフト', color: crash ? '#e11d48' : '#059669', points: driftPts }],
            thresholdY: { value: 0.2, label: '安定許容目安', color: '#0284c7' },
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(70, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? '力学習・カットオフまたは能動学習の不足により長時間 MD で破綻しました'
        : '量子精度と古典速度を両立する MLIP 構築・能動学習フローを完遂しました！',
      analysis: `設定：データ=${c.sampling} / 力ラベル=${c.forceLabels} / モデル=${c.arch} / r_c=${c.rcut}Å / AL=${c.activeLearning}。MLIP 実装では「テスト誤差」だけでなく「能動学習＋実 MD 安定性」の検証が不可欠です。`,
      referenceNote: '根拠文献：Behler & Parrinello (2007), Bartók et al. (2010), Behler (2016), Unke et al. (2021), Batzner et al. (2022)',
    };
  },
};

export const NEB_WORKFLOW: TopicWorkflowDef = {
  topicId: 'neb',
  title: '反応経路探索・遷移状態・自由エネルギー面 実装体験ワークフロー',
  subtitle: '始終状態最適化＆初期経路補間 → CI-NEB / WT-MetaD 設定 → 経路収束・FES 再構成 → 虚振動チェック＆Eyring 反応速度定数 k(T) 算出までを体験します。',
  softwareEcosystem: 'VASP + VTST (CI-NEB) / ORCA / PLUMED + GROMACS',
  defaultConfig: {
    method: 'ci-neb',
    interp: 'idpp',
    nImages: 9,
    climbing: 'on',
    gamma: 10,
    tempK: 300,
  },
  bestPracticeConfig: {
    method: 'ci-neb',
    interp: 'idpp',
    nImages: 9,
    climbing: 'on',
    gamma: 10,
    tempK: 300,
  },
  failureModeConfig: {
    method: 'ci-neb',
    interp: 'linear',
    nImages: 3,
    climbing: 'off',
    gamma: 1,
    tempK: 300,
  },
  failureModeLabel: '失敗例：線形補間（原子衝突）＋3 イメージ＋CI なし',
  steps: [
    {
      id: 'neb-1-init',
      stepNumber: 1,
      shortTitle: '① 始終状態・初期経路',
      title: 'Step 1：反応物・生成物の最適化 ＆ 初期反応経路の補間生成',
      toolBadge: 'ASE NEB / IDPP Interpolator',
      summary: {
        beginner: '反応前（始点）と反応後（終点）の安定な形を用意し、その間をつなぐパラパラ漫画のコマ（イメージ）を作ります。まっすぐ補間すると原子同士がぶつかることがあります。',
        intermediate: '単純な直交座標の線形補間では回転を伴う反応で原子が異常接近し DFT が破綻します。結合距離を補間する IDPP（Image Dependent Pair Potential）補間が標準です。',
        advanced: 'Henkelman et al. (2000) の通り、イメージ数が少なすぎると経路接線ベクトル τ̂ の精度が低下し、障壁付近を解像できません（通常 7〜11 イメージ以上）。',
      },
      params: [
        {
          key: 'method',
          label: '探索手法の選択',
          type: 'select',
          options: [
            { value: 'ci-neb', label: 'CI-NEB（0 K 静的 PES 鞍点探索）', hint: '触媒・固相反応の標準' },
            { value: 'wt-metad', label: 'Well-Tempered MetaD（有限温度 FES）', hint: '溶液・生体分子のエントロピー含' },
          ],
        },
        {
          key: 'interp',
          label: '初期中間イメージの補間法',
          type: 'select',
          visibleWhen: (c) => String(c.method) === 'ci-neb',
          options: [
            { value: 'idpp', label: 'IDPP 距離補間（推奨・衝突回避）', hint: '自然な結合長を維持' },
            { value: 'linear', label: '単純デカルト線形補間', hint: '原子異常接近・SCF破綻リスク' },
          ],
        },
        {
          key: 'nImages',
          label: '可動中間イメージ数',
          type: 'slider',
          min: 3,
          max: 15,
          step: 2,
          unit: '個',
          visibleWhen: (c) => String(c.method) === 'ci-neb',
        },
      ],
      evaluate: (c) => {
        const isNeb = String(c.method) === 'ci-neb';
        const lin = isNeb && String(c.interp) === 'linear';
        const few = isNeb && Number(c.nImages) < 5;
        const status = lin || few ? 'warn' : 'ok';
        const minDist = lin ? 0.54 : 1.12;
        return {
          status,
          statusLabel: lin ? '初期経路に原子異常接近あり' : few ? 'イメージ数不足（接線誤差大）' : '初期状態・経路準備完了',
          feedback: !isNeb
            ? '有限温度（溶液・構造転移）向けに Well-Tempered Metadynamics を選択しました。次のステップで集団変数（CV）とバイアス因子 γ を設定します。'
            : lin
            ? `単純線形補間により中間イメージで最小原子間距離が ${minDist} Å まで異常接近しています！IDPP 補間へ切り替えると立体障害を綺麗に回避できます。`
            : few
            ? `イメージ数 ${c.nImages} 個では障壁頂上付近の解像度が粗く、接線ベクトル推定が不正確になります。7〜11 個程度が推奨です。`
            : `IDPP 補間により最小原子間距離 ${minDist} Å を保った滑らかな ${c.nImages} 個の中間イメージを生成しました。`,
          metrics: [
            { label: '選択手法', value: isNeb ? 'CI-NEB' : 'WT-MetaD', tone: 'neutral' },
            { label: '最小原子間距離', value: `${minDist.toFixed(2)} Å`, tone: lin ? 'warn' : 'ok' },
            { label: '解像度', value: isNeb ? `${c.nImages} images` : '連続 CV 空間', tone: few ? 'warn' : 'ok' },
          ],
          artifactTitle: isNeb ? 'neb_init.py（学習用 ASE-IDPP 準備スクリプト）' : 'plumed_cv_init.dat',
          artifactContent: isNeb
            ? `neb = NEB(images, climb=${c.climbing === 'on' ? 'True' : 'False'})\nneb.interpolate(method="${c.interp}")  # min_dist = ${minDist} A`
            : `# Collective Variable (CV) definition\nd1: DISTANCE ATOMS=1,2\nang: TORSION ATOMS=1,2,3,4`,
          visual: {
            kind: 'energy-profile',
            title: isNeb ? '初期補間経路のエネルギー概形（最適化前）' : '探索対象の 1D 自由エネルギー障壁イメージ',
            xLabel: '反応座標 s',
            yLabel: 'エネルギー (eV)',
            curve: Array.from({ length: 21 }, (_, i) => {
              const s = i / 20;
              const base = 1.15 * Math.exp(-Math.pow((s - 0.5) / 0.18, 2)) - 0.25 * s;
              const bump = lin ? 1.4 * Math.exp(-Math.pow((s - 0.45) / 0.12, 2)) : 0;
              return { x: Number(s.toFixed(2)), y: Number((base + bump).toFixed(2)) };
            }),
            annotation: lin ? '線形補間による非物理的な立体衝突スパイクが生じています' : '滑らかな初期経路から安全に探索を開始できます',
          },
        };
      },
    },
    {
      id: 'neb-2-config',
      stepNumber: 2,
      shortTitle: '② 鞍点/バイアス設定',
      title: 'Step 2：クライミングイメージ（CI）または WT-MetaD バイアス因子 γ 設定',
      toolBadge: 'Henkelman (2000) / Bussi & Laio (2020)',
      summary: {
        beginner: '峠の「一番高い頂上（鞍点）」をピンポイントで見つける設定をします。通常 NEB だけだと頂上の少し横にズレてしまい、障壁を低く見積もりがちです。',
        intermediate: 'CI-NEB では最高エネルギーイメージのばね力を切って接線力を反転させることで、厳密な 1 次鞍点へ引き上げます。WT-MetaD ではバイアス因子 γ でガウス高さを指数減衰させ収束を保証します。',
        advanced: 'WT-MetaD の γ = (T + ΔT)/T は障壁 ΔF‡ に合わせて設定（例：γ = 8〜15）します。γ → ∞ は非テンパード MetaD に相当しオーバーフィリング振動を引き起こします。',
      },
      params: [
        {
          key: 'climbing',
          label: 'クライミングイメージ（CI-NEB）',
          type: 'select',
          visibleWhen: (c) => String(c.method) === 'ci-neb',
          options: [
            { value: 'on', label: 'CI-NEB ON（厳密鞍点へ収束・推奨）', hint: '追加コストゼロで鞍点特定' },
            { value: 'off', label: '通常 NEB のみ（CI OFF）', hint: '頂上からズレて障壁過小評価' },
          ],
        },
        {
          key: 'gamma',
          label: 'WT-MetaD バイアス因子 γ',
          type: 'slider',
          min: 1,
          max: 30,
          step: 1,
          unit: '',
          visibleWhen: (c) => String(c.method) === 'wt-metad',
        },
      ],
      evaluate: (c) => {
        const isNeb = String(c.method) === 'ci-neb';
        const ciOn = String(c.climbing) === 'on';
        const gamma = Number(c.gamma);
        const fail = isNeb ? false : gamma <= 2;
        const warn = isNeb ? !ciOn : gamma > 22;
        return {
          status: fail ? 'fail' : warn ? 'warn' : 'ok',
          statusLabel: isNeb ? (ciOn ? 'CI-NEB 厳密鞍点モード有効' : '通常 NEB（鞍点取りこぼし注意）') : fail ? 'γ が小さすぎて障壁を越えられません' : warn ? 'γ 過大（高エネルギー領域押し出し注意）' : `WT-MetaD バイアス因子 γ = ${gamma} 適正`,
          feedback: isNeb
            ? ciOn
              ? '最高エネルギーイメージに F_CI = -∇E + 2(∇E·τ̂)τ̂ を適用し、最小エネルギー経路上の厳密な 1 次鞍点へ収束させます。'
              : 'CI を OFF にするとイメージが鞍点の両脇に落ちてしまい、狭い障壁で活性化エネルギーを過小評価します。'
            : fail
            ? 'γ ≤ 2 では実効温度が低すぎて自由エネルギー障壁を脱出できません。障壁高さに応じて γ = 8〜15 程度を設定してください。'
            : `実効サンプリング温度 T_eff = ${gamma * Number(c.tempK)} K 相当で、谷が埋まるにつれガウス高さを指数減衰させ滑らかに収束させます。`,
          metrics: [
            { label: isNeb ? 'クライミング設定' : 'バイアス因子 γ', value: isNeb ? (ciOn ? 'ON (厳密鞍点)' : 'OFF (補間依存)') : `γ = ${gamma}`, tone: fail ? 'fail' : warn ? 'warn' : 'ok' },
            { label: '障壁推定精度', value: isNeb ? (ciOn ? '±0.005 eV' : '±0.14 eV ズレ') : fail ? '脱出不能' : '±0.04 eV', tone: fail ? 'fail' : warn ? 'warn' : 'ok' },
          ],
          artifactTitle: isNeb ? 'INCAR_CINEB（学習用設定）' : 'plumed_wtmetad.dat',
          artifactContent: isNeb
            ? `IMAGES   = ${c.nImages}\nSPRING   = -5.0\nLCLIMB   = ${ciOn ? '.TRUE.   # Climbing Image ON' : '.FALSE.'}\nIBRION   = 3 ; IOPT = 7   # FIRE optimizer`
            : `METAD ARG=d1 PACE=500 HEIGHT=1.2 SIGMA=0.15 BIASFACTOR=${gamma} TEMP=${c.tempK}`,
          visual: {
            kind: 'energy-profile',
            title: isNeb ? '収束後の反応経路イメージ配置（CI 有無の比較）' : 'WT-MetaD による自由エネルギー面 F(s) の再構成',
            xLabel: '反応座標 s',
            yLabel: 'エネルギー / 自由エネルギー (eV)',
            curve: Array.from({ length: 25 }, (_, i) => {
              const s = i / 24;
              return { x: Number(s.toFixed(2)), y: Number((1.05 * Math.exp(-Math.pow((s - 0.5) / 0.16, 2)) - 0.2 * s).toFixed(3)) };
            }),
            markers: isNeb
              ? Array.from({ length: Number(c.nImages) }, (_, idx) => {
                  const s = (idx + 1) / (Number(c.nImages) + 1);
                  const shiftedS = ciOn && Math.abs(s - 0.5) < 0.12 ? 0.5 : s === 0.5 && !ciOn ? 0.41 : s;
                  const y = Number((1.05 * Math.exp(-Math.pow((shiftedS - 0.5) / 0.16, 2)) - 0.2 * shiftedS).toFixed(3));
                  const isTop = Math.abs(shiftedS - 0.5) < 0.02;
                  return { x: Number(shiftedS.toFixed(2)), y, highlight: isTop, color: isTop ? '#e11d48' : '#0284c7', label: isTop ? 'TS (鞍点)' : undefined };
                })
              : [{ x: 0.5, y: 0.95, highlight: true, color: '#e11d48', label: 'ΔF‡' }],
            annotation: isNeb ? (ciOn ? '赤点が厳密な峠の頂上（1次鞍点）にロックオンしています' : 'CI なしでは頂上を跨いでしまい障壁を低く見積もります') : '累積バイアス -γ/(γ-1) V*(s) から真の FES を復元します',
          },
        };
      },
    },
    {
      id: 'neb-3-verify',
      stepNumber: 3,
      shortTitle: '③ 虚振動検証・速度算出',
      title: 'Step 3：遷移状態（TS）の虚振動解析 ＆ Eyring 絶対反応速度定数 k(T) 算出',
      toolBadge: 'Hessian Frequency + Eyring TST (1935)',
      summary: {
        beginner: '見つけた峠が「本物の遷移状態」かを確認するため、原子を揺らしてみます。反応方向にだけ 1 つ「虚振動（マイナス曲率）」があれば合格で、Eyring の式から反応スピードを計算できます。',
        intermediate: '真の 1 次鞍点はヘシアン行列の固有値のうち「ちょうど 1 つだけが負（虚振動数 1 つ）」になります。さらに ΔG‡ を Eyring 式 k = (k_B T/h) exp(-ΔG‡/k_B T) へ代入して速度定数 k(T) を算出します。',
        advanced: 'Eyring (1935) の TST では透過係数 κ ≈ 1 と置くと速度の上限値を与えます。活性化障壁 0.06 eV（約 1.4 kcal/mol）の誤差が室温で速度定数 10 倍の差になる点に注意が必要です。',
      },
      params: [
        {
          key: 'tempK',
          label: '反応温度 T（Eyring 速度定数評価）',
          type: 'slider',
          min: 250,
          max: 600,
          step: 25,
          unit: 'K',
        },
      ],
      evaluate: (c) => {
        const isNeb = String(c.method) === 'ci-neb';
        const ciOn = String(c.climbing) === 'on';
        const few = isNeb && Number(c.nImages) < 5;
        const metaFail = !isNeb && Number(c.gamma) <= 2;
        const T = Number(c.tempK);
        const trueBarrierEv = 0.95;
        const estBarrierEv = metaFail ? 0.2 : isNeb && !ciOn ? (few ? 0.72 : 0.83) : 0.95;
        const kB_eV = 8.617333e-5;
        const h_eVs = 4.135667e-15;
        const kTrue = (kB_eV * T / h_eVs) * Math.exp(-trueBarrierEv / (kB_eV * T));
        const kEst = (kB_eV * T / h_eVs) * Math.exp(-estBarrierEv / (kB_eV * T));
        const ratio = kEst / Math.max(kTrue, 1e-30);
        const status = metaFail ? 'fail' : ratio > 5 || ratio < 0.2 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: metaFail ? '障壁未到達のため速度計算不可' : status === 'warn' ? `障壁ズレにより速度定数が ${ratio.toFixed(1)} 倍過大評価！` : '虚振動 1 個確認 ＆ Eyring 速度定数算出完了',
          feedback: metaFail
            ? 'Step 2 の γ が小さすぎて反応障壁を越えられませんでした。γ ≥ 8 へ引き上げてください。'
            : status === 'warn'
            ? `わずか ${(trueBarrierEv - estBarrierEv).toFixed(2)} eV の障壁過小評価が、指数関数 exp(-ΔG‡/k_B T) を通じて T = ${T} K で反応速度定数を ${ratio.toFixed(1)} 倍も狂わせました！CI-NEB ON と十分なイメージ数の重要性が分かります。`
            : `ヘシアン固有値解析で虚振動がちょうど 1 つ（ν‡ = 482i cm⁻¹、反応座標沿いの結合開裂モード）であることを確認。ΔG‡ = ${estBarrierEv.toFixed(2)} eV より Eyring 速度定数 k(${T} K) = ${kEst.toExponential(2)} s⁻¹ を算出しました。`,
          metrics: [
            { label: '推定障壁 ΔG‡', value: `${estBarrierEv.toFixed(2)} eV`, tone: status },
            { label: '虚振動数チェック', value: isNeb && !ciOn ? '0 or 複数 (非鞍点!)' : '1 個 (482i cm⁻¹)', tone: isNeb && !ciOn ? 'warn' : 'ok' },
            { label: `Eyring k(${T}K)`, value: `${kEst.toExponential(2)} s⁻¹`, tone: status },
          ],
          artifactTitle: 'eyring_tst_summary.txt',
          artifactContent: `Transition State Verification:\n  Imaginary frequencies : ${isNeb && !ciOn ? '0 (NOT AT EXACT SADDLE POINT!)' : '1 (482i cm^-1 -> Verified 1st-order saddle)'}\n  Barrier dG_ddagger    : ${estBarrierEv.toFixed(3)} eV (Ref: ${trueBarrierEv.toFixed(3)} eV)\n  Temperature T         : ${T} K\n  Eyring k(T) [kappa=1] : ${kEst.toExponential(3)} s^-1`,
          visual: {
            kind: 'bar-compare',
            title: `T = ${T} K における log10(反応速度定数 k) の比較`,
            yLabel: 'log10(k / s⁻¹)',
            bars: [
              { label: 'あなたの算出値', value: Number(Math.log10(Math.max(kEst, 1e-20)).toFixed(2)), color: status === 'ok' ? '#059669' : '#d97706' },
              { label: '厳密鞍点参照値', value: Number(Math.log10(Math.max(kTrue, 1e-20)).toFixed(2)), color: '#0284c7' },
            ],
            annotation: '活性化エネルギーのわずかな誤差が、速度定数では桁違いの差に増幅されます',
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(65, 100 - warns * 15);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'バイアス設定不足により遷移状態へ到達できませんでした'
        : score >= 88
        ? '反応経路探索→厳密鞍点/FES→虚振動検証→Eyring 速度算出まで完遂しました！'
        : '経路探索は完了しましたが、CI-NEB や補間法を見直すと反応速度の桁誤差を防げます',
      analysis: `手法：${c.method}（T=${c.tempK}K）。反応速度は障壁に対して指数関数的に敏感なため、厳密鞍点（CI-NEB＋虚振動 1 個確認）または収束検証済みの WT-MetaD が不可欠です。`,
      referenceNote: '根拠文献：Eyring (1935), Torrie & Valleau (1977), Henkelman et al. (2000), Laio & Parrinello (2002), Bussi & Laio (2020)',
    };
  },
};

export const CGMD_WORKFLOW: TopicWorkflowDef = {
  topicId: 'cgmd',
  title: '粗視化 MD（CG-MD / Martini / DPD）実装体験ワークフロー',
  subtitle: '粗視化マッピング定義 → ビーズ型・相互作用パラメータ化（Martini 3 / DPD χ 写像）→ マイクロ秒級動力学＆時間スケーリング補正 → 構造検証＆逆マッピングまでを体験します。',
  softwareEcosystem: 'GROMACS + Martini 3 / LAMMPS DPD / OpenMSCG',
  defaultConfig: {
    cgMethod: 'martini3',
    dtFs: 20,
    chiParam: 3.5,
    timeScaleCorr: 'on',
    backmap: 'yes',
  },
  bestPracticeConfig: {
    cgMethod: 'martini3',
    dtFs: 20,
    chiParam: 3.5,
    timeScaleCorr: 'on',
    backmap: 'yes',
  },
  failureModeConfig: {
    cgMethod: 'martini2',
    dtFs: 50,
    chiParam: 0.5,
    timeScaleCorr: 'off',
    backmap: 'no',
  },
  failureModeLabel: '失敗例：Martini 2 過粘着＋Δt=50 fs 発散＋時間補正なし',
  steps: [
    {
      id: 'cg-1-map',
      stepNumber: 1,
      shortTitle: '① 粗視化マッピング',
      title: 'Step 1：全原子から粗視化ビーズへのマッピング ＆ 力場モデル選択',
      toolBadge: 'Martinize2 / Polyply / DPD Builder',
      summary: {
        beginner: '重原子 3〜4 個を 1 個の「ビーズ」にまとめることで粒子数を大幅に減らし、全原子 MD の 100〜1000 倍長いマイクロ秒の世界（脂質膜や高分子の自己集合）を見えるようにします。',
        intermediate: 'トップダウン型（分配自由エネルギー再現：Martini 3 / DPD）とボトムアップ型（全原子力からのフォースマッチング：MS-CG）の用途に応じた選択が重要です。',
        advanced: 'Souza et al. (2021) の Martini 3 は、Martini 2.0 (Marrink et al., 2007) で課題だったタンパク質-タンパク質過粘着（over-stickiness）を、小型ビーズ（S/T）と再均衡化で大幅に解消しました。',
      },
      params: [
        {
          key: 'cgMethod',
          label: '粗視化モデル / 力場',
          type: 'select',
          options: [
            { value: 'martini3', label: 'Martini 3（推奨・4:1〜2:1 汎用）', hint: '過粘着解消・生体/材料両対応' },
            { value: 'dpd', label: 'DPD（ソフトポテンシャル・メソ流体）', hint: 'Flory-Huggins χ 写像・μm 対応' },
            { value: 'martini2', label: 'Martini 2.0（旧世代）', hint: '可溶性タンパクで過凝集リスク' },
          ],
        },
        {
          key: 'chiParam',
          label: 'DPD Flory-Huggins χ パラメータ（A-B 反発）',
          type: 'slider',
          min: 0.5,
          max: 8.0,
          step: 0.5,
          unit: '',
          visibleWhen: (c) => String(c.cgMethod) === 'dpd',
        },
      ],
      evaluate: (c) => {
        const m = String(c.cgMethod);
        const warnM2 = m === 'martini2';
        const chi = Number(c.chiParam);
        const aij = (25 + 3.27 * chi).toFixed(1);
        return {
          status: warnM2 ? 'warn' : 'ok',
          statusLabel: warnM2 ? 'Martini 2 過粘着バイアスに注意' : `${m === 'martini3' ? 'Martini 3' : 'DPD'} マッピング＆相互作用設定完了`,
          feedback: warnM2
            ? 'Martini 2.0 では水ビーズと溶質ビーズの相互作用バランスにより、タンパク質や疎水分子が実際より過剰に凝集する（over-stickiness）現象が知られています。新規研究では Martini 3 が推奨されます。'
            : m === 'dpd'
            ? `Groot & Warren (1997) の写像関係 Δa_ij = 3.27 χ より、同種反発 a_ii = 25.0 に対し異種反発 a_ij = ${aij}（χ = ${chi.toFixed(1)}）を算出しました。`
            : 'Martini 3 の R/S/T 3 段階ビーズサイズにより、芳香環や脂質頭部の形状・極性バランスを高精度にマッピングしました（自由度約 1/10 に削減）。',
          metrics: [
            { label: '自由度削減比', value: m === 'dpd' ? '≈ 1/40' : '≈ 1/10', tone: 'ok' },
            { label: '相互作用設定', value: m === 'dpd' ? `a_ij = ${aij}` : m === 'martini3' ? 'Martini 3 均衡' : 'Martini 2 (過粘着注意)', tone: warnM2 ? 'warn' : 'ok' },
          ],
          artifactTitle: m === 'dpd' ? 'in.dpd（学習用 LAMMPS DPD 設定）' : 'martini_cg.top',
          artifactContent: m === 'dpd'
            ? `pair_style dpd 1.0 1.0 34387\npair_coeff 1 1 25.0 4.5  # a_ii = 25 (rho=3)\npair_coeff 1 2 ${aij} 4.5  # Groot-Warren chi=${chi.toFixed(1)}`
            : `#include "${m}.itp"\n; 4 heavy atoms -> 1 CG bead (S/T beads enabled in Martini 3)`,
          visual: {
            kind: 'bar-compare',
            title: '全原子 MD に対する実効サンプリング到達時間倍率',
            yLabel: '到達時間倍率 (対数目安)',
            bars: [
              { label: '全原子 MD (基準)', value: 1, color: '#64748b' },
              { label: 'Martini CG-MD', value: 250, color: '#0284c7' },
              { label: 'DPD メソスケール', value: 1000, color: '#7c3aed' },
            ],
          },
        };
      },
    },
    {
      id: 'cg-2-run',
      stepNumber: 2,
      shortTitle: '② CG-MD 実行・時間補正',
      title: 'Step 2：粗視化動力学の実行（大時間刻み Δt ＆ 動的加速スケーリング補正）',
      toolBadge: 'GROMACS / LAMMPS + Time-Scale Calibration',
      summary: {
        beginner: '自由エネルギーのデコボコが滑らかになるため、時間刻み Δt を 20 fs（全原子の 10 倍！）に増やしてマイクロ秒の自己集合を一気に計算できます。',
        intermediate: '粗視化すると摩擦が減って分子の動きが実際より約 4 倍速く見える（動的加速）ため、拡散係数や自己集合速度を報告する際は時間スケーリング補正（×4）が欠かせません。',
        advanced: 'Noid (2013) が整理した CG モデルの 5 大課題の一つ「動的再現性（friction loss）」と「状態依存性・表現可能性」を意識し、Δt = 20 fs（Martini 標準）を超えて数値不安定を起こさないよう制御します。',
      },
      params: [
        {
          key: 'dtFs',
          label: 'CG-MD 時間刻み Δt',
          type: 'slider',
          min: 10,
          max: 50,
          step: 5,
          unit: 'fs',
        },
        {
          key: 'timeScaleCorr',
          label: '動的加速の時間スケーリング補正（×4 換算）',
          type: 'select',
          options: [
            { value: 'on', label: '時間補正 ON（標準 ×4 換算）', hint: '実効拡散・緩和時間の妥当評価' },
            { value: 'off', label: '補正なし（生の CG 時間をそのまま使用）', hint: '動的物性を約 4 倍過大評価' },
          ],
        },
      ],
      evaluate: (c) => {
        const dt = Number(c.dtFs);
        const unstable = dt > 30 && String(c.cgMethod) !== 'dpd';
        const noCorr = String(c.timeScaleCorr) === 'off';
        const status = unstable ? 'fail' : noCorr ? 'warn' : 'ok';
        const orderPts = Array.from({ length: 20 }, (_, i) => ({
          x: i * 0.1,
          y: unstable ? (i < 5 ? 0.2 : 0) : Number((0.88 * (1 - Math.exp(-i / 4.5)) + detNoise(52, i) * 0.025).toFixed(2)),
        }));
        return {
          status,
          statusLabel: unstable ? `Δt = ${dt} fs で Martini 結合振動が発散！` : noCorr ? '自己集合完了（時間スケール未補正）' : 'マイクロ秒級 自己集合 ＆ 時間補正完了',
          feedback: unstable
            ? `Martini 力場で Δt = ${dt} fs は大きすぎ、ビーズ間結合・角度の積分が不安定化して爆発しました！標準の 20 fs 以下へ下げてください。`
            : noCorr
            ? '自己集合構造自体は形成されましたが、粗視化による摩擦減少（動的加速）を補正せずに拡散係数や形成時間を報告すると、実験値と約 4 倍ズレます。'
            : `Δt = ${dt} fs で 2.0 μs（実効時間約 8.0 μs）の自己集合を安定完走し、二重膜/ミセル秩序パラメータ S = 0.88 へ収束しました。`,
          metrics: [
            { label: '計算安定性', value: unstable ? '発散 (Δt過大)' : '安定完走', tone: unstable ? 'fail' : 'ok' },
            { label: '秩序パラメータ S', value: unstable ? 'NaN' : '0.88 (形成完了)', tone: unstable ? 'fail' : 'ok' },
            { label: '実効時間換算', value: noCorr ? '未補正 (4×ズレ)' : '補正済 (×4.0)', tone: noCorr ? 'warn' : 'ok' },
          ],
          artifactTitle: 'cg_prod.mdp',
          artifactContent: `dt = ${(dt / 1000).toFixed(3)} ; ${dt} fs\n; Effective physical time = ${noCorr ? 'RAW (uncalibrated)' : '4.0 x CG_time'}\n; Self-assembly order parameter S = ${unstable ? 'CRASHED' : '0.88'}`,
          visual: {
            kind: 'line-chart',
            title: '自己集合秩序パラメータ S(t) の時間発展（マイクロ秒スケール）',
            xLabel: 'CG シミュレーション時間 (μs)',
            yLabel: '秩序パラメータ S',
            series: [{ name: '自己集合度 S(t)', color: unstable ? '#e11d48' : '#059669', points: orderPts }],
            thresholdY: { value: 0.8, label: '安定構造形成ライン', color: '#0284c7' },
            yRange: [0, 1.05],
          },
        };
      },
    },
    {
      id: 'cg-3-backmap',
      stepNumber: 3,
      shortTitle: '③ 検証＆逆マッピング',
      title: 'Step 3：構造検証（全原子参照比較）＆ 逆マッピング（Backmapping）',
      toolBadge: 'backward.py / CG2AT2',
      summary: {
        beginner: '粗視化で作った大きな自己集合構造が正しいか確かめ、必要に応じて再び細かい全原子モデルへ戻して（逆マッピング）水素結合や化学反応を詳しく調べます。',
        intermediate: '全原子参照 MD の膜厚・面積/脂質・RDF と突き合わせ、過凝集や状態依存性の破れがないか検証した上で CG2AT 等で全原子へ復元・短時間緩和します。',
        advanced: '「CG-MD でマイクロ秒の構造形成 → 逆マッピングで全原子へ復元 → 全原子 MD/DFT で局所反応解析」という多段階マルチスケール連携の王道パターンです。',
      },
      params: [
        {
          key: 'backmap',
          label: '全原子への逆マッピング（Backmapping）＆ 局所緩和',
          type: 'select',
          options: [
            { value: 'yes', label: '逆マッピング実施（マルチスケール連携）', hint: '原子レベルの水素結合解析へ接続' },
            { value: 'no', label: '粗視化構造のまま解析終了', hint: 'メソ構造・相図評価のみ' },
          ],
        },
      ],
      evaluate: (c) => {
        const unstable = Number(c.dtFs) > 30 && String(c.cgMethod) !== 'dpd';
        const warnM2 = String(c.cgMethod) === 'martini2';
        const back = String(c.backmap) === 'yes';
        const status = unstable ? 'fail' : warnM2 ? 'warn' : 'ok';
        return {
          status,
          statusLabel: unstable ? '上流発散のため構造検証不能' : warnM2 ? '過凝集バイアスを検出（Martini 3 推奨）' : 'メソ構造検証 ＆ マルチスケール接続完了',
          feedback: unstable
            ? 'Step 2 の CG-MD が発散したため、最終構造が得られませんでした。Δt を 20 fs 以下に修正してください。'
            : warnM2
            ? '全原子参照と比較して凝集度が高すぎる（over-stickiness）傾向が検出されました。Martini 3 へ切り替えると膜厚・凝集平衡が実験と良く一致します。'
            : back
            ? '全原子参照の膜厚（3.82 nm vs 参照 3.85 nm）を 1% 以内で再現し、CG2AT 逆マッピング＋短時間 EM/NVT により原子解像度モデルへの橋渡しを完了しました！'
            : 'メソスケール相分離・膜厚検証を完了しました（原子レベルの水素結合詳細が必要な場合は逆マッピングを追加できます）。',
          metrics: [
            { label: '膜厚 / 構造誤差', value: unstable ? '---' : warnM2 ? '9.2% (過凝集)' : '0.8% (高精度)', tone: status },
            { label: '全原子逆マッピング', value: unstable ? '不可' : back ? '完了 (EM緩和済)' : 'スキップ', tone: unstable ? 'fail' : 'ok' },
          ],
          artifactTitle: 'cg_validation_backmap.log',
          artifactContent: `CG Method : ${c.cgMethod}\nMembrane thickness : ${unstable ? 'FAILED' : warnM2 ? '4.21 nm (Ref 3.85 nm)' : '3.82 nm (Ref 3.85 nm)'}\nBackmapping (CG->AA): ${back ? 'COMPLETED (0 steric clashes after 500-step EM)' : 'Not requested'}`,
          visual: {
            kind: 'bar-compare',
            title: '全原子参照構造との一致度スコア（構造・分配・動的再現）',
            yLabel: '再現スコア (%)',
            bars: [
              { label: 'メソ構造・膜厚', value: unstable ? 0 : warnM2 ? 72 : 96, color: '#0284c7' },
              { label: '分配自由エネルギー', value: unstable ? 0 : warnM2 ? 78 : 94, color: '#059669' },
              { label: '動的タイムスケール', value: unstable ? 0 : String(c.timeScaleCorr) === 'on' ? 88 : 35, color: '#7c3aed' },
            ],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(68, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? '時間刻み過大により CG-MD が数値発散しました'
        : '粗視化マッピング→マイクロ秒動力学→時間補正→逆マッピングを完遂しました！',
      analysis: `設定：${c.cgMethod} / Δt=${c.dtFs} fs / 時間補正=${c.timeScaleCorr} / 逆マッピング=${c.backmap}。Noid (2013) の課題を踏まえ、構造・熱力学・時間スケールのトレードオフを意識した運用が鍵です。`,
      referenceNote: '根拠文献：Groot & Warren (1997), Izvekov & Voth (2005), Marrink et al. (2007), Noid (2013), Souza et al. (2021)',
    };
  },
};
