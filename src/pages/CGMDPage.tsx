import React, { useState } from 'react';
import { Layers, FlaskConical, BookOpen, Compass, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { CGMDSimulator } from '../components/CGMDSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { CGMD_DEEP_THEORY } from '../data/deepTheory/cgmdTheory';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface CGMDPageProps {
  level: DifficultyLevel;
}

type CGMDTab = 'sim' | 'workflow' | 'theory' | 'guide' | 'quiz';

export const CGMDPage: React.FC<CGMDPageProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<CGMDTab>('sim');
  const cgQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'cgmd');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Layers size={14} /> Advanced Module · DPD (Groot &amp; Warren 1997) · Martini 2.0 / 3 (2007 / 2021) · MS-CG (2005) · Noid Perspective (2013)
        </div>
        <h1>
          {t(
            '粗視化 MD（CG-MD）・Martini・DPD・ボトムアップ統計力学',
            'Coarse-Grained MD (CG-MD): Martini, DPD & Bottom-Up Statistical Mechanics'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Master coarse-grained modeling that bridges the <strong>mesoscale (10 nm–μm, μs–ms)</strong> between all-atom MD (nm, ns) and continuum FEM (mm, s), grounded in 5 foundational papers:{' '}
              <strong>DPD</strong> (Groot &amp; Warren, 1997), <strong>Martini 2.0 → Martini 3</strong> (Marrink et al., 2007; Souza et al., 2021),{' '}
              <strong>bottom-up MS-CG</strong> (Izvekov &amp; Voth, 2005), and{' '}
              <strong>many-body PMF theory &amp; 5 grand challenges</strong> (Noid, 2013).
            </>
          ) : (
            <>
              全原子 MD（nm・ns）と連続体 FEM（mm・s）の間にある<strong>メソスケール（10 nm〜μm・μs〜ms）</strong>を架橋する粗視化モデリングを、
              <strong>DPD</strong>（Groot &amp; Warren, 1997）・<strong>Martini 2.0 → Martini 3</strong>（Marrink et al., 2007; Souza et al., 2021）・
              <strong>ボトムアップ MS-CG</strong>（Izvekov &amp; Voth, 2005）・<strong>多体 PMF 統一理論と 5 大課題</strong>（Noid, 2013）の共有 PDF 5 報に基づき体系的に学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t('体験ラボ（DPD 自己集合 / Martini 2 vs 3）', 'Interactive Lab (DPD Self-Assembly / Martini 2 vs 3)')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t('実装体験（マッピング→CG実行→逆マッピング）', 'Workflow Lab (Mapping → CG Run → Backmapping)')}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory & Principles (Level-Synced)')}
        </button>
        <button className={`sub-tab ${tab === 'guide' ? 'active' : ''}`} onClick={() => setTab('guide')}>
          <Compass size={16} /> {t('手法比較・5 大課題・ソフト一覧', 'Method Comparison, 5 Challenges & Software')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${cgQuizzes.length})` : `理解度クイズ (${cgQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <CGMDSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="cgmd" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="cgmd" />
          <DeepTheorySection level={level} chapters={CGMD_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'guide' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t(
                'メソスケール粗視化 4 手法の徹底比較（共有 PDF 5 報に基づく整理）',
                'Head-to-Head Comparison of 4 Mesoscale Coarse-Graining Methods (Based on 5 Key Papers)'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('比較軸', 'Criterion')}</th>
                    <th>{t('DPD（Groot & Warren 1997）', 'DPD (Groot & Warren 1997)')}</th>
                    <th>{t('Martini 2.0（Marrink 2007）', 'Martini 2.0 (Marrink 2007)')}</th>
                    <th>{t('Martini 3（Souza 2021）', 'Martini 3 (Souza 2021)')}</th>
                    <th>{t('MS-CG（Izvekov & Voth 2005）', 'MS-CG (Izvekov & Voth 2005)')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('分類（Noid 2013）', 'Category (Noid 2013)')}</strong></td>
                    <td>{t('トップダウン（流体・汎用）', 'Top-down (fluid / generic)')}</td>
                    <td>{t('トップダウン（化学特異的）', 'Top-down (chemically specific)')}</td>
                    <td>{t('トップダウン（再較正・汎用）', 'Top-down (recalibrated / general)')}</td>
                    <td>{t('ボトムアップ（力マッチング）', 'Bottom-up (force matching)')}</td>
                  </tr>
                  <tr>
                    <td><strong>{t('マッピング', 'Mapping')}</strong></td>
                    <td>{t('複数分子・流体塊（ρ=3）', 'Fluid packets / multi-molecule (ρ=3)')}</td>
                    <td>{t('4:1（環のみ S: 2–3:1）', '4:1 (S: 2–3:1 for rings only)')}</td>
                    <td>R (4:1) / S (3:1) / T (2:1)</td>
                    <td>{t('任意（重心 CM / 幾何中心 GC）', 'Arbitrary (center of mass CM / geometric center GC)')}</td>
                  </tr>
                  <tr>
                    <td><strong>{t('ポテンシャル形', 'Potential Form')}</strong></td>
                    <td>{t('極軟線形反発 a_ij(1−r/r_c)', 'Ultrasoft linear repulsion a_ij(1−r/r_c)')}</td>
                    <td>{t('10 段階 LJ + シフトクーロン', '10-level LJ + shifted Coulomb')}</td>
                    <td>{t('3 ブロック再バランス LJ + e/v・Q1–Q5', '3-block rebalanced LJ + e/v & Q1–Q5')}</td>
                    <td>{t('線形スプライン {f, f\'\', q}（QR 最小二乗）', 'Linear splines {f, f\'\', q} (QR least squares)')}</td>
                  </tr>
                  <tr>
                    <td><strong>{t('時間刻み・高速化', 'Timestep & Speedup')}</strong></td>
                    <td>{t('Δt* ≈ 0.04–0.06（Mod-VV）', 'Δt* ≈ 0.04–0.06 (Mod-VV)')}</td>
                    <td>{t('Δt = 30–40 fs（実効 4× 拡散）', 'Δt = 30–40 fs (effective 4× diffusion)')}</td>
                    <td>Δt = 20 fs, r_cut = 1.1 nm</td>
                    <td>{t('2 fs でも ~50× 高速化（DMPC 例）', '~50× speedup even at 2 fs (DMPC example)')}</td>
                  </tr>
                  <tr>
                    <td><strong>{t('代表強み', 'Key Strengths')}</strong></td>
                    <td>
                      {t(
                        '運動量保存・χ 写像・最大 5×10⁵×',
                        'Momentum conservation, χ mapping, up to 5×10⁵× speedup'
                      )}
                    </td>
                    <td>
                      {t(
                        '油水分配 1–2 kT・脂質膜先駆',
                        'Oil/water partitioning within 1–2 kT; lipid-bilayer pioneer'
                      )}
                    </td>
                    <td>
                      {t(
                        '水凍結解消・タンパク質粘着解消・MAE 2 kJ/mol',
                        'Fixes water freezing & protein stickiness; ~2 kJ/mol MAE'
                      )}
                    </td>
                    <td>
                      {t(
                        '全原子 RDF・水和配位数を忠実再現',
                        'Faithfully reproduces all-atom RDFs & hydration shells'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('特有の注意点', 'Specific Caveats')}</strong></td>
                    <td>
                      {t(
                        '気液共存不可・Sc ≈ 1（実水 10³）',
                        'No vapor–liquid coexistence; Sc ≈ 1 (real water ~10³)'
                      )}
                    </td>
                    <td>
                      {t(
                        'P4 室温凍結（BP4 要）・水気張力過小',
                        'P4 freezes at room T (needs BP4); underestimates surface tension'
                      )}
                    </td>
                    <td>
                      {t(
                        '疎水効果の逆温度依存性・4 水正四面体欠如',
                        'Inverted T-dependence of hydrophobic effect; lacks 4-water tetrahedrality'
                      )}
                    </td>
                    <td>
                      {t(
                        'NPT 水密度代表性・状態点移植性・真動力学は GLE 要',
                        'NPT pressure representability, state-point transferability, true dynamics require GLE'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t('実践で守るべきチェックリスト（原著 PDF の教訓）', 'Practical Checklist (Lessons from Primary Papers)')}
            </h2>
            <div className="grid-3">
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>{t('① どのアプローチを選ぶか？', '① Which Approach Should You Choose?')}</strong>
                <br />
                {isEn ? (
                  <>
                    Choose <strong>Martini 3</strong> for chemically diverse systems, phase transitions, and membrane/protein screening;{' '}
                    <strong>DPD (or MDPD for vapor–liquid interfaces)</strong> for polymer-blend phase separation and shear flow; and{' '}
                    <strong>MS-CG / IBI / Relative Entropy</strong> when you must faithfully inherit specific all-atom structures (RDFs, coordination shells).
                  </>
                ) : (
                  <>
                    化学種の多様性・相転移や膜・タンパク質スクリーニングなら <strong>Martini 3</strong>、高分子ブレンド相分離・せん断流動なら <strong>DPD（気液界面なら MDPD）</strong>、特定の全原子構造（RDF・配位）を厳密継承したいなら <strong>MS-CG / IBI / 相対エントロピー</strong>。
                  </>
                )}
              </div>
              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>{t('② 時間スケールと圧力を鵜呑みにしない', '② Do Not Take Timescales or Pressures at Face Value')}</strong>
                <br />
                {isEn ? (
                  <>
                    Diffusion speeds up non-uniformly across chemical species in CG-MD (Noid 2013 Sec. VIII), and DPD&apos;s Schmidt number is ~1/1000 that of real water. Moreover, the virial pressure in bottom-up CG models does not automatically match all-atom NPT density (Izvekov &amp; Voth 2005).
                  </>
                ) : (
                  <>
                    CG-MD の拡散は分子種ごとに非一様に速くなり（Noid 2013 Sec. VIII）、DPD のシュミット数は実水の 1/1000 です。またボトムアップ CG のビリアル圧力はそのままでは全原子 NPT 密度と一致しません（Izvekov &amp; Voth 2005）。
                  </>
                )}
              </div>
              <div className="callout" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>{t('③ 温度外挿と Backmapping', '③ Temperature Extrapolation & Backmapping')}</strong>
                <br />
                {isEn ? (
                  <>
                    A coarse-grained potential is a temperature-dependent PMF—even in Martini 3, the temperature dependence of the hydrophobic effect can invert (Souza 2021). Once a key self-assembled structure is obtained, backmap to all-atom resolution with{' '}
                    <strong>Backward / cg2all</strong> for rigorous validation.
                  </>
                ) : (
                  <>
                    粗視化ポテンシャルは温度依存の PMF であり、Martini 3 でも疎水効果の温度依存性が逆転し得ます（Souza 2021）。重要な自己集合構造を得たら、<strong>Backward / cg2all</strong> で全原子へ逆マッピングして精密検証します。
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t('代表ソフトウェア・エコシステム比較（無償 OSS / 商用）', 'Representative Software Ecosystems (Free OSS / Commercial)')}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('ソフトウェア / ツール', 'Software / Tool')}</th>
                    <th>{t('種別・ライセンス', 'Type / License')}</th>
                    <th>{t('得意な粗視化手法と特徴', 'Supported CG Methods & Strengths')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>GROMACS + Martini 3 (martinize2 / insane / Polyply)</strong></td>
                    <td>{t('無償 OSS（LGPL / Apache）', 'Free OSS (LGPL / Apache)')}</td>
                    <td>
                      {t(
                        'Martini 3 公式リファレンス環境。膜生成（insane）・タンパク質 Gō モデル（martinize2）・高分子（Polyply）・逆マッピング（Backward）が完備。',
                        'Official Martini 3 reference ecosystem: membrane building (insane), protein Gō models (martinize2), polymers (Polyply), and backmapping (Backward).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>LAMMPS (pair_style dpd / mdpd / table)</strong></td>
                    <td>{t('無償 OSS（GPL）', 'Free OSS (GPL)')}</td>
                    <td>
                      {t(
                        'Groot–Warren DPD・多体 MDPD・表形式ボトムアップ CG（MS-CG / IBI）を GPU/MPI で大規模並列実行可能。',
                        'Massively parallel GPU/MPI execution of Groot–Warren DPD, many-body MDPD, and tabulated bottom-up CG potentials (MS-CG / IBI).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>HOOMD-blue</strong></td>
                    <td>{t('無償 OSS（BSD）', 'Free OSS (BSD)')}</td>
                    <td>
                      {t(
                        'Python ネイティブの GPU 高速ソフトマター・高分子・DPD・コロイド専用 CG-MD エンジン。',
                        'Python-native, GPU-accelerated CG-MD engine tailored for soft matter, polymers, DPD, and colloids.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>OpenMSCG / VOTCA-CSG</strong></td>
                    <td>{t('無償 OSS（GPL / Apache）', 'Free OSS (GPL / Apache)')}</td>
                    <td>
                      {t(
                        'Voth グループ公式の MS-CG・相対エントロピー開発環境（OpenMSCG）と、IBI / IMC / FM を網羅する VOTCA-CSG。',
                        'Official Voth group platform for MS-CG and relative entropy (OpenMSCG), plus VOTCA-CSG covering IBI, IMC, and force matching.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>DL_MESO / Materials Studio Mesocite</strong></td>
                    <td>{t('学術無償 / 商用有償', 'Academic Free / Commercial')}</td>
                    <td>
                      {t(
                        'DPD・格子ボルツマン法（LBM）のメソスケール専用環境。COSMO-RS からの χ 推算連携（Materials Studio）も利用可能。',
                        'Dedicated mesoscale suites for DPD and Lattice Boltzmann (LBM), with COSMO-RS χ-parameter integration in Materials Studio.'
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
          questions={cgQuizzes}
          title={t(
            '粗視化 MD（DPD / Martini / MS-CG / PMF）理解度クイズ',
            'Coarse-Grained MD (DPD / Martini / MS-CG / PMF) Quiz'
          )}
        />
      )}

      <MultiscaleBridgeNav current="cgmd" />

      <ReferenceList topic="cgmd" />
    </GlossaryScope>
  );
};
