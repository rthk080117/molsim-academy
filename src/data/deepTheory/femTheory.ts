import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const CFD_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'cfd-beg-dimensionless',
      title: 'CFD を読み解く最重要無次元数（Re・Pr・Pe・Nu）の直感ガイド',
      paragraphs: [
        '流体や熱輸送の現象は、装置の大きさや液体の種類が変わっても「無次元数」が一致すれば物理的にまったく相似な振る舞いをします。化学反応器やマイクロ波フロー加熱器の CFD 解析では、次の 4 つの無次元数を最初に見積もるだけで「流れが乱れるか」「熱が流れに運ばれるか・壁へ逃げるか」が瞬時に見通せます。',
      ],
      table: {
        headers: ['無次元数', '定義式（比の意味）', '値が小さいとき', '値が大きいとき（実務の読み方）'],
        rows: [
          ['レイノルズ数 Re', '慣性力 / 粘性力 = ρUL/μ', '層流（滑らかな放物線分布、混合は遅い）', '乱流（激しい渦混合、熱伝達と ΔP が急増）'],
          ['プラントル数 Pr', '運動量拡散 / 熱拡散 = μC_p/k', '液体金属（熱が一瞬で広がる）', '水（Pr≈7）・油/グリセリン（Pr>100：温度境界層が薄い）'],
          ['ペクレ数 Pe', '対流輸送 / 拡散輸送 = UL/α = Re·Pr', '熱伝導（拡散）が支配的', '移流（流れによる運び）が支配的。ホットスポットが下流へ流れる'],
          ['ヌセルト数 Nu', '対流熱伝達 / 伝導熱伝達 = hL/k', '純粋な熱伝導極限（層流管内 Nu≈3.66–7.54）', '乱流・薄境界層により壁面冷却効率が劇的に高い'],
        ],
      },
      callout: {
        tone: 'emerald',
        title: '流路サイズと圧力損失 ΔP のスケーリング感覚',
        text: 'マイクロリアクター（幅 1 mm）で熱を素早く冷やしたいとき、流路高さを半分にすると同じ流速でも圧力損失 ΔP は 4 倍（体積流量一定なら 8〜16 倍！）に跳ね上がります。伝熱・均一化とポンプ負荷のトレードオフを定量設計できるのが CFD の真価です。',
      },
    },
  ],
  intermediate: [
    {
      id: 'cfd-int-bc-yplus',
      title: 'CFD 境界条件の選び方と壁面境界層（y⁺ と壁面法則）',
      paragraphs: [
        'CFD シミュレーションの成否の半分は「正しい境界条件の設定」と「壁面近傍メッシュの解像度」で決まります。特に壁面では流体が静止する粘着条件（No-slip: u = 0）により急峻な速度勾配（速度境界層）が生まれ、ここでのせん断応力 τ_w が圧力損失と壁面熱伝達率を支配します。',
      ],
      formulas: [
        {
          label: '壁面せん断応力・摩擦速度 u_τ・無次元壁距離 y⁺',
          tex: '\\tau_w = \\mu \\left.\\frac{\\partial u}{\\partial y}\\right|_{y=0}, \\qquad u_\\tau = \\sqrt{\\frac{\\tau_w}{\\rho}}, \\qquad y^+ = \\frac{\\rho u_\\tau y}{\\mu}',
          legend: [
            { symbol: 'y^+ < 5', meaning: '粘性底層（u⁺ = y⁺）。低 Re 型 k-ω SST 等で境界層を直接解く場合は第 1 層メッシュを y⁺ ≈ 1 未満にする' },
            { symbol: '30 < y^+ < 300', meaning: '対数則領域（u⁺ = (1/κ) ln y⁺ + B）。壁関数を使う高 Re 型 k-ε モデルの第 1 層配置目安' },
          ],
        },
      ],
      bullets: [
        { lead: '入口境界条件（Dirichlet）', text: '一様流速または発達済み放物線速度プロファイル、乱流強度 I と乱流長さスケールを指定します。入口直後は助走区間が必要なため、解析対象の上流側に十分な助走流路を設けます。' },
        { lead: '出口境界条件（圧力基準）', text: 'ゲージ圧 p = 0 および法線速度勾配ゼロ（∂u/∂n = 0）が標準です。出口に逆流渦がかかると計算が発散しやすいため、障害物やステップの下流は十分に長く延長します。' },
        { lead: 'メッシュ独立性検証（GCI）', text: '粗・中・細の 3 段階メッシュで圧力損失 ΔP や最高温度を比較し、格子収束指標（Grid Convergence Index）が 1–2% 未満に収束していることを確認して初めて結果を信頼できます。' },
      ],
    },
  ],
  advanced: [
    {
      id: 'cfd-adv-fem-stab-turb',
      title: 'FEM-CFD の LBB（inf-sup）条件・SUPG/PSPG 安定化と乱流階層（RANS / LES / DNS）',
      paragraphs: [
        '非圧縮性 Navier-Stokes 方程式を標準 Galerkin 有限要素法で離散化すると、①高ペクレ数・高レイノルズ数（移流優勢）で解が激しい鋸歯状の数値振動を起こす、②速度と圧力に同じ次数の要素（例：P1/P1）を使うと圧力場が市松模様に発散する（Ladyzhenskaya-Babuška-Brezzi [LBB / inf-sup] 条件違反）、という 2 つの本質的数値障害が生じます。',
        'COMSOL や FEniCSx などの現代 FEM-CFD ソルバーは、Taylor-Hood 混合要素（速度 2 次 P2・圧力 1 次 P1）の採用、あるいは残差に基づく SUPG（Streamline Upwind Petrov-Galerkin：流線方向への一貫人工粘性）＋ PSPG（Pressure-Stabilizing Petrov-Galerkin）安定化法によって、精度を損なわずに安定解を得ます。',
      ],
      formulas: [
        {
          label: 'RANS 方程式のレイノルズ応力と Boussinesq 渦粘性仮説（k-ω SST / k-ε）',
          tex: '-\\rho\\overline{u_i\' u_j\'} = \\mu_t\\left(\\frac{\\partial \\bar{u}_i}{\\partial x_j} + \\frac{\\partial \\bar{u}_j}{\\partial x_i}\\right) - \\frac{2}{3}\\rho k \\delta_{ij}, \\qquad N_{\\mathrm{DNS}} \\sim \\mathrm{Re}^{9/4}',
          legend: [
            { symbol: '\\mu_t', meaning: '乱流渦粘性係数（k-ε では μ_t = ρ C_μ k²/ε）。分子粘度 μ の数十〜数千倍に達し混合・熱輸送を激増させる' },
            { symbol: 'N_{\\mathrm{DNS}}', meaning: '全渦を直接解像する DNS の必要格子点数（時間刻みも含めると計算量は Re³ 規模で爆発）' },
          ],
        },
      ],
    },
  ],
};

