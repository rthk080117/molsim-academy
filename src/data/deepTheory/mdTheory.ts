import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const MD_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'md-beg-timescale',
      title: 'なぜ時間刻み Δt は 1〜2 フェムト秒（10⁻¹⁵ 秒）なの？',
      paragraphs: [
        'MD シミュレーションでは分子の動きを「コマ撮りアニメ」のように微小時間 Δt ごとに更新します。水分子の O-H 結合や有機分子の C-H 結合は 1 秒間に約 100 兆回（周期約 10 フェムト秒）もの猛スピードで伸縮振動しています。',
        '1 回の振動を滑らかに追うには少なくとも 1 周期あたり 10 コマ程度が必要なため、Δt は 1 fs（0.001 ps）前後が上限になります。つまり 10 ナノ秒（10⁻⁸ 秒）のシミュレーションを行うだけでも 1,000 万ステップもの反復計算が必要になるのです。',
      ],
      table: {
        headers: ['注目する物理現象', '典型的な時間スケール', '典型的な空間スケール', '実務で選ぶ MD アプローチ'],
        rows: [
          ['結合振動・IR スペクトル', '10 fs 〜 10 ps', '数〜数百原子', '全原子 MD（Δt ≤ 0.5–1 fs、拘束なし）または AIMD / MLIP'],
          ['液体の溶媒和構造・拡散係数 D', '100 ps 〜 10 ns', '1,000〜20,000 原子', '全原子 MD（Δt = 1–2 fs）または MLIP-MD'],
          ['高分子絡み合い・粘度・膜透過', '10 ns 〜 10 μs', '10⁴〜10⁶ 原子', '全原子 GPU-MD または 粗視化 MD（Martini 等、Δt = 20–30 fs）'],
          ['タンパク質折りたたみ・結晶核生成', 'μs 〜 ms 以上', '10⁴〜10⁶ 原子', '拡張サンプリング（REMD・メタダイナミクス・アンブレラ）併用'],
        ],
      },
      callout: {
        tone: 'emerald',
        title: '水素結合拘束（LINCS / SHAKE）で 2 倍速くする定番テクニック',
        text: '最も速い動きの原因である「水素原子を含む共有結合の長さ」だけを数学的に固定（拘束）すると、残りの運動はゆっくりになるため時間刻み Δt を 1 fs から 2 fs へ倍増でき、ほぼ精度を落とさずに 2 倍長い時間を計算できます。水分子（TIP3P / SPC/E 等）では剛体拘束（SETTLE）を使うのが標準です。',
      },
    },
    {
      id: 'md-beg-pipeline',
      title: '初めて MD を回すときの標準 4 ステップ（絶対に飛ばしてはいけない手順）',
      bullets: [
        { lead: 'Step 1：エネルギー最小化（Energy Minimization）', text: 'ランダムに詰めた初期配置には必ず「原子同士が不自然に重なった箇所」があり、そのまま MD を始めると巨大な斥力で即座に爆発（LINCS warning / NaN）します。まず最急降下法や L-BFGS で重なりを取り除きます。' },
        { lead: 'Step 2：NVT 平衡化（体積固定で温度を慣らす）', text: 'いきなり圧力を変えると箱が暴れるため、まずは体積を固定したまま熱浴（Bussi CSVR や Langevin 等）で目標温度（例：300 K）へ穏やかに昇温・馴染ませます。' },
        { lead: 'Step 3：NPT 平衡化（密度を正しい値へ収束させる）', text: '圧浴（C-rescale や Parrinello-Rahman）をオンにして 1 atm に調整し、系の密度・体積・ポテンシャルエネルギーが平坦な定常状態になるまで待ちます。' },
        { lead: 'Step 4：本番ラン（Production Run）とブロック誤差評価', text: '平衡化が終わった後の区間だけを本番データとして記録し、RDF g(r)・MSD 拡散係数・粘度などを算出します。必ず後半の区間を 3〜5 ブロックに分割して統計誤差（標準誤差）を確認します。' },
      ],
    },
    {
      id: 'md-beg-verlet-plimpton',
      title: '原著で見る古典 MD の 2 大ブレイクスルー：Verlet (1967) と LAMMPS 並列化 (Plimpton, 1995)',
      paragraphs: [
        '現代 MD の基礎を確立した Verlet (1967) は、アルゴン相当の 864 個の Lennard-Jones 粒子（σ = 3.405 Å, ε/k = 119.8 K）の計算機実験で、毎回全ペアを総当たりするのではなく「少し大きめの半径 r_M 内の近隣原子だけを名簿（近接リスト）に記録して n ステップ使い回す」工夫を導入し、計算時間を約 10 倍高速化しつつエネルギーを 10⁻⁷ の精度で保存しました。',
        'さらに Plimpton (1995) は、現在の世界標準 MD コード LAMMPS の原点となる「空間分割（Spatial Decomposition）」並列アルゴリズムを確立しました。シミュレーション箱をプロセッサごとに小さな 3 次元サブボックスへ分け、境界面の薄いゴースト層（6 面分）だけを隣のプロセッサと通信することで、500 原子から 1 億原子（10⁸ 原子）規模まで 90% 超の並列効率でスケーリングできることを実証しました。',
      ],
      callout: {
        tone: 'default',
        title: 'なぜ空間分割（LAMMPS）は数千万原子でも速いのか？',
        text: '全プロセッサが全原子の座標を共有する方式（原子分割）では通信量が粒子数 N に比例して頭打ちになりますが、空間分割では各担当ボックスの表面積に比例するごく少数の「境界ゴースト原子」だけをやり取りすれば済むため、プロセッサ数 P を増やすほど 1 プロセッサあたりの計算も通信も一緒に小さくなります（Plimpton, 1995）。',
      },
    },
    {
      id: 'md-beg-other-potentials',
      title: 'Lennard-Jones だけじゃない！物質ごとに使い分ける MD ポテンシャル図鑑',
      paragraphs: [
        '入門書で必ず登場する Lennard-Jones（LJ）ポテンシャルは、アルゴンなどの希ガスや無極性分子の van der Waals 力には非常に優れていますが、金属・共有結合結晶（シリコンやダイヤモンド）・食塩や酸化物セラミックスを LJ だけで表そうとすると、結晶の形や硬さが現実とまったく合わなくなります。',
        '物質の結合タイプ（イオン結合・共有結合・金属結合・純斥力）に合わせて適切なポテンシャル関数を選ぶことが、現実的な MD シミュレーションの第一歩です。「ポテンシャル比較ラボ」では、これらを切り替えると 2D 原子の結晶構造が「六方最密（LJ）→ 正方市松格子（イオン）→ 開いた共有結合網（3 体角度項）」へと一変する様子をリアルタイム観察できます。',
      ],
      table: {
        headers: ['ポテンシャル名', '主な対象物質', '直感的な特徴・役割', 'LJ と比べた決定的な違い'],
        rows: [
          ['Lennard-Jones (12-6)', '希ガス・無極性液体・生体分子の vdW 項', '急な斥力 r⁻¹² と緩やかな引力 r⁻⁶ の標準モデル', '等方的な 2 体中心力のため低温では必ず最密充填（2D 六方・3D fcc）になる'],
          ['WCA（純斥力）', '高密度液体の理論モデル・剛体球近似', 'LJ の引力部分を切り落とし r ≤ 2^(1/6)σ の斥力だけ残す', '引力ゼロのため凝集せず液滴にならない（液体構造の主因が斥力であることを実証）'],
          ['Morse ポテンシャル', '共有結合伸縮・金属簡易モデル・分子解離', '指数関数で非対称な井戸を作り、無限遠で結合が切れる', '調和バネと違い結合解離・熱膨張（非調和性）を表現可能。幅 a で硬さを自在調整'],
          ['Buckingham (Exp-6)', 'イオン結晶・酸化物セラミックス（SiO₂, MgO 等）', '物理的に現実的な指数型パウリ斥力 A exp(−r/ρ) − C/r⁶', 'r⁻¹² より柔らかい斥力で高圧圧縮率に強いが、極短距離 r→0 で −∞ へ落ちる破綻に注意'],
          ['Born–Mayer / Coulomb（イオン）', '食塩（NaCl）・溶融塩・イオン液体・電池電解質', '長距離静電 q_i q_j / r（＋遮蔽 Yukawa）と短距離斥力', '同符号反発・異符号引力で交互配列の正方/岩塩格子を形成。長距離のため PME が必須'],
          ['多体（Stillinger–Weber / Tersoff / EAM）', '共有結合半導体（Si, C）・金属（Cu, Fe, Al）', '周囲の原子数（電子密度）や 3 原子の結合角 θ に依存', 'Si の 4 配位正四面体構造や、金属の欠陥形成・弾性率（Cauchy 関係破れ）を再現可能'],
        ],
      },
    },
  ],
  intermediate: [
    {
      id: 'md-int-longrange-pme',
      title: '非結合相互作用の扱い：混合則・1-4 相互作用・PME 長距離静電計算',
      paragraphs: [
        'MD 計算時間の 80〜90% はペア間の非結合相互作用（Lennard-Jones とクーロン静電）の評価に費やされます。Lennard-Jones は r⁻⁶ で速く減衰するためカットオフ r_c（10–12 Å）＋長距離分散補正で高精度に処理できますが、クーロン相互作用は 1/r で極めてゆっくり減衰するため、単純カットオフで打ち切るとイオン・極性分子の配向や誘電率が完全に破綻します。',
        'この問題を解決するのが Ewald 和法と、それを高速フーリエ変換（FFT）で O(N log N) へ高速化した PME（Particle Mesh Ewald）法です。点電荷の周囲に逆符号のガウス遮蔽電荷を足し引きすることで、相互作用を「実空間で指数減衰する短距離和」と「逆空間で滑らかに収束する長距離和」に分割して厳密計算します。',
      ],
      formulas: [
        {
          label: 'Ewald 分割によるクーロン相互作用の厳密評価',
          tex: 'U_{\\mathrm{elec}} = \\frac{1}{2}\\sum_{i,j} \\frac{q_i q_j\\,\\mathrm{erfc}(\\alpha r_{ij})}{4\\pi\\varepsilon_0 r_{ij}} + \\frac{1}{2V\\varepsilon_0}\\sum_{\\mathbf{k}\\neq \\mathbf{0}} \\frac{e^{-k^2/(4\\alpha^2)}}{k^2}|S(\\mathbf{k})|^2 - \\frac{\\alpha}{\\sqrt{\\pi}}\\sum_i \\frac{q_i^2}{4\\pi\\varepsilon_0}',
          legend: [
            { symbol: '\\mathrm{erfc}(\\alpha r)', meaning: '相補誤差関数により実空間和が r_c 以内で急速に 0 へ収束する' },
            { symbol: 'S(\\mathbf{k}) = \\sum_j q_j e^{i\\mathbf{k}\\cdot\\mathbf{r}_j}', meaning: '電荷構造因子。PME では電荷を 3D グリッドへ B-スプライン補間し FFT で高速評価する' },
          ],
        },
        {
          label: '異種原子間の混合則（Lorentz-Berthelot vs 幾何平均）',
          tex: '\\sigma_{ij} = \\frac{\\sigma_i + \\sigma_j}{2} \\;\\text{(AMBER/CHARMM)}, \\qquad \\sigma_{ij} = \\sqrt{\\sigma_i \\sigma_j} \\;\\text{(OPLS)}, \\qquad \\varepsilon_{ij} = \\sqrt{\\varepsilon_i \\varepsilon_j}',
        },
      ],
      bullets: [
        { lead: '1-2 / 1-3 / 1-4 結合近傍除外ルール', text: '共有結合で 1〜2 本隔てた原子同士（1-2, 1-3 ペア）は結合伸縮・変角項で記述済みのため非結合力を除外し、3 本隔てた 1-4 ペアには力場固有の縮小係数（例：OPLS は LJ・静電とも 0.5、AMBER は LJ 1/2・静電 1/1.2）を掛けます。' },
        { lead: 'Verlet 隣接リストによる O(N) 化', text: '全ペア計算 O(N²) を避けるため、r_c にスキン幅 r_skin（約 2 Å）を加えた球内の近傍リストを作成し、粒子が r_skin/2 動くまでリストを再利用します。' },
      ],
    },
    {
      id: 'md-int-thermo-baro',
      title: '熱浴（Thermostat）と圧浴（Barostat）の正しい選び方',
      paragraphs: [
        '系を目標温度 T₀・目標圧力 P₀ に保つアルゴリズムには多数の種類がありますが、理論的に厳密な正準分布（NVT / NPT）を生成できるかどうかが最重要の選択基準です。',
      ],
      table: {
        headers: ['熱浴 / 圧浴', '仕組み', '厳密な正準分布', '動的物性（D, η）への影響', '推奨用途'],
        rows: [
          ['Berendsen 熱浴・圧浴', '瞬間温度/圧力を指数緩和で目標へ強制スケーリング', '×（揺らぎを過小評価）', 'フライング・アイスキューブ等の異常あり', '初期平衡化専用（本番使用は非推奨）'],
          ['Bussi CSVR（V-rescale）', 'Berendsen に正しい確率的運動エネルギー揺らぎを付加', '○（厳密 NVT）', '極めて小さい（高速安定）', '現代 GROMACS 等の第1推奨熱浴'],
          ['Nosé-Hoover（チェーン）', '拡張ラグランジアンに仮想摩擦変数 ξ を導入', '○（エルゴード性確保にチェーン推奨）', '極めて小さい（決定論的）', '液体・固体の精密輸送係数・本番 NVT'],
          ['Langevin（確率動力学）', '粘性摩擦 -γv とランダム熱ノイズ R(t) を付加', '○（厳密 NVT）', 'γ が大きいと拡散係数 D を大幅に低下させる', '構造探索・サンプリング強化（輸送係数は注意）'],
          ['Parrinello-Rahman / C-rescale', 'セル行列全体を動的変数として圧力制御（異方性対応）', '○（厳密 NPT）', '小さい（初期応力が大きいと振動しやすい）', '結晶・液体の本番 NPT（初期は C-rescale が安全）'],
        ],
      },
    },
    {
      id: 'md-int-verlet-nose-plimpton',
      title: '原著に基づく核心アルゴリズム：Verlet 積分・Nosé 統一熱浴・Plimpton 並列スケーリング',
      paragraphs: [
        'Verlet (1967, Eq. 4–6) は 3 次誤差項が相殺する中心差分によって速度を陽に持たない位置更新式を導出し、カットオフ r_c = 2.5σ にスキン半径 r_M = 3.3σ を設ける条件 r_M − r_c > n v̄ h を満たす間隔でリストを再構築することで約 10 倍の高速化を達成しました。また、カットオフ外（r > r_c）の一様分布近似による長距離テール補正（Eq. 8）により圧力・内部エネルギーの打ち切り誤差を補正しています。',
        'Nosé (1984) は時間スケーリング変数 s（実時間 dt\' = dt/s、運動量 p\'_i = p_i/s）と拡張ハミルトニアンを導入し、なぜポテンシャル項に「対数型 g k_B T ln s」を選ばなければならないかを厳密証明しました（Sec. II.C, Eq. 2.15）。多項式ポテンシャルや単純な運動量スケーリング（Haile–Gupta 法）では正準分布から O(N⁻¹/²)〜O(N⁻¹) のズレが残るのに対し、ln s のみが全自由度で厳密なカノニカル分布 exp(−H₀/k_B T) を生成します。さらに Table III では、仮想時間 vs 実時間・全運動量保存拘束の有無によって自由度数 g を 3N+1 / 3N / 3N−1 / 3N−3 と正確に使い分ける必要性を明示しました。',
      ],
      formulas: [
        {
          label: 'Verlet (1967) 位置更新式（Eq. 4）・速度評価（Eq. 6）と隣接リスト更新条件',
          tex: '\\mathbf{r}_i(t+h) = -\\mathbf{r}_i(t-h) + 2\\mathbf{r}_i(t) + \\sum_{j \\neq i} \\mathbf{f}(\\mathbf{r}_{ij}(t))\\,h^2, \\qquad \\mathbf{v}_i(t) = \\frac{\\mathbf{r}_i(t+h) - \\mathbf{r}_i(t-h)}{2h}, \\qquad r_M - r_c > n\\bar{v}h',
          legend: [
            { symbol: 'r_c, r_M', meaning: '力のカットオフ半径（2.5σ）と近接リストのブックキーピング半径（3.3σ）' },
          ],
        },
        {
          label: 'Nosé (1984) 拡張ハミルトニアン（Eq. 2.5）と熱浴質量 Q の振動数（Eq. 5.12）',
          tex: 'H_{\\text{Nos\\\'e}} = \\sum_{i=1}^{N} \\frac{\\mathbf{p}_i^2}{2 m_i s^2} + \\phi(\\mathbf{q}) + \\frac{p_s^2}{2Q} + g k_B T \\ln s, \\qquad \\omega^2 = \\frac{2 g k_B T}{Q \\langle s \\rangle^2}',
          legend: [
            { symbol: 'g', meaning: '実時間サンプリングで g = 3N（仮想時間では 3N+1、重心運動量固定時は瞬間温度評価に 3N−3 を使用：Nosé 1984 Table III & Eq. 5.10）' },
            { symbol: 'Q', meaning: '熱浴慣性質量。小さすぎると s が高周波振動して物理系から孤立し、大きすぎると温度応答が遅れ位相空間サンプリング効率が落ちる' },
          ],
        },
      ],
      table: {
        headers: ['並列化手法（Plimpton, 1995 Table V）', '1 プロセッサあたり計算量', '通信コスト（N 原子 / P 基）', 'メモリ / 基', '得意領域・特徴'],
        rows: [
          ['原子分割（Atom Decomposition: A1/A2）', 'N/P（作用反作用で N/2P）', 'O(N)（全対全 Expand / Fold）', 'O(N)', '実装は最も簡単だが通信が N 比例で大規模並列に不向き'],
          ['力分割（Force Decomposition: F1/F2）', 'N/P（置換ブロックで N/2P）', 'O(N / √P)', 'O(N / √P)', '力行列を √P×√P ブロック化。小 N・長カットオフ・分子鎖で最速'],
          ['空間分割（Spatial Decomposition: S1 / LAMMPS）', 'N/2P + 6 r_s (N/P)^(2/3)', 'O(6 r_s (N/P)^(2/3))（6 面ゴースト交換）', 'O(N / P)', '大 N で最適 O(N/P)。10⁸ 原子規模で並列効率 >90%（Cray C90 比 165 倍）'],
        ],
      },
    },
    {
      id: 'md-int-nonlj-formulas',
      title: '主要非 LJ ポテンシャル（Morse・Buckingham・Born–Mayer–Coulomb・WCA）の数式と数値的注意点',
      paragraphs: [
        'Lennard-Jones の r⁻¹² 斥力は計算の速さ（(r⁻⁶)² で求まる）から選ばれた経験形であり、量子力学的な電子雲重なり（パウリ排他律）の本来の距離依存性は指数関数 A exp(−r/ρ) です。これを反映したのが Buckingham ポテンシャルやイオン性結晶の Born–Mayer–Huggins ポテンシャルです。',
        '一方、共有結合の伸縮振動を調和バネ (1/2)k(r − r₀)² で近似すると、どれだけ引き伸ばしても結合が切れず熱膨張（平均結合長の温度増大）も起きません。Morse ポテンシャルはわずか 3 パラメータ（解離エネルギー D_e・平衡距離 r_e・幅係数 a）で非調和振動と結合解離を同時に記述できます。',
      ],
      formulas: [
        {
          label: 'Morse ポテンシャル（非調和伸縮・解離）と Buckingham (Exp-6) ポテンシャル',
          tex: 'V_{\\mathrm{Morse}}(r) = D_e \\left(1 - e^{-a(r - r_e)}\\right)^2 - D_e, \\qquad V_{\\mathrm{Buck}}(r) = A e^{-r/\\rho} - \\frac{C}{r^6}',
          legend: [
            { symbol: 'D_e, a', meaning: 'Morse の解離エネルギーと井戸の鋭さ（平衡近傍のバネ定数は k = 2 D_e a²）' },
            { symbol: 'A, \\rho, C', meaning: 'Buckingham の指数斥力振幅・減衰長・分散係数。r → 0 で −C/r⁶ → −∞ となる「Buckingham 破綻」に要注意！' },
          ],
        },
        {
          label: 'イオン結晶の Born–Mayer + 遮蔽クーロン（Yukawa）および WCA 純斥力',
          tex: 'V_{\\mathrm{ionic}}(r) = A e^{-r/\\rho} + \\frac{q_i q_j}{4\\pi\\varepsilon_0 r} e^{-\\kappa r}, \\qquad V_{\\mathrm{WCA}}(r) = \\begin{cases} V_{\\mathrm{LJ}}(r) + \\varepsilon & (r < 2^{1/6}\\sigma) \\\\ 0 & (r \\ge 2^{1/6}\\sigma) \\end{cases}',
          legend: [
            { symbol: '\\kappa^{-1}', meaning: 'デバイ遮蔽長（純クーロン系では κ = 0 として Ewald / PME 法で厳密計算する）' },
          ],
        },
      ],
      callout: {
        tone: 'rose',
        title: '高温 MD で頻発する「Buckingham 破綻（Buckingham Catastrophe）」の罠',
        text: 'Buckingham ポテンシャルは r → 0 の極限で指数項 A e^(−r/ρ) が有限値 A に留まる一方、分散引力 −C/r⁶ が −∞ へ発散するため、極めて短い距離に巨大な深い穴が存在します。高温シミュレーションや初期配置の重なりで粒子同士が斥力障壁を乗り越えてしまうと、2 原子が無限に引き付け合って計算が一瞬で NaN 爆発します。実務では短距離に ZBL 斥力壁や r⁻¹² 保護項を滑らかに接続します。',
      },
    },
  ],
  advanced: [
    {
      id: 'md-adv-trotter-nose',
      title: 'Liouville 演算子と Trotter 分解によるシンプレクティック積分の厳密導出',
      paragraphs: [
        'ハミルトン系の相空間分布・物理量 A(r, p) の時間発展は Liouville 演算子 iL = iL_r + iL_p（位置ドリフトと運動量キック）を用いて A(t) = exp(iLt) A(0) と書けます。L_r と L_p は非可換ですが、対称 Trotter（Strang）分解を適用することで、厳密にシンプレクティック（ヤコビアン det J = 1）かつ時間反転対称な Velocity Verlet 積分器が自然に導出されます。',
      ],
      formulas: [
        {
          label: 'Liouville 演算子の対称 Trotter 分解（Velocity Verlet の導出）',
          tex: 'e^{i(L_r + L_p)\\Delta t} = e^{iL_p \\frac{\\Delta t}{2}} \\, e^{iL_r \\Delta t} \\, e^{iL_p \\frac{\\Delta t}{2}} + \\mathcal{O}(\\Delta t^3)',
          legend: [
            { symbol: 'e^{iL_p \\Delta t/2}', meaning: '運動量（速度）を半ステップ更新する変換（キック）' },
            { symbol: 'e^{iL_r \\Delta t}', meaning: '位置を 1 ステップ更新する変換（ドリフト）。各変換が正準変換のため合成写像も厳密にシンプレクティック' },
          ],
        },
        {
          label: 'Nosé-Hoover 運動方程式と保存量（拡張ハミルトニアン）',
          tex: '\\dot{\\mathbf{r}}_i = \\frac{\\mathbf{p}_i}{m_i}, \\qquad \\dot{\\mathbf{p}}_i = \\mathbf{F}_i - \\zeta \\mathbf{p}_i, \\qquad \\dot{\\zeta} = \\frac{1}{Q}\\left(\\sum_{i=1}^{N}\\frac{\\mathbf{p}_i^2}{m_i} - g k_B T_0\\right)',
          legend: [
            { symbol: '\\zeta, Q', meaning: '熱浴の仮想摩擦係数 ζ と熱浴慣性質量 Q（Q ~ g k_B T₀ τ_T²）。g は系の自由度数' },
          ],
        },
      ],
    },
    {
      id: 'md-adv-greenkubo-freeenergy',
      title: 'Green-Kubo 輸送係数関係式と自由エネルギー計算・拡張サンプリング',
      paragraphs: [
        '平衡状態の熱揺らぎ（時間自己相関関数）の積分が非平衡の線形応答輸送係数を決めるのが揺動散逸定理（Green-Kubo 関係式）です。これにより平衡 MD だけで自己拡散係数 D・せん断粘度 η・熱伝導率 κ・イオン伝導度 σ を算出できます。なお、イオン液体や高濃度電解液では陽イオン・陰イオンの相互相関があるため、単純な Nernst-Einstein 式ではなく電荷電流自己相関の Green-Kubo 式（または Onsager 輸送係数 L_ij）が厳密です。',
      ],
      formulas: [
        {
          label: 'Green-Kubo 関係式（自己拡散係数 D・せん断粘度 η・熱伝導率 κ）',
          tex: 'D = \\frac{1}{3}\\int_0^\\infty \\langle \\mathbf{v}_i(0)\\cdot\\mathbf{v}_i(t)\\rangle\\,dt, \\qquad \\eta = \\frac{V}{k_B T}\\int_0^\\infty \\langle P_{\\alpha\\beta}(0) P_{\\alpha\\beta}(t)\\rangle\\,dt, \\qquad \\kappa = \\frac{V}{3 k_B T^2}\\int_0^\\infty \\langle \\mathbf{J}_q(0)\\cdot\\mathbf{J}_q(t)\\rangle\\,dt',
          legend: [
            { symbol: 'P_{\\alpha\\beta}', meaning: '圧力テンソルの非対角成分（α ≠ β）。圧力揺らぎは粒子数平均できないため粘度は拡散より長い統計が必要' },
            { symbol: '\\mathbf{J}_q', meaning: '微視的熱流束ベクトル。FEM の伝熱解析へ渡す熱伝導率 κ を MD から第一原理的に供給できる' },
          ],
        },
        {
          label: '熱力学積分（TI）と自由エネルギー摂動（Zwanzig FEP / Jarzynski 等式）',
          tex: '\\Delta F = \\int_0^1 \\left\\langle \\frac{\\partial U(\\lambda)}{\\partial \\lambda} \\right\\rangle_\\lambda d\\lambda, \\qquad \\Delta F = -k_B T \\ln \\left\\langle e^{-\\beta(U_B - U_A)} \\right\\rangle_A',
        },
      ],
      bullets: [
        { lead: 'レア・イベント（高い自由エネルギー障壁）突破法', text: '通常の MD では数 k_B T を超える障壁（化学反応・配座転移・結晶核生成・薬剤解離）を越えられません。反応座標（集団変数 CV）に沿って履歴依存ガウスバイアスを積み上げる「メタダイナミクス（Well-Tempered Metadynamics）」、複数窓に調和拘束をかける「アンブレラサンプリング＋WHAM」、温度の異なる複数レプリカを確率交換する「レプリカ交換 MD（REMD）」が実務の 3 本柱です。' },
        { lead: '粗視化 MD（CG-MD）とマルチスケール QM/MM', text: '複数重原子を 1 ビーズにまとめてマイクロ秒スケールを扱う粗視化 MD（Martini 力場等）や、活性中心のみ DFT・周囲溶媒を古典力場で扱う QM/MM 法により、目的に応じて空間・時間スケールを自在に接続します。' },
      ],
    },
    {
      id: 'md-adv-pr-cpmd',
      title: '可変セル相転移（Parrinello–Rahman, 1981）と第一原理 MD の革命（Car–Parrinello, 1985）',
      paragraphs: [
        'Andersen (1980) の定圧 MD が「立方体セルの体積 Ω だけ」を等方的に伸縮できたのに対し、Parrinello & Rahman (1981) は 3 本のセル基本ベクトルを並べた 3×3 行列 h = {a, b, c}（体積 Ω = det h、計量テンソル G = hᵀh、実座標 r_i = h s_i）そのものを仮想質量 W を持つ動的変数としてラグランジアンに組み込みました。これにより一般の異方性外部応力テンソル S 下での一般化エンタルピー集団 (S, H_S, N) が実現し、500 原子の Ni 単結晶モデルで [100] 一軸圧縮による fcc → hcp 多形相転移（⟨h₂₂*⟩/⟨h₁₁*⟩ = √3, ⟨h₃₃*⟩/⟨h₁₁*⟩ = √(8/3)）を、ゼロ温度静的分岐解析では予測できない有限温度ダイナミクスとして初めて再現しました。',
        'さらに Car & Parrinello (1985, CPMD) は、電子軌道 {ψ_i(r)} に仮想質量 μ を与えて原子核座標 {R_I} と同時にニュートン運動方程式で時間発展させる統一ラグランジアンを提唱しました。N 個の占有軌道を M 個の平面波基底（M ≫ N）で展開するとき、毎ステップの通常対角化が O(M³) を要するのに対し、Car–Parrinello 動力学（直交規格化拘束 Λ_ik 付き）は FFT 活用により O(N M ln M) + O(N² M) へ劇的に計算量を削減しました（Footnote 5）。Si 8 原子超格子（437 平面波, 8 Ry カットオフ）では動的焼きなましで約 200 ステップで基底状態へ到達し、有限温度 MD（μ = 300, Δt = 10 a.u.）では Born–Oppenheimer 曲面からの乖離を 7×10⁻⁶ a.u./atom 未満に保ちつつ光学フォノン振動数 20 THz を再現しました。',
      ],
      formulas: [
        {
          label: 'Parrinello–Rahman (1981) 異方性セル運動方程式（Eq. 2.25）とひずみテンソル（Eq. 2.19）',
          tex: 'W \\ddot{\\mathbf{h}} = (\\boldsymbol{\\pi} - p)\\boldsymbol{\\sigma} - \\mathbf{h}\\boldsymbol{\\Sigma}, \\qquad \\boldsymbol{\\Sigma} = \\mathbf{h}_0^{-1}(\\mathbf{S} - p)\\mathbf{h}_0^{\\top -1}\\Omega_0, \\qquad \\boldsymbol{\\epsilon} = \\frac{1}{2}\\left(\\mathbf{h}_0^{\\top -1}\\mathbf{G}\\mathbf{h}_0^{-1} - \\mathbf{1}\\right)',
          legend: [
            { symbol: '\\boldsymbol{\\pi}, \\boldsymbol{\\sigma}', meaning: '瞬時内部応力テンソル π と面積ベクトル行列 σ = Ω (hᵀ)⁻¹。等方圧 p のみなら Σ = 0 に帰着' },
            { symbol: 'H_S = E + p\\Omega + V_{\\mathrm{el}}', meaning: '一般化エンタルピー（弾性エネルギー項を含む保存量、Eq. 2.26）' },
          ],
        },
        {
          label: 'Car–Parrinello (1985) 統一拡張ラグランジアン（Eq. 3）と直交規格化拘束（Eq. 4）',
          tex: '\\mathcal{L} = \\sum_i \\frac{1}{2}\\mu \\int |\\dot{\\psi}_i(\\mathbf{r})|^2 d^3r + \\sum_I \\frac{1}{2}M_I \\dot{\\mathbf{R}}_I^2 - E[\\{\\psi_i\\}, \\{\\mathbf{R}_I\\}], \\qquad \\int \\psi_i^*(\\mathbf{r})\\psi_j(\\mathbf{r})\\,d^3r = \\delta_{ij}',
          legend: [
            { symbol: '\\mu', meaning: '電子軌道の仮想質量。イオン振動数より電子の仮想振動数が高く保たれるよう小さく選ぶことで断熱的に BO 曲面へ追随する' },
            { symbol: '\\mathcal{O}(NM\\ln M) + \\mathcal{O}(N^2M)', meaning: '直接対角化 O(M³) を回避する Car–Parrinello 法の計算量（Footnote 5）' },
          ],
        },
      ],
    },
    {
      id: 'md-adv-manybody-eam-sw',
      title: 'なぜ 2 体ポテンシャルだけでは金属と半導体が解けないのか？— EAM・Stillinger–Weber・Tersoff 多体ポテンシャル',
      paragraphs: [
        'LJ・Morse・Buckingham のような「2 原子間距離 r_ij だけで決まる 2 体中心力ポテンシャル」には 2 つの致命的な物理限界があります。第一に、立方晶金属では 2 体中心力のみだと弾性定数が必ずコーシー関係（C₁₂ = C₄₄）を満たしてしまいますが、実際の金属（例：Cu で C₁₂ ≈ 121 GPa に対し C₄₄ ≈ 75 GPa、Au では C₁₂/C₄₄ ≈ 3.8）は大きく破れ、さらに空孔形成エネルギーと凝集エネルギーの比も合いません。これを解決したのが、周囲原子が作る局所電子密度 ρ̄_i に非線形な埋め込み関数 F_i(ρ̄_i) を課す EAM（Embedded Atom Method：埋め込み原子法）です。',
        '第二に、シリコン（Si）やダイヤモンド（C）のような方向性共有結合結晶では、2 体中心力だと必ず最密充填（配位数 12 の fcc/hcp）が最安定になってしまい、実際の 4 配位ダイヤモンド構造（sp³ 正四面体、結合角 109.47°）が崩壊します。Stillinger–Weber ポテンシャルは 3 体角度項 h(r_ij, r_ik, θ_jik) で理想結合角からのズレを罰し、さらに Tersoff / Brenner（AIREBO）・ReaxFF ポテンシャルは周囲の配位数に応じて結合次数 b_ij を連続変化させることで「結合の生成・開裂と混成軌道（sp / sp² / sp³）の変化」まで古典 MD で再現します（これらは現代の機械学習ポテンシャル MLIP の直接の先祖にあたります）。',
      ],
      formulas: [
        {
          label: 'EAM 金属多体ポテンシャルと Stillinger–Weber 3 体共有結合ポテンシャル',
          tex: 'U_{\\mathrm{EAM}} = \\sum_i F_i\\!\\left(\\sum_{j\\neq i} \\rho_j(r_{ij})\\right) + \\frac{1}{2}\\sum_{i\\neq j} \\phi_{ij}(r_{ij})',
        },
        {
          tex: 'U_{\\mathrm{SW}} = \\sum_{i<j} f_2(r_{ij}) + \\sum_{i<j<k} \\lambda\\, \\exp\\!\\left(\\frac{\\gamma}{r_{ij}-a} + \\frac{\\gamma}{r_{ik}-a}\\right) \\left(\\cos\\theta_{jik} - \\cos\\theta_0\\right)^2',
          legend: [
            { symbol: 'F_i(\\bar{\\rho}_i)', meaning: '局所電子密度に対する非線形埋め込みエネルギー（下に凸の形状により配位数が増えるほど 1 結合あたりの強度が弱まり、表面収縮と C₁₂ ≠ C₄₄ を正しく再現）' },
            { symbol: '\\cos\\theta_0', meaning: 'Si の 3D ダイヤモンド構造では cos(109.47°) = −1/3（2D 体験ラボでは 120° 蜂の巣網や 90° 正方網を選択可能）' },
          ],
        },
      ],
    },
  ],
};
