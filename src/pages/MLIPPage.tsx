import React, { useState } from 'react';
import {
  Cpu,
  FlaskConical,
  BookOpen,
  Layers,
  ShieldAlert,
  HelpCircle,
  ListChecks,
} from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { MLIPSimulator } from '../components/MLIPSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { MLIP_DEEP_THEORY } from '../data/deepTheory/mlipTheory';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface MLIPPageProps {
  level: DifficultyLevel;
}

type MLIPTab = 'sim' | 'workflow' | 'theory' | 'architectures' | 'practice' | 'quiz';

export const MLIPPage: React.FC<MLIPPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MLIPTab>('sim');
  const { isEn, t } = useLanguage();
  const mlipQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'mlip');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Cpu size={14} />{' '}
          {t(
            'Machine Learning Interatomic Potentials (MLIP) · 原理・世代・実践',
            'Machine Learning Interatomic Potentials (MLIP) · Principles, Generations & Practice'
          )}
        </div>
        <h1>
          {t(
            '機械学習ポテンシャル（MLIP）とマルチスケール連携',
            'Machine Learning Interatomic Potentials (MLIP) & Multiscale Bridging'
          )}
        </h1>
        <p>
          {t(
            'DFT 計算の正確なエネルギー・原子間力・応力を物理対称性を組み込んだ機械学習モデルに学習させ、「第一原理の精度（結合の切断・生成を含む化学反応）」と「古典 MD 並みの線形スケーリング高速性」を両立する次世代ポテンシャル手法を、入門直感から第1〜4世代・E(3)等変 GNN・汎用基盤モデル（uMLIP）・MD安定性検証まで徹底解説します。',
            'Train symmetry-preserving machine learning models on accurate DFT energies, forces, and stresses to achieve both first-principles accuracy (including bond breaking and chemical reactions) and classical-MD linear scaling—spanning beginner intuition, 1G–4G architectures, E(3)-equivariant GNNs, universal foundation models (uMLIPs), and dynamical MD stability validation.'
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> {t('体験ラボ（PES・MD・対称性）', 'Interactive Lab (PES · MD · Symmetry)')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t('実装体験（DFTデータ→学習→AL・MD検証）', 'Workflow Lab (DFT Data → Train → AL & MD Check)')}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory Guide (Level-Adaptive)')}
        </button>
        <button
          className={`sub-tab ${tab === 'architectures' ? 'active' : ''}`}
          onClick={() => setTab('architectures')}
        >
          <Layers size={16} /> {t('世代・モデル比較＆基盤モデル', 'Generations, Models & uMLIPs')}
        </button>
        <button className={`sub-tab ${tab === 'practice' ? 'active' : ''}`} onClick={() => setTab('practice')}>
          <ShieldAlert size={16} /> {t('学習・検証・失敗パターン', 'Training, Validation & Pitfalls')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${mlipQuizzes.length} Qs)` : `理解度クイズ (${mlipQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <MLIPSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="mlip" level={level} />}

      {/* ======================== THEORY TAB (3 LEVELS) ======================== */}
      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="mlip" />
          {level === 'beginner' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-beginner">{t('入門レベル', 'Beginner')}</span>{' '}
                  {t(
                    'なぜ MLIP が分子シミュレーションのゲームチェンジャーなの？',
                    'Why Are MLIPs a Game-Changer for Molecular Simulation?'
                  )}
                </h2>
                {isEn ? (
                  <p>
                    Atomistic simulation long faced a harsh <strong>accuracy-vs-speed dilemma</strong>.
                    <strong>DFT (first-principles)</strong> solves electronic structure directly and captures chemical reactions accurately, but its cost explodes cubically (<MathInline tex="O(N^3)" />), restricting it to a few hundred atoms and tens of picoseconds.
                    Conversely, <strong>classical force-field MD</strong> simulates millions of atoms for microseconds, but fixes bonds with predefined springs—making bond breaking and formation generally impossible.
                  </p>
                ) : (
                  <p>
                    これまでの原子シミュレーションには<strong>「精度」と「速さ」の深刻なジレンマ</strong>がありました。
                    <strong>DFT（第一原理計算）</strong>は電子の振る舞いを直接解くため化学反応まで正確に予測できますが、原子数が増えると計算量が 3 乗（<MathInline tex="O(N^3)" />）で爆発し、数百原子・数ピコ秒が限界です。
                    一方、<strong>古典力場 MD</strong>は数百万原子をナノ〜マイクロ秒動かせますが、「あらかじめ決めた結合をバネで固定する」ため、結合が切れたり新しくできたりする化学反応を原則扱えません。
                  </p>
                )}

                <SectionConceptDiagram id="mlip-scaling-tradeoff" />

                <div className="table-wrap" style={{ marginTop: 12 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>{t('手法', 'Method')}</th>
                        <th>{t('計算コスト（原子数 N）', 'Scaling (Atom Count N)')}</th>
                        <th>{t('化学反応（結合組換え）', 'Chemical Reactions')}</th>
                        <th>{t('扱える典型規模', 'Typical Scale')}</th>
                        <th>{t('代表的な弱点', 'Main Limitation')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>{t('第一原理 MD (AIMD / DFT)', 'Ab Initio MD (AIMD / DFT)')}</strong></td>
                        <td>{t('非常に重い', 'Very heavy')} (<MathInline tex="O(N^3)" />)</td>
                        <td>{t('高精度に再現可能', 'Accurate bond breaking/forming')}</td>
                        <td>{t('〜300 原子 / 〜50 ps', '~300 atoms / ~50 ps')}</td>
                        <td>
                          {t(
                            '計算コストが高く、拡散や相転移の長時間観測が困難',
                            'Prohibitive cost makes slow diffusion or phase transitions hard to observe'
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>{t('古典力場 MD (OPLS, CHARMM 等)', 'Classical MD (OPLS, CHARMM, etc.)')}</strong></td>
                        <td>{t('超高速', 'Ultra-fast')} (<MathInline tex="O(N)" />)</td>
                        <td>{t('原則不可（結合固定）', 'Generally impossible (fixed bonds)')}</td>
                        <td>{t('10⁵〜10⁷ 原子 / μs', '10⁵–10⁷ atoms / μs')}</td>
                        <td>
                          {t(
                            '反応・未知材料・複雑界面のパラメータ作成が困難',
                            'Hard to parameterize reactions, novel materials, and complex interfaces'
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>{t('機械学習ポテンシャル (MLIP)', 'ML Interatomic Potential (MLIP)')}</strong></td>
                        <td>
                          {t('高速', 'Fast')} (<MathInline tex="O(N)" />, {t('DFT の 10³〜10⁵ 倍', '10³–10⁵× faster than DFT')})
                        </td>
                        <td>{t('DFT 精度で再現可能', 'Reproducible at DFT accuracy')}</td>
                        <td>{t('10³〜10⁶ 原子 / ns〜μs', '10³–10⁶ atoms / ns–μs')}</td>
                        <td>
                          {t(
                            '未学習の配置（外挿領域）で破綻するリスク・長距離静電の課題',
                            'Extrapolation failure on unseen configs; long-range electrostatics require care'
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="callout callout-emerald" style={{ marginTop: 14 }}>
                  {isEn ? (
                    <>
                      <strong>Intuitive 3-Step Picture of MLIP:</strong>
                      <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
                        <li><strong>Let the teacher (DFT) solve examples:</strong> Compute reference energies and atomic forces for hundreds to thousands of diverse atomic configurations with DFT.</li>
                        <li><strong>Train a symmetry-aware AI:</strong> Teach a specialized physics-equivariant model to map local atomic neighborhoods to energies and forces so predictions remain exact under rotation or translation.</li>
                        <li><strong>Run fast MD and patch weak spots:</strong> Launch large-scale MLIP-MD; whenever the AI flags high uncertainty on an unfamiliar geometry, label only that frame with DFT and retrain (<strong>Active Learning</strong>).</li>
                      </ol>
                    </>
                  ) : (
                    <>
                      <strong>MLIP の 3 ステップ直感イメージ：</strong>
                      <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
                        <li><strong>先生（DFT）に問題を解いてもらう：</strong> さまざまな原子配置の「エネルギー」と「各原子に働く力」を DFT で数百〜数千パターン計算します。</li>
                        <li><strong>AI に“原子の周りの形”から力を当てるルールを覚えさせる：</strong> 分子を回転させたり移動させても答えが狂わない特殊な AI（対称性・等変モデル）に学習させます。</li>
                        <li><strong>超高速 MD を回しながら弱点を補強する：</strong> AI を使って大規模 MD を回し、AI が「自信がない（不確実性が高い）」とアラートを出した配置だけ再び DFT で答え合わせをして追加学習します（<strong>アクティブラーニング</strong>）。</li>
                      </ol>
                    </>
                  )}
                </div>
              </div>

              <div className="card">
                <h3>
                  {t(
                    'MLIP が大活躍している具体的な研究・産業応用',
                    'High-Impact Research & Industrial Applications of MLIP'
                  )}
                </h3>
                <div className="grid-2">
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--accent)' }}>
                      {t('🔋 次世代電池（全固体電池・電解液分解）', '🔋 Next-Gen Batteries (Solid Electrolytes & SEI)')}
                    </strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      {t(
                        '固体電解質中の Li⁺ イオン伝導度や、負極界面での電解液分解（SEI 膜形成）など、数千原子＋反応＋ナノ秒が必要な現象を DFT 精度で追跡できます。',
                        'Track Li⁺ conductivity in solid electrolytes and electrolyte decomposition (SEI formation) at anode interfaces—requiring thousands of atoms, reactions, and nanosecond runs at DFT accuracy.'
                      )}
                    </p>
                  </div>
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--emerald)' }}>
                      {t('⚗️ 触媒反応・CO₂ 還元・アンモニア合成', '⚗️ Catalysis, CO₂ Reduction & Ammonia Synthesis')}
                    </strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      {t(
                        '金属ナノ粒子表面や担持触媒上で、温度・溶媒分子の揺らぎを含めながら吸着・解離・再結合の動的反応経路を探索できます。',
                        'Explore dynamic adsorption, dissociation, and recombination pathways on metal nanoparticles and supported catalysts with explicit temperature and solvent fluctuations.'
                      )}
                    </p>
                  </div>
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--violet)' }}>
                      {t('🧱 アモルファス材料・相転移・ガラス', '🧱 Amorphous Materials, Phase Transitions & Glasses')}
                    </strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      {t(
                        '結晶だけでなく急冷アモルファス SiO₂・合金・相変化メモリなどの欠陥構造や融点・熱伝導率を、古典力場なしに第一原理精度で予測できます。',
                        'Predict defect structures, melting points, and thermal conductivity of quenched amorphous SiO₂, alloys, and phase-change memory at ab initio accuracy without hand-tuned force fields.'
                      )}
                    </p>
                  </div>
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--amber)' }}>
                      {t('💊 創薬・有機分子・高分子のコンフォメーション', '💊 Drug Discovery, Organics & Polymer Conformations')}
                    </strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      {t(
                        '量子効果の強い共役分子やプロトン移動を伴う酵素反応、複雑な有機結晶多形の安定性ランキングに広く活用されています。',
                        'Widely applied to conjugated organic molecules, proton-transfer enzymatic reactions, and crystal polymorph stability rankings.'
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {level === 'intermediate' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate')}</span>{' '}
                  {t(
                    '局所エネルギー分解・保存則・力の同時学習',
                    'Local Energy Decomposition, Conservation Laws & Joint Force Training'
                  )}
                </h2>
                {isEn ? (
                  <p>
                    To scale to arbitrary atom counts <MathInline tex="N" /> and supercell sizes, most MLIPs rely on Kohn&apos;s{' '}
                    <strong>Nearsightedness of Electronic Matter</strong>, decomposing total potential energy into a sum of atomic contributions from local environments <MathInline tex="\mathcal{G}_i" /> within a cutoff radius <MathInline tex="r_c" /> (typically 4–6 Å) (Unke et al., 2021; Batatia et al., 2022).
                    This yields linear <MathInline tex="O(N)" /> scaling, allowing models trained on small DFT cells to run MD on tens of thousands of atoms.
                  </p>
                ) : (
                  <p>
                    任意の原子数 <MathInline tex="N" /> や周期セルサイズへスケールさせるため、MLIP の多くは Kohn の<strong>近視眼原理（Nearsightedness of Electronic Matter）</strong>に基づき、
                    全ポテンシャルエネルギーを各原子の局所環境 <MathInline tex="\mathcal{G}_i" />（カットオフ半径 <MathInline tex="r_c" /> 内の近傍原子配置、通常 4〜6 Å）のエネルギー和に分解します（Unke et al., 2021; Batatia et al., 2022）。
                    これにより計算量が原子数に対して線形 <MathInline tex="O(N)" /> となり、小セルの DFT データで学習して数万原子の大セル MD に展開できます。
                  </p>
                )}

                <MathBlock
                  label={t(
                    '局所エネルギー分解・保存力・ビリアル応力テンソル',
                    'Local Energy Decomposition, Conservative Forces & Virial Stress Tensor'
                  )}
                  tex="E_{\mathrm{total}}(\{\mathbf{r}_k\}) = \sum_{i=1}^{N} E_i(\mathcal{G}_i), \qquad \mathbf{F}_i = -\nabla_{\mathbf{r}_i} E_{\mathrm{total}}, \qquad \boldsymbol{\sigma} = \frac{1}{V} \frac{\partial E_{\mathrm{total}}}{\partial \boldsymbol{\varepsilon}}"
                  legend={[
                    {
                      symbol: 'E_i(\\mathcal{G}_i)',
                      meaning: t(
                        '原子 i のカットオフ半径 r_c 以内の局所環境から予測される原子エネルギー',
                        'Atomic energy predicted from atom i’s local neighborhood within cutoff radius r_c'
                      ),
                    },
                    {
                      symbol: '\\mathbf{F}_i = -\\nabla E',
                      meaning: t(
                        'エネルギーの厳密な自動微分（逆伝播）で力を求めることで、保存力（∇×F = 0）と MD でのエネルギー保存を厳密保証',
                        'Forces obtained via exact autodiff guarantee conservative forces (∇×F = 0) and energy conservation in MD'
                      ),
                    },
                    {
                      symbol: '\\boldsymbol{\\sigma}',
                      meaning: t(
                        'セルひずみ ε に対するエネルギー微分（ビリアル応力）。定圧 NPT-MD や結晶の弾性定数計算に不可欠',
                        'Derivative of total energy with respect to cell strain ε (virial stress), essential for NPT-MD and elastic constants'
                      ),
                    },
                  ]}
                />

                {isEn ? (
                  <p style={{ marginTop: 10 }}>
                    If energy or force jumps discontinuously when a neighbor crosses <MathInline tex="r_c" />, MD energy conservation breaks down.
                    Therefore, pair interactions are always multiplied by a smooth <strong>cutoff envelope function</strong> (e.g., cosine or polynomial) whose value and first (ideally second) derivative vanish smoothly at <MathInline tex="r_{ij} = r_c" />:
                  </p>
                ) : (
                  <p style={{ marginTop: 10 }}>
                    原子がカットオフ半径 <MathInline tex="r_c" /> の境界を出入りした瞬間にエネルギーや力が不連続に跳ぶと MD のエネルギー保存が破綻します。
                    そのため、距離 <MathInline tex="r_{ij} = r_c" /> で値と 1 次微分（さらに理想的には 2 次微分）が滑らかに 0 になる<strong>カットオフ関数</strong>（例：コサイン型や多項式包絡関数）を必ず掛け合わせます。
                  </p>
                )}
                <MathBlock
                  label={t('Behler-Parrinello 滑らかカットオフ関数 f_c(r)', 'Behler–Parrinello Smooth Cutoff Function f_c(r)')}
                  tex="f_c(r_{ij}) = \begin{cases} \frac{1}{2}\left[\cos\!\left(\frac{\pi r_{ij}}{r_c}\right) + 1\right] & (r_{ij} \le r_c) \\ 0 & (r_{ij} > r_c) \end{cases}"
                />
              </div>

              <div className="card">
                <h3>
                  {t(
                    '1. なぜ「力（Force）」と「応力（Stress）」を同時学習するのか？',
                    '1. Why Train Jointly on Energies, Forces & Stresses?'
                  )}
                </h3>
                {isEn ? (
                  <p>
                    One DFT calculation on an <MathInline tex="N" />-atom cell yields only <strong>1 scalar</strong> total energy <MathInline tex="E^{\mathrm{DFT}}" />,
                    but by the Hellmann–Feynman theorem it also provides <strong><MathInline tex="3N" /> force components</strong> and <strong>6 independent stress components</strong> at almost zero extra cost.
                    For a 100-atom structure, a single DFT run supplies 307 labels—improving data efficiency by 1–2 orders of magnitude compared to energy-only training (Unke et al., 2021; Brunken et al., 2025).
                  </p>
                ) : (
                  <p>
                    1 つの <MathInline tex="N" /> 原子構造を DFT 計算すると、全エネルギー <MathInline tex="E^{\mathrm{DFT}}" /> は <strong>1 個のスカラー</strong>しか得られませんが、
                    Hellmann–Feynman 定理により追加コストほぼゼロで <strong><MathInline tex="3N" /> 個の力成分</strong>と <strong>6 個の独立な応力テンソル成分</strong>が得られます。
                    例えば 100 原子の系なら、1 回の DFT 計算から 307 個の教師信号が得られる計算になり、エネルギーのみで学習する場合と比べてデータ効率が 1〜2 桁向上します（Unke et al., 2021; Brunken et al., 2025）。
                  </p>
                )}
                <MathBlock
                  label={t('エネルギー・力・応力の結合損失関数', 'Combined Energy, Force & Stress Loss Function')}
                  tex="\mathcal{L} = w_E \left( \frac{\hat{E} - E^{\mathrm{DFT}}}{N} \right)^2 + \frac{w_F}{3N}\sum_{i=1}^{N} \left\| \hat{\mathbf{F}}_i - \mathbf{F}_i^{\mathrm{DFT}} \right\|^2 + \frac{w_\sigma}{6} \left\| \hat{\boldsymbol{\sigma}} - \boldsymbol{\sigma}^{\mathrm{DFT}} \right\|_F^2"
                  legend={[
                    {
                      symbol: 'w_E, w_F, w_\\sigma',
                      meaning: t(
                        '学習スケジューリングで調整する重み（初期は w_F ≫ w_E で勾配形状を学び、終盤に w_E を上げてエネルギー絶対値を詰める戦略が定番）',
                        'Loss weights adjusted during training (standard schedule: start with w_F ≫ w_E to learn local curvature, then raise w_E in the final epochs to tighten absolute energies)'
                      ),
                    },
                  ]}
                />

                <div className="callout callout-amber" style={{ marginTop: 12 }}>
                  {isEn ? (
                    <>
                      <strong>Direct Force Prediction vs. Conservative Forces:</strong>{' '}
                      Some large models predict force vectors <MathInline tex="\hat{\mathbf{F}}_i" /> directly from the network without differentiating energy to speed up inference,
                      but this permits <MathInline tex="\nabla \times \hat{\mathbf{F}} \neq \mathbf{0}" />, causing monotonic energy drift in NVE-MD and poor convergence in geometry optimization. For rigorous thermodynamics and MD, autodiff <strong>conservative forces</strong> are strongly preferred.
                    </>
                  ) : (
                    <>
                      <strong>直接力予測（Direct Force）vs 保存力（Conservative Force）：</strong>
                      推論速度を上げるためにエネルギーを微分せずニューラルネットから直接ベクトル <MathInline tex="\hat{\mathbf{F}}_i" /> を出力するモデル（一部の大規模モデル等）も存在しますが、
                      <MathInline tex="\nabla \times \hat{\mathbf{F}} \neq \mathbf{0}" /> となり得るため、NVE アンサンブルでエネルギーが単調ドリフトしたり、構造最適化が収束しにくくなる問題が知られています。精密な熱力学・MD にはエネルギー自動微分による<strong>保存力</strong>が強く推奨されます。
                    </>
                  )}
                </div>
              </div>

              <div className="card">
                <h3>
                  {t(
                    '2. 絶対に破ってはならない 4 つの物理対称性（体験ラボ②で確認可能）',
                    '2. Four Physical Symmetries That Must Never Be Violated (Testable in Lab ②)'
                  )}
                </h3>
                {isEn ? (
                  <ul>
                    <li>
                      <strong>Translation Invariance:</strong> Shifting the entire system leaves energy and forces unchanged (enforced by using only relative vectors <MathInline tex="\mathbf{r}_{ij} = \mathbf{r}_j - \mathbf{r}_i" />).
                    </li>
                    <li>
                      <strong>Rotation &amp; Inversion Symmetry (<MathInline tex="O(3)" /> / <MathInline tex="SO(3)" />):</strong> Under any rotation <MathInline tex="\mathbf{R}" />, scalar energy must be <strong>invariant</strong> (<MathInline tex="E(\mathbf{R}\mathbf{r}) = E(\mathbf{r})" />) while force vectors must transform <strong>equivariantly</strong> (<MathInline tex="\mathbf{F}(\mathbf{R}\mathbf{r}) = \mathbf{R}\mathbf{F}(\mathbf{r})" />).
                    </li>
                    <li>
                      <strong>Permutation Invariance:</strong> Swapping indices of identical atoms (e.g., H₁ and H₂) cannot alter energy (guaranteed by symmetric neighbor summations <MathInline tex="\sum_j" />).
                    </li>
                    <li>
                      <strong>Smoothness (Differentiability):</strong> Stable Velocity Verlet integration requires at least a <MathInline tex="C^1" /> (ideally <MathInline tex="C^2" />) PES—use smooth activations like SiLU/Swish/tanh rather than ReLU.
                    </li>
                  </ul>
                ) : (
                  <ul>
                    <li>
                      <strong>並進不変性（Translation）</strong>：系全体を平行移動してもエネルギー・力は変わらない（相対位置ベクトル <MathInline tex="\mathbf{r}_{ij} = \mathbf{r}_j - \mathbf{r}_i" /> のみを使う）。
                    </li>
                    <li>
                      <strong>回転・反転対称性（<MathInline tex="O(3)" /> / <MathInline tex="SO(3)" />）</strong>：系を回転行列 <MathInline tex="\mathbf{R}" /> で回すと、スカラーであるエネルギーは<strong>不変</strong>（<MathInline tex="E(\mathbf{R}\mathbf{r}) = E(\mathbf{r})" />）、ベクトルである力は同じ回転に従う<strong>等変</strong>（<MathInline tex="\mathbf{F}(\mathbf{R}\mathbf{r}) = \mathbf{R}\mathbf{F}(\mathbf{r})" />）でなければならない。
                    </li>
                    <li>
                      <strong>置換不変性（Permutation）</strong>：同じ元素の原子番号（例：H₁ と H₂）を入れ替えてもエネルギーは一切変わらない（近傍原子の和 <MathInline tex="\sum_j" /> や対称プーリングで保証）。
                    </li>
                    <li>
                      <strong>滑らかさ（微分可能性）</strong>：MD の時間積分（Velocity Verlet）を安定させるため、ポテンシャル曲面は少なくとも <MathInline tex="C^1" />（理想的には <MathInline tex="C^2" />）連続である必要がある（ReLU ではなく SiLU / Swish / tanh などの滑らかな活性化関数を使用）。
                    </li>
                  </ul>
                )}
              </div>
            </>
          )}

          {level === 'advanced' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced')}</span>{' '}
                  {t(
                    '記述子理論（BP対称関数・SOAP・ACE）から E(3) 等変 GNN へ',
                    'From Descriptor Theory (BP Symmetry Functions, SOAP, ACE) to E(3)-Equivariant GNNs'
                  )}
                </h2>
                <p>
                  {t(
                    '局所環境 ',
                    'How to encode the local environment '
                  )}
                  <MathInline tex="\mathcal{G}_i" />
                  {t(
                    ' をいかに対称性を保ちながら情報欠落なく表現するかが、過去 15 年間の MLIP 理論発展の核心です。',
                    ' without losing geometric information while preserving exact symmetries has driven the last 15 years of MLIP theory.'
                  )}
                </p>

                <SectionConceptDiagram id="mlip-equivariance" />

                <h3>
                  {t(
                    '1. 手設計不変記述子：Behler-Parrinello 対称関数と SOAP',
                    '1. Handcrafted Invariant Descriptors: Behler–Parrinello Symmetry Functions & SOAP'
                  )}
                </h3>
                {isEn ? (
                  <p>
                    The flagship second-generation model, <strong>Behler–Parrinello High-Dimensional Neural Network Potentials (HDNNP)</strong>, maps each atomic environment into a rotationally invariant vector of 2-body radial (<MathInline tex="G_i^2" />) and 3-body angular (<MathInline tex="G_i^4" />) symmetry functions:
                  </p>
                ) : (
                  <p>
                    第2世代の代表である <strong>Behler-Parrinello ニューラルネットワーク（HDNNP）</strong>は、2体動径対称関数 <MathInline tex="G_i^2" /> と3体角度対称関数 <MathInline tex="G_i^4" /> の組で局所環境を回転不変ベクトルへ写像します。
                  </p>
                )}
                <MathBlock
                  label={t(
                    'Behler-Parrinello 動径・角度対称関数（2体・3体不変量）',
                    'Behler–Parrinello Radial & Angular Symmetry Functions (2-Body & 3-Body Invariants)'
                  )}
                  tex="G_i^2 = \sum_{j \neq i} e^{-\eta (r_{ij} - R_s)^2} f_c(r_{ij}), \qquad G_i^4 = 2^{1-\zeta} \sum_{j,k \neq i} (1 + \lambda \cos\theta_{ijk})^\zeta e^{-\eta(r_{ij}^2 + r_{ik}^2 + r_{jk}^2)} f_c(r_{ij}) f_c(r_{ik}) f_c(r_{jk})"
                />
                {isEn ? (
                  <p style={{ marginTop: 8 }}>
                    Meanwhile, <strong>SOAP (Smooth Overlap of Atomic Positions)</strong> (Bartók et al., 2013)—the standard descriptor for Gaussian Approximation Potentials (<strong>GAP</strong>)—expands a Gaussian-smeared neighbor density in radial basis functions <MathInline tex="g_n(r)" /> and spherical harmonics <MathInline tex="Y_\ell^m(\hat{\mathbf{r}})" />, then contracts the coefficients <MathInline tex="c_{n\ell m}" /> into a rotationally invariant <strong>power spectrum</strong>:
                  </p>
                ) : (
                  <p style={{ marginTop: 8 }}>
                    一方、ガウス近似ポテンシャル（<strong>GAP</strong>）の標準記述子である <strong>SOAP（Smooth Overlap of Atomic Positions）</strong>（Bartók et al., 2013）は、
                    原子 <MathInline tex="i" /> の近傍原子密度をガウス関数で平滑化し、動径基底 <MathInline tex="g_n(r)" /> と球面調和関数 <MathInline tex="Y_\ell^m(\hat{\mathbf{r}})" /> で展開した係数 <MathInline tex="c_{n\ell m}" /> から、回転不変な<strong>パワースペクトル</strong>を構成します。
                  </p>
                )}
                <MathBlock
                  label={t(
                    'SOAP 局所原子密度展開と回転不変パワースペクトル',
                    'SOAP Neighbor-Density Expansion & Rotationally Invariant Power Spectrum'
                  )}
                  tex="\rho_i(\mathbf{r}) = \sum_{j \in \mathcal{N}(i)} \exp\!\left(-\frac{\|\mathbf{r}-\mathbf{r}_{ij}\|^2}{2\sigma_{\mathrm{at}}^2}\right) = \sum_{n,\ell,m} c_{n\ell m} \, g_n(r) Y_\ell^m(\hat{\mathbf{r}}), \qquad p_{nn'\ell} = \pi \sqrt{\frac{8}{2\ell+1}} \sum_{m=-\ell}^{\ell} c_{n\ell m}^* c_{n'\ell m}"
                />
                <div className="callout callout-rose" style={{ marginTop: 10 }}>
                  {isEn ? (
                    <>
                      <strong>Limits of 3-Body Invariants (Geometric Degeneracy):</strong>{' '}
                      It has been proven mathematically that 2-body distances and 3-body power spectra (SOAP / <MathInline tex="G^4" />) admit distinct 3D geometries with identical descriptor values (geometric degeneracy).
                      Moreover, the number of element pairs/triplets scales as <MathInline tex="O(S^2)" />–<MathInline tex="O(S^3)" /> with species count <MathInline tex="S" />, creating a severe chemical-species scaling bottleneck.
                    </>
                  ) : (
                    <>
                      <strong>3体不変量の限界（幾何学的縮退）：</strong>
                      2体距離や3体パワースペクトル（SOAP / <MathInline tex="G^4" />）だけでは、異なる 3 次元配置が同一の記述子値になってしまう「幾何学的縮退（degeneracy）」が存在することが数学的に示されています。
                      また、元素種数 <MathInline tex="S" /> が増えるとペア・トリプレットの組合せが <MathInline tex="O(S^2)" />〜<MathInline tex="O(S^3)" /> で爆発する「化学種スケーリング問題」も手設計記述子の大きな壁でした。
                    </>
                  )}
                </div>
              </div>

              <div className="card">
                <h3>
                  {t(
                    '2. E(3) 等変メッセージパッシング（NequIP）と高次多体展開（MACE / ACE）',
                    '2. E(3)-Equivariant Message Passing (NequIP) & Higher-Order Many-Body Expansion (MACE / ACE)'
                  )}
                </h3>
                {isEn ? (
                  <p>
                    <strong>NequIP</strong> (Batzner et al., 2022) stores node features not just as scalars (<MathInline tex="\ell=0" />), but as irreducible representations (irreps) of <MathInline tex="E(3)" /> (scalars <MathInline tex="\ell=0" />, vectors <MathInline tex="\ell=1" />, symmetric rank-2 tensors <MathInline tex="\ell=2" />, …),
                    coupling them with edge spherical harmonics <MathInline tex="Y_{\ell_2}^{m_2}(\hat{\mathbf{r}}_{ij})" /> via the <strong>Clebsch–Gordan tensor product</strong> so directional geometry propagates natively across layers:
                  </p>
                ) : (
                  <p>
                    <strong>NequIP</strong>（Batzner et al., 2022）は、ノード特徴量を単なるスカラー（<MathInline tex="\ell=0" />）ではなく、
                    <MathInline tex="E(3)" /> 群の既約表現（irreps：スカラー <MathInline tex="\ell=0" />、ベクトル <MathInline tex="\ell=1" />、2階対称テンソル <MathInline tex="\ell=2" />…）として保持し、
                    エッジ方向の球面調和関数 <MathInline tex="Y_{\ell_2}^{m_2}(\hat{\mathbf{r}}_{ij})" /> と <strong>Clebsch-Gordan テンソル積</strong>で結合することで、層間メッセージ自体に方向情報を保ったまま伝播させます。
                  </p>
                )}
                <MathBlock
                  label={t(
                    'E(3) 等変テンソル積（Clebsch-Gordan 結合）とメッセージパッシング',
                    'E(3)-Equivariant Tensor Product (Clebsch–Gordan Coupling) in Message Passing'
                  )}
                  tex="\left( \mathbf{h}_j^{(\ell_1)} \otimes_{\mathrm{CG}} Y^{(\ell_2)}(\hat{\mathbf{r}}_{ij}) \right)_{L M} = \sum_{m_1, m_2} C_{\ell_1 m_1,\, \ell_2 m_2}^{L M} \, R_{c,\ell_1\ell_2 L}(r_{ij}) \, h_{j,\ell_1 m_1} \, Y_{\ell_2}^{m_2}(\hat{\mathbf{r}}_{ij})"
                  legend={[
                    {
                      symbol: 'C_{\\ell_1 m_1, \\ell_2 m_2}^{LM}',
                      meaning: t(
                        '角運動量合成の Clebsch-Gordan 係数（回転対称性を代数的に厳密保証）',
                        'Clebsch–Gordan angular-momentum coupling coefficients (guarantee exact algebraic rotational equivariance)'
                      ),
                    },
                    {
                      symbol: 'R_{c,\\ell_1\\ell_2 L}(r_{ij})',
                      meaning: t(
                        '距離 r_ij のみに依存する学習可能な動径多層パーセプトロン（Radial MLP）',
                        'Learnable radial MLP depending solely on interatomic distance r_ij'
                      ),
                    },
                  ]}
                />

                {isEn ? (
                  <p style={{ marginTop: 10 }}>
                    <strong>MACE</strong> (Batatia et al., 2022) fuses the &ldquo;density trick&rdquo; of Drautz&apos;s <strong>ACE (Atomic Cluster Expansion)</strong> with equivariant message passing.
                    By first summing one-body atomic basis features <MathInline tex="A_{i, k \ell m}" /> and then taking <MathInline tex="\nu" />-fold tensor products (correlation order <MathInline tex="\nu = 3" /> yields 4-body terms) inside a single node update,
                    MACE reaches high-order many-body accuracy in <strong>just 2 message-passing layers</strong>—keeping the receptive field compact (<MathInline tex="2 r_c \approx 10\text{–}12\text{ Å}" />) for highly efficient parallel domain decomposition in LAMMPS:
                  </p>
                ) : (
                  <p style={{ marginTop: 10 }}>
                    さらに <strong>MACE</strong>（Batatia et al., 2022）は、Drautz の <strong>ACE（Atomic Cluster Expansion）</strong>における「密度トリック（Density Trick）」を等変メッセージパッシングに融合しました。
                    1 体の原子基底和 <MathInline tex="A_{i, k \ell m}" /> を先に計算してから <MathInline tex="\nu" /> 乗のテンソル積（相関次数 <MathInline tex="\nu = 3" /> なら 4 体相互作用）を 1 回のノード更新内で構築することで、
                    <strong>わずか 2 層のメッセージパッシング</strong>で高精度な高次多体相互作用を達成します。層数が少ないため有効受容野（<MathInline tex="2 r_c \approx 10\text{–}12\text{ Å}" />）が過剰に広がらず、大規模並列 MD（LAMMPS 等）でのドメイン分割効率に極めて優れます。
                  </p>
                )}
                <MathBlock
                  label={t(
                    'MACE の多体相関基底（密度トリックによる O(N_neigh) 高次多体構築）',
                    'MACE Many-Body Correlation Basis (O(N_neigh) Higher-Order Construction via Density Trick)'
                  )}
                  tex="A_{i, k \ell_3 m_3}^{(t)} = \sum_{j \in \mathcal{N}(i)} \phi_{ij, k \ell_3 m_3}^{(t)}, \qquad B_{i, \eta_\nu k L M}^{(t)} = \sum_{\boldsymbol{\ell}\mathbf{m}} \mathcal{C}_{\eta_\nu, \boldsymbol{\ell}\mathbf{m}}^{L M} \prod_{\xi=1}^{\nu} A_{i, k \ell_\xi m_\xi}^{(t)}"
                />
              </div>

              <div className="card">
                <h3>
                  {t(
                    '3. カットオフの壁を越える長距離物理：第4世代 MLIP（4G-HDNNP / QEq）と補正項',
                    '3. Beyond the Cutoff: 4th-Generation MLIPs (4G-HDNNP / QEq) & Physical Priors'
                  )}
                </h3>
                {isEn ? (
                  <p>
                    Purely local models cannot capture <strong>long-range <MathInline tex="1/r" /> electrostatics</strong> or <strong>nonlocal charge transfer</strong> in ionic crystals, electrode–electrolyte interfaces, polar molecules, or redox reactions.
                    <strong>4th-Generation HDNNP (4G-HDNNP)</strong> (Ko et al., 2021) predicts environment-dependent atomic <strong>electronegativities <MathInline tex="\chi_i(\mathcal{G}_i)" /></strong> via neural networks, then solves a global <strong>Charge Equilibration (QEq)</strong> linear system to determine self-consistent partial charges <MathInline tex="\{q_i\}" />:
                  </p>
                ) : (
                  <p>
                    局所モデルでは、イオン結晶・電解液界面・極性分子・酸化還元反応における<strong>長距離静電相互作用（<MathInline tex="1/r" />）</strong>や、
                    離れた官能基からの<strong>非局所的な電荷移動</strong>が表現できません。
                    <strong>第4世代 HDNNP（4G-HDNNP）</strong>（Ko et al., 2021）は、ニューラルネットで各原子の局所環境依存の<strong>電気陰性度 <MathInline tex="\chi_i(\mathcal{G}_i)" /></strong> を予測し、
                    全系にわたる<strong>電荷平衡法（Charge Equilibration, QEq）</strong>の連立方程式を解くことで大域的な部分電荷 <MathInline tex="\{q_i\}" /> を決定します。
                  </p>
                )}
                <MathBlock
                  label={t(
                    '4G-HDNNP の電荷平衡（QEq）変分原理と全エネルギー分解',
                    '4G-HDNNP Charge Equilibration (QEq) Variational Principle & Total Energy Decomposition'
                  )}
                  tex="E_{\mathrm{QEq}}(\mathbf{q}) = E_{\mathrm{elec}}(\mathbf{q}) + \sum_{i=1}^{N} \left( \chi_i(\mathcal{G}_i) \, q_i + \frac{1}{2} J_i \, q_i^2 \right), \qquad \text{s.t. } \sum_{i=1}^{N} q_i = Q_{\mathrm{tot}}"
                />
                <MathBlock
                  tex="E_{\mathrm{total}} = E_{\mathrm{short}}(\{\mathcal{G}_i, q_i\}) + E_{\mathrm{elec}}(\{q_i\}) + E_{\mathrm{disp}}^{\mathrm{D3/D4}} + E_{\mathrm{rep}}^{\mathrm{ZBL}}"
                  legend={[
                    {
                      symbol: 'q_i',
                      meaning: t(
                        '大域的 QEq から求まる部分電荷。短距離 NN にも入力されるため酸化状態の変化を反映可能',
                        'Global QEq partial charges, also fed back into the short-range NN so oxidation-state shifts are captured'
                      ),
                    },
                    {
                      symbol: 'E_{\\mathrm{disp}}^{\\mathrm{D3/D4}}',
                      meaning: t(
                        'PBE 等で不足する長距離ファンデルワールス分散力（Grimme DFT-D3/D4 等）の陽な加算',
                        'Explicit long-range dispersion correction (Grimme DFT-D3/D4) missing in semilocal PBE'
                      ),
                    },
                    {
                      symbol: 'E_{\\mathrm{rep}}^{\\mathrm{ZBL}}',
                      meaning: t(
                        '高エネルギー衝突時の原子核重なり崩壊を防ぐ Ziegler-Biersack-Littmark 短距離斥力事前項',
                        'Ziegler–Biersack–Littmark analytical short-range repulsive prior preventing nuclear overlap in high-energy collisions'
                      ),
                    },
                  ]}
                />
              </div>
            </>
          )}

          <DeepTheorySection level={level} chapters={MLIP_DEEP_THEORY[level]} />
        </div>
      )}

      {/* ======================== ARCHITECTURES & GENERATIONS TAB ======================== */}
      {tab === 'architectures' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>
              {t(
                'MLIP の 4 世代＋等変 GNN・汎用基盤モデル（uMLIP）の進化系統',
                'Evolution of MLIPs: 4 Generations, Equivariant GNNs & Universal Foundation Models (uMLIPs)'
              )}
            </h2>
            {isEn ? (
              <p>
                Machine learning interatomic potentials evolved from low-dimensional small-molecule PES fits (1G) to local energy decompositions (2G), long-range electrostatics and nonlocal charge transfer (3G/4G), and modern geometric deep learning (<MathInline tex="E(3)" />-equivariant GNNs) and periodic-table-wide <strong>universal foundation models (uMLIPs)</strong> (Unke et al., 2021; Ko et al., 2021; Batatia et al., 2024).
              </p>
            ) : (
              <p>
                機械学習ポテンシャルは、小分子の低次元曲面フィッティング（第1世代）から始まり、局所分解（第2世代）、長距離静電・非局所電荷移動（第3・第4世代）、
                そして幾何学的深層学習（<MathInline tex="E(3)" /> 等変 GNN）と元素横断の<strong>ユニバーサル基盤モデル（uMLIP）</strong>へと劇的に進化しました（Unke et al., 2021; Ko et al., 2021; Batatia et al., 2024）。
              </p>
            )}

            <div className="table-wrap" style={{ marginTop: 12 }}>
              <table>
                <thead>
                  <tr>
                    <th>{t('世代 / 系譜', 'Generation / Family')}</th>
                    <th>{t('代表モデル', 'Representative Models')}</th>
                    <th>{t('記述子・対称性', 'Descriptors & Symmetry')}</th>
                    <th>{t('多体次数・受容野', 'Body Order & Receptive Field')}</th>
                    <th>{t('長距離・電荷', 'Long-Range / Charges')}</th>
                    <th>{t('特徴・適した用途', 'Strengths & Ideal Uses')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('第1世代 (1G)', '1st Gen (1G)')}</strong></td>
                    <td>{t('初期 PES-NN (Blank 1995)', 'Early PES-NN (Blank 1995)')}</td>
                    <td>{t('内部座標（距離・角度）', 'Internal coords (distances, angles)')}</td>
                    <td>{t('全原子結合', 'Global all-atom')}</td>
                    <td>{t('小分子内のみ', 'Within small molecule only')}</td>
                    <td>{t('数原子の気相小分子反応に限定（スケーリング不可）', 'Restricted to gas-phase few-atom reactions (non-scalable)')}</td>
                  </tr>
                  <tr>
                    <td><strong>{t('第2世代 (2G)', '2nd Gen (2G)')}<br />{t('局所不変モデル', 'Local Invariant')}</strong></td>
                    <td>HDNNP (BPNN), GAP (SOAP), MTP, ACE, DeePMD</td>
                    <td>
                      {t('手設計不変量', 'Handcrafted invariants')} (<MathInline tex="G^2, G^4" />, SOAP, {t('多項式基底', 'polynomials')})
                    </td>
                    <td>{t('2〜4体（ACE/MTPは任意高次）、局所', '2–4 body (arbitrary in ACE/MTP), local')} <MathInline tex="r_c" /></td>
                    <td>{t('局所のみ', 'Local only')}</td>
                    <td>
                      {t(
                        '高速・安定で大規模並列 MD（数百万原子）に強い。元素種が多いと設計が複雑化',
                        'Fast, stable, scales to millions of atoms in parallel MD; descriptor complexity grows with element count'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('第3世代 (3G)', '3rd Gen (3G)')}<br />{t('局所電荷静電', 'Local-Charge Elec.')}</strong></td>
                    <td>3G-HDNNP, PhysNet, SpookyNet</td>
                    <td>
                      {t('不変特徴＋環境依存の部分電荷', 'Invariant features + local charges')} <MathInline tex="q_i(\mathcal{G}_i)" />
                    </td>
                    <td>{t('局所＋Ewald', 'Local + Ewald')} <MathInline tex="1/r" /></td>
                    <td>{t('長距離クーロン対応（局所電荷）', 'Long-range Coulomb (local q_i)')}</td>
                    <td>
                      {t(
                        '極性分子・イオン液体の長距離静電を改善。ただし',
                        'Improves long-range electrostatics in polar/ionic liquids, but cannot transfer charge beyond'
                      )}{' '}
                      <MathInline tex="r_c" />{' '}
                      {t('外からの電荷移動は不可', '')}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('第4世代 (4G)', '4th Gen (4G)')}<br />{t('非局所電荷移動', 'Nonlocal Charge Transfer')}</strong></td>
                    <td>4G-HDNNP (QEq), CENT</td>
                    <td>
                      {t('電気陰性度', 'Electronegativity')} <MathInline tex="\chi_i(\mathcal{G}_i)" /> {t('＋大域 QEq 方程式', '+ global QEq solve')}
                    </td>
                    <td>{t('局所＋大域結合', 'Local + global coupling')}</td>
                    <td>{t('非局所電荷移動・総電荷変化に対応', 'Nonlocal charge transfer & net charge states')}</td>
                    <td>
                      {t(
                        '酸化還元・電極界面・プロトン移動・異なる帯電状態の系に強力（Ko et al., 2021）',
                        'Powerful for redox chemistry, electrochemical interfaces, proton transfer, and multiple charge states (Ko et al., 2021)'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('等変 GNN 世代', 'Equivariant GNNs')}<br />{t('(現代の主力)', '(Modern Workhorse)')}</strong></td>
                    <td>NequIP, MACE, Allegro, PaiNN, SevenNet</td>
                    <td>
                      <MathInline tex="E(3)" /> {t('等変球面調和テンソル（学習型記述子）', 'equivariant spherical tensors (learned)')}
                    </td>
                    <td>{t('多層 MP または MACE 2層高次多体', 'Multi-layer MP or 2-layer high-order MACE')}</td>
                    <td>{t('拡張受容野（＋外部 D3/静電併用）', 'Extended receptive field (+ D3/Coulomb)')}</td>
                    <td>
                      {t(
                        '極めて高いデータ効率・精度。元素種が増えてもパラメータ爆発しにくい（Batzner 2022; Batatia 2022）',
                        'Exceptional data efficiency and accuracy; handles many elements without parameter explosion (Batzner 2022; Batatia 2022)'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('汎用基盤モデル', 'Foundation Models')}<br />(uMLIP)</strong></td>
                    <td>MACE-MP-0, CHGNet, SevenNet-0, MatterSim, Orb, PFP</td>
                    <td>{t('周期表全体（〜89元素）を事前学習した等変/グラフモデル', 'Equivariant/graph models pretrained across ~89 elements')}</td>
                    <td>{t('結晶・分子・界面を横断', 'Spans crystals, molecules & interfaces')}</td>
                    <td>{t('磁気モーメント学習（CHGNet等）＋D3補正併用', 'Magnetic moments (CHGNet) + D3 dispersion')}</td>
                    <td>
                      {t(
                        'ゼロショット構造緩和・予備 MD が即座に実行可能。少量 DFT で微調整（Fine-tuning）する現代の標準戦略',
                        'Immediate zero-shot relaxation and exploratory MD; modern standard is fine-tuning with a small custom DFT set'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3>
              {t(
                'カーネル法（GAP / sGDML）vs ニューラルネットワーク（MACE / DeePMD / NequIP）の使い分け',
                'When to Use Kernel Methods (GAP / sGDML) vs. Neural Networks (MACE / DeePMD / NequIP)'
              )}
            </h3>
            <div className="grid-2">
              <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                <strong style={{ color: 'var(--accent)' }}>
                  {t('カーネル法（GAP-SOAP, sGDML, FLARE）', 'Kernel Methods (GAP-SOAP, sGDML, FLARE)')}
                </strong>
                {isEn ? (
                  <ul style={{ fontSize: '0.84rem', margin: '8px 0 0', paddingLeft: 18 }}>
                    <li><strong>Strengths:</strong> Resistant to overfitting in ultra-small-data regimes (hundreds of frames) and yields <strong>analytical Gaussian-process uncertainty (variance <MathInline tex="\sigma^2" />)</strong> out of the box (ideal for on-the-fly active learning like FLARE).</li>
                    <li><strong>Weaknesses:</strong> Kernel matrix size and inference cost grow once <MathInline tex="N_{\mathrm{train}}" /> exceeds tens of thousands (requiring sparse inducing-point approximations).</li>
                  </ul>
                ) : (
                  <ul style={{ fontSize: '0.84rem', margin: '8px 0 0', paddingLeft: 18 }}>
                    <li><strong>強み：</strong> 学習データが数百点と極めて少ない領域で過学習しにくく、ガウス過程の<strong>解析的な予測不確実性（分散 <MathInline tex="\sigma^2" />）</strong>がそのまま手に入る（FLARE 等のオンザフライ学習に最適）。</li>
                    <li><strong>弱み：</strong> 訓練点数 <MathInline tex="N_{\mathrm{train}}" /> が数万点を超えるとカーネル行列サイズと推論コストが増大（スパース誘導点近似が必要）。</li>
                  </ul>
                )}
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                <strong style={{ color: 'var(--violet)' }}>
                  {t('ニューラルネット型（MACE, NequIP, DeePMD, Allegro）', 'Neural Networks (MACE, NequIP, DeePMD, Allegro)')}
                </strong>
                {isEn ? (
                  <ul style={{ fontSize: '0.84rem', margin: '8px 0 0', paddingLeft: 18 }}>
                    <li><strong>Strengths:</strong> Constant inference speed regardless of dataset size (tens of thousands to millions of structures), superb GPU parallelism, and scalable to periodic-table-wide foundation models.</li>
                    <li><strong>Weaknesses:</strong> Single models lack native uncertainty estimates, requiring ensembles (Query-by-Committee) or latent-space distance checks to detect extrapolation.</li>
                  </ul>
                ) : (
                  <ul style={{ fontSize: '0.84rem', margin: '8px 0 0', paddingLeft: 18 }}>
                    <li><strong>強み：</strong> データ量が数万〜数百万構造に増えても推論速度が一定で、GPU 並列化との相性が抜群。周期表横断の基盤モデル化が可能。</li>
                    <li><strong>弱み：</strong> 単体では不確実性が出ないため、アンサンブル（Query-by-Committee）や最終層特徴距離などで外挿を検知する必要がある。</li>
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <h3>
              {t(
                'ユニバーサル基盤モデル（uMLIP）の賢い使い方：ゼロショット・ファインチューニング・Δ-学習',
                'Smart Adoption of Universal Foundation Models (uMLIPs): Zero-Shot, Fine-Tuning & Δ-Learning'
              )}
            </h3>
            {isEn ? (
              <>
                <p>
                  Foundation models such as <strong>MACE-MP-0</strong> (Batatia et al., 2024) and <strong>CHGNet</strong> are pretrained on massive DFT relaxation trajectories (e.g., Materials Project MPtrj).
                  Before generating thousands of DFT frames from scratch, follow this modern 3-stage strategy:
                </p>
                <ol>
                  <li>
                    <strong>Zero-Shot Screening:</strong> Run geometry relaxations and exploratory MD directly with the pretrained model (+ DFT-D3 dispersion when needed) to locate candidate structures and reaction pathways immediately.
                  </li>
                  <li>
                    <strong>Fine-Tuning / Multi-Head Training:</strong> Adapt the weights with tens to hundreds of domain-specific DFT frames. <strong>Caution:</strong> When your DFT functional/pseudopotential (e.g., r²SCAN or B3LYP) differs from the pretraining dataset (e.g., PBE+U), use multi-head fine-tuning or replay data to avoid reference-energy mismatch and catastrophic forgetting.
                  </li>
                  <li>
                    <strong>Δ-Learning (Delta Learning):</strong> Rather than learning expensive quantum chemistry (CCSD(T) or hybrid DFT) directly, train an MLIP only on the difference <MathInline tex="\Delta E = E_{\mathrm{high}} - E_{\mathrm{low}}" /> relative to a fast baseline (semiempirical or PBE). Because the difference surface is much smoother, chemical accuracy (1 kcal/mol ≈ 43 meV) is reached with far fewer high-level evaluations.
                  </li>
                </ol>
              </>
            ) : (
              <>
                <p>
                  <strong>MACE-MP-0</strong>（Batatia et al., 2024）や <strong>CHGNet</strong> などの汎用基盤モデルは、Materials Project 等の大規模 DFT 軌跡データ（MPtrj 等）で事前学習されています。
                  ゼロから数千点の DFT 計算を作る前に、以下の 3 段階で導入するのが現代のベストプラクティスです。
                </p>
                <ol>
                  <li>
                    <strong>ゼロショット（Zero-shot）スクリーニング：</strong> まずは事前学習モデルそのまま（＋必要に応じ DFT-D3 分散力補正）で構造緩和や予備 MD を走らせ、候補構造や反応経路の当たりをつける。
                  </li>
                  <li>
                    <strong>ファインチューニング（Fine-tuning / Multi-head 学習）：</strong> 対象系に特有の DFT データ（数十〜数百構造）を追加して重みを微調整する。<strong>注意点：</strong> 事前学習データ（例：PBE+U）と自分の DFT（例：r²SCAN や B3LYP）の汎関数・擬ポテンシャルが違う場合、エネルギー基準のズレを防ぐため「マルチヘッド微調整」や十分なリプレイデータ混ぜ込みを行う。
                  </li>
                  <li>
                    <strong>Δ-ラーニング（Delta Learning）：</strong> 高精度量子化学（CCSD(T) やハイブリッド DFT）を直接学ぶ代わりに、高速なベースライン（半経験法や PBE）との差分{' '}
                    <MathInline tex="\Delta E = E_{\mathrm{high}} - E_{\mathrm{low}}" /> だけを MLIP で学習する手法。差分曲面は元の曲面より遥かに滑らかなため、極めて少ない高精度計算点で化学精度（1 kcal/mol ≈ 43 meV）に到達できます。
                  </li>
                </ol>
              </>
            )}
          </div>
        </div>
      )}

      {/* ======================== PRACTICE, VALIDATION & FAILURE MODES TAB ======================== */}
      {tab === 'practice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>
              {t(
                '失敗しない MLIP 構築・アクティブラーニング標準ワークフロー',
                'Standard 5-Step Workflow for Building Robust MLIPs with Active Learning'
              )}
            </h2>
            <p>
              {t(
                'Unke et al. (2021) および Brunken et al. (2025) に基づく、実務で再現性の高い 5 ステップの MLIP 開発手順です。',
                'A reproducible five-step MLIP development protocol distilled from Unke et al. (2021) and Brunken et al. (2025).'
              )}
            </p>
            <ol style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li>
                <strong>
                  {t(
                    'Step 1：初期データセットの多様性確保（平衡点だけでは絶対にダメ！）',
                    'Step 1: Ensure Initial Dataset Diversity (Never Sample Equilibrium Alone!)'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  {t(
                    '室温平衡 MD のスナップショットだけ集めても配置が似通っており、少し高温や歪みが加わると即座に外挿破綻します。高温 AIMD、体積伸縮（圧縮・膨張）、ランダム微小変位（rattling）、NEB 等の中間反応構造を意図的に混ぜて空間を広くカバーします。',
                    'Room-temperature equilibrium snapshots are tightly clustered and fail immediately under heating or strain. Intentionally mix high-temperature AIMD, volume compression/expansion, random rattling, and NEB intermediate structures to span configuration space.'
                  )}
                </div>
              </li>
              <li>
                <strong>
                  {t(
                    'Step 2：DFT ラベル計算の厳密な一貫性と収束管理',
                    'Step 2: Strict Consistency & Tight Convergence of DFT Reference Labels'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  {isEn ? (
                    <>
                      Enforce <strong>identical functional, pseudopotentials, plane-wave cutoff, and equivalent k-point density</strong> across all frames.
                      Because force noise above 10 meV/Å caps MLIP accuracy, tighten SCF convergence thresholds beyond defaults (e.g., <MathInline tex="10^{-7}\text{–}10^{-8}\text{ eV}" />).
                    </>
                  ) : (
                    <>
                      すべての構造で<strong>同一の汎関数・擬ポテンシャル・カットオフエネルギー・同等の k 点密度</strong>を厳守します。
                      力のノイズが 10 meV/Å を超えると MLIP の精度上限がそこで頭打ちになるため、SCF 収束閾値を通常より厳しめ（例：<MathInline tex="10^{-7}\text{–}10^{-8}\text{ eV}" />）に設定します。
                    </>
                  )}
                </div>
              </li>
              <li>
                <strong>
                  {t(
                    'Step 3：リークのないデータ分割（ランダムフレーム分割の罠を避ける）',
                    'Step 3: Leak-Free Train/Test Splitting (Avoid Random Frame Splits)'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  {isEn ? (
                    <>
                      Randomly splitting frames from a continuous AIMD trajectory puts near-duplicate geometries 1 fs apart into Train and Test, producing artificially low RMSE.
                      Always split by <strong>contiguous time blocks or independent trajectories/temperatures</strong> to measure true generalization.
                    </>
                  ) : (
                    <>
                      連続した AIMD 軌道からランダムにフレームを Train / Test に分けると、1 fs 隣のほぼ同一構造が Test に入り見かけの RMSE が不当に小さくなります。
                      必ず<strong>時間ブロック単位または独立した軌道・温度条件単位</strong>で分割して真の汎化性能を測ります。
                    </>
                  )}
                </div>
              </li>
              <li>
                <strong>
                  {t(
                    'Step 4：アクティブラーニング（Query-by-Committee）反復',
                    'Step 4: Iterative Active Learning (Query-by-Committee)'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  {isEn ? (
                    <>
                      Train an ensemble of <MathInline tex="M" /> models (typically 3–5) with different random seeds/splits, and monitor the per-atom force disagreement continuously during MLIP-MD:
                    </>
                  ) : (
                    <>
                      初期重みやデータ分割が異なる <MathInline tex="M" /> 個（通常 3〜5 個）のモデルを訓練し、MLIP-MD を走らせながら各原子の力の予測標準偏差（アンサンブル不一致度）を常時監視します。
                    </>
                  )}
                </div>
                <MathBlock
                  label={t('Query-by-Committee（アンサンブル力不確実性指標）', 'Query-by-Committee Ensemble Force-Uncertainty Metric')}
                  tex="\sigma_{F,i} = \sqrt{\frac{1}{M}\sum_{m=1}^{M} \left\| \mathbf{F}_i^{(m)} - \bar{\mathbf{F}}_i \right\|^2}, \qquad \sigma_{\mathrm{low}} < \max_i \sigma_{F,i} < \sigma_{\mathrm{high}}"
                />
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                  {isEn ? (
                    <>
                      Note: Automatically select only &ldquo;moderately novel&rdquo; frames above <MathInline tex="\sigma_{\mathrm{low}}" /> for DFT relabeling and retraining—exclude already-exploded unphysical geometries with <MathInline tex="\sigma > \sigma_{\mathrm{high}}" />.
                    </>
                  ) : (
                    <>
                      ※ <MathInline tex="\sigma_{\mathrm{low}}" /> を超えた「ほどよく未知な構造」だけを自動抽出して DFT 計算し再学習します（すでに完全に崩壊した <MathInline tex="\sigma > \sigma_{\mathrm{high}}" /> の非物理構造は除外するのがコツ）。
                    </>
                  )}
                </div>
              </li>
              <li>
                <strong>
                  {t(
                    'Step 5：動的 MD 検証（静的 RMSE ではなく物理観測量で合否判定）',
                    'Step 5: Dynamical MD Validation (Judge by Physical Observables, Not Static RMSE Alone)'
                  )}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  {t(
                    '最終的な採用判定は、目的温度・圧力での長時間 MD におけるエネルギー保存・構造安定性・動的物性で行います。',
                    'Final acceptance must be decided by energy conservation, structural stability, and dynamical observables over long MD runs at target temperature and pressure.'
                  )}
                </div>
              </li>
            </ol>
          </div>

          <div className="card">
            <h2>
              <span className="badge badge-rose">{t('最重要教訓', 'Critical Lesson')}</span>{' '}
              {t(
                '「Forces are not Enough」— 静的 RMSE が低くても MD が崩壊する理由',
                '"Forces Are Not Enough" — Why Low Static RMSE Can Still Collapse in MD'
              )}
            </h2>
            {isEn ? (
              <p>
                Fu et al. (2023, <em>Forces are not Enough</em>, arXiv:2210.07237) demonstrated across large benchmarks that even MLIPs with outstanding test-set force MAE/RMSE can suffer <strong>structural collapse, unphysical bond rupture, or energy blow-up</strong> during long MD trajectories.
              </p>
            ) : (
              <p>
                Fu ら（2023, <em>Forces are not Enough</em>, arXiv:2210.07237）は、テストセット上の力 MAE/RMSE が極めて優秀な MLIP であっても、
                実際に長時間 MD を実行すると<strong>構造崩壊・結合の異常断裂・エネルギー爆発</strong>を起こし得ることを大規模ベンチマークで実証しました。
              </p>
            )}
            <div className="callout callout-amber">
              {isEn ? (
                <>
                  <strong>Why Does This Happen?</strong>{' '}
                  MLIP-MD accumulates prediction errors autoregressively over 10⁵–10⁷ steps.
                  If even a single unvisited region of the high-dimensional PES contains a spurious <strong>&ldquo;potential hole&rdquo;</strong>, a random thermal fluctuation can pull atoms into that hole irreversibly, crashing the simulation (you can reproduce this in Interactive Lab ①!).
                </>
              ) : (
                <>
                  <strong>なぜ起きるのか？</strong>
                  MLIP-MD は 10 万〜1000 万ステップにわたり予測誤差を自己回帰的に蓄積します。
                  高次元ポテンシャル曲面のどこか 1 箇所に未学習の<strong>「偽のエネルギーの谷（ポテンシャルの穴：Hole）」</strong>があると、熱揺らぎで偶然そこへ近づいた瞬間に粒子が穴へ吸い込まれ、二度と戻れずシミュレーションが崩壊します（体験ラボ①の 1D MLIP-MD テストで再現できます！）。
                </>
              )}
            </div>

            <h3 style={{ marginTop: 14 }}>
              {t(
                '静的 RMSE に加えて必ず確認すべき 5 つの動的検証指標',
                'Essential Dynamical Validation Metrics Beyond Static RMSE'
              )}
            </h3>
            <div className="grid-2">
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>{t('1. NVE エネルギー保存テスト', '1. NVE Energy Conservation Test')}</strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  {t(
                    '熱浴を切った NVE-MD で全エネルギーが漂流（ドリフト）しないか確認。力の保存性・カットオフの滑らかさ・Δt 妥当性を一発で検査できます。',
                    'Verify zero total-energy drift in unthermostatted NVE-MD—simultaneously testing force conservativeness, cutoff smoothness, and time-step Δt.'
                  )}
                </div>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>
                  {t('2. 動径分布関数', '2. Radial Distribution Function')} <MathInline tex="g(r)" />{' '}
                  {t('と配位数', '& Coordination Number')}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  {t(
                    '短距離ピーク位置・幅・最小値が短時間 AIMD や実験 X 線/中性子回折と一致するか（非物理的な原子接近がないか）を検証。',
                    'Check whether short-range peak positions, widths, and minima match short AIMD or X-ray/neutron diffraction without unphysical atom overlap.'
                  )}
                </div>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>
                  {t('3. 自己拡散係数', '3. Self-Diffusion Coefficient')} <MathInline tex="D" />{' '}
                  {t('と粘度', '& Viscosity')}
                </strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  {t(
                    'ポテンシャル障壁のわずかな系統誤差（数 meV）が指数関数的に効くため、静的 RMSE よりも遥かに鋭敏なテストになります。',
                    'Small systematic barrier errors (a few meV) amplify exponentially in transport kinetics, making D and η far more sensitive than static RMSE.'
                  )}
                </div>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>{t('4. 振動状態密度（VDOS）・フォノン分散', '4. Vibrational DOS (VDOS) & Phonon Dispersion')}</strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  {t(
                    'ポテンシャルの 2 次微分（曲率 / Hessian）が正しいかを検証。虚数振動数（不安定モード）の有無をチェックします。',
                    'Validates second derivatives (PES curvature / Hessian) and checks for spurious imaginary frequencies (unstable modes).'
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>{t('現場で頻発する 6 つの失敗パターンと処方箋', '6 Common MLIP Failure Modes & Practical Remedies')}</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('失敗パターン', 'Failure Mode')}</th>
                    <th>{t('典型的な症状', 'Typical Symptom')}</th>
                    <th>{t('原因と実践的な対策', 'Root Cause & Practical Fix')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('① 原子重なり・高エネ衝突崩壊', '① Atomic Overlap / High-Energy Blow-Up')}</strong></td>
                    <td>
                      {t(
                        '高温 MD やイオン照射で 2 原子が 0.5 Å 以下にめり込み NaN 爆発',
                        'Two atoms approach < 0.5 Å in high-T MD or irradiation and explode to NaN'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>Training set lacks close-contact repulsive pairs. <strong>Fix:</strong> Add an analytical ZBL repulsive prior or include compressed/rattled dimers.</>
                      ) : (
                        <>学習データに近距離斥力領域が無い。<strong>対策：</strong> ZBL 斥力事前項を解析的に加算するか、圧縮構造を学習データに追加。</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('② DFT 収束ノイズ汚染', '② DFT Convergence Noise Pollution')}</strong></td>
                    <td>
                      {t(
                        'モデルを大きくしても Force RMSE が下がらない・MD がガタつく',
                        'Force RMSE stalls even for larger models; MD trajectories look jittery'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>Real-space grid egg-box errors or unconverged SCF inject noisy forces. <strong>Fix:</strong> Tighten SCF tolerances and filter out unconverged frames automatically.</>
                      ) : (
                        <>DFT の実空間グリッド（egg-box 効果）や SCF 未収束が偽の力を混入。<strong>対策：</strong> SCF 閾値を厳格化し、未収束フレームを自動除外。</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('③ 分散力（vdW）欠落による密度ズレ', '③ Density Drift from Missing vdW Dispersion')}</strong></td>
                    <td>
                      {t(
                        '液体や層状結晶の NPT-MD で体積が膨張・気化してしまう',
                        'Liquids or layered crystals expand or vaporize during NPT-MD'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>Underlying PBE reference lacks dispersion (not the MLIP&apos;s fault!). <strong>Fix:</strong> Include DFT-D3/D4 in training labels or add analytical D3 at inference.</>
                      ) : (
                        <>学習元の PBE 汎関数が分散力を欠いている（MLIP のせいではない！）。<strong>対策：</strong> 学習データ自体に DFT-D3/D4 を含めるか、推論時に解析的 D3 補正を加算。</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('④ 孤立原子エネルギーの未減算', '④ Unsubtracted Isolated-Atom Energies')}</strong></td>
                    <td>
                      {t(
                        '組成の異なる構造を混ぜるとエネルギー誤差が極端に悪化',
                        'Energy errors spike dramatically across mixed stoichiometries'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>Core/isolated-atom energies account for &gt;99% of total energy. <strong>Fix:</strong> Subtract per-element reference energies <MathInline tex="E_0(Z_i)" /> and train on cohesive/formation energies.</>
                      ) : (
                        <>全エネルギーの 99% 以上を占める内殻・孤立原子エネルギーをそのまま学習している。<strong>対策：</strong> 元素ごとの孤立原子基準エネルギー <MathInline tex="E_0(Z_i)" /> を差し引いた形成・凝集エネルギーを学習。</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('⑤ 磁気・スピン状態・電荷状態の混在', '⑤ Mixed Spin or Charge States')}</strong></td>
                    <td>
                      {t(
                        '遷移金属酸化物や錯体で同じ座標なのにエネルギーが一致しない',
                        'Identical coordinates yield conflicting energies in transition-metal oxides/complexes'
                      )}
                    </td>
                    <td>
                      {isEn ? (
                        <>Mixing high/low spin or oxidation states makes E(R) multi-valued. <strong>Fix:</strong> Standardize spin states or adopt magnetic/charge-aware models (CHGNet, 4G-HDNNP).</>
                      ) : (
                        <>高スピン／低スピンや酸化数が異なる DFT 解が混在すると多価関数になり学習不能。<strong>対策：</strong> スピン状態を統一するか、磁気モーメント／電荷を明示入力するモデル（CHGNet, 4G-HDNNP 等）を使用。</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('⑥ 温度・相空間のカバー不足', '⑥ Insufficient Temperature / Phase-Space Coverage')}</strong></td>
                    <td>
                      {t(
                        '300 K では動くが 600 K や相転移点で崩壊',
                        'Stable at 300 K but crashes at 600 K or near phase transitions'
                      )}
                    </td>
                    <td>
                      {t(
                        '目標温度より 1.3〜1.5 倍高い温度での探索やメタダイナミクス＋アクティブラーニングで遷移状態・高エネルギー領域を事前補完。',
                        'Pre-cover high-energy and transition-state regions by sampling at 1.3–1.5× target temperature or combining metadynamics with active learning.'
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
          title={t('機械学習ポテンシャル（MLIP）理解度クイズ', 'Machine Learning Interatomic Potentials (MLIP) Quiz')}
          questions={mlipQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="mlip" />

      <ReferenceList topic="mlip" />
    </GlossaryScope>
  );
};
