import React, { useState } from 'react';
import { Mountain, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { NEBSimulator } from '../components/NEBSimulator';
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

interface NEBPageProps {
  level: DifficultyLevel;
}

type NEBTab = 'sim' | 'workflow' | 'theory' | 'guide' | 'quiz';

export const NEBPage: React.FC<NEBPageProps> = ({ level }) => {
  const [tab, setTab] = useState<NEBTab>('sim');
  const nebQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'neb');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Mountain size={14} /> Advanced Module · Eyring TST (1935) · CI-NEB (2000) · Umbrella Sampling (1977) · MetaD / WT-MetaD (2002 / 2020)
        </div>
        <h1>反応経路探索・遷移状態（TS）・自由エネルギー面（FES）</h1>
        <p>
          <strong>Eyring（1935）遷移状態理論</strong>を起点に、0 K 静的ポテンシャル面上の厳密鞍点探索（<strong>CI-NEB＋可変ばね定数</strong>：Henkelman et al., 2000）から、
          有限温度の自由エネルギー面を再構成する <strong>アンブレラサンプリング</strong>（Torrie &amp; Valleau, 1977）および
          <strong>メタダイナミクス / Well-Tempered MetaD・CV 設計</strong>（Laio &amp; Parrinello, 2002; Bussi &amp; Laio, 2020）まで、共有原著・総説 PDF 5 報に基づき体系的に学びます。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> 体験ラボ（CI-NEB / WT-MetaD / アンブレラ）
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> 実装体験（初期経路→鞍点/MetaD→速度算出）
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button className={`sub-tab ${tab === 'guide' ? 'active' : ''}`} onClick={() => setTab('guide')}>
          <Layers size={16} /> 使い分け・CV 診断・ソフト比較
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> 理解度クイズ ({nebQuizzes.length}問)
        </button>
      </div>

      {tab === 'sim' && <NEBSimulator level={level} />}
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
            <h2 style={{ margin: 0 }}>手法選定マトリクス：0 K 鞍点探索 vs 有限温度 自由エネルギー探索</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>研究対象・物理状況</th>
                    <th>第一選択手法</th>
                    <th>共有 PDF 根拠と実践上の要点</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>固体触媒表面反応・結晶内原子拡散・小分子気相反応（始終構造が既知）</td>
                    <td><strong>CI-NEB＋可変ばね ＋ 調和 TST</strong></td>
                    <td>Henkelman et al. (2000)：標準 NEB 比 +10% 以内で厳密 1 次鞍点を特定。必ずヘッセ行列で虚振動 1 個を確認し ZPE/ΔS‡ を補正。</td>
                  </tr>
                  <tr>
                    <td>既知の 1 次元反応座標（膜透過・結合距離など）に沿った精密 PMF 計算</td>
                    <td><strong>アンブレラサンプリング ＋ WHAM / MBAR</strong></td>
                    <td>Torrie &amp; Valleau (1977)：ウィンドウ並列化が容易で 10⁻⁸ 低確率域・不安定共存域にも対応。隣接重なり（Overlap）確認が生命線。</td>
                  </tr>
                  <tr>
                    <td>生成物や中間体が未知・2〜3 次元の自由エネルギー地形（溶媒配位・構造転移）</td>
                    <td><strong>Well-Tempered Metadynamics（WT-MetaD）</strong></td>
                    <td>Laio &amp; Parrinello (2002) / Bussi &amp; Laio (2020)：バイアス因子 γ で滑らか収束。往復再交差とブロック誤差解析（Eq. 10）で収束判定。</td>
                  </tr>
                  <tr>
                    <td>遅い自由度が 4 個以上ある複雑な生体分子・不完全 CV での探索</td>
                    <td><strong>Bias-Exchange MetaD / 並列焼き戻し＋WT-MetaD / TICA・SGOOP</strong></td>
                    <td>Bussi &amp; Laio (2020, Fig. 5a–c)：不完全 CV では WT-MetaD が凍結する恐れがあるため、非テンパード BE-MetaD や機械学習 CV 探索を併用。</td>
                  </tr>
                  <tr>
                    <td>DFT による多イメージ NEB が重すぎる（数日〜数週間）</td>
                    <td><strong>汎用 MLIP 粗探索 → DFT 精密 TS 最適化</strong></td>
                    <td>MACE / SevenNet 等で CI-NEB・Path CV 候補を数分で抽出し、鞍点近傍のみ DFT＋IRC 確認するハイブリッド戦略が現代標準。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>Bussi &amp; Laio（2020, Fig. 2）による CV 失敗の 3 パターンと診断プロトコル</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>診断レジーム</th>
                    <th>CV の物理状態</th>
                    <th>時系列 s(t) と FES に現れる症状</th>
                    <th>処方箋</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>パターン ①（完全失敗）</strong></td>
                    <td>反応物 R と生成物 P すら分離できない</td>
                    <td>FES に谷が 1 つしか見えず、状態遷移を検知できない</td>
                    <td>配位数・二面角・RMSD・Path CV など R と P を明確に分ける変数へ変更</td>
                  </tr>
                  <tr>
                    <td><strong>パターン ②（最危険の罠）</strong></td>
                    <td>R と P は分離するが「遷移状態 TS（直交障壁）」を分離できない</td>
                    <td>見かけ上 s(t) が動いても往復遷移が少なく激しいヒステリシス。ガウス高さ w(t) が減衰しても偽の FES で凍結</td>
                    <td>溶媒配位（NaCl 例）等の隠れた遅い自由度を追加、または TICA / SGOOP / HLDA で CV 再設計</td>
                  </tr>
                  <tr>
                    <td><strong>パターン ③（理想収束）</strong></td>
                    <td>R・P・TS のすべてを正しく分離</td>
                    <td>CV が R ↔ P 間を多数回往復再交差（recrossing）し、ΔF(t) とブロック誤差が安定収束</td>
                    <td>WT-MetaD リウェイティング＋ブロック誤差解析（Eq. 10）で定量誤差バーを算出</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>代表ソフトウェア・プラグイン比較（無償 OSS / 商用）</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>ソフトウェア / ライブラリ</th>
                    <th>種別・ライセンス</th>
                    <th>主な機能と対応コード（Bussi &amp; Laio 2020 Tables 2–3 等）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>PLUMED（+ PLUMED-NEST）</strong></td>
                    <td>無償 OSS（LGPL）</td>
                    <td>WT-MetaD・アンブレラ・Path CV・各種 ML-CV が最も充実。GROMACS / LAMMPS / NAMD / Amber / OpenMM / CP2K / QE 等に対応。</td>
                  </tr>
                  <tr>
                    <td><strong>COLVARS</strong></td>
                    <td>無償 OSS（LGPL）</td>
                    <td>LAMMPS・NAMD・GROMACS・VMD に統合された拡張サンプリング基盤。ABF・アンブレラ・MetaD を標準実行可能。</td>
                  </tr>
                  <tr>
                    <td><strong>SSAGES</strong></td>
                    <td>無償 OSS（GPL）</td>
                    <td>GROMACS / LAMMPS / OpenMD 等に連携し、ABF・Umbrella・MetaD・Forward Flux Sampling 等を並列実行。</td>
                  </tr>
                  <tr>
                    <td><strong>VTST Tools / ASE / ORCA</strong></td>
                    <td>無償 OSS（一部学術無料）</td>
                    <td>Henkelman グループ公式の VASP 用 CI-NEB・Dimer 拡張（VTST）、Python 統一環境 ASE（MLIP×CI-NEB 連携）、ORCA（NEB-TS / IRC）。</td>
                  </tr>
                  <tr>
                    <td><strong>Grossfield WHAM / pymbar</strong></td>
                    <td>無償 OSS（MIT 等）</td>
                    <td>アンブレラサンプリング複数ウィンドウの厳密統合（WHAM / ビン不要 MBAR）と誤差評価の標準ツール。</td>
                  </tr>
                  <tr>
                    <td><strong>VASP / Gaussian / ADF (AMS)</strong></td>
                    <td>有償（商用・学術ライセンス）</td>
                    <td>固体表面 CI-NEB（VASP+VTST）、分子 Berny TS・IRC 振動解析（Gaussian）、統合ワークフロー（AMS）。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection questions={nebQuizzes} title="反応経路探索・遷移状態・自由エネルギー面 理解度クイズ" />}

      <MultiscaleBridgeNav current="neb" />

      <ReferenceList topic="neb" />
    </GlossaryScope>
  );
};
