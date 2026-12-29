import React, { useState } from 'react';
import { Atom, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks, Box } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { DFTSimulator } from '../components/DFTSimulator';
import { Sim3DLab } from '../components/Sim3DLab';
import { DFTFunctionalLab } from '../components/DFTFunctionalLab';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { DFT_DEEP_THEORY } from '../data/deepTheory/dftTheory';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface DFTPageProps {
  level: DifficultyLevel;
}

type DFTTab = 'sim' | 'sim3d' | 'functional' | 'workflow' | 'theory' | 'ladder' | 'quiz';

export const DFTPage: React.FC<DFTPageProps> = ({ level }) => {
  const [tab, setTab] = useState<DFTTab>('sim');
  const { isEn, t } = useLanguage();
  const dftQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'dft');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Atom size={14} /> Density Functional Theory · Quantum Mechanics
        </div>
        <h1>
          {t(
            'DFT（密度汎関数理論）と自己無撞着（SCF）計算',
            'Density Functional Theory (DFT) & Self-Consistent Field (SCF) Calculations'
          )}
        </h1>
        <p>
          {t(
            '多電子系の複雑な波動関数を直接解く代わりに、わずか3次元空間の「電子密度 ρ(r)」を主役に据えることで、化学結合・反応障壁・表面電荷（COSMO入力）を第一原理から高精度に計算する現代量子化学・物性物理の標準手法です。',
            'Instead of directly solving the intractable many-electron wavefunction, DFT centers on the 3D electron density ρ(r)—serving as the standard first-principles workhorse in quantum chemistry and condensed-matter physics for computing chemical bonds, reaction barriers, and surface screening charges (COSMO inputs).'
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> {t('① 1D Kohn-Sham SCF ラボ', '① 1D Kohn–Sham SCF Lab')}
        </button>
        <button className={`sub-tab ${tab === 'sim3d' ? 'active' : ''}`} onClick={() => setTab('sim3d')}>
          <Box size={16} /> {t('3D 軌道・電子雲ビューア', '3D Orbital & Cloud Viewer')}
        </button>
        <button className={`sub-tab ${tab === 'functional' ? 'active' : ''}`} onClick={() => setTab('functional')}>
          <FlaskConical size={16} /> {t('② 汎関数 ＆ 基底関数 比較ラボ', '② Functionals & Basis Sets Lab')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> {t('③ 実装体験（セル→基底→SCF→最適化）', '③ Workflow Lab (Cell → Basis → SCF → Opt)')}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory Guide (Level-Adaptive)')}
        </button>
        <button className={`sub-tab ${tab === 'ladder' ? 'active' : ''}`} onClick={() => setTab('ladder')}>
          <Layers size={16} /> {t('ヤコブの梯子（汎関数の選び方）', "Jacob's Ladder (Choosing Functionals)")}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> {t('理解度クイズ', 'Quiz')}
        </button>
      </div>

      {tab === 'sim' && <DFTSimulator level={level} />}
      {tab === 'sim3d' && <Sim3DLab mode="dft" />}
      {tab === 'functional' && <DFTFunctionalLab level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="dft" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="dft" />
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner')}</span>{' '}
                {t(
                  'なぜ「波動関数」から「電子密度」に変えると劇的に楽になるの？',
                  'Why Does Switching from Wavefunctions to Electron Density Make Things Dramatically Simpler?'
                )}
              </h2>
              {isEn ? (
                <p>
                  A single water molecule contains 10 electrons, and a small protein contains tens of thousands.
                  In the original Schrödinger equation, tracking the <MathInline tex="(x, y, z)" /> coordinates of all <MathInline tex="N" /> electrons simultaneously requires a{' '}
                  <MathInline tex="3N" />-dimensional function, which rapidly overwhelms even supercomputers (Walter Kohn called this the &ldquo;exponential wall&rdquo;).
                </p>
              ) : (
                <p>
                  たとえば水分子1個には10個の電子、小さなタンパク質なら数万個の電子が含まれます。
                  量子力学の元の式（Schrödinger方程式）では、<MathInline tex="N" /> 個の電子それぞれの <MathInline tex="(x, y, z)" /> を同時に考えるため{' '}
                  <MathInline tex="3N" /> 次元もの巨大な関数が必要になり、スーパーコンピュータでもすぐに限界が来ます（ウォルター・コーンはこれを「指数関数の壁」と呼びました）。
                </p>
              )}
              <SectionConceptDiagram id="dft-wave-to-density" />
              <div className="callout callout-emerald">
                {isEn ? (
                  <>
                    <strong>The DFT Paradigm Shift:</strong> Instead of labeling and tracking each individual electron,
                    DFT computes the energy using only a 3D map—the electron density ρ(r)—that tells you{' '}
                    <strong>how dense the electron cloud is at each point (x, y, z) in space</strong>.
                    As Burke (2012) notes, for the same computational budget DFT can treat roughly <strong>10× more atoms</strong> than high-accuracy wavefunction methods (such as CCSD(T)), making it the standard tool across chemistry and materials science.
                  </>
                ) : (
                  <>
                    <strong>DFTの発想転換：</strong> 個々の電子に背番号をつけて追跡するのをやめ、
                    <strong>「空間の各点 (x, y, z) に電子の雲がどれくらい濃く分布しているか」</strong>という3次元の地図（電子密度 ρ(r)）だけでエネルギーを計算します。
                    Burke (2012) が述べる通り、DFT は高精度波動関数法（CCSD(T) 等）と比べて同じ計算資源で<strong>常に約 10 倍大きい原子数</strong>を扱えるため、材料科学・化学の標準ツールとなっています。
                  </>
                )}
              </div>
              <div className="grid-2" style={{ marginTop: 12 }}>
                <div className="callout" style={{ margin: 0, fontSize: '0.83rem' }}>
                  {isEn ? (
                    <>
                      <strong>5 Historical Milestones (Lineage of 5 Landmark Papers)</strong>
                      <br />
                      1964 HK Theorems (density determines everything) → 1965 KS Equations (1-electron SCF) → 1993 Becke Hybrid (basis for B3LYP in molecular chemistry) → 1996 PBE (non-empirical GGA standard for solids) → 2012 Burke Perspective (limitations &amp; future frontiers).
                    </>
                  ) : (
                    <>
                      <strong>歴史の 5 マイルストーン（共有 5 論文の系譜）</strong>
                      <br />
                      1964 HK 定理（電子密度がすべてを決める）→ 1965 KS 方程式（1 電子 SCF 化）→ 1993 Becke ハイブリッド（分子化学の標準 B3LYP へ）→ 1996 PBE（非経験的 GGA・固体材料の標準）→ 2012 Burke 総説（限界と次世代課題）。
                    </>
                  )}
                </div>
                <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.83rem' }}>
                  {isEn ? (
                    <>
                      <strong>4 Classic Limitations of DFT (Burke, 2012)</strong>
                      <br />
                      (1) Band-gap underestimation in solids, (2) missing van der Waals (vdW) dispersion forces, (3) over-delocalization in strongly correlated systems such as transition-metal oxides, and (4) excited-state charge-transfer errors in TDDFT.
                    </>
                  ) : (
                    <>
                      <strong>DFT の 4 つの代表的限界（Burke, 2012）</strong>
                      <br />
                      ① 固体バンドギャップの過小評価、② 分子間分散力（vdW）の欠落、③ 遷移金属酸化物など強相関系の過非局在化、④ 励起状態（TDDFT の電荷移動誤差）。
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {level === 'intermediate' && (
            <div className="card">
              <h2>
                <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate')}</span>{' '}
                {t('Hohenberg-Kohn 定理と Kohn-Sham 方程式', 'Hohenberg–Kohn Theorems & Kohn–Sham Equations')}
              </h2>
              {isEn ? (
                <p>
                  The <strong>Hohenberg–Kohn First and Second Theorems (1964)</strong> guarantee that the ground-state energy in an external potential is uniquely determined as a functional{' '}
                  <MathInline tex="E[\rho]" /> of the electron density <MathInline tex="\rho(\mathbf{r})" />, and that it attains its minimum at the exact ground-state density.
                </p>
              ) : (
                <p>
                  <strong>Hohenberg-Kohn 第1・第2定理（1964）</strong>は、外部ポテンシャル中の基底状態エネルギーが電子密度{' '}
                  <MathInline tex="\rho(\mathbf{r})" /> の汎関数 <MathInline tex="E[\rho]" /> として一意に決まり、真の基底状態密度で最小値を取ることを保証します。
                </p>
              )}
              <SectionConceptDiagram id="dft-hk-ks" />
              <MathBlock
                label={t('Kohn-Sham 全エネルギー汎関数', 'Kohn–Sham Total Energy Functional')}
                tex={
                  isEn
                    ? 'E[\\rho] = T_s[\\rho] + \\int v_{\\mathrm{ext}}(\\mathbf{r})\\rho(\\mathbf{r})\\,d\\mathbf{r} + \\underbrace{\\frac{1}{2}\\iint \\frac{\\rho(\\mathbf{r})\\rho(\\mathbf{r}\')}{|\\mathbf{r}-\\mathbf{r}\'|}d\\mathbf{r}d\\mathbf{r}\'}_{E_{\\mathrm{H}}[\\rho]\\text{ (Hartree repulsion)}} + E_{xc}[\\rho]'
                    : 'E[\\rho] = T_s[\\rho] + \\int v_{\\mathrm{ext}}(\\mathbf{r})\\rho(\\mathbf{r})\\,d\\mathbf{r} + \\underbrace{\\frac{1}{2}\\iint \\frac{\\rho(\\mathbf{r})\\rho(\\mathbf{r}\')}{|\\mathbf{r}-\\mathbf{r}\'|}d\\mathbf{r}d\\mathbf{r}\'}_{E_{\\mathrm{H}}[\\rho]\\text{（Hartree斥力）}} + E_{xc}[\\rho]'
                }
                legend={[
                  {
                    symbol: 'T_s[\\rho]',
                    meaning: t(
                      '相互作用しない仮想電子（KS軌道）の運動エネルギー',
                      'Kinetic energy of fictitious non-interacting electrons (KS orbitals)'
                    ),
                  },
                  {
                    symbol: 'E_{\\mathrm{H}}[\\rho]',
                    meaning: t(
                      '電子雲同士の古典的クーロン反発エネルギー',
                      'Classical electrostatic (Hartree) repulsion of the electron cloud'
                    ),
                  },
                  {
                    symbol: 'E_{xc}[\\rho]',
                    meaning: t(
                      '交換相関エネルギー（パウリ排他律・電子相関・運動エネルギー差をすべて集約）',
                      'Exchange-correlation energy (collects Pauli exchange, electron correlation, and kinetic-energy residual)'
                    ),
                  },
                ]}
              />
              {isEn ? (
                <p>
                  Applying the variational principle yields the one-electron <strong>Kohn–Sham equations</strong> in an effective potential.
                  Because <MathInline tex="v_{\mathrm{eff}}[\rho]" /> depends on the unknown density <MathInline tex="\rho" /> itself,
                  the equations are solved via a <strong>Self-Consistent Field (SCF) cycle</strong>: initial guess → diagonalization → density mixing → iterate until convergence.
                </p>
              ) : (
                <p>
                  変分原理を適用すると、1電子有効ポテンシャル中の <strong>Kohn-Sham 方程式</strong>が得られます。
                  ポテンシャル <MathInline tex="v_{\mathrm{eff}}[\rho]" /> が求めるべき密度 <MathInline tex="\rho" /> に依存するため、
                  初期推定 → 対角化 → 新密度混合を繰り返す <strong>SCF（Self-Consistent Field）サイクル</strong>で解きます。
                </p>
              )}
              <MathBlock
                label={t('Kohn-Sham 方程式', 'Kohn–Sham Equations')}
                tex="\left[ -\frac{1}{2}\nabla^2 + v_{\mathrm{ext}}(\mathbf{r}) + v_{\mathrm{H}}[\rho](\mathbf{r}) + v_{xc}[\rho](\mathbf{r}) \right] \psi_i(\mathbf{r}) = \varepsilon_i \psi_i(\mathbf{r}), \qquad \rho(\mathbf{r}) = \sum_{i} f_i |\psi_i(\mathbf{r})|^2"
              />
              <h3>
                {t(
                  '基底関数系：ガウス型軌道（GTO）vs 平面波（PW）＋擬ポテンシャル',
                  'Basis Sets: Gaussian-Type Orbitals (GTO) vs. Plane Waves (PW) + Pseudopotentials'
                )}
              </h3>
              <div className="grid-2" style={{ marginTop: 10 }}>
                <div className="callout" style={{ margin: 0, fontSize: '0.85rem' }}>
                  {isEn ? (
                    <>
                      <strong>For Isolated Molecules: Localized Gaussian Basis (ORCA / Gaussian)</strong>
                      <br />
                      Expands orbitals in atom-centered Gaussians (e.g., <span className="mono">def2-TZVP</span>, <span className="mono">6-311G**</span>). Ideal for organic molecules, complexes, and COSMO-RS inputs.
                    </>
                  ) : (
                    <>
                      <strong>孤立分子向け：局在ガウス基底（ORCA / Gaussian）</strong>
                      <br />
                      原子中心のガウス関数（例：<span className="mono">def2-TZVP</span>, <span className="mono">6-311G**</span>）で軌道を展開。有機分子・錯体・COSMO-RS 入力計算に最適。
                    </>
                  )}
                </div>
                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.85rem' }}>
                  {isEn ? (
                    <>
                      <strong>For Solids &amp; Periodic Systems: Plane Waves + PAW (VASP / QE)</strong>
                      <br />
                      Expands orbitals in Bloch plane waves <MathInline tex="e^{i(\mathbf{k}+\mathbf{G})\cdot\mathbf{r}}" />. Core electrons are replaced by smooth <strong>pseudopotentials / PAW</strong>, with reciprocal-space <strong>k-point sampling</strong> for crystal bands and surface catalysis.
                    </>
                  ) : (
                    <>
                      <strong>固体・周期系向け：平面波基底＋PAW（VASP / QE）</strong>
                      <br />
                      Bloch の定理に従う平面波 <MathInline tex="e^{i(\mathbf{k}+\mathbf{G})\cdot\mathbf{r}}" /> で展開。内殻電子を滑らかな<strong>擬ポテンシャル / PAW 法</strong>に置き換え、逆格子空間の <strong>k点サンプリング</strong>で結晶バンド・表面反応を計算。
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h2>
                <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced')}</span>{' '}
                {t(
                  '変分構造・自己相互作用誤差と SCF 数値安定性',
                  'Variational Structure, Self-Interaction Error & SCF Numerical Stability'
                )}
              </h2>
              {isEn ? (
                <p>
                  In the rigorous Levy–Lieb constrained-search formulation, the universal functional is defined as{' '}
                  <MathInline tex="F[\rho] = \min_{\Psi \to \rho} \langle \Psi | \hat{T} + \hat{V}_{ee} | \Psi \rangle" />.
                  Because practical DFT must approximate <MathInline tex="E_{xc}[\rho]" />, several fundamental challenges arise (Burke, 2012):
                </p>
              ) : (
                <p>
                  厳密な Levy-Lieb 制約付き探索（Constrained Search）により、普遍汎関数は{' '}
                  <MathInline tex="F[\rho] = \min_{\Psi \to \rho} \langle \Psi | \hat{T} + \hat{V}_{ee} | \Psi \rangle" /> と定義されます。
                  しかし実用DFTでは <MathInline tex="E_{xc}[\rho]" /> を近似せざるを得ず、以下の本質的課題が生じます（Burke, 2012）。
                </p>
              )}
              {isEn ? (
                <ul>
                  <li>
                    <strong>Self-Interaction Error (SIE):</strong> The Hartree term <MathInline tex="E_{\mathrm{H}}[\rho]" /> contains an unphysical repulsion of an electron with itself. Exact <MathInline tex="E_{xc}" /> cancels this completely, but LDA/GGA approximations leave a residual error that causes over-delocalization and severe semiconductor band-gap underestimation.
                  </li>
                  <li>
                    <strong>Missing Dispersion (van der Waals) Forces:</strong> Semilocal functionals (LDA/GGA) cannot describe long-range induced-dipole correlations, making Grimme&apos;s empirical <strong>DFT-D3 / D4 dispersion corrections</strong> or nonlocal functionals (vdW-DF) essential for organic crystals and molecular adsorption.
                  </li>
                  <li>
                    <strong>SCF Convergence Acceleration:</strong> Simple linear density mixing suffers from charge sloshing in metals and elongated cells; production codes (VASP, QE, ORCA) employ <strong>Pulay DIIS</strong> and <strong>Broyden / Kerker preconditioning</strong>.
                  </li>
                  <li>
                    <strong>Excited States (TD-DFT) &amp; Strong Correlation (DFT+U):</strong> Ground-state DFT cannot directly predict optical absorption (UV-Vis) or emission, so linear-response <strong>TD-DFT (Time-Dependent DFT)</strong> is used. For localized <MathInline tex="d/f" /> electrons in transition-metal oxides, a Hubbard correction (<strong>DFT+U</strong>) is widely applied to mitigate SIE.
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <strong>自己相互作用誤差（SIE）</strong>：Hartree 項 <MathInline tex="E_{\mathrm{H}}[\rho]" /> には電子が自分自身と反発する非物理的寄与が含まれます。厳密には <MathInline tex="E_{xc}" /> がこれを完全相殺すべきですが、LDA/GGA では相殺が不完全になり、電子密度の過度な非局在化や半導体のバンドギャップ過小評価を招きます。
                  </li>
                  <li>
                    <strong>分散力（van der Waals）の欠落</strong>：半局所汎関数（LDA / GGA）は遠距離の誘起双極子相関を記述できないため、有機結晶や分子吸着では Grimme の <strong>DFT-D3 / D4 経験分散補正</strong>や非局所汎関数（vdW-DF）が必須です。
                  </li>
                  <li>
                    <strong>SCF 収束加速</strong>：単純な線形混合では金属系や長鎖系で電荷振動（Charge sloshing）が起きやすいため、実務コード（VASP, QE, ORCA 等）では <strong>Pulay の DIIS 法</strong>や <strong>Broyden / Kerker 予条件付け</strong>が使われます。
                  </li>
                  <li>
                    <strong>励起状態（TD-DFT）と強相関補正（DFT+U）</strong>：通常の基底状態 DFT では光吸収（UV-Vis）や発光を直接扱えないため、時間依存の摂動応答を解く <strong>TD-DFT（時間依存密度汎関数理論）</strong>を用います。また遷移金属酸化物の局在 <MathInline tex="d/f" /> 電子の自己相互作用誤差には、Hubbard パラメータを加える <strong>DFT+U</strong> が広く採用されます。
                  </li>
                </ul>
              )}
            </div>
          )}

          <DeepTheorySection level={level} chapters={DFT_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'ladder' && (
        <div className="card">
          <h2>
            {t(
              'Perdew の「ヤコブの梯子」— 交換相関汎関数の階層',
              "Perdew's Jacob's Ladder — Hierarchy of Exchange-Correlation Functionals"
            )}
          </h2>
          <p className="text-secondary">
            {t(
              '化学精度（天国）へ近づくほど高度な入力情報を使い、精度と計算コストが上昇します（Burke, 2012）。',
              'Climbing toward chemical accuracy ("heaven") incorporates richer physical ingredients, increasing both accuracy and computational cost (Burke, 2012).'
            )}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>{t('階層（Rung）', 'Rung')}</th>
                  <th>{t('使用する情報', 'Physical Ingredients')}</th>
                  <th>{t('代表汎関数', 'Representative Functionals')}</th>
                  <th>{t('特徴・主な用途', 'Key Characteristics & Typical Uses')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>{t('1段目：LDA', 'Rung 1: LDA')}</strong></td>
                  <td>{t('局所電子密度', 'Local density')} <MathInline tex="\rho(\mathbf{r})" /></td>
                  <td>SVWN, PZ</td>
                  <td>
                    {t(
                      '一様電子ガス基準。結合長は良好だが分子を約 1 eV/bond 過結合（PBE 1996 Table I: MAE 31.4 kcal/mol）。',
                      'Based on the uniform electron gas. Good bond lengths, but overbinds molecules by ~1 eV/bond (PBE 1996 Table I: MAE 31.4 kcal/mol).'
                    )}
                  </td>
                </tr>
                <tr>
                  <td><strong>{t('2段目：GGA', 'Rung 2: GGA')}</strong></td>
                  <td>
                    <MathInline tex="\rho" /> {t('＋ 密度勾配', '+ density gradient')} <MathInline tex="\nabla\rho" />
                  </td>
                  <td>PBE, BP86, BLYP</td>
                  <td>
                    {t(
                      'PBE (1996) は非経験パラメータのみで MAE 7.9 kcal/mol へ改善。固体・材料計算（PBE）と COSMO 入力（BP86）の標準。',
                      'PBE (1996) reduces atomization MAE to 7.9 kcal/mol with purely non-empirical parameters. Standard for solids/materials (PBE) and COSMO inputs (BP86).'
                    )}
                  </td>
                </tr>
                <tr>
                  <td><strong>{t('3段目：meta-GGA', 'Rung 3: meta-GGA')}</strong></td>
                  <td>
                    {t('＋ 運動エネルギー密度', '+ kinetic energy density')} <MathInline tex="\tau(\mathbf{r})" />
                  </td>
                  <td>SCAN, r²SCAN, TPSS</td>
                  <td>
                    {t(
                      '分子・固体・表面を同時に高精度化できる次段階（Burke, 2012, Sec. III）。',
                      'Simultaneously improves accuracy across molecules, solids, and surfaces at modest extra cost (Burke, 2012, Sec. III).'
                    )}
                  </td>
                </tr>
                <tr>
                  <td><strong>{t('4段目：ハイブリッド', 'Rung 4: Hybrid')}</strong></td>
                  <td>{t('＋ Hartree-Fock 厳密交換の一部混合', '+ fraction of exact Hartree–Fock exchange')}</td>
                  <td>B3LYP, PBE0, HSE06, ωB97X-D</td>
                  <td>
                    {t(
                      'Becke (1993) の断熱接続（a₀=20% HF 混合）で G1 MAE を 5.7 → 2.4 kcal/mol へ半減。分子化学（B3LYP）や半導体ギャップ（HSE）の定番。',
                      "Becke's (1993) adiabatic connection (a₀ = 20% HF mix) halved G1 MAE from 5.7 to 2.4 kcal/mol. Workhorse for molecular chemistry (B3LYP) and semiconductor band gaps (HSE06)."
                    )}
                  </td>
                </tr>
                <tr>
                  <td><strong>{t('5段目：二重ハイブリッド / RPA', 'Rung 5: Double Hybrid / RPA')}</strong></td>
                  <td>{t('＋ 非占有軌道（摂動相関）', '+ unoccupied orbitals (perturbative correlation)')}</td>
                  <td>B2PLYP, RPA</td>
                  <td>
                    {t(
                      'RPA は厳密交換と vdW を自然に含み、次世代の非経験ベースライン候補（Burke, 2012, Sec. XI）。',
                      'RPA naturally includes exact exchange and van der Waals dispersion, making it a leading next-generation non-empirical baseline (Burke, 2012, Sec. XI).'
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="callout callout-violet" style={{ marginTop: 14, marginBottom: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <>
                <strong>Next-Generation DFT Paradigms Highlighted by Burke (2012, Sec. XI):</strong>{' '}
                (1) <strong>OEP (Optimized Effective Potential)</strong> (orbital-dependent exact exchange eliminating SIE),{' '}
                (2) <strong>RPA (Random Phase Approximation)</strong> (many-body baseline with exact exchange + vdW), and{' '}
                (3) <strong>DMFT / 1-RDM Functional Theory</strong> (treating strong correlation directly via density matrices beyond standard KS).
              </>
            ) : (
              <>
                <strong>Burke (2012) Sec. XI が挙げる次世代 DFT パラダイム：</strong>
                ① <strong>OEP（最適化有効ポテンシャル）</strong>（軌道依存の厳密交換で SIE 除去）、
                ② <strong>RPA（乱雑位相近似）</strong>（厳密交換＋vdW を含む多体ベースライン）、
                ③ <strong>DMFT / 1-RDM 汎関数理論</strong>（KS 方程式を使わず密度行列から直接強相関系を扱う新枠組み）。
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection
          title={t('DFT（密度汎関数理論）理解度クイズ', 'DFT (Density Functional Theory) Quiz')}
          questions={dftQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="dft" />

      <ReferenceList topic="dft" />
    </GlossaryScope>
  );
};
