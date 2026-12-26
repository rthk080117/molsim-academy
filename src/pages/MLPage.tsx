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

interface MLPageProps {
  level: DifficultyLevel;
}

type MLTab = 'sim' | 'workflow' | 'theory' | 'methods' | 'quiz';

export const MLPage: React.FC<MLPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MLTab>('sim');
  const mlQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'ml');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <BrainCircuit size={14} /> Machine Learning (ML) · Algorithms · Bias-Variance · Deep Learning
        </div>
        <h1>機械学習（ML：教師あり学習・教師なし学習と基礎理論）</h1>
        <p>
          <strong>教師あり学習（分類 ＆ 回帰）</strong>（線形・Ridge/Lasso、<strong>k 近傍法</strong>、<strong>ガウス過程 GP</strong>、SVM、ランダムフォレスト、GBDT、<strong>ニューラルネットワーク深掘り</strong>・Transformer）と
          <strong>教師なし学習</strong>（PCA、k-means、DBSCAN、t-SNE / UMAP）、さらに<strong>交差検証法（k-Fold / Stratified / Group / Nested CV）・ハイパラ最適化</strong>までを体験ラボと基礎理論で体系的に学びます。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> 体験ラボ（分類8モデル・回帰8モデル・過学習・教師なし）
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> 実装体験（CV分割→前処理→モデル→検証）
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> 基礎理論・各モデルの原理（レベル連動）
        </button>
        <button className={`sub-tab ${tab === 'methods' ? 'active' : ''}`} onClick={() => setTab('methods')}>
          <Layers size={16} /> 手法比較・選定ガイド
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> 理解度クイズ ({mlQuizzes.length}問)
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
                  <span className="badge badge-beginner">入門レベル</span> 機械学習の全体像と「過学習」の落とし穴
                </h2>
                <p>
                  機械学習とは、人間がすべての数式を手で書かなくても、<strong>データ（入力と結果のペア）からコンピュータが規則性を自動で学び取る技術</strong>です。
                </p>
                <SectionConceptDiagram id="ml-overfit-biasvar" />
                <div className="grid-3" style={{ marginTop: 14 }}>
                  <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                    <strong>教師あり学習（回帰・分類）</strong>
                    <br />
                    「分子構造 → 沸点・溶解度」「条件 → 反応収率」のように正解データから予測モデルを学習します。
                  </div>
                  <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                    <strong>教師なし学習（クラスタリング・PCA）</strong>
                    <br />
                    正解ラベルなしで、似た性質を持つ分子グループの発見や高次元データの可視化を行います。
                  </div>
                  <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.84rem' }}>
                    <strong>ベイズ最適化（実験計画・自律探索）</strong>
                    <br />
                    「次にどの条件を実験・シミュレーションすれば最短で最高性能に辿り着くか」を AI が提案します。
                  </div>
                </div>
                <div className="callout callout-amber" style={{ marginTop: 14 }}>
                  <strong>なぜ「過学習（Overfitting）」が危険なの？</strong>
                  テスト勉強で過去問の答えを丸暗記（訓練誤差 0）しても、数字が変わった本番試験（未知データ）が解けないのと同じです。
                  体験ラボ②で次数を 11 に上げると、訓練点だけを無理やり通ろうとして激しく波打ち、未知データの予測が破綻する様子を確認できます。
                </div>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-beginner">入門レベル</span> 【Part A：教師あり学習】正解ラベルから予測する代表モデル
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
                  <div className="callout" style={{ margin: 0 }}>
                    <strong>① 線形モデル（Ridge / Lasso / PLS）—「まっすぐな定規」</strong>
                    <br />
                    入力特徴量の足し算で予測する最も素直なモデルです。「どの要素がプラスに効き、どれがマイナスに効くか」が人間の目でそのまま分かります。不要な要素を自動で削る Lasso や、スペクトル解析に強い PLS が化学で定番です。
                  </div>

                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>② k 近傍法（k-NN：Cover &amp; Hart, 1967）—「一番似ているご近所 k 人の多数決」</strong>
                    <br />
                    学習時に複雑な数式を作らず、未知データに距離が一番近い訓練データ k 個を探して多数決（または平均）で予測するノンパラメトリック手法です。k = 1 はノイズに敏感で境界がギザギザになり、k を増やすと滑らかになります（特徴量スケーリング必須・高次元では「次元の呪い」に注意）。
                  </div>

                  <div className="callout callout-violet" style={{ margin: 0 }}>
                    <strong>③ サポートベクターマシン（SVM / SVR：Cortes &amp; Vapnik, 1995）—「一番余裕のある境界線＋次元ジャンプ」</strong>
                    <br />
                    2つのグループを分けるとき、最も境界に近いデータ点（サポートベクター）からの隙間（マージン）が最大になる安全な境界を引きます。さらに<strong>カーネルトリック</strong>で平面データを仮想的に高い次元へ持ち上げ、同心円のような複雑な形も鮮やかに分離します。
                  </div>

                  <div className="callout" style={{ margin: 0 }}>
                    <strong>④ ガウス過程（GPR / GPC：Rasmussen &amp; Williams, 2006）—「予測値＋自信度（不確実性）を同時に答える」</strong>
                    <br />
                    データ点の近くでは高い確信を持って滑らかな曲線を引き、データの無い未知領域では「ここは不確実性が大きい（分類なら確率 0.5 に戻る）」と正直に教えてくれます。少ない実験・計算回数で最適条件を探すベイズ最適化の中核エンジンです。
                  </div>

                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>⑤ 決定木 ＆ アンサンブル学習（ランダムフォレスト vs 勾配ブースティング GBDT）</strong>
                    <br />
                    「極性 &gt; 0.5 なら右、以下なら左」というイエス・ノー分岐のツリーを何十〜何百本も束ねてチームにします。
                    <ul style={{ marginTop: 6 }}>
                      <li><strong>バギング（ランダムフォレスト：Breiman, 2001）</strong>：少しずつ違うデータで独立に並列作成した木を多数決・平均 → 暴れ（過学習）を抑えてノイズに極めて強い。</li>
                      <li><strong>ブースティング（GBDT：LightGBM / XGBoost）</strong>：前の木が間違えた問題（残差）を次の木が重点補強する直列リレー → 表形式データでトップクラスの精度。</li>
                    </ul>
                  </div>

                  <div className="callout callout-amber" style={{ margin: 0 }}>
                    <strong>⑥ ニューラルネットワーク（MLP / CNN / GNN / Transformer）—「多層の柔軟な変換回路」</strong>
                    <br />
                    多数の計算ユニット（ニューロン）を何層にも重ねて非線形な折れ曲がりを組み合わせ、複雑な曲線・画像・分子グラフ・配列を自在に表現します。予測ミスを出力側から入力側へ逆算して全重みを少しずつ修正する仕組みが<strong>誤差逆伝播法</strong>です。
                  </div>
                </div>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">入門レベル</span> 【Part B：教師なし学習】正解ラベルなしで構造・グループ・地図を発見する
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
                  <div className="callout" style={{ margin: 0 }}>
                    <strong>① 主成分分析（PCA：Jolliffe &amp; Cadima, 2016）—「データの広がりが最大になるカメラアングル」</strong>
                    <br />
                    何十次元もの分子記述子やスペクトルデータから、情報が最も多く詰まった直交軸（第 1・第 2 主成分）を見つけ出し、2 次元・3 次元へ線形圧縮して可視化します。
                  </div>
                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>② クラスタリング（k-means vs DBSCAN：Ester et al., 1996）—「似たもの同士の自動グループ分け」</strong>
                    <br />
                    <strong>k-means</strong> は指定した k 個の中心点へ高速に球状分割します。一方 <strong>DBSCAN</strong> は点の密度のつながりでグループを作るため、クラスタ数 k を事前に決める必要がなく、三日月のような複雑な形や「どのグループにも属さない外れ値（異常データ）」を自動検出できます。
                  </div>
                  <div className="callout callout-violet" style={{ margin: 0 }}>
                    <strong>③ 非線形次元削減（t-SNE：van der Maaten &amp; Hinton, 2008 ／ UMAP：McInnes et al., 2018）</strong>
                    <br />
                    PCA では潰れて重なってしまう複雑な高次元化学空間を、近い分子同士の局所関係を保ったまま 2 次元の「化学地図」へ展開します（ただし地図上の離れた島同士の絶対距離は歪む点に注意）。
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
                  <span className="badge badge-intermediate">基礎レベル</span> ① 共通原理：損失関数・L2/L1 正則化（Ridge / Lasso）・PLS・交差検証
                </h2>
                <p>
                  教師あり学習では、予測値 <MathInline tex="\hat{y}_i = f_\theta(\mathbf{x}_i)" /> と真値 <MathInline tex="y_i" /> の誤差（損失関数）に、
                  モデルの暴走を抑える<strong>正則化項</strong>を加えた目的関数を最小化します（Pedregosa et al., 2011）。
                </p>
                <MathBlock
                  label="L2 正則化（Ridge）および L1 正則化（Lasso）"
                  tex="\mathcal{L}_{\mathrm{Ridge}}(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^{N}\left( y_i - \mathbf{w}^\top \boldsymbol{\phi}(\mathbf{x}_i) \right)^2 + \lambda \|\mathbf{w}\|_2^2, \qquad \mathcal{L}_{\mathrm{Lasso}}(\mathbf{w}) = \mathrm{MSE} + \lambda \|\mathbf{w}\|_1"
                  legend={[
                    { symbol: '\\lambda \\|\\mathbf{w}\\|_2^2', meaning: 'L2 正則化：全重みを滑らかに縮小してバリアンスを低減' },
                    { symbol: '\\lambda \\|\\mathbf{w}\\|_1', meaning: 'L1 正則化：不要な特徴量の重みを厳密に 0 にしてスパース変数選択' },
                  ]}
                />
                <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                  また IR / NMR スペクトルのように説明変数が極めて多く互いに相関が強い（多重共線性・<MathInline tex="p \gg N" />）化学データでは、
                  入力 <MathInline tex="\mathbf{X}" /> と出力 <MathInline tex="\mathbf{y}" /> の共分散を最大化する少数の潜在変数へ射影する <strong>PLS（部分的最小二乗法）</strong>が広く用いられます。
                  性能評価には <strong>k-分割交差検証（k-fold CV）</strong>と Optuna（Akiba et al., 2019）によるハイパーパラメータ探索を組み合わせます。
                </p>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">基礎レベル</span> ② サポートベクターマシン（SVM / SVR）の支配方程式
                </h2>
                <p className="text-secondary">
                  ソフトマージン SVM は、クラス間マージン幅 <MathInline tex="2/\|\mathbf{w}\|" /> の最大化と誤分類スラック <MathInline tex="\xi_i" /> のペナルティを両立する凸二次計画問題を解きます。
                  回帰版の <strong>SVR</strong> では幅 <MathInline tex="\varepsilon" /> 以内の微小誤差を罰しない <MathInline tex="\varepsilon" />-不感応損失を使います。
                </p>
                <SectionConceptDiagram id="ml-svm-kernel" />
                <MathBlock
                  label="ソフトマージン SVM の主問題と RBF カーネル"
                  tex="\min_{\mathbf{w}, b, \boldsymbol{\xi}} \frac{1}{2}\|\mathbf{w}\|^2 + C\sum_{i=1}^{N}\xi_i \quad \text{s.t. } y_i(\mathbf{w}^\top \boldsymbol{\phi}(\mathbf{x}_i) + b) \ge 1 - \xi_i,\; \xi_i \ge 0"
                />
                <MathBlock
                  tex="K_{\mathrm{RBF}}(\mathbf{x}, \mathbf{x}') = \exp\!\left(-\gamma \|\mathbf{x} - \mathbf{x}'\|^2\right)"
                  legend={[
                    { symbol: 'C', meaning: '誤分類ペナルティ（大きいほど訓練データに厳密・狭いマージン）' },
                    { symbol: '\\gamma', meaning: 'RBFカーネルの局所幅（大きいほど各点の周囲に急峻な島を形成）' },
                  ]}
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">基礎レベル</span> ③ アンサンブル学習（ランダムフォレスト &amp; 勾配ブースティング GBDT）
                </h2>
                <p className="text-secondary">
                  <strong>ランダムフォレスト（Breiman, 2001）</strong>はブートストラップ復元抽出と分岐時の特徴量サブサンプリングで <MathInline tex="T" /> 本の木を独立に育て、予測を平均します。
                  一方、<strong>勾配ブースティング（GBDT：Chen &amp; Guestrin, 2016）</strong>は加法モデル{' '}
                  <MathInline tex="\hat{y}_i^{(t)} = \hat{y}_i^{(t-1)} + \eta f_t(\mathbf{x}_i)" /> として、各ラウンドで損失の負の勾配（擬似残差）を新しい決定木 <MathInline tex="f_t" /> で逐次学習します。
                </p>
                <SectionConceptDiagram id="ml-bagging-vs-boosting" />
                <MathBlock
                  label="XGBoost / GBDT の正則化付き2次勾配目的関数"
                  tex="\mathcal{L}^{(t)} \approx \sum_{i=1}^{N}\left[ g_i f_t(\mathbf{x}_i) + \frac{1}{2} h_i f_t^2(\mathbf{x}_i) \right] + \Omega(f_t), \qquad \Omega(f) = \gamma T + \frac{1}{2}\lambda \sum_{j=1}^{T} w_j^2"
                  legend={[
                    { symbol: 'g_i, h_i', meaning: '現在予測における損失関数の1次勾配と2次勾配（ヘッセ）' },
                    { symbol: '\\Omega(f)', meaning: '葉の数 T と葉の重み w_j への正則化ペナルティ' },
                  ]}
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">基礎レベル</span> ④ 【教師あり】k 近傍法（k-NN）・ガウス過程（GPR/GPC）・MLP の支配方程式
                </h2>
                <p className="text-secondary">
                  <strong>k 近傍法（Cover &amp; Hart, 1967）</strong>は標本数 <MathInline tex="N \to \infty" /> で 1-NN の漸近誤分類率 <MathInline tex="R_{\mathrm{NN}}" /> が理論最適 Bayes 誤差 <MathInline tex="R^*" /> の 2 倍以内（<MathInline tex="R^* \le R_{\mathrm{NN}} \le 2R^*(1-R^*)" />）に収まることが証明されています。
                  <strong>ガウス過程（Rasmussen &amp; Williams, 2006）</strong>は関数全体が多変量ガウス分布 <MathInline tex="f(\mathbf{x}) \sim \mathcal{GP}(0, k(\mathbf{x},\mathbf{x}'))" /> に従うと仮定し、カーネル行列 <MathInline tex="\mathbf{K}" /> から事後平均と事後分散を解析出力します。
                </p>
                <MathBlock
                  label="ガウス過程回帰（GPR）の事後平均 μ(x*) と予測分散 σ²(x*)（Rasmussen & Williams, 2006）"
                  tex="\mu(\mathbf{x}_*) = \mathbf{k}_*^\top (\mathbf{K} + \sigma_n^2 \mathbf{I})^{-1}\mathbf{y}, \qquad \sigma^2(\mathbf{x}_*) = k(\mathbf{x}_*, \mathbf{x}_*) - \mathbf{k}_*^\top (\mathbf{K} + \sigma_n^2 \mathbf{I})^{-1}\mathbf{k}_*"
                  legend={[
                    { symbol: '\\mathbf{k}_*, \\sigma_n^2', meaning: '予測点と訓練点のカーネルベクトルおよび観測ノイズ分散。周辺対数尤度最大化でハイパーパラメータを自動推定' },
                  ]}
                />
                <MathBlock
                  label="MLP の順伝播・誤差逆伝播法（連鎖律）"
                  tex="\mathbf{h}^{(l)} = \sigma\!\left(\mathbf{W}^{(l)} \mathbf{h}^{(l-1)} + \mathbf{b}^{(l)}\right), \qquad \frac{\partial \mathcal{L}}{\partial \mathbf{W}^{(l)}} = \frac{\partial \mathcal{L}}{\partial \mathbf{z}^{(l)}} \left(\mathbf{h}^{(l-1)}\right)^\top"
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">基礎レベル</span> ⑤ 【教師なし学習】PCA・k-means・DBSCAN・t-SNE / UMAP の数理
                </h2>
                <MathBlock
                  label="主成分分析（PCA：共分散固有値問題）と k-means 目的関数（SSE 最小化）"
                  tex="\mathbf{\Sigma}\mathbf{v}_k = \lambda_k \mathbf{v}_k \;\left(\mathbf{\Sigma} = \frac{1}{N}\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}\right), \qquad \min_{\{C_k, \boldsymbol{\mu}_k\}} \sum_{k=1}^{K}\sum_{\mathbf{x}_i \in C_k} \|\mathbf{x}_i - \boldsymbol{\mu}_k\|_2^2"
                  legend={[
                    { symbol: '\\lambda_k / \\sum \\lambda_j', meaning: '第 k 主成分の寄与率（全分散のうち何 % を説明するか：Jolliffe & Cadima, 2016）' },
                    { symbol: 'C_k, \\boldsymbol{\\mu}_k', meaning: 'k-means のクラスタ集合と重心。非球形クラスタには密度ベース DBSCAN（ε-近傍と minPts：Ester et al., 1996）を使う' },
                  ]}
                />
                <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                  また非線形次元削減の <strong>t-SNE（van der Maaten &amp; Hinton, 2008）</strong>は高次元ではガウス分布、低次元では裾の重い Student-t 分布で点間類似度を定義して KL ダイバージェンスを最小化し、<strong>UMAP（McInnes et al., 2018）</strong>はファジー単体集合の交差エントロピー最小化により高速かつ大域構造を保った可視化を実現します。
                </p>
              </div>
            </>
          )}

          {/* ---------- 厳密レベル ---------- */}
          {level === 'advanced' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> ① バイアス–バリアンス分解とベイズ最適化の獲得関数
                </h2>
                <p>
                  未知点における期待予測誤差は、モデルの表現力不足による<strong>バイアス²</strong>、データ揺らぎへの過敏さによる<strong>バリアンス</strong>、
                  および除去不能な観測ノイズ <MathInline tex="\sigma_\varepsilon^2" /> の3項に厳密分解されます。
                </p>
                <MathBlock
                  label="バイアス–バリアンス分解"
                  tex="\mathbb{E}\left[(y - \hat{f}(\mathbf{x}))^2\right] = \underbrace{\left(\mathbb{E}[\hat{f}(\mathbf{x})] - f(\mathbf{x})\right)^2}_{\mathrm{Bias}^2\text{（未学習で増大）}} + \underbrace{\mathbb{E}\left[(\hat{f}(\mathbf{x}) - \mathbb{E}[\hat{f}(\mathbf{x})])^2\right]}_{\mathrm{Variance}\text{（過学習で増大）}} + \sigma_\varepsilon^2"
                />
                <p>
                  高コストな実験・DFT・FEM の最適化では、GPR の事後平均 <MathInline tex="\mu(\mathbf{x})" /> と事後標準偏差{' '}
                  <MathInline tex="\sigma(\mathbf{x})" /> から<strong>獲得関数</strong>を最大化するベイズ最適化を用います（Frazier, 2018）。
                </p>
                <MathBlock
                  label="獲得関数（UCB および Expected Improvement）"
                  tex="\alpha_{\mathrm{UCB}}(\mathbf{x}) = \mu(\mathbf{x}) + \kappa\,\sigma(\mathbf{x}), \qquad \alpha_{\mathrm{EI}}(\mathbf{x}) = \mathbb{E}\left[\max\left(0,\; f(\mathbf{x}) - f(\mathbf{x}^+)\right)\right]"
                />
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> ② SVM の双対問題・KKT 条件・再生核ヒルベルト空間（RKHS）
                </h2>
                <p className="text-secondary">
                  SVM の主問題をラグランジュ双対問題に変換すると、データ点はカーネル内積 <MathInline tex="K(\mathbf{x}_i, \mathbf{x}_j) = \langle \boldsymbol{\phi}(\mathbf{x}_i), \boldsymbol{\phi}(\mathbf{x}_j) \rangle_{\mathcal{H}}" /> のみで現れます（Mercer の定理）。
                  相補性条件（KKT 条件）により、マージン外側の点の乗数は厳密に <MathInline tex="\alpha_i = 0" /> となり、決定関数は少数のサポートベクターのみで表現される疎な解となります。
                </p>
                <MathBlock
                  label="SVM 双対問題と決定関数"
                  tex="\max_{\boldsymbol{\alpha}} \sum_{i=1}^{N}\alpha_i - \frac{1}{2}\sum_{i,j}\alpha_i\alpha_j y_i y_j K(\mathbf{x}_i, \mathbf{x}_j) \quad (0 \le \alpha_i \le C, \sum \alpha_i y_i = 0), \qquad f(\mathbf{x}) = \sum_{i \in \mathrm{SV}} \alpha_i y_i K(\mathbf{x}_i, \mathbf{x}) + b"
                />
                <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                  ※分子フィンガープリント等の疎なバイナリベクトルでは、RBF カーネルよりも <strong>Tanimoto カーネル</strong>{' '}
                  <MathInline tex="K_T(\mathbf{a},\mathbf{b}) = (\mathbf{a}\cdot\mathbf{b}) / (\|\mathbf{a}\|^2 + \|\mathbf{b}\|^2 - \mathbf{a}\cdot\mathbf{b})" /> が化学的類似度と整合し高精度です。
                </p>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> ③ アンサンブルの分散削減理論・TreeSHAP・外挿不能性
                </h2>
                <p className="text-secondary">
                  各木の分散が <MathInline tex="\sigma^2" />、木同士の相関係数が <MathInline tex="\rho" /> のとき、
                  <MathInline tex="T" /> 本の平均アンサンブル（ランダムフォレスト）の分散は次式に従います。特徴量ランダム選択は <MathInline tex="\rho" /> を下げることで第1項の分散下限を押し下げます（Breiman, 2001）。
                </p>
                <MathBlock
                  label="バギングアンサンブルの分散と SHAP 加法分解（Lundberg & Lee, 2017）"
                  tex="\mathrm{Var}\!\left(\frac{1}{T}\sum_{t=1}^{T} f_t\right) = \rho\sigma^2 + \frac{1 - \rho}{T}\sigma^2, \qquad f(\mathbf{x}) = \phi_0 + \sum_{j=1}^{M} \phi_j(\mathbf{x})"
                />
                <div className="callout callout-amber">
                  <strong>決定木系アンサンブルの構造的限界（外挿不可）：</strong>
                  決定木の葉は訓練データ範囲内の定数平均しか出力しないため、未知の高温・高圧・高分子量領域へ単調外挿できません。物理的な外挿が必要な場合は線形/物理ベース特徴量・GPR・PINNs と組み合わせる必要があります。
                </div>
              </div>

              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> ④ 深層学習の帰納バイアス（CNN / GNN / Transformer）と化学検証ルール
                </h2>
                <p className="text-secondary">
                  多層ニューラルネットは普遍近似定理により任意の連続関数を近似できますが、有限データでの高い汎化性能はデータの対称性を構造に組み込む<strong>帰納バイアス</strong>によって得られます（Fan et al., 2019; Gilmer et al., 2017）：
                </p>
                <ul>
                  <li><strong>CNN</strong>：局所畳み込みによる並進等変性（顕微鏡画像・2D/3D CFD 場）。</li>
                  <li><strong>GNN / MPNN・等変 GNN</strong>：原子番号の並べ替えに対する置換不変性と 3D 回転群 <MathInline tex="E(3)" /> 等変性（分子物性・MACE/NequIP MLIP）。</li>
                  <li><strong>Transformer（Self-Attention）</strong>：<MathInline tex="\mathrm{Attention}(Q,K,V) = \mathrm{softmax}(QK^\top / \sqrt{d_k})V" /> により分子配列（SMILES）や反応式の長距離依存を捕捉。</li>
                </ul>
                <div className="callout callout-violet" style={{ marginTop: 12 }}>
                  <strong>化学・材料 ML 特有の厳密検証ルール：</strong>
                  類似骨格の分子異性体や同系列ポリマーが Train と Test に混在するランダム分割では、見かけの <MathInline tex="R^2" /> が過大評価される<strong>データリーク</strong>が起こります。
                  実務では骨格ごとに分割する<strong>スキャフォールド分割（Scaffold Split）</strong>や組成グループ分割、および適用領域（Applicability Domain）の定量が不可欠です。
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
              <span className="badge badge-beginner" style={{ marginRight: 8 }}>教師あり学習</span>
              教師あり学習アルゴリズム比較マトリクス（正解ラベルあり：回帰・分類）
            </h2>
            <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
              「万能な最強モデル」は存在せず（ノーフリーランチ定理）、データ件数・特徴量の形式（表形式 vs 分子グラフ vs 空間場）・外挿や解釈性の要否に応じて使い分けます。
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>手法ファミリー</th>
                    <th>代表モデル・原典</th>
                    <th>得意なデータ規模・形式</th>
                    <th>主な強み</th>
                    <th>弱点・注意点</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>線形・正則化モデル</strong></td>
                    <td>Ridge / Lasso / <strong>PLS</strong>（Pedregosa 2011）</td>
                    <td>少量〜中規模・表形式・スペクトル</td>
                    <td>極めて高速、係数から物理解釈しやすい、多重共線性に強い（PLS）</td>
                    <td>そのままでは強い非線形関係を表現できない</td>
                  </tr>
                  <tr>
                    <td><strong>近傍ベース法</strong></td>
                    <td><strong>k 近傍法 (k-NN)</strong>（Cover &amp; Hart 1967）</td>
                    <td>低〜中次元・局所類似性が高い系</td>
                    <td>学習不要で実装が直感的、任意形状の局所境界を非パラメトリックに表現</td>
                    <td>高次元で「次元の呪い」により距離が崩壊、スケーリング必須・推論が遅い</td>
                  </tr>
                  <tr>
                    <td><strong>サポートベクターマシン</strong></td>
                    <td><strong>SVM / SVR</strong>（Cortes &amp; Vapnik 1995）</td>
                    <td>少量〜中規模（数十〜数千点）</td>
                    <td>マージン最大化で高次元・少量データでも過学習しにくく汎化が安定</td>
                    <td>数万点以上の大規模データで計算量増、特徴量スケーリング必須</td>
                  </tr>
                  <tr>
                    <td><strong>確率的カーネルモデル</strong></td>
                    <td><strong>ガウス過程 (GPR / GPC)</strong>（Rasmussen &amp; Williams 2006）</td>
                    <td>極少量〜中規模（10〜数千点）</td>
                    <td>予測平均と同時に「予測不確実性 σ」を出せ、ベイズ最適化・DACE に直結</td>
                    <td>計算量が O(N³) のため大規模データではスパース近似が必要</td>
                  </tr>
                  <tr>
                    <td><strong>アンサンブル（バギング）</strong></td>
                    <td><strong>ランダムフォレスト (RF)</strong>（Breiman 2001）</td>
                    <td>中規模・表形式（記述子）</td>
                    <td>スケーリング不要・5% ノイズに極強・OOB 推定付きで過学習しない</td>
                    <td>訓練データ範囲外への「外挿」ができない</td>
                  </tr>
                  <tr>
                    <td><strong>アンサンブル（ブースティング）</strong></td>
                    <td><strong>GBDT</strong>（XGBoost: Chen &amp; Guestrin 2016 / LightGBM）</td>
                    <td>中〜大規模・表形式（MI の王道）</td>
                    <td>残差を逐次修正するため表データで最強クラスの精度、TreeSHAP で解釈可</td>
                    <td>ハイパーパラメータが多く、少量・高ノイズデータでは過学習に注意</td>
                  </tr>
                  <tr>
                    <td><strong>深層学習</strong></td>
                    <td><strong>MLP / CNN / GNN / Transformer</strong>（LeCun 2015; Vaswani 2017）</td>
                    <td>大規模データ・非構造化（分子グラフ・画像・場）</td>
                    <td>特徴量表現そのものを自動学習でき、3D 分子や FEM 場など複雑な構造に対応</td>
                    <td>少量データでは木モデルや GPR に負けやすい、学習コスト高</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>
              <span className="badge badge-advanced" style={{ marginRight: 8 }}>教師なし学習</span>
              教師なし学習アルゴリズム比較マトリクス（正解ラベルなし：次元削減・クラスタリング）
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>タスク種別</th>
                    <th>代表モデル・原典</th>
                    <th>数理的仕組み</th>
                    <th>主な強み（科学・化学応用）</th>
                    <th>弱点・注意点</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>線形次元削減</strong></td>
                    <td><strong>PCA（主成分分析）</strong>（Jolliffe &amp; Cadima 2016）</td>
                    <td>共分散行列の固有値分解・SVD による最大分散直交射影</td>
                    <td>寄与率と主成分負荷量が厳密に解釈でき、スペクトル・MD 主構造解析の標準</td>
                    <td>非線形な曲がった多様体（円環・三日月等）は展開できない</td>
                  </tr>
                  <tr>
                    <td><strong>非線形次元削減</strong></td>
                    <td><strong>t-SNE</strong>（van der Maaten &amp; Hinton 2008）</td>
                    <td>高次元ガウス vs 低次元 t 分布の KL ダイバージェンス最小化</td>
                    <td>数万分子の局所クラスタ構造を極めて鮮明に 2D 可視化</td>
                    <td>大域距離が保存されず、新規点の射影や計算速度（O(N²)）に制約</td>
                  </tr>
                  <tr>
                    <td><strong>非線形次元削減</strong></td>
                    <td><strong>UMAP</strong>（McInnes et al., 2018）</td>
                    <td>リーマン多様体上のファジー単体グラフ交差エントロピー最小化</td>
                    <td>t-SNE より桁違いに高速で、局所＋大域構造のバランスと新規点変換に対応</td>
                    <td>近傍数 n_neighbors・min_dist により見た目が大きく変化</td>
                  </tr>
                  <tr>
                    <td><strong>分割クラスタリング</strong></td>
                    <td><strong>k-means</strong>（Lloyd 1982）</td>
                    <td>各点と最近傍重心との二乗距離和（SSE）を交互最適化</td>
                    <td>超高速 O(NKd) で大規模分子群の多様性代表選択に最適</td>
                    <td>クラスタ数 k の事前指定が必須。非球形クラスタ・外れ値に弱い</td>
                  </tr>
                  <tr>
                    <td><strong>密度クラスタリング</strong></td>
                    <td><strong>DBSCAN</strong>（Ester et al., 1996）</td>
                    <td>半径 ε 内に minPts 以上ある高密度コア点の連結成分を抽出</td>
                    <td>クラスタ数 k 不要・非凸形状に強く、異常値（ノイズ点）を自動分離</td>
                    <td>密度が大きく異なるクラスタが混在すると単一 ε の調整が難しい</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>実務でのモデル選定フロー（迷ったときの指針）</h2>
            <div className="grid-3" style={{ marginTop: 10 }}>
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>Case 1：実験データが 10〜100 点と少ない</strong>
                <br />
                まずは <strong>Ridge / PLS</strong> でベースラインを作り、次に <strong>GPR（不確実性評価＋ベイズ最適化）</strong> や <strong>RBF-SVM / SVR</strong> を試すのが最も安全です。
              </div>
              <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>Case 2：表形式記述子が数百〜数万点ある</strong>
                <br />
                <strong>LightGBM / XGBoost（GBDT）</strong> と <strong>ランダムフォレスト</strong> が第一選択。予測根拠の説明には <strong>TreeSHAP</strong> を併用します。
              </div>
              <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>Case 3：3D分子構造・FEM空間場・反応式</strong>
                <br />
                構造そのものを扱える <strong>等変GNN（MACE等）</strong>、<strong>CNN / FNO / PINNs</strong>、または <strong>Transformer</strong> を選択します。
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection title="機械学習（ML）理解度クイズ" questions={mlQuizzes} />}

      <MultiscaleBridgeNav current="ml" />

      <ReferenceList topic="ml" />
    </GlossaryScope>
  );
};
