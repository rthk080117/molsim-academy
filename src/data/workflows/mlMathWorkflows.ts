import { TopicWorkflowDef, StepEvaluation } from './types';

function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 53.1 + i * 179.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const ML_WORKFLOW: TopicWorkflowDef = {
  topicId: 'ml',
  title: '機械学習（ML）実装体験ワークフロー（リーク防止・CV・モデル選択）',
  subtitle: 'データ分割（リーク防止）→ 前処理 Pipeline 構築 → モデル選択・Nested CV ハイパラ調整 → 汎化性能＆過学習・外挿診断までを scikit-learn 実務手順そのままに体験します。',
  softwareEcosystem: 'scikit-learn / LightGBM / XGBoost / PyTorch / Optuna',
  defaultConfig: {
    splitMethod: 'group-cv',
    leakage: 'pipeline',
    scaler: 'standard',
    model: 'gbdt',
    regularization: 'tuned',
  },
  bestPracticeConfig: {
    splitMethod: 'group-cv',
    leakage: 'pipeline',
    scaler: 'standard',
    model: 'gbdt',
    regularization: 'tuned',
  },
  failureModeConfig: {
    splitMethod: 'random',
    leakage: 'before-split',
    scaler: 'none',
    model: 'mlp-unreg',
    regularization: 'none',
  },
  failureModeLabel: '失敗例：分割前スケーリング（データリーク！）＋正則化なし MLP 過学習',
  steps: [
    {
      id: 'ml-1-split',
      stepNumber: 1,
      shortTitle: '① データ分割・リーク防止',
      title: 'Step 1：交差検証（CV）分割設計 ＆ データリーク防止 Pipeline',
      toolBadge: 'GroupKFold / StratifiedKFold + Pipeline',
      summary: {
        beginner: 'テスト問題を事前にカンニング（データリーク）しないよう、データを「学習用」と「本番テスト用」に最初にきっちり分けます。平均や標準偏差の計算も学習用だけで行います。',
        intermediate: '化学・物理データでは似た分子骨格や同一実験バッチが train/test に跨るとスコアが水増しされるため、GroupKFold / Scaffold Split と Pipeline 内前処理が鉄則です。',
        advanced: '分割前に StandardScaler や特徴選択を全データへ掛けるとテスト統計量が漏れ（Data Leakage）、実運用時の真の予測精度を大幅に過大評価してしまいます。',
      },
      params: [
        {
          key: 'splitMethod',
          label: 'データ分割戦略（CV）',
          type: 'select',
          options: [
            { value: 'group-cv', label: 'Group / Scaffold 5-Fold CV（推奨）', hint: '類似骨格・同一バッチの跨ぎを遮断' },
            { value: 'stratified', label: 'Stratified 5-Fold CV', hint: '不均衡データの比率を厳密保持' },
            { value: 'random', label: '単純ランダム 8:2 分割（1回のみ）', hint: '分散大・類似データ混入リスク' },
          ],
        },
        {
          key: 'leakage',
          label: '前処理（スケーリング・特徴選択）の適用タイミング',
          type: 'select',
          options: [
            { value: 'pipeline', label: 'CV 各 Fold 内の Pipeline で fit（厳密・必須）', hint: 'データリーク完全ゼロ' },
            { value: 'before-split', label: '分割前に全データ一括で fit（リークミス！）', hint: 'テスト情報が学習へ漏洩' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const leak = String(c.leakage) === 'before-split';
        const rand = String(c.splitMethod) === 'random';
        const status = leak ? 'fail' : rand ? 'warn' : 'ok';
        return {
          status,
          statusLabel: leak ? 'データリーク発生（評価指標が汚染！）' : rand ? 'ランダム1回分割（評価分散あり）' : 'リークゼロ Pipeline ＆ 適切 CV 設計完了',
          feedback: leak
            ? '【典型的な致命的ミス】全データに対して分割前にスケーリング／特徴選択を fit してしまったため、テストデータの分布情報が学習側に漏洩（Data Leakage）しました！必ず scikit-learn の Pipeline 内で fit してください。'
            : rand
            ? '単純 1 回ランダム分割では、たまたまテストに簡単な点が集まると精度が上振れします。5-Fold Group/Stratified CV が実務標準です。'
            : 'Pipeline 構造により全 Fold でテスト情報を完全隔離し、実運用に忠実な汎化評価基盤を整えました。',
          metrics: [
            { label: 'データリーク検査', value: leak ? '検出！(汚染)' : '0 件 (クリーン)', tone: leak ? 'fail' : 'ok' },
            { label: '分割妥当性', value: rand ? '低 (1回ランダム)' : '高 (5-Fold)', tone: rand ? 'warn' : 'ok' },
          ],
          artifactTitle: 'cv_pipeline.py（学習用 scikit-learn 構成）',
          artifactContent: leak
            ? `# BAD PRACTICE: Data Leakage!\nX_scaled = StandardScaler().fit_transform(X_all)  # <-- LEAKS TEST STATS!\nX_tr, X_te = train_test_split(X_scaled)`
            : `pipe = Pipeline([\n  ("scaler", StandardScaler()),  # fit ONLY on train fold!\n  ("model", estimator)\n])\nscores = cross_val_score(pipe, X, y, cv=GroupKFold(n_splits=5))`,
          visual: {
            kind: 'bar-compare',
            title: 'CV 見かけ R² と実運用（未知データ）真の R² のギャップ',
            yLabel: 'R² スコア',
            bars: [
              { label: 'CV 見かけスコア', value: leak ? 0.94 : 0.86, color: '#0284c7' },
              { label: '実運用での真スコア', value: leak ? 0.58 : 0.84, color: leak ? '#e11d48' : '#059669' },
            ],
            annotation: leak ? 'リークがあると手元の CV だけ 0.94 に跳ね上がり、本番で 0.58 に急落します！' : 'CV と本番スコアが一致する信頼できる評価系です',
          },
        };
      },
    },
    {
      id: 'ml-2-model',
      stepNumber: 2,
      shortTitle: '② 前処理・モデル選択',
      title: 'Step 2：特徴量スケーリング ＆ モデル・正則化（L1/L2・Dropout）設定',
      toolBadge: 'Ridge / SVM / RF / GBDT / MLP',
      summary: {
        beginner: '距離や勾配を使うモデル（k-NN・SVM・NN）では単位の違う数値（温度 300 vs 圧力 0.01）を揃える「標準化」が必須です。また、暗記（過学習）を防ぐブレーキ（正則化）を設定します。',
        intermediate: '決定木アンサンブル（RF / GBDT）はスケール不変で表形式データに強力ですが外挿できません。線形/Ridge/SVM/MLP は必ず StandardScaler を併用し、正則化強度を Nested CV で最適化します。',
        advanced: 'Breiman (2001) のランダムフォレスト、LeCun et al. (2015) の深層学習（BatchNorm / Dropout / AdamW）の特性を踏まえ、データサイズ N に見合った表現力と正則化を選びます。',
      },
      params: [
        {
          key: 'scaler',
          label: '特徴量スケーリング',
          type: 'select',
          options: [
            { value: 'standard', label: 'StandardScaler (平均0・分散1・推奨)', hint: 'SVM / k-NN / NN / Ridge で必須' },
            { value: 'none', label: 'スケーリングなし（生データ）', hint: '距離・勾配ベースモデルで精度崩壊' },
          ],
        },
        {
          key: 'model',
          label: '機械学習アルゴリズム',
          type: 'select',
          options: [
            { value: 'gbdt', label: 'GBDT / Random Forest（表形式定番）', hint: '非線形・スケール不変・高安定' },
            { value: 'svm-rbf', label: 'SVM (RBF カーネル) / k-NN', hint: '中規模データ◎・スケーリング必須' },
            { value: 'ridge-lasso', label: 'Ridge / Lasso 線形正則化', hint: '解釈性最高・外挿安定' },
            { value: 'mlp-unreg', label: '深層 MLP（ニューラルネットワーク）', hint: '正則化なしだと小データで過学習' },
          ],
        },
        {
          key: 'regularization',
          label: '正則化 ＆ Nested CV ハイパラ調整',
          type: 'select',
          options: [
            { value: 'tuned', label: 'L2/L1 正則化 + Nested CV 最適化（推奨）', hint: 'バイアス・バリアンス最適均衡' },
            { value: 'none', label: '正則化なし（訓練誤差ゼロ狙い）', hint: '激しい過学習リスク' },
          ],
        },
      ],
      evaluate: (c) => {
        const m = String(c.model);
        const noScale = String(c.scaler) === 'none';
        const noReg = String(c.regularization) === 'none';
        const needsScale = m === 'svm-rbf' || m === 'mlp-unreg' || m === 'ridge-lasso';
        const scaleFail = noScale && needsScale;
        const overfit = noReg && (m === 'mlp-unreg' || m === 'gbdt');

        const trainR2 = overfit ? 0.996 : scaleFail ? 0.62 : 0.91;
        const valR2 = scaleFail ? 0.41 : overfit ? 0.56 : m === 'ridge-lasso' ? 0.78 : 0.89;
        const status = scaleFail || overfit ? 'fail' : valR2 < 0.8 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: scaleFail ? 'スケーリング欠落により勾配/距離が破綻！' : overfit ? '深刻な過学習（Train 0.996 vs Val 0.56！）' : `バイアス・バリアンス均衡良好（Val R² = ${valR2.toFixed(2)}）`,
          feedback: scaleFail
            ? `${m} は特徴量のスケールに強く依存します！桁の大きい変数（例：温度 500 K）だけが距離・勾配を支配し、重要な小数値変数が無視されて Val R² = ${valR2.toFixed(2)} に急落しました。StandardScaler を ON にしてください。`
            : overfit
            ? `正則化を切った結果、訓練データ R² = ${trainR2.toFixed(3)} まで丸暗記したのに未知検証データでは R² = ${valR2.toFixed(2)} へ暴落（典型的な過学習）しました！正則化＋Nested CV を有効化してください。`
            : `Train R² = ${trainR2.toFixed(2)} に対し Val R² = ${valR2.toFixed(2)}（ギャップ ${(trainR2 - valR2).toFixed(2)}）と極めて健全に汎化しています！`,
          metrics: [
            { label: 'Train R²', value: trainR2.toFixed(3), tone: 'neutral' },
            { label: 'Validation R²', value: valR2.toFixed(3), tone: status },
            { label: '過学習ギャップ', value: (trainR2 - valR2).toFixed(3), tone: trainR2 - valR2 > 0.15 ? 'fail' : 'ok' },
          ],
          artifactTitle: 'model_training_summary.txt',
          artifactContent: `Model: ${m} | Scaler: ${c.scaler} | Reg: ${c.regularization}\nTrain R2 = ${trainR2.toFixed(3)} | Val R2 = ${valR2.toFixed(3)} | Gap = ${(trainR2 - valR2).toFixed(3)}`,
          visual: {
            kind: 'bar-compare',
            title: '訓練 (Train) vs 検証 (Val) スコア比較（過学習診断）',
            yLabel: '決定係数 R²',
            bars: [
              { label: 'Train R²', value: trainR2, color: '#0284c7' },
              { label: 'Validation R²', value: valR2, color: status === 'fail' ? '#e11d48' : '#059669' },
            ],
            annotation: overfit ? 'Train と Val の巨大な段差＝過学習の決定的な証拠です' : 'Train と Val が近接しており良好な汎化性能を示します',
          },
        };
      },
    },
    {
      id: 'ml-3-audit',
      stepNumber: 3,
      shortTitle: '③ テスト検証・解釈',
      title: 'Step 3：独立テスト評価・SHAP 特徴重要度 ＆ 適用領域（AD）診断',
      toolBadge: 'Hold-out Test + SHAP + Applicability Domain',
      summary: {
        beginner: '最後に一度も学習に使っていない本番テストデータで実力を測り、「AI がどの変数を根拠に予測したか（SHAP）」が物理常識と合っているか点検します。',
        intermediate: '決定木系は訓練範囲の外側で定数平坦に外挿する性質があるため、未知入力が適用領域（Applicability Domain）内にあるかを距離指標で常に監視します。',
        advanced: 'Nested CV で最適化した最終パイプラインを独立テストセットで 1 回だけ評価し、パリティプロットと残差分布で系統バイアスがないことを確認します。',
      },
      params: [],
      evaluate: (c) => {
        const leak = String(c.leakage) === 'before-split';
        const m = String(c.model);
        const scaleFail = String(c.scaler) === 'none' && (m === 'svm-rbf' || m === 'mlp-unreg' || m === 'ridge-lasso');
        const overfit = String(c.regularization) === 'none' && (m === 'mlp-unreg' || m === 'gbdt');
        const bad = leak || scaleFail || overfit;
        const spread = bad ? 0.55 : 0.14;
        const pts = Array.from({ length: 22 }, (_, i) => {
          const yTrue = 1 + i * 0.4;
          const yPred = yTrue + detNoise(61, i) * spread * 2.5;
          return { x: Number(yTrue.toFixed(2)), y: Number(yPred.toFixed(2)), color: Math.abs(yPred - yTrue) > 0.7 ? '#e11d48' : '#059669' };
        });
        return {
          status: bad ? 'fail' : 'ok',
          statusLabel: bad ? '独立テストで性能崩壊（上流設定を修正要）' : '独立テスト ＆ 物理整合性（SHAP）検証合格！',
          feedback: bad
            ? '上流のリーク・スケーリング欠落・過学習のいずれかが原因で、未知の独立テストデータでの予測が大きく散らばりました。Step 1〜2 を見直してください。'
            : '独立テストデータで R² = 0.88・RMSE = 0.24 を達成！SHAP 解析でも物理的に重要な記述子が上位に来ており、適用領域チェック付きで運用可能です。',
          metrics: [
            { label: '独立テスト R²', value: bad ? '0.52 (不合格)' : '0.88 (合格)', tone: bad ? 'fail' : 'ok' },
            { label: '外挿アラート', value: 'AD 距離監視 ON', tone: 'ok' },
          ],
          artifactTitle: 'final_ml_audit.json',
          artifactContent: `{\n  "independent_test_r2": ${bad ? 0.52 : 0.88},\n  "leakage_free": ${!leak},\n  "shap_top_feature": "polar_surface_area (physically consistent)"\n}`,
          visual: {
            kind: 'scatter-parity',
            title: '独立テストセット：真値 vs 予測値 パリティプロット',
            xLabel: '真値 y_true',
            yLabel: '予測値 y_pred',
            points: pts,
            minVal: 0,
            maxVal: 10.5,
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(70, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'データリーク・スケーリング欠落または過学習により実運用性能が破綻しました'
        : 'リーク防止 Pipeline → 適切スケーリング＆正則化 → 独立テスト検証を完遂しました！',
      analysis: `設定：CV=${c.splitMethod} / 前処理=${c.leakage} / スケーリング=${c.scaler} / モデル=${c.model} / 正則化=${c.regularization}。科学 ML では複雑なモデルより先に「リークゼロの CV 設計」が最重要土台です。`,
      referenceNote: '根拠文献：Breiman (2001), LeCun et al. (2015), Jordan & Mitchell (2015), Vaswani et al. (2017), Butler et al. (2018)',
    };
  },
};

export const MI_WORKFLOW: TopicWorkflowDef = {
  topicId: 'mi',
  title: 'マテリアルズインフォマティクス（MI）自律探索 実装体験ワークフロー',
  subtitle: 'Materials Project キュレーション → 結晶/分子グラフ表現＆凸包 E_hull フィルタ → LOCO-CV 不確実性モデル → 能動学習（EI）＆ 実験/DFT 検証ループを体験します。',
  softwareEcosystem: 'pymatgen / Materials Project API / Matminer / CGCNN / BoTorch',
  defaultConfig: {
    curation: 'clean',
    repr: 'cgcnn',
    ehullFilter: 'on',
    cvType: 'loco',
    acq: 'ei',
  },
  bestPracticeConfig: {
    curation: 'clean',
    repr: 'cgcnn',
    ehullFilter: 'on',
    cvType: 'loco',
    acq: 'ei',
  },
  failureModeConfig: {
    curation: 'raw',
    repr: 'formula-only',
    ehullFilter: 'off',
    cvType: 'random',
    acq: 'greedy',
  },
  failureModeLabel: '失敗例：未クレンジング＋E_hull 無視＋ランダム CV＋純欲張り探索',
  steps: [
    {
      id: 'mi-1-curate',
      stepNumber: 1,
      shortTitle: '① DB収集・クレンジング',
      title: 'Step 1：材料データベース取得 ＆ 計算条件統一・重複クレンジング',
      toolBadge: 'Materials Project (Jain 2013) + pymatgen',
      summary: {
        beginner: 'Materials Project などから候補材料データを集めますが、異なる計算条件（PBE と PBE+U など）が混ざっていると AI が混乱するため、最初に綺麗に揃えます。',
        intermediate: 'Jain et al. (2013) の Materials Project では GGA/GGA+U 互換補正が重要です。重複多形・外れ値・未収束 DFT エントリを除去してから特徴量化へ進みます。',
        advanced: 'Schmidt et al. (2019) が指摘する通り、固体 MI では「アルゴリズム変更よりデータクレンジングと化学組成バランスの整備」が最大精度向上要因になります。',
      },
      params: [
        {
          key: 'curation',
          label: 'データクレンジング ＆ DFT 互換性統一',
          type: 'select',
          options: [
            { value: 'clean', label: '重複除去＋GGA/GGA+U 互換補正 ON（推奨）', hint: '高品質・系統バイアス排除' },
            { value: 'raw', label: '生データそのまま投入（条件混在）', hint: 'ラベルノイズ増大' },
          ],
        },
        {
          key: 'ehullFilter',
          label: '熱力学的安定性フィルタ（凸包距離 E_hull ≤ 0.05 eV/atom）',
          type: 'select',
          options: [
            { value: 'on', label: 'E_hull フィルタ ON（合成可能候補に絞込・推奨）', hint: '不安定で合成できない幻の材料を除外' },
            { value: 'off', label: 'E_hull 無視（目標物性値のみで探索）', hint: '合成不可能な分解相を提案しがち' },
          ],
        },
      ],
      evaluate: (c) => {
        const raw = String(c.curation) === 'raw';
        const noHull = String(c.ehullFilter) === 'off';
        const status = raw || noHull ? (raw && noHull ? 'fail' : 'warn') : 'ok';
        return {
          status,
          statusLabel: raw ? 'データ条件混在（ラベルノイズ大）' : noHull ? '合成可能性フィルタ未適用' : 'クリーン材料データ ＆ 安定候補空間 Ready',
          feedback: raw
            ? 'PBE と PBE+U の異なるエネルギー基準が混在したまま学習するため、形成エネルギー予測に ±0.25 eV/atom もの系統ノイズが乗ります！'
            : noHull
            ? 'E_hull フィルタを切ると、目標物性は高いのに熱力学的に不安定で実験室で合成できない（すぐ相分離する）候補ばかりが上位に出てしまいます。'
            : 'Materials Project 互換補正と E_hull ≤ 0.05 eV/atom フィルタにより、合成可能性の高い 4,200 件のクリーン結晶データセットを構築しました。',
          metrics: [
            { label: 'クリーン候補数', value: raw ? '5,120 (重複含)' : '4,200 件', tone: raw ? 'fail' : 'ok' },
            { label: '合成可能率 (E_hull)', value: noHull ? '24% (大半不安定)' : '92% (安定/準安定)', tone: noHull ? 'warn' : 'ok' },
          ],
          artifactTitle: 'mp_curation_log.py',
          artifactContent: `from pymatgen.entries.compatibility import MaterialsProject2020Compatibility\ncuration = "${c.curation}" | ehull_max = ${noHull ? 'None (UNFILTERED!)' : '0.05 eV/atom'}`,
          visual: {
            kind: 'bar-compare',
            title: '提案候補の実験合成成功率（E_hull フィルタ有無）',
            yLabel: '合成可能率 (%)',
            bars: [
              { label: 'E_hull フィルタ ON', value: 92, color: noHull ? '#94a3b8' : '#059669' },
              { label: 'E_hull 無視', value: 24, color: noHull ? '#e11d48' : '#94a3b8' },
            ],
          },
        };
      },
    },
    {
      id: 'mi-2-repr',
      stepNumber: 2,
      shortTitle: '② 材料表現・LOCO-CV',
      title: 'Step 2：結晶/分子グラフ表現（CGCNN / MPNN）＆ LOCO-CV 外挿検証',
      toolBadge: 'CGCNN (Xie 2018) / MPNN (Gilmer 2017) + LOCO-CV',
      summary: {
        beginner: '化学式だけでなく「原子同士のつながり（グラフ構造）」を AI に読み込ませ、まだ見たことがない新しい化学系（クラスタ）に対する本当の予測力を LOCO-CV で測ります。',
        intermediate: '組成のみでは結晶多形（ダイヤモンド vs グラファイト等）を区別できません。CGCNN（Xie & Grossman, 2018）は周期結晶グラフから構造差を直接学習します。',
        advanced: '材料探索の本質は未知化学空間への外挿です。通常のランダム CV ではなく Leave-One-Cluster-Out (LOCO-CV) で検証して初めて、新規元素系への汎化性能を正しく評価できます。',
      },
      params: [
        {
          key: 'repr',
          label: '材料表現・記述子',
          type: 'select',
          options: [
            { value: 'cgcnn', label: '結晶グラフ CGCNN / MPNN（構造認識・推奨）', hint: '多形・配位環境を厳密識別' },
            { value: 'formula-only', label: '化学組成平均のみ（構造情報なし）', hint: '多形（同じ組成で別構造）を区別不能' },
          ],
        },
        {
          key: 'cvType',
          label: '材料外挿評価プロトコル',
          type: 'select',
          options: [
            { value: 'loco', label: 'LOCO-CV（未知化学クラスタ外挿検証・推奨）', hint: '新材料発見の実力を正確に測定' },
            { value: 'random', label: 'ランダム K-Fold（内挿寄りの楽観評価）', hint: '未知元素系で実力が落ちやすい' },
          ],
        },
      ],
      evaluate: (c) => {
        const noStruct = String(c.repr) === 'formula-only';
        const randCv = String(c.cvType) === 'random';
        const raw = String(c.curation) === 'raw';
        const mae = Number(((noStruct ? 0.14 : 0.039) * (raw ? 1.9 : 1)).toFixed(3));
        const status = raw ? 'fail' : noStruct || randCv ? 'warn' : 'ok';
        return {
          status,
          statusLabel: raw ? 'ラベルノイズで予測 MAE 悪化' : noStruct ? '多形を区別不能（構造情報欠落）' : randCv ? 'ランダム CV（未知系外挿力が未検証）' : `CGCNN + LOCO-CV 高精度達成（MAE ${mae} eV/atom）`,
          feedback: noStruct
            ? '化学組成だけの表現では、同じ組成でも全く物性が違う多形（例：アナターゼ vs ルチル型 TiO₂）に同一予測値を返してしまいます。CGCNN / MPNN で構造グラフを取り込みましょう。'
            : randCv
            ? 'ランダム CV では非常に近い類似組成が学習側に入るため、新材料探索（未知系への外挿）での本当の誤差を見落とします。LOCO-CV を推奨します。'
            : `CGCNN 結晶グラフ畳み込みにより形成エネルギー MAE = ${mae} eV/atom（原著 Xie & Grossman 2018 水準 ≈ 0.039 eV/atom）を LOCO-CV で実証しました。`,
          metrics: [
            { label: '予測 MAE (eV/atom)', value: `${mae}`, tone: mae > 0.1 ? 'fail' : mae > 0.06 ? 'warn' : 'ok' },
            { label: '多形識別能', value: noStruct ? '不可 (同一出力)' : '識別可能', tone: noStruct ? 'warn' : 'ok' },
          ],
          artifactTitle: 'cgcnn_loco_eval.log',
          artifactContent: `Representation : ${c.repr}\nValidation     : ${c.cvType}\nFormation Energy MAE = ${mae} eV/atom (CGCNN benchmark: 0.039 eV/atom)`,
          visual: {
            kind: 'bar-compare',
            title: '形成エネルギー予測誤差 MAE の比較（低いほど高精度）',
            yLabel: 'MAE (eV/atom)',
            bars: [
              { label: 'あなたの設計', value: mae, color: status === 'fail' ? '#e11d48' : status === 'warn' ? '#d97706' : '#059669' },
              { label: 'CGCNN 論文基準', value: 0.039, color: '#0284c7' },
            ],
          },
        };
      },
    },
    {
      id: 'mi-3-al',
      stepNumber: 3,
      shortTitle: '③ 能動学習・自律発見',
      title: 'Step 3：能動学習（獲得関数 EI）による自律材料探索ループ',
      toolBadge: 'Lookman et al. (2019) Active Learning Loop',
      summary: {
        beginner: '「予測値が高い候補（活用）」だけでなく「まだよく分からず化けるかもしれない候補（探索）」をバランスよく選ぶ獲得関数 EI を使って、最少の実験回数で最高性能材料を発見します。',
        intermediate: 'Lookman et al. (2019) の通り、純粋な予測値最大（Greedy）は局所解に閉じ込められます。Expected Improvement (EI) により不確実性 σ を活かして大域的最適材料を高速発見します。',
        advanced: '「精度パラドックス（全空間の平均 RMSE を下げることと、最短で最適材料 1 つを発見することは別）」を理解し、停止基準（EI 収束・予算上限）で実験ループを制御します。',
      },
      params: [
        {
          key: 'acq',
          label: '能動学習の獲得関数（Acquisition Function）',
          type: 'select',
          options: [
            { value: 'ei', label: 'Expected Improvement (EI：探索×活用・推奨)', hint: '不確実性を活かして最短発見' },
            { value: 'greedy', label: '純欲張り（Greedy：予測値最大のみ）', hint: '既知領域の局所最適に停滞' },
          ],
        },
      ],
      evaluate: (c) => {
        const ei = String(c.acq) === 'ei';
        const noHull = String(c.ehullFilter) === 'off';
        const raw = String(c.curation) === 'raw';
        const curveEi = Array.from({ length: 12 }, (_, i) => ({
          x: i + 1,
          y: Number((62 + 34 * (1 - Math.exp(-i / 3.2)) - (raw ? 12 : 0)).toFixed(1)),
        }));
        const curveGreedy = Array.from({ length: 12 }, (_, i) => ({
          x: i + 1,
          y: Number((62 + 16 * (1 - Math.exp(-i / 2.2)) - (raw ? 12 : 0)).toFixed(1)),
        }));
        const bestFound = ei ? curveEi[11].y : curveGreedy[11].y;
        const status = raw || noHull ? 'warn' : ei ? 'ok' : 'warn';
        return {
          status,
          statusLabel: !ei ? '局所最適に停滞（Greedy の限界）' : noHull ? '発見候補の合成安定性要確認' : `わずか 12 実験サイクルで目標性能 ${bestFound} 達成！`,
          feedback: !ei
            ? '予測値最大だけを追う Greedy 戦略では未知領域を探索しないため、性能 78 付近の局所解で頭打ちになりました！不確実性 σ を考慮する EI（Expected Improvement）へ切り替えると一気に 95 超の最適材料を発見できます。'
            : `EI 獲得関数により、ランダム探索の約 6 倍のスピード（12 サイクル）で目標性能 ${bestFound} の新規安定材料候補を発見しました！`,
          metrics: [
            { label: '12回後の最高性能', value: `${bestFound} / 100`, tone: bestFound > 88 ? 'ok' : 'warn' },
            { label: 'ランダム比発見効率', value: ei ? '6.2× 高速' : '1.8× (停滞)', tone: ei ? 'ok' : 'warn' },
          ],
          artifactTitle: 'active_learning_campaign.log',
          artifactContent: `Acquisition : ${String(c.acq).toUpperCase()} | E_hull filter : ${c.ehullFilter}\nCycle 1 best: 62.0 -> Cycle 6 best: ${ei ? curveEi[5].y : curveGreedy[5].y} -> Cycle 12 best: ${bestFound}\nStopping criterion: max(EI) < 0.01 reached.`,
          visual: {
            kind: 'line-chart',
            title: '能動学習サイクル数 vs 発見された最高材料性能（EI vs Greedy）',
            xLabel: '実験 / DFT 検証サイクル数',
            yLabel: '発見材料の最高性能スコア',
            series: [
              { name: 'EI（探索×活用）', color: '#059669', points: curveEi, dashed: !ei },
              { name: 'Greedy（活用のみ）', color: '#d97706', points: curveGreedy, dashed: ei },
            ],
            thresholdY: { value: 90, label: '目標ブレイクスルー水準', color: '#0284c7' },
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 30 : Math.max(66, 100 - warns * 13);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'データ不整合により MI パイプラインの予測信頼性が低下しました'
        : score >= 88
        ? 'キュレーション → E_hull 安定性 → CGCNN+LOCO-CV → EI 能動学習の王道 MI フローを完遂しました！'
        : '自律探索は完了しましたが、構造表現・LOCO-CV・EI 導入で発見効率をさらに高められます',
      analysis: `設定：クレンジング=${c.curation} / E_hull=${c.ehullFilter} / 表現=${c.repr} / CV=${c.cvType} / 獲得関数=${c.acq}。MI 実務では「合成可能性（E_hull）」と「不確実性を活かした能動学習」が実発見の決め手です。`,
      referenceNote: '根拠文献：Jain et al. (2013), Gilmer et al. (2017), Xie & Grossman (2018), Schmidt et al. (2019), Lookman et al. (2019)',
    };
  },
};

export const MATH_WORKFLOW: TopicWorkflowDef = {
  topicId: 'math',
  title: 'シミュレーション基礎数学・最適化 ＆ 統計検証 実装体験ワークフロー',
  subtitle: '問題スケーリング・無次元化 → 勾配・ヤコビアン評価（解析微分 vs 有限差分）→ 最適化ソルバー選択（SD / BFGS / FIRE / Adam）→ 収束・誤差伝播診断を体験します。',
  softwareEcosystem: 'NumPy / SciPy.optimize / JAX / PyTorch Autograd',
  defaultConfig: {
    scaling: 'normalized',
    gradMethod: 'autodiff',
    optimizer: 'bfgs',
    stepSize: 'adaptive',
  },
  bestPracticeConfig: {
    scaling: 'normalized',
    gradMethod: 'autodiff',
    optimizer: 'bfgs',
    stepSize: 'adaptive',
  },
  failureModeConfig: {
    scaling: 'raw',
    gradMethod: 'coarse-fd',
    optimizer: 'sd',
    stepSize: 'fixed-large',
  },
  failureModeLabel: '失敗例：未スケーリング＋粗有限差分 (h=10⁻¹)＋最急降下＋過大ステップ幅',
  steps: [
    {
      id: 'math-1-scale',
      stepNumber: 1,
      shortTitle: '① 無次元化・条件数改善',
      title: 'Step 1：目的関数の定式化 ＆ 変数スケーリング（条件数 κ の改善）',
      toolBadge: 'Condition Number & Preconditioning',
      summary: {
        beginner: '計算する変数同士の桁が大きく違う（例：長さ 0.001 m と温度 1000 K）と、細長い谷になって最適化がジグザグに進まなくなります。最初に桁を揃える（無次元化）のがプロの第一歩です。',
        intermediate: 'ヘシアン行列の最大固有値と最小固有値の比「条件数 κ = λ_max / λ_min」が大きい悪条件問題では、1 次最適化法の収束速度が (κ-1)/(κ+1) と極端に劣化します。',
        advanced: '適切な無次元化・対角前処理により κ を数桁縮小することで、FEM 連立方程式（CG/GMRES）も分子構造最適化（BFGS）も桁違いに速く安定に収束します。',
      },
      params: [
        {
          key: 'scaling',
          label: '変数スケーリング / 無次元化',
          type: 'select',
          options: [
            { value: 'normalized', label: '無次元化・対角スケーリング ON（推奨）', hint: '条件数 κ ≈ 8（良条件）' },
            { value: 'raw', label: '生スケールそのまま（桁差 10³ 倍）', hint: '条件数 κ ≈ 10⁵（細長い悪条件の谷）' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const raw = String(c.scaling) === 'raw';
        return {
          status: raw ? 'warn' : 'ok',
          statusLabel: raw ? '悪条件問題（条件数 κ ≈ 10⁵！）' : '良条件へスケーリング済（κ ≈ 8）',
          feedback: raw
            ? '変数のスケール差が 10³ 倍あるため、等高線が極端に細長い谷（条件数 κ ≈ 10⁵）になっています。このまま最急降下法を使うと壁の間を激しくジグザグして収束しません。'
            : '特徴スケールで無次元化した結果、ヘシアンの条件数 κ が 10⁵ → 8 へ劇的に改善し、等高線がほぼ円形に近づきました！',
          metrics: [
            { label: 'ヘシアン条件数 κ', value: raw ? '1.2×10⁵ (悪条件)' : '8.4 (良条件)', tone: raw ? 'warn' : 'ok' },
            { label: '等高線アスペクト比', value: raw ? '350 : 1' : '2.9 : 1', tone: raw ? 'warn' : 'ok' },
          ],
          artifactTitle: 'problem_scaling.py',
          artifactContent: `# Non-dimensionalization check\nkappa_before = 1.2e5\nkappa_after  = ${raw ? '1.2e5  # UNSCALED!' : '8.4    # Well-conditioned'}`,
          visual: {
            kind: 'bar-compare',
            title: 'log10(条件数 κ) の比較（低いほど高速収束・安定）',
            yLabel: 'log10(κ)',
            bars: [
              { label: '現在の設定', value: raw ? 5.1 : 0.9, color: raw ? '#d97706' : '#059669' },
              { label: '理想目安 (<2)', value: 2.0, color: '#0284c7' },
            ],
          },
        };
      },
    },
    {
      id: 'math-2-grad',
      stepNumber: 2,
      shortTitle: '② 勾配・微分評価',
      title: 'Step 2：勾配・ヤコビアン評価（自動微分 AD vs 有限差分ステップ h）',
      toolBadge: 'Autograd / Central Finite Difference',
      summary: {
        beginner: '谷の下り方向（勾配）を調べる方法を選びます。現代の ML や PINN では誤差ゼロの「自動微分」を使います。手動の差分法では幅 h が大きすぎても小さすぎても誤差が出ます。',
        intermediate: '有限差分では h が大きいと打ち切り誤差 O(h²)、小さすぎると浮動小数点の桁落ち誤差 O(ε_mach / h) が増大します。自動微分（AD）は機械精度 ~10⁻¹⁶ で厳密勾配を与えます。',
        advanced: 'DFT の Hellmann-Feynman 力や PINN の自動微分残差で勾配にノイズが乗ると、BFGS の曲率対 (s_k, y_k) が壊れてラインサーチが停止する原因になります。',
      },
      params: [
        {
          key: 'gradMethod',
          label: '勾配の計算方法',
          type: 'select',
          options: [
            { value: 'autodiff', label: '自動微分 / 解析勾配（機械精度 10⁻¹⁶・推奨）', hint: '高速・丸め誤差最小' },
            { value: 'central-fd', label: '中心差分（適正 h = 10⁻⁶）', hint: 'ブラックボックス関数に有効' },
            { value: 'coarse-fd', label: '粗い前進差分（h = 10⁻¹・ミス例）', hint: '打ち切り誤差大→極小手前で停滞' },
          ],
        },
      ],
      evaluate: (c) => {
        const g = String(c.gradMethod);
        const coarse = g === 'coarse-fd';
        const errLog = g === 'autodiff' ? -15.5 : g === 'central-fd' ? -10.2 : -1.8;
        return {
          status: coarse ? 'fail' : 'ok',
          statusLabel: coarse ? '勾配打ち切り誤差 1.6%（極小点で誤方向！）' : `高精度勾配確保（相対誤差 10^${errLog.toFixed(0)}）`,
          feedback: coarse
            ? '前進差分 h = 10⁻¹ は打ち切り誤差が大きすぎて、曲率の強い谷底付近で真の降下方向を見失います！自動微分または中心差分（h ≈ 10⁻⁶）を使ってください。'
            : g === 'autodiff'
            ? '逆モード自動微分により、変数次元に関わらず O(1) の計算コストで機械精度（~10⁻¹⁶）の厳密勾配を取得しました。'
            : '中心差分（h = 10⁻⁶）により打ち切り誤差と桁落ち誤差の最適バランス点（誤差 ~10⁻¹⁰）で勾配を評価しました。',
          metrics: [
            { label: '勾配相対誤差', value: `10^${errLog.toFixed(1)}`, tone: coarse ? 'fail' : 'ok' },
            { label: '評価コスト', value: g === 'autodiff' ? 'O(1) 逆伝播' : 'O(2d) 評価', tone: 'neutral' },
          ],
          artifactTitle: 'gradient_check.log',
          artifactContent: `Method: ${g}\nGradient relative error vs exact: 10^(${errLog.toFixed(1)})\nStatus: ${coarse ? 'FAIL - line search will stall!' : 'PASS'}`,
          visual: {
            kind: 'line-chart',
            title: '有限差分幅 h に対する勾配誤差の V 字トレードオフ曲線',
            xLabel: 'log10(差分幅 h)',
            yLabel: 'log10(勾配相対誤差)',
            series: [
              {
                name: '中心差分誤差曲線',
                color: '#0284c7',
                points: [-12, -10, -8, -6, -5, -4, -3, -2, -1].map((lh) => ({
                  x: lh,
                  y: Number(Math.log10(Math.pow(10, 2 * lh) + 1e-16 / Math.pow(10, lh)).toFixed(1)),
                })),
              },
            ],
            thresholdY: { value: -15, label: '自動微分 (AD) 機械精度', color: '#059669' },
          },
        };
      },
    },
    {
      id: 'math-3-opt',
      stepNumber: 3,
      shortTitle: '③ 最適化実行・統計診断',
      title: 'Step 3：最適化アルゴリズム実行（SD / BFGS / FIRE / Adam）＆ 収束診断',
      toolBadge: 'L-BFGS / FIRE / Adam + Residual Diagnostics',
      summary: {
        beginner: '選んだ最適化アルゴリズムを実際に走らせ、勾配の大きさがゼロ（谷底）へどれだけ速く落ちていくかを確認します。',
        intermediate: '決定論的かつ滑らかな構造緩和（DFT/MD）では曲率情報を使う BFGS / L-BFGS や慣性付き FIRE が最速です。ノイズ付きミニバッチ学習では Adam が強みを発揮します。',
        advanced: 'ステップ幅が過大だとエネルギーが振動・発散します。Armijo-Wolfe 直線探索付きの L-BFGS は大域的収束性と超一次収束を兼ね備えます。',
      },
      params: [
        {
          key: 'optimizer',
          label: '最適化アルゴリズム',
          type: 'select',
          options: [
            { value: 'bfgs', label: '準ニュートン法 BFGS / L-BFGS（滑らか系最速）', hint: '曲率近似で悪条件でも超一次収束' },
            { value: 'fire', label: 'FIRE（MD/NEB 構造緩和定番）', hint: '慣性減衰で急峻な力にも頑健' },
            { value: 'adam', label: 'Adam（確率的勾配・深層学習定番）', hint: '適応学習率・ノイズに強い' },
            { value: 'sd', label: '最急降下法 SD（単純 1 次法）', hint: '悪条件の谷でジグザグ停滞' },
          ],
        },
        {
          key: 'stepSize',
          label: 'ステップ幅制御（Line Search）',
          type: 'select',
          options: [
            { value: 'adaptive', label: 'Wolfe 直線探索 / 適応制御（推奨）', hint: '単調減少・発散防止' },
            { value: 'fixed-large', label: '固定・過大ステップ幅（発散テスト）', hint: '谷を飛び越えて振動発散' },
          ],
        },
      ],
      evaluate: (c) => {
        const raw = String(c.scaling) === 'raw';
        const coarseGrad = String(c.gradMethod) === 'coarse-fd';
        const opt = String(c.optimizer);
        const div = String(c.stepSize) === 'fixed-large';
        const slow = opt === 'sd' && raw;

        const pts = Array.from({ length: 24 }, (_, i) => {
          const it = i + 1;
          if (div) return { x: it, y: Number((0.4 + it * 0.28 + Math.sin(it * 2) * 0.6).toFixed(2)) };
          if (coarseGrad) return { x: it, y: Number(Math.max(-1.6, 0.3 - it * 0.14 + detNoise(17, i) * 0.1).toFixed(2)) };
          const rate = opt === 'bfgs' ? (raw ? 0.38 : 0.65) : opt === 'fire' ? 0.36 : opt === 'adam' ? 0.28 : raw ? 0.04 : 0.22;
          return { x: it, y: Number(Math.max(-9.5, 0.5 - it * rate).toFixed(2)) };
        });

        const finalLogG = pts[pts.length - 1].y;
        const status = div || coarseGrad ? 'fail' : slow || finalLogG > -4 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: div ? '過大ステップ幅で発散！' : coarseGrad ? '勾配誤差により 10⁻¹·⁶ で停滞' : slow ? '悪条件×最急降下でジグザグ超低速' : `${opt.toUpperCase()} で高精度収束（||∇f|| = 10^${finalLogG.toFixed(1)}）`,
          feedback: div
            ? '固定の過大ステップ幅により谷底を飛び越え続け、目的関数と勾配ノルムが発散しました！Wolfe 直線探索 / 適応制御へ切り替えてください。'
            : coarseGrad
            ? 'Step 2 の粗い有限差分（h = 10⁻¹）の誤差床（error floor）に引っかかり、勾配ノルムが 10⁻² 以下へ下がりませんでした。自動微分または h = 10⁻⁶ へ修正してください。'
            : slow
            ? '未スケーリング（κ ≈ 10⁵）のまま最急降下法を使ったため、細長い谷の壁を往復して 24 反復でもほとんど進みませんでした！無次元化または BFGS の威力を比較してみてください。'
            : `${opt.toUpperCase()} + 適応ラインサーチにより、勾配ノルム ||∇f|| が 10^${finalLogG.toFixed(1)} まで高速減衰し、真の極小点と統計的信頼区間を確定しました！`,
          metrics: [
            { label: '最終 log10||∇f||', value: `${finalLogG.toFixed(1)}`, tone: status },
            { label: '収束スピード', value: div || coarseGrad ? '未収束' : opt === 'bfgs' ? '超一次収束 (最速)' : slow ? '極低速' : '良好', tone: status },
          ],
          artifactTitle: 'optimization_trace.log',
          artifactContent: `Optimizer : ${opt.toUpperCase()} | StepControl: ${c.stepSize}\nScaling   : ${c.scaling} | Grad: ${c.gradMethod}\nFinal log10(||grad||) = ${finalLogG.toFixed(2)} ${status === 'ok' ? '[CONVERGED < 1e-6]' : '[NOT CONVERGED]'}`,
          visual: {
            kind: 'line-chart',
            title: '最適化イテレーションにおける勾配ノルム log10(||∇f||) の減衰',
            xLabel: '反復回数 (Iteration)',
            yLabel: 'log10(||∇f||)',
            series: [{ name: `${opt.toUpperCase()} 収束曲線`, color: status === 'fail' ? '#e11d48' : status === 'warn' ? '#d97706' : '#059669', points: pts }],
            thresholdY: { value: -6, label: '収束目標 1e-6', color: '#0284c7' },
            yRange: div ? [-1, 8] : [-10, 1],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(68, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? '勾配誤差またはステップ幅過大により最適化が収束しませんでした'
        : '無次元化→高精度勾配→準ニュートン/適応最適化の数値計算基盤を完遂しました！',
      analysis: `設定：スケーリング=${c.scaling} / 勾配=${c.gradMethod} / 最適化=${c.optimizer} / ステップ制御=${c.stepSize}。この 3 工程（条件数改善・厳密勾配・適切な最適化器）は DFT・MD・FEM・ML のすべてに共通する普遍原理です。`,
      referenceNote: '根拠文献：Nocedal & Wright (Numerical Optimization), Bitzek et al. (2006, FIRE), Kingma & Ba (2015, Adam)',
    };
  },
};
