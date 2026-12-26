import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const MI_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'mi-beg-butler-fourth-paradigm',
      title: '分子・材料科学の第 4 パラダイム：Nature 総説（Butler et al., 2018）に学ぶ MI の全体像',
      paragraphs: [
        'Butler, Davies, Cartwright, Isayev, & Walsh (2018, Nature 559, 547–555) は、実験・理論・計算機シミュレーションに続く「第 4 の科学パラダイム（データ駆動科学）」としてマテリアルズインフォマティクス（MI）の標準ワークフローを①データ収集・キュレーション、②特徴量表現（Featurisation）、③学習器選定、④誤差分解に基づくモデル最適化の 4 段階に整理しました。',
        '実務で極めて重要な発見が「失敗実験データの価値」です。無機材料の結晶化予測において、成功例だけでなくラボノートに眠る失敗条件を学習させることで、89% もの高確度で新反応の結晶化を予測できた事例（Raccuglia et al.）や、有機化合物 20,000 件超の結晶化傾向を約 80% の精度で予測した事例が報告されています。また、能動学習（Active Learning）を自動合成ロボットと結ぶことで、同じ実験回数で従来の 6 倍もの広さの結晶化条件空間を探索できることも実証されました。',
      ],
      callout: {
        tone: 'emerald',
        title: 'データベースを鵜呑みにしてはいけない（Butler et al., 2018）',
        text: '約 18.8 万件の結晶構造を収める著名な無機結晶データベース（ICSD）でさえ、測定誤差や人為的入力ミスが含まれています。高精度な MI モデルは「最新アルゴリズム」よりもまず「データの精査・重複除去・異常値クレンジング」から始まります。',
      },
    },
    {
      id: 'mi-beg-jain-materials-project',
      title: 'Materials Project（Jain et al., 2013）：10〜20 年の新材料開発を覆すオープン計算インフラ',
      paragraphs: [
        '新材料の発見から実用化までには通常 10〜20 年を要します。このボトルネックを打破するため、米国マテリアルズ・ゲノム・イニシアチブ（MGI）の中核として MIT とローレンス・バークレー国立研究所（LBNL）が 2011 年 10 月に始動したのが Materials Project（Jain et al., 2013, APL Mater. 1, 011002）です。論文では大規模 DFT 計算基盤を「①Compute（自律計算）→ ②Validate（実測検証）→ ③Disseminate（無償公開・API）→ ④Analyse（自動解析）→ ⑤Design（新材料設計）」の 5 本柱で体系化しました。',
        '数万件の DFT（VASP）計算を人間の手作業なしで回すため、ワークフロー管理ツール FireWorks と自己修復エージェント custodian（収束不良やエラーを検知して設定を自動調整・再投入）を開発し、NERSC スパコンの 1,500 万 CPU 時間超を用いて 33,000 件以上の ICSD 無機結晶を自動計算しました。さらに公開当初から「計算の生データ」と「半局所 DFT の限界（例：シリコンのバンドギャップ計算値は 0.6143 eV と実測 ~1.1 eV より過小評価される点や、層状物質の van der Waals 誤差）」を隠さず明示し、世界中の研究者が REST API と Python ライブラリ pymatgen で解析できる基盤を築きました。',
      ],
      bullets: [
        {
          lead: '熱力学的安定性の統一指標 E_hull（凸包からのエネルギー距離）',
          text: '対象組成の形成エネルギーが、既知安定相の組合せ（相図の凸包：Convex Hull）よりどれだけ高いかを表す E_hull により、「合成できそうな新結晶か、別相へ分解してしまうか」を系統的に判定できます。',
        },
        {
          lead: 'in-silico 設計から実験合成までの実証（リン酸炭酸塩系電池正極）',
          text: 'Materials Project の安定性スクリーニングで「Li 型は不安定だが Na 型なら凸包上に乗って安定」という新規 Na 金属リン酸炭酸塩正極を予測。実際に水熱合成で Na 相を作製したのち Na → Li イオン交換を行うことで、計算通りの電圧・容量を持つ新規正極材料の創出に成功しました。',
        },
        {
          lead: 'データマイニングによる化学則の自動抽出（Cr 酸化数と配位環境）',
          text: 'pymatgen-db（MongoDB）を用いた統計解析により、クロム酸化物で Cr⁶⁺ は 4 配位（四面体）を、Cr³⁺ は 6 配位（八面体）を強く好むといった結晶化学の法則を大量 DFT データから定量的に再発見できることも示されました。',
        },
      ],
    },
    {
      id: 'mi-beg-lookman-active-learning',
      title: '単純スクリーニングの限界と能動学習（Lookman et al., 2019）：0.01% の初期データから最適材料を当てる',
      paragraphs: [
        'Lookman, Balachandran, Xue, & Yuan (2019, npj Comput. Mater. 5, 21) が提示した最重要メッセージは、「手元の少量データで機械学習モデルを 1 回作って上位候補を選ぶ（単純スクリーニング）だけでは、既存データの最高性能を大きく超える新材料は滅多に見つからない」という現実です。なぜなら、本当に革新的な新材料は既存の実験データから離れた“未知領域”に潜んでおり、予測値（平均 μ）だけでなく予測の自信のなさ（不確実性 σ）が極めて大きいからです。',
        'そこで重要になるのが、①予測モデルが μ と σ を出力 → ②獲得関数（Utility / Acquisition Function）が「高収率狙い（活用：Exploitation）」と「未知領域の調査（探索：Exploration）」をバランスよく採点して次の実験点を提案 → ③合成・評価してデータを 1 点追加し再学習、という閉ループを回す「能動学習（Active Learning / 適応実験計画）」です。',
      ],
      callout: {
        tone: 'emerald',
        title: 'BaTiO₃ 圧電材料の実験実証（Lookman et al., 2019 Figs. 6–8）',
        text: '605,000 通りもの (Ba,Ca)(Ti,Zr,Sn)O₃ 組成空間に対し、初期実験データはわずか 61 点（全体の約 0.01%）。7 個の物理記述子と 1,000 本のブートストラップ SVR-RBF アンサンブルで「EI（バランス）」「純活用」「純探索」「ランダム」の 4 戦略を実際の合成実験で比較した結果、5 イテレーション（新規合成 20 試料）すべてで EI が最優秀となり、第 3 イテレーションで最大の電歪を示す (Ba₀.₈₄Ca₀.₁₆)(Ti₀.₉₀Zr₀.₀₇Sn₀.₀₃)O₃ を発見！新規 20 試料中 9 試料が初期 61 点の最高記録を更新しました（Fisher 検定 p < 0.001）。',
      },
    },
  ],
  intermediate: [
    {
      id: 'mi-int-butler-featurisation-screening',
      title: '結晶・分子の表現設計（なぜ生の格子定数＋分数座標は NG か？）と大規模探索事例（Butler et al., 2018）',
      paragraphs: [
        'Butler et al. (2018) が強調する MI 最大の関門が「物理対称性を満たす表現（Featurisation）」です。結晶構造を「格子ベクトル 3 本＋原子の分数座標」のまま機械学習へ入力しても失敗します――同じ結晶でも単位胞の取り方・並進・回転・原子番号の並べ方によって無限通りの異なる数値配列になってしまうためです。',
        'この問題を解決するために、分子ではクーロン行列・2D グラフ・SMILES・指紋（ECFP）、結晶では動径分布関数（RDF）・ボロノイ分割（Voronoi tessellations）・部分格子特徴（PLMF）など、並進・回転・原子置換に対して不変な数値表現へ変換します。モデル誤差は「Total Error = Bias（モデル単純すぎ） + Variance（データ過学習） + Irreducible Error（測定ノイズ）」に分解され、交差検証でバランスを取ります。',
      ],
      table: {
        headers: ['Butler et al. (2018) の代表的材料探索ブレイクスルー', '対象・規模', '採用 ML 手法と成果'],
        rows: [
          ['エルパソライト結晶（ABC₂D₆）大規模探索', '200 万（2×10⁶）候補組成', '1 万点の DFT 形成エネルギーから学習し、128 種の新規安定材料を発見'],
          ['ホイスラー合金（磁性・熱電材料）発見', '大規模候補空間', 'ML 予測で絞った候補から 12 種の新規ガライド系材料を実験合成で実証'],
          ['逆合成経路設計（Retrosynthesis）', '1 ステップあたり 80〜数千通りの反応分岐', 'チェス（数十手）を遥かに超える探索木を神経記号融合・seq2seq SMILES で攻略'],
          ['de novo 分子生成（ORGAN 等）', '物性制約付き新規薬剤・有機材料設計', 'GAN（敵対的生成）＋強化学習（RL）で所望の溶解度・合成容易性を持つ新分子を生成'],
        ],
      },
    },
    {
      id: 'mi-int-gilmer-mpnn',
      title: '分子グラフ学習の統一理論：MPNN（Gilmer et al., 2017）と QM9 化学精度達成',
      paragraphs: [
        '手設計の分子記述子やフィンガープリント（ECFP4 等）を超え、分子グラフ（原子＝ノード、結合・原子間距離＝エッジ）から直接量子化学物性を学習する枠組みを統一したのが Gilmer, Schoenholz, Riley, Vinyals, & Dahl (2017, ICML / arXiv:1704.01212) の Message Passing Neural Networks（MPNN）です。それまで個別に提案されていた 8 系統のグラフ学習モデル（Neural Fingerprints, GG-NN, Interaction Networks, Molecular Graph Convolutions, DTNN, Spectral/GCN 等）を、たった 3 本の共通方程式（Message 関数 M_t・Update 関数 U_t・Readout 関数 R）へ統一しました。',
        'QM9 データセット（最大 9 重原子・計 130,462 分子の 13 種 DFT 物性）での検証では、DFT 計算（約 10³ 秒）に対して推論約 10⁻² 秒（約 300,000 倍高速）を実現。さらにエッジ特徴ベクトル e_vw から線形写像行列 A(e_vw) を生成する Edge Network（enn）と、順序不変の注意集約 Set2Set（s2s）を組み合わせた enn-s2s（水素原子を明示的にグラフ化・最大 29 ノード）は、全 13 物性で従来最良を更新し、13 物性中 11 物性で「化学精度（Chemical Accuracy）」を下回りました（全 13 目標の化学精度比平均：単体 0.68、5 モデルアンサンブル 0.52。対照の HDAD は 1.35、GG-NN は 1.36、BoB は 2.08、Coulomb 行列は 3.37、ECFP4 は 53.97）。',
      ],
      formulas: [
        {
          label: 'MPNN の統一 3 ステップ（Gilmer et al., 2017 Eqs. 1–3）と Edge Network / Multiple Towers',
          tex: 'm_v^{t+1} = \\sum_{w \\in N(v)} M_t\\!\\left(h_v^t, h_w^t, e_{vw}\\right), \\qquad h_v^{t+1} = U_t\\!\\left(h_v^t, m_v^{t+1}\\right), \\qquad \\hat{y} = R\\!\\left(\\{h_v^T \\mid v \\in G\\}\\right)',
          legend: [
            { symbol: 'M_t = A(e_{vw})\\,h_w^t', meaning: 'Edge Network（enn）：原子間距離や結合次数 e_vw を行列 A へ写像してメッセージ生成（単純 Pair Message 誤差比 3.98 → 1.53 へ激減）' },
            { symbol: 'T \\in [3, 8],\\; R(\\cdot)', meaning: 'メッセージ伝播ステップ数 T と、グラフ全体の原子順序に不変な集約 Readout（Set2Set 等）' },
          ],
        },
      ],
      bullets: [
        {
          lead: '長距離相互作用と計算量削減の 3 大工夫',
          text: '①共有結合以外の原子ペアにも「仮想エッジ（Virtual Edge）」を張って距離情報を通す、②全原子と繋がる「Master Node」を追加して計算量 O(|E|d² + n d_master²) で大域情報を伝達、③隠れ状態 d 次元を k 個の並列タワーへ分割する「Multiple Towers（towers8）」により O(n² d² / k) へ圧縮（2 倍高速かつ 13 目標中 12 目標で通常 GG-NN を上回る誤差比 1.37 vs 1.53）。',
        },
        {
          lead: '3D 座標なし（2D 構造式のみ）でもどこまで戦えるか？',
          text: '2D トポロジーのみでは GG-NN 平均誤差比 3.47 ですが、Virtual Edge（2.90）→ Master Node（2.62）→ Set2Set（2.57）と改良することで 13 物性中 5 物性で化学精度を達成。ただし 3D 距離情報＋明示的水素の威力（0.68）は圧倒的であり、HOMO-LUMO ギャップ（1.60/1.23）や零点振動エネルギー ZPVE（1.27/1.10）は最後まで難関として残りました。',
        },
        {
          lead: '実務の落とし穴（データリークとマルチタスク劣化）',
          text: '原著 p. 7 では「DFT 計算済みの Mulliken 部分電荷を特徴量に混ぜるとテスト誤差が見かけ上激減するが、未知分子では DFT なしに得られないため深刻なデータリークになる」と警告しています。また、13 物性を 1 つのモデルで同時学習すると個別学習より最大 40% も誤差が悪化すること、密な距離グラフは大規模分子で計算量爆発する課題も明記されています。',
        },
      ],
    },
    {
      id: 'mi-int-xie-cgcnn',
      title: '周期結晶の多重グラフ学習とサイト解釈：CGCNN（Xie & Grossman, 2018）',
      paragraphs: [
        '孤立分子向けの MPNN を「無限に周期反復する無機結晶」へ拡張した金字塔が Xie & Grossman (2018, Phys. Rev. Lett. 120, 145301) の Crystal Graph Convolutional Neural Networks（CGCNN）です。結晶では周期境界条件により、単位胞内の同じ原子ペア (i, j) の間にも異なる隣接胞を経由する複数の結合（距離の異なる多重エッジ (i, j)_k）が存在します。CGCNN はこの結晶構造を「無向多重グラフ（Multigraph）」として表現し、原子特徴 v_i と結合距離ワンホット特徴 u_{(i,j)_k} の上でゲート付き残差畳み込みを行います。',
        '決定的な技術革新は「シグモイドゲート σ(·) による隣接相互作用の重み学習（Eq. 5）」です。単純な等重み畳み込み（Eq. 4）では形成エネルギー MAE が 0.136 eV/atom に留まりましたが、ゲート機構により強い化学結合と弱い遠距離近接を自動識別できるようになったことで MAE が 0.039 eV/atom へと 3.5 倍劇的に向上し（全テスト結晶の 90% が 0.08 eV/atom 以内）、DFT 計算自体の実験値に対する誤差（0.081–0.136 eV/atom）を下回るサロゲート精度を達成しました。',
      ],
      formulas: [
        {
          label: 'CGCNN のゲート付き残差結晶グラフ畳み込み（Xie & Grossman, 2018 Eq. 5）',
          tex: '\\mathbf{z}_{(i,j)_k}^{(t)} = \\mathbf{v}_i^{(t)} \\oplus \\mathbf{v}_j^{(t)} \\oplus \\mathbf{u}_{(i,j)_k}, \\qquad \\mathbf{v}_i^{(t+1)} = \\mathbf{v}_i^{(t)} + \\sum_{j,k} \\sigma\\!\\left(\\mathbf{z}_{(i,j)_k}^{(t)}\\mathbf{W}_f^{(t)} + \\mathbf{b}_f^{(t)}\\right) \\odot g\\!\\left(\\mathbf{z}_{(i,j)_k}^{(t)}\\mathbf{W}_s^{(t)} + \\mathbf{b}_s^{(t)}\\right)',
          legend: [
            { symbol: '\\sigma(\\cdot)', meaning: 'シグモイド関数による学習型相互作用ゲート（結合の強弱を自動重み付け）' },
            { symbol: '\\mathbf{u}_{(i,j)_k}', meaning: '周期境界で生じる原子 i–j 間の k 番目エッジの結合距離特徴ベクトル' },
          ],
        },
      ],
      table: {
        headers: ['Materials Project 物性（46,744 結晶・87 元素・216 空間群, Table I）', '訓練データ数', 'CGCNN テスト MAE', '参考：DFT vs 実験誤差'],
        rows: [
          ['形成エネルギー（Formation Energy）', '28,046', '0.039 eV/atom', '0.081–0.136 eV/atom'],
          ['絶対エネルギー（Absolute Energy）', '28,046', '0.072 eV/atom', '—'],
          ['バンドギャップ（Band Gap）', '16,458', '0.388 eV', '0.6 eV（半局所 DFT）'],
          ['フェルミエネルギー（Fermi Energy）', '28,046', '0.363 eV', '—'],
          ['体積弾性率 log(K) / せん断弾性率 log(G)', '2,041', '0.054 / 0.087 log(GPa)', '0.050 / 0.069 log(GPa)'],
          ['ポアソン比（Poisson Ratio）', '2,041', '0.030', '—'],
          ['金属 / 半導体分類（Fig. 2d Softmax）', '28,046', 'ROC-AUC 0.95 / 正解率 90%', '（金属 80% / 半導体 95%）'],
        ],
      },
      callout: {
        tone: 'violet',
        title: 'ペロブスカイト ABX₃ のサイトエネルギー分解と 7 倍効率スクリーニング（Fig. 3）',
        text: '18,928 件のペロブスカイトの総エネルギー E_hull のみから学習し、最終層を「各原子スカラー値 ṽ_i の線形平均プーリング（L₂ 正則化なし）」に制限すると、人間が教えなくても 12 配位 A サイトと 6 配位 B サイトの局所エネルギー寄与を自動抽出できます（MAE 0.130 eV/atom）。結果、①A サイトはイオン半径の大きい元素が安定（極小の Be, B, Si が最不安定）、②B サイトは結晶場理論の d 電子則通り 4〜6 族遷移金属が安定、③さらに従来見落とされがちだった 13〜15 族元素が A サイトで安定になり得ることを発見！準安定カットオフ 0.2 eV/atom（実合成済みの PbMoO₃ が 0.18 eV/atom）で A∈{13–15 族}×B∈{4–6 族} を探索すると 378 候補中 33 種が安定となり、全体平均（228/18,928）の約 7 倍の探索効率を実証しました。',
      },
    },
  ],
  advanced: [
    {
      id: 'mi-adv-butler-frontiers-databases',
      title: 'MI の 4 大フロンティアと世界標準の公開材料データベース（Butler et al., 2018 Tables 1–2）',
      paragraphs: [
        'Butler et al. (2018) は、DFT の Kohn–Sham 方程式を迂回して電子密度 ρ(r) から直接エネルギーを予測する量子 ML（Brockherde et al.）を含め、今後の MI が突破すべき 4 つのフロンティアを提示しています：①少量データ問題（One-shot 学習・メタ学習・転移学習）、②計算コストを抑えつつ一意性と対称性を満たす高効率記述子、③量子多体問題・電子状態へ踏み込む Quantum ML、④ブラックボックスを超えて人間が理解できる物理法則・数式そのものを自動発見する解釈可能 AI です。',
      ],
      table: {
        headers: ['公開データベース（Butler et al., 2018 Table 2）', '収録対象・規模', '主な活用用途'],
        rows: [
          ['Materials Project / OQMD / AFLOWLIB', '数十万〜数百万件の DFT 無機結晶構造・バンド構造・弾性率', '無機材料スクリーニング・組成記述子（Magpie）・uMLIP 事前学習'],
          ['NOMAD Repository', '膨大な第一原理計算（VASP/QE/FHI-aims 等）の完全入出力生データ', '計算条件横断の再現性検証・マルチコード DFT データマイニング'],
          ['ICSD / CSD（Cambridge Structural DB）', '実験決定された無機（~18.8万件）・有機/金属有機結晶構造', '実在結晶の合成可能性判定・結晶多形・構造妥当性検証'],
          ['PubChem / ChEMBL / ZINC', '数千万〜数億件の低分子化合物・生理活性・薬理特性', '創薬 QSAR・毒性予測・逆合成・生成モデル（ORGAN/VAE）訓練'],
        ],
      },
    },
    {
      id: 'mi-adv-schmidt-solid-state-mi',
      title: '固体 MI 包括レビュー（Schmidt et al., 2019）：記述子・SISSO・外挿検証（LOCO-CV）・準安定性と解釈性',
      paragraphs: [
        'Schmidt, Marques, Botti, & Marques (2019, npj Comput. Mater. 5, 83) は、可能性のある化学組成空間が約 10¹⁰⁰（グーゴル）にも及ぶ固体材料科学の機械学習を、データ原則（FAIR：Findable, Accessible, Interoperable, Repurposable＋失敗・負データの公開）、記述子数理、学習器、探索法、解釈性の全領域にわたり網羅しました。特にモデル検証では、QSPR で多用されがちな 1 個抜き交差検証（LOO-CV）は過度に楽観的なため避けるべきとし、未知の材料族への真の外挿能力を測る「Leave-One-Cluster-Out（LOCO）交差検証」の重要性を強調しています。実際、SuperCon 14,000 件の超伝導体データ（Stanev et al., 2018）ではランダム分割で T_c > 10 K 分類 F1 = 92%・log T_c 決定係数 R² = 0.88 を達成し同位体効果まで再現したにもかかわらず、従来型超伝導体のみで訓練すると高温銅酸化物超伝導体へは「まったく外挿できない」ことが実証されました。',
        '結晶記述子とモデル選択でも鋭い定量的知見が整理されています：①クーロン行列は「歪んだアセチレン C₂H₂」などで異なる構造が同一行列になる不完全性（非一意性）を持つ、②多元素系では Behler–Parrinello 対称関数が元素数 S に対し O(S²) で次元爆発するのに対し Artrith のチェビシェフ記述子（Eqs. 20–23）は 11 元素系でも一定次元を保つ、③Ward (2017) の Voronoi 分割記述子（2,500 次元）は 3 万件データでは組成のみと大差なかったが 40 万件 OQMD では組成のみのモデルより誤差を 37% 削減、④凸包エネルギー E_hull は 0 K かつ既知相のみに基づくため、実在する ICSD ペロブスカイトの 95% を取りこぼさないためには E_hull カットオフを 150 meV/atom まで広げる必要がある（Fig. 13）。',
      ],
      formulas: [
        {
          label: 'SISSO（圧縮センシング：10⁹ 候補特徴から自動発見）による新ペロブスカイト許容因子 τ（Schmidt et al., 2019 Eq. 42）',
          tex: '\\tau = \\frac{r_X}{r_B} - n_A \\left( n_A - \\frac{r_A / r_B}{\\ln(r_A / r_B)} \\right), \\qquad t_{\\mathrm{Goldschmidt}} = \\frac{r_A + r_X}{\\sqrt{2}\\,(r_B + r_X)}',
          legend: [
            { symbol: 'r_A, r_B, r_X,\\; n_A', meaning: 'A/B/X イオン半径と A イオンの酸化数。古典的 Goldschmidt 因子 t のペロブスカイト分類精度 74% を、SISSO 発見式 τ は 90% 超へ引き上げた' },
          ],
        },
      ],
      table: {
        headers: ['固体 MI の難所（Schmidt et al., 2019）', '典型的ボトルネック・限界', '論文で実証された解決アプローチ'],
        rows: [
          ['計算量スケーリング（KRR / GPR / BO）', 'KRR は O(N²)、GPR は訓練 O(N³)・推論 O(N²)。BO は系が 22 原子超で探索時間が急膨張（Fig. 17）', '決定木アンサンブル（ExtraTrees：25 万立方ペロブスカイト MAE 0.12 eV/atom）や MCTS（MDTS）で大規模原子系もほぼ一定時間で探索'],
          ['極端な少量データ（高精度 GW・実験値）', '高精度計算（G₀W₀ 等）や実験合成データは数十〜数百点しか用意できない', '①能動学習、②転移学習（6.5 万件 OQMD ホイスラー MAE 7 meV/atom → ICSD 安定性）、③粗推定 Δ-学習・Co-Kriging（PBE/mBJ → G₀W₀ RMSE 0.24 eV）'],
          ['ブラックボックス性（Lipton の 4 解釈性軸）', 'DFT や MC 自体も人間による手計算追試（Simulatability）は不可能', '透明性（Simulatability / Decomposability / Algorithmic）＋事後解釈（RF Gini 重要度・XRD の Attentive Response Map・CGCNN サイト分解・トポロジカル巻数/Chern 数抽出）'],
        ],
      },
    },
    {
      id: 'mi-adv-lookman-utility-paradox',
      title: '能動学習の 3 大獲得関数（EI / KG / MOCU）と実務の 2 大パラドックス（Lookman et al., 2019）',
      paragraphs: [
        'Lookman et al. (2019) は、材料探索における代表的な 3 つの獲得関数（Utility Functions）の数学的適用境界を明快に整理しています（Eqs. 1–4, Table 1）。①Expected Improvement（E[I]）はノイズのない決定論的計算や低ノイズ実験での標準、②Knowledge Gradient（KG）は観測ノイズが大きい実験系や「過去に観測した点以外からも最終解を選べる」大域意思決定へ E[I] を一般化したもの、③Mean Objective Cost of Uncertainty（MOCU）は「モデル不確実性のせいで真の最適設計からどれだけ性能損失（regret）を被るか」を直接最小化する意思決定理論的基準であり、FePd 形状記憶合金のエネルギー散逸最小化では純活用・ランダム法が 10 回以上要する最適条件へわずか 5 回の測定で到達しました（Fig. 5）。',
        'さらに同論文は、実務家が必ず直面する 2 つの驚くべき現象を定量的ベンチマーク（GaN LED 6 次元量子井戸設計：APSYS シミュレータで 25 ステップで効率 75%・75 ステップで最適到達、およびアパタイト A₁₀(BO₄)₆X₂ 96 候補の DFT バンドギャップ探索：初期 13 点・最大 5.35 eV から 9 回目で真の最適 Ca₁₀(PO₄)₆F₂ = 5.67 eV を発見）を通じて解き明かしています。',
      ],
      formulas: [
        {
          label: '能動学習の 3 大獲得関数：EI・Knowledge Gradient（KG）・MOCU（Lookman et al., 2019 Eqs. 1–4）',
          tex: 'E[I(x)] = (\\mu(x) - f(x^+))\\Phi(Z) + \\sigma(x)\\phi(Z), \\qquad \\mathrm{KG}(x) = \\mathbb{E}\\!\\left[\\mu_{n+1}^* - \\mu_n^* \\mid x\\right]',
        },
        {
          tex: '\\mathrm{MOCU} = \\mathbb{E}_\\theta\\!\\left[f_\\theta(x^+) - f_\\theta(x_{\\mathrm{robust}})\\right], \\qquad x^* = \\arg\\min_x \\mathbb{E}_{y \\mid x}\\!\\left[\\mathrm{MOCU} \\mid y\\right]',
          legend: [
            { symbol: 'f(x^+),\\; \\mu_n^*', meaning: 'EI は既観測点の最大値 f(x⁺) を基準にするが、KG は全探索空間の最大予測平均 μ_n^* の期待増分を評価するため高ノイズ実験に強い' },
            { symbol: '\\mathrm{MOCU}', meaning: '不確実性によって生じる目的関数の期待損失コスト。物理モデルパラメータ θ の事後分布に対して最小損失の次実験点 x* を選ぶ' },
          ],
        },
      ],
      callout: {
        tone: 'amber',
        title: '能動学習の 2 大パラドックス（Lookman et al., 2019 Figs. 11–12）',
        text: '①「停止基準の罠（非単調な max E[I]）」：アパタイト探索では 9 回目で真の最適材料を発見したにもかかわらず、その後も max E[I] は上下に振動し続け、ゼロ近傍に張り付いたのは 16 回目以降でした。1 回 max E[I] が下がっただけで早合点して打ち切るのは危険です。②「モデル精度パラドックス（予測精度 ≠ 探索効率）」：電気陰性度モデル（CV MAE 0.19 eV）は最適材料発見に 17 回かかったのに対し、一見精度の悪い 3 個のシャノンイオン半径モデル（MAE 0.54 eV）はわずか 9 回で最適材料を発見！また反復が進んでも代理モデル全体の大域 R² は必ずしも単調上昇しない（有望領域にデータが集まるため）。No Free Lunch 定理の通り、最良の「予測モデル」が常に最速の「探索エンジン」とは限りません。',
      },
    },
  ],
};
