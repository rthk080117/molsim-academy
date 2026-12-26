import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const COSMO_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'cosmo-beg-why-fast',
      title: 'なぜ COSMO-RS / COSMO-SAC は MD の何万倍も速く溶解度を予測できるの？',
      paragraphs: [
        'MD シミュレーションで「ある薬剤や溶質が 100 種類の溶媒にどれくらい溶けるか」を自由エネルギー計算（TI / FEP）で調べようとすると、溶媒ごとに何千もの溶媒分子を並べて何十ナノ秒も動かす必要があり、100 溶媒なら数週間〜数ヶ月かかります。',
        'COSMO-RS / COSMO-SAC は発想を根本から転換しました。各分子について DFT の連続体計算（COSMO）をたった 1 回だけ行って「表面の電気模様（σ-profile）」をデータベースに保存しておけば、あとは 1 次元の統計熱力学方程式を数ミリ秒解くだけで、100 溶媒 × 任意温度 × 任意混合比率の活量係数・溶解度・気液平衡・液液抽出を一瞬で全通り計算できます。',
      ],
      table: {
        headers: ['代表的な分子', 'σ-profile の特徴的なピーク位置', '化学的キャラクター', '相溶性の直感'],
        rows: [
          ['水（H₂O）', '左端（−0.016）と右端（+0.017）に巨大ピーク、中央は少ない', '最強クラスの両性水素結合分子', '極性・水素結合分子を強く溶かし、無極性油を強く弾く（疎水効果）'],
          ['n-ヘキサン / トルエン', '中央（σ ≈ 0）に鋭い単一ピークのみ', '完全無極性（分散力支配）', '水と激しく相分離（ln γ∞ > 6）。無極性同士は理想溶液に近い'],
          ['エタノール / メタノール', '中央（アルキル基）＋左右両端（OH 基）', '両親媒性（極性＋無極性）', '水とも油とも馴染みやすく、共溶媒・抽出剤として万能'],
          ['アセトン / DMSO / THF', '中央＋右側（σ > +0.012）のみ強いピーク', '非プロトン性・水素結合アクセプタ', '自分同士では水素結合できないが、ドナー（クロロホルム・水・フェノール）と強く安定化'],
          ['クロロホルム（CHCl₃）', '中央＋左側（σ ≈ −0.010）に肩ピーク', '弱い水素結合ドナー特化', 'アクセプタ（アセトン・酢酸エチル）と混ぜると負の偏差（γ∞ < 1、発熱混合）'],
        ],
      },
      callout: {
        tone: 'amber',
        title: 'コンフォーマー（配座異性体）を無視すると大外れするケース',
        text: 'エチレングリコールやカルボン酸・医薬品分子のように分子内で水素結合を折りたためる柔軟な分子では、「極性溶媒（水）の中では伸びた形」「無極性溶媒（ヘキサン）の中では分子内水素結合で丸まった形」を取ります。単一構造ではなく複数の安定コンフォーマーを COSMO 計算に含めることで予測精度が劇的に改善します。',
      },
    },
    {
      id: 'cosmo-beg-strengths',
      title: 'COSMO-RS / SAC が得意なこと・苦手なこと（使いどころガイド）',
      bullets: [
        { lead: '極めて得意な領域', text: '新溶媒スクリーニング（1,000 溶媒から上位 10 候補を数分で抽出）、気液平衡（VLE）・共沸点予測、液液抽出（分配係数 log P / K_ow）、イオン液体・深共晶溶媒（DES）のスクリーニング、実験データの無い新規合成中間体の物性推算。' },
        { lead: '注意・補助が必要な領域', text: '①固体溶解度の絶対値予測には結晶の融点 T_m と融解エンタルピー ΔH_fus（実験値 1 点または別推算）が必要。②強電解質（高濃度塩水溶液）や長距離イオン相関には Pitzer/e-COSMO 拡張が必要。③高分子鎖の絡み合いや反応速度（活性化エネルギー）は MD や DFT の守備範囲です。' },
      ],
    },
    {
      id: 'cosmo-beg-virtual-cubic-dielectric',
      title: 'なぜ連続体モデル（COSMO）は水では大成功し、アセトンでは限界があるのか？（Klamt, 1995）',
      paragraphs: [
        'Klamt (1995) は「仮想の立方体分子」を用いた思考実験（Fig. 1）で、従来の誘電連続体モデルの限界と COSMO-RS の必然性を明快に説明しました。水分子は正負の遮蔽電荷密度（σ ∈ [−0.03, +0.03] e/Å²）をバランス良く持つため、周囲の水分子とペアを組むと基底状態の電荷ミスマッチがわずか 1% 程度しか残らず、完全導体（ε → ∞）に近い理想的な遮蔽を示します。',
        '対照的に、アセトンは負の極性表面（O 原子側）を多く持つ一方で対応する強い正の極性表面（H 原子側）が不足しているため、純液体中でも電荷ミスマッチが約 1/3 も解消できずに残ります（誘電飽和）。Klamt et al. (1998, Appendix 1) の厳密評価でも、水では双極子の 80% 配向が必要である一方、アセトンやメタノールでは 50% で配向遮蔽が飽和してしまうことが示されています。COSMO-RS はこの「現実の溶媒分子同士のミスマッチ残存」を表面セグメント統計熱力学で定量化しました。',
      ],
    },
    {
      id: 'cosmo-beg-klamt2011-dcsm-critique',
      title: '誘電連続体モデル（DCSM）の根本的破綻（7 kT 配向飽和）と「北極＝完全導体」の発想（Klamt, 2011 WIREs 総説）',
      paragraphs: [
        'Klamt (2011, WIREs Comput. Mol. Sci. 1, 699–709) は、従来の誘電連続体溶媒モデル（PCM 等）がなぜ「誘電率 ε がほぼ同じなのに溶媒性質がまるで異なる組み合わせ（シクロヘキサン vs ベンゼン、メトキシフェノール vs ヘプタノン）」を原理的に区別できないのかを、明快な統計熱力学計算で証明しました。極性溶媒を均一な線形誘電体 ε として扱うには、溶質双極子に対する最隣接溶媒双極子の再配向エネルギーが熱エネルギー kT（室温で約 2.5 kJ/mol）より十分小さい（線形応答領域）ことが必須前提です。',
        'ところが典型的な 2 Debye の双極子同士（半径 2 Å・距離 4 Å）の再配向エネルギーは 17 kJ/mol（約 7 kT！）に達し、周囲の導体遮蔽による減衰を最大限に見込んでもわずか 20% しか減らず、さらに水素結合が 10〜30 kJ/mol も上乗せされます。つまり極性溶媒の第 1 溶媒和殻は線形応答とは程遠い「配向飽和」状態にあり、マクロ誘電率 ε だけで極性溶媒を記述する理論的根拠自体が成り立たないのです。そこで COSMO-RS は、従来の量子化学の出発点である「真空（地球の南極）」ではなく「完全導体中の非相互作用分子（地球の北極）」を基準状態に据え、2,436 件の実験溶媒和自由エネルギーに対して平均絶対誤差 0.5 kcal/mol（実験誤差上限に迫る精度）を達成しました。',
      ],
      bullets: [
        { lead: '多配座（Multiple Conformations）の自己無撞着処理（Klamt, 2011 Sidebar）', text: '分子内水素結合を持つ低極性配座と開いた高極性配座は、水とヘキサンで存在比が劇的に入れ替わります。COSMOtherm では各配座の化学ポテンシャル μ_S^X（Eq. 11）から配座分配関数を自己無撞着に評価します。' },
        { lead: '中性分子パラメータのまま広がる応用領域（p. 706–707）', text: '2002 年にイオン液体（アニオン＋カチオン混合物）への予測適用が実証されたほか、水系・非水系 pK_a、液液界面・ミセル・生体膜分配（COSMOmic）、および σ-moments を記述子とした QSAR（血液脳関門分配・土壌吸着・活性炭吸着）へと広がっています。' },
      ],
    },
  ],
  intermediate: [
    {
      id: 'cosmo-int-cavity-averaging',
      title: 'COSMO 連続体空洞方程式から σ-profile 生成までの厳密ステップ',
      paragraphs: [
        'COSMO 計算では、各原子を中心に Bondi ファンデルワールス半径の約 1.17 倍の球を重ね合わせた分子表面（SAS / Connolly 表面）を構築し、約 500〜2,000 個の微小表面セグメントに分割します。完全導体内では表面電位が厳密に 0 となるため、溶質の量子化学的静電ポテンシャルを打ち消す遮蔽電荷ベクトル q* を線形方程式から解きます。',
        '得られた生の表面電荷密度 σ_m = q_m* / a_m は、微小セグメント同士の数値ノイズを均すため、有効接触半径 r_av（標準で約 0.5–0.817 Å）を用いた面積加重ガウス平滑化を施して σ_ave へ変換し、ヒストグラム化することで分子の σ-profile を得ます（Bell et al., 2020）。',
      ],
      formulas: [
        {
          label: '完全導体遮蔽電荷の線形方程式と表面電荷の平滑化公式',
          tex: '\\mathbf{A}\\mathbf{q}^* = -\\boldsymbol{\\Phi}_{\\mathrm{solute}}, \\qquad \\sigma_m = \\frac{\\sum_n \\sigma_n^* \\frac{r_n^2 r_{\\mathrm{av}}^2}{r_n^2 + r_{\\mathrm{av}}^2} \\exp\\!\\left(-\\frac{d_{mn}^2}{r_n^2 + r_{\\mathrm{av}}^2}\\right)}{\\sum_n \\frac{r_n^2 r_{\\mathrm{av}}^2}{r_n^2 + r_{\\mathrm{av}}^2} \\exp\\!\\left(-\\frac{d_{mn}^2}{r_n^2 + r_{\\mathrm{av}}^2}\\right)}',
          legend: [
            { symbol: 'd_{mn}', meaning: '表面セグメント m と n の間の 3 次元距離' },
            { symbol: 'r_{\\mathrm{av}}', meaning: '物理的な表面接触パッチの有効半径（セグメント平均化スケール）' },
          ],
        },
      ],
    },
    {
      id: 'cosmo-int-thermo-apps',
      title: '活量係数 γ_i から実務の相平衡（VLE・LLE・SLE・log P）へ換算する実用式',
      paragraphs: [
        'COSMO-RS / COSMO-SAC の出力である活量係数 γ_i(x, T) と化学ポテンシャル μ_i^S は、化学工学・創薬のあらゆる平衡物性へ以下の厳密熱力学式で直結します。',
      ],
      formulas: [
        {
          label: '気液平衡（VLE）・液液平衡（LLE）・固体溶解度（SLE）・分配係数（log P）',
          tex: 'y_i P = x_i \\gamma_i P_i^{\\mathrm{sat}} \\;(\\text{VLE}), \\qquad x_i^{\\alpha}\\gamma_i^{\\alpha} = x_i^{\\beta}\\gamma_i^{\\beta} \\;(\\text{LLE})',
        },
        {
          tex: '\\ln x_i^{\\mathrm{sat}} = -\\frac{\\Delta H_{\\mathrm{fus}}}{R}\\left(\\frac{1}{T} - \\frac{1}{T_m}\\right) - \\ln \\gamma_i(x_i^{\\mathrm{sat}}, T) \\;(\\text{SLE}), \\qquad \\log_{10} P_{\\mathrm{ow}} = \\log_{10}\\!\\left(\\frac{\\gamma_i^{\\mathrm{water},\\infty}\\, V_m^{\\mathrm{water}}}{\\gamma_i^{\\mathrm{octanol},\\infty}\\, V_m^{\\mathrm{octanol}}}\\right)',
          legend: [
            { symbol: 'P_i^{\\mathrm{sat}}', meaning: '純成分 i の飽和蒸気圧（気相の基準エネルギー差または Antoine 式から取得）' },
            { symbol: '\\Delta H_{\\mathrm{fus}}, T_m', meaning: '溶質結晶の融解エンタルピーと融点。同一溶質の溶媒ランキングだけなら ΔG_fus が相殺され ln γ_i の比較だけで決まる！' },
          ],
        },
      ],
    },
    {
      id: 'cosmo-int-klamt-1993-1998',
      title: '原著に基づく COSMO（1993）→ COSMO-RS 精密化（1998）の核心とパラメータ',
      paragraphs: [
        'Klamt & Schüürmann (1993) が提案した COSMO は、複雑な有限誘電率の境界条件を直接解く代わりに、まず完全導体（ε = ∞）の境界条件 Φ = B Q + A q* = 0 から遮蔽電荷 q* = −A⁻¹ B Q（Eq. 9–10）を求め、誘電スケーリング因子 f(ε) = (ε − 1)/(ε + 1/2)（Appendix A）を掛けることで相対誤差を 1/(2ε) 未満（水で 0.6% 未満）に抑えました。しかも遮蔽エネルギー ΔE の解析的幾何勾配（Eq. 13–16）が極めて低コストで得られるため、溶液中の分子構造最適化が初めて実用的になりました（例：水中でのグリシン双性イオン開環による 7.3 kcal/mol の安定化）。',
        '続いて Klamt, Jonas, Bürger, & Lohrenz (1998) は DFT（DMol BPW91/DNP）を用いて 217 化合物・642 実験データ点（6 種物性）を横断検証し、わずか 8 個の汎用パラメータ（Table 4：r_av = 0.5 Å, a_eff = 7.1 Å², α\' = 1288, f_corr = 2.4, c_hb = 7400, σ_hb = 0.0082 e/Å², λ = 0.14 等）と元素ごとの 2 パラメータ（空洞半径 ≈ 120% vdW 半径・分散係数 γ_k, Table 3）だけで全物性 RMS 誤差 0.40 kcal/mol（平衡定数で係数 2 程度）を達成しました。特に明示的な水素結合項 E_hb（Eq. 22）の導入によって RMS が 0.8 → 0.4 kcal/mol へと半減したこと、さらに空洞外へしみ出す電子密度を補正する「外在電荷補正（Outlying Charge Correction）」を省くと最大 25% もの誤差が生じることが実証されています。',
      ],
      formulas: [
        {
          label: 'Klamt & Schüürmann (1993) COSMO 遮蔽電荷・エネルギー（Eq. 10, 12）と誘電スケーリング',
          tex: '\\mathbf{q}^* = -\\mathbf{A}^{-1}\\mathbf{B}\\mathbf{Q}, \\qquad \\Delta E_{\\mathrm{COSMO}} = -\\frac{1}{2} f(\\varepsilon)\\, \\mathbf{Q}^\\top \\mathbf{B}^\\top \\mathbf{A}^{-1}\\mathbf{B}\\mathbf{Q}, \\qquad f(\\varepsilon) = \\frac{\\varepsilon - 1}{\\varepsilon + 1/2}',
          legend: [
            { symbol: 'f(\\varepsilon)', meaning: '完全導体解を有限誘電率 ε へスケーリングする因子（相対誤差 < 1/(2ε)、水で < 0.6%）' },
          ],
        },
        {
          label: 'Klamt et al. (1998) ミスフィット項＋水素結合項（Eq. 22）と相関記述子 σ_ν^⊥',
          tex: 'E_{\\mathrm{misfit}} = \\frac{\\alpha\'}{2}(\\sigma + \\sigma\')^2, \\qquad E_{\\mathrm{hb}} = c_{\\mathrm{hb}} \\max\\!\\left[0,\\; \\sigma_{\\mathrm{acc}} - \\sigma_{\\mathrm{hb}}\\right] \\min\\!\\left[0,\\; \\sigma_{\\mathrm{don}} + \\sigma_{\\mathrm{hb}}\\right]',
          legend: [
            { symbol: 'c_{\\mathrm{hb}}, \\sigma_{\\mathrm{hb}}', meaning: 'Klamt et al. (1998) Table 4 の最適化値：c_hb = 7400, σ_hb = 0.0082 e/Å²（電子分極因子 f_pol ≈ 0.64 に対応）' },
          ],
        },
      ],
    },
    {
      id: 'cosmo-int-klamt2011-oce-cavity',
      title: 'COSMO vs PCM / IEFPCM の本質差：外在電荷耐性・x = 0.5 の誤解解消・Klamt 空洞半径（Klamt, 2011）',
      paragraphs: [
        'Klamt (2011, p. 700–702) は、COSMO が古典的誘電体 PCM や IEFPCM と比べて数値的に圧倒的優位を持つ理由を境界条件演算子の違いから明快に解き明かしています。厳密誘電境界条件（Eq. 1）は表面法線方向の「電場演算子 E⊥（ポテンシャルの勾配＋法線ベクトル）」を要するため、空洞外へわずかにしみ出す電子密度（外在電荷）に対して極めて過敏であり、外在電荷誤差（OCE）が中性分子で 20%、陰イオンでは溶媒和エネルギー自体を超える 100% 以上に達していました。一方 COSMO（Eq. 2）はあらゆる量子化学コードに標準実装されている「静電ポテンシャル演算子 V」のみを用いるため OCE 感度が約 1 桁低く、のちに開発された IEFPCM / SS(V)PE と同等の OCE 抑制をより低コストで実現します。',
        'また実務で非常に重要な誤解として「COSMO は高誘電率の極性溶媒にしか使えない」とよく言われますが、これは C-PCM などの再実装がスケーリング関数 f(ε) = (ε − 1)/(ε + x)（Eq. 3）の定数 x を 0 に固定してしまった影響です。原著の最適値 x = 0.5 を用いれば、中性化合物については一般的な溶媒の下限である ε = 2（無極性アルカン）まで極めて高精度であり、Barone らの検証でも中性分子（x = 0.5）・イオン（x = 0）の C-PCM 結果は IEFPCM と実質同一であることが確認されています。空洞構築でも、高コストで外部 SCF 収束が不安定な等電子密度空洞に定量的利点はなく、元素固有の原子中心球（DFT では Bondi 半径の約 1.2 倍となる Klamt 半径、HF では静電過大評価のため大きめ）＋球交差部の三角形閉鎖アルゴリズムが最も安定・高精度です。',
      ],
      formulas: [
        {
          label: '厳密誘電 PCM（Eq. 1）vs COSMO 導体境界演算子（Eq. 2）とスケーリング関数（Eq. 3, Klamt 2011）',
          tex: '\\mathbf{A}_D = \\mathbf{E}^\\perp - \\frac{4\\pi\\varepsilon}{\\varepsilon - 1}\\mathbf{S}^{-1} \\;(\\text{PCM}) \\quad\\text{vs}\\quad \\mathbf{A}_C = \\mathbf{V}, \\; \\mathbf{B}_C = f(\\varepsilon)\\tilde{\\mathbf{V}}, \\; f(\\varepsilon) = \\frac{\\varepsilon - 1}{\\varepsilon + x}',
          legend: [
            { symbol: 'x = 0.5', meaning: '中性溶質の最適値。無極性溶媒（ε = 2）まで高精度を維持（x = 0 は低誘電溶媒中のイオン専用だが実用上まれ）' },
          ],
        },
      ],
    },
  ],
  advanced: [
    {
      id: 'cosmo-adv-statmech-comparison',
      title: '独立表面セグメント対アンサンブルの統計熱力学導出と COSMO-RS vs COSMO-SAC 各版の厳密比較',
      paragraphs: [
        'COSMO-RS / COSMO-SAC の統計熱力学は、液体中の全分子表面を面積 a_eff の独立な表面セグメント対の集合（準化学近似 / Guggenheim の局所組成理論の極限）とみなし、セグメント対接触の分配関数を最大化（自由エネルギー最小化）することで自己無撞着な σ-potential（またはセグメント活量係数 Γ_S(σ)）方程式を導出します。',
        'Klamt の COSMO-RS と Lin & Sandler の COSMO-SAC（および NIST の COSMO-SAC-dsp / 2010, Bell et al., 2020）は同じ物理思想を共有しながら、①エネルギーの基準状態（COSMO-RS は仮想完全導体基準 μ_S(σ)、COSMO-SAC は純成分参照のセグメント活量係数 Γ_S(σ)）、②水素結合の原子種分離（OH 基 vs その他 OT vs 非水素結合 NHB の 3 プロファイル分割）、③分散力項の扱い、④組合せ項（Staverman-Guggenheim 式）のパラメータにおいて洗練された違いを持ちます。',
      ],
      formulas: [
        {
          label: 'COSMO-SAC のセグメント活量係数 Γ_S(σ) と Staverman-Guggenheim 組合せ項',
          tex: '\\ln \\Gamma_S(\\sigma_m) = -\\ln\\!\\left[ \\sum_n p_S(\\sigma_n)\\,\\Gamma_S(\\sigma_n)\\exp\\!\\left(-\\frac{\\Delta W(\\sigma_m, \\sigma_n)}{RT}\\right) \\right]',
        },
        {
          tex: '\\ln \\gamma_i^{\\mathrm{comb,SG}} = \\ln\\frac{\\phi_i}{x_i} + \\frac{z}{2} q_i \\ln\\frac{\\theta_i}{\\phi_i} + l_i - \\frac{\\phi_i}{x_i}\\sum_j x_j l_j, \\qquad l_i = \\frac{z}{2}(r_i - q_i) - (r_i - 1)',
          legend: [
            { symbol: '\\phi_i, \\theta_i', meaning: '分子 i の体積分率と表面積分率（r_i = V_i/V_std, q_i = A_i/A_std、配位数 z = 10）' },
            { symbol: '\\Delta W(\\sigma_m, \\sigma_n)', meaning: '交換エネルギー = (α\'/2)(σ_m+σ_n)² + c_HB(t_m, t_n)(σ_acc - σ_HB)(σ_don + σ_HB)（COSMO-SAC-2010 では OH-OH, OH-OT, OT-OT で異なる c_HB を設定）' },
          ],
        },
      ],
      bullets: [
        { lead: 'COSMO-SAC-dsp（分散力明示拡張）', text: '標準の COSMO-SAC は無極性分子間の分散力差（例：フッ素系溶媒 vs 炭化水素の非混和性）が弱点でしたが、元素固有の分散パラメータ w_i を導入した COSMO-SAC-dsp（Hsieh et al. / Bell et al., 2020）により、パーフルオロアルカンや水-アルカン系の精度が大きく向上しました。' },
        { lead: 'DFT 汎関数・基底の一貫性原則', text: 'COSMO-RS / SAC のパラメータ（α\', c_HB, σ_HB, a_eff）は特定の DFT レベル（例：DMol3 VWN-BP / DNP、TURBOMOLE BP86/TZVP、ORCA BP86/def2-TZVP）から出力された σ 分布に最適化されています。別の汎関数（例：B3LYP や HF）の .cosmo ファイルを混ぜると電荷分極スケールが数% ズレて活量係数に系統誤差が生じるため、必ず統一します（openCOSMO-RS, Gerlach et al., 2024）。' },
        { lead: 'イオン液体・深共晶溶媒（DES）・電解質への拡張', text: 'イオン液体はカチオンとアニオンを独立成分（モル比 1:1）として扱う「電離イオンアプローチ」により、無数のカチオン×アニオン組合せのガス吸収能（CO₂ 溶解度等）をゼロからスクリーニングできます。高濃度強電解質では Pitzer-Debye-Hückel 長距離静電項を加算する拡張が標準です。' },
      ],
    },
    {
      id: 'cosmo-adv-lin-sandler-gibbs-duhem',
      title: 'Lin & Sandler (2002) COSMO-SAC の熱力学的一貫性（Gibbs–Duhem 証明）と UNIFAC 比較ベンチマーク',
      paragraphs: [
        'Lin & Sandler (2002, Ind. Eng. Chem. Res. 41, 899–913) は、オリジナル COSMO-RS（Klamt 1998, Eq. 17）の組合せ項が表面セグメントを区別可能として縮重度を過剰計上しており、分子表面積の異なる 2 成分混合物（A₁ ≠ A₂）で熱力学の基本恒等式である Gibbs–Duhem 方程式を厳密には満たさないことを数学的に証明しました（Appendix 2, Eq. A2.2）。',
        'この不整合を解消するため、Lin & Sandler は純液体基準のセグメント活量係数 Γ_S(σ_m)（Eq. 10）と厳密に Gibbs–Duhem を満たす Staverman–Guggenheim 組合せ項（Eq. 3, 12）を結合した COSMO-SAC を導出しました。特筆すべきはパラメータ数の圧倒的な少なさであり、UNIFAC（168 個）や修正 UNIFAC（612 個）の官能基相互作用パラメータに対し、COSMO-SAC の調整可能なセグメントパラメータはわずか 2 個（a_eff = 7.50 Å² および c_hb = 85,580 kcal/mol·Å⁴/e²）だけです。なお原著は注意点として、クロロホルムなど一部ハロゲン化炭化水素で連続体分極が過大評価されやすい（overpolarization）傾向も率直に報告しています。',
      ],
      formulas: [
        {
          label: 'Lin & Sandler (2002) Appendix 2（Eq. A2.2）：旧 COSMO-RS 組合せ項の Gibbs–Duhem 逸脱',
          tex: 'x_1 \\frac{\\partial \\ln \\gamma_1}{\\partial x_1} + x_2 \\frac{\\partial \\ln \\gamma_2}{\\partial x_1} = \\frac{-\\lambda (A_1 - A_2)}{x_1 A_1 + x_2 A_2} \\neq 0 \\quad (A_1 \\neq A_2)',
          legend: [
            { symbol: 'A_1, A_2', meaning: '成分 1, 2 の分子表面積。COSMO-SAC では Staverman–Guggenheim 組合せ項と自己無撞着 Γ_S(σ) により右辺が厳密に 0（熱力学的一貫性）となる' },
          ],
        },
      ],
      table: {
        headers: ['ベンチマーク項目（Lin & Sandler, 2002 Table 1 & 2）', 'COSMO-SAC（2 変数）', 'UNIFAC（168 変数）', '修正 UNIFAC（612 変数）'],
        rows: [
          ['未知 2 成分気液平衡（243 混合系 VLE）', '気相組成 AAD y = 0.03 / 圧力 AAD% P = 9%', '適用外官能基は予測不可', '適用外官能基は予測不可'],
          ['オクタノール/水分配係数 log K_ow（64 化合物 RMS）', '0.48（最良）', '0.65', '0.83'],
          ['水中無限希釈活量係数 ln γ∞_water（RMS）', '1.65（最良）', '1.92', '2.43'],
          ['ヘキサン中無限希釈活量係数 ln γ∞_hexane（RMS）', '0.50', '0.32', '0.26'],
        ],
      },
    },
    {
      id: 'cosmo-adv-klamt2011-dcosmors',
      title: 'Direct COSMO-RS（D-COSMO-RS）：σ-ポテンシャルの Fock 行列直接組込みと水素結合双線形則の DFT 検証（Klamt, 2011）',
      paragraphs: [
        '標準の COSMO-RS は量子化学計算を「完全導体（ε = ∞）の基準状態 1 回だけ」で済ませるからこそ相平衡・溶媒スクリーニングで圧倒的な計算速度を誇りますが、裏を返せば「現実の特定溶媒が溶質の電子密度や波動関数をどう変調するか」を直接必要とする電子応答物性――たとえばソルバトクロミズム（吸収・蛍光スペクトルの溶媒シフト）や NMR 化学シフト・EPR 電子 g-テンソル――にはそのまま適用できないという本質的制約がありました。',
        'この限界を突破したのが Direct COSMO-RS（D-COSMO-RS, Sinnecker et al., 2006; Klamt, 2011 p. 707）です。COSMO-RS の溶媒和自由エネルギー表式（σ-ポテンシャル μ_S(σ)）を量子化学 SCF ループ内の Fock 行列への寄与へ変換し、従来の単純な誘電応答関数の代わりに「水素結合の電子的応答まで含んだ溶媒固有の σ-ポテンシャル応答」と溶質電子密度を自己無撞着に反復収束させます。これにより、従来は明示溶媒分子を多数配置した QM/MM 計算が必須だった分光応答物性を、連続体コストのまま高精度に予測できる道が拓かれました。また Klamt (2011, Eq. 6) の水素結合双線形則 ΔE_HB = a_contact c_HB min(0, σσ\' − σ_HB²) が、数千対のドナー–アクセプタ錯体に対する大規模 DFT 計算によって第一原理的にも裏付けられたことが報告されています。',
      ],
      formulas: [
        {
          label: 'Klamt (2011) 導体基準からの分散・ミスフィット・水素結合接触エネルギー（Eq. 4–7）',
          tex: 'E_{\\mathrm{vdW}}^X \\cong \\sum_\\alpha \\tau_{\\mathrm{el}(\\alpha)} A_\\alpha^X, \\qquad \\Delta E_{\\mathrm{HB}} \\cong a_{\\mathrm{contact}}\\, c_{\\mathrm{HB}} \\min\\!\\left(0,\\; \\sigma\\sigma\' - \\sigma_{\\mathrm{HB}}^2\\right)',
          legend: [
            { symbol: '\\sigma\\sigma\' - \\sigma_{\\mathrm{HB}}^2', meaning: '異符号の十分強い極性対（ドナー・アクセプタ）のみ発火し、双極性が強いほど線形増大する則（数千対の DFT 錯体計算で実証）' },
          ],
        },
      ],
    },
  ],
};