export const MICROWAVE_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'mw-beg-debye-temp',
      title: 'なぜ 2.45 GHz で水は温まり、氷やヘキサンは温まりにくいのか？',
      paragraphs: [
        'マイクロ波（2.45 GHz）では電場の向きが 1 秒間に 24.5 億回も反転します。液体の水分子は強い電気双極子を持ち、電場に追従して回転しようとしますが、周囲の水分子との水素結合による粘性抵抗でわずかに遅れ（位相ズレ）が生じ、この摩擦エネルギーが熱になります（誘電緩和加熱）。',
        'ところが「氷」では水分子が結晶格子にガッチリ固定されて回転できないため誘電損失 ε\'\' が液体の水の約 1/1000 以下に激減し、ほとんど温まりません（電子レンジで冷凍食品が解凍ムラを起こす理由！）。また「ヘキサン」や「テフロン」はそもそも電気的な偏り（双極子）を持たないためマイクロ波が素通りします。',
      ],
      table: {
        headers: ['物質（2.45 GHz, 25℃）', '誘電率 ε\'', '誘電損失 ε\'\'', 'tan δ', '浸透深さ D_p の目安'],
        rows: [
          ['純水（25℃）', '約 78', '約 9.5〜12', '0.12〜0.15', '約 1.4〜1.8 cm（高温 80℃ では ε\'\' 低下し D_p ≈ 4 cm へ拡大）'],
          ['エタノール', '約 6〜9', '約 5〜7', '0.7〜0.9', '約 0.8〜1.2 cm（tan δ 極めて高く急速加熱）'],
          ['食塩水（0.5–1 M）', '約 70', '実効 25〜60+', '0.4〜0.9+', '約 0.2〜0.5 cm（イオン導電率 σ による表皮効果で表面のみ激熱）'],
          ['氷（−10℃）', '約 3.2', '約 0.003', '0.0009', '約 10 m 以上（ほぼ透明で温まりにくい）'],
          ['n-ヘキサン / 石英ガラス / PTFE', '約 1.9〜3.8', '< 0.002', '< 0.0005', '数 m〜数十 m（マイクロ波反応管の容器材料に最適）'],
        ],
      },
      callout: {
        tone: 'rose',
        title: '熱暴走（Thermal Runaway）のメカニズム',
        text: '純水は温度が上がると粘度が下がって双極子が楽に回れるようになるため ε\'\' が下がり自己安定化しやすい一方、セラミックス（ジルコニア・SiC）やイオン液体・一部高分子は温度上昇とともにイオン導電率 σ が指数関数的に急増するため、少し熱い場所がさらに激しくマイクロ波を吸収して一瞬で局所溶融する「熱暴走」を起こします。',
      },
    },
  ],
  intermediate: [
    {
      id: 'mw-int-debye-s-param',
      title: 'Debye 誘電緩和モデルとマルチポート S パラメータ・インピーダンス整合',
      paragraphs: [
        '極性液体の複素誘電率 ε*(ω) の周波数依存性は、緩和時間 τ（双極子が向きを変える特徴時間）を用いた Debye モデルで鮮やかに記述されます。誘電損失 ε\'\'(ω) は ωτ = 1（緩和周波数 f_rel = 1/(2πτ)）で最大ピークを取ります。25℃ の純水の緩和周波数は約 19 GHz ですが、2.45 GHz は「適度な発熱効率」と「数 cm の実用的な浸透深さ」を両立する絶妙な周波数帯です。',
      ],
      formulas: [
        {
          label: 'Debye 誘電緩和モデルとイオン導電率を含む実効複素誘電率',
          tex: '\\varepsilon^*(\\omega) = \\varepsilon_\\infty + \\frac{\\varepsilon_s - \\varepsilon_\\infty}{1 + j\\omega\\tau} - j\\frac{\\sigma}{\\omega\\varepsilon_0}, \\qquad \\varepsilon\'\'_{\\mathrm{eff}}(\\omega) = \\frac{(\\varepsilon_s - \\varepsilon_\\infty)\\omega\\tau}{1 + (\\omega\\tau)^2} + \\frac{\\sigma}{\\omega\\varepsilon_0}',
          legend: [
            { symbol: '\\varepsilon_s, \\varepsilon_\\infty', meaning: '静的（低周波）比誘電率と高周波（光学）比誘電率（MD の双極子自己相関関数から第一原理計算可能！）' },
            { symbol: '\\tau', meaning: '双極子配向緩和時間（温度が上がると粘度が下がり τ が短くなる）' },
          ],
        },
        {
          label: '媒質内波長短縮とリターンロス（dB 表示）',
          tex: '\\lambda_m \\approx \\frac{\\lambda_0}{\\sqrt{\\varepsilon\'}}, \\qquad \\mathrm{RL}\\,[\\mathrm{dB}] = -20\\log_{10}|S_{11}|',
          legend: [
            { symbol: '\\lambda_m', meaning: '2.45 GHz の自由空間波長 λ₀ = 12.24 cm に対し、水中（ε\'≈78）では λ_m ≈ 1.38 cm まで約 1/9 に縮み、狭い反応管内でも定在波ホットスポットが多発する！' },
          ],
        },
      ],
    },
  ],
  advanced: [
    {
      id: 'mw-adv-nedelec-pml',
      title: '電磁波 FEM の辺要素（Nédélec 要素）・PML 吸収境界と導波管高次モード',
      paragraphs: [
        'ベクトルヘルムホルツ方程式 ∇×(μ_r⁻¹ ∇×E) - k₀² ε_r* E = 0 を通常の節点ベース Lagrange 有限要素で解くと、∇·E = 0 の制約を破る非物理的な偽固有値（スプリアスモード）が大量に混入し解が破綻します。これを数学的に完全解決したのが、接線方向成分の連続性だけを要素辺上で課す H(curl) 適合要素（Nédélec 辺要素）です。',
        'さらに、開放空間への電磁波放射を有限計算領域で反射なく打ち切るために、座標を複素伸縮させた人工異方性減衰媒質である PML（Perfectly Matched Layer：完全整合層）を領域外周に配置します。',
      ],
      formulas: [
        {
          label: 'ベクトルヘルムホルツ方程式の弱形式（Nédélec 辺要素）と矩形導波管 TE_mn 遮断周波数',
          tex: '\\int_\\Omega \\left[ \\mu_r^{-1}(\\nabla\\times\\mathbf{E})\\cdot(\\nabla\\times\\mathbf{W}) - k_0^2 \\varepsilon_r^* \\mathbf{E}\\cdot\\mathbf{W} \\right] d\\Omega = -j\\omega\\mu_0 \\int_{\\partial\\Omega_{\\mathrm{port}}} (\\mathbf{n}\\times\\mathbf{H})\\cdot\\mathbf{W}\\,d\\Gamma',
        },
        {
          tex: 'f_{c,mn} = \\frac{c}{2\\sqrt{\\mu_r \\varepsilon_r}} \\sqrt{\\left(\\frac{m}{a}\\right)^2 + \\left(\\frac{n}{b}\\right)^2}, \\qquad \\beta = \\sqrt{k^2 - k_c^2}',
          legend: [
            { symbol: 'a > b', meaning: '矩形導波管の断面幅と高さ。基本モード TE₁₀（m=1, n=0）と第2モード TE₂₀（m=2, n=0）の間の単一モード帯域で運用するのが設計の基本' },
          ],
        },
      ],
    },
  ],
};

