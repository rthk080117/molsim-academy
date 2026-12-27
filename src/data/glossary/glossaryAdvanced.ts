import { GlossaryTerm } from '../../types';

export const GLOSSARY_ADVANCED: GlossaryTerm[] = [
  // ==================== DFT / 量子化学 (3) ====================
  {
    id: 'basis-set',
    term: '基底関数系（GTO）と平面波カットオフ（E_cut・k点）',
    en: 'Basis Sets (GTO) & Plane-Wave Cutoff / k-Points',
    category: 'DFT / 量子化学',
    shortDef: 'Kohn-Sham 軌道を展開するための数学的基底の選び方。孤立分子では局在ガウス基底（def2-TZVP 等）、周期結晶では平面波カットオフ E_cut と k点メッシュを用いる。',
    detailDef:
      'DFT の精度は「交換相関汎関数」と「基底関数系」の 2 軸で決まります。ORCA や Gaussian などの分子計算コードでは原子核中心のガウス型軌道（GTO：6-31G(d), def2-TZVP, cc-pVTZ 等）を用い、分極関数（d, p）で結合の歪みを、拡散関数（+, aug-, ma-）でアニオン・水素結合・励起状態を記述します。一方、VASP や Quantum ESPRESSO などの周期結晶コードではブロッホの定理に基づく平面波基底 e^{i(k+G)·r} を用い、運動エネルギー上限 E_cut（eV / Ry）とブリルアンゾーン積分用の k点メッシュ（Monkhorst-Pack）の 2 つで体系的に精度を収束させます。',
    mechanism:
      '平面波では内核電子の急峻な振動を表現するのに膨大な E_cut が必要なため、内核を滑らかな擬ポテンシャル（PAW / ウルトラソフト / ノルム保存）に置き換えます。分子 GTO では有限基底の不完全性により 2 分子間の結合エネルギーが過大評価される BSSE（基底関数重なり誤差）が生じるため、大基底（TZVP 以上）または Counterpoise 補正が必要です。',
    practicalTips:
      '①周期結晶では必ず E_cut（例：400→500→600 eV）と k点密度（金属は特に密に、絶縁体・大セルは粗く、単分子ボックスは Γ点のみ）の収束テストを行い、全エネルギー差が 1 meV/atom 以内に収まることを確認します。②分子計算でアニオン・水素結合・弱相互作用を扱う場合は必ず拡散関数付き基底（def2-TZVPD / ma-def2-TZVP 等）を選びます。',
    examples:
      '孤立分子・触媒錯体：def2-SVP（構造最適化）→ def2-TZVPP（一点エネルギー）。周期固体：PAW + E_cut = 520 eV（体積・応力緩和時）+ k点間隔 ≤ 0.03 Å⁻¹。',
    formula: '\\frac{\\hbar^2}{2m}|\\mathbf{k} + \\mathbf{G}|^2 \\le E_{\\mathrm{cut}}, \\qquad \\psi_{n\\mathbf{k}}(\\mathbf{r}) = \\sum_{\\mathbf{G}} c_{n,\\mathbf{k}+\\mathbf{G}}\\, e^{i(\\mathbf{k}+\\mathbf{G})\\cdot\\mathbf{r}}',
    formulaNote: '平面波展開の運動エネルギーカットオフ条件。E_cut を上げるほど空間分解能が体系的に向上し、BSSE も生じない。',
    relatedIds: ['dft', 'xc', 'scf', 'dft-dispersion'],
  },
  {
    id: 'dft-dispersion',
    term: '分散力補正（DFT-D3 / vdW-DF）とハバード U（DFT+U）',
    en: 'Dispersion Correction (DFT-D3) & DFT+U',
    category: 'DFT / 量子化学',
    shortDef: '標準的な半局所 DFT（GGA 等）が苦手とする「長距離ロンドン分散力」と「d/f 電子の自己相互作用誤差（強相関）」を補う 2 大実践補正。',
    detailDef:
      'PBE や B3LYP といった標準汎関数には 2 つの有名な系統誤差があります。第 1 に、非局所電子相関に由来する長距離ファンデルワールス分散力（−C₆/R⁶）が欠落しているため、有機結晶の格子定数、層状物質（グラファイト・MoS₂）の層間距離、分子の物理吸着エネルギーが大きく外れます。これを高速・高精度に補う標準法が Grimme の DFT-D3(BJ) / D4 経験補正や非局所汎関数 vdW-DF です。第 2 に、遷移金属酸化物（NiO, CoO, LiCoO₂ 等）の局在した 3d / 4f 電子では自己相互作用誤差（SIE）により電子が過剰に非局在化し、絶縁体が誤って金属と予測されます。これを局所オンサイト反発項 U_eff = U − J で補正するのが DFT+U（Dudarev 法等）です。',
    mechanism:
      'DFT-D3(BJ) は原子対の配位数依存 C₆/C₈ 係数に Becke-Johnson 減衰関数を掛けた補正エネルギー E_disp を全エネルギーと力へ解析的に足します（追加コストほぼゼロ）。DFT+U は局所射影占有行列 n^σ に対し ½(U−J) Tr[n(1−n)] のペナルティを課し、部分占有（0 < n < 1）を嫌って整数占有（0 または 1）へ局在化させることでバンドギャップと磁気モーメント・酸化還元電位を改善します。',
    practicalTips:
      '①有機分子・高分子・分子結晶・表面吸着・液体の DFT では、PBE 単体ではなく原則 PBE-D3(BJ) または r²SCAN-D3(BJ) を使います。②DFT+U の U_eff 値（例：Materials Project 標準の Fe 5.3 eV, Co 3.32 eV, Ni 6.2 eV 等）を変えると全エネルギー基準がズレるため、異なる U 値間のエネルギー比較や混合相安定性（E_hull）計算では必ず同一条件＋互換性補正（MP2020 等）を守ります。',
    examples:
      'グラフェン・MOF への CO₂ 吸着（PBE-D3(BJ)）、リチウムイオン電池正極 LiNiO₂ / LiFePO₄ の電圧・バンドギャップ計算（GGA+U）。',
    formula: 'E_{\\mathrm{DFT-D3}} = E_{\\mathrm{KS}} - \\sum_{A<B}\\sum_{n=6,8} s_n \\frac{C_n^{AB}}{R_{AB}^n + f(R_0^{AB})^n}, \\qquad E_{U} = \\frac{U_{\\mathrm{eff}}}{2}\\sum_{\\sigma}\\mathrm{Tr}\\!\\left[\\mathbf{n}^\\sigma(\\mathbf{1}-\\mathbf{n}^\\sigma)\\right]',
    formulaNote: '左が DFT-D3(BJ) 分散補正、右が回転不変な Dudarev 型 DFT+U エネルギー補正。',
    relatedIds: ['dft', 'xc', 'ehull', 'basis-set'],
  },
  {
    id: 'aimd-cpmd',
    term: '第一原理分子動力学（BOMD / Car-Parrinello MD）',
    en: 'Ab Initio Molecular Dynamics (BOMD / CPMD)',
    category: 'DFT / 量子化学',
    shortDef: '経験力場を使わず、MD の各ステップで電子状態（DFT）から直接原子力を算出して有限温度ダイナミクスや化学反応を追跡する手法。',
    detailDef:
      '第一原理分子動力学（AIMD）は、古典力場では記述できない化学結合の生成・開裂、プロトン移動（Grotthuss 機構）、電子分極の変化、高温溶融塩・液体金属のダイナミクスを量子力学から直接計算する手法です。毎ステップ SCF を収束させて Born-Oppenheimer 面上の力を求める「BOMD」と、Car & Parrinello（1985）が提案した「仮想電子質量 μ を導入して電子軌道と原子核を同時に時間発展させる CPMD」の 2 大方式があります。',
    mechanism:
      'BOMD はタイムステップ Δt ≈ 0.5–1.0 fs で各時刻に Kohn-Sham 方程式を解き、Hellmann-Feynman の定理から力 F_I = −∂E/∂R_I を得ます。CPMD は仮想ラグランジアンにより電子軌道を断熱的に基底状態近傍へ追従させることで毎ステップの SCF 対角化を回避しますが、仮想運動エネルギーが原子核へ流れ込まないよう小さな Δt（≈ 0.1–0.2 fs）と適切な仮想質量 μ の調整（および金属系での電子熱浴）が必要です。',
    practicalTips:
      'AIMD は O(N³) スケーリングのため、現代でも現実的に扱えるのは「数百原子・数十〜数百 ps」程度が限界です。拡散係数や遅い相転移・ナノ秒スケールの反応統計が欲しい場合は、短時間の AIMD 軌道から教師データを抽出して MLIP（MACE / NequIP / DeePMD）を学習し、大規模・長時間 MD へ橋渡しするのが現在の標準ワークフローです。',
    examples:
      '液体水中のプロトンホッピング、リチウムイオン電池電解液の SEI 初期分解反応、溶融金属・高温シリケート融液の構造解析。代表ソフト：VASP, CP2K, Quantum ESPRESSO, GPAW。',
    formula: 'M_I \\ddot{\\mathbf{R}}_I = -\\nabla_{\\mathbf{R}_I} E_{\\mathrm{KS}}(\\{\\psi_i\\}, \\mathbf{R}), \\qquad \\mu \\ddot{\\psi}_i = -\\frac{\\delta E_{\\mathrm{KS}}}{\\delta \\psi_i^*} + \\sum_j \\Lambda_{ij}\\psi_j',
    formulaNote: 'Car-Parrinello（1985）の結合運動方程式。第 1 式が原子核、第 2 式が直交制約 Λ_ij 付き仮想電子軌道ダイナミクス。',
    relatedIds: ['dft', 'md', 'mlip', 'scf'],
  },

  // ==================== MD / 力場 (4) ====================
  {
    id: 'thermostat-barostat',
    term: '熱浴・圧力浴（Nosé-Hoover / Bussi / Parrinello-Rahman）',
    en: 'Thermostats & Barostats (NVT / NPT Control)',
    category: 'MD / 力場',
    shortDef: 'MD で温度（NVT）や圧力・応力（NPT）を一定に保ちながら、統計力学的に厳密なカノニカル分布・揺らぎを再現する制御アルゴリズム。',
    detailDef:
      '通常のニュートン運動方程式を時間積分すると全エネルギー一定の NVE（ミクロカノニカル）アンサンブルになりますが、実験室は定温（NVT）や定温定圧（NPT）が基本です。初期の Berendsen 熱浴・圧浴は平均温度・平均圧力を素早く目標値へ緩和できる反面、エネルギーや体積の物理的な「揺らぎ（分散）」を人工的に押し潰すため厳密な統計集団を生成しません。そのため本計算（プロダクションラン）では、位相空間拡張に基づく Nosé-Hoover（1984）や確率的速度再スケーリング（Bussi / V-rescale, 2007）、圧浴には非等方セル変形も扱える Parrinello-Rahman（1981）や C-rescale を使うのが鉄則です。',
    mechanism:
      'Nosé-Hoover 熱浴は摩擦変数 ξ を拡張ハミルトニアンに導入して運動エネルギーの偏差に応じて滑らかに加減速します（単一鎖では剛体・調和系でエルゴード性が破れやすいため Nosé-Hoover Chain が推奨されます）。Parrinello-Rahman 圧浴はシミュレーションボックスの格子ベクトル行列 h(t) 自体を力学変数として扱うことで、静水圧だけでなく剪断応力や結晶の多形相転移（セル角度・縦横比の変化）を自然に表現できます。',
    practicalTips:
      '①初期の不安定な構造緩和・平衡化フェーズでは振動しにくい Berendsen または C-rescale / V-rescale で素早く目標 T, P へ近づけ、②物性測定の本番ラン（Production）では必ず V-rescale / Nosé-Hoover ＋ Parrinello-Rahman / C-rescale へ切り替えます。③輸送係数（拡散・粘度）を計算するときは過度な摩擦（Langevin の大きい γ 等）がダイナミクスを歪めるため、弱い結合（大きい τ_T）または NVE を使います。',
    examples:
      'GROMACS の tcoupl = V-rescale + pcoupl = Parrinello-Rahman / C-rescale、LAMMPS の fix npt（Nosé-Hoover + Shinoda-Shiga-Mikami）。',
    formula: '\\dot{\\mathbf{p}}_i = \\mathbf{F}_i - \\xi \\mathbf{p}_i, \\qquad \\dot{\\xi} = \\frac{1}{Q}\\left(\\sum_{i=1}^{N}\\frac{\\mathbf{p}_i^2}{m_i} - N_f k_B T\\right)',
    formulaNote: 'Nosé-Hoover 運動方程式。Q は熱浴の仮想質量（結合時定数 τ_T に対応）、N_f は系の自由度数。',
    relatedIds: ['md', 'ensemble', 'verlet', 'block-averaging'],
  },
  {
    id: 'manybody-potential',
    term: '多体・反応性ポテンシャル（EAM / Tersoff / ReaxFF / Morse）',
    en: 'Many-Body & Reactive Potentials (EAM / Tersoff / ReaxFF)',
    category: 'MD / 力場',
    shortDef: 'Lennard-Jones 等の単純な 2 体和では記述できない金属結合・共有結合の方向性・化学反応（結合組換え）を扱う古典ポテンシャル群。',
    detailDef:
      '単純な 2 体ポテンシャル（Lennard-Jones や Morse）だけでは、金属の弾性定数（コーシー関係 C₁₂ ≠ C₄₄）や表面収縮、あるいは Si・C のダイヤモンド構造（配位数 4 の共有結合方向性）、さらには化学結合の切断・生成を正しく再現できません。これらを解決するため、周囲の電子密度に応じて結合強度が変わる金属用「EAM（Embedded Atom Method）」、結合角・配位数で結合次数が変化する共有結合用「Tersoff / Stillinger-Weber / AIREBO」、そして連続的な結合次数と動的電荷平衡（QEq）により古典 MD で化学反応を直接追跡できる「ReaxFF」が開発されました。',
    mechanism:
      'EAM では各原子エネルギーを 2 体斥力項と「近傍原子が作る背景電子密度 ρ̄_i に埋め込む非線形関数 F(ρ̄_i)」の和で記述するため、表面原子の配位数低下による結合強化を再現できます。ReaxFF は原子間距離から連続結合次数 BO_ij を計算し、結合・角度・二面角項すべてを BO_ij に連動させることで滑らかな結合生成・開裂を実現します。',
    practicalTips:
      '①金属バルク・転位・ナノ粒子には EAM / MEAM、②グラフェン・Si・SiC には Tersoff / AIREBO が非常に高速（数百万原子規模）です。③ReaxFF は反応を追える反面、タイムステップを 0.1–0.25 fs に落とす必要があり、力場パラメータの転用性（Transferability）に厳格な制約があるため、近年は新規反応系では ReaxFF の代わりに DFT 教師データから作る MLIP を採用する流れも急速に広がっています。',
    examples:
      'LAMMPS の pair_style eam/alloy（Al-Cu-Mg 合金）, tersoff（Si/C）, reaxff（燃焼・熱分解・電池界面反応）。MD 体験ラボの「ポテンシャル比較」で LJ / Morse / EAM / Tersoff の違いを確認できます。',
    formula: 'E_{\\mathrm{EAM}} = \\sum_i F_i\\!\\left(\\sum_{j\\neq i} \\rho_j(r_{ij})\\right) + \\frac{1}{2}\\sum_{i\\neq j} \\phi_{ij}(r_{ij})',
    formulaNote: 'EAM ポテンシャル。埋め込み関数 F_i の非線形性により多体効果（配位数依存の結合強度）を取り込む。',
    relatedIds: ['lj', 'forcefield', 'md', 'mlip', 'qeq'],
  },
  {
    id: 'ms-cg',
    term: 'ボトムアップ粗視化（MS-CG / Force Matching・IBI）',
    en: 'Bottom-Up Coarse-Graining (MS-CG / Force Matching & IBI)',
    category: 'MD / 力場',
    shortDef: '全原子 MD の軌道・力データから統計力学的に整合な粗視化有効ポテンシャル（PMF）を体系的に導出するボトムアップ手法群。',
    detailDef:
      'Martini のような実験分配係数に基づく「トップダウン粗視化」に対し、「ボトムアップ粗視化（Bottom-up CG）」は特定の全原子（AA）MD 参照軌道の構造分布・力分布を統計力学的に厳密に再現する粗視化ポテンシャル U_CG(R) を構成します。代表手法が、Izvekov & Voth（2005）の「MS-CG（Multiscale Coarse-Graining / Force Matching）」、相対エントロピー最小化（Shell, 2008）、および動径分布関数 g(r) を反復一致させる「IBI（Iterative Boltzmann Inversion）」です。',
    mechanism:
      '理想的な粗視化ポテンシャルは、消去された原子自由度を積分した多体平均力ポテンシャル（PMF）W(R) = −k_B T ln p_R(R) です。MS-CG は変分原理に基づき、全原子系で粗視化ビーズ I に働く瞬時合力 f_I(r) と粗視化モデル力 F_I(R) の二乗誤差 χ² = ⟨∑‖F_I(M(r)) − f_I(r)‖²⟩ を最小化することで、有限基底で展開した最適な多体 PMF 近似を直接学習します（近年はニューラルネットを使う CGNet / ML-CG へ発展）。',
    practicalTips:
      'Noid（2013）が総括した「表現可能性（Representability）と転用性（Transferability）のジレンマ」が最大の落とし穴です。ある温度・濃度・圧力で厳密に構造を一致させたボトムアップ CG ポテンシャルは、熱力学的圧力やエントロピーがズレたり、別温度・別濃度へ転用すると精度が落ちたりします。圧力補正項の追加や、用途に応じたトップダウン（Martini）との使い分けが重要です。',
    examples:
      '特定高分子メルトの精密構造再現（VOTCA, OpenMSCG）、生体膜・タンパク質複合体の統計力学的粗視化、深層学習ベースの CG ポテンシャル（CGNet）。',
    formula: '\\chi^2[\\mathbf{F}] = \\frac{1}{3N_{\\mathrm{CG}}} \\left\\langle \\sum_{I=1}^{N_{\\mathrm{CG}}} \\left\\| \\mathbf{F}_I\\!\\left(\\mathbf{M}(\\mathbf{r})\\right) - \\mathbf{f}_I(\\mathbf{r}) \\right\\|^2 \\right\\rangle_{\\mathrm{AA}}',
    formulaNote: 'MS-CG（フォースマッチング）の変分汎関数。厳密解は多体 PMF の負の勾配に一致する。',
    relatedIds: ['cgmd', 'backmapping', 'dpd', 'rdf'],
  },
  {
    id: 'backmapping',
    term: 'バックマッピング（Backmapping / 逆粗視化）',
    en: 'Backmapping (Reverse Coarse-Graining)',
    category: 'MD / 力場',
    shortDef: '粗視化 MD（CG-MD）でマイクロ秒かけて得た平衡自己組織化構造を、再び全原子（AA）解像度へ復元して精密解析するマルチスケール接続技術。',
    detailDef:
      '粗視化 MD（Martini 等）は、脂質二重膜へのタンパク質挿入・ミセル形成・高分子相分離といったマイクロ秒〜ミリ秒の遅い大規模構造形成を圧倒的な速度で平衡化できます。しかし水素結合ネットワーク、厳密な配位構造、精密な電子状態（DFT）や結合自由エネルギーを評価するには全原子解像度が必要です。バックマッピング（逆粗視化）は、CG ビーズ座標の内部へ元の全原子座標を再配置・緩和することで、CG の大スケール探索力と AA の化学精度を「いいとこ取り」する標準ブリッジ手法です。',
    mechanism:
      '一般に 3 段階で実行します：①幾何学的マッピングテンプレート（例：initram.sh / backward.py / CG2AT）で各 CG ビーズ位置に全原子フラグメントを初期配置、②原子同士の深刻な重なり（立体衝突）をソフトコア・ポテンシャルを用いたエネルギー最小化で解消、③位置拘束（Position Restraints）を段階的に弱めながら短時間の全原子 NVT/NPT-MD で局所水素結合・側鎖配向を緩和させます。',
    practicalTips:
      'バックマッピング直後の構造は必ず局所的な原子重なりや不自然な環の貫通（Ring Piercing：芳香環を他の鎖が突き抜けるエラー）を含むことがあります。いきなり通常 2 fs で全原子 MD を走らせると LINCS 警告で即爆発するため、必ず「ソフトコア EM → 通常 EM → 0.5–1 fs 位置拘束 NVT」の段階緩和を踏み、環の貫通がないか可視化確認します。',
    examples:
      'Martini 3 で 10 μs 自己組織化させた脂質ナノ粒子（LNP）や界面活性剤ミセルを CHARMM36m / OPLS-AA 全原子モデルへ変換し、水和殻や薬物放出界面を精密解析。',
    formula: '\\mathbf{R}_{\\mathrm{CG}}(t_{\\mathrm{eq}}) \\;\\xrightarrow{\\text{Template + Soft-core EM}}\\mathbf{r}_{\\mathrm{AA}}^{(0)} \\;\\xrightarrow{\\text{Restrained AA-MD}}\\mathbf{r}_{\\mathrm{AA}}^{\\mathrm{relaxed}}',
    formulaNote: '多対一写像 M の逆問題（一対多復元）であるため、局所自由度は短時間 AA-MD で熱平衡化させて補う。',
    relatedIds: ['cgmd', 'ms-cg', 'md', 'forcefield'],
  },

  // ==================== 統計力学 / MC (3) ====================
  {
    id: 'kmc-gillespie',
    term: '速度論的モンテカルロ（kMC / BKL法）と Gillespie アルゴリズム',
    en: 'Kinetic Monte Carlo (kMC / BKL) & Gillespie Algorithm',
    category: '統計力学 / MC',
    shortDef: '素過程の遷移速度定数リストから「次に起きるイベント」と「物理的経過時間 Δt」を確率的にサンプリングし、秒〜時間スケールの希少事象を追跡する手法。',
    detailDef:
      'MD はフェムト秒刻みで原子振動を追うため、活性化障壁が高い表面拡散・触媒反応・結晶成長・欠陥移動（1 回起きるのにミリ秒〜秒かかる希少事象）を直接観測できません。Bortz, Kalos & Lebowitz（1975）の棄却なしアルゴリズム（BKL法 / n-fold way）に起源を持つ速度論的モンテカルロ（kMC）と、連成化学反応ネットワークへ厳密定式化した Gillespie（1977）アルゴリズムは、高速振動を飛ばして「次の反応イベントが起きる瞬間」へ一気に時間を進めることで、ミリ秒〜時間スケールの非平衡動力学を厳密にシミュレートします。',
    mechanism:
      '現在の状態から起こりうる全素過程 j = 1, ..., M の遷移速度 k_j（DFT+NEB＋Eyring TST から事前算出）の総和 R_tot = ∑ k_j を計算します。一様乱数 u₁ ∈ (0, 1] で累積和からイベント m を確率 k_m / R_tot で必ず 1 つ採択（棄却なし！）し、第 2 の乱数 u₂ ∈ (0, 1] からポアソン過程の待機時間 Δt = −(ln u₂) / R_tot だけ実時計を進めます。',
    practicalTips:
      '①kMC の精度は「事前に作成したイベントカタログ（素過程リスト）の網羅性」と「各障壁 ΔG‡ の精度」に完全に依存します。もし重要な副反応や協奏拡散経路を見落とすと誤った機構になります（未知経路を自動探索する適応型 kMC [aKMC] もあります）。②非常に速い可逆反応（例：表面高速拡散）と遅い律速反応が混在する「硬い（Stiff）系」では計算が高速往復に占有されるため、時間スケール分離や準平衡近似が必要です。',
    examples:
      '不均一触媒のターンオーバー頻度（TOF）と被覆率予測（Zacros, kmos）、薄膜蒸着・エピタキシャル結晶成長、電池電極の樹枝状析出、細胞内生化学反応ネットワーク（Gillespie SSA）。',
    formula: 'R_{\\mathrm{tot}} = \\sum_{j=1}^{M} k_j, \\qquad P(m) = \\frac{k_m}{R_{\\mathrm{tot}}}, \\qquad \\Delta t = -\\frac{\\ln u_2}{R_{\\mathrm{tot}}} \\;\\; (u_2 \\sim U(0,1])',
    formulaNote: '全遷移速度の和 R_tot が小さい（障壁が高い）ほど 1 ステップの経過時間 Δt が自動的に大きく伸び、希少事象を効率追跡できる。',
    relatedIds: ['mc', 'eyring-tst', 'neb', 'wang-landau'],
  },
  {
    id: 'wang-landau',
    term: 'Wang-Landau 法と状態密度 g(E) サンプリング',
    en: 'Wang-Landau Sampling & Density of States g(E)',
    category: '統計力学 / MC',
    shortDef: 'エネルギー空間上で平坦なヒストグラムを描くランダムウォークを行い、温度非依存の状態密度 g(E) を直接求める拡張アンサンブル MC 法。',
    detailDef:
      '通常の Metropolis 法は特定温度 T でのボルツマン分布しかサンプリングできず、1 次相転移（潜熱障壁）やスピングラス・タンパク質折り畳みのような深いエネルギー谷に閉じ込められやすい弱点があります。Wang & Landau（2001）が提案した Wang-Landau 法は、遷移確率を 1/g(E) に比例させることでエネルギー全域を一様（フラット）に探索しながら状態密度 g(E) を逐次推定し、1 回の計算から「任意の温度における自由エネルギー・エントロピー・比熱・相転移点」を一挙に算出できます。',
    mechanism:
      '初期値 g(E) = 1 から開始し、状態 E₁ → E₂ の遷移を min[1, g(E₁)/g(E₂)] で採択します。訪問したエネルギービン E の推定値を修正因子 f（初期 f = e）で g(E) ← g(E)·f（実装上は対数 S(E) = ln g(E) ← S(E) + ln f）と更新し、訪問ヒストグラム H(E) が十分平坦（例：最小値が平均の 80% 以上）になったら H(E) をリセットし f ← √f へ縮小します。f → 1（例：ln f < 10⁻⁸）まで反復すると真の状態密度に収束します。',
    practicalTips:
      '①更新中に詳細釣り合い条件がわずかに破れるため、最終段階で f を十分小さくするか、収束後の g(E) を固定したマルチカノニカル生産ランで検証します。②エネルギー範囲が広い大規模系では、全エネルギー領域を重複のある複数ウィンドウに分割して並列実行し、最後に接ぎ合わせるレプリカ交換 Wang-Landau（REWL）が非常に有効です。',
    examples:
      '2D/3D イジング・Potts モデルの 1 次/2 次相転移精密解析、高分子のコイル-グロビュール転移、合金の規則-不規則相図計算。',
    formula: 'P(E_1 \\to E_2) = \\min\\!\\left(1,\\, \\frac{g(E_1)}{g(E_2)}\\right), \\qquad Z(T) = \\sum_{E} g(E)\\, e^{-E / k_B T}',
    formulaNote: '状態密度 g(E) さえ求まれば、分配関数 Z(T) を通じて全温度域の熱力学量（F, S, U, C_V）が即座に解析計算できる。',
    relatedIds: ['mc', 'ising', 'ensemble', 'metadynamics'],
  },
  {
    id: 'block-averaging',
    term: 'ブロック平均法と統計的非効率 g（自己相関時間 τ）',
    en: 'Block Averaging & Statistical Inefficiency g',
    category: '統計力学 / MC',
    shortDef: 'MD / MC 時系列データの時間相関を正しく考慮し、過小評価のない真の統計誤差（エラーバー）を算出するデータ解析の基本手法。',
    detailDef:
      'MD や MC で毎ステップ記録したエネルギー・圧力・密度などの時系列データは、隣り合うフレーム同士が強く相関（自己相関）しています。もし N 点のデータを独立標本と誤認して素朴な標準誤差 s/√N を計算すると、真のエラーバーを数倍〜数十倍も過小評価してしまい、論文や研究報告で「有意差がある」と誤判定する原因になります。Flyvbjerg & Petersen（1989）のブロック平均法は、時系列を長さ B のブロックに分割して各ブロック平均の分散を調べることで、相関の影響を排除した厳密な誤差を算出します。',
    mechanism:
      '自己相関時間 τ_corr を持つ長さ N の時系列では、真に独立な有効サンプル数は N_eff = N / g（統計的非効率 g = 1 + 2τ_corr/Δt）へ減少します。ブロックサイズ B を 1, 2, 4, 8, ... と倍増させながらブロック平均の標準誤差 SE(B) をプロットすると、B ≫ τ_corr で SE(B) が平坦（プラトー）に収束し、そのプラトー値が真の標準誤差を与えます。',
    practicalTips:
      '①まず平衡化前の過渡領域（Burn-in / Equilibration）を確実に切り捨てます（pymbar の detectEquilibration 等が便利）。②ブロック平均プロットでプラトーが現れず右肩上がりが止まらない場合は「計算時間自体が系の最遅緩和時間より短い（サンプリング不足）」という決定的な警告サインです。③誤差評価には可能なら初期速度・初期配置の異なる 3〜5 本の独立ランも併用します。',
    examples:
      'GROMACS の gmx analyze -ee（誤差推定）、pymbar.timeseries.statisticalInefficiency、自由エネルギー差・拡散係数・密度の信頼区間報告。基礎数学＆統計ラボでブロック平均プラトーを実体験できます。',
    formula: 'g = 1 + 2\\sum_{k=1}^{\\infty} C(k) \\approx 1 + \\frac{2\\tau_{\\mathrm{corr}}}{\\Delta t}, \\qquad \\mathrm{SE}_{\\mathrm{true}} = \\sqrt{\\frac{g\\,\\sigma^2}{N}} = \\frac{\\sigma}{\\sqrt{N_{\\mathrm{eff}}}}',
    formulaNote: 'C(k) は正規化自己相関関数、g ≥ 1 が統計的非効率、N_eff = N/g が実質的な独立サンプル数。',
    relatedIds: ['md', 'mc', 'ensemble', 'thermostat-barostat'],
  },

  // ==================== 反応経路・自由エネルギー面・PIML・基礎数理 (10) ====================
  {
    id: 'eyring-tst',
    term: '遷移状態理論（Eyring-Polanyi TST）と透過係数 κ',
    en: 'Transition State Theory (Eyring-Polanyi) & Transmission Coefficient',
    category: '基礎数理・最適化・発展',
    shortDef: 'ポテンシャルエネルギー面上の 1 次鞍点（活性化錯合体）の活性化自由エネルギー ΔG‡ から絶対反応速度定数 k(T) を算出する基本理論。',
    detailDef:
      'Eyring（1935）が定式化した遷移状態理論（TST）は、DFT や CI-NEB で計算したミクロな活性化障壁と、実験室で測定されるマクロな反応速度定数 k(T) を直接結びつける最重要方程式です。反応物と遷移状態（活性錯合体：反応座標方向だけ曲率が負＝虚振動が厳密に 1 つ）の間の準平衡を仮定し、熱エネルギー因子 k_B T / h と活性化自由エネルギー ΔG‡ = ΔH‡ − TΔS‡ から反応速度を予測します。',
    mechanism:
      '室温 298 K において k_B T / h ≈ 6.2 × 10¹² s⁻¹ であり、ΔG‡ がわずか 1.36 kcal/mol（≈ 5.7 kJ/mol ≈ 0.059 eV）変わるだけで反応速度定数 k はちょうど 10 倍変化します！この指数関数的感度こそが、触媒・反応計算で化学精度（1 kcal/mol 以内）が切望される根本理由です。',
    practicalTips:
      '①0 K の電子エネルギー障壁 ΔE‡ だけで済ませず、必ず調和振動解析から零点エネルギー（ZPE）と有限温度のエンタルピー・エントロピー（特に気相→吸着や 2 分子会合では ΔS‡ が大きく効く）を加えて ΔG‡ を評価します。②標準の κ = 1 は「鞍点を超えた軌道は決して戻らない（no-recrossing）」仮定であり、溶媒摩擦が強い凝縮相や平坦な障壁では κ < 1、低温でのプロトン移動など量子トンネル効果が効く系では Wigner / Eckart 補正により κ > 1 となります。',
    examples:
      'DFT + CI-NEB + 振動解析による触媒反応速度・選択性予測、kMC 素過程速度定数テーブルの作成、実験アレニウス・アイリングプロットとの照合。',
    formula: 'k(T) = \\kappa \\frac{k_B T}{h} \\exp\\!\\left(-\\frac{\\Delta G^\\ddagger}{RT}\\right) = \\kappa \\frac{k_B T}{h} \\exp\\!\\left(\\frac{\\Delta S^\\ddagger}{R}\\right) \\exp\\!\\left(-\\frac{\\Delta H^\\ddagger}{RT}\\right)',
    formulaNote: 'k_B はボルツマン定数、h はプランク定数、κ は透過係数、ΔG‡ は活性化自由エネルギー。',
    relatedIds: ['neb', 'kmc-gillespie', 'umbrella-sampling', 'metadynamics'],
  },
  {
    id: 'umbrella-sampling',
    term: 'アンブレラサンプリングと WHAM / MBAR',
    en: 'Umbrella Sampling & WHAM / MBAR',
    category: '基礎数理・最適化・発展',
    shortDef: '反応座標に沿って複数の調和拘束ウィンドウを敷き詰め、高障壁領域を強制サンプリングした後に厳密リウェイティングで自由エネルギー曲線（PMF）を復元する定番法。',
    detailDef:
      '通常の MD / MC では、活性化障壁（ΔF‡ ≫ k_B T）の頂上付近はボルツマン確率 exp(−βΔF) が極小となるため事実上一度も訪れず、自由エネルギープロファイル（PMF）を計算できません。Torrie & Valleau（1977）が提案したアンブレラサンプリングでは、反応座標 s 上に等間隔のウィンドウ中心 s_k を設定し、各ウィンドウに調和ばねバイアス w_k(s) = ½ κ_k (s − s_k)² を掛けて並列 MD を実行した後、全ウィンドウのヒストグラムを WHAM（Weighted Histogram Analysis Method）やビン不要の MBAR（Multistate Bennett Acceptance Ratio）で統計最適に統合して元のバイアスなし自由エネルギー F(s) を復元します。',
    mechanism:
      '各ウィンドウは独立に並列実行できるため、スーパーコンピュータやマルチ GPU で高い並列効率を発揮します。隣接するウィンドウ k と k+1 のサンプリング分布 P_k(s) が十分に重なり合っていることで、各ウィンドウ間の未知の自由エネルギーオフセット定数 C_k を自己無撞着に決定できます。',
    practicalTips:
      '①必ず全ウィンドウの反応座標ヒストグラムを重ね描きし、隣同士に明確な重なり（Overlap）があることを確認します。隙間があると PMF に偽の段差や誤差が生じます（その隙間だけ追加ウィンドウを挿入すれば修復可能）。②選んだ反応座標 s と直交する方向に「遅い隠れ自由度」（溶媒の再配向や環の反転など）があると、初期構造に依存したヒステリシスが生じるため、ウィンドウ間のレプリカ交換（H-REMD / Umbrella Exchange）が有効です。',
    examples:
      '脂質二重膜を透過する薬物・水分子の PMF、リガンド-タンパク質結合自由エネルギー、固体界面のイオン脱溶媒和障壁（PLUMED + GROMACS / LAMMPS）。',
    formula: 'w_k(s) = \\frac{1}{2}\\kappa_k (s - s_k)^2, \\qquad F_k(s) = -k_B T \\ln P_k^b(s) - w_k(s) + C_k',
    formulaNote: '各ウィンドウ k のバイアス下分布 P_k^b(s) からバイアス w_k(s) を差し引き、WHAM / MBAR でオフセット C_k を最適接続する。',
    relatedIds: ['metadynamics', 'eyring-tst', 'neb', 'md'],
  },
  {
    id: 'metadynamics',
    term: 'メタダイナミクス（Well-Tempered MetaD）と集団変数（CV）',
    en: 'Metadynamics (WT-MetaD) & Collective Variables',
    category: '基礎数理・最適化・発展',
    shortDef: '集団変数（CV）空間で過去に通った谷へガウス型バイアスの「砂」を徐々に積み上げ、自律的に障壁を越えて多次元自由エネルギー面を探索する手法。',
    detailDef:
      'Laio & Parrinello（2002）が考案したメタダイナミクス（MetaD）は、反応経路の全体像を事前に知らなくても、選んだ少数の集団変数（Collective Variables: CV, 例：結合距離・配位数・二面角）の空間上で履歴依存の反発ガウス丘を一定周期 τ_G で投下し続けることで、深い自由エネルギーの谷を自律的に埋めて脱出・探索する強化サンプリング法です。現在は、バイアス蓄積に応じて丘の高さを指数減衰させ、オーバーフィリングを防ぎつつ厳密収束させる「Well-Tempered Metadynamics（WT-MetaD, Barducci et al., 2008; Bussi & Laio, 2020）」が標準です。',
    mechanism:
      'WT-MetaD ではバイアス因子 γ = (T + ΔT)/T を設定し、既にバイアス V が溜まった領域ほど新たなガウス高さを w(t) = w₀ exp(−V/(k_B ΔT)) へ減衰させます。十分長時間後、最終バイアス V*(s) は真の自由エネルギー面と厳密に F(s) = −[γ/(γ−1)] V*(s) で関係づけられ、CV の実効温度が γT に引き上げられた滑らかな拡散探索が実現します。',
    practicalTips:
      '①最大の成功要因は「すべての遅い遷移モードを分離できる適切な CV 設計（通常 1〜3 次元）」です。遅い自由度を取りこぼすと状態間の往復（Recrossing）が起きず、見かけ上収束した偽の FES とヒステリシスが生じます。②収束判定は「CV 時系列が反応物⇄生成物間を何度も往復しているか」と「時間経過に伴う自由エネルギー差 ΔF(t) が平坦に収束しているか」の 2 点で必ず確認します。',
    examples:
      'ペプチドの配座自由エネルギー面（φ, ψ）、結晶核生成・多形転移、触媒反応の有限温度自由エネルギー障壁（PLUMED + GROMACS / CP2K / LAMMPS）。',
    formula: 'w(t) = w_0 \\exp\\!\\left(-\\frac{V(\\mathbf{s}(t), t)}{k_B \\Delta T}\\right), \\qquad F(\\mathbf{s}) = -\\frac{\\gamma}{\\gamma - 1} V^*(\\mathbf{s}) + C \\quad \\left(\\gamma = \\frac{T+\\Delta T}{T}\\right)',
    formulaNote: 'Well-Tempered MetaD の減衰則と自由エネルギー復元式。γ → ∞ が標準（非減衰）MetaD、γ → 1 が非バイアス通常 MD に一致。',
    relatedIds: ['umbrella-sampling', 'eyring-tst', 'neb', 'wang-landau'],
  },
  {
    id: 'lagaris-hard-bc',
    term: 'ハード境界条件（Lagaris 試行解）とソフト制約',
    en: 'Hard Boundary Constraints (Lagaris Trial Solution) vs. Soft Penalties',
    category: '基礎数理・最適化・発展',
    shortDef: '境界条件をペナルティ損失（ソフト制約）で近似するのではなく、距離関数と NN の積によりネットワーク構造自体で厳密に 0 誤差で満たす PIML の原理。',
    detailDef:
      'Lagaris, Likas & Fotiadis（1998）は、現代の PINN より約 20 年前にニューラルネットで ODE / PDE を解く枠組みを確立し、試行解 Ψ_t(x) を「初期・境界条件（IC/BC）を厳密に満たす固定項 A(x)」と「境界上で厳密にゼロとなる距離関数 D(x) × NN 出力 N(x; θ)」の和として構成しました。標準 PINN のようなソフト制約（損失関数へのペナルティ加算）では PDE 損失と BC 損失が競合して境界誤差が残るのに対し、ハード制約では制約付き最適化を制約なし最小化へ帰着させ、境界誤差を常に機械精度ゼロへ固定できます。',
    mechanism:
      'たとえば区間 [0, 1] の 1D 境界値問題 u(0) = u₀, u(1) = u₁ では、Ψ_t(x) = (1−x)u₀ + x u₁ + x(1−x)N(x; θ) とおくだけで、パラメータ θ がどんな値であっても境界条件が 100% 自動満足されます。2D 単位正方形 [0,1]² でも x(1−x)y(1−y) を掛けるだけで全 4 辺の Dirichlet 境界を厳密拘束できます。',
    practicalTips:
      '矩形・円柱・球など解析的に距離関数を書ける形状では、ハード境界条件を導入するだけで標準 PINN の勾配不均衡が劇的に解消し、収束速度と精度が桁違いに向上します。一方、複雑な CAD 非構造形状や混合 Robin/Neumann 境界では距離関数を解析構成しにくいため、R-function / SDF（符号付き距離場）による近似距離関数や、適応重み付きソフト制約と組み合わせて使います。',
    examples:
      'Lagaris et al.（1998）2D Poisson 方程式ベンチマーク、DeepXDE の output_transform、ハード制約型物理ネット（PCNN）。PIML 体験ラボでソフト vs ハード BC の差を直接比較できます。',
    formula: '\\Psi_t(\\mathbf{x}; \\theta) = A(\\mathbf{x}) + D(\\mathbf{x})\\, N(\\mathbf{x}; \\theta), \\qquad \\left.D(\\mathbf{x})\\right|_{\\partial\\Omega} = 0',
    formulaNote: 'A(x) が境界条件を満たし、距離関数 D(x) が境界 ∂Ω 上でゼロとなるため、任意の重み θ に対し境界条件が厳密成立する。',
    relatedIds: ['pinns', 'gradient-pathology', 'hnn', 'fem'],
  },
  {
    id: 'gradient-pathology',
    term: 'PINN の勾配フロー病理と適応重み付け（Wang et al.）',
    en: 'PINN Gradient Flow Pathology & Adaptive Loss Weighting',
    category: '基礎数理・最適化・発展',
    shortDef: 'PINN 訓練中に PDE 残差の勾配が境界・初期条件の勾配を桁違いに圧倒し、物理的に誤った自明解へ潰れる最適化の失敗現象とその対策。',
    detailDef:
      '標準的な PINN（固定重み λ = 1）では、単純な 2D Helmholtz 方程式や高移流問題でさえ「PDE 残差損失は 10⁻⁵ まで下がったのに解が境界条件を無視した平坦な偽解（u ≈ 0）に潰れる」現象が多発します。Wang, Teng & Perdikaris（2021）は、勾配フローのヤコビアン固有値スペクトル（数値的硬さ：Stiffness）と逆伝播勾配ヒストグラムを解析し、高階微分を含む L_PDE の勾配ノルムが L_BC の勾配を数桁圧倒してしまう「勾配不均衡病理」が失敗の本質であることを解明しました。',
    mechanism:
      '解決策として Wang らは①訓練中の勾配統計量から境界損失の重み λ_i を動的に引き上げる「学習率アニーリング（Adaptive Weighting）」と、②入力を 2 つのエンコーダ U, V へ射影して各隠れ層で乗法的ゲーティングを行う「改良 MLP アーキテクチャ」を提案し、Helmholtz / Klein-Gordon 方程式の誤差を 50〜100 倍低減しました。さらに Krishnapriyan ら（2021）が示した強移流失敗にはカリキュラム学習や時間分割（seq2seq / Causal Training）が有効です。',
    practicalTips:
      'PINN が学習失敗したとき、いきなりネットワークを深く大きくしても改善しないことが大半です。まずは①座標・物理量の無次元化、②損失各項の勾配ノルム比の監視と適応重み付け（または NTK 重み付け）、③可能な範囲でのハード境界条件導入、④Adam 粗学習＋L-BFGS 精密仕上げ、⑤高周波解には Fourier Feature 埋め込み、の 5 点を点検します。',
    examples:
      '2D Helmholtz 方程式、1D 強移流（β = 30）方程式、反応拡散系。PIML 体験ラボの「勾配病理＆修復」モードで固定重みの崩壊と適応重みの修復を観察できます。',
    formula: '\\hat{\\lambda}_i = \\frac{\\max_\\theta \\left|\\nabla_\\theta \\mathcal{L}_r(\\theta)\\right|}{\\mathrm{mean}_\\theta \\left|\\nabla_\\theta \\mathcal{L}_i(\\theta)\\right|}, \\qquad \\lambda_i^{(t+1)} = (1-\\alpha)\\lambda_i^{(t)} + \\alpha \\hat{\\lambda}_i',
    formulaNote: 'Wang et al.（2021）の適応重み更新式。移動平均 α で平滑化しながら PDE 勾配と境界勾配のスケールを均衡化する。',
    relatedIds: ['pinns', 'lagaris-hard-bc', 'condition-number', 'adam-sgd'],
  },
  {
    id: 'hnn',
    term: 'ハミルトニアン・ニューラルネットワーク（HNN）',
    en: 'Hamiltonian Neural Networks (HNN)',
    category: '基礎数理・最適化・発展',
    shortDef: '状態の時間微分を直接回帰する代わりにスカラー量「ハミルトニアン H_θ(q, p)」を学習し、シンプレクティック勾配によりエネルギー保存則を構造的に厳密保証する PIML 手法。',
    detailDef:
      '通常のニューラルネットワークでばね-質量系や単振り子・二体問題の軌道 (q̇, ṗ) を学習させると、1 ステップの予測誤差は小さくても、長時間ロールアウトすると位相空間で軌道が内側へ渦巻き崩壊したり発散したりしてエネルギー保存則が破綻します。Greydanus, Dzamba & Yosinski（2019）が提案した HNN は、ネットワーク出力を単一スカラー H_θ(q, p) に限定し、自動微分からハミルトンの正準方程式に従って時間微分を算出する帰納バイアスを埋め込むことで、長期予測のエネルギー誤差を数百〜千倍以上改善しました。',
    mechanism:
      '正準座標 q と正準運動量 p を入力して H_θ(q, p) を出力し、dq/dt = ∂H_θ/∂p, dp/dt = −∂H_θ/∂q の二乗誤差で学習します。ベクトル場が常にハミルトニアンの等高線に接する（発散ゼロ＝リュービルの定理を厳密充足）ため、シンプレクティック積分器と組み合わせることで長期にわたりエネルギーが保存されます。',
    practicalTips:
      '①HNN には正準座標 (q, p) が必要です。一般化座標と速度 (q, q̇) しか得られない系には Lagrangian Neural Networks（LNN, Cranmer et al., 2020）を使います。②摩擦・粘性・外部駆動などの散逸がある非保存系に純粋 HNN を強制すると逆に破綻するため、保存項と散逸項を分離した Dissipative HNN / Port-Hamiltonian NN へ拡張します。',
    examples:
      '理想ばね・単振り子・二体重力問題（エネルギー MSE 約 450〜1,600 倍改善）、分子動力学のサロゲート軌道予測。PIML 体験ラボで MLP の渦巻き崩壊 vs HNN の閉軌道を比較できます。',
    formula: '\\mathcal{L}_{\\mathrm{HNN}} = \\left\\|\\frac{\\partial H_\\theta}{\\partial \\mathbf{p}} - \\dot{\\mathbf{q}}\\right\\|_2^2 + \\left\\|-\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}} - \\dot{\\mathbf{p}}\\right\\|_2^2',
    formulaNote: 'スカラー場 H_θ のシンプレクティック勾配を観測時間微分へ適合させることで、dH_θ/dt ≡ 0 が構造的に保証される。',
    relatedIds: ['pinns', 'sindy', 'verlet', 'lagaris-hard-bc'],
  },
  {
    id: 'sindy',
    term: 'SINDy（スパース非線形力学系同定）',
    en: 'Sparse Identification of Nonlinear Dynamical Systems',
    category: '基礎数理・最適化・発展',
    shortDef: '多項式や三角関数の候補ライブラリからスパース回帰（STLSQ）でごく少数の活性項だけを抽出し、観測データから解釈可能な支配微分方程式を直接発見する手法。',
    detailDef:
      'ブラックボックスな深層学習は予測はできても「背後にある物理法則の数式」を教えてくれません。Brunton, Proctor & Kutz（2016）が提案した SINDy は、「現実の物理法則の多くは広大な非線形関数空間の中でごく少数の項のみで構成される（スパース性）」という原理に着目し、状態スナップショット行列 X と時間微分 Ẋ から候補関数ライブラリ Θ(X) を作り、逐次閾値最小二乗法（STLSQ）や L1 正則化で不要項を 0 に落とすことで、人間が読める記号的微分方程式をデータから自動発見します。',
    mechanism:
      '候補ライブラリ Θ(X) = [1, X, X², X³, ..., sin(X), cos(X)] に対し線形回帰 Ẋ ≈ Θ(X) Ξ を解いた後、絶対値が閾値 λ 未満の係数 ξ_ij を強制的に 0 にして残りの活性項だけで再回帰する操作（STLSQ）を数回反復します。Lorenz カオス系では真の係数を 0.03% 以内の誤差で復元し、2D 円柱周り流体からはスロー多様体上の 2 次非線形縮約モデルを自動抽出しました。',
    practicalTips:
      '①最大の弱点は「観測ノイズの数値微分による増幅」です。生データの単純差分では偽の高次項が大量発生するため、全変動正則化（TVR）微分・Savitzky-Golay 平滑化、あるいは微分を避ける弱形式（Weak SINDy）が不可欠です。②データが定常軌道・リミットサイクル上だけに偏ると過渡ダイナミクスが見えず誤同定するため、十分な励起（過渡軌道）を含むデータを用意します。',
    examples:
      'Lorenz 方程式・流体縮約モデル（Hopf 標準形）の発見、化学反応速度式の自動抽出、PySINDy ライブラリ。PIML 体験ラボでノイズと閾値 λ による方程式発見を体験できます。',
    formula: '\\dot{\\mathbf{X}} = \\mathbf{\\Theta}(\\mathbf{X})\\,\\mathbf{\\Xi} + \\eta \\mathbf{Z}, \\qquad \\min_{\\boldsymbol{\\xi}_k} \\left\\|\\dot{\\mathbf{X}}_k - \\mathbf{\\Theta}(\\mathbf{X})\\boldsymbol{\\xi}_k\\right\\|_2^2 + \\lambda \\|\\boldsymbol{\\xi}_k\\|_0',
    formulaNote: 'Θ(X) は候補基底関数ライブラリ、Ξ はスパースな係数行列（大半の成分が厳密にゼロ）。',
    relatedIds: ['l1-elasticnet', 'hnn', 'pinns', 'pod-rom'],
  },
  {
    id: 'condition-number',
    term: '条件数 κ(A) と線形方程式・最適化の数値安定性',
    en: 'Condition Number κ(A) & Numerical Conditioning',
    category: '基礎数理・最適化・発展',
    shortDef: '線形連立方程式 Ax = b の入力誤差が解 x へ最大何倍に増幅されうるかを示す指標（最大・最小特異値比 σ_max / σ_min）。悪条件は計算発散・収束停滞の元凶。',
    detailDef:
      'FEM の剛性行列 Ku = f、DFT の SCF 混合、多項式回帰の正規方程式 XᵀXw = Xᵀy、そして PINN やニューラルネットの勾配降下法まで、あらゆるシミュレーションと機械学習の収束速度と精度を背後で支配しているのが「条件数 κ(A)」です。κ(A) ≈ 1 なら球状に整った良条件問題で反復法が数回で収束しますが、κ(A) が 10⁸〜10¹⁵ の「悪条件（Ill-conditioned）」になると、わずかな丸め誤差が解を破壊し、勾配降下法は細長い谷壁をジグザグ往復して収束が止まります。',
    mechanism:
      '正則行列 A の 2-ノルム条件数は最大特異値と最小特異値の比 κ₂(A) = σ_max(A) / σ_min(A)（対称正定値なら最大・最小固有値比 λ_max / λ_min）です。倍精度浮動小数点（有効約 16 桁）では、条件数 κ ≈ 10^k に対して解の有効桁数がおよそ k 桁失われます。最急降下法の収束率は (κ−1)/(κ+1)、共役勾配法（CG）は (√κ−1)/(√κ+1) に依存します。',
    practicalTips:
      '悪条件を劇的に改善する 4 大処方箋：①物理変数・入力特徴量の「無次元化・標準化（StandardScaler）」（単位が 10⁻⁹ m と 10⁶ Pa のまま混在すると κ が爆発します）、②FEM での「予条件付け（AMG / ILU）」とメッシュ歪度改善、③線形回帰での「L2 正則化（Ridge：対角に λI を足して最小固有値を底上げ）」、④最適化での 2 階曲率補正（BFGS / Newton 法）。',
    examples:
      '高アスペクト比 FEM メッシュによる GMRES 不収束、多重共線性のある MI 記述子での回帰係数暴走、PINN のスティッフ勾配フロー。基礎数学＆統計ラボで条件数と最適化軌跡を体験できます。',
    formula: '\\kappa_2(\\mathbf{A}) = \\|\\mathbf{A}\\|_2 \\|\\mathbf{A}^{-1}\\|_2 = \\frac{\\sigma_{\\max}(\\mathbf{A})}{\\sigma_{\\min}(\\mathbf{A})}, \\qquad \\frac{\\|\\Delta \\mathbf{x}\\|}{\\|\\mathbf{x}\\|} \\le \\kappa(\\mathbf{A}) \\frac{\\|\\Delta \\mathbf{b}\\|}{\\|\\mathbf{b}\\|}',
    formulaNote: 'κ(A) ≥ 1。κ が大きいほど右辺 b や行列 A の微小誤差が解 x に大きく増幅され、反復ソルバーの収束も悪化する。',
    relatedIds: ['fem-solver', 'bfgs-fire', 'gradient-pathology', 'overfitting'],
  },
  {
    id: 'bfgs-fire',
    term: '構造最適化アルゴリズム（BFGS / L-BFGS / FIRE / CG）',
    en: 'Geometry Optimization (BFGS / L-BFGS / FIRE / CG)',
    category: '基礎数理・最適化・発展',
    shortDef: '原子配置のエネルギー最小化（DFT / MD / NEB）や PINN の精密学習で、最急降下法のジグザグ停滞を打破し超高速収束させる数値最適化手法群。',
    detailDef:
      '単純な最急降下法（Steepest Descent）はエネルギー曲面の細長い谷で激しくジグザグ運動するため、原子構造緩和や NEB 経路探索では膨大なステップを要します。そのため実務のシミュレーションでは、①過去の勾配変化から逆ヘシアン（曲率）を近似構築する準ニュートン法「BFGS / 省メモリ版 L-BFGS」、②MD 的な慣性と速度方向のアラインメントを組み合わせた「FIRE（Fast Inertial Relaxation Engine, Bitzek et al., 2006）」、③共役勾配法（CG）を使い分けます。',
    mechanism:
      'BFGS は各ステップの変位 s_k と勾配差 y_k からランク 2 更新で逆ヘシアン近似 H_k を学習し、極小近傍で超線形収束を達成します。自由度が数千〜数百万の系では直近 m ステップ（m ≈ 5–20）のベクトルだけを保持する L-BFGS がメモリ O(mN) で動作します。FIRE は力と速度の内積 P = F·v > 0 なら加速してタイムステップ Δt を広げ、谷底を通り過ぎて P ≤ 0 になったら即座に速度を 0 にリセットして Δt を縮めるため、ノイズのある DFT / NEB 力にも極めて頑健です。',
    practicalTips:
      '①小〜中規模の分子 DFT 構造最適化（ORCA / Gaussian / ASE）では BFGS / L-BFGS が最速です。②大規模 MD や NEB（ばね力＋射影力で非保存的な力が混じる系）では、BFGS のヘシアン近似が壊れやすいため FIRE や Quick-min が圧倒的に安定します。③PINN の訓練では「前半 Adam で大域探索 → 後半 L-BFGS で精密収束」の 2 段構成が定番ベストプラクティスです。',
    examples:
      'VASP の IBRION = 1 (RMM-DIIS) / 2 (CG) / 3 (FIRE via VTST)、LAMMPS の min_style fire / cg、ASE の BFGS / LBFGS / FIRE、PyTorch の torch.optim.LBFGS。',
    formula: '\\mathbf{x}_{k+1} = \\mathbf{x}_k - \\alpha_k \\mathbf{H}_k \\nabla f(\\mathbf{x}_k), \\qquad \\mathbf{v} \\leftarrow (1-\\alpha)\\mathbf{v} + \\alpha \\hat{\\mathbf{F}}|\\mathbf{v}| \\;\\;(\\text{FIRE})',
    formulaNote: '左が準ニュートン法（H_k は逆ヘシアン近似）、右が FIRE の速度ステアリング則（力の方向へ慣性速度を舵取りする）。',
    relatedIds: ['condition-number', 'adam-sgd', 'neb', 'dft'],
  },
  {
    id: 'adam-sgd',
    term: '確率的勾配降下法（SGD / Momentum / Adam・AdamW）',
    en: 'Stochastic Gradient Descent (SGD / Momentum / AdamW)',
    category: '基礎数理・最適化・発展',
    shortDef: 'ミニバッチ勾配と適応的学習率（1次・2次モーメント推定）により、数百万パラメータの深層学習・MLIP・PINN を効率訓練する現代最適化アルゴリズム。',
    detailDef:
      '深層学習（MLP / GNN / MLIP / FNO / PINN）ではデータ数・パラメータ数が膨大なため、全データの厳密勾配やヘシアンを毎ステップ計算できません。代わりに小さなミニバッチから勾配を推定する確率的勾配降下法（SGD）を基礎に、慣性項で振動を抑える「Momentum」、さらにパラメータごとの勾配の 1 次モーメント（平均 m_t）と 2 次モーメント（分散 v_t）を指数移動平均で追跡して学習率を自動スケーリングする「Adam（Kingma & Ba, 2015）」および L2 正則化を分離した「AdamW」が事実上の標準となっています。',
    mechanism:
      'Adam は勾配の大きい方向では実効学習率を抑え、平坦な方向ではステップ幅を広げることで、対角的な前処理（Preconditioning）に近い効果を発揮します。さらに学習の進行に合わせて学習率 η を滑らかに下げるスケジュール（Cosine Annealing や ReduceLROnPlateau）と重みの指数移動平均（EMA）を併用することで、MLIP や FNO の最終テスト精度が大きく向上します。',
    practicalTips:
      '①MLIP や PINN の学習初期に損失が NaN に爆発する場合は、学習率 η を 1/3〜1/10 に下げ、勾配クリッピング（Gradient Clipping）を有効にします。②Adam は初期探索が非常に速い反面、精密な極小点への追い込みでは L-BFGS に劣るため、PINN や少量データ物理モデルでは「Adam → L-BFGS」のハイブリッド訓練が標準です。',
    examples:
      'MACE / NequIP / DeePMD の訓練（Adam / AdamW + EMA + Cosine LR）、PINN・FNO の訓練、基礎数学＆統計ラボの最適化比較シミュレータ。',
    formula: 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t, \\quad v_t = \\beta_2 v_{t-1} + (1-\\beta_2)g_t^2, \\quad \\theta_{t+1} = \\theta_t - \\eta \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon}',
    formulaNote: 'Adam の更新則（標準 β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸）。m̂_t, v̂_t は初期バイアス補正済みモーメント。',
    relatedIds: ['bfgs-fire', 'condition-number', 'neural-network', 'gradient-pathology'],
  },

  // ==================== サロゲート・MI・機械学習発展 (8) ====================
  {
    id: 'pod-rom',
    term: '射影ベース低次元化モデル（POD-ROM / SVD）',
    en: 'Projection-Based Reduced-Order Modeling (POD-ROM)',
    category: 'MLIP / サロゲート',
    shortDef: '高次元 FEM / CFD のスナップショット行列に特異値分解（SVD）を適用し、支配的な数〜数十個の空間モードへ PDE を射影して数千倍高速化する物理整合型サロゲート。',
    detailDef:
      '数十万〜数百万自由度を持つ 3D FEM / CFD の解空間も、パラメータや時間を変えて得られる実際の解のほとんどはごく低次元の部分空間（多様体）に集中しています。Benner, Gugercin & Willcox（2015）が体系化した射影ベース低次元化（PMOR / POD-ROM）は、少数の高忠実度解スナップショットから固有直交分解（POD：物理における PCA / SVD）で最適な正規直交基底 Φ_r を抽出し、元の偏微分方程式を r 次元（r ≪ N）の小さな連立方程式へガラーキン射影することで、物理構造を保ったまま超高速計算を実現します。',
    mechanism:
      'スナップショット行列 S ∈ ℝ^{N×m} を SVD 分解 S = U Σ Vᵀ し、累積特異値エネルギー ∑_{i=1}^r σ_i² / ∑ σ_i² が 99.9% 以上になる上位 r 本の左特異ベクトル U_r を基底とします。解を u(t) ≈ U_r a(t) と近似して元の方程式へ代入し、U_rᵀ を左から掛けることで N×N 行列が r×r 行列へ圧縮されます。非線形項の高速評価には DEIM（離散経験補間法）を併用します。',
    practicalTips:
      '①熱伝導や層流など拡散支配の滑らかな問題では、わずか r = 5〜15 モードで 99.99% 以上の精度が出ます。②逆に衝撃波・移動界面・高ペクレ移流問題では特異値の減衰が遅く（Kolmogorov n-width の壁）、線形部分空間の POD では多数のモードが必要になるため、非線形オートエンコーダ ROM や FNO / MeshGraphNets が有利になります。',
    examples:
      '電子機器のリアルタイム熱デジタルツイン、COMSOL / FEniCSx からの縮約モデル出力、流体円柱後流の低次元解析。サロゲート発展ラボでモード数 r と再構成誤差の関係を体験できます。',
    formula: '\\mathbf{S} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top, \\qquad \\mathbf{u}(\\boldsymbol{\\mu}) \\approx \\mathbf{U}_r \\mathbf{a}(\\boldsymbol{\\mu}), \\qquad (\\mathbf{U}_r^\\top \\mathbf{K} \\mathbf{U}_r)\\,\\mathbf{a} = \\mathbf{U}_r^\\top \\mathbf{f}',
    formulaNote: '特異値 σ_i の二乗和が各空間モードのエネルギー寄与を表し、上位 r モードへのガラーキン射影で次元を劇的に圧縮する。',
    relatedIds: ['surrogate', 'fno', 'co-kriging', 'fem'],
  },
  {
    id: 'co-kriging',
    term: '多忠実度サロゲート（Co-Kriging / Multi-Fidelity Modeling）',
    en: 'Multi-Fidelity Surrogates & Co-Kriging',
    category: 'MLIP / サロゲート',
    shortDef: '大量の安価な低精度計算（粗メッシュ FEM / PBE-DFT 等）と少数の高価な高精度計算（細メッシュ FEM / ハイブリッド DFT・実験等）を統計融合し、最小計算予算で高精度予測する手法。',
    detailDef:
      'シミュレーション実務では「正確だが 1 回 10 時間かかる高忠実度モデル f_H（細メッシュ 3D FEM や HSE06/CCSD(T)）」と「系統誤差はあるが数秒で終わる低忠実度モデル f_L（粗メッシュ・1D 理論式・PBE-DFT）」の両方が手元にあることがよくあります。Kennedy & O\'Hagan（2000）の自己回帰 Co-Kriging と Peherstorfer, Willcox & Gunzburger（2018）の多忠実度フレームワークは、f_L で大局的な地形（トレンド）を広く掴み、少数の f_H 点だけで「両者のズレ δ(x)」を学習することで、単一忠実度サロゲートを大きく上回るコスト効率を達成します。',
    mechanism:
      '自己回帰モデル f_H(x) = ρ f_L(x) + δ(x) において、f_L と残差過程 δ を独立なガウス過程として同時モデル化します（ここで ρ は忠実度間の相関スケーリング係数）。材料化学の Δ-Machine Learning（Δ-ML：安い DFT の結果に高精度法との差 ΔE だけを ML 予測して足す手法）も同一の多忠実度思想に基づきます。',
    practicalTips:
      '多忠実度モデルが威力を発揮する絶対条件は「f_L と f_H の間に強い相関があること（物理トレンドが似ていること）」です。もし低忠実度モデルが重要な物理現象（例：乱流剥離や相転移）を完全に見落として相関が低い場合、Co-Kriging は逆に精度を落とすことがあるため、必ず少数のペア点で相関係数 r を確認します。',
    examples:
      '粗メッシュ CFD 100 点＋細メッシュ CFD 10 点の融合最適化、PBE バンドギャップ＋HSE06/実験値の Δ-ML（Materials Informatics）、翼型・反応器の多忠実度ベイズ最適化。',
    formula: 'f_H(\\mathbf{x}) = \\rho\\, f_L(\\mathbf{x}) + \\delta(\\mathbf{x}), \\qquad \\delta(\\mathbf{x}) \\sim \\mathcal{GP}\\!\\left(0,\\, k_\\delta(\\mathbf{x}, \\mathbf{x}\')\\right)',
    formulaNote: '低忠実度モデル f_L が大域トレンドを担い、少数の高忠実度データで滑らかな補正項 δ(x) だけを精密学習する。',
    relatedIds: ['gpr', 'surrogate', 'bayesian-opt', 'pod-rom'],
  },
  {
    id: 'meshgraphnets',
    term: 'MeshGraphNets（非構造メッシュ上のグラフ物理サロゲート）',
    en: 'MeshGraphNets (Mesh-Based Graph Neural Simulator)',
    category: 'MLIP / サロゲート',
    shortDef: 'FEM の非構造メッシュ自体をグラフ（節点＝ノード、辺＝エッジ）として直接扱い、複雑形状・適応細分割・大変形を含む連続体物理を高速予測する深層モデル。',
    detailDef:
      'CNN や標準 FNO は直交一様グリッドを前提とするため、複雑な曲面流路や局所的に細かく切られた境界層メッシュ・移動する布や固体大変形をそのまま扱いにくい制約があります。DeepMind の Pfaff ら（2021）が提案した MeshGraphNets は、FEM / CFD が生成する非構造メッシュをそのままグラフ構造へ変換し、相対座標（並進不変）をエッジ特徴に持たせたメッセージパッシング GNN で 1 ステップ先の時間発展を学習することで、任意の複雑形状・未見のメッシュ解像度へ汎化する高速物理サロゲートを実現しました。',
    mechanism:
      'Encoder-Processor-Decoder 構造を採用し、Processor 内で「メッシュ空間の接続エッジ（弾性・流体拡散）」と「実空間の近接ワールドエッジ（衝突・接触）」の両方を通じて複数回のメッセージパッシングを実行します。また訓練時に入力状態へ微小ガウスノイズを加える（Noise Injection）ことで、自己回帰ロールアウト時の誤差蓄積・発散を劇的に抑え込みます。',
    practicalTips:
      '長期ロールアウト時の誤差蓄積は自己回帰サロゲート共通の課題です。訓練時の適切なノイズ注入、時間ステップ幅の設計、および学習外の形状・レイノルズ数領域への外挿時には必ず従来の FEM / CFD で検算することが重要です。',
    examples:
      '翼型周りの非定常空気力学、円柱周り非圧縮流、弾性膜・布の大変形・接触シミュレーション（元の FEM に対し 10〜100 倍以上の高速化）。',
    formula: '\\mathbf{e}\'_{ij} = f_e(\\mathbf{e}_{ij}, \\mathbf{v}_i, \\mathbf{v}_j, \\Delta\\mathbf{x}_{ij}), \\qquad \\mathbf{v}\'_i = f_v\\!\\left(\\mathbf{v}_i, \\sum_j \\mathbf{e}\'_{ij}\\right)',
    formulaNote: 'エッジ特徴に相対位置 Δx_ij を用いることで並進不変性と任意非構造メッシュへの解像度汎化を両立する。',
    relatedIds: ['fno', 'surrogate', 'fem-mesh', 'molecular-descriptor'],
  },
  {
    id: 'ehull',
    term: '凸包エネルギー（E_hull）と相安定性（Materials Project）',
    en: 'Energy Above Convex Hull (E_hull) & Phase Stability',
    category: 'MLIP / サロゲート',
    shortDef: 'ある候補結晶の生成エネルギーが、同一組成を作る既知安定相の混合（熱力学的凸包）よりどれだけ高いかを示す合成可能性の最重要指標。',
    detailDef:
      'マテリアルズ・インフォマティクス（MI）や生成 AI で魅力的な物性（高イオン伝導度・最適バンドギャップ等）を持つ新結晶を提案しても、それが別の安定相へ容易に分解してしまうなら実験室で合成できません。Materials Project（Jain et al., 2013）をはじめとするハイスループット DFT 基盤では、組成-生成エネルギー空間の下側凸包（Convex Hull）を構築し、候補相から凸包までの垂直距離「E_hull（Energy above hull, 単位：meV/atom）」を熱力学的安定性の統一指標として用います。',
    mechanism:
      'E_hull = 0 meV/atom の相は 0 K において熱力学的に完全安定（基底状態相）です。E_hull > 0 の相は準安定相（Metastable）であり、より低いエネルギーを持つ既知相の線形結合（分解反応）へ分解する駆動力を持ちます。',
    practicalTips:
      '①実験合成されている無機準安定結晶の多くは E_hull ≲ 50–100 meV/atom（材料系・窒化物等ではもう少し広い）に収まるため、MI スクリーニングでは「目標物性 ＋ E_hull < 50 meV/atom」の多目的フィルタリングが鉄則です。②E_hull はあくまで 0 K 静的 DFT 評価なので、高温エントロピー安定化や動的不安定性（フォノン虚振動）は別途検証が必要です。',
    examples:
      'Materials Project / OQMD / AFLOW による全固体電解質・正極材料・熱電材料の大規模探索、GNoME / MatterGen 等の結晶生成 AI 評価基準。',
    formula: 'E_{\\mathrm{hull}}(\\mathbf{c}) = E_f(\\mathbf{c}) - E_{\\mathrm{convex\\,hull}}(\\mathbf{c}) \\ge 0 \\quad [\\mathrm{meV/atom}]',
    formulaNote: 'E_f(c) は候補結晶の生成エネルギー、E_convex_hull(c) は同一組成 c を構成する最安定競合相混合の最小エネルギー。',
    relatedIds: ['dft', 'dft-dispersion', 'cgcnn', 'bayesian-opt'],
  },
  {
    id: 'cgcnn',
    term: '結晶グラフ畳み込みネット（CGCNN）',
    en: 'Crystal Graph Convolutional Neural Network (CGCNN)',
    category: 'MLIP / サロゲート',
    shortDef: '周期境界条件を持つ無機結晶構造を多重エッジ付きグラフへ変換し、生成エネルギー・バンドギャップ・弾性率などを直接高精度予測する代表的 MI 深層モデル。',
    detailDef:
      '分子グラフ（MPNN）は有限個の原子と単一結合で表現できますが、無機結晶は周期境界条件（PBC）の下で無限に繰り返され、同一原子ペア間でも周期イメージごとに複数の結合距離を持ちます。Xie & Grossman（2018）が提案した CGCNN は、ユニットセル内の原子をノード、周期イメージを含む近接ペア（距離をガウス基底で展開）を多重エッジとする「結晶グラフ」を導入し、手設計記述子なしで Materials Project の多様な結晶物性を DFT 並みに近い精度で予測できる道を開きました。',
    mechanism:
      '各原子ノード特徴 v_i（元素番号・族・電気陰性度等のワンホット表現）と隣接原子 j との k 番目の結合エッジ特徴 u_{(i,j)_k} をゲート付きグラフ畳み込みで更新し、全原子のプーリングから結晶全体の物性を予測します。さらに各原子サイトの寄与を取り出すことで局所化学環境の解釈も可能です。',
    practicalTips:
      'CGCNN や後続の MEGNet / ALIGNN（結合角を含むライングラフ）は、数千〜数万結晶以上の大規模データで圧倒的強さを発揮します。一方、データ数が 50〜300 件の少量実験データでは過学習しやすいため、Magpie 組成記述子＋GBDT / GPR や、大規模 DFT データベースで事前学習したモデルの転移学習（Transfer Learning）が有効です。',
    examples:
      '生成エネルギー（MAE ≈ 0.039 eV/atom）、バンドギャップ、体積・剪断弾性率、全固体電池 Li 伝導体のハイスループットスクリーニング。',
    formula: '\\mathbf{v}_i^{(t+1)} = \\mathbf{v}_i^{(t)} + \\sum_{j,k} \\sigma\\!\\left(\\mathbf{z}_{(i,j)_k}^{(t)}\\mathbf{W}_f^{(t)} + \\mathbf{b}_f^{(t)}\\right) \\odot g\\!\\left(\\mathbf{z}_{(i,j)_k}^{(t)}\\mathbf{W}_s^{(t)} + \\mathbf{b}_s^{(t)}\\right)',
    formulaNote: 'z_{(i,j)_k} は原子 i, j と多重エッジ k の結合ベクトル。シグモイドゲート σ で重要な化学結合への重みを自動学習する。',
    relatedIds: ['molecular-descriptor', 'ehull', 'pbc', 'loco-cv'],
  },
  {
    id: 'loco-cv',
    term: '交差検証・LOCO-CV とデータリーク防止',
    en: 'Cross-Validation, LOCO-CV & Data Leakage Prevention',
    category: 'MLIP / サロゲート',
    shortDef: 'モデルの未知材料への真の汎化性能を測る検証設計。ランダム k-fold では見抜けない「類似材料の混入による楽観バイアス」をクラスタ／骨格分割で防ぐ。',
    detailDef:
      '材料・化学データセットには「わずかに組成や置換基を変えただけの類似データ群」が大量に含まれます。通常のランダム k-fold 交差検証（CV）では、よく似た化合物が訓練とテストの両方に分かれて入るため、単なる内挿暗記モデルでも R² = 0.98 といった偽の超高スコアが出てしまいます。これを防ぐため、化学系では分子骨格ごとに分ける「Scaffold Split」、無機材料では組成クラスタ単位で丸ごと未知領域をテストする「LOCO-CV（Leave-One-Cluster-Out CV, Meredig et al., 2018）」や実験バッチ単位の GroupKFold が推奨されます。',
    mechanism:
      'また「前処理データリーク」も最頻出の落とし穴です。標準化（StandardScaler）、欠損値補完、PCA、特徴量選択を CV 分割の前にデータ全体へ適用すると、テストセットの統計情報が訓練へ漏洩します。必ず scikit-learn の Pipeline を使い、各 CV フォールドの訓練データだけで fit してテストデータを transform します。ハイパーパラメータ調整まで含めて厳密評価する場合は Nested CV（入れ子交差検証）を用います。',
    practicalTips:
      '研究発表や論文では、ランダム CV の数値だけを誇示するのではなく、①Pipeline によるリークゼロ検証、②Scaffold / Group / LOCO-CV（あるいは時系列分割）による外挿耐性評価、③最終ホールドアウトテストセットの成績、の 3 点をセットで提示すると信頼性が格段に高まります。',
    examples:
      'scikit-learn の GroupKFold / Pipeline、DeepChem の ScaffoldSplitter、Meredig et al.（2018）LOCO-CV。ML / MI ラボで分割法とデータリークの影響を確認できます。',
    formula: '\\mathrm{CV}_K = \\frac{1}{K}\\sum_{k=1}^{K} \\mathcal{L}\\!\\left(y_{\\mathcal{V}_k},\\, \\hat{f}^{(-k)}(x_{\\mathcal{V}_k})\\right), \\qquad \\mathcal{V}_k = \\text{Cluster / Scaffold } k',
    formulaNote: '検証フォールド V_k をランダムではなくクラスタ・骨格・バッチ単位で独立分離することで真の新規材料探索力を測る。',
    relatedIds: ['overfitting', 'l1-elasticnet', 'gbdt', 'cgcnn'],
  },
  {
    id: 'l1-elasticnet',
    term: 'L1 正則化（Lasso）と ElasticNet（スパース特徴選択）',
    en: 'L1 Regularization (Lasso) & ElasticNet',
    category: 'MLIP / サロゲート',
    shortDef: '重みの絶対値和（L1 ノルム）ペナルティによって不要な特徴量の係数を厳密にゼロへ落とし、過学習防止と自動変数選択を同時に実現する手法。',
    detailDef:
      'Ridge（L2 正則化：λ‖w‖₂²）はすべての重みを滑らかにゼロ近くへ縮めますが、厳密にゼロにはしないため 200 個の記述子がそのまま残ります。一方、Lasso（L1 正則化：λ‖w‖₁, Tibshirani 1996）は制約領域が菱形（座標軸上に尖った角を持つ）であるため、最適化解が座標軸上に張り付きやすく、寄与の薄い特徴量の重みを厳密に 0 にする「スパース解」を与えます。さらに L1 と L2 を組み合わせた ElasticNet は、相関の強い特徴量グループが丸ごと不安定に 1 つだけ選ばれる Lasso の弱点を解消します。',
    mechanism:
      '目的関数 L(w) = (1/2N)‖y − Xw‖₂² + α[r‖w‖₁ + ½(1−r)‖w‖₂²] において、r = 1 が Lasso、r = 0 が Ridge、0 < r < 1 が ElasticNet です。非滑らかな L1 項の最適化には座標降下法（Coordinate Descent）と軟閾値作用素（Soft-Thresholding）が用いられます。',
    practicalTips:
      '①L1 / L2 正則化を使う前は必ず全特徴量を同じスケールへ標準化（StandardScaler）します（単位が違うとペナルティが不公平に掛かります）。②「少数データ N ≪ 特徴数 p」の MI や、物理的に解釈可能な少数記述子モデル（あるいは SINDy / SISSO の前段スクリーニング）を作りたいときに特に強力です。',
    examples:
      '200+ 個の RDKit / Magpie 記述子からの重要因子抽出、材料物性の解釈可能線形モデル、SINDy 方程式発見。ML 体験ラボ「正則化比較」で L1 vs L2 の係数スパース化を直接比較できます。',
    formula: '\\min_{\\mathbf{w}} \\frac{1}{2N}\\|\\mathbf{y} - \\mathbf{X}\\mathbf{w}\\|_2^2 + \\alpha\\left( r\\|\\mathbf{w}\\|_1 + \\frac{1-r}{2}\\|\\mathbf{w}\\|_2^2 \\right)',
    formulaNote: 'L1 項 ‖w‖₁ が不要な係数を厳密に 0 に落とし（スパース化）、L2 項 ‖w‖₂² が多重共線性のある特徴群を安定化する。',
    relatedIds: ['overfitting', 'sindy', 'loco-cv', 'condition-number'],
  },
  {
    id: 'knn-pca',
    term: 'k近傍法（k-NN）と教師なし学習（PCA・k-means）',
    en: 'k-Nearest Neighbors (k-NN) & Unsupervised Learning (PCA / k-means)',
    category: 'MLIP / サロゲート',
    shortDef: '距離に基づく直感的な教師あり手法（k-NN）と、正解ラベルなしでデータの低次元構造やクラスタを発見する教師なし学習（PCA・k-means）の基礎。',
    detailDef:
      '機械学習は正解ラベル y を使って予測する「教師あり学習」と、入力 X の構造自体を発見する「教師なし学習」に大別されます。k近傍法（k-NN）は学習時にモデル式を作らず、予測時に最も近い k 個の訓練点の多数決（分類）または平均（回帰）を返す最も直感的なノンパラメトリック手法です。一方、教師なし学習の代表である主成分分析（PCA）はデータ分散が最大となる直交軸へ射影して高次元記述子や MD 軌道を 2D/3D 可視化・次元削減し、k-means は類似構造・類似材料を自動的にグループ化します。',
    mechanism:
      'k-NN では k = 1 だと訓練ノイズに振り回される極端な過学習になり、k を大きくすると境界が滑らかになります（ただし高次元空間では全点間の距離が近づく「次元の呪い」で精度が劣化します）。PCA は標準化後の共分散行列の固有値分解（またはデータ行列の SVD）により第 1, 第 2, ... 主成分を求め、累積寄与率で情報保持量を定量化します。',
    practicalTips:
      '①k-NN・PCA・k-means はすべてユークリッド距離や分散に依存するため、事前の標準化（StandardScaler）が必須です。②材料開発では「ラベル付き実験データを見る前にまず PCA / UMAP＋k-means で化学空間の偏りや外れ値・重複クラスタを可視化する」ことが、その後の教師あり学習と LOCO-CV 設計を成功させる第一歩になります。',
    examples:
      'MD トラジェクトリの必須動力学解析（PCA）、数百種の溶媒・結晶の化学空間マップ作成、k-NN による適用領域（Applicability Domain）距離チェック。ML 体験ラボで教師あり・教師なしの両方を実体験できます。',
    formula: '\\hat{y}_{\\mathrm{kNN}}(\\mathbf{x}) = \\frac{1}{k}\\sum_{i \\in \\mathcal{N}_k(\\mathbf{x})} y_i, \\qquad \\mathbf{\\Sigma}\\mathbf{v}_j = \\lambda_j \\mathbf{v}_j \\;\\;(\\text{PCA})',
    formulaNote: '左が k-NN 回帰（N_k は最近傍 k 点）、右が PCA の共分散行列固有値問題（λ_j / Σλ が第 j 主成分の寄与率）。',
    relatedIds: ['loco-cv', 'pod-rom', 'svm', 'overfitting'],
  },
];
