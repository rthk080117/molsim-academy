import React, { useState } from 'react';
import { Sparkles, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock } from '../components/MathBlock';
import { SurrogateSimulator } from '../components/SurrogateSimulator';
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
import { SURROGATE_DEEP_THEORY } from '../data/deepTheory/surrogateTheory';
import { useLanguage } from '../i18n/LanguageContext';

interface SurrogatePageProps {
  level: DifficultyLevel;
  relayedMaterialId?: string;
  onRelayToFEM?: () => void;
  onRelayToMI?: () => void;
}

type SurrogateTab = 'sim' | 'workflow' | 'theory' | 'compare' | 'quiz';

export const SurrogatePage: React.FC<SurrogatePageProps> = ({
  level,
  relayedMaterialId,
  onRelayToFEM,
  onRelayToMI,
}) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<SurrogateTab>('sim');
  const surrQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'surrogate');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> Surrogate Modeling · EGO · Co-Kriging / MFMC · PMOR (POD/DEIM) · PINNs · FNO · MeshGraphNets
        </div>
        <h1>
          {t(
            'サロゲートモデル（代理モデル・マルチフィデリティ・PMOR・SciML）',
            'Surrogate Modeling (Multi-Fidelity, PMOR & SciML)'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Replace high-fidelity <strong>FEM, CFD, and molecular simulations</strong> that take hours to days per run with fast surrogates built via{' '}
              <strong>EGO (DACE Kriging)</strong>, <strong>multi-fidelity fusion (Co-Kriging / MFMC)</strong>,{' '}
              <strong>projection-based model order reduction (PMOR: POD / BT / IRKA / DEIM)</strong>, and{' '}
              <strong>PINNs, Neural Operators (DeepONet / FNO), and MeshGraphNets</strong>—combining accuracy guarantees with millisecond inverse design and digital twins.
            </>
          ) : (
            <>
              1 ケースに数時間〜数日かかる高忠実度 <strong>FEM・CFD・分子シミュレーション</strong>を、
              <strong>EGO（DACE Kriging）</strong>・<strong>マルチフィデリティ融合（Co-Kriging / MFMC）</strong>・
              <strong>射影ベース低次元化（PMOR：POD / BT / IRKA / DEIM）</strong>・
              <strong>PINNs・ニューラルオペレータ（DeepONet / FNO）・MeshGraphNets</strong>で高速代理モデル化し、
              精度保証と数ミリ秒の逆設計・デジタルツインを両立させる体系を学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t(
            '体験ラボ（逆設計・Co-Kriging/MFMC・POD-ROM）',
            'Interactive Lab (Inverse Design / Co-Kriging & MFMC / POD-ROM)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t(
            '実装体験（DoE→代理構築→EGO逆設計・裏取り）',
            'Workflow Lab (DoE → Surrogate → EGO Inverse Design & Verification)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory & Principles (Level-Synced)')}
        </button>
        <button className={`sub-tab ${tab === 'compare' ? 'active' : ''}`} onClick={() => setTab('compare')}>
          <Layers size={16} /> {t('手法比較 ＆ マルチスケール統合', 'Method Comparison & Multiscale Integration')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${surrQuizzes.length})` : `理解度クイズ (${surrQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && (
        <SurrogateSimulator
          level={level}
          relayedMaterialId={relayedMaterialId}
          onRelayToFEM={onRelayToFEM}
          onRelayToMI={onRelayToMI}
        />
      )}

      {tab === 'workflow' && <ImplementationWorkflowLab topic="surrogate" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="surrogate" />
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                {t('なぜ「代理モデル（サロゲート）」が必要なの？', 'Why Do We Need Surrogate Models?')}
              </h2>
              <p>
                {t(
                  '詳細な 3D マイクロ波×CFD 連成解析や大規模 MD シミュレーションは、条件を 1 回変えて計算するだけで何時間もかかります。これでは「出力・流速・管径・溶媒配合を 5,000 通り試してベストな条件を逆算する」ことや「工場のセンサーに合わせてリアルタイム制御する」ことは不可能です。',
                  'Detailed 3D coupled microwave–CFD analyses or large-scale MD runs can take hours for a single parameter setting. That makes testing 5,000 combinations of power, flow rate, pipe diameter, and solvent formulation—or running real-time plant control—completely impossible directly.'
                )}
              </p>
              <div className="callout callout-emerald">
                {isEn ? (
                  <>
                    <strong>The surrogate solution:</strong> Carefully run the full FEM solver at just 20–100 representative design points (using Design of Experiments such as LHS), then train a fast mathematical or AI model on those input–output pairs. Once trained, the surrogate responds in{' '}
                    <strong>0.001 seconds (~10⁴–10⁶× faster)</strong>, unlocking instant inverse design across thousands of candidates and real-time digital twins.
                  </>
                ) : (
                  <>
                    <strong>サロゲートモデルの解決策：</strong>
                    まず代表的な 20〜100 通りの条件だけ本物の FEM を丁寧に計算（実験計画法：LHS 等）し、その入出力の関係を高速な数理・AI モデルに学習させます。
                    一度学習した代理モデルは <strong>0.001 秒（約 1 万〜100 万倍高速）</strong>で応答するため、数千通りの逆設計やデジタルツインが一瞬で実現します。
                  </>
                )}
              </div>
            </div>
          )}

          {level === 'intermediate' && (
            <div className="card">
              <h2>
                <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                {t(
                  '実験計画法（DOE / LHS）とアクティブ・サロゲート最適化',
                  'Design of Experiments (DoE / LHS) & Active Surrogate Optimization'
                )}
              </h2>
              <p>
                {isEn ? (
                  <>
                    Surrogate accuracy depends heavily on how the initial handful of FEM runs are placed across the design space (Design of Experiments, DoE). Because full-factorial grid search explodes exponentially with dimension (the curse of dimensionality), space-filling{' '}
                    <strong>Latin Hypercube Sampling (LHS)</strong> and <strong>Sobol quasi-random sequences</strong> with uniform 1D projections are standard.
                  </>
                ) : (
                  <>
                    サロゲートモデルの精度は、最初の少数 FEM 計算点を設計空間にどう配置するか（実験計画法：DOE）で大きく決まります。
                    単純な格子点配置（グリッドサーチ）は次元が増えると点数が爆発する（次元の呪い）ため、各軸への射影が均等になる<strong>ラテン超方格サンプリング（LHS）</strong>や <strong>Sobol 準乱数列</strong>が標準です。
                  </>
                )}
              </p>
              <SectionConceptDiagram id="surr-doe-active" />
              <MathBlock
                label={t(
                  'サロゲートに基づく多目的逆設計（目標温度達成＋温度ムラ最小化）',
                  'Surrogate-Based Multi-Objective Inverse Design (Target Temperature + Minimal Hot-Spot Spread)'
                )}
                tex="\mathbf{x}^* = \arg\min_{\mathbf{x} \in \mathcal{X}} \left[ \left(\hat{T}_{\mathrm{out}}(\mathbf{x}) - T_{\mathrm{target}}\right)^2 + w_{\Delta T}\,\hat{\Delta T}(\mathbf{x})^2 \right]"
                legend={[
                  {
                    symbol: '\\hat{T}_{\\mathrm{out}}, \\hat{\\Delta T}',
                    meaning: t(
                      'サロゲートモデルが数ミリ秒で予測する出口温度とホットスポット温度ムラ',
                      'Outlet temperature and hot-spot temperature spread predicted in milliseconds by the surrogate'
                    ),
                  },
                  {
                    symbol: 'w_{\\Delta T}',
                    meaning: t(
                      '品質均一性（過加熱防止）の優先重み。体験ラボでリアルタイムに調整可能',
                      'Priority weight on thermal uniformity (preventing overheating); adjustable live in the interactive lab'
                    ),
                  },
                ]}
              />
              <div className="callout callout-amber">
                {isEn ? (
                  <>
                    <strong>Golden rule (final verification loop):</strong> Always re-evaluate the surrogate-identified optimum{' '}
                    <strong>x*</strong> with the true high-fidelity FEM solver. If the discrepancy is large, append that point to the training set and retrain in an active surrogate optimization loop.
                  </>
                ) : (
                  <>
                    <strong>鉄則（最終検算ループ）：</strong>
                    サロゲートが見つけた最適点 <strong>x*</strong> は必ず元の高忠実度 FEM で 1 回再計算して検算し、誤差が大きければその点を教師データへ追加して再学習する「アクティブ・サロゲート最適化」を回します。
                  </>
                )}
              </div>
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h2>
                <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                {t(
                  'PINNs（PDE 残差制約）とニューラルオペレータ（FNO / DeepONet）',
                  'PINNs (PDE Residual Constraints) & Neural Operators (FNO / DeepONet)'
                )}
              </h2>
              <p>
                {isEn ? (
                  <>
                    Purely data-driven regression risks violating conservation laws (mass, energy) outside the training regime. Modern Scientific Machine Learning (SciML) centers on two pillars:{' '}
                    <strong>PINNs</strong> (Raissi et al., 2017; Lu et al., 2021), which embed governing PDEs directly into training, and{' '}
                    <strong>FNO</strong> (Li et al., 2020), which learns resolution-invariant operator mappings between function spaces to predict entire 2D/3D spatial fields.
                  </>
                ) : (
                  <>
                    純粋なデータ駆動回帰は学習データ外で物理法則（質量保存・エネルギー保存）を破るリスクがあります。
                    現代の科学機械学習（SciML）では、支配偏微分方程式を直接学習に組み込む <strong>PINNs</strong>（Raissi et al., 2017; Lu et al., 2021）と、
                    関数空間同士の作用素写像を学習して解像度非依存に 2D/3D 空間場全体を予測する <strong>FNO</strong>（Li et al., 2020）が 2 大潮流となっています。
                  </>
                )}
              </p>
              <MathBlock
                label={t('PINNs（Physics-Informed Neural Networks）の損失関数', 'Loss Function of Physics-Informed Neural Networks (PINNs)')}
                tex={
                  isEn
                    ? "\\mathcal{L}(\\theta) = \\underbrace{\\frac{1}{N_d}\\sum_{i=1}^{N_d} \\left|\\hat{u}_\\theta(\\mathbf{x}_i, t_i) - u_i^{\\mathrm{data}}\\right|^2}_{\\mathcal{L}_{\\mathrm{data}}\\text{ (observation / FEM data)}} + \\lambda_{\\mathrm{PDE}}\\underbrace{\\frac{1}{N_f}\\sum_{j=1}^{N_f} \\left|\\mathcal{N}[\\hat{u}_\\theta](\\mathbf{x}_j, t_j)\\right|^2}_{\\mathcal{L}_{\\mathrm{PDE}}\\text{ (Navier-Stokes / Maxwell residual)}} + \\lambda_{\\mathrm{BC}}\\mathcal{L}_{\\mathrm{BC/IC}}"
                    : "\\mathcal{L}(\\theta) = \\underbrace{\\frac{1}{N_d}\\sum_{i=1}^{N_d} \\left|\\hat{u}_\\theta(\\mathbf{x}_i, t_i) - u_i^{\\mathrm{data}}\\right|^2}_{\\mathcal{L}_{\\mathrm{data}}\\text{（観測・FEM教師データ）}} + \\lambda_{\\mathrm{PDE}}\\underbrace{\\frac{1}{N_f}\\sum_{j=1}^{N_f} \\left|\\mathcal{N}[\\hat{u}_\\theta](\\mathbf{x}_j, t_j)\\right|^2}_{\\mathcal{L}_{\\mathrm{PDE}}\\text{（Navier-Stokes / Maxwell 残差）}} + \\lambda_{\\mathrm{BC}}\\mathcal{L}_{\\mathrm{BC/IC}}"
                }
                legend={[
                  {
                    symbol: '\\mathcal{N}[\\hat{u}_\\theta]',
                    meaning: t(
                      '自動微分で評価する支配 PDE の残差演算子（厳密解なら 0）',
                      'Governing PDE residual operator evaluated via automatic differentiation (zero for exact solutions)'
                    ),
                  },
                  {
                    symbol: '\\lambda_{\\mathrm{PDE}}, \\lambda_{\\mathrm{BC}}',
                    meaning: t(
                      '物理制約と境界条件の重み係数（勾配病理を防ぐため NTK 適応重み付けや無次元化が重要）',
                      'Loss weights for physics and boundary terms (NTK adaptive weighting and nondimensionalization prevent gradient pathologies)'
                    ),
                  },
                ]}
              />
              <MathBlock
                label={t('FNO（Fourier Neural Operator）のフーリエ畳み込み層', 'Fourier Convolution Layer in FNO (Fourier Neural Operator)')}
                tex="v_{l+1}(\mathbf{x}) = \sigma\!\left( W v_l(\mathbf{x}) + \mathcal{F}^{-1}\!\left( R_\phi \cdot (\mathcal{F} v_l) \right)(\mathbf{x}) \right)"
                legend={[
                  {
                    symbol: '\\mathcal{F}, \\mathcal{F}^{-1}',
                    meaning: t(
                      '高速フーリエ変換（FFT）と逆変換。低〜中周波の支配モードに複素重み R_φ を掛けて大域結合を学習',
                      'Fast Fourier Transform (FFT) and inverse FFT; multiplies dominant low-to-mid modes by complex weights R_φ to learn global couplings'
                    ),
                  },
                ]}
              />
            </div>
          )}

          <DeepTheorySection level={level} chapters={SURROGATE_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'compare' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>
              {t(
                'マルチスケール統合パイプライン（ミクロ → FEM → サロゲート逆設計）',
                'Integrated Multiscale Pipeline (Microscale → FEM → Surrogate Inverse Design)'
              )}
            </h2>
            <div className="grid-3" style={{ marginTop: 12 }}>
              <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>{t('Step 1：ミクロ物性予測', 'Step 1: Microscale Property Prediction')}</strong>
                <br />
                {t(
                  'DFT / MD / COSMO-RS / MLIP で誘電率・粘度・拡散係数・反応障壁を算出。',
                  'Compute permittivity, viscosity, diffusivity, and reaction barriers with DFT / MD / COSMO-RS / MLIP.'
                )}
              </div>
              <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>{t('Step 2：高忠実度 FEM 計算', 'Step 2: High-Fidelity FEM Runs')}</strong>
                <br />
                {t(
                  'COMSOL 等で実験計画法（LHS 等）に基づく 10〜数百ケースの連成シミュレーションを実行。',
                  'Run 10 to a few hundred coupled simulations in COMSOL, etc., selected via DoE (LHS / Sobol).'
                )}
              </div>
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                <strong>{t('Step 3：サロゲート構築 ＆ 逆設計', 'Step 3: Surrogate Training & Inverse Design')}</strong>
                <br />
                {t(
                  'GPR / POD-ROM / PINNs / FNO で代理モデル化し、10⁴〜10⁶ 倍高速に最適条件探索・リアルタイム制御！',
                  'Build GPR / POD-ROM / PINN / FNO surrogates for 10⁴–10⁶× faster optimization and real-time control!'
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <h2>
              {t(
                '代表的なサロゲートモデル・科学機械学習（SciML）の比較',
                'Comparison of Representative Surrogate & Scientific ML (SciML) Methods'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('手法', 'Method')}</th>
                    <th>{t('仕組み', 'Mechanism')}</th>
                    <th>{t('長所・得意分野', 'Strengths & Best Domains')}</th>
                    <th>{t('主な注意点', 'Key Caveats')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('DACE Kriging / EGO（Sacks 1989; Jones 1998）', 'DACE Kriging / EGO (Sacks 1989; Jones 1998)')}</strong></td>
                    <td>
                      {t(
                        '空間相関ガウス過程（BLUP）で予測値と不確実性 s² を同時算出し EI を分枝限定で大域最大化',
                        'Spatially correlated Gaussian process (BLUP) outputs predictions and variance s², maximizing EI globally via branch-and-bound'
                      )}
                    </td>
                    <td>
                      {t(
                        '20〜100 点の少量決定論 FEM から高精度補間・LOO 残差診断・関数 ANOVA 要因分解が可能。',
                        'Accurate interpolation from just 20–100 deterministic FEM runs, with LOO diagnostics and functional ANOVA.'
                      )}
                    </td>
                    <td>
                      {t(
                        '高次元入力・終盤のサンプル密集による相関行列 R の悪条件化に注意。',
                        'Watch for high-D inputs and ill-conditioning of correlation matrix R as samples cluster near optima.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('マルチフィデリティ（Co-Kriging / MFMC：Kennedy 2000; Peherstorfer 2018）', 'Multi-Fidelity (Co-Kriging / MFMC: Kennedy 2000; Peherstorfer 2018)')}</strong></td>
                    <td>
                      {t(
                        '粗モデルと少数精モデルを自己回帰 z₂=ρz₁+δ₂ や制御変量で統計融合し高忠実度をループ内に保持',
                        'Statistically fuses cheap coarse models with sparse fine models via autoregressive z₂=ρz₁+δ₂ or control variates while keeping high fidelity in the loop'
                      )}
                    </td>
                    <td>
                      {t(
                        '精計算単独と同等精度を数分の 1〜数十倍高速に達成。MFMC は数学的に厳密不偏保証。',
                        'Matches fine-only accuracy at a fraction of the cost; MFMC is mathematically guaranteed unbiased.'
                      )}
                    </td>
                    <td>
                      {t(
                        '固定 ρ=1 は危険。低忠実度と高忠実度の相関 ρ₁ が低いと高速化条件（<1）を破る。',
                        'Fixing ρ=1 is dangerous; low cross-fidelity correlation ρ₁ breaks the variance-reduction condition (<1).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('射影ベース低次元化（PMOR：POD / BT / IRKA / DEIM：Benner 2015）', 'Projection-Based MOR (PMOR: POD / BT / IRKA / DEIM: Benner 2015)')}</strong></td>
                    <td>
                      {t(
                        '支配方程式を低次元部分空間へ Petrov–Galerkin 射影し、非線形項を DEIM で超低次元化',
                        'Petrov–Galerkin projection of governing PDEs onto reduced subspaces with DEIM hyper-reduction of nonlinear terms'
                      )}
                    </td>
                    <td>
                      {t(
                        '物理構造と H∞ 誤差上界・漸近安定性を保持しつつ 50〜30,000 倍の産業級高速化を実現。',
                        'Preserves physical structure, H∞ error bounds, and asymptotic stability at 50–30,000× industrial speedups.'
                      )}
                    </td>
                    <td>
                      {t(
                        '移流支配・衝撃波では特異値減衰が遅い（Kolmogorov n-幅）。局所基底は Grassmann 補間が必要。',
                        'Slow singular-value decay in advection/shock flows (Kolmogorov n-width); local bases need Grassmann interpolation.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('PINNs（Raissi 2019; Karniadakis 2021）', 'PINNs (Raissi 2019; Karniadakis 2021)')}</strong></td>
                    <td>
                      {t(
                        '自動微分で支配 PDE 残差と境界条件を損失関数に組み込むメッシュフリー NN',
                        'Mesh-free neural networks embedding autodiff PDE residuals and boundary conditions in the loss'
                      )}
                    </td>
                    <td>
                      {t(
                        'スパース・ノイズ混じりの実験計測からの逆問題（未知物性推定・圧力場復元）に無敵。',
                        'Unmatched for inverse problems from sparse, noisy experiments (parameter identification, hidden pressure reconstruction).'
                      )}
                    </td>
                    <td>
                      {t(
                        '高周波・多スケール問題ではスペクトルバイアスや勾配フロー病理（重み調整）に注意。',
                        'Prone to spectral bias and gradient-flow pathologies in high-frequency / multiscale regimes.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('ニューラルオペレータ（DeepONet / FNO：Lu 2021; Li 2021）', 'Neural Operators (DeepONet / FNO: Lu 2021; Li 2021)')}</strong></td>
                    <td>
                      {t(
                        'Branch/Trunk 内積や FFT フーリエ層で関数空間間の写像（物性場 → 解場全体）を直接学習',
                        'Learns function-space mappings (property field → full solution field) via Branch/Trunk inner products or FFT layers'
                      )}
                    </td>
                    <td>
                      {t(
                        '2D/3D 空間分布全体を数ミリ秒（440〜1,000 倍）で推論。解像度不変・ゼロショット超解像。',
                        'Infers entire 2D/3D fields in milliseconds (440–1,000× speedup); resolution-invariant with zero-shot super-resolution.'
                      )}
                    </td>
                    <td>
                      {t(
                        '事前学習に数百〜数千ケースのデータ生成コストが必要。分布外（W₂ 距離大）で誤差増大。',
                        'Requires hundreds to thousands of training simulations up front; errors grow out-of-distribution (large W₂ distance).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('MeshGraphNets（Pfaff 2021）', 'MeshGraphNets (Pfaff 2021)')}</strong></td>
                    <td>
                      {t(
                        '非構造 FEM メッシュ辺（E^M）と動的近接辺（E^W）を二重グラフ GNN でメッセージパッシング',
                        'Dual-graph GNN passing messages over unstructured FEM mesh edges (E^M) and dynamic proximity world edges (E^W)'
                      )}
                    </td>
                    <td>
                      {t(
                        '複雑 CAD 形状・接触・動的リメッシングを伴う実用 COMSOL/SU2/ArcSim を 11〜289 倍高速化。',
                        'Accelerates complex CAD, contact, and dynamic-remeshing COMSOL/SU2/ArcSim runs by 11–289×.'
                      )}
                    </td>
                    <td>
                      {t(
                        '長期ロールアウトの誤差蓄積を防ぐため学習時のノイズ注入（γ=0.1）や相対座標符号化が必須。',
                        'Requires training-time noise injection (γ=0.1) and relative-coordinate encoding to stabilize long rollouts.'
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
                '代表的なサロゲート・PMOR・マルチフィデリティ ソフトウェア一覧',
                'Representative Surrogate, PMOR & Multi-Fidelity Software'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('ソフトウェア / ライブラリ', 'Software / Library')}</th>
                    <th>{t('種別', 'Type')}</th>
                    <th>{t('主な対応手法・特徴', 'Supported Methods & Highlights')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>SMT (Surrogate Modeling Toolbox) / Emukit / BoTorch</strong></td>
                    <td>{t('無償 (OSS / Python)', 'Free (OSS / Python)')}</td>
                    <td>
                      {t(
                        'Kriging・EGO・自己回帰 Co-Kriging・マルチフィデリティ最適化・ベイズ求積の定番実装。',
                        'Go-to implementations for Kriging, EGO, autoregressive Co-Kriging, multi-fidelity optimization, and Bayesian quadrature.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>pyMOR / RBniCS / OpenMDAO</strong></td>
                    <td>{t('無償 (OSS / Python)', 'Free (OSS / Python)')}</td>
                    <td>
                      {t(
                        'Benner et al. (2015) 系統の POD・Greedy RB・DEIM・IRKA・BT および複合領域最適化フレームワーク。',
                        'POD, Greedy RB, DEIM, IRKA, and Balanced Truncation (Benner et al., 2015) plus multidisciplinary design optimization.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('DeepXDE / NVIDIA PhysicsNeMo (旧 Modulus) / NeuralOperator', 'DeepXDE / NVIDIA PhysicsNeMo (formerly Modulus) / NeuralOperator')}</strong></td>
                    <td>{t('無償 (OSS)', 'Free (OSS)')}</td>
                    <td>
                      {t(
                        'PINNs・DeepONet・FNO・MeshGraphNets などの科学機械学習（SciML）を GPU 並列で訓練・推論。',
                        'GPU-parallel training and inference for PINNs, DeepONet, FNO, MeshGraphNets, and broader SciML architectures.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>COMSOL Multiphysics (Surrogate Models / ROM) / Ansys Twin Builder</strong></td>
                    <td>{t('有償 (商用)', 'Paid (Commercial)')}</td>
                    <td>
                      {t(
                        'FEM モデルから直接 DNN / GPR / POD-ROM サロゲートを生成し、スタンドアロン・デジタルツインへ展開。',
                        'Generates DNN / GPR / POD-ROM surrogates directly from FEM models and deploys standalone digital twins.'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection
          title={t('サロゲートモデル理解度クイズ', 'Surrogate Modeling Quiz')}
          questions={surrQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="surrogate" />

      <ReferenceList topic="surrogate" />
    </GlossaryScope>
  );
};