export const FEM_CORE_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'fem-core-beg-turner-hughes',
      title: '有限要素法（FEM）の誕生（Turner et al., 1956）と CAD 一体化の革新（Hughes et al., 2005）',
      paragraphs: [
        '現代の有限要素法（FEM）の工学的原点となった Turner, Clough, Martin, & Topp (1956) は、航空機の薄い後退翼のたわみと振動を解析するため、「複雑な構造物を三角形・四角形・梁などの単純な基本要素に分割し、各要素のばね定数行列（剛性マトリクス [K]）を節点で足し合わせるだけで全体の変形を解く」直接剛性法（Direct Stiffness Method）を確立しました。従来の初等梁理論では見落とされていたせん断遅れ（shear lag）とウェブ変形による 25% もの追加たわみを、要素分割によって誤差約 2% で見事に捉えたのです。',
        'しかし半世紀後の産業界（自動車・航空・造船）では、CAD で設計した滑らかな曲面形状を三角形・四面体の多角形メッシュへ変換・修正する作業だけで解析総時間の約 80%（自動車 1 台で約 4 ヶ月！）を費やす深刻なボトルネックが生まれました。Hughes, Cottrell, & Bazilevs (2005) が提唱したアイソジオメトリック解析（Isogeometric Analysis: IGA）は、CAD が標準採用している滑らかな曲線・曲面関数 NURBS をそのまま FEM の基底関数に使うことで、粗い要素分割の段階から「厳密な幾何形状」を保ち、メッシュ細分化時に CAD へ戻る手間を根本から解消しました。',
      ],
      callout: {
        tone: 'emerald',
        title: 'なぜ多角形メッシュ近似は薄肉シェルや流体で危険なのか？（Hughes et al., 2005 Fig. 1–2）',
        text: '円筒シェルのような薄肉構造は幾何形状のわずかなズレに極めて敏感で、板厚の 1%〜50% の多面体メッシュ誤差だけで座屈荷重が大きく狂います。また圧縮性 CFD でも、曲面を折れ線（区分線形）で近似すると翼面に非物理的な「偽エントロピー層」が発生しますが、滑らかな幾何写像を用いれば完全に消失します。',
      },
    },
    {
      id: 'fem-core-beg-comsol-multiphysics',
      title: 'COMSOL Multiphysics の設計思想（Li et al., 2009; Dickinson et al., 2014）と「物理的結合 vs 数値的結合」（Keyes et al., 2013）',
      paragraphs: [
        '汎用マルチフィジックス FEM ソフトの代表格である COMSOL Multiphysics（2005 年以前は FEMLAB）は、スウェーデン王立工科大学（KTH）の数値解析の大家 Germund Dahlquist 教授の大学院生たちのプロジェクトから誕生しました（Li et al., 2009）。従来の専用シミュレータが支配方程式をブラックボックスの奥に隠していたのに対し、COMSOL は「定義済み物理インターフェース（流体・伝熱・電磁波・電気化学など）」と「任意の数式をそのまま入力できる一般 PDE／弱形式インターフェース」を同じ土台で自由に連成できる点が最大の革新です。式そのものが画面に見えるため、実務設計だけでなく物理教育ツールとしても極めて高い価値を持ちます。',
        '一方、複数物理を連成する際の大原則として Keyes et al. (2013) は「分離できると証明されるまでは連成とみなせ（Coupled until proven decoupled）」と強調しています。また現場で非常に混同されやすい「物理的な結合の強さ（Strong / Weak）」と「数値解法上の結合度合い（Tight / Loose）」を明確に区別することが重要です。',
      ],
      table: {
        headers: ['分類軸（Keyes et al., 2013 Sec. 2）', '強い / 密（Strong / Tight）', '弱い / 疎（Weak / Loose）', '実務上の重要ポイント'],
        rows: [
          ['物理的結合（Strong vs Weak）', '非対角連成項（例：温度→誘電率 ε*(T)、流体圧⇔弾性壁変形）が大きく双方向に強く干渉', '片方向影響（例：定温流れ→希薄溶質輸送）や連成項の振幅が小さい', '自然現象そのものの性質であり、解法を変えても消えない'],
          ['数値的結合（Tight vs Loose）', '完全連成（Monolithic / Newton / JFNK）または各時間刻み内で残差収束まで反復', '演算子分割（Operator Splitting）や 1 パス逐次（Block Gauss–Seidel）で単一物理ソルバーを順に実行', '物理が「強結合」でも疎結合で解こうとすると無条件不安定化（付加質量不安定など）が起きる'],
        ],
      },
      callout: {
        tone: 'amber',
        title: 'COMSOL を使う上での「ブラックボックスの罠」（Dickinson et al., 2014）',
        text: '使いやすい GUI で誰でも美しいカラーコンターを出せる反面、メッシュ収束性の検証や物理仮定（電気的中性、層流／乱流、境界条件の妥当性）の確認を怠ると「見栄えは綺麗だが物理的に誤った解」を量産します。Dickinson et al. (2014) は、数値解の物理的妥当性を検証する責任は常に利用者自身にあると強く警鐘を鳴らしています。',
      },
    },
  ],
  intermediate: [
    {
      id: 'fem-core-int-direct-stiffness-iga',
      title: '直接剛性法（Turner et al., 1956）の 6 ステップと FEA vs IGA（Hughes et al., 2005 Table 1）',
      paragraphs: [
        'Turner et al. (1956, Sec. VII) が定式化した直接剛性法のワークフローは、今日の COMSOL や ANSYS の内部処理そのものです：①複雑構造を節点で結ばれた基本要素へ理想化、②各要素の剛性行列 [K]_e を導出（例：定ひずみ三角形 CST は 2n − 3 = 3 個のひずみ状態から [K] = [T][S] で 6×6 行列を構成、Eq. 17–22）、③全節点で重ね合わせて全体剛性行列 [K]（3n×3n）を組立――この時点では剛体運動を許すため [K] は特異（det K = 0）、④変位ゼロの支持境界条件に対応する行と列を削除して正則行列 [A] へ縮約（Eq. 7c–9b）、⑤連立方程式 {F} = [K]{δ} を解いて変位と反力を取得、⑥各要素の応力・内力を復元します。',
        'さらに四角形要素を 4 つの三角形＋重心内部節点 5 へ分割した際、外部荷重ゼロ（F_{x5} = F_{y5} = 0）の内部節点を代数的に消去する静的縮約（Schur 補行列 [K]_rect = [A] − [B][C]⁻¹[B]ᵀ, Eq. 26）や、固有振動解析の次元削減 [K*] = [P]ᵀ[K][P]（Eq. 37）もこの 1 論文で提示されました。',
      ],
      formulas: [
        {
          label: 'Turner et al. (1956) 直接剛性方程式・三角形要素・静的縮約（Schur 補行列 Eq. 3, 21, 26）',
          tex: '\\{\\mathbf{F}\\} = [\\mathbf{K}]\\{\\boldsymbol{\\delta}\\}, \\qquad [\\mathbf{K}]_{\\mathrm{tri}} = [\\mathbf{T}][\\mathbf{S}], \\qquad [\\mathbf{K}]_{\\mathrm{rect}} = [\\mathbf{A}] - [\\mathbf{B}][\\mathbf{C}]^{-1}[\\mathbf{B}]^\\top',
          legend: [
            { symbol: '[\\mathbf{K}]_{\\mathrm{rect}}', meaning: '四角形内部の重心節点 5 を外部荷重ゼロ条件で消去し、10×10 から 8×8 へ厳密縮約する静的縮約公式' },
          ],
        },
        {
          label: 'Hughes et al. (2005) NURBS 有理 B-スプライン基底関数（Eq. 11–12）',
          tex: 'R_i^p(\\xi) = \\frac{N_{i,p}(\\xi)\\,w_i}{\\sum_{\\hat{i}=1}^{n} N_{\\hat{i},p}(\\xi)\\,w_{\\hat{i}}}, \\qquad \\mathbf{C}(\\xi) = \\sum_{i=1}^{n} R_i^p(\\xi)\\,\\mathbf{B}_i',
          legend: [
            { symbol: 'N_{i,p}(\\xi), w_i', meaning: '次数 p の B-スプライン基底（非負・1 の分割）と射影重み w_i。重み付き有理化により円・楕円・トーラス等の二次曲面を厳密表現できる' },
          ],
        },
      ],
      table: {
        headers: ['比較項目（Hughes et al., 2005 Table 1）', '従来の有限要素法（FEA）', 'アイソジオメトリック解析（IGA / NURBS）'],
        rows: [
          ['離散化の基準点・変数', '節点（Nodal points）と節点変数', '制御点（Control points）と制御変数'],
          ['領域分割と補間性', '要素メッシュ（基底は節点値を厳密補間）', 'ノット区間（基底は制御点を一般には補間しない）'],
          ['幾何形状表現', '区分多項式による近似幾何（細分化時に CAD 再参照が必要）', '最粗メッシュ（例：2 要素）から厳密な CAD 幾何形状を永続保持'],
          ['不連続データへの応答', '高次ラグランジュ多項式で Gibbs 振動が増大（Fig. 15a）', '変分減少性（Variation Diminishing）により単調で振動なし（Fig. 15b）'],
          ['質量行列の符号・共通性質', '高次要素で負成分あり（共通：コンパクト台・1 の分割・パッチテスト合格）', '全次数で非負基底（N_{i,p} ≥ 0）→ 質量行列の全成分が非負！'],
        ],
      },
    },
    {
      id: 'fem-core-int-comsol-electrochem-pde',
      title: 'COMSOL 物理インターフェース階層・特異点メッシング（Dickinson et al., 2014）と一般 PDE 連成（Li et al., 2009）',
      paragraphs: [
        'Dickinson, Ekström, & Fontes (2014) は、電気化学解析を例に COMSOL の階層的な「物理インターフェース」設計を整理しています。単純なオームの法則だけ解く 1 次電流分布から、電極反応速度（Butler–Volmer 式）を加えた 2 次電流分布、支持電解質過剰の拡散・対流（Electroanalysis）、さらにイオン泳動と電気的中性を連成する 3 次電流分布（Nernst–Planck）、濃厚溶液の Maxwell–Stefan 方程式まで、必要な物理複雑度に応じて段階的にモデルを高度化できます。',
        'さらに Li et al. (2009) が地下水流動（Darcy / Brinkman / Richards 方程式と溶質・熱連成）で示したように、COMSOL はあらゆる時間依存・非線形偏微分方程式を統一的な係数形式 PDE（Coefficient-Form PDE, Eq. 1）として記述できます。たとえば 2 次元不圧帯水層の非線形 Boussinesq 方程式は拡散係数に c = k·u を入力するだけで実装でき、それを c = T へ 1 箇所書き換えるだけで線形な被圧帯水層モデルへ即座に切り替えられます。円形島ベンチマークでは解析解と RMS 誤差 1.7×10⁻⁷ m で一致し、浮力駆動の密度流・溶質強連成（Elder 問題）や CAD（SolidWorks / Parasolid）との双方向ライブ連携も単一環境で完結します。',
      ],
      formulas: [
        {
          label: 'COMSOL 係数形式一般 PDE（Li et al., 2009 Eq. 1）と電気化学 Nernst–Planck 輸送（Dickinson et al., 2014 Eq. 1, 7）',
          tex: 'e_a \\frac{\\partial^2 u}{\\partial t^2} + d_a \\frac{\\partial u}{\\partial t} + \\nabla\\cdot(-c\\nabla u - \\alpha u + \\gamma) + a u + \\boldsymbol{\\beta}\\cdot\\nabla u = f',
          legend: [
            { symbol: 'c, d_a, \\boldsymbol{\\beta}, f', meaning: '拡散係数（非線形 c=k·u も可）、時間減衰、移流速度、ソース項。未知数 u 自体や他物理変数を数式で直接代入し任意連成を構築' },
          ],
        },
        {
          tex: '\\mathbf{N}_i = -D_i\\nabla c_i - z_i u_{m,i} F c_i \\nabla\\varphi_l + c_i \\mathbf{u}, \\qquad \\frac{\\partial c_i}{\\partial t} = D_i\\nabla^2 c_i - \\mathbf{u}\\cdot\\nabla c_i \\;(\\text{支持電解質過剰})',
        },
      ],
      table: {
        headers: ['COMSOL マイクロディスク電極ベンチマーク（Dickinson et al., 2014 Sec. 4）', '要素規模・メッシュ戦略', '解析解との誤差', '計算時間・メモリ目安'],
        rows: [
          ['2D 軸対称（電極端に流束特異点あり）', '端部要素サイズ r_e/100、成長率 1.1、外部に Infinite Elements', '0.7%', '数秒（省メモリ）'],
          ['3D 四分の一対称（標準細分化）', '約 4×10⁵ 自由度・端部局所細分化', '0.8%', '約 11 秒 / < 2 GB RAM'],
          ['3D 四分の一対称（高密度メッシュ）', '約 3×10⁶ 自由度', '0.5%', '約 1 分 / 約 4 GB RAM'],
          ['自動適応メッシュ細分化（AMR）', '誤差推定に基づく 20 反復の自動再分割', '< 0.1%', '特異点近傍のみ集中解像で最高精度'],
        ],
      },
    },
  ],
  advanced: [
    {
      id: 'fem-core-adv-krefinement-boxbeam',
      title: 'IGA の非可換 k-リファインメント（Hughes et al., 2005 Sec. 2.6）と高精度構造・流体ベンチマーク',
      paragraphs: [
        '従来の FEM には要素サイズを縮める h-リファインメントと多項式次数を上げる p-リファインメントの 2 種しかありませんでした。Hughes et al. (2005, Sec. 2.6, Fig. 10) は、B-スプラインにおける「ノット挿入（h）」と「次数昇格（p）」が非可換であることに着目し、先に次数を r 回上げてからノットを挿入する第 3 の細分化法「k-リファインメント」を創出しました。',
        '従来の p-リファインメント（要素境界が C^{p-1} あるいは C^0 のまま）では n − p 要素を r 回次数昇格すると基底関数が (r+1)n − rp 個へ膨張するのに対し、k-リファインメントではわずか n + r 個の基底関数で要素境界まで C^{p+r-1} の高次連続性を達成します（d 次元では ((r+1)n − rp)^d 対 (n+r)^d という圧倒的自由度削減！）。円孔付き平板の応力集中（σ_xx = 30）や内圧円筒では p = 2, 3, 4 で最適収束率 2, 3, 4 を達成（Fig. 22, 27）し、さらに移流支配の SUPG 流体ベンチマーク（Pe = 10⁶, 斜め流入 θ ≈ 63.4°, Fig. 73）では p = 1 で 45% あった出口境界層オーバーシュートが k-リファインメントによる高次化で単調解へ収束するという数値解析の常識を覆す結果を示しました。',
      ],
      table: {
        headers: ['Turner et al. (1956) ボックスビーム先端たわみ検証（Sec. XI）', '先端たわみ w₁', '物理・数値的意味'],
        rows: [
          ['初等梁理論（せん断・せん断遅れ無視）', '6,900 / E', '薄肉広幅翼のカバー板せん断遅れを無視し約 25% 過小評価'],
          ['Reissner せん断遅れ理論＋スパーせん断ウェブ変形（最良解析解）', '8,740 / E', 'せん断遅れ＋ウェブ変形による 25% 増のたわみを含む参照解'],
          ['直接剛性法 FEM（Fig. 15 粗節点 → Fig. 16a → 16b → 16c 収束）', '11,041.6 → 8,558.0 → 8,591.2 → 8,548.4 / E', '節点追加で 0.5% 以内に収束し、最良解析解と約 2% で一致！'],
        ],
      },
    },
    {
      id: 'fem-core-adv-multiphysics-perils',
      title: '演算子分割（M³OD）の 5 大数値罠・原子–連続体連成とエクサスケール算術強度（Keyes et al., 2013）',
      paragraphs: [
        'Keyes et al. (2013) は 80 頁に及ぶマルチフィジックス総説の中で、既存の単一物理ソルバーを安易に「疎結合・演算子分割（Operator Splitting）」で繋ぐアプローチ（M³OD：Multiphysics, Multiscale, Multidomain, Multirate）に潜む深刻な数値的落とし穴を豊富な具体例で実証しています。さらに、DFT/MD などの離散原子スケールと FEM 連続体を結ぶ「階層型（RVE 均質化）」と「同時型（オーバーラップ領域・準連続体法）」の違い、および境界のエネルギー汎関数不整合が生む「ゴーストフォース（Ghost Forces）」と 10⁻¹⁵ s 原子振動時間刻みの壁を体系化しました。',
        '現代の超並列・GPU 計算機（エクサスケール時代）における最も重要な洞察として、Keyes et al. (2013, Sec. 5.1) は「計算コストの支配要因は浮動小数点演算（flops）ではなくメモリ帯域・データ移動と消費電力である」と指摘します。各物理を別々にメモリへ読み書きする演算子分割は算術強度（Byte/flop 比の逆数）を悪化させ性能頭打ちを招くのに対し、複数変数を同時に扱う密結合陰解法（Monolithic / JFNK）は 1 回のデータ読込みあたりの計算密度を高め、数値安定性と計算効率の双方を同時に改善できます。',
      ],
      table: {
        headers: ['演算子分割・疎結合の数値罠（Keyes et al., 2013 Sec. 2.1.1 & 3.4）', '発生する現象と定量的根拠', '本質的な回避策'],
        rows: [
          ['非圧縮流体–構造連成（FSI）の付加質量不安定性', '構造質量が流体付加質量より軽いとき、疎結合および Gauss–Seidel 反復は「無条件不安定」となり、Δt を縮めるほど悪化する', '流体・構造を同時陰的に解く密結合（Monolithic / Newton）へ切替え'],
          ['反応拡散（Brusselator）マルチレート分割破綻', '遅い成分と速い成分の異なる時間刻み分割で、臨界 Δt を超えると解が非物理的に発散（Fig. 20）', 'IMEX（硬い項を陰的・非硬項を陽的）や暗黙的完全連成の採用'],
          ['移流–拡散の演算子分割境界誤差', '境界条件の不一致により O(Δt / Δx²) の局所打切り誤差が発生し、細メッシュほど精度が崩壊（Sec. 3.4.2）', 'Strang 分割（2 次精度）と整合境界条件、または同時離散化'],
          ['連成熱伝導の空間収束次数低下（Fig. 21）', '界面で 1 次精度の数値熱流束を交互受渡しすると、各領域が高次 FEM でも全体の空間収束次数が低下', '界面 Lagrange 乗数・Mortar 法・完全連成定式化'],
          ['片方向連成の適応メッシュ罠（Fig. 23）', '上流 Component 1 が粗いまま Component 2 のみ細分化すると、推定誤差は 0.0001 まで下がるのに真誤差は 0.2244 へ爆発！', '全連成系の随伴（Adjoint）誤差評価に基づく協調 AMR'],
        ],
      },
      callout: {
        tone: 'violet',
        title: '原子（MD/DFT）× 連続体（FEM）連成の 2 大方式（Keyes et al., 2013 Sec. 2.1.4–2.1.5）',
        text: '①階層型（Hierarchical）：微視的な代表体積要素（RVE）で分子計算を実行し、得られた物性（粘度・弾性率・拡散係数）を構成則としてマクロ FEM へ渡す（空間スケール分離が成り立つ場合に極めて有効）。②同時型（Concurrent）：亀裂先端など局所のみ原子解像し周囲を FEM で囲むが、接続領域で非物理的な「ゴーストフォース」の除去と 10⁻¹⁵ s 時間刻みのギャップ解消が最大課題となる。',
      },
    },
  ],
};

