import React, { useState } from 'react';
import {
  Waves,
  FlaskConical,
  BookOpen,
  Grid3x3,
  HelpCircle,
  Wind,
  Radio,
  ListChecks,
  Box,
} from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { MultiscaleFEMSimulator } from '../components/MultiscaleFEMSimulator';
import { Sim3DLab } from '../components/Sim3DLab';
import { FEMMeshComparisonLab } from '../components/FEMMeshComparisonLab';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import {
  CFD_DEEP_THEORY,
  MICROWAVE_DEEP_THEORY,
  FEM_CORE_DEEP_THEORY,
} from '../data/deepTheory/femTheory';
import { FEM_MESH_SOLVER_DEEP_THEORY } from '../data/deepTheory/femMeshSolverTheory';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface MultiscaleFEMPageProps {
  level: DifficultyLevel;
  relayedMaterialId?: string;
  onRelayToSurrogate?: (materialId: string) => void;
}

type FEMTab = 'sim' | 'sim3d' | 'workflow' | 'mesh-lab' | 'mesh-solver' | 'cfd-theory' | 'mw-theory' | 'theory' | 'quiz';

export const MultiscaleFEMPage: React.FC<MultiscaleFEMPageProps> = ({
  level,
  relayedMaterialId,
  onRelayToSurrogate,
}) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<FEMTab>('sim');
  const femQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'fem');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Waves size={14} /> Continuum Multiphysics (FEM) · Mesh &amp; Solver · CFD · Microwave
        </div>
        <h1>
          {t(
            '有限要素法（FEM：CFD・マイクロ波・メッシュ＆ソルバー）',
            'Finite Element Method (FEM: CFD, Microwave, Mesh & Solver)'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Bridge physical properties obtained from DFT, MD, and COSMO-RS (viscosity, complex permittivity, thermal conductivity) into the{' '}
              <strong>Finite Element Method (FEM)</strong> as exemplified by <strong>COMSOL Multiphysics</strong>. Learn step by step from{' '}
              <strong>standalone CFD (Computational Fluid Dynamics)</strong> and <strong>standalone electromagnetics (microwaves)</strong> to{' '}
              <strong>multiphysics coupling</strong>, as well as the practical pillars of <strong>mesh design and solver selection</strong>.
            </>
          ) : (
            <>
              DFT・MD・COSMO-RS で求めた物性値（粘度・複素誘電率・熱伝導率）を、
              <strong>COMSOL Multiphysics</strong> に代表される<strong>有限要素法（FEM）</strong>へ橋渡しし、
              <strong>CFD（数値流体力学）単体</strong>・<strong>電磁波（マイクロ波）単体</strong>・<strong>両者の連成</strong>、
              さらに実用解析の要となる<strong>メッシュ設計とソルバー選択</strong>までを段階的に学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t(
            '体験ラボ（CFD / マイクロ波 / 連成 / 熱応力）',
            'Interactive Lab (CFD / Microwave / Coupled / Thermal Stress)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'sim3d' ? 'active' : ''}`} onClick={() => setTab('sim3d')}>
          <Box size={16} /> {t('3D 反応器メッシュ・断面', '3D Reactor Mesh & Slice')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t(
            '実装体験（ジオメトリ→BC→メッシュ→ソルバー）',
            'Workflow Lab (Geometry → BC → Mesh → Solver)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'mesh-lab' ? 'active' : ''}`} onClick={() => setTab('mesh-lab')}>
          <Grid3x3 size={16} /> {t('メッシュ比較体験ラボ', 'Mesh Comparison Lab')}
        </button>
        <button className={`sub-tab ${tab === 'mesh-solver' ? 'active' : ''}`} onClick={() => setTab('mesh-solver')}>
          <Grid3x3 size={16} /> {t('メッシュ ＆ ソルバー解説', 'Mesh & Solver Guide')}
        </button>
        <button className={`sub-tab ${tab === 'cfd-theory' ? 'active' : ''}`} onClick={() => setTab('cfd-theory')}>
          <Wind size={16} /> {t('CFD 単体理論', 'Standalone CFD Theory')}
        </button>
        <button className={`sub-tab ${tab === 'mw-theory' ? 'active' : ''}`} onClick={() => setTab('mw-theory')}>
          <Radio size={16} /> {t('マイクロ波・電磁波 単体理論', 'Standalone Microwave & EM Theory')}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('FEM 基礎・連成・その他応用', 'FEM Fundamentals, Coupling & Applications')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${femQuizzes.length})` : `クイズ (${femQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && (
        <MultiscaleFEMSimulator
          level={level}
          relayedMaterialId={relayedMaterialId}
          onRelayToSurrogate={onRelayToSurrogate}
        />
      )}

      {tab === 'sim3d' && <Sim3DLab mode="fem" />}

      {tab === 'workflow' && <ImplementationWorkflowLab topic="fem" level={level} />}

      {tab === 'mesh-lab' && <FEMMeshComparisonLab level={level} />}

      {/* ================= メッシュ ＆ ソルバー解説セクション ================= */}
      {tab === 'mesh-solver' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <DeepTheorySection level={level} chapters={FEM_MESH_SOLVER_DEEP_THEORY[level]} />
        </div>
      )}

      {/* ================= CFD 単体セクション ================= */}
      {tab === 'cfd-theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                {t('CFD（数値流体力学）単体の基礎', 'Fundamentals of Standalone CFD (Computational Fluid Dynamics)')}
              </h2>
              <p>
                {isEn ? (
                  <>
                    <strong>CFD (Computational Fluid Dynamics)</strong> computes the speed, direction, and pressure of liquids and gases inside a computer.
                    Before running physical experiments, you can visualize where flow stagnates and how much pumping pressure is required in chemical reactors, pipes, microchannels, and stirred tanks.
                  </>
                ) : (
                  <>
                    <strong>CFD（Computational Fluid Dynamics）</strong>は、液体や気体の「速さ・向き・圧力」をコンピュータの中で計算する手法です。
                    化学反応器、配管、マイクロ流路、撹拌槽の中で「どこに流れが滞留するか」「どれだけのポンプ圧力が必要か」を実験前に可視化できます。
                  </>
                )}
              </p>
              <SectionConceptDiagram id="fem-cfd-boundary" />
              <div className="grid-3" style={{ marginTop: 14 }}>
                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('壁では流れが止まる（滑りなし条件）', 'Flow Stops at the Wall (No-Slip Condition)')}</strong>
                  <br />
                  {t(
                    '配管の壁に接する流体は摩擦で速度 0 になり、管の中心が一番速く流れます（放物線のような速度分布）。',
                    'Fluid in contact with a pipe wall slows to zero velocity due to friction, while the center flows fastest (forming a parabolic velocity profile).'
                  )}
                </div>
                <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('レイノルズ数 Re（層流 vs 乱流）', 'Reynolds Number Re (Laminar vs. Turbulent)')}</strong>
                  <br />
                  {t(
                    '「勢い（慣性）」と「ねばり気（粘性）」の比率です。Re が小さいと綺麗な層流、大きいと激しく混ざる乱流になります。',
                    'The ratio of inertial momentum to viscous resistance. Small Re produces smooth laminar flow; large Re leads to vigorously mixing turbulent flow.'
                  )}
                </div>
                <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('障害物・段差と「剥離渦」', 'Obstacles, Steps & Separation Vortices')}</strong>
                  <br />
                  {t(
                    '流路に柱や急拡大があると、その後ろに流れが逆流してぐるぐる回る「再循環渦（死水域）」が生まれます。',
                    'When a channel contains a pillar or sudden expansion, reversing flow forms swirling recirculation vortices (dead zones) downstream.'
                  )}
                </div>
              </div>
            </div>
          )}

          {level === 'intermediate' && (
            <div className="card">
              <h2>
                <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                {t(
                  'CFD の支配方程式・無次元数・ハーゲン＝ポアズイユの法則',
                  'Governing Equations of CFD, Dimensionless Numbers & Hagen–Poiseuille Law'
                )}
              </h2>
              <p className="text-secondary">
                {isEn ? (
                  <>
                    The motion of an incompressible Newtonian fluid is governed by mass conservation (the continuity equation) and momentum conservation (the{' '}
                    <strong>Navier–Stokes equations</strong>).
                  </>
                ) : (
                  <>
                    非圧縮性ニュートン流体の運動は、質量保存（連続の式）と運動量保存（<strong>Navier-Stokes 方程式</strong>）で記述されます。
                  </>
                )}
              </p>
              <MathBlock
                label={t('連続の式と非圧縮性 Navier-Stokes 方程式', 'Continuity and Incompressible Navier–Stokes Equations')}
                tex="\nabla \cdot \mathbf{u} = 0, \qquad \rho \left( \frac{\partial \mathbf{u}}{\partial t} + (\mathbf{u}\cdot\nabla)\mathbf{u} \right) = -\nabla p + \mu \nabla^2 \mathbf{u} + \mathbf{f}"
                legend={[
                  {
                    symbol: '\\mathbf{u}, p',
                    meaning: t('速度ベクトル場 (m/s) と圧力場 (Pa)', 'Velocity vector field (m/s) and pressure field (Pa)'),
                  },
                  {
                    symbol: '\\rho, \\mu',
                    meaning: t(
                      '密度 (kg/m³) と動的粘度 (Pa·s)（MD の Green-Kubo 関係式等から予測可）',
                      'Density (kg/m³) and dynamic viscosity (Pa·s) (predictable from MD via Green–Kubo relations, etc.)'
                    ),
                  },
                ]}
              />
              <MathBlock
                label={t(
                  '主要無次元数（Re・Pe・Pr）と2D平行平板の圧力損失',
                  'Key Dimensionless Numbers (Re, Pe, Pr) and 2D Parallel-Plate Pressure Drop'
                )}
                tex="\mathrm{Re} = \frac{\rho U H}{\mu}, \qquad \mathrm{Pe} = \frac{U H}{\alpha_{\mathrm{th}}}, \qquad \mathrm{Pr} = \frac{\mu c_p}{k}, \qquad \Delta P = \frac{12\mu L U}{H^2}"
                legend={[
                  {
                    symbol: '\\mathrm{Re}',
                    meaning: t(
                      '慣性力 / 粘性力（管内流は Re ≈ 2100–4000 付近で層流→乱流遷移）',
                      'Inertial force / viscous force (pipe flow transitions from laminar to turbulent around Re ≈ 2100–4000)'
                    ),
                  },
                  {
                    symbol: '\\Delta P \\propto H^{-2}',
                    meaning: t(
                      '流路高さ H を半分にすると圧力損失は 4 倍に急増する',
                      'Halving the channel height H causes the pressure drop to quadruple'
                    ),
                  },
                ]}
              />
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h2>
                <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                {t(
                  '乱流モデル階層（RANS / LES / DNS）・壁関数・安定化 FEM',
                  'Turbulence Modeling Hierarchy (RANS / LES / DNS), Wall Functions & Stabilized FEM'
                )}
              </h2>
              <p className="text-secondary">
                {isEn ? (
                  <>
                    In high-<MathInline tex="\mathrm{Re}" /> turbulence, directly resolving down to the smallest eddies (the Kolmogorov scale{' '}
                    <MathInline tex="\eta_K \sim H \mathrm{Re}^{-3/4}" />) via <strong>DNS</strong> is computationally prohibitive, so time-averaging or spatial filtering models are used.
                  </>
                ) : (
                  <>
                    高 <MathInline tex="\mathrm{Re}" /> 乱流では微小渦（Kolmogorov スケール <MathInline tex="\eta_K \sim H \mathrm{Re}^{-3/4}" />）まで直接解く <strong>DNS</strong> は現実的に不可能なため、時間平均・空間フィルタによるモデリングを行います。
                  </>
                )}
              </p>
              <MathBlock
                label={t(
                  'RANS（レイノルズ平均 Navier-Stokes）と Boussinesq 渦粘性仮説',
                  'RANS (Reynolds-Averaged Navier–Stokes) and the Boussinesq Eddy-Viscosity Hypothesis'
                )}
                tex="-\rho \overline{u'_i u'_j} = \mu_t \left(\frac{\partial \bar{u}_i}{\partial x_j} + \frac{\partial \bar{u}_j}{\partial x_i}\right) - \frac{2}{3}\rho k \delta_{ij}"
                legend={[
                  {
                    symbol: '-\\rho \\overline{u\'_i u\'_j}',
                    meaning: t(
                      '速度揺らぎによる追加運動量輸送（レイノルズ応力テンソル）',
                      'Additional momentum transport due to velocity fluctuations (Reynolds stress tensor)'
                    ),
                  },
                  {
                    symbol: '\\mu_t',
                    meaning: t(
                      '乱流渦粘性係数（k-ε や SST k-ω 方程式から算出）',
                      'Turbulent eddy viscosity (computed from k-ε or SST k-ω transport equations)'
                    ),
                  },
                ]}
              />
              <ul>
                <li>
                  {isEn ? (
                    <>
                      <strong>Wall boundary layers &amp; dimensionless wall distance <MathInline tex="y^+" /></strong>: Choose between low-Reynolds-number formulations that directly resolve the viscous sublayer (<MathInline tex="y^+ \approx 1" />) and high-efficiency models using logarithmic wall functions (<MathInline tex="30 < y^+ < 300" />).
                    </>
                  ) : (
                    <>
                      <strong>壁面境界層と無次元壁距離 <MathInline tex="y^+" /></strong>：粘性底層まで直接解像する低レイノルズ数型モデル（<MathInline tex="y^+ \approx 1" />）と、対数則の壁関数を使う高効率モデル（<MathInline tex="30 < y^+ < 300" />）を使い分けます。
                    </>
                  )}
                </li>
                <li>
                  {isEn ? (
                    <>
                      <strong>FEM-CFD stabilization (SUPG / PSPG &amp; the LBB condition)</strong>: To stably solve advection-dominated flows in FEM codes like COMSOL, streamline upwind Petrov–Galerkin (SUPG) and pressure-stabilizing Petrov–Galerkin (PSPG) terms or Taylor–Hood elements (quadratic velocity, linear pressure) are used. In FVM codes such as OpenFOAM and Fluent, <strong>SIMPLE / PISO</strong> algorithms are standard for pressure–velocity coupling.
                    </>
                  ) : (
                    <>
                      <strong>FEM-CFD の安定化（SUPG / PSPG と LBB 条件）</strong>：COMSOL 等の FEM で対流優勢流れを安定に解くため、流線風上化（SUPG）と圧力安定化（PSPG）や Taylor-Hood 要素（速度2次・圧力1次）が用いられます。一方 OpenFOAM / Fluent 等の FVM では圧力–速度連成に <strong>SIMPLE / PISO</strong> アルゴリズムが標準です。
                    </>
                  )}
                </li>
              </ul>
            </div>
          )}

          <DeepTheorySection level={level} chapters={CFD_DEEP_THEORY[level]} />
        </div>
      )}

      {/* ================= マイクロ波・電磁波 単体セクション ================= */}
      {tab === 'mw-theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                {t('電磁波・マイクロ波シミュレーション単体の基礎', 'Fundamentals of Standalone Electromagnetic & Microwave Simulation')}
              </h2>
              <p>
                {isEn ? (
                  <>
                    Unlike conventional heaters that warm a vessel from its outer walls, microwaves (typical ISM bands:{' '}
                    <strong>915 MHz, 2.45 GHz, 5.8 GHz</strong>){' '}
                    <strong>penetrate into a material and oscillate polar molecules (such as water or ethanol) 2.45 billion times per second, generating heat directly from within</strong>.
                  </>
                ) : (
                  <>
                    マイクロ波（代表的な ISM 帯は <strong>915 MHz・2.45 GHz・5.8 GHz</strong>）は、外部から壁を熱する通常のヒーターと違い、
                    <strong>電磁波が物質の内部まで入り込んで極性分子（水やエタノールなど）を毎秒24.5億回も揺さぶり、内側から直接発熱させる</strong>のが最大の特徴です。
                  </>
                )}
              </p>
              <SectionConceptDiagram id="fem-mw-penetration" />
              <div className="grid-3" style={{ marginTop: 14 }}>
                <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('なぜ水は温まりヘキサンは温まらない？', 'Why Does Water Heat Up While Hexane Does Not?')}</strong>
                  <br />
                  {t(
                    '水分子は強いプラス・マイナスの偏り（双極子）を持ち電場に追従しようとして摩擦熱（誘電損失）を生みますが、無極性のヘキサンはマイクロ波をそのまま素通りさせます。',
                    'Water molecules have strong positive/negative charge separation (dipoles) and produce dielectric-loss heat as they try to follow the oscillating field, whereas nonpolar hexane lets microwaves pass right through.'
                  )}
                </div>
                <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('反射・吸収・透過と「定在波」', 'Reflection, Absorption, Transmission & Standing Waves')}</strong>
                  <br />
                  {t(
                    '容器の壁や金属キャビティで跳ね返った波が重なり合うと、電場が強く揺れる場所（腹＝ホットスポット）と全く揺れない場所（節＝コールドスポット）ができます。',
                    'When waves reflected off vessel walls or metal cavities interfere, they form antinodes with strong electric fields (hot spots) and nodes with nearly zero field (cold spots).'
                  )}
                </div>
                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('浸透深さと導波管遮断', 'Penetration Depth & Waveguide Cutoff')}</strong>
                  <br />
                  {t(
                    '塩水のように電気を通す液体は表面数 mm でエネルギーを吸収しきってしまいます。また金属の穴・導波管が波長に対して細すぎると波は奥へ入れません（電子レンジのドア網の原理）。',
                    'Conductive liquids like saltwater absorb almost all energy within a few millimeters of the surface. Likewise, if a metallic opening or waveguide is too narrow relative to the wavelength, waves cannot propagate through (the principle behind a microwave oven door mesh).'
                  )}
                </div>
              </div>
            </div>
          )}

          {level === 'intermediate' && (
            <div className="card">
              <h2>
                <span className="badge badge-intermediate">{t('基礎レベル', 'Intermediate Level')}</span>{' '}
                {t(
                  'Maxwell 方程式・複素誘電率・S パラメータ・浸透深さ',
                  'Maxwell Equations, Complex Permittivity, S-Parameters & Penetration Depth'
                )}
              </h2>
              <p className="text-secondary">
                {isEn ? (
                  <>
                    A monochromatic electromagnetic wave at angular frequency <MathInline tex="\omega = 2\pi f" /> (time-harmonic field{' '}
                    <MathInline tex="\mathbf{E}(\mathbf{r},t) = \mathrm{Re}[\tilde{\mathbf{E}}(\mathbf{r})e^{j\omega t}]" />) obeys the{' '}
                    <strong>frequency-domain vector Helmholtz equation</strong> derived from Maxwell&apos;s equations.
                  </>
                ) : (
                  <>
                    角周波数 <MathInline tex="\omega = 2\pi f" /> の単色電磁波（時間調和場 <MathInline tex="\mathbf{E}(\mathbf{r},t) = \mathrm{Re}[\tilde{\mathbf{E}}(\mathbf{r})e^{j\omega t}]" />）は、
                    Maxwell 方程式から導かれる<strong>周波数領域ベクトル Helmholtz 方程式</strong>に従います。
                  </>
                )}
              </p>
              <MathBlock
                label={t(
                  '周波数領域 Maxwell（Helmholtz）方程式と有効誘電損失',
                  'Frequency-Domain Maxwell (Helmholtz) Equation and Effective Dielectric Loss'
                )}
                tex="\nabla \times \left(\mu_r^{-1} \nabla \times \tilde{\mathbf{E}}\right) - k_0^2 \left(\varepsilon' - j\varepsilon''_{\mathrm{eff}}\right)\tilde{\mathbf{E}} = \mathbf{0}, \qquad \varepsilon''_{\mathrm{eff}} = \varepsilon''_{\mathrm{dip}} + \frac{\sigma}{\omega\varepsilon_0}"
                legend={[
                  {
                    symbol: '\\varepsilon\'',
                    meaning: t(
                      '比誘電率実部（媒質内の波長を約 1/√ε\' に短縮し反射率にも影響）',
                      'Real part of relative permittivity (shortens the in-medium wavelength by ≈ 1/√ε\' and governs reflectance)'
                    ),
                  },
                  {
                    symbol: '\\varepsilon\'\'_{\\mathrm{dip}}',
                    meaning: t(
                      '双極子配向緩和による誘電損失',
                      'Dielectric loss due to dipolar orientational relaxation'
                    ),
                  },
                  {
                    symbol: '\\sigma / (\\omega\\varepsilon_0)',
                    meaning: t(
                      'イオン伝導（塩水・電解液など）によるオーム損失寄与',
                      'Ohmic loss contribution from ionic conduction (e.g., saltwater, electrolytes)'
                    ),
                  },
                ]}
              />
              <MathBlock
                label={t(
                  '誘電発熱密度・電力浸透深さ・エネルギー収支（S パラメータ）',
                  'Dielectric Heating Density, Power Penetration Depth & Energy Balance (S-Parameters)'
                )}
                tex={
                  isEn
                    ? "Q_{\\mathrm{rh}} = \\frac{1}{2}\\omega\\varepsilon_0\\varepsilon''_{\\mathrm{eff}}|\\tilde{\\mathbf{E}}|^2, \\qquad D_p = \\frac{1}{2\\alpha}, \\qquad \\underbrace{|S_{11}|^2}_{\\text{Reflection } R} + \\underbrace{|S_{21}|^2}_{\\text{Transmission } T} + \\underbrace{A}_{\\text{Absorption}} = 1"
                    : "Q_{\\mathrm{rh}} = \\frac{1}{2}\\omega\\varepsilon_0\\varepsilon''_{\\mathrm{eff}}|\\tilde{\\mathbf{E}}|^2, \\qquad D_p = \\frac{1}{2\\alpha}, \\qquad \\underbrace{|S_{11}|^2}_{\\text{反射 } R} + \\underbrace{|S_{21}|^2}_{\\text{透過 } T} + \\underbrace{A}_{\\text{吸収}} = 1"
                }
              />
              <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                {isEn ? (
                  <>
                    Standing-wave intensity is quantified by the voltage standing wave ratio{' '}
                    <MathInline tex="\mathrm{VSWR} = (1 + |S_{11}|)/(1 - |S_{11}|)" /> (<MathInline tex="\mathrm{VSWR} = 1" /> for perfect impedance matching,{' '}
                    <MathInline tex="\infty" /> for total reflection).
                  </>
                ) : (
                  <>
                    定在波の強さは電圧定在波比 <MathInline tex="\mathrm{VSWR} = (1 + |S_{11}|)/(1 - |S_{11}|)" /> で評価されます（完全整合で <MathInline tex="\mathrm{VSWR} = 1" />、全反射で <MathInline tex="\infty" />）。
                  </>
                )}
              </p>
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h2>
                <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                {t(
                  'Debye 緩和（MD 連携）・導波管モード・FEM 辺要素（Nédélec）',
                  'Debye Relaxation (MD Coupling), Waveguide Modes & Nédélec Edge Elements'
                )}
              </h2>
              <p className="text-secondary">
                {isEn ? (
                  <>
                    The frequency and temperature dependence of complex permittivity in polar liquids is described by the{' '}
                    <strong>Debye dielectric relaxation model</strong>, whose relaxation time <MathInline tex="\tau_D(T)" /> can be computed from first principles via the total dipole-moment autocorrelation function{' '}
                    <MathInline tex="\langle \mathbf{M}(0)\cdot\mathbf{M}(t)\rangle" /> in molecular dynamics (MD).
                  </>
                ) : (
                  <>
                    極性液体の複素誘電率の周波数・温度依存性は <strong>Debye 誘電緩和モデル</strong>で記述され、その緩和時間 <MathInline tex="\tau_D(T)" /> は
                    分子動力学（MD）の全双極子モーメント自己相関関数 <MathInline tex="\langle \mathbf{M}(0)\cdot\mathbf{M}(t)\rangle" /> から第一原理的に算出できます。
                  </>
                )}
              </p>
              <MathBlock
                label={t(
                  'Debye 誘電緩和式と矩形導波管 TE_mn 遮断周波数',
                  'Debye Dielectric Relaxation Equation and Rectangular Waveguide TE_mn Cutoff Frequency'
                )}
                tex="\varepsilon^*(\omega) = \varepsilon_\infty + \frac{\varepsilon_s - \varepsilon_\infty}{1 + j\omega\tau_D(T)}, \qquad f_{c,mn} = \frac{c}{2}\sqrt{\left(\frac{m}{a}\right)^2 + \left(\frac{n}{b}\right)^2}"
                legend={[
                  {
                    symbol: '\\tau_D(T)',
                    meaning: t(
                      '双極子回転緩和時間（ωτ_D = 1 で誘電損失 ε\'\' が極大になる）',
                      'Dipolar rotational relaxation time (dielectric loss ε\'\' peaks at ωτ_D = 1)'
                    ),
                  },
                  {
                    symbol: 'f_{c,10} = c/(2a)',
                    meaning: t(
                      '幅 a の矩形導波管の基本モード TE₁₀ 遮断周波数（f < f_c でエバネッセント減衰）',
                      'Fundamental TE₁₀ cutoff frequency of a rectangular waveguide of width a (evanescent decay for f < f_c)'
                    ),
                  },
                ]}
              />
              <ul>
                <li>
                  {isEn ? (
                    <>
                      <strong>Nédélec edge elements (curl-conforming FEM)</strong>: Using standard nodal scalar elements for the electric field <MathInline tex="\tilde{\mathbf{E}}" /> produces unphysical spurious modes; high-frequency FEM solvers (COMSOL, HFSS) therefore use Nédélec vector elements whose degrees of freedom lie along tangential element edges.
                    </>
                  ) : (
                    <>
                      <strong>Nédélec 辺要素（Edge Elements / Curl-conforming FEM）</strong>：電場 <MathInline tex="\tilde{\mathbf{E}}" /> に通常の節点スカラー要素を使うと非物理的な偽固有値（Spurious modes）が発生するため、COMSOL / HFSS 等の高周波 FEM では要素の辺接線成分を自由度とする Nédélec ベクトル要素を用います。
                    </>
                  )}
                </li>
                <li>
                  {isEn ? (
                    <>
                      <strong>Open boundaries (PML: Perfectly Matched Layer) &amp; mesh rules</strong>: To prevent artificial reflections of outgoing radiation, <strong>PML</strong> or scattering boundary conditions are applied, and mesh element sizes inside dielectrics are kept below <MathInline tex="\lambda_m / 6 \sim \lambda_m / 10" />.
                    </>
                  ) : (
                    <>
                      <strong>開放境界（PML：完全整合層）とメッシュ要件</strong>：無限空間へ放射する波の人工反射を防ぐため <strong>PML（Perfectly Matched Layer）</strong>や散乱境界条件を配置し、誘電体内のメッシュ要素長は <MathInline tex="\lambda_m / 6 \sim \lambda_m / 10" /> 以下に抑えます。
                    </>
                  )}
                </li>
              </ul>
            </div>
          )}

          <DeepTheorySection level={level} chapters={MICROWAVE_DEEP_THEORY[level]} />
        </div>
      )}

      {/* ================= FEM 基礎・連成・その他応用 ================= */}
      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="fem" />
          {level === 'beginner' && (
            <div className="card">
              <h2>
                <span className="badge badge-beginner">{t('入門レベル', 'Beginner Level')}</span>{' '}
                {t('有限要素法（FEM）とマルチフィジックス連成とは？', 'What Are the Finite Element Method (FEM) and Multiphysics Coupling?')}
              </h2>
              <p>
                {isEn ? (
                  <>
                    The <strong>Finite Element Method (FEM)</strong> subdivides a complex-shaped device into a fine mesh of triangles or tetrahedra (finite elements) and solves simultaneously for temperature, flow velocity, and electric fields in every cell.
                    A major strength of platforms like COMSOL Multiphysics is that multiple physical phenomena—"microwaves generate heat (EM) → liquid warms up, flows, and transports heat (CFD &amp; heat transfer) → temperature alters permittivity and viscosity"—can be{' '}
                    <strong>strongly coupled on the same mesh</strong>.
                  </>
                ) : (
                  <>
                    複雑な形の装置を<strong>細かい三角形や四面体の網目（メッシュ＝有限要素）</strong>に分割し、各マス目の温度・流速・電場を一気に解くのが<strong>有限要素法（FEM）</strong>です。
                    COMSOL Multiphysics などの強みは、「マイクロ波で発熱する（電磁波）→ 液体が温まり流れて熱を運ぶ（CFD・伝熱）→ 温度で誘電率や粘度が変化する」という複数の物理現象を<strong>同一メッシュ上で同時に連成</strong>できる点にあります。
                  </>
                )}
              </p>
              <div className="callout callout-amber" style={{ marginTop: 14 }}>
                {isEn ? (
                  <>
                    <strong>Multiscale bridge from molecular simulation:</strong> For novel solvents or unmeasured mixtures, predicting the viscosity{' '}
                    <MathInline tex="\mu" />, complex permittivity <MathInline tex="\varepsilon^*" />, solubility, and reaction kinetics beforehand via{' '}
                    <strong>MD, DFT, and COSMO-RS</strong> and passing them into FEM enables reactor design without prior physical experiments.
                  </>
                ) : (
                  <>
                    <strong>分子シミュレーションとのマルチスケール接続：</strong>
                    新規溶媒や未知の混合物では、FEM に必要な「粘度 <MathInline tex="\mu" />」「複素誘電率 <MathInline tex="\varepsilon^*" />」「溶解度・反応速度」を
                    <strong>MD・DFT・COSMO-RS</strong> で事前予測して受け渡すことで、実験なしに反応器設計が可能になります。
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
                  'FEM 弱形式と「電磁波 × CFD × 伝熱」マルチフィジックス結合',
                  'FEM Weak Form and Electromagnetic × CFD × Heat Transfer Multiphysics Coupling'
                )}
              </h2>
              <p>
                {isEn ? (
                  <>
                    FEM multiplies the governing PDE by a test function <MathInline tex="v" /> and integrates by parts to construct the{' '}
                    <strong>weak form</strong>, then discretizes it with element basis functions into a sparse linear system{' '}
                    <MathInline tex="\mathbf{K}\mathbf{u} = \mathbf{f}" /> (Scroggs et al., 2022).
                  </>
                ) : (
                  <>
                    FEM では支配 PDE に試験関数 <MathInline tex="v" /> を掛けて部分積分した<strong>弱形式（Weak Form）</strong>を構成し、
                    要素基底関数で離散化することで疎行列の連立一次方程式 <MathInline tex="\mathbf{K}\mathbf{u} = \mathbf{f}" /> へ帰着させます（Scroggs et al., 2022）。
                  </>
                )}
              </p>
              <SectionConceptDiagram id="fem-weak-mesh" />
              <MathBlock
                label={t(
                  '連成エネルギー方程式（マイクロ波発熱源 Q_rh + CFD 対流輸送）',
                  'Coupled Energy Equation (Microwave Heat Source Q_rh + CFD Convective Transport)'
                )}
                tex={
                  isEn
                    ? "\\rho c_p \\left(\\frac{\\partial T}{\\partial t} + \\mathbf{u}\\cdot\\nabla T\\right) = \\nabla\\cdot(k\\nabla T) + \\underbrace{\\frac{1}{2}\\omega\\varepsilon_0\\varepsilon''_{\\mathrm{eff}}(T)|\\tilde{\\mathbf{E}}|^2}_{Q_{\\mathrm{rh}}\\text{ (supplied by microwave EM solver)}}"
                    : "\\rho c_p \\left(\\frac{\\partial T}{\\partial t} + \\mathbf{u}\\cdot\\nabla T\\right) = \\nabla\\cdot(k\\nabla T) + \\underbrace{\\frac{1}{2}\\omega\\varepsilon_0\\varepsilon''_{\\mathrm{eff}}(T)|\\tilde{\\mathbf{E}}|^2}_{Q_{\\mathrm{rh}}\\text{（マイクロ波電磁波ソルバから供給）}}"
                }
              />
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h2>
                <span className="badge badge-advanced">{t('発展・応用レベル', 'Advanced Level')}</span>{' '}
                {t(
                  '双方向非線形連成（熱暴走）と FEM / FVM / FDM の比較',
                  'Two-Way Nonlinear Coupling (Thermal Runaway) & FEM vs. FVM vs. FDM'
                )}
              </h2>
              <p className="text-secondary">
                {isEn ? (
                  <>
                    In water, ceramics, and ionic liquids, complex permittivity <MathInline tex="\varepsilon^*(T)" /> and viscosity{' '}
                    <MathInline tex="\mu(T)" /> vary strongly with temperature. In materials where <MathInline tex="\varepsilon''(T)" /> rises steeply with temperature (e.g., SiC or concentrated salts), local heating self-amplifies into{' '}
                    <strong>thermal runaway</strong>, requiring strong two-way coupling that updates electromagnetic, fluid, and temperature fields iteratively at each time step (such as COMSOL&apos;s Frequency-Transient study).
                  </>
                ) : (
                  <>
                    水・セラミックス・イオン液体などでは複素誘電率 <MathInline tex="\varepsilon^*(T)" /> と粘度 <MathInline tex="\mu(T)" /> が温度で大きく変化します。
                    温度上昇とともに <MathInline tex="\varepsilon''(T)" /> が急増する材料（例：SiC・高濃度塩）では局所加熱が自己増幅する<strong>熱暴走（Thermal Runaway）</strong>が起きるため、
                    COMSOL の Frequency-Transient スタディのように時間ステップごとに電場と流体・温度を逐次更新する強連成が必要です。
                  </>
                )}
              </p>
              <h3>
                {t('連続体離散化手法の比較：FEM vs FVM vs FDM', 'Comparison of Continuum Discretization Methods: FEM vs. FVM vs. FDM')}
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>{t('手法', 'Method')}</th>
                      <th>{t('基本発想', 'Core Idea')}</th>
                      <th>{t('得意分野・代表ソフト', 'Strengths & Representative Software')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>{t('有限要素法（FEM）', 'Finite Element Method (FEM)')}</strong></td>
                      <td>
                        {t(
                          '弱形式（変分原理）＋複雑形状メッシュ上の基底関数展開',
                          'Weak form (variational principle) + basis function expansion on complex-geometry meshes'
                        )}
                      </td>
                      <td>
                        {t(
                          'マルチフィジックス連成・電磁波・構造（COMSOL, FEniCSx, Elmer, HFSS）',
                          'Multiphysics coupling, electromagnetics, structural mechanics (COMSOL, FEniCSx, Elmer, HFSS)'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td><strong>{t('有限体積法（FVM）', 'Finite Volume Method (FVM)')}</strong></td>
                      <td>
                        {t(
                          '各セル境界のフラックス収支を厳密に積分（局所保存則が厳密）',
                          'Strict integration of flux balances across every cell face (exact local conservation)'
                        )}
                      </td>
                      <td>
                        {t(
                          '大規模CFD・乱流・混相流・圧縮性流れ（OpenFOAM, ANSYS Fluent）',
                          'Large-scale CFD, turbulence, multiphase & compressible flows (OpenFOAM, ANSYS Fluent)'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td><strong>{t('有限差分法（FDM）', 'Finite Difference Method (FDM)')}</strong></td>
                      <td>
                        {t(
                          '直交格子上で微分を差分商へ直接置換',
                          'Direct replacement of derivatives with difference quotients on Cartesian grids'
                        )}
                      </td>
                      <td>
                        {t(
                          '時間領域電磁波（FDTD）や単純形状の高速プロトタイピング',
                          'Time-domain electromagnetics (FDTD) and rapid prototyping on simple geometries'
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Primary-PDF FEM Core Deep Theory (Turner 1956 / Hughes 2005 IGA) */}
          <DeepTheorySection level={level} chapters={FEM_CORE_DEEP_THEORY[level]} />

          {/* Other FEM Applications (Brief overview as requested) */}
          <div className="card">
            <h2>
              {t(
                'その他の代表的な有限要素法（FEM）応用分野（概要紹介）',
                'Other Representative Finite Element Method (FEM) Applications (Overview)'
              )}
            </h2>
            <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
              {t(
                'CFD と電磁波（マイクロ波）以外にも、COMSOL や ANSYS、FEniCSx などの FEM は幅広い物理現象を同じ枠組みで解けます。',
                'Beyond CFD and electromagnetics (microwaves), FEM solvers like COMSOL, ANSYS, and FEniCSx handle a wide spectrum of physics within the same framework.'
              )}
            </p>
            <div className="grid-3" style={{ marginTop: 12 }}>
              <div className="callout" style={{ margin: 0, fontSize: '0.83rem' }}>
                <strong>{t('構造力学・熱応力（体験ラボ④搭載！）', 'Structural Mechanics & Thermal Stress (in Lab ④!)')}</strong>
                <br />
                {isEn ? (
                  <>
                    Coupled evaluation of thermal strain <MathInline tex="\varepsilon_{\mathrm{th}} = \alpha\Delta T" />, constraint/CTE-mismatch{' '}
                    <strong>von Mises stress</strong>, warpage, and thermal-shock fracture.
                  </>
                ) : (
                  <>
                    熱ひずみ <MathInline tex="\varepsilon_{\mathrm{th}} = \alpha\Delta T" /> と拘束・異材 CTE 差による
                    <strong>von Mises 応力</strong>・反り・熱衝撃破壊を連成評価。
                  </>
                )}
              </div>
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.83rem' }}>
                <strong>{t('電気化学・電池セル', 'Electrochemistry & Battery Cells')}</strong>
                <br />
                {t(
                  'リチウムイオン電池の多孔質電極モデル（Newman モデル）による充放電・劣化解析。',
                  'Charge/discharge and degradation analysis of lithium-ion batteries via porous-electrode (Newman) models.'
                )}
              </div>
              <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.83rem' }}>
                <strong>{t('反応拡散・音響・圧電（MEMS）', 'Reaction–Diffusion, Acoustics & Piezoelectrics (MEMS)')}</strong>
                <br />
                {t(
                  '触媒担体内の反応輸送、超音波・音響共鳴、圧電センサの電気機械連成解析。',
                  'Reactive transport inside catalyst supports, ultrasonic/acoustic resonance, and electromechanical coupling in piezoelectric sensors.'
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection
          title={t(
            'FEM・CFD・マイクロ波・メッシュ＆ソルバー 理解度クイズ',
            'FEM, CFD, Microwave, Mesh & Solver Quiz'
          )}
          questions={femQuizzes}
        />
      )}

      <MultiscaleBridgeNav current="fem" />

      <ReferenceList topic="fem" />
    </GlossaryScope>
  );
};
