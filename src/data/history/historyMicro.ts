import { TimelineEvent } from '../../types';

export const HISTORY_MICRO_EVENTS: TimelineEvent[] = [
  // ==================== QUANTUM / DFT ====================
  {
    year: '1926–1927',
    numericYear: 1926,
    title: 'Schrödinger 方程式・Born-Oppenheimer 近似・Thomas-Fermi 模型',
    scientists: 'E. Schrödinger / M. Born & J. R. Oppenheimer / L. H. Thomas & E. Fermi',
    category: 'quantum',
    milestoneTag: '量子化学の出発点',
    background:
      '20世紀初頭に量子力学が誕生したものの、多数の電子と原子核が互いにクーロン力で絡み合う分子の運動方程式はそのままでは解析的に一切解けませんでした。',
    summary:
      '電子と原子核の運動を質量差（約 1,836 倍以上）で断熱分離する Born-Oppenheimer 近似が確立され、分子構造・反応を記述する「ポテンシャルエネルギー曲面（PES）」という現代シミュレーション全体の土台が誕生しました。同年、電子密度だけでエネルギーを表す DFT の遠い先祖 Thomas-Fermi 模型も提案されました。',
    beginnerNote:
      '重い原子核がゆっくり動くあいだに、軽い電子は一瞬で最適な配置に落ち着くという考え方です。これにより原子核の動きを「エネルギー地形（山と谷の地図）の上を転がる玉」としてイメージできるようになりました。',
    advancedNote:
      '全波動関数を Ψ(r, R) ≈ ψ_el(r; R) χ_nuc(R) と断熱分離することで、電子基底状態エネルギー E_0(R) が核運動の有効ポテンシャルとなる。また 1929 年に Dirac は「化学の大部分の物理法則は完全に既知だが、方程式が複雑すぎて解けない。近似解法の開発こそが急務だ」と予言し、計算化学の使命を定義した。',
    impact: 'DFT・古典 MD・MLIP を含むすべての原子・分子シミュレーションが前提とするポテンシャルエネルギー曲面概念の原点。',
  },
  {
    year: '1928–1951',
    numericYear: 1951,
    title: 'Hartree-Fock 法と Roothaan-Hall 方程式（分子軌道計算の行列化）',
    scientists: 'D. Hartree, V. Fock, J. C. Slater / C. C. J. Roothaan & G. G. Hall',
    category: 'quantum',
    milestoneTag: 'SCF 計算の原型',
    background:
      '多電子波動関数の直接計算は不可能だったため、電子 1 個ずつが他の電子の平均場の中を動く近似（自己無撞着場：SCF）をコンピュータで解ける代数的形式へ落とし込む必要がありました。',
    summary:
      'パウリの排他原理をスレーター行列式で満たす Hartree-Fock（HF）法が確立され、さらに 1951 年に Roothaan と Hall が分子軌道を既知の基底関数（LCAO）で展開して一般化固有値問題 FC = SCε へ帰着させたことで、デジタル計算機による量子化学計算への道が開かれました。',
    beginnerNote:
      '複雑な微分方程式を「行列の掛け算と対角化」というコンピュータが得意な計算に変換した大発明です。1950 年代後半にガウス型基底関数（Boys, 1950）と組み合わさり、現代の ORCA や Gaussian の祖先となりました。',
    advancedNote:
      'HF 法は厳密な交換相互作用を含む一方で電子間の動的相関（Coulomb hole）を欠くため、結合解離エネルギーや反応障壁に大きな誤差が残った。この電子相関を取り込む方向性が「波動関数法（MP2, CCSD(T)）」と「密度汎関数理論（DFT）」の 2 大潮流へ分岐していく。',
    impact: '自己無撞着（SCF）反復計算と基底関数展開の基礎を確立し、後のハイブリッド DFT の厳密交換項の土台にもなった。',
  },
  {
    year: '1935',
    numericYear: 1935,
    title: 'Eyring 遷移状態理論（TST）と絶対反応速度論の確立',
    scientists: 'H. Eyring（同時期に M. G. Evans & M. Polanyi）',
    category: 'quantum',
    milestoneTag: '反応速度理論の原点',
    background:
      '経験的なアレニウス式や古典剛体球衝突論では、化学反応の前指数因子（立体因子）が実験値から 10⁻¹〜10⁻⁸ 倍もずれる謎が未解明でした。',
    summary:
      '最低電子ポテンシャル曲面（PES）上の 1 次鞍点（活性錯合体）を 1 次元並進自由度と 3n−7 個の振動へ分解し、有効質量と障壁幅が劇的に相殺する普遍因子 k_B T / h と透過係数 κ・活性化エントロピー ΔS‡ を含む絶対反応速度式（Eq. 10）を確立しました。',
    beginnerNote:
      '「峠の頂上（遷移状態）の高さと通り抜けやすさ」から、室温（目安 ~23 kcal/mol）で化学反応がどれくらいのスピードで進むかを第一原理から計算する道を開きました。',
    advancedNote:
      '原著（J. Chem. Phys. 3, 107–115）は H/D 同位体比 2^(3/2) の量子効果、三分子反応での負の温度係数の起源、および硬い変角振動拘束による立体因子低下（8π²Ik_BT/h² ≈ 100）まで一貫解明。現代の CI-NEB＋調和 TST・KMC の普遍的基盤である。',
    impact: '量子化学のポテンシャル曲面計算と化学反応速度論・触媒設計を直結させた不朽の理論。',
  },
  {
    year: '1964–1965',
    numericYear: 1965,
    title: 'Hohenberg-Kohn 定理と Kohn-Sham 方程式（DFT の確立）',
    scientists: 'P. Hohenberg, W. Kohn & L. J. Sham',
    category: 'quantum',
    milestoneTag: '1998年ノーベル化学賞',
    background:
      '多電子波動関数は電子数 N に対して 3N 次元もの変数を持つため、W. Kohn が「指数関数の壁」と呼んだ通り、高精度波動関数法は数原子の小分子で早々に破綻していました。',
    summary:
      'Hohenberg-Kohn 定理（1964）が「基底状態の全情報はわずか 3 次元空間の電子密度 ρ(r) だけで一意に決まる」ことを証明し、翌年の Kohn-Sham 方程式（1965）が非相互作用仮想電子系を導入して実用計算の枠組みを完成させました。',
    beginnerNote:
      '100 個の電子それぞれの位置を同時に追う代わりに、「空間のどこに電子の雲がどれくらい濃く集まっているか」だけを見れば物質の性質が計算できるという革命的発想の転換です。',
    advancedNote:
      'Thomas-Fermi 法が失敗した主因である運動エネルギーの大部分を 1 電子軌道和 T_s[ρ] として厳密分離し、未知の量子多体効果をすべて交換相関汎関数 E_xc[ρ] へ集約。当初は固体物理の局所密度近似（LDA）から普及し、1990 年代の汎関数革新を経て化学分野へ爆発的に広がった（W. Kohn, 1998 ノーベル化学賞）。',
    impact: '計算量 O(N³) と高い実用精度の両立により、現代の材料科学・化学・物性物理で最も多く使われる第一原理計算手法となった。',
  },
  {
    year: '1985',
    numericYear: 1985,
    title: 'Car-Parrinello 第一原理分子動力学（AIMD / CPMD）の誕生',
    scientists: 'R. Car & M. Parrinello',
    category: 'quantum',
    milestoneTag: 'DFT × MD の融合',
    background:
      '古典 MD は結合が固定されているため化学反応を扱えず、一方 DFT は静止した 0 K の構造計算にとどまり、有限温度で結合が組み替わる液体やアモルファス系を第一原理で動かす手段がありませんでした。',
    summary:
      'Kohn-Sham 軌道に仮想的な質量を与えて拡張ラグランジアンを構成し、原子核の運動方程式と電子軌道の時間発展を同時に解く Car-Parrinello 分子動力学法（CPMD）が発表され、第一原理 MD（AIMD）の時代が幕を開けました。',
    beginnerNote:
      '「電子の計算（DFT）」と「原子を動かす動画（MD）」を合体させた画期的手法です。これにより、水中のプロトン移動や高温の溶融シリコン・触媒反応を古典力場なしでそのまま動画にできるようになりました。',
    advancedNote:
      '各ステップでの完全な SCF 対角化を回避して電子を Born-Oppenheimer 曲面近傍に断熱追従させる発想で AIMD を現実化。現在では計算機性能と行列対角化法の進歩により各ステップで SCF を解く Born-Oppenheimer MD（BOMD）も広く併用され、MLIP の学習データ生成エンジンとしても中心役割を担っている。',
    impact: '結合生成・開裂を伴う有限温度ダイナミクスを初めて第一原理で実現し、現代の MLIP 学習データ基盤へ直結した。',
  },
  {
    year: '1988–1996',
    numericYear: 1993,
    title: 'GGA（BLYP / PBE）とハイブリッド汎関数（B3LYP）の革命',
    scientists: 'A. D. Becke, C. Lee, W. Yang, R. G. Parr / J. P. Perdew, K. Burke, M. Ernzerhof / J. A. Pople',
    category: 'quantum',
    milestoneTag: 'ヤコブの梯子の飛躍',
    background:
      '1980 年代までの LDA（局所密度近似）は化学結合エネルギーを 20–30 kcal/mol も過大評価するため、化学者からは「DFT は結晶物理には使えても化学反応には使えない」と見なされていました。',
    summary:
      '電子密度の空間勾配 ∇ρ を取り入れた GGA（Becke88, LYP, そして 1996 年の非経験的 PBE）と、Hartree-Fock 厳密交換を約 20% 混合したハイブリッド汎関数 B3LYP（Becke 1993 / Stephens 1994）の登場により、DFT の誤差が一気に化学精度近傍へ縮まりました。',
    beginnerNote:
      '「電子の濃さ」だけでなく「濃さの傾き」や「厳密な量子交換」を少し混ぜることで、DFT が化学反応のエネルギーや分子の形を実験並みに当てられるようになり、世界中の化学研究室で爆発的に普及しました。',
    advancedNote:
      'Becke の断熱接続（Half-and-Half → 3 パラメータ B3LYP）と Perdew-Burke-Ernzerhof（PBE, 1996）の厳密物理条件を満たす非経験的 GGA がそれぞれ分子化学と固体物理の 2 大デファクト標準を築いた。1998 年には Gaussian 開発と計算化学普及を牽引した J. A. Pople も Kohn と共にノーベル化学賞を受賞した。',
    impact: 'DFT を「物理の手法」から「全化学・材料科学の標準ツール」へ押し上げた歴史的転換点。',
  },
  {
    year: '2003–2016',
    numericYear: 2010,
    title: 'HSE06・DFT-D3 分散力補正・SCAN / r²SCAN による現代 DFT の成熟',
    scientists: 'J. Heyd & G. E. Scuseria / S. Grimme / J. Sun & J. P. Perdew',
    category: 'quantum',
    milestoneTag: '現代 DFT 標準装備',
    background:
      'PBE や B3LYP にも「半導体のバンドギャップ過小評価」「ファンデルワールス分散力の欠落」「強相関遷移金属での破綻」という 3 大弱点が残っていました。',
    summary:
      '長距離遮蔽ハイブリッド HSE06（2003–2006）が半導体バンドギャップ計算を実用化し、Grimme の DFT-D3（2010）がわずかな計算コストで分散力を劇的に改善、さらに全 17 の厳密制約を満たす meta-GGA 汎関数 SCAN（2015 → 数値安定化版 r²SCAN 2020）が登場しました。',
    beginnerNote:
      '「分子同士の弱い引き合い（ファンデルワールス力）」や「太陽電池・半導体の光の吸収」など、従来の DFT が苦手だった現象を実用的な時間で正確に計算できる道具がすべて出揃いました。',
    advancedNote:
      '1994 年の Blöchl の PAW（Projector Augmented-Wave）法と相まって、VASP・Quantum ESPRESSO・ORCA 等で PBE+D3 / r²SCAN+rVV10 / HSE06 / DFT+U が体系化。これらの高精度計算プロトコルが、2011 年以降の Materials Project や現代のユニバーサル MLIP（MACE-MP-0 等）の教師データベースを支えている。',
    impact: '分子・結晶・界面・触媒・電池材料の定量的予測と大規模 DFT データベース構築の基盤を完成させた。',
  },

  // ==================== MC / STATISTICAL MECHANICS ====================
  {
    year: '1925 / 1944',
    numericYear: 1944,
    title: 'イジングモデルの提案と 2 次元 Onsager 厳密解',
    scientists: 'W. Lenz, E. Ising / L. Onsager',
    category: 'mc',
    milestoneTag: '相転移統計力学の金字塔',
    background:
      '磁石がキュリー温度を超えると突然磁力を失う「相転移」が、ミクロな統計力学の分配関数から本当に説明できるのかは 20 世紀前半の大論争でした。',
    summary:
      '1925 年に Ernst Ising が 1 次元鎖モデルでは相転移が起きないことを示した一方、1944 年に Lars Onsager が 2 次元正方格子イジングモデルの分配関数を転送行列法で厳密に解き、臨界温度 k_B T_c / J = 2/ln(1+√2) ≈ 2.269 での 2 次相転移を数学的に証明しました。',
    beginnerNote:
      '「となりの磁石と向きを揃えたい」という単純なルールだけでも、2 次元に並べると特定の温度を境に全体が一斉に整列したりバラバラになったりする劇的な変化（相転移）が起きることを厳密に証明した歴史的成果です。',
    advancedNote:
      'Onsager の厳密解は平均場近似（臨界指数 β=1/2）の破綻を白日の下にさらし、2D イジングの厳密臨界指数（β=1/8, γ=7/4, ν=1, 比熱対数発散）を与えた。これが後の Kadanoff のスケーリング仮説と Wilson のくりこみ群（1982 年ノーベル物理学賞）、そして MC アルゴリズムの最重要ベンチマークとなった。',
    impact: '統計力学の相転移理論と現代モンテカルロ法の検証標準を築いた不朽の業績。',
  },
  {
    year: '1946–1953',
    numericYear: 1953,
    title: 'モンテカルロ法の考案と Metropolis アルゴリズム（MANIAC）',
    scientists: 'S. Ulam, J. von Neumann / N. Metropolis, A. & M. Rosenbluth, A. & E. Teller',
    category: 'mc',
    milestoneTag: '計算統計力学の誕生',
    background:
      '多粒子系の平衡統計力学では何百次元もの配位積分が必要であり、格子数値積分では天文学的時間がかかって計算不能でした。',
    summary:
      'Ulam と von Neumann が乱数シミュレーションを「モンテカルロ法」と名付けた後、1953 年にロスアラモスの電子計算機 MANIAC 上で、ボルツマン分布を重点サンプリングする Metropolis アルゴリズムが発表され、2 次元剛体円板の圧力が計算されました。',
    beginnerNote:
      '粒子をランダムに少し動かし、「エネルギーが下がるなら必ず採用、上がっても温度に応じた確率でたまに採用」という驚くほど簡潔なルールだけで、自然な熱揺らぎの世界をコンピュータの中に再現しました。',
    advancedNote:
      'マルコフ連鎖モンテカルロ（MCMC）により、計算不能な分配関数 Z を確率比で相殺しつつ詳細釣り合い条件を満たす遷移則 P_acc = min(1, exp(-ΔE/k_B T)) を構成。分子シミュレーションだけでなく、現代のベイズ統計・機械学習・金融工学にまで波及した 20 世紀トップ 10 アルゴリズムの一つ。',
    impact: '計算統計力学の幕開け。重点サンプリングという概念が現代データ科学の根幹まで広げた。',
  },
  {
    year: '1969–1970',
    numericYear: 1970,
    title: 'グランドカノニカル MC（GCMC）と Metropolis-Hastings 一般化',
    scientists: 'G. E. Norman & V. S. Filinov / W. K. Hastings',
    category: 'mc',
    milestoneTag: 'ガス吸着・一般 MCMC 確立',
    background:
      '1953 年の Metropolis 法は粒子数固定（NVT）かつ対称な試行移動に限定されていたため、多孔体へのガス吸着や非対称な効率的提案分布を扱えませんでした。',
    summary:
      '1969 年に化学ポテンシャル μ 一定で粒子の挿入・削除を行う GCMC（μVT アンサンブル MC）が確立され、翌 1970 年に W. K. Hastings が非対称な試行分布 T(A→B) ≠ T(B→A) へ一般化した Metropolis-Hastings 法を発表しました。',
    beginnerNote:
      '「細孔の中へガス分子を出入りさせる」計算（GCMC）が可能になり、CO₂ 回収用の MOF やゼオライト材料がどれくらいガスを吸えるかを実験前に予測する基盤が整いました。',
    advancedNote:
      'Hastings の一般化採択則 P_acc = min(1, [π(B)T(B→A)]/[π(A)T(A→B)]) により、バイアス付きサンプリング（CBMC やスマート MC）の厳密な数学的正当化が可能になった。GCMC は化学工学の吸着等温線予測の標準手法として RASPA 等へ結実した。',
    impact: '多孔性材料の吸着設計（GCMC）と現代 MCMC 統計理論の統一的基礎を築いた。',
  },
  {
    year: '1977',
    numericYear: 1977,
    title: 'アンブレラサンプリング（非物理分布リウェイティング自由エネルギー計算）',
    scientists: 'G. M. Torrie & J. P. Valleau',
    category: 'mc',
    milestoneTag: '自由エネルギー探索の原点',
    background:
      '通常のボルツマンサンプリングでは高い障壁や確率 10⁻⁸ 級の裾野領域をほとんど訪れないため、自由エネルギー差 ΔA の直接計算が破綻していました。',
    summary:
      '人工的な重み関数 w(q^N) を掛けた非物理分布でサンプリングし、厳密な比推定量 ⟨θ⟩₀ = ⟨θ/w⟩_w / ⟨1/w⟩_w によって元の平衡分布と自由エネルギーを復元するアンブレラサンプリング法を確立しました（J. Comput. Phys. 23, 187）。',
    beginnerNote:
      '滅多に登れない高いエネルギーの峠の上へ「傘（人工の拘束）」を掛けて強制的に観察し、後から重みを割り戻して正しい自由エネルギー地形を描く画期的な手法です。',
    advancedNote:
      'LJ 流体でわずか 2〜4 回の計算から三重点〜2T_c 全域（0.7 ≤ kT/ε ≤ 2.8）を TI が破綻する不安定共存域（∂²A/∂V² < 0）内部まで 0.005 NkT 精度で再現。後に WHAM（1992）・MBAR（2008）と組み合わさり MD 自由エネルギー計算の標準基盤となった。',
    impact: '希少事象・相転移・生体膜透過の自由エネルギー面（PMF）計算を切り開いた拡張サンプリングの礎。',
  },
  {
    year: '1987–1992',
    numericYear: 1989,
    title: 'クラスター法（Swendsen-Wang / Wolff）・Gibbs MC・CBMC の革新',
    scientists: 'R. H. Swendsen & J.-S. Wang / U. Wolff / A. Z. Panagiotopoulos / J. I. Siepmann & D. Frenkel',
    category: 'mc',
    milestoneTag: '臨界減速・相平衡・鎖状分子の突破',
    background:
      '単一スピン反転 Metropolis 法は臨界点付近で極端に遅くなる「臨界減速」に苦しみ、また通常の GCMC では鎖状の炭化水素分子を細孔へ挿入すると壁に衝突してほぼ 100% 却下される問題がありました。',
    summary:
      '同方向スピンの集団を一括反転して臨界減速を打破する Swendsen-Wang（1987）・Wolff（1989）法、2 箱間で界面なしに気液共存線を求める Gibbs アンサンブル MC（1987）、鎖状分子を 1 節ずつ成長挿入する CBMC（1992）が相次いで誕生しました。',
    beginnerNote:
      '「1 粒ずつ動かす」限界を破り、「磁石の塊を丸ごとひっくり返す」「気体と液体の 2 つの箱を直接つなぐ」「長い分子を 1 節ずつ隙間に伸ばして差し込む」という独創的な工夫で MC の守備範囲が一気に広がりました。',
    advancedNote:
      'Wolff 法は 2D イジングの動的臨界指数を z ≈ 2.17 から z ≈ 0.25 へ劇的に低減。CBMC は Rosenbluth 重みによる生成バイアスを詳細釣り合いで厳密補正することで、ゼオライト内の長鎖アルカン分離や高分子溶融体の相平衡計算を可能にした。',
    impact: '複雑な相転移・気液相平衡・多孔体中鎖状分子吸着を実用的に解ける現代 MC アルゴリズム群が完成。',
  },
  {
    year: '1996–2001',
    numericYear: 2001,
    title: '並列焼き戻し（交換モンテカルロ法）と Wang-Landau 法',
    scientists: 'K. Hukushima & K. Nemoto / F. Wang & D. P. Landau',
    category: 'mc',
    milestoneTag: '高障壁・拡張アンサンブル',
    background:
      'スピングラスやタンパク質折りたたみのように無数の深いエネルギーの谷（局所解）が連なる系では、低温の MC シミュレーションが 1 つの谷に永遠に閉じ込められてしまう問題（準エルゴード性の破れ）がありました。',
    summary:
      '複数温度の系を並列に走らせて配置を確率交換する「交換モンテカルロ法（Parallel Tempering, 1996）」と、エネルギー空間を均一に探索して状態密度 g(E) を直接求める「Wang-Landau 法（2001）」が提案されました。',
    beginnerNote:
      '「熱いコピーが自由に山を越えて新しい谷を見つけ、冷たいコピーと中身を交換して精密に調べる」という発想で、複雑な折り畳み問題や相転移の壁を飛び越えられるようになりました。',
    advancedNote:
      'Hukushima & Nemoto（1996）の交換モンテカルロ法は、1999 年の Sugita & Okamoto によるレプリカ交換分子動力学法（REMD）へ直接発展した。Wang-Landau 法はフラットヒストグラム反復により全温度域の分配関数・自由エネルギー地形を 1 回の計算で再構成する道を開いた。',
    impact: '複雑エネルギー地形の探索技術を確立し、MD の拡張サンプリング法とも深く融合した。',
  },

  // ==================== MD / FORCE FIELDS ====================
  {
    year: '1957',
    numericYear: 1957,
    title: '世界初の分子動力学（MD）シミュレーション（剛体球 Alder 転移）',
    scientists: 'B. J. Alder & T. E. Wainwright',
    category: 'md',
    milestoneTag: '計算機実験の幕開け',
    background:
      '引力がまったく存在しない「硬いビリヤード球」だけを集めて圧縮したとき、秩序ある結晶相へ相転移するのかどうかは理論物理の未解決問題でした。',
    summary:
      'ローレンス・リバモア国立研究所の IBM 704 を用いて数十〜数百個の剛体球の衝突をイベント駆動で追跡し、引力なしでもエントロピー効果だけで固液相転移（Alder 転移）が起こることを世界で初めて実証しました。',
    beginnerNote:
      '分子同士がぶつかり合う様子をコンピュータの中でコマ送り計算する「仮想の顕微鏡実験」の第一号です。理論家も驚いた「引力なしで結晶化」という現象をシミュレーションが発見しました。',
    advancedNote:
      '衝突時刻を解析的に計算して粒子を次の衝突まで進めるイベント駆動型 MD を実装。シミュレーションが単なる数値検算ではなく、新しい物理現象を発見する「第 3 の科学（理論・実験に続く計算科学）」になり得ることを世界に証明した。',
    impact: '分子の時間発展を直接追跡する分子動力学法（MD）の歴史的幕開け。',
  },
  {
    year: '1964–1967',
    numericYear: 1967,
    title: '連続ポテンシャル MD（液体アルゴン）と Verlet 時間積分法の確立',
    scientists: 'A. Rahman / L. Verlet',
    category: 'md',
    milestoneTag: '現代 MD エンジンの原型',
    background:
      '剛体球モデルは現実の分子間引力や連続的な力の変化を表現できず、また高精度な時間積分を長時間エネルギー保存しながら高速実行するアルゴリズムが必要でした。',
    summary:
      'A. Rahman（1964）が 864 個のアルゴン原子に Lennard-Jones ポテンシャルを適用して中性子散乱実験と一致する動径分布関数 g(r) と拡散係数を再現し、L. Verlet（1967）がシンプルかつ長時間エネルギー保存に極めて優れた Verlet 積分法と隣接リスト（Verlet リスト）を発表しました。',
    beginnerNote:
      '硬いビリヤード球から「近づくと反発し、少し離れると引き合う」本物の液体モデルへ進化し、さらに「何百万回動かしてもエネルギーが狂わない計算レシピ（Verlet 法）」が完成しました。',
    advancedNote:
      'Verlet 積分法（後の 1982 年に Swope らが速度を同時刻評価する Velocity Verlet へ発展）は、時間反転対称性とシンプレクティック性を満たすためシャドウハミルトニアンを保存し、今日に至るまでほぼすべての MD・AIMD・MLIP-MD コードの標準積分器となっている。',
    impact: '液体構造・輸送物性の定量的計算と、現代 MD ソフトの基本アルゴリズム（Verlet 積分＋隣接リスト）が確立。',
  },
  {
    year: '1977',
    numericYear: 1977,
    title: '世界初のタンパク質分子動力学シミュレーション（BPTI 9.2 ps）',
    scientists: 'J. A. McCammon, B. R. Gelin & M. Karplus',
    category: 'md',
    milestoneTag: '生体分子 MD の幕開け',
    background:
      '当時、タンパク質は X 線結晶構造解析で見える「硬く静止した彫刻」のように考えられており、原子レベルでどれほどダイナミックに揺らいでいるかは未知でした。',
    summary:
      '58 アミノ酸残基からなるウシ膵臓トリプシンインヒビター（BPTI, 約 500 重原子）の真空中 MD を 9.2 ピコ秒間実行し、タンパク質が室温で絶えず柔らかく呼吸のように揺らいで機能することを実証しました（Nature 1977）。',
    beginnerNote:
      'アルゴンのような単純な球だけでなく、複雑な形をした生体タンパク質までコンピュータの中で動かせることを初めて示した記念碑的論文です。',
    advancedNote:
      '結合伸縮・変角・二面角・非結合項から成る生体分子ポテンシャル関数の有効性を実証し、構造生物学に「動的アンサンブル」の視点をもたらした。この系譜は 2013 年ノーベル化学賞（Karplus, Levitt, Warshel）へと直結する。',
    impact: '創薬・生体分子シミュレーション（現在のミリ秒級タンパク質 MD）のすべての原点。',
  },
  {
    year: '1980–1985',
    numericYear: 1984,
    title: '汎用古典力場（AMBER / CHARMM / OPLS）と Nosé-Hoover 熱浴・圧浴',
    scientists: 'P. Kollman, M. Karplus, W. Jorgensen / M. Parrinello & A. Rahman / S. Nosé & W. G. Hoover',
    category: 'md',
    milestoneTag: '実用 NVT / NPT-MD の確立',
    background:
      '従来の MD は孤立系（NVE：エネルギー一定）しか扱えず、また有機分子・水・タンパク質を統一的に計算できる汎用パラメータセットが整っていませんでした。',
    summary:
      'AMBER（1981–1984）・CHARMM（1983）・OPLS（1984）や水モデル TIP3P/SPC が整備され、さらに結晶セル変形を許す Parrinello-Rahman 圧浴（1981）と、厳密な正準分布 NVT を決定論的に生成する Nosé-Hoover 熱浴（1984–1985）が誕生しました。',
    beginnerNote:
      '分子を「バネと磁石の部品セット（古典力場）」で組む標準規格が整い、さらに実験室とまったく同じ「一定の温度（室温）・一定の圧力（1 気圧）」でシミュレーションを回せるようになりました。',
    advancedNote:
      '能勢修一（1984）が仮想時間スケーリングを含む拡張ハミルトニアンで厳密なカノニカル分布を生成する理論を構築し、Hoover（1985）が実時間形式の簡潔な摩擦方程式へ整理。以後 40 年にわたり平衡 MD の熱制御理論の柱となっている。',
    impact: '化学・製薬・高分子・材料の現場で「実験条件（300 K, 1 atm）の MD」が日常的に使える時代を切り開いた。',
  },
  {
    year: '1993–1999',
    numericYear: 1995,
    title: 'PME 長距離静電高速化・オープン MD ソフト（GROMACS / LAMMPS）と REMD',
    scientists: 'T. Darden et al. / H. Berendsen グループ / S. Plimpton / Y. Sugita & Y. Okamoto',
    category: 'md',
    milestoneTag: '大規模並列 MD 生態系',
    background:
      '長距離クーロン相互作用の厳密 Ewald 和は O(N^(3/2))〜O(N²) で重く、数万原子の水溶液や生体膜を高速計算する最大のボトルネックでした。',
    summary:
      'FFT を用いて長距離静電計算を O(N log N) へ高速化する PME（Particle Mesh Ewald, 1993/1995）が登場。同時期に並列空間分割アルゴリズム（Plimpton 1995 → LAMMPS）や GROMACS（1995）、そして MD 版レプリカ交換法 REMD（Sugita & Okamoto 1999）が確立されました。',
    beginnerNote:
      '電気的な力を高速かつ正確に計算する技（PME）と、複数 CPU で手分けして計算するオープンソフト（GROMACS / LAMMPS）が登場し、数万〜数十万原子の計算が現実になりました。',
    advancedNote:
      'PME と LINCS（Hess et al., 1997）結合拘束の組合せにより、静電カットオフの人工誤差を排除しつつ Δt = 2 fs での安定長時間積分が標準化。LAMMPS と GROMACS は現在も材料・生体 MD の世界的 2 大 OSS 基盤となっている。',
    impact: '現代の大規模並列 MD と高精度水溶液・電解液シミュレーションの計算インフラを完成させた。',
  },
  {
    year: '1997–2000',
    numericYear: 2000,
    title: '定量的 DPD（Groot–Warren）と Climbing-Image NEB（Henkelman）の確立',
    scientists: 'R. D. Groot & P. B. Warren / G. Henkelman, B. P. Uberuaga & H. Jónsson',
    category: 'md',
    milestoneTag: 'メソ流体・厳密鞍点探索',
    background:
      '高分子相分離のメソスケール計算には χ パラメータとの定量的接続と大時間刻み積分器が、また触媒反応計算には標準 NEB の鞍点過小評価を解消する厳密探索法が必要でした。',
    summary:
      '1997 年に Groot & Warren が修正 Velocity-Verlet 法（50 倍の Δt）と Flory–Huggins χ 写像（a_ii=25, χ=0.286 Δa）により DPD を定量的工学ツールへ確立。2000 年には Henkelman らが最高エネルギー点のばねを外して接線力を反転させる CI-NEB と可変ばね定数を発表しました。',
    beginnerNote:
      'メソスケール流体・高分子の相分離を定量計算する「DPD」と、触媒や分子の正確な峠（1 次鞍点）をほぼ追加コストなしで突き止める「CI-NEB」が相次いで完成しました。',
    advancedNote:
      'Groot & Warren (1997) は標準 DPD の気液共存不可とシュミット数 3 桁乖離（Sc ≈ 1 vs 実水 10³）も明示。Henkelman et al. (2000) は CH₄/Ir(111) で下地 Ir の 0.5 Å 引き上げを捉え、H₂/Si(100) で可変ばね CI-NEB が最小 178 評価で収束することを実証した。',
    impact: 'メソスケール高分子・界面シミュレーションと第一原理反応経路探索の国際デファクト標準を築いた。',
  },
  {
    year: '2005–2021',
    numericYear: 2021,
    title: 'ボトムアップ MS-CG・Martini 2.0 → Martini 3・WT-MetaD 実践体系の完成',
    scientists: 'S. Izvekov & G. A. Voth / W. G. Noid / P. C. T. Souza & S. J. Marrink / G. Bussi & A. Laio',
    category: 'md',
    milestoneTag: '現代 CG-MD ＆ 拡張サンプリング成熟',
    background:
      '初期の粗視化モデル（Martini 2.0）には P4 水の室温凍結やタンパク質過剰凝集（stickiness）、またボトムアップ CG には代表性・移植性課題、標準 MetaD にはオーバーフィリングと CV 設計の難しさが残っていました。',
    summary:
      '全原子力から PMF を導く MS-CG（2005）と Noid の統一統計力学（2013）がボトムアップ理論を完成。さらに Bussi & Laio（2020）が WT-MetaD・CV 診断・PLUMED 実務を体系化し、2021 年の Martini 3 が R/S/T 3 サイズ再較正と専用 W 水で室温凍結とタンパク質粘着性を劇的に解消しました。',
    beginnerNote:
      '「水が室温で凍ってしまう」「タンパク質がくっつきすぎる」「どの反応座標（CV）を選べば正しいか分からない」といった実務の難題が、最新世代の理論とソフトウェア（Martini 3 / PLUMED）で大きく克服されました。',
    advancedNote:
      'Noid (2013) は相対エントロピー最小化と IMC、MS-CG と g-YBG の数学的等価性と 5 大課題を総括。Souza et al. (2021) は 260 化合物移行 ΔG MAE 2 kJ/mol を達成しつつ、エントロピー–エンタルピー補償による疎水効果の逆温度依存性という粗視化固有限界も明示した。',
    impact: '分子膜・タンパク質・高分子のメソスケール設計と有限温度自由エネルギー計算の現代標準を確立。',
  },
  {
    year: '2002–2013',
    numericYear: 2013,
    title: 'メタダイナミクス・粗視化 Martini・GPU 革命と 2013 年ノーベル化学賞',
    scientists: 'A. Laio & M. Parrinello / S. J. Marrink / M. Karplus, M. Levitt & A. Warshel',
    category: 'md',
    milestoneTag: '2013年ノーベル化学賞',
    background:
      '1 ステップ 2 fs の通常 MD ではマイクロ秒〜ミリ秒かかる希少事象（薬剤解離・相転移・膜自己集合）に到達できず、時間スケールの壁が立ちはだかっていました。',
    summary:
      '自由エネルギー地形を自律探索するメタダイナミクス（2002）、複数原子を 1 ビーズにまとめて時間スケールを 100 倍以上伸ばす粗視化力場 Martini（2004–2007）、さらに GPU アクセラレーション（OpenMM / GROMACS-GPU）が MD を劇的に高速化。2013 年には QM/MM と生体マルチスケール MD の開拓に対しノーベル化学賞が授与されました。',
    beginnerNote:
      '「高い山を自動で埋めて飛び越える技（メタダイナミクス）」「細かい原子をまとめて動かす粗視化」「ゲーム用 GPU による超高速化」の 3 つが揃い、MD は創薬・材料設計の強力な実務兵器になりました。',
    advancedNote:
      'Karplus・Levitt・Warshel の受賞理由である「複雑な化学系のためのマルチスケールモデル（QM/MM・粗視化・全原子 MD）」は、現在の DFT → MLIP → MD → FEM へと連なる現代マルチスケール計算科学の思想的背骨そのものである。',
    impact: 'マルチスケール分子シミュレーションが化学・生命科学の中核学問として世界的に確立された。',
  },

  // ==================== COSMO-RS / COSMO-SAC ====================
  {
    year: '1981–1993',
    numericYear: 1993,
    title: '連続体溶媒和（PCM）から完全導体近似 COSMO の誕生へ',
    scientists: 'S. Miertuš, E. Scrocco, J. Tomasi / A. Klamt & G. Schüürmann',
    category: 'cosmo',
    milestoneTag: 'COSMO の誕生',
    background:
      '量子化学計算で溶媒効果を取り込む従来の誘電体連続体モデル（PCM, 1981）は、誘電体境界での複雑な法線電場計算が必要で数値不安定になりやすく、計算コストも高めでした。',
    summary:
      '1993 年に Bayer 社の A. Klamt と G. Schüürmann が、まず溶媒を「誘電率無限大（ε = ∞）の完全導体」とみなして表面遮蔽電荷 q* を単純な線形方程式で解き、後から有限誘電率因子 f(ε) で補正する COSMO（COnductor-like Screening MOdel）を発表しました。',
    beginnerNote:
      '溶媒を「電気を完全に打ち消す金属の型」に仮定して分子をすっぽり埋め込むことで、分子の表面にできるプラス・マイナスの電気模様（遮蔽電荷）を圧倒的に速く・安定に計算できるようにした大発明です。',
    advancedNote:
      'ディリクレ境界条件 Φ_total = 0 に基づく行列方程式 A q* = -Φ_solute は、遠距離の漏れ電荷誤差が少なく解析的勾配（構造最適化）も極めて安定。ここで得られる分子表面セグメント電荷密度 σ が、2 年後の COSMO-RS 革命の直接の鍵となった。',
    impact: '量子化学の溶媒和計算を高速・安定化し、COSMO-RS / SAC の分子入力データ基盤を生み出した。',
  },
  {
    year: '1995–2000',
    numericYear: 1995,
    title: 'COSMO-RS（Real Solvents）の誕生：量子化学×統計熱力学の架け橋',
    scientists: 'A. Klamt',
    category: 'cosmo',
    milestoneTag: '実験不要の相平衡予測',
    background:
      '化学工学の活量係数モデル（Wilson, NRTL, UNIQUAC, UNIFAC）は膨大な 2 成分実験データへのフィッティングが必要で、新規化合物や未測定官能基の組み合わせには無力でした。',
    summary:
      '1995 年に Klamt は、COSMO で求めた分子表面電荷分布（σ-profile）同士の局所接触に統計熱力学を適用し、実験の 2 成分データなしに任意の混合物の化学ポテンシャル・活量係数・溶解度・気液平衡を予測する COSMO-RS を提案しました（1998–2000 年に水素結合・温度依存を精密化）。',
    beginnerNote:
      'DFT 計算を 1 分子につき 1 回だけ行えば、あとは「表面の電気パッチ同士がどうくっつきやすいか」の統計計算だけで、何千種類もの溶媒への溶けやすさを数秒で予測できる革命的手法です。',
    advancedNote:
      '静電ミスフィットエネルギー (α\'/2)(σ+σ\')² と水素結合項から自己無撞着 σ-potential 方程式 μ_S(σ) を構築。わずか十数個の普遍パラメータだけで全周期表的な有機分子・溶媒・イオン液体の熱力学を予測可能にし、商用標準 COSMOtherm として産業界へ広く浸透した。',
    impact: '量子化学と化学工学（プロセス設計・創薬溶解度・溶媒選定）を初めて直結させたマイルストーン。',
  },
  {
    year: '2002–2010',
    numericYear: 2002,
    title: 'COSMO-SAC の提案と水素結合分離・分散力拡張（COSMO-SAC-2010 / dsp）',
    scientists: 'S.-T. Lin & S. I. Sandler / C.-M. Hsieh, S.-T. Lin & J. Vrabec',
    category: 'cosmo',
    milestoneTag: 'オープン学術版の確立',
    background:
      'COSMO-RS は優れた理論だった一方で商用ソフト依存とブラックボックスな細部が多く、大学研究やオープンなプロセスシミュレータへの組み込みに障壁がありました。',
    summary:
      '2002 年に Lin & Sandler がセグメント活量係数 Γ(σ) と Staverman-Guggenheim 組合せ項に基づくオープンな定式化「COSMO-SAC」を発表。さらに 2010 年には Hsieh らが OH 基とその他（OT）の水素結合を分離し、2014 年には分散力項を加えた COSMO-SAC-dsp へと進化させました。',
    beginnerNote:
      'COSMO-RS の優れた仕組みを、誰でも数式とパラメータを確認・実装できる「公開レシピ」として再構築した兄弟モデルです。さらに水やアルコールの OH 基を区別することで予測精度が大幅に上がりました。',
    advancedNote:
      '純成分参照のセグメント活量係数 Γ_S(σ) を自己無撞着に解き、OH / OT / NHB の 3 成分 σ-profile 分割と元素別分散パラメータ w_i（COSMO-SAC-dsp）を導入することで、無極性フッ素系溶媒や強水素結合混合物での系統誤差を大きく低減した。',
    impact: '学術界と化学工学プロセス設計における COSMO 系熱力学モデルの標準・オープン化を決定づけた。',
  },
  {
    year: '2020–現在',
    numericYear: 2020,
    title: 'NIST ベンチマーク実装（cCOSMO）・openCOSMO-RS と MI 記述子連携',
    scientists: 'I. H. Bell et al. (NIST) / T. Gerlach, I. Smirnova et al.',
    category: 'cosmo',
    milestoneTag: 'OSS 化 & 機械学習融合',
    background:
      'COSMO-SAC や COSMO-RS には論文ごとの細かな実装差が散在し、また Python 機械学習パイプライン（MI）と直接つなぐ標準オープン実装が求められていました。',
    summary:
      '2020 年に NIST の Bell らが完全オープンソースの標準ベンチマーク実装 cCOSMO（PMC7675222）を公開し、2024 年には ORCA 等と連携する openCOSMO-RS（arXiv:2407.03434）が登場。さらに σ-moments を LightGBM / GPR へ渡すハイブリッド MI が溶媒・イオン液体設計の新標準になっています。',
    beginnerNote:
      '無償の量子化学ソフト（ORCA）＋無償の COSMO-RS/SAC＋Python 機械学習を誰でも組み合わせて、新溶媒や深共晶溶媒・電解液の溶解度を自動探索できる時代になりました。',
    advancedNote:
      'NIST データベース（VT-2005 / UD-COSMO 等）と厳密テストスイートにより再現性が担保され、COSMO 計算由来の物理記述子（σ-moments, H_misfit, H_HB）と残差機械学習（Δ-ML）の統合が、少量データ領域の溶液物性予測で極めて高い汎化性能を発揮している。',
    impact: '完全無償 OSS による COSMO-RS/SAC の民主化と、機械学習・FEM マルチスケール連携を実現。',
  },
];
