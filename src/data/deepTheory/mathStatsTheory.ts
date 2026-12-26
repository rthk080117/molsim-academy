import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const MATH_STATS_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'math-beg-four-pillars',
      title: '1. シミュレーションは「4 つの数学ツール」でできている',
      paragraphs: [
        '分子動力学（MD）、量子化学（DFT）、有限要素法（FEM）、機械学習（ML）はまったく別の分野に見えますが、中身を支えている基礎数学は驚くほど共通しています。核になるのは ① 微分・偏微分（坂の傾きから力と最適化方向を知る）、② 線形代数（大量の原子やメッシュを行列で一括計算する）、③ 確率・統計（熱ゆらぎと予測の不確実性を扱う）、④ フーリエ変換（波と周波数を切り替える）の 4 本柱です。',
        'たとえば「ボールが坂を下る」現象は、MD では「原子がポテンシャルエネルギーの低い向きに力を受ける（F = −∇U）」ことであり、機械学習では「誤差（損失）が小さくなる向きにパラメータを更新する（勾配降下法）」ことと、数学的にはまったく同じ「マイナス勾配（−∇）」の計算です。',
      ],
      table: {
        headers: ['数学・統計の分野', '直感的なイメージ', 'どのシミュレーションで使われる？'],
        rows: [
          ['微分・偏微分（勾配 ∇）', '坂道の傾き・一番急な下り方向', 'MD の原子力 F=−∇U、構造最適化、NEB、ML の勾配降下法・逆伝播'],
          ['線形代数（行列・固有値）', '空間の引き伸ばし・連立方程式一括解法', 'DFT の Kohn-Sham 固有値問題、FEM 剛性行列 K u = f、PCA 主成分分析'],
          ['確率論・統計学', 'ばらつき・熱ゆらぎ・確信度の定量化', 'MC/GCMC（ボルツマン分布）、ガウス過程・ベイズ最適化、MD 統計誤差'],
          ['フーリエ変換（FFT）', '複雑な波を「どの周波数がどれだけ混ざるか」に分解', '平面波 DFT、MD の長距離静電（PME）と振動スペクトル、FNO サロゲート'],
        ],
      },
      callout: {
        tone: 'emerald',
        title: 'まずは「意味」から掴むのが最短ルート',
        text: '体験ラボでは、勾配降下の学習率を変えてボールが振動・発散する様子や、2×2 行列で円が楕円に伸びる固有ベクトル、コイン投げのベイズ更新を数式抜きで視覚的に試せます。',
      },
    },
    {
      id: 'math-beg-stats-basics',
      title: '2. 平均・分散・標準偏差・相関の基本（統計の落とし穴を避ける）',
      paragraphs: [
        'MD や MC で温度・圧力・拡散係数を測るとき、瞬間の値は熱ゆらぎで常に上下します。そこで代表値としての「平均（期待値）」と、ばらつきの大きさである「標準偏差 σ（分散 σ² の平方根）」を必ずセットで報告します。平均だけ見てばらつきを見ないと、計算の差が「本物の物理差」なのか「単なるノイズ」なのか判断できません。',
        'また機械学習・マテリアルズインフォマティクスでよく使う相関係数 r（−1 〜 +1）は「直線的な連動の強さ」を測る指標です。非線形な U 字関係では r ≈ 0 になってしまい、さらに「相関がある＝因果関係がある」ではない点（擬似相関）にも注意が必要です。',
      ],
      bullets: [
        {
          lead: '平均 μ と中央値',
          text: '外れ値が混ざる実験データでは平均が大きく引っ張られるため、中央値や四分位範囲も併用します。',
        },
        {
          lead: '標準偏差 σ と標準誤差 SE = σ/√N',
          text: 'データ 1 点ごとの散らばり（σ）と、平均値の推定精度（SE）は明確に区別します。',
        },
        {
          lead: 'ボルツマン分布の直感',
          text: 'エネルギー差 ΔE が熱エネルギー k_B T より大きいほど、高エネルギー状態は指数関数的に起きにくくなります。',
        },
      ],
    },
    {
      id: 'math-beg-optimization-map',
      title: '3. シミュレーションの最適化手法入門：なぜ「1 つのアルゴリズム」では足りないのか？',
      paragraphs: [
        '計算科学と機械学習のほとんどの問題は、突き詰めると「ある目的関数 f(x)（分子のポテンシャルエネルギー E、FEM の設計コスト、ML の損失関数 L）を最小化する x* を見つける最適化問題」へ帰着します。しかし、勾配（微分）が計算できるか・変数が何次元か・偽の谷（局所極小）がいくつあるか・1 回の評価に何時間かかるかによって、選ぶべき最適化手法は劇的に異なります。',
      ],
      table: {
        headers: ['最適化の系統', '代表手法', '得意な地形・条件', '主なシミュレーションでの出番'],
        rows: [
          ['1 次勾配法（局所）', '最急降下法 (SD)・Momentum・FIRE', '変数が数万〜数億次元でもメモリが軽く高速', 'MD の初期エネルギー極小化・NEB 経路緩和（FIRE）'],
          ['2 次・準ニュートン法', '共役勾配法 (CG)・BFGS / L-BFGS', '細長い谷・曲がった谷を曲率情報で一気に収束', 'DFT 構造最適化・CI-NEB・PINNs の高精度仕上げ（Raissi 2019）'],
          ['確率的適応勾配法', 'SGD+Momentum・Adam / AdamW', 'ミニバッチのノイズがある大規模非凸学習', '深層学習・MLIP（NequIP/MACE）・FNO・MeshGraphNets 訓練'],
          ['大域・無勾配探索', '焼きなまし法 (SA)・GA・Nelder–Mead', '微分できない・多数の局所極小を越えたい', '結晶構造探索・力場パラメータフィッティング・配座探索'],
          ['サロゲート大域最適化', 'ベイズ最適化 (BO / EGO)・信頼領域法', '1 回の評価が数時間〜数日かかる高コスト黒箱', 'FEM 装置逆設計・MI 自律実験（Jones 1998; Lookman 2019）'],
        ],
      },
    },
  ],

  intermediate: [
    {
      id: 'math-int-vector-calc',
      title: '1. ベクトル解析・数値微分・常微分方程式の数値積分',
      paragraphs: [
        '3 次元空間の物理場（温度 T、速度場 v、電界 E、電子密度 ρ）を扱うには、スカラー場の傾きを表す勾配（grad: ∇f）、湧き出しを表す発散（div: ∇·v）、渦の強さを表す回転（curl: ∇×E）、曲率・拡散を表すラプラシアン（∇²u = ∇·∇u）の 4 演算子が基本語彙になります。Navier-Stokes 方程式、Maxwell 方程式、Schrödinger 方程式、拡散方程式はすべてこれら 4 つの組み合わせで書かれます。',
        'コンピュータ上で微分を近似する際、テイラー展開から前進差分は O(h) 誤差であるのに対し、中心差分 [f(x+h)−f(x−h)]/(2h) は O(h²) 精度へ向上します。一方、MD の時間積分では単純なオイラー法（1 次精度）を使うと全エネルギーが単調増加して破綻するため、時間反転対称かつシンプレクティックな速度 Verlet 法（局所 O(Δt³)、大域 O(Δt²)）が標準採用されます。',
      ],
      formulas: [
        {
          label: 'ベクトル解析の 4 大演算子と中心差分',
          tex: '\\nabla f = \\left(\\frac{\\partial f}{\\partial x},\\frac{\\partial f}{\\partial y},\\frac{\\partial f}{\\partial z}\\right), \\qquad \\nabla^2 u = \\frac{\\partial^2 u}{\\partial x^2}+\\frac{\\partial^2 u}{\\partial y^2}+\\frac{\\partial^2 u}{\\partial z^2}, \\qquad f\'(x) = \\frac{f(x+h)-f(x-h)}{2h} + O(h^2)',
          legend: [
            { symbol: '\\nabla f', meaning: '勾配（関数が最も急増する方向。MD の力は −∇U）' },
            { symbol: '\\nabla^2 u', meaning: 'ラプラシアン（DFT の運動エネルギー −½∇² や熱拡散 κ∇²T の核）' },
            { symbol: 'O(h^2)', meaning: '刻み幅 h を半分にすると誤差が 1/4 になる 2 次精度' },
          ],
        },
      ],
    },
    {
      id: 'math-int-linalg',
      title: '2. 線形代数：固有値問題・条件数 κ(A)・特異値分解（SVD）',
      paragraphs: [
        '実対称行列 A（DFT のハミルトニアン、振動解析のヘッセ行列、PCA の共分散行列、FEM の剛性行列）は、必ず実数の固有値 λ_i と互いに直交する固有ベクトル v_i を持ちます（スペクトル定理）。幾何学的には、A は単位円を固有ベクトル方向へ λ_i 倍に引き伸ばした楕円へ変換します。',
        '連立一次方程式 A x = b を解く際の「数値的な解きにくさ」を表す最重要指標が条件数 κ(A) = |λ_max| / |λ_min| です。FEM のメッシュが極端に細長く歪んだり、回帰分析で特徴量同士が強く相関（多重共線性）すると λ_min → 0 となって κ(A) が爆発し、わずかな丸め誤差やノイズで解 x が大きく暴れます。L2 正則化（Ridge）は A + λI として全固有値を +λ 底上げし、条件数を強制的に安定化する操作に他なりません（Deisenroth et al., 2020）。',
      ],
      formulas: [
        {
          label: '固有値方程式・条件数・L2 正則化の固有値シフト',
          tex: 'A\\mathbf{v}_i = \\lambda_i \\mathbf{v}_i, \\qquad \\kappa(A) = \\frac{|\\lambda_{\\max}|}{|\\lambda_{\\min}|}, \\qquad (X^\\top X + \\lambda I)\\mathbf{w} = X^\\top \\mathbf{y}',
          legend: [
            { symbol: '\\lambda_i, \\mathbf{v}_i', meaning: '固有値（エネルギー準位・主成分分散）と固有ベクトル（軌道・主成分軸）' },
            { symbol: '\\kappa(A)', meaning: '条件数（大きいほど反復ソルバー収束が遅く、ノイズに脆弱）' },
            { symbol: '\\lambda I', meaning: 'Ridge 正則化項（最小固有値を底上げし逆行列を安定化）' },
          ],
        },
      ],
    },
    {
      id: 'math-int-prob-bayes',
      title: '3. 確率分布・中心極限定理・最尤推定（MLE）とベイズ推論',
      paragraphs: [
        '独立同分布（i.i.d.）に従う確率変数の平均は、元の分布がどのような形（一様分布や歪んだ指数分布）であっても標本数 n が増えるにつれて正規分布 N(μ, σ²/n) に近づきます（中心極限定理：CLT；Illowsky & Dean, OpenStax）。これにより信頼区間や標準誤差の計算が正当化されます。',
        'パラメータ θ の推定には、観測データが得られる確率（尤度）を最大化する最尤推定（MLE）と、事前知識 P(θ) を組み込むベイズ推定（事後分布 P(θ|D) ∝ P(D|θ)P(θ)）があります。事後分布の最大点（MAP 推定）において、ガウス事前分布を置くと L2 正則化（Ridge）、ラプラス事前分布を置くと L1 正則化（Lasso）が厳密に導出されることは、統計学と機械学習を結ぶ美しい対応関係です。',
      ],
      formulas: [
        {
          label: 'ベイズの定理と統計力学のボルツマン分布',
          tex: 'P(\\theta \\mid D) = \\frac{P(D \\mid \\theta)\\,P(\\theta)}{P(D)}, \\qquad p_i = \\frac{e^{-E_i / k_B T}}{Z}, \\quad Z = \\sum_j e^{-E_j / k_B T}',
          legend: [
            { symbol: 'P(\\theta)', meaning: '事前分布（データを見る前の仮説・正則化に対応）' },
            { symbol: 'P(D\\mid\\theta)', meaning: '尤度（モデル θ が観測データ D を説明する度合い）' },
            { symbol: 'Z', meaning: '分配関数（自由エネルギー F = −k_B T ln Z の母関数）' },
          ],
        },
      ],
    },
    {
      id: 'math-int-optimization-gradient',
      title: '4. シミュレーションの勾配最適化：CG・BFGS / L-BFGS・FIRE・Adam / AdamW の数理',
      paragraphs: [
        '単純な最急降下法 x_{k+1} = x_k − η∇f(x_k) は、ヘッセ行列の条件数 κ が大きい細長い谷（原子の伸縮振動と回転振動が混在する分子構造など）で谷の壁を行き来する「ジグザグ現象」に陥り極端に遅くなります。これを打開する古典的解法が①過去の探索方向と共役な方向へ進む「共役勾配法（CG）」、②毎ステップの座標差 s_k と勾配差 y_k だけから逆ヘッセ行列 H_k ≈ (∇²f)⁻¹ を逐次近似する「準ニュートン法 BFGS（および直近 m ≈ 10 ステップのみ保持して O(mN) メモリで動く L-BFGS：Nocedal & Wright）」です。',
        '分子動力学や CI-NEB（Henkelman et al., 2000）では、粒子が力と同じ向きに動いている間は加速し、谷底を通り過ぎて速度と力が逆向き（P = F·v < 0）になった瞬間に速度をゼロリセットする慣性緩和法「FIRE（Fast Inertial Relaxation Engine：Bitzek et al., 2006）」が極めて頑健です。一方、ニューラルネットや PINNs・MLIP のミニバッチ学習では、勾配の 1 次・2 次モーメントから要素ごとの学習率を自動スケーリングする Adam（Kingma & Ba, 2015）と、重み減衰を独立化した AdamW（Loshchilov & Hutter, 2019）が世界標準となっています。',
      ],
      formulas: [
        {
          label: 'BFGS 逆ヘッセ更新則（曲率条件 s_kᵀ y_k > 0）と直線探索（Armijo / Wolfe 条件）',
          tex: '\\mathbf{H}_{k+1} = (\\mathbf{I} - \\rho_k \\mathbf{s}_k \\mathbf{y}_k^\\top)\\mathbf{H}_k(\\mathbf{I} - \\rho_k \\mathbf{y}_k \\mathbf{s}_k^\\top) + \\rho_k \\mathbf{s}_k \\mathbf{s}_k^\\top, \\qquad \\rho_k = \\frac{1}{\\mathbf{y}_k^\\top \\mathbf{s}_k}',
        },
        {
          tex: '\\mathbf{s}_k = \\mathbf{x}_{k+1} - \\mathbf{x}_k, \\qquad \\mathbf{y}_k = \\nabla f(\\mathbf{x}_{k+1}) - \\nabla f(\\mathbf{x}_k), \\qquad \\mathbf{p}_k = -\\mathbf{H}_k \\nabla f(\\mathbf{x}_k)',
          legend: [
            { symbol: '\\mathbf{H}_k', meaning: '2 階微分（ヘッセ行列）を陽に計算せず 1 階勾配の履歴だけで超一次収束（Superlinear）を実現する近似逆ヘッセ行列' },
            { symbol: '\\text{Adam} \\to \\text{L-BFGS}', meaning: 'PINNs（Raissi et al., 2019）等で定番の 2 段階訓練：まず Adam で大域探索し、後半を L-BFGS で高精度収束させる' },
          ],
        },
      ],
    },
  ],

  advanced: [
    {
      id: 'math-adv-variational-ad',
      title: '1. 変分原理・弱形式・自動微分（AD）の統一的理解',
      paragraphs: [
        '現代シミュレーションの多くは「汎関数（関数の関数）の停留条件」として定式化されます。DFT では電子密度 n(r) の汎関数 E[n] の汎関数微分 δE/δn(r) = μ から Kohn-Sham 方程式が導かれ、FEM では PDE の両辺にテスト関数 v を掛けてガウスの発散定理で部分積分することで 2 階微分を 1 階微分へ緩和した「弱形式（ガラーキン法）」を得ます。',
        '一方、MLIP の力計算 F_i = −∂E_θ/∂R_i や PINN の PDE 残差計算では、数値差分（打切り誤差＋丸め誤差）でも数式処理（式爆発）でもない「自動微分（Automatic Differentiation: AD）」が使われます（Baydin et al., 2018）。特に逆伝播モード（Reverse-mode AD）は出力がスカラー（エネルギー E や損失 L）なら入力次元（数万パラメータや 3N 原子座標）によらず順計算の数倍のコストで全偏微分をマシン精度で同時算出できます。',
      ],
      formulas: [
        {
          label: 'ガウスの発散定理による弱形式化',
          tex: '\\int_\\Omega (-\\nabla\\cdot(\\kappa\\nabla u))\\,v\\,d\\Omega = \\int_\\Omega \\kappa\\nabla u\\cdot\\nabla v\\,d\\Omega - \\int_{\\partial\\Omega} \\kappa(\\nabla u\\cdot\\mathbf{n})v\\,d\\Gamma',
          legend: [
            { symbol: 'v', meaning: 'テスト関数（重み関数）' },
            { symbol: '\\partial\\Omega', meaning: '境界（ノイマン境界条件＝熱流束が自然に現れる）' },
          ],
        },
      ],
    },
    {
      id: 'math-adv-autocorr',
      title: '2. 時系列の自己相関とブロック平均（MD / MC 統計誤差の真実）',
      paragraphs: [
        'MD や MC の連続するフレーム x_t と x_{t+1} は物理的に強く相関しているため、独立同分布（i.i.d.）の仮定が成り立ちません。そのままナイーブな標準誤差 σ/√N を計算すると、真の統計誤差を √g 倍（しばしば 3〜10 倍以上！）過小評価してしまい、論文や設計判断で偽の有意差を生む原因になります（Grossfield et al., 2018）。',
        '正しい誤差評価には、正規化自己相関関数 C(Δt) から積分自己相関時間 τ_int = Σ C(Δt) を求めて統計的非効率性 g = 1 + 2τ_int と有効独立サンプル数 N_eff = N / g を算出するか、時系列を長さ B のブロックに分割してブロック平均の分散がプラトー（平坦域）に達する値を読む Flyvbjerg-Petersen ブロック平均法を使います。',
      ],
      formulas: [
        {
          label: '統計的非効率性 g・有効サンプル数 N_eff・真の標準誤差',
          tex: 'g = 1 + 2\\sum_{\\Delta t=1}^{\\infty} C(\\Delta t) = 1 + 2\\tau_{\\mathrm{int}}, \\qquad N_{\\mathrm{eff}} = \\frac{N}{g}, \\qquad \\mathrm{SE}_{\\mathrm{true}} = \\sqrt{\\frac{g}{N}}\\,\\sigma',
          legend: [
            { symbol: 'C(\\Delta t)', meaning: 'ラグ Δt の自己相関関数' },
            { symbol: 'g', meaning: '統計的非効率性（独立サンプル 1 個を得るのに必要なフレーム数）' },
            { symbol: '\\mathrm{SE}_{\\mathrm{true}}', meaning: '自己相関を考慮した正しい平均値の不確実性' },
          ],
        },
      ],
    },
    {
      id: 'math-adv-fft-kl',
      title: '3. フーリエ空間・畳み込み定理・情報理論（KL ダイバージェンス）',
      paragraphs: [
        'フーリエ変換 F[f](k) は空間の微分演算 ∂/∂x を波数空間の単なる掛け算 ik へ、畳み込み積分 (f * g)(x) を各波数の点ごとの積 F[f](k)·F[g](k) へ変換します（畳み込み定理）。高速フーリエ変換（FFT）は計算量を O(N²) から O(N log N) へ劇的に下げるため、平面波 DFT の運動エネルギー計算、MD の長距離静電計算（PME）、そして Fourier Neural Operator（FNO）のカーネル積分層の中核アルゴリズムになっています。',
        'また確率分布 P（真の分布）と Q（モデル分布）の隔たりを測るカルバック・ライブラー情報量 D_KL(P ‖ Q) = Σ P(x) ln[P(x)/Q(x)] ≥ 0 の最小化は、分類問題の交差エントロピー損失最小化や、変分ベイズ推論（ELBO 最大化）・自由エネルギー摂動法（FEP）の誤差解析と直接結びついています。',
      ],
      formulas: [
        {
          label: '畳み込み定理と KL ダイバージェンス',
          tex: '\\mathcal{F}[f * g](k) = \\mathcal{F}[f](k)\\cdot\\mathcal{F}[g](k), \\qquad D_{\\mathrm{KL}}(P \\parallel Q) = \\sum_x P(x)\\ln\\frac{P(x)}{Q(x)} \\ge 0',
          legend: [
            { symbol: '\\mathcal{F}', meaning: 'フーリエ変換（FFT で O(N log N) 計算）' },
            { symbol: 'D_{\\mathrm{KL}}', meaning: 'KL ダイバージェンス（P=Q のときのみ 0、非対称）' },
          ],
        },
      ],
    },
    {
      id: 'math-adv-constrained-global-opt',
      title: '4. 制約付き最適化（KKT 条件）・信頼領域法・大域最適化（SA / EGO）と多目的パレート最適',
      paragraphs: [
        '実際の工学・分子設計では「最大温度 ≤ 120 °C」「組成の和 ∑x_i = 1」「結合長固定（SHAKE）」といった等式・不等式制約が必ず伴います。これらを統一的に扱う必要条件がラグランジュ乗数法を不等式制約へ拡張した「KKT（Karush–Kuhn–Tucker）条件」です（SVM のサポートベクター疎性も KKT 相補性条件 μ_j g_j(x*) = 0 から直接導かれます）。また非線形問題で近似モデル（2 次テイラーや低忠実度サロゲート）の信頼できる半径 Δ_k を適応制御しながら収束を保証する「信頼領域法（Trust-Region）」は、マルチフィデリティ最適化（Peherstorfer et al., 2018 Alg. 5.1）で 1 次整合性と組み合わせることで高忠実度最適解への大域収束を厳密保証します。',
        '一方、局所極小が無数にある多峰性エネルギー地形では、Metropolis 基準（Metropolis et al., 1953）で一時的なエネルギー上昇を確率 exp(−ΔE / k_B T) で許容しつつ温度 T を徐々に下げる「シミュレーテッドアニーリング（SA）」や進化計算（GA / CMA-ES）、さらに 1 回数時間の FEM/DFT を最小回数で大域最適化する「EGO / ベイズ最適化（Jones et al., 1998; Frazier, 2018; Lookman et al., 2019）」が威力を発揮します。複数目標がトレードオフ（例：高収率 vs 低コスト vs 低温度ムラ）にある場合は、他を悪化させずに 1 つも改善できない非劣解集合「パレートフロント」を NSGA-II や EHVI で探索します。',
      ],
      formulas: [
        {
          label: '制約付き最適化のラグランジュ関数と KKT 条件（Deisenroth et al., 2020）',
          tex: '\\mathcal{L}(\\mathbf{x}, \\boldsymbol{\\lambda}, \\boldsymbol{\\mu}) = f(\\mathbf{x}) + \\sum_i \\lambda_i h_i(\\mathbf{x}) + \\sum_j \\mu_j g_j(\\mathbf{x})',
        },
        {
          tex: '\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{0}, \\qquad g_j(\\mathbf{x}^*) \\le 0, \\qquad \\mu_j \\ge 0, \\qquad \\mu_j g_j(\\mathbf{x}^*) = 0 \\;\\text{（相補性条件）}',
          legend: [
            { symbol: '\\mu_j g_j(\\mathbf{x}^*) = 0', meaning: '最適解が不等式境界に触れていない（g_j < 0）なら乗数 μ_j = 0（不活性制約）。境界に張り付く制約のみ正の力 μ_j > 0 が働く' },
            { symbol: 'P_{\\mathrm{SA}} = \\exp(-\\Delta f / T_k)', meaning: 'シミュレーテッドアニーリングの Metropolis 採択確率。高温で障壁を越え低温で深い大域極小へ凍結させる' },
          ],
        },
      ],
    },
  ],
};