export const FEM_SURROGATE_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'fem-beg-coupling-guide',
      title: 'マルチフィジックス連成（弱連成 vs 強連成）とサロゲート導入の全体像',
      paragraphs: [
        'COMSOL Multiphysics に代表される連成解析では、2 つの物理が「一方向にだけ影響する（弱連成／片方向連成）」のか、「互いに影響し合ってフィードバックループを作る（強連成／双方向連成）」のかを見極めることが計算時間と精度の両立の鍵になります。',
      ],
      bullets: [
        { lead: '片方向連成（例：定温仮定のマイクロ波 → 伝熱）', text: 'まず電磁波を 1 回解いて発熱分布 Q(x) を確定させ、その結果を熱伝導方程式へ渡すだけで済むため高速です。ただし温度変化が大きいと実態とズレます。' },
        { lead: '双方向強連成（例：ε*(T)・μ(T) を含むマイクロ波 ⇔ 伝熱 ⇔ CFD）', text: '温度が上がると誘電率 ε*(T) が変わって電場分布が再配置され、さらに粘度 μ(T) が下がって自然対流（Boussinesq 浮力）が加速するため、電磁波・熱・流体を同時に反復収束させる必要があります。' },
        { lead: 'サロゲートモデルが活きるタイミング', text: '双方向連成 FEM は 1 ケース数十分〜数時間かかるため、「流速・電力・管径・溶媒配合を 5,000 通り試してホットスポット最小化したい」場面では、LHS（ラテン超方格）で 50〜200 ケースだけ FEM を解き、GPR / PINNs / FNO サロゲートに任せることで 1,000 倍以上の高速設計が実現します。' },
      ],
    },
    {
      id: 'surr-beg-dace-piml',
      title: '決定論的シミュレータ実験（Sacks et al., 1989）と物理情報機械学習の 3 経路（Karniadakis et al., 2021）',
      paragraphs: [
        'サロゲートモデリングの古典的原典である Sacks, Welch, Mitchell, & Wynn (1989) の「計算機実験の計画と解析（DACE）」は、物理実験とコンピュータシミュレーションの決定的な違いを喝破しました。決定論的 FEM/CFD コードは同じ入力を与えれば何度実行してもまったく同じ出力を返すため「ランダム反復誤差がゼロ」です。したがって古典統計学の実験計画法で重視される「反復・無作為化・ブロック化」は不要であり、予測誤差はすべてモデル近似の系統バイアス（Systematic Bias）のみから生じます。だからこそ、設計空間全体を偏りなく覆う空間充填サンプリング（LHS など）と、既知データ点を厳密に通過する補間モデル（Kriging / ガウス過程回帰）が王道となるのです。',
        'さらに現代の物理情報機械学習（PIML）を体系化した Karniadakis et al. (2021, Nature Reviews Physics, Box 1–2) は、科学技術問題の多くが「データが極めて少なく物理法則が完全な古典領域」と「ビッグデータがあるが物理法則がない純データ駆動領域」の中間――すなわち『限られた観測データ＋部分的な物理知識（Some data & some physics）』にあることを示し、物理法則を機械学習へ組み込む 3 つの経路を整理しました。',
      ],
      table: {
        headers: ['物理の組込み経路（Karniadakis et al., 2021 Box 2）', '仕組み', '代表手法・具体例', '特徴とトレードオフ'],
        rows: [
          ['① 観測バイアス（Observational Bias）', '物理法則を満たす大量のシミュレーションデータや対称性拡張データから暗黙に学習させる', '標準 DNN / CNN / FNO / DeepONet の教師データ生成', '実装が最も汎用だが、外挿領域では物理法則を破る恐れがある'],
          ['② 帰納バイアス（Inductive Bias）', '対称性・保存則・発散ゼロなどの制約をネットワーク構造自体に厳密に埋め込む', '流関数 ψ による ∇·u=0 保証、E(3) 等変 GNN、SympNet、FermiNet', '厳密な物理整合性と高いデータ効率を両立するが、専用設計が必要'],
          ['③ 学習バイアス（Learning Bias）', '支配 PDE 残差・境界条件・初期条件をペナルティ項として損失関数へ加算しソフト制約する', 'PINNs（Raissi et al., 2019）、物理制約付きオペレータ学習', '任意 PDE に柔軟適用できメッシュ不要だが、最適化が難しく厳密保存は保証されない'],
        ],
      },
      callout: {
        tone: 'emerald',
        title: 'PIML の実世界ブレイクスルー事例（Karniadakis et al., 2021 Fig. 2–5）',
        text: '①エスプレッソカップ上空の背景シュリーレン（Tomo-BOS）温度映像だけから Hidden Fluid Mechanics（PINN）で 3D 速度・圧力場を復元、②4D-flow MRI のノイズ混じり血流データから壁面せん断応力を高精度再構成、③3D 造形 Ti/Ni 合金の押込み試験で低精度 FEM＋少量実験のマルチフィデリティ学習により降伏応力推定誤差を >100% から <5% へ劇的改善、などデジタルツインの中核を担っています。',
      },
    },
  ],
  intermediate: [
    {
      id: 'fem-int-multiscale-bridge',
      title: '分子シミュレーション（DFT / MD / COSMO）から FEM への物性リレー設計図',
      table: {
        headers: ['FEM が必要とする連続体物性', '供給元の分子シミュレーション手法', '計算式・抽出方法', '連成上の重要ポイント'],
        rows: [
          ['複素誘電率 ε*(ω, T)', 'MD（双極子モーメント相関）または実験補間', '総双極子 M(t) の自己相関関数のラプラス変換', '温度依存性 ε*(T) を多項式/GPR で関数化して FEM へ渡す'],
          ['動的粘度 μ(T)・熱伝導率 κ(T)', '平衡 MD（Green-Kubo）または非平衡 NEMD', '圧力非対角・熱流束自己相関の時間積分', '高粘度液体は長時間統計または NEMD（Müller-Plathe 法）が効率的'],
          ['溶解度・相分離・混合熱', 'COSMO-RS / COSMO-SAC', 'σ-profile から活量係数 γ(x, T) と H^E を算出', '反応・抽出 FEM の物質移動・相平衡境界条件へ供給'],
          ['反応速度定数 k(T) = A exp(-E_a/RT)', 'DFT（遷移状態計算）または MLIP-MD', '遷移状態理論（TST：活性化自由エネルギー ΔG‡）', 'CFD 化学反応器モデルの反応発熱・収率項へ直接入力'],
        ],
      },
    },
    {
      id: 'surr-int-kriging-pinn',
      title: 'DACE Kriging 厳密補間（Sacks et al., 1989）と連続・離散 PINNs の威力（Raissi et al., 2019）',
      paragraphs: [
        'Sacks et al. (1989) は、決定論的シミュレータの出力 Y(x) を回帰項と定常ガウス過程 Z(x) の和で表し、最良線形不偏予測量（BLUP：Eq. 7）と予測誤差分散（MSE：Eq. 8）を導出しました。相関関数の指数 p によって曲面の滑らかさを制御でき（p = 1 は連続だが微分不可能な Ornstein–Uhlenbeck 過程、p = 2 は無限回微分可能な解析曲面）、さらに未知領域の誤差を最小化する空間充填 DOE 基準（積分平均二乗誤差 IMSE Eq. 13・ミニマックス MMSE・最大エントロピー max det R）を定式化しました。6 次元回路シミュレータ（わずか 32 点の訓練実行、100 点検証）では、Kriging が RMSE 0.122（最大誤差 0.458）を達成したのに対し、28 項の 2 次多項式応答曲面は RMSE 0.674（最大誤差 1.71）にとどまり、多項式応答曲面は Kriging のわずか 18%〜27% のデータ効率しかないことが実証されました。',
        '一方、Raissi, Perdikaris, & Karniadakis (2019) の PINNs 原著は、「順問題（PDE を解く）」と「逆問題（観測データから未知の PDE 係数 λ を発見する）」の双方に対し、①自動微分で PDE 残差 f := u_t + N[u; λ] を全時空配置点で最小化する『連続時間型（Continuous-time, Eq. 3–4）』と、②最大 q = 100〜500 段もの高次陰的 Runge–Kutta 法を 1 つのニューラルネットで同時出力する『離散時間型（Discrete-time RK, Eq. 7–11）』の 2 方式を確立しました。陰的 RK 型は O(Δt^(2q)) という驚異的な時間精度（例：0.8¹⁰⁰⁰ ≈ 10⁻⁹⁷）を誇り、Allen–Cahn 方程式を t = 0.1 → 0.9 のたった 1 ステップで相対 L₂ 誤差 6.99×10⁻³、Burgers 方程式（q = 500）を 8.2×10⁻⁴ で解きます。',
      ],
      formulas: [
        {
          label: 'Sacks et al. (1989) Kriging BLUP 厳密補間・相関関数（Eq. 1, 7）',
          tex: '\\hat{y}(x) = \\mathbf{f}^\\top(x)\\hat{\\boldsymbol{\\beta}} + \\mathbf{r}^\\top(x)\\mathbf{R}^{-1}(\\mathbf{Y}_S - \\mathbf{F}\\hat{\\boldsymbol{\\beta}}), \\qquad R(\\mathbf{w},\\mathbf{x}) = \\prod_{j=1}^{d} \\exp\\!\\left(-\\theta_j |w_j - x_j|^{p_j}\\right)',
          legend: [
            { symbol: '\\mathbf{r}(x), \\mathbf{R}', meaning: '予測点 x と訓練点群の相関ベクトル・相関行列。訓練点上では誤差ゼロで厳密補間しつつ、離れた点の不確実性 MSE(x) も解析出力' },
          ],
        },
        {
          label: 'Raissi et al. (2019) 連続時間 PINN 損失（Eq. 3–4）と 2D 非圧縮 NS 流関数定式化（Sec. 4.1.1）',
          tex: '\\mathrm{MSE} = \\mathrm{MSE}_u + \\mathrm{MSE}_f = \\frac{1}{N_u}\\sum_{i=1}^{N_u}|u(t_u^i,x_u^i)-u^i|^2 + \\frac{1}{N_f}\\sum_{i=1}^{N_f}|f(t_f^i,x_f^i)|^2, \\qquad u = \\psi_y, \\; v = -\\psi_x',
          legend: [
            { symbol: 'u=\\psi_y, v=-\\psi_x', meaning: '流関数 ψ を NN 出力にすることで連続の式 ∇·u = u_x + v_y ≡ 0 を自動微分レベルで厳密保証（帰納バイアス）' },
          ],
        },
      ],
      table: {
        headers: ['Raissi et al. (2019) 主要ベンチマーク（tanh 活性化＋L-BFGS）', 'データ量・方式', '達成精度・画期的成果'],
        rows: [
          ['非線形 Schrödinger 方程式（順問題・連続型）', '初期 50 点＋境界 50 点＋LHS 配置点 20,000 点', '相対 L₂ 誤差 1.97×10⁻³（周期境界・複素波動場を正確に再現）'],
          ['1D Burgers 方程式（順問題・連続型 / RK q=500）', '境界/初期 100 点＋配置点 10,000 点', '連続型 6.7×10⁻⁴（ガウス過程より 2 桁高精度）、離散 RK q=500 で 8.2×10⁻⁴'],
          ['2D Navier–Stokes 円柱後流 Re=100（逆問題）', '全格子データのわずか 1%（N = 5,000 速度点のみ）', '未知パラメータ λ₁, λ₂ を誤差 0.078% / 4.67%（1% ノイズ下 0.17% / 5.70%）で同定し、圧力データゼロから圧力場 p(t,x,y) 全体を復元！'],
          ['KdV 方程式（離散 RK 2 スナップショット逆問題）', 'Δt = 0.6 離れたわずか 2 時刻（各約 200 点）', '分散・非線形係数 λ₁, λ₂ を誤差 0.023% / 0.006% で発見'],
        ],
      },
      callout: {
        tone: 'amber',
        title: '原著者自身の重要な実務指針（Raissi et al., 2019 Sec. 5）',
        text: 'Raissi らは論文末尾で「PINNs は数十年かけて成熟した古典的 FEM やスペクトル法の順解法を置き換えるものとして見るべきではない」と明言しています。形状・境界条件が完全に既知な順解析では FEM が依然として最速・最高精度であり、PINNs の真価は「ノイズを含み疎な実験データからの逆問題・未知物性推定・境界条件が一部欠けたデータ同化」で発揮されます。',
      },
    },
  ],
  advanced: [
    {
      id: 'fem-adv-rom-pinns-fno',
      title: '高度サロゲート 3 大手法（POD-ROM / PINNs / FNO）の数学的対比と選定基準',
      table: {
        headers: ['手法', '数学的仕組み', '強み', '弱点・注意点'],
        rows: [
          ['POD-ROM（固有直交分解）', 'スナップショット行列の SVD で支配空間モード φ_k を抽出し Galerkin 射影', '物理構造を保持し少ないデータで超高速・高精度', '移流支配・衝撃波・移動境界ではモード数が増大（Kolmogorov n-幅の壁）'],
          ['PINNs（Raissi 2019）', '自動微分で PDE 残差 L_PDE を損失関数に直接組み込むメッシュフリー NN', 'スパース実験データからの逆問題・圧力場復元（データゼロ）に無敵', 'スペクトルバイアスにより高周波・マルチスケール PDE で学習が停滞しやすい'],
          ['DeepONet / FNO（Lu 2021; Li 2021）', 'Branch/Trunk 内積またはフーリエ空間カーネルで関数空間作用素を直接学習', '解像度非依存・ゼロショット超解像で 2D/3D 場全体を数 ms で推論（440〜1,000 倍高速）', '初期学習に数百〜数千ケースの高精度 FEM/CFD データ生成コストと分布外（W₂）劣化への注意が必要'],
          ['MeshGraphNets（Pfaff 2021）', 'FEM の非構造メッシュ節点・要素辺をグラフ化し Encode–Process–Decode メッセージパッシングで時間発展予測', '複雑 CAD 形状・動的リメッシング・接触（World Edges）を伴う実用 FEM/CFD を 10〜100 倍高速化', '長期自己回帰ロールアウト時の誤差蓄積を抑えるため学習時のノイズ注入や物理制約が必要'],
        ],
      },
    },
    {
      id: 'surr-adv-deeponet-fno-spectral',
      title: 'ニューラルオペレータ 2 大原著（DeepONet: Lu et al., 2021 / FNO: Li et al., 2021）と PINN のスペクトルバイアス（Karniadakis et al., 2021）',
      paragraphs: [
        'PINNs が「固定された 1 つの境界条件・初期条件に対する解関数 u(x,t)」を毎回再学習するのに対し、ニューラルオペレータ（Neural Operator）は「入力関数（境界条件・初期場・物性分布）u」から「PDE 解関数 G(u)」への写像作用素 G そのものをオフラインで学習し、新しい条件を数ミリ秒で推論します。Lu et al. (2021, Nature Machine Intelligence) は Chen & Chen の普遍近似定理を一般化（Theorem 2）し、入力関数 u を固定センサー点 {x₁,…,x_m} で符号化する Branch ネットと、任意の出力座標 y を符号化する Trunk ネットの内積で表現する DeepONet を確立しました。出力バイアス b₀ を持つ Unstacked DeepONet は、非線形拡散反応系でわずか 100 入力関数から MSE ~10⁻⁵ を達成（ResNet は ~10⁻¹、Seq2Seq は 10 倍のデータと 7 倍超の学習時間を要し密格子が必須）。さらに小データ域の指数収束から大データ域の多項式収束 x⁻¹·²〜⁻³·⁷（古典的 x⁻⁰·⁵ を凌駕）への遷移、分布外（OOD）誤差が入力空間間の 2-Wasserstein 距離 W₂ に対して指数増大すること（Fig. 2c）、および Karhunen–Loève（KL）展開を介した確率 ODE/PDE（誤差 0.5%〜1.1%）を 16 種の作用素で実証しました。',
        'これと双璧をなす Li et al. (2021, ICLR) の Fourier Neural Operator（FNO）は、各隠れ層で高速フーリエ変換（FFT：計算量 O(n log n)）により低周波モード k_max（例：12 モード）へ射影し、フーリエ空間で重み R_φ を掛けて逆変換する積分カーネル層を構成します。重要な設計上の本質は 2 点あります（Sec. 5.5）：①局所線形バイパス W v_t(x) が「非周期境界条件（Darcy 流れや時間軸）」を処理し、②非線形活性化 σ と多層構造・デコーダ Q が k_max = 12 を超える高周波モードを再生成するため、生データ 20 モード打切り誤差が 2% ある 2D Navier–Stokes（ν = 10⁻³）でも 1% 以下の精度を実現します。学習時 64×64×20 格子から推論時 256×256×80 へそのまま適用できる「ゼロショット超解像（Zero-shot super-resolution）」と、1 評価 0.005 秒（擬スペクトル法 2.2 秒の 440〜1,000 倍高速）により、30,000 サンプルのベイズ逆問題 MCMC を 18 時間超からわずか 2.5 分へ短縮しました。',
      ],
      formulas: [
        {
          label: 'DeepONet（Lu et al., 2021 Eq. 2）と FNO フーリエ積分層（Li et al., 2021 Eq. 2, 4）',
          tex: 'G(u)(y) \\approx \\sum_{k=1}^{p} b_k\\!\\left(u(x_1),\\dots,u(x_m)\\right)\\, t_k(y) + b_0 \\qquad (\\text{Unstacked DeepONet})',
        },
        {
          tex: 'v_{t+1}(x) = \\sigma\\!\\left(W v_t(x) + \\mathcal{F}^{-1}\\!\\left(R_\\phi \\cdot (\\mathcal{F} v_t)\\right)(x)\\right) \\qquad (\\text{FNO Layer}, \\; \\mathcal{O}(n\\log n))',
          legend: [
            { symbol: 'b_k(u), t_k(y)', meaning: 'DeepONet の Branch ネット（センサー入力関数特徴）と Trunk ネット（任意連続座標 y の基底関数）' },
            { symbol: 'W, R_\\phi, \\mathcal{F}', meaning: 'FNO の非周期境界対応バイパス W、切り詰めモード k_max の複素重み R_φ、高速フーリエ変換 F' },
          ],
        },
      ],
      table: {
        headers: ['FNO 解像度不変性ベンチマーク（Li et al., 2021 Tables 3–4）', '粗い解像度', '中解像度', '細かい解像度（ゼロショット評価含む）'],
        rows: [
          ['1D Burgers（FNO-1d 相対 L₂ 誤差）', 's=256: 0.0149', 's=1024: 0.0160', 's=8192: 0.0139（解像度にほぼ完全不変！）'],
          ['2D Darcy 流れ（FNO-2d vs FCN 相対 L₂ 誤差）', 's=85: FNO 0.0108 / FCN 0.0253', 's=141: FNO 0.0109 / FCN 0.0493', 's=421: FNO 0.0098 / FCN 0.1097（FCN は 4 倍劣化）'],
          ['2D 乱流 Navier–Stokes（ν=10⁻⁴, ゼロショット超解像）', '訓練解像度: 64×64×20', '推論速度: 0.005 s（従来 2.2 s）', 'ゼロショット評価: 256×256×80 格子で渦構造を直接予測'],
        ],
      },
      callout: {
        tone: 'rose',
        title: 'PINNs のスペクトルバイアス（F-principle）・3 誤差分解と主要 PIML ライブラリ（Karniadakis et al., 2021）',
        text: '標準的な深層 NN は低周波成分を先に学習し高周波・急勾配成分の学習が極端に遅い「スペクトルバイアス（F-principle）」を持ちます。対策としてフーリエ特徴埋め込み・ドメイン分割（XPINNs）・NTK（Neural Tangent Kernel）に基づく動的損失重み調整・適応活性化関数が有効です。総誤差は「近似誤差＋最適化誤差＋汎化誤差」の 3 成分から成り、不確実性定量化にはベイズ PINN（B-PINNs）が用いられます。主要ライブラリには DeepXDE、NVIDIA SimNet、NeuralPDE.jl（Julia）、SciANN、ADCME、GPyTorch 等があります（Table 1）。',
      },
    },
    {
      id: 'surr-adv-meshgraphnets',
      title: '非構造・複雑形状 FEM メッシュの直接グラフ学習：MeshGraphNets（Pfaff et al., 2021）',
      paragraphs: [
        'FNO（Li et al., 2021）は FFT を使うため規則的な直交格子上で圧倒的な高速性を誇りますが、COMSOL Multiphysics などの実用 FEM で扱う実機 CAD 形状（翼型・マイクロリアクター・変形構造・接触境界）は、局所的に解像度が変わる「非構造メッシュ（三角形・四面体）」が標準です。Google DeepMind の Pfaff, Fortunato, Sanchez-Gonzalez, & Battaglia (2021, ICLR / arXiv:2010.03409) が提案した MeshGraphNets は、FEM のメッシュ節点と要素辺をそのままグラフへ変換し、Encode–Process–Decode 型のグラフニューラルネットワーク（GNN）で時間発展を直接学習します。',
        'MeshGraphNets の設計で最も重要な革新は、役割の異なる 2 種類の辺（Edge）を同時に扱う「二重エッジ構造」にあります：①メッシュ本来のトポロジー接続を表す Mesh Edges（要素内部の応力・ひずみ・構成則を伝播）、②3 次元実空間で近接した節点同士を各ステップで動的に結ぶ World Edges（布の自己衝突・構造物同士の接触・流体境界相互作用を捕捉）。これにより、動的リメッシングや大変形を伴う空気力学・構造力学・布ダイナミクスの高忠実度 FEM/CFD シミュレーションを 1〜2 桁（10〜100 倍）高速化し、訓練時より高解像度・複雑形状への汎化性能も実証しました。',
      ],
      table: {
        headers: ['MeshGraphNets の構成要素（Pfaff et al., 2021）', '入力・処理内容', '実用 FEM サロゲートとしての意義'],
        rows: [
          ['Encoder（符号化器）', '節点状態（速度・境界タイプ）と相対座標を潜在ノード・エッジ特徴へ変換', '絶対座標ではなく相対位置を使うことで並進不変性と形状汎化を保証'],
          ['Mesh Edges（メッシュ辺）', 'FEM 要素の接続関係に基づく静的/動的トポロジー辺', '固体内部の弾性・塑性応力や流体メッシュ内の勾配輸送を学習'],
          ['World Edges（実空間近接辺）', '実空間距離が閾値以内の非隣接節点同士を毎ステップ動的に接続', 'メッシュ上で遠くても物理的にぶつかる接触・自己衝突・FSI を正確に処理'],
          ['Processor & Decoder', '多段メッセージパッシング後に節点加速度（Δu）を出力して時間積分', '巨大疎行列の反復解法を迂回し 10〜100 倍の高速ロールアウトを実現'],
        ],
      },
    },
  ],
};
