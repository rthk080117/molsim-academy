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

interface CGMDPageProps {
  level: DifficultyLevel;
}

type CGMDTab = 'sim' | 'workflow' | 'theory' | 'guide' | 'quiz';

export const CGMDPage: React.FC<CGMDPageProps> = ({ level }) => {
  const [tab, setTab] = useState<CGMDTab>('sim');
  const cgQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'cgmd');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Layers size={14} /> Advanced Module · DPD (Groot &amp; Warren 1997) · Martini 2.0 / 3 (2007 / 2021) · MS-CG (2005) · Noid Perspective (2013)
        </div>
        <h1>粗視化 MD（CG-MD）・Martini・DPD・ボトムアップ統計力学</h1>
        <p>
          全原子 MD（nm・ns）と連続体 FEM（mm・s）の間にある<strong>メソスケール（10 nm〜μm・μs〜ms）</strong>を架橋する粗視化モデリングを、
          <strong>DPD</strong>（Groot &amp; Warren, 1997）・<strong>Martini 2.0 → Martini 3</strong>（Marrink et al., 2007; Souza et al., 2021）・
          <strong>ボトムアップ MS-CG</strong>（Izvekov &amp; Voth, 2005）・<strong>多体 PMF 統一理論と 5 大課題</strong>（Noid, 2013）の共有 PDF 5 報に基づき体系的に学びます。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> 体験ラボ（DPD 自己集合 / Martini 2 vs 3）
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> 実装体験（マッピング→CG実行→逆マッピング）
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button className={`sub-tab ${tab === 'guide' ? 'active' : ''}`} onClick={() => setTab('guide')}>
          <Compass size={16} /> 手法比較・5 大課題・ソフト一覧
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> 理解度クイズ ({cgQuizzes.length}問)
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
            <h2 style={{ margin: 0 }}>メソスケール粗視化 4 手法の徹底比較（共有 PDF 5 報に基づく整理）</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>比較軸</th>
                    <th>DPD（Groot &amp; Warren 1997）</th>
                    <th>Martini 2.0（Marrink 2007）</th>
                    <th>Martini 3（Souza 2021）</th>
                    <th>MS-CG（Izvekov &amp; Voth 2005）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>分類（Noid 2013）</strong></td>
                    <td>トップダウン（流体・汎用）</td>
                    <td>トップダウン（化学特異的）</td>
                    <td>トップダウン（再較正・汎用）</td>
                    <td>ボトムアップ（力マッチング）</td>
                  </tr>
                  <tr>
                    <td><strong>マッピング</strong></td>
                    <td>複数分子・流体塊（ρ=3）</td>
                    <td>4:1（環のみ S: 2–3:1）</td>
                    <td>R (4:1) / S (3:1) / T (2:1)</td>
                    <td>任意（重心 CM / 幾何中心 GC）</td>
                  </tr>
                  <tr>
                    <td><strong>ポテンシャル形</strong></td>
                    <td>極軟線形反発 a_ij(1−r/r_c)</td>
                    <td>10 段階 LJ + シフトクーロン</td>
                    <td>3 ブロック再バランス LJ + e/v・Q1–Q5</td>
                    <td>線形スプライン {`{f, f'', q}`}（QR 最小二乗）</td>
                  </tr>
                  <tr>
                    <td><strong>時間刻み・高速化</strong></td>
                    <td>Δt* ≈ 0.04–0.06（Mod-VV）</td>
                    <td>Δt = 30–40 fs（実効 4× 拡散）</td>
                    <td>Δt = 20 fs, r_cut = 1.1 nm</td>
                    <td>2 fs でも ~50× 高速化（DMPC 例）</td>
                  </tr>
                  <tr>
                    <td><strong>代表強み</strong></td>
                    <td>運動量保存・χ 写像・最大 5×10⁵×</td>
                    <td>油水分配 1–2 kT・脂質膜先駆</td>
                    <td>水凍結解消・タンパク質粘着解消・MAE 2 kJ/mol</td>
                    <td>全原子 RDF・水和配位数を忠実再現</td>
                  </tr>
                  <tr>
                    <td><strong>特有の注意点</strong></td>
                    <td>気液共存不可・Sc ≈ 1（実水 10³）</td>
                    <td>P4 室温凍結（BP4 要）・水気張力過小</td>
                    <td>疎水効果の逆温度依存性・4 水正四面体欠如</td>
                    <td>NPT 水密度代表性・状態点移植性・真動力学は GLE 要</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>実践で守るべきチェックリスト（原著 PDF の教訓）</h2>
            <div className="grid-3">
              <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>① どのアプローチを選ぶか？</strong>
                <br />
                化学種の多様性・相転移や膜・タンパク質スクリーニングなら <strong>Martini 3</strong>、高分子ブレンド相分離・せん断流動なら <strong>DPD（気液界面なら MDPD）</strong>、特定の全原子構造（RDF・配位）を厳密継承したいなら <strong>MS-CG / IBI / 相対エントロピー</strong>。
              </div>
              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>② 時間スケールと圧力を鵜呑みにしない</strong>
                <br />
                CG-MD の拡散は分子種ごとに非一様に速くなり（Noid 2013 Sec. VIII）、DPD のシュミット数は実水の 1/1000 です。またボトムアップ CG のビリアル圧力はそのままでは全原子 NPT 密度と一致しません（Izvekov &amp; Voth 2005）。
              </div>
              <div className="callout" style={{ margin: 0, fontSize: '0.82rem' }}>
                <strong>③ 温度外挿と Backmapping</strong>
                <br />
                粗視化ポテンシャルは温度依存の PMF であり、Martini 3 でも疎水効果の温度依存性が逆転し得ます（Souza 2021）。重要な自己集合構造を得たら、<strong>Backward / cg2all</strong> で全原子へ逆マッピングして精密検証します。
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>代表ソフトウェア・エコシステム比較（無償 OSS / 商用）</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>ソフトウェア / ツール</th>
                    <th>種別・ライセンス</th>
                    <th>得意な粗視化手法と特徴</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>GROMACS + Martini 3（martinize2 / insane / Polyply）</strong></td>
                    <td>無償 OSS（LGPL / Apache）</td>
                    <td>Martini 3 公式リファレンス環境。膜生成（insane）・タンパク質 Gō モデル（martinize2）・高分子（Polyply）・逆マッピング（Backward）が完備。</td>
                  </tr>
                  <tr>
                    <td><strong>LAMMPS（pair_style dpd / mdpd / table）</strong></td>
                    <td>無償 OSS（GPL）</td>
                    <td>Groot–Warren DPD・多体 MDPD・表形式ボトムアップ CG（MS-CG / IBI）を GPU/MPI で大規模並列実行可能。</td>
                  </tr>
                  <tr>
                    <td><strong>HOOMD-blue</strong></td>
                    <td>無償 OSS（BSD）</td>
                    <td>Python ネイティブの GPU 高速ソフトマター・高分子・DPD・コロイド専用 CG-MD エンジン。</td>
                  </tr>
                  <tr>
                    <td><strong>OpenMSCG / VOTCA-CSG</strong></td>
                    <td>無償 OSS（GPL / Apache）</td>
                    <td>Voth グループ公式の MS-CG・相対エントロピー開発環境（OpenMSCG）と、IBI / IMC / FM を網羅する VOTCA-CSG。</td>
                  </tr>
                  <tr>
                    <td><strong>DL_MESO / Materials Studio Mesocite</strong></td>
                    <td>学術無償 / 商用有償</td>
                    <td>DPD・格子ボルツマン法（LBM）のメソスケール専用環境。COSMO-RS からの χ 推算連携（Materials Studio）も利用可能。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection questions={cgQuizzes} title="粗視化 MD（DPD / Martini / MS-CG / PMF）理解度クイズ" />}

      <MultiscaleBridgeNav current="cgmd" />

      <ReferenceList topic="cgmd" />
    </GlossaryScope>
  );
};
