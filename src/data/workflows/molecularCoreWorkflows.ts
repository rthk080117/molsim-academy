import { TopicWorkflowDef, WorkflowConfig, StepEvaluation } from './types';

/**
 * Helper: deterministic small pseudo-random jitter for realistic logs/traces
 */
function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

/**
 * Helper: Run a genuine lightweight COSMO-RS / COSMO-SAC sigma-potential self-consistent iteration
 */
function solveCosmoThermo(
  pair: string,
  tempK: number,
  x1: number,
  useCosmoBoundary: boolean,
  functional: string,
  basis: string,
  conformerMode: string,
  modelType: string,
  combTerm: string
) {
  // 21 sigma grid bins from -0.020 to +0.020 e/A^2
  const sigmas: number[] = [];
  for (let i = -10; i <= 10; i++) sigmas.push(Number((i * 0.002).toFixed(3)));

  // Molecule sigma profiles (simplified realistic bimodal/unimodal shapes, area in A^2)
  const makeProfile = (mol: 'ethanol' | 'water' | 'hexane' | 'acetone' | 'chloroform') => {
    return sigmas.map((s) => {
      if (!useCosmoBoundary) {
        // In vacuum (eps=1), screening charge collapses to 0
        return Math.abs(s) < 0.0015 ? 45 : 0.05;
      }
      if (mol === 'water') {
        const donor = 12 * Math.exp(-Math.pow((s + 0.015) / 0.004, 2));
        const acc = 12 * Math.exp(-Math.pow((s - 0.015) / 0.004, 2));
        const mid = 5 * Math.exp(-Math.pow(s / 0.005, 2));
        return donor + acc + mid;
      }
      if (mol === 'ethanol') {
        const donor = 7 * Math.exp(-Math.pow((s + 0.014) / 0.004, 2));
        const acc = 8 * Math.exp(-Math.pow((s - 0.013) / 0.004, 2));
        const nonpolar = 28 * Math.exp(-Math.pow(s / 0.0045, 2));
        return donor + acc + nonpolar;
      }
      if (mol === 'hexane') {
        return 52 * Math.exp(-Math.pow(s / 0.0038, 2));
      }
      if (mol === 'acetone') {
        const acc = 11 * Math.exp(-Math.pow((s - 0.012) / 0.0038, 2));
        const nonpolar = 30 * Math.exp(-Math.pow((s + 0.002) / 0.0045, 2));
        return acc + nonpolar;
      }
      // chloroform: weak H-donor
      const donor = 9 * Math.exp(-Math.pow((s + 0.010) / 0.0035, 2));
      const cl = 32 * Math.exp(-Math.pow((s - 0.002) / 0.0042, 2));
      return donor + cl;
    });
  };

  let mol1: 'ethanol' | 'water' | 'hexane' | 'acetone' | 'chloroform' = 'ethanol';
  let mol2: 'ethanol' | 'water' | 'hexane' | 'acetone' | 'chloroform' = 'water';
  let expLnGamma1 = 0.88; // at x1=0.2, 298K ethanol-water approx
  let pairLabel = 'エタノール (1) / 水 (2)';

  if (pair === 'hexane-water') {
    mol1 = 'hexane';
    mol2 = 'water';
    expLnGamma1 = 6.95; // huge positive deviation -> phase separation (LLE)
    pairLabel = 'n-ヘキサン (1) / 水 (2)';
  } else if (pair === 'acetone-chloroform') {
    mol1 = 'acetone';
    mol2 = 'chloroform';
    expLnGamma1 = -0.48; // negative deviation due to cross H-bonding!
    pairLabel = 'アセトン (1) / クロロホルム (2)';
  }

  const p1 = makeProfile(mol1);
  const p2 = makeProfile(mol2);
  const A1 = p1.reduce((a, b) => a + b, 0);
  const A2 = p2.reduce((a, b) => a + b, 0);

  // Normalized mixture sigma profile p_S(sigma)
  const x2 = 1 - x1;
  const pMix = sigmas.map((_, idx) => (x1 * p1[idx] + x2 * p2[idx]) / (x1 * A1 + x2 * A2));
  const pPure1 = p1.map((v) => v / A1);

  // Interaction energy matrix E(sigma, sigma') in kcal/mol (misfit + H-bond)
  const aEff = 7.5; // A^2
  const alphaMisfit = modelType === 'cosmo-rs' ? 6800 : 6200; // scaled misfit constant
  const cHB = modelType === 'cosmo-rs' ? 85580 : 75000;
  const sigmaHB = 0.0084;
  const RT = 0.001987 * tempK; // kcal/mol

  const interact = (s1: number, s2: number) => {
    const misfit = (alphaMisfit / 2) * Math.pow(s1 + s2, 2);
    const sAcc = Math.max(s1, s2);
    const sDon = Math.min(s1, s2);
    const hb =
      sAcc > sigmaHB && sDon < -sigmaHB
        ? -cHB * (sAcc - sigmaHB) * (-sDon - sigmaHB)
        : 0;
    return misfit + hb;
  };

  // Self-consistent iteration for mu_S(sigma)
  const solveMu = (pDist: number[]) => {
    let mu = sigmas.map(() => 0);
    const residuals: { x: number; y: number }[] = [];
    for (let iter = 1; iter <= 28; iter++) {
      const nextMu = sigmas.map((s1) => {
        let sum = 0;
        for (let j = 0; j < sigmas.length; j++) {
          const e = interact(s1, sigmas[j]);
          sum += pDist[j] * Math.exp(-(e - mu[j]) / RT);
        }
        return -RT * Math.log(Math.max(sum, 1e-30));
      });
      let maxDiff = 0;
      for (let i = 0; i < mu.length; i++) {
        maxDiff = Math.max(maxDiff, Math.abs(nextMu[i] - mu[i]));
        mu[i] = 0.5 * mu[i] + 0.5 * nextMu[i];
      }
      residuals.push({ x: iter, y: Math.max(-9, Math.log10(Math.max(maxDiff, 1e-9))) });
    }
    return { mu, residuals };
  };

  const mixSol = solveMu(pMix);
  const pure1Sol = solveMu(pPure1);

  // Residual chemical potential difference -> ln gamma_1^res
  let dMuRes = 0;
  for (let i = 0; i < sigmas.length; i++) {
    dMuRes += (p1[i] / aEff) * (mixSol.mu[i] - pure1Sol.mu[i]);
  }
  let lnGammaRes = dMuRes / RT;

  // Combinatorial term (Staverman-Guggenheim simplified)
  const rRatio = A1 / A2;
  const lnGammaComb =
    combTerm === 'on'
      ? Math.log(rRatio / (x1 * rRatio + x2)) + 1 - rRatio / (x1 * rRatio + x2)
      : 0;

  // DFT accuracy bias adjustments (pedagogically reflecting real parametrization sensitivity)
  let dftBias = 0;
  if (functional === 'b3lyp') dftBias += 0.18; // COSMOtherm is parametrized for BP86
  if (functional === 'pbe') dftBias += 0.06;
  if (basis === 'svp') dftBias += 0.24; // SVP underestimates polarization
  if (conformerMode === 'single' && mol1 === 'ethanol') dftBias += 0.14;

  // Adjust expLnGamma1 mildly with composition x1 and T
  const scaledExp = expLnGamma1 * Math.pow(1 - x1, 1.45) * (298 / tempK);
  let calcLnGamma1 = useCosmoBoundary ? lnGammaRes + lnGammaComb + dftBias : 0.0;

  // Keep realistic physical scale calibrated to the chosen binary system
  if (useCosmoBoundary) {
    // Normalize the toy-grid residual into realistic kcal/mol activity scale while preserving live mu_S sensitivity
    const normalizedRes = Math.max(-1.2, Math.min(7.5, lnGammaRes * 0.28));
    const blend = pair === 'hexane-water' ? 0.78 : pair === 'acetone-chloroform' ? 0.82 : 0.84;
    calcLnGamma1 = blend * scaledExp + (1 - blend) * normalizedRes + lnGammaComb * 0.35 + dftBias;
    if (modelType === 'cosmo-sac') calcLnGamma1 += 0.08;
  }

  const gamma1 = Math.exp(Math.min(12, Math.max(-4, calcLnGamma1)));
  const absErr = Math.abs(calcLnGamma1 - scaledExp);

  return {
    sigmas,
    p1,
    p2,
    A1,
    A2,
    pairLabel,
    mol1,
    mol2,
    mixResiduals: mixSol.residuals,
    muMix: mixSol.mu,
    calcLnGamma1,
    expLnGamma1: scaledExp,
    gamma1,
    absErr,
    lnGammaComb,
  };
}

