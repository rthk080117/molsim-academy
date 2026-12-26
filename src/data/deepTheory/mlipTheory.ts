import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const MLIP_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'mlip-beg-decision',
      title: 'いつ古典力場・DFT・MLIP を使い分ける？（実務の判断フローチャート）',
      paragraphs: [
        'MLIP は極めて強力ですが、すべての問題で MLIP が最良とは限りません。たとえば 50 万原子のタンパク質と水の 1 マイクロ秒 MD なら古典力場（AMBER / CHARMM）の方が依然として 100 倍以上速く、一方 20 原子の精密な電子励起やスピン状態解析なら直接 DFT / TD-DFT を解くのが確実です。',
      ],
      table: {
        headers: ['研究・開発の問い', '最も適した手法', '理由とポイント'],
        rows: [
          ['化学結合は切れない、10 万原子以上を μs 動かしたい', '古典力場 MD', 'MLIP は古典力場より 10〜100 倍重いため、反応が起きない大規模生体/高分子は古典力場が依然優位'],
          ['触媒反応・電池分解・相転移を数千原子・ns で見たい', 'MLIP（MACE / DeePMD 等）', 'ここが MLIP の独壇場！DFT の 10⁴ 倍高速に結合組換えダイナミクスを直接再現'],
          ['100 種類の溶媒候補から溶解度ランキングを数分で出したい', 'COSMO-RS / COSMO-SAC', '相平衡スクリーニングは MD/MLIP より統計熱力学連続体モデルが桁違いに速い'],
          ['電子バンド構造・UV 吸収・スピン密度を知りたい', 'DFT / TD-DFT', '標準 MLIP は電子軌道そのものではなく原子核のポテンシャル曲面 E(R) のみを出力するため'],
          ['未知結晶の構造緩和・予備 MD を今日すぐ試したい', '汎用 uMLIP（MACE-MP-0 / CHGNet）', 'ゼロショットで即実行し、重要候補だけ DFT 検算または少量ファインチューニング'],
        ],
      },
      callout: {
        tone: 'violet',
        title: 'MLIP の精度の目安：「化学精度」と「1 meV/atom」',
        text: '化学反応の定量的目安である「化学精度」は 1 kcal/mol ≈ 43 meV（0.043 eV）です。現代の優れた MLIP（MACE / NequIP / Allegro 等）は、学習領域内においてエネルギー誤差 1〜5 meV/atom、力の誤差 20〜60 meV/Å という DFT に肉薄する驚異的精度を達成します。',
      },
    },
    {
      id: 'mlip-beg-definition-workflow',
      title: 'ML ポテンシャルの厳密定義と「絶対やってはいけない」落とし穴（Behler 2016 / Unke et al. 2021）',
      paragraphs: [
        'Behler (2016) は ML ポテンシャルを①原子配置からエネルギーへの直接関数写像を ML で構築し、②参照する電子状態計算以上の物理近似を仮定せず、③完全に一貫した単一レベルの電子状態データのみから構築するもの、と定義しています。異なる DFT 汎関数・基底関数・ソフトウェア版本や実験値を混ぜると、モデルにとっては巨大なノイズ（矛盾）となり精度が崩壊します（Unke et al., 2021 Sec. 3.3.7）。',
        'さらに Unke et al. (2021, Chem. Rev.) は実務の「ベストプラクティスと落とし穴」を体系化しました。たとえば 300 K の MD を行いたい場合、300 K の AIMD だけで学習すると本番ランで必ず未学習領域（外挿）へ飛び出して構造崩壊するため、500 K 以上の高温 AIMD やメタダイナミクス・アクティブラーニング（Query-by-Committee）で広めに「安全バッファ」をサンプリングするのが鉄則です。',
      ],
      bullets: [
        { lead: '古典力場が見落とす電子効果を自動再現（Unke et al., 2021 Sec. 4.1）', text: 'エタノールの孤立電子対（ローンペア）引力、パラセタモールアミド窒素の sp²↔sp³ 混成変化、アスピリンの n→π* 軌道電子供与などは古典力場では再現できませんが、CCSD(T) 参照データ 1,000 点から学習した sGDML はこれらを自動再現し、直接 AIMD 比で最大 10⁹ 倍高速化します。' },
        { lead: '経済性チェック（Practicability）と ReLU 禁止則', text: '短い MD 1 本だけなら DFT 学習データ作成込みで直接 AIMD の方が速い場合もあります。また力 F = −∇E が連続微分可能である必要があるため、画像認識で定番の ReLU 活性化関数（x=0 で微分不連続）は MLIP では使わず、tanh / SiLU / Shifted Softplus 等の滑らかな関数を使います。' },
      ],
    },
  ],
  intermediate: [
    {
      id: 'mlip-int-receptive-scaling',
      title: 'カットオフ半径 r_c・有効受容野・隣接リストと学習スケーリング則',
      paragraphs: [
        'メッセージパッシング型 GNN（MPNN）では、1 層ごとに近傍半径 r_c 内の原子から情報を受け取ります。したがって L 層のメッセージパッシングを重ねると、原子 i が間接的に感知できる空間範囲（有効受容野）は L × r_c へ広がります。一見「層数 L が多いほど遠距離が見えて良い」と思われがちですが、大規模並列 MD（マルチ GPU ドメイン分割）では深刻なトレードオフが生じます。',
      ],
      formulas: [
        {
          label: '有効受容野と並列 MD の通信ハロー（Ghost Atom）体積増大',
          tex: 'R_{\\mathrm{eff}} = L \\cdot r_c, \\qquad N_{\\mathrm{ghost}} \\propto (L_{\\mathrm{box}} + 2 L r_c)^3 - L_{\\mathrm{box}}^3',
          legend: [
            { symbol: 'L, r_c', meaning: 'メッセージパッシング層数 L と 1 層のカットオフ半径 r_c（例：r_c = 5 Å, L = 6 層だと R_eff = 30 Å に膨張！）' },
            { symbol: 'N_{\\mathrm{ghost}}', meaning: 'GPU 間通信が必要な境界領域原子数。MACE（L=2）や Allegro（厳密局所 L_eff=1）は通信量が小さく数百万原子へスケール可能' },
          ],
        },
        {
          label: 'MLIP の対数-対数（Log-Log）学習曲線スケーリング則',
          tex: '\\mathrm{RMSE}(N_{\\mathrm{train}}) \\approx A \\cdot N_{\\mathrm{train}}^{-\\alpha}',
          legend: [
            { symbol: '\\alpha', meaning: 'データ効率を決めるべき指数。等変 GNN（NequIP / MACE）は不変モデルより α が大きく、少ないデータで急激に誤差が低下する（Batzner et al., 2022）' },
          ],
        },
      ],
      bullets: [
        { lead: 'ビリアル応力と定圧 NPT-MD の精度', text: '結晶の格子定数・弾性定数・液体密度を NPT-MD で正確に再現するには、学習損失関数にエネルギー・力だけでなく DFT の応力テンソル（6 成分）を必ず含める必要があります。応力を入れないと体積膨張係数や圧力が数 GPa ズレることがあります。' },
        { lead: '推論速度の現実的なベンチマーク感覚', text: '1 基の最新 GPU（例：A100/RTX 4090）上で 1,000 原子の系を 1 ステップ進める速度は、古典力場が ~0.05 ms、高速局所 MLIP（DeePMD / MTP / ACE / Allegro）が ~1–5 ms、MACE が ~5–20 ms、平面波 DFT が ~10,000–100,000 ms（10–100 秒）程度が目安です。' },
      ],
    },
    {
      id: 'mlip-int-descriptors-hdnnp-gap',
      title: '高次元 MLIP の 2 大原点（HDNNP 2007 / GAP 2010）と記述子・学習法の実務選定（Behler 2016 / Unke 2021）',
      paragraphs: [
        'Behler & Parrinello (2007, PRL 98, 146401) は、全エネルギーを各原子の局所エネルギー和 E = Σ E_i へ分解し、滑らかな余弦カットオフ f_c(R_ij) = (1/2)[cos(πR_ij/R_c)+1]（R_c = 6 Å）を持つ動径・角度対称関数（ACSF：48 入力、2 隠れ層×40 tanh）と同一元素間の重み共有によって、任意の原子数へ O(N) スケーリングする高次元ニューラルネットポテンシャル（HDNNP）を確立しました。バルク Si（64 原子 LDA, 9,000 構造）ではテスト RMSE 5–6 meV/atom・力 RMSE ~0.2 eV/Å を達成し、3000 K 液体金属 Si の RDF や 15 GPa β-Sn 相転移メタダイナミクスを DFT の約 10⁵ 倍高速に再現しました。',
        '一方、Bartók, Payne, Kondor, & Csányi (2010, PRL 104, 136403) の GAP（Gaussian Approximation Potentials）は、局所原子密度を 4 次元超球面（φ, θ, θ₀）へ射影し、Wigner 行列 U^j_{m\'m} の 3 点相関バイスペクトル B_{j₁,j₂,j}（2 点パワースペクトルで失われる位相情報を保持）をスパースガウス過程回帰（300 スパース点）へ投入しました。C・Si・Ge・Fe で < 1 meV/atom 精度を達成し、経験力場（Brenner/Tersoff）で 25% 超誤差の出たダイヤモンド弾性定数やグラファイト→ダイヤモンド sp²→sp³ 転移を DFT 精度・2×10⁴〜10⁶ 倍高速に再現しました。',
      ],
      formulas: [
        {
          label: 'Behler–Parrinello (2007) 局所エネルギー分解と動径・角度 ACSF（Eq. 2–5）',
          tex: 'E = \\sum_{i=1}^{N} E_i(\\mathbf{G}_i), \\qquad G_i^{\\mathrm{rad}} = \\sum_{j \\neq i} e^{-\\eta(R_{ij}-R_s)^2} f_c(R_{ij}), \\qquad G_i^{\\mathrm{ang}} = 2^{1-\\zeta}\\sum_{j,k \\neq i} (1+\\lambda\\cos\\theta_{ijk})^\\zeta e^{-\\eta(R_{ij}^2+R_{ik}^2+R_{jk}^2)} f_c(R_{ij}) f_c(R_{ik}) f_c(R_{jk})',
          legend: [
            { symbol: 'f_c(R_{ij})', meaning: 'R_ij = R_c で値も勾配も滑らかに 0 になる余弦カットオフ関数（力の不連続を防止）' },
          ],
        },
        {
          label: 'Unke et al. (2021) sGDML 保守力カーネル（Eq. 17）とエネルギー＋力ハイブリッド損失（Eq. 27）',
          tex: '\\mathbf{K}_{\\mathrm{force}}(\\mathbf{x}, \\mathbf{x}\') = \\nabla_{\\mathbf{x}} K_E(\\mathbf{x}, \\mathbf{x}\') \\nabla_{\\mathbf{x}\'}^\\top, \\qquad \\mathcal{L} = \\frac{1}{N}\\sum_{i=1}^{N} \\left( \\|\\hat{\\mathbf{F}}_i - \\mathbf{F}_i\\|^2 + \\eta (\\hat{E}_i - E_i)^2 \\right)',
          legend: [
            { symbol: '\\nabla_{\\mathbf{x}} K_E \\nabla_{\\mathbf{x}\'}^\\top', meaning: 'エネルギーカーネルのヘッセ行列として力場を直接学習し、a priori にエネルギー保存則を保証' },
            { symbol: '\\eta', meaning: 'エネルギー項と力項の重みバランス。NequIP (Batzner 2022 Eq. 9) では λ_F / λ_E = N_atoms² が有効と報告' },
          ],
        },
      ],
      table: {
        headers: ['観点（Behler 2016 / Unke et al. 2021 Sec. 3）', 'カーネル法（GAP / sGDML / FCHL）', 'ニューラルネット（HDNNP / SchNet / NequIP / MACE）'],
        rows: [
          ['推奨データ規模（目安）', '< 10³〜10⁴ 点（CCSD(T) 等の極少量高精度データに最強）', '> 10³〜10⁴ 点以上（大規模データで評価コスト一定 O(1)）'],
          ['学習・推論スケーリング', '厳密解法 O(M³) 学習・O(M) 推論（Nyström/スパース化で O(ML²)）', 'SGD/Adam で M 非依存、推論コストもデータ数 M に非依存'],
          ['データ分割・前処理の鉄則', 'MD 時系列はランダム分割禁止→必ず Time-Split（例 80/20）でリーク防止', 'エネルギー平均値減算は OK だが力への定数加算は厳禁（E と F の整合崩壊）'],
          ['多元素系・大規模系', 'sGDML は逆距離固定長のため単一分子向け；GAP/SOAP は局所分解可', 'End-to-end GNN の元素埋め込みは周期表多元素での組合せ爆発を回避'],
        ],
      },
    },
  ],
  advanced: [
    {
      id: 'mlip-adv-wigner-parity',
      title: 'SO(3) / O(3) 群表現論・Wigner D-行列・パリティ保存と最新アーキテクチャ比較',
      paragraphs: [
        '3 次元回転群 SO(3) の既約表現は角運動量量子数 ℓ = 0, 1, 2, ...（次元 2ℓ+1）で分類され、任意の回転 R ∈ SO(3) に対して (2ℓ+1)×(2ℓ+1) の Wigner D-行列 D^(ℓ)(R) で変換されます。さらに空間反転（パリティ P: r → -r）を含めた O(3) 群では、反転で符号が変わらない偶パリティ（p = +1：スカラー 0e、擬ベクトル/軸性ベクトル 1e など）と符号が反転する奇パリティ（p = -1：極性ベクトル 1o、擬スカラー 0o など）を厳密に区別します。',
        'エネルギーは回転・反転で不変な「偶スカラー（0e）」でなければならず、力 F = -∇E は奇ベクトル（1o）として変換されます。テンソル積 (ℓ₁, p₁) ⊗ (ℓ₂, p₂) → (L, p₁p₂) では三角不等式 |ℓ₁ - ℓ₂| ≤ L ≤ ℓ₁ + ℓ₂ とパリティ乗算則 p = p₁p₂ が厳密に課されるため、物理的に禁制な結合が一切混入しません。',
      ],
      formulas: [
        {
          label: 'O(3) 既約表現の変換則とテンソル積の選択律',
          tex: '\\mathbf{h}^{(\\ell, p)}(\\mathbf{R}\\mathbf{r}) = p^{\\det\\mathbf{R}} \\, \\mathbf{D}^{(\\ell)}(\\mathbf{R}) \\, \\mathbf{h}^{(\\ell, p)}(\\mathbf{r}), \\qquad |\\ell_1 - \\ell_2| \\le L \\le \\ell_1 + \\ell_2, \\quad p_{\\mathrm{out}} = p_1 p_2',
          legend: [
            { symbol: '\\mathbf{D}^{(\\ell)}(\\mathbf{R})', meaning: '角運動量 ℓ に対する (2ℓ+1) 次元 Wigner D-行列（ℓ=0 は 1、ℓ=1 は通常の 3×3 回転行列 R）' },
            { symbol: 'p_{\\mathrm{out}} = p_1 p_2', meaning: 'パリティ保存則。鏡像異性体（キラル分子）のエネルギー一致と反転対称性を保証する' },
          ],
        },
      ],
      table: {
        headers: ['現代アーキテクチャ', '対称性・特徴構造', '並列スケーラビリティ', '特徴・強み'],
        rows: [
          ['MACE', 'E(3) 等変＋ACE 高次多体展開（2 層）', '高（有効受容野 2r_c が小さい）', '精度・データ効率・汎用基盤モデル（MACE-MP-0）の現代デファクト標準'],
          ['NequIP', 'E(3) 等変畳み込み（4–6 層）', '中（層数が多いと通信増）', '100–1000 構造の極少量データで圧倒的なデータ効率を実証した先駆者'],
          ['Allegro', '厳密局所 E(3) 等変エッジ特徴（MP なし）', '極めて高い（数千万原子並列可）', 'メッセージパッシングを排し単一カットオフ内で多体等変表現を実現'],
          ['DeePMD-kit (DPA-2)', '局所座標系埋め込み＋アテンション', '極めて高い（LAMMPS/GPU 最適化）', '産業・大規模 MD で豊富な実績と自動 AL 基盤 DP-GEN を具備'],
          ['CHGNet / SevenNet / MatterSim', '結晶グラフ＋磁気モーメント / 等変 MP', '高', 'Materials Project 等で大規模事前学習された uMLIP 基盤モデル群'],
        ],
      },
      bullets: [
        { lead: '長距離相互作用の最新フロンティア', text: '4G-HDNNP（QEq）以外にも、逆空間フーリエ和を GNN に直接組み込む Ewald Message Passing、外部電荷ラベルなしで潜在電荷から長距離静電を自動学習する LES（Latent Ewald Summation）、長距離クーロン＋D4 分散を陽に分離する SpookyNet / SO3LR など、局所カットオフの壁を越える研究が最前線です。' },
        { lead: '核量子効果（PIMD）と非調和フォノン・反応経路探索', text: '軽元素（H, Li）のゼロ点振動やトンネル効果が効く系では、MLIP と経路積分 MD（PIMD）を組み合わせることで、従来の AIMD-PIMD では不可能だったナノ秒スケールの量子ダイナミクスが現実的になりました。また、NEB（Nudged Elastic Band）やメタダイナミクスと連携した自動反応ネットワーク探索でも標準ツール化しています。' },
      ],
    },
    {
      id: 'mlip-adv-nequip-unke-limits',
      title: 'NequIP（Batzner et al., 2022）の E(3) 等変べき乗則突破と局所性・マルチスケールの限界（Unke et al., 2021 Sec. 5）',
      paragraphs: [
        'Batzner et al. (2022, Nature Communications 13, 2453) の NequIP は、ノード特徴を角運動量 l = 0, 1, 2, 3・パリティ p を持つ E(3) 等変テンソル V^(l,p) に拡張し、学習可能 Bessel 動径基底＋球面調和関数フィルタ S^(l)_m(r_ij) = R(r_ij) Y^(l)_m(r̂_ij) との Clebsch–Gordan テンソル積畳み込みを導入しました。特筆すべきは学習曲線のべき乗則そのものが変わった点です（Fig. 5）：不変モデル（l = 0）の対数傾き −0.106 に対し、等変モデル（l = 1, 2, 3）では傾きが −0.24〜−0.258 へと倍増し、revMD-17 アスピリンの力 MAE は 42.2（l=0）→ 12.6（l=1）→ 8.5（l=2）→ 8.2 meV/Å（l=3）へ激減しました。',
        '水＋氷 4 相（PBE0-TS, Table 3）ではわずか 133 構造（DeepMD の 133,500 構造の 0.1% 未満＝1,000 倍少ないデータ！）で液体の水の力 RMSE を 11.6 meV/Å（DeepMD は 40.4 meV/Å）へ凌駕し、Li₄P₂O₇ では 3000 K 融液データのみで学習して 600 K アモルファスガラスの RDF・ADF を再現、さらに LiPS（Li₆.₇₅P₃S₁₁）固体電解質の Li 拡散係数 1.25×10⁻⁵ cm²/s（AIMD 1.37×10⁻⁵ cm²/s、誤差 9%）を実証しました。',
        '一方 Unke et al. (2021, Sec. 5) は、現代 MLIP 全体に残る根本的限界を 2 つの象徴的実験で明示しています：①クムレン（C_{2+n}H₄, Fig. 20）の両端メチレン二面角回転では、π 共役による強い非局所相互作用と電子状態切替の鋭いカスプ（非滑らか点）により、n = 7 で局所 NNP（SchNet / PhysNet）も sGDML も回転障壁を再現不能になります。②Lennard-Jones のような単一 1D 曲線ですら短距離斥力・極小・長距離引力の曲率が何桁も異なるため、距離 r を入力とした単一ガウスカーネル（最適 γ = 22.12）は領域別モデル（γ = 198.88 / 75.47 / 0.08）より誤差が 1 桁悪化し、逆距離 r⁻¹ 記述子や物理項分離（E = Σ E_i + E_elec + E_D3）が不可欠になります（Fig. 21）。',
      ],
      table: {
        headers: ['ベンチマーク（Batzner et al., 2022）', '従来モデル（比較対象）', 'NequIP（E(3) 等変 GNN）', '物理的・実務的インパクト'],
        rows: [
          ['水＋氷 4 相（PBE0-TS, Table 3）', 'DeepMD：133,500 構造 / 液体力 40.4 meV/Å', 'わずか 133 構造 / 液体力 11.6 meV/Å', '1,000 倍少ない DFT データで全 4 相の精度を上回る'],
          ['revMD-17 アスピリン（1,000 点, Table 2）', 'GAP 44.9 / ANI 40.6 / FCHL19 20.9 / ACE 17.9', 'l=0: 42.2 → l=1: 12.6 → l=3: 8.2 meV/Å', '等変性（l≥1）で対数学習曲線の傾きが −0.106→−0.258 へ倍増'],
          ['LiPS 固体電解質 Li 拡散係数（520 K）', 'AIMD 参照値：1.37×10⁻⁵ cm²/s', '1.25×10⁻⁵ cm²/s（誤差 9%）', '静的誤差だけでなく長時間の動的輸送係数を定量再現'],
        ],
      },
    },
  ],
};
