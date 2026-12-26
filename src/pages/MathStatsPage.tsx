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

interface MathStatsPageProps {
  level: DifficultyLevel;
}

type MathTab = 'sim' | 'workflow' | 'theory' | 'map' | 'quiz';

export const MathStatsPage: React.FC<MathStatsPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MathTab>('sim');
  const mathQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'math');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Sigma size={14} /> Foundations of Calculus · Linear Algebra · Optimization · Probability &amp; Statistics
        </div>
        <h1>シミュレーションのための基礎数学・最適化 ＆ 統計学</h1>
        <p>
          DFT・MD・モンテカルロ・COSMO・FEM・機械学習・PIML を貫く共通言語である
          <strong>「微積分・勾配」「線形代数・固有値」「シミュレーションの最適化手法（BFGS / FIRE / Adam / SA / BO / KKT）」「確率・ベイズ統計」「自己相関・FFT」</strong>を、
          各シミュレーションでの具体的な使い道と対話実験で直感的に身につける土台ラボです。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> 体験ラボ（微積・最適化5手法・統計・FFT）
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> 実装体験（無次元化→勾配→最適化実行）
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button className={`sub-tab ${tab === 'map' ? 'active' : ''}`} onClick={() => setTab('map')}>
          <Table2 size={16} /> 手法別「必要な数学」早見表
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> 理解度クイズ ({mathQuizzes.length}問)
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
            どのシミュレーションで「どの数学・統計」が必須になるか早見表
          </h2>
          <p className="text-secondary" style={{ fontSize: '0.86rem', margin: 0 }}>
            すべてを完璧に覚えてから進む必要はありません。自分が学びたいシミュレーションの行を見て、関係する数学だけを重点的に押さえるのが最も効率的です。
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>シミュレーション分野</th>
                  <th>最重要の数学（コア）</th>
                  <th>統計・数値解析の必須ポイント</th>
                  <th>具体的にどこへ登場するか</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>DFT（量子化学）</strong></td>
                  <td>固有値問題・変分原理・FFT</td>
                  <td>エルミート行列対角化・密度混合の収束判定</td>
                  <td>Kohn-Sham 方程式 Hψ=εψ、平面波基底展開</td>
                </tr>
                <tr>
                  <td><strong>MD（分子動力学）</strong></td>
                  <td>偏微分（力 F=−∇U）・常微分方程式</td>
                  <td>速度 Verlet 積分・自己相関時間 τ・ブロック平均</td>
                  <td>運動方程式の安定積分、拡散係数・粘度の統計誤差評価</td>
                </tr>
                <tr>
                  <td><strong>MC / GCMC</strong></td>
                  <td>確率論・マルコフ連鎖</td>
                  <td>ボルツマン分布・詳細釣り合い・バーンイン判定</td>
                  <td>Metropolis 採択確率、吸着等温線の統計収束</td>
                </tr>
                <tr>
                  <td><strong>COSMO-RS / SAC</strong></td>
                  <td>統計熱力学・非線形連立方程式</td>
                  <td>分配関数・化学ポテンシャルの自己無撞着反復</td>
                  <td>σ-profile からの σ-ポテンシャルと活量係数 γ 算出</td>
                </tr>
                <tr>
                  <td><strong>FEM（CFD・マイクロ波）</strong></td>
                  <td>ベクトル解析（div/curl/∇²）・弱形式</td>
                  <td>疎行列連立一次方程式・条件数 κ(A)・メッシュ収束</td>
                  <td>ガラーキン離散化 K u = f、直接法/GMRES ソルバー</td>
                </tr>
                <tr>
                  <td><strong>機械学習 / MI</strong></td>
                  <td>線形代数・偏微分・凸最適化</td>
                  <td>交差検証・MAP推定（L1/L2）・ベイズ推論・PCA/SVD</td>
                  <td>正則化回帰、ガウス過程の不確実性、ベイズ最適化</td>
                </tr>
                <tr>
                  <td><strong>MLIP / PIML</strong></td>
                  <td>自動微分（AD）・群対称性・PDE 残差</td>
                  <td>スペクトルバイアス対策・L1 スパース回帰（SINDy）</td>
                  <td>力 F=−∇E の自動微分、HNN 正準方程式、PINN 損失</td>
                </tr>
                <tr>
                  <td><strong>構造最適化・逆設計（横断）</strong></td>
                  <td>準ニュートン法（BFGS/L-BFGS）・FIRE・KKT 条件</td>
                  <td>AdamW・焼きなまし法（SA）・ベイズ最適化（EGO）・信頼領域法</td>
                  <td>DFT/NEB 構造緩和、NN 訓練、多峰性探索、FEM/MI 黒箱最適化</td>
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
