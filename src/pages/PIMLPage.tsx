import React, { useState } from 'react';
import { Atom, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { PIMLSimulator } from '../components/PIMLSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { PIML_DEEP_THEORY } from '../data/deepTheory/pimlTheory';
import { QuizSection } from '../components/QuizSection';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { ReferenceList } from '../components/ReferenceList';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface PIMLPageProps {
  level: DifficultyLevel;
}

type PIMLTab = 'sim' | 'workflow' | 'theory' | 'guide' | 'quiz';

export const PIMLPage: React.FC<PIMLPageProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<PIMLTab>('sim');
  const pimlQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'piml');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Atom size={14} /> Advanced Module · Physics-Informed Machine Learning (Lagaris 1998 / PINNs / Gradient Pathologies / HNN / SINDy / PI-DeepONet)
        </div>
        <h1>
          {t(
            'Physics-Informed 機械学習（PIML：物理法則×AI 融合）',
            'Physics-Informed Machine Learning (PIML: Physics × AI Fusion)'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Tracing from the 1998 <strong>Lagaris Hard-BC trial-function formulation</strong> through{' '}
              <strong>PINNs</strong>, <strong>gradient-pathology remedies (LR Annealing / Modified MLP / streamfunction formulation)</strong>,{' '}
              <strong>Hamiltonian NNs</strong>, <strong>SINDy (automated governing-equation discovery)</strong>, and{' '}
              <strong>PI-DeepONet / B-PINNs</strong>, master the theory, library ecosystem, and interactive lab grounded in 5 core primary papers and related literature.
            </>
          ) : (
            <>
              1998 年の <strong>Lagaris Hard-BC 試行関数</strong>を原点に、
              <strong>PINNs</strong>・<strong>勾配病理対策（LR Annealing / 修正 MLP / 流関数定式化）</strong>・
              <strong>Hamiltonian NN</strong>・<strong>SINDy（支配方程式自動発見）</strong>・<strong>PI-DeepONet / B-PINNs</strong> まで、
              共有原著 PDF 5 報＋関連文献に基づく理論・ライブラリ比較・体験ラボで体系的に学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t(
            '体験ラボ（PINN 勾配病理・HNN 摩擦限界・SINDy）',
            'Interactive Lab (PINN Gradient Pathology / HNN Friction / SINDy)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t(
            '実装体験（課題→物理制約/病理対策→外挿検証）',
            'Workflow Lab (Problem → Physics Constraints/Remedies → Extrapolation)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory & Principles (Level-Synced)')}
        </button>
        <button className={`sub-tab ${tab === 'guide' ? 'active' : ''}`} onClick={() => setTab('guide')}>
          <Layers size={16} /> {t('使い分け・落とし穴・ソフト比較', 'Method Guide, Pitfalls & Software')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${pimlQuizzes.length})` : `理解度クイズ (${pimlQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <PIMLSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="piml" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="piml" />
          <DeepTheorySection level={level} chapters={PIML_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'guide' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t('PIML 実践選定マトリクス：問題設定ごとのベストチョイス', 'Practical PIML Selection Matrix: Best Choice by Problem Setting')}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('抱えている課題・データ状況', 'Problem & Data Regime')}</th>
                    <th>{t('第一選択の PIML 手法', 'First-Choice PIML Method')}</th>
                    <th>{t('理由と注意点', 'Rationale & Caveats')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      {t(
                        '支配 PDE は既知、実験センサー点が疎＆一部物理量（圧力等）が未計測',
                        'Governing PDE is known; experimental sensors are sparse and some fields (e.g., pressure) are unmeasured'
                      )}
                    </td>
                    <td><strong>PINNs / B-PINNs</strong></td>
                    <td>
                      {t(
                        '自動微分 PDE 残差で未計測場を再構成。ノイズが大きい場合は B-PINNs（HMC 推奨）で不確実性 UQ。',
                        'Reconstructs hidden fields via autodiff PDE residuals. Under heavy noise, use B-PINNs (HMC recommended) for uncertainty quantification.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        'PINN の境界条件が守られない・高周波で誤差が 10% 超に崩壊する',
                        'PINN violates boundary conditions or collapses (>10% error) at high frequencies'
                      )}
                    </td>
                    <td>
                      <strong>
                        {t(
                          'Hard-BC (Lagaris 1998) / LR Annealing＋修正 MLP (Wang 2021)',
                          'Hard-BC (Lagaris 1998) / LR Annealing + Modified MLP (Wang 2021)'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'O(C⁴) 勾配不均衡が原因。境界条件を構造埋込するか動的勾配重み＋ゲーティング MLP で 50–100 倍改善。',
                        'Caused by O(C⁴) gradient imbalance. Hard-encoding BCs or using dynamic gradient weights + gated MLP improves accuracy 50–100×.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '境界条件や物性場を何千通りも変えてリアルタイム予測したい',
                        'Need real-time predictions across thousands of boundary conditions or property fields'
                      )}
                    </td>
                    <td><strong>PI-DeepONet / FNO</strong></td>
                    <td>
                      {t(
                        '関数空間作用素を学習。PI-DeepONet なら教師データなし／極少で物理整合なミリ秒級推論。',
                        'Learns operators between function spaces. PI-DeepONet delivers physics-consistent millisecond inference with little or no labeled data.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '分子・力学系の長時間軌道でエネルギー保存・時間可逆性が必須',
                        'Long-horizon molecular or dynamical trajectories requiring energy conservation and time reversibility'
                      )}
                    </td>
                    <td><strong>{t('Hamiltonian NN / 等変 MLIP', 'Hamiltonian NN / Equivariant MLIP')}</strong></td>
                    <td>
                      {t(
                        '帰納バイアスで厳密保存。ただし実系の摩擦・散逸がある場合は HNN 単独では不可（散逸項と併用）。',
                        'Enforces exact conservation via inductive bias. Cannot model friction/dissipation alone—pair with dissipative terms for real damped systems.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '現象の支配方程式そのものが未知（数式モデルをデータから抽出したい）',
                        'Governing equations themselves are unknown (need symbolic equations from data)'
                      )}
                    </td>
                    <td><strong>{t('SINDy（STLSQ / L1 スパース回帰）', 'SINDy (STLSQ / L1 Sparse Regression)')}</strong></td>
                    <td>
                      {t(
                        '候補ライブラリから真の活性項のみ抽出。全変動微分によるノイズ除去とスロー多様体「外」の軌道確保が必須。',
                        'Selects only active terms from a candidate library. Requires TVR denoising differentiation and off-manifold transient trajectories.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '形状・境界条件・物性がすべて既知で 1 回だけ高精度順解析したい',
                        'Geometry, BCs, and properties are all known and only a single high-accuracy forward solve is needed'
                      )}
                    </td>
                    <td><strong>{t('古典 FEM / COMSOL', 'Classical FEM / COMSOL')}</strong></td>
                    <td>
                      {t(
                        'Raissi (2019)・Cuomo (2022) が明記する通り、成熟した順解析では依然として古典 FEM が最速・最高精度。',
                        'As emphasized by Raissi (2019) and Cuomo (2022), mature classical FEM remains fastest and most accurate for single forward solves.'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t(
                '原著論文で実証された 5 大落とし穴と処方箋（共有 PDF 根拠）',
                'Key Pitfalls & Proven Remedies from Primary Papers'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('典型的な失敗パターン', 'Typical Failure Mode')}</th>
                    <th>{t('原著での定量証拠', 'Quantitative Evidence in Literature')}</th>
                    <th>{t('確立された処方箋', 'Established Remedy')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong>
                        {t(
                          '非圧縮流体 (u, v, p) のソフト連続式が全滅',
                          'Soft Continuity Constraint Fails Catastrophically for Incompressible (u, v, p)'
                        )}
                      </strong>
                    </td>
                    <td>
                      {isEn ? (
                        <>
                          Wang et al. (2021, Sec. 3.5): 2D lid-driven cavity at Re=100 yields <strong>74.8–78.4% error</strong> across all M1–M4 variants
                        </>
                      ) : (
                        <>
                          Wang et al. (2021, Sec. 3.5)：2D キャビティ流れ Re=100 で M1〜M4 すべて <strong>74.8–78.4% 誤差</strong>
                        </>
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>
                          Use streamfunction formulation <code>(u, v) = (∂ψ/∂y, −∂ψ/∂x)</code> to satisfy ∇·u ≡ 0 hard → error drops to <strong>3.42%</strong>
                        </>
                      ) : (
                        <>
                          流関数定式化 <code>(u, v) = (∂ψ/∂y, −∂ψ/∂x)</code> で ∇·u ≡ 0 をハード満足 → <strong>3.42% へ激減</strong>
                        </>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>
                        {t(
                          '初期条件点 N₀ 不足＆時間因果性の崩壊',
                          'Insufficient Initial-Condition Points N₀ & Breakdown of Temporal Causality'
                        )}
                      </strong>
                    </td>
                    <td>
                      {isEn ? (
                        <>
                          Cuomo et al. (2022, Table 2): in 1D NLS, doubling N_b barely helps (0.025→0.024), whereas doubling N₀ gives a <strong>4× improvement (0.007)</strong>
                        </>
                      ) : (
                        <>
                          Cuomo et al. (2022, Table 2)：1D NLS で N_b 倍増は不変（0.025→0.024）だが、N₀ 倍増で <strong>4 倍改善（0.007）</strong>
                        </>
                      )}
                    </td>
                    <td>
                      {t(
                        '境界点より初期条件点と初期時間域を密に配置し、因果重み付け・時間分割（Seq2Seq）を導入',
                        'Sample initial conditions and early times more densely than boundaries; introduce causal weighting or time-marching (Seq2Seq)'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>
                        {t(
                          'Adam のみ・未正規化座標での学習停滞',
                          'Training Stagnation with Adam-Only Optimization & Unnormalized Coordinates'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'Cuomo et al. (2022, Sec. 2.2–2.3)：非無次元座標は tanh 飽和、Adam 単独は残差の微細収束が鈍化',
                        'Cuomo et al. (2022, Sec. 2.2–2.3): unscaled coordinates saturate tanh activations, and Adam alone stalls during fine residual convergence'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>
                          Normalize coordinates to [0, 1] and adopt two-stage optimization:{' '}
                          <strong>Adam (global exploration) → L-BFGS-B (second-order refinement)</strong>
                        </>
                      ) : (
                        <>
                          座標を [0, 1] へ無次元化し、<strong>Adam（大域探索）→ L-BFGS-B（2 次収束）</strong>の 2 段階最適化を標準化
                        </>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>
                        {t(
                          '摩擦・散逸系＆正準座標未知系への HNN 誤適用',
                          'Misapplying HNNs to Dissipative Systems or Unknown Canonical Coordinates'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'Greydanus et al. (2019, p. 5)：実振り子の微小摩擦減衰を HNN は表現不可。また正準運動量 p が非自明な系や潜在空間での H→0 崩壊に注意',
                        'Greydanus et al. (2019, p. 5): HNN cannot capture slight frictional decay in a real pendulum; beware non-trivial canonical momenta p and H→0 collapse in latent spaces'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>
                          Use <strong>Dissipative / Port-Hamiltonian NNs</strong> for damped systems, and <strong>Lagrangian NNs (LNN)</strong> + symplectic integrators when only generalized coordinates are observed
                        </>
                      ) : (
                        <>
                          散逸系は <strong>Dissipative / Port-Hamiltonian NN</strong>、一般化座標のみの系は <strong>Lagrangian NN（LNN）</strong>＋シンプレクティック積分器を採用
                        </>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>
                        {t(
                          'SINDy の微分ノイズ増幅・過渡軌道不足・座標依存',
                          'SINDy Derivative Noise Amplification, Missing Transients & Coordinate Dependence'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'Brunton et al. (2016, p. 3936–3937)：単純有限差分はノイズを大幅増幅し偽高次項を生成。スロー多様体上のデータのみだと誤った 3 次項を同定',
                        'Brunton et al. (2016, pp. 3936–3937): naive finite differences amplify noise into spurious higher-order terms; slow-manifold-only data yields wrong cubic terms'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>
                          Use <strong>Total-Variation Regularized Differentiation (TVR)</strong> or Weak SINDy, incorporating off-manifold transients, POD coordinates, and control inputs (SINDYc)
                        </>
                      ) : (
                        <>
                          <strong>全変動正則化微分（TVR）</strong>または弱形式 SINDy を用い、多様体外の過渡軌道・POD・制御入力拡張（SINDYc）を組込む
                        </>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <strong>
                        {t(
                          'Hard-BC の複雑形状限界＆PINN の理論誤差保証不足',
                          'Complex-Geometry Limits of Hard-BC & Lack of A Priori Error Bounds in PINNs'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'Lagaris (1998) / Cuomo (2022)：複雑非構造形状では距離関数 F の解析構成が困難。また PINN 損失が 10⁻⁵ でも真解から乖離する恐れ',
                        'Lagaris (1998) / Cuomo (2022): analytical distance functions F are hard to construct on complex domains; a PINN loss of 10⁻⁵ can still deviate from the true solution'
                      )}
                    </td>
                    <td>
                      {t(
                        '単純境界・流関数は Hard-BC、複雑形状は Soft-BC＋LR Annealing。低次元順問題は FEM を優先し、PINN は必ず独立検証データで検算',
                        'Use Hard-BC for simple domains/streamfunctions and Soft-BC + LR Annealing for complex geometries; prefer FEM for low-D forward solves and always validate PINNs on independent test data'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t(
                '主要 PIML ソフトウェア・フレームワーク比較（Cuomo et al., 2022 Table 3 準拠）',
                'Major PIML Software & Frameworks (Adapted from Cuomo et al., 2022 Table 3)'
              )}
            </h2>
            <p className="text-secondary" style={{ margin: 0, fontSize: '0.86rem' }}>
              {t(
                'Cuomo ら（2022, Sec. 5, Table 3）が整理した 13 種の科学機械学習ライブラリから、研究・実務で特に採用実績の高い代表 8 フレームワークを比較します。',
                'Comparing 8 widely adopted frameworks from the 13 scientific machine learning libraries surveyed in Cuomo et al. (2022, Sec. 5, Table 3).'
              )}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('ライブラリ名', 'Library')}</th>
                    <th>{t('基盤バックエンド / ライセンス', 'Backend / License')}</th>
                    <th>{t('主な強み・特徴（Cuomo 2022 Table 3）', 'Key Strengths & Features (Cuomo 2022 Table 3)')}</th>
                    <th>{t('向いている用途', 'Best Suited For')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>DeepXDE</strong></td>
                    <td>PyTorch / TensorFlow / JAX / Paddle (Apache-2.0)</td>
                    <td>
                      {t(
                        '残差ベース適応リサンプリング（RAR）、CSG 複雑形状定義、PINN＋DeepONet 統合',
                        'Residual-based adaptive refinement (RAR), CSG geometry definitions, unified PINN + DeepONet support'
                      )}
                    </td>
                    <td>
                      {t(
                        '学術研究・教育・順問題＆逆問題の第一選択',
                        'First choice for academic research, education, and forward/inverse problems'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('NVIDIA Modulus（旧 SimNet）', 'NVIDIA Modulus (formerly SimNet)')}</strong></td>
                    <td>PyTorch / CUDA (Apache-2.0)</td>
                    <td>
                      {t(
                        'マルチ GPU 分散学習、積分連続性損失、グローバル LR Annealing、CAD/STL 直接読込',
                        'Multi-GPU distributed training, integral continuity losses, global LR annealing, direct CAD/STL import'
                      )}
                    </td>
                    <td>
                      {t(
                        '産業規模 3D CFD・熱流体デジタルツイン',
                        'Industrial-scale 3D CFD and thermo-fluid digital twins'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>NeuroDiffEq</strong></td>
                    <td>PyTorch (MIT)</td>
                    <td>
                      {isEn ? (
                        <>
                          Built-in <strong>Lagaris (1998)-style Hard-BC (PCNN)</strong> with concise ODE/PDE specification
                        </>
                      ) : (
                        <>
                          <strong>Lagaris (1998) 流の Hard-BC（PCNN）</strong>を標準実装、簡潔な ODE/PDE 記述
                        </>
                      )}
                    </td>
                    <td>
                      {t(
                        '境界条件を厳密満足させたい ODE / 単純形状 PDE',
                        'ODEs and simple-geometry PDEs requiring exact boundary satisfaction'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>NeuralPDE.jl</strong></td>
                    <td>Julia / SciML (MIT)</td>
                    <td>
                      {t(
                        '記号 PDE 定義（ModelingToolkit.jl）から自動で PINN / B-PINN / 最適化器（L-BFGS 等）へ接続',
                        'Automatically lowers symbolic PDEs (ModelingToolkit.jl) to PINNs / B-PINNs and optimizers (L-BFGS, etc.)'
                      )}
                    </td>
                    <td>
                      {t(
                        'Julia による高速微分方程式×SciML 統合研究',
                        'High-performance differential equations × SciML research in Julia'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>TensorDiffEq</strong></td>
                    <td>TensorFlow 2 (MIT)</td>
                    <td>
                      {t(
                        '自己適応型コロケーション重み（Self-Adaptive PINNs）による硬い PDE の自動バランス学習',
                        'Self-Adaptive PINN collocation weights for automatic loss balancing on stiff PDEs'
                      )}
                    </td>
                    <td>
                      {t(
                        '勾配病理が厳しい硬直 PDE・逆問題',
                        'Stiff PDEs and inverse problems with severe gradient pathologies'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>SciANN</strong></td>
                    <td>Keras / TensorFlow (MIT)</td>
                    <td>
                      {t(
                        '高レベル機能 API で物理法則を直感的に記述（固体力学・地震波動解析で実績豊富）',
                        'High-level functional API for intuitive physics encoding (proven in solid mechanics & seismology)'
                      )}
                    </td>
                    <td>
                      {t(
                        'Keras 経験者によるプロトタイピング',
                        'Rapid prototyping for Keras users'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>PySINDy</strong></td>
                    <td>Python / scikit-learn (MIT)</td>
                    <td>
                      {t(
                        'Brunton らの公式 OSS。STLSQ・SR3・弱形式 SINDy・全変動微分（TVR）を標準搭載',
                        'Official OSS from Brunton et al.; includes STLSQ, SR3, Weak SINDy, and TVR differentiation'
                      )}
                    </td>
                    <td>
                      {t(
                        '時系列・実験データからの支配 ODE/PDE 自動発見',
                        'Automated ODE/PDE discovery from time-series and experimental data'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>GPyTorch / Neural Tangents</strong></td>
                    <td>PyTorch / JAX (MIT / Apache-2.0)</td>
                    <td>
                      {t(
                        'GPU 高速ガウス過程（GPyTorch）と無限幅極限 NTK 解析（Neural Tangents）',
                        'GPU-accelerated Gaussian processes (GPyTorch) and infinite-width NTK analysis (Neural Tangents)'
                      )}
                    </td>
                    <td>
                      {t(
                        'ベイズ不確実性定量化・PINN 収束理論診断',
                        'Bayesian uncertainty quantification & theoretical PINN convergence diagnostics'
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
          title={t(
            'Physics-Informed 機械学習（PIML）理解度クイズ',
            'Physics-Informed Machine Learning (PIML) Quiz'
          )}
          questions={pimlQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="piml" />

      <ReferenceList topic="piml" />
    </GlossaryScope>
  );
};
