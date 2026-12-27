import React, { useState } from 'react';
import {
  BrainCircuit,
  FlaskConical,
  BookOpen,
  Layers,
  HelpCircle,
  ListChecks,
} from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { MLSimulator } from '../components/MLSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { ML_DEEP_THEORY } from '../data/deepTheory/mlTheory';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface MLPageProps {
  level: DifficultyLevel;
}

type MLTab = 'sim' | 'workflow' | 'theory' | 'methods' | 'quiz';

export const MLPage: React.FC<MLPageProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<MLTab>('sim');
  const mlQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'ml');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <BrainCircuit size={14} /> Machine Learning (ML) · Algorithms · Bias-Variance · Deep Learning
        </div>
        <h1>
          {t(
            '機械学習（ML：教師あり学習・教師なし学習と基礎理論）',
            'Machine Learning (ML: Supervised, Unsupervised & Core Theory)'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Systematically master <strong>supervised learning (classification &amp; regression)</strong> (linear/Ridge/Lasso,{' '}
              <strong>k-nearest neighbors</strong>, <strong>Gaussian processes (GP)</strong>, SVM, Random Forests, GBDT,{' '}
              <strong>deep neural networks</strong> &amp; Transformers), <strong>unsupervised learning</strong> (PCA, k-means, DBSCAN, t-SNE / UMAP), and{' '}
              <strong>cross-validation (k-Fold / Stratified / Group / Nested CV) &amp; hyperparameter optimization</strong> through interactive labs and core theory.
            </>
          ) : (
            <>
              <strong>教師あり学習（分類 ＆ 回帰）</strong>（線形・Ridge/Lasso、<strong>k 近傍法</strong>、<strong>ガウス過程 GP</strong>、SVM、ランダムフォレスト、GBDT、<strong>ニューラルネットワーク深掘り</strong>・Transformer）と
              <strong>教師なし学習</strong>（PCA、k-means、DBSCAN、t-SNE / UMAP）、さらに<strong>交差検証法（k-Fold / Stratified / Group / Nested CV）・ハイパラ最適化</strong>までを体験ラボと基礎理論で体系的に学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t(
            '体験ラボ（分類8モデル・回帰8モデル・過学習・教師なし）',
            'Interactive Lab (8 Classifiers / 8 Regressors / Overfitting / Unsupervised)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t(
            '実装体験（CV分割→前処理→モデル→検証）',
            'Workflow Lab (CV Split → Preprocessing → Model → Validation)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} />{' '}
          {t('基礎理論・各モデルの原理（レベル連動）', 'Core Theory & Model Principles (Level-Synced)')}
        </button>
        <button className={`sub-tab ${tab === 'methods' ? 'active' : ''}`} onClick={() => setTab('methods')}>
          <Layers size={16} /> {t('手法比較・選定ガイド', 'Method Comparison & Selection Guide')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${mlQuizzes.length})` : `理解度クイズ (${mlQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <MLSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="ml" level={level} />}

      {/* ================= 基礎理論（共通原理 + 各モデルの3段階解説） ================= */}
      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="ml" />
          {/* ---------- 入門レベル ---------- */}
          {level === 'beginner' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                  {t('機械学習の全体像と「過学習」の落とし穴', 'The Big Picture of Machine Learning & the Overfitting Trap')}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      Machine learning enables computers to <strong>automatically discover patterns from data (input–output pairs)</strong> without humans hand-coding every equation.
                    </>
                  ) : (
                    <>
                      機械学習とは、人間がすべての数式を手で書かなくても、<strong>データ（入力と結果のペア）からコンピュータが規則性を自動で学び取る技術</strong>です。
                    </>
                  )}
                </p>
                <SectionConceptDiagram id="ml-overfit-biasvar" />
                <div className="grid-3" style={{ marginTop: 14 }}>
                  <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                    <strong>{t('教師あり学習（回帰・分類）', 'Supervised Learning (Regression & Classification)')}</strong>
                    <br />
                    {t(
                      '「分子構造 → 沸点・溶解度」「条件 → 反応収率」のように正解データから予測モデルを学習します。',
                      'Learns predictive models from labeled ground-truth data, such as "molecular structure → boiling point/solubility" or "conditions → reaction yield".'
                    )}
                  </div>
                  <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                    <strong>{t('教師なし学習（クラスタリング・PCA）', 'Unsupervised Learning (Clustering & PCA)')}</strong>
                    <br />
                    {t(
                      '正解ラベルなしで、似た性質を持つ分子グループの発見や高次元データの可視化を行います。',
                      'Discovers groups of similar molecules and visualizes high-dimensional datasets without any target labels.'
                    )}
                  </div>
                  <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.84rem' }}>
                    <strong>{t('ベイズ最適化（実験計画・自律探索）', 'Bayesian Optimization (Experimental Design & Autonomous Search)')}</strong>
                    <br />
                    {t(
                      '「次にどの条件を実験・シミュレーションすれば最短で最高性能に辿り着くか」を AI が提案します。',
                      'AI proposes which experiment or simulation to run next to reach optimal performance in the fewest trials.'
                    )}
                  </div>
                </div>
                <div className="callout callout-amber" style={{ marginTop: 14 }}>
                  {isEn ? (
                    <>
                      <strong>Why is &quot;Overfitting&quot; so dangerous?</strong> It is like memorizing past exam answers word for word (zero training error) only to fail when the real exam changes the numbers (unseen test data). In Lab ②, raising the polynomial degree to 11 shows the curve oscillating wildly just to hit every training point while collapsing on new data.
                    </>
                  ) : (
                    <>
                      <strong>なぜ「過学習（Overfitting）」が危険なの？</strong>
                      テスト勉強で過去問の答えを丸暗記（訓練誤差 0）しても、数字が変わった本番試験（未知データ）が解けないのと同じです。
                      体験ラボ②で次数を 11 に上げると、訓練点だけを無理やり通ろうとして激しく波打ち、未知データの予測が破綻する様子を確認できます。
                    </>
                  )}
                </div>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                  {t('【Part A：教師あり学習】正解ラベルから予測する代表モデル', '[Part A: Supervised Learning] Core Models Predicting from Labels')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
                  <div className="callout" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '① 線形モデル（Ridge / Lasso / PLS）—「まっすぐな定規」',
                        '① Linear Models (Ridge / Lasso / PLS) — "The Straight Ruler"'
                      )}
                    </strong>
                    <br />
                    {t(
                      '入力特徴量の足し算で予測する最も素直なモデルです。「どの要素がプラスに効き、どれがマイナスに効くか」が人間の目でそのまま分かります。不要な要素を自動で削る Lasso や、スペクトル解析に強い PLS が化学で定番です。',
                      'The most direct model, predicting via a weighted sum of features so you can immediately see which factors push predictions up or down. Lasso automatically prunes irrelevant features, while PLS is a staple for spectral chemometrics.'
                    )}
                  </div>

                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '② k 近傍法（k-NN：Cover & Hart, 1967）—「一番似ているご近所 k 人の多数決」',
                        '② k-Nearest Neighbors (k-NN: Cover & Hart, 1967) — "Majority Vote of the k Closest Neighbors"'
                      )}
                    </strong>
                    <br />
                    {t(
                      '学習時に複雑な数式を作らず、未知データに距離が一番近い訓練データ k 個を探して多数決（または平均）で予測するノンパラメトリック手法です。k = 1 はノイズに敏感で境界がギザギザになり、k を増やすと滑らかになります（特徴量スケーリング必須・高次元では「次元の呪い」に注意）。',
                      'A nonparametric method that skips fitting global equations and simply polls (or averages) the k closest training points. k = 1 yields jagged, noise-sensitive boundaries while larger k smooths them (requires feature scaling; watch for the curse of dimensionality in high-D spaces).'
                    )}
                  </div>

                  <div className="callout callout-violet" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '③ サポートベクターマシン（SVM / SVR：Cortes & Vapnik, 1995）—「一番余裕のある境界線＋次元ジャンプ」',
                        '③ Support Vector Machines (SVM / SVR: Cortes & Vapnik, 1995) — "Maximum-Margin Boundary + Dimensional Lift"'
                      )}
                    </strong>
                    <br />
                    {isEn ? (
                      <>
                        Draws the safest decision boundary maximizing the safety gap (margin) from the closest boundary points (support vectors). With the <strong>kernel trick</strong>, it implicitly lifts planar data into higher dimensions to separate intricate patterns like concentric rings.
                      </>
                    ) : (
                      <>
                        2つのグループを分けるとき、最も境界に近いデータ点（サポートベクター）からの隙間（マージン）が最大になる安全な境界を引きます。さらに<strong>カーネルトリック</strong>で平面データを仮想的に高い次元へ持ち上げ、同心円のような複雑な形も鮮やかに分離します。
                      </>
                    )}
                  </div>

                  <div className="callout" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '④ ガウス過程（GPR / GPC：Rasmussen & Williams, 2006）—「予測値＋自信度（不確実性）を同時に答える」',
                        '④ Gaussian Processes (GPR / GPC: Rasmussen & Williams, 2006) — "Prediction + Confidence (Uncertainty) Together"'
                      )}
                    </strong>
                    <br />
                    {t(
                      'データ点の近くでは高い確信を持って滑らかな曲線を引き、データの無い未知領域では「ここは不確実性が大きい（分類なら確率 0.5 に戻る）」と正直に教えてくれます。少ない実験・計算回数で最適条件を探すベイズ最適化の中核エンジンです。',
                      'Draws smooth, high-confidence curves near observed data while honestly reporting large uncertainty (reverting toward 0.5 probability in classification) in unexplored regions. It is the core engine of Bayesian optimization for data-scarce discovery.'
                    )}
                  </div>

                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '⑤ 決定木 ＆ アンサンブル学習（ランダムフォレスト vs 勾配ブースティング GBDT）',
                        '⑤ Decision Trees & Ensembles (Random Forest vs. Gradient Boosted Decision Trees, GBDT)'
                      )}
                    </strong>
                    <br />
                    {t(
                      '「極性 > 0.5 なら右、以下なら左」というイエス・ノー分岐のツリーを何十〜何百本も束ねてチームにします。',
                      'Combines dozens to hundreds of yes/no branching trees (e.g., "if polarity > 0.5 go right, else go left") into a stronger team:'
                    )}
                    <ul style={{ marginTop: 6 }}>
                      <li>
                        {isEn ? (
                          <>
                            <strong>Bagging (Random Forest: Breiman, 2001)</strong>: Trains independent trees in parallel on slightly different bootstrap subsets and averages/votes them → suppresses variance and excels under noise.
                          </>
                        ) : (
                          <>
                            <strong>バギング（ランダムフォレスト：Breiman, 2001）</strong>：少しずつ違うデータで独立に並列作成した木を多数決・平均 → 暴れ（過学習）を抑えてノイズに極めて強い。
                          </>
                        )}
                      </li>
                      <li>
                        {isEn ? (
                          <>
                            <strong>Boosting (GBDT: LightGBM / XGBoost)</strong>: A sequential relay where each new tree focuses on correcting the errors (residuals) of prior trees → top-tier accuracy on tabular data.
                          </>
                        ) : (
                          <>
                            <strong>ブースティング（GBDT：LightGBM / XGBoost）</strong>：前の木が間違えた問題（残差）を次の木が重点補強する直列リレー → 表形式データでトップクラスの精度。
                          </>
                        )}
                      </li>
                    </ul>
                  </div>

                  <div className="callout callout-amber" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '⑥ ニューラルネットワーク（MLP / CNN / GNN / Transformer）—「多層の柔軟な変換回路」',
                        '⑥ Neural Networks (MLP / CNN / GNN / Transformer) — "Multi-Layer Flexible Transformation Circuits"'
                      )}
                    </strong>
                    <br />
                    {isEn ? (
                      <>
                        Stacks layers of computational units (neurons) with nonlinear activations to represent complex curves, images, molecular graphs, and sequences. <strong>Backpropagation</strong> propagates prediction errors backward from outputs to inputs to iteratively refine every weight.
                      </>
                    ) : (
                      <>
                        多数の計算ユニット（ニューロン）を何層にも重ねて非線形な折れ曲がりを組み合わせ、複雑な曲線・画像・分子グラフ・配列を自在に表現します。予測ミスを出力側から入力側へ逆算して全重みを少しずつ修正する仕組みが<strong>誤差逆伝播法</strong>です。
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('入門レベル', 'Beginner Level')}</span>{' '}
                  {t(
                    '【Part B：教師なし学習】正解ラベルなしで構造・グループ・地図を発見する',
                    '[Part B: Unsupervised Learning] Discovering Structure, Clusters & Maps Without Labels'
                  )}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
                  <div className="callout" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '① 主成分分析（PCA：Jolliffe & Cadima, 2016）—「データの広がりが最大になるカメラアングル」',
                        '① Principal Component Analysis (PCA: Jolliffe & Cadima, 2016) — "The Camera Angle of Maximum Spread"'
                      )}
                    </strong>
                    <br />
                    {t(
                      '何十次元もの分子記述子やスペクトルデータから、情報が最も多く詰まった直交軸（第 1・第 2 主成分）を見つけ出し、2 次元・3 次元へ線形圧縮して可視化します。',
                      'Finds the orthogonal axes (PC1, PC2, …) that capture the largest variance across dozens of molecular descriptors or spectral channels, linearly projecting them into 2D or 3D.'
                    )}
                  </div>
                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '② クラスタリング（k-means vs DBSCAN：Ester et al., 1996）—「似たもの同士の自動グループ分け」',
                        '② Clustering (k-means vs. DBSCAN: Ester et al., 1996) — "Automatic Grouping of Similar Samples"'
                      )}
                    </strong>
                    <br />
                    {isEn ? (
                      <>
                        <strong>k-means</strong> rapidly partitions data into k spherical clusters around centroids. By contrast, <strong>DBSCAN</strong> groups points by connected density, requiring no preset k and automatically detecting non-convex shapes (such as crescents) as well as noise/outliers.
                      </>
                    ) : (
                      <>
                        <strong>k-means</strong> は指定した k 個の中心点へ高速に球状分割します。一方 <strong>DBSCAN</strong> は点の密度のつながりでグループを作るため、クラスタ数 k を事前に決める必要がなく、三日月のような複雑な形や「どのグループにも属さない外れ値（異常データ）」を自動検出できます。
                      </>
                    )}
                  </div>
                  <div className="callout callout-violet" style={{ margin: 0 }}>
                    <strong>
                      {t(
                        '③ 非線形次元削減（t-SNE：van der Maaten & Hinton, 2008 ／ UMAP：McInnes et al., 2018）',
                        '③ Nonlinear Dimensionality Reduction (t-SNE: van der Maaten & Hinton, 2008 / UMAP: McInnes et al., 2018)'
                      )}
                    </strong>
                    <br />
                    {t(
                      'PCA では潰れて重なってしまう複雑な高次元化学空間を、近い分子同士の局所関係を保ったまま 2 次元の「化学地図」へ展開します（ただし地図上の離れた島同士の絶対距離は歪む点に注意）。',
                      'Unfolds tangled high-dimensional chemical spaces that collapse under PCA into 2D "chemical maps" while preserving local neighborhoods (note that absolute distances between distant islands can be distorted).'
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ---------- 基礎レベル ---------- */}
          {level === 'intermediate' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                  {t(
                    '① 共通原理：損失関数・L2/L1 正則化（Ridge / Lasso）・PLS・交差検証',
                    '① Unified Principles: Loss Functions, L2/L1 Regularization (Ridge / Lasso), PLS & Cross-Validation'
                  )}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      In supervised learning, we minimize an objective combining a loss measuring the discrepancy between predictions <MathInline tex="\hat{y}_i = f_\theta(\mathbf{x}_i)" /> and targets <MathInline tex="y_i" /> with a <strong>regularization term</strong> that curbs model complexity (Pedregosa et al., 2011).
                    </>
                  ) : (
                    <>
                      教師あり学習では、予測値 <MathInline tex="\hat{y}_i = f_\theta(\mathbf{x}_i)" /> と真値 <MathInline tex="y_i" /> の誤差（損失関数）に、
                      モデルの暴走を抑える<strong>正則化項</strong>を加えた目的関数を最小化します（Pedregosa et al., 2011）。
                    </>
                  )}
                </p>
                <MathBlock
                  label={t('L2 正則化（Ridge）および L1 正則化（Lasso）', 'L2 Regularization (Ridge) and L1 Regularization (Lasso)')}
                  tex="\mathcal{L}_{\mathrm{Ridge}}(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^{N}\left( y_i - \mathbf{w}^\top \boldsymbol{\phi}(\mathbf{x}_i) \right)^2 + \lambda \|\mathbf{w}\|_2^2, \qquad \mathcal{L}_{\mathrm{Lasso}}(\mathbf{w}) = \mathrm{MSE} + \lambda \|\mathbf{w}\|_1"
                  legend={[
                    {
                      symbol: '\\lambda \\|\\mathbf{w}\\|_2^2',
                      meaning: t(
                        'L2 正則化：全重みを滑らかに縮小してバリアンスを低減',
                        'L2 regularization: smoothly shrinks all weights to reduce variance'
                      ),
                    },
                    {
                      symbol: '\\lambda \\|\\mathbf{w}\\|_1',
                      meaning: t(
                        'L1 正則化：不要な特徴量の重みを厳密に 0 にしてスパース変数選択',
                        'L1 regularization: drives irrelevant weights to exact zero for sparse feature selection'
                      ),
                    },
                  ]}
                />
                <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                  {isEn ? (
                    <>
                      For chemical datasets such as IR/NMR spectra with strong collinearity and many predictors (<MathInline tex="p \gg N" />),{' '}
                      <strong>PLS (Partial Least Squares)</strong> projects <MathInline tex="\mathbf{X}" /> and <MathInline tex="\mathbf{y}" /> onto a few latent components maximizing their covariance. Model evaluation pairs <strong>k-fold cross-validation</strong> with automated hyperparameter tuning such as Optuna (Akiba et al., 2019).
                    </>
                  ) : (
                    <>
                      また IR / NMR スペクトルのように説明変数が極めて多く互いに相関が強い（多重共線性・<MathInline tex="p \gg N" />）化学データでは、
                      入力 <MathInline tex="\mathbf{X}" /> と出力 <MathInline tex="\mathbf{y}" /> の共分散を最大化する少数の潜在変数へ射影する <strong>PLS（部分的最小二乗法）</strong>が広く用いられます。
                      性能評価には <strong>k-分割交差検証（k-fold CV）</strong>と Optuna（Akiba et al., 2019）によるハイパーパラメータ探索を組み合わせます。
                    </>
                  )}
                </p>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                  {t('② サポートベクターマシン（SVM / SVR）の支配方程式', '② Governing Equations of Support Vector Machines (SVM / SVR)')}
                </h2>
                <p className="text-secondary">
                  {isEn ? (
                    <>
                      Soft-margin SVM solves a convex quadratic program balancing maximum margin width <MathInline tex="2/\|\mathbf{w}\|" /> against misclassification slack penalties <MathInline tex="\xi_i" />. Its regression counterpart, <strong>SVR</strong>, uses an <MathInline tex="\varepsilon" />-insensitive tube that ignores errors smaller than <MathInline tex="\varepsilon" />.
                    </>
                  ) : (
                    <>
                      ソフトマージン SVM は、クラス間マージン幅 <MathInline tex="2/\|\mathbf{w}\|" /> の最大化と誤分類スラック <MathInline tex="\xi_i" /> のペナルティを両立する凸二次計画問題を解きます。
                      回帰版の <strong>SVR</strong> では幅 <MathInline tex="\varepsilon" /> 以内の微小誤差を罰しない <MathInline tex="\varepsilon" />-不感応損失を使います。
                    </>
                  )}
                </p>
                <SectionConceptDiagram id="ml-svm-kernel" />
                <MathBlock
                  label={t('ソフトマージン SVM の主問題と RBF カーネル', 'Soft-Margin SVM Primal Problem and RBF Kernel')}
                  tex="\min_{\mathbf{w}, b, \boldsymbol{\xi}} \frac{1}{2}\|\mathbf{w}\|^2 + C\sum_{i=1}^{N}\xi_i \quad \text{s.t. } y_i(\mathbf{w}^\top \boldsymbol{\phi}(\mathbf{x}_i) + b) \ge 1 - \xi_i,\; \xi_i \ge 0"
                />
                <MathBlock
                  tex="K_{\mathrm{RBF}}(\mathbf{x}, \mathbf{x}') = \exp\!\left(-\gamma \|\mathbf{x} - \mathbf{x}'\|^2\right)"
                  legend={[
                    {
                      symbol: 'C',
                      meaning: t(
                        '誤分類ペナルティ（大きいほど訓練データに厳密・狭いマージン）',
                        'Misclassification penalty (larger C fits training data more tightly with a narrower margin)'
                      ),
                    },
                    {
                      symbol: '\\gamma',
                      meaning: t(
                        'RBFカーネルの局所幅（大きいほど各点の周囲に急峻な島を形成）',
                        'RBF kernel inverse width (larger γ forms sharper local islands around each point)'
                      ),
                    },
                  ]}
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                  {t(
                    '③ アンサンブル学習（ランダムフォレスト & 勾配ブースティング GBDT）',
                    '③ Ensemble Learning (Random Forest & Gradient Boosted Decision Trees, GBDT)'
                  )}
                </h2>
                <p className="text-secondary">
                  {isEn ? (
                    <>
                      <strong>Random Forests (Breiman, 2001)</strong> grow <MathInline tex="T" /> independent trees via bootstrap resampling and random feature subsampling at each split, then average their outputs. By contrast, <strong>Gradient Boosting (GBDT: Chen &amp; Guestrin, 2016)</strong> builds an additive model{' '}
                      <MathInline tex="\hat{y}_i^{(t)} = \hat{y}_i^{(t-1)} + \eta f_t(\mathbf{x}_i)" /> by fitting each new tree <MathInline tex="f_t" /> to the negative loss gradients (pseudo-residuals).
                    </>
                  ) : (
                    <>
                      <strong>ランダムフォレスト（Breiman, 2001）</strong>はブートストラップ復元抽出と分岐時の特徴量サブサンプリングで <MathInline tex="T" /> 本の木を独立に育て、予測を平均します。
                      一方、<strong>勾配ブースティング（GBDT：Chen &amp; Guestrin, 2016）</strong>は加法モデル{' '}
                      <MathInline tex="\hat{y}_i^{(t)} = \hat{y}_i^{(t-1)} + \eta f_t(\mathbf{x}_i)" /> として、各ラウンドで損失の負の勾配（擬似残差）を新しい決定木 <MathInline tex="f_t" /> で逐次学習します。
                    </>
                  )}
                </p>
                <SectionConceptDiagram id="ml-bagging-vs-boosting" />
                <MathBlock
                  label={t('XGBoost / GBDT の正則化付き2次勾配目的関数', 'Regularized Second-Order Objective in XGBoost / GBDT')}
                  tex="\mathcal{L}^{(t)} \approx \sum_{i=1}^{N}\left[ g_i f_t(\mathbf{x}_i) + \frac{1}{2} h_i f_t^2(\mathbf{x}_i) \right] + \Omega(f_t), \qquad \Omega(f) = \gamma T + \frac{1}{2}\lambda \sum_{j=1}^{T} w_j^2"
                  legend={[
                    {
                      symbol: 'g_i, h_i',
                      meaning: t(
                        '現在予測における損失関数の1次勾配と2次勾配（ヘッセ）',
                        'First- and second-order (Hessian) gradients of the loss at the current prediction'
                      ),
                    },
                    {
                      symbol: '\\Omega(f)',
                      meaning: t(
                        '葉の数 T と葉の重み w_j への正則化ペナルティ',
                        'Regularization penalty on the number of leaves T and leaf weights w_j'
                      ),
                    },
                  ]}
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                  {t(
                    '④ 【教師あり】k 近傍法（k-NN）・ガウス過程（GPR/GPC）・MLP の支配方程式',
                    '④ [Supervised] Governing Equations of k-NN, Gaussian Processes (GPR/GPC) & MLP'
                  )}
                </h2>
                <p className="text-secondary">
                  {isEn ? (
                    <>
                      For <strong>k-nearest neighbors (Cover &amp; Hart, 1967)</strong>, as <MathInline tex="N \to \infty" />, the asymptotic 1-NN error rate <MathInline tex="R_{\mathrm{NN}}" /> is rigorously bounded within twice the Bayes optimal error <MathInline tex="R^*" /> (<MathInline tex="R^* \le R_{\mathrm{NN}} \le 2R^*(1-R^*)" />).{' '}
                      <strong>Gaussian processes (Rasmussen &amp; Williams, 2006)</strong> place a multivariate Gaussian prior over functions, <MathInline tex="f(\mathbf{x}) \sim \mathcal{GP}(0, k(\mathbf{x},\mathbf{x}'))" />, yielding closed-form posterior mean and variance from the kernel matrix <MathInline tex="\mathbf{K}" />.
                    </>
                  ) : (
                    <>
                      <strong>k 近傍法（Cover &amp; Hart, 1967）</strong>は標本数 <MathInline tex="N \to \infty" /> で 1-NN の漸近誤分類率 <MathInline tex="R_{\mathrm{NN}}" /> が理論最適 Bayes 誤差 <MathInline tex="R^*" /> の 2 倍以内（<MathInline tex="R^* \le R_{\mathrm{NN}} \le 2R^*(1-R^*)" />）に収まることが証明されています。
                      <strong>ガウス過程（Rasmussen &amp; Williams, 2006）</strong>は関数全体が多変量ガウス分布 <MathInline tex="f(\mathbf{x}) \sim \mathcal{GP}(0, k(\mathbf{x},\mathbf{x}'))" /> に従うと仮定し、カーネル行列 <MathInline tex="\mathbf{K}" /> から事後平均と事後分散を解析出力します。
                    </>
                  )}
                </p>
                <MathBlock
                  label={t(
                    'ガウス過程回帰（GPR）の事後平均 μ(x*) と予測分散 σ²(x*)（Rasmussen & Williams, 2006）',
                    'Posterior Mean μ(x*) and Predictive Variance σ²(x*) of GPR (Rasmussen & Williams, 2006)'
                  )}
                  tex="\mu(\mathbf{x}_*) = \mathbf{k}_*^\top (\mathbf{K} + \sigma_n^2 \mathbf{I})^{-1}\mathbf{y}, \qquad \sigma^2(\mathbf{x}_*) = k(\mathbf{x}_*, \mathbf{x}_*) - \mathbf{k}_*^\top (\mathbf{K} + \sigma_n^2 \mathbf{I})^{-1}\mathbf{k}_*"
                  legend={[
                    {
                      symbol: '\\mathbf{k}_*, \\sigma_n^2',
                      meaning: t(
                        '予測点と訓練点のカーネルベクトルおよび観測ノイズ分散。周辺対数尤度最大化でハイパーパラメータを自動推定',
                        'Kernel vector between test and training points and observation noise variance; hyperparameters are tuned by maximizing marginal log-likelihood'
                      ),
                    },
                  ]}
                />
                <MathBlock
                  label={t('MLP の順伝播・誤差逆伝播法（連鎖律）', 'MLP Forward Pass & Backpropagation (Chain Rule)')}
                  tex="\mathbf{h}^{(l)} = \sigma\!\left(\mathbf{W}^{(l)} \mathbf{h}^{(l-1)} + \mathbf{b}^{(l)}\right), \qquad \frac{\partial \mathcal{L}}{\partial \mathbf{W}^{(l)}} = \frac{\partial \mathcal{L}}{\partial \mathbf{z}^{(l)}} \left(\mathbf{h}^{(l-1)}\right)^\top"
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                  {t(
                    '⑤ 【教師なし学習】PCA・k-means・DBSCAN・t-SNE / UMAP の数理',
                    '⑤ [Unsupervised] Mathematics of PCA, k-means, DBSCAN & t-SNE / UMAP'
                  )}
                </h2>
                <MathBlock
                  label={t(
                    '主成分分析（PCA：共分散固有値問題）と k-means 目的関数（SSE 最小化）',
                    'PCA Covariance Eigenproblem and k-means Objective (SSE Minimization)'
                  )}
                  tex="\mathbf{\Sigma}\mathbf{v}_k = \lambda_k \mathbf{v}_k \;\left(\mathbf{\Sigma} = \frac{1}{N}\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}\right), \qquad \min_{\{C_k, \boldsymbol{\mu}_k\}} \sum_{k=1}^{K}\sum_{\mathbf{x}_i \in C_k} \|\mathbf{x}_i - \boldsymbol{\mu}_k\|_2^2"
                  legend={[
                    {
                      symbol: '\\lambda_k / \\sum \\lambda_j',
                      meaning: t(
                        '第 k 主成分の寄与率（全分散のうち何 % を説明するか：Jolliffe & Cadima, 2016）',
                        'Explained variance ratio of the k-th principal component (Jolliffe & Cadima, 2016)'
                      ),
                    },
                    {
                      symbol: 'C_k, \\boldsymbol{\\mu}_k',
                      meaning: t(
                        'k-means のクラスタ集合と重心。非球形クラスタには密度ベース DBSCAN（ε-近傍と minPts：Ester et al., 1996）を使う',
                        'k-means cluster sets and centroids; for non-spherical clusters use density-based DBSCAN (ε-neighborhood and minPts: Ester et al., 1996)'
                      ),
                    },
                  ]}
                />
                <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                  {isEn ? (
                    <>
                      For nonlinear dimensionality reduction, <strong>t-SNE (van der Maaten &amp; Hinton, 2008)</strong> defines pairwise similarities via a Gaussian in high dimensions and a heavy-tailed Student-t distribution in low dimensions, minimizing their KL divergence, whereas <strong>UMAP (McInnes et al., 2018)</strong> minimizes fuzzy simplicial-set cross-entropy for faster embeddings that better preserve global topology.
                    </>
                  ) : (
                    <>
                      また非線形次元削減の <strong>t-SNE（van der Maaten &amp; Hinton, 2008）</strong>は高次元ではガウス分布、低次元では裾の重い Student-t 分布で点間類似度を定義して KL ダイバージェンスを最小化し、<strong>UMAP（McInnes et al., 2018）</strong>はファジー単体集合の交差エントロピー最小化により高速かつ大域構造を保った可視化を実現します。
                    </>
                  )}
                </p>
              </div>
            </>
          )}

          {/* ---------- 厳密レベル ---------- */}
          {level === 'advanced' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                  {t(
                    '① バイアス–バリアンス分解とベイズ最適化の獲得関数',
                    '① Bias–Variance Decomposition & Bayesian Optimization Acquisition Functions'
                  )}
                </h2>
                <p>
                  {isEn ? (
                    <>
                      Expected prediction error at an unseen point decomposes exactly into three terms: squared <strong>bias</strong> from under-expressive models, <strong>variance</strong> from sensitivity to finite-sample fluctuations, and irreducible observation noise <MathInline tex="\sigma_\varepsilon^2" />.
                    </>
                  ) : (
                    <>
                      未知点における期待予測誤差は、モデルの表現力不足による<strong>バイアス²</strong>、データ揺らぎへの過敏さによる<strong>バリアンス</strong>、
                      および除去不能な観測ノイズ <MathInline tex="\sigma_\varepsilon^2" /> の3項に厳密分解されます。
                    </>
                  )}
                </p>
                <MathBlock
                  label={t('バイアス–バリアンス分解', 'Bias–Variance Decomposition')}
                  tex={
                    isEn
                      ? "\\mathbb{E}\\left[(y - \\hat{f}(\\mathbf{x}))^2\\right] = \\underbrace{\\left(\\mathbb{E}[\\hat{f}(\\mathbf{x})] - f(\\mathbf{x})\\right)^2}_{\\mathrm{Bias}^2\\text{ (grows with underfitting)}} + \\underbrace{\\mathbb{E}\\left[(\\hat{f}(\\mathbf{x}) - \\mathbb{E}[\\hat{f}(\\mathbf{x})])^2\\right]}_{\\mathrm{Variance}\\text{ (grows with overfitting)}} + \\sigma_\\varepsilon^2"
                      : "\\mathbb{E}\\left[(y - \\hat{f}(\\mathbf{x}))^2\\right] = \\underbrace{\\left(\\mathbb{E}[\\hat{f}(\\mathbf{x})] - f(\\mathbf{x})\\right)^2}_{\\mathrm{Bias}^2\\text{（未学習で増大）}} + \\underbrace{\\mathbb{E}\\left[(\\hat{f}(\\mathbf{x}) - \\mathbb{E}[\\hat{f}(\\mathbf{x})])^2\\right]}_{\\mathrm{Variance}\\text{（過学習で増大）}} + \\sigma_\\varepsilon^2"
                  }
                />
                <p>
                  {isEn ? (
                    <>
                      For optimizing expensive experiments, DFT, or FEM simulations, Bayesian optimization maximizes an <strong>acquisition function</strong> built from the GPR posterior mean <MathInline tex="\mu(\mathbf{x})" /> and standard deviation <MathInline tex="\sigma(\mathbf{x})" /> (Frazier, 2018).
                    </>
                  ) : (
                    <>
                      高コストな実験・DFT・FEM の最適化では、GPR の事後平均 <MathInline tex="\mu(\mathbf{x})" /> と事後標準偏差{' '}
                      <MathInline tex="\sigma(\mathbf{x})" /> から<strong>獲得関数</strong>を最大化するベイズ最適化を用います（Frazier, 2018）。
                    </>
                  )}
                </p>
                <MathBlock
                  label={t('獲得関数（UCB および Expected Improvement）', 'Acquisition Functions (UCB & Expected Improvement)')}
                  tex="\alpha_{\mathrm{UCB}}(\mathbf{x}) = \mu(\mathbf{x}) + \kappa\,\sigma(\mathbf{x}), \qquad \alpha_{\mathrm{EI}}(\mathbf{x}) = \mathbb{E}\left[\max\left(0,\; f(\mathbf{x}) - f(\mathbf{x}^+)\right)\right]"
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                  {t(
                    '② SVM の双対問題・KKT 条件・再生核ヒルベルト空間（RKHS）',
                    '② SVM Dual Formulation, KKT Conditions & Reproducing Kernel Hilbert Spaces (RKHS)'
                  )}
                </h2>
                <p className="text-secondary">
                  {isEn ? (
                    <>
                      Transforming the primal SVM into its Lagrangian dual expresses data solely through kernel inner products <MathInline tex="K(\mathbf{x}_i, \mathbf{x}_j) = \langle \boldsymbol{\phi}(\mathbf{x}_i), \boldsymbol{\phi}(\mathbf{x}_j) \rangle_{\mathcal{H}}" /> (Mercer&apos;s theorem). By KKT complementary slackness, multipliers for points strictly outside the margin vanish (<MathInline tex="\alpha_i = 0" />), yielding a sparse solution supported only by the support vectors.
                    </>
                  ) : (
                    <>
                      SVM の主問題をラグランジュ双対問題に変換すると、データ点はカーネル内積 <MathInline tex="K(\mathbf{x}_i, \mathbf{x}_j) = \langle \boldsymbol{\phi}(\mathbf{x}_i), \boldsymbol{\phi}(\mathbf{x}_j) \rangle_{\mathcal{H}}" /> のみで現れます（Mercer の定理）。
                      相補性条件（KKT 条件）により、マージン外側の点の乗数は厳密に <MathInline tex="\alpha_i = 0" /> となり、決定関数は少数のサポートベクターのみで表現される疎な解となります。
                    </>
                  )}
                </p>
                <MathBlock
                  label={t('SVM 双対問題と決定関数', 'SVM Dual Problem and Decision Function')}
                  tex="\max_{\boldsymbol{\alpha}} \sum_{i=1}^{N}\alpha_i - \frac{1}{2}\sum_{i,j}\alpha_i\alpha_j y_i y_j K(\mathbf{x}_i, \mathbf{x}_j) \quad (0 \le \alpha_i \le C, \sum \alpha_i y_i = 0), \qquad f(\mathbf{x}) = \sum_{i \in \mathrm{SV}} \alpha_i y_i K(\mathbf{x}_i, \mathbf{x}) + b"
                />
                <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                  {isEn ? (
                    <>
                      * For sparse binary molecular fingerprints, the <strong>Tanimoto kernel</strong>{' '}
                      <MathInline tex="K_T(\mathbf{a},\mathbf{b}) = (\mathbf{a}\cdot\mathbf{b}) / (\|\mathbf{a}\|^2 + \|\mathbf{b}\|^2 - \mathbf{a}\cdot\mathbf{b})" /> aligns better with chemical similarity and often outperforms the RBF kernel.
                    </>
                  ) : (
                    <>
                      ※分子フィンガープリント等の疎なバイナリベクトルでは、RBF カーネルよりも <strong>Tanimoto カーネル</strong>{' '}
                      <MathInline tex="K_T(\mathbf{a},\mathbf{b}) = (\mathbf{a}\cdot\mathbf{b}) / (\|\mathbf{a}\|^2 + \|\mathbf{b}\|^2 - \mathbf{a}\cdot\mathbf{b})" /> が化学的類似度と整合し高精度です。
                    </>
                  )}
                </p>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                  {t(
                    '③ アンサンブルの分散削減理論・TreeSHAP・外挿不能性',
                    '③ Ensemble Variance Reduction Theory, TreeSHAP & Extrapolation Limits'
                  )}
                </h2>
                <p className="text-secondary">
                  {isEn ? (
                    <>
                      When individual trees have variance <MathInline tex="\sigma^2" /> and pairwise correlation <MathInline tex="\rho" />, the variance of a <MathInline tex="T" />-tree bagged ensemble (Random Forest) obeys the formula below. Random feature selection lowers <MathInline tex="\rho" />, reducing the asymptotic variance floor (Breiman, 2001).
                    </>
                  ) : (
                    <>
                      各木の分散が <MathInline tex="\sigma^2" />、木同士の相関係数が <MathInline tex="\rho" /> のとき、
                      <MathInline tex="T" /> 本の平均アンサンブル（ランダムフォレスト）の分散は次式に従います。特徴量ランダム選択は <MathInline tex="\rho" /> を下げることで第1項の分散下限を押し下げます（Breiman, 2001）。
                    </>
                  )}
                </p>
                <MathBlock
                  label={t(
                    'バギングアンサンブルの分散と SHAP 加法分解（Lundberg & Lee, 2017）',
                    'Bagged Ensemble Variance & SHAP Additive Decomposition (Lundberg & Lee, 2017)'
                  )}
                  tex="\mathrm{Var}\!\left(\frac{1}{T}\sum_{t=1}^{T} f_t\right) = \rho\sigma^2 + \frac{1 - \rho}{T}\sigma^2, \qquad f(\mathbf{x}) = \phi_0 + \sum_{j=1}^{M} \phi_j(\mathbf{x})"
                />
                <div className="callout callout-amber">
                  {isEn ? (
                    <>
                      <strong>Structural limit of tree ensembles (no extrapolation):</strong> Because tree leaves output constant averages over the training range, tree models cannot extrapolate monotonically to unseen high temperatures, pressures, or molecular weights. When physical extrapolation is needed, pair with linear/physics-based features, GPR, or PINNs.
                    </>
                  ) : (
                    <>
                      <strong>決定木系アンサンブルの構造的限界（外挿不可）：</strong>
                      決定木の葉は訓練データ範囲内の定数平均しか出力しないため、未知の高温・高圧・高分子量領域へ単調外挿できません。物理的な外挿が必要な場合は線形/物理ベース特徴量・GPR・PINNs と組み合わせる必要があります。
                    </>
                  )}
                </div>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                  {t(
                    '④ 深層学習の帰納バイアス（CNN / GNN / Transformer）と化学検証ルール',
                    '④ Deep Learning Inductive Biases (CNN / GNN / Transformer) & Chemical Validation Rules'
                  )}
                </h2>
                <p className="text-secondary">
                  {isEn ? (
                    <>
                      Although multilayer neural networks are universal approximators, strong finite-data generalization arises from encoding data symmetries directly into the architecture as <strong>inductive biases</strong> (Fan et al., 2019; Gilmer et al., 2017):
                    </>
                  ) : (
                    <>
                      多層ニューラルネットは普遍近似定理により任意の連続関数を近似できますが、有限データでの高い汎化性能はデータの対称性を構造に組み込む<strong>帰納バイアス</strong>によって得られます（Fan et al., 2019; Gilmer et al., 2017）：
                    </>
                  )}
                </p>
                <ul>
                  <li>
                    {isEn ? (
                      <>
                        <strong>CNN</strong>: Translation equivariance via local convolutions (microscopy images, 2D/3D CFD fields).
                      </>
                    ) : (
                      <>
                        <strong>CNN</strong>：局所畳み込みによる並進等変性（顕微鏡画像・2D/3D CFD 場）。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>GNN / MPNN &amp; Equivariant GNN</strong>: Permutation invariance over atom indexing and 3D <MathInline tex="E(3)" /> equivariance (molecular properties, MACE / NequIP MLIPs).
                      </>
                    ) : (
                      <>
                        <strong>GNN / MPNN・等変 GNN</strong>：原子番号の並べ替えに対する置換不変性と 3D 回転群 <MathInline tex="E(3)" /> 等変性（分子物性・MACE/NequIP MLIP）。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>Transformer (Self-Attention)</strong>: Captures long-range dependencies in molecular strings (SMILES) and reaction schemes via <MathInline tex="\mathrm{Attention}(Q,K,V) = \mathrm{softmax}(QK^\top / \sqrt{d_k})V" />.
                      </>
                    ) : (
                      <>
                        <strong>Transformer（Self-Attention）</strong>：<MathInline tex="\mathrm{Attention}(Q,K,V) = \mathrm{softmax}(QK^\top / \sqrt{d_k})V" /> により分子配列（SMILES）や反応式の長距離依存を捕捉。
                      </>
                    )}
                  </li>
                </ul>
                <div className="callout callout-violet" style={{ marginTop: 12 }}>
                  {isEn ? (
                    <>
                      <strong>Strict validation rules for chemistry &amp; materials ML:</strong> Random splits that mix structural isomers or polymer homologs across train and test sets cause <strong>data leakage</strong> and inflate apparent <MathInline tex="R^2" />. In practice, <strong>Scaffold Splits</strong>, composition-group splits, and explicit Applicability Domain quantification are indispensable.
                    </>
                  ) : (
                    <>
                      <strong>化学・材料 ML 特有の厳密検証ルール：</strong>
                      類似骨格の分子異性体や同系列ポリマーが Train と Test に混在するランダム分割では、見かけの <MathInline tex="R^2" /> が過大評価される<strong>データリーク</strong>が起こります。
                      実務では骨格ごとに分割する<strong>スキャフォールド分割（Scaffold Split）</strong>や組成グループ分割、および適用領域（Applicability Domain）の定量が不可欠です。
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          <DeepTheorySection level={level} chapters={ML_DEEP_THEORY[level]} />
        </div>
      )}

      {/* ================= 手法比較・選定ガイド ================= */}
      {tab === 'methods' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>
              <span className="badge badge-beginner" style={{ marginRight: 8 }}>
                {t('教師あり学習', 'Supervised')}
              </span>
              {t(
                '教師あり学習アルゴリズム比較マトリクス（正解ラベルあり：回帰・分類）',
                'Supervised Learning Algorithm Matrix (Labeled Regression & Classification)'
              )}
            </h2>
            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
              {t(
                '「万能な最強モデル」は存在せず（ノーフリーランチ定理）、データ件数・特徴量の形式（表形式 vs 分子グラフ vs 空間場）・外挿や解釈性の要否に応じて使い分けます。',
                'There is no single universally best model (No Free Lunch theorem). Choose based on dataset size, data modality (tabular vs. molecular graphs vs. spatial fields), and requirements for extrapolation or interpretability.'
              )}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('手法ファミリー', 'Method Family')}</th>
                    <th>{t('代表モデル・原典', 'Representative Models & Origins')}</th>
                    <th>{t('得意なデータ規模・形式', 'Ideal Data Scale & Modality')}</th>
                    <th>{t('主な強み', 'Key Strengths')}</th>
                    <th>{t('弱点・注意点', 'Limitations & Caveats')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('線形・正則化モデル', 'Linear & Regularized')}</strong></td>
                    <td>{t('Ridge / Lasso / PLS（Pedregosa 2011）', 'Ridge / Lasso / PLS (Pedregosa 2011)')}</td>
                    <td>{t('少量〜中規模・表形式・スペクトル', 'Small–medium, tabular, spectra')}</td>
                    <td>
                      {t(
                        '極めて高速、係数から物理解釈しやすい、多重共線性に強い（PLS）',
                        'Ultra-fast, directly interpretable weights, robust to collinearity (PLS)'
                      )}
                    </td>
                    <td>
                      {t(
                        'そのままでは強い非線形関係を表現できない',
                        'Cannot capture strong nonlinearities without feature engineering'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('近傍ベース法', 'Instance-Based')}</strong></td>
                    <td><strong>{t('k 近傍法 (k-NN)', 'k-Nearest Neighbors (k-NN)')}</strong> {t('（Cover & Hart 1967）', '(Cover & Hart 1967)')}</td>
                    <td>{t('低〜中次元・局所類似性が高い系', 'Low–medium D, strong local similarity')}</td>
                    <td>
                      {t(
                        '学習不要で実装が直感的、任意形状の局所境界を非パラメトリックに表現',
                        'Zero training time, intuitive, flexible nonparametric local boundaries'
                      )}
                    </td>
                    <td>
                      {t(
                        '高次元で「次元の呪い」により距離が崩壊、スケーリング必須・推論が遅い',
                        'Distances degrade in high dimensions (curse of dimensionality); requires scaling; slow inference'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('サポートベクターマシン', 'Support Vector Machines')}</strong></td>
                    <td><strong>SVM / SVR</strong> {t('（Cortes & Vapnik 1995）', '(Cortes & Vapnik 1995)')}</td>
                    <td>{t('少量〜中規模（数十〜数千点）', 'Small–medium (tens to a few thousand points)')}</td>
                    <td>
                      {t(
                        'マージン最大化で高次元・少量データでも過学習しにくく汎化が安定',
                        'Max-margin regularization resists overfitting and generalizes steadily in high-D small data'
                      )}
                    </td>
                    <td>
                      {t(
                        '数万点以上の大規模データで計算量増、特徴量スケーリング必須',
                        'Training cost grows steeply beyond tens of thousands of points; scaling required'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('確率的カーネルモデル', 'Probabilistic Kernel Models')}</strong></td>
                    <td><strong>{t('ガウス過程 (GPR / GPC)', 'Gaussian Processes (GPR / GPC)')}</strong> {t('（Rasmussen & Williams 2006）', '(Rasmussen & Williams 2006)')}</td>
                    <td>{t('極少量〜中規模（10〜数千点）', 'Very small–medium (10 to a few thousand points)')}</td>
                    <td>
                      {t(
                        '予測平均と同時に「予測不確実性 σ」を出せ、ベイズ最適化・DACE に直結',
                        'Outputs predictive mean and calibrated uncertainty σ simultaneously—ideal for BO / DACE'
                      )}
                    </td>
                    <td>
                      {t(
                        '計算量が O(N³) のため大規模データではスパース近似が必要',
                        'O(N³) scaling requires sparse approximations for large datasets'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('アンサンブル（バギング）', 'Ensemble (Bagging)')}</strong></td>
                    <td><strong>{t('ランダムフォレスト (RF)', 'Random Forest (RF)')}</strong> {t('（Breiman 2001）', '(Breiman 2001)')}</td>
                    <td>{t('中規模・表形式（記述子）', 'Medium-scale tabular descriptors')}</td>
                    <td>
                      {t(
                        'スケーリング不要・5% ノイズに極強・OOB 推定付きで過学習しない',
                        'Scale-invariant, highly robust to noise, built-in OOB error estimates, resists overfitting'
                      )}
                    </td>
                    <td>
                      {t(
                        '訓練データ範囲外への「外挿」ができない',
                        'Cannot extrapolate outside the training domain'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('アンサンブル（ブースティング）', 'Ensemble (Boosting)')}</strong></td>
                    <td><strong>GBDT</strong> {t('（XGBoost: Chen & Guestrin 2016 / LightGBM）', '(XGBoost: Chen & Guestrin 2016 / LightGBM)')}</td>
                    <td>{t('中〜大規模・表形式（MI の王道）', 'Medium–large tabular (staple of MI)')}</td>
                    <td>
                      {t(
                        '残差を逐次修正するため表データで最強クラスの精度、TreeSHAP で解釈可',
                        'Top-tier tabular accuracy via sequential residual correction; exact TreeSHAP interpretability'
                      )}
                    </td>
                    <td>
                      {t(
                        'ハイパーパラメータが多く、少量・高ノイズデータでは過学習に注意',
                        'Many hyperparameters; prone to overfitting on tiny or noisy datasets'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('深層学習', 'Deep Learning')}</strong></td>
                    <td><strong>MLP / CNN / GNN / Transformer</strong> {t('（LeCun 2015; Vaswani 2017）', '(LeCun 2015; Vaswani 2017)')}</td>
                    <td>{t('大規模データ・非構造化（分子グラフ・画像・場）', 'Large-scale & structured/unstructured (graphs, images, fields)')}</td>
                    <td>
                      {t(
                        '特徴量表現そのものを自動学習でき、3D 分子や FEM 場など複雑な構造に対応',
                        'Learns representations end-to-end directly from 3D molecules, images, or FEM fields'
                      )}
                    </td>
                    <td>
                      {t(
                        '少量データでは木モデルや GPR に負けやすい、学習コスト高',
                        'Often outperformed by trees/GPR in small-data regimes; higher training cost'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>
              <span className="badge badge-advanced" style={{ marginRight: 8 }}>
                {t('教師なし学習', 'Unsupervised')}
              </span>
              {t(
                '教師なし学習アルゴリズム比較マトリクス（正解ラベルなし：次元削減・クラスタリング）',
                'Unsupervised Learning Algorithm Matrix (Dimensionality Reduction & Clustering)'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('タスク種別', 'Task Type')}</th>
                    <th>{t('代表モデル・原典', 'Representative Model & Origin')}</th>
                    <th>{t('数理的仕組み', 'Mathematical Mechanism')}</th>
                    <th>{t('主な強み（科学・化学応用）', 'Key Strengths (Science & Chemistry)')}</th>
                    <th>{t('弱点・注意点', 'Limitations & Caveats')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('線形次元削減', 'Linear Reduction')}</strong></td>
                    <td><strong>{t('PCA（主成分分析）', 'PCA (Principal Component Analysis)')}</strong> {t('（Jolliffe & Cadima 2016）', '(Jolliffe & Cadima 2016)')}</td>
                    <td>
                      {t(
                        '共分散行列の固有値分解・SVD による最大分散直交射影',
                        'Maximum-variance orthogonal projection via covariance eigendecomposition / SVD'
                      )}
                    </td>
                    <td>
                      {t(
                        '寄与率と主成分負荷量が厳密に解釈でき、スペクトル・MD 主構造解析の標準',
                        'Exact variance ratios and interpretable loadings; standard for spectra and MD essential dynamics'
                      )}
                    </td>
                    <td>
                      {t(
                        '非線形な曲がった多様体（円環・三日月等）は展開できない',
                        'Cannot unfold curved nonlinear manifolds (rings, crescents, etc.)'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('非線形次元削減', 'Nonlinear Reduction')}</strong></td>
                    <td><strong>t-SNE</strong> {t('（van der Maaten & Hinton 2008）', '(van der Maaten & Hinton 2008)')}</td>
                    <td>
                      {t(
                        '高次元ガウス vs 低次元 t 分布の KL ダイバージェンス最小化',
                        'Minimizes KL divergence between high-D Gaussian and low-D Student-t similarities'
                      )}
                    </td>
                    <td>
                      {t(
                        '数万分子の局所クラスタ構造を極めて鮮明に 2D 可視化',
                        'Produces crisp 2D visualizations of local clusters across tens of thousands of molecules'
                      )}
                    </td>
                    <td>
                      {t(
                        '大域距離が保存されず、新規点の射影や計算速度（O(N²)）に制約',
                        'Distorts global distances; no native out-of-sample transform; O(N²) complexity'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('非線形次元削減', 'Nonlinear Reduction')}</strong></td>
                    <td><strong>UMAP</strong> {t('（McInnes et al., 2018）', '(McInnes et al., 2018)')}</td>
                    <td>
                      {t(
                        'リーマン多様体上のファジー単体グラフ交差エントロピー最小化',
                        'Minimizes cross-entropy of fuzzy simplicial graphs on a Riemannian manifold'
                      )}
                    </td>
                    <td>
                      {t(
                        't-SNE より桁違いに高速で、局所＋大域構造のバランスと新規点変換に対応',
                        'Orders of magnitude faster than t-SNE; balances local & global structure and transforms new points'
                      )}
                    </td>
                    <td>
                      {t(
                        '近傍数 n_neighbors・min_dist により見た目が大きく変化',
                        'Visual layout varies markedly with n_neighbors and min_dist'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('分割クラスタリング', 'Partitional Clustering')}</strong></td>
                    <td><strong>k-means</strong> {t('（Lloyd 1982）', '(Lloyd 1982)')}</td>
                    <td>
                      {t(
                        '各点と最近傍重心との二乗距離和（SSE）を交互最適化',
                        'Alternating minimization of sum of squared distances (SSE) to nearest centroids'
                      )}
                    </td>
                    <td>
                      {t(
                        '超高速 O(NKd) で大規模分子群の多様性代表選択に最適',
                        'Ultra-fast O(NKd); ideal for diversity-based representative selection in large libraries'
                      )}
                    </td>
                    <td>
                      {t(
                        'クラスタ数 k の事前指定が必須。非球形クラスタ・外れ値に弱い',
                        'Requires preset k; struggles with non-spherical clusters and outliers'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('密度クラスタリング', 'Density Clustering')}</strong></td>
                    <td><strong>DBSCAN</strong> {t('（Ester et al., 1996）', '(Ester et al., 1996)')}</td>
                    <td>
                      {t(
                        '半径 ε 内に minPts 以上ある高密度コア点の連結成分を抽出',
                        'Extracts connected components of core points having ≥ minPts neighbors within radius ε'
                      )}
                    </td>
                    <td>
                      {t(
                        'クラスタ数 k 不要・非凸形状に強く、異常値（ノイズ点）を自動分離',
                        'No preset k; handles arbitrary non-convex shapes and isolates noise/outliers automatically'
                      )}
                    </td>
                    <td>
                      {t(
                        '密度が大きく異なるクラスタが混在すると単一 ε の調整が難しい',
                        'A single ε is hard to tune when clusters vary widely in density'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>
              {t('実務でのモデル選定フロー（迷ったときの指針）', 'Practical Model Selection Flow (When Unsure)')}
            </h2>
            <div className="grid-3" style={{ marginTop: 10 }}>
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>
                  {t('Case 1：実験データが 10〜100 点と少ない', 'Case 1: Small Experimental Dataset (10–100 Points)')}
                </strong>
                <br />
                {isEn ? (
                  <>
                    Start with a <strong>Ridge / PLS</strong> baseline, then evaluate <strong>GPR (uncertainty + Bayesian optimization)</strong> and{' '}
                    <strong>RBF-SVM / SVR</strong> as the safest path.
                  </>
                ) : (
                  <>
                    まずは <strong>Ridge / PLS</strong> でベースラインを作り、次に <strong>GPR（不確実性評価＋ベイズ最適化）</strong> や <strong>RBF-SVM / SVR</strong> を試すのが最も安全です。
                  </>
                )}
              </div>
              <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>
                  {t('Case 2：表形式記述子が数百〜数万点ある', 'Case 2: Tabular Descriptors (Hundreds to Tens of Thousands)')}
                </strong>
                <br />
                {isEn ? (
                  <>
                    <strong>LightGBM / XGBoost (GBDT)</strong> and <strong>Random Forests</strong> are the first choices; pair with{' '}
                    <strong>TreeSHAP</strong> to interpret feature attributions.
                  </>
                ) : (
                  <>
                    <strong>LightGBM / XGBoost（GBDT）</strong> と <strong>ランダムフォレスト</strong> が第一選択。予測根拠の説明には <strong>TreeSHAP</strong> を併用します。
                  </>
                )}
              </div>
              <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>
                  {t('Case 3：3D分子構造・FEM空間場・反応式', 'Case 3: 3D Molecular Structures, FEM Fields & Reactions')}
                </strong>
                <br />
                {isEn ? (
                  <>
                    Choose structure-aware architectures such as <strong>Equivariant GNNs (MACE, etc.)</strong>,{' '}
                    <strong>CNN / FNO / PINNs</strong>, or <strong>Transformers</strong>.
                  </>
                ) : (
                  <>
                    構造そのものを扱える <strong>等変GNN（MACE等）</strong>、<strong>CNN / FNO / PINNs</strong>、または <strong>Transformer</strong> を選択します。
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection
          title={t('機械学習（ML）理解度クイズ', 'Machine Learning (ML) Quiz')}
          questions={mlQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="ml" />

      <ReferenceList topic="ml" />
    </GlossaryScope>
  );
};
