import { TimelineEvent } from '../../types';

export const HISTORY_MACRO_ML_EVENTS: TimelineEvent[] = [
  // ==================== FEM / CFD / MICROWAVE ====================
  {
    year: '1822–1865',
    numericYear: 1865,
    title: '連続体物理の 2 大支配方程式：Navier-Stokes 方程式と Maxwell 方程式',
    scientists: 'C.-L. Navier, G. G. Stokes / J. C. Maxwell',
    category: 'fem',
    milestoneTag: '連続体物理の礎',
    background:
      '流体力学と電磁気学の現象は個別の経験則として知られていましたが、空間と時間のあらゆる点で成立する統一的な偏微分方程式（PDE）が確立されていませんでした。',
    summary:
      '粘性流体の運動を記述する Navier-Stokes 方程式（1822–1845）と、電気・磁気・光・マイクロ波を 4 本の式に完全統一した Maxwell 方程式（1865）が完成し、現代の CFD および電磁波シミュレーションが解くべき支配方程式が出揃いました。',
    beginnerNote:
      'CFD が解いている「流れの法則」も、マイクロ波加熱が解いている「電磁波の法則」も、今から 160〜200 年前に完成した普遍的な方程式に基づいています。',
    advancedNote:
      'Navier-Stokes 方程式の非線形移流項 (u·∇)u が乱流の複雑さを生み（ミレニアム懸賞問題）、Maxwell 方程式から導かれる波動方程式・複素ヘルムホルツ方程式が RF・マイクロ波・光工学の全域を支配する。ただし任意形状での解析解は存在せず、20 世紀の数値離散化技術（FEM / FVM）を待つことになる。',
    impact: 'すべての CFD・電磁波・マイクロ波・マルチフィジックス解析の永遠の数学的出発点。',
  },
  {
    year: '1943–1967',
    numericYear: 1960,
    title: '有限要素法（FEM）の数学的誕生と工学手法としての確立',
    scientists: 'R. Courant / M. J. Turner, R. W. Clough / O. C. Zienkiewicz',
    category: 'fem',
    milestoneTag: 'FEM の誕生',
    background:
      '航空機の翼や複雑な圧力容器のように曲がった形状に対しては、直交格子を使う従来の有限差分法（FDM）では境界条件を正確に扱うことが極めて困難でした。',
    summary:
      'R. Courant（1943）が三角形分割上の区分線形変分近似を提唱し、航空工学の Turner・Clough ら（1956–1960）が「Finite Element Method」と命名・実用化。Zienkiewicz（1967）の教科書により構造力学から伝熱・流体・電磁場へ横断する汎用数値解法として確立されました。',
    beginnerNote:
      '複雑な形の物体を「小さな三角形や四面体のパズル（メッシュ）」に分割し、各ピースの法則をつなぎ合わせて全体の答えを求める発想が、現代のあらゆるものづくり CAE を生み出しました。',
    advancedNote:
      '変分原理と加重残差法（Galerkin 弱形式）により、複雑な境界形状と自然境界条件（熱流束・応力・電磁ポート）を統一的に疎行列方程式 Ku = f へ帰着させる数学的枠組み（Lax-Milgram 定理・Céa の補題）が整備された。',
    impact: '任意形状の連続体物理を解く現代 CAE・マルチフィジックス解析の中核手法を確立。',
  },
  {
    year: '1945–1983',
    numericYear: 1980,
    title: 'マイクロ波誘電加熱の誕生・Nédélec 辺要素と工業マイクロ波工学',
    scientists: 'P. Spencer / J.-C. Nédélec / A. C. Metaxas & R. J. Meredith',
    category: 'fem',
    milestoneTag: '電磁波 FEM・マイクロ波工学',
    background:
      '第 2 次大戦のレーダー用マグネトロンからマイクロ波誘電加熱が生まれた一方、高周波 Maxwell 方程式を通常の節点 FEM で解くと非物理的な「偽モード（スプリアス解）」が多発し、精密設計が阻まれていました。',
    summary:
      'P. Spencer（1945）のマイクロ波加熱発見と電子レンジ実用化を経て、1980 年に J.-C. Nédélec が H(curl) 適合「辺要素（Edge Elements）」を発明して電磁波 FEM の偽モード問題を完全解決。1983 年には Metaxas & Meredith が工業マイクロ波加熱工学の体系を確立しました。',
    beginnerNote:
      'レーダー技術から偶然生まれたマイクロ波加熱が、化学合成や材料加熱の精密プロセスへ進化するためには、電磁波専用の有限要素（辺要素）という数学的ブレイクスルーが不可欠でした。',
    advancedNote:
      'Nédélec 辺要素は要素辺に沿う電場接線成分の連続性だけを保証しつつ法線成分の不連続（異種誘電体界面）を自然に許容するため、∇·E 条件を破るスプリアス固有値を排除できた。これが現代の COMSOL RF / Ansys HFSS の数学的エンジンである。',
    impact: '導波管・キャビティ・マイクロ波化学反応器の高精度 3D 電磁場シミュレーションを可能にした。',
  },
  {
    year: '1972–1994',
    numericYear: 1988,
    title: '実用 CFD（SIMPLE / SUPG / SST 乱流）と電磁波 PML 吸収境界の確立',
    scientists: 'S. V. Patankar & D. B. Spalding / A. N. Brooks & T. J. R. Hughes / F. R. Menter / J.-P. Berenger',
    category: 'fem',
    milestoneTag: 'CFD・RF 数値基盤の完成',
    background:
      '非圧縮流体の圧力-速度連成、高流速移流流れの数値振動、壁面乱流の予測、そして無限空間への電磁波放射の打ち切り境界は、実用シミュレーションの 4 大難題でした。',
    summary:
      'FVM の圧力-速度連成法 SIMPLE（1972）、FEM-CFD の流線風上安定化法 SUPG（1982）、壁面と主流域を両立する乱流モデル k-ω SST（1994）、そして電磁波を反射ゼロで吸収する PML（完全整合層, Berenger 1994）が確立され、実用連続体計算の基盤が完成しました。',
    beginnerNote:
      '「流れが速くても計算が暴れない技（SUPG）」「壁の近くも正確に測れる乱流モデル（SST）」「計算箱の端で電磁波が跳ね返らない魔法の吸収壁（PML）」が次々に発明され、現場の装置設計で信頼できる計算が可能になりました。',
    advancedNote:
      'Taylor-Hood 混合要素（P2/P1）や PSPG/SUPG 安定化による FEM-CFD と、SIMPLE/PISO による FVM-CFD が並行発展。Berenger の PML は複素座標伸縮（Chew & Weedon, 1994）として定式化され、開放空間マイクロ波・アンテナ解析の標準境界となった。',
    impact: '現代の商用・OSS CFD および高周波電磁波ソルバーに標準搭載される数値アルゴリズムが完成。',
  },
  {
    year: '1998',
    numericYear: 1998,
    title: 'Hard-BC 試行関数によるニューラル ODE/PDE 解法の先駆け（Lagaris ら）',
    scientists: 'I. E. Lagaris, A. Likas, & D. I. Fotiadis',
    category: 'fem',
    milestoneTag: 'PIML の歴史的原典',
    background:
      '有限要素法は格子点上で高精度な一方、複雑なメッシュ生成や格子間補間の誤差・自由度爆発が課題でした。ニューラルネットを連続微分可能な試行関数として直接 PDE を解く枠組みが模索されていました。',
    summary:
      'Lagaris ら（IEEE Trans. Neural Networks, 1998 / arXiv:physics/9705023）は、解を Ψ_t(x) = A(x) + F(x, N(x, p)) と構成して初期・境界条件を構造的に厳密満足させ（Hard-BC）、PDE 残差を無制約 BFGS 最適化する手法を確立。わずか 40 パラメータの 1 層 NN で 1,369 自由度の Galerkin FEM を格子間内挿誤差で 30 倍（5×10⁻⁷ vs 1.5×10⁻⁵）上回りました。',
    beginnerNote:
      '2019 年に爆発した PINNs より 20 年以上前に、「AI の数式自体に境界条件を厳密に埋め込んで微分方程式を解く」という現代 Physics-Informed 機械学習の原型がすでに完成していました。',
    advancedNote:
      '境界上で恒等的に消える因子 F(x, N) により制約付き境界値問題を無制約最適化へ変換し、現代の PCNN（Physics-Constrained NN）や NeuroDiffEq、さらには Wang et al. (2021) が示した勾配不均衡回避のハード制約設計の直接の祖となっている。',
    impact: '現代の PINNs・Hard-BC 設計・科学機械学習（SciML）の理論的出発点を築いた先駆的原著。',
  },
  {
    year: '1998–2010s',
    numericYear: 2004,
    title: 'マルチフィジックス統合（COMSOL）と OSS 生態系（OpenFOAM / FEniCSx）',
    scientists: 'COMSOL 開発チーム / H. Weller & H. Jasak (OpenFOAM) / A. Logg & G. Wells (FEniCSx)',
    category: 'fem',
    milestoneTag: 'マルチフィジックス時代',
    background:
      '従来は「電磁波ソフト」「CFD ソフト」「伝熱ソフト」が別々で、マイクロ波加熱×対流×反応のように複数物理が絡み合う現象の連成解析には膨大な手作業ファイル受け渡しが必要でした。',
    summary:
      '1998 年に FEMLAB（現 COMSOL Multiphysics）が登場して任意 PDE の単一プラットフォーム強連成を実現。2004 年には OpenFOAM がオープンソース化され、さらに弱形式の数式から自動で高速コードを生成する FEniCS / FEniCSx（Basix, Scroggs et al., 2022）が学術 FEM の標準となりました。',
    beginnerNote:
      '「マイクロ波で温まり、液体が流れて熱を運び、温度で物性が変わる」といった複合現象を 1 つの画面で一気に解けるようになり、分子計算で求めた物性を装置設計へつなぐ橋が完成しました。',
    advancedNote:
      '自動記号微分によるヤコビアン生成（Monolithic / Segregated Newton-Raphson）により、強非線形な温度依存 ε*(T)・μ(T) を含む電磁波-伝熱-CFD-化学反応連成が実用化。OSS 側でも FEniCSx + OpenFOAM による再現性の高いマルチフィジックス研究基盤が成熟した。',
    impact: '分子スケール（DFT/MD/COSMO）から得た物性値を実機装置設計へ直結する連続体ハブを確立。',
  },
  {
    year: '1998–2000',
    numericYear: 2000,
    title: '高コスト計算機実験の最適化と融合：EGO（Jones ら）＆ 自己回帰 Co-Kriging（Kennedy & O’Hagan）',
    scientists: 'D. R. Jones, M. Schonlau & W. J. Welch (1998) / M. C. Kennedy & A. O’Hagan (2000)',
    category: 'fem',
    milestoneTag: 'EGO ＆ マルチフィデリティの原典',
    background:
      '1 回の計算に数時間〜数日かかる FEM や回路シミュレータを、限られた計算回数で大域最適化したり、高速な粗メッシュ計算と少数の精メッシュ計算を理論的に融合したりする統計基盤が求められていました。',
    summary:
      'Jones ら（1998）は DACE Kriging と閉形式 Expected Improvement・分枝限定法を結びつけた EGO、LOO 標準化残差診断、関数 ANOVA を確立。続く Kennedy & O’Hagan（2000）は自己回帰 Co-Kriging（z_t = ρ z_{t-1} + δ_t）を提案し、油層 FEM で粗 45 回＋精 7 回により精 15 回相当の精度（RMSE 51.3→29.9）を実証しました。',
    beginnerNote:
      '「次にどこを計算すれば一番得か（EGO）」と「粗い計算をたくさん回して精密計算を数回だけ足す（Co-Kriging）」という、現代サロゲート最適化の 2 大王道が 2000 年前後に確立されました。',
    advancedNote:
      'Jones らは Branin（28 回）・Goldstein–Price（ln 変換 32 回）・Hartman 6（84 回）で 1% 級の大域収束と相関行列 R 悪条件化対策を定式化。Kennedy & O’Hagan はネスト計画による尤度因数分解と ρ 推定の重要性（固定 ρ=1 は 52.4 へ悪化）を証明した。',
    impact: '現代のベイズ最適化・マルチフィデリティサロゲートモデリングの直接の数学的原典となった。',
  },
  {
    year: '2015–2018',
    numericYear: 2016,
    title: '射影ベース低次元化（PMOR）とマルチフィデリティ計算の体系化',
    scientists: 'P. Benner, S. Gugercin & K. Willcox (2015) / B. Peherstorfer, K. Willcox & M. Gunzburger (2018)',
    category: 'fem',
    milestoneTag: 'PMOR ＆ MFMC 精度保証',
    background:
      '黒箱機械学習とは別に、支配 PDE の物理構造や誤差上界を保ったまま数百万自由度の連成系を圧縮する理論、および不偏性・収束性を数学的に保証するマルチフィデリティ計算の統一整理が求められていました。',
    summary:
      'Benner ら（SIAM Rev. 2015）が Petrov–Galerkin 射影・POD・平衡打ち切り（H∞ 上界）・IRKA・非線形 DEIM・Grassmann 多様体補間を体系化し、Peherstorfer ら（SIAM Rev. 2018）が Adaptation / Fusion / Filtering の 3 大戦略と厳密不偏 MFMC 制御変量法を統合しました。',
    beginnerNote:
      '「物理の方程式を壊さずに 100 万変数を数十変数へ縮める技（PMOR）」と「低精度モデルを主力にしつつ高精度モデルを要所で挟んで絶対にウソをつかない技（マルチフィデリティ）」が確立されました。',
    advancedNote:
      'Bosch EV モータ（300–500 倍）、完全 F-16 空力弾性（200 万 DOF→r=90）、原子炉動力学（30,000 倍）など産業実証が進む一方、移流支配での特異値減衰遅延（Kolmogorov n-幅）と高忠実度モデルの不完全性（Model Inadequacy）が次世代課題として明確化された。',
    impact: '信頼性・誤差保証が求められる航空宇宙・エネルギー・医療 CAE におけるデジタルツインの理論支柱を確立。',
  },
  {
    year: '2017–現在',
    numericYear: 2021,
    title: 'PINNs・ニューラルオペレータ（DeepONet / FNO）・MeshGraphNets による SciML 革命',
    scientists: 'M. Raissi, G. E. Karniadakis / L. Lu / Z. Li, A. Anandkumar / T. Pfaff ら',
    category: 'fem',
    milestoneTag: 'SciML・デジタルツイン',
    background:
      '高精度な 3D 連成 FEM/CFD や非構造メッシュ大変形解析は 1 ケースに数時間〜数日かかるため、数千通りの逆設計やリアルタイム制御（デジタルツイン）へ直接組み込むことができませんでした。',
    summary:
      'PDE 残差を組み込む PINNs（Raissi 2019）、関数空間作用素を学ぶ DeepONet（Lu 2021）・FNO（Li 2021：440–1,000 倍高速・ゼロショット超解像）、さらに非構造 FEM メッシュと接触・適応リメッシングを直接グラフ学習する MeshGraphNets（Pfaff 2021：COMSOL/SU2/ArcSim を 11–289 倍高速化）が登場しました。',
    beginnerNote:
      '何時間もかかる重い装置シミュレーションを AI に学ばせ、規則格子（FNO）から複雑 CAD 非構造メッシュ（MeshGraphNets）まで「数ミリ秒で物理場全体を予測・逆設計できる」最新時代が到来しています。',
    advancedNote:
      'PINNs はスパース実験計測からの逆問題に強く、FNO は FFT による解像度不変性、MeshGraphNets は二重エッジ（Mesh Edges E^M + World Edges E^W）とサイズ場テンソル S(u) により接触・大変形・10 倍大規模メッシュへのゼロショット汎化を実証した。',
    impact: '分子計算 → 高忠実度 FEM → リアルタイム逆設計・デジタルツインの完全自動化へ。',
  },

  // ==================== MACHINE LEARNING / MI ====================
  {
    year: '1957–1986',
    numericYear: 1986,
    title: 'パーセプトロンから誤差逆伝播法（Backpropagation）の確立へ',
    scientists: 'F. Rosenblatt / D. E. Rumelhart, G. E. Hinton & R. J. Williams',
    category: 'ml',
    milestoneTag: '深層学習の数学的基盤',
    background:
      '単層パーセプトロン（1957）は XOR のような単純な非線形問題すら解けず、多層ニューラルネットワークの隠れ層重みを効率よく学習する汎用手法が長年の課題でした。',
    summary:
      '1986 年に Rumelhart, Hinton, Williams が微分の連鎖律に基づく「誤差逆伝播法（Backpropagation）」による多層ネットの分散表現学習を広く実証し、後の MLP・CNN・GNN・PINNs・MLIP すべての自動微分学習の土台を築きました。',
    beginnerNote:
      '「答えと予測のズレ」を出力側から入力側へ逆向きに辿って、何千・何百万ものツマミ（重み）を一度に賢く微調整する仕組みが確立されました。',
    advancedNote:
      '逆モード自動微分（Reverse-mode AD）により、パラメータ数 P に関わらず順伝播の定数倍コストで全勾配 ∇_θ L を算出可能。これは現代の PyTorch / JAX において MLIP の保存力 F_i = -∇_i E や PINNs の PDE 残差を計算する心臓部そのものでもある（Hinton 2024 年ノーベル物理学賞）。',
    impact: '現代 AI・深層学習・微分可能物理シミュレーションすべての共通エンジンを確立。',
  },
  {
    year: '1995–2001',
    numericYear: 2001,
    title: '統計的学習理論の黄金期：SVM・ガウス過程回帰・ランダムフォレスト',
    scientists: 'C. Cortes & V. Vapnik / C. K. I. Williams & C. E. Rasmussen / L. Breiman',
    category: 'ml',
    milestoneTag: '少量・表形式 ML の礎',
    background:
      '1990 年代のニューラルネットは局所解や過学習に陥りやすく、特にサンプル数が数十〜数百点と少ない化学・実験データで安定に汎化する数理モデルが求められていました。',
    summary:
      'マージン最大化とカーネルトリックの SVM（1995）、予測値と不確実性 σ を同時出力するガウス過程回帰（GPR, 1996–2006）、そして複数決定木のバギング平均でバリアンスを劇的に抑えるランダムフォレスト（Breiman, 2001）が相次いで確立されました。',
    beginnerNote:
      '実験データが 50〜200 件しかない化学・材料の現場でも、過学習しにくく確実に高精度を出せる「統計的機械学習の三種の神器（SVM・ガウス過程・ランダムフォレスト）」が出揃いました。',
    advancedNote:
      'Vapnik の統計的学習理論（VC 次元・構造的リスク最小化）と Breiman のアンサンブル分散低減理論が過学習制御の原理を確立。GPR はさらにベイズ最適化（Frazier, 2018）とカーネル型 MLIP（GAP / FLARE）の直接の数学的基盤となった。',
    impact: '少量実験データ中心のマテリアルズ・インフォマティクス（MI）で今なお第一線で使われる基盤手法群を確立。',
  },
  {
    year: '2011–2016',
    numericYear: 2013,
    title: 'Materials Project（Jain ら）・scikit-learn と勾配ブースティング革命',
    scientists: 'A. Jain, G. Ceder, K. A. Persson (Materials Project, 2013) / F. Pedregosa ら / T. Chen & C. Guestrin',
    category: 'ml',
    milestoneTag: 'MI 計算基盤と表形式最強手法',
    background:
      '新材料の発見から実用化まで 10〜20 年を要する壁を破るため、大規模ハイスループット DFT データベースの無償公開と、統一 API で機械学習・勾配ブースティングを扱える基盤が求められていました。',
    summary:
      'Jain ら（APL Mater. 2013）が FireWorks/custodian 自律計算による Materials Project（33,000+ ICSD 結晶・REST API・pymatgen）を確立し、Na リン酸炭酸塩正極の in-silico 発見・合成を実証。さらに scikit-learn（2011）・XGBoost（2016）・LightGBM（2017）が表形式 MI を標準化しました。',
    beginnerNote:
      '世界中の研究者が数万件の DFT 計算結果と相図（E_hull）を無料で検索・解析できる Materials Project が誕生し、Python 数行の機械学習と結びつくことで MI が一気に実用段階へ入りました。',
    advancedNote:
      'Materials Project は半局所 DFT のバンドギャップ過小評価（Si: 0.6143 eV vs ~1.1 eV）や生データを隠さず公開する FAIR 実践の先駆けとなり、後の CGCNN・uMLIP（MPtrj）の必須訓練インフラとなった。',
    impact: 'マテリアルズ・インフォマティクスを専門家の特権から全材料研究者の日常ツールへ押し上げた。',
  },
  {
    year: '2017–2019',
    numericYear: 2018,
    title: 'MPNN・CGCNN 結晶グラフ・固体 MI 総説と能動学習（Active Learning）の確立',
    scientists: 'J. Gilmer ら (2017) / T. Xie & J. C. Grossman (2018) / J. Schmidt ら (2019) / T. Lookman ら (2019)',
    category: 'ml',
    milestoneTag: 'グラフ学習・固体 MI・自律探索',
    background:
      '手設計記述子の限界、周期結晶への対応、未知材料族への外挿検証、そして 0.01% の初期実験データから最適材料を探し出す閉ループ探索手法の確立が急務でした。',
    summary:
      'QM9 の 11/13 目標で化学精度を達成した MPNN（Gilmer 2017）、周期多重グラフとゲート畳み込みで形成エネルギー MAE 0.039 eV/atom・サイト分解を実現した CGCNN（Xie & Grossman 2018）、SISSO 許容因子 τ や LOCO-CV を体系化した固体 MI 総説（Schmidt 2019）、そして BaTiO₃ 実験で EI 優位とモデル精度パラドックスを実証した能動学習（Lookman 2019）が MI の骨格を完成させました。',
    beginnerNote:
      '「分子や結晶のつながりをそのまま AI に読ませる（MPNN / CGCNN）」「SHAP やサイト分解で理由を説明する」「EI/KG/MOCU で次の実験を AI に提案させる（能動学習）」の 3 大技術が揃いました。',
    advancedNote:
      'MPNN の統一枠組みは E(3) 等変 MLIP へ発展し、CGCNN は準安定カットオフ 0.2 eV/atom でのペロブスカイト探索効率を 7 倍化。Lookman らは「予測誤差最小モデル ≠ 最速探索モデル」および max E[I] 非単調停止罠という実務の本質を明示した。',
    impact: '「予測するだけ」から「構造を直接理解し、理由を説明し、次の実験を自律提案する」現代 MI へ進化。',
  },
  {
    year: '2020–現在',
    numericYear: 2024,
    title: '自律実験室（Self-Driving Labs）と生成 AI による材料逆設計時代',
    scientists: '世界中の MI・計算化学・ロボティクス研究群',
    category: 'ml',
    milestoneTag: '第 4・第 5 の科学パラダイム',
    background:
      '既存候補を並べて評価する「順問題スクリーニング」だけでは、10⁶⁰ 通り以上ある広大な化学空間から革新材料を見つけ出すには限界がありました。',
    summary:
      'ベイズ最適化・物理サロゲート・自動合成ロボットを閉ループ接続した自律実験室（Self-Driving Labs）が稼働し、さらに拡散モデル（Diffusion）やフローマッチング・大規模言語モデルが望みの物性から新規結晶・分子構造を直接生成する「逆設計」が急速に進展しています。',
    beginnerNote:
      '「作った材料の性能を測る」時代から、「欲しい性能を入力すると AI が新しい分子や結晶の設計図を描き、シミュレーションとロボット実験が自動検証する」時代へ突入しています。',
    advancedNote:
      'DFT / uMLIP による高速第一原理フィルタリング、多目的ベイズ最適化（EHVI）、および対称性保存拡散モデル（結晶空間群・E(3) 等変生成）の統合により、合成可能性と目標物性を同時満たす候補探索が実務フェーズへ移行している。',
    impact: 'シミュレーション・機械学習・ロボティクスが一体化した自律材料開発ループの幕開け。',
  },

  // ==================== MLIP ====================
  {
    year: '1995 / 2007',
    numericYear: 2007,
    title: '第 2 世代 MLIP の誕生：Behler-Parrinello 高次元 NN ポテンシャル（HDNNP）',
    scientists: 'T. B. Blank ら (1995) / J. Behler & M. Parrinello (2007)',
    category: 'mlip',
    milestoneTag: 'MLIP 時代の幕開け',
    background:
      '1995 年の第 1 世代 NN ポテンシャルは固定された数原子の気相分子にしか適用できず、原子数が変わる凝縮系・固体・液体 MD には一切スケールできませんでした。',
    summary:
      '2007 年に Behler と Parrinello が、全エネルギーを各原子の局所環境エネルギーの和 E = Σ E_i(G_i) に分解し、並進・回転・置換不変な「対称関数（G², G⁴）」を原子ごとの NN へ入力する第 2 世代 HDNNP を発表し、任意原子数への線形スケーリング O(N) を実現しました。',
    beginnerNote:
      '「分子全体の形を丸暗記する」のではなく、「各原子のすぐ周りの景色だけを見てエネルギーを足し合わせる」発想により、小さな DFT 計算で学んだ AI で何万原子もの大規模 MD が動かせるようになりました。',
    advancedNote:
      'Kohn の近視眼原理に基づく局所エネルギー分解と滑らかなカットオフ関数 f_c(r)、さらに自動微分による保存力 F_i = -∇_i E の枠組みを確立。シリコンのバルク・融解・高圧相の DFT 精度再現に成功し、現代 MLIP のすべての設計原則を定義した。',
    impact: '「DFT 精度 × 古典 MD 並みのスケーリング」という計算科学の夢を初めて現実化した歴史的論文。',
  },
  {
    year: '2010–2013',
    numericYear: 2013,
    title: 'ガウス近似ポテンシャル（GAP）と SOAP 局所環境記述子の確立',
    scientists: 'A. P. Bartók, M. C. Payne, R. Kondor & G. Csányi',
    category: 'mlip',
    milestoneTag: 'カーネル型 MLIP & SOAP',
    background:
      '手設計の対称関数パラメータ調整は煩雑であり、またニューラルネット単体では未知配置に対する予測不確実性が直接得られない課題がありました。',
    summary:
      'ガウス過程回帰で原子間ポテンシャルを学ぶ GAP（2010）と、近傍原子密度を球面調和関数展開して回転不変なパワースペクトルを構成する汎用記述子 SOAP（2013, arXiv:1209.3140）が提案され、アモルファス炭素・シリコン・金属で驚異的な高精度を実証しました。',
    beginnerNote:
      '原子の周りの配置を「3 次元の滑らかな密度の重なり（SOAP）」として比べることで、少ない DFT データから非常に高い精度と「AI の自信度（不確実性）」を同時に出せるようになりました。',
    advancedNote:
      'Bartók et al.（2013）は既存の複数記述子を局所原子密度の基底展開という統一数学枠組みで整理し、SOAP パワースペクトル（3 体不変量）のカーネル類似度を導出。これが後のオンザフライ学習（FLARE）や多体展開（ACE）への直接の礎となった。',
    impact: 'カーネル法 MLIP の金字塔を打ち立て、原子環境表現論の数学的体系を確立した。',
  },
  {
    year: '2018–2021',
    numericYear: 2021,
    title: 'DeePMD・ACE 原子クラスター展開・第 4 世代 4G-HDNNP（QEq 非局所電荷）',
    scientists: 'L. Zhang & W. E (DeePMD) / R. Drautz (ACE) / T. W. Ko & J. Behler (4G-HDNNP)',
    category: 'mlip',
    milestoneTag: '超並列・多体基底・長距離突破',
    background:
      '第 2 世代 MLIP には「大規模スパコン並列性能」「3 体不変量の幾何学的縮退」「カットオフ r_c を超える長距離静電・非局所電荷移動の欠落」という 3 つの壁がありました。',
    summary:
      '1 億原子規模の GPU 並列 MD でゴードン・ベル賞を受賞した DeePMD（2018–2020）、任意の多体相互作用を O(N_neigh) で完全展開する ACE（Drautz 2019）、そして大域的な電荷平衡法（QEq）で非局所電荷移動を記述する第 4 世代 4G-HDNNP（Ko et al., 2021, arXiv:2009.06484）が壁を次々突破しました。',
    beginnerNote:
      '「1 億原子を動かす超高速化（DeePMD）」「離れたイオンとの電気的やり取りまで見える化（4G-HDNNP）」「あらゆる多体結合を網羅する数学表現（ACE）」が一気に揃いました。',
    advancedNote:
      'ACE の密度トリック（1 体基底和のテンソル積による高次多体構築）は 3 体記述子の縮退を解消。4G-HDNNP は局所電気陰性度 χ_i(G_i) から大域 QEq 方程式を解いて部分電荷 q_i を短距離 NN へフィードバックし、酸化還元や帯電状態変化の表現に成功した。同年 Unke et al.（2021, arXiv:2010.07067）が MLFF の包括的総説を体系化。',
    impact: 'MLIP の表現力・並列規模・長距離物理の 3 大課題を解決し、等変 GNN 世代への橋渡しとなった。',
  },
  {
    year: '2021–2022',
    numericYear: 2022,
    title: 'E(3) 等変メッセージパッシング GNN 革命（NequIP・Allegro・MACE）',
    scientists: 'S. Batzner, A. Musaelian & B. Kozinsky / I. Batatia, C. Ortner & G. Csányi',
    category: 'mlip',
    milestoneTag: '現代 MLIP の主流アーキテクチャ',
    background:
      '従来のスカラー不変記述子は中間層で 3 次元方向情報を失うため大量の DFT データが必要であり、多元素系では記述子次元が組み合わせ爆発する問題がありました。',
    summary:
      '球面調和関数テンソル特徴と Clebsch-Gordan テンソル積で E(3) 等変性を厳密実装した NequIP（Batzner et al., 2022, arXiv:2101.03164）が従来比最大 1,000 倍のデータ効率を実証。続いて厳密局所並列の Allegro と、等変 MPNN に ACE 高次多体基底を融合しわずか 2 層で最高精度を達成する MACE（Batatia et al., 2022, arXiv:2206.07697）が登場しました。',
    beginnerNote:
      '「分子を回転させたら力も同じ角度で回転する」という 3 次元の幾何学ルールを AI の内部構造そのものに埋め込むことで、圧倒的に少ない DFT データから超高精度・多元素対応を実現しました。',
    advancedNote:
      'MACE はノードごとに多体相関次数 ν=3（4 体相互作用）を 1 層で構築するため、層数 L=2 でも極めて高い精度とコンパクトな有効受容野 2r_c を両立。元素種が増えても埋め込みベクトルで線形処理できるため、周期表全体を対象とする汎用モデル化の扉を開いた。',
    impact: 'データ効率と多元素スケーラビリティの壁を破り、現代 MLIP のデファクト標準を確立した。',
  },
  {
    year: '2023–現在',
    numericYear: 2024,
    title: '動的 MD 安定性検証（Forces are not Enough）と汎用基盤モデル（uMLIP）時代',
    scientists: 'X. Fu ら (2023) / B. Deng ら (CHGNet) / I. Batatia ら (MACE-MP-0) / C. Brunken ら (2025)',
    category: 'mlip',
    milestoneTag: '周期表横断 uMLIP 基盤モデル',
    background:
      '従来は新しい材料・反応を調べるたびにゼロから数千点の DFT データを作って専用 MLIP を訓練する必要があり、また静的な力 RMSE だけでは長時間 MD の崩壊を防げないことが顕在化していました。',
    summary:
      'Fu ら（2023, arXiv:2210.07237）が静的力誤差だけでなく動的 MD 安定性・物性検証の重要性を確立。さらに Materials Project の大規模軌跡（MPtrj）等で周期表全体（約 89 元素）を事前学習した汎用基盤モデル CHGNet（2023）・MACE-MP-0（Batatia et al., 2024, arXiv:2401.00096）・SevenNet・MatterSim・PFP が登場し、「ゼロショット実行＋少量 DFT ファインチューニング」の新時代が到来しました。',
    beginnerNote:
      'ChatGPT のような「事前学習済み基盤モデル」が原子シミュレーションの世界にも誕生しました。まずは汎用 MLIP で今日すぐ構造緩和や予備 MD を試し、精密計算したい箇所だけ少量 DFT で微調整する効率的な研究スタイルが急速に広がっています。',
    advancedNote:
      'Query-by-Committee によるアクティブラーニング自動化（Brunken et al., 2025, arXiv:2505.22397）、マルチヘッド微調整、Δ-ラーニング、DFT-D3/ZBL 補正および長距離静電拡張（LES / Ewald MP）の統合により、電池・触媒・創薬・固体物理のあらゆる現場で DFT から MLIP への主役交代が進行中。',
    impact: '専用ポテンシャル自作の参入障壁を劇的に下げ、第一原理精度の大規模マルチスケール MD を民主化。',
  },
];
