import React, { useState } from 'react';
import { Dices, FlaskConical, BookOpen, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { MCSimulator } from '../components/MCSimulator';
import { GCMCSimulator } from '../components/GCMCSimulator';
import { GillespieSimulator } from '../components/GillespieSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { MC_DEEP_THEORY } from '../data/deepTheory/mcTheory';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface MCPageProps {
  level: DifficultyLevel;
}

type MCTab = 'sim' | 'gcmc' | 'gillespie' | 'workflow' | 'theory' | 'quiz';

export const MCPage: React.FC<MCPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MCTab>('sim');
  const { isEn, t } = useLanguage();
  const mcQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'mc');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Dices size={14} /> Markov Chain Monte Carlo · Statistical Mechanics
        </div>
        <h1>
          {t(
            'モンテカルロ法（MC）と Metropolis サンプリング',
            'Monte Carlo (MC) Methods & Metropolis Sampling'
          )}
        </h1>
        <p>
          {t(
            '運動方程式で時間を追うMDとは異なり、乱数による試行遷移とボルツマン分布に基づく採択判定を用いて、熱平衡状態の統計平均・相転移・多孔体へのガス吸着（GCMC）を効率よく計算する手法です。',
            'Unlike MD, which integrates equations of motion in time, Monte Carlo uses random trial moves and Boltzmann acceptance criteria to efficiently compute equilibrium statistical averages, phase transitions, and gas adsorption in porous materials (GCMC).'
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> {t('① 2D イジング相転移', '① 2D Ising Phase Transition')}
        </button>
        <button className={`sub-tab ${tab === 'gcmc' ? 'active' : ''}`} onClick={() => setTab('gcmc')}>
          <FlaskConical size={16} /> {t('② GCMC 多孔体ガス吸着', '② GCMC Porous Adsorption')}
        </button>
        <button className={`sub-tab ${tab === 'gillespie' ? 'active' : ''}`} onClick={() => setTab('gillespie')}>
          <FlaskConical size={16} /> {t('③ Gillespie / kMC 確率反応', '③ Gillespie / kMC Stochastic Kinetics')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> {t('④ 実装体験（設定→採択率→バーンイン→統計）', '④ Workflow Lab (Setup → Acceptance → Burn-in → Stats)')}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory Guide (Level-Adaptive)')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> {t('理解度クイズ', 'Quiz')}
        </button>
      </div>

      {tab === 'sim' && <MCSimulator level={level} />}
      {tab === 'gcmc' && <GCMCSimulator level={level} />}
      {tab === 'gillespie' && <GillespieSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="mc" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="mc" />
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner')}</span>{' '}
                {t(
                  'なぜ「エネルギーが少し上がる動き」もわざと採用するの？',
                  'Why Do We Intentionally Accept Moves That Increase Energy?'
                )}
              </h2>
              {isEn ? (
                <p>
                  If you only accepted moves that lower energy, the system would get trapped in the nearest shallow valley (local minimum), effectively frozen at absolute zero (0 K).
                  Real molecules and magnets experience thermal fluctuations proportional to temperature <MathInline tex="T" />, so the key insight of the Metropolis algorithm is to{' '}
                  <strong>accept uphill moves with a finite probability that grows with temperature</strong>.
                </p>
              ) : (
                <p>
                  もしエネルギーが下がる動きだけを採用すると、系は近くの浅い谷（局所解）に閉じ込められ、絶対零度（0 K）の凍った状態にしかなりません。
                  現実の分子や磁石は温度 <MathInline tex="T" /> に応じた熱ゆらぎを持っているため、
                  <strong>「エネルギーが上がってしまう動きでも、温度が高いほど一定の確率で受け入れる」</strong>のが Metropolis 法の最大のコツです。
                </p>
              )}
              <SectionConceptDiagram id="mc-metropolis-uphill" />
              <div className="callout callout-emerald">
                {isEn ? (
                  <>
                    <strong>MC vs. MD:</strong> Although MC has no physical clock, its decisive strength is freedom to design non-physical trial jumps—such as swapping atom identities or teleporting gas molecules directly into zeolite/MOF pores (GCMC)—that would take prohibitively long to occur in MD.
                  </>
                ) : (
                  <>
                    <strong>MDとの使い分け：</strong> MCは「時間」の概念がない代わりに、原子の入れ替えやゼオライト孔内への分子のワープ挿入（GCMC）など、
                    MDでは起こりにくい非物理的な大ジャンプを自由に設計できるのが圧倒的な強みです。
                  </>
                )}
              </div>
            </div>
          )}

          {level === 'intermediate' && (
            <div className="card">
              <h2>
                <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate')}</span>{' '}
                {t('2D イジングモデルと Metropolis 採択規則', '2D Ising Model & Metropolis Acceptance Rule')}
              </h2>
              {isEn ? (
                <p>
                  The Hamiltonian of the 2D Ising model, in which lattice spins <MathInline tex="s_i \in \{-1, +1\}" /> interact with nearest neighbors, is given by (Kotze, 2008):
                </p>
              ) : (
                <p>
                  格子点上のスピン <MathInline tex="s_i \in \{-1, +1\}" /> が隣接スピンと相互作用する 2 次元イジングモデルのハミルトニアンは次式で表されます（Kotze, 2008）。
                </p>
              )}
              <MathBlock
                label={t('2D イジングモデルのエネルギーと Metropolis 採択確率', '2D Ising Hamiltonian & Metropolis Acceptance Probability')}
                tex="E = -J \sum_{\langle i,j \rangle} s_i s_j - h \sum_i s_i, \qquad P_{\mathrm{acc}}(\mathrm{old} \to \mathrm{new}) = \min\left( 1, \; e^{-\Delta E / k_B T} \right)"
                legend={[
                  {
                    symbol: 'J > 0',
                    meaning: t(
                      '強磁性結合定数（隣同士が同じ向きだとエネルギー低下）',
                      'Ferromagnetic coupling constant (aligned neighbors lower energy)'
                    ),
                  },
                  {
                    symbol: 'h',
                    meaning: t('外部磁場', 'External magnetic field'),
                  },
                  {
                    symbol: '\\Delta E',
                    meaning: t('スピン反転に伴うエネルギー変化', 'Energy change caused by flipping a spin'),
                  },
                ]}
              />
              {isEn ? (
                <p>
                  From Onsager&apos;s (1944) exact solution, the 2D square-lattice Ising model undergoes a second-order phase transition at{' '}
                  <MathInline tex="k_B T_c / J = 2 / \ln(1 + \sqrt{2}) \approx 2.269" />.
                </p>
              ) : (
                <p>
                  Onsager（1944）による厳密解から、2D 正方格子イジングモデルは{' '}
                  <MathInline tex="k_B T_c / J = 2 / \ln(1 + \sqrt{2}) \approx 2.269" /> で2次相転移を起こすことが知られています。
                </p>
              )}
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h2>
                <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced')}</span>{' '}
                {t('詳細釣り合い条件・臨界減速・GCMC', 'Detailed Balance, Critical Slowing Down & GCMC')}
              </h2>
              {isEn ? (
                <p>
                  A sufficient condition for a Markov chain to converge to the canonical distribution{' '}
                  <MathInline tex="\pi(\mu) = Z^{-1} e^{-\beta E_\mu}" /> as its stationary distribution is{' '}
                  <strong>Detailed Balance</strong> (arXiv:1404.4878):
                </p>
              ) : (
                <p>
                  マルコフ連鎖がカノニカル分布 <MathInline tex="\pi(\mu) = Z^{-1} e^{-\beta E_\mu}" /> を定常分布として持つための十分条件が
                  <strong>詳細釣り合い条件（Detailed Balance）</strong>です（arXiv:1404.4878）。
                </p>
              )}
              <SectionConceptDiagram id="mc-detailed-balance" />
              <MathBlock
                label={t('詳細釣り合い条件', 'Detailed Balance Condition')}
                tex="\pi(\mu) \, g(\mu \to \nu) \, A(\mu \to \nu) = \pi(\nu) \, g(\nu \to \mu) \, A(\nu \to \mu)"
                legend={[
                  {
                    symbol: 'g(\\mu \\to \\nu)',
                    meaning: t(
                      '状態 μ から ν を提案する確率（対称提案なら両辺で相殺）',
                      'Proposal probability from state μ to ν (cancels when symmetric)'
                    ),
                  },
                  {
                    symbol: 'A(\\mu \\to \\nu)',
                    meaning: t(
                      '提案を採択する確率（Metropolis 選択が最も簡潔な解の一つ）',
                      'Acceptance probability for the proposed move (Metropolis is one of the simplest solutions)'
                    ),
                  },
                ]}
              />
              {isEn ? (
                <ul>
                  <li>
                    <strong>Critical Slowing Down &amp; Cluster Algorithms:</strong> Near the critical point <MathInline tex="T_c" />, the correlation length <MathInline tex="\xi" /> diverges and the autocorrelation time of single-spin Metropolis flips grows rapidly as <MathInline tex="\tau \sim L^z \; (z \approx 2.17)" />. Cluster-flip algorithms such as <strong>Wolff</strong> and <strong>Swendsen–Wang</strong> overcome this bottleneck.
                  </li>
                  <li>
                    <strong>MC in Chemical Engineering (GCMC / Gibbs Ensemble MC / CBMC):</strong> To predict gas adsorption isotherms in porous materials (MOFs, zeolites, activated carbons), <strong>GCMC</strong> samples molecule insertions and deletions at fixed chemical potential <MathInline tex="\mu" />. For long-chain hydrocarbons, <strong>Configurational-Bias MC (CBMC)</strong> is essential to achieve practical insertion acceptance rates.
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <strong>臨界減速とクラスタアルゴリズム</strong>：臨界点 <MathInline tex="T_c" /> 付近では相関長 <MathInline tex="\xi" /> が発散し、
                    単一スピン反転（Metropolis）の自己相関時間が <MathInline tex="\tau \sim L^z \; (z \approx 2.17)" /> で急増します。これを打破するのが <strong>Wolff 法</strong>や <strong>Swendsen-Wang 法</strong>などのクラスタ同時反転アルゴリズムです。
                  </li>
                  <li>
                    <strong>化学工学での MC（GCMC / Gibbs Ensemble MC / CBMC）</strong>：多孔性材料（MOF・ゼオライト・活性炭）のガス吸着等温線予測では、
                    化学ポテンシャル <MathInline tex="\mu" /> 一定で分子の挿入・削除を試行する <strong>GCMC</strong> を用います。また長鎖炭化水素の挿入成功率を劇的に高める <strong>Configurational-Bias MC（CBMC）</strong>が不可欠です。
                  </li>
                </ul>
              )}
              <MathBlock
                label={t(
                  'GCMC（グランドカノニカル MC）の分子挿入・削除採択確率',
                  'GCMC (Grand Canonical MC) Insertion & Deletion Acceptance Probabilities'
                )}
                tex="P_{\mathrm{ins}}(N \to N+1) = \min\!\left(1,\; \frac{\beta f V}{N+1} e^{-\beta \Delta U}\right), \qquad P_{\mathrm{del}}(N \to N-1) = \min\!\left(1,\; \frac{N}{\beta f V} e^{-\beta \Delta U}\right)"
                legend={[
                  {
                    symbol: 'f',
                    meaning: t(
                      'バルク気相のフガシティ（理想気体近似では圧力 P）',
                      'Bulk gas-phase fugacity (reduces to pressure P for an ideal gas)'
                    ),
                  },
                  {
                    symbol: 'V, N',
                    meaning: t('細孔体積と現在の吸着分子数', 'Pore volume and current number of adsorbed molecules'),
                  },
                ]}
              />
            </div>
          )}

          <DeepTheorySection level={level} chapters={MC_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection
          title={t('モンテカルロ法 理解度クイズ', 'Monte Carlo Methods Quiz')}
          questions={mcQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="mc" />

      <ReferenceList topic="mc" />
    </GlossaryScope>
  );
};
