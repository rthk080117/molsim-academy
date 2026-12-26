import { LevelDeepTheory } from '../../components/DeepTheorySection';

export const ML_DEEP_THEORY: LevelDeepTheory = {
  beginner: [
    {
      id: 'ml-beg-prep-metrics',
      title: 'モデルの精度を 8 割決める「データ前処理」と評価指標の正しい選び方',
      paragraphs: [
        'マテリアルズ・インフォマティクス（MI）の現場では「最新アルゴリズムを選ぶこと」以上に、「データのクレンジング・スケーリング・正しいデータ分割・目的に合った評価指標の選択」が実用精度を左右します。',
      ],
      table: {
        headers: ['タスク種別', '代表評価指標', '数理的な意味と読み方', '使い分けの注意点'],
        rows: [
          ['回帰（連続物性）', 'RMSE（二乗平均平方根誤差）', '外れ値（大きな大外し）を 2 乗で強く罰する指標', '予測の最大ミスを嫌う設計タスクに標準採用'],
          ['回帰（連続物性）', 'MAE（平均絶対誤差）', '誤差の絶対値の平均。外れ値に頑健で直感的', '実験誤差が混じるデータで平均的な外れ幅を見るときに最適'],
          ['回帰（連続物性）', '決定係数 R²', '単純な平均予測よりどれだけ分散を説明できたか（1.0 が満点）', 'データ範囲が広いと見かけ上高くなるため必ず RMSE/MAE と併記'],
          ['分類（良/不良）', 'ROC-AUC / PR-AUC / F1', '閾値全体での識別力（ROC）と希少陽性への強さ（PR/F1）', '陽性（有望材料）が 5% 未満の不均衡データでは正解率 Accuracy を使わない！'],
        ],
      },
      callout: {
        tone: 'amber',
        title: '特徴量スケーリングが必要なモデル・不要なモデル',
        text: '線形回帰（Ridge/Lasso）・SVM・ニューラルネット（MLP）・ガウス過程回帰（GPR）・PCA・k-means は距離や重みペナルティを使うため、必ず StandardScaler（平均 0・分散 1）等でスケールを揃えます。一方、決定木・ランダムフォレスト・LightGBM/XGBoost は値の大小順位だけで分岐するためスケーリング不要です。',
      },
    },
    {
      id: 'ml-beg-transformer-intuition',
      title: '現代 AI の中核「Transformer（Attention Is All You Need, Vaswani et al. 2017）」の直感',
      paragraphs: [
        '従来の時系列・配列モデル（RNN / LSTM）は文章や SMILES 文字列を左から右へ 1 文字ずつ順番に処理するため、①GPU での並列学習が遅い、②遠く離れた原子・単語同士の関係（例：環構造の始点と終点、長距離相互作用）が途中で薄れて忘れられる、という 2 つの弱点を抱えていました。',
        'Vaswani et al. (2017) の Transformer は再帰（RNN）も畳み込み（CNN）も一切使わず、「すべての要素同士が直接お互いの関連度（Attention 重み）を計算し合う」自己注意機構（Self-Attention）だけで構成しました。どの 2 点間もたった 1 ステップ（最大経路長 O(1)）で情報交換できるため、自然言語処理だけでなく分子 SMILES・タンパク質配列・結晶グラフ（Equivariant Graph Transformer）や物理場サロゲートへと一気に波及しました。',
      ],
    },
    {
      id: 'ml-beg-dl-paradigms',
      title: '機械学習の 3 大パラダイム（Jordan & Mitchell, 2015）と深層表現学習の本質（LeCun et al., 2015）',
      paragraphs: [
        'Jordan & Mitchell (2015, Science) は機械学習を①教師あり学習（ラベル付き入力→出力写像）、②教師なし学習（クラスタリング・多様体学習・PCA による潜在構造発見）、③強化学習（環境からの報酬と遅延フィードバックによる方策最適化：MDP/POMDP）の 3 本柱と、その融合領域（半教師あり・能動学習・ベイズ最適化）に体系化しました。さらに重要な戒めとして「相関予測と因果推論の違い」を挙げています――白血球数の多さは感染症を高精度に予測できますが、白血球が感染を起こすのではなく感染が白血球を増やすため、白血球を減らす介入は逆効果になります。',
        '一方、LeCun, Bengio, & Hinton (2015, Nature) は、従来の機械学習が人手による特徴量設計（Feature Engineering）に依存していた限界を深層学習（Deep Learning）がどう突破したかを解説しています。多層非線形変換を誤差逆伝播法（Backpropagation）で一括学習することで、「選択性（重要な違いを敏感に区別する）」と「不変性（位置ズレやノイズを無視する）」のジレンマを階層的に自動解決できるのです。',
      ],
    },
    {
      id: 'ml-beg-breiman-rf',
      title: 'なぜランダムフォレストは木を増やしても過学習せずノイズに強いのか？（Breiman, 2001 原著）',
      paragraphs: [
        '科学・材料の表形式データで今なお最強ベースラインの一角を占めるランダムフォレスト（Random Forests）の原著（Breiman, 2001）は、ブートストラップ標本（バギング）と「各分岐ノードでのランダム特徴量選択」を組み合わせ、剪定（Pruning）しない深い CART 決定木を多数決／平均する枠組みを確立しました。',
        '原著が示した 4 つの実践的強みは極めて鮮烈です：①大数の強法則（Theorem 1.2）により、木の本数をいくら増やしても汎化誤差は一定の極限値へ収束し、木を増やすことによる過学習が起きない、②各木のブートストラップで常に約 1/3 のデータが残る（Out-of-Bag: OOB）ため、別のテスト集合を切り出さずに不偏な汎化誤差と変数重要度を内部計算できる、③Zip-code データで 100 本の木をわずか 4.0 分で学習し Adaboost（約 3 時間）の約 40 倍高速、④ラベル誤り（5% ノイズ）に対する驚異的な頑健性を持ちます。',
      ],
      table: {
        headers: ['5% ラベルノイズ混入時のテスト誤差増加率（Breiman, 2001 Table 4）', 'Adaboost', 'Forest-RI（ランダム入力）', 'Forest-RC（ランダム線形結合）'],
        rows: [
          ['Breast cancer', '+43.2%（大幅劣化）', '+1.8%（ほぼ無傷）', '+11.1%'],
          ['Votes', '+48.9%（大幅劣化）', '+6.3%', '+4.6%'],
          ['Ionosphere / Soybean', '+27.7% / +26.9%', '+3.8% / +3.2%', '+5.7% / +8.5%'],
          ['Sonar / Liver', '+15.1% / +10.3%', '−6.6% / −0.2%（むしろ改善）', '+4.2% / +4.8%'],
        ],
      },
      callout: {
        tone: 'emerald',
        title: 'なぜ Adaboost はノイズに弱くランダムフォレストは強いのか？（Breiman, 2001 Sec. 8）',
        text: 'Adaboost は直前に誤分類したデータへ反復的に大きな重みを集中させるため、ラベルが間違ったノイズ標本を執拗に追い掛けて境界が歪みます。一方、ランダムフォレストは特定の標本へ重みを偏らせないため、実験データの外れ値やラベル誤りに対しても極めて安定です。',
      },
    },
    {
      id: 'ml-beg-cv-methods',
      title: 'モデルの「本当の実力」を測る：交差検証法（Cross-Validation）とデータ分割の基礎',
      paragraphs: [
        '機械学習モデルを訓練データと同じデータで採点すると、丸暗記（過学習）したモデルが 100 点満点になってしまいます。未知データでの真の予測力（汎化性能）を正しく測るため、データを「訓練用（Train）」「検証用（Validation：ハイパーパラメータ調整用）」「最終テスト用（Test：最後まで触らない）」に厳格に分けます。',
        'データ数が数十〜数千件と限られる科学・材料データでは、1 回だけ分割するホールドアウト法だと分け方の運不運でスコアが大きくブレるため、データを k 個のブロックに分けて順番にテスト役を交代する「k-分割交差検証（k-Fold CV）」が標準メソッドです。',
      ],
      table: {
        headers: ['交差検証・分割メソッド', '仕組み', 'どんなデータで必ず使うべき？'],
        rows: [
          ['Hold-out（単純分割）', '例：訓練 80% / テスト 20% に 1 回だけ分割', '数万件以上の大規模データ・深層学習の高速検証'],
          ['k-Fold CV（k = 5 または 10）', 'データを k 等分し、毎回 1 つを検証・残り k−1 を訓練として k 回平均', '中〜少量データの標準評価。全データを無駄なく検証に使える'],
          ['Stratified k-Fold（層化 k 分割）', '各フォールドで陽性／陰性の比率が元データと一致するよう分割', '有望材料が少ない等の不均衡分類データで必須'],
          ['GroupKFold / Scaffold / LOCO-CV', '同じ分子骨格・同じ組成族・同じ実験バッチを必ず同じ側にまとめる', '化学・材料データ（MI）で類似誘導体リークを防ぐ鉄則'],
          ['TimeSeriesSplit（時系列分割）', '常に過去データで訓練し未来データで検証（未来を訓練に入れない）', 'プロセス時系列・実験履歴の予測'],
          ['Leave-One-Out (LOO-CV)', 'k = N（1 点だけ抜いて N 回学習）', '超少量データで使われがちだが分散が大きく過楽観になりやすい（Schmidt 2019 で非推奨）'],
        ],
      },
    },
    {
      id: 'ml-beg-nn-anatomy',
      title: 'ニューラルネットワーク（NN）の中身をゼロから理解する：重み・活性化関数・逆伝播',
      paragraphs: [
        'ニューラルネットワークは、入力値 x₁, x₂, … にそれぞれの「重要度（重み w）」を掛けて足し合わせ、しきい値（バイアス b）を加えたあと、「活性化関数 σ」を通して次の層へ渡すユニット（人工ニューロン）を何層にもつないだ構造です。',
        '学習は ①「順伝播（Forward）」で予測値を計算 → ②「損失関数」で正解とのズレを数値化 → ③「誤差逆伝播法（Backpropagation）」で出力側から入力側へ各重みの責任度（勾配）を逆算 → ④「最適化アルゴリズム（SGD / Adam 等）」で全重みを少しずつ修正、という 4 ステップをデータ全体（エポック）で何十〜何百回も繰り返します。',
      ],
      bullets: [
        { lead: 'なぜ「活性化関数（ReLU 等）」が必須なの？', text: 'もし活性化関数がないと、100 層重ねても「直線の足し算」は結局 1 本の直線にしかならず、曲がった曲線や複雑な境界を一切学習できません。ReLU（負は 0、正はそのまま）などの「折れ曲がり」を挟むことで、どんな複雑な曲面も自在に組み立てられます。' },
        { lead: 'ミニバッチ（Mini-batch）とエポック（Epoch）', text: 'データを 32〜256 件ずつの小束（ミニバッチ）に分けて更新すると計算が速いだけでなく、適度な揺らぎが局所解からの脱出を助けます。全データを 1 周し終える単位が 1 エポックです。' },
        { lead: 'NN の過学習を防ぐ 3 大ワザ', text: '①Early Stopping（検証誤差が上がり始めたら学習停止）、②Dropout（学習時にランダムに一部ニューロンを休ませて特定経路への依存を断つ）、③Weight Decay（重みが極端に大きくなるのを抑える L2 正則化）。' },
      ],
    },
  ],
  intermediate: [
    {
      id: 'ml-int-tuning-guide',
      title: '主要 6 アルゴリズムの最重要ハイパーパラメータ調整マニュアル',
      paragraphs: [
        '各モデルの性能を引き出し過学習を防ぐために、まず最初に調整すべき主要ハイパーパラメータとその物理的・統計的役割を一覧化しました。',
      ],
      table: {
        headers: ['アルゴリズム', '最重要ハイパーパラメータ', '大きくしたときの挙動', '実務の調整コツ'],
        rows: [
          ['Ridge / Lasso', '正則化強度 λ (alpha)', 'バイアス増・バリアンス減（滑らか／スパース化）', '対数スケール（10⁻⁴〜10⁴）で CV 探索'],
          ['ランダムフォレスト', 'max_depth, min_samples_leaf, max_features', '木が浅いほど過学習抑制、木の本数 n_estimators は多いほど安定', 'OOB（Out-of-Bag）誤差で高速に汎化性能を監視可能'],
          ['GBDT (LightGBM / XGBoost)', 'learning_rate η, max_depth, num_leaves, reg_lambda', 'η を小さく・num_leaves を抑えるほど汎化性能向上', 'Early Stopping と CV で木の本数を自動決定するのが鉄則'],
          ['RBF-SVM / SVR', '罰則 C、カーネル幅 γ', 'C 大＝誤分類を厳罰化、γ 大＝極端に局所的な島境界', '(C, γ) の 2 次元対数グリッドまたは Optuna で同時最適化'],
          ['MLP（深層ネット）', '層数・幅、Weight Decay、Dropout、学習率', '幅/層が大きいほど表現力増（少量データでは過学習）', 'AdamW＋Cosine 学習率減衰＋Batch/LayerNorm＋Early Stopping'],
          ['ガウス過程回帰 (GPR)', 'カーネル種（RBF vs Matérn-5/2）、相関長 ℓ、ノイズ σ_n²', 'ℓ 大＝大域的に滑らか、Matérn-5/2 は現実の粗い物理関数に好適', '周辺対数尤度最大化で自動最適化（複数初期値リスタート推奨）'],
        ],
      },
    },
    {
      id: 'ml-int-transformer-architecture',
      title: 'Transformer の数理コア：Scaled Dot-Product Attention・Multi-Head・計算量比較（Vaswani et al., 2017）',
      paragraphs: [
        'Transformer は入力ベクトルを Query (Q)・Key (K)・Value (V) の 3 つに線形射影し、Q と K の内積で関連度を測って V を加重平均します。Vaswani et al. (2017, Eq. 1 & Footnote 4) が導入した「1/√d_k のスケーリング」には明確な統計的根拠があります――q と k の各成分が平均 0・分散 1 の独立確率変数なら、内積 q·k の平均は 0・分散は d_k になります。次元 d_k が大きいまま softmax に入れると値が極端に大きくなって勾配がほぼ 0 に消失するため、√d_k で割って分散を 1 に戻すことが深層学習の安定化に不可欠なのです。',
        'さらに 1 つの大次元注意ではなく、h = 8 個のヘッド（d_k = d_v = 64, d_model = 512, d_ff = 2048）で異なる部分空間の相互作用を並列学習する Multi-Head Attention と、再帰がない代わりに順序情報を与える正弦波位置エンコーディング（Positional Encoding）を組み合わせ、WMT14 英独翻訳で 28.4 BLEU・英仏翻訳で 41.8 BLEU を従来比わずかな計算量（Base 3.3×10¹⁸ FLOPs / Big 2.3×10¹⁹ FLOPs, Table 2）で達成しました。',
      ],
      formulas: [
        {
          label: 'Scaled Dot-Product Attention（Vaswani et al., 2017 Eq. 1）と Multi-Head 結合',
          tex: '\\mathrm{Attention}(Q, K, V) = \\mathrm{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V, \\qquad \\mathrm{MultiHead}(Q,K,V) = \\mathrm{Concat}(\\mathrm{head}_1, \\dots, \\mathrm{head}_h) W^O',
          legend: [
            { symbol: '1/\\sqrt{d_k}', meaning: '内積 QKᵀ の分散 d_k を 1 に正規化し、softmax 飽和による勾配消失を防ぐスケーリング因子（Footnote 4）' },
            { symbol: 'PE_{(pos,2i)} = \\sin(pos / 10000^{2i/d_{\\mathrm{model}}})', meaning: '任意の相対距離 k を線形変換で表現できる正弦波位置エンコーディング（Sec. 3.5）' },
          ],
        },
      ],
      table: {
        headers: ['層タイプ（Vaswani et al., 2017 Table 1）', '1 層あたり計算量', '逐次演算ステップ数', '任意 2 点間の最大経路長', '科学・材料計算での長所 / 課題'],
        rows: [
          ['Self-Attention（Transformer）', 'O(n² · d)', 'O(1)（完全並列）', 'O(1)（長距離直接結合）', '長距離の原子・配列相関に最強。系列長 n が大きいと O(n²) メモリがボトルネック'],
          ['Recurrent（RNN / LSTM）', 'O(n · d²)', 'O(n)（並列化困難）', 'O(n)', '長い系列で勾配消失・学習遅延が起きやすい'],
          ['Convolutional（CNN, カーネル幅 k）', 'O(k · n · d²)', 'O(1)（並列）', 'O(log_k n)（拡張畳み込み）', '局所パターン抽出に強いが大域結合には多層化が必要'],
        ],
      },
    },
    {
      id: 'ml-int-cnn-rnn-saddle',
      title: '深層学習の 3 大建築ブロック（CNN・RNN/LSTM・分散表現）と高次元鞍点の真実（LeCun et al., 2015）',
      paragraphs: [
        'LeCun, Bengio, & Hinton (2015, Nature) が整理した深層アーキテクチャの核は 3 つです：①畳み込みニューラルネット（CNN）は「局所結合・重み共有・プーリング・多層化」の 4 原理で画像や 2D/3D 物理場（CFD・顕微鏡像）の並進不変特徴を自動抽出し、2012 年 ImageNet で GPU＋ReLU（f(z)=max(z,0)）＋Dropout の組合せにより誤分類率を一挙に半減させました。②分散表現（Distributed Representations）は n 個の潜在特徴の組合せで 2ⁿ 通りの概念を表せるため、語彙サイズ V の N-gram（V^N 爆発）に対する指数的優位を持ちます。',
        '③系列データを扱う再帰ネット（RNN）は時間展開すると超深層ネットと等価になり、長期依存の逆伝播で勾配爆発／勾配消失が避けられませんでした。これを克服したのが LSTM（Long Short-Term Memory）であり、重み 1 で自己結合する専用記憶セルと忘却ゲートによって長距離の情報を安定保持します。また長年の懸念だった「非凸損失関数の悪い局所極小に嵌まるのでは？」という疑問に対し、大規模ネットワークでは局所極小はほぼすべて大域最小に近い値を持ち、真の障害は高次元空間に無数に存在する「鞍点（Saddle Points）」であることが理論・実験双方で明らかになっています。',
      ],
    },
    {
      id: 'ml-int-breiman-strength-oob',
      title: 'ランダムフォレストの汎化誤差上界（強さ s × 相関 ρ̄：Theorem 2.3）と OOB 変数重要度の落とし穴（Breiman, 2001）',
      paragraphs: [
        'Breiman (2001, Sec. 2.2) は、ランダムフォレストの精度を支配する 2 大要因が「個々の木の強さ（Strength: s）」と「木同士の予測相関（Correlation: ρ̄）」であることを証明し、汎化誤差上界 PE* ≤ ρ̄(1 − s²)/s²（Theorem 2.3）および指標比 c/s² = ρ̄/s² を導きました。各ノードでランダムに選ぶ特徴数 F を増やすと木の強さ s は上がりますが（Sonar データでは F ≈ 4 以降ほぼ頭打ち：Fig. 1）、同時に木同士が似通って相関 ρ̄ も上昇します。そのため Forest-RI（元特徴からランダム選択）では F = 1 または F = ⌊log₂ M + 1⌋ のように少数特徴を選ぶだけで相関を劇的に下げられ、F の値に対する感度が極めて低い（F = 1 と log₂ M + 1 の平均誤差差は 1% 未満！）のが大きな利点です。',
        'また特徴数 M が少ない問題では、L = 3 個の変数を [−1, 1] の一様乱数係数で足し合わせて O(M³) 通りの新特徴を作る Forest-RC（Sec. 5）が相関増を抑えつつ強さを高め、Adaboost をさらに上回ります。逆に「1,000 個の弱い二値特徴（10 クラス）」問題（Sec. 9）では、単一木の誤分類率が 60〜80% と極めて弱く Adaboost は動作不能に陥るにもかかわらず、Forest-RI（F = 25）は低相関（ρ̄ = 0.065）の力だけで誤分類率 2.8% を達成し、理論最適 Bayes 誤差 1.0% に迫りました（Naive Bayes は 6.2%）。',
      ],
      formulas: [
        {
          label: 'Breiman (2001) マージン・強さ s・汎化誤差上界（Theorem 2.3 & Definition 2.4）',
          tex: 'mr(\\mathbf{X}, Y) = P_\\Theta(h(\\mathbf{X},\\Theta)=Y) - \\max_{j\\neq Y} P_\\Theta(h(\\mathbf{X},\\Theta)=j), \\qquad PE^* \\le \\frac{\\bar{\\rho}(1 - s^2)}{s^2}, \\qquad \\frac{c}{s^2} = \\frac{\\bar{\\rho}}{s^2}',
          legend: [
            { symbol: 's = E_{\\mathbf{X},Y}\\,mr(\\mathbf{X},Y)', meaning: '個々の木の平均予測マージン（強さ）。大きいほど良い' },
            { symbol: '\\bar{\\rho}', meaning: '異なる 2 本の木 Θ, Θ\' の生マージン間平均相関。小さいほど誤差上界が劇的に縮む' },
          ],
        },
      ],
      callout: {
        tone: 'amber',
        title: 'OOB 置換変数重要度（Sec. 10）における「相関変数の罠」',
        text: '各木の OOB データで第 m 変数の値だけをランダムシャッフルしたときの誤分類率増加量から変数重要度を評価できます（Voting データ Fig. 6 では第 4 変数単独で全 16 変数と同等の 4.3% 誤差を特定）。ただし、同一情報を持つ 2 変数 x₁, x₂ が両方入っていると森の中で均等に選ばれるため「両方とも高重要度」と表示されますが、x₁ を選んだ後に x₂ を追加しても精度は改善しません（Diabetes データ Fig. 4 での第 2 変数と第 8 変数の関係）。',
      },
    },
    {
      id: 'ml-int-cv-pipeline-hpo',
      title: '実践 ML メソッド体系：Nested CV・パイプラインによるリーク防止・特徴量選択・ハイパラ最適化',
      paragraphs: [
        '実務で最も多いミスが「データ分割の前に全データで標準化（StandardScaler）や欠損値補完・特徴量選択をしてしまう」前処理リークと、「同じ交差検証スコアを見ながらハイパーパラメータを何百回も調整し、そのスコアを最終精度として報告してしまう」検証リークです。前者は必ず scikit-learn の Pipeline 構造で各訓練フォールド内だけでフィットし、後者は「外側ループ（真の汎化性能評価）」と「内側ループ（ハイパーパラメータ探索）」を分離する入れ子交差検証（Nested CV）で完全に排除します。',
        'ハイパーパラメータ探索（HPO）では、次元数が増えると指数爆発するグリッドサーチ（Grid Search）より、重要変数の探索密度が高いランダムサーチ（Bergstra & Bengio, 2012）、さらに過去の試行履歴から有望領域へ集中するベイズ最適化／TPE（Optuna：Akiba et al., 2019）が圧倒的に高効率です。特徴量選択は①Filter 法（相関・相互情報量）、②Wrapper 法（RFE 再帰的特徴削減）、③Embedded 法（Lasso L1 係数・決定木重要度・SISSO）の 3 系統を使い分けます。',
      ],
      table: {
        headers: ['実務メソッド領域', '代表的手法', '防げる失敗・実務上の要点'],
        rows: [
          ['データリーク防止', 'Pipeline 内部での Scaler / Imputer / PCA / 特徴選択', 'テストデータの平均・分散や相関情報が訓練側へ漏れる過大評価を完全遮断'],
          ['厳格な性能評価', 'Nested CV（外側 k_out × 内側 k_in）＆ Repeated k-Fold', 'ハイパーパラメータ調整による楽観バイアスを除いた不偏な汎化誤差を推定'],
          ['ハイパラ最適化 (HPO)', 'Random Search / TPE (Optuna) / ASHA 早期枝刈り', '学習率・正則化・木深さを少ない試行で同時最適化し、見込みのない試行を途中打切り'],
          ['回帰モデルの診断', '残差プロット（y − ŷ vs ŷ）・外挿検証・正規 Q-Q', '系統的な曲率の取りこぼし・異分散性（高値ほど誤差増）・外れ値や外挿破綻を発見'],
        ],
      },
    },
    {
      id: 'ml-int-nn-deepdive',
      title: 'ニューラルネットワーク深掘り：活性化関数・初期化・正規化（BN vs LN）・残差接続（ResNet）',
      paragraphs: [
        '多層ニューラルネットワークを安定かつ高精度に学習させるには、単に層を増やすだけでは勾配消失（層を遡るごとに勾配が 0 に潰れる）や勾配爆発で学習が止まります。現代の深層学習は「①適切な活性化関数」「②分散を保つ重み初期化」「③中間層の正規化」「④残差接続（Skip Connection）」の 4 本柱によって数十〜数百層の訓練を可能にしました。',
        '特に活性化関数の選択はタスクによって決定的に重要です。標準的な ReLU は計算が速く正領域の勾配が 1 で勾配消失しにくい反面、負の領域で出力・勾配ともに完全ゼロになりニューロンが二度と復活しない「Dying ReLU」が起きます。現代の Transformer や物理サロゲート（PINNs/MLIP）では、滑らかで 2 階微分まで連続な GELU・SiLU (Swish)・tanh が広く使われます（PINNs では 2 階 PDE 残差 ∂²u/∂x² を自動微分するため、2 階微分が恒等的に 0 になる ReLU は厳禁です！）。',
      ],
      formulas: [
        {
          label: '代表活性化関数（ReLU / SiLU / GELU）、残差接続（ResNet）、LayerNorm の数理',
          tex: '\\mathrm{ReLU}(z) = \\max(0, z), \\qquad \\mathrm{SiLU}(z) = z\\,\\sigma(z), \\qquad \\mathbf{h}^{(l+1)} = \\mathbf{h}^{(l)} + \\mathcal{F}\\!\\left(\\mathbf{h}^{(l)}; \\theta_l\\right)',
        },
        {
          tex: '\\mathrm{Var}(W) = \\frac{2}{n_{\\mathrm{in}} + n_{\\mathrm{out}}}\\;\\text{（Xavier/tanh）}, \\qquad \\mathrm{Var}(W) = \\frac{2}{n_{\\mathrm{in}}}\\;\\text{（He/ReLU）}, \\qquad \\hat{h}_i = \\gamma \\frac{h_i - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} + \\beta',
          legend: [
            { symbol: '\\mathbf{h}^{(l)} + \\mathcal{F}(\\mathbf{h}^{(l)})', meaning: 'ResNet 残差接続：逆伝播時に恒等写像の勾配「+1」が直接通る高速道路を作り、超多層でも勾配消失を劇的に防ぐ' },
            { symbol: '\\mathrm{BN}\\text{ vs }\\mathrm{LN}', meaning: 'BatchNorm はミニバッチ方向で統計計算（CNN 画像向き・小バッチに弱い）。LayerNorm は 1 サンプルの特徴方向で正規化（Transformer・GNN・可変長系列の標準）' },
          ],
        },
      ],
      table: {
        headers: ['各教師ありモデルの内部アルゴリズム比較', '学習時の計算メカニズム', '外挿挙動（体験ラボ②で確認！）', '向いている物理・化学課題'],
        rows: [
          ['線形 / Ridge / Lasso / PLS', '正規方程式・SVD・座標降下（Lasso L1 ソフト閾値処理）', '直線・多項式のまま延長（高次多項式は端で暴走）', 'スペクトル解析（PLS）、少量物理記述子の解釈性重視'],
          ['k 近傍法 (k-NN)', 'KD-Tree / Ball-Tree による距離探索（遅延学習）', '境界の近傍平均に固定（平坦化）', '低次元・局所類似性の高い探索（高次元は距離崩壊）'],
          ['SVM / SVR', 'SMO 法による凸二次計画双対問題＋カーネル内積', 'RBF カーネルは遠方で 0（または切片 b）へ減衰', '少量〜中規模・高次元特徴・フィンガープリント（Tanimoto）'],
          ['決定木 / RF / GBDT', 'ジニ不純度・分散減少分割（RF：並列平均／GBDT：残差勾配木）', '訓練領域外の予測値は必ず端の葉の定数（外挿不可！）', '表形式 MI 記述子・不均質変数・TreeSHAP 要因分析'],
          ['ガウス過程回帰 (GPR)', 'コレスキー分解 O(N³)＋周辺対数尤度最大化', '事前平均へ緩やかに戻りつつ不確実性 ±2σ が拡大', '少量高精度実験・ベイズ最適化（BO）・Co-Kriging'],
          ['ニューラルネット (MLP / 深層)', 'ミニバッチ逆伝播（VJP）＋AdamW＋学習率スケジュール', '活性化関数（tanh は飽和、ReLU は区分線形延長）に依存', '大規模データ・画像/グラフ/空間場・微分可能物理（MLIP/PINN）'],
        ],
      },
    },
  ],
  advanced: [
    {
      id: 'ml-adv-mi-rigor',
      title: 'MI 特有の厳格検証（Scaffold / Group 分割）・適用領域（AD）・多目的ベイズ最適化',
      paragraphs: [
        '一般的な画像認識や自然言語処理と異なり、化学・材料データ（MI）は「似た分子骨格・同じ論文グループ・同じ実験装置由来のクラスター構造」を強く持ちます。通常のランダム k-fold 交差検証では、テスト集合に訓練集合の双子のような誘導体が混入し、未知の骨格へ適用した瞬間に R² が 0.90 から 0.20 へ急落する悲劇が頻発します。',
      ],
      formulas: [
        {
          label: 'バイアス-バリアンス分解と適用領域（Applicability Domain: Leverage / Mahalanobis 距離）',
          tex: 'h_* = \\mathbf{x}_*^\\top (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{x}_* > h_{\\mathrm{crit}} = \\frac{3(p+1)}{N}, \\qquad D_M(\\mathbf{x}_*) = \\sqrt{(\\mathbf{x}_* - \\boldsymbol{\\mu})^\\top \\boldsymbol{\\Sigma}^{-1} (\\mathbf{x}_* - \\boldsymbol{\\mu})}',
          legend: [
            { symbol: 'h_*', meaning: 'てこ比（Leverage）。臨界値 h_crit を超える新規候補は外挿領域（AD 外）と判定し、予測信頼性を警告する' },
            { symbol: 'D_M(\\mathbf{x}_*)', meaning: '訓練データ分布中心からのマハラノビス距離。GPR の事後分散 σ(x_*) とともに外挿検知の要となる' },
          ],
        },
        {
          label: '多目的ベイズ最適化（パレートフロント改善量 EHVI）',
          tex: '\\mathrm{EHVI}(\\mathbf{x}) = \\mathbb{E}_{\\mathbf{y} \\sim \\mathcal{N}(\\boldsymbol{\\mu}(\\mathbf{x}), \\boldsymbol{\\Sigma}(\\mathbf{x}))} \\left[ \\mathrm{HV}(\\mathcal{P} \\cup \\{\\mathbf{y}\\}) - \\mathrm{HV}(\\mathcal{P}) \\right]',
          legend: [
            { symbol: '\\mathrm{HV}(\\mathcal{P})', meaning: '現在のパレート最適解集合 P が参照点に対して張る超体積（Hypervolume）。例：高イオン伝導度×高機械強度×低コストの同時探索' },
          ],
        },
      ],
      bullets: [
        { lead: '厳格な MI 検証プロトコル', text: '有機分子では Bemis-Murcko 骨格ごとに分割する「Scaffold Split」、無機材料では組成族・空間群ごとの「Leave-One-Cluster-Out (LOCO) CV」、時系列実験データでは過去データで学習し未来の実験を予測する「Time-Split」を用いて真の外挿汎化力を評価します。' },
        { lead: '物理特徴量エンジニアリング × マルチスケール連携', text: '純粋な SMILES や組成式だけではデータが少ないと物理法則を学びきれません。COSMO-RS の σ-moments、DFT の HOMO/LUMO・吸着エネルギー、MD の拡散係数や配位数といった「物理的に意味のある第一原理記述子」を GBDT / GPR に組み込むハイブリッド MI が、少量データで最も高い外挿信頼性を生みます。' },
        { lead: 'SHAP 解釈と因果推論の境界', text: 'SHAP はモデルの予測構造を正確に説明しますが、実験条件間の交絡（例：温度と反応時間を常に同時に上げていた）があると偽の重要度を示します。必ず実験計画法（直交表・LHS）や物理モデルでの感度解析と照合して因果性を確認します。' },
      ],
    },
    {
      id: 'ml-adv-transformer-physics',
      title: 'Transformer 学習則（Warmup Schedule）から科学計算（等変 Graph Transformer / オペレータ学習）へ',
      paragraphs: [
        'Vaswani et al. (2017, Sec. 5.3, Eq. 3) は、Adam（β₁ = 0.9, β₂ = 0.98, ε = 10⁻⁹）に「最初の warmup_steps = 4,000 ステップは学習率を線形増加させ、その後はステップ数の平方根逆数に比例して減衰させる」スケジュールと、ラベル平滑化（ε_ls = 0.1）・残差ドロップアウト（P_drop = 0.1）を組み合わせることで、深い注意層（N = 6）の勾配暴走を防ぎました。',
        'この Self-Attention の「集合上の順列同変な全対全相互作用」という数学的性質は、そのまま分子・結晶（原子集合）や FEM メッシュ節点集合のモデリングへ直結します。距離や球面調和関数による相対位置バイアスを Attention スコアへ組み込んだ Equivariant Graph Transformer（Equiformer / TorchMD-NET 等）や、PDE 解作用素を学ぶ Galerkin / Operator Transformer は、まさに Vaswani et al. (2017) の理論構造を物理対称性へ拡張したものです。',
      ],
      formulas: [
        {
          label: 'Vaswani et al. (2017) Noam Warmup 学習率スケジュール（Eq. 3）',
          tex: '\\mathrm{lrate} = d_{\\mathrm{model}}^{-0.5} \\cdot \\min\\!\\left( \\mathrm{step\\_num}^{-0.5},\\; \\mathrm{step\\_num} \\cdot \\mathrm{warmup\\_steps}^{-1.5} \\right)',
          legend: [
            { symbol: '\\mathrm{warmup\\_steps} = 4000', meaning: '学習初期の急激な勾配変動を抑え、Attention 分布が整った後に 1/√step で安定収束させる' },
          ],
        },
      ],
    },
    {
      id: 'ml-adv-jordan-mitchell-theory',
      title: '統計的サンプル計算量 × 計算コストの統一理論と次世代課題（Jordan & Mitchell, 2015）',
      paragraphs: [
        'Jordan & Mitchell (2015, Science) は、機械学習の理論的フロンティアを「統計学のサンプル計算量（何点のデータがあれば汎化誤差 ε を達成できるか）」と「計算機科学の時間・通信計算量（何 FLOPs・何ビット通信で解けるか）」の統一トレードオフとして定式化しました。大規模データ時代には、全データで精密に最適化するより「データを増やすことで単純・高速なアルゴリズム（例：確率的勾配降下 SGD）でも同じ統計精度を少ない計算時間で達成する（Time–Data Trade-off）」現象が本質となります。',
      ],
      bullets: [
        { lead: '分散環境・プライバシー制約下の学習理論', text: '並列クラスタでの通信ビットレート下界や、個人・企業データを保護しつつ統計精度を保証する差分プライバシー（Differential Privacy）下での最適学習則が産業応用の要となります。' },
        { lead: '生涯学習（Lifelong Learning）と人間-AI 協調（Mixed-Initiative）', text: '単一タスクの独立訓練を超え、過去に学んだ物理・化学表現を新タスクへ継続転移する生涯学習や、人間の専門知識と AI 探索が対話的に補完し合う協調設計が科学応用の到達点として示されています。' },
      ],
    },
    {
      id: 'ml-adv-breiman-regression-adaboost',
      title: '回帰ランダムフォレストの残差相関定理（Theorem 11.2）と Adaboost＝ランダムフォレスト予想（Breiman, 2001）',
      paragraphs: [
        'Breiman (2001, Sec. 11–12) はランダムフォレストを連続値回帰へ拡張し、大数の強法則による収束（Theorem 11.1）と残差相関定理 PE*(forest) ≤ ρ̄ · PE*(tree)（Theorem 11.2）を証明しました。すなわち森全体の平均二乗誤差は、個々の木の誤差 PE*(tree) を木同士の予測残差間の加重相関 ρ̄ 倍まで圧縮します。分類と回帰の重要な実務差として、回帰では選択特徴数 F を増やしても相関 ρ̄ の上昇が緩やかである一方、個々の木の誤差 PE*(tree) が大きく下がるため、分類（F ≈ √M や log₂ M + 1）よりも「比較的大きな特徴数 F（例：M/3 やランダム線形結合 25 個）」を選ぶ方が最適精度に近づきます（Table 6–7）。さらにバギングの代わりに目的変数へ平均 0・標準偏差 σ_y のガウスノイズを注入して木を育てる手法（Table 8）では Boston Housing・Ozone 等でバギングを上回る最低誤差も報告されました。',
        'また Sec. 7 では、完全に決定論的なアルゴリズムである Adaboost の訓練重み更新 w(k+1) = φ(w(k)) が十分後半の反復でエルゴード的な不変測度 π(dw) に従い、重み空間上のランダムフォレストと統計的に等価に振る舞うという「Adaboost＝ランダムフォレスト予想」を提唱しました（Breast cancer で Adaboost 2.91% に対し重みサンプリング森が 2.94% で一致）。この視点は、なぜ Adaboost も数千本まで木を増やしても過学習しにくいのかを理解する重要な理論的鍵となっています。',
      ],
      formulas: [
        {
          label: 'Breiman (2001) 回帰ランダムフォレスト収束（Eq. 12）と残差相関誤差上界（Theorem 11.2, Eq. 14）',
          tex: 'PE^*(\\mathrm{forest}) \\le \\bar{\\rho}\\, PE^*(\\mathrm{tree}), \\qquad \\bar{\\rho} = \\frac{E_\\Theta E_{\\Theta\'}\\!\\left[\\rho(\\Theta,\\Theta\')\\,\\mathrm{sd}(\\Theta)\\,\\mathrm{sd}(\\Theta\')\\right]}{\\left(E_\\Theta\\,\\mathrm{sd}(\\Theta)\\right)^2}',
          legend: [
            { symbol: 'PE^*(\\mathrm{tree})', meaning: '単一木の平均二乗汎化誤差 E_Θ E_{X,Y}(Y − h(X, Θ))²。回帰では F を適度に大きくしてこれを下げる効果が支配的' },
          ],
        },
      ],
    },
    {
      id: 'ml-adv-nn-optimizers-architectures',
      title: '深層ニューラルネットワークの数理深化：逆モード AD・最適化器（AdamW vs L-BFGS）・アーキテクチャ総覧と二重降下',
      paragraphs: [
        '深層学習の訓練を支える逆伝播法は、数学的には多変数合成関数のヤコビアン転置ベクトル積（VJP：Vector-Jacobian Product）を出力層から入力層へ 1 パスで伝播させる「逆モード自動微分」です（Baydin et al., 2018）。深さ L の層列で各層のヤコビアン特異値が 1 より小さいと勾配は指数的に消失し、1 より大きいと爆発します。これを構造的に解決したのが ResNet の恒等ショートカット（ヤコビアン I + ∂F/∂h の固有値を 1 近傍へ保つ）と、Pre-LayerNorm Transformer、さらに勾配クリッピング（Gradient Clipping）です。',
        '最適化器では、勾配の 1 次モーメント（慣性 m_t）と 2 次モーメント（要素ごとの適応学習率 v_t）を組み合わせた Adam（Kingma & Ba, 2015）が標準ですが、通常の Adam に L2 正則化を混ぜると適応スケーリングと干渉して正則化が弱まる問題があるため、重み減衰を勾配更新から分離した「AdamW（Loshchilov & Hutter, 2019）」が現代の深層学習・Transformer・MLIP 訓練のデファクト標準です。一方、PINNs や小規模高精度回帰では Adam で大域領域へ落とした後に準ニュートン法（L-BFGS）で 2 次収束させるハイブリッド訓練が多用されます。さらに現代の過パラメータ化モデルでは、古典的 U 字バイアス-バリアンス曲線の右側に「補間閾値を超えると再びテスト誤差が下がる二重降下（Double Descent）」現象が現れることも知られています。',
      ],
      formulas: [
        {
          label: 'AdamW（Decoupled Weight Decay）更新則（Kingma & Ba, 2015; Loshchilov & Hutter, 2019）',
          tex: 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t, \\qquad v_t = \\beta_2 v_{t-1} + (1-\\beta_2)g_t^2, \\qquad \\theta_t = \\theta_{t-1} - \\eta\\left(\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} + \\lambda \\theta_{t-1}\\right)',
          legend: [
            { symbol: '\\hat{m}_t, \\hat{v}_t', meaning: '初期ステップのゼロ偏りを補正した 1 次・2 次モーメント推定量（β₁=0.9, β₂=0.999 が定番）' },
            { symbol: '\\lambda \\theta_{t-1}', meaning: '適応分母 √v̂_t の外側に分離したデカップルド Weight Decay（AdamW の核心）' },
          ],
        },
      ],
      table: {
        headers: ['深層ニューラルネット主要アーキテクチャ', '中核演算・帰納バイアス', '計算・学習上の要点', 'マルチスケール科学計算での主力応用'],
        rows: [
          ['MLP / ResNet-MLP', '全結合層＋非線形活性化＋残差接続', '表形式・低次元座標向き。スペクトルバイアスにはフーリエ特徴埋め込みが有効', 'PINNs、HDNNP ポテンシャル、DeepONet の Branch/Trunk ネット'],
          ['CNN（畳み込み NN / U-Net）', '局所カーネルの並進等変重み共有＋多尺度プーリング', '規則格子上で高効率だが非構造メッシュや回転対称性には工夫が必要', '顕微鏡像解析、2D/3D 規則格子 CFD サロゲート、トポロジー最適化'],
          ['RNN / LSTM / GRU', '隠れ状態の逐次更新＋忘却/入力ゲートによる長期記憶保持', '系列長 n に比例する逐次計算 O(n) で並列化が難しい', '反応プロセス時系列予測、粘弾性履歴依存構成則'],
          ['Transformer（Self-Attention）', 'Scaled Dot-Product Attention による O(1) 長距離全対全結合', 'Warmup＋Cosine 減衰＋Pre-LN＋AdamW。系列長 O(n²) 計算に注意', 'SMILES 反応予測、等変 Graph Transformer（Equiformer）、物理基盤モデル'],
          ['GNN / MPNN / 等変 GNN', 'ノード・エッジ間の置換不変メッセージパッシング＋E(3) テンソル積', '多層化しすぎるとノード特徴が均一化する Over-smoothing に注意', 'MPNN（分子）、CGCNN（結晶）、NequIP/MACE（MLIP）、MeshGraphNets（FEM）'],
          ['生成モデル（VAE / Diffusion）', '潜在空間変分下界 ELBO 最大化／ノイズ除去スコアマッチング', '多峰性分布や条件付き逆設計が可能。物理制約・対称性保存が鍵', 'de novo 創薬分子・新規安定結晶構造生成、タンパク質構造予測'],
        ],
      },
    },
  ],
};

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
  ],
};
