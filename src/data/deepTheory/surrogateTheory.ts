import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const SURROGATE_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'fem-beg-coupling-guide',
      title: 'マルチフィデリティ連成（弱連成 vs 強連成）とサロゲート導入の全体像',
      paragraphs: [
        'COMSOL Multiphysics に代表される連成解析では、2 つの物理が「一方向にだけ影響する（弱連成／片方向連成）」のか、「互いに影響し合ってフィードバックループを作る（強連成／双方向連成）」のかを見極めることが計算時間と精度の両立の鍵になります。',
      ],
      bullets: [
        { lead: '片方向連成（例：定温仮定のマイクロ波 → 伝熱）', text: 'まず電磁波を 1 回解いて発熱分布 Q(x) を確定させ、その結果を熱伝導方程式へ渡すだけで済むため高速です。ただし温度変化が大きいと実態とズレます。' },
        { lead: '双方向強連成（例：ε*(T)・μ(T) を含むマイクロ波 ⇔ 伝熱 ⇔ CFD）', text: '温度が上がると誘電率 ε*(T) が変わって電場分布が再配置され、さらに粘度 μ(T) が下がって自然対流（Boussinesq 浮力）が加速するため、電磁波・熱・流体を同時に反復収束させる必要があります。' },
        { lead: 'サロゲートモデルが活きるタイミング', text: '双方向連成 FEM は 1 ケース数十分〜数時間かかるため、「流速・電力・管径・溶媒配合を 5,000 通り試してホットスポット最小化したい」場面では、LHS（ラテン超方格）で 50〜200 ケースだけ FEM を解き、GPR / POD-ROM / PINNs / FNO サロゲートに任せることで 1,000 倍以上の高速設計が実現します。' },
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
    {
      id: 'surr-beg-multifidelity-concept',
      title: '高忠実度モデルを捨てない高速化：マルチフィデリティ 3 大戦略（Peherstorfer et al., 2018）',
      paragraphs: [
        '粗いメッシュや簡易物理（RANS・ポテンシャル流・早期打ち切りソルバー）あるいは機械学習サロゲートだけで設計を完結させると、バイアス誤差が蓄積して最終製品の安全余裕を誤ることがあります。Peherstorfer, Willcox, & Gunzburger (2018, SIAM Review 60, 550–591) は、不確実性伝播・統計推論（逆問題）・最適化という「外側ループ（Outer-loop）」問題において、高速な低忠実度モデルを主力にしつつ「要所で本物の高忠実度（High-Fidelity）モデルをループ内に残す」ことで、計算速度と厳密な精度保証を両立させるマルチフィデリティ計算を 3 つのモデル管理戦略へ体系化しました。',
      ],
      table: {
        headers: ['マルチフィデリティ戦略（Peherstorfer et al., 2018 Fig. 3）', '仕組み（低忠実度 × 高忠実度の役割分担）', '代表アルゴリズム'],
        rows: [
          ['① 適応（Adaptation）', '最適化や推論の途中で得られた高忠実度出力を使い、低忠実度モデルを逐次補正・更新する', 'EGO・加法的/乗法的補正・信頼領域最適化（1 次整合性保証）・オンライン適応 ROM'],
          ['② 融合（Fusion）', '高忠実度モデルと低忠実度モデルの出力を統計的に結合し、不偏性や分散低減を達成する', 'Co-Kriging（Kennedy & O’Hagan 2000）・マルチフィデリティモンテカルロ（MFMC 制御変量）'],
          ['③ フィルタリング（Filtering）', '低忠実度モデルで「見込みのない候補」を高速に弾き、有望な候補だけを本物の高忠実度モデルで精査する', '2 段階遅延採択 MCMC（Delayed Acceptance）・マルチフィデリティ重要度サンプリング（MFIS）'],
        ],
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
      id: 'surr-int-ego-jones',
      title: '高コスト黒箱関数の大域最適化：EGO とモデル診断・ANOVA 分解（Jones, Schonlau, & Welch, 1998）',
      paragraphs: [
        'Jones, Schonlau, & Welch (1998, J. Glob. Optim. 13, 455–492) は、Sacks らの DACE 確率過程モデル（空間相関する誤差を重み付き距離 d = Σ θ_h |x_h^(i) - x_h^(j)|^{p_h} でモデル化し、BLUP 予測値 ŷ と予測分散 s² を出力）を大域最適化へ昇華させた EGO（Efficient Global Optimization）を確立しました。単にサロゲート曲面 ŷ(x) の最小点を選び続けると局所解（例：x = 2.8, Fig. 8）に永久に捕まりますが、改善量 I = max(f_min - Y, 0) の期待値 E[I(x)] を最大化することで、未探索の大域最適領域（x = 8.8, Fig. 11）へ自律的にジャンプします。さらに多峰性の E[I(x)] を取りこぼさず厳密に大域最大化するため、αBB 凸緩和（Eq. 17）に基づく分枝限定法（Branch-and-Bound）を導出しました。',
        '実務で極めて有用なのが「モデル妥当性診断（Sec. 3）」と「関数 ANOVA 可視化（Sec. 5）」です。LOO（1 個抜き）交差検証の標準化残差 (y^(i) - ŷ_{-i}) / s_{-i} が [-3, +3] の範囲に収まるか（および正規 Q-Q プロット）を必ず検査します。実際、Goldstein-Price 関数（21 点）では生データそのままの Kriging は残差約 4 で系統バイアスを示しましたが、目的変数を対数変換 ln(y) するだけで全残差が [-3, +3] に収まり精度が劇的改善しました（Figs. 6–7）。また 36 変数の集積回路シミュレーション（120 回実行）に関数 ANOVA を適用したところ、わずか 2 変数（T2: 19.1%, N2: 42.8%, 交互作用 4.5%）で全分散の 66.4% を説明できることを発見しました。',
      ],
      formulas: [
        {
          label: 'DACE Kriging 予測・MSE（Eqs. 7, 9）と EGO 閉形式 Expected Improvement（Jones et al., 1998 Eq. 15）',
          tex: '\\hat{y}(\\mathbf{x}^*) = \\hat{\\mu} + \\mathbf{r}^\\top \\mathbf{R}^{-1}(\\mathbf{y} - \\mathbf{1}\\hat{\\mu}), \\qquad s^2(\\mathbf{x}^*) = \\sigma^2\\!\\left[1 - \\mathbf{r}^\\top \\mathbf{R}^{-1}\\mathbf{r} + \\frac{(1 - \\mathbf{1}^\\top \\mathbf{R}^{-1}\\mathbf{r})^2}{\\mathbf{1}^\\top \\mathbf{R}^{-1}\\mathbf{1}}\\right]',
        },
        {
          tex: '\\mathbb{E}[I(\\mathbf{x})] = (f_{\\min} - \\hat{y})\\,\\Phi\\!\\left(\\frac{f_{\\min} - \\hat{y}}{s}\\right) + s\\,\\phi\\!\\left(\\frac{f_{\\min} - \\hat{y}}{s}\\right)',
          legend: [
            { symbol: '\\theta_h, p_h \\in [1, 2]', meaning: '変数 h の重要度（活性度 θ_h）と曲面の滑らかさ（p_h）。最尤推定（MLE）でデータから決定' },
            { symbol: 'n_{\\mathrm{init}} \\approx 10k', meaning: '初期ラテン超方格（LHS）点数の実務目安（k 次元に対し 2D: 21 点、3D: 33 点、6D: 65 点）' },
          ],
        },
      ],
      table: {
        headers: ['EGO ベンチマーク（Jones et al., 1998 Table I：1% EI 停止基準）', '次元 k / 初期 LHS', '総評価回数', '真の大域最適からの相対誤差'],
        rows: [
          ['Branin 関数（3 つの大域最小点）', '2D / 21 点', '28 回', '0.2%'],
          ['Goldstein–Price 関数（ln(y) 変換適用）', '2D / 21 点', '32 回', '0.1%'],
          ['Hartman 3 関数', '3D / 33 点', '34 回（連続 2 回停止で 38 回）', '1.7%（連続 2 回基準で 0.5%）'],
          ['Hartman 6 関数', '6D / 65 点', '84 回（連続 2 回停止で 121 回）', '1.9%（連続 2 回基準で 0.6%）'],
        ],
      },
      callout: {
        tone: 'amber',
        title: 'EGO 実務の 2 大落とし穴（Jones et al., 1998 Sec. 4.3 & 6）',
        text: '①「1% 停止基準の過小評価」：最尤推定値（plug-in）を真のパラメータとみなすため予測標準偏差 s が真値より小さめに出る上、1 ステップ先読みの EI は多段階探索の真の改善余地より小さく出ます。②「相関行列 R の悪条件化（Ill-conditioning）」：終盤に最適点付近へサンプルが密集すると R が特異に近づくため、微小な特異値を SVD でゼロ処理する等の数値安定化が不可欠です。',
      },
    },
    {
      id: 'surr-int-cokriging-kennedy',
      title: '安価な粗モデル＋少数精モデルの統計融合：自己回帰 Co-Kriging（Kennedy & O’Hagan, 2000）',
      paragraphs: [
        '細密メッシュの FEM 計算が 1 回 1〜3 日かかる一方、粗いメッシュ版は 36 倍高速に回る――このような「忠実度（Fidelity）の異なる複数の計算コード」をベイズ統計で厳密に融合する原著が Kennedy & O’Hagan (2000, Biometrika 87, 1–13) です。高忠実度出力 z_t(x) が 1 段下の低忠実度出力 z_{t-1}(x) に対してマルコフ性 cov{z_t(x), z_{t-1}(x’) | z_{t-1}(x)} = 0（x’ ≠ x）を満たすと仮定すると、極めて簡潔な自己回帰モデル z_t(x) = ρ_{t-1} z_{t-1}(x) + δ_t(x)（Eq. 2）が導かれます。さらに高忠実度設計点集合を低忠実度点集合の部分集合とする「ネスト設計（D_t ⊆ D_{t-1}）」を採ると、全体の尤度が各レベル独立に因数分解され（Eq. 8–9）、低コストでスケーリング係数 ρ_{t-1} と差分ガウス過程 δ_t を推定できます。',
        '10 次元の炭化水素油層 FEM シミュレーション（180 点 LHS から 135 点を検証）では、わずか「粗計算 45 点＋精計算 7 点」（追加コストは精計算わずか 1.25 回分！）の Co-Kriging（推定 ρ̂₁ = 0.71）が予測 RMSE 29.9（粗コード予測 ẑ₁ 経由で 32.3）を達成し、精計算 7 点単独の RMSE 51.3 を劇的に凌駕しました。これは精計算 15 回分（RMSE 29.2）に匹敵し、1〜3 日かかる大型 FEM を約 8 回分まるごと節約した計算になります。なお、安易に「ρ₁ = 1（単純な差の学習）」と固定すると RMSE が 52.4 へ悪化し、精計算単独（51.3）にすら負けることも実証されました。さらに多段階メッシュ向けの発展形「累積粗さモデル（Cumulative Roughness Model, Sec. 5）」は 3 段階テストで RMSE 1.19 と自己回帰型（1.44）・精単独（1.54）をさらに上回りました。',
      ],
      formulas: [
        {
          label: '自己回帰 Co-Kriging モデル（Kennedy & O’Hagan, 2000 Eq. 2）と累積粗さ共分散（Eq. 12）',
          tex: 'z_t(\\mathbf{x}) = \\rho_{t-1}\\, z_{t-1}(\\mathbf{x}) + \\delta_t(\\mathbf{x}), \\qquad D_t \\subseteq D_{t-1} \\;\\text{（ネスト実験計画）}',
        },
        {
          tex: '\\mathrm{cov}\\!\\left(z(\\mathbf{x}, t), z(\\mathbf{x}, t\')\\right) = \\frac{\\sigma_d^2}{k\\delta}\\left\\{1 - \\exp(-k\\delta\\, t^*)\\right\\}, \\qquad t^* = \\min(t, t\')',
          legend: [
            { symbol: '\\rho_{t-1}', meaning: '低忠実度から高忠実度へのスケール係数（固定 ρ=1 は危険。油層例では ρ̂₁=0.71 をデータ推定して大幅改善）' },
            { symbol: '\\delta_t(\\mathbf{x})', meaning: '低忠実度モデルと高忠実度モデルの系統的ズレ（バイアス）を捕捉する独立ガウス過程' },
          ],
        },
      ],
    },
    {
      id: 'surr-int-kriging-pinn',
      title: 'DACE Kriging 厳密補間（Sacks et al., 1989）と連続・離散 PINNs の威力（Raissi et al., 2019）',
      paragraphs: [
        'Sacks et al. (1989) は、決定論的シミュレータの出力 Y(x) を回帰項と定常ガウス過程 Z(x) の和で表し、最良線形不偏予測量（BLUP：Eq. 7）と予測誤差分散（MSE：Eq. 8）を導出しました。6 次元回路シミュレータ（わずか 32 点の訓練実行、100 点検証）では、Kriging が RMSE 0.122（最大誤差 0.458）を達成したのに対し、28 項の 2 次多項式応答曲面は RMSE 0.674（最大誤差 1.71）にとどまり、多項式応答曲面は Kriging のわずか 18%〜27% のデータ効率しかないことが実証されました。',
        '一方、Raissi, Perdikaris, & Karniadakis (2019) の PINNs 原著は、「順問題」と「逆問題（観測データから未知の PDE 係数 λ を発見）」の双方に対し、①自動微分で PDE 残差 f := u_t + N[u; λ] を全時空配置点で最小化する『連続時間型（Eq. 3–4）』と、②最大 q = 100〜500 段もの高次陰的 Runge–Kutta 法を 1 つのニューラルネットで同時出力する『離散時間型（Eq. 7–11）』の 2 方式を確立しました。2D Navier–Stokes 円柱後流（Re=100）では全格子データのわずか 1%（速度 5,000 点のみ・圧力データゼロ）から未知係数 λ₁, λ₂ を誤差 0.078% / 4.67% で同定し、圧力場全体を復元しました。',
      ],
      formulas: [
        {
          label: 'Raissi et al. (2019) 連続時間 PINN 損失（Eq. 3–4）と 2D 非圧縮 NS 流関数定式化（Sec. 4.1.1）',
          tex: '\\mathrm{MSE} = \\mathrm{MSE}_u + \\mathrm{MSE}_f = \\frac{1}{N_u}\\sum_{i=1}^{N_u}|u(t_u^i,x_u^i)-u^i|^2 + \\frac{1}{N_f}\\sum_{i=1}^{N_f}|f(t_f^i,x_f^i)|^2, \\qquad u = \\psi_y, \\; v = -\\psi_x',
          legend: [
            { symbol: 'u=\\psi_y, v=-\\psi_x', meaning: '流関数 ψ を NN 出力にすることで連続の式 ∇·u = u_x + v_y ≡ 0 を自動微分レベルで厳密保証（帰納バイアス）' },
          ],
        },
      ],
      callout: {
        tone: 'amber',
        title: '原著者自身の重要な実務指針（Raissi et al., 2019 Sec. 5）',
        text: 'Raissi らは論文末尾で「PINNs は数十年かけて成熟した古典的 FEM やスペクトル法の順解法を置き換えるものとして見るべきではない」と明言しています。形状・境界条件が完全に既知な順解析では FEM が依然として最速・最高精度であり、PINNs の真価は「ノイズを含み疎な実験データからの逆問題・未知物性推定・境界条件が一部欠けたデータ同化」で発揮されます。',
      },
    },
  ],
  advanced: [
    {
      id: 'surr-adv-pmor-benner',
      title: '射影ベースパラメトリック低次元化（PMOR）の数学体系：POD・BT・IRKA・DEIM・Grassmann 多様体（Benner, Gugercin, & Willcox, 2015）',
      paragraphs: [
        'Benner, Gugercin, & Willcox (2015, SIAM Review 57, 483–531) は、数百万自由度（n ~ 10⁶）のパラメトリック PDE 力学系 E(p)ẋ = A(p)x + B(p)u を、状態空間を低次元部分空間 V ∈ ℝ^{n×r}（r ≪ n）へ射影して支配方程式の物理構造と誤差上界を保ったまま圧縮する「射影ベース低次元化（Projection-Based Model Order Reduction: PMOR）」の決定版サーベイです。試験部分空間 W との Petrov–Galerkin 直交条件 Wᵀ(EVẋ_r - AVx_r - Bu) = 0 により、わずか r × r 次元の縮約系 E_r ẋ_r = A_r x_r + B_r u が得られます。',
        'オンライン計算を元の自由度 n から完全に切り離す鍵が「アフィンパラメータ展開 A(p) = A₀ + Σ f_i(p) A_i」です。非線形項や非アフィン依存に対しては、少数の魔法の補間点（Magic Points）だけで非線形項を評価する超低次元化「EIM / DEIM（Discrete Empirical Interpolation Method, Eqs. 2.13–2.15）」が不可欠になります。また、局所基底 V(p_i) 同士をパラメータ間で単純に線形補間すると（例：V₂ = -V₁ のとき平均がゼロ行列に崩壊！）破綻するため、部分空間の集合である「Grassmann 多様体」上の接空間で対数・指数写像（Log/Exp, Eqs. 4.5–4.11）による幾何学的補間や直交 Procrustes 整列（Eqs. 4.12–4.18）を用います。',
      ],
      formulas: [
        {
          label: 'Petrov–Galerkin 射影（Eqs. 2.4–2.6）、DEIM 斜射影（Eq. 2.14）、平衡打ち切り H∞ 厳密誤差上界（Eq. 3.16）',
          tex: '\\mathbf{E}_r(\\mathbf{p}) = \\mathbf{W}^\\top \\mathbf{E}(\\mathbf{p}) \\mathbf{V}, \\qquad \\mathbf{A}_r(\\mathbf{p}) = \\mathbf{W}^\\top \\mathbf{A}(\\mathbf{p}) \\mathbf{V}, \\qquad \\tilde{\\mathbf{a}}(\\mathbf{p}) = \\boldsymbol{\\Phi}(\\mathbf{Z}^\\top \\boldsymbol{\\Phi})^{-1}\\mathbf{Z}^\\top \\mathbf{a}(\\mathbf{p})',
        },
        {
          tex: '\\|\\mathbf{H} - \\mathbf{H}_r\\|_{\\mathcal{H}_\\infty} \\le 2\\sum_{i=r+1}^{n} \\eta_i \\;\\text{（BT 誤差上界）}, \\qquad \\frac{\\sum_{i=1}^{r}\\sigma_i^2}{\\sum_{i=1}^{n_s}\\sigma_i^2} > \\kappa \\;\\text{（POD エネルギー基準：例 }99.9\\%\\text{）}',
          legend: [
            { symbol: '\\eta_i,\\; \\sigma_i', meaning: '平衡打ち切り（BT）のハンケル特異値 η_i と、POD スナップショット SVD の特異値 σ_i' },
            { symbol: '\\mathbf{Z}^\\top \\mathbf{a}(\\mathbf{p})', meaning: 'DEIM の選択行列 Z により全次元 n ではなく少数の代表成分 m 箇所のみ非線形評価して O(n) 依存を解消' },
          ],
        },
      ],
      table: {
        headers: ['PMOR 3 大基底生成法 ＆ 実産業ベンチマーク（Benner et al., 2015 Secs. 1.3 & 3）', '数理的強み・保証', '実産業応用と高速化実績'],
        rows: [
          ['有理接線補間 / IRKA（Krylov 系, Theorem 3.1）', '両側射影で伝達関数だけでなく「パラメータ勾配 ∇_p H と周波数微分 H’」を微分計算ゼロで自動一致！H₂ 最適', 'Bosch EV モータ熱モデル（7–13 パラメータ）：300〜500 倍高速化'],
          ['平衡打ち切り（Balanced Truncation, Sec. 3.2）', '可到達・可観測グラミアン P, Q から漸近安定性と厳密な事前 H∞ 誤差上界を保証', '大規模線形制御・回路・MEMS 振動子の信頼性保証付き縮約'],
          ['POD（固有直交分解）＋ DEIM / 局所補間', '一般の非線形 PDE へそのまま適用可能。スナップショット SVD で最適 L₂ 基底を抽出', 'バッチクロマト（54 倍）、完全 F-16 空力弾性（200 万 CFD → r=90, 減衰誤差 <10%）、3D 汚染逆問題（100 万 → 800, 3,000 倍）、冠動脈バイパス FSI（28–450 倍）、原子炉中性子動力学（133,810 DOF → 30,000 倍・10⁻⁴ 精度）'],
        ],
      },
      callout: {
        tone: 'rose',
        title: 'PMOR の最大の壁：拡散支配 vs 移流支配（Kolmogorov n-幅の制約）',
        text: '熱伝導や楕円型拡散 PDE では特異値 σ_i が指数関数的に急減するためわずか r = 3〜10 モードで 99.9% のエネルギーを再現できます。対照的に、移動する衝撃波や急峻な移流支配問題では特異値の減衰が極めて遅く、線形部分空間 V では大量のモードが必要になります（体験ラボ Tab ③で実際に拡散型 vs 移流型を比較できます！）。また一般のパラメトリック射影では元の系の安定性が自動保存されない点にも注意が必要です。',
      },
    },
    {
      id: 'surr-adv-mfmc-peherstorfer',
      title: 'マルチフィデリティの数理保証：MFMC 制御変量・信頼領域最適化・2 段階 MCMC（Peherstorfer et al., 2018）',
      paragraphs: [
        'Peherstorfer, Willcox, & Gunzburger (2018) の中核成果の一つが、高忠実度出力と k 個の低忠実度モデルを最適結合する「マルチフィデリティモンテカルロ（MFMC, Sec. 3.2, Eqs. 3.9–3.16）」です。低忠実度モデルにどれほど大きな系統バイアスがあっても、制御変量（Control Variate）形式により推定量 s̄^MF は「高忠実度モデルに対して数学的に厳密不偏（Unbiased）」のまま、相関係数 ρ_i が高いほど分散を劇的に削減します。総計算予算 p の下で分散を最小化するサンプル配分比 r_i と最適重み α_i* は閉形式で求まり、単一忠実度 MC より高速になる厳密条件（Eq. 3.16）が明示されています。',
        'さらに不確実性伝播以外の 2 大外側ループについても厳密理論が整理されています：①「統計推論（逆問題）」では、低忠実度モデルで棄却判定を先行させる 2 段階遅延採択 MCMC（Two-stage Delayed Acceptance, Alg. 4.2）により事後分布の厳密不変性を保ちつつ高忠実度評価を大幅削減（適応 2 段階法では Hellinger 距離 d_Hell ≤ ε を保証）。②「最適化」では、信頼領域（Trust-Region, Alg. 5.1）内で低忠実度モデルに 1 次整合性（関数値と勾配の一致）を課すことで、高忠実度モデルの最適解への大域収束を数学的に保証します。一方で論文末尾（Sec. 6）は、「ほぼすべてのマルチフィデリティ手法が高忠実度モデルを“絶対の真値”とみなしており、高忠実度モデル自体の現実との乖離（Model Inadequacy）を無視している」という本質的課題を指摘しています。',
      ],
      formulas: [
        {
          label: 'MFMC 不偏推定量・最適サンプル比 r_i・厳密高速化条件（Peherstorfer et al., 2018 Eqs. 3.9, 3.13–3.16）',
          tex: '\\bar{s}^{\\mathrm{MF}} = \\bar{s}_{m_0}^{\\mathrm{hi}} + \\sum_{i=1}^{k} \\alpha_i\\!\\left(\\bar{s}_{m_i}^{(i)} - \\bar{s}_{m_{i-1}}^{(i)}\\right), \\qquad \\alpha_i^* = \\rho_i \\frac{\\sigma_{\\mathrm{hi}}}{\\sigma_i}, \\qquad r_i = \\sqrt{\\frac{c_{\\mathrm{hi}}(\\rho_i^2 - \\rho_{i+1}^2)}{c_{\\mathrm{lo}}^{(i)}(1 - \\rho_1^2)}}',
        },
        {
          tex: '\\frac{e(\\bar{s}^{\\mathrm{MF}})}{e(\\bar{s}^{\\mathrm{MC}})} = \\left(\\sqrt{1 - \\rho_1^2} + \\sum_{i=1}^{k}\\sqrt{\\frac{c_{\\mathrm{lo}}^{(i)}}{c_{\\mathrm{hi}}}(\\rho_i^2 - \\rho_{i+1}^2)}\\right)^2 < 1',
          legend: [
            { symbol: '\\rho_i,\\; c_{\\mathrm{lo}}^{(i)}/c_{\\mathrm{hi}}', meaning: '高忠実度と低忠実度モデル i の相関係数と計算コスト比。例えば ρ₁ = 0.99・コスト比 1/100 なら分散を約 20 分の 1（20 倍高速）へ削減' },
          ],
        },
      ],
    },
    {
      id: 'surr-adv-deeponet-fno-spectral',
      title: 'ニューラルオペレータ 2 大原著（DeepONet: Lu et al., 2021 / FNO: Li et al., 2021）とスペクトルバイアス',
      paragraphs: [
        'PINNs が「固定された 1 つの境界条件・初期条件に対する解関数 u(x,t)」を毎回再学習するのに対し、ニューラルオペレータは「入力関数 u」から「PDE 解関数 G(u)」への作用素 G そのものを学習し、新条件を数ミリ秒で推論します。Lu et al. (2021, Nature Machine Intelligence) の Unstacked DeepONet は Branch/Trunk 内積により非線形拡散反応系でわずか 100 入力関数から MSE ~10⁻⁵ を達成し、分布外（OOD）誤差が入力空間間の 2-Wasserstein 距離 W₂ に対して指数増大することも解明しました。',
        'Li et al. (2021, ICLR) の Fourier Neural Operator（FNO）は FFT（計算量 O(n log n)）によりフーリエ空間の低周波モード k_max（例：12 モード）へ重み R_φ を掛け、非周期境界は局所バイパス W が担います。64×64×20 で訓練して 256×256×80 へ適用できる「ゼロショット超解像」と 1 評価 0.005 秒（440〜1,000 倍高速）により、30,000 サンプルのベイズ逆問題 MCMC を 18 時間超から 2.5 分へ短縮しました。',
      ],
      formulas: [
        {
          label: 'DeepONet（Lu et al., 2021 Eq. 2）と FNO フーリエ積分層（Li et al., 2021 Eq. 2, 4）',
          tex: 'G(u)(y) \\approx \\sum_{k=1}^{p} b_k\\!\\left(u(x_1),\\dots,u(x_m)\\right)\\, t_k(y) + b_0, \\qquad v_{t+1}(x) = \\sigma\\!\\left(W v_t(x) + \\mathcal{F}^{-1}\\!\\left(R_\\phi \\cdot (\\mathcal{F} v_t)\\right)(x)\\right)',
        },
      ],
    },
    {
      id: 'surr-adv-meshgraphnets',
      title: '非構造 FEM メッシュと接触・適応リメッシングの直接学習：MeshGraphNets（Pfaff et al., 2021）',
      paragraphs: [
        'FNO（Li et al., 2021）は規則格子で高速ですが、COMSOL や ArcSim・SU2 などの実機 FEM/CFD が扱う複雑 CAD 形状・境界層・大変形構造は、要素サイズが桁違いに変化する「非構造メッシュ」（例：Airfoil ではエッジ長が 2×10⁻⁴ m〜3.5 m の 4 桁スパン）が必須です。Google DeepMind の Pfaff, Fortunato, Sanchez-Gonzalez, & Battaglia (2021, ICLR / arXiv:2010.03409v4) の MeshGraphNets は、二重空間（メッシュ空間 E^M ＋実空間 E^W）の Encode–Process–Decode GNN（メッセージパッシング L = 15 段・潜在次元 128・2 層 ReLU＋LayerNorm＋残差接続）で非構造メッシュ上の連続体物理を直接学習します。',
        'さらに動的な局所細分化を自動制御するため、各節点で 2×2 のサイズ場テンソル S(u) を予測し u_ijᵀ S_ij u_ij ≤ 1 の基準でエッジ分割・フリップ・縮約を行う「学習型適応リメッシング（Eq. 2）」も統合しました。1 ステップ教師あり損失＋入力への微小ガウスノイズ注入（γ = 0.1）だけで訓練することで、わずか 400 ステップの訓練軌道から最大 40,000 ステップもの超長期安定ロールアウトと、訓練時 2,000 節点 → 推論時 20,000 節点（10 倍大規模ウィンドソック）や未見の高迎角（±25° → ±35°）・高マッハ数（0.7–0.9）へのゼロショット汎化を実証しました。',
      ],
      table: {
        headers: ['MeshGraphNets 定量ベンチマーク（Pfaff et al., 2021 Table 1 & A.5.1）', '教師ソルバー', 'V100 GPU 推論 vs 原ソルバー', '高速化倍率（同一 CPU 比）'],
        rows: [
          ['Airfoil（圧縮性翼周り流れ：辺長 2×10⁻⁴〜3.5 m）', 'SU2 CFD', '38 ms vs 11,015 ms', '289 倍（CPU 22 倍）'],
          ['FlagSimple（風になびく布・固定メッシュ）', 'ArcSim', '19 ms vs 4,090 ms', '215 倍'],
          ['DeformingPlate（3D 超弾性体・剛体接触）', 'COMSOL FEM', '33 ms vs 2,893 ms', '89 倍（CPU 4 倍）'],
          ['CylinderFlow（2D 非圧縮カルマン渦）', 'COMSOL CFD', '23 ms vs 820 ms', '35 倍（CPU 4 倍）'],
          ['FlagDynamic / SphereDynamic（動的リメッシング＋自己衝突）', 'ArcSim', '81 ms / 138 ms', '31 倍 / 11.5 倍'],
        ],
      },
      callout: {
        tone: 'amber',
        title: 'アブレーションで判明した必須設計と意外な罠（Pfaff et al., 2021 Fig. 5）',
        text: '①World Edges（距離閾値 r_W 以内の動的近接辺）を除去すると、接触・自己衝突が扱えず RMSE が FlagDynamic で +51%、SphereDynamic で +92% 悪化。②相対座標エンコードを除去すると並進不変性が失われ Airfoil RMSE が 11.5 → 26.5 へ悪化。③格子 CNN（128×128 U-Net）は 16 倍狭い領域に 4 倍のセルを費やしても誤差で敗北。④過去履歴フレームを増やす（h = 2〜5）と精度が上がるどころか過学習で悪化し、h = 0/1 が最適でした。',
      },
    },
  ],
};
