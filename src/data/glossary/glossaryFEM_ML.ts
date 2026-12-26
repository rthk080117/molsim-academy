import { GlossaryTerm } from '../../types';

export const GLOSSARY_FEM_ML: GlossaryTerm[] = [
  {
    id: 'mlip',
    term: '機械学習ポテンシャル（MLIP）',
    en: 'Machine Learning Interatomic Potential',
    category: 'MLIP / サロゲート',
    shortDef: 'DFT 計算で得たエネルギー・力・応力を物理対称性付き機械学習モデルに学習させ、第一原理精度の大規模 MD を高速実行する技術。',
    detailDef:
      '機械学習ポテンシャル（MLIP / MLFF）は、DFT の高精度（化学反応や結合組換えを再現可能）と古典力場の線形スケーリング高速性 O(N) の両立を実現する革命的アプローチです。全エネルギーを各原子の局所環境エネルギーの和 E = Σ E_i(G_i) に分解し、力をエネルギーの厳密な自動微分 F_i = -∇_i E として計算することで、任意の原子数へのスケーリングと MD でのエネルギー保存則を保証します。近年は周期表全体を事前学習したユニバーサル基盤モデル（uMLIP：MACE-MP-0, CHGNet 等）が登場し、少量 DFT データでの微調整（Fine-tuning）により実用導入が急速に進んでいます。',
    mechanism:
      '1 回の DFT 計算から 1 個のエネルギー、3N 個の力ベクトル、6 個の応力テンソル成分を同時学習することでデータ効率を劇的に高めます。歴史的には第2世代の手設計不変記述子（Behler-Parrinello 対称関数、SOAP/GAP）から、第3/4世代の長距離静電・非局所電荷移動（4G-HDNNP / QEq）、さらに現代の E(3) 等変メッセージパッシング GNN（NequIP, MACE, Allegro）へと発展しました。',
    practicalTips:
      '「Forces are not Enough（Fu et al., 2023）」が示す通り、静的テストセットの力 RMSE が低くても、未学習の外挿領域に「偽のポテンシャルの穴」があると長時間 MD で構造崩壊を起こします。必ず NVE エネルギー保存、RDF g(r)、拡散係数などの動的検証を行い、Query-by-Committee アクティブラーニングで弱点構造を補うこと、また高温衝突崩壊を防ぐ ZBL 斥力項や分散力不足を補う DFT-D3 補正の併用が実務の要です。',
    examples:
      '全固体電池の Li⁺ 拡散と界面 SEI 分解、不均一触媒上の動的反応経路探索、アモルファス材料・相転移、創薬小分子の精密配座解析。代表ソフト：MACE、NequIP/Allegro、DeePMD-kit、SevenNet、CHGNet、Matlantis (PFP)。',
    formula: 'E_{\\mathrm{total}} = \\sum_{i=1}^{N} E_i(\\mathcal{G}_i), \\qquad \\mathbf{F}_i = -\\nabla_{\\mathbf{r}_i} E_{\\mathrm{total}}, \\qquad \\boldsymbol{\\sigma} = \\frac{1}{V}\\frac{\\partial E_{\\mathrm{total}}}{\\partial \\boldsymbol{\\varepsilon}}',
    formulaNote: '局所環境 G_i から原子エネルギーを予測し、自動微分で保存力とビリアル応力を同時に算出する。',
    relatedIds: ['equivariance', 'active-learning', 'qeq', 'dft', 'md', 'verlet'],
  },
  {
    id: 'equivariance',
    term: 'E(3) 等変性（Equivariance）と物理対称性',
    en: 'E(3) Equivariance & Invariance',
    category: 'MLIP / サロゲート',
    shortDef: '系を 3 次元空間で並進・回転・反転したとき、エネルギーは不変、力やテンソル特徴は同じ変換に従って厳密に回転する性質。',
    detailDef:
      '物理法則は座標系の選び方に依存しません。分子全体を回転行列 R で回転させてもポテンシャルエネルギーは微動だにせず（不変性：Invariance）、各原子に働く力ベクトルや双極子モーメントは分子と一緒に厳密に回転（等変性：Equivariance）する必要があります。生の直交座標 (x, y, z) を素朴にニューラルネットへ入れると回転しただけで予測が崩壊するため、現代の MLIP（NequIP, MACE, PaiNN 等）は 3 次元ユークリッド群 E(3) に対する等変性をネットワークの代数構造自体に組み込んでいます。',
    mechanism:
      '第2世代 MLIP は距離や角度などの「スカラー不変量（ℓ=0）」だけを使いましたが、中間層で方向情報が失われるため幾何学的縮退や多体表現力不足が生じます。E(3) 等変 GNN はノード特徴として球面調和関数に基づく高階テンソル既約表現（ℓ=0 スカラー、ℓ=1 ベクトル、ℓ=2 2階テンソル…）を保持し、相対方向ベクトルの球面調和関数 Y_ℓ^m(r̂_ij) と Clebsch-Gordan テンソル積で結合することで、方向情報を保ったまま厳密に対称性を満たすメッセージパッシングを実現します。',
    practicalTips:
      '等変アーキテクチャは回転データ拡張を一切必要とせず、従来の不変モデルと比べて 1〜3 桁少ない DFT 訓練データで化学精度に到達できます（Batzner et al., 2022）。ただし高階テンソル積（ℓ_max = 2, 3）は計算コストが増えるため、推論速度と精度のバランスを見て ℓ_max = 1〜2 を選び、MACE のように 2 層＋高次多体展開で受容野をコンパクトに保つ設計が大規模並列 MD では有利です。',
    examples:
      'NequIP、MACE、Allegro、PaiNN、EquiformerV2、SevenNet。体験ラボ「MLIP ② 物理対称性・カットオフ盲点」で分子回転時の等変力 vs 素朴座標 NN の崩壊を比較体験できます。',
    formula: 'E(\\mathbf{R}\\mathbf{r} + \\mathbf{t}) = E(\\mathbf{r}), \\qquad \\mathbf{F}(\\mathbf{R}\\mathbf{r} + \\mathbf{t}) = \\mathbf{R}\\,\\mathbf{F}(\\mathbf{r})',
    formulaNote: '任意の直交回転・反転行列 R ∈ O(3) と並進ベクトル t ∈ ℝ³ に対してエネルギーは不変、力ベクトルは等変。',
    relatedIds: ['mlip', 'active-learning', 'qeq', 'neural-network'],
  },
  {
    id: 'active-learning',
    term: 'アクティブラーニング（Query-by-Committee）',
    en: 'Active Learning for MLIP',
    category: 'MLIP / サロゲート',
    shortDef: 'モデルの予測不確実性が高い未知配置だけを自律抽出して DFT 計算し、最小コストで外挿崩壊を防ぐ反復学習ループ。',
    detailDef:
      'MLIP 開発の最大のボトルネックは高価な DFT 教師データの作成コストと、長時間 MD 中に未知の原子配置（外挿領域）へ踏み込んで崩壊するリスクです。アクティブラーニング（能動学習）では、初期 MLIP を使って高温 MD や反応探索を高速実行しながら「モデル同士の意見が割れる（＝自信がない）構造」だけを自動検知し、その構造だけを DFT でラベル付けして再学習するサイクルを回します。これにより網羅的な AIMD 計算の 1/10〜1/100 の計算コストで堅牢なポテンシャルを構築できます。',
    mechanism:
      '最も普及している不確実性定量化手法が Query-by-Committee（アンサンブル法）です。初期重みや訓練データ分割が異なる M 個（通常 3–5 個）の MLIP を訓練し、MD の各ステップで各原子 i の力の予測分散 σ_{F,i} を監視します。カーネル型 MLIP（GAP / FLARE）ではガウス過程の事後分散から単一モデルで解析的に不確実性を算出できます。',
    practicalTips:
      '重要な実務テクニックは「下限閾値 σ_low と上限閾値 σ_high の 2 重ゲート」です。σ_F < σ_low は既知領域なのでスキップし、σ_low < σ_F < σ_high の「ほどよく未知な構造」だけを DFT へ送ります。σ_F > σ_high はすでに原子がめり込んで崩壊した非物理構造（DFT も収束しない）である可能性が高いため除外し、崩壊直前のフレームを拾うのが鉄則です。',
    examples:
      'DP-GEN（DeePMD 向け自動アクティブラーニング基盤）、FLARE（オンザフライ GP-MLIP 学習）、MACE アンサンブル監視。体験ラボ「MLIP ①」で不確実性最大の点を自動追加して MD 崩壊を直す体験ができます。',
    formula: '\\sigma_{F,i} = \\sqrt{\\frac{1}{M}\\sum_{m=1}^{M} \\left\\| \\mathbf{F}_i^{(m)} - \\bar{\\mathbf{F}}_i \\right\\|^2}, \\qquad \\sigma_{\\mathrm{low}} < \\max_i \\sigma_{F,i} < \\sigma_{\\mathrm{high}}',
    formulaNote: 'M 個のアンサンブルモデル間の力予測標準偏差。一定ウィンドウ内の構造だけを自動選別して DFT 計算する。',
    relatedIds: ['mlip', 'gpr', 'bayesian-opt', 'dft'],
  },
  {
    id: 'qeq',
    term: '電荷平衡法（QEq）と第4世代 MLIP（4G-HDNNP）',
    en: 'Charge Equilibration & 4G-HDNNP',
    category: 'MLIP / サロゲート',
    shortDef: '環境依存の電気陰性度から系全体の部分電荷分布を大域的に解き、長距離静電と非局所電荷移動を記述する次世代枠組み。',
    detailDef:
      '第2世代までの純粋な局所 MLIP はカットオフ半径 r_c（通常 5–6 Å）以内の近傍情報のみに依存するため、イオン結晶・電解液界面・電極表面・遠方ドープ欠陥などで起こる「r_c を超えた長距離静電相互作用（1/r）」や「分子・界面をまたいだ非局所的な電荷移動（酸化還元）」を原理的に表現できません。第4世代 HDNNP（4G-HDNNP, Ko et al., 2021）は、ニューラルネットで各原子の局所電気陰性度 χ_i を学習し、大域的な電荷平衡法（QEq）を解くことでこの壁を突破しました。',
    mechanism:
      'QEq では、各原子の電荷エネルギー（電気陰性度 χ_i q_i + 化学硬度 ½J_i q_i²）と全原子間のガウス遮蔽静電エネルギー E_elec(q) の和を、総電荷保存制約 Σ q_i = Q_tot の下で最小化する線形連立方程式を解きます。得られた大域電荷 q_i は、長距離静電エネルギーの計算に使われるだけでなく、短距離エネルギー NN の追加入力にも渡されるため、局所結合強度が酸化状態の変化に応じて正しく切り替わります。',
    practicalTips:
      '非局所電荷移動が不要な中性共有結合系や金属バルクでは第2世代や等変 GNN 単体で十分高速ですが、①異なる総電荷状態（中性 vs カチオン/アニオン）を同一モデルで扱う系、②金属酸化物クラスターや担持触媒の電荷移動、③電気化学二重層・固体電解質界面では 4G-HDNNP や Ewald Message Passing などの長距離対応 MLIP が威力を発揮します。なお QEq の連立方程式求解には O(N³)〜反復法 O(N log N) の追加コストがかかります。',
    examples:
      'NaCl クラスターの帯電欠陥、Au クラスター担持 MgO 表面での電荷移動、長鎖共役分子の置換基効果（Ko et al., 2021）。体験ラボ「MLIP ②」で遠方 Li⁺ イオンに対する局所モデルの盲点を確認できます。',
    formula: 'E_{\\mathrm{QEq}}(\\mathbf{q}) = E_{\\mathrm{elec}}(\\mathbf{q}) + \\sum_{i=1}^{N}\\left(\\chi_i(\\mathcal{G}_i)q_i + \\frac{1}{2}J_i q_i^2\\right) \\to \\min_{\\sum q_i = Q_{\\mathrm{tot}}}',
    formulaNote: 'χ_i は局所環境から NN 予測される電気陰性度、J_i は元素固有の化学硬度、Q_tot は系全体の総電荷。',
    relatedIds: ['mlip', 'equivariance', 'dft'],
  },
  {
    id: 'fem',
    term: '有限要素法（FEM）',
    en: 'Finite Element Method',
    category: 'FEM / CFD / 電磁波',
    shortDef: '複雑な形状の計算領域を微小要素（メッシュ）に分割し、偏微分方程式の弱形式を連立方程式として解く連続体解析手法。',
    detailDef:
      '有限要素法（FEM）は、分子スケールを超えたミリメートル〜メートル規模の装置・製品を連続体として扱い、流体（CFD）・電磁波（マイクロ波）・伝熱・構造力学・電気化学・物質輸送などの偏微分方程式（PDE）を解く汎用数値手法です。差分法（FDM）と異なり非構造三角形・四面体メッシュで任意の曲面・複雑反応器形状を正確に表現でき、さらに複数物理の支配方程式を同一メッシュ上で直接連成（マルチフィジックス解析）できる点が COMSOL Multiphysics 等の最大の強みです。',
    mechanism:
      '①元の強形式 PDE に試験関数 v を掛けて領域積分し、部分積分（グリーンの定理）で微分階数を下げた「弱形式（変分形式）」を導出→②領域を有限要素に分割し、各要素内で解を区分多項式（Lagrange 要素や電磁波用 Nédélec 辺要素）で近似→③各要素の局所剛性行列を全体へ足し合わせて巨大な疎行列方程式 K u = f（非線形なら Newton-Raphson 反復）を直接法（MUMPS/PARDISO）または反復法（GMRES/AMG）で解きます。',
    practicalTips:
      'FEM の信頼性は「メッシュ品質とメッシュ独立性検証」にかかっています。急峻な勾配が生じる場所（CFD の壁面境界層、マイクロ波の浸透深さ表層、鋭角エッジ）には局所的に細かい境界層メッシュを切り、メッシュを 2 倍細かくしても主要評価量（最高温度・ΔP・S₁₁ 等）が 1–2% 以内で変わらないことを確認します。また、連続体解析に不可欠な物性値（粘度・複素誘電率・熱伝導率）を DFT/MD/COSMO-RS から供給するのがマルチスケール連携の核心です。',
    examples:
      'マイクロ波化学反応器の電磁波×伝熱×CFD 連成設計、リチウムイオン電池セルの電気化学-熱連成、半導体ヒートシンク冷却、構造応力解析。代表ソフト：COMSOL Multiphysics、Ansys、FEniCSx、Elmer FEM、FreeFEM。',
    formula: '\\int_{\\Omega} \\nabla v \\cdot (k \\nabla u)\\,d\\Omega = \\int_{\\Omega} v f\\,d\\Omega + \\int_{\\partial\\Omega_N} v g\\,d\\Gamma \\;\\Longrightarrow\\; \\mathbf{K}\\mathbf{u} = \\mathbf{f}',
    formulaNote: '弱形式では 2 階微分が 1 階微分に下がり、ノイマン境界条件（熱流束 g など）が自然境界条件として右辺に現れる。',
    relatedIds: ['fem-mesh', 'fem-solver', 'cfd', 'microwave-heating', 'reynolds', 'waveguide', 'surrogate', 'pinns'],
  },
  {
    id: 'fem-mesh',
    term: '有限要素メッシュ・境界層（y⁺）・要素品質（GCI）',
    en: 'FEM Mesh, Boundary Layer & Mesh Convergence',
    category: 'FEM / CFD / 電磁波',
    shortDef: '解析領域を有限個の微小要素（三角形・四面体・六面体・プリズム）へ分割する計算格子。解の精度と計算時間を直接左右する。',
    detailDef:
      '有限要素法（FEM）では、連続的な形状を有限個の要素（メッシュ）に離散化し、各要素内の節点や辺上で解を多項式近似します。メッシュが粗すぎると急峻な速度勾配・温度勾配・電磁波波形を取りこぼして大きな離散化誤差が生じ、逆に全域を無闇に細かくすると自由度（DOF）が 3 次元で h⁻³ で爆発しメモリ不足・計算不能になります。物理現象が急変する領域（CFD の壁面境界層やマイクロ波の浸透深さ表層・鋭角エッジ）だけに局所細分割する設計力が FEM エンジニアの腕の見せ所です。',
    mechanism:
      '形状適合性の高い「非構造メッシュ（三角形・四面体）」と、精度・メモリ効率に優れる「構造メッシュ（四角形・六面体）」、および壁面近傍へ極薄の層を積む「境界層プリズムメッシュ」を組み合わせます。メッシュ品質は歪度（Skewness：正三角形/正四面体からの崩れ）、アスペクト比（縦横比）、ヤコビアン（要素の反転有無、負なら計算不能）で厳密管理します。',
    practicalTips:
      '①CFD 乱流では壁面第 1 層厚さを無次元壁距離 y⁺ に合わせます（壁関数なし低 Re 型 SST なら y⁺ < 1、壁関数あり k-ε なら 30 < y⁺ < 300）。②マイクロ波・電磁波 FEM では誘電体内の短縮波長 λ_m = λ₀/√ε\' に対して 1 波長あたり最低 6〜10 要素（h ≤ λ_m/8）、かつ表皮深さ δ 内に 3 層以上を切るのが鉄則です。③必ず粗・中・細の 3 メッシュで主要出力を比較するメッシュ独立性検証（GCI）を実施します。',
    examples:
      'COMSOL の物理制御メッシュ（流体境界層自動生成）、Gmsh、Netgen、Ansys Meshing、Salome。',
    formula: 'h_{\\mathrm{EM}} \\le \\frac{\\lambda_0}{8\\sqrt{\\varepsilon\'}}, \\qquad y^+ = \\frac{\\rho u_\\tau y}{\\mu}, \\qquad \\mathrm{DOF}_{3\\mathrm{D}} \\propto h^{-3} p^3',
    formulaNote: 'h は要素サイズ、p は基底関数多項式次数（h-細分割 vs p-高次化）。3 次元では h を半分にするだけで自由度が 8 倍に増える。',
    relatedIds: ['fem', 'fem-solver', 'cfd', 'microwave-heating', 'reynolds'],
  },
  {
    id: 'fem-solver',
    term: 'FEM ソルバー（直接法 MUMPS vs 反復法 GMRES/AMG・連成解法）',
    en: 'FEM Linear, Nonlinear & Coupled Solvers',
    category: 'FEM / CFD / 電磁波',
    shortDef: '離散化された巨大な疎行列方程式 Ku = f や非線形連成系を高速・安定に求解する数値計算エンジン群。',
    detailDef:
      'FEM のアセンブリで生成される剛性行列 K は、数万〜数千万次元に及ぶ巨大な「疎行列（ほとんどがゼロの行列）」です。これをどう解くかがソルバー（Solver）の役割であり、①線形ソルバー（直接法 vs 反復法＋予条件付け）、②非線形ソルバー（Newton-Raphson 法・ダンピング）、③マルチフィジックス連成解法（完全連成 Monolithic vs 分離解法 Segregated）、④時間発展ソルバー（陰解法 BDF vs 陽解法）の 4 層で設計されます。',
    mechanism:
      '直接法（MUMPS, PARDISO, SPOOLES）は疎行列 LU / Cholesky 分解を厳密実行するため、悪条件行列（高コントラスト物性・強連成・電磁波ヘルムホルツ）でも圧倒的に頑健ですが、3D 大規模問題ではフィルインによりメモリ消費が O(DOF^1.5〜2) で急増します。一方、反復法（対称正定値向け CG、非対称 CFD/RF 向け GMRES / BiCGSTAB）はメモリ消費が O(DOF) と小さく数百万自由度に対応できますが、収束させるには代数マルチグリッド（AMG）や不完全 LU 分解（ILU）などの強力な「予条件付け（Preconditioner）」が不可欠です。',
    practicalTips:
      '①まず 2D や数十万 DOF 以下の 3D 問題では「直接法（MUMPS / PARDISO）」が最もトラブルが少なく高速です。②メモリ不足になったら「GMRES + AMG（または幾何マルチグリッド GMG）」へ切り替えます。③マイクロ波×伝熱×CFD のような強非線形連成で Newton 法が発散するときは、完全連成（Fully Coupled）から物理ごとに交互更新する分離解法（Segregated）へ切り替えたり、電力・流速を 0 から段階的に上げる「補助掃引（Continuation / Ramping）」を使うのが COMSOL 実務の王道です。',
    examples:
      '直接法：MUMPS、Intel PARDISO、UMFPACK、SuperLU。反復法＆予条件付け：PETSc（GMRES / CG / Hypre BoomerAMG）、Trilinos、COMSOL 自動ソルバー。',
    formula: '\\mathbf{J}(\\mathbf{u}^{(k)})\\,\\Delta\\mathbf{u}^{(k)} = -\\mathbf{R}(\\mathbf{u}^{(k)}), \\qquad \\mathbf{u}^{(k+1)} = \\mathbf{u}^{(k)} + \\alpha_k \\Delta\\mathbf{u}^{(k)}',
    formulaNote: '非線形 FEM の Newton-Raphson 反復。J = ∂R/∂u は接線ヤコビアン行列、α_k ∈ (0, 1] は収束を安定化させるダンピング係数。',
    relatedIds: ['fem', 'fem-mesh', 'cfd', 'microwave-heating', 'surrogate'],
  },
  {
    id: 'cfd',
    term: 'CFD（数値流体力学）',
    en: 'Computational Fluid Dynamics',
    category: 'FEM / CFD / 電磁波',
    shortDef: 'Navier-Stokes 方程式と連続の式を数値的に解き、液体・気体の速度場・圧力場・混合・対流熱輸送を予測する手法。',
    detailDef:
      'CFD（Computational Fluid Dynamics）は、質量保存（連続の式）・運動量保存（Navier-Stokes 方程式）・エネルギー保存の 3 つの保存則を有限体積法（FVM）や有限要素法（FEM）で離散化して解く流体シミュレーション技術です。化学反応器の混合効率・滞留時間分布（RTD）・圧力損失 ΔP・熱交換・マイクロ波加熱時のホットスポット緩和など、プロセス設計とスケールアップに不可欠なツールです。',
    mechanism:
      '非圧縮性ニュートン流体では、未知数である速度ベクトル u と圧力 p が連続の式 ∇·u = 0 で強く結合しています。FEM で単純な同次補間（速度・圧力とも 1 次要素）を使うと圧力が市松模様に激しく振動するため、LBB（inf-sup）条件を満たす Taylor-Hood 要素（速度 2 次 P2・圧力 1 次 P1）や PSPG 安定化法を用います。さらに高流速の移流優勢流れでの数値振動を抑えるために SUPG（流線風上）安定化法を組み合わせます。',
    practicalTips:
      'まずレイノルズ数 Re = ρUL/μ を見積もり、層流モデルで十分か乱流モデル（RANS: k-ε / k-ω SST、あるいは LES）が必要かを判定します。平行平板層流では ΔP = 12μLU/H²（円管では ΔP = 32μLU/D²）となり、流路径を半分にすると圧力損失が 4 倍（流量一定なら 16 倍）に跳ね上がる点に注意が必要です。また、非ニュートン流体（高分子溶融体・スラリー）や温度依存粘度 μ(T) では伝熱との強連成が重要です。',
    examples:
      'フローマイクロリアクターの混合・圧力損失設計、マイクロ波連続流反応器の対流冷却、攪拌槽・気泡塔のスケールアップ、空力・冷却設計。代表ソフト：OpenFOAM、COMSOL CFD、Ansys Fluent、SU2。',
    formula: '\\nabla \\cdot \\mathbf{u} = 0, \\qquad \\rho\\left(\\frac{\\partial \\mathbf{u}}{\\partial t} + (\\mathbf{u}\\cdot\\nabla)\\mathbf{u}\\right) = -\\nabla p + \\mu\\nabla^2\\mathbf{u} + \\mathbf{f}',
    formulaNote: '左辺第2項が非線形移流項（慣性力）、右辺第2項が粘性拡散項。両者の比がレイノルズ数 Re を決める。',
    relatedIds: ['fem', 'reynolds', 'microwave-heating', 'surrogate', 'fno'],
  },
  {
    id: 'reynolds',
    term: 'レイノルズ数（Re）と層流・乱流（RANS）',
    en: 'Reynolds Number & Turbulence (RANS)',
    category: 'FEM / CFD / 電磁波',
    shortDef: '流体の慣性力と粘性力の比を表す無次元数。滑らかな層流か、渦が激しく混合する乱流かを判定する最重要指標。',
    detailDef:
      'レイノルズ数 Re = ρUL/μ は、流体力学における最も基本的な無次元数です。Re が小さいときは粘性力が支配的で流体層が整然と滑る「層流（Laminar flow）」となり、速度分布は放物線型（ハーゲン＝ポアズイユ流）を描きます。Re が臨界値（円管内流では Re ≈ 2,300、平行平板では Re ≈ 2,000〜2,800）を超えると微小擾乱が増幅して大小無数の 3 次元渦が渦巻く「乱流（Turbulent flow）」へ遷移し、断面速度分布は平坦化（1/7 乗則など）する一方、混合・熱伝達と壁面摩擦損失が劇的に増大します。',
    mechanism:
      '乱流の最小渦（コルモゴロフ長 η_K ~ L Re^(-3/4)）まで直接解像する DNS は計算量が Re^(9/4)〜Re³ で爆発するため、産業 CFD では速度を時間平均＋揺らぎに分解する RANS（Reynolds-Averaged Navier-Stokes）方程式が標準です。ここで現れる未知のレイノルズ応力を渦粘性係数 μ_t でモデル化するのが k-ε モデルや、壁面近傍と主流域の両方に強い k-ω SST モデルです。非定常な大規模渦構造が必要な場合は中間の LES（Large Eddy Simulation）を用います。',
    practicalTips:
      '乱流 CFD で最も多いミスが壁面メッシュ（無次元壁距離 y⁺）の不整合です。壁関数（Wall Function）を使う高 Re 型 k-ε モデルでは第 1 層セルを 30 < y⁺ < 300 に置く必要があり、逆に境界層を壁面まで直接解く低 Re 型 k-ω SST では y⁺ ≈ 1 未満に極薄境界層メッシュを切ります。また、Re ≪ 1 のマイクロ流体や高粘度グリセリンでは慣性項が無視できるストークス流れとなります。',
    examples:
      'マイクロリアクター（Re ≈ 1–100、層流拡散律速）、配管・熱交換器（Re > 10⁴、乱流熱伝達促進）、高粘度ポリマー押出（Re < 10⁻²）。体験ラボ「FEM ① CFD 単体」でグリセリン低 Re〜RANS 高 Re の違いを確認できます。',
    formula: '\\mathrm{Re} = \\frac{\\rho U L}{\\mu} = \\frac{U L}{\\nu}, \\qquad \\Delta P_{\\text{2D層流}} = \\frac{12\\mu L U}{H^2}',
    formulaNote: 'ρ は密度、U は代表流速、L（または水力直径 D_h）は代表長さ、μ は動的粘度、ν = μ/ρ は動粘度。',
    relatedIds: ['cfd', 'fem', 'fno', 'surrogate'],
  },
  {
    id: 'microwave-heating',
    term: '誘電損失とマイクロ波浸透深さ D_p',
    en: 'Dielectric Loss & Penetration Depth',
    category: 'FEM / CFD / 電磁波',
    shortDef: 'マイクロ波電場中で極性物質が電磁エネルギーを熱に変える効率（ε\'\', tan δ）と、電力が 1/e（約 37%）に減衰する距離 D_p。',
    detailDef:
      '2.45 GHz（ISM 帯）などのマイクロ波加熱では、外部から熱伝導で温める従来加熱と異なり、振動する電場 E に分子の永久双極子が追従しようとして生じる配向緩和摩擦（誘電損失）およびイオンの往復運動（オーム損）によって物質の内部から直接発熱（体積発熱）します。この特性は複素比誘電率 ε* = ε\' - j ε\'\'_eff で完全に記述され、実部 ε\' が電場エネルギーの蓄えやすさ（および媒質内波長短縮）、虚部 ε\'\'_eff が熱への変換しやすさを表します。',
    mechanism:
      '周波数領域 Maxwell 方程式（複素ヘルムホルツ方程式）から空間内の電場分布 E(r) を解くと、時間平均の体積発熱密度は Q = ½ ω ε₀ ε\'\'_eff |E|² で求まります（ここで ε\'\'_eff = ε\'\'_dip + σ/(ωε₀)）。電場が媒質内部へ進むにつれ減衰定数 α で指数関数的に弱まり、電力（∝ |E|²）が表面の 1/e（約 36.8%）に落ちる深さが浸透深さ D_p = 1/(2α) です（電場振幅が 1/e になる表皮深さ δ = 1/α のちょうど半分！）。',
    practicalTips:
      'スケールアップの最大の罠が D_p です。2.45 GHz の常温純水は D_p ≈ 1.4–1.8 cm、食塩水などイオン導電率 σ が高い溶液は D_p が数 mm 以下まで縮むため、大型バッチ反応器（直径 30 cm 等）では表面数 cm しか加熱されず中心が冷たいままになります（この解決策が細管フロー反応器＋CFD 連成や 915 MHz 低周波化）。逆にヘキサン・トルエンなど無極性溶媒は tan δ ≈ 0 でマイクロ波が素通りしてほぼ発熱しません。',
    examples:
      'マイクロ波有機合成・触媒加熱、食品加熱・乾燥、セラミックス急速焼結、フロー化学反応器の選択的急速昇温。体験ラボ「FEM ② マイクロ波単体」「③ 連成」で D_p・表皮効果・ホットスポットを体験できます。',
    formula: 'Q_{\\mathrm{rh}} = \\frac{1}{2}\\omega\\varepsilon_0\\left(\\varepsilon\'\' + \\frac{\\sigma}{\\omega\\varepsilon_0}\\right)|\\mathbf{E}|^2, \\qquad D_p = \\frac{1}{2\\alpha} = \\frac{c}{2\\pi f \\sqrt{2\\varepsilon\'\\left(\\sqrt{1+\\tan^2\\delta}-1\\right)}}',
    formulaNote: 'ω = 2πf は角周波数、tan δ = ε\'\'_eff / ε\' は誘電正接（損失角）、σ はイオン導電率。',
    relatedIds: ['waveguide', 'fem', 'cfd', 'cosmo', 'surrogate'],
  },
  {
    id: 'waveguide',
    term: '導波管遮断周波数と Sパラメータ（S₁₁ / S₂₁）',
    en: 'Waveguide Cutoff & S-Parameters',
    category: 'FEM / CFD / 電磁波',
    shortDef: '導波管を電磁波が伝播できる下限周波数 f_c と、ポート間の電力反射（S₁₁）・透過（S₂₁）を定量化する高周波指標。',
    detailDef:
      'マイクロ波加熱装置や高周波回路では、電力をマグネトロン・半導体発振器から反応器キャビティへ効率よく届けるために金属製の矩形導波管（2.45 GHz では標準 WR-340、幅 a = 86.36 mm）を用います。導波管内では金属壁境界条件により基本モード TE₁₀ に下限周波数（遮断周波数 f_c = c/(2a)）が存在し、f < f_c の波は伝播できず入口から指数関数的に減衰するエバネッセント波となって全反射されます。また、システム全体の整合効率は散乱行列（S パラメータ）で評価します。',
    mechanism:
      'ポート 1 からの入射波に対する反射波の複素振幅比が S₁₁（反射係数）、ポート 2 への透過波の比が S₂₁（透過係数）です。エネルギー保存則より、反射率 R = |S₁₁|²、透過率 T = |S₂₁|²、試料に吸収されて熱になった割合 A = 1 - R - T となります。また反射による定在波の強さは電圧定在波比 VSWR = (1+|S₁₁|)/(1-|S₁₁|) で表され、完全整合時に S₁₁ = 0（リターンロス -∞ dB）、VSWR = 1 となります。',
    practicalTips:
      '電子レンジのドア窓にある小さな金属メッシュ穴は、2.45 GHz（波長 12.2 cm）に対して f ≪ f_c の超細導波管アレイとして働くため、可視光を通しつつマイクロ波をエバネッセント減衰で完全遮蔽できます。一方、マイクロ波反応器設計では、試料の誘電率 ε\' が高いと界面で強く反射（例：水単体スラブで R ≈ 69%）され発振器を傷めるため、3 スタブチューナや反応器位置調整で |S₁₁| < -10 dB（反射 10% 未満）へインピーダンス整合させます。',
    examples:
      'WR-340 導波管（f_c = 1.736 GHz → 2.45 GHz を単一 TE₁₀ モードで伝送）、COMSOL RF モジュールでのポート境界条件・S パラメータ掃引最適化。体験ラボ「FEM ② マイクロ波単体」で導波管遮断を直接実験できます。',
    formula: 'f_c = \\frac{c}{2a}, \\qquad R = |S_{11}|^2, \\quad T = |S_{21}|^2, \\quad A = 1 - R - T, \\qquad \\mathrm{VSWR} = \\frac{1+|S_{11}|}{1-|S_{11}|}',
    formulaNote: 'a は矩形導波管の広幅寸法。リターンロスは RL = -20 log₁₀|S₁₁| [dB] で表される。',
    relatedIds: ['microwave-heating', 'fem', 'surrogate'],
  },
  {
    id: 'surrogate',
    term: 'サロゲートモデル（代理モデル）',
    en: 'Surrogate Model / Metamodel',
    category: 'MLIP / サロゲート',
    shortDef: '計算負荷の重い FEM・CFD・分子計算を機械学習や縮小次数モデルで高速近似し、数ミリ秒で予測・逆設計・最適化を行うモデル。',
    detailDef:
      '詳細な 3D マルチフィジックス FEM（マイクロ波×CFD 連成など）や MD 計算は 1 ケースに数時間〜数日かかるため、設計パラメータを何千通りも変えて最適化したりリアルタイム制御（デジタルツイン）に使うのは困難です。サロゲートモデル（代理モデル／メタモデル）は、まず数十〜数百点の代表的な高精度シミュレーションを実験計画法（ラテン超方格サンプリング LHS 等）で実行し、その入出力関係をガウス過程回帰・GBDT・ニューラルネット・FNO 等に学習させることで、物理シミュレーションの数千〜数百万倍の速さで予測と逆設計を可能にします。',
    mechanism:
      '用途に応じて 2 系統に分かれます：①スカラ出力サロゲート（入力：流速・電力・誘電率 → 出力：最高温度・ΔP・収率）には GPR や GBDT・MLP が使われ、ベイズ最適化と組んで逆設計に威力を発揮します。②空間場出力サロゲート（入力：形状・物性 → 出力：2D/3D 温度場・速度場全体）には POD-ROM（固有直交分解）、PINNs、ニューラルオペレータ（FNO / DeepONet）が使われます。',
    practicalTips:
      'サロゲートモデルも機械学習である以上、学習パラメータ範囲外の「外挿」には弱い点に注意が必要です。実務では①最初に全探索空間の境界と内部を LHS/Sobol 列で偏りなくサンプリングする、②GPR などで不確実性 σ も同時予測する、③サロゲートが見つけた最適候補点は必ず元の高精度 FEM / DFT で最終検算（検証＆追加学習）する「アクティブ・サロゲート最適化」が鉄則です。',
    examples:
      'マイクロ波反応器のホットスポット最小化逆設計、電池電極の多孔構造最適化、化学プラントのリアルタイムデジタルツイン。体験ラボ「FEM ④ サロゲートモデル」で数ミリ秒の逆設計探索を体験できます。',
    formula: '\\hat{y}(\\mathbf{x}) \\approx f_{\\mathrm{FEM}}(\\mathbf{x}), \\qquad \\mathbf{x}^* = \\arg\\min_{\\mathbf{x} \\in \\mathcal{X}} \\mathcal{J}\\!\\left(\\hat{y}(\\mathbf{x})\\right)',
    formulaNote: '高コストな物理モデル f_FEM を高速代理モデル ŷ に置き換え、目的関数 J（温度ムラ最小・収率最大など）を瞬時に最適化する。',
    relatedIds: ['pinns', 'fno', 'gpr', 'bayesian-opt', 'fem', 'cfd'],
  },
  {
    id: 'pinns',
    term: 'PINNs（物理情報ニューラルネットワーク）',
    en: 'Physics-Informed Neural Networks',
    category: 'MLIP / サロゲート',
    shortDef: '教師データ誤差に加えて、支配偏微分方程式（PDE）の残差と境界・初期条件を自動微分で評価し損失関数に組み込む深層学習手法。',
    detailDef:
      '2017–2019 年に Raissi, Perdikaris, Karniadakis らによって体系化された PINNs は、時空間座標 (x, t) を入力して物理場 u(x, t)（温度・速度・電場など）を出力するニューラルネットワークに対し、「観測データへの適合」だけでなく「物理の支配方程式（Navier-Stokes、熱伝導、Maxwell 等）を満たしているか」を損失関数で直接ペナルティ化する手法です。メッシュ生成が不要（メッシュフリー）であり、特にスパースでノイズを含む実験計測データから未知の物性値（粘度・拡散係数・誘電率）を逆推定する「逆問題」で圧倒的な強みを発揮します。',
    mechanism:
      'ネットワーク出力 û_θ(x, t) に対し、PyTorch / JAX 等の自動微分（Automatic Differentiation）を用いて ∂û/∂t、∇û、∇²û などを解析的に厳密評価し、PDE 残差 R(x,t) = N[û_θ] - f を多数のコロケーション点（選点）上で 2 乗平均して L_PDE とします。L_total = L_data + λ_PDE L_PDE + λ_BC L_BC + λ_IC L_IC を Adam＋L-BFGS で最小化します。',
    practicalTips:
      '順問題（既知の条件から PDE を 1 回解くだけ）では依然として成熟した FEM / FVM ソルバーの方が高速・高精度な場合が多いです。PINNs が真価を発揮するのは①実験センサーデータと物理方程式を融合するデータ同化・逆問題、②複数パラメータ条件を一括学習するパラメトリック代理モデルです。また、L_data と L_PDE の勾配スケールが大きく異なって学習が停滞する「勾配病理」が起きやすいため、無次元化と適応的重み調整（NTK 重み付け等）が成功の鍵です。',
    examples:
      '限られた熱電対データからの反応器内 3D 温度場再構成と未知熱伝達係数の逆推定、血管内血流の MRI データ同化、DeepXDE / NVIDIA Modulus による物理制約付き学習。',
    formula: '\\mathcal{L}(\\theta) = \\mathcal{L}_{\\mathrm{data}} + \\lambda_{\\mathrm{PDE}} \\frac{1}{N_r}\\sum_{k=1}^{N_r}\\left|\\mathcal{N}[\\hat{u}_\\theta(\\mathbf{x}_k, t_k)]\\right|^2 + \\lambda_{\\mathrm{BC}}\\mathcal{L}_{\\mathrm{BC}}',
    formulaNote: 'N[u] = 0 が支配偏微分方程式。自動微分で高階空間・時間微分をメッシュなしで直接評価できる。',
    relatedIds: ['surrogate', 'fno', 'fem', 'cfd', 'neural-network'],
  },
  {
    id: 'fno',
    term: 'ニューラルオペレータ（FNO / DeepONet）',
    en: 'Fourier Neural Operator',
    category: 'MLIP / サロゲート',
    shortDef: '境界条件や物性分布という「関数」から PDE の解場という「関数」への写像を直接学習する、解像度非依存の深層サロゲート。',
    detailDef:
      '通常の CNN や MLP が固定メッシュ上の有限次元ベクトル間の写像しか学べないのに対し、ニューラルオペレータ（代表例：Fourier Neural Operator [FNO], Li et al., 2020; DeepONet）は「無限次元の関数空間から関数空間への作用素（オペレータ）」を直接近似します。一度多数の CFD / FEM 解で事前学習すれば、入力の物性場・初期条件・境界形状を変えるだけで新しい空間場全体をわずか数ミリ秒（従来 CFD の 1,000〜10,000 倍高速）で予測でき、しかも学習時より細かい格子解像度へゼロショット適用できる「離散化不変性」を備えています。',
    mechanism:
      'FNO の各フーリエ層では、入力特徴場 v(x) に高速フーリエ変換（FFT）をかけて周波数空間へ移し、低〜中周波の支配的モードだけに学習可能な複素重み行列 R を掛けた後、逆 FFT で実空間へ戻し、局所線形変換 W v(x) と足し合わせて活性化関数を通します。フーリエ空間での乗算は実空間の大域畳み込みに相当するため、流体の圧力波や電磁波のような長距離空間結合をわずか数層で効率よく捉えます。',
    practicalTips:
      '標準 FNO は FFT を使うため直交一様格子（矩形領域）が最も得意です。複雑形状（曲面反応器や翼型など）に適用する場合は、座標写像を組み合わせた Geo-FNO やグラフニューラルオペレータ（GNO）、あるいは任意座標で評価できる DeepONet を選択します。また、学習には数百〜数千ケースの高品質 FEM/CFD データ生成という初期投資が必要ですが、一度学習すれば大量の設計探索で元が取れます。',
    examples:
      '2D/3D Navier-Stokes 乱流場の超高速予測、気象予測（FourCastNet）、電磁波散乱・マイクロ波電場分布の高速サロゲート、熱応力場予測。',
    formula: 'v_{l+1}(x) = \\sigma\\!\\left( W v_l(x) + \\mathcal{F}^{-1}\\!\\left( R_\\phi \\cdot (\\mathcal{F} v_l) \\right)(x) \\right)',
    formulaNote: 'F / F⁻¹ は高速フーリエ変換と逆変換、R_φ は低周波モードに対する学習可能な複素カーネル重み。',
    relatedIds: ['surrogate', 'pinns', 'cfd', 'fem', 'neural-network'],
  },
  {
    id: 'overfitting',
    term: '過学習（Overfitting）と L2 正則化（Ridge）',
    en: 'Overfitting & Ridge Regularization',
    category: 'MLIP / サロゲート',
    shortDef: '訓練データの偶然のノイズまで丸暗記して未知データの精度が激減する現象と、重みにペナルティを課して滑らかに抑える正則化技術。',
    detailDef:
      '機械学習の真の目的は手元の訓練データを当てることではなく、まだ見ぬ新材料・新条件を正確に予測する「汎化性能」の最大化です。データ数 N（特に材料・化学実験では N = 20〜200 と少量が多い）に対してモデルの表現力（多項式次数・決定木深さ・NN パラメータ数）が高すぎると、訓練誤差はほぼゼロになる一方でテスト誤差が爆発する「過学習（高バリアンス）」に陥ります。逆に単純すぎるモデルは「学習不足（高バイアス）」となり、両者の最適点を探るのがバイアス-バリアンストレードオフの核心です。',
    mechanism:
      'Ridge 回帰（L2 正則化）は通常の最小二乗誤差に λ‖w‖₂² を加えて重みが極端に大きくなるのを防ぎ、予測曲線を滑らかにします（閉形式解 w = (XᵀX + λI)⁻¹ Xᵀy により多重共線性も解消）。一方、Lasso（L1 正則化：λ‖w‖₁）は不要な特徴量の重みを厳密に 0 にして自動変数選択を行います。最適な λ やモデル複雑度は、訓練データを k 分割して評価を繰り返す交差検証（k-fold CV / LOOCV）で決定します。',
    practicalTips:
      '材料インフォマティクス（MI）で頻発する最大の罠が「データリーク」です。標準化（StandardScaler）や特徴選択を全データに掛けてから CV 分割したり、よく似た誘導体・同一 AIMD 軌道の隣接フレームをランダムに Train/Test に混ぜると、過学習していても見かけの CV スコアが異常に良くなります。必ず分割後の訓練フォールド内だけで前処理し、分子骨格（Scaffold）や実験バッチ単位の GroupKFold で厳格に検証します。',
    examples:
      '高次元分子記述子（200+ 個）に対する少量物性データの Ridge / Lasso / ElasticNet 回帰、ニューラルネットの Weight Decay・Dropout・Early Stopping。体験ラボ「ML ② 過学習＆正則化」で次数 11 の暴走が L2 正則化で劇的に直る様子を確認できます。',
    formula: '\\mathcal{L}_{\\mathrm{Ridge}}(\\mathbf{w}) = \\frac{1}{N}\\sum_{i=1}^{N}(y_i - \\mathbf{x}_i^\\top \\mathbf{w})^2 + \\lambda \\|\\mathbf{w}\\|_2^2, \\qquad \\mathbb{E}[(y-\\hat{f})^2] = \\mathrm{Bias}^2 + \\mathrm{Var} + \\sigma_\\varepsilon^2',
    formulaNote: '第2式がバイアス-バリアンス分解。正則化強度 λ を増やすと Var が減り Bias が増えるトレードオフを CV で最適化する。',
    relatedIds: ['gpr', 'gbdt', 'svm', 'neural-network', 'molecular-descriptor'],
  },
  {
    id: 'gpr',
    term: 'ガウス過程回帰（GPR）',
    en: 'Gaussian Process Regression',
    category: 'MLIP / サロゲート',
    shortDef: '予測値（平均 μ）だけでなく「予測の自信のなさ（不確実性 σ）」を解析的に同時出力できる非パラメトリック確率回帰モデル。',
    detailDef:
      'ガウス過程回帰（GPR / Kriging）は、関数の空間上に直接確率分布（ガウス過程）を定義し、観測データでベイズ更新することで任意の未知点 x_* における予測平均 μ(x_*) と予測分散 σ²(x_*) を厳密な閉形式で算出します。訓練データ点から離れるほど不確実性バンド σ(x_*) が自然に広がるため、「AI がどこをまだ知らないか」を定量的に把握でき、少量データ（N = 10〜500）の材料インフォマティクス、ベイズ最適化、さらにはカーネル型 MLIP（GAP / FLARE）の中核エンジンとして活躍します。',
    mechanism:
      'データ点同士の類似度をカーネル関数 k(x, x\')（無限回微分可能な RBF カーネルや、現実の物理関数に適した Matérn-5/2 カーネル等）で測り、共分散行列 K を構成します。ハイパーパラメータ（相関長 ℓ、事前分散 σ_f²、観測ノイズ分散 σ_n²）は、周辺対数尤度（Marginal Log-Likelihood）を最大化することで過学習を自動抑止しながら最適化されます。',
    practicalTips:
      '計算量は共分散行列の逆行列（コレスキー分解）により O(N³)、メモリは O(N²) となるため、標準 GPR が快適なのは N ≤ 数千点までです（大規模データには誘導点を使う Sparse GP や GBDT を使います）。また、入力特徴量のスケールが揃っていないと相関長 ℓ の最適化が失敗するため、必ず各特徴量を標準化し、可能なら特徴量ごとに独立な相関長を持つ ARD カーネルで自動重要度調整を行います。',
    examples:
      'ベイズ最適化の代理モデル、実験条件の応答曲面（Kriging）、少量実験データの信頼区間付き物性予測、GAP-SOAP / FLARE によるオンザフライ MLIP 学習。',
    formula: '\\mu(\\mathbf{x}_*) = \\mathbf{k}_*^\\top (\\mathbf{K} + \\sigma_n^2 \\mathbf{I})^{-1}\\mathbf{y}, \\qquad \\sigma^2(\\mathbf{x}_*) = k(\\mathbf{x}_*, \\mathbf{x}_*) - \\mathbf{k}_*^\\top (\\mathbf{K} + \\sigma_n^2 \\mathbf{I})^{-1}\\mathbf{k}_*',
    formulaNote: 'k_* は未知点 x_* と各訓練点とのカーネル類似度ベクトル。観測点から離れて k_* → 0 になると分散が事前分散 k(x_*,x_*) へ戻る。',
    relatedIds: ['bayesian-opt', 'surrogate', 'active-learning', 'overfitting'],
  },
  {
    id: 'bayesian-opt',
    term: 'ベイズ最適化と獲得関数（UCB / EI）',
    en: 'Bayesian Optimization & Acquisition Function',
    category: 'MLIP / サロゲート',
    shortDef: 'ガウス過程回帰の予測値と不確実性を使い、高コストな実験・シミュレーションを最小回数で最適条件へ導く自律探索法。',
    detailDef:
      '新材料の合成実験や 3D FEM / DFT 計算は 1 回の評価に数時間〜数日かかる「ブラックボックス関数」です。ベイズ最適化（BO）は、これまでの結果からガウス過程回帰（GPR）で代理モデルを作り、「次にどの条件を試せば最適解に最も近づけるか」を獲得関数（Acquisition Function）で数値化して自律的に提案します。グリッドサーチや総当たり探索に比べて 1/10 以下の試行回数で最適条件を発見できるため、マテリアルズ・インフォマティクス（MI）や自律実験ロボット（Self-Driving Lab）の頭脳となっています。',
    mechanism:
      '獲得関数は「現在の予測値 μ(x) が高い有望領域を深掘りする（活用：Exploitation）」と「不確実性 σ(x) が大きい未踏領域を調べる（探索：Exploration）」のバランスを数式化します。代表的な UCB（Upper Confidence Bound）は μ(x) + κσ(x) を最大化（κ が大きいほど探索重視）、EI（Expected Improvement）は現在の最良値 f_best を上回る期待改善量を解析的に評価するため、ハイパーパラメータ調整が少なく実務で最も人気があります。',
    practicalTips:
      '①初期データが極端に偏っていると偽の局所解に閉じ込められるため、最初の 5–10 点はラテン超方格サンプリング（LHS）等で探索空間を広くカバーします。②並列に複数条件を同時実験できる場合はバッチベイズ最適化（q-EI / Kriging Believer）を、相反する 2 物性（例：高イオン伝導度かつ低コスト）を同時最適化したい場合は多目的ベイズ最適化（EHVI：期待超体積改善量）を用います。③入力次元が 20 を超える高次元では標準 GPR が劣化するため、TPE（Optuna）や次元削減を併用します。',
    examples:
      '触媒組成・焼成温度の自動最適化、電解液配合比率の探索、マイクロ波反応器の運転条件逆設計、機械学習ハイパーパラメータ自動探索（Optuna）。体験ラボ「ML ③ ベイズ最適化」で UCB と EI の探索挙動を体験できます。',
    formula: '\\alpha_{\\mathrm{UCB}}(\\mathbf{x}) = \\mu(\\mathbf{x}) + \\kappa\\sigma(\\mathbf{x}), \\qquad \\alpha_{\\mathrm{EI}}(\\mathbf{x}) = (\\mu - f_{\\mathrm{best}})\\Phi(Z) + \\sigma\\phi(Z), \\quad Z = \\frac{\\mu - f_{\\mathrm{best}}}{\\sigma}',
    formulaNote: 'Φ(Z), φ(Z) は標準正規分布の累積分布関数と確率密度関数。κ は探索と活用のバランス係数。',
    relatedIds: ['gpr', 'surrogate', 'active-learning', 'overfitting'],
  },
  {
    id: 'molecular-descriptor',
    term: '分子記述子とグラフニューラルネット（GNN / MPNN）',
    en: 'Molecular Descriptors & MPNN',
    category: 'MLIP / サロゲート',
    shortDef: '分子構造を機械学習が扱える固定長数値ベクトル（記述子・フィンガープリント）または原子-結合グラフ表現へ変換する技術。',
    detailDef:
      '機械学習モデルは化学構造式そのものを直接読めないため、分子を数学的表現へ変換する必要があります。大きく分けて①人手・物理計算で設計する「分子記述子（分子量・LogP・TPSA・Morgan/ECFP フィンガープリント・COSMO σ-moments・DFT HOMO/LUMO）」を表形式モデル（GBDT / GPR）へ渡す手法と、②原子をノード・化学結合をエッジとするグラフをそのまま入力して特徴自体を自動学習する「グラフニューラルネットワーク（GNN / MPNN, Gilmer et al., 2017）」の 2 大潮流があります。',
    mechanism:
      'MPNN（Message Passing Neural Network）は、各原子ノードの特徴ベクトル h_v を隣接原子からのメッセージ m_v = Σ M(h_v, h_w, e_vw) で t ステップ反復更新することで、t ホップ先の官能基環境までを取り込みます。最後に全原子ベクトルを和・平均で集約（Readout）することで分子置換不変な物性予測を行います。さらに 3 次元原子座標・角度を取り込んだ 3D GNN（SchNet, DimeNet, MACE 等）は立体異性体や配座依存物性も識別できます。',
    practicalTips:
      'データ量に応じた使い分けが極めて重要です。データ数が数十〜数千件の中小規模 MI では、深層 GNN より「RDKit 記述子＋Morgan FP（あるいは COSMO σ-moments）× LightGBM / GPR」の方が過学習しにくく高精度・高速なケースが大半です。一方、数万〜数百万分子の大規模データ（QM9、Materials Project 等）や、結合トポロジーが変化する 3 次元構造物性・MLIP では GNN / 等変 GNN が圧倒的優位に立ちます。',
    examples:
      'RDKit 2D 記述子（200+ 種）、Morgan / ECFP4 フィンガープリント、Mordred、COSMO σ-moments、Chemprop（D-MPNN）、SchNet、MACE。',
    formula: '\\mathbf{m}_v^{(t+1)} = \\sum_{w \\in \\mathcal{N}(v)} M_t\\!\\left(\\mathbf{h}_v^{(t)},\\, \\mathbf{h}_w^{(t)},\\, \\mathbf{e}_{vw}\\right), \\qquad \\mathbf{h}_v^{(t+1)} = U_t\\!\\left(\\mathbf{h}_v^{(t)},\\, \\mathbf{m}_v^{(t+1)}\\right)',
    formulaNote: 'M_t はメッセージ関数、U_t はノード更新関数。t 層の反復で分子グラフ上の局所〜大域構造情報を集約する。',
    relatedIds: ['neural-network', 'gbdt', 'sigma-profile', 'mlip', 'equivariance', 'shap'],
  },
  {
    id: 'svm',
    term: 'サポートベクターマシン（SVM / SVR）とカーネルトリック',
    en: 'Support Vector Machine & Kernel Trick',
    category: 'MLIP / サロゲート',
    shortDef: '境界に最も近い点（サポートベクター）からの距離（マージン）を最大化し、カーネル関数で非線形境界も滑らかに構成する手法。',
    detailDef:
      'サポートベクターマシン（分類：SVM、回帰：SVR）は、単にクラスを分けるだけでなく「決定境界から最も近い両クラスの訓練点（サポートベクター）までの余白（マージン）を最大化する」ことで、少量・高次元データに対しても優れた汎化性能を実現する古典的かつ強力なモデルです。さらに「カーネルトリック」により、元の空間では直線で分けられない同心円や複雑非線形データも、高次元特徴空間への写像を明示計算せず内積カーネルだけで綺麗に分離できます。',
    mechanism:
      '最適化問題は凸二次計画問題として定式化されるため、ニューラルネットと違い局所最適解に陥らず常に一意の大域最適解が得られます。最終的な予測関数はサポートベクター群のみとのカーネル類似度の線形結合で決まり、それ以外の遠い点の重み α_i は厳密に 0（スパース解）になります。最も汎用的な RBF（ガウス）カーネルでは、誤分類ペナルティ C とカーネル局所性 γ の 2 つのハイパーパラメータで境界の滑らかさを制御します。',
    practicalTips:
      '①SVM/SVR はユークリッド距離に依存するため、入力特徴量の標準化（平均 0・分散 1）を忘れると値域の大きい列に支配されて精度が崩壊します。②γ が大きすぎると各訓練点の周囲に孤立した島を作る極端な過学習になり、C が大きすぎると外れ値に引きずられます。③N > 数万点の大規模データでは学習時間が O(N²〜N³) で重くなるため GBDT や MLP へ切り替えます。',
    examples:
      '創薬 QSAR における活性/非活性分類、スペクトル（IR/Raman/XPS）による材料判別、少量実験データ（N = 50–1000）の非線形回帰 SVR。体験ラボ「ML ① 6モデル対決」でサポートベクター強調と滑らかな同心円分離を体験できます。',
    formula: 'f(\\mathbf{x}) = \\sum_{i \\in \\mathrm{SV}} \\alpha_i y_i K(\\mathbf{x}_i, \\mathbf{x}) + b, \\qquad K_{\\mathrm{RBF}}(\\mathbf{x}, \\mathbf{x}\') = \\exp\\!\\left(-\\gamma\\|\\mathbf{x}-\\mathbf{x}\'\\|^2\\right)',
    formulaNote: 'SV はサポートベクター集合。C（ソフトマージン罰則）と γ（影響範囲の逆数）を交差検証で最適化する。',
    relatedIds: ['overfitting', 'gpr', 'ensemble-ml', 'gbdt', 'neural-network'],
  },
  {
    id: 'ensemble-ml',
    term: 'アンサンブル学習（バギング vs ブースティング）',
    en: 'Ensemble Learning (Random Forest / GBDT)',
    category: 'MLIP / サロゲート',
    shortDef: '複数の弱学習器（主に決定木）を戦略的に組み合わせ、単独モデルを大きく上回る予測精度と安定性を実現する枠組み。',
    detailDef:
      '単一の決定木は人間にとって解釈しやすい反面、データがわずかに変わっただけで分岐構造が大きく変動して過学習しやすい（高バリアンス）という弱点があります。アンサンブル学習は「多様なモデルの集合知」によってこの弱点を劇的に克服します。大きく分けて、独立した木を並列に大量作成して平均する「バギング（代表：ランダムフォレスト）」と、前の木の誤差を次の木が直列に修正し続ける「ブースティング（代表：GBDT：LightGBM / XGBoost）」の 2 大手法があります。',
    mechanism:
      'ランダムフォレスト（Breiman, 2001）は、復元抽出（ブートストラップ）したサブデータとランダム抽出した一部特徴量だけで数百本の深い木を独立に育てて平均することで、木同士の相関を下げてバリアンスを 1/M 近くまで劇的に削減します。一方、ブースティング（GBDT）は浅い木を順次追加しながら損失関数の負の勾配（残差）を埋めていくため、バイアスを大きく減らして極めて高い精度を達成します。',
    practicalTips:
      '①まず堅牢なベースラインを作るなら、ハイパーパラメータ調整が少なく過学習しにくい「ランダムフォレスト」が安全です。②そこからさらに精度を極限まで詰めたい表形式 MI データには「LightGBM / XGBoost」が定番です。③ただし、決定木ベースのアンサンブルは「訓練データの範囲外への外挿（線形トレンドの延長など）」が原理的にできず一定値で頭打ちになるため、未知の高温度域・新組成領域の外挿には Ridge / GPR / 物理制約モデルとの併用が不可欠です。',
    examples:
      'ランダムフォレスト（scikit-learn）、ExtraTrees、LightGBM、XGBoost、CatBoost、さらに異種モデル（GBDT＋GPR＋Ridge）の予測をメタモデルで統合するスタッキング。体験ラボ「ML ① 6モデル対決」で決定木単体 vs RF vs GBDT の境界の違いを可視化できます。',
    formula: '\\hat{y}_{\\mathrm{RF}}(\\mathbf{x}) = \\frac{1}{M}\\sum_{m=1}^{M} T_m(\\mathbf{x}), \\qquad \\hat{y}_{\\mathrm{GBDT}}^{(M)}(\\mathbf{x}) = \\sum_{m=1}^{M} \\eta\\, h_m(\\mathbf{x})',
    formulaNote: 'RF は独立な木 T_m の並列平均（バリアンス削減）、GBDT は学習率 η を掛けた残差修正木 h_m の直列和（バイアス削減）。',
    relatedIds: ['gbdt', 'overfitting', 'shap', 'svm'],
  },
  {
    id: 'gbdt',
    term: '勾配ブースティング決定木（GBDT：LightGBM / XGBoost）',
    en: 'Gradient Boosted Decision Trees',
    category: 'MLIP / サロゲート',
    shortDef: '前の決定木の予測残差（勾配）を次の浅い決定木で逐次補正し続けることで最高峰の精度を誇る、表形式データの最強クラス手法。',
    detailDef:
      '勾配ブースティング決定木（GBDT）は、関数空間における勾配降下法を決定木で実行するアルゴリズムです。XGBoost（Chen & Guestrin, 2016）、LightGBM、CatBoost の登場により、欠損値の自動処理・特徴量スケーリング不要・非線形交互作用の自動捕捉・高速学習をすべて兼ね備え、実験条件・配合比率・分子記述子からなる表形式のマテリアルズ・インフォマティクス（MI）において、多くのベンチマークで深層学習を上回る第一選択モデルとなっています。',
    mechanism:
      'ステップ m の木 h_m を追加する際、XGBoost や LightGBM は目的関数を 1 次勾配 g_i と 2 次勾配（ヘシアン）h_i で 2 次テイラー展開し、葉の数 T と葉の重み L2 ノルム λ‖w‖² の正則化ペナルティを直接含めた利得（Gain）が最大になる分割点を高速探索します。特に LightGBM は連続値をヒストグラム離散化し、損失減少最大の葉を優先展開（Leaf-wise）することで大規模データでも桁違いの速度を実現しています。',
    practicalTips:
      'GBDT は強力なぶん、少量データ（N < 200）でデフォルト設定のまま回すと容易に過学習します。実務では①木の深さ max_depth（3–5）や葉数 num_leaves（7–31）を小さく制限する、②学習率 η（0.01–0.05）を下げて Early Stopping と交差検証で木の本数を決める、③min_child_samples や colsample_bytree（特徴量サブサンプリング）と L2 正則化 reg_lambda を効かせる、④SHAP（TreeSHAP）で特徴寄与を必ず点検するのが鉄則です。',
    examples:
      '合金の強度・耐食性予測、高分子のガラス転移温度・誘電率予測、反応収率・選択性の条件解析、COSMO σ-moments と組み合わせた高精度溶解度モデル。体験ラボ「ML ④ CSV MI サンドボックス」でも実データ解析に使えます。',
    formula: '\\mathcal{L}^{(t)} \\approx \\sum_{i=1}^{N}\\left[ g_i h_t(\\mathbf{x}_i) + \\frac{1}{2}h_i h_t(\\mathbf{x}_i)^2 \\right] + \\gamma T + \\frac{1}{2}\\lambda\\sum_{j=1}^{T} w_j^2',
    formulaNote: 'g_i, h_i は損失関数の 1 次・2 次勾配、T は葉の数、w_j は葉の出力重み、γ と λ が木の複雑さへの正則化係数。',
    relatedIds: ['ensemble-ml', 'shap', 'overfitting', 'molecular-descriptor'],
  },
  {
    id: 'neural-network',
    term: 'ニューラルネットワーク（MLP / CNN / GNN）と誤差逆伝播法',
    en: 'Neural Network & Backpropagation',
    category: 'MLIP / サロゲート',
    shortDef: '線形変換と非線形活性化関数を多層に重ね、微分の連鎖律（誤差逆伝播法）で数千〜数億の重みを自動最適化する汎用深層モデル。',
    detailDef:
      'ニューラルネットワークは、複数の層を通して入力データから有用な表現（特徴量）を階層的に自動抽出できる極めて柔軟な関数近似器です（普遍近似定理により任意の連続関数を近似可能）。表形式の多層パーセプトロン（MLP）を基礎に、画像・2D/3D 空間場向けの畳み込みネット（CNN）、分子・結晶グラフ向けの GNN、配列・テキスト向けの Transformer へと発展し、MLIP・PINNs・FNO・生成 AI 材料設計のすべてを支える基盤技術となっています。',
    mechanism:
      '各層はアフィン変換 z = W h + b に続いて非線形活性化関数 σ(z)（ReLU, SiLU/Swish, GELU, tanh 等）を適用します（活性化関数がないと何層重ねても単一の線形変換に潰れてしまいます）。学習時は順伝播で予測誤差 L を計算した後、出力層から入力層へ微分の連鎖律を逆向きに適用する「誤差逆伝播法（Backpropagation）」によって全パラメータの勾配 ∂L/∂W を一括算出し、Adam / AdamW 等の最適化アルゴリズムで重みを更新します。',
    practicalTips:
      '①入力特徴量は必ず平均 0・分散 1 へ標準化します。②エネルギー微分から力を求める MLIP や高階微分が必要な PINNs では、2 次微分がゼロ・不連続になる ReLU ではなく、滑らかな SiLU（Swish）や tanh / GELU を使うことが必須です。③データ数が少ない（N < 500）表形式データでは MLP は過学習しやすく調整も難しいため、GBDT や GPR を優先し、画像・スペクトル・グラフ・大規模データ・物理微分が必要な場面で深層学習を選ぶのが賢明です。',
    examples:
      'スペクトル波形（XRD/NMR/IR）からの構造自動解析（1D CNN）、顕微鏡組織画像（SEM/TEM）からの物性予測（2D CNN）、MACE/NequIP（等変 GNN）、PINNs、FNO。体験ラボ「ML ① 6モデル対決」で 2 層 MLP の実逆伝播学習を観察できます。',
    formula: '\\mathbf{h}^{(l)} = \\sigma\\!\\left(\\mathbf{W}^{(l)}\\mathbf{h}^{(l-1)} + \\mathbf{b}^{(l)}\\right), \\qquad \\mathbf{W} \\leftarrow \\mathbf{W} - \\eta \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{W}}',
    formulaNote: 'σ は非線形活性化関数、η は学習率。連鎖律により数百万パラメータの勾配を 1 回の逆伝播で効率計算できる。',
    relatedIds: ['molecular-descriptor', 'equivariance', 'pinns', 'fno', 'overfitting'],
  },
  {
    id: 'shap',
    term: 'SHAP（説明可能 AI / 特徴量重要度）',
    en: 'SHapley Additive exPlanations',
    category: 'MLIP / サロゲート',
    shortDef: '協力ゲーム理論のシャープレイ値に基づき、各特徴量が個々の予測値をどれだけ押し上げた／下げたかを厳密に分解・説明する手法。',
    detailDef:
      'GBDT やランダムフォレスト、ニューラルネットは高精度な反面「なぜその材料が良いと予測されたのか」が見えにくいブラックボックスになりがちです。Lundberg & Lee（2017）が提案した SHAP は、協力ゲーム理論において公平な報酬分配を与える唯一の指標「シャープレイ値」を機械学習に応用し、すべての予測値 f(x) を「全データの基準平均 φ₀ ＋ 各特徴量 j の寄与 φ_j(x) の総和」へ厳密に加法分解します。',
    mechanism:
      'ある特徴量 j の SHAP 値 φ_j(x) は、他の特徴量のあらゆる部分集合 S に対して「特徴量 j を加えたときに予測値が平均いくら変化するか」を重み付き平均したものです。一般モデルでは計算量が指数関数的に増えますが、決定木系モデル（LightGBM / XGBoost / RF）に対しては多項式時間で厳密値を高速算出できる TreeSHAP が確立されています。',
    practicalTips:
      'SHAP には①1 つの候補材料の予測理由を棒グラフで分解する「ウォーターフォール図（局所説明）」と、②データ全体でどの特徴量が正負どちらに効いているかを俯瞰する「Beeswarm（Summary）プロット（大域説明）」の 2 つの見方があります。注意点として、SHAP はあくまで「学習済みモデルがどの特徴量に依存しているか」を示す相関的説明であり、強い多重共線性がある特徴間では寄与が分散し、そのまま「物理的因果関係」とは限らないためドメイン知識での検証が不可欠です。',
    examples:
      '「なぜこの新規電解液のイオン伝導度が高いと予測されたか」の要因分解、モデルがデータリークや偽の相関を学習していないかの健全性監査。体験ラボ「ML ④ CSV MI サンドボックス」で手元 CSV の SHAP ウォーターフォールを自動生成できます。',
    formula: 'f(\\mathbf{x}) = \\phi_0 + \\sum_{j=1}^{p} \\phi_j(\\mathbf{x}), \\qquad \\phi_j = \\sum_{S \\subseteq F \\setminus \\{j\\}} \\frac{|S|!(p-|S|-1)!}{p!}\\left[f_{S\\cup\\{j\\}}(\\mathbf{x}) - f_S(\\mathbf{x})\\right]',
    formulaNote: 'φ₀ は全訓練データの期待予測値（ベースライン）、φ_j(x) は特徴量 j の貢献度。全寄与の和が予測値と厳密に一致（局所正確性）。',
    relatedIds: ['gbdt', 'ensemble-ml', 'molecular-descriptor', 'overfitting'],
  },
];
