import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const DFT_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'dft-beg-accuracy',
      title: 'DFT で何がどれくらいの精度でわかるのか？（実験値との誤差の目安）',
      paragraphs: [
        'DFT（密度汎関数理論）は、実験で合成する前の分子や結晶について「結合の長さ・形」「どの化学反応が起きやすいか」「金属か半導体か絶縁体か」「光の色（吸収スペクトル）」「触媒表面への吸着しやすさ」を原子番号と初期座標だけから予測できます。',
        'ただし魔法の万能箱ではなく、計算したい物性ごとに得意・不得意と典型的な誤差幅が存在します。研究や開発の現場では、下記の誤差感を知った上で汎関数（ヤコブの梯子）と補正を選びます。',
      ],
      table: {
        headers: ['予測したい物理量', '標準 GGA (PBE) の典型誤差', 'ハイブリッド / 補正ありの精度', '実務での注意点'],
        rows: [
          ['共有結合長・結晶格子定数', '±0.01〜0.03 Å（誤差 1–2%）', '±0.005〜0.01 Å（極めて高精度）', '分子構造・結晶構造の最適化は標準 DFT の最も得意分野'],
          ['化学反応熱・活性化障壁', '±0.2〜0.4 eV（5–10 kcal/mol）', '±0.05〜0.15 eV（1–3 kcal/mol）', 'PBE は障壁を低めに見積もる傾向。定量にはハイブリッドや ωB97X-D が推奨'],
          ['半導体のバンドギャップ', '30〜50% 過小評価（金属化することも）', 'HSE06 や GW 法で ±0.1–0.2 eV', '自己相互作用誤差（SIE）が主因。PBE のバンドギャップをそのまま使わない'],
          ['分子間力・層状物質（vdW）', 'ほぼ再現不能（引力が出ない）', 'DFT-D3 / D4 や r²SCAN+rVV10 で高精度', '有機結晶・グラファイト・溶媒吸着では分散力補正が絶対必須'],
          ['振動数（IR / ラマン）', '系統的に数% ズレる', '調和スケール因子（0.96–0.98）で一致', '非調和性や温度効果の補正が有効'],
        ],
      },
      callout: {
        tone: 'emerald',
        title: '計算コストとハードウェア感覚',
        text: '標準 DFT の計算量は電子数 N のおおむね 3 乗 O(N³) に比例します。10 原子程度の有機分子の構造最適化はノート PC でも数分で終わりますが、100〜300 原子の触媒スラブや電池界面になるとスパコンや多コアサーバーで数時間〜数日かかります。だからこそ、数千原子を長時間動かしたいときは DFT で教師データを作って MLIP へ橋渡しするのが現代の王道です。',
      },
    },
    {
      id: 'dft-beg-basis',
      title: '基底関数（原子軌道 vs 平面波）と擬ポテンシャルの直感イメージ',
      paragraphs: [
        'コンピュータ上で連続的な電子の波（軌道）を表現するには、「決まった基本波形（基底関数）の足し合わせ」に展開する必要があります。対象が孤立した分子か、無限に繰り返す結晶（周期系）かで、使われる基本波形が真っ二つに分かれます。',
      ],
      bullets: [
        {
          lead: 'ガウス型原子軌道（GTO：ORCA / Gaussian 等）',
          text: '各原子核の周りに釣鐘型（ガウス関数）の波を配置します。真空領域に無駄な計算を使わないため、孤立分子・創薬・COSMO 計算で圧倒的に高速です（例：def2-SVP → def2-TZVP → def2-QZVP と段階的に精度向上）。',
        },
        {
          lead: '平面波基底（PW：VASP / Quantum ESPRESSO 等）',
          text: '周期境界条件（PBC）の箱全体に波長の異なるサイン・コサイン波を敷き詰めます。カットオフエネルギー E_cut という 1 つの数値だけで系統的に精度を上げられ、結晶・金属・触媒スラブの標準です。',
        },
        {
          lead: '擬ポテンシャル（内殻電子の賢い省略）',
          text: '化学結合や物性を決めるのは最外殻の「価電子」であり、原子核のすぐ近くを回る「内殻電子」は化学環境が変わってもほとんど変化しません。内殻電子と原子核の鋭いポテンシャルを滑らかな有効ポテンシャルに置き換える（PAW 法等）ことで、平面波 DFT の計算量を劇的に削減します。',
        },
      ],
      table: {
        headers: ['ガウス基底の記号パーツ', '意味（直感イメージ）', 'いつ必ず必要か？'],
        rows: [
          ['SZ / DZ / TZ / QZ（例：SVP, TZVP, QZVP）', '価電子軌道を表す関数の本数（2 倍・3 倍・4 倍＝解像度）', '構造最適化は DZ（def2-SVP）、高精度エネルギーは TZ（def2-TZVP）以上が標準'],
          ['分極関数：(d,p), *, P（例：6-31G(d,p), def2-TZVP）', 's に p 軌道、p に d 軌道を足して「電子雲の歪み・曲がり」を表現', '化学結合・遷移状態・双極子モーメントでは必須（無しだと構造が大きく狂う）'],
          ['分散関数：+, ++, aug-, ma-（例：6-311++G**, aug-cc-pVTZ）', '原子から遠くまで広がる緩やかなガウス関数を追加', '陰イオン（F⁻ 等）・励起状態・弱い水素結合・分極率の計算では絶対必須！'],
          ['平面波 E_cut（例：400–600 eV）', '波長の短い細かい波まで取り込むエネルギー上限（1 数値で系統制御）', '周期系結晶・金属・触媒スラブの標準（BSSE が原理上ゼロという大長所）'],
        ],
      },
    },
    {
      id: 'dft-beg-workflow',
      title: '実務での標準 DFT 計算 5 ステップ',
      bullets: [
        { lead: '① 初期構造作成と対称性・電荷・スピン設定', text: '分子の総電荷とスピン多重度（閉殻一重項かラジカル二重項か、遷移金属の磁性）を正しく指定します。ここを間違えると物理的に全く別物になります。' },
        { lead: '② 単点計算と収束テスト（E_cut・k 点）', text: '周期系では平面波カットオフと k 点メッシュを徐々に増やし、全エネルギー差が 1 meV/atom 未満に収束する条件を確定させます。' },
        { lead: '③ 構造最適化（Geometry Optimization）', text: '各原子に働く Hellmann-Feynman 力が 0.01–0.02 eV/Å 未満になるまで原子座標（必要なら格子定数も）を緩和させます。' },
        { lead: '④ 振動解析（虚数振動数チェック）', text: '安定構造ならすべての振動数が実数、遷移状態（鞍点）なら反応座標に沿った虚数振動数がちょうど 1 個だけ出ることを確認します。' },
        { lead: '⑤ 物性抽出・マルチスケール連携', text: '得られた電子密度・DOS・部分電荷・.cosmo ファイル・エネルギー/力データを、MD 力場・COSMO-RS・MLIP・FEM へと引き渡します。' },
      ],
    },
    {
      id: 'dft-beg-burke-lament',
      title: 'Burke (2012) に学ぶ「汎関数選びの落とし穴（アルファベット・スープ問題）」',
      paragraphs: [
        'Kieron Burke の著名な総説（J. Chem. Phys. 136, 150901, 2012）は、DFT が年間 1 万報規模へ爆発的に普及した成功を称えつつも、利用者が直面する現実の悩み（Table I: Users\' Lament）と「何百種類もの汎関数（Alphabet Soup）」に対する重大な警告を記しています。',
        '実務では分子化学ではハイブリッド汎関数の B3LYP、固体・材料科学では非経験的 GGA の PBE が二大標準として圧倒的多数を占めます（Burke 2012, Fig. 1）。',
      ],
      callout: {
        tone: 'amber',
        title: '「汎関数ショッピング」は第一原理計算ではない（Burke, 2012, Sec. VIII）',
        text: '実験値に合う数値が出るまで手当たり次第に別の汎関数を試し続ける行為は「最悪の経験論（worst form of empiricism）」であり、予測力を完全に失います。基本は標準汎関数（材料なら PBE / r²SCAN、分子なら B3LYP-D3 / ωB97X-D 等）を使い、別の汎関数を選ぶ場合は明確な物理的理由を説明できることが鉄則です。',
      },
    },
  ],
  intermediate: [
    {
      id: 'dft-int-hk-ks',
      title: 'Hohenberg-Kohn 定理の証明の骨格と Kohn-Sham 補助系の仕組み',
      paragraphs: [
        '第1 Hohenberg-Kohn 定理は驚くほど簡潔な背理法で証明されます。仮に定数差を除いて異なる 2 つの外部ポテンシャル v₁(r) と v₂(r) が同一の非縮退基底状態電子密度 ρ(r) を与えたとすると、それぞれのハミルトニアン H₁, H₂ と基底波動関数 Ψ₁, Ψ₂ に対して変分原理を適用することで E₁ + E₂ < E₁ + E₂ という矛盾が直ちに導かれます。したがって電子密度 ρ(r) が外部ポテンシャル、ひいてはハミルトニアンと全励起状態までを一意に決定します。',
        'しかし、相互作用する電子系の厳密な運動エネルギー汎関数 T[ρ] の具体的表式は不明なため、Thomas-Fermi 理論のような直接近似では化学結合すら再現できませんでした。Kohn と Sham（1965）は「実系と同じ密度 ρ(r) を持つ仮想的な非相互作用フェルミ粒子系」を導入し、運動エネルギーの大部分を厳密な 1 電子軌道和 T_s[ρ] として分離し、残りの小さな差 (T - T_s) と電子間非古典相互作用をすべて E_xc[ρ] へ押し込むことで実用的な量子化学精度を一気に実現しました。',
      ],
      formulas: [
        {
          label: 'Kohn-Sham 1電子方程式と有効ポテンシャル',
          tex: '\\left[ -\\frac{\\hbar^2}{2m_e}\\nabla^2 + v_{\\mathrm{ext}}(\\mathbf{r}) + v_H[\\rho](\\mathbf{r}) + v_{xc}[\\rho](\\mathbf{r}) \\right]\\psi_i(\\mathbf{r}) = \\varepsilon_i \\psi_i(\\mathbf{r})',
          legend: [
            { symbol: 'v_H(\\mathbf{r}) = \\int \\frac{\\rho(\\mathbf{r}\')}{|\\mathbf{r}-\\mathbf{r}\'|}d\\mathbf{r}\'', meaning: '古典的 Hartree 静電ポテンシャル（電子雲同士の平均クーロン斥力）' },
            { symbol: 'v_{xc}(\\mathbf{r}) = \\frac{\\delta E_{xc}[\\rho]}{\\delta \\rho(\\mathbf{r})}', meaning: '交換相関エネルギーの汎関数微分（パウリ排他＋多体相関＋運動エネルギー補正）' },
          ],
        },
        {
          label: '電子密度構成と Hellmann-Feynman 原子間力',
          tex: '\\rho(\\mathbf{r}) = \\sum_{i=1}^{N_{\\mathrm{occ}}} f_i |\\psi_i(\\mathbf{r})|^2, \\qquad \\mathbf{F}_I = -\\frac{\\partial E}{\\partial \\mathbf{R}_I} = -\\langle \\Psi | \\frac{\\partial \\hat{H}}{\\partial \\mathbf{R}_I} | \\Psi \\rangle',
          legend: [
            { symbol: 'f_i', meaning: '軌道 i の占有数（金属系ではフェルミ準位近傍でスメアリング関数により 0〜1 の連続値を取る）' },
            { symbol: '\\mathbf{F}_I', meaning: '原子核 I に働く力。ガウス基底のように基底関数が原子核と一緒に動く場合は Pulay 力補正項が必要' },
          ],
        },
      ],
    },
    {
      id: 'dft-int-pw-kpoints',
      title: '周期系 DFT の 3 大数値パラメータ：E_cut・k 点サンプリング・スメアリング',
      paragraphs: [
        '周期境界条件（PBC）の下ではブロッホの定理により、波動関数は波数ベクトル k（ブリルアンゾーン内）と逆格子ベクトル G に対する平面波展開で表されます。計算精度とコストを決めるのは次の 3 つの数値パラメータです。',
      ],
      formulas: [
        {
          label: 'ブロッホ関数と平面波カットオフ条件',
          tex: '\\psi_{n\\mathbf{k}}(\\mathbf{r}) = e^{i\\mathbf{k}\\cdot\\mathbf{r}} \\sum_{\\mathbf{G}} c_{n,\\mathbf{k}+\\mathbf{G}} e^{i\\mathbf{G}\\cdot\\mathbf{r}}, \\qquad \\frac{\\hbar^2}{2m_e}|\\mathbf{k}+\\mathbf{G}|^2 \\le E_{\\mathrm{cut}}',
          legend: [
            { symbol: 'E_{\\mathrm{cut}}', meaning: '平面波カットオフエネルギー（PAW 標準で 400–600 eV、応力や体積最適化にはさらに 1.3 倍程度が必要）' },
            { symbol: '\\mathbf{k}', meaning: '逆空間ブリルアンゾーンのサンプリング点（Monkhorst-Pack グリッドで生成）' },
          ],
        },
      ],
      bullets: [
        { lead: 'k 点密度とセルサイズの反比例則', text: '実空間セル長 L が大きいほど逆空間（2π/L）は狭くなるため、必要な k 点数は減ります。目安として金属では k·L ≈ 30–50 Å、絶縁体・半導体では k·L ≈ 20–30 Å、孤立分子や巨大スーパーセルでは Γ 点（1×1×1）のみで十分です。' },
        { lead: 'スメアリング（電子温度による占有数の平滑化）', text: '金属ではフェルミ準位を横切るバンドの占有数が不連続に 1→0 と跳ぶため、k 点積分と SCF が収束しにくくなります。Methfessel-Paxton 法（金属の力・構造緩和向け）や Gaussian / Fermi-Dirac スメアリング（幅 σ ≈ 0.05–0.2 eV）で滑らかにし、最終エネルギーは σ → 0 外挿値を使います。' },
        { lead: 'DIIS / Pulay 混合と Kerker 予条件付け', text: '体験ラボの線形混合 α は長波長成分が不安定になりやすいため、実務では過去数ステップの残差を最小二乗結合する Pulay（DIIS）法と、長波長誘電応答（q → 0 で 1/q² 発散するクーロン相互作用）を抑える Kerker フィルタ q²/(q²+q₀²) を組み合わせて高速収束させます。' },
      ],
    },
    {
      id: 'dft-int-gto-bsse',
      title: '分子系ガウス基底（GTO）と基底関数重ね合わせ誤差（BSSE）',
      paragraphs: [
        '孤立分子の量子化学計算（ORCA / Gaussian 等）では、縮約ガウス基底関数（Pople 系 6-311++G(d,p)、Karlsruhe 系 def2-TZVP、Dunning 相関一貫基底 cc-pVTZ など）を用います。特にアニオン・水素結合・非共有結合錯体では、広がりの大きい「分散（diffuse）関数（+ や ma-）」と電子雲の歪みを表す「分極（polarization）関数（d, p）」が不可欠です。',
      ],
      callout: {
        tone: 'amber',
        title: 'BSSE（基底関数重ね合わせ誤差）と Counterpoise 補正',
        text: '2 分子 A と B が近づいた二量体 AB の結合エネルギーを計算する際、有限基底では分子 A が相手 B の基底関数を「借りて」人工的にエネルギーを下げてしまい、結合エネルギーを過大評価します（BSSE）。対策として、十分な大きさの基底（def2-TZVP 以上）を使うか、相手分子の原子核・電子を消して基底関数だけ残したゴースト原子上で単量体を計算する Boys-Bernardi の Counterpoise 補正を行います。',
      },
      table: {
        headers: ['主要基底関数ファミリー', '代表例（低→高）', '設計思想・特徴', '推奨用途'],
        rows: [
          ['Pople 系（歴史的標準）', 'STO-3G → 6-31G(d) → 6-311++G(d,p)', '内殻 6 原始ガウス＋価電子 3-1-1 分割。過去文献との互換性が高い', '有機分子の予備検討・過去 B3LYP 論文の再現'],
          ['Karlsruhe def2 系（現代 DFT 筆頭）', 'def2-SVP → def2-TZVP → def2-QZVP', 'H〜Rn まで全周期表で一貫最適化。精度/コスト比と RI 補助基底が抜群', 'ORCA / TURBOMOLE での現代分子 DFT・COSMO-RS の第 1 選択'],
          ['Dunning 相関一貫系', 'cc-pVDZ → cc-pVTZ → aug-cc-pVQZ', '電子相関エネルギーの完全基底極限（CBS）外挿向けに厳密設計', 'CCSD(T)・MP2・ダブルハイブリッド汎関数の高精度ベンチマーク'],
          ['平面波＋PAW（周期系）', 'E_cut = 300 → 500 → 700 eV', '原子位置に依存しないため BSSE ゼロ＆Pulay 力ゼロ。単一変数で収束制御', 'VASP / Quantum ESPRESSO での結晶・金属・表面触媒・電池材料'],
        ],
      },
    },
    {
      id: 'dft-int-pbe-becke-benchmarks',
      title: '原著論文で見る PBE (1996) と Becke 3 パラメータハイブリッド (1993) の数理と精度比較',
      paragraphs: [
        '現代 DFT の二大柱である PBE（Perdew, Burke, & Ernzerhof, Phys. Rev. Lett. 77, 3865, 1996）とハイブリッド汎関数（Becke, J. Chem. Phys. 98, 5648, 1993）は、それぞれ「非経験的（基本物理定数のみ）」と「断熱接続＋少数パラメータ」という対照的な設計哲学から生まれました。',
        'PBE は従来の PW91 が抱えていた 6 つの問題（複雑な導出・過剰パラメータ・滑らかでないポテンシャルによる擬ポテンシャル作成障害・高密度極限の破綻・一様電子ガス線形応答の劣化等）を解決し、一様電子ガス以外の全パラメータを基本物理定数だけで決定しました。一方 Becke (1993) は、断熱接続公式の λ=0 極限が厳密交換（HF 交換）であることを根拠に、厳密交換 20% を混合する 3 パラメータ式（Eq. 2）で分子の熱化学誤差を半減させ、のちの B3LYP へと直結しました。',
      ],
      formulas: [
        {
          label: 'PBE (1996) Eq. (14)：非経験的交換増強因子 F_X(s)（Lieb-Oxford 上界と線形応答から一意決定）',
          tex: 'F_X(s) = 1 + \\kappa - \\frac{\\kappa}{1 + \\mu s^2 / \\kappa}, \\qquad \\kappa = 0.804, \\quad \\mu = \\beta\\frac{\\pi^2}{3} \\approx 0.21951',
          legend: [
            { symbol: 's = |\\nabla n| / (2 k_F n)', meaning: '無次元電子密度勾配（実在系では主に 0 ≤ s ≤ 3）' },
            { symbol: '\\kappa = 0.804', meaning: 'Lieb-Oxford 不等式上界 F_X(s) ≤ 1.804 を厳密に満たす非経験定数' },
          ],
        },
        {
          label: 'Becke (1993) Eq. (2)–(3)：3 パラメータ・ハイブリッド交換相関汎関数',
          tex: 'E_{xc} = E_{xc}^{\\mathrm{LSDA}} + a_0\\!\\left(E_x^{\\mathrm{exact}} - E_x^{\\mathrm{LSDA}}\\right) + a_X \\Delta E_x^{\\mathrm{B88}} + a_C \\Delta E_c^{\\mathrm{PW91}} \\quad (a_0 = 0.20,\\; a_X = 0.72,\\; a_C = 0.81)',
          legend: [
            { symbol: 'a_0 = 0.20', meaning: 'G1 データベース（原子化エネルギー 56・イオン化 42・プロトン親和力 8・原子全エネルギー 10）の最小二乗最適値。B3LYP の「20% HF 交換」の原点' },
          ],
        },
      ],
      table: {
        headers: ['手法（原著ベンチマーク出典）', '分子の原子化エネルギー MAE (kcal/mol)', 'イオン化ポテンシャル MAE (eV)', '原著で示された特徴'],
        rows: [
          ['UHF（PBE 1996 Table I, 20分子）', '71.2', '—', '電子相関を完全に欠き、結合エネルギーを大幅に過小評価'],
          ['LSD / LDA（PBE 1996 Table I, 20分子）', '31.4', '—', '分子結合を約 1 eV/bond 強く見積もりすぎる（過結合：Overbinding）'],
          ['PW91 / PBE（PBE 1996 Table I, 20分子）', '8.0 (PW91) / 7.9 (PBE)', '—', '非経験パラメータのみで LSD の誤差を 1/4 へ削減。固体・金属の標準'],
          ['GGA のみ（Becke 1993 Table V, G1 56分子）', '5.7', '0.15', '非水素化物でわずかな過結合傾向が残る'],
          ['Becke 3 パラメータ Hybrid（Becke 1993 Table V）', '2.4', '0.14', '厳密交換 20% 導入により誤差を GGA の半分以下（化学精度 2 kcal/mol 近傍）へ改善'],
          ['ab initio G2 理論（Becke 1993 Table V 参照値）', '1.2', '0.05', '高精度波動関数法だが計算コストが原子数とともに急増'],
        ],
      },
    },
  ],
  advanced: [
    {
      id: 'dft-adv-levy-adiabatic',
      title: 'Levy-Lieb 拘束探索定式化と断熱接続公式（交換相関ホールの厳密物理）',
      paragraphs: [
        '元の Hohenberg-Kohn 定理は「ある外部ポテンシャルの基底状態として実現できる電子密度（v-表現可能性）」の制約を抱えていましたが、Levy（1979）と Lieb（1983）は「任意の N-表現可能電子密度 ρ に対して、その密度を与えるすべての反対称 N 電子波動関数 Ψ → ρ の中から ⟨Ψ|T̂+V̂_ee|Ψ⟩ の下限を取る」2 段階の拘束探索（Constrained Search）により、縮退基底状態も含めた厳密な変分基盤を確立しました。',
        'さらに、電子間相互作用を結合定数 λ ∈ [0, 1] で λ V̂_ee として連続的にスイッチオンしながら電子密度 ρ(r) を一定に保つ「断熱接続（Adiabatic Connection）」を用いると、厳密な交換相関エネルギー E_xc[ρ] はλ-平均交換相関ホール n_xc(r, r\') とのクーロン積分として表せます。これこそが、λ=0（厳密 Hartree-Fock 交換）と λ=1（半局所 DFT）を内挿するハイブリッド汎関数の理論的正当化（Becke 1993）です。',
      ],
      formulas: [
        {
          label: 'Levy-Lieb 普遍汎関数と断熱接続公式',
          tex: 'F_{\\mathrm{LL}}[\\rho] = \\min_{\\Psi \\to \\rho} \\langle \\Psi | \\hat{T} + \\hat{V}_{ee} | \\Psi \\rangle, \\qquad E_{xc}[\\rho] = \\int_0^1 \\! d\\lambda \\; \\langle \\Psi_\\lambda | \\hat{V}_{ee} | \\Psi_\\lambda \\rangle - E_H[\\rho]',
          legend: [
            { symbol: '\\Psi_\\lambda', meaning: '相互作用強度 λ の下で真の密度 ρ(r) を再現する基底波動関数（λ=0 が Kohn-Sham 行列式、λ=1 が実系）' },
            { symbol: '\\int n_{xc}(\\mathbf{r}, \\mathbf{r}\') d\\mathbf{r}\' = -1', meaning: '交換相関ホールの厳密な和則（ある電子の周囲からちょうど電子 1 個分の密度が排除される）' },
          ],
        },
      ],
    },
    {
      id: 'dft-adv-sie-dftu-tddft',
      title: '自己相互作用誤差（SIE）・分率電荷直線性・DFT+U・TD-DFT・DFPT',
      paragraphs: [
        '厳密 DFT では、電子数 N を連続的に変化させたときの全エネルギー E(N) は整数 N の間で厳密に区分線形（Piecewise Linear）になり、整数点で微分不連続性（Derivative Discontinuity Δ_xc）を持ちます。ところが LDA や GGA では 1 電子系ですら自己 Hartree 斥力を交換項で完全に打ち消せない（自己相互作用誤差：SIE）ため、E(N) が下に凸に湾曲してしまいます。この「非局在化誤差」が、バンドギャップ過小評価・電荷移動励起破綻・遷移金属 3d/4f 電子の誤った金属化の根本原因です。',
      ],
      formulas: [
        {
          label: 'Dudarev 型 DFT+U（局在 d/f 軌道への Hubbard 補正）',
          tex: 'E_{\\mathrm{DFT}+U} = E_{\\mathrm{DFT}} + \\frac{U_{\\mathrm{eff}}}{2} \\sum_{I, \\sigma} \\mathrm{Tr}\\!\\left[ \\mathbf{n}^{I\\sigma}(\\mathbf{1} - \\mathbf{n}^{I\\sigma}) \\right]',
          legend: [
            { symbol: '\\mathbf{n}^{I\\sigma}', meaning: '原子サイト I・スピン σ の局在 d/f 軌道占有行列。固有値が整数 0 または 1 に近づくほどペナルティが 0 になり局在化を促す' },
            { symbol: 'U_{\\mathrm{eff}} = U - J', meaning: '線形応答法（Cococcioni & de Gironcoli）等から第一原理的に決定できる有効オンサイトクーロン反発パラメータ' },
          ],
        },
        {
          label: 'Grimme DFT-D3 分散力補正と TD-DFT 線形応答（Casida 方程式）',
          tex: 'E_{\\mathrm{disp}}^{\\mathrm{D3}} = -\\sum_{A<B}\\sum_{n=6,8} s_n \\frac{C_n^{AB}}{R_{AB}^n} f_{d,n}(R_{AB}), \\qquad \\begin{pmatrix} \\mathbf{A} & \\mathbf{B} \\\\ \\mathbf{B}^* & \\mathbf{A}^* \\end{pmatrix} \\begin{pmatrix} \\mathbf{X} \\\\ \\mathbf{Y} \\end{pmatrix} = \\omega \\begin{pmatrix} \\mathbf{1} & \\mathbf{0} \\\\ \\mathbf{0} & -\\mathbf{1} \\end{pmatrix} \\begin{pmatrix} \\mathbf{X} \\\\ \\mathbf{Y} \\end{pmatrix}',
          legend: [
            { symbol: 'C_6^{AB}, C_8^{AB}', meaning: '原子の配位数に依存する分散係数。f_{d,n} は近距離での発散を防ぐダンピング関数（Becke-Johnson 減衰 D3(BJ) が標準）' },
            { symbol: '\\omega', meaning: 'TD-DFT（時間依存 DFT）の Casida 固有値問題から得られる垂直励起エネルギー（UV-Vis 吸収・蛍光スペクトル）' },
          ],
        },
      ],
      bullets: [
        { lead: 'レンジ分離ハイブリッド（HSE06 / ωB97X-D）', text: 'クーロン演算子 1/r を erfc(μr)/r（短距離）＋ erf(μr)/r（長距離）へ分割します。分子の電荷移動励起には長距離で 100% HF 交換を使う ωB97X-D が、周期系固体（金属・半導体）では長距離 HF の発散を避けつつ短距離 25% HF を混ぜる HSE06 が極めて強力です。' },
        { lead: 'DFPT（密度汎関数摂動理論）', text: '原子変位や外部電場を摂動として Kohn-Sham 軌道の 1 次応答を直接解く手法です。スーパーセルの有限差分なしで、任意の波数 q におけるフォノン分散・誘電率テンソル ε_∞・Born 有効電荷・ラマン強度を精密に計算できます。' },
        { lead: 'RPA とダブルハイブリッド（ヤコブの梯子 第5段）', text: '非占有 Kohn-Sham 軌道まで取り込んで MP2 相関や乱雑位相近似（RPA）を評価します。コストは O(N⁴〜N⁵) ですが、長距離分散力・金属表面吸着・多形エネルギー差を高精度に再現でき、MLIP の Δ-ラーニング用リファレンスとしても注目されています。' },
      ],
      table: {
        headers: ['代表汎関数（梯子段）', 'HF 交換混合', '分散力補正', '得意分野・代表精度', '弱点・計算コスト'],
        rows: [
          ['LDA / LSDA（第 1 段）', '0%', 'なし', '一様金属・構造の定性見積り（超高速）', '分子結合を約 30 kcal/mol 過結合'],
          ['PBE（第 2 段 GGA）', '0%', 'D3(BJ) 推奨', '固体・金属・触媒スラブの標準（非経験）', 'バンドギャップ 30–50% 過小・障壁過小'],
          ['r²SCAN（第 3 段 meta-GGA）', '0%（運動密度 τ 使用）', '+rVV10 / D4', '構造・相安定性・反応熱を GGA 並コストで大幅改善', '数値グリッドをやや細かくする必要あり'],
          ['B3LYP-D3（第 4 段 Hybrid）', '20%（全域）', 'D3(BJ) 必須', '有機分子の熱化学・構造・IR の定番（MAE ~2.4 kcal/mol）', '電荷移動励起や金属固体には不向き'],
          ['HSE06（第 4 段 遮蔽 Hybrid）', '短距離 25% / 長距離 0%', 'D3 併用可', '半導体・酸化物のバンドギャップ予測（Si ≈ 1.14 eV）', '平面波計算で PBE の 10–50 倍重い'],
          ['ωB97X-D（第 4 段 長距離 Hybrid）', '短距離 22%→長距離 100%', '内蔵 D2/D3', '反応障壁・非共有結合・電荷移動 TD-DFT で最高クラス', '固体周期系では計算コストが極めて高い'],
          ['B2PLYP-D3（第 5 段 Double Hybrid）', '53% HF + 27% MP2', 'D3(BJ)', '化学精度（~1 kcal/mol）に迫る分子エネルギー参照', 'O(N⁵) 計算量・大きな基底（QZVP）が必要'],
        ],
      },
    },
    {
      id: 'dft-adv-hk-ks-original',
      title: '原著論文の核心数理：HK (1964) の勾配展開限界・KS (1965) の 2/3 係数と校正注記・Burke (2012) のバンドギャップ理論',
      paragraphs: [
        'Hohenberg & Kohn (Phys. Rev. 136, B864, 1964) は普遍汎関数 F[n] の存在証明だけでなく、一様電子ガスの応答核 K(q) が波数 q = 2k_F に特異性（dK/dq → +∞）を持つことから、長距離フリーデル振動 cos(2k_F r + δ)/r³ や原子の電子殻振動は「べき級数の勾配展開（Thomas-Fermi の拡張）では原理的に記述できない」ことを証明しました。',
        '翌年の Kohn & Sham (Phys. Rev. 140, A1133, 1965) は、非相互作用運動エネルギー T_s[n] を厳密軌道で扱うことで原子核近傍の無限大発散と殻振動欠落を一挙に解決しました。さらに局所交換ポテンシャルが Slater (1951) の Xα 交換の正確に 2/3 倍であることを示し、第 III 節で Mermin の有限温度自由エネルギー Ω[n] へ拡張、そして論文末尾（p. A1138）の有名な「Note added in proof（校正時追記）」で厳密ポテンシャル v_xc(r) ≡ δE_xc[n]/δn(r) の完全な形式を与えました。',
      ],
      formulas: [
        {
          label: 'Kohn-Sham (1965) Eq. (2.18)–(2.19) と基本ギャップの厳密関係（Burke 2012, Sec. III）',
          tex: '\\mu_x(\\mathbf{r}) = -\\frac{1}{\\pi}\\left(3\\pi^2 n(\\mathbf{r})\\right)^{1/3} = \\frac{2}{3} v_x^{\\mathrm{Slater}}(\\mathbf{r}), \\qquad E_{\\mathrm{gap}}^{\\mathrm{fund}} = I - A = \\left(\\varepsilon_{\\mathrm{LUMO}}^{\\mathrm{KS}} - \\varepsilon_{\\mathrm{HOMO}}^{\\mathrm{KS}}\\right) + \\Delta_{xc}',
          legend: [
            { symbol: '\\frac{2}{3} v_x^{\\mathrm{Slater}}', meaning: 'KS 交換ポテンシャルは占有軌道平均（Slater）ではなくフェルミ面 k = k_F 上の値に一致する（密度再配分はフェルミ準位近傍で起きるため）' },
            { symbol: '\\Delta_{xc}', meaning: '交換相関汎関数の微分不連続性。厳密な E_xc を使っても KS 軌道差だけでは基本ギャップ I−A を約 50% 過小評価する根本理由（Burke 2012）' },
          ],
        },
      ],
      bullets: [
        { lead: '弱い相互作用（van der Waals 分散力）の 3 アプローチ（Burke 2012, Sec. X）', text: '半局所汎関数は密度重なりに比例して指数減衰するため −C₆/R⁶ が出ません。①非経験的非局所汎関数 vdW-DF（Langreth–Lundqvist, Soler 高速化アルゴリズム）、②経験的対ポテンシャル補正 DFT-D（Grimme）、③密度依存の分極率から C₆ を決める Tkatchenko–Scheffler（TS）法の 3 系統が現代標準です。' },
        { lead: 'なぜ「固体は DFT、分子は ab initio」と呼ばれたか（Burke 2012, Sec. VIII）', text: '金属（ゼロギャップ系）では Hartree-Fock 法にフェルミ面近傍の特異性が生じるため、固体物理では DFT が事実上唯一の第一原理（ab initio）手法として普及しました。一方、化学分野では高精度波動関数法（CCSD(T) 等）が小分子のベンチマーク基準を与え、DFT は「同じ計算資源で常に約 10 倍大きい原子数を扱える主力」として相補的に機能します。' },
      ],
    },
  ],
};
