import { GlossaryTerm } from '../../types';

export const GLOSSARY_MD_DFT: GlossaryTerm[] = [
  {
    id: 'md',
    term: '分子動力学法（MD）',
    en: 'Molecular Dynamics',
    category: 'MD / 力場',
    shortDef: '原子に働く力からニュートンの運動方程式を数値積分し、分子の時間発展を仮想顕微鏡のように追跡する手法。',
    detailDef:
      '分子動力学法（MD）は、系を構成するすべての原子に作用するポテンシャルエネルギー U(r^N) の負の勾配から力 F_i = -∇_i U を求め、ニュートンの運動方程式を微小時間刻み Δt で繰り返し数値積分する計算手法です。モンテカルロ法と異なり「物理的な実時間」に沿ったトラジェクトリ（軌道）を生成できるため、平衡構造だけでなく自己拡散係数・粘度・熱伝導率・イオン伝導度・構造緩和時間といった動的輸送物性や、タンパク質の折りたたみ・界面濡れ・結晶核生成といった非平衡プロセスを直接解析できます。統計力学のエルゴード仮説に基づき、十分に長い時間平均を取ることで実験室で観測されるマクロ熱力学量（温度・圧力・比熱・密度など）を再現します。',
    mechanism:
      '標準的な MD ワークフローは①初期配置の構築（Packmol 等）→②エネルギー最小化（急峻な原子重なりの除去）→③温度制御（NVT 平衡化）→④圧力・密度制御（NPT 平衡化）→⑤本番計算（プロダクションラン）とトラジェクトリ解析の 5 段階で進みます。各ステップでは隣接粒子リスト（Verlet リスト／セルリスト）で非結合相互作用を O(N) に高速化し、Velocity Verlet 法などで座標と速度を更新します。',
    practicalTips:
      '時間刻み Δt は系内で最も速い原子振動（通常は O-H / C-H 結合伸縮の周期 ~10 fs）の 1/10 程度に抑える必要があり、無拘束では 0.5–1 fs、水素結合長を LINCS/SHAKE で拘束すると 2 fs が標準です。Δt を大きくしすぎると斥力壁へのめり込みでエネルギーが爆発します。また、開始直後の非平衡データを含めると統計平均が歪むため、温度・圧力・ポテンシャルエネルギーが定常になるまで平衡化区間を必ず捨ててから解析します。',
    examples:
      '電解液中の Li⁺ イオン拡散・配位構造解析、タンパク質の創薬ドッキング後の安定性検証、高分子溶融体の粘度・ガラス転移温度 T_g 予測、金属・セラミックスの熱伝導解析。代表ソフト：GROMACS、LAMMPS、OpenMM、AMBER、NAMD。',
    formula: 'm_i \\ddot{\\mathbf{r}}_i = \\mathbf{F}_i = -\\nabla_{\\mathbf{r}_i} U(\\mathbf{r}_1, \\dots, \\mathbf{r}_N)',
    formulaNote: 'm_i は原子 i の質量、r_i は位置ベクトル、U は全原子配置に依存するポテンシャルエネルギー関数（古典力場・DFT・MLIP）。',
    relatedIds: ['lj', 'verlet', 'pbc', 'forcefield', 'ensemble', 'rdf', 'msd', 'mlip'],
  },
  {
    id: 'lj',
    term: 'Lennard-Jones ポテンシャル',
    en: 'Lennard-Jones (12-6) Potential',
    category: 'MD / 力場',
    shortDef: '近距離の急峻なパウリ排他斥力（r⁻¹²）と中距離のファンデルワールス分散引力（r⁻⁶）を組み合わせた標準的な非結合ポテンシャル。',
    detailDef:
      'Lennard-Jones（12-6）ポテンシャルは、電荷を持たない中性原子・分子間の非結合相互作用をわずか 2 つの物理パラメータ ε（エネルギー井戸の深さ＝引力の強さ）と σ（ポテンシャルが 0 になる距離＝有効衝突直径）で簡潔に表現する歴史的・標準的モデルです。r⁻⁶ 項は瞬間双極子-誘起双極子によるロンドン分散力の量子力学的な厳密漸近形に由来する一方、r⁻¹² 項は電子雲の重なりによる指数関数的なパウリ排斥力を計算高速化（(σ/r)⁶ の 2 乗だけで済む）のために近似したものです。',
    mechanism:
      'dV/dr = 0 を解くと、ポテンシャルが最小値 -ε を取る平衡距離は r_min = 2^(1/6)σ ≈ 1.122σ となります。r < σ では極めて急激に反発力が増大して原子同士の重なりを防ぎ、r > 2.5σ では引力が急速に減衰するため、実用 MD ではカットオフ半径 r_c（通常 2.5σ〜3.5σ あるいは 10–12 Å）で打ち切ります。異種原子 A-B 間のパラメータは多くの場合 Lorentz-Berthelot 混合則 σ_AB = (σ_A+σ_B)/2, ε_AB = √(ε_A ε_B) で自動生成されます。',
    practicalTips:
      '単純なカットオフ打ち切りは r = r_c でエネルギー・力に不連続な段差を生み、NVE-MD でエネルギー漂流の原因になります。実務ではポテンシャルシフト（r_c で V=0 に平行移動）やスイッチング関数、さらにカットオフ以遠の分散引力欠落を補う解析的長距離分散補正（Dispersion Correction / Tail Correction）を有効にすることで、液体密度や表面張力の系統誤差を防げます。',
    examples:
      'アルゴンなど希ガスの相図・臨界点研究（Rahman 1964）、OPLS / AMBER / CHARMM / GROMOS などほぼ全ての古典力場の非結合 vdW 項、粗視化 MD（Martini 力場）のビーズ間相互作用。',
    formula: 'V_{\\mathrm{LJ}}(r) = 4\\varepsilon\\left[\\left(\\frac{\\sigma}{r}\\right)^{12} - \\left(\\frac{\\sigma}{r}\\right)^6\\right], \\qquad r_{\\min} = 2^{1/6}\\sigma \\approx 1.122\\sigma',
    formulaNote: 'ε は引力井戸の深さ（結合強度）、σ は V(σ)=0 となる原子の有効直径、r_min はエネルギー最小点。',
    relatedIds: ['md', 'forcefield', 'rdf', 'pbc', 'verlet'],
  },
  {
    id: 'pbc',
    term: '周期境界条件（PBC）',
    en: 'Periodic Boundary Conditions',
    category: 'MD / 力場',
    shortDef: '計算セルの周囲に同一のコピーを 3 次元的に無限に並べ、有限粒子数で「壁や表面のないバルク物質」を再現する境界手法。',
    detailDef:
      '通常 MD で扱える数千〜数十万原子を単純に真空中や硬い壁の箱に閉じ込めると、表面・壁面に接する原子の割合が極めて大きくなり、バルク液体や結晶本来の物性から大きく外れてしまいます。周期境界条件（PBC）では、基本セルの周囲に無限のイメージセルが隙間なくタイル状に並んでいるとみなすことで表面効果を完全に消去し、さらにセルから飛び出した粒子が反対側の面から同じ速度で再入場することで粒子数と運動量を厳密に保存します。',
    mechanism:
      '粒子 i と j の相互作用距離を計算する際、基本セル内の座標差だけでなく隣接イメージセル内の像も含めて最も近い距離を採用する「最小像規約（Minimum Image Convention: MIC）」を用います。MIC が破綻せず 1 粒子が自分自身の像や同じ相手の複数像と二重に相互作用しないためには、ポテンシャルのカットオフ半径 r_c が基本セル最小辺長 L_min の半分未満（r_c < L_min / 2）であることが絶対条件です。',
    practicalTips:
      'PBC をかけてもセルサイズ L が小さすぎると「有限サイズ効果」が残ります。例えば拡散係数 D は流体力学的自己イメージ相互作用により D(L) = D(∞) - k_B T ξ / (6πηL) だけ系統的に過小評価される（Yeh-Hummer 補正）ため、精密な輸送係数評価ではセルサイズ依存性の確認や補正が重要です。また MSD を計算する際は必ず PBC の折り返しを解除した連続座標（unwrapped coordinates）を使います。',
    examples:
      'バルク水・有機溶媒の密度・拡散計算、結晶固体のフォノン・弾性定数、平面波 DFT（VASP / Quantum ESPRESSO）のブロッホの定理に基づく周期スラブ計算、2D スラブ界面計算（Z 方向のみ真空層を挿入）。',
    formula: '\\Delta x_{\\mathrm{MIC}} = \\Delta x - L_x \\,\\mathrm{round}\\!\\left(\\frac{\\Delta x}{L_x}\\right), \\qquad r_c < \\frac{1}{2}\\min(L_x, L_y, L_z)',
    formulaNote: 'L_x, L_y, L_z は直方体セルの各辺長。最小像規約により座標差を [-L/2, +L/2] へ畳み込む。',
    relatedIds: ['md', 'lj', 'msd', 'dft', 'ensemble'],
  },
  {
    id: 'verlet',
    term: 'Velocity Verlet 法',
    en: 'Velocity Verlet Integrator',
    category: 'MD / 力場',
    shortDef: '時間可逆性とシンプレクティック性（相空間体積保存）を満たす、MD で最も標準的な 2 次精度の時間積分アルゴリズム。',
    detailDef:
      '常微分方程式の数値解法としては 4 次ルンゲ＝クッタ法（RK4）の方が 1 ステップあたりの局所誤差は小さいにもかかわらず、MD シミュレーションではほぼ例外なく Velocity Verlet 法（または等価な Leap-Frog 法）が採用されます。その最大の理由は、Velocity Verlet 法がハミルトン力学の本質的対称性である「時間反転対称性」と「シンプレクティック性（リウヴィルの定理による相空間体積保存）」を厳密に満たすためです。これにより厳密なハミルトニアンに近い「シャドウハミルトニアン」が保存され、数百万〜数億ステップの長時間積分を行っても全エネルギーが単調に増減（ドリフト）せず有界な小振動に留まります。',
    mechanism:
      '1 ステップあたり最も高コストな力計算 F(t+Δt) を 1 回だけ行えばよいため計算効率も抜群です。手順は①半ステップ速度更新 v(t+Δt/2) = v(t) + ½a(t)Δt →②位置更新 r(t+Δt) = r(t) + v(t+Δt/2)Δt →③新位置での力・加速度計算 a(t+Δt) = F(r(t+Δt))/m →④残り半ステップ速度更新 v(t+Δt) = v(t+Δt/2) + ½a(t+Δt)Δt の順で実行されます。',
    practicalTips:
      '新しい力場や MLIP を検証する最初のテストとして「熱浴を切った NVE アンサンブルで Velocity Verlet を回し、全エネルギー保存性を確認する」のが鉄則です。もしエネルギーが右肩上がりにドリフトするなら、①Δt が大きすぎる、②カットオフに不連続がある、③MLIP の力がエネルギーの厳密微分になっていない（非保存力）、④DFT 力の収束精度が甘い、のいずれかを疑います。',
    examples:
      'LAMMPS のデフォルト積分器（run_style verlet）、GROMACS の md-vv / md（Leap-Frog）、ASE の VelocityVerlet、AIMD および MLIP-MD の標準時間積分。',
    formula: '\\mathbf{r}(t+\\Delta t) = \\mathbf{r}(t) + \\mathbf{v}(t)\\Delta t + \\frac{1}{2}\\mathbf{a}(t)\\Delta t^2, \\qquad \\mathbf{v}(t+\\Delta t) = \\mathbf{v}(t) + \\frac{1}{2}[\\mathbf{a}(t) + \\mathbf{a}(t+\\Delta t)]\\Delta t',
    formulaNote: '位置と速度を同時刻 t+Δt で取得できるため、運動エネルギーとポテンシャルエネルギーを同ステップで厳密に足し合わせられる。',
    relatedIds: ['md', 'ensemble', 'lj', 'mlip'],
  },
  {
    id: 'rdf',
    term: '動径分布関数 g(r)',
    en: 'Radial Distribution Function',
    category: 'MD / 力場',
    shortDef: 'ある粒子から距離 r の球殻内に別の粒子が見つかる相対確率密度。物質の相状態と配位構造を映す構造指紋。',
    detailDef:
      '動径分布関数 g(r)（対相関関数とも呼ぶ）は、ある中心原子から距離 r 離れた薄い球殻（体積 4πr²dr）内の局所粒子密度を、バルク全体の平均粒子密度 ρ で割った無次元関数です。X 線回折や中性子回折実験で得られる静的構造因子 S(q) とフーリエ変換で直接結びついているため、MD シミュレーションが現実の液体・固体構造を正しく再現しているかを実験と定量比較するための最重要指標です。',
    mechanism:
      'r < σ の近距離では斥力により粒子が重なれないため g(r) = 0 となります。液体では最隣接（第1配位圏、LJ 流体では r ≈ 1.12σ）に鋭い第1ピーク、その外側に第2・第3ピークが現れ、長距離（r → ∞）では相関が失われて g(r) → 1 へ収束します。気体では第1ピークが低く即座に 1 へ近づき、固体結晶では格子周期に対応した鋭いピークが長距離まで減衰せず続きます。また、第1ピークの極小値 r_min まで 4πr²ρ g(r) を積分すると「平均配位数（第1溶媒和圏の分子数）」が直接求まります。',
    practicalTips:
      'PBC 下では g(r) を計算できる最大距離はセル最小辺長の半分 L_min / 2 までです（それ以上は球殻が隣接イメージと重複して歪みます）。また、r のビン幅 Δr が細かすぎるとヒストグラムに統計ノイズが乗り、粗すぎるとピークが潰れるため、通常 Δr = 0.02–0.05 Å 程度を目安にし、数百〜数千フレームにわたって時間平均します。',
    examples:
      '電解液中の Li⁺-O(溶媒) 間の第1溶媒和数解析、液体の水の O-O / O-H 水素結合ネットワーク検証、アモルファスガラスの短距離・中距離秩序評価、MLIP-MD の静的・動的妥当性ベンチマーク。',
    formula: 'g(r) = \\frac{1}{4\\pi r^2 \\rho N} \\left\\langle \\sum_{i=1}^{N} \\sum_{j \\neq i}^{N} \\delta(r - r_{ij}) \\right\\rangle, \\qquad n_{\\mathrm{coord}} = \\int_0^{r_{\\min}} 4\\pi r^2 \\rho g(r)\\,dr',
    formulaNote: 'ρ = N/V は数密度、r_min は第1ピーク直後の極小位置、n_coord は第1配位圏の平均配位数。',
    relatedIds: ['md', 'lj', 'pbc', 'msd', 'mlip'],
  },
  {
    id: 'msd',
    term: '平均二乗変位（MSD）と自己拡散係数 D',
    en: 'Mean Squared Displacement & Diffusion Coefficient',
    category: 'MD / 力場',
    shortDef: '粒子が時間 t の間に初期位置からどれだけ移動したかの 2 乗平均。長時間極限の傾きから自己拡散係数 D が求まる。',
    detailDef:
      '平均二乗変位（MSD）は、粒子が時刻 t₀ から時間 t だけ経過した後にどれだけ空間的に広がったかを <|r(t₀+t) - r(t₀)|²> として平均した動的統計量です。ブラウン運動の拡散領域では MSD(t) が時間 t に比例して直線的に増加し、Einstein の関係式によりその傾きから自己拡散係数 D が求まります。固体結晶のように粒子が格子点周囲で振動するだけの状態では MSD は小さな一定値（デバイ-ワラー因子に対応）で頭打ちになり D ≈ 0 となります。',
    mechanism:
      '極短時間（ピコ秒未満）では粒子が衝突せず等速直線運動する「弾道領域（Ballistic regime）」のため MSD(t) ∝ t² となります。その後、周囲分子との衝突（ケージ効果）を経て十分な時間が経つと「拡散領域（Diffusive regime）」に入り MSD(t) ∝ t となります。両対数プロット log(MSD) vs log(t) の傾きが 1.0 になった領域を線形フィットすることで D = slope / (2d)（3次元 d=3 なら 1/6、2次元 d=2 なら 1/4）を算出します。',
    practicalTips:
      '①必ず周期境界条件の折り返しを解除した連続座標（unwrapped trajectory）から計算してください（折り返し座標のまま計算すると箱サイズで頭打ちになり D=0 の誤結果になります）。②系の重心ドリフト（フライング・アイスキューブ効果）を差し引いてから評価します。③統計精度を上げるため、開始時刻 t₀ をずらした複数時間窓で平均し、全計算時間の後半（統計サンプルが減る領域）はフィッティングから除外するのが定石です。',
    examples:
      '全固体電池の固体電解質（LLZO, Li₁₀GeP₂S₁₂ 等）における Li⁺ イオン伝導度予測（Nernst-Einstein 式や Onsager 輸送係数との連携）、高分子膜中のガス透過性、電解液の輸送物性設計。',
    formula: '\\mathrm{MSD}(t) = \\left\\langle \\frac{1}{N}\\sum_{i=1}^{N} |\\mathbf{r}_i(t_0+t) - \\mathbf{r}_i(t_0)|^2 \\right\\rangle_{t_0}, \\qquad D = \\lim_{t \\to \\infty} \\frac{\\mathrm{MSD}(t)}{2d\\,t}',
    formulaNote: 'd は空間次元（3D なら 2d = 6、2D なら 2d = 4）。イオン伝導度 σ へ変換する際は相関因子（Haven 比）に注意。',
    relatedIds: ['md', 'pbc', 'rdf', 'ensemble', 'mlip'],
  },
  {
    id: 'forcefield',
    term: '古典力場（AMBER / CHARMM / OPLS）',
    en: 'Classical Force Field',
    category: 'MD / 力場',
    shortDef: '電子を陽に扱わず、結合伸縮・変角・二面角・静電・vdW の解析関数と経験パラメータでポテンシャルを表す高速モデル。',
    detailDef:
      '古典力場（経験力場）は、ボルン＝オッペンハイマー近似の下で電子の自由度をすべてパラメータに繰り込み、原子を「バネでつながった帯電した玉」として扱うことで数百万原子規模の超高速 MD を可能にします。分子内の化学結合を記述する「結合項（結合伸縮・結合角変角・二面角ねじれ・インプロパー平面保持）」と、離れた原子同士の「非結合項（Lennard-Jones 斥力/分散力＋固定部分電荷間のクーロン静電相互作用）」の総和として全ポテンシャルエネルギーを定義します。',
    mechanism:
      '結合伸縮と変角は平衡値周りの調和バネ ½k(r-r₀)² で近似し、二面角回転は周期的なフーリエ級数で表現します。非結合静電項は長距離（1/r）に及ぶため、周期系では単純カットオフを使わず Particle Mesh Ewald（PME）法や PPPM 法で逆空間和を O(N log N) で厳密処理します。部分電荷は通常、DFT（HF/6-31G* 等）の静電ポテンシャルにフィッティングした RESP 電荷や AM1-BCC 電荷が用いられます。',
    practicalTips:
      '最大の制約は「結合トポロジーが固定されているため、原則として結合の切断・生成（化学反応）が表現できない」こと、および「固定部分電荷では環境変化に伴う電子分極を再現できない」ことです（分極力場 AMOEBA/Drude や反応力場 ReaxFF、さらには MLIP で克服します）。また、異なる力場（例：AMBER のタンパク質と OPLS の溶媒）を安易に混ぜると非結合スケーリング規則（1-4 係数等）が矛盾して精度が崩壊するため、必ず同一ファミリーで統一します。',
    examples:
      '生体分子：AMBER (ff19SB + GAFF2)、CHARMM36m + CGenFF。有機液体・高分子：OPLS-AA / OPLS4、COMPASS、TraPPE。無機・金属：EAM / MEAM、ReaxFF、Buckingham ポテンシャル。',
    formula: 'U = \\sum_{\\text{bond}} k_b(r-r_0)^2 + \\sum_{\\text{angle}} k_\\theta(\\theta-\\theta_0)^2 + \\sum_{\\text{dih}} V_n[1+\\cos(n\\phi-\\gamma)] + \\sum_{i<j}\\left[4\\varepsilon_{ij}\\left(\\frac{\\sigma_{ij}^{12}}{r_{ij}^{12}}-\\frac{\\sigma_{ij}^6}{r_{ij}^6}\\right) + \\frac{q_i q_j}{4\\pi\\varepsilon_0 r_{ij}}\\right]',
    formulaNote: '前半 3 項が分子内結合トポロジー項、後半 2 項が分子間・遠距離の非結合相互作用項（vdW + クーロン）。',
    relatedIds: ['md', 'lj', 'mlip', 'dft'],
  },
  {
    id: 'dft',
    term: '密度汎関数理論（DFT）',
    en: 'Density Functional Theory',
    category: 'DFT / 量子化学',
    shortDef: '3N 次元の多電子波動関数の代わりに 3 次元空間の電子密度 ρ(r) を基本変数として基底状態を解く現代量子計算の標準手法。',
    detailDef:
      '多電子系のシュレーディンガー方程式は電子数 N に対して 3N 次元の波動関数を要求するため、数十電子を超えると計算量が指数関数的に爆発します（指数関数の壁）。1964 年の Hohenberg-Kohn 定理は「非縮退基底状態の全エネルギーとあらゆる物理量は、わずか 3 次元空間の電子密度 ρ(r) だけの汎関数として一意に決まる」ことを証明し、翌 1965 年の Kohn-Sham 方程式が実用的な計算枠組みを与えました。計算量 O(N³) と高い汎用精度のバランスにより、化学・材料・物理の全分野で最も広く使われる第一原理手法となっています。',
    mechanism:
      'Kohn-Sham 法では、実際に相互作用し合う多電子系と同じ電子密度 ρ(r) を持つ「仮想的な非相互作用電子系」を導入し、1 電子軌道 φ_i(r) に対する固有値方程式を解きます。電子密度が有効ポテンシャル（外場＋Hartree 斥力＋交換相関ポテンシャル v_xc）を決め、そのポテンシャルが次の電子密度を決めるため、入力と出力が一致するまで SCF（自己無撞着場）反復計算を行います。',
    practicalTips:
      'DFT は理論上厳密ですが、実務では未知の「交換相関汎関数 E_xc[ρ]」の近似選択が精度を左右します。標準 GGA（PBE）は結晶構造や反応傾向に強い一方、半導体バンドギャップを 30–50% 過小評価し、ファンデルワールス分散力を記述できません（DFT-D3/D4 補正やハイブリッド汎関数 HSE06/B3LYP、強相関遷移金属には DFT+U を併用）。また、平面波計算ではカットオフエネルギー E_cut と k 点密度の収束確認が必須です。',
    examples:
      '触媒反応の活性化障壁計算、電池正極材の電圧・電子状態（バンド構造・DOS）予測、COSMO-RS 用の表面遮蔽電荷（.cosmo）生成、MLIP 用の高精度エネルギー・力・応力教師データ作成。代表ソフト：Quantum ESPRESSO、VASP、ORCA、Gaussian、CP2K、GPAW。',
    formula: 'E[\\rho] = T_s[\\rho] + \\int v_{\\mathrm{ext}}(\\mathbf{r})\\rho(\\mathbf{r})\\,d\\mathbf{r} + \\frac{1}{2}\\iint \\frac{\\rho(\\mathbf{r})\\rho(\\mathbf{r}\')}{|\\mathbf{r}-\\mathbf{r}\'|}\\,d\\mathbf{r}d\\mathbf{r}\' + E_{xc}[\\rho]',
    formulaNote: 'T_s は非相互作用運動エネルギー、第2項は原子核からの引力、第3項は古典 Hartree 斥力、E_xc が量子多体交換相関項。',
    relatedIds: ['xc', 'scf', 'cosmo', 'mlip', 'pbc'],
  },
  {
    id: 'xc',
    term: '交換相関汎関数（ヤコブの梯子）',
    en: 'Exchange-Correlation Functional',
    category: 'DFT / 量子化学',
    shortDef: 'DFT において電子のパウリ交換と多体相関のすべての量子効果を集約した項。厳密形が未知のため階層的に近似される。',
    detailDef:
      'Kohn-Sham DFT の唯一の近似箇所が交換相関汎関数 E_xc[ρ] です。John Perdew は、使用する電子密度情報の豊富さに従って精度と計算コストが段階的に向上する汎関数の階層を旧約聖書になぞらえ「ヤコブの梯子（Jacob\'s Ladder）」と名付けました。第1段 LDA（局所密度 ρ のみ）→第2段 GGA（密度勾配 ∇ρ を追加）→第3段 meta-GGA（運動エネルギー密度 τ を追加）→第4段 ハイブリッド汎関数（Hartree-Fock 厳密交換を混合）→第5段 ダブルハイブリッド / RPA（非占有軌道まで使用）と上るにつれ、化学精度（1 kcal/mol ≈ 43 meV）へ近づきます。',
    mechanism:
      'LDA や GGA は電子が自分自身の Hartree 斥力と相互作用してしまう「自己相互作用誤差（SIE）」を残すため、電子が過度に非局在化し、反応障壁の過小評価やバンドギャップ過小評価を引き起こします。ハイブリッド汎関数（B3LYP は 20%、PBE0 は 25%、HSE06 は短距離 25% の HF 交換を混合）はこの誤差を大幅に打ち消します。さらに長距離の分散力は半局所汎関数では原理的に落ちるため、Grimme の DFT-D3/D4 や非局所 vdW-DF 汎関数を組み合わせます。',
    practicalTips:
      '目的に応じた使い分けが鉄則です：①周期系固体・大規模 MLIP データ生成・構造最適化には PBE+D3 や r²SCAN（meta-GGA、金属・絶縁体・分散力のバランスが優秀）、②分子の反応障壁・分光には ωB97X-D / B3LYP-D3BJ / M06-2X、③半導体の精密バンドギャップには HSE06、④COSMO-RS にはパラメータ化された所定汎関数（例：BP86/TZVP）を厳守します。異なる汎関数のエネルギー同士を直接引き算してはいけません。',
    examples:
      'LDA（VWN/PZ）、GGA（PBE, BP86, BLYP）、meta-GGA（SCAN, r²SCAN, TPSS）、Hybrid（B3LYP, PBE0, HSE06, ωB97X-D3）、Double-Hybrid（B2PLYP）。',
    formula: 'E_{xc}^{\\mathrm{hybrid}} = \\alpha E_x^{\\mathrm{HF}} + (1-\\alpha)E_x^{\\mathrm{GGA}} + E_c^{\\mathrm{GGA}}',
    formulaNote: 'ハイブリッド汎関数の基本形。厳密交換混合率 α（典型値 0.20–0.25）により自己相互作用誤差を低減する。',
    relatedIds: ['dft', 'scf', 'cosmo', 'mlip'],
  },
  {
    id: 'scf',
    term: '自己無撞着場（SCF）サイクル',
    en: 'Self-Consistent Field Cycle',
    category: 'DFT / 量子化学',
    shortDef: '求めるべき未知量（電子密度や σ-potential）が方程式の係数自身に含まれる非線形問題を、入出力が一致するまで反復求解する手順。',
    detailDef:
      '量子化学の Hartree-Fock 法や DFT（Kohn-Sham 方程式）では、各電子が感じる有効ポテンシャル v_eff[ρ] が全電子の密度 ρ(r) から決まる一方、その ρ(r) こそが方程式を解いた出力波動関数から構成されます。この「鶏と卵」の非線形連立固有値問題を解くための標準手法が自己無撞着場（SCF）サイクルです。なお、COSMO-RS / COSMO-SAC でセグメント化学ポテンシャル μ_S(σ) を反復求解する際にも同じ自己無撞着アルゴリズムが使われます。',
    mechanism:
      '①初期電子密度 ρ_in^(0) を原子密度の重ね合わせ等で推定→②v_eff[ρ_in] を構築→③Kohn-Sham 方程式を対角化して新密度 ρ_out を得る→④残差 ||ρ_out - ρ_in|| やエネルギー変化 |ΔE| が収束閾値（例 10⁻⁶〜10⁻⁸ eV）未満なら終了、未収束なら過去数ステップの履歴を最適混合（DIIS / Pulay / Broyden 混合）して次の ρ_in を作り②へ戻ります。',
    practicalTips:
      '単純線形混合 ρ_next = (1-α)ρ_in + α ρ_out で混合率 α を大きくしすぎると、特に金属や細長いスラブ系で電子密度が左右に激しく振動して収束しない「電荷振動（Charge sloshing）」が起きます。対策として①α を 0.1–0.3 に下げる、②Kerker 予条件付け（長波長密度揺らぎの減衰）を使う、③金属・小ギャップ系では Fermi-Dirac / Methfessel-Paxton スメアリングで占有数を滑らかにする、④MLIP 学習データ作成時は力ノイズを防ぐため SCF 閾値を通常より 2 桁厳しく設定するのが定石です。',
    examples:
      'DFT の電子状態最適化、COSMO-RS/SAC の σ-potential 自己無撞着反復、4G-HDNNP における自己無撞着電荷計算。体験ラボの「1D Kohn-Sham SCF ラボ」で α 過大時の電荷振動を直接確認できます。',
    formula: '\\rho_{\\mathrm{in}}^{(k+1)} = (1-\\alpha)\\rho_{\\mathrm{in}}^{(k)} + \\alpha\\,\\rho_{\\mathrm{out}}^{(k)}, \\qquad \\|\\rho_{\\mathrm{out}}^{(k)} - \\rho_{\\mathrm{in}}^{(k)}\\| < \\epsilon_{\\mathrm{SCF}}',
    formulaNote: 'α ∈ (0, 1] は密度混合率。実務の DFT コードでは過去 m 回の残差最小化を行う Pulay DIIS 混合が標準的に用いられる。',
    relatedIds: ['dft', 'xc', 'sigma-potential', 'mlip'],
  },
  {
    id: 'cgmd',
    term: '粗視化 MD（CG-MD / Martini 力場）',
    en: 'Coarse-Grained Molecular Dynamics',
    category: 'MD / 力場',
    shortDef: '複数の原子を 1 つの「ビーズ」にまとめて自由度を削減し、全原子 MD の数百〜数千倍の時間・空間スケール（μs・数十 nm）を実現するメソスケール手法。',
    detailDef:
      '全原子 MD では水素原子の高速振動のため時間刻み Δt ≈ 1–2 fs に制限され、ミセル形成・脂質膜融合・ブロック共重合体相分離などのメソスケール現象を追うのが困難です。粗視化 MD（代表例：Martini 3 力場）では重原子 2〜4 個（水なら 4 分子）を 1 ビーズに統合することで粒子数を約 1/10 に減らし、ポテンシャルを滑らかにして Δt = 20–40 fs の長時間計算を可能にします。',
    mechanism:
      'トップダウン型（Martini 3 のように水/オクタノール分配係数 ΔG_ow や密度に合わせる）と、ボトムアップ型（全原子 MD から IBI や Force Matching で有効ポテンシャルを導出）の 2 系統があります。',
    practicalTips:
      '粗視化により自由エネルギー面が滑らかになるため拡散速度などが実物より 3〜4 倍速く進みます（時間スケーリング補正が必要）。原子レベルの詳細が必要になったら Backmapping で全原子構造へ復元します。',
    examples: 'Martini 3 による脂質二分子膜・膜タンパク質複合体、界面活性剤ミセル、高分子ブレンドの自己集合。',
    relatedIds: ['md', 'dpd', 'forcefield'],
  },
  {
    id: 'dpd',
    term: '散逸粒子動力学（DPD）',
    en: 'Dissipative Particle Dynamics',
    category: 'MD / 力場',
    shortDef: '柔らかい斥力・散逸力・ランダム力のペア間相互作用を用い、局所運動量保存（流体力学）とメソスケール相分離を高速計算する粒子法。',
    detailDef:
      'DPD は複数のモノマーや流体塊を 1 つの柔らかいビーズとして扱い、保存力 F^C・散逸力 F^D・ランダム力 F^R の 3 力をすべて粒子ペア間の作用・反作用として与えます。通常の Langevin 熱浴と異なり局所運動量を保存するため、せん断流れやエマルション滴の合体といった流体力学的挙動を自然に再現できます。',
    formula: '\\mathbf{F}_{ij} = a_{ij}\\left(1-\\frac{r_{ij}}{r_c}\\right)\\hat{\\mathbf{r}}_{ij} - \\gamma w^D(r_{ij})(\\hat{\\mathbf{r}}_{ij}\\cdot\\mathbf{v}_{ij})\\hat{\\mathbf{r}}_{ij} + \\sigma w^R(r_{ij})\\theta_{ij}\\Delta t^{-1/2}\\hat{\\mathbf{r}}_{ij}',
    formulaNote: '揺動散逸定理 σ² = 2γ k_B T と w^D = (w^R)² を満たすことで NVT 平衡分布が保証される。',
    relatedIds: ['cgmd', 'md', 'cfd'],
  },
  {
    id: 'neb',
    term: 'NEB 法 / 遷移状態（1次鞍点）',
    en: 'Nudged Elastic Band / Transition State',
    category: 'DFT / 量子化学',
    shortDef: '反応物と生成物を結ぶ複数のイメージをばねで繋ぎ、最小エネルギー経路（MEP）と遷移状態（活性化障壁 E_a）を探索する標準手法。',
    detailDef:
      '化学反応や固体内拡散の速度定数 k(T) は反応物と生成物を隔てる最も低い峠＝遷移状態（1 次鞍点）の高さ E_a で決まります。NEB 法では反応物〜生成物間に複数のイメージを並べ、真の力の経路垂直成分とばね力の経路平行成分だけを重ね合わせる（Nudging）ことで最小エネルギー経路へ収束させます。最高エネルギー点を鞍点頂上へ登らせる CI-NEB が現代の標準です。',
    formula: '\\mathbf{F}_{i_{\\max}}^{\\mathrm{CI}} = -\\nabla V(\\mathbf{R}_{i_{\\max}}) + 2(\\nabla V \\cdot \\hat{\\boldsymbol{\\tau}})\\hat{\\boldsymbol{\\tau}}, \\qquad k(T) = \\frac{k_B T}{h} e^{-\\Delta G^\\ddagger / RT}',
    formulaNote: 'CI-NEB による鞍点登坂力と Eyring 遷移状態理論の反応速度式。真の TS はヘッセ行列の負固有値（虚振動）がちょうど 1 個。',
    relatedIds: ['dft', 'mlip', 'scf'],
  },
  {
    id: 'thermal-stress',
    term: '熱応力 / von Mises 相当応力',
    en: 'Thermal Stress / von Mises Stress',
    category: 'FEM / CFD / 電磁波',
    shortDef: '温度変化による熱膨張（ε_th = αΔT）が拘束や温度勾配・異材 CTE 差で妨げられた際に構造内部へ発生する応力と、降伏判定に用いるスカラー指標。',
    detailDef:
      '物体を加熱すると線膨張係数 α に比例した熱ひずみ ε_th = α(T - T₀) が生じます。周囲が自由に動ければ応力は生じませんが、両端固定・局所ホットスポットによる温度勾配・Si と Cu のような異材接合（CTE ミスマッチ）によって膨張が拘束されると、大きな熱応力が発生し反り・割れ・熱衝撃破壊を引き起こします。',
    formula: '\\varepsilon_{\\mathrm{th}} = \\alpha (T - T_0), \\qquad \\sigma_{\\mathrm{vM}} = \\sqrt{\\sigma_x^2 - \\sigma_x\\sigma_y + \\sigma_y^2 + 3\\tau_{xy}^2}',
    formulaNote: '平面応力状態での von Mises 相当応力。材料の降伏強度 σ_y を超える（安全率 S_F = σ_y / σ_vM < 1）と塑性変形・破損リスクとなる。',
    relatedIds: ['fem', 'fem-mesh', 'microwave-heating'],
  },
];
