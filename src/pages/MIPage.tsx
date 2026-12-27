import React, { useState } from 'react';
import { Database, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock } from '../components/MathBlock';
import { MISimulator } from '../components/MISimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { ML_DEEP_THEORY } from '../data/deepTheory/mlTheory';
import { MI_DEEP_THEORY } from '../data/deepTheory/miTheory';
import { useLanguage } from '../i18n/LanguageContext';

interface MIPageProps {
  level: DifficultyLevel;
}

type MITab = 'sim' | 'workflow' | 'theory' | 'descriptors' | 'quiz';

export const MIPage: React.FC<MIPageProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<MITab>('sim');
  const miQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'mi');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Database size={14} /> Materials Informatics (MI) · Materials Project · MPNN / CGCNN · Active Learning
        </div>
        <h1>
          {t(
            'マテリアルズインフォマティクス（MI）と自律材料探索',
            'Materials Informatics (MI) & Autonomous Materials Discovery'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Specialized methodologies for discovering new materials from small, noisy chemical and materials datasets—covering{' '}
              <strong>large-scale DFT database infrastructure (Materials Project / pymatgen)</strong>,{' '}
              <strong>molecular &amp; crystal graph learning (MPNN / CGCNN) and SISSO descriptors</strong>,{' '}
              <strong>active learning (EI / KG / MOCU), stopping criteria, and the accuracy paradox</strong>, as well as{' '}
              <strong>LOCO-CV, convex-hull metastability (E_hull), and SHAP interpretability</strong> through interactive labs and primary literature.
            </>
          ) : (
            <>
              少量・高ノイズな化学・材料データから新材料を発見する専用技術——
              <strong>大規模 DFT データベース基盤（Materials Project / pymatgen）</strong>、
              <strong>分子・結晶グラフ学習（MPNN / CGCNN）と SISSO 記述子</strong>、
              <strong>能動学習（EI / KG / MOCU）と停止基準・精度パラドックス</strong>、
              そして <strong>LOCO-CV・凸包準安定性（E_hull）・SHAP 解釈</strong>までを体験ラボと一次文献に基づいて体系的に学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t(
            '体験ラボ（能動学習・凸包/CGCNN・CSV解析）',
            'Interactive Lab (Active Learning / Hull & CGCNN / CSV Analyzer)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t(
            '実装体験（DB整備→CGCNN/LOCO→能動探索）',
            'Workflow Lab (DB Curation → CGCNN/LOCO → Active Search)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} />{' '}
          {t('MI 理論・検証・探索（レベル連動）', 'MI Theory, Validation & Search (Level-Synced)')}
        </button>
        <button className={`sub-tab ${tab === 'descriptors' ? 'active' : ''}`} onClick={() => setTab('descriptors')}>
          <Layers size={16} />{' '}
          {t('分子記述子 ＆ MI 実践ワークフロー', 'Molecular Descriptors & Practical MI Workflow')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${miQuizzes.length})` : `理解度クイズ (${miQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <MISimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="mi" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="mi" />
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                {t(
                  '普通の機械学習と「マテリアルズインフォマティクス（MI）」は何が違うの？',
                  'How Does Materials Informatics (MI) Differ from General Machine Learning?'
                )}
              </h2>
              <p>
                {isEn ? (
                  <>
                    While image recognition or web-ad models train on millions of samples, synthesizing and characterizing a single new material can take days. Real-world MI operates in a demanding regime where{' '}
                    <strong>datasets are tiny (20–300 points) while chemical structures and processing conditions are deeply complex</strong>.
                  </>
                ) : (
                  <>
                    画像認識や Web 広告の機械学習には何百万件ものデータがありますが、新材料の合成・物性測定は 1 サンプル作るだけで何日もかかるため、
                    MI の現場は<strong>「データ数が 20〜300 件と極端に少なく、しかも化学構造やプロセス条件が複雑」</strong>という過酷な環境です。
                  </>
                )}
              </p>
              <div className="callout callout-emerald">
                <strong>{t('MI 成功の 3 本柱：', 'Three Pillars of Successful MI:')}</strong>
                <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
                  <li>
                    {isEn ? (
                      <>
                        <strong>Embed physical insight into features (descriptors):</strong> Craft physically meaningful numbers from DFT, COSMO-RS (σ-moments), and RDKit to stay accurate even on small datasets.
                      </>
                    ) : (
                      <>
                        <strong>物理の知恵を特徴量（記述子）に込める：</strong> DFT・COSMO-RS（σ-moments）・RDKit から物理的に意味のある数値を作って少量データでも高精度化。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>Use uncertainty to choose the next experiment (Bayesian optimization):</strong> Leverage Gaussian process uncertainty σ to reach optimal formulations in the fewest experimental cycles.
                      </>
                    ) : (
                      <>
                        <strong>「自信のなさ」を使って次の実験を選ぶ（ベイズ最適化）：</strong> ガウス過程回帰の不確実性 σ を活かし、最少の実験回数で最適配合へ到達。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>Always audit AI reasoning with chemical intuition (SHAP):</strong> Decompose predictions into bar-chart attributions to verify physical plausibility and catch data leakage.
                      </>
                    ) : (
                      <>
                        <strong>AI の根拠を必ず化学の目で確かめる（SHAP）：</strong> 予測理由を棒グラフで分解し、物理的に筋が通っているか・データリークがないか監査する。
                      </>
                    )}
                  </li>
                </ol>
              </div>
            </div>
          )}

          {level === 'intermediate' && (
            <div className="card">
              <h2>
                <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                {t(
                  'ベイズ最適化（UCB / EI）と分子グラフ・SHAP 解釈の数理',
                  'Mathematics of Bayesian Optimization (UCB / EI), Molecular Graphs & SHAP'
                )}
              </h2>
              <p>
                {t(
                  '高コストな合成実験やシミュレーションを最小回数で最適化するベイズ最適化では、ガウス過程回帰（GPR）の予測平均 μ(x) と標準偏差 σ(x) から獲得関数を構成し、「良さそうな近傍の深掘り（活用）」と「未知領域の調査（探索）」を数学的に両立させます（Frazier, 2018）。',
                  'To optimize expensive syntheses or simulations in minimal iterations, Bayesian optimization builds an acquisition function from the Gaussian process predictive mean μ(x) and standard deviation σ(x), mathematically balancing exploitation near promising points with exploration of uncertain regions (Frazier, 2018).'
                )}
              </p>
              <SectionConceptDiagram id="mi-bo-loop" />
              <MathBlock
                label={t(
                  '代表的な獲得関数（UCB・EI）と SHAP 加法寄与分解',
                  'Representative Acquisition Functions (UCB, EI) & SHAP Additive Attribution'
                )}
                tex="\alpha_{\mathrm{UCB}}(\mathbf{x}) = \mu(\mathbf{x}) + \kappa\sigma(\mathbf{x}), \qquad \alpha_{\mathrm{EI}}(\mathbf{x}) = (\mu - f_{\mathrm{best}})\Phi(Z) + \sigma\phi(Z)"
              />
              <MathBlock
                tex="f(\mathbf{x}) = \phi_0 + \sum_{j=1}^{p} \phi_j(\mathbf{x})"
                legend={[
                  {
                    symbol: '\\kappa',
                    meaning: t(
                      'UCB の探索係数（大きいほど未踏の σ が大きい領域を優先探索）',
                      'UCB exploration parameter (larger κ prioritizes high-σ unexplored regions)'
                    ),
                  },
                  {
                    symbol: '\\phi_j(\\mathbf{x})',
                    meaning: t(
                      '特徴量 j の SHAP 値（協力ゲーム理論のシャープレイ値に基づく厳密寄与分解, Lundberg & Lee, 2017）',
                      'SHAP value of feature j (exact attribution decomposition based on cooperative game theory Shapley values, Lundberg & Lee, 2017)'
                    ),
                  },
                ]}
              />
            </div>
          )}

          {level === 'advanced' && (
            <DeepTheorySection level={level} chapters={[...MI_DEEP_THEORY.advanced, ...ML_DEEP_THEORY.advanced]} />
          )}

          {level !== 'advanced' && (
            <>
              <DeepTheorySection level={level} chapters={MI_DEEP_THEORY[level]} />
              <div className="card">
                <h2>
                  {t('少量データ MI で失敗しない 5 つの実務チェックリスト', '5-Point Practical Checklist for Small-Data MI')}
                </h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <li>
                    {isEn ? (
                      <>
                        <strong>① Start with a Ridge / Random Forest baseline:</strong> Establish benchmark R² and RMSE with simple models before jumping to deep learning.
                      </>
                    ) : (
                      <>
                        <strong>① まず Ridge / ランダムフォレストでベースラインを作る：</strong> いきなり深層学習を使わず、単純モデルで R²・RMSE の基準値を押さえます。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>② Include hidden process variables (temperature, pressure, pretreatment, instrument differences):</strong> Using composition alone makes differing process conditions appear as irreducible noise and caps accuracy.
                      </>
                    ) : (
                      <>
                        <strong>② 実験条件の漏れ（温度・圧力・前処理・測定装置差）を列に含める：</strong> 化学組成だけでは同じ材料でもプロセス条件が違うとノイズに見えて精度が頭打ちになります。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>③ Validate with Scaffold or batch-level GroupKFold instead of random splits:</strong> Prevents data leakage from closely related derivatives spanning train and test sets.
                      </>
                    ) : (
                      <>
                        <strong>③ ランダム分割ではなく骨格（Scaffold）や実験バッチ単位の GroupKFold で検証：</strong> 似た誘導体が Train と Test に混ざるデータリークを防ぎます。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>④ Fit all preprocessing (scaling, imputation, feature selection) strictly inside training folds:</strong> Prevents test-set statistics from leaking into validation scores.
                      </>
                    ) : (
                      <>
                        <strong>④ 前処理（標準化・欠損値補完・特徴量選択）は必ず交差検証の訓練フォールド内だけで実行：</strong> テストデータの平均・分散が漏れるのを防ぎます。
                      </>
                    )}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        <strong>⑤ Check the Applicability Domain (AD) for every candidate:</strong> Since tree models cannot extrapolate, pair out-of-domain predictions with GPR uncertainty σ and physics-based simulation verification.
                      </>
                    ) : (
                      <>
                        <strong>⑤ 予測候補が訓練範囲から外れすぎていないか（適用領域 AD）を必ず確認：</strong> 決定木系は外挿できないため、未知領域の予測には GPR の σ や物理シミュレーション検算を併用します。
                      </>
                    )}
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'descriptors' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>
              {t(
                '化学・材料向け機械学習（MI）における「特徴量表現（記述子）」の進化',
                'Evolution of Feature Representations (Descriptors) in Chemistry & Materials ML'
              )}
            </h2>
            <p className="text-secondary">
              {t(
                '機械学習モデルに分子や結晶を理解させるには、化学構造を数値ベクトルやグラフへ変換する表現（記述子）の設計が精度を大きく左右します。',
                'Enabling ML models to understand molecules and crystals hinges on how chemical structures are encoded into numerical vectors or graphs (descriptors).'
              )}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('表現レベル', 'Representation Level')}</th>
                    <th>{t('具体例', 'Concrete Examples')}</th>
                    <th>{t('得意なモデル', 'Best-Matched Models')}</th>
                    <th>{t('シミュレーションとの連携', 'Synergy with Simulation')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('表形式・物理化学記述子', 'Tabular & Physicochemical Descriptors')}</strong></td>
                    <td>
                      {isEn ? (
                        <>
                          Molecular weight, LogP, TPSA (RDKit), <strong>COSMO-RS σ-moments</strong>, compositional statistics (Magpie)
                        </>
                      ) : (
                        <>
                          分子量、LogP、極性表面積（RDKit）、<strong>COSMO-RS の σ-moments</strong>、組成統計量（Magpie）
                        </>
                      )}
                    </td>
                    <td>{t('LightGBM, XGBoost, ランダムフォレスト, SVM, GPR', 'LightGBM, XGBoost, Random Forest, SVM, GPR')}</td>
                    <td>
                      {t(
                        '少量データ（数十〜数百点）でも高精度・SHAP 解釈性抜群。MI の王道。',
                        'High accuracy even on small datasets (tens to hundreds of points) with strong SHAP interpretability—the MI workhorse.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('フィンガープリント', 'Molecular Fingerprints')}</strong></td>
                    <td>
                      {t(
                        'Morgan (ECFP4), MACCS keys（部分構造の有無をビット化）',
                        'Morgan (ECFP4), MACCS keys (bit-encoded substructure presence)'
                      )}
                    </td>
                    <td>{t('SVM（Tanimoto カーネル）、GBDT、MLP', 'SVM (Tanimoto kernel), GBDT, MLP')}</td>
                    <td>
                      {t(
                        '創薬・有機材料の高速類似度検索や QSPR 予測に広く利用。',
                        'Widely used for rapid similarity screening and QSPR prediction in drug discovery and organic materials.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('2D 分子グラフ（トポロジー）', '2D Molecular Graphs (Topology)')}</strong></td>
                    <td>
                      {t(
                        '原子＝ノード、結合＝エッジとするグラフ構造（MPNN, Gilmer et al., 2017）',
                        'Graph with atoms as nodes and bonds as edges (MPNN, Gilmer et al., 2017)'
                      )}
                    </td>
                    <td>{t('MPNN / GNN（Chemprop 等）', 'MPNN / GNN (Chemprop, etc.)')}</td>
                    <td>
                      {t(
                        '記述子を手設計せず分子構造から直接量子物性や毒性を学習。',
                        'Learns quantum properties and toxicity directly from molecular connectivity without hand-crafted descriptors.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('3D 原子座標・結晶グラフ', '3D Coordinates & Crystal Graphs')}</strong></td>
                    <td>
                      {t(
                        '3D 原子配置（MLIP）、結晶周期グラフ（CGCNN / CHGNet / MACE）',
                        '3D atomic configurations (MLIP), periodic crystal graphs (CGCNN / CHGNet / MACE)'
                      )}
                    </td>
                    <td>{t('等変 GNN（MACE / NequIP）', 'Equivariant GNNs (MACE / NequIP)')}</td>
                    <td>
                      {t(
                        '立体異性体・配座・結晶多形を区別し、第一原理精度の大規模物性・MD へ直結！',
                        'Distinguishes stereoisomers, conformers, and polymorphs—directly driving ab-initio-accuracy properties and large-scale MD!'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>
              {t(
                '代表的な MI 公開データベース ＆ オープンソースソフトウェア',
                'Representative Public MI Databases & Open-Source Software'
              )}
            </h2>
            <p className="text-secondary">
              {t(
                'Jain et al. (2013)、Butler et al. (2018)、Schmidt et al. (2019)、Lookman et al. (2019) で中核として取り上げられる標準基盤・ツール群です。',
                'Core infrastructure and toolchains highlighted across Jain et al. (2013), Butler et al. (2018), Schmidt et al. (2019), and Lookman et al. (2019).'
              )}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('名称', 'Name')}</th>
                    <th>{t('区分', 'Category')}</th>
                    <th>{t('種別', 'Type')}</th>
                    <th>{t('主な役割・特徴', 'Core Role & Features')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Materials Project / pymatgen / FireWorks / custodian</strong></td>
                    <td>{t('DFT 基盤・解析・自律実行', 'DFT Platform, Analysis & Automation')}</td>
                    <td>{t('無償 (OSS / API)', 'Free (OSS / API)')}</td>
                    <td>
                      {t(
                        'Jain et al. (2013) の標準スタック。33,000+ ICSD 結晶・REST API・凸包相図・自動 VASP 復旧。',
                        'Standard stack from Jain et al. (2013): 33,000+ ICSD crystals, REST API, convex-hull phase diagrams, automated VASP error recovery.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>OQMD / AFLOWLIB / NOMAD</strong></td>
                    <td>{t('大規模材料データベース', 'Large-Scale Materials Databases')}</td>
                    <td>{t('無償 (公開 DB)', 'Free (Public DB)')}</td>
                    <td>
                      {t(
                        '数十万〜数百万件の無機結晶 DFT 形成エネルギー・弾性率・生入出力データを FAIR 原則で公開。',
                        'Hundreds of thousands to millions of inorganic crystal DFT formation energies, elastic moduli, and raw I/O under FAIR principles.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('CGCNN / Chemprop（D-MPNN）', 'CGCNN / Chemprop (D-MPNN)')}</strong></td>
                    <td>{t('結晶・分子グラフ学習', 'Crystal & Molecular Graph Learning')}</td>
                    <td>{t('無償 (OSS / PyTorch)', 'Free (OSS / PyTorch)')}</td>
                    <td>
                      {t(
                        '周期多重グラフ畳み込み（Xie 2018）および有向メッセージパッシング（Gilmer 2017 系統）の定番実装。',
                        'Reference implementations for periodic multigraph convolution (Xie 2018) and directed message passing (Gilmer 2017 lineage).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Matminer / DScribe / RDKit / SISSO++</strong></td>
                    <td>{t('記述子生成・記号回帰', 'Featurization & Symbolic Regression')}</td>
                    <td>{t('無償 (OSS)', 'Free (OSS)')}</td>
                    <td>
                      {t(
                        'Magpie 組成記述子・Voronoi PLMF・SOAP/ACSF・分子記述子・10⁹ 候補からのスパース記号式発見（τ 等）。',
                        'Magpie compositional descriptors, Voronoi PLMF, SOAP/ACSF, molecular descriptors, and sparse symbolic discovery from 10⁹ candidates (e.g., τ).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>BoTorch / PHYSBO (COMBO) / MDTS</strong></td>
                    <td>{t('能動学習・最適化', 'Active Learning & Optimization')}</td>
                    <td>{t('無償 (OSS)', 'Free (OSS)')}</td>
                    <td>
                      {t(
                        'GP+EI/KG/多目的ベイズ最適化および 22 原子超の大規模離散探索向けモンテカルロ木探索（MCTS）。',
                        'GP + EI/KG/multi-objective Bayesian optimization and Monte Carlo tree search (MCTS) for large discrete spaces (>22 atoms).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Materials Studio / BIOVIA Pipeline Pilot / Citrine</strong></td>
                    <td>{t('統合商用 MI プラットフォーム', 'Commercial Integrated MI Platforms')}</td>
                    <td>{t('有償 (商用)', 'Paid (Commercial)')}</td>
                    <td>
                      {t(
                        '企業 R&D 向けの実験・計算データ管理、ワークフロー自動化、少量データ能動学習を支援。',
                        'Enterprise R&D platforms for managing experimental/simulation data, automating workflows, and running small-data active learning.'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>
              {t(
                'MI と分子・連続体シミュレーションの相乗ループ（自律実験室）',
                'Synergistic Loop of MI with Molecular & Continuum Simulations (Self-Driving Labs)'
              )}
            </h2>
            <div className="grid-3" style={{ marginTop: 10 }}>
              <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>{t('① 物理計算 → 記述子供給', '① Physics Simulation → Descriptors')}</strong>
                <br />
                {t(
                  'COSMO-RS（σ-moments）、DFT（HOMO/LUMO・吸着熱）、MD（拡散係数）を MI の物理特徴量に組み込み、少量実験データでの外挿精度を大幅向上。',
                  'Feed COSMO-RS (σ-moments), DFT (HOMO/LUMO, adsorption energies), and MD (diffusivities) as physical features to dramatically improve small-data extrapolation.'
                )}
              </div>
              <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>{t('② MI → 候補絞り込み', '② MI → Rapid Down-Selection')}</strong>
                <br />
                {t(
                  '10 万通りの候補分子・組成を GBDT / GPR で数秒スクリーニングし、上位 50 候補だけを DFT / MD / FEM で精密計算。',
                  'Screen 100,000 candidate molecules or compositions in seconds with GBDT / GPR, reserving expensive DFT / MD / FEM for the top 50.'
                )}
              </div>
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>{t('③ ベイズ最適化 ⇄ 実験', '③ Bayesian Optimization ⇄ Experiment')}</strong>
                <br />
                {t(
                  'UCB / EI / EHVI が次の最有望条件を提案 → 実験・ロボット合成 → 結果を追加学習して最少試行で目標物性を達成！',
                  'UCB / EI / EHVI recommends the next best experiment → automated synthesis/testing → update the model to hit target properties in minimal trials!'
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection
          title={t('マテリアルズインフォマティクス（MI）理解度クイズ', 'Materials Informatics (MI) Quiz')}
          questions={miQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="mi" />

      <ReferenceList topic="mi" />
    </GlossaryScope>
  );
};
