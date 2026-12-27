import { PageId } from '../types';

export interface LabWorksheet {
  id: string;
  topicJa: string;
  topicEn: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  targetPage: PageId;
  titleJa: string;
  titleEn: string;
  objectiveJa: string;
  objectiveEn: string;
  stepsJa: string[];
  stepsEn: string[];
  answerJa: string;
  answerEn: string;
}

export const LAB_WORKSHEETS: LabWorksheet[] = [
  {
    id: 'ws-dft',
    topicJa: 'DFT / 電子状態',
    topicEn: 'DFT / Electronic Structure',
    level: 'beginner',
    targetPage: 'dft',
    titleJa: '課題 1：SCF 収束と汎関数・基底関数の選択バランスを体感する',
    titleEn: 'Task 1: Diagnose SCF Convergence & Functional/Basis Tradeoffs',
    objectiveJa: '混合率 α による電荷振動（Charge Sloshing）の発生条件と、PBE 単体 vs PBE-D3 / ハイブリッド汎関数の精度・コスト差を自分の手で確認する。',
    objectiveEn: 'Observe charge sloshing caused by excessive mixing α and compare accuracy vs. cost across PBE, PBE-D3, and hybrid functionals.',
    stepsJa: [
      '「DFT」ページの体験ラボを開き、密度混合率 α を 0.85 以上に上げて SCF 残差グラフが振動・発散する様子を観察する。',
      '混合率 α を 0.25 付近へ下げ、DIIS / スメアリングを有効にして滑らかに 10⁻⁶ 以下へ収束することを確認する。',
      '「汎関数・基底関数比較ラボ」で分子吸着系（vdW 系）を選び、PBE 単体と PBE-D3 / ハイブリッド汎関数の誤差とコスト倍率を比較する。',
    ],
    stepsEn: [
      'Open the DFT page lab, raise density mixing α above 0.85, and observe SCF residual oscillation/divergence.',
      'Lower α near 0.25 with DIIS/smearing enabled and verify smooth convergence below 10⁻⁶.',
      'In the Functional & Basis Comparison Lab, select a vdW/adsorption benchmark and compare PBE vs. PBE-D3 and hybrid functionals in error vs. cost.',
    ],
    answerJa:
      'α が大きすぎるとフェルミ準位近傍で電子密度がステップごとに過剰往復し（電荷振動）、残差が減らなくなります。α ≈ 0.15–0.30＋スメアリングで安定収束します。また標準 PBE は分散力を欠くため有機吸着や層状物質で結合を大幅に過小評価しますが、DFT-D3(BJ) は追加コストほぼゼロで大きく改善できます。',
    answerEn:
      'Excessive α triggers charge sloshing between near-degenerate orbitals near the Fermi level. Lowering α (~0.15–0.30) with smearing restores convergence. Bare PBE misses −C₆/R⁶ dispersion in organics/layered solids, whereas DFT-D3(BJ) corrects it at near-zero extra cost.',
  },
  {
    id: 'ws-md',
    topicJa: '分子動力学 (MD)',
    topicEn: 'Molecular Dynamics (MD)',
    level: 'beginner',
    targetPage: 'md',
    titleJa: '課題 2：タイムステップ Δt の爆発限界と液体・固体の RDF / MSD 判別',
    titleEn: 'Task 2: Find the Timestep Stability Limit & Distinguish Solid vs. Liquid via RDF/MSD',
    objectiveJa: 'Velocity Verlet の数値安定限界と、動径分布関数 g(r)・平均二乗変位 MSD から相状態と拡散係数を読み取る力を養う。',
    objectiveEn: 'Identify the Velocity Verlet stability limit and diagnose crystal vs. liquid phases from RDF g(r) and MSD.',
    stepsJa: [
      '「MD」ページの体験ラボで NVE モードを選び、タイムステップ Δt を大きくしていき、全エネルギーが保存しなくなり粒子が爆発する境界を探す。',
      '低温（固体相）と高温（液体相）で g(r) の長距離ピークと MSD(t) の傾き（拡散係数 D）を比較する。',
      '「ポテンシャル比較ラボ」で LJ / Morse / EAM / Tersoff を切り替え、金属や共有結合に 2 体 LJ だけでは不十分な理由を確認する。',
    ],
    stepsEn: [
      'In the MD lab (NVE mode), increase timestep Δt until total energy drifts/explodes.',
      'Compare long-range RDF g(r) peaks and MSD(t) slope (diffusivity D) between low-T solid and high-T liquid states.',
      'In the Potential Comparison Lab, switch between LJ, Morse, EAM, and Tersoff to see why pairwise LJ fails for metals and directional covalent bonds.',
    ],
    answerJa:
      'Δt が最速振動周期の約 1/10 を超えると離散化誤差で粒子が反発壁へ深くめり込み、エネルギー保存が破れて発散します。固体では g(r) に遠距離まで鋭い結晶ピークが残り MSD は一定値で頭打ちになりますが、液体では g(r) が 1 へ減衰し MSD が時間に対して直線増加（傾き = 6D）します。',
    answerEn:
      'Once Δt exceeds ~1/10 of the fastest vibrational period, particles overshoot into steep repulsive walls and total energy explodes. Solids show sharp long-range g(r) peaks and flat MSD plateaus, whereas liquids decay to g(r) → 1 with linearly growing MSD (slope = 6D).',
  },
  {
    id: 'ws-mc',
    topicJa: 'モンテカルロ (MC / GCMC)',
    topicEn: 'Monte Carlo (MC / GCMC)',
    level: 'beginner',
    targetPage: 'mc',
    titleJa: '課題 3：2D イジング臨界温度 T_c と GCMC 吸着等温線の圧変化',
    titleEn: 'Task 3: Locate the 2D Ising T_c & Observe GCMC Adsorption Isotherms',
    objectiveJa: 'Metropolis 法における温度と相転移（臨界減速）、および GCMC の化学ポテンシャル μ（圧力）による細孔内吸着量変化を検証する。',
    objectiveEn: 'Explore the 2D Ising phase transition near T_c and observe how chemical potential μ (pressure) drives GCMC nanopore uptake.',
    stepsJa: [
      '「MC」ページのイジングラボで温度 T を 1.5（強磁性）、2.27（Onsager 厳密臨界点 T_c）、3.5（常磁性）に設定し、磁化 |M| とドメイン揺らぎの違いを記録する。',
      'GCMC 吸着ラボへ切り替え、化学ポテンシャル μ（または圧力 P）を低圧から高圧へ掃引し、粒子数 N の過渡立ち上がりと平衡吸着等温線を観察する。',
    ],
    stepsEn: [
      'In the MC Ising lab, set T = 1.5 (ferromagnetic), 2.27 (exact Onsager T_c), and 3.5 (paramagnetic) and record |M| and domain fluctuations.',
      'Switch to the GCMC Adsorption Lab, sweep chemical potential μ (pressure) from low to high, and observe transient particle uptake N(step) and the equilibrium isotherm.',
    ],
    answerJa:
      'T < 2.27 では自発磁化 |M| ≈ 1 の秩序相となり、T ≈ 2.27 付近で相関長が増大して大きなドメイン揺らぎ（臨界減速）が現れ、T > 2.27 で無秩序（|M| ≈ 0）へ転移します。GCMC では μ を上げるほど挿入採択率が上がり吸着量が増えますが、細孔満杯（飽和）に近づくと挿入衝突が増えて採択率が急低下します。',
    answerEn:
      'Below T_c ≈ 2.27, spins order (|M| ≈ 1); near T_c, large correlated domains fluctuate slowly (critical slowing down); above T_c, |M| → 0. In GCMC, raising μ increases loading until pore saturation causes insertion overlaps and sharp acceptance-rate drop.',
  },
  {
    id: 'ws-cosmo',
    topicJa: 'COSMO-RS / SAC',
    topicEn: 'COSMO-RS / SAC',
    level: 'beginner',
    targetPage: 'cosmo',
    titleJa: '課題 4：σ-profile の極性パターンから活量係数 γ∞ と液液分相を読む',
    titleEn: 'Task 4: Predict Activity Coefficients γ∞ & Miscibility from σ-Profiles',
    objectiveJa: '水・エタノール・ヘキサンの σ-profile の違いと、自己無撞着 μ_S(σ) から溶解性・共沸・分相が決まる仕組みを実践理解する。',
    objectiveEn: 'Connect σ-profile polarity peaks of water, ethanol, and hexane to self-consistent μ_S(σ), γ∞, and liquid-liquid phase splitting.',
    stepsJa: [
      '「COSMO-RS/SAC」ラボで「水–エタノール（完全混和）」と「水–ヘキサン（二相分離）」を選び、両分子の σ-profile と σ-potential の形を比較する。',
      '「実装体験ワークフロー（COSMO-RS）」を実行し、ベストプラクティス設定と失敗設定（単一配座や不整合汎関数）で計算スコアと誤差がどう変わるか比較する。',
    ],
    stepsEn: [
      'In the COSMO-RS/SAC lab, compare "Water–Ethanol" (miscible) vs. "Water–Hexane" (phase-splitting) σ-profiles and σ-potentials.',
      'Run the COSMO-RS Implementation Workflow Lab and compare Best Practice vs. flawed setups (e.g., mismatched DFT functional or missing conformers).',
    ],
    answerJa:
      'ヘキサンは σ ≈ 0 付近（無極性）のみに鋭いピークを持つのに対し、水は水素結合供与体（σ < −0.0084）と受容体（σ > +0.0084）の両翼に広い分布を持ちます。両者を混ぜると水の強い水素結合を壊すペナルティ（ミスフィット＋HB エネルギー）により ln γ∞ が極めて大きくなり相分離します。また COSMO パラメータは固有の DFT 汎関数・基底に最適化されているため混用厳禁です。',
    answerEn:
      'Hexane peaks narrowly near σ ≈ 0 (nonpolar), whereas water spans strong H-bond donor/acceptor wings (|σ| > 0.0084 e/Å²). Breaking water\'s H-bond network yields huge ln γ∞ and liquid–liquid demixing. Always match the DFT functional/basis strictly to the COSMO-RS/SAC parameterization.',
  },
  {
    id: 'ws-mlip',
    topicJa: '機械学習ポテンシャル (MLIP)',
    topicEn: 'ML Interatomic Potentials (MLIP)',
    level: 'intermediate',
    targetPage: 'mlip',
    titleJa: '課題 5：外挿崩壊の検知とアクティブラーニング修復＋E(3) 対称性検証',
    titleEn: 'Task 5: Fix Extrapolation Collapse via Active Learning & Verify E(3) Equivariance',
    objectiveJa: '静的誤差が小さくても起きる外挿穴（Hole）を Query-by-Committee 不確実性で発見・修復し、回転不変/等変性の重要性を確認する。',
    objectiveEn: 'Detect an unphysical extrapolation hole via Query-by-Committee uncertainty, repair it with DFT labeling, and contrast E(3) equivariance vs. raw coordinates.',
    stepsJa: [
      '「MLIP」ラボ①で初期訓練データが少ない状態の予測曲線とアンサンブル不確実性 σ_F を確認し、不確実性最大の点へ DFT 点を 2–3 回追加して外挿崩壊が消える過程を見る。',
      'ラボ②で分子を回転させ、素朴な座標入力 NN ではエネルギーと力が崩れるのに対し、E(3) 等変モデルではエネルギー不変・力が厳密回転することを確認する。',
    ],
    stepsEn: [
      'In MLIP Lab ①, inspect ensemble uncertainty σ_F in an under-sampled region, then add 2–3 DFT points at max uncertainty to heal the PES hole.',
      'In Lab ②, rotate the molecule and verify that a raw-coordinate NN breaks invariance while an E(3)-equivariant model keeps E invariant and rotates F cleanly.',
    ],
    answerJa:
      'MLIP は訓練範囲外で物理制約のない偽の極小（穴）を作りやすく、MD 中に原子衝突崩壊を起こします。複数モデルの予測分散 σ_F が最大の未踏配置だけを DFT 追加計算するアクティブラーニングにより、最小コストで頑健な PES を構築できます。',
    answerEn:
      'Outside training coverage, MLIPs can form unphysical energy holes that crash MD. Active learning via committee force variance targets only uncertain geometries for DFT labeling, efficiently eliminating extrapolation collapse.',
  },
  {
    id: 'ws-fem',
    topicJa: 'FEM / CFD / マイクロ波',
    topicEn: 'FEM / CFD / Microwave',
    level: 'beginner',
    targetPage: 'fem',
    titleJa: '課題 6：メッシュ粗細・形状による精度差とマイクロ波浸透深さ D_p',
    titleEn: 'Task 6: Mesh Independence & Microwave Penetration Depth Hotspots',
    objectiveJa: 'メッシュ解像度・三角形 vs 四角形要素の違いが解精度に与える影響と、マイクロ波×CFD 連成でのホットスポット緩和を確認する。',
    objectiveEn: 'Quantify discretization error across mesh densities/element shapes and see how convective flow mitigates microwave hotspots.',
    stepsJa: [
      '「FEM」ページのメッシュ比較ラボで「粗・中・細」と「三角形 vs 四角形（構造）」を切り替え、DOF 数と最大誤差の推移を記録する。',
      'マイクロ波×CFD 連成ラボで流速（または攪拌）を 0 から上げたとき、最高温度 T_max と温度ムラ ΔT がどう改善するか観察する。',
      '「実装体験ワークフロー（FEM）」を 5 ステップ完走し、メッシュ独立性検証とソルバー選択（直接法 vs 反復法）の基準を整理する。',
    ],
    stepsEn: [
      'In the FEM Mesh Comparison Lab, toggle Coarse/Medium/Fine and Tri vs. Quad elements, logging DOF count vs. relative error.',
      'In the Microwave × CFD Coupled Lab, raise flow velocity from 0 and note how peak temperature T_max and thermal gradient ΔT respond.',
      'Complete the 5-step FEM Implementation Workflow Lab to review mesh independence and direct vs. iterative solver selection.',
    ],
    answerJa:
      '高誘電率媒質（水）では波長が約 1/9 に縮むため粗いメッシュでは電場ピークを取りこぼします（目安 ≤ λ_m/8）。また静置加熱では浸透深さ D_p の表層や定在波腹に極端なホットスポットが生じますが、適切な対流（CFD 連成）を導入することで温度均一性が劇的に向上します。',
    answerEn:
      'High permittivity (water) compresses wavelength ~9×, causing coarse meshes to miss field peaks (target ≤ λ_m/8). Adding convective flow in coupled microwave–CFD models disperses standing-wave and shallow-D_p hotspots.',
  },
  {
    id: 'ws-ml',
    topicJa: '機械学習 (ML)',
    topicEn: 'Machine Learning (ML)',
    level: 'beginner',
    targetPage: 'ml',
    titleJa: '課題 7：決定境界の比較と L1 (Lasso) vs L2 (Ridge) 正則化の振る舞い',
    titleEn: 'Task 7: Compare Decision Boundaries & L1 (Lasso) vs. L2 (Ridge) Shrinkage',
    objectiveJa: '線形・k-NN・SVM・決定木/RF・MLP の境界形状の違いと、高次多項式過学習に対する L1・L2 正則化の係数挙動の違いを掴む。',
    objectiveEn: 'Contrast inductive biases of linear, k-NN, SVM, tree, and MLP boundaries, and compare L1 sparsity vs. L2 smooth shrinkage.',
    stepsJa: [
      '「ML」ラボ①で非線形データセット（同心円や三日月など）を選び、線形分類・k-NN・RBF-SVM・決定木・MLP の決定境界の滑らかさと正解率を比較する。',
      'ラボ②（正則化）で多項式次数を高くして過学習させた後、L2 (Ridge) と L1 (Lasso) を切り替え、各係数が「0 に近づくだけ（L2）」か「厳密に 0 になる（L1）」かを比較する。',
    ],
    stepsEn: [
      'In ML Lab ①, load a nonlinear dataset (circles/moons) and compare decision-boundary shapes and accuracy across Linear, k-NN, RBF-SVM, Trees, and MLP.',
      'In Lab ② (Regularization), induce high-degree overfitting, then switch between L2 (Ridge) and L1 (Lasso) to contrast smooth shrinkage vs. exact zero weights.',
    ],
    answerJa:
      '決定木は軸平行な階段境界を作り、RBF-SVM や MLP は滑らかな曲線境界を描きます。L2 正則化は多重共線性のある全係数をバランス良く縮小し、L1 正則化は不要特徴量の係数を厳密に 0 に落としてスパース特徴選択を同時達成します。',
    answerEn:
      'Trees carve axis-aligned stepped splits whereas RBF-SVM and MLPs draw smooth nonlinear contours. L2 shrinks collinear weights smoothly, while L1 zeros out irrelevant coefficients for automatic sparse feature selection.',
  },
  {
    id: 'ws-math',
    topicJa: '基礎数学＆統計・最適化',
    topicEn: 'Math, Statistics & Optimization',
    level: 'beginner',
    targetPage: 'math',
    titleJa: '課題 8：条件数 κ による最適化停滞とブロック平均の誤差プラトー',
    titleEn: 'Task 8: Ill-Conditioning in Optimization & Block-Averaging Error Plateaus',
    objectiveJa: '細長い谷（高条件数 κ）での最急降下法 vs BFGS/Adam の収束差と、相関時系列における素朴 SE の危険性を確認する。',
    objectiveEn: 'Compare steepest descent vs. BFGS/Adam in high-κ valleys and see how naive standard error underestimates error bars in correlated trajectories.',
    stepsJa: [
      '「基礎数学＆統計」ラボの最適化タブで条件数 κ を高く設定し、最急降下法（GD）がジグザグ停滞する様子と Momentum / Adam / BFGS の収束ステップ数を比較する。',
      '統計・ブロック平均タブで自己相関時間 τ を大きくし、素朴標準誤差（B = 1）とブロック平均プラトー値（真の誤差）が何倍違うか確認する。',
    ],
    stepsEn: [
      'In the Math & Stats optimization tab, increase condition number κ and compare steepest-descent zig-zagging against Momentum, Adam, and BFGS.',
      'In the Block-Averaging tab, raise autocorrelation time τ and check by what factor naive SE (B = 1) underestimates the true plateau error.',
    ],
    answerJa:
      'κ が大きい細長い谷では最急降下法のステップ幅が急斜面方向に制約されて極端に遅くなりますが、曲率を使う BFGS や適応スケーリングの Adam は素早く収束します。また相関のある MD/MC データでは B = 1 の標準誤差は真の誤差を √g 倍過小評価するため、必ずブロック平均プラトーで確認します。',
    answerEn:
      'High-κ ravines trap steepest descent in zig-zag oscillations, while BFGS curvature and Adam scaling converge rapidly. Correlated MD/MC trajectories shrink naive SE by √g, making block-averaging plateaus mandatory for honest error bars.',
  },
  {
    id: 'ws-neb',
    topicJa: '反応経路探索 (NEB / MetaD)',
    topicEn: 'Reaction Paths (NEB / MetaD)',
    level: 'intermediate',
    targetPage: 'neb',
    titleJa: '課題 9：通常 NEB vs CI-NEB の障壁誤差と WT-MetaD の収束判定',
    titleEn: 'Task 9: Regular NEB vs. CI-NEB Barrier Accuracy & WT-MetaD Convergence',
    objectiveJa: '狭い障壁で通常 NEB が鞍点を外す現象を CI-NEB で解消し、メタダイナミクスでバイアス因子 γ による収束性の違いを体験する。',
    objectiveEn: 'Compare regular NEB vs. Climbing-Image NEB on narrow barriers and test Well-Tempered Metadynamics convergence via bias factor γ.',
    stepsJa: [
      '「反応経路探索」ラボで通常 NEB と CI-NEB を切り替え、最高エネルギーイメージが厳密な 1 次鞍点（勾配 = 0）へ吸い付く違いを観察する。',
      'メタダイナミクスタブでガウス高さ減衰（WT-MetaD）の有無を比較し、非減衰ではオーバーフィリングで振動が止まらないことを確認する。',
    ],
    stepsEn: [
      'In the Reaction Path Lab, toggle regular NEB vs. CI-NEB and verify how the climbing image locks directly onto the exact 1st-order saddle point.',
      'In the Metadynamics tab, compare non-tempered vs. Well-Tempered MetaD and observe how hill-height decay eliminates overfilling oscillations.',
    ],
    answerJa:
      'CI-NEB は最高エネルギーイメージのばね力を切り離し接線力を反転させることで、イメージ数を増やさず厳密鞍点へ収束します。また Eyring 式では障壁 1.36 kcal/mol の誤差で反応速度が 10 倍ズレるため鞍点精度と有限温度 ΔG‡ が不可欠です。WT-MetaD はガウス高さを指数減衰させて滑らかに真の FES へ収束します。',
    answerEn:
      'CI-NEB turns off spring forces on the highest image and inverts its tangent force, locking onto the exact saddle without extra images—vital since 1.36 kcal/mol shifts Eyring rates 10×. WT-MetaD decays hill heights to guarantee smooth FES convergence.',
  },
  {
    id: 'ws-cgmd',
    topicJa: '粗視化 MD (CG-MD / DPD)',
    topicEn: 'Coarse-Grained MD (CG-MD / DPD)',
    level: 'intermediate',
    targetPage: 'cgmd',
    titleJa: '課題 10：DPD の斥力パラメータ Δa（χ）による相分離・ミセル形成',
    titleEn: 'Task 10: Control Phase Separation & Micelle Assembly via DPD Δa (Flory χ)',
    objectiveJa: 'Groot & Warren (1997) の χ–Δa 関係に基づき、異種ビーズ間斥力を変えて均一混合相からラメラ・ミセル相分離へ転移させる。',
    objectiveEn: 'Use Groot & Warren\'s χ–Δa mapping to drive a uniform mixture into micelles or phase-separated domains.',
    stepsJa: [
      '「粗視化 MD」ラボで同種間斥力 a_ii = 25 に対し、異種間斥力 a_ij（または Flory-Huggins χ）を 25 → 40 → 65 へ引き上げ、ドメイン形成と界面張力の変化を観察する。',
      'CG-MD の時間軸が全原子 MD より約 4 倍加速する理由と、原子詳細を取り戻す Backmapping の手順をワークフローラボで確認する。',
    ],
    stepsEn: [
      'In the CG-MD/DPD Lab, raise cross-bead repulsion a_ij (or χ) from 25 → 40 → 65 while keeping a_ii = 25, watching domain coarsening.',
      'Review why CG dynamics run ~4× faster than atomistic MD and trace the soft-core EM → restrained AA-MD Backmapping workflow.',
    ],
    answerJa:
      'DPD では a_ij − a_ii = Δa が大きいほど異種成分間の不親和性（χ ≈ 0.286 Δa at ρ = 3）が強まり、臨界値を超えるとスピノーダル分解やミセル・ラメラ自己組織化が起きます。滑らかなソフトポテンシャルにより大きな Δt（20–40 fs）が使える一方、実時間解釈には約 4 倍の速度スケーリング考慮が必要です。',
    answerEn:
      'Increasing Δa = a_ij − a_ii raises Flory–Huggins χ (≈ 0.286 Δa at ρ = 3), triggering demixing or micelle/lamellar assembly. Soft CG potentials unlock 20–40 fs timesteps but speed up effective dynamics (~4× in Martini).',
  },
  {
    id: 'ws-surrogate',
    topicJa: 'サロゲートモデル発展',
    topicEn: 'Advanced Surrogate Modeling',
    level: 'advanced',
    targetPage: 'surrogate',
    titleJa: '課題 11：POD-ROM モード数 r の圧縮率と Co-Kriging 多忠実度融合',
    titleEn: 'Task 11: POD-ROM Mode Truncation & Multi-Fidelity Co-Kriging Fusion',
    objectiveJa: '少数の POD 空間モードで高次元場を再構成できる限界と、安価な低忠実度モデル＋少数高忠実度モデルの相乗効果を確認する。',
    objectiveEn: 'Explore POD-ROM accuracy vs. retained mode count r and quantify how low-fidelity trends boost scarce high-fidelity Kriging.',
    stepsJa: [
      '「サロゲート発展」ラボで POD モード数 r を 1 → 3 → 6 → 10 と増やし、累積特異値エネルギーと再構成 RMSE の推移を確認する。',
      'Co-Kriging タブで高忠実度データ点がわずか 3–5 点しかない状況を作り、単一忠実度 GPR と多忠実度 Co-Kriging の外挿精度を比較する。',
    ],
    stepsEn: [
      'In the Advanced Surrogate Lab, vary POD mode count r from 1 → 3 → 6 → 10 and record cumulative singular-value energy vs. RMSE.',
      'In the Co-Kriging tab with only 3–5 high-fidelity points, compare single-fidelity GPR against multi-fidelity Co-Kriging.',
    ],
    answerJa:
      '滑らかな拡散・熱場ではわずか 5–8 モードで 99.9% 以上のエネルギーを捕捉でき数千倍の高速化が可能です。また Co-Kriging は低忠実度モデルが大域トレンドを補うため、高忠実度計算予算が極端に少ない領域で圧倒的な誤差低減効果を発揮します（ただし低忠実度との相関が高いことが前提）。',
    answerEn:
      'Smooth diffusive fields capture >99.9% energy in just 5–8 POD modes for 1,000×+ speedups. When high-fidelity budgets are tiny, Co-Kriging leverages correlated low-fidelity trends to slash prediction error dramatically.',
  },
  {
    id: 'ws-piml',
    topicJa: 'Physics-Informed ML (PIML)',
    topicEn: 'Physics-Informed ML (PIML)',
    level: 'advanced',
    targetPage: 'piml',
    titleJa: '課題 12：PINN 勾配病理の修復・HNN のエネルギー保存・SINDy ノイズ耐性',
    titleEn: 'Task 12: Cure PINN Gradient Pathology, Verify HNN Conservation & SINDy Noise',
    objectiveJa: '標準 PINN や黒箱 MLP が物理法則を破る典型的失敗モードを意図的に再現し、PIML の 3 大処方箋（ハード BC/適応重み・HNN・スパース同定）で修復する。',
    objectiveEn: 'Deliberately trigger standard PINN and black-box MLP failure modes, then fix them via hard BCs/adaptive weights, HNNs, and thresholded SINDy.',
    stepsJa: [
      '「PIML」ラボでソフト制約（固定重み）PINN の境界誤差を観察した後、Lagaris ハード BC または Wang 適応重み付けへ切り替えて誤差低減を確認する。',
      '振り子/ばねロールアウトで標準 MLP の位相空間渦巻き崩壊（エネルギー散逸）と HNN の閉軌道エネルギー保存を比較する。',
      'SINDy タブで観測ノイズを上げ、閾値 λ を適切に調整して偽の高次項を消去し真の方程式だけを抽出する。',
    ],
    stepsEn: [
      'In the PIML Lab, observe boundary error under fixed-weight soft PINN, then switch to Lagaris hard BCs or Wang adaptive weighting.',
      'Compare black-box MLP inward phase-space spiral decay against HNN closed energy-conserving orbits.',
      'In the SINDy tab, inject observation noise and tune sparsity threshold λ to prune spurious terms and recover the true governing ODE.',
    ],
    answerJa:
      '固定重み PINN は PDE 勾配が境界勾配を圧倒して自明解へ潰れやすいため、ハード制約や適応重みが不可欠です。HNN はスカラーハミルトニアンを学ぶ構造的帰納バイアスによりエネルギーを長期保存します（ただし散逸系には非保存項の拡張が必要）。SINDy ではノイズ微分増幅への平滑化と適切な閾値 λ 選定が要です。',
    answerEn:
      'Fixed-weight PINNs suffer PDE-vs-BC gradient imbalance cured by hard BCs or adaptive weighting. HNNs guarantee long-term energy conservation via symplectic structure (requiring dissipative extensions if friction exists). SINDy needs denoised derivatives and tuned sparsity threshold λ.',
  },
  {
    id: 'ws-mi',
    topicJa: 'マテリアルズ・インフォマティクス (MI)',
    topicEn: 'Materials Informatics (MI)',
    level: 'intermediate',
    targetPage: 'mi',
    titleJa: '課題 13：ベイズ最適化の獲得関数 (EI / UCB) とデータリーク監査',
    titleEn: 'Task 13: Bayesian Optimization Acquisition (EI/UCB) & Data Leakage Audit',
    objectiveJa: '探索 vs 活用のバランス調整、凸包安定性 E_hull を含む多目的スクリーニング、および実 CSV データでの SHAP 要因解釈を実践する。',
    objectiveEn: 'Balance exploration vs. exploitation in Bayesian optimization, screen with E_hull stability, and interpret tabular predictions with SHAP.',
    stepsJa: [
      '「MI」ラボのベイズ最適化で UCB の κ を 0.2（活用偏重）と 4.0（探索偏重）で比較し、局所解トラップ vs 効率探索の違いを確認する。',
      'CSV MI サンドボックスでサンプル材料データを読み込み、モデル精度・SHAP 特徴寄与・適用領域（Applicability Domain）の警告をチェックする。',
    ],
    stepsEn: [
      'In the MI Bayesian Optimization lab, compare UCB κ = 0.2 (greedy exploitation) vs. κ = 4.0 (broad exploration) to observe local-optimum trapping.',
      'Load a sample materials dataset in the CSV MI Sandbox and inspect model metrics, SHAP feature attributions, and applicability-domain warnings.',
    ],
    answerJa:
      'κ が小さすぎると初期の局所極大ばかり掘り続けて真の最適解を見逃し、大きすぎると収束が遅れます（実務ではパラメータ調整が少ない EI が安定）。また MI では単一物性だけでなく合成可能性（E_hull < 50 meV/atom）と Scaffold/Group 分割によるリーク監査、SHAP による物理的妥当性点検が不可欠です。',
    answerEn:
      'Too-small κ gets trapped in local maxima whereas huge κ wastes evaluations exploring corners (EI offers robust tuning-free balance). Production MI combines target screening with E_hull < 50 meV/atom stability, Scaffold/Group leak-free CV, and SHAP physical auditing.',
  },
];
