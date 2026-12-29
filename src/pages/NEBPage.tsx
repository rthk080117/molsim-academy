import React, { useState } from 'react';
import { Mountain, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks, Box } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { NEBSimulator } from '../components/NEBSimulator';
import { Sim3DLab } from '../components/Sim3DLab';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { NEB_DEEP_THEORY } from '../data/deepTheory/nebTheory';
import { QuizSection } from '../components/QuizSection';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useLanguage } from '../i18n/LanguageContext';

interface NEBPageProps {
  level: DifficultyLevel;
}

type NEBTab = 'sim' | 'sim3d' | 'workflow' | 'theory' | 'guide' | 'quiz';

export const NEBPage: React.FC<NEBPageProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<NEBTab>('sim');
  const nebQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'neb');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Mountain size={14} /> Advanced Module · Eyring TST (1935) · CI-NEB (2000) · Umbrella Sampling (1977) · MetaD / WT-MetaD (2002 / 2020)
        </div>
        <h1>
          {t(
            '反応経路探索・遷移状態（TS）・自由エネルギー面（FES）',
            'Reaction Pathways, Transition States (TS) & Free Energy Surfaces (FES)'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Starting from <strong>Eyring (1935) Transition State Theory</strong>, systematically study exact saddle-point searches on 0 K static potential energy surfaces (<strong>CI-NEB with variable spring constants</strong>: Henkelman et al., 2000) through finite-temperature free energy reconstruction via <strong>Umbrella Sampling</strong> (Torrie &amp; Valleau, 1977) and{' '}
              <strong>Metadynamics / Well-Tempered MetaD &amp; CV design</strong> (Laio &amp; Parrinello, 2002; Bussi &amp; Laio, 2020), grounded in 5 seminal primary papers and reviews.
            </>
          ) : (
            <>
              <strong>Eyring（1935）遷移状態理論</strong>を起点に、0 K 静的ポテンシャル面上の厳密鞍点探索（<strong>CI-NEB＋可変ばね定数</strong>：Henkelman et al., 2000）から、
              有限温度の自由エネルギー面を再構成する <strong>アンブレラサンプリング</strong>（Torrie &amp; Valleau, 1977）および
              <strong>メタダイナミクス / Well-Tempered MetaD・CV 設計</strong>（Laio &amp; Parrinello, 2002; Bussi &amp; Laio, 2020）まで、共有原著・総説 PDF 5 報に基づき体系的に学びます。
            </>
          )}
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} />{' '}
          {t(
            '体験ラボ（CI-NEB / WT-MetaD / アンブレラ）',
            'Interactive Lab (CI-NEB / WT-MetaD / Umbrella)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'sim3d' ? 'active' : ''}`} onClick={() => setTab('sim3d')}>
          <Box size={16} /> {t('3D 自由エネルギー曲面 (FES)', '3D Free Energy Surface')}
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} />{' '}
          {t(
            '実装体験（初期経路→鞍点/MetaD→速度算出）',
            'Workflow Lab (Initial Path → Saddle/MetaD → Rate)'
          )}
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> {t('原理解説（レベル連動）', 'Theory & Principles (Level-Synced)')}
        </button>
        <button className={`sub-tab ${tab === 'guide' ? 'active' : ''}`} onClick={() => setTab('guide')}>
          <Layers size={16} /> {t('使い分け・CV 診断・ソフト比較', 'Method Guide, CV Diagnostics & Software')}
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} />{' '}
          {isEn ? `Quiz (${nebQuizzes.length})` : `理解度クイズ (${nebQuizzes.length}問)`}
        </button>
      </div>

      {tab === 'sim' && <NEBSimulator level={level} />}
      {tab === 'sim3d' && <Sim3DLab mode="fes" />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="neb" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="neb" />
          <DeepTheorySection level={level} chapters={NEB_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'guide' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t(
                '手法選定マトリクス：0 K 鞍点探索 vs 有限温度 自由エネルギー探索',
                'Method Selection Matrix: 0 K Saddle Search vs. Finite-Temperature Free Energy Sampling'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('研究対象・物理状況', 'Target System / Physical Scenario')}</th>
                    <th>{t('第一選択手法', 'First-Choice Method')}</th>
                    <th>{t('共有 PDF 根拠と実践上の要点', 'Literature Basis & Practical Key Points')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      {t(
                        '固体触媒表面反応・結晶内原子拡散・小分子気相反応（始終構造が既知）',
                        'Catalytic surface reactions, crystalline atomic diffusion, small gas-phase reactions (endpoints known)'
                      )}
                    </td>
                    <td>
                      <strong>{t('CI-NEB＋可変ばね ＋ 調和 TST', 'CI-NEB + Variable Springs + Harmonic TST')}</strong>
                    </td>
                    <td>
                      {t(
                        'Henkelman et al. (2000)：標準 NEB 比 +10% 以内で厳密 1 次鞍点を特定。必ずヘッセ行列で虚振動 1 個を確認し ZPE/ΔS‡ を補正。',
                        'Henkelman et al. (2000): locates exact first-order saddle points within +10% cost of standard NEB. Always confirm a single imaginary Hessian mode and apply ZPE / ΔS‡ corrections.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '既知の 1 次元反応座標（膜透過・結合距離など）に沿った精密 PMF 計算',
                        'Accurate PMF along a known 1D reaction coordinate (membrane permeation, bond distance, etc.)'
                      )}
                    </td>
                    <td>
                      <strong>{t('アンブレラサンプリング ＋ WHAM / MBAR', 'Umbrella Sampling + WHAM / MBAR')}</strong>
                    </td>
                    <td>
                      {t(
                        'Torrie & Valleau (1977)：ウィンドウ並列化が容易で 10⁻⁸ 低確率域・不安定共存域にも対応。隣接重なり（Overlap）確認が生命線。',
                        'Torrie & Valleau (1977): embarrassingly parallel across windows; reaches 10⁻⁸ rare states and unstable coexistence regions. Verifying adjacent histogram overlap is critical.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '生成物や中間体が未知・2〜3 次元の自由エネルギー地形（溶媒配位・構造転移）',
                        'Unknown products/intermediates or 2D–3D free energy landscapes (solvation, conformational transitions)'
                      )}
                    </td>
                    <td>
                      <strong>Well-Tempered Metadynamics (WT-MetaD)</strong>
                    </td>
                    <td>
                      {t(
                        'Laio & Parrinello (2002) / Bussi & Laio (2020)：バイアス因子 γ で滑らか収束。往復再交差とブロック誤差解析（Eq. 10）で収束判定。',
                        'Laio & Parrinello (2002) / Bussi & Laio (2020): smooth convergence via bias factor γ. Assess convergence via diffusive recrossings and block error analysis (Eq. 10).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        '遅い自由度が 4 個以上ある複雑な生体分子・不完全 CV での探索',
                        'Complex biomolecules with ≥4 slow degrees of freedom or imperfect CVs'
                      )}
                    </td>
                    <td>
                      <strong>
                        {t(
                          'Bias-Exchange MetaD / 並列焼き戻し＋WT-MetaD / TICA・SGOOP',
                          'Bias-Exchange MetaD / Parallel Tempering + WT-MetaD / TICA & SGOOP'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'Bussi & Laio (2020, Fig. 5a–c)：不完全 CV では WT-MetaD が凍結する恐れがあるため、非テンパード BE-MetaD や機械学習 CV 探索を併用。',
                        'Bussi & Laio (2020, Fig. 5a–c): WT-MetaD can freeze with incomplete CVs; combine with untempered BE-MetaD or machine-learned CV discovery.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      {t(
                        'DFT による多イメージ NEB が重すぎる（数日〜数週間）',
                        'Multi-image DFT NEB is prohibitively expensive (days to weeks)'
                      )}
                    </td>
                    <td>
                      <strong>
                        {t(
                          '汎用 MLIP 粗探索 → DFT 精密 TS 最適化',
                          'Foundation MLIP Pre-Search → DFT Precision TS Refinement'
                        )}
                      </strong>
                    </td>
                    <td>
                      {t(
                        'MACE / SevenNet 等で CI-NEB・Path CV 候補を数分で抽出し、鞍点近傍のみ DFT＋IRC 確認するハイブリッド戦略が現代標準。',
                        'Extract CI-NEB / Path-CV candidates in minutes with MACE or SevenNet, then refine only the saddle region with DFT + IRC—the modern standard workflow.'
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
                'Bussi & Laio（2020, Fig. 2）による CV 失敗の 3 パターンと診断プロトコル',
                'Three CV Failure Regimes & Diagnostic Protocol (Bussi & Laio, 2020, Fig. 2)'
              )}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('診断レジーム', 'Diagnostic Regime')}</th>
                    <th>{t('CV の物理状態', 'Physical Quality of CV')}</th>
                    <th>{t('時系列 s(t) と FES に現れる症状', 'Symptoms in s(t) Time Series & FES')}</th>
                    <th>{t('処方箋', 'Remedy')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t('パターン ①（完全失敗）', 'Regime ① (Complete Failure)')}</strong></td>
                    <td>
                      {t('反応物 R と生成物 P すら分離できない', 'Cannot even distinguish reactant R from product P')}
                    </td>
                    <td>
                      {t(
                        'FES に谷が 1 つしか見えず、状態遷移を検知できない',
                        'Only a single basin appears in the FES; transitions go undetected'
                      )}
                    </td>
                    <td>
                      {t(
                        '配位数・二面角・RMSD・Path CV など R と P を明確に分ける変数へ変更',
                        'Switch to variables that cleanly separate R and P (coordination numbers, dihedrals, RMSD, Path CVs)'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('パターン ②（最危険の罠）', 'Regime ② (Most Dangerous Trap)')}</strong></td>
                    <td>
                      {t(
                        'R と P は分離するが「遷移状態 TS（直交障壁）」を分離できない',
                        'Separates R and P, but misses the transition state TS (orthogonal barrier)'
                      )}
                    </td>
                    <td>
                      {t(
                        '見かけ上 s(t) が動いても往復遷移が少なく激しいヒステリシス。ガウス高さ w(t) が減衰しても偽の FES で凍結',
                        's(t) appears to move, yet recrossings are rare with severe hysteresis; as Gaussian height w(t) decays, the simulation freezes on a false FES'
                      )}
                    </td>
                    <td>
                      {t(
                        '溶媒配位（NaCl 例）等の隠れた遅い自由度を追加、または TICA / SGOOP / HLDA で CV 再設計',
                        'Add hidden slow degrees of freedom (e.g., solvent coordination for NaCl) or redesign CVs via TICA / SGOOP / HLDA'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>{t('パターン ③（理想収束）', 'Regime ③ (Ideal Convergence)')}</strong></td>
                    <td>
                      {t('R・P・TS のすべてを正しく分離', 'Properly resolves R, P, and TS')}
                    </td>
                    <td>
                      {t(
                        'CV が R ↔ P 間を多数回往復再交差（recrossing）し、ΔF(t) とブロック誤差が安定収束',
                        'CV recrosses diffusively between R and P many times; ΔF(t) and block errors converge steadily'
                      )}
                    </td>
                    <td>
                      {t(
                        'WT-MetaD リウェイティング＋ブロック誤差解析（Eq. 10）で定量誤差バーを算出',
                        'Compute quantitative error bars via WT-MetaD reweighting + block error analysis (Eq. 10)'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>
              {t('代表ソフトウェア・プラグイン比較（無償 OSS / 商用）', 'Representative Software & Plugins (Free OSS / Commercial)')}
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>{t('ソフトウェア / ライブラリ', 'Software / Library')}</th>
                    <th>{t('種別・ライセンス', 'Type / License')}</th>
                    <th>{t('主な機能と対応コード（Bussi & Laio 2020 Tables 2–3 等）', 'Key Features & Supported Engines (Bussi & Laio 2020 Tables 2–3, etc.)')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>PLUMED (+ PLUMED-NEST)</strong></td>
                    <td>{t('無償 OSS（LGPL）', 'Free OSS (LGPL)')}</td>
                    <td>
                      {t(
                        'WT-MetaD・アンブレラ・Path CV・各種 ML-CV が最も充実。GROMACS / LAMMPS / NAMD / Amber / OpenMM / CP2K / QE 等に対応。',
                        'Most comprehensive suite for WT-MetaD, umbrella sampling, Path CVs, and ML-CVs; patches GROMACS, LAMMPS, NAMD, Amber, OpenMM, CP2K, QE, etc.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>COLVARS</strong></td>
                    <td>{t('無償 OSS（LGPL）', 'Free OSS (LGPL)')}</td>
                    <td>
                      {t(
                        'LAMMPS・NAMD・GROMACS・VMD に統合された拡張サンプリング基盤。ABF・アンブレラ・MetaD を標準実行可能。',
                        'Enhanced-sampling module integrated into LAMMPS, NAMD, GROMACS, and VMD; runs ABF, umbrella sampling, and MetaD out of the box.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>SSAGES</strong></td>
                    <td>{t('無償 OSS（GPL）', 'Free OSS (GPL)')}</td>
                    <td>
                      {t(
                        'GROMACS / LAMMPS / OpenMD 等に連携し、ABF・Umbrella・MetaD・Forward Flux Sampling 等を並列実行。',
                        'Couples with GROMACS, LAMMPS, OpenMD, etc. to run ABF, Umbrella, MetaD, and Forward Flux Sampling in parallel.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>VTST Tools / ASE / ORCA</strong></td>
                    <td>{t('無償 OSS（一部学術無料）', 'Free OSS (Academic Free for ORCA)')}</td>
                    <td>
                      {t(
                        'Henkelman グループ公式の VASP 用 CI-NEB・Dimer 拡張（VTST）、Python 統一環境 ASE（MLIP×CI-NEB 連携）、ORCA（NEB-TS / IRC）。',
                        'Official Henkelman group CI-NEB/Dimer extension for VASP (VTST), unified Python environment ASE (MLIP × CI-NEB), and ORCA (NEB-TS / IRC).'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Grossfield WHAM / pymbar</strong></td>
                    <td>{t('無償 OSS（MIT 等）', 'Free OSS (MIT, etc.)')}</td>
                    <td>
                      {t(
                        'アンブレラサンプリング複数ウィンドウの厳密統合（WHAM / ビン不要 MBAR）と誤差評価の標準ツール。',
                        'Standard tools for combining multi-window umbrella sampling data (WHAM / binless MBAR) with rigorous uncertainty estimation.'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>VASP / Gaussian / ADF (AMS)</strong></td>
                    <td>{t('有償（商用・学術ライセンス）', 'Paid (Commercial / Academic License)')}</td>
                    <td>
                      {t(
                        '固体表面 CI-NEB（VASP+VTST）、分子 Berny TS・IRC 振動解析（Gaussian）、統合ワークフロー（AMS）。',
                        'Solid-surface CI-NEB (VASP + VTST), molecular Berny TS & IRC vibrational analysis (Gaussian), and integrated workflows (AMS).'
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
          questions={nebQuizzes}
          title={t(
            '反応経路探索・遷移状態・自由エネルギー面 理解度クイズ',
            'Reaction Pathways, Transition States & Free Energy Surfaces Quiz'
          )}
        />
      )}

      <MultiscaleBridgeNav current="neb" />

      <ReferenceList topic="neb" />
    </GlossaryScope>
  );
};
