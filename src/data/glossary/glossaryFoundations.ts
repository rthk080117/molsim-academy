import { GlossaryTerm } from '../../types';

export const GLOSSARY_FOUNDATIONS: GlossaryTerm[] = [
  // ==================== DFT / 量子化学 (6) ====================
  {
    id: 'born-oppenheimer',
    term: 'ボルン・オッペンハイマー近似（Born-Oppenheimer 近似）',
    en: 'Born–Oppenheimer Approximation',
    category: 'DFT / 量子化学',
    shortDef: '原子核が電子より数千倍重いため、原子核を固定した座標のもとで電子の基底状態を解き、ポテンシャルエネルギー曲面（PES）を定義する量子化学・MD の大前提。',
    detailDef:
      '陽子の質量は電子の約 1,836 倍（炭素原子核なら約 22,000 倍）も重いため、電子は原子核の動きに対して瞬時に追従して基底状態へ緩和します。ボルン・オッペンハイマー（BO）近似は全波動関数を「原子核の波動関数」と「核座標 R をパラメータとする電子波動関数」に分離し、現代の DFT・古典力場・MLIP・NEB が前提とするポテンシャルエネルギー曲面（PES）E(R) という概念を生み出しました。',
    mechanism:
      '固定核座標 R で電子ハミルトニアン H_e ψ = E_e(R) ψ を解いて得られる E_e(R) に核間斥力 V_nn(R) を足したものが PES となり、原子核はこの曲面上を運動します。',
    practicalTips:
      '基底状態の熱化学反応や通常の MD では極めて高精度ですが、光励起反応・円錐交差（Conical Intersection）・電子移動・超高速レーザー過程では電子状態間遷移が起きるため BO 近似が破綻し、非断熱動力学（Surface Hopping 等）が必要になります。',
    examples: 'すべての標準 DFT 構造最適化、BOMD、MLIP 教師データ作成、CI-NEB 反応経路探索の土台。',
    formula: '\\Psi(\\mathbf{r}, \\mathbf{R}) \\approx \\psi_{\\mathrm{elec}}(\\mathbf{r}; \\mathbf{R})\\,\\chi_{\\mathrm{nuc}}(\\mathbf{R}), \\qquad E_{\\mathrm{PES}}(\\mathbf{R}) = E_e(\\mathbf{R}) + V_{nn}(\\mathbf{R})',
    formulaNote: '電子運動と核運動を分離し、核座標 R の関数としてのポテンシャルエネルギー曲面を定義する。',
    relatedIds: ['dft', 'aimd-cpmd', 'hellmann-feynman', 'mlip'],
  },
  {
    id: 'pauli-exclusion',
    term: 'パウリの排他原理と交換相互作用（Pauli Exclusion）',
    en: 'Pauli Exclusion Principle & Exchange Interaction',
    category: 'DFT / 量子化学',
    shortDef: 'フェルミ粒子である電子は 2 つ以上が同一の量子状態（軌道＋スピン）を占められない量子力学の基本法則。化学結合・周期表・短距離反発の根源。',
    detailDef:
      '電子の多体波動関数は 2 つの電子の座標とスピンを入れ替えると符号が反転する（反対称性）必要があります。その結果、同じ空間軌道には上向きスピン（↑）と下向きスピン（↓）の最大 2 電子までしか入れず、同じスピンを持つ電子同士は空間的に近づく確率がゼロになります（フェルミ孔）。これが原子同士がめり込まない強大な短距離斥力（LJ の r⁻¹² 項の物理的起源）と、DFT における交換エネルギー E_x を生み出します。',
    practicalTips:
      'DFT の体験ラボで電子数を 2 → 4 個に増やすと、最初の 2 電子は安定な結合性軌道 ψ₁ に入りますが、3・4 個目はパウリ原理により高エネルギーな反結合性軌道 ψ₂ へ押し上げられ結合が弱まる現象を直接観察できます。',
    formula: '\\Psi(\\dots, \\mathbf{x}_i, \\dots, \\mathbf{x}_j, \\dots) = -\\Psi(\\dots, \\mathbf{x}_j, \\dots, \\mathbf{x}_i, \\dots)',
    formulaNote: '任意 2 電子の交換に対する波動関数の反対称性。x_i = (r_i, s_i) は空間座標とスピン。',
    relatedIds: ['dft', 'xc', 'homo-lumo', 'lj'],
  },
  {
    id: 'homo-lumo',
    term: 'HOMO / LUMO・バンドギャップとフェルミ準位',
    en: 'HOMO / LUMO, Band Gap & Fermi Level',
    category: 'DFT / 量子化学',
    shortDef: '電子が詰まっている最高軌道（HOMO）と空の最低軌道（LUMO）、および固体における価電子帯上端〜伝導帯下端のエネルギー差（バンドギャップ E_g）。',
    detailDef:
      '分子の反応性・光吸収・酸化還元電位を支配するのが、電子で占有された最も高い軌道 HOMO（最高被占軌道）と、空の最も低い軌道 LUMO（最低空軌道）です。固体結晶では無数の軌道が連続的なエネルギー帯（バンド）を作り、電子が詰まった価電子帯（VBM）と空の伝導帯（CBM）の隙間がバンドギャップ E_g になります。E_g = 0 でフェルミ準位 E_F がバンドを横切るのが金属、0 < E_g ≲ 3.5 eV が半導体、それ以上が絶縁体です。',
    practicalTips:
      '標準 GGA 汎関数（PBE 等）は自己相互作用誤差により E_g を実験値より 30–50% 過小評価する「バンドギャップ問題」があります。定量的な光学・電子デバイス設計にはハイブリッド汎関数（HSE06）や GW 近似を用います。',
    formula: 'E_g = E_{\\mathrm{LUMO}} - E_{\\mathrm{HOMO}} \\quad (\\text{or } E_{\\mathrm{CBM}} - E_{\\mathrm{VBM}})',
    formulaNote: '厳密な基本ギャップはイオン化エネルギー I と電子親和力 A の差 E_g = I − A で定義される。',
    relatedIds: ['dft', 'xc', 'dft-dispersion', 'pauli-exclusion'],
  },
  {
    id: 'pseudopotential-paw',
    term: '擬ポテンシャルと PAW 法（Projector Augmented-Wave）',
    en: 'Pseudopotentials & PAW Method',
    category: 'DFT / 量子化学',
    shortDef: '化学結合に直接関与しない内核電子の急峻な振動を滑らかな有効ポテンシャルに置き換え、平面波 DFT を劇的に高速化する標準手法。',
    detailDef:
      '原子核近傍の内殻電子（1s など）とそれに直交する価電子軌道は極めて急峻に振動するため、平面波だけで直接展開すると数万 eV の非現実的な E_cut が必要になります。擬ポテンシャル（Norm-Conserving / Ultrasoft）は、コア半径 r_c より内側を滑らかな擬波動関数へ置き換えます。Blöchl（1994）が考案した PAW 法は、擬波動関数から厳密な全電子波動関数への線形変換を保持することで、全電子計算並みの精度と平面波の高速性を両立した現代 VASP / GPAW / QE の事実上の標準です。',
    practicalTips:
      '遷移金属（Ti, Fe, Co, Ni 等）やアルカリ金属では半内核（p/s 殻）の分極が重要になるため、VASP では標準 PAW ではなく `*_pv` や `*_sv` 擬ポテンシャルを選ぶのが安全です。',
    formula: '|\\Psi_n\\rangle = |\\tilde{\\Psi}_n\\rangle + \\sum_i \\left(|\\phi_i\\rangle - |\\tilde{\\phi}_i\\rangle\\right)\\langle \\tilde{p}_i | \\tilde{\\Psi}_n\\rangle',
    formulaNote: 'PAW 線形変換：滑らかな擬波動関数 |Ψ̃_n⟩ にコア領域の全電子補正を加えて厳密性を復元する。',
    relatedIds: ['basis-set', 'dft', 'hellmann-feynman'],
  },
  {
    id: 'hellmann-feynman',
    term: 'ヘルマン・ファインマンの定理と Pulay 力',
    en: 'Hellmann–Feynman Theorem & Pulay Forces',
    category: 'DFT / 量子化学',
    shortDef: '変分収束した電子状態において、原子核に働く力をハミルトニアンの微分期待値だけで高速算出できる定理と、局在基底特有の Pulay 補正項。',
    detailDef:
      '構造最適化や AIMD・MLIP 教師データ生成では毎ステップ全原子の力 F_I = −∂E/∂R_I が必要です。ヘルマン・ファインマンの定理によれば、波動関数が厳密にエネルギー極小にあれば波動関数の座標微分項は相殺し、力 ⟨ψ|∂H/∂R_I|ψ⟩ だけで計算できます。ただしガウス基底（GTO）など「原子核と一緒に動く基底関数」を使う場合や、平面波でも E_cut が不十分な体積変化時には、基底依存性に由来する「Pulay 力 / Pulay 応力」を追加計算・除去する必要があります。',
    practicalTips:
      'VASP で結晶の格子定数・体積を同時緩和（ISIF = 3）する際は、Pulay 応力を抑えるために必ず ENCUT を標準の 1.3 倍（例：520 eV）以上に引き上げるのが鉄則です。',
    formula: '\\mathbf{F}_I = -\\frac{\\partial E}{\\partial \\mathbf{R}_I} = -\\left\\langle \\Psi \\left|\\frac{\\partial \\hat{H}}{\\partial \\mathbf{R}_I}\\right| \\Psi \\right\\rangle + \\mathbf{F}_I^{\\mathrm{Pulay}}',
    formulaNote: '平面波基底（固定体積）では基底が核座標に依存しないため Pulay 力が厳密にゼロとなる利点がある。',
    relatedIds: ['dft', 'basis-set', 'born-oppenheimer', 'bfgs-fire'],
  },
  {
    id: 'zpe-phonon',
    term: '零点振動エネルギー（ZPE）とフォノン（虚振動）',
    en: 'Zero-Point Energy (ZPE) & Phonons',
    category: 'DFT / 量子化学',
    shortDef: '絶対零度でも量子ゆらぎで残る振動エネルギー ZPE = ½Σℏω_i と、結晶格子振動の量子（フォノン）。虚振動の有無は構造安定性の決定打。',
    detailDef:
      '不確定性原理により、分子や結晶は 0 K でも完全静止せず各基準振動モードに ½ℏω_i の零点振動エネルギー（ZPE）を持ちます。DFT の電子エネルギー E_elec に ZPE と有限温度の熱エンタルピー・エントロピーを加えて初めて実験と比較できる ΔH, ΔG が得られます。また周期結晶における集団格子振動の分散関係 ω(q)（フォノンバンド）は、比熱・熱伝導率・超伝導・動的構造安定性を決定します。',
    practicalTips:
      '①水素移動反応では C–H / O–H の ZPE（~0.2–0.4 eV）が遷移状態で大きく減少するため、ZPE を抜くと障壁を過大評価します。②最安定結晶・分子に「虚振動（負の振動数）」が出た場合は動的に不安定（鞍点）である決定的なサインです。',
    formula: 'E_{\\mathrm{ZPE}} = \\frac{1}{2}\\sum_i \\hbar\\omega_i, \\qquad F_{\\mathrm{vib}}(T) = \\sum_i \\left[\\frac{\\hbar\\omega_i}{2} + k_B T \\ln\\!\\left(1 - e^{-\\hbar\\omega_i / k_B T}\\right)\\right]',
    formulaNote: '調和近似における振動自由エネルギー。結晶ではブリルアンゾーンの q 点和でフォノン状態密度から算出する。',
    relatedIds: ['eyring-tst', 'neb', 'ehull', 'jacobian-hessian'],
  },

  // ==================== 統計力学 / MC (6) ====================
  {
    id: 'ergodic-hypothesis',
    term: 'エルゴード仮説（時間平均 ＝ アンサンブル平均）',
    en: 'Ergodic Hypothesis',
    category: '統計力学 / MC',
    shortDef: '十分に長い時間 MD で系を追跡した「時間平均」は、統計力学のあらゆる微視的状態にわたる「アンサンブル平均」に一致するというシミュレーションの根幹仮定。',
    detailDef:
      'MD シミュレーションは単一軌道の時間発展（時間平均）を計算し、MC シミュレーションは状態空間の確率サンプリング（アンサンブル平均）を計算します。両者が同じマクロ熱力学量（温度・圧力・自由エネルギー）を与える根拠がエルゴード仮説です。',
    practicalTips:
      'ガラス転移点以下、高いエネルギー障壁（ΔG‡ ≫ k_B T）で隔てられたタンパク質折り畳み・相転移・化学反応では、通常 MD の時間スケール内に全状態を訪れられない「エルゴード性の破れ（準エルゴード問題）」が起きます。これを打破するのがレプリカ交換（REMD）、アンブレラサンプリング、メタダイナミクスです。',
    formula: '\\lim_{T\\to\\infty}\\frac{1}{T}\\int_0^T A\\!\\left(\\mathbf{r}(t), \\mathbf{p}(t)\\right)dt = \\langle A \\rangle_{\\mathrm{ensemble}}',
    formulaNote: '左辺が MD の時間平均、右辺が統計力学（MC）の位相空間アンサンブル平均。',
    relatedIds: ['ensemble', 'md', 'mc', 'metadynamics'],
  },
  {
    id: 'detailed-balance',
    term: '詳細釣り合い条件（Detailed Balance）',
    en: 'Detailed Balance Condition',
    category: '統計力学 / MC',
    shortDef: '平衡状態において、任意の 2 状態 A・B 間の「A→B の遷移確率流」と「B→A の逆遷移確率流」が厳密に等しいという条件。MCMC の正当性を保証する。',
    detailDef:
      'マルコフ連鎖モンテカルロ（MCMC）法で正しいボルツマン分布 π(x) をサンプリングするためには、遷移核 P(x→y) が π を定常分布として保つ必要があります。その最も簡潔で検証しやすい十分条件が詳細釣り合い π(x)P(x→y) = π(y)P(y→x) であり、Metropolis-Hastings 法や GCMC の挿入・削除採択式はすべてこの等式から厳密に導出されます。',
    practicalTips:
      'カスタム MC 試行ムーブ（例：バイアス付き挿入やクラスタ移動）を自作する際、逆向きの提案確率 T_gen(n→o) の掛け忘れで詳細釣り合いを破ると、見た目は動いていても誤った平衡分布へ収束する致命的バグになります。',
    formula: '\\pi(x)\\,P(x \\to y) = \\pi(y)\\,P(y \\to x) \\quad \\forall x, y',
    formulaNote: '状態 x から y への正味確率流がゼロとなり、平衡分布 π(x) が厳密に保存される。',
    relatedIds: ['mc', 'gcmc', 'wang-landau', 'partition-function'],
  },
  {
    id: 'partition-function',
    term: '分配関数 Z とボルツマン分布',
    en: 'Partition Function Z & Boltzmann Distribution',
    category: '統計力学 / MC',
    shortDef: 'すべての微視的状態のボルツマン重み exp(−E_i/k_B T) を足し合わせた規格化定数。自由エネルギー・エントロピー・比熱のすべての母関数。',
    detailDef:
      '統計力学の核心は、ミクロな状態エネルギー E_i とマクロな熱力学量を結ぶ「分配関数 Z」です。各状態 i が実現する確率は P_i = exp(−βE_i) / Z に従います。現実の多体分子系では状態数が天文学的に膨大で Z を直接計算できないため、Z が約分されて消える比率（Metropolis 法の P_new/P_old）や自由エネルギー差（ΔF = −k_B T ln(Z_B/Z_A)）を計算するのが分子シミュレーションの知恵です。',
    formula: 'Z(N,V,T) = \\sum_i e^{-\\beta E_i}, \\qquad P_i = \\frac{e^{-\\beta E_i}}{Z}, \\qquad F = -k_B T \\ln Z',
    formulaNote: 'β = 1/(k_B T)。Z の対数を温度や体積で微分すると内部エネルギー U、圧力 P、比熱 C_V がすべて得られる。',
    relatedIds: ['free-energy', 'ensemble', 'mc', 'wang-landau'],
  },
  {
    id: 'free-energy',
    term: 'ヘルムホルツ自由エネルギー F とギブズ自由エネルギー G',
    en: 'Helmholtz (F) & Gibbs (G) Free Energy',
    category: '統計力学 / MC',
    shortDef: 'エネルギー（エンタルピー）と乱雑さ（エントロピー −TS）の競合を表し、定温定積（F）または定温定圧（G）で自発変化の方向と平衡を決める最上位熱力学量。',
    detailDef:
      '0 K の静的計算（DFT 最適化）ではポテンシャルエネルギー E が低い構造が最安定ですが、有限温度（300 K 等）ではエントロピー項 −TS が効くため、真の平衡構造・溶解度・結合親和性・反応平衡は自由エネルギー（NVT では F = U − TS、NPT では G = H − TS）の最小化で決まります。',
    practicalTips:
      'MD / MC で自由エネルギーの「絶対値」を直接求めるのは困難なため、実務では「2 状態間の差 ΔG」（薬物の結合 ΔG_bind、溶媒和 ΔG_solv、反応障壁 ΔG‡）を FEP / TI / アンブレラサンプリング / MetaD / COSMO-RS で算出します。',
    formula: 'F = U - TS \\;\\;(\\text{NVT}), \\qquad G = H - TS = U + PV - TS \\;\\;(\\text{NPT}), \\qquad K_{\\mathrm{eq}} = e^{-\\Delta G^\\circ / RT}',
    formulaNote: 'ΔG < 0 が自発反応の条件。平衡定数 K_eq や溶解度はすべて ΔG の指数関数で決まる。',
    relatedIds: ['partition-function', 'chemical-potential', 'fep-ti', 'umbrella-sampling'],
  },
  {
    id: 'chemical-potential',
    term: '化学ポテンシャル μ と相平衡条件',
    en: 'Chemical Potential μ & Phase Equilibrium',
    category: '統計力学 / MC',
    shortDef: '系に粒子を 1 個（1 mol）追加したときの自由エネルギー増分 ∂G/∂N。気液平衡・液液平衡・ガス吸着・浸透圧を支配する「物質の圧力」。',
    detailDef:
      '熱が温度 T の高い方から低い方へ流れるように、分子は化学ポテンシャル μ の高い相から低い相へ移動し、すべての相で μ_i^{(α)} = μ_i^{(β)} が等しくなったとき相平衡（VLE・LLE・溶解平衡・吸着平衡）が成立します。GCMC は μ を外部ガス溜めの値に固定して細孔内吸着量を計算し、COSMO-RS は溶液中の擬化学ポテンシャル μ_S(σ) から活量係数 γ を導きます。',
    formula: '\\mu_i = \\left(\\frac{\\partial G}{\\partial n_i}\\right)_{T,P,n_{j\\neq i}} = \\mu_i^\\circ(T,P) + RT\\ln(x_i \\gamma_i)',
    formulaNote: '理想溶液（γ_i = 1）からのズレが過剰化学ポテンシャル μ_i^ex = RT ln γ_i に対応する。',
    relatedIds: ['free-energy', 'activity-coeff', 'gcmc', 'cosmo'],
  },
  {
    id: 'fep-ti',
    term: '自由エネルギー摂動法（FEP）と熱力学積分法（TI）',
    en: 'Free Energy Perturbation (FEP) & Thermodynamic Integration (TI)',
    category: '統計力学 / MC',
    shortDef: '結合パラメータ λ ∈ [0, 1] で状態 A を状態 B へ滑らかに錬金術変換し、溶媒和自由エネルギーや創薬結合親和性 ΔΔG を厳密算出する手法。',
    detailDef:
      '薬物分子のリガンド置換による結合力変化（ΔΔG_bind）や溶媒和自由エネルギー ΔG_solv を計算する標準法が「錬金術的自由エネルギー計算（Alchemical Free Energy）」です。ハミルトニアンを H(λ) で状態 A（λ=0）から B（λ=1）へ複数の中間ウィンドウ（例：12–24 点）で繋ぎ、Zwanzig の式に基づく FEP（実務では双方向最適推定の BAR / MBAR）または ∂H/∂λ の積分による TI で ΔG を高精度算出します。',
    practicalTips:
      '原子を出現・消滅させる λ ≈ 0, 1 付近では r → 0 の LJ 斥力が発散する「エンドポイント破局（Endpoint Catastrophe）」が起きるため、必ずソフトコアポテンシャル（Soft-core LJ/Coulomb）を有効にし、静電電荷を消してから LJ を消す 2 段階変換を行います。',
    formula: '\\Delta F_{\\mathrm{FEP}} = -k_B T \\ln\\left\\langle e^{-\\beta (U_B - U_A)} \\right\\rangle_A, \\qquad \\Delta F_{\\mathrm{TI}} = \\int_0^1 \\left\\langle \\frac{\\partial H(\\lambda)}{\\partial \\lambda} \\right\\rangle_\\lambda d\\lambda',
    formulaNote: '左が Zwanzig の FEP 式、右が熱力学積分（TI）。実務では全 λ ウィンドウを最適統合する MBAR が最も低分散。',
    relatedIds: ['free-energy', 'umbrella-sampling', 'md', 'mc'],
  },

  // ==================== MD / 力場 (6) ====================
  {
    id: 'pme-ewald',
    term: 'Ewald 和と PME（Particle Mesh Ewald 長距離静電）',
    en: 'Ewald Summation & Particle Mesh Ewald (PME)',
    category: 'MD / 力場',
    shortDef: '1/r で減衰が遅く単純カットオフできないクーロン相互作用を、実空間（短距離）と逆空間（FFT 長距離）に分割して O(N log N) で厳密計算する MD 必須手法。',
    detailDef:
      'Lennard-Jones 引力は r⁻⁶ で速く減衰するため 1 nm 付近で打ち切れますが、静電クーロン力は 1/r で極めて遠方まで届くため、単純カットオフすると激しいエネルギー不連続と非物理的な界面配向・誘電異常を引き起こします。Ewald 法は各点電荷にガウス遮蔽雲を足し引きして収束の速い実空間和と波数空間和へ分離し、さらに波数空間和を 3D 格子上の高速フーリエ変換（FFT）で解く PME（Darden et al., 1993）により、大規模系でも O(N log N) で厳密な長距離静電計算を実現しています。',
    practicalTips:
      '①PME を使う系は原則として系全体の総電荷がゼロ（中性）である必要があります（帯電イオン・タンパク質には必ず対イオン Na⁺ / Cl⁻ を加えて中和します）。②GROMACS では `coulombtype = PME`、LAMMPS では `kspace_style pppm 1.0e-5` が標準設定です。',
    formula: 'U_{\\mathrm{Coul}} = U_{\\mathrm{real}}(\\mathrm{erfc}(\\alpha r)/r) + U_{\\mathrm{recip}}(\\mathbf{k}\\text{-space FFT}) - U_{\\mathrm{self}}',
    formulaNote: '誤差関数 erfc で短距離を高速減衰させ、滑らかな長距離成分を逆空間 FFT で O(N log N) 計算する。',
    relatedIds: ['md', 'pbc', 'forcefield', 'qeq'],
  },
  {
    id: 'green-kubo',
    term: 'グリーン・久保関係式（Green-Kubo Relations）',
    en: 'Green–Kubo Relations',
    category: 'MD / 力場',
    shortDef: '平衡状態 MD における速度・応力・熱流束の「自己相関関数の時間積分」から、拡散係数・粘度・熱伝導率などの非平衡輸送係数を算出する統計力学の基本定理。',
    detailDef:
      '揺動散逸定理（Fluctuation-Dissipation Theorem）に基づき、平衡状態の熱ゆらぎが緩和する速さから、外場に対する輸送係数を厳密に計算できるのがグリーン・久保関係式です。速度自己相関（VACF）の積分から自己拡散係数 D、非対角圧力テンソル P_xy の自己相関積分から剪断粘度 η、熱流束 J の自己相関積分から熱伝導率 κ、電流自己相関からイオン伝導率 σ_ion が得られます。',
    practicalTips:
      '粘度や熱伝導率の Green-Kubo 積分は長時間テールの統計ノイズが大きいため、①多数の独立ラン平均、②相関時間の上限カットオフ（プラトー領域）の慎重な選定、あるいは③外力を掛けて直接応答を測る非平衡 MD（NEMD / RNEMD）とのクロスチェックが実務の定番です。',
    formula: 'D = \\frac{1}{3}\\int_0^\\infty \\langle \\mathbf{v}(0)\\cdot\\mathbf{v}(t)\\rangle\\,dt, \\qquad \\eta = \\frac{V}{k_B T}\\int_0^\\infty \\langle P_{xy}(0) P_{xy}(t)\\rangle\\,dt',
    formulaNote: '拡散係数は Einstein の MSD 勾配と数学的に等価。粘度・熱伝導率も平衡 MD から算出可能。',
    relatedIds: ['msd', 'md', 'block-averaging', 'stokes-einstein'],
  },
  {
    id: 'langevin-md',
    term: 'ランジュバン動力学とブラウン動力学（Langevin / BD）',
    en: 'Langevin & Brownian Dynamics',
    category: 'MD / 力場',
    shortDef: '溶媒分子の衝突を「粘性摩擦 −γv」と「熱揺らぎランダム力 R(t)」の確率微分方程式で近似し、陰溶媒や粗視化系で定温ダイナミクスを効率計算する手法。',
    detailDef:
      '溶媒分子をすべて陽に置かずに溶質やコロイド・高分子を動かしたい場合や、MD で確率的に定温カノニカル分布を保ちたい場合に使われるのがランジュバン方程式です。摩擦係数 γ とランダム力 R(t) の分散が揺動散逸定理 2γk_B T で厳密に結びつくことで、正しい目標温度 T へ収束します。さらに慣性項 m a を無視した過減衰極限がブラウン動力学（BD）です。',
    practicalTips:
      'ランジュバン熱浴（GROMACS の `sd` / LAMMPS の `fix langevin`）は局所的に温度を制御できるため安定性が高い一方、摩擦 γ が大きすぎると本来の拡散係数や粘度が人工的に遅くなる点に注意が必要です（輸送物性測定時は弱い γ か Nosé-Hoover / NVE を使用）。',
    formula: 'm_i\\ddot{\\mathbf{r}}_i = -\\nabla_i U - \\gamma m_i \\dot{\\mathbf{r}}_i + \\sqrt{2\\gamma m_i k_B T}\\,\\boldsymbol{\\eta}_i(t)',
    formulaNote: 'η_i(t) は平均 0・分散 1 の白色ガウスノイズ。摩擦散逸と熱ゆらぎが揺動散逸定理で釣り合う。',
    relatedIds: ['thermostat-barostat', 'dpd', 'cgmd', 'md'],
  },
  {
    id: 'stokes-einstein',
    term: 'ストークス・アインシュタイン式と Yeh-Hummer 補正',
    en: 'Stokes–Einstein Relation & Yeh–Hummer PBC Correction',
    category: 'MD / 力場',
    shortDef: '液体の拡散係数 D と粘度 η・分子流体力学半径 R_h を結ぶ関係式、および周期境界 MD で有限ボックス長 L による拡散過小評価を補正する必須公式。',
    detailDef:
      'ストークス・アインシュタイン式 D = k_B T / (6πηR_h) は、ミクロな拡散係数とマクロな粘度を橋渡しします。さらに周期境界条件（PBC）の MD では、粒子が周囲の流体に作る長距離の流体力学的速度場（1/r）が自身の周期イメージと干渉するため、一辺 L のボックスで計算した見かけの拡散係数 D_PBC は無限大ボックスの真値 D_∞ より常に小さく（時に 10–30% も過小評価！）なります。Yeh & Hummer（2004）の解析補正を加えることで実験値と高精度に照合できます。',
    practicalTips:
      '水や有機溶媒の拡散係数を MD から論文報告する際は、必ずボックスサイズ L と粘度 η を用いて Yeh-Hummer 補正項 ξk_B T / (6πηL)（立方体で ξ ≈ 2.837297）を加算するか、複数ボックスサイズで 1/L → 0 外挿します。',
    formula: 'D_{\\mathrm{SE}} = \\frac{k_B T}{6\\pi\\eta R_h}, \\qquad D_\\infty = D_{\\mathrm{PBC}}(L) + \\frac{\\xi\\,k_B T}{6\\pi\\eta L} \\;\\;(\\xi \\approx 2.8373)',
    formulaNote: 'ボックス一辺 L が小さい・粘度 η が低い（高温・低粘性液体）ほど PBC 有限サイズ誤差が大きくなる。',
    relatedIds: ['msd', 'pbc', 'green-kubo', 'md'],
  },
  {
    id: 'lincs-shake',
    term: '結合長拘束アルゴリズム（LINCS / SHAKE / SETTLE）',
    en: 'Bond Constraint Algorithms (LINCS / SHAKE / SETTLE)',
    category: 'MD / 力場',
    shortDef: '最速振動である水素原子の結合伸縮（周期 ~10 fs）を数学的に固定し、MD のタイムステップ Δt を 1 fs から 2 fs へ倍増させる高速化技術。',
    detailDef:
      'MD の時間刻み Δt は系で最も速い運動（O–H / C–H / N–H 伸縮、波数 3000–3600 cm⁻¹、周期 ~10 fs）に律速されます。しかし室温での結合伸縮はほぼ量子基底状態にあり構造・拡散への影響が小さいため、SHAKE（反復ラグランジュ乗数法）、高速並列化できる LINCS（GROMACS 標準）、および剛体 3 原子水分子用の解析解法 SETTLE で結合長を固定することで、計算速度を 2 倍に高められます。',
    practicalTips:
      'LINCS 警告（回転角 > 30°）はアルゴリズムのバグではなく「異常な力が掛かって分子が吹き飛んでいる」という安全センサーです。安易に拘束を外すのではなく、初期構造衝突の解消と段階平衡化で根本原因を治します。',
    formula: '|\\mathbf{r}_i - \\mathbf{r}_j|^2 - d_{ij}^2 = 0',
    formulaNote: 'ホロノミック距離拘束条件。GROMACS では `constraints = h-bonds` + `dt = 0.002` (2 fs) が定番。',
    relatedIds: ['md', 'verlet', 'forcefield'],
  },
  {
    id: 'neighbor-list',
    term: 'ベルレ近接リストとセルリスト（Neighbor / Cell List）',
    en: 'Verlet Neighbor List & Cell Lists',
    category: 'MD / 力場',
    shortDef: '全原子ペア O(N²) の力計算を避け、カットオフ半径＋スキン幅以内の近傍原子だけをリスト化して短距離 MD を線形 O(N) へ高速化する基盤データ構造。',
    detailDef:
      'N 個の原子すべてについて全ペア距離を毎ステップ計算すると計算量が O(N²) で爆発し、10 万原子の MD は不可能です。Verlet（1967）が考案した近接リストは、r_c + r_skin（スキン幅）以内の粒子ペアだけを記憶しておき、最大変位が r_skin/2 を超えたステップだけリストを更新します。さらに計算ボックスを幅 r_c 以上の小セルに分割するセルリスト（および Plimpton 1995 の空間分割並列化）と組むことで、数百万原子でも厳密に O(N) で動作します。',
    practicalTips:
      'スキン幅 r_skin が小さすぎるとリスト再構築が頻繁すぎて遅くなり、大きすぎると不要なペア評価が増えます。LAMMPS の `neigh_modify check yes` や GROMACS の Verlet buffer 自動チューニングに任せるのが安全です。',
    formula: 'r_{\\mathrm{list}} = r_c + r_{\\mathrm{skin}}, \\qquad \\mathcal{O}(N^2) \\;\\xrightarrow{\\text{Cell + Neighbor List}}\\mathcal{O}(N)',
    formulaNote: '短距離力計算を O(N²) から O(N) へ劇的に削減する古典 MD・MLIP 共通の必須基盤。',
    relatedIds: ['md', 'lj', 'verlet', 'pbc'],
  },

  // ==================== COSMO-RS / SAC (2) ====================
  {
    id: 'flory-huggins',
    term: 'フローリー・ハギンズ χ パラメータと高分子相溶',
    en: 'Flory–Huggins χ Parameter & Polymer Miscibility',
    category: 'COSMO-RS / SAC',
    shortDef: '高分子溶液・ポリマーブレンド・ブロック共重合体の混和性と相分離を支配する無次元相互作用パラメータ χ。COSMO-RS や DPD とも直接連結できる。',
    detailDef:
      '低分子同士は混合エントロピーが大きく混ざりやすい一方、重合度 N が大きい高分子では混合エントロピーが 1/N に激減するため、ごくわずかな反発相互作用 χ > χ_c（対称ブレンドで χ_c = 2/N）でも即座に相分離します。ブロック共重合体のミクロ相分離（球・円柱・ジャイロイド・ラメラ）は積 χN の値で統一的に整理されます。',
    practicalTips:
      'COSMO-RS でモノマー/オリゴマーの無限希釈活量係数 γ∞ から χ を推算し、それを Groot-Warren 関係式 Δa = χ / 0.286 で DPD 粗視化シミュレーションへ渡すのが、量子化学→メソスケール構造予測の王道マルチスケール連携です。',
    formula: '\\frac{\\Delta G_{\\mathrm{mix}}}{RT} = \\frac{\\phi_1}{N_1}\\ln\\phi_1 + \\frac{\\phi_2}{N_2}\\ln\\phi_2 + \\chi\\phi_1\\phi_2',
    formulaNote: '第 1・2 項が混合エントロピー（重合度 N が大きいほど小さい）、第 3 項が相互作用エンタルピー。',
    relatedIds: ['dpd', 'cgmd', 'cosmo', 'solubility-parameter'],
  },
  {
    id: 'solubility-parameter',
    term: '溶解度パラメータ（Hildebrand / Hansen HSP）',
    en: 'Solubility Parameters (Hildebrand / Hansen HSP)',
    category: 'COSMO-RS / SAC',
    shortDef: '凝集エネルギー密度の平方根 δ = √(E_coh/V) を分散(δ_D)・極性(δ_P)・水素結合(δ_H)の 3 成分へ分解し、「似たものは似たものに溶ける」を定量化する指標。',
    detailDef:
      'Hildebrand の溶解度パラメータ δ は凝集エネルギー密度から定義され、さらに Hansen（HSP）はそれを分散力 δ_D、双極子極性 δ_P、水素結合 δ_H の 3 次元空間へ拡張しました。溶質と溶媒の HSP 距離 R_a が小さいほど良く溶け、塗料・レジスト・高分子溶媒選定の現場で広く使われています。',
    practicalTips:
      'MD の凝集エネルギー密度から δ を計算したり、より精密な水素結合の供与/受容非対称性（HSP では区別できない！）を扱うために COSMO-RS へステップアップするのが現代の溶媒設計ワークフローです。',
    formula: '\\delta^2 = \\frac{\\Delta E_{\\mathrm{coh}}}{V_m} = \\delta_D^2 + \\delta_P^2 + \\delta_H^2, \\qquad R_a^2 = 4(\\Delta\\delta_D)^2 + (\\Delta\\delta_P)^2 + (\\Delta\\delta_H)^2',
    formulaNote: 'Hansen 空間における距離 R_a が溶質の相互作用半径 R_0 より小さければ（RED = R_a/R_0 < 1）可溶と判定。',
    relatedIds: ['cosmo', 'activity-coeff', 'flory-huggins'],
  },

  // ==================== FEM / CFD / 電磁波 (4) ====================
  {
    id: 'weak-form-galerkin',
    term: '弱形式（変分形式）とガラーキン法（Galerkin Method）',
    en: 'Weak Form & Galerkin Finite Element Method',
    category: 'FEM / CFD / 電磁波',
    shortDef: 'PDE に試験関数を掛けて部分積分することで微分階数を下げ、解と試験関数に同じ有限要素基底関数を用いて疎行列方程式へ変換する FEM の心臓部。',
    detailDef:
      '元の偏微分方程式（強形式）は 2 階微分を必要とするため区分 1 次多項式（折れ線）では解けませんが、試験関数 v を掛けて部分積分した「弱形式」に直すと 1 階微分だけで済むうえ、熱流束や応力などのノイマン境界条件が積分境界項として自然に組み込まれます。解 u と試験関数 v に同一の基底関数空間を選ぶのがガラーキン法（Bubnov-Galerkin）です。',
    practicalTips:
      '拡散支配の熱伝導や構造解析ではガラーキン法が最良近似性を持ちますが、高流速の移流優勢 CFD（高いペクレ数 Pe）では数値振動が出るため、流線風上方向に試験関数を傾ける SUPG 安定化法（Petrov-Galerkin）を組み合わせます。',
    formula: '\\int_\\Omega \\nabla v \\cdot (k\\nabla u)\\,d\\Omega = \\int_\\Omega v f\\,d\\Omega + \\int_{\\partial\\Omega_N} v g\\,d\\Gamma \\quad \\forall v \\in V_0',
    formulaNote: 'すべての試験関数 v に対して残差の重み付き積分を 0 にすることで、有限次元連立方程式 Ku = f を得る。',
    relatedIds: ['fem', 'fem-mesh', 'boundary-conditions', 'peclet-nusselt'],
  },
  {
    id: 'peclet-nusselt',
    term: 'ペクレ数（Pe）・ヌセルト数（Nu）・プラントル数（Pr）',
    en: 'Péclet (Pe), Nusselt (Nu) & Prandtl (Pr) Numbers',
    category: 'FEM / CFD / 電磁波',
    shortDef: '熱・物質移動 CFD を支配する 3 大無次元数。移流と拡散の比（Pe）、対流熱伝達と熱伝導の比（Nu）、運動量拡散と熱拡散の比（Pr）。',
    detailDef:
      '流体と伝熱・化学種輸送が連成する反応器設計では、レイノルズ数 Re に加えて 3 つの無次元数が現象の支配機構を一目で示します：①プラントル数 Pr = ν/α（空気 ≈ 0.7、水 ≈ 7、油 > 100）、②ペクレ数 Pe = UL/α = Re·Pr（Pe ≫ 1 なら移流が圧倒し拡散が遅い）、③ヌセルト数 Nu = hL/k（壁面熱伝達効率の指標、円管層流完全発達で Nu = 3.66 または 4.36）。',
    practicalTips:
      'メッシュ・ペクレ数 Pe_cell = Uh/(2α) > 1 になると標準ガラーキン FEM で温度や濃度が波打つ非物理振動（オーバーシュート）が発生するため、メッシュ細分割または SUPG 安定化の目安として極めて実用的です。',
    formula: '\\mathrm{Pr} = \\frac{\\nu}{\\alpha}, \\qquad \\mathrm{Pe} = \\frac{U L}{\\alpha} = \\mathrm{Re}\\cdot\\mathrm{Pr}, \\qquad \\mathrm{Nu} = \\frac{h L}{k}',
    formulaNote: '物質移動では熱拡散率 α を分子拡散係数 D に置き換えたシュミット数 Sc = ν/D、シャーウッド数 Sh を使う。',
    relatedIds: ['reynolds', 'cfd', 'fem', 'weak-form-galerkin'],
  },
  {
    id: 'skin-effect',
    term: '表皮効果（Skin Effect）と表皮深さ δ',
    en: 'Skin Effect & Skin Depth δ',
    category: 'FEM / CFD / 電磁波',
    shortDef: '高周波交流電流や電磁波が導体・損失媒質の表面ごく薄い層（表皮深さ δ）にしか浸透せず指数減衰する現象。電力浸透深さ D_p = δ / 2 の関係に注意。',
    detailDef:
      'マイクロ波（2.45 GHz）などの高周波電磁場が金属導体や高損失イオン溶液に入射すると、誘導渦電流や誘電緩和により電場振幅 E は表面から exp(−z/δ) で急減衰します。2.45 GHz の銅では δ ≈ 1.3 μm に過ぎないため金属壁はマイクロ波をほぼ完全反射し、COMSOL の RF 解析では金属内部をメッシュ分割せず「インピーダンス境界条件（IBC）」でモデル化するのが標準です。',
    practicalTips:
      '「電場振幅が 1/e になる表皮深さ δ = 1/α」と「発熱電力（∝ |E|²）が 1/e になる電力浸透深さ D_p = 1/(2α) = δ/2」はちょうど 2 倍違うため、論文や装置の仕様を読むときはどちらの定義か必ず確認してください。',
    formula: '\\delta = \\frac{1}{\\alpha} \\approx \\sqrt{\\frac{2}{\\omega\\mu\\sigma}} \\;\\;(\\text{good conductor}), \\qquad D_p = \\frac{\\delta}{2}',
    formulaNote: '良導体では周波数 f と導電率 σ が高いほど表皮深さ δ が薄くなる。',
    relatedIds: ['microwave-heating', 'waveguide', 'fem-mesh'],
  },
  {
    id: 'boundary-conditions',
    term: '境界条件 3 分類（Dirichlet / Neumann / Robin）',
    en: 'Boundary Conditions (Dirichlet, Neumann & Robin)',
    category: 'FEM / CFD / 電磁波',
    shortDef: 'PDE の解を一意に定める 3 種類の境界指定：値そのものを固定（Dirichlet）、勾配・流束を指定（Neumann）、両者の線形結合（Robin：対流熱伝達など）。',
    detailDef:
      'FEM・CFD・PINN で最もエラーが起きやすいのが境界条件（BC）の不足や誤設定です。①Dirichlet 条件（基本境界条件）：壁面温度 T = T_0、滑りなし流速 u = 0、出口圧力 p = 0、固定変位 d = 0。②Neumann 条件（自然境界条件）：断熱壁 ∂T/∂n = 0、指定熱流束 q_n、自由表面応力。③Robin 条件（混合境界条件）：ニュートン冷却則 −k∂T/∂n = h(T − T_∞) のように値と流束を関係付ける境界。',
    practicalTips:
      '定常熱伝導や静構造解析ですべての境界を Neumann（断熱や荷重のみ）にすると解が定数シフト・剛体移動して定まらず、FEM ソルバーが「Singular matrix」エラーを出します。必ず最低 1 箇所に Dirichlet 基準（または Robin 冷却）を入れます。',
    formula: 'u = g_D \\;(\\text{Dirichlet}), \\qquad -k\\frac{\\partial u}{\\partial n} = q_N \\;(\\text{Neumann}), \\qquad -k\\frac{\\partial u}{\\partial n} = h(u - u_\\infty) \\;(\\text{Robin})',
    formulaNote: '弱形式では Neumann / Robin 条件が境界積分項として右辺・左辺へ自然に入る。',
    relatedIds: ['weak-form-galerkin', 'fem', 'lagaris-hard-bc'],
  },

  // ==================== 基礎数理・最適化・発展 (3) ====================
  {
    id: 'jacobian-hessian',
    term: 'ヤコビアン行列（Jacobian）とヘシアン行列（Hessian）',
    en: 'Jacobian & Hessian Matrices',
    category: '基礎数理・最適化・発展',
    shortDef: '多変数ベクトル関数の 1 階偏微分行列（ヤコビアン：非線形 FEM の Newton 法・座標変換の要）と、スカラー関数の 2 階偏微分行列（ヘシアン：曲率・振動解析・鞍点判定の要）。',
    detailDef:
      'ヤコビアン行列 J_ij = ∂F_i/∂x_j は多変数写像の局所線形近似を与え、非線形 FEM の Newton-Raphson 反復や有限要素の座標変換（det J ≤ 0 なら要素反転エラー！）の中核です。ヘシアン行列 H_ij = ∂²E/(∂x_i∂x_j) はエネルギー曲面の局所曲率を表し、固有値がすべて正なら極小点（安定構造）、負の固有値が厳密に 1 個なら 1 次鞍点（遷移状態）、質量重み付きヘシアンの固有値平方根が分子の振動数（IR/ラマン）になります。',
    formula: 'J_{ij} = \\frac{\\partial F_i}{\\partial x_j}, \\qquad H_{ij} = \\frac{\\partial^2 E}{\\partial x_i \\partial x_j}',
    formulaNote: 'BFGS は高価な厳密ヘシアン H の代わりに 1 階勾配履歴から逆ヘシアン近似を更新する。',
    relatedIds: ['bfgs-fire', 'fem-solver', 'zpe-phonon', 'condition-number'],
  },
  {
    id: 'autodiff',
    term: '自動微分（Automatic Differentiation：前進 vs 逆伝播）',
    en: 'Automatic Differentiation (Forward vs. Reverse Mode)',
    category: '基礎数理・最適化・発展',
    shortDef: '数値差分（丸め誤差・打ち切り誤差）でも記号微分（式膨張）でもなく、計算グラフへ連鎖律を厳密適用して機械精度の微分を得る現代 MLIP / PINN / 深層学習の基盤技術。',
    detailDef:
      'PyTorch・JAX・TensorFlow が計算するすべての勾配は自動微分（AD）で得られます。入力次元 m が小さく出力次元が多い場合は前進モード、逆に数百万の重みパラメータ（入力大）からスカラー損失やエネルギー（出力 1）を微分する場合は「逆モード自動微分（＝誤差逆伝播法）」がわずか 1 回の逆走査で全偏微分を一括算出します。MLIP の保存力 F = −∇E や PINN の PDE 残差 ∂²u/∂x² もすべて AD が支えています。',
    practicalTips:
      'PINN で高階微分（2 階・3 階）を AD するときは `create_graph=True` を指定して微分グラフを保持する必要があり、また ReLU ではなく無限回滑らかな tanh / SiLU 活性化関数を使うことが必須です。',
    formula: '\\frac{\\partial L}{\\partial x_i} = \\sum_j \\frac{\\partial L}{\\partial y_j}\\frac{\\partial y_j}{\\partial x_i}',
    formulaNote: '計算グラフの各基本演算（+, ×, sin, exp 等）に連鎖律を適用し、数値差分の丸め誤差なしに厳密微分を得る。',
    relatedIds: ['neural-network', 'mlip', 'pinns', 'hnn'],
  },
  {
    id: 'svd-eig',
    term: '固有値分解と特異値分解（SVD）',
    en: 'Eigendecomposition & Singular Value Decomposition (SVD)',
    category: '基礎数理・最適化・発展',
    shortDef: '正方行列の固有モード（量子準位・振動モード・PCA）を抽出する固有値分解と、任意の長方形データ行列を最適低ランク近似（POD-ROM・擬似逆行列）へ分解する SVD。',
    detailDef:
      '固有値問題 A v = λ v は Kohn-Sham 軌道エネルギー、分子振動モード、共分散行列の主成分（PCA）に遍在します。さらに任意サイズ m×n の行列 S を直交行列 U, V と非負の特異値対角行列 Σ へ分解する SVD（S = U Σ Vᵀ）は、数値的に極めて安定であり、POD-ROM の空間モード抽出、悪条件最小二乗問題の正則化、高次元材料データの次元圧縮に欠かせない線形代数の万能ツールです。',
    formula: '\\mathbf{A}\\mathbf{v}_i = \\lambda_i\\mathbf{v}_i, \\qquad \\mathbf{S} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top = \\sum_{i=1}^{r} \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top',
    formulaNote: '最大特異値と最小特異値の比 σ_max / σ_min が行列の 2-ノルム条件数 κ₂ に一致する。',
    relatedIds: ['pod-rom', 'condition-number', 'knn-pca'],
  },

  // ==================== MLIP / サロゲート / ML / MI (5) ====================
  {
    id: 'bias-variance',
    term: 'バイアス-バリアンストレードオフ（Bias–Variance Tradeoff）',
    en: 'Bias–Variance Tradeoff',
    category: 'MLIP / サロゲート',
    shortDef: 'モデルが単純すぎて真の法則を捉えきれない誤差（バイアス）と、複雑すぎて訓練ノイズに振り回される誤差（バリアンス）の最適バランスを見極める機械学習の根本原理。',
    detailDef:
      '未知データに対する期待予測誤差は「Bias²（表現力不足）＋ Variance（訓練データ依存の揺らぎ）＋ 不可避ノイズ σ²」の 3 項へ厳密に分解できます。学習曲線（訓練誤差 vs 検証誤差）を描いたとき、両方高ければ高バイアス（特徴追加・モデル複雑化が必要）、訓練誤差だけ極小で検証誤差が高ければ高バリアンス（正則化・データ追加・バギングが必要）と処方箋が明確に分かれます。',
    formula: '\\mathrm{MSE}_{\\mathrm{test}} = \\mathrm{Bias}^2 + \\mathrm{Variance} + \\sigma_\\varepsilon^2',
    formulaNote: 'ランダムフォレスト（バギング）は主にバリアンスを、GBDT（ブースティング）は主にバイアスを削減する。',
    relatedIds: ['overfitting', 'ensemble-ml', 'l1-elasticnet', 'loco-cv'],
  },
  {
    id: 'roc-pr-f1',
    term: '混同行列・F1 スコア・ROC-AUC / PR-AUC',
    en: 'Confusion Matrix, F1 Score, ROC-AUC & PR-AUC',
    category: 'MLIP / サロゲート',
    shortDef: '分類モデルの性能を正解率（Accuracy）の罠に陥らず正しく評価する指標群。希少な有望材料探索（不均衡データ）では F1 と PR-AUC が決定的に重要。',
    detailDef:
      '有望材料（陽性）が全体の 1–5% しか存在しない不均衡データでは、全部「陰性」と答えるだけで Accuracy が 95–99% になってしまいます。そこで適合率 Precision = TP/(TP+FP)（「有望と予測したうち本当に当たりだった割合」）と再現率 Recall = TP/(TP+FN)（「真の当たりのうち拾えた割合」）、両者の調和平均 F1、および閾値を動かした ROC-AUC / PR-AUC（不均衡データに最も敏感）で評価します。',
    formula: '\\mathrm{Precision} = \\frac{\\mathrm{TP}}{\\mathrm{TP}+\\mathrm{FP}}, \\quad \\mathrm{Recall} = \\frac{\\mathrm{TP}}{\\mathrm{TP}+\\mathrm{FN}}, \\quad F_1 = \\frac{2\\,\\mathrm{Prec}\\cdot\\mathrm{Rec}}{\\mathrm{Prec}+\\mathrm{Rec}}',
    formulaNote: '合成コストが高い材料開発では Precision 重視、スクリーニング初期で見逃しを防ぎたいときは Recall 重視で閾値を調整する。',
    relatedIds: ['loco-cv', 'svm', 'gbdt', 'bias-variance'],
  },
  {
    id: 'applicability-domain',
    term: '適用領域（Applicability Domain: AD）と外挿リスク',
    en: 'Applicability Domain (AD) & Extrapolation Risk',
    category: 'MLIP / サロゲート',
    shortDef: '機械学習モデルやサロゲートが信頼できる予測を返せる入力空間（化学空間・条件範囲）の境界。AD 外では不確実性を明示して物理計算へ戻すのが鉄則。',
    detailDef:
      'データ駆動モデルは訓練データの分布内（内挿）では高精度でも、未知元素・未知官能基・極端な高温高圧などの分布外（Out-of-Distribution / 外挿）では無根拠に誤った予測を自信満々に返します。適用領域（AD）は、訓練データとの特徴空間距離（k-NN 距離・マハラノビス距離・てこ比 Leverage）や、GPR 事後標準偏差 σ・アンサンブル分散によって定量化します。',
    practicalTips:
      'MI 予測表を実験チームへ渡す際は、予測値だけでなく必ず「AD 内/外フラグ」または「予測不確実性 ±σ」を併記することで、無駄な合成実験を防ぎ信頼性を高められます。',
    formula: 'd_{\\mathrm{AD}}(\\mathbf{x}_*) = \\frac{1}{k}\\sum_{i\\in\\mathcal{N}_k(\\mathbf{x}_*)}\\|\\mathbf{x}_* - \\mathbf{x}_i\\|_2 \\le d_{\\mathrm{thresh}}',
    formulaNote: '距離ベース AD の一例。GPR やアンサンブルモデルでは予測分散 σ(x_*) が直接 AD の連続指標となる。',
    relatedIds: ['gpr', 'active-learning', 'loco-cv', 'knn-pca'],
  },
  {
    id: 'transfer-learning',
    term: '転移学習（Transfer Learning）とファインチューニング',
    en: 'Transfer Learning & Fine-Tuning (Foundation Models)',
    category: 'MLIP / サロゲート',
    shortDef: '大規模計算データベース（Materials Project 等）で事前学習したモデルを土台にし、手元の少量実験・高精度 DFT データで微調整して高精度を引き出す戦略。',
    detailDef:
      '材料実験データは数十〜数百点と極端に少ないことが多く、ゼロから深層学習（GNN / MLIP）を訓練するとすぐ過学習します。転移学習では、まず数百万の DFT 構造・物性で事前学習した基盤モデル（例：MACE-MP-0, CHGNet, SevenNet などの uMLIP や事前学習 CGCNN）に普遍的な化学結合・周期表表現を学ばせておき、最終層や低学習率で自分のターゲット系（例：特定電池界面や実験物性）に微調整（Fine-tuning）します。',
    practicalTips:
      'uMLIP をゼロショット（微調整なし）で使うと系統的なエネルギー軟化（Softening）や特定元素の誤差が残ることがあります。対象系の数十〜数百構造だけ DFT 計算してファインチューニングすると、ゼロから学習する 1/10 のデータで劇的に精度が上がります。',
    formula: '\\theta_{\\mathrm{target}} = \\arg\\min_\\theta \\mathcal{L}_{\\mathrm{target}}(\\theta) \\quad \\text{initialized from } \\theta_{\\mathrm{pretrained}}',
    formulaNote: '少量ターゲットデータでの過学習（破滅的忘却）を防ぐため、小さな学習率やリプレイデータ併用が有効。',
    relatedIds: ['mlip', 'cgcnn', 'co-kriging', 'active-learning'],
  },
  {
    id: 'feature-scaling',
    term: '特徴量スケーリング（標準化 StandardScaler / 正規化）',
    en: 'Feature Scaling (Standardization & Normalization)',
    category: 'MLIP / サロゲート',
    shortDef: '単位も桁数も異なる入力変数（例：温度 300 K、圧力 10⁵ Pa、組成 0.05）を平均 0・分散 1 等へ揃え、距離計算・正則化・勾配降下法を正常動作させる必須前処理。',
    detailDef:
      'SVM・k-NN・GPR・Ridge/Lasso・PCA・ニューラルネット・PINN は、入力特徴量の値域（スケール）に強く依存します。スケーリングせずに生の値を渡すと、桁の大きい特徴量（例：10⁵ Pa）だけが距離やペナルティ・勾配を支配し、モデル精度と条件数 κ が著しく悪化します（決定木・RF・GBDT のみ単調変換に不変でスケーリング不要）。',
    practicalTips:
      'データリークを防ぐため、StandardScaler の平均 μ と標準偏差 σ は「必ず訓練フォールド（Train）だけ」で計算し、テストデータには訓練の μ, σ を適用（transform）します（scikit-learn の Pipeline を使うのが鉄則）。',
    formula: 'z_j = \\frac{x_j - \\mu_j}{\\sigma_j} \\;\\;(\\text{Standardization}), \\qquad \\tilde{x}_j = \\frac{x_j - x_{\\min}}{x_{\\max} - x_{\\min}} \\;\\;(\\text{Min-Max})',
    formulaNote: '外れ値が多い実験データでは中央値と四分位範囲を使う RobustScaler も有効。',
    relatedIds: ['loco-cv', 'condition-number', 'l1-elasticnet', 'svm'],
  },
];
