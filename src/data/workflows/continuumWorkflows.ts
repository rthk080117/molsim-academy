import { TopicWorkflowDef, StepEvaluation } from './types';

function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 67.3 + i * 193.1) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const FEM_WORKFLOW: TopicWorkflowDef = {
  topicId: 'fem',
  title: '有限要素法（FEM：COMSOL 型）実装体験ワークフロー',
  subtitle: '① ジオメトリ設定 → ② 物性＆境界条件設定 → ③ メッシュ生成・品質診断 → ④ ソルバー設定・収束監視 → ⑤ ポスト処理＆メッシュ独立性検証までを実ソフトと同じ手順で体験します。',
  softwareEcosystem: 'COMSOL Multiphysics / FreeFEM / FEniCS / OpenFOAM',
  defaultConfig: {
    physics: 'microwave',
    geometry: 'cavity',
    inletVal: 500,
    wallBc: 'physical',
    outletBc: 'defined',
    meshType: 'quad-bl',
    meshDensity: 'fine',
    solver: 'mumps',
    relTol: '1e-6',
  },
  bestPracticeConfig: {
    physics: 'microwave',
    geometry: 'cavity',
    inletVal: 500,
    wallBc: 'physical',
    outletBc: 'defined',
    meshType: 'quad-bl',
    meshDensity: 'fine',
    solver: 'mumps',
    relTol: '1e-6',
  },
  failureModeConfig: {
    physics: 'cfd',
    geometry: 'step',
    inletVal: 200,
    wallBc: 'slip',
    outletBc: 'unset',
    meshType: 'tri',
    meshDensity: 'coarse',
    solver: 'gmres',
    relTol: '1e-2',
  },
  failureModeLabel: '失敗例：CFD で出口圧力未設定（特異行列）＋粗三角形メッシュ＋緩許容残差',
  steps: [
    {
      id: 'fem-1-geom',
      stepNumber: 1,
      shortTitle: '① ジオメトリ設定',
      title: 'Step 1：解析フィジックス選択 ＆ ジオメトリ（計算領域・境界番号）の定義',
      toolBadge: 'COMSOL Geometry Kernel / CAD',
      summary: {
        beginner: 'まずは「何を計算するか（流体 CFD か、マイクロ波加熱か）」と「容器や配管の形（ジオメトリ）」を描きます。複雑な角や微小な隙間を整理しておくのが後のメッシュ成功のコツです。',
        intermediate: '計算領域 Ω と境界 ∂Ω（入口/ポート・壁面・出口/対称面）をトポロジーとして定義します。対称面（Symmetry）を活用して半割モデルにすると計算自由度を半分以下に削減できます。',
        advanced: 'CAD インポート後の微小エッジ（sliver faces）除去（Defeaturing）を行わないと、Step 3 のメッシュ生成で極端に歪んだ要素が大量発生し行列の条件数が悪化します。',
      },
      params: [
        {
          key: 'physics',
          label: '解析フィジックス',
          type: 'select',
          options: [
            { value: 'microwave', label: '2.45 GHz マイクロ波加熱連成 (EM + 伝熱)', hint: '導波管・反応管の誘電加熱' },
            { value: 'cfd', label: '非圧縮性粘性流体 (CFD：Navier-Stokes)', hint: '流路の速度・圧力損失・剥離渦' },
          ],
        },
        {
          key: 'geometry',
          label: 'ジオメトリ形状',
          type: 'select',
          options: [
            { value: 'cavity', label: '導波管＋反応管キャビティ', hint: 'マイクロ波加熱の標準形状' },
            { value: 'step', label: '後方ステップ拡大流路', hint: '剥離渦・境界層検証の定番' },
            { value: 'pipe', label: '円管 / マイクロチャネル流路', hint: 'Poiseuille 流・基礎検証向け' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const mismatch = phys === 'microwave' && geom === 'step';
        return {
          status: mismatch ? 'warn' : 'ok',
          statusLabel: mismatch ? '形状とフィジックスの組合せ注意' : 'ジオメトリ構築・境界ラベル割当完了',
          feedback: mismatch
            ? 'マイクロ波加熱では通常「導波管＋反応管キャビティ」または「円管反応器」を用います（ステップ流路でも計算は可能ですが、共振モード確認にはキャビティ形状が最適です）。'
            : `${phys === 'microwave' ? '2.45 GHz 電磁波＋伝熱連成' : '定常非圧縮性 CFD'} 用の 2D 計算領域 Ω を構築し、境界番号（B1: 入口/ポート、B2: 壁面、B3: 出口/対称面）を自動ラベリングしました。`,
          metrics: [
            { label: 'ドメイン数', value: geom === 'cavity' ? '2 (空洞 + 溶媒)' : '1 (流体領域)', tone: 'ok' },
            { label: '定義済境界', value: 'B1 / B2 / B3', tone: 'ok' },
            { label: '微小エッジ検査', value: '0 件 (健全)', tone: 'ok' },
          ],
          artifactTitle: 'geometry_def.mph_log（学習用ジオメトリ定義）',
          artifactContent: `Physics  : ${phys === 'microwave' ? 'Electromagnetic Waves (emw) + Heat Transfer (ht)' : 'Laminar/Turbulent Flow (spf)'}\nGeometry : ${geom} (2D domain, L = 120 mm, H = 40 mm)\nBoundaries:\n  B1 -> ${phys === 'microwave' ? 'WR-340 Waveguide Port (TE10)' : 'Fluid Inlet'}\n  B2 -> ${phys === 'microwave' ? 'Cavity Wall (Copper)' : 'Channel Walls'}\n  B3 -> ${phys === 'microwave' ? 'Symmetry / Matched Load' : 'Fluid Outlet'}`,
          visual: {
            kind: 'fem-blueprint',
            title: 'Step 1 ジオメトリ設計図と境界番号（B1 / B2 / B3）',
            physicsMode: phys,
            stage: 'geometry',
            geometryType: geom,
            meshType: String(c.meshType) === 'tri' ? 'tri' : 'quad-bl',
            meshDensity: (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine',
            fieldIntensity: 0.6,
            inletLabel: phys === 'microwave' ? 'B1: MW ポート' : 'B1: 入口',
            wallLabel: 'B2: 壁面',
            outletLabel: phys === 'microwave' ? 'B3: 終端/壁' : 'B3: 出口',
            annotation: '各境界（B1〜B3）に次の Step 2 で物理的な境界条件を割り当てます',
          },
        };
      },
    },
    {
      id: 'fem-2-bc',
      stepNumber: 2,
      shortTitle: '② 物性・境界条件',
      title: 'Step 2：物性値（誘電率・粘度）＆ 境界条件（Boundary Conditions）の設定',
      toolBadge: 'Boundary Conditions & Material Link',
      summary: {
        beginner: '流体の入口スピードやマイクロ波の電力、そして「壁にぶつかった流体が止まるか（滑りなし）」「出口の圧力をゼロ基準にするか」を決めます。境界条件を 1 つ忘れるだけで解が定まりません。',
        intermediate: 'CFD で出口圧力基準（P=0）を設定し忘れると、圧力は勾配 ∇p のみで方程式に現れるため定数不定（特異行列）となり収束不能になります。壁面は粘性流体では No-slip が基本です。',
        advanced: 'マイクロ波加熱では複素誘電率 ε*(T) = ε\'(T) - j ε"(T) の温度依存性（熱暴走の引き金）と、ポートでの反射係数 S₁₁・表皮深さ δ_p を考慮したインピーダンス境界条件が実務の要です。',
      },
      params: [
        {
          key: 'inletVal',
          label: '入力強度（MW ポート電力 W / CFD 入口 Re 相当）',
          type: 'slider',
          min: 100,
          max: 1000,
          step: 100,
          unit: '',
        },
        {
          key: 'wallBc',
          label: '壁面境界条件（B2）',
          type: 'select',
          options: [
            { value: 'physical', label: '物理標準（CFD: 滑りなし No-slip / MW: 導体壁+対流）', hint: '実在の壁面境界層を再現' },
            { value: 'slip', label: '理想滑り / 断熱壁（Slip / 損失無視）', hint: '壁面せん断・放熱を無視する近似' },
          ],
        },
        {
          key: 'outletBc',
          label: '出口 / 基準境界条件（B3）',
          type: 'select',
          options: [
            { value: 'defined', label: '基準定義済（CFD: 出口 P=0 Pa / MW: 整合終端）', hint: '行列正則・一意解保証' },
            { value: 'unset', label: '未設定（圧力基準なし / 開放ミス）', hint: '特異行列になりソルバー発散！' },
          ],
        },
      ],
      evaluate: (c) => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const unset = String(c.outletBc) === 'unset';
        const slip = String(c.wallBc) === 'slip';
        const status = unset ? 'fail' : slip ? 'warn' : 'ok';

        return {
          status,
          statusLabel: unset ? '境界条件不足（特異行列エラー確定！）' : slip ? '壁面近似に注意（境界層無視）' : '物性 ＆ 境界条件の整合性 OK',
          feedback: unset
            ? phys === 'cfd'
              ? '【致命的ミス】CFD で出口圧力基準（P = 0 Pa）が未設定です！Navier-Stokes 方程式には ∇p しか現れないため、基準圧力が 1 点でも固定されていないと連立方程式が特異（Singular Matrix）になり解けません。'
              : '【致命的ミス】電磁波終端/境界条件が未設定のため、波動方程式の境界値問題が不良設定（ill-posed）になっています。'
            : slip
            ? '壁面を滑り条件（Slip）/ 完全断熱にすると、粘性による圧力損失や壁面放熱による温度勾配が正しく評価できません。実機再現には物理標準（No-slip / 対流放熱）を推奨します。'
            : `全境界（B1・B2・B3）に物理的に整合した境界条件を割り当てました（入力強度 = ${c.inletVal}${phys === 'microwave' ? ' W' : ' (Re)'}）。連立行列の正則性条件を満たしています。`,
          metrics: [
            { label: '入力 B1', value: phys === 'microwave' ? `${c.inletVal} W (2.45 GHz)` : `Re = ${c.inletVal}`, tone: 'ok' },
            { label: '壁面 B2', value: slip ? '理想滑り/断熱' : 'No-slip / 放熱', tone: slip ? 'warn' : 'ok' },
            { label: '基準 B3', value: unset ? '未設定 (特異!)' : '定義済 (正則)', tone: unset ? 'fail' : 'ok' },
          ],
          artifactTitle: 'boundary_conditions.txt（学習用境界条件テーブル）',
          artifactContent: `B1 (${phys === 'microwave' ? 'Port 1' : 'Inlet'})  : ${phys === 'microwave' ? `P_in = ${c.inletVal} W, f = 2.45 GHz` : `U_in = ${(Number(c.inletVal) / 400).toFixed(2)} m/s (Re=${c.inletVal})`}\nB2 (Wall)    : ${slip ? 'Slip / Adiabatic [APPROX]' : phys === 'microwave' ? 'Impedance BC + h=15 W/m2K' : 'No-slip (u = 0)'}\nB3 (Outlet)  : ${unset ? 'UNSET -> WARNING: SINGULAR SYSTEM MATRIX!' : phys === 'microwave' ? 'Matched PML / PEC' : 'Pressure p = 0 Pa (Reference)'}`,
          visual: {
            kind: 'fem-blueprint',
            title: 'Step 2 境界条件の割当マップ（矢印と境界状態）',
            physicsMode: phys,
            stage: 'bc',
            geometryType: geom,
            meshType: String(c.meshType) === 'tri' ? 'tri' : 'quad-bl',
            meshDensity: (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine',
            bcWarning: unset ? 'B3 未設定（特異行列！）' : undefined,
            fieldIntensity: Number(c.inletVal) / 1000,
            inletLabel: phys === 'microwave' ? `Port ${c.inletVal}W` : `Inlet Re=${c.inletVal}`,
            wallLabel: slip ? 'Slip/断熱' : 'No-slip/放熱',
            outletLabel: unset ? '⚠ 未設定!' : phys === 'microwave' ? '終端整合' : 'P = 0 Pa',
          },
        };
      },
    },
    {
      id: 'fem-3-mesh',
      stepNumber: 3,
      shortTitle: '③ メッシュ設定・品質',
      title: 'Step 3：メッシュ要素形状・解像度・境界層設定 ＆ 品質診断',
      toolBadge: 'COMSOL Mesh / Boundary Layers / λ/10 Rule',
      summary: {
        beginner: '計算領域を小さな三角形や四角形のタイル（メッシュ）に分割します。壁の近くやマイクロ波の波長に対して粗すぎると、流れの渦や電場の波を捉えられません。',
        intermediate: 'CFD では壁面せん断を捉える「境界層メッシュ（Boundary Layer）」、マイクロ波では「媒質内波長の 1/10 以下（h ≤ λ/10）」が必須ルールです。',
        advanced: '要素歪度（Skewness quality > 0.1）が低いと剛性行列の条件数が急増します。構造四辺形＋境界層（Quad+BL）は三角形（Tri）より少ない自由度で高い境界勾配精度を実現します。',
      },
      params: [
        {
          key: 'meshType',
          label: 'メッシュ要素形状',
          type: 'select',
          options: [
            { value: 'quad-bl', label: '構造四辺形 + 壁面境界層（Quad+BL・推奨）', hint: '境界勾配に極めて強い' },
            { value: 'tri', label: '非構造三角形のみ（Free Triangular）', hint: '複雑形状向き・境界層解像に多数要素必要' },
          ],
        },
        {
          key: 'meshDensity',
          label: 'メッシュ解像度（要素サイズ h）',
          type: 'select',
          options: [
            { value: 'fine', label: '細（Fine：h ≤ λ/12・高精度）', hint: 'グリッド独立性◎' },
            { value: 'normal', label: '標準（Normal：h ≈ λ/8）', hint: '探索計算向け' },
            { value: 'coarse', label: '粗（Coarse：h ≈ λ/3・解像不足）', hint: '波・渦が潰れて大誤差！' },
          ],
        },
      ],
      evaluate: (c) => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const mType = String(c.meshType) === 'tri' ? 'tri' : 'quad-bl';
        const mDens = (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine';

        const elems = (mDens === 'fine' ? 18400 : mDens === 'normal' ? 5200 : 840) * (mType === 'tri' ? 1.6 : 1);
        const minQual = mType === 'quad-bl' ? (mDens === 'coarse' ? 0.42 : 0.78) : mDens === 'coarse' ? 0.19 : 0.56;
        const ptsPerLambda = mDens === 'fine' ? 14 : mDens === 'normal' ? 8 : 3.2;
        const tooCoarse = mDens === 'coarse';
        const blWarn = phys === 'cfd' && mType === 'tri' && mDens !== 'fine';
        const status = tooCoarse ? 'fail' : blWarn || mDens === 'normal' ? 'warn' : 'ok';

        return {
          status,
          statusLabel: tooCoarse
            ? 'メッシュ解像度不足（λ/10 ＆ 境界層基準不合格！）'
            : blWarn
            ? '三角形のみで境界層解像がやや粗い'
            : `高品質メッシュ生成完了（最小品質 ${minQual.toFixed(2)}）`,
          feedback: tooCoarse
            ? phys === 'microwave'
              ? `1 波長あたりわずか ${ptsPerLambda} 要素（推奨 ≥ 10 要素/波長）しかなく、高誘電率溶媒内の定在波を完全に解像できません（数値分散誤差 > 25%）！Fine メッシュへ上げて下さい。`
              : '粗メッシュのため壁面境界層とステップ背後の再循環渦が数値拡散で完全に潰れてしまいます！Quad+BL かつ Fine へ上げて下さい。'
            : `総要素数 ${Math.round(elems).toLocaleString()}、最小歪度品質 ${minQual.toFixed(2)}（> 0.1 合格）。${
                mType === 'quad-bl' ? '壁面に 6 層の境界層インフレーションを配置し、急峻な勾配を高効率に捕捉します。' : '三角形要素で自動分割しました（壁面境界層を追加するとさらに精度が上がります）。'
              }`,
          metrics: [
            { label: '総要素数', value: Math.round(elems).toLocaleString(), tone: 'neutral' },
            { label: '最小歪度品質', value: minQual.toFixed(2), tone: minQual < 0.25 ? 'fail' : minQual < 0.5 ? 'warn' : 'ok' },
            { label: phys === 'microwave' ? '波長解像 (要素/λ)' : '境界層解像', value: phys === 'microwave' ? `${ptsPerLambda} / λ` : mType === 'quad-bl' ? '6層 BL (y+≈1)' : 'BL なし', tone: status },
          ],
          artifactTitle: 'mesh_quality_stats.log',
          artifactContent: `Mesh Type        : ${mType === 'quad-bl' ? 'Structured Quad + 6 Boundary Layers' : 'Free Triangular'}\nDensity Preset   : ${mDens.toUpperCase()}\nNumber of elems  : ${Math.round(elems)}\nMin Skewness     : ${minQual.toFixed(3)} (Target > 0.10)\nResolution Check : ${tooCoarse ? 'FAIL (coarse!)' : 'PASS'}`,
          visual: {
            kind: 'fem-blueprint',
            title: `Step 3 メッシュ生成プレビュー（${mType === 'quad-bl' ? '四辺形＋境界層' : '非構造三角形'} / ${mDens}）`,
            physicsMode: phys,
            stage: 'mesh',
            geometryType: geom,
            meshType: mType,
            meshDensity: mDens,
            fieldIntensity: 0.5,
            inletLabel: phys === 'microwave' ? 'Port' : 'Inlet',
            wallLabel: mType === 'quad-bl' ? '壁面 (6層BL付)' : '壁面 (BLなし)',
            outletLabel: 'Outlet',
            annotation: tooCoarse ? '格子が粗すぎて物理場の空間変化を捉えられません！' : '壁面付近に密な要素が配置され、勾配精度を確保しています',
          },
        };
      },
    },
    {
      id: 'fem-4-solver',
      stepNumber: 4,
      shortTitle: '④ ソルバー・収束監視',
      title: 'Step 4：線形/非線形ソルバー設定（直接法 vs 反復法）＆ 残差収束監視',
      toolBadge: 'MUMPS (Direct) / GMRES + AMG (Iterative)',
      summary: {
        beginner: 'メッシュから作られた何万行もの連立方程式を解く「計算エンジン（ソルバー）」を選びます。確実に解ける直接法（メモリ多）と、大規模 3D 向けの反復法（省メモリ）を使い分けます。',
        intermediate: '2D〜中規模 3D や強連成（電磁波＋伝熱）では直接法 MUMPS が最も頑健です。許容残差（Relative Tolerance）を 10⁻² のように緩くすると見かけ上すぐ終わりますが未収束解になります。',
        advanced: 'Keyes et al. (2013) のマルチフィジックス解析にある通り、強い非線形連成では Fully Coupled（Newton-Raphson）＋適切な直接/前処理付き反復ソルバーと 10⁻⁶ 以下の残差収束が信頼性の前提です。',
      },
      params: [
        {
          key: 'solver',
          label: '線形ソルバー選択',
          type: 'select',
          options: [
            { value: 'mumps', label: '直接法 MUMPS（頑健・2D/連成推奨）', hint: '悪条件行列でも確実収束' },
            { value: 'gmres', label: '反復法 GMRES + AMG 前処理', hint: '大規模 3D 省メモリ・条件数依存' },
          ],
        },
        {
          key: 'relTol',
          label: '相対収束許容誤差（Relative Tolerance）',
          type: 'select',
          options: [
            { value: '1e-6', label: '10⁻⁶（厳密収束・推奨）', hint: '保存則・フラックス精度◎' },
            { value: '1e-4', label: '10⁻⁴（標準）', hint: '通常の実務目安' },
            { value: '1e-2', label: '10⁻²（緩すぎ・早期打ち切り）', hint: '残差が大きく誤差残存' },
          ],
        },
      ],
      evaluate: (c) => {
        const unset = String(c.outletBc) === 'unset';
        const loose = String(c.relTol) === '1e-2';
        const isDirect = String(c.solver) === 'mumps';
        const coarse = String(c.meshDensity) === 'coarse';

        const iterCount = isDirect ? 8 : 22;
        const targetLog = c.relTol === '1e-6' ? -6 : c.relTol === '1e-4' ? -4 : -2;
        const pts = Array.from({ length: iterCount }, (_, i) => {
          const it = i + 1;
          if (unset) {
            return { x: it, y: Number((0.5 + it * 0.25 + detNoise(19, i) * 0.4).toFixed(2)) };
          }
          const rate = isDirect ? 0.92 : coarse ? 0.26 : 0.34;
          return { x: it, y: Number(Math.max(targetLog - 0.5, -0.2 - it * rate + detNoise(19, i) * 0.08).toFixed(2)) };
        });
        const status = unset ? 'fail' : loose ? 'warn' : 'ok';

        return {
          status,
          statusLabel: unset ? '行列特異のためソルバー発散（収束失敗！）' : loose ? '10⁻² で早期終了（保存則誤差が残存）' : `${isDirect ? 'MUMPS 直接法' : 'GMRES+AMG 反復法'} で完全収束`,
          feedback: unset
            ? '【ソルバー異常終了】Step 2 で出口/基準境界条件（B3）が未設定だったため、剛性行列にゼロピボット（Singular Matrix）が発生し残差が発散しました！Step 2 に戻って基準境界を設定してください。'
            : loose
            ? '相対許容誤差 10⁻² ではわずか数反復で止まりますが、質量保存/エネルギー収支に数％の残差が残った未収束状態です。10⁻⁵〜10⁻⁶ へ厳格化してください。'
            : `${isDirect ? 'MUMPS 直接法（LU 分解）' : 'GMRES + 代数マルチグリッド（AMG）前処理'} により Newton 残差が ${c.relTol} 以下へ単調減衰し、物理保存則を厳密に満たす収束解が得られました。`,
          metrics: [
            { label: '収束状態', value: unset ? '発散 (Zero Pivot)' : `収束 (${iterCount} iter)`, tone: unset ? 'fail' : 'ok' },
            { label: '最終相対残差', value: unset ? '1.8×10⁺³' : `${c.relTol}`, tone: status },
            { label: '推定 RAM 消費', value: isDirect ? '1.4 GB' : '0.35 GB (省メモリ)', tone: 'neutral' },
          ],
          artifactTitle: 'solver_convergence.log',
          artifactContent: unset
            ? `Linear solver: ${String(c.solver).toUpperCase()}\nERROR: Failed to find a solution.\nSingular matrix. There are 1 void equations (empty rows) for pressure/field reference at B3.`
            : `Stationary Solver (Fully Coupled Newton-Raphson)\nLinear Solver : ${isDirect ? 'MUMPS Direct' : 'GMRES + AMG'}\nIter 1: res = 1.2e-1 | Iter ${Math.floor(iterCount / 2)}: res = 3.4e-4 | Iter ${iterCount}: res = ${c.relTol}\nStatus: CONVERGED in ${isDirect ? '4.2 s' : '6.8 s'}`,
          visual: {
            kind: 'line-chart',
            title: 'ソルバー残差収束曲線（log10 相対残差 vs 反復回数）',
            xLabel: '反復回数 (Iteration)',
            yLabel: 'log10(相対残差)',
            series: [{ name: unset ? '特異行列・発散' : `${String(c.solver).toUpperCase()} 残差`, color: unset ? '#e11d48' : '#059669', points: pts }],
            thresholdY: { value: targetLog, label: `設定許容残差 ${c.relTol}`, color: '#0284c7' },
            yRange: unset ? [-1, 4] : [-7.5, 0.5],
          },
        };
      },
    },
    {
      id: 'fem-5-post',
      stepNumber: 5,
      shortTitle: '⑤ ポスト処理・独立性検証',
      title: 'Step 5：2D 物理場可視化（温度/速度/電場）＆ メッシュ独立性検証',
      toolBadge: 'Post-Processing & Grid Independence Study',
      summary: {
        beginner: '計算結果をカラフルな温度・流速マップで見える化し、「メッシュをもっと細かくしても答えが変わらないか（メッシュ独立性）」を最後にチェックします。',
        intermediate: 'FEM 解析で最も多い落とし穴は「綺麗に見える絵が出ただけで正解と思い込むこと」です。粗・中・細メッシュで代表量（最高温度や圧力損失 ΔP）の変化が 1〜2% 以内に収まることを検証します。',
        advanced: 'Richardson 外挿や GCI（Grid Convergence Index）により離散化誤差を定量評価し、エネルギー収支/質量保存誤差（< 0.1%）と併せて設計判断に耐える品質を保証します。',
      },
      params: [],
      evaluate: (c) => {
        const phys = String(c.physics) === 'cfd' ? 'cfd' : 'microwave';
        const geom = (String(c.geometry) as 'pipe' | 'step' | 'cavity') || 'cavity';
        const unset = String(c.outletBc) === 'unset';
        const coarse = String(c.meshDensity) === 'coarse';
        const loose = String(c.relTol) === '1e-2';
        const slip = String(c.wallBc) === 'slip';
        const mType = String(c.meshType) === 'tri' ? 'tri' : 'quad-bl';
        const mDens = (String(c.meshDensity) as 'coarse' | 'normal' | 'fine') || 'fine';

        const gridErrPct = coarse ? 24.5 : mDens === 'normal' ? 4.8 : mType === 'quad-bl' ? 0.7 : 1.9;
        const maxTemp = (25 + Number(c.inletVal) * 0.14 * (coarse ? 0.76 : 1)).toFixed(1);
        const deltaP = (Number(c.inletVal) * 0.42 * (slip ? 0.35 : 1) * (coarse ? 1.25 : 1)).toFixed(1);
        const status = unset || coarse ? 'fail' : loose || slip || gridErrPct > 2.5 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: unset ? '解なし（Step 2 境界条件を修正）' : coarse ? `メッシュ依存誤差 ${gridErrPct}%（粗メッシュ不合格）` : status === 'warn' ? '可視化完了（一部近似・収束誤差あり）' : 'メッシュ独立性 ＆ 物理保存則検証 合格！',
          feedback: unset
            ? 'Step 4 でソルバーが発散したためポスト処理できる物理場がありません。Step 2 の境界条件（B3）を定義して再計算してください。'
            : coarse
            ? `カラーマップ自体は描けますが、メッシュ独立性検証の結果、細メッシュ参照解との乖離が ${gridErrPct}% もあります！「綺麗な絵 ≠ 正しい解」の典型例です。Step 3 で Fine メッシュへ変更してください。`
            : `${phys === 'microwave' ? `最高温度 ${maxTemp} °C・ホットスポット位置` : `圧力損失 ΔP = ${deltaP} Pa・再循環渦長さ`} のメッシュ独立性誤差が ${gridErrPct}%（< 2% 合格基準）に収まり、実務設計にそのまま使える高品質な FEM 解析が完了しました！`,
          metrics: [
            { label: phys === 'microwave' ? '最大到達温度' : '圧力損失 ΔP', value: unset ? '---' : phys === 'microwave' ? `${maxTemp} °C` : `${deltaP} Pa`, tone: status },
            { label: 'メッシュ独立性誤差', value: unset ? '---' : `${gridErrPct}%`, tone: gridErrPct > 5 ? 'fail' : gridErrPct > 2 ? 'warn' : 'ok' },
            { label: '質量/熱収支誤差', value: unset ? '---' : loose ? '3.8% (粗)' : '0.04% (厳密)', tone: unset ? 'fail' : loose ? 'warn' : 'ok' },
          ],
          artifactTitle: 'fem_post_verification.md',
          artifactContent: `=== FEM Multiphysics Post-Processing Audit ===\nPhysics     : ${phys.toUpperCase()} | Geometry: ${geom}\nMesh        : ${mType} / ${mDens} -> Grid Independence Error = ${gridErrPct}%\nSolver      : ${String(c.solver).toUpperCase()} (tol=${c.relTol})\nKey Output  : ${unset ? 'NO SOLUTION' : phys === 'microwave' ? `T_max = ${maxTemp} C` : `Delta_P = ${deltaP} Pa`}`,
          visual: {
            kind: 'fem-blueprint',
            title: unset ? '解なし（未収束）' : `Step 5 ポスト処理：${phys === 'microwave' ? '2D 温度・電場強度分布（ホットスポット可視化）' : '2D 流速・圧力分布（壁面境界層と渦）'}`,
            physicsMode: phys,
            stage: 'field',
            geometryType: geom,
            meshType: mType,
            meshDensity: mDens,
            bcWarning: unset ? '解なし：Step 2 B3 を設定' : undefined,
            fieldIntensity: unset ? 0 : Number(c.inletVal) / 1000,
            inletLabel: phys === 'microwave' ? `${c.inletVal}W` : `Re=${c.inletVal}`,
            wallLabel: slip ? 'Slip' : 'No-slip',
            outletLabel: unset ? 'エラー' : 'P=0',
            annotation: unset ? '境界条件エラーにより場が計算されていません' : `メッシュ独立性誤差 ${gridErrPct}%（目安 < 2.0%）`,
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 22 : Math.max(66, 100 - warns * 13);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? '境界条件の欠落または粗メッシュにより解析品質が不合格となりました'
        : score >= 88
        ? 'COMSOL 型 FEM の 5 工程（ジオメトリ→境界条件→メッシュ→ソルバー→独立性検証）を完全制覇しました！'
        : '収束解は得られましたが、壁面条件や許容残差・メッシュ密度の改善余地があります',
      analysis: `設定：${c.physics} / ${c.geometry} / 壁=${c.wallBc} / 基準=${c.outletBc} / メッシュ=${c.meshType}(${c.meshDensity}) / ソルバー=${c.solver}(${c.relTol})。FEM 実務の鉄則は「境界条件の正則性確認」と「メッシュ独立性の定量検証」です。`,
      referenceNote: '根拠文献：Turner et al. (1956), Hughes (2005), Li et al. (2009), Dickinson et al. (2014), Keyes et al. (2013)',
    };
  },
};

export const SURROGATE_WORKFLOW: TopicWorkflowDef = {
  topicId: 'surrogate',
  title: 'サロゲートモデル（代理モデル・ROM・EGO）実装体験ワークフロー',
  subtitle: 'DoE（実験計画・LHS）＆高忠実度データ生成 → サロゲート種別設計（Kriging / Co-Kriging / POD-ROM / FNO）→ 精度・高速化検証 → EGO 逆設計＆高忠実度再検証を体験します。',
  softwareEcosystem: 'BoTorch / SMT / PyMOR / Modulus / NeuralOperator',
  defaultConfig: {
    doe: 'lhs',
    nHigh: 25,
    method: 'co-kriging',
    podModes: 8,
    verifyHigh: 'yes',
  },
  bestPracticeConfig: {
    doe: 'lhs',
    nHigh: 30,
    method: 'co-kriging',
    podModes: 10,
    verifyHigh: 'yes',
  },
  failureModeConfig: {
    doe: 'clustered',
    nHigh: 5,
    method: 'pod-rom',
    podModes: 2,
    verifyHigh: 'no',
  },
  failureModeLabel: '失敗例：偏りサンプル 5 点＋POD 2 モード打ち切り＋高忠実度検証なし',
  steps: [
    {
      id: 'surr-1-doe',
      stepNumber: 1,
      shortTitle: '① 実験計画 (DoE)',
      title: 'Step 1：実験計画（DoE：Latin Hypercube）＆ 高忠実度データ生成',
      toolBadge: 'LHS / Sobol Sequence + FEM Batch',
      summary: {
        beginner: '重い FEM シミュレーションを何回も回せないため、少ない回数で設計空間全体をムラなく網羅する「賢いサンプリング点（ラテン超方格 LHS）」を配置します。',
        intermediate: 'Sacks et al. (1989) の計算機実験計画（DACE）に基づき、空間充填性（space-filling）の高い Latin Hypercube Sampling (LHS) または Sobol 列で初期教師点を生成します。',
        advanced: '高忠実度サンプル予算が厳しい場合は、安価な低忠実度モデル（粗メッシュ FEM 等）を多数組み合わせるマルチフィデリティ計画（Kennedy & O\'Hagan, 2000; Peherstorfer et al., 2018）が有効です。',
      },
      params: [
        {
          key: 'doe',
          label: '設計点の配置法（DoE）',
          type: 'select',
          options: [
            { value: 'lhs', label: 'Latin Hypercube / Sobol 列（推奨）', hint: '高次元空間を均一に充填' },
            { value: 'clustered', label: '既存経験周辺の偏りサンプル', hint: '領域外で大きな外挿誤差' },
          ],
        },
        {
          key: 'nHigh',
          label: '高忠実度 FEM サンプル予算 N_HF',
          type: 'slider',
          min: 5,
          max: 50,
          step: 5,
          unit: '点',
        },
      ],
      evaluate: (c) => {
        const clustered = String(c.doe) === 'clustered';
        const nH = Number(c.nHigh);
        const tooFew = nH < 15;
        const status = clustered || tooFew ? (clustered && tooFew ? 'fail' : 'warn') : 'ok';
        const cov = clustered ? 28 : Math.min(98, Math.round(35 + nH * 1.4));
        return {
          status,
          statusLabel: status === 'fail' ? '空間充填不足（外挿リスク極めて高）' : status === 'warn' ? 'サンプル数/配置に改善余地あり' : `LHS 空間充填率 ${cov}% 達成`,
          feedback: clustered
            ? '既存条件の周りに固まったサンプルだけでは、設計空間の大部分が未知領域（外挿）となり、サロゲートモデルの予測と不確実性推定の両方が大きく外れます。'
            : tooFew
            ? `N_HF = ${nH} 点では非線形応答面の曲率を捉えるには不足です。目安として設計変数 1 次元あたり 10 点程度（または低忠実度データ併用）が推奨されます。`
            : `Latin Hypercube で ${nH} 点の空間充填サンプルを生成し、並列バッチで高忠実度 FEM 計算を完了しました。`,
          metrics: [
            { label: '空間充填率', value: `${cov}%`, tone: status },
            { label: '高忠実度計算数', value: `${nH} runs`, tone: tooFew ? 'warn' : 'ok' },
          ],
          artifactTitle: 'doe_design_matrix.csv',
          artifactContent: `design_method = ${c.doe}\nn_high_fidelity = ${nH}\nspace_filling_coverage = ${cov}%\n# Passing snapshot matrix Y (N_dof x ${nH}) to Step 2...`,
          visual: {
            kind: 'bar-compare',
            title: '設計空間カバレッジと予測信頼度',
            yLabel: 'スコア (%)',
            bars: [
              { label: '空間充填率', value: cov, color: status === 'fail' ? '#e11d48' : '#0284c7' },
              { label: '外挿安全性', value: clustered ? 20 : Math.min(95, cov), color: '#059669' },
            ],
          },
        };
      },
    },
    {
      id: 'surr-2-model',
      stepNumber: 2,
      shortTitle: '② サロゲート構築',
      title: 'Step 2：サロゲート手法設計（Co-Kriging / POD-ROM / FNO）＆ 学習',
      toolBadge: 'Kriging / POD-Galerkin / FNO',
      summary: {
        beginner: '集めたデータから「1 ミリ秒で答えを返す代理モデル」を学習します。単一の数値最適化なら Kriging、2D 温度場まるごとを高速予測したいなら POD-ROM や FNO を使います。',
        intermediate: 'POD-ROM（Benner et al., 2015）では特異値分解（SVD）のエネルギー寄与率 99.9% 以上になるモード数 r を選びます。Co-Kriging は低忠実度と高忠実度の相関 ρ を活かしてデータ効率を高めます。',
        advanced: 'FNO（Li et al., 2021）や MeshGraphNets（Pfaff et al., 2021）は関数空間間の写像（オペレータ）を学習し、解像度不変な高速場予測を実現します。',
      },
      params: [
        {
          key: 'method',
          label: 'サロゲートアーキテクチャ',
          type: 'select',
          options: [
            { value: 'co-kriging', label: 'マルチフィデリティ Co-Kriging（少数点最強）', hint: '不確実性 σ 付き・EGO 直結' },
            { value: 'pod-rom', label: '射影ベース POD-ROM（場予測・物理保存）', hint: '特異値モード数 r が鍵' },
            { value: 'fno', label: 'FNO ニューラルオペレータ（2D 場超高速）', hint: '解像度不変・要中規模データ' },
          ],
        },
        {
          key: 'podModes',
          label: 'POD 縮約モード数 r（POD-ROM 選択時）',
          type: 'slider',
          min: 2,
          max: 16,
          step: 2,
          unit: 'modes',
          visibleWhen: (c) => String(c.method) === 'pod-rom',
        },
      ],
      evaluate: (c) => {
        const m = String(c.method);
        const r = Number(c.podModes);
        const nH = Number(c.nHigh);
        const clustered = String(c.doe) === 'clustered';
        const podUnder = m === 'pod-rom' && r < 6;
        const fnoFew = m === 'fno' && nH < 20;
        const relL2 = Number(
          (
            (podUnder ? 18.5 : m === 'co-kriging' ? 1.4 : m === 'pod-rom' ? 1.8 : 2.6) *
            (clustered ? 2.4 : 1) *
            (nH < 15 ? 1.8 : 1)
          ).toFixed(1)
        );
        const status = relL2 > 12 ? 'fail' : relL2 > 4 || fnoFew ? 'warn' : 'ok';

        const svdPts = Array.from({ length: 12 }, (_, i) => ({
          x: i + 1,
          y: Number((100 * (1 - Math.exp(-(i + 1) * 0.42))).toFixed(1)),
        }));

        return {
          status,
          statusLabel: status === 'fail' ? `代理モデル相対誤差 ${relL2}%（精度不足！）` : status === 'warn' ? `相対 L2 誤差 ${relL2}%（データ/モード調整推奨）` : `高精度サロゲート学習完了（L2 誤差 ${relL2}%・12,000×高速）`,
          feedback: podUnder
            ? `POD モード数 r = ${r} では累積特異値エネルギーが 60% 未満で、高次の空間変動がごっそり切り捨てられています！r ≥ 8（エネルギー寄与 > 99%）まで増やしてください。`
            : fnoFew
            ? `FNO（深層ニューラルオペレータ）は強力ですが、N_HF = ${nH} 点では過学習気味です。少数データでは Co-Kriging や POD-ROM が有利です。`
            : `${m.toUpperCase()} モデルの学習が完了し、1 回の FEM に 15 分かかっていた予測を 0.08 秒（約 11,000 倍高速化）・テスト相対誤差 ${relL2}% で再現しました！`,
          metrics: [
            { label: 'テスト相対 L2 誤差', value: `${relL2}%`, tone: status },
            { label: '推論高速化倍率', value: '11,250×', tone: 'ok' },
            { label: '不確実性定量化 (UQ)', value: m === 'co-kriging' ? '厳密分散 σ(x)' : 'アンサンブル要', tone: 'neutral' },
          ],
          artifactTitle: 'surrogate_fit.log',
          artifactContent: `Model : ${m.toUpperCase()} | N_HF = ${nH} | DoE = ${c.doe}\nTest Relative L2 Error : ${relL2}%\nInference Latency      : 0.08 ms/query (vs 900 s FEM -> 11,250x speedup)`,
          visual: {
            kind: 'line-chart',
            title: 'POD 累積特異値エネルギー曲線（縮約モード数 vs 情報保存率）',
            xLabel: '縮約モード数 r',
            yLabel: '累積エネルギー寄与率 (%)',
            series: [{ name: '累積寄与率', color: '#7c3aed', points: svdPts }],
            thresholdY: { value: 99, label: '推奨 99% ライン', color: '#059669' },
            yRange: [30, 102],
          },
        };
      },
    },
    {
      id: 'surr-3-ego',
      stepNumber: 3,
      shortTitle: '③ 逆設計・高忠実度検証',
      title: 'Step 3：EGO 期待改善量による逆設計最適化 ＆ 最終高忠実度 FEM 確認',
      toolBadge: 'Jones EGO (1998) + Final HF Verification',
      summary: {
        beginner: '爆速になった代理モデルを使って何万通りもの設計条件からベストな条件を見つけ出し、最後に「本物の高忠実度 FEM で 1 回だけ答え合わせ」をして確実に仕上げます。',
        intermediate: 'Jones et al. (1998) の EGO（Expected Improvement）により探索と活用を両立し最適条件を提案します。サロゲート予測を鵜呑みにせず、最終最適点は必ず高忠実度ソルバーで裏取りします。',
        advanced: '外挿領域の偽の最適解（false optimum）を掴まないため、最終候補に対する高忠実度再計算と残差フィードバック（infill update）が工業設計の標準プロトコルです。',
      },
      params: [
        {
          key: 'verifyHigh',
          label: '最終最適設計点の高忠実度 FEM 裏取り検証',
          type: 'select',
          options: [
            { value: 'yes', label: '高忠実度 FEM で最終確認を実施（必須・推奨）', hint: '偽の最適解・外挿ミスを完全排除' },
            { value: 'no', label: '代理モデル予測だけで設計確定（危険）', hint: '外挿誤差に気づけないリスク' },
          ],
        },
      ],
      evaluate: (c) => {
        const ver = String(c.verifyHigh) === 'yes';
        const badUp = String(c.doe) === 'clustered' || (String(c.method) === 'pod-rom' && Number(c.podModes) < 6);
        const status = !ver || badUp ? (badUp && !ver ? 'fail' : 'warn') : 'ok';
        return {
          status,
          statusLabel: !ver ? '高忠実度裏取り未実施（外挿リスク残存！）' : badUp ? '裏取りで代理モデルのズレを検出（追加学習要）' : '逆設計最適化 ＆ 高忠実度一致検証 合格！',
          feedback: !ver
            ? '代理モデルの予測値だけを信じて設計を確定するのは大変危険です！特に外挿領域では非物理的な「偽の最高点」を掴むことがあるため、必ず最後に 1 点高忠実度 FEM で裏取りしてください。'
            : badUp
            ? '高忠実度 FEM での裏取りにより、代理モデル予測との 16% の乖離を事前に発見できました！この 1 点を教師データへ追加して再学習（EGO 反復）することで安全に修正できます。'
            : 'EGO 逆設計が提案した最適条件を高忠実度 FEM で 1 点検証した結果、予測と真値の一致誤差 0.9% を確認！総計算コストを従来の 1/40 に圧縮して最適設計を確定しました。',
          metrics: [
            { label: '総計算コスト削減', value: '97.5% 削減', tone: 'ok' },
            { label: '最終点 HF 裏取り', value: ver ? (badUp ? 'ズレ検出→修復可' : '誤差 0.9% (合格)') : '未実施 (危険)', tone: status },
          ],
          artifactTitle: 'ego_inverse_design.out',
          artifactContent: `EGO Optimal Candidate : x* = [Power=640W, Flow=0.38 m/s]\nSurrogate Prediction  : Uniformity = 94.2%\nHigh-Fidelity Check   : ${ver ? (badUp ? '78.4% [DISCREPANCY CAUGHT -> RETRAIN]' : '93.4% [VERIFIED < 1% ERROR]') : 'SKIPPED [UNSAFE]'}`,
          visual: {
            kind: 'bar-compare',
            title: '最適設計点におけるサロゲート予測 vs 高忠実度 FEM 真値',
            yLabel: '加熱均一性スコア (%)',
            bars: [
              { label: 'サロゲート予測', value: 94.2, color: '#7c3aed' },
              { label: '高忠実度 FEM 真値', value: badUp ? 78.4 : 93.4, color: badUp ? '#e11d48' : '#059669' },
            ],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 28 : Math.max(68, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'DoE 偏り・縮約不足または裏取り省略により逆設計の信頼性が不足しています'
        : 'DoE → 代理モデル構築 → EGO 逆設計 → 高忠実度裏取りの全工程を完遂しました！',
      analysis: `設定：DoE=${c.doe}(N=${c.nHigh}) / モデル=${c.method} / 最終HF検証=${c.verifyHigh}。サロゲート運用の鉄則は「空間充填サンプリング」と「最終候補の高忠実度裏取り」です。`,
      referenceNote: '根拠文献：Sacks et al. (1989), Jones et al. (1998), Kennedy & O\'Hagan (2000), Benner et al. (2015), Peherstorfer et al. (2018), Pfaff et al. (2021)',
    };
  },
};

export const PIML_WORKFLOW: TopicWorkflowDef = {
  topicId: 'piml',
  title: 'Physics-Informed 機械学習（PIML）実装体験ワークフロー',
  subtitle: '課題選定（逆問題 PINN / 保存系 HNN / 方程式発見 SINDy）→ 物理知識埋め込み（Lagaris ハード BC・Wang 勾配適応重み）→ 勾配病理監視 → 保存則・外挿検証までを体験します。',
  softwareEcosystem: 'DeepXDE / NVIDIA Modulus / PySINDy / JAX',
  defaultConfig: {
    task: 'pinn-helmholtz',
    bcMode: 'hard-lagaris',
    gradBalance: 'wang-annealing',
    curriculum: 'on',
  },
  bestPracticeConfig: {
    task: 'pinn-helmholtz',
    bcMode: 'hard-lagaris',
    gradBalance: 'wang-annealing',
    curriculum: 'on',
  },
  failureModeConfig: {
    task: 'pinn-helmholtz',
    bcMode: 'soft',
    gradBalance: 'fixed',
    curriculum: 'off',
  },
  failureModeLabel: '失敗例：ソフト境界＋固定重み＋カリキュラムなし（勾配病理発生！）',
  steps: [
    {
      id: 'piml-1-task',
      stepNumber: 1,
      shortTitle: '① 課題・物理法則定義',
      title: 'Step 1：物理課題 ＆ 統合アプローチ（PINN / HNN / SINDy）の選定',
      toolBadge: 'Cuomo et al. (2022) SciML Taxonomy',
      summary: {
        beginner: '「方程式が分かっている逆問題（PINN）」「エネルギー保存を守りたい力学予測（HNN）」「データから方程式そのものを発見したい（SINDy）」の中から目的に合う方式を選びます。',
        intermediate: 'Cuomo et al. (2022) が整理する通り、低次元・完全既知の順問題 1 回きりなら古典 FEM が依然優位です。PIML の真価はスパース観測データ×未知パラメータの逆問題や保存則保証にあります。',
        advanced: 'ハード制約（Lagaris 1998 / Greydanus HNN 2019）・学習バイアス（Raissi PINN 2019）・スパース法則発見（Brunton SINDy 2016）の 3 系統を問題構造に応じて使い分けます。',
      },
      params: [
        {
          key: 'task',
          label: 'PIML 実装タスク',
          type: 'select',
          options: [
            { value: 'pinn-helmholtz', label: '2D Helmholtz / 移流 PDE（PINN 勾配病理対策）', hint: 'Wang et al. (2021) ベンチマーク' },
            { value: 'hnn-pendulum', label: '保存力学系ロールアウト（Hamiltonian NN）', hint: 'Greydanus et al. (2019) 保存則比較' },
            { value: 'sindy-lorenz', label: 'ノイズ時系列から支配方程式発見（SINDy）', hint: 'Brunton et al. (2016) STLSQ' },
          ],
        },
      ],
      evaluate: (c) => {
        const t = String(c.task);
        return {
          status: 'ok',
          statusLabel: `PIML タスク定義完了（${t}）`,
          feedback:
            t === 'pinn-helmholtz'
              ? '2D Helmholtz 方程式（振動解）を PINN で解く設定です。標準 PINN（ソフト境界＋固定重み）では勾配不均衡病理により相対誤差 15〜30% で破綻する有名な難問です。'
              : t === 'hnn-pendulum'
              ? '単振り子・ばね系の長期時間発展を学習します。通常 MLP はエネルギーが散逸して渦巻き崩壊するのに対し、HNN はハミルトニアン構造から保存則を自動保証します。'
              : '観測ノイズ付き Lorenz カオス時系列から候補関数ライブラリ Θ(X) と STLSQ スパース回帰で支配方程式を自動抽出します。',
          metrics: [
            { label: '物理統合方式', value: t === 'pinn-helmholtz' ? 'PDE残差 + BC' : t === 'hnn-pendulum' ? 'シンプレクティック構造' : 'スパース回帰', tone: 'ok' },
            { label: '対応原著', value: t === 'pinn-helmholtz' ? 'Wang 2021' : t === 'hnn-pendulum' ? 'Greydanus 2019' : 'Brunton 2016', tone: 'neutral' },
          ],
          artifactTitle: 'piml_problem_spec.py',
          artifactContent: `# MolSim Academy — PIML Problem Definition\ntask = "${t}"\n# Ready to configure physics embedding & training stabilizers in Step 2`,
          visual: {
            kind: 'bar-compare',
            title: '純粋データ駆動 ML vs PIML のデータ効率・外挿耐性比較',
            yLabel: '評価スコア',
            bars: [
              { label: '純粋 ML（外挿耐性）', value: 22, color: '#e11d48' },
              { label: '標準 PINN (対策なし)', value: 58, color: '#d97706' },
              { label: '対策済 PIML', value: 94, color: '#059669' },
            ],
          },
        };
      },
    },
    {
      id: 'piml-2-embed',
      stepNumber: 2,
      shortTitle: '② 物理制約・病理対策',
      title: 'Step 2：境界制約（Lagaris ハード BC vs ソフト）・勾配適応重み・カリキュラム設定',
      toolBadge: 'Lagaris (1998) + Wang et al. (2021)',
      summary: {
        beginner: 'PINN が「方程式の残差」ばかり頑張って「境界条件」を無視してしまう弱点（勾配病理）を防ぐため、距離関数で境界を強制する（ハード BC）か、重みを自動調整します。',
        intermediate: 'Wang et al. (2021) が解明した通り、固定重みの標準 PINN では |∇L_PDE| が |∇L_BC| を数桁圧倒します。学習率アニーリング λ̂ = max|∇L_r|/mean|∇L_b| と改良 MLP で 50〜100 倍誤差が低減します。',
        advanced: '単純形状なら Lagaris (1998) の試行解 Ψ_t = A(x) + D(x)N(x;θ) で境界残差を厳密ゼロ化でき、移流支配系（β=30）ではカリキュラム学習 / 時間分割（seq2seq）が破綻を防ぎます。',
      },
      params: [
        {
          key: 'bcMode',
          label: '境界/構造制約の埋め込み方',
          type: 'select',
          options: [
            { value: 'hard-lagaris', label: 'ハード制約（Lagaris 試行解 / HNN / TV 微分・推奨）', hint: '境界・保存則を構造的に厳密保証' },
            { value: 'soft', label: 'ソフトペナルティのみ（標準 MLP / 生有限差分）', hint: '境界ズレ・エネルギー散逸・ノイズ増幅' },
          ],
        },
        {
          key: 'gradBalance',
          label: '複合損失の勾配バランス制御（Wang 2021）',
          type: 'select',
          options: [
            { value: 'wang-annealing', label: '適応重み付けアニーリング + 改良 MLP（推奨）', hint: '勾配病理を解消（誤差 50〜100 倍減）' },
            { value: 'fixed', label: '固定重み λ = 1.0（標準 Vanilla PINN）', hint: 'PDE 勾配が BC を圧倒→失敗しやすい' },
          ],
        },
        {
          key: 'curriculum',
          label: 'カリキュラム学習 / 時間分割（seq2seq）',
          type: 'select',
          options: [
            { value: 'on', label: 'カリキュラム学習 ON（易→難へ段階訓練）', hint: '高周波・強移流の局所解回避' },
            { value: 'off', label: '全時空一括訓練 OFF', hint: '平坦な自明解へ潰れやすい' },
          ],
        },
      ],
      evaluate: (c) => {
        const hard = String(c.bcMode) === 'hard-lagaris';
        const wang = String(c.gradBalance) === 'wang-annealing';
        const curr = String(c.curriculum) === 'on';
        const pathology = !hard && !wang;
        const gradRatio = pathology ? 480 : wang ? 1.15 : 18;
        const relErrPct = pathology ? 24.8 : hard && wang && curr ? 0.19 : hard || wang ? 1.4 : 8.5;
        const status = pathology ? 'fail' : relErrPct > 2.5 ? 'warn' : 'ok';

        const lossCurve = Array.from({ length: 20 }, (_, i) => {
          const ep = (i + 1) * 500;
          const val = pathology
            ? Number((-0.4 - Math.log10(i + 1) * 0.45 + detNoise(99, i) * 0.08).toFixed(2))
            : Number((-0.4 - i * (hard && wang ? 0.24 : 0.15) + detNoise(99, i) * 0.05).toFixed(2));
          return { x: ep, y: val };
        });

        return {
          status,
          statusLabel: pathology ? '勾配フロー病理発生（相対 L2 誤差 24.8%！）' : status === 'warn' ? `相対 L2 誤差 ${relErrPct}%（対策追加で 0.2% へ）` : `勾配均衡 ＆ 高精度収束（相対 L2 誤差 ${relErrPct}%）`,
          feedback: pathology
            ? '【Wang et al. (2021) の勾配病理を再現！】PDE 残差の勾配が境界損失の勾配を 480 倍圧倒したため、境界条件が無視されて相対 L2 誤差 24.8% で停滞しました！Lagaris ハード BC または Wang 適応重み付けを有効化してください。'
            : hard && wang && curr
            ? `Lagaris ハード制約＋Wang 適応重み付け（勾配比 ${gradRatio}）＋カリキュラム学習の併用により、標準 PINN 比で約 130 倍の誤差低減（相対 L2 誤差 ${relErrPct}%）を達成しました！`
            : `対策の一部が有効になり相対誤差は ${relErrPct}% まで下がりました。ハード制約・Wang 適応重み・カリキュラムを併用するとさらに 0.2% 水準へ到達します。`,
          metrics: [
            { label: '勾配比 |∇L_r|/|∇L_b|', value: `${gradRatio}×`, tone: gradRatio > 50 ? 'fail' : gradRatio > 5 ? 'warn' : 'ok' },
            { label: '相対 L2 誤差', value: `${relErrPct}%`, tone: status },
            { label: '境界残差', value: hard ? '0.000 (厳密)' : pathology ? '0.19 (破綻)' : '0.004', tone: hard ? 'ok' : pathology ? 'fail' : 'warn' },
          ],
          artifactTitle: 'piml_training_loop.py',
          artifactContent: `# Physics-Informed Training Config\nbc_enforcement = "${c.bcMode}"\ngrad_balancing = "${c.gradBalance}"  # grad_ratio = ${gradRatio}x\ncurriculum     = "${c.curriculum}"\n# Final Relative L2 Error = ${relErrPct}%`,
          visual: {
            kind: 'line-chart',
            title: 'PIML 学習曲線（log10 相対 L2 誤差 vs エポック）',
            xLabel: 'エポック数',
            yLabel: 'log10(相対 L2 誤差)',
            series: [{ name: pathology ? 'Vanilla PINN (勾配病理)' : '対策済 PIML', color: pathology ? '#e11d48' : '#059669', points: lossCurve }],
            thresholdY: { value: -2, label: '誤差 1% ライン', color: '#0284c7' },
            yRange: [-4.5, 0],
          },
        };
      },
    },
    {
      id: 'piml-3-verify',
      stepNumber: 3,
      shortTitle: '③ 保存則・外挿検証',
      title: 'Step 3：物理保存則・未知領域外挿テスト ＆ FEM との適材適所判定',
      toolBadge: 'Conservation Audit & FEM Comparison',
      summary: {
        beginner: '訓練していない時間・場所（外挿）でも物理法則（エネルギー保存や方程式）が崩れないかテストし、「FEM と PIML のどちらを使うべきか」を最終確認します。',
        intermediate: '訓練損失が低くても外挿で破綻するケースがあるため、独立な FEM 参照解との相対誤差・エネルギー保存ドリフト・未知ノイズに対する頑健性を必ず検証します。',
        advanced: 'HNN では摩擦・散逸系に純粋保存 HNN を誤用しないこと、PINN では順問題単発より逆問題・データ同化・パラメトリッククエリで強みを発揮することを最終確認します。',
      },
      params: [],
      evaluate: (c) => {
        const hard = String(c.bcMode) === 'hard-lagaris';
        const wang = String(c.gradBalance) === 'wang-annealing';
        const pathology = !hard && !wang;
        const status = pathology ? 'fail' : hard && wang ? 'ok' : 'warn';
        const energyDrift = hard ? 0.38 : pathology ? 170 : 12;
        return {
          status,
          statusLabel: pathology ? '外挿・保存則検証で不合格（病理未解消）' : status === 'ok' ? '保存則 ＆ 外挿テスト完全合格！' : '概ね良好（ハード制約＋適応重みで盤石）',
          feedback: pathology
            ? '勾配病理が残ったモデルでは未知領域での外挿誤差・エネルギー保存誤差（×10⁻³ 単位で 170）が膨大になり、物理予測に使えません。Step 2 で物理制約・勾配均衡を有効化してください。'
            : `未知外挿領域でも物理保存則を維持（エネルギー MSE = ${energyDrift}×10⁻³、ベースライン NN 比で約 ${Math.round(170 / energyDrift)} 倍改善）し、FEM 参照解とも高度に一致しました。`,
          metrics: [
            { label: 'エネルギー保存 MSE', value: `${energyDrift} ×10⁻³`, tone: status },
            { label: 'ベースライン比改善', value: `${Math.max(1, Math.round(170 / energyDrift))}×`, tone: status },
          ],
          artifactTitle: 'piml_audit_report.txt',
          artifactContent: `Task : ${c.task}\nEnergy Conservation MSE : ${energyDrift}e-3 (Baseline MLP: 170e-3)\nFEM vs PIML Guidance    : Use FEM for single well-posed forward PDE; use PIML for sparse noisy inverse problems & conservation-preserving surrogates.`,
          visual: {
            kind: 'bar-compare',
            title: '長期ロールアウト・外挿における物理保存誤差（低いほど優秀）',
            yLabel: 'エネルギー MSE (×10⁻³)',
            bars: [
              { label: '純粋データ駆動 MLP', value: 170, color: '#94a3b8' },
              { label: 'あなたの PIML 設定', value: energyDrift, color: status === 'fail' ? '#e11d48' : '#059669' },
            ],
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
        ? '勾配フロー病理により境界条件・保存則が破綻しました'
        : '物理知識埋め込み・勾配病理対策・保存則検証の PIML 実装手順を完遂しました！',
      analysis: `設定：${c.task} / 制約=${c.bcMode} / 勾配制御=${c.gradBalance} / カリキュラム=${c.curriculum}。PIML の実用成功は「ハード制約や適応重みで勾配不均衡を潰すこと」にかかっています。`,
      referenceNote: '根拠文献：Lagaris et al. (1998), Brunton et al. (2016), Greydanus et al. (2019), Wang et al. (2021), Cuomo et al. (2022)',
    };
  },
};