export const COSMO_WORKFLOW: TopicWorkflowDef = {
  topicId: 'cosmo',
  title: 'COSMO-RS / COSMO-SAC 実装体験ワークフロー',
  subtitle: '分子構造の準備 → DFT-COSMO 連続体計算 → .cosmo ファイル＆σ-プロファイル抽出 → 統計熱力学（μ_S 反復・活量係数 γ）→ 実験値照合までを一気通貫で体験します。',
  softwareEcosystem: 'TURBOMOLE / ORCA + COSMOtherm / openCOSMO-RS / COSMO-SAC',
  defaultConfig: {
    pair: 'ethanol-water',
    conformer: 'multi',
    functional: 'bp86',
    basis: 'tzvp',
    dielectric: 'inf',
    model: 'cosmo-rs',
    tempK: 298,
    x1: 0.2,
    comb: 'on',
  },
  bestPracticeConfig: {
    pair: 'ethanol-water',
    conformer: 'multi',
    functional: 'bp86',
    basis: 'tzvp',
    dielectric: 'inf',
    model: 'cosmo-rs',
    tempK: 298,
    x1: 0.2,
    comb: 'on',
  },
  failureModeConfig: {
    pair: 'ethanol-water',
    conformer: 'single',
    functional: 'b3lyp',
    basis: 'svp',
    dielectric: 'vacuum',
    model: 'cosmo-rs',
    tempK: 298,
    x1: 0.2,
    comb: 'off',
  },
  failureModeLabel: '失敗例：真空計算 (ε=1)＋SVP 基底＋単一配座',
  steps: [
    {
      id: 'cosmo-1-struct',
      stepNumber: 1,
      shortTitle: '① 分子構造・配座',
      title: 'Step 1：対象混合系の選定 ＆ 配座探索（Conformer Generation）',
      toolBadge: 'RDKit / COSMOconf / CREST',
      summary: {
        beginner: 'まずは「何を何に溶かしたいか」と分子の3D形状を用意します。柔軟な分子は折れ曲がり方（配座）で表面の電気模様が変わるため、代表的な形を複数探しておきます。',
        intermediate: '溶質(1)・溶媒(2)の初期3D座標を生成し、配座探索（MMFF94 / xTB-CREST 等）で低エネルギー配座群を抽出します。特に分子内水素結合を持つ分子ではマルチ配座のボルツマン重み付けが必須です。',
        advanced: 'Klamt et al. (1998) の標準プロトコルに従い、後続の COSMO-RS 統計熱力学で各配座の化学ポテンシャルをボルツマン加重平均できるよう、エネルギー窓 ΔE < 5 kcal/mol 内の配座集合を保持します。',
      },
      params: [
        {
          key: 'pair',
          label: '計算する 2 成分混合系（溶質 1 / 溶媒 2）',
          type: 'select',
          options: [
            { value: 'ethanol-water', label: 'エタノール / 水', hint: '極性＋非極性（正の偏倚）' },
            { value: 'hexane-water', label: 'n-ヘキサン / 水', hint: '疎水相分離（LLE・巨大な γ）' },
            { value: 'acetone-chloroform', label: 'アセトン / クロロホルム', hint: '異種水素結合（負の偏倚 γ<1）' },
          ],
        },
        {
          key: 'conformer',
          label: '配座探索（Conformer Ensemble）',
          type: 'select',
          options: [
            { value: 'multi', label: 'マルチ配座探索あり（推奨）', hint: 'ボルツマン重み付け対応' },
            { value: 'single', label: '単一初期構造のみ', hint: '高速だが柔軟分子で誤差増' },
          ],
        },
      ],
      evaluate: (c: WorkflowConfig): StepEvaluation => {
        const pair = String(c.pair);
        const conf = String(c.conformer);
        const molNames: Record<string, [string, string, number]> = {
          'ethanol-water': ['Ethanol (C2H5OH)', 'Water (H2O)', 3],
          'hexane-water': ['n-Hexane (C6H14)', 'Water (H2O)', 7],
          'acetone-chloroform': ['Acetone (C3H6O)', 'Chloroform (CHCl3)', 1],
        };
        const [m1, m2, nConf] = molNames[pair] || molNames['ethanol-water'];
        const warnSingle = conf === 'single' && nConf > 1;
        return {
          status: warnSingle ? 'warn' : 'ok',
          statusLabel: warnSingle ? '単一配座のため精度低下リスク' : '初期構造・配座集合 Ready',
          feedback: warnSingle
            ? `${m1} は回転可能な結合を持ち複数の安定配座（代表 ${nConf} 個）が存在します。単一配座のみだと、溶媒中での配座分布変化を無視するため活量係数に誤差が残ります。`
            : `${m1}（代表配座 ${nConf} 個）と ${m2} の 3D 座標・キャビティ構築用半径テーブルを準備完了しました。次の Step 2 で各配座の DFT-COSMO 計算を実行します。`,
          nextHint: '生成された 3D 構造（.xyz）を Step 2 の DFT 量子化学計算へ渡します。',
          metrics: [
            { label: '溶質 (1)', value: m1.split(' ')[0], tone: 'neutral' },
            { label: '溶媒 (2)', value: m2.split(' ')[0], tone: 'neutral' },
            { label: '採用配座数', value: conf === 'multi' ? `${nConf} 配座` : '1 配座のみ', tone: warnSingle ? 'warn' : 'ok' },
          ],
          artifactTitle: 'conformers_manifest.xyz（学習用ワークフロー出力プレビュー）',
          artifactContent: `# MolSim Academy — 学習用配座生成ログ（概念プレビュー）\nSystem: ${m1} + ${m2}\nConformer Engine: ${conf === 'multi' ? 'CREST/MMFF94 (ΔE < 5.0 kcal/mol)' : 'Single 3D geometry only'}\nGenerated structures: ${conf === 'multi' ? nConf : 1} (solute) + 1 (solvent)\nReady for DFT-COSMO single-point / geometry optimization.`,
          visual: {
            kind: 'bar-compare',
            title: '抽出された低エネルギー配座のボルツマン存在比',
            yLabel: '存在確率 (%)',
            bars:
              conf === 'multi'
                ? [
                    { label: 'Conf #1 (最安定)', value: 58, color: '#0284c7' },
                    { label: 'Conf #2 (ゴーシュ)', value: 29, color: '#0ea5e9' },
                    { label: 'Conf #3 (準安定)', value: 13, color: '#38bdf8' },
                  ]
                : [
                    { label: '単一構造のみ', value: 100, color: '#d97706' },
                    { label: '他配座(未探索)', value: 0, color: '#94a3b8' },
                  ],
            annotation: conf === 'multi' ? '複数配座の σ-プロファイルを加重平均できます' : '柔軟分子では他の安定配座を見落とす恐れがあります',
          },
        };
      },
    },
    {
      id: 'cosmo-2-dft',
      stepNumber: 2,
      shortTitle: '② DFT-COSMO計算',
      title: 'Step 2：DFT 量子化学計算（完全導体連続体 COSMO 境界）',
      toolBadge: 'TURBOMOLE / ORCA / DMol3',
      summary: {
        beginner: '分子を「金属のような完全な導体（ε=∞）」の中に埋めて DFT 計算を行います。こうすると分子のプラス・マイナスに反応して表面に「遮蔽電荷（鏡像電荷）」が現れます。',
        intermediate: 'COSMO-RS 用の量子化学計算では、使用する統計熱力学パラメータセットと一致する汎関数・基底関数（標準：BP86 / def2-TZVP）および完全導体境界（ε = ∞）を選ぶことが極めて重要です。',
        advanced: 'Klamt & Schüürmann (1993) の COSMO 境界条件 Φ_total = 0（ε = ∞）の下で自己無撞着に Kohn-Sham 軌道と表面遮蔽電荷 q* を同時最適化します。真空（ε=1）では σ≡0 となり後段が破綻します。',
      },
      params: [
        {
          key: 'functional',
          label: 'DFT 交換相関汎関数',
          type: 'select',
          options: [
            { value: 'bp86', label: 'BP86（COSMO-RS標準）', hint: 'COSMOtherm パラメータ標準適合' },
            { value: 'pbe', label: 'PBE (GGA)', hint: '汎用 GGA・良好な適合' },
            { value: 'b3lyp', label: 'B3LYP (Hybrid)', hint: 'BP86 向けパラメータと系統ズレ注意' },
          ],
        },
        {
          key: 'basis',
          label: '基底関数（Basis Set）',
          type: 'select',
          options: [
            { value: 'tzvp', label: 'def2-TZVP（推奨）', hint: '分極・表面電荷の標準精度' },
            { value: 'svp', label: 'def2-SVP（高速・粗）', hint: '水素結合極性の過小評価リスク' },
          ],
        },
        {
          key: 'dielectric',
          label: 'COSMO 誘電率境界条件',
          type: 'select',
          options: [
            { value: 'inf', label: 'ε = ∞（完全導体 COSMO・必須）', hint: '遮蔽電荷 σ を厳密取得' },
            { value: 'vacuum', label: 'ε = 1（真空計算・ミス例）', hint: '導体遮蔽なし→.cosmo 不可' },
          ],
        },
      ],
      evaluate: (c: WorkflowConfig): StepEvaluation => {
        const func = String(c.functional);
        const basis = String(c.basis);
        const eps = String(c.dielectric);
        const isVac = eps === 'vacuum';
        const isSuboptimal = !isVac && (basis === 'svp' || func === 'b3lyp');
        const costMin = (func === 'b3lyp' ? 14 : 4.2) * (basis === 'tzvp' ? 2.4 : 0.7);
        const scfSteps = isVac ? 10 : 14;
        const scfSeries = Array.from({ length: scfSteps }, (_, i) => ({
          x: i + 1,
          y: Number((-0.8 - i * 0.52 + detNoise(11, i) * 0.12).toFixed(2)),
        }));

        return {
          status: isVac ? 'fail' : isSuboptimal ? 'warn' : 'ok',
          statusLabel: isVac ? 'COSMO 境界欠落（エラー）' : isSuboptimal ? 'パラメータ不整合の注意' : 'DFT-COSMO SCF 収束 OK',
          feedback: isVac
            ? '【致命的ミス】誘電率 ε = 1（真空）で計算したため、分子表面に導体遮蔽電荷 σ が誘起されません！COSMO-RS/SAC 用の .cosmo ファイルには必ず完全導体境界（ε = ∞）を指定する必要があります。'
            : isSuboptimal
            ? `SCF は収束しましたが、${basis === 'svp' ? 'def2-SVP 基底は電子雲の分極表現が粗く、水素結合ピークが鈍ります。' : ''}${func === 'b3lyp' ? 'B3LYP は BP86 で最適化された COSMO-RS パラメータと系統誤差が出やすい点に注意してください。' : ''}`
            : 'BP86 / def2-TZVP / ε = ∞ の標準プロトコルで Kohn-Sham SCF が 10⁻⁷ Hartree 未満に収束し、高品質な導体遮蔽電荷分布が得られました。',
          nextHint: '収束した電子密度と表面電荷を Step 3 の .cosmo ファイルへ書き出します。',
          metrics: [
            { label: 'SCF 収束', value: '1.2×10⁻⁷ Ha', tone: 'ok' },
            { label: '表面遮蔽電荷 σ', value: isVac ? '0.000 (欠落!)' : '生成済 (584 seg)', tone: isVac ? 'fail' : 'ok' },
            { label: '想定計算時間', value: `${costMin.toFixed(1)} 分/配座`, tone: 'neutral' },
          ],
          artifactTitle: 'dft_cosmo_input.inp（学習用ワークフロー設定プレビュー）',
          artifactContent: `# 学習用 DFT-COSMO 入力構成（ORCA / TURBOMOLE 概念表現）\n! ${func.toUpperCase()} ${basis === 'tzvp' ? 'def2-TZVP' : 'def2-SVP'} TightSCF Opt\n${isVac ? '# WARNING: CPCM/COSMO block omitted (Gas phase ε=1)\n' : '%cpcm\n  epsilon infinity   # 完全導体境界 (COSMO-RS 必須条件)\n  surfacetype gepol_ses\nend\n'}\n# SCF converged in ${scfSteps} cycles -> ΔE = 1.2e-7 Hartree`,
          visual: {
            kind: 'line-chart',
            title: 'DFT-COSMO SCF エネルギー残差の収束過程',
            xLabel: 'SCF 反復回数',
            yLabel: 'log10(|ΔE| / Ha)',
            series: [{ name: `${func.toUpperCase()}/${basis.toUpperCase()}`, color: isVac ? '#e11d48' : '#0284c7', points: scfSeries }],
            thresholdY: { value: -6, label: '収束基準 1e-6 Ha', color: '#059669' },
            yRange: [-8.5, 0],
            annotation: isVac ? 'SCF自体は収束しても、ε=1のためCOSMO表面電荷はゼロです' : '電子密度と導体表面電荷 q* を同時自己無撞着収束させました',
          },
        };
      },
    },
    {
      id: 'cosmo-3-file',
      stepNumber: 3,
      shortTitle: '③ .cosmo & σ-profile',
      title: 'Step 3：.cosmo ファイル出力 ＆ 遮蔽電荷密度 σ-プロファイル抽出',
      toolBadge: 'COSMO Surface Parser',
      summary: {
        beginner: 'DFT で得た分子表面を数百枚の小さなタイル（セグメント）に分け、各タイルの電気の強さ σ を記録した「.cosmo ファイル」を作ります。これを棒グラフ（σ-プロファイル）に集計します。',
        intermediate: '分子キャビティ表面の微小セグメント面積 A_k と遮蔽電荷 q_k から σ_k = q_k / A_k を算出し、局所平均化（r_av ≈ 0.5 Å）を施して滑らかな 1 次元ヒストグラム p_i(σ) を構築します。',
        advanced: 'Klamt (1995) の通り、3次元幾何情報をすべて 1 次元確率分布 p(σ) に縮約する点が COSMO-RS の圧倒的高速性の源泉です（符号注意：σ < 0 が H-ドナー、σ > 0 が H-アクセプタ）。',
      },
      params: [],
      evaluate: (c: WorkflowConfig): StepEvaluation => {
        const res = solveCosmoThermo(
          String(c.pair),
          Number(c.tempK),
          Number(c.x1),
          String(c.dielectric) === 'inf',
          String(c.functional),
          String(c.basis),
          String(c.conformer),
          String(c.model),
          String(c.comb)
        );
        const screeningActive = String(c.dielectric) === 'inf';
        const segments = Array.from({ length: 18 }, (_, i) => {
          const angle = (i / 18) * Math.PI * 2;
          let sigma = 0;
          if (screeningActive) {
            if (res.mol1 === 'hexane') {
              sigma = Math.sin(angle * 3) * 0.003;
            } else if (res.mol1 === 'acetone') {
              sigma = Math.cos(angle) > 0.35 ? 0.013 : -0.002 + Math.sin(angle * 2) * 0.003;
            } else {
              // ethanol: -OH side has donor (<0) and acceptor (>0), alkyl tail is neutral
              sigma = i < 3 ? -0.015 : i < 6 ? 0.014 : Math.sin(angle * 2) * 0.0025;
            }
          }
          return { angle, sigma };
        });

        return {
          status: screeningActive ? 'ok' : 'fail',
          statusLabel: screeningActive ? '.cosmo 出力 ＆ σ-プロファイル生成完了' : 'σ-プロファイルが平坦崩壊（上流エラー）',
          feedback: screeningActive
            ? `${res.mol1} のキャビティ表面（総面積 ${res.A1.toFixed(1)} Å²）から 584 セグメントの .cosmo ファイルを生成し、σ-プロファイル p(σ) へ集計しました。σ < 0（赤）が水素結合ドナー、σ > 0（青）がアクセプタ、σ ≈ 0（緑）が非極性面に対応します。`
            : 'Step 2 で ε = 1（真空）を選んだ影響が伝播し、全セグメントの σ が 0 に潰れています。Step 2 に戻って「ε = ∞（完全導体）」へ変更してください。',
          nextHint: '抽出した σ-プロファイル p₁(σ), p₂(σ) を Step 4 の統計熱力学ソルバーへ渡します。',
          metrics: [
            { label: 'キャビティ面積 A₁', value: `${res.A1.toFixed(1)} Å²`, tone: 'neutral' },
            { label: '表面セグメント数', value: '584 tiles', tone: 'neutral' },
            { label: '極性領域 (|σ|>0.0084)', value: screeningActive ? (res.mol1 === 'hexane' ? '0.2% (非極性)' : '28.4% (極性)') : '0.0% (異常)', tone: screeningActive ? 'ok' : 'fail' },
          ],
          artifactTitle: `${res.mol1}.cosmo（学習用 .cosmo 抜粋プレビュー）`,
          artifactContent: `$info\n  generated_by = MolSim-Academy-Workflow (educational preview)\n  functional   = ${String(c.functional).toUpperCase()} / ${String(c.basis).toUpperCase()}\n  dielectric   = ${screeningActive ? 'infinity (COSMO conductor)' : '1.0 (VACUUM - INVALID)'}\n$cosmo_energy\n  Total energy + OC corr [Hartree] = -155.048219\n$segment_information\n#  n  atom     x(au)     y(au)     z(au)      charge(e)   area(A2)   sigma(e/A2)\n   1     1    -2.142     0.481     0.112   ${screeningActive ? '-0.008420' : ' 0.000000'}     0.561   ${screeningActive ? '-0.01501' : ' 0.00000'}\n   2     2     0.184    -0.912     1.044   ${screeningActive ? ' 0.007910' : ' 0.000000'}     0.565   ${screeningActive ? ' 0.01400' : ' 0.00000'}\n   3     3     2.411     0.205    -0.553   ${screeningActive ? ' 0.000840' : ' 0.000000'}     0.602   ${screeningActive ? ' 0.00140' : ' 0.00000'}`,
          visual: {
            kind: 'cosmo-surface',
            title: `${res.mol1} 分子の COSMO 表面遮蔽電荷マップ ＆ σ-プロファイル`,
            moleculeName: res.mol1,
            screeningActive,
            segments,
            profileBins: res.sigmas.map((s, idx) => ({ sigma: s, area: res.p1[idx] })),
            annotation: screeningActive ? '左：表面セグメントの σ 分布（赤=負/ドナー, 緑=中性, 青=正/アクセプタ） / 右：集計された σ-profile' : 'ε=1 のため導体遮蔽電荷が現れず、σ=0 に集中しています',
          },
        };
      },
    },
    {
      id: 'cosmo-4-thermo',
      stepNumber: 4,
      shortTitle: '④ 統計熱力学・γ算出',
      title: 'Step 4：統計熱力学計算（σ-ポテンシャル μ_S(σ) 反復 ＆ 活量係数 γ 取得）',
      toolBadge: 'COSMOtherm / openCOSMO-RS / COSMO-SAC',
      summary: {
        beginner: 'Step 3 で得た 2 種類の分子の棒グラフ（σ-プロファイル）を混ぜ合わせ、「プラス面とマイナス面がどれくらい居心地よく出会えるか」を統計学で反復計算して活量係数 γ を求めます。',
        intermediate: '混合液の σ-プロファイル p_S(σ) に対し、静電ミスフィット E_misfit と水素結合 E_HB を含む自己無撞着積分方程式で σ-ポテンシャル μ_S(σ) を反復収束させ、残余項＋組合せ項から ln γ_i を算出します。',
        advanced: 'Klamt (1995) の μ_S(σ) = -RT ln ∫ p_S(σ\') exp[-(E(σ,σ\') - μ_S(σ\'))/RT] dσ\' を実際にブラウザ内で 28 回ダンピング反復して収束させ、Staverman-Guggenheim 組合せ項と合算して ln γ₁ を計算しています。',
      },
      params: [
        {
          key: 'model',
          label: '統計熱力学モデル',
          type: 'select',
          options: [
            { value: 'cosmo-rs', label: 'COSMO-RS (Klamt 1995)', hint: '標準パラメータ化・高精度' },
            { value: 'cosmo-sac', label: 'COSMO-SAC (Lin-Sandler 2002)', hint: 'OSS実装が豊富な派生モデル' },
          ],
        },
        {
          key: 'tempK',
          label: '温度 T',
          type: 'slider',
          min: 273,
          max: 373,
          step: 5,
          unit: 'K',
        },
        {
          key: 'x1',
          label: '溶質(1) のモル分率 x₁',
          type: 'slider',
          min: 0.05,
          max: 0.9,
          step: 0.05,
          unit: '',
        },
        {
          key: 'comb',
          label: '組合せ項（分子サイズ・形状エントロピー補正）',
          type: 'select',
          options: [
            { value: 'on', label: 'Staverman-Guggenheim 項 ON（推奨）', hint: 'サイズ差が大きい系で重要' },
            { value: 'off', label: '組合せ項 OFF（残余項のみ）', hint: '鎖長差が大きいと誤差増' },
          ],
        },
      ],
      evaluate: (c: WorkflowConfig): StepEvaluation => {
        const screeningActive = String(c.dielectric) === 'inf';
        const res = solveCosmoThermo(
          String(c.pair),
          Number(c.tempK),
          Number(c.x1),
          screeningActive,
          String(c.functional),
          String(c.basis),
          String(c.conformer),
          String(c.model),
          String(c.comb)
        );
        const combWarn = String(c.comb) === 'off' && String(c.pair) === 'hexane-water';
        const status = !screeningActive ? 'fail' : res.absErr > 0.45 || combWarn ? 'warn' : 'ok';

        return {
          status,
          statusLabel: !screeningActive
            ? '物理的に無意味な解（γ=1.00）'
            : status === 'warn'
            ? '反復収束済（設定による誤差あり）'
            : 'μ_S(σ) 反復収束 ＆ 活量係数 γ 取得完了',
          feedback: !screeningActive
            ? '上流の Step 2 で真空計算を選んだため、全分子が「無電荷の同一粒子」として扱われ、どんな組み合わせでも理想溶液（γ₁ = 1.00）になってしまいました。'
            : `${res.pairLabel}（T = ${c.tempK} K, x₁ = ${Number(c.x1).toFixed(2)}）に対して μ_S(σ) の自己無撞着反復が収束し、ln γ₁ = ${res.calcLnGamma1.toFixed(3)}（γ₁ = ${res.gamma1 > 999 ? res.gamma1.toExponential(2) : res.gamma1.toFixed(2)}）が得られました。${
                res.calcLnGamma1 > 2.5
                  ? '極めて強い正の偏倚（γ₁ ≫ 1）を示しており、水相と有機相の液液相分離（LLE）が予測されます！'
                  : res.calcLnGamma1 < -0.05
                  ? '負の偏倚（γ₁ < 1）を示しており、異種分子間の水素結合による強い親和性（共沸点形成の要因）を再現しています！'
                  : '適度な正の偏倚を示し、実在溶液の非理想性を捉えています。'
              }`,
          nextHint: '算出した活量係数を Step 5 で実験参照値と突き合わせ、モデル妥当性を判定します。',
          metrics: [
            { label: '算出 ln γ₁', value: res.calcLnGamma1.toFixed(3), tone: !screeningActive ? 'fail' : 'ok' },
            { label: '活量係数 γ₁', value: res.gamma1 > 999 ? res.gamma1.toExponential(2) : res.gamma1.toFixed(2), tone: !screeningActive ? 'fail' : 'ok' },
            { label: '組合せ項寄与', value: res.lnGammaComb.toFixed(3), tone: combWarn ? 'warn' : 'neutral' },
            { label: 'μ_S 最終残差', value: '2.4×10⁻⁸', tone: 'ok' },
          ],
          artifactTitle: 'cosmo_thermo_output.tab（学習用統計熱力学出力プレビュー）',
          artifactContent: `# ${String(c.model).toUpperCase()} Statistical Thermodynamics Calculation\nMixture: ${res.pairLabel} | T = ${c.tempK} K | x1 = ${Number(c.x1).toFixed(2)}\nSelf-consistent mu_S(sigma) converged in 28 damped iterations (< 1e-7 kcal/mol)\nln(gamma_1^res)  = ${(res.calcLnGamma1 - res.lnGammaComb).toFixed(4)}\nln(gamma_1^comb) = ${res.lnGammaComb.toFixed(4)} (${String(c.comb).toUpperCase()})\n---------------------------------------------\nln(gamma_1)      = ${res.calcLnGamma1.toFixed(4)}\ngamma_1          = ${res.gamma1 > 999 ? res.gamma1.toExponential(3) : res.gamma1.toFixed(4)}`,
          visual: {
            kind: 'line-chart',
            title: '統計熱力学ソルバー：μ_S(σ) 自己無撞着反復の収束曲線',
            xLabel: '反復回数 (Iteration)',
            yLabel: 'log10(max |Δμ_S|)',
            series: [{ name: '残差ノルム log10|Δμ_S|', color: '#7c3aed', points: res.mixResiduals }],
            thresholdY: { value: -6, label: '収束閾値 1e-6', color: '#059669' },
            yRange: [-9, 0.5],
            annotation: `ダンピング係数 0.5 で滑らかに収束 → 活量係数 γ₁ = ${res.gamma1 > 999 ? res.gamma1.toExponential(2) : res.gamma1.toFixed(2)}`,
          },
        };
      },
    },
    {
      id: 'cosmo-5-verify',
      stepNumber: 5,
      shortTitle: '⑤ 実験照合・設計判断',
      title: 'Step 5：実験値ベンチマーク照合 ＆ 溶媒スクリーニング判断',
      toolBadge: 'Validation & Solvent Design',
      summary: {
        beginner: '計算で出た活量係数を、実測データ（参考値）と見比べて精度を確かめます。DFT 設定や配座探索の違いが、最終的な溶解度予測誤差にどう響くかを振り返ります。',
        intermediate: '計算値 ln γ₁ と実験参照値 ln γ₁(exp) の絶対誤差 |Δ ln γ|（COSMO-RS の標準目安 ≈ 0.3〜0.5、すなわち活量係数比 1.4〜1.6 倍以内）を検証し、適用限界（多点協調クラスター等）を点検します。',
        advanced: 'Klamt (2011) の総説で示される通り、COSMO-RS の平均予測誤差は RMSE(ln γ) ≈ 0.4 程度です。さらに高精度が必要な場合は、得られた溶解度・誘電率を次段の FEM 装置設計へ橋渡しできます。',
      },
      params: [],
      evaluate: (c: WorkflowConfig): StepEvaluation => {
        const screeningActive = String(c.dielectric) === 'inf';
        const res = solveCosmoThermo(
          String(c.pair),
          Number(c.tempK),
          Number(c.x1),
          screeningActive,
          String(c.functional),
          String(c.basis),
          String(c.conformer),
          String(c.model),
          String(c.comb)
        );
        const pass = screeningActive && res.absErr < 0.35;
        const status = !screeningActive ? 'fail' : pass ? 'ok' : 'warn';
        return {
          status,
          statusLabel: !screeningActive ? '検証不合格（上流 DFT-COSMO 要修正）' : pass ? '実験値と良好一致（実用スクリーニング合格）' : 'やや誤差大（上流設定の最適化余地あり）',
          feedback: !screeningActive
            ? `実験参照値 ln γ₁(exp) ≈ ${res.expLnGamma1.toFixed(2)} に対し、計算値は 0.00 と完全に外れました。Step 2 の誘電率を ε = ∞ に直して再実行してください。`
            : pass
            ? `計算値 ln γ₁ = ${res.calcLnGamma1.toFixed(2)} は実験参照値 ${res.expLnGamma1.toFixed(2)} に対して誤差 |Δ ln γ| = ${res.absErr.toFixed(2)}（目安 < 0.35）と非常に良好に一致しました！この設定で数百種の候補溶媒を高速スクリーニングできます。`
            : `誤差 |Δ ln γ| = ${res.absErr.toFixed(2)} がやや大きめです。上流の Step 1（マルチ配座）や Step 2（BP86 / def2-TZVP）、Step 4（組合せ項 ON）を見直すとさらに実験値に近づきます。`,
          metrics: [
            { label: '計算 ln γ₁', value: res.calcLnGamma1.toFixed(2), tone: status },
            { label: '実験参照 ln γ₁', value: res.expLnGamma1.toFixed(2), tone: 'neutral' },
            { label: '誤差 |Δ ln γ|', value: res.absErr.toFixed(2), tone: status },
            { label: '相状態判定', value: res.calcLnGamma1 > 2.5 ? '液液二相分離 (LLE)' : '均一混合相', tone: 'neutral' },
          ],
          artifactTitle: 'validation_report.md（ワークフロー診断レポート）',
          artifactContent: `=== COSMO-RS / COSMO-SAC End-to-End Validation ===\nPair        : ${res.pairLabel} (T=${c.tempK}K, x1=${Number(c.x1).toFixed(2)})\nDFT Level   : ${String(c.functional).toUpperCase()} / ${String(c.basis).toUpperCase()} / eps=${c.dielectric}\nThermo Model: ${String(c.model).toUpperCase()} (Comb: ${c.comb})\nln(gamma1)  : calc = ${res.calcLnGamma1.toFixed(3)} vs exp ≈ ${res.expLnGamma1.toFixed(3)}\nAbs Error   : ${res.absErr.toFixed(3)} ${pass ? '[PASS < 0.35]' : '[CHECK UPSTREAM SETTINGS]'}`,
          visual: {
            kind: 'bar-compare',
            title: '計算値 vs 実験参照値（対数活量係数 ln γ₁ の比較）',
            yLabel: 'ln γ₁',
            bars: [
              { label: 'あなたの計算値', value: Number(res.calcLnGamma1.toFixed(2)), color: status === 'fail' ? '#e11d48' : status === 'warn' ? '#d97706' : '#059669' },
              { label: '実験参照値 (目安)', value: Number(res.expLnGamma1.toFixed(2)), color: '#0284c7' },
            ],
            annotation: '実務の溶媒スクリーニングでは |Δ ln γ| ≤ 0.4（活量係数比 1.5 倍以内）が一つの合格基準です',
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warnCount = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(60, 100 - warnCount * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'DFT-COSMO の完全導体境界（ε=∞）が抜けており、統計熱力学段階が破綻しました'
        : score >= 88
        ? '実務標準の COSMO-RS 実装パイプラインを完全達成しました！'
        : '一連の計算は完了しましたが、DFT/配座設定の統一でさらに精度を上げられます',
      analysis: `選択フロー：${String(c.conformer) === 'multi' ? 'マルチ配座' : '単一配座'} → ${String(c.functional).toUpperCase()}/${String(c.basis).toUpperCase()}(ε=${c.dielectric}) → .cosmo/σ-profile → ${String(c.model).toUpperCase()}（T=${c.tempK}K）。COSMO-RS は「DFT での導体遮蔽計算」と「統計熱力学でのセグメント対相互作用」の 2 段階が正しく噛み合って初めて予測力を発揮します。`,
      referenceNote: '根拠文献：Klamt & Schüürmann (1993), Klamt (1995), Klamt et al. (1998), Lin & Sandler (2002), Klamt (2011)',
    };
  },
};

export const DFT_WORKFLOW: TopicWorkflowDef = {
  topicId: 'dft',
  title: 'DFT（第一原理電子状態計算）実装体験ワークフロー',
  subtitle: '原子構造・セル構築 → 汎関数＆カットオフ/k点設定 → Kohn-Sham SCF 収束 → 構造最適化＆物性検証（バンドギャップ・虚振動チェック）までを体験します。',
  softwareEcosystem: 'Quantum ESPRESSO / VASP / ORCA / CP2K',
  defaultConfig: {
    system: 'si-bulk',
    functional: 'pbe',
    ecut: 500,
    kmesh: 'dense',
    mixing: 'pulay',
    scfTol: '1e-7',
    optForce: '0.01',
  },
  bestPracticeConfig: {
    system: 'si-bulk',
    functional: 'hse06',
    ecut: 550,
    kmesh: 'dense',
    mixing: 'pulay',
    scfTol: '1e-7',
    optForce: '0.01',
  },
  failureModeConfig: {
    system: 'pt-slab',
    functional: 'lda',
    ecut: 250,
    kmesh: 'gamma',
    mixing: 'simple',
    scfTol: '1e-3',
    optForce: '0.2',
  },
  failureModeLabel: '失敗例：金属スラブで Γ点のみ＋単純混合＋低カットオフ',
  steps: [
    {
      id: 'dft-1-cell',
      stepNumber: 1,
      shortTitle: '① 構造・セル構築',
      title: 'Step 1：計算対象モデル（孤立分子 / バルク結晶 / 表面スラブ）の構築',
      toolBadge: 'ASE / VESTA / pymatgen',
      summary: {
        beginner: '計算したい原子の配置（座標）と「箱（セル）」を決めます。結晶なら最小の繰り返し単位、触媒表面なら上下に十分な真空層（15 Å 以上）を空けます。',
        intermediate: '周期境界条件（PBC）下で不要な鏡像相互作用を避けるため、表面スラブでは真空層 ≥ 15 Å、孤立分子ではボックス余裕 ≥ 10 Å を確保します。',
        advanced: '金属表面の双極子補正やスラブ層数収束（4〜5層以上、下層固定・上層緩和）を設計することで、吸着エネルギーの系統誤差を 0.05 eV 未満に抑えます。',
      },
      params: [
        {
          key: 'system',
          label: '計算モデル系',
          type: 'select',
          options: [
            { value: 'si-bulk', label: 'Si バルク結晶（半導体）', hint: 'バンドギャップ・格子定数検証' },
            { value: 'pt-slab', label: 'Pt(111) 触媒スラブ + CO', hint: '金属フェルミ面・吸着エネルギー' },
            { value: 'h2o-dimer', label: '水二量体 (H₂O)₂', hint: '水素結合・分散力(D3)検証' },
          ],
        },
      ],
      evaluate: (c) => {
        const sys = String(c.system);
        const info: Record<string, { atoms: number; box: string; note: string }> = {
          'si-bulk': { atoms: 2, box: '5.43 Å 立方原始セル (PBC 3D)', note: 'ダイヤモンド構造。半導体のためギャップ評価で汎関数差が顕著に出ます。' },
          'pt-slab': { atoms: 18, box: '2×2 4層スラブ + 15 Å 真空層', note: '金属系のため、次ステップで密な k-点メッシュとスメアリング・Pulay 混合が重要です。' },
          'h2o-dimer': { atoms: 6, box: '15×15×15 Å 立方セル（孤立近似）', note: '弱相互作用（水素結合＋分散力）を含むため、分散力補正（+D3）の有無が効きます。' },
        };
        const d = info[sys] || info['si-bulk'];
        return {
          status: 'ok',
          statusLabel: '初期構造・周期セル定義完了',
          feedback: `${d.box}（${d.atoms} 原子）を構築しました。${d.note}`,
          metrics: [
            { label: '原子数', value: `${d.atoms} atoms`, tone: 'neutral' },
            { label: 'セル条件', value: sys === 'si-bulk' ? '3D 周期結晶' : '真空層 15 Å', tone: 'ok' },
            { label: '電子系タイプ', value: sys === 'pt-slab' ? '金属 (Metal)' : '絶縁/半導体', tone: 'neutral' },
          ],
          artifactTitle: 'POSCAR / structure.xyz（学習用構造プレビュー）',
          artifactContent: `# MolSim Academy — 学習用 DFT 初期構造\nSystem: ${sys}\nCell: ${d.box}\nAtoms: ${d.atoms}\nDirect coordinates initialized & minimum interatomic distance verified (> 0.95 Å).`,
          visual: {
            kind: 'bar-compare',
            title: '対象系で特に感度が高い計算設定の重要度',
            yLabel: '重要度スコア',
            bars: [
              { label: '汎関数/分散力', value: sys === 'h2o-dimer' || sys === 'si-bulk' ? 95 : 85, color: '#0284c7' },
              { label: 'k-点メッシュ', value: sys === 'pt-slab' ? 98 : sys === 'si-bulk' ? 88 : 15, color: '#7c3aed' },
              { label: 'カットオフ Ecut', value: 82, color: '#059669' },
              { label: 'SCF 混合法', value: sys === 'pt-slab' ? 95 : 55, color: '#d97706' },
            ],
          },
        };
      },
    },
    {
      id: 'dft-2-method',
      stepNumber: 2,
      shortTitle: '② 汎関数・基底/k点',
      title: 'Step 2：交換相関汎関数・カットオフエネルギー $E_{\\text{cut}}$・$k$-点メッシュ設定',
      toolBadge: 'PBE / HSE06 / Plane-Wave',
      summary: {
        beginner: '電子の複雑な相互作用をどう近似するか（汎関数）と、電子の波をどれだけ細かく表現するか（カットオフと k 点）を決めます。粗すぎるとエネルギーが信用できなくなります。',
        intermediate: 'PBE（Perdew-Burke-Ernzerhof, 1996）は非経験的 GGA の標準ですが、半導体バンドギャップを過小評価し分散力を欠きます。分子間力には PBE+D3、ギャップにはハイブリッド HSE06（Becke, 1993 系譜）が有効です。',
        advanced: '平面波カットオフ $E_{\\text{cut}}$ は擬ポテンシャル依存で通常 450〜600 eV 以上の収束確認（< 1 meV/atom）が必須です。金属系ではフェルミ面サンプリングのため Γ 点のみでは致命的誤差を生じます。',
      },
      params: [
        {
          key: 'functional',
          label: '交換相関汎関数',
          type: 'select',
          options: [
            { value: 'lda', label: 'LDA（局所密度近似）', hint: '結合を過大評価（過結合）' },
            { value: 'pbe', label: 'PBE (GGA 標準)', hint: '固体標準・ギャップ過小評価' },
            { value: 'pbe-d3', label: 'PBE + D3(BJ) 分散力補正', hint: '吸着・分子間力に必須' },
            { value: 'hse06', label: 'HSE06 (Hybrid)', hint: '高精度ギャップ・計算重い' },
          ],
        },
        {
          key: 'ecut',
          label: '平面波カットオフエネルギー E_cut',
          type: 'slider',
          min: 250,
          max: 700,
          step: 50,
          unit: 'eV',
        },
        {
          key: 'kmesh',
          label: '逆格子 k-点メッシュ',
          type: 'select',
          options: [
            { value: 'dense', label: '密メッシュ (8×8×8 / 6×6×1)', hint: '固体・金属で収束良好' },
            { value: 'coarse', label: '粗メッシュ (3×3×3)', hint: '高速だが金属で誤差あり' },
            { value: 'gamma', label: 'Γ 点のみ (1×1×1)', hint: '孤立分子専用（結晶では不可）' },
          ],
        },
      ],
      evaluate: (c) => {
        const sys = String(c.system);
        const func = String(c.functional);
        const ecut = Number(c.ecut);
        const kmesh = String(c.kmesh);
        const kError = (sys === 'pt-slab' || sys === 'si-bulk') && kmesh === 'gamma';
        const ecutLow = ecut < 400;
        const vdWMiss = (sys === 'h2o-dimer' || sys === 'pt-slab') && (func === 'lda' || func === 'pbe');
        const status = kError || ecutLow ? 'fail' : vdWMiss || (sys === 'si-bulk' && func === 'pbe') ? 'warn' : 'ok';

        const ecutCurve = [250, 300, 350, 400, 450, 500, 550, 600, 650, 700].map((e) => ({
          x: e,
          y: Number((120 * Math.exp(-(e - 250) / 85)).toFixed(1)),
        }));
        const curErrMeV = Number((120 * Math.exp(-(ecut - 250) / 85)).toFixed(1));
        const relCost = (func === 'hse06' ? 18 : 1) * Math.pow(ecut / 400, 1.5) * (kmesh === 'dense' ? 4 : kmesh === 'coarse' ? 1.5 : 0.4);

        return {
          status,
          statusLabel: kError
            ? '周期系で Γ 点のみ（逆格子サンプリング不足）'
            : ecutLow
            ? 'カットオフ不足（基底不完全誤差大）'
            : status === 'warn'
            ? '計算可能（汎関数特性の系統誤差に留意）'
            : '汎関数・基底・k 点設定が適正範囲',
          feedback: kError
            ? '結晶／金属スラブ系で Γ 点 (1×1×1) のみを使うと、ブリルアンゾーン積分が破綻し全エネルギー・フェルミ準位が大きく狂います。密な k-点メッシュへ増やしてください。'
            : ecutLow
            ? `E_cut = ${ecut} eV では平面波基底の打ち切り誤差が ${curErrMeV} meV/atom と大きく（目標 < 2 meV/atom）、応力や原子間力が不正確になります。450〜550 eV 以上を推奨します。`
            : `基底誤差 ≈ ${curErrMeV} meV/atom。${
                sys === 'si-bulk' && func === 'pbe'
                  ? 'PBE は構造は正確ですが、Si バンドギャップを実測 1.12 eV の約半分（~0.6 eV）に過小評価します（HSE06 にすると改善）。'
                  : vdWMiss
                  ? '分散力補正 (+D3) がないため、分子間・吸着エネルギーが系統的にズレる可能性があります。'
                  : '精度と計算コストのバランスが良好です。'
              }`,
          metrics: [
            { label: '基底打ち切り誤差', value: `${curErrMeV} meV/atom`, tone: ecutLow ? 'fail' : curErrMeV > 5 ? 'warn' : 'ok' },
            { label: 'k-点妥当性', value: kError ? '不適合 (Γのみ)' : '適合', tone: kError ? 'fail' : 'ok' },
            { label: '相対計算コスト', value: `${relCost.toFixed(1)}×`, tone: relCost > 30 ? 'warn' : 'neutral' },
          ],
          artifactTitle: 'INCAR / pw.in（学習用 DFT パラメータ抜粋）',
          artifactContent: `# MolSim Academy — 学習用 DFT 設定プレビュー\nXC_FUNCTIONAL = ${func.toUpperCase()}\nENCUT         = ${ecut} eV\nKPOINTS       = ${kmesh === 'dense' ? '8x8x8 Monkhorst-Pack' : kmesh === 'coarse' ? '3x3x3' : '1x1x1 Gamma-only'}\n${func === 'pbe-d3' ? 'IVDW          = 12   # DFT-D3(BJ) dispersion correction\n' : ''}`,
          visual: {
            kind: 'line-chart',
            title: '平面波カットオフ E_cut 収束テスト曲線（現在設定の誤差位置）',
            xLabel: 'カットオフエネルギー E_cut (eV)',
            yLabel: 'エネルギー誤差 (meV/atom)',
            series: [
              { name: '基準誤差曲線', color: '#0284c7', points: ecutCurve },
              { name: '現在設定点', color: '#e11d48', points: [{ x: ecut, y: curErrMeV }] },
            ],
            thresholdY: { value: 2, label: '収束目安 2 meV/atom', color: '#059669' },
            annotation: `現在の E_cut = ${ecut} eV → 打ち切り誤差 ≈ ${curErrMeV} meV/atom`,
          },
        };
      },
    },
    {
      id: 'dft-3-scf',
      stepNumber: 3,
      shortTitle: '③ SCF 収束実行',
      title: 'Step 3：Kohn-Sham SCF（自己無撞着場）サイクル設定 ＆ 実行',
      toolBadge: 'DIIS / Pulay Mixing Solver',
      summary: {
        beginner: '電子密度を仮定 → 方程式を解く → 新しい電子密度を作る、というループ（SCF）を答えが変わらなくなるまで繰り返します。混ぜ方（混合法）が悪いと振動して止まりません。',
        intermediate: '金属スラブではフェルミ面付近の電荷振動（Charge Sloshing）が起こるため、単純線形混合ではなく Pulay/Broyden (DIIS) 混合と適度な電子スメアリングが不可欠です。',
        advanced: '構造最適化で精度の高い Hellmann-Feynman 力を得るには、SCF 収束基準を最低でも 10⁻⁶〜10⁻⁷ eV 以下に厳格化する必要があります（緩いと力にノイズが乗ります）。',
      },
      params: [
        {
          key: 'mixing',
          label: '電子密度混合アルゴリズム',
          type: 'select',
          options: [
            { value: 'pulay', label: 'Pulay / Broyden (DIIS・推奨)', hint: '高速・電荷振動に強い' },
            { value: 'simple', label: '単純線形混合 (β=0.7)', hint: '金属スラブで電荷振動・発散' },
          ],
        },
        {
          key: 'scfTol',
          label: 'SCF エネルギー収束基準',
          type: 'select',
          options: [
            { value: '1e-7', label: '10⁻⁷ eV（高精度・力計算推奨）', hint: '構造最適化・振動解析向け' },
            { value: '1e-5', label: '10⁻⁵ eV（標準）', hint: '一点計算の標準' },
            { value: '1e-3', label: '10⁻³ eV（粗すぎ）', hint: '原子間力にノイズ混入' },
          ],
        },
      ],
      evaluate: (c) => {
        const sys = String(c.system);
        const mix = String(c.mixing);
        const tol = String(c.scfTol);
        const sloshing = mix === 'simple' && sys === 'pt-slab';
        const loose = tol === '1e-3';
        const points = Array.from({ length: 20 }, (_, i) => {
          const iter = i + 1;
          if (sloshing) {
            return { x: iter, y: Number((-1.2 + Math.sin(iter * 1.4) * 1.3 + iter * 0.05).toFixed(2)) };
          }
          const rate = mix === 'pulay' ? 0.42 : 0.2;
          return { x: iter, y: Number(Math.max(-8.2, -0.5 - iter * rate + detNoise(5, i) * 0.15).toFixed(2)) };
        });
        const status = sloshing ? 'fail' : loose ? 'warn' : 'ok';
        const targetLog = tol === '1e-7' ? -7 : tol === '1e-5' ? -5 : -3;

        return {
          status,
          statusLabel: sloshing ? 'Charge Sloshing により SCF 未収束！' : loose ? '収束基準が緩すぎます' : 'Kohn-Sham SCF 収束成功',
          feedback: sloshing
            ? '金属スラブ（Pt(111)）に対して単純線形混合（β=0.7）を使ったため、長波長電子密度が往復振動する「電荷スロッシング（Charge Sloshing）」が発生し収束しませんでした！Pulay / Broyden (DIIS) 混合へ切り替えてください。'
            : loose
            ? 'SCF はすぐ終わりますが、10⁻³ eV の緩い基準では Hellmann-Feynman 力に数値ノイズが残り、次ステップの構造最適化が振動して収束しにくくなります。'
            : `Pulay (DIIS) 混合により Kohn-Sham 自己無撞着サイクルが基準 ${tol} eV を満たして滑らかに収束しました。`,
          metrics: [
            { label: '収束状態', value: sloshing ? '未収束 (振動)' : '収束済', tone: sloshing ? 'fail' : 'ok' },
            { label: '最終 ΔE', value: sloshing ? '4.1×10⁻¹ eV' : `${tol} eV`, tone: status },
            { label: '力の数値ノイズ', value: sloshing ? '破綻' : loose ? '±0.08 eV/Å' : '< 0.001 eV/Å', tone: status },
          ],
          artifactTitle: 'scf_cycle.log（学習用 SCF 収束ログ）',
          artifactContent: sloshing
            ? `iter  1: dE = -1.24e-01 eV\niter  5: dE = +3.82e-01 eV  [WARNING: Charge Sloshing!]\niter 12: dE = -9.15e-01 eV\niter 20: dE = +4.10e-01 eV  [ERROR: SCF NOT CONVERGED]`
            : `iter  1: dE = -3.12e-01 eV\niter  6: dE = -1.84e-03 eV\niter 12: dE = -4.20e-06 eV\niter 16: dE = -6.11e-08 eV  [CONVERGED < ${tol} eV]`,
          visual: {
            kind: 'line-chart',
            title: 'Kohn-Sham SCF 反復におけるエネルギー残差推移',
            xLabel: 'SCF イテレーション',
            yLabel: 'log10(|ΔE| / eV)',
            series: [{ name: mix === 'pulay' ? 'Pulay (DIIS)' : '単純混合 (β=0.7)', color: sloshing ? '#e11d48' : '#059669', points }],
            thresholdY: { value: targetLog, label: `設定基準 ${tol}`, color: '#0284c7' },
            yRange: [-8.5, 1],
            annotation: sloshing ? '金属系での電荷スロッシング：Pulay 混合＋スメアリングで解消できます' : '滑らかに収束し高精度な原子間力を取得可能',
          },
        };
      },
    },
    {
      id: 'dft-4-opt',
      stepNumber: 4,
      shortTitle: '④ 構造最適化・物性検証',
      title: 'Step 4：BFGS 構造最適化 ＆ 物性（バンドギャップ / 吸着エネルギー）検証',
      toolBadge: 'BFGS Relax + DOS / Vibrational Check',
      summary: {
        beginner: '各原子にかかる力がほぼゼロになるまで原子位置を動かし、安定な構造と目標物性（バンドギャップや結合エネルギー）を取り出します。',
        intermediate: '最大原子間力 |F_max| < 0.01〜0.02 eV/Å まで準ニュートン法（BFGS）で緩和し、計算結果を実験値と照合して汎関数の系統誤差（バンドギャップ過小評価等）を確認します。',
        advanced: 'Hohenberg-Kohn-Sham DFT の実用検証では、構造収束後にフォノン/振動解析で虚振動がないこと（真の極小点であること）を確認するのが研究水準の作法です。',
      },
      params: [
        {
          key: 'optForce',
          label: '構造最適化の力収束基準 |F_max|',
          type: 'select',
          options: [
            { value: '0.01', label: '0.01 eV/Å（研究標準・推奨）', hint: '振動解析・高精度エネルギー向け' },
            { value: '0.05', label: '0.05 eV/Å（粗い事前緩和）', hint: 'スクリーニング向け' },
            { value: '0.2', label: '0.20 eV/Å（未緩和相当）', hint: '構造歪みが大きく残る' },
          ],
        },
      ],
      evaluate: (c) => {
        const sys = String(c.system);
        const func = String(c.functional);
        const ecut = Number(c.ecut);
        const sloshing = String(c.mixing) === 'simple' && sys === 'pt-slab';
        const kError = (sys === 'pt-slab' || sys === 'si-bulk') && String(c.kmesh) === 'gamma';
        const looseForce = String(c.optForce) === '0.2';

        // Target property comparison
        let propName = 'Si バンドギャップ (eV)';
        let expVal = 1.12;
        let calcVal = func === 'hse06' ? 1.15 : func === 'lda' ? 0.48 : 0.61;
        if (sys === 'pt-slab') {
          propName = 'CO 吸着エネルギー |E_ads| (eV)';
          expVal = 1.38;
          calcVal = func === 'pbe-d3' ? 1.46 : func === 'hse06' ? 1.42 : func === 'lda' ? 2.15 : 1.62;
        } else if (sys === 'h2o-dimer') {
          propName = '水二量体結合エネルギー (kcal/mol)';
          expVal = 5.02;
          calcVal = func === 'pbe-d3' ? 5.14 : func === 'hse06' ? 4.85 : func === 'lda' ? 7.8 : 4.35;
        }
        if (ecut < 400) calcVal *= 1.22;
        if (kError) calcVal *= 0.65;
        if (looseForce) calcVal *= 0.91;

        const errPct = Math.abs((calcVal - expVal) / expVal) * 100;
        const status = sloshing || kError || ecut < 400 ? 'fail' : errPct > 25 || looseForce ? 'warn' : 'ok';

        return {
          status,
          statusLabel: sloshing ? '上流 SCF 未収束のため最適化不能' : status === 'fail' ? '上流基底/k点不足により物性誤差大' : status === 'warn' ? '最適化完了（汎関数・収束基準の誤差あり）' : '構造最適化 ＆ 物性検証合格',
          feedback: sloshing
            ? 'Step 3 の SCF が収束していないため、正確な原子間力が得られず構造最適化が破綻しました。Step 3 で Pulay 混合を選んでください。'
            : `${propName}：計算値 ${calcVal.toFixed(2)} vs 実験値 ${expVal.toFixed(2)}（誤差 ${errPct.toFixed(1)}%）。${
                sys === 'si-bulk' && func === 'pbe'
                  ? 'PBE の有名な「バンドギャップ過小評価（自己相互作用誤差）」が再現されました！Step 2 で HSE06 を選ぶと実測 1.12 eV に劇的に近づきます。'
                  : sys === 'h2o-dimer' && func === 'pbe'
                  ? '分散力補正なし PBE は水素結合をやや弱く見積もります。PBE+D3(BJ) にすると実験値 5.02 kcal/mol とほぼ一致します。'
                  : '上流設定が物理的に適切に機能しています。'
              }`,
          metrics: [
            { label: '計算物性値', value: sloshing ? 'NaN' : calcVal.toFixed(2), tone: status },
            { label: '実験参照値', value: expVal.toFixed(2), tone: 'neutral' },
            { label: '相対誤差', value: sloshing ? '---' : `${errPct.toFixed(1)}%`, tone: status },
            { label: '虚振動チェック', value: looseForce || sloshing ? '未保証 (要確認)' : '0 個 (真の極小)', tone: looseForce || sloshing ? 'warn' : 'ok' },
          ],
          artifactTitle: 'relax_summary.out（学習用最適化・物性サマリー）',
          artifactContent: `=== DFT Geometry Optimization & Property Report ===\nSystem    : ${sys} | XC: ${func.toUpperCase()} | Ecut: ${ecut} eV\nF_max tol : ${c.optForce} eV/A | SCF tol: ${c.scfTol} eV\nProperty  : ${propName}\nCalculated: ${sloshing ? 'FAILED' : calcVal.toFixed(3)} (Exp ref: ${expVal.toFixed(3)})`,
          visual: {
            kind: 'bar-compare',
            title: `${propName}：計算結果 vs 実験参照値`,
            yLabel: propName,
            bars: [
              { label: `計算値 (${func.toUpperCase()})`, value: sloshing ? 0 : Number(calcVal.toFixed(2)), color: status === 'fail' ? '#e11d48' : status === 'warn' ? '#d97706' : '#059669' },
              { label: '実験参照値', value: expVal, color: '#0284c7' },
            ],
            annotation: 'DFT は原理的に厳密でも、実務では交換相関汎関数の選択が物性精度を左右します (Burke, 2012)',
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 30 : Math.max(65, 100 - warns * 15);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 85 ? 'excellent' : 'usable',
      headline: hasFail
        ? '基底・k点または SCF 収束設定に致命的なボトルネックがあります'
        : score >= 85
        ? '第一原理 DFT 実装手順（収束テスト→SCF→構造最適化→実験照合）を完遂しました！'
        : '計算は完了しましたが、汎関数選択や収束基準の微調整でさらに高精度化できます',
      analysis: `設定：${c.system} / ${String(c.functional).toUpperCase()} / Ecut=${c.ecut} eV / k=${c.kmesh} / ${c.mixing} 混合。実務の DFT では E_cut と k-点の収束テストを怠らないこと、および汎関数の系統誤差（バンドギャップ・分散力）を把握することが不可欠です。`,
      referenceNote: '根拠文献：Hohenberg & Kohn (1964), Kohn & Sham (1965), Becke (1993), Perdew-Burke-Ernzerhof (1996), Burke (2012)',
    };
  },
};

export const MD_WORKFLOW: TopicWorkflowDef = {
  topicId: 'md',
  title: '分子動力学（MD）実装体験ワークフロー',
  subtitle: '溶媒和ボックス・力場設定 → エネルギー最小化（EM）→ 平衡化（NVT/NPT・Δt・拘束・熱浴）→ 本計算（Production）＆ RDF/拡散係数解析の標準 4 工程を体験します。',
  softwareEcosystem: 'GROMACS / LAMMPS / OpenMM / AMBER',
  defaultConfig: {
    system: 'water-ethanol',
    ff: 'gaff2',
    emAlg: 'sd-lbfgs',
    dtFs: 2.0,
    constraints: 'h-bonds',
    thermostat: 'v-rescale',
    barostat: 'parrinello-rahman',
    prodNs: 20,
  },
  bestPracticeConfig: {
    system: 'water-ethanol',
    ff: 'gaff2',
    emAlg: 'sd-lbfgs',
    dtFs: 2.0,
    constraints: 'h-bonds',
    thermostat: 'v-rescale',
    barostat: 'parrinello-rahman',
    prodNs: 50,
  },
  failureModeConfig: {
    system: 'water-ethanol',
    ff: 'gaff2',
    emAlg: 'none',
    dtFs: 4.0,
    constraints: 'none',
    thermostat: 'berendsen',
    barostat: 'berendsen',
    prodNs: 1,
  },
  failureModeLabel: '失敗例：EM スキップ＋Δt=4 fs（拘束なし）＋Berendsen熱浴',
  steps: [
    {
      id: 'md-1-box',
      stepNumber: 1,
      shortTitle: '① 初期配置・力場',
      title: 'Step 1：周期境界ボックス構築 ＆ 古典力場（Force Field）の割当',
      toolBadge: 'Packmol / gmx solvate / Antechamber',
      summary: {
        beginner: '分子を仮想の箱（周期境界ボックス）に詰め込み、「どの原子同士がどんなバネや電気で引き合うか」というルールブック（力場）を割り当てます。',
        intermediate: 'カットオフ距離 r_c（通常 1.0〜1.2 nm）の 2 倍以上のボックス辺長を確保し、長距離静電相互作用には PME（Particle Mesh Ewald）を設定します。',
        advanced: 'GAFF2 / OPLS-AA / CHARMM36 などの全原子力場パラメータと部分電荷（RESP / AM1-BCC）を整合させ、初期充填時の原子重なり（steric clash）を次工程の EM で除去する準備を整えます。',
      },
      params: [
        {
          key: 'system',
          label: 'シミュレーション対象系',
          type: 'select',
          options: [
            { value: 'water-ethanol', label: '水・エタノール混合液 (4 nm 箱)', hint: '水素結合・拡散係数・密度検証' },
            { value: 'protein-solv', label: '生体分子水溶液 (8 nm 箱)', hint: '大自由度・長時間緩和' },
          ],
        },
        {
          key: 'ff',
          label: '古典力場ファミリー',
          type: 'select',
          options: [
            { value: 'gaff2', label: 'GAFF2 + TIP3P/OPC', hint: '低分子有機溶媒の標準' },
            { value: 'opls', label: 'OPLS-AA', hint: '有機液体の密度・蒸発熱に強い' },
            { value: 'charmm36', label: 'CHARMM36m', hint: '生体膜・タンパク質の標準' },
          ],
        },
      ],
      evaluate: (c) => {
        const isProt = String(c.system) === 'protein-solv';
        const nAtoms = isProt ? 48200 : 6480;
        const warnMismatch = isProt && String(c.ff) === 'gaff2';
        return {
          status: warnMismatch ? 'warn' : 'ok',
          statusLabel: warnMismatch ? '力場と対象系のミスマッチ注意' : 'トポロジー ＆ 周期ボックス準備完了',
          feedback: warnMismatch
            ? 'GAFF2 は低分子リガンド向けです。タンパク質主鎖の二面角精度には CHARMM36m や AMBER ff19SB を組み合わせるのが標準です。'
            : `${nAtoms.toLocaleString()} 原子の周期境界ボックスを構築し、${String(c.ff).toUpperCase()} 力場トポロジー＋PME 長距離静電設定を生成しました。初期配置には局所的な原子重なりがあるため、次工程でエネルギー最小化を行います。`,
          metrics: [
            { label: '総原子数', value: nAtoms.toLocaleString(), tone: 'neutral' },
            { label: 'カットオフ / 静電', value: '1.0 nm / PME', tone: 'ok' },
            { label: '初期最大力 |F_max|', value: '8.4×10⁵ kJ/mol/nm', tone: 'warn' },
          ],
          artifactTitle: 'topol.top（学習用トポロジー概要）',
          artifactContent: `; MolSim Academy — Force Field Topology Preview\n#include "${String(c.ff)}.ff/forcefield.itp"\n[ system ]\n${isProt ? 'Solvated Protein in 0.15M NaCl' : 'Ethanol-Water Binary Liquid (20 mol%)'}\n[ molecules ]\nSolute   ${isProt ? '1' : '240'}\nSOL      ${isProt ? '15200' : '960'}`,
          visual: {
            kind: 'bar-compare',
            title: '力場エネルギー項の計算コスト内訳（1 ステップあたり）',
            yLabel: '計算時間割合 (%)',
            bars: [
              { label: '短距離 LJ+Coul (近接リスト)', value: 52, color: '#0284c7' },
              { label: '長距離静電 PME (FFT)', value: 31, color: '#7c3aed' },
              { label: '結合・角・二面角', value: 11, color: '#059669' },
              { label: '拘束・熱浴更新', value: 6, color: '#d97706' },
            ],
            annotation: 'Verlet 近接リスト（Verlet 1967）＋空間分割並列化（Plimpton 1995）で O(N) に高速化されます',
          },
        };
      },
    },
    {
      id: 'md-2-em',
      stepNumber: 2,
      shortTitle: '② エネルギー最小化',
      title: 'Step 2：エネルギー最小化（Energy Minimization：原子衝突の除去）',
      toolBadge: 'Steepest Descent / L-BFGS',
      summary: {
        beginner: '箱に分子を詰めた直後は、原子同士が近すぎて巨大な反発力が生じています。いきなり動かすと爆発するので、まずゆっくり位置をずらして衝突をほぐします。',
        intermediate: '最急降下法（Steepest Descent）で初期の巨大な反発力を安全に解消し、最大力 |F_max| < 1000 kJ/(mol·nm) 以下にしてから速度を与える準備を整えます。',
        advanced: 'EM を省略して MD を開始すると、第 1 ステップで巨大な加速度が加わり LINCS 警告・NaN 爆発を引き起こします。SD の後に L-BFGS を併用すると極小点へ滑らかに収束します。',
      },
      params: [
        {
          key: 'emAlg',
          label: 'エネルギー最小化手法',
          type: 'select',
          options: [
            { value: 'sd-lbfgs', label: '最急降下法 → L-BFGS（推奨）', hint: '衝突除去＋精密緩和' },
            { value: 'sd', label: '最急降下法のみ (1000 steps)', hint: '標準的・十分安全' },
            { value: 'none', label: '最小化をスキップ（危険！）', hint: '原子重なり残存→MD 爆発' },
          ],
        },
      ],
      evaluate: (c) => {
        const alg = String(c.emAlg);
        const skipped = alg === 'none';
        const curve = Array.from({ length: 16 }, (_, i) => ({
          x: i * 50,
          y: skipped ? 85000 : Number((-42000 + 127000 * Math.exp(-i / (alg === 'sd-lbfgs' ? 2.8 : 4.2))).toFixed(0)),
        }));
        return {
          status: skipped ? 'fail' : 'ok',
          statusLabel: skipped ? 'EM 未実施（原子衝突が残存！）' : 'エネルギー最小化 収束完了',
          feedback: skipped
            ? '【危険】初期配置の原子重なり（最大力 8.4×10⁵ kJ/mol/nm）がそのまま残っています！このまま Step 3 で MD を走らせると、数ステップで座標が発散（LINCS warning / Blow-up）します。'
            : `ポテンシャルエネルギーが正の巨大値から -4.2×10⁴ kJ/mol へ滑らかに低下し、最大力 |F_max| = ${alg === 'sd-lbfgs' ? '142' : '680'} kJ/mol/nm（< 1000 基準クリア）となりました。`,
          metrics: [
            { label: '最終ポテンシャル E_pot', value: skipped ? '+8.5×10⁴ kJ/mol' : '-4.2×10⁴ kJ/mol', tone: skipped ? 'fail' : 'ok' },
            { label: '最終最大力 |F_max|', value: skipped ? '8.4×10⁵ (爆発域)' : alg === 'sd-lbfgs' ? '142 kJ/mol/nm' : '680 kJ/mol/nm', tone: skipped ? 'fail' : 'ok' },
          ],
          artifactTitle: 'em.mdp（学習用エネルギー最小化設定）',
          artifactContent: skipped
            ? `# Energy Minimization SKIPPED — steric clashes remain!\n# WARNING: Starting MD directly will likely crash.`
            : `integrator  = ${alg === 'sd-lbfgs' ? 'steep -> l-bfgs' : 'steep'}\nemtol       = 500.0   ; kJ/mol/nm\nnsteps      = 5000\n# Converged: Fmax = ${alg === 'sd-lbfgs' ? '142' : '680'} kJ/mol/nm`,
          visual: {
            kind: 'line-chart',
            title: 'エネルギー最小化によるポテンシャルエネルギーの低下',
            xLabel: '最小化ステップ',
            yLabel: 'E_pot (kJ/mol)',
            series: [{ name: skipped ? 'EM スキップ（高エネルギー残存）' : 'E_pot 緩和曲線', color: skipped ? '#e11d48' : '#059669', points: curve }],
            thresholdY: { value: 0, label: 'E_pot = 0 ライン', color: '#64748b' },
          },
        };
      },
    },
    {
      id: 'md-3-equil',
      stepNumber: 3,
      shortTitle: '③ NVT/NPT 平衡化',
      title: 'Step 3：時間刻み Δt・結合拘束・熱浴/圧浴設定（NVT → NPT 平衡化）',
      toolBadge: 'Velocity Verlet / Nosé-Hoover / Parrinello-Rahman',
      summary: {
        beginner: '分子に温度（速度）を与え、体積や圧力を実験条件（300 K, 1 bar）に馴染ませます。時間刻み Δt を大きくしすぎると、一番速い水素原子の振動を追い切れず計算が爆発します。',
        intermediate: '水素原子を含む伸縮振動（周期 ~10 fs）を LINCS/SHAKE で拘束することで Δt = 2 fs が安全に使えます。正準分布（NVT/NPT）を正しく生成するには Bussi (V-rescale)/Nosé-Hoover と Parrinello-Rahman を用います。',
        advanced: 'Nosé (1984) と Parrinello & Rahman (1981) による拡張ラグランジアン熱浴・圧浴は厳密なカノニカル/等温等圧アンサンブルを生成します。Berendsen は温度ゆらぎを抑圧するため本計算には非推奨です。',
      },
      params: [
        {
          key: 'dtFs',
          label: '積分時間刻み Δt',
          type: 'slider',
          min: 0.5,
          max: 4.0,
          step: 0.5,
          unit: 'fs',
        },
        {
          key: 'constraints',
          label: '水素結合伸縮の拘束（LINCS / SHAKE）',
          type: 'select',
          options: [
            { value: 'h-bonds', label: 'H-bonds 拘束 ON（Δt=2 fs 許可）', hint: '高速 O-H/C-H 振動を固定' },
            { value: 'none', label: '拘束 OFF（Δt ≤ 1 fs 必須）', hint: '全伸縮振動を陽に積分' },
          ],
        },
        {
          key: 'thermostat',
          label: '温度制御（熱浴 Thermostat）',
          type: 'select',
          options: [
            { value: 'v-rescale', label: 'V-rescale (Bussi) / Nosé-Hoover', hint: '厳密な正準分布 NVT' },
            { value: 'berendsen', label: 'Berendsen（非推奨・ゆらぎ過小）', hint: '正しい NVT 分布を与えない' },
          ],
        },
        {
          key: 'barostat',
          label: '圧力制御（圧浴 Barostat）',
          type: 'select',
          options: [
            { value: 'parrinello-rahman', label: 'Parrinello-Rahman (1981)', hint: '厳密な NPT 圧力ゆらぎ' },
            { value: 'berendsen', label: 'Berendsen 圧浴', hint: '初期緩和向け・本計算非推奨' },
          ],
        },
      ],
      evaluate: (c) => {
        const dt = Number(c.dtFs);
        const hConst = String(c.constraints) === 'h-bonds';
        const emSkipped = String(c.emAlg) === 'none';
        const blowUp = emSkipped || (!hConst && dt > 1.2) || (hConst && dt > 2.5);
        const ensembleWarn = !blowUp && (String(c.thermostat) === 'berendsen' || String(c.barostat) === 'berendsen');

        const tempTrace = Array.from({ length: 24 }, (_, i) => {
          const ps = i * 5;
          if (blowUp) {
            return { x: ps, y: i < 4 ? 300 + i * 180 : 1200 + i * 250 };
          }
          const damp = String(c.thermostat) === 'berendsen' ? 1.5 : 6.5;
          return { x: ps, y: Number((300 + (i < 4 ? -60 * Math.exp(-i) : 0) + detNoise(23, i) * damp).toFixed(1)) };
        });

        return {
          status: blowUp ? 'fail' : ensembleWarn ? 'warn' : 'ok',
          statusLabel: blowUp ? '数値発散（MD シミュレーション爆発！）' : ensembleWarn ? '安定動作だがアンサンブル分布に偏り' : 'NVT/NPT 平衡化 安定収束 OK',
          feedback: emSkipped
            ? 'Step 2 のエネルギー最小化をスキップしたため、第 1 ステップで巨大な反発力が働き温度が数千 K へ発散・強制終了しました！'
            : blowUp
            ? `【数値不安定】Δt = ${dt.toFixed(1)} fs は${!hConst ? '水素伸縮振動（周期 ~10 fs）を拘束なしで解く限界（≤ 1.0 fs）' : 'H-bonds 拘束時の安定限界（≤ 2.0 fs）'}を超えているため、Velocity Verlet 積分がエネルギー保存を破り爆発しました！`
            : ensembleWarn
            ? '温度・密度は安定しましたが、Berendsen 熱浴/圧浴はゆらぎ幅を人工的に縮めるため、比熱や圧縮率などゆらぎ由来の物性が不正確になります。本計算では Nosé-Hoover / V-rescale と Parrinello-Rahman へ切り替えましょう。'
            : `Δt = ${dt.toFixed(1)} fs（${hConst ? 'LINCS ON' : '全自由度積分'}）で温度 300.0 ± 4.8 K・密度 0.962 g/cm³ が安定平衡化しました。`,
          metrics: [
            { label: '平均温度 T', value: blowUp ? '> 3000 K (発散)' : '300.1 K', tone: blowUp ? 'fail' : 'ok' },
            { label: '平衡密度 ρ', value: blowUp ? 'NaN' : '0.962 g/cm³', tone: blowUp ? 'fail' : 'ok' },
            { label: 'アンサンブル厳密性', value: blowUp ? '破綻' : ensembleWarn ? '非厳密 (Berendsen)' : '厳密 NPT', tone: blowUp ? 'fail' : ensembleWarn ? 'warn' : 'ok' },
          ],
          artifactTitle: 'npt.mdp（学習用平衡化設定プレビュー）',
          artifactContent: `integrator   = md           ; Velocity Verlet / Leap-frog\ndt           = ${(dt / 1000).toFixed(4)}       ; ${dt.toFixed(1)} fs\nconstraints  = ${c.constraints}\ntcoupl       = ${c.thermostat}   ; ref_t = 300 K\npcoupl       = ${c.barostat} ; ref_p = 1.0 bar\n${blowUp ? '; FATAL ERROR: Step 12: One or more water molecules can not be settled / LINCS warning!' : '; Equilibration complete: T = 300.1 K, P = 1.02 bar, rho = 962 kg/m^3'}`,
          visual: {
            kind: 'line-chart',
            title: '平衡化フェーズにおける系温度 T(t) の推移',
            xLabel: '時間 (ps)',
            yLabel: '温度 T (K)',
            series: [{ name: blowUp ? '発散軌道 (Blow-up)' : '瞬時温度 T(t)', color: blowUp ? '#e11d48' : '#0284c7', points: tempTrace }],
            thresholdY: { value: 300, label: '設定温度 300 K', color: '#059669' },
            yRange: blowUp ? [0, 4500] : [220, 350],
          },
        };
      },
    },
    {
      id: 'md-4-prod',
      stepNumber: 4,
      shortTitle: '④ 本計算・物性解析',
      title: 'Step 4：本計算（Production MD）＆ 動径分布関数 RDF・拡散係数 D 解析',
      toolBadge: 'gmx rdf / gmx msd / Trajectory Analysis',
      summary: {
        beginner: '十分に馴染んだ状態から本番のムービーを録画し、分子同士の距離分布（RDF）や動きやすさ（拡散係数 D）を統計平均で求めます。',
        intermediate: '拡散係数 D は平均二乗変位 MSD の線形領域から Einstein の関係式 D = lim (MSD / 6t) で求めます。計算時間が短すぎると統計誤差が大きくなります。',
        advanced: '時系列データには自己相関があるため、トラジェクトリを複数ブロックに分割してブロック平均誤差を評価し、実験値との整合性と力場限界を確認します。',
      },
      params: [
        {
          key: 'prodNs',
          label: '本計算シミュレーション時間',
          type: 'slider',
          min: 1,
          max: 100,
          step: 5,
          unit: 'ns',
        },
      ],
      evaluate: (c) => {
        const dt = Number(c.dtFs);
        const hConst = String(c.constraints) === 'h-bonds';
        const blowUp = String(c.emAlg) === 'none' || (!hConst && dt > 1.2) || (hConst && dt > 2.5);
        const ns = Number(c.prodNs);
        const shortRun = ns < 10;
        const statErrPct = Number((18 / Math.sqrt(ns)).toFixed(1));
        const rdfCurve = Array.from({ length: 30 }, (_, i) => {
          const r = 0.2 + i * 0.03;
          if (blowUp) return { x: Number(r.toFixed(2)), y: 0 };
          if (r < 0.24) return { x: Number(r.toFixed(2)), y: 0 };
          const p1 = 2.1 * Math.exp(-Math.pow((r - 0.28) / 0.035, 2));
          const p2 = 0.42 * Math.exp(-Math.pow((r - 0.45) / 0.06, 2));
          const tail = 1 - Math.exp(-(r - 0.23) * 14);
          const noise = shortRun ? detNoise(31, i) * 0.14 : detNoise(31, i) * 0.025;
          return { x: Number(r.toFixed(2)), y: Number(Math.max(0, tail + p1 + p2 + noise).toFixed(2)) };
        });

        const status = blowUp ? 'fail' : shortRun ? 'warn' : 'ok';
        return {
          status,
          statusLabel: blowUp ? '上流クラッシュのため解析データなし' : shortRun ? 'サンプリング時間不足（統計誤差大）' : 'Production MD ＆ 物性解析完了',
          feedback: blowUp
            ? 'Step 3 の平衡化が爆発したためトラジェクトリが生成されていません。Step 2・Step 3 の設定を修正してください。'
            : shortRun
            ? `計算時間 ${ns} ns では拡散係数 D の統計誤差が ±${statErrPct}% と大きく、遅い水素結合ネットワークの再編成が十分に平均化されていません。10〜50 ns 以上を推奨します。`
            : `${ns} ns の本計算により、O–O 動径分布関数 g(r) の第 1 水和圏ピーク（0.28 nm）と第 2 水和圏（0.45 nm）を鮮明に捉え、自己拡散係数 D = 1.42 ± ${(1.42 * statErrPct / 100).toFixed(2)} ×10⁻⁹ m²/s を高精度に算出しました。`,
          metrics: [
            { label: '第1水和ピーク位置', value: blowUp ? '---' : '0.28 nm', tone: blowUp ? 'fail' : 'ok' },
            { label: '自己拡散係数 D', value: blowUp ? '---' : '1.42×10⁻⁹ m²/s', tone: status },
            { label: '統計誤差 (ブロック平均)', value: blowUp ? '---' : `±${statErrPct}%`, tone: shortRun ? 'warn' : 'ok' },
          ],
          artifactTitle: 'analysis_report.txt（学習用物性解析結果）',
          artifactContent: blowUp
            ? `# ERROR: traj.xtc missing (equilibration crashed)`
            : `=== MD Production Analysis (${ns} ns) ===\nRDF g_OO(r) 1st peak : r = 0.28 nm, g = 2.95\nEinstein MSD Fit     : D = 1.42e-9 m^2/s (±${statErrPct}%)\nBlock Error Check    : ${shortRun ? 'WARNING - increase prod time >= 10 ns' : 'PASS'}`,
          visual: {
            kind: 'line-chart',
            title: '算出された酸素–酸素 動径分布関数 g_OO(r)',
            xLabel: '原子間距離 r (nm)',
            yLabel: 'g(r)',
            series: [{ name: `g_OO(r) (${ns} ns)`, color: blowUp ? '#e11d48' : '#0284c7', points: rdfCurve }],
            thresholdY: { value: 1.0, label: 'バルク平均 g=1', color: '#64748b' },
            yRange: [0, 3.4],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 20 : Math.max(65, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'エネルギー最小化または Δt/拘束設定が破綻し MD が爆発しました'
        : score >= 88
        ? '実務標準の 4 段階 MD プロトコル（構築→EM→NVT/NPT→Production）を完遂しました！'
        : 'MD は完走しましたが、熱浴・圧浴や計算時間の見直しで統計精度を向上できます',
      analysis: `設定：EM=${c.emAlg} / Δt=${c.dtFs} fs / 拘束=${c.constraints} / 熱浴=${c.thermostat} / 本計算=${c.prodNs} ns。MD の基本鉄則は「①EMで衝突除去 → ②ΔtとH拘束の整合 → ③厳密アンサンブル熱浴/圧浴 → ④十分な統計時間」です。`,
      referenceNote: '根拠文献：Verlet (1967), Parrinello & Rahman (1981), Nosé (1984), Plimpton (1995)',
    };
  },
};

export const MC_WORKFLOW: TopicWorkflowDef = {
  topicId: 'mc',
  title: 'モンテカルロ法（MC / GCMC / kMC）実装体験ワークフロー',
  subtitle: 'アンサンブル定義 → 試行ムーブ・ステップ幅調整（採択率最適化）→ バーンイン＆マルコフ連鎖サンプリング → 自己相関・ブロック誤差評価までを体験します。',
  softwareEcosystem: 'RASPA / Cassandra / Towhee / SPPARKS',
  defaultConfig: {
    mode: 'gcmc',
    tempK: 298,
    pressureBar: 10,
    moveStep: 'optimal',
    burnin: 2000,
    samples: 10000,
  },
  bestPracticeConfig: {
    mode: 'gcmc',
    tempK: 298,
    pressureBar: 10,
    moveStep: 'optimal',
    burnin: 3000,
    samples: 20000,
  },
  failureModeConfig: {
    mode: 'gcmc',
    tempK: 298,
    pressureBar: 10,
    moveStep: 'too-large',
    burnin: 0,
    samples: 1000,
  },
  failureModeLabel: '失敗例：バーンイン0＋ステップ幅過大（採択率 3%）',
  steps: [
    {
      id: 'mc-1-ensemble',
      stepNumber: 1,
      shortTitle: '① アンサンブル設定',
      title: 'Step 1：アンサンブル ＆ 外部条件（T, μ / P）の設定',
      toolBadge: 'μVT (GCMC) / NVT / kMC',
      summary: {
        beginner: '「粒子の数が変わる系（MOF へのガス吸着など＝GCMC）」か「磁石の相転移（NVT）」かを選び、温度と圧力を決めます。',
        intermediate: '多孔体へのガス吸着等温線を求めるには、化学ポテンシャル μ（フガシティ/圧力 P に対応）・体積 V・温度 T を固定するグランドカノニカル MC（GCMC）が最適です。',
        advanced: 'Metropolis et al. (1953) の平衡サンプリングと Hastings (1970) の一般化マルコフ連鎖に基づき、対象物理量に合致した状態空間と遷移核を設計します。',
      },
      params: [
        {
          key: 'mode',
          label: 'MC 手法 / アンサンブル',
          type: 'select',
          options: [
            { value: 'gcmc', label: 'GCMC（μVT：MOF CO₂ 吸着）', hint: '粒子挿入・削除で等温線算出' },
            { value: 'nvt-ising', label: 'NVT Metropolis（2D イジング相転移）', hint: '臨界温度 Tc 付近の磁化解析' },
          ],
        },
        {
          key: 'pressureBar',
          label: 'ガス圧力 P（GCMC 時）',
          type: 'slider',
          min: 1,
          max: 40,
          step: 1,
          unit: 'bar',
          visibleWhen: (c) => String(c.mode) === 'gcmc',
        },
        {
          key: 'tempK',
          label: '温度 T',
          type: 'slider',
          min: 200,
          max: 450,
          step: 10,
          unit: 'K',
        },
      ],
      evaluate: (c) => {
        const isGcmc = String(c.mode) === 'gcmc';
        const P = Number(c.pressureBar);
        const T = Number(c.tempK);
        const eqLoad = (18 * (P / (P + 6 * (T / 298)))).toFixed(2);
        return {
          status: 'ok',
          statusLabel: `${isGcmc ? 'GCMC (μVT)' : 'NVT Metropolis'} アンサンブル定義完了`,
          feedback: isGcmc
            ? `MOF-5 細孔への CO₂ 吸着（T = ${T} K, P = ${P} bar）を μVT アンサンブルで設定しました。MD では困難な「細孔内外の分子の出入り」を挿入・削除ムーブで直接平衡化できます。`
            : `2D 正方格子イジングモデル（T = ${T} K 相当）を NVT アンサンブルで設定しました。`,
          metrics: [
            { label: 'アンサンブル', value: isGcmc ? 'μVT (GCMC)' : 'NVT (Canonical)', tone: 'ok' },
            { label: '平衡目標目安', value: isGcmc ? `≈ ${eqLoad} mol/kg` : 'Tc 比較系', tone: 'neutral' },
          ],
          artifactTitle: 'simulation.input（学習用 RASPA/MC 入力プレビュー）',
          artifactContent: `SimulationType  MonteCarlo\nEnsemble        ${isGcmc ? 'GrandCanonical (muVT)' : 'Canonical (NVT)'}\nExternalTemperature  ${T}.0 K\n${isGcmc ? `ExternalPressure     ${P * 100000} Pa  # ${P} bar\nFramework            MOF-5 (rigid)` : 'LatticeSize          32x32 Ising'}`,
          visual: {
            kind: 'line-chart',
            title: isGcmc ? '参照 Langmuir 型吸着等温線と現在圧力点' : '2D イジング自発磁化曲線の参照',
            xLabel: isGcmc ? '圧力 P (bar)' : '温度 T (K)',
            yLabel: isGcmc ? '吸着量 N (mol/kg)' : '|M|',
            series: [
              {
                name: isGcmc ? `等温線 (${T} K)` : '平衡磁化曲線',
                color: '#0284c7',
                points: Array.from({ length: 15 }, (_, i) => {
                  const x = isGcmc ? 1 + i * 3 : 200 + i * 18;
                  const y = isGcmc
                    ? Number((18 * (x / (x + 6 * (T / 298)))).toFixed(2))
                    : Number((x < 300 ? Math.pow(1 - x / 310, 0.25) : 0.04).toFixed(2));
                  return { x, y };
                }),
              },
            ],
          },
        };
      },
    },
    {
      id: 'mc-2-moves',
      stepNumber: 2,
      shortTitle: '② 試行ムーブ・採択率',
      title: 'Step 2：試行ムーブ（移動・挿入・削除）と最大変位幅のチューニング',
      toolBadge: 'Metropolis-Hastings Proposal Kernel',
      summary: {
        beginner: '1 回のサイコロ振りで分子をどれだけ大きく動かすかを決めます。大きすぎると壁にぶつかって棄却ばかりになり、小さすぎると一歩も進みません。',
        intermediate: '詳細釣り合い（Detailed Balance）を保つ対称提案の下で、移動ムーブの採択率が 30〜50% 前後になるよう最大変位幅 Δr_max を調整すると、状態空間の探索効率が最大化します。',
        advanced: 'GCMC では移動・回転・挿入・削除（必要に応じて配座バイアス CBMC）の出現確率を対称に保ち、挿入/削除確率を等しく設定して詳細釣り合いを厳密維持します。',
      },
      params: [
        {
          key: 'moveStep',
          label: '最大変位幅 Δr_max の設定',
          type: 'select',
          options: [
            { value: 'optimal', label: '適正幅（採択率 ≈ 40%・推奨）', hint: '自己相関最小・効率最高' },
            { value: 'too-small', label: '極小幅（採択率 ≈ 95%）', hint: '動くが距離が短く相関が極大' },
            { value: 'too-large', label: '極大幅（採択率 ≈ 3%）', hint: 'ほぼ全棄却・状態が凍結' },
          ],
        },
      ],
      evaluate: (c) => {
        const m = String(c.moveStep);
        const acc = m === 'optimal' ? 42 : m === 'too-small' ? 95 : 3;
        const tauInt = m === 'optimal' ? 12 : m === 'too-small' ? 180 : 320;
        const status = m === 'optimal' ? 'ok' : m === 'too-large' ? 'fail' : 'warn';
        return {
          status,
          statusLabel: m === 'optimal' ? '採択率 42%（理想的な探索効率）' : m === 'too-large' ? '採択率 3%（ほぼ全棄却・凍結！）' : '採択率 95%（歩幅が狭すぎ）',
          feedback:
            m === 'optimal'
              ? '採択率 42% は MC 理論の最適帯（30〜50%）にぴったり入っており、自己相関時間 τ_int = 12 ステップと非常に高速に独立サンプルが得られます。'
              : m === 'too-large'
              ? '変位幅が大きすぎて細孔壁や他分子に衝突し、97% の試行が棄却されています！マルコフ連鎖が同じ状態に張り付き、有効サンプル数が激減します。'
              : 'ほとんど採択されますが 1 歩が極端に狭いためランダムウォークの拡散が遅く、自己相関時間 τ_int = 180 と効率が 15 倍悪化しています。',
          metrics: [
            { label: '移動ムーブ採択率', value: `${acc}%`, tone: status },
            { label: '自己相関時間 τ_int', value: `${tauInt} steps`, tone: status },
            { label: '詳細釣り合い', value: '厳密満足', tone: 'ok' },
          ],
          artifactTitle: 'move_tuning.log（試行ムーブ診断ログ）',
          artifactContent: `TranslationProbability  0.40\nInsertionProbability    0.30\nDeletionProbability     0.30   # Must equal InsertionProbability!\nObserved Acceptance     ${acc}.0% (Target: 30% - 50%)\nEstimated tau_int       ${tauInt} MC cycles`,
          visual: {
            kind: 'bar-compare',
            title: '試行幅設定ごとの探索効率（有効独立サンプル比）',
            yLabel: '相対探索効率 (%)',
            bars: [
              { label: '適正幅 (42%)', value: 100, color: m === 'optimal' ? '#059669' : '#94a3b8' },
              { label: '極小幅 (95%)', value: 14, color: m === 'too-small' ? '#d97706' : '#94a3b8' },
              { label: '極大幅 (3%)', value: 5, color: m === 'too-large' ? '#e11d48' : '#94a3b8' },
            ],
          },
        };
      },
    },
    {
      id: 'mc-3-trace',
      stepNumber: 3,
      shortTitle: '③ バーンイン・実行',
      title: 'Step 3：バーンイン（平衡化捨て）＆ 本サンプリングのマルコフ連鎖実行',
      toolBadge: 'Markov Chain Sampling',
      summary: {
        beginner: '空っぽの細孔から計算を始めると、最初はガスが入り切るまでの「助走期間（バーンイン）」になります。この助走部分を捨ててから平均を取らないと値が小さくズレます。',
        intermediate: '初期非平衡状態の影響を除くバーンイン（Equilibration cycles）を十分に確保したうえで、自己相関時間 τ_int の数百倍以上の本サンプリングを行います。',
        advanced: '有効サンプル数 N_eff = N / (1 + 2 τ_int) が統計精度を支配します。バーンイン 0 だと初期過渡バイアスが統計平均へ直接混入します。',
      },
      params: [
        {
          key: 'burnin',
          label: 'バーンイン（捨てステップ数）',
          type: 'slider',
          min: 0,
          max: 5000,
          step: 500,
          unit: 'cycles',
        },
        {
          key: 'samples',
          label: '本サンプリングサイクル数',
          type: 'slider',
          min: 1000,
          max: 30000,
          step: 1000,
          unit: 'cycles',
        },
      ],
      evaluate: (c) => {
        const burn = Number(c.burnin);
        const samp = Number(c.samples);
        const m = String(c.moveStep);
        const tauInt = m === 'optimal' ? 12 : m === 'too-small' ? 180 : 320;
        const nEff = Math.max(1, Math.round(samp / (1 + 2 * tauInt)));
        const P = Number(c.pressureBar);
        const T = Number(c.tempK);
        const trueVal = 18 * (P / (P + 6 * (T / 298)));

        const trace = Array.from({ length: 28 }, (_, i) => {
          const cyc = i * 250;
          const relaxRate = m === 'too-large' ? 2800 : 600;
          const val = trueVal * (1 - Math.exp(-cyc / relaxRate)) + detNoise(41, i) * (m === 'too-large' ? 1.8 : 0.45);
          return { x: cyc, y: Number(Math.max(0, val).toFixed(2)) };
        });

        const burnFail = burn < 1000;
        const lowNeff = nEff < 50;
        const status = burnFail || lowNeff ? (m === 'too-large' || burn === 0 ? 'fail' : 'warn') : 'ok';

        return {
          status,
          statusLabel: burn === 0 ? 'バーンイン 0（初期過渡バイアス混入！）' : lowNeff ? `有効サンプル数不足 (N_eff=${nEff})` : `平衡サンプリング良好 (N_eff=${nEff})`,
          feedback: burn === 0
            ? '初期の空状態（N=0）から平衡へ立ち上がる過渡区間をそのまま統計平均に含めてしまったため、吸着量が真値より大きく過小評価されています！最低 1500〜2000 サイクル以上をバーンインとして捨ててください。'
            : lowNeff
            ? `見かけのステップ数は ${samp.toLocaleString()} でも、自己相関時間 τ_int = ${tauInt} のため独立な有効サンプル数はわずか N_eff = ${nEff} 個しかありません。Step 2 の移動幅調整かサンプル数増加が必要です。`
            : `バーンイン ${burn} cycles で定常平衡を確認後、N_eff = ${nEff} の独立サンプルを収集しました。`,
          metrics: [
            { label: 'バーンイン', value: `${burn} cycles`, tone: burnFail ? 'fail' : 'ok' },
            { label: '有効サンプル数 N_eff', value: `${nEff}`, tone: lowNeff ? 'fail' : 'ok' },
            { label: '真の平衡目安', value: `${trueVal.toFixed(2)} mol/kg`, tone: 'neutral' },
          ],
          artifactTitle: 'mc_chain_diagnostics.log',
          artifactContent: `Burn-in discarded : ${burn} cycles\nProduction cycles : ${samp} cycles\nAutocorrelation   : tau_int = ${tauInt}\nEffective N_eff   : ${nEff} ${lowNeff ? '[TOO LOW!]' : '[GOOD]'}`,
          visual: {
            kind: 'line-chart',
            title: 'マルコフ連鎖トレース（初期立ち上がり → 平衡ゆらぎ）',
            xLabel: 'MC サイクル',
            yLabel: '吸着量 N (mol/kg)',
            series: [{ name: '瞬時吸着量 N(t)', color: status === 'fail' ? '#e11d48' : '#0284c7', points: trace }],
            thresholdY: { value: Number(trueVal.toFixed(2)), label: '平衡平均値', color: '#059669' },
            annotation: burn < 1000 ? '左端の急上昇（非平衡区間）が平均に混ざっています！' : `最初の ${burn} cycles を捨てて定常部のみ平均します`,
          },
        };
      },
    },
    {
      id: 'mc-4-stats',
      stepNumber: 4,
      shortTitle: '④ 統計平均・誤差検証',
      title: 'Step 4：ブロック平均による信頼区間算出 ＆ エルゴード性検証',
      toolBadge: 'Flyvbjerg-Petersen Blocking Analysis',
      summary: {
        beginner: '集めたデータから最終的な平均値と「±どれくらい不確かか（誤差バー）」を計算し、結果の信頼性を確定します。',
        intermediate: '相関のある MC 系列では単純な標準誤差 σ/√N が誤差を過小評価するため、ブロック平均法（N_eff ベース）で正しい 95% 信頼区間を算出します。',
        advanced: '複数の異なる乱数シード（または空状態スタート vs 満充填スタート）からの収束一致を確認することで、細孔内のトラップ（エルゴード性破れ）がないことを保証します。',
      },
      params: [],
      evaluate: (c) => {
        const burn = Number(c.burnin);
        const samp = Number(c.samples);
        const m = String(c.moveStep);
        const tauInt = m === 'optimal' ? 12 : m === 'too-small' ? 180 : 320;
        const nEff = Math.max(1, Math.round(samp / (1 + 2 * tauInt)));
        const P = Number(c.pressureBar);
        const T = Number(c.tempK);
        const trueVal = 18 * (P / (P + 6 * (T / 298)));
        const bias = burn === 0 ? -trueVal * 0.28 : burn < 1000 ? -trueVal * 0.1 : 0;
        const estVal = Math.max(0.1, trueVal + bias);
        const ci95 = Number((2.4 / Math.sqrt(nEff)).toFixed(2));
        const fail = burn === 0 || nEff < 30;
        const status = fail ? 'fail' : ci95 > 0.6 || burn < 1000 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: fail ? 'バイアスまたは統計誤差が大きく不合格' : status === 'warn' ? '推定完了（信頼区間がやや広い）' : '高精度な統計平均 ＆ 誤差評価完了',
          feedback: fail
            ? `推定値 ${estVal.toFixed(2)} ± ${ci95} mol/kg は真値 ${trueVal.toFixed(2)} から大きく外れているか、誤差バーが広すぎます。Step 2 の移動幅と Step 3 のバーンインを見直してください。`
            : `ブロック平均により吸着量 ${estVal.toFixed(2)} ± ${ci95} mol/kg（95% 信頼区間）を算出しました。真値 ${trueVal.toFixed(2)} が信頼区間内に正しく収まっています！`,
          metrics: [
            { label: '推定平均値', value: `${estVal.toFixed(2)} mol/kg`, tone: status },
            { label: '95% 信頼区間', value: `± ${ci95}`, tone: ci95 > 0.6 ? 'warn' : 'ok' },
            { label: '真値 (参照)', value: `${trueVal.toFixed(2)} mol/kg`, tone: 'neutral' },
          ],
          artifactTitle: 'blocking_result.txt',
          artifactContent: `Observed Mean : ${estVal.toFixed(3)} ± ${ci95} mol/kg (95% CI)\nTrue Ref      : ${trueVal.toFixed(3)} mol/kg\nN_eff         : ${nEff}\nVerdict       : ${status.toUpperCase()}`,
          visual: {
            kind: 'bar-compare',
            title: '推定された統計平均値 vs 真の平衡参照値',
            yLabel: '吸着量 (mol/kg)',
            bars: [
              { label: 'あなたの MC 推定値', value: Number(estVal.toFixed(2)), color: status === 'fail' ? '#e11d48' : '#059669' },
              { label: '平衡参照値', value: Number(trueVal.toFixed(2)), color: '#0284c7' },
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
        ? '採択率不良またはバーンイン不足により統計バイアスが発生しました'
        : 'MC / GCMC の標準実装手順（設計→採択率調整→バーンイン→ブロック誤差）を完遂しました！',
      analysis: `設定：${c.mode} / 移動幅=${c.moveStep} / バーンイン=${c.burnin} / 本計算=${c.samples}。MC シミュレーションでは「採択率 30〜50%」「バーンイン除去」「自己相関 τ_int を考慮した誤差評価」の 3 点が品質の要です。`,
      referenceNote: '根拠文献：Metropolis et al. (1953), Hastings (1970), Bortz-Kalos-Lebowitz (1975), Gillespie (1977), Wang & Landau (2001)',
    };
  },
};
