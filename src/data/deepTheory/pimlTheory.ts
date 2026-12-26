import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const PIML_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'piml-beg-what',
      title: 'Physics-Informed 機械学習（PIML）とは？— なぜ「物理×AI」が必要なのか',
      paragraphs: [
        '通常の純データ駆動 AI（標準ニューラルネットや決定木）は、大量の訓練データの内側（内挿）では驚異的な精度を出せますが、データが少ない領域や未知の未来・条件（外挿）では質量保存・エネルギー保存・運動方程式といった物理の大原則を簡単に破ってしまいます。',
        'Physics-Informed 機械学習（PIML：Karniadakis et al., 2021; Cuomo et al., 2022）は、数百年かけて人類が築いた「偏微分方程式・保存則・対称性」を AI の学習プロセスやネットワーク構造へ直接組み込むことで、①少ない実験・シミュレーションデータでも高精度、②外挿領域でも物理的に破綻しにくい、③観測データから未知の物性値や支配方程式そのものを逆推定できる、という 3 つの革新を実現します。Cuomo ら（2022, Fig. 1）の調査によれば、PINN 関連論文は 2018 年の約 30 報（1D 非線形シュレーディンガー方程式）から、2019 年約 100 報（オイラー方程式）、2020 年約 600 報（ナビエ・ストークス方程式）、2021 年には約 1,300 報（流体×伝熱連成）へと爆発的に急増しました。',
        'Cuomo ら（2022, Fig. 2）は PINN を 3 つのモジュールブロックで整理しています：①時空座標 z=(x, t) から解の近似 û_θ(z) を出力する「ニューラルネット近似器」、②自動微分で PDE 残差 r_F と境界残差 r_B およびデータ損失を計算する「物理情報ブロック」、③Adam（大域探索）→ L-BFGS-B（高精度局所収束）の 2 段階最適化で重み θ を更新する「フィードバック最適化器」です。また、入力座標を [0, 1] 付近へ無次元化・正規化することが tanh や Swish などの滑らかな活性化関数を飽和させない鍵となります。',
      ],
      table: {
        headers: ['PIML の 4 大アプローチ', '物理の組込み方', '代表原著（共有 PDF）', '最も得意な科学・工学タスク'],
        rows: [
          ['PINNs（物理情報 NN）', '損失関数に PDE 残差・境界条件をペナルティ加算（学習バイアス）', 'Lagaris (1998) / Raissi (2019) / Wang (2021) / Cuomo (2022)', '疎な実験データからの逆問題・未知物性推定・圧力場復元'],
          ['PI-DeepONet / FNO（作用素学習）', '関数空間写像に PDE 残差を組込み教師データ不要／極少化', 'Lu (2021) / Li (2021) / Wang et al. (2021)', '境界条件・パラメータが変わる PDE 群のミリ秒級リアルタイム予測'],
          ['Hamiltonian NN / 等変 GNN（帰納バイアス）', 'ハミルトン正準方程式や E(3) 対称性を NN 構造自体へ厳密埋込', 'Greydanus et al. (2019) / Batzner et al. (2022)', 'エネルギー保存が不可欠な長時間力学軌道・分子シミュレーション'],
          ['SINDy（スパース方程式発見）', '候補関数ライブラリへ STLSQ / L1 回帰を掛け支配 ODE/PDE を抽出', 'Brunton, Proctor, & Kutz (2016, PNAS)', 'ブラックボックスを超え、人間が読める数式（支配法則）をデータから自動発見'],
        ],
      },
    },
    {
      id: 'piml-beg-history-hardbc',
      title: '実は 1998 年が原点！Lagaris らの「ハード境界条件（Hard-BC）」と FEM との驚くべき対決',
      paragraphs: [
        'ニューラルネットで微分方程式を解く発想は 2019 年の PINN が最初ではありません。すでに 1998 年に Lagaris, Likas, & Fotiadis（IEEE Trans. Neural Networks, 9(5), 987–1000 / arXiv:physics/9705023）が、「境界条件をペナルティ（ソフト制約）で近似するのではなく、解の形そのものに境界条件を厳密に埋め込む（ハード制約）」画期的な手法を確立していました。',
        'そのアイデアは極めて明快です。試行解を Ψ_t(x) = A(x) + F(x, N(x, p)) の 2 項の和として設計します。第 1 項 A(x) は学習パラメータを含まず境界条件・初期条件を 100% 厳密に満たす関数、第 2 項 F(x, N) は境界上で必ずゼロになる重み関数（例：1D 区間 [0, 1] なら x(1−x)·N(x, p)）です。これにより、境界条件違反の心配が一切ない「無制約最適化問題」へ変換でき、ニューラルネット N は内部領域の微分方程式を満たすことだけに集中できます。',
        '驚くべきことに Lagaris ら（1998, Table 1）は、わずか隠れ層 1 層・シグモイド 10 ユニット（2D PDE でも総パラメータ数たった 40 個！）の極小 NN を準ニュートン法（BFGS）で学習させた結果、1,369 自由度（18×18 双 2 次要素）の Galerkin FEM と比較して、訓練格子点以外の「格子間内挿誤差」で 5×10⁻⁷ 対 1.5×10⁻⁵ と約 30 倍も高い連続補間精度を達成しました。',
      ],
      callout: {
        tone: 'emerald',
        title: '入門ポイント：ソフト制約（現代 Vanilla PINN）とハード制約（Lagaris 1998 / PCNN）の違い',
        text: '複雑な 3D 形状では A(x) や距離関数 F を手で組むのが難しいため、現代の PINN では境界条件を損失関数に足す「ソフト制約」が普及しました。しかしソフト制約には「PDE 損失と境界損失が喧嘩する（勾配病理）」という弱点があるため、単純形状や流関数など組める箇所はハード制約で厳密に埋め込むのが現代でも最強の実務テクニックです。',
      },
    },
  ],
  intermediate: [
    {
      id: 'piml-int-pinn-hnn-sindy',
      title: 'PINN・Hamiltonian NN（Greydanus 2019）・SINDy（Brunton 2016）の支配数式と原著ベンチマーク',
      paragraphs: [
        'PINN の中核は、ニューラルネットワーク u_θ(x, t) の入力座標に対する偏微分 ∂u_θ/∂t, ∂²u_θ/∂x² を数値差分ではなく「自動微分（AD）」で厳密評価し、支配 PDE の残差を損失関数へ組み込む点にあります（Raissi et al., 2019）。一方、損失関数へのソフト制約だけでは長期のエネルギー保存が完全には保証されません。',
        'Greydanus, Dzamba, & Yosinski（2019, NeurIPS / arXiv:1906.01563）の Hamiltonian Neural Networks（HNN）は、NN に状態の時間微分を直接出力させる代わりにスカラーエネルギー H_θ(q, p) を出力させ、シンプレクティック勾配 S_H = (∂H_θ/∂p, −∂H_θ/∂q) を計算グラフ内自動微分で評価して学習します（Eqs. 2–3）。原著 Table 1 では、理想ばね質量系で訓練・テスト損失は標準 NN と互角（37 vs 36 ×10⁻³）でありながら、長期軌道のエネルギー MSE は 170 → 0.38（約 447 倍改善）、2 体万有引力軌道では 6.3×10⁴ → 39（約 1,600 倍改善）という圧倒的差を実証しました。さらにピクセル画像から振り子を学ぶ Pixel Pendulum でも、正準座標補助損失 L_CC（Eq. 7）付き Autoencoder + HNN によりエネルギー誤差を 9.3 → 0.15（62 倍改善）へ劇減させています。またリウヴィルの定理により厳密な時間可逆性を保ち、リーマン勾配 R_H = (∂H/∂q, ∂H/∂p) 方向へ積分すれば「人工的にエネルギーを加減する反実仮想シミュレーション」まで可能です（Sec. 6, Fig. 5）。ただし原著の実振り子実験（Schmidt & Lipson データ, p. 5）が示す決定的な限界として、HNN は保存量の存在を仮定しているため「摩擦や散逸によるエネルギー減衰」は単独では表現できず、別途散逸項と組み合わせる必要があります。',
        'また Brunton, Proctor, & Kutz（2016, PNAS 113(15), 3932–3937）の SINDy は、天体の軌道形状だけを当てはめた「ケプラー的データ適合」を超え、摂動や月面着陸のような外挿を可能にする「ニュートン的支配法則」をデータから直接発見する手法です。候補関数ライブラリ Θ(X) に対して逐次閾値最小二乗法（STLSQ）または L1 正則化を適用し、ノイズを含む観測データの時間微分には全変動正則化微分（Total Variation Regularization, Chartrand 2011）と最適特異値閾値 4/√3（Gavish & Donoho 2014）を併用します。さらに分岐パラメータ μ（μ̇ = 0）、外部制御入力 u(t)（SINDYc）、時刻 t（ṫ = 1）を状態へ拡張できる点も強力です。原著では ①カオス的ローレンツ系（5 次多項式ライブラリから係数を誤差 0.03% 以内で完全同定、Fig. 1）、②2D 円柱後流カルマン渦（Re=100）の Navier–Stokes PDE を POD 2 モード＋シフトモードへ圧縮し、専門家が約 30 年かけて解明した 2 次平均場スロー多様体 z = x² + y²（Noack et al., 2003）を自動再発見（Fig. 2, Eq. 8）、③ロジスティック写像と 2D Hopf 標準形の分岐カスケードを 0.1% 以内で同定（Fig. 3, Eq. 9）しました。一方で原著 p. 3936–3937 は 3 つの重要な落とし穴も明記しています：①単純有限差分による測定ノイズの大幅増幅（TVR 微分や弱形式積分への変換が不可欠）、②スロー多様体の「外側」から出発する過渡軌道を含めないと誤った 3 次項を同定してしまう、③適切な観測座標系とスパース基底の選択に強く依存する（非線形座標変換や解糖振動子では失敗し得るため、POD や時間遅れ座標の併用が鍵）。なお HNN 側でも、正準運動量 p が非自明な系では Lagrangian NN（LNN）、摩擦・外力のある非保存系では Dissipative / Port-Hamiltonian NN への拡張とシンプレクティック積分器・潜在 0 崩壊対策が必要です。',
      ],
      formulas: [
        {
          label: 'PINN 複合損失（学習バイアス）と Hamiltonian NN グラフ内損失（Greydanus et al., 2019 Eqs. 2–3）',
          tex: '\\mathcal{L}_{\\mathrm{PINN}}(\\theta) = \\mathcal{L}_{\\mathrm{data}} + \\lambda_{\\mathrm{PDE}}\\,\\frac{1}{N_f}\\sum_{i=1}^{N_f}\\left|\\frac{\\partial u_\\theta}{\\partial t} + \\mathcal{N}[u_\\theta; \\boldsymbol{\\lambda}]\\right|^2 + \\lambda_{\\mathrm{BC}}\\,\\mathcal{L}_{\\mathrm{BC}}',
        },
        {
          tex: '\\mathcal{L}_{\\mathrm{HNN}} = \\left\\|\\frac{\\partial H_\\theta}{\\partial \\mathbf{p}} - \\dot{\\mathbf{q}}\\right\\|_2 + \\left\\|\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}} + \\dot{\\mathbf{p}}\\right\\|_2 \\quad\\Rightarrow\\quad \\frac{d H_\\theta}{dt} = \\frac{\\partial H_\\theta}{\\partial \\mathbf{q}}\\frac{\\partial H_\\theta}{\\partial \\mathbf{p}} - \\frac{\\partial H_\\theta}{\\partial \\mathbf{p}}\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}} \\equiv 0',
          legend: [
            { symbol: '\\mathbf{S}_H = (\\partial H_\\theta/\\partial \\mathbf{p},\\,-\\partial H_\\theta/\\partial \\mathbf{q})', meaning: 'シンプレクティック勾配。構造上エネルギー保存と時間可逆性を厳密保証（ただし摩擦・散逸系では単独適用不可）' },
            { symbol: '\\mathcal{L}_{\\mathrm{CC}} = \\|z_p^t - (z_q^t - z_q^{t+1})\\|_2', meaning: 'Pixel Pendulum（Eq. 7）で潜在変数を正準座標へ揃える補助損失。エネルギー誤差を 62 倍改善' },
          ],
        },
        {
          label: 'SINDy（Brunton et al., 2016 PNAS Eqs. 1–6）：スパース回帰による支配方程式の自動発見',
          tex: '\\dot{\\mathbf{X}} = \\mathbf{\\Theta}(\\mathbf{X})\\,\\mathbf{\\Xi} + \\eta\\mathbf{Z}, \\qquad \\min_{\\boldsymbol{\\xi}_k} \\frac{1}{2}\\left\\|\\dot{\\mathbf{X}}_k - \\mathbf{\\Theta}(\\mathbf{X})\\boldsymbol{\\xi}_k\\right\\|_2^2 + \\lambda \\|\\boldsymbol{\\xi}_k\\|_1',
          legend: [
            { symbol: '\\mathbf{\\Theta}(\\mathbf{X})', meaning: '候補関数ライブラリ（多項式・三角関数等）。STLSQ で閾値未満の係数を反復ゼロ化し真の活性項のみ抽出' },
          ],
        },
      ],
      table: {
        headers: ['HNN 原著ベンチマーク（Greydanus 2019, Table 1）', 'Baseline NN エネルギー MSE', 'HNN エネルギー MSE', '改善倍率・物理的示唆'],
        rows: [
          ['理想ばね質量系（×10⁻³）', '170 ± 20', '0.38 ± 0.1', '約 447 倍改善（1 ステップ損失は互角でも長期保存で圧勝）'],
          ['理想単振り子（×10⁻³）', '42 ± 10', '25 ± 5', '大振幅非線形振動でも位相空間閉軌道を維持'],
          ['実測振り子（Schmidt & Lipson, ×10⁻³）', '390 ± 7', '14 ± 5', '約 28 倍改善。ただし微小摩擦による減衰自体は HNN 単独で表現不可'],
          ['2 体万有引力軌道（×10⁻⁶）', '6.3 × 10⁴', '39', '約 1,600 倍改善（テスト損失も 30 → 2.8 と 10 倍高精度）'],
          ['ピクセル振り子動画（Autoencoder+HNN, ×10⁻³）', '9.3', '0.15', '約 62 倍改善（潜在空間で直接エネルギー保存則を獲得）'],
        ],
      },
    },
    {
      id: 'piml-int-lagaris-cuomo',
      title: 'Hard-BC 試行関数（Lagaris 1998）と PINN 変種体系・2 段階学習プロトコル（Cuomo 2022）',
      paragraphs: [
        'Lagaris, Likas, & Fotiadis（1998, Eqs. 4, 11–20）が定式化したハード境界条件（Hard-BC）試行関数は、境界条件の種類に応じて次のように系統構築されます。たとえば 1 階 ODE（初期値 Ψ(0)=A）では Ψ_t(x) = A + x·N(x, p)、2 階 Dirichlet 境界値問題（Ψ(0)=A, Ψ(1)=B）では Ψ_t(x) = A(1−x) + Bx + x(1−x)N(x, p)、2 次元正方形領域 [0,1]² の Dirichlet Poisson 問題では Ψ_t(x, y) = A(x, y) + x(1−x)y(1−y)N(x, y, p) と置くことで境界条件が厳密ゼロ誤差となり、全エネルギー最小化が無制約 BFGS 最適化へ帰着します。',
        '現代の包括的サーベイである Cuomo ら（2022, Sec. 1.1 & Table 1）は、この Lagaris 系統の PCNN（Physics-Constrained NN：ハード BC）から現代の多様な PINN ファミリーまでを系統分類しています。強形式の偏微分階数を下げたい場合は部分積分を使う弱形式（VPINN / hp-VPINN）や変分エネルギー最小化（Deep Ritz Method: DRM）、衝撃波や大領域では領域分割と界面流束連続性を課す cPINN、分数階 PDE には自動微分と L1 差分を組み合わせる fPINN、不確実性定量化には B-PINNs（平均場変分推論より HMC が高精度）や PI-GANs（WGAN-GP）、さらに超高速学習向けに隠れ層を固定して線形最小二乗で解く浅層モデル（PIELM / X-TFC）が発展しています。',
      ],
      formulas: [
        {
          label: 'Lagaris et al. (1998, Eqs. 11–20) の Hard-BC 試行解構成（無制約最適化への変換）',
          tex: '\\Psi_t(\\mathbf{x}) = A(\\mathbf{x}) + F\\big(\\mathbf{x},\\, N(\\mathbf{x}, \\mathbf{p})\\big), \\qquad \\Psi_t^{2\\mathrm{D}}(x,y) = A(x,y) + x(1-x)y(1-y)\\,N(x,y,\\mathbf{p})',
          legend: [
            { symbol: 'A(\\mathbf{x})', meaning: '調整パラメータを含まず与えられた境界条件・初期条件を厳密に満たす滑らかな関数' },
            { symbol: 'F(\\mathbf{x}, N)', meaning: '境界 ∂Ω 上で恒等的に 0 となる構造関数。境界誤差ゼロを構造保証する' },
          ],
        },
      ],
      table: {
        headers: ['Lagaris (1998, Table 1) NN vs FEM 比較', 'NN 訓練点誤差（40 パラメータ）', 'NN 格子間内挿誤差', 'Galerkin FEM（1,369 自由度）訓練 / 内挿'],
        rows: [
          ['Problem 5（2D Poisson・Dirichlet）', '5 × 10⁻⁷', '5 × 10⁻⁷', '2 × 10⁻⁸ / 1.5 × 10⁻⁵（NN が内挿で 30 倍高精度）'],
          ['Problem 7（2D 混合 Dirichlet + Neumann）', '6 × 10⁻⁶', '6 × 10⁻⁶', '7 × 10⁻⁷ / 4 × 10⁻⁵（NN が内挿で 6.7 倍高精度）'],
          ['Problem 8（2D 非線形 PDE）', '1.5 × 10⁻⁵', '1.5 × 10⁻⁵', '6 × 10⁻⁷ / 4 × 10⁻⁵（約 34 分の 1 の自由度で圧勝）'],
        ],
      },
    },
  ],
  advanced: [
    {
      id: 'piml-adv-grad-pathology',
      title: 'PINN 勾配病理の厳密解析・適応重み（LR Annealing）・修正 MLP・流関数定式化（Wang et al., 2021）',
      paragraphs: [
        'なぜ標準的なソフト制約 PINN は高周波 PDE やマルチスケール境界値問題で境界条件を守れず崩壊するのか？ Wang, Teng, & Perdikaris（2020/2021, SIAM J. Sci. Comput. / arXiv:2001.04536）はその根本メカニズムを「勾配フローの剛性（Stiffness）と損失項間の勾配スケール不均衡」として数学的に解明しました。',
        '1D ポアソン方程式の解 u(x) = sin(Cx) に対し、境界損失勾配の上界は ‖∇_θ L_{u_b}‖_∞ ≤ 2ε‖∇_θ ε_θ‖_∞ である一方、PDE 残差損失の勾配は ‖∇_θ L_r‖_∞ ≤ O(C⁴)ε‖∇_θ ε_θ‖_∞ と周波数 C の 4 乗で爆発します（Sec. 2.2–2.3, Eqs. 14–15）。その結果、逆伝播時の境界勾配ヒストグラムは 0 付近へ潰れてしまい、オプティマイザは境界条件を完全に無視して PDE 残差だけを追うようになります（2D Helmholtz a₁=1, a₂=4 で相対 L² 誤差 18.1% / 15.7% の大崩壊）。さらにヘシアン最大固有値 σ_max(∇_θ² L) が PDE 残差側で 10⁵ オーダーへ達するため、勾配降下の安定条件 η < 2/σ_max を破って激しい振動を起こします（Sec. 2.4, Figs. 4–5）。',
        'Wang らはこの勾配病理を打破する 2 大処方箋を実証しました：① Algorithm 1（適応学習率アニーリング：Eqs. 40–41）により 10 ステップごとに境界損失の重み λ_i を「PDE 残差勾配の最大値 ÷ 境界勾配の平均値」の移動平均（α = 0.9）で自動調整し全損失項の勾配スケールを均衡化、② Transformer の乗算ゲートに着想を得た修正 MLP アーキテクチャ（2 つの入力エンコーダ U, V を全隠れ層で H^{(k+1)} = (1−Z^{(k)})⊙U + Z^{(k)}⊙V とゲーティング：Eqs. 43–47）により先頭ヘシアン固有値 σ_max を約 1/3 へ低減。両者を組み合わせた M4 は、2D Helmholtz（5層×50）で 14.0% → 0.25%（55 倍改善）、1D Klein–Gordon で 17.9% → 0.28%（64 倍改善）と、50〜100 倍もの精度飛躍を達成しました（Tables 2–3）。',
        'さらに同論文 Sec. 3.4–3.5（Figs. 17–18）は流体解析実務者にとって極めて重い教訓を示しています。2D キャビティ流れ（Lid-Driven Cavity, Re = 100）を素朴な速度-圧力定式化 (u, v, p)＋連続の式 ∇·u = 0 のソフト制約で解くと、解の非一意性により M1〜M4 の全手法が 74.8%〜78.4% 誤差で全滅しました。ところが流関数-圧力定式化 (u, v) = (∂ψ/∂y, −∂ψ/∂x) へ切り替えて非圧縮性 ∇·u ≡ 0 を構造上（ハードに）自動満足させると、3 階自動微分のコスト増と引き換えに M4 誤差が一気に 75.3% → 3.42% へ劇的改善したのです。',
      ],
      formulas: [
        {
          label: 'Wang et al. (2021, Eqs. 14–15 & 40–41)：O(C⁴) 勾配不均衡と適応学習率アニーリング',
          tex: '\\left\\|\\nabla_\\theta \\mathcal{L}_{u_b}\\right\\|_\\infty \\le 2\\epsilon\\|\\nabla_\\theta \\epsilon_\\theta\\|_\\infty \\quad\\ll\\quad \\left\\|\\nabla_\\theta \\mathcal{L}_r\\right\\|_\\infty \\le O(C^4)\\,\\epsilon\\|\\nabla_\\theta \\epsilon_\\theta\\|_\\infty',
        },
        {
          tex: '\\hat{\\lambda}_i = \\frac{\\max_\\theta\\{|\\nabla_\\theta \\mathcal{L}_r(\\theta_n)|\\}}{\\overline{|\\nabla_\\theta \\mathcal{L}_i(\\theta_n)|}}, \\qquad \\lambda_i \\leftarrow (1-\\alpha)\\lambda_i + \\alpha\\hat{\\lambda}_i \\quad(\\alpha = 0.9)',
          legend: [
            { symbol: '\\lambda_i', meaning: '各境界・初期条件項の動的バランス重み。勾配の大きさを PDE 残差側と常時揃えて境界無視を防ぐ' },
          ],
        },
        {
          label: '修正 MLP ゲーティング層（Wang et al., 2021 Eqs. 43–47）：ヘシアン最大固有値を約 1/3 へ抑制',
          tex: 'U = \\phi(XW^1 + b^1),\\; V = \\phi(XW^2 + b^2), \\qquad H^{(k+1)} = (1 - Z^{(k)}) \\odot U + Z^{(k)} \\odot V',
          legend: [
            { symbol: '\\odot', meaning: '要素積（Hadamard 積）。入力特徴間の乗算的相互作用を全層で保ち勾配剛性を緩和' },
          ],
        },
      ],
      table: {
        headers: ['Wang et al. (2021) ベンチマーク比較', 'M1（標準 PINN）', 'M2（+LR Annealing）', 'M3（+修正 MLP）', 'M4（M2 + M3 併用）'],
        rows: [
          ['2D Helmholtz（5 層 × 50 ユニット）', '1.40 × 10⁻¹ (14.0%)', '7.43 × 10⁻³ (0.74%)', '1.97 × 10⁻² (1.97%)', '2.54 × 10⁻³ (0.25%：55 倍改善)'],
          ['2D Helmholtz（7 層 × 100 ユニット）', '8.14 × 10⁻² (8.14%)', '3.98 × 10⁻³ (0.40%)', '1.48 × 10⁻² (1.48%)', '1.49 × 10⁻³ (0.15%：55 倍改善)'],
          ['1D Klein–Gordon（5 層 × 50 ユニット）', '1.79 × 10⁻¹ (17.9%)', '1.06 × 10⁻² (1.06%)', '1.97 × 10⁻² (1.97%)', '2.81 × 10⁻³ (0.28%：64 倍改善)'],
          ['2D キャビティ流れ Re=100 (u, v, p 素朴)', '75.3%（崩壊）', '78.4%（崩壊）', '74.8%（崩壊）', '75.3%（定式化自体が不適切）'],
          ['2D キャビティ流れ Re=100 (ψ, p 流関数)', '31.7%', '9.47%', '11.9%', '3.42%（∇·u≡0 ハード保証で劇的改善）'],
        ],
      },
    },
    {
      id: 'piml-adv-failure-pideeponet-bpinn',
      title: '統計学習理論の誤差上界（Cuomo 2022）・失敗モード対策（Krishnapriyan 2021）・PI-DeepONet・B-PINNs',
      paragraphs: [
        'Cuomo ら（2022, Sec. 2.4.2–2.4.3, Eqs. 7–9）は PINN の総汎化誤差を統計学習理論の枠組みで R[û_θ*] ≤ E_O + 2E_G + E_A（最適化誤差＋2×汎化誤差＋近似誤差：Kutyniok 2022）と厳密分解し、PDE の種類による「次元の呪い（Curse of Dimensionality）」の有無を整理しました。非線形 Navier–Stokes 方程式では R[û_θ] ≤ (C·R̂ + O(N^{-1/d}))^{1/2} と次元 d に指数的に依存して次元の呪いを受ける一方（De Ryck et al. 2022）、熱伝導やブラック-ショールズ等のコルモゴロフ型線形放物型 PDE では O(N^{-1/2}) と次元非依存の収束（De Ryck & Mishra 2021）、7 次元放射輸送方程式でも (ln N)^{2d}/N と対数依存に抑えられることが理論証明されています（Mishra & Molinaro 2021b）。',
        'また Cuomo ら（2022, Sec. 3.4, Table 2）による 1D 非線形シュレーディンガー方程式（NLS）の精密感度実験では、境界点数 N_b を 50 → 100 へ倍増しても相対 L₂ 誤差は 0.025 → 0.024 とほぼ動かない一方、初期条件点数 N_0 を 40 → 80 へ倍増すると誤差が 0.025 ± 0.003 → 0.007 ± 0.001 へと約 4 倍も急減しました。しかも時刻 t = 0 で 5×10⁻⁴ だった誤差が t = 1.18 では 0.01 へ単調増大しており、時間発展型 PDE における初期情報の忠実な伝播（因果性：Causality）の重要性を定量的に示しています。',
        'この時間発展・高対流での失敗に対し、Krishnapriyan ら（2021, NeurIPS）は「カリキュラム正則化（段階的難化）」と「Seq2Seq 時間区間分割学習」を提唱しました。さらにパラメトリック多条件化には Wang, Wang, & Perdikaris（2021, Science Advances）の PI-DeepONet（入出力ペア教師データ不要で PDE 解作用素を学習し推論を最大 1,000 倍高速化）、高ノイズ観測下の信頼区間推定には Yang, Meng, & Karniadakis（2021, JCP）の B-PINNs（HMC 事後サンプリングによる UQ）が標準的発展系となっています。',
      ],
      formulas: [
        {
          label: 'Cuomo et al. (2022, Eqs. 7–9)：PINN 3 成分誤差分解と PDE 別収束レート（次元の呪いの有無）',
          tex: '\\mathcal{R}[\\hat{u}_\\theta^*] \\le \\mathcal{E}_O + 2\\mathcal{E}_G + \\mathcal{E}_A, \\qquad \\mathcal{R}_{\\mathrm{NS}} \\le \\big(C\\widehat{\\mathcal{R}} + O(N^{-1/d})\\big)^{1/2} \\;\\text{vs}\\; \\mathcal{R}_{\\mathrm{Kolm}} = O(N^{-1/2})',
          legend: [
            { symbol: '\\mathcal{E}_O,\\,\\mathcal{E}_G,\\,\\mathcal{E}_A', meaning: '最適化誤差（Adam/L-BFGS 停滞）・汎化誤差（有限配置点数 N）・近似誤差（NN 幅と深さ）' },
          ],
        },
      ],
      table: {
        headers: ['発展 PIML 論文・テーマ', '解決する核心ボトルネック', '原著実証結果・実務指針'],
        rows: [
          ['Cuomo et al. (2022, PDF 包括総説)', 'PINN の誤差理論・変種選択・初期条件感度', '1D NLS で N₀ 倍増（40→80）が誤差 4 倍改善（0.025→0.007）；Adam→L-BFGS-B が標準'],
          ['Wang et al. (2021, PDF 勾配病理)', 'O(C⁴) 勾配不均衡・ヘシアン剛性 10⁵・非圧縮失敗', 'LR Annealing＋修正 MLP で 50–100 倍改善；流体は流関数 (ψ,p) で 75.3%→3.42%'],
          ['Krishnapriyan et al. (2021, OA)', '高対流・高周波 PDE での硬直最適化失敗', 'カリキュラム正則化（段階的難化）＋時間区間 Seq2Seq 分割'],
          ['Wang et al. (2021, OA PI-DeepONet)', 'DeepONet の大量教師データ生成コスト', '入出力ペア不要で PDE 作用素学習・従来数値解法の最大 10³ 倍高速推論'],
          ['Yang et al. (2021, OA B-PINNs)', '高ノイズ観測データ下での過学習と信頼区間欠如', 'BNN + HMC（変分推論より高精度）によるノイズ耐性＆事後不確実性 UQ'],
        ],
      },
    },
  ],
};
