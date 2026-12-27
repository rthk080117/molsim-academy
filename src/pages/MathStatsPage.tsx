import React, { useState } from 'react';
import { Sigma, FlaskConical, BookOpen, HelpCircle, Table2, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathStatsSimulator } from '../components/MathStatsSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { MATH_STATS_DEEP_THEORY } from '../data/deepTheory/mathStatsTheory';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface MathStatsPageProps {
  level: DifficultyLevel;
}

type MathTab = 'sim' | 'workflow' | 'theory' | 'map' | 'quiz';

export const MathStatsPage: React.FC<MathStatsPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MathTab>('sim');
  const { isEn, t } = useLanguage();
  const mathQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'math');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Sigma size={14} /> Foundations of Calculus · Linear Algebra · Optimization · Probability &amp; Statistics
        </div>
        <h1>
          {t(
            'シミュレーションのための基礎数学・最適化 ＆ 統計学',
            'Foundational Mathematics, Optimization & Statistics for Simulation'
          )}
        </h1>
        {isEn ? (
          <p>
            A foundational lab for building intuition through interactive experiments in the shared mathematical language uniting DFT, MD, Monte Carlo, COSMO, FEM, Machine Learning, and PIML:{' '}
            <strong>calculus &amp; gradients, linear algebra &amp; eigenvalues, simulation optimization (BFGS / FIRE / Adam / SA / BO / KKT), probability &amp; Bayesian statistics, and autocorrelation &amp; FFT</strong>.
          </p>
        ) : (
          <p>
            DFT・MD・モンテカルロ・COSMO・FEM・機械学習・PIML を貫く共通言語である
            <strong>「微積分・勾配」「線形代数・固有値」「シミュレーションの最適化手法（BFGS / FIRE / Adam / SA / BO / KKT）」「確率・ベイズ統計」「自己相関・FFT」</strong>を、
            各シミュレーションでの具体的な使い道と対話実験で直感的に身につける土台ラボです。
          </p>
        )}
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t('体験ラボ（微積・最適化5手法・統計・FFT）', 'Interactive Lab (Calculus · 5 Optimizers · Stats · FFT)')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t('実装体験（無次元化→勾配→最適化実行）', 'Workflow Lab (Nondim → Gradients → Optimize)')}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory Guide (Level-Adaptive)')}
        </button>
        <button className={`sub-tab ${tab === 'map' ? 'active' : ''}`} onClick={() => setTab('map')}>
          <Table2 size={16} /> {t('手法別「必要な数学」早見表', 'Math-by-Method Quick Map')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${mathQuizzes.length} Qs)` : `理解度クイズ (${mathQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <MathStatsSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="math" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="math" />
          <DeepTheorySection level={level} chapters={MATH_STATS_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'map' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            {t(
              'どのシミュレーションで「どの数学・統計」が必須になるか早見表',
              'Quick Reference: Which Math & Statistics Each Simulation Requires'
            )}
          </h2>
          <p className="text-secondary" style={{ fontSize: '0.86rem', margin: 0 }}>
            {t(
              'すべてを完璧に覚えてから進む必要はありません。自分が学びたいシミュレーションの行を見て、関係する数学だけを重点的に押さえるのが最も効率的です。',
              'You do not need to master everything upfront. Look up the row for the simulation method you want to study and focus on the essential math for that domain.'
            )}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>{t('シミュレーション分野', 'Simulation Domain')}</th>
                  <th>{t('最重要の数学（コア）', 'Core Mathematics')}</th>
                  <th>{t('統計・数値解析の必須ポイント', 'Key Statistics & Numerical Analysis')}</th>
                  <th>{t('具体的にどこへ登場するか', 'Where It Appears in Practice')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>{t('DFT（量子化学）', 'DFT (Quantum Chemistry)')}</strong></td>
                  <td>{t('固有値問題・変分原理・FFT', 'Eigenvalue problems, variational principle, FFT')}</td>
                  <td>{t('エルミート行列対角化・密度混合の収束判定', 'Hermitian diagonalization, density-mixing convergence')}</td>
                  <td>{t('Kohn-Sham 方程式 Hψ=εψ、平面波基底展開', 'Kohn–Sham equations Hψ = εψ, plane-wave expansions')}</td>
                </tr>
                <tr>
                  <td><strong>{t('MD（分子動力学）', 'MD (Molecular Dynamics)')}</strong></td>
                  <td>{t('偏微分（力 F=−∇U）・常微分方程式', 'Partial derivatives (F = −∇U), ODEs')}</td>
                  <td>{t('速度 Verlet 積分・自己相関時間 τ・ブロック平均', 'Velocity Verlet, autocorrelation time τ, block averaging')}</td>
                  <td>{t('運動方程式の安定積分、拡散係数・粘度の統計誤差評価', 'Symplectic integration, error bars for diffusivity & viscosity')}</td>
                </tr>
                <tr>
                  <td><strong>MC / GCMC</strong></td>
                  <td>{t('確率論・マルコフ連鎖', 'Probability theory, Markov chains')}</td>
                  <td>{t('ボルツマン分布・詳細釣り合い・バーンイン判定', 'Boltzmann distribution, detailed balance, burn-in checks')}</td>
                  <td>{t('Metropolis 採択確率、吸着等温線の統計収束', 'Metropolis acceptance rules, adsorption isotherm convergence')}</td>
                </tr>
                <tr>
                  <td><strong>COSMO-RS / SAC</strong></td>
                  <td>{t('統計熱力学・非線形連立方程式', 'Statistical thermodynamics, nonlinear systems')}</td>
                  <td>{t('分配関数・化学ポテンシャルの自己無撞着反復', 'Partition functions, self-consistent potential iteration')}</td>
                  <td>{t('σ-profile からの σ-ポテンシャルと活量係数 γ 算出', 'Computing σ-potentials and activity coefficients γ from σ-profiles')}</td>
                </tr>
                <tr>
                  <td><strong>{t('FEM（CFD・マイクロ波）', 'FEM (CFD & Microwave)')}</strong></td>
                  <td>{t('ベクトル解析（div/curl/∇²）・弱形式', 'Vector calculus (div/curl/∇²), weak formulations')}</td>
                  <td>{t('疎行列連立一次方程式・条件数 κ(A)・メッシュ収束', 'Sparse linear systems, condition number κ(A), mesh convergence')}</td>
                  <td>{t('ガラーキン離散化 K u = f、直接法/GMRES ソルバー', 'Galerkin discretization Ku = f, direct & GMRES solvers')}</td>
                </tr>
                <tr>
                  <td><strong>{t('機械学習 / MI', 'Machine Learning / MI')}</strong></td>
                  <td>{t('線形代数・偏微分・凸最適化', 'Linear algebra, partial derivatives, convex optimization')}</td>
                  <td>{t('交差検証・MAP推定（L1/L2）・ベイズ推論・PCA/SVD', 'Cross-validation, MAP (L1/L2), Bayesian inference, PCA/SVD')}</td>
                  <td>{t('正則化回帰、ガウス過程の不確実性、ベイズ最適化', 'Regularized regression, GP uncertainty, Bayesian optimization')}</td>
                </tr>
                <tr>
                  <td><strong>MLIP / PIML</strong></td>
                  <td>{t('自動微分（AD）・群対称性・PDE 残差', 'Autodiff (AD), group equivariance, PDE residuals')}</td>
                  <td>{t('スペクトルバイアス対策・L1 スパース回帰（SINDy）', 'Mitigating spectral bias, L1 sparse regression (SINDy)')}</td>
                  <td>{t('力 F=−∇E の自動微分、HNN 正準方程式、PINN 損失', 'Autodiff forces F = −∇E, HNN Hamiltonians, PINN losses')}</td>
                </tr>
                <tr>
                  <td><strong>{t('構造最適化・逆設計（横断）', 'Geometry Opt. & Inverse Design')}</strong></td>
                  <td>{t('準ニュートン法（BFGS/L-BFGS）・FIRE・KKT 条件', 'Quasi-Newton (BFGS/L-BFGS), FIRE, KKT conditions')}</td>
                  <td>{t('AdamW・焼きなまし法（SA）・ベイズ最適化（EGO）・信頼領域法', 'AdamW, Simulated Annealing (SA), Bayesian Opt. (EGO), trust regions')}</td>
                  <td>{t('DFT/NEB 構造緩和、NN 訓練、多峰性探索、FEM/MI 黒箱最適化', 'DFT/NEB relaxation, NN training, multimodal & black-box FEM/MI opt.')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection questions={mathQuizzes} />}

      <MultiscaleBridgeNav current="math" />
      <ReferenceList topic="math" />
    </GlossaryScope>
  );
};
