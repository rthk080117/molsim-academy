import React, { useState } from 'react';
import { Atom, FlaskConical, BookOpen, Layers, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { PIMLSimulator } from '../components/PIMLSimulator';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { PIML_DEEP_THEORY } from '../data/deepTheory/pimlTheory';
import { QuizSection } from '../components/QuizSection';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { ReferenceList } from '../components/ReferenceList';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { QUIZ_QUESTIONS } from '../data/quizData';

interface PIMLPageProps {
  level: DifficultyLevel;
}

type PIMLTab = 'sim' | 'workflow' | 'theory' | 'guide' | 'quiz';

export const PIMLPage: React.FC<PIMLPageProps> = ({ level }) => {
  const [tab, setTab] = useState<PIMLTab>('sim');
  const pimlQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'piml');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Atom size={14} /> Advanced Module · Physics-Informed Machine Learning (Lagaris 1998 / PINNs / Gradient Pathologies / HNN / SINDy / PI-DeepONet)
        </div>
        <h1>Physics-Informed 機械学習（PIML：物理法則×AI 融合）</h1>
        <p>
          1998 年の <strong>Lagaris Hard-BC 試行関数</strong>を原点に、
          <strong>PINNs</strong>・<strong>勾配病理対策（LR Annealing / 修正 MLP / 流関数定式化）</strong>・
          <strong>Hamiltonian NN</strong>・<strong>SINDy（支配方程式自動発見）</strong>・<strong>PI-DeepONet / B-PINNs</strong> まで、
          共有原著 PDF 5 報＋関連文献に基づく理論・ライブラリ比較・体験ラボで体系的に学びます。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> 体験ラボ（PINN 勾配病理・HNN 摩擦限界・SINDy）
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> 実装体験（課題→物理制約/病理対策→外挿検証）
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button className={`sub-tab ${tab === 'guide' ? 'active' : ''}`} onClick={() => setTab('guide')}>
          <Layers size={16} /> 使い分け・落とし穴・ソフト比較
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> 理解度クイズ ({pimlQuizzes.length}問)
        </button>
      </div>

      {tab === 'sim' && <PIMLSimulator level={level} />}
      {tab === 'workflow' && <ImplementationWorkflowLab topic="piml" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="piml" />
          <DeepTheorySection level={level} chapters={PIML_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'guide' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>PIML 実践選定マトリクス：問題設定ごとのベストチョイス</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>抱えている課題・データ状況</th>
                    <th>第一選択の PIML 手法</th>
                    <th>理由と注意点</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>支配 PDE は既知、実験センサー点が疎＆一部物理量（圧力等）が未計測</td>
                    <td><strong>PINNs / B-PINNs</strong></td>
                    <td>自動微分 PDE 残差で未計測場を再構成。ノイズが大きい場合は B-PINNs（HMC 推奨）で不確実性 UQ。</td>
                  </tr>
                  <tr>
                    <td>PINN の境界条件が守られない・高周波で誤差が 10% 超に崩壊する</td>
                    <td><strong>Hard-BC (Lagaris 1998) / LR Annealing＋修正 MLP (Wang 2021)</strong></td>
                    <td>O(C⁴) 勾配不均衡が原因。境界条件を構造埋込するか動的勾配重み＋ゲーティング MLP で 50–100 倍改善。</td>
                  </tr>
                  <tr>
                    <td>境界条件や物性場を何千通りも変えてリアルタイム予測したい</td>
                    <td><strong>PI-DeepONet / FNO</strong></td>
                    <td>関数空間作用素を学習。PI-DeepONet なら教師データなし／極少で物理整合なミリ秒級推論。</td>
                  </tr>
                  <tr>
                    <td>分子・力学系の長時間軌道でエネルギー保存・時間可逆性が必須</td>
                    <td><strong>Hamiltonian NN / 等変 MLIP</strong></td>
                    <td>帰納バイアスで厳密保存。ただし実系の摩擦・散逸がある場合は HNN 単独では不可（散逸項と併用）。</td>
                  </tr>
                  <tr>
                    <td>現象の支配方程式そのものが未知（数式モデルをデータから抽出したい）</td>
                    <td><strong>SINDy（STLSQ / L1 スパース回帰）</strong></td>
                    <td>候補ライブラリから真の活性項のみ抽出。全変動微分によるノイズ除去とスロー多様体「外」の軌道確保が必須。</td>
                  </tr>
                  <tr>
                    <td>形状・境界条件・物性がすべて既知で 1 回だけ高精度順解析したい</td>
                    <td><strong>古典 FEM / COMSOL</strong></td>
                    <td>Raissi (2019)・Cuomo (2022) が明記する通り、成熟した順解析では依然として古典 FEM が最速・最高精度。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>原著論文で実証された 5 大落とし穴と処方箋（共有 PDF 根拠）</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>典型的な失敗パターン</th>
                    <th>原著での定量証拠</th>
                    <th>確立された処方箋</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>非圧縮流体 (u, v, p) のソフト連続式が全滅</strong></td>
                    <td>Wang et al. (2021, Sec. 3.5)：2D キャビティ流れ Re=100 で M1〜M4 すべて <strong>74.8–78.4% 誤差</strong></td>
                    <td>流関数定式化 <code>(u, v) = (∂ψ/∂y, −∂ψ/∂x)</code> で ∇·u ≡ 0 をハード満足 → <strong>3.42% へ激減</strong></td>
                  </tr>
                  <tr>
                    <td><strong>初期条件点 N₀ 不足＆時間因果性の崩壊</strong></td>
                    <td>Cuomo et al. (2022, Table 2)：1D NLS で N_b 倍増は不変（0.025→0.024）だが、N₀ 倍増で <strong>4 倍改善（0.007）</strong></td>
                    <td>境界点より初期条件点と初期時間域を密に配置し、因果重み付け・時間分割（Seq2Seq）を導入</td>
                  </tr>
                  <tr>
                    <td><strong>Adam のみ・未正規化座標での学習停滞</strong></td>
                    <td>Cuomo et al. (2022, Sec. 2.2–2.3)：非無次元座標は tanh 飽和、Adam 単独は残差の微細収束が鈍化</td>
                    <td>座標を [0, 1] へ無次元化し、<strong>Adam（大域探索）→ L-BFGS-B（2 次収束）</strong>の 2 段階最適化を標準化</td>
                  </tr>
                  <tr>
                    <td><strong>摩擦・散逸系＆正準座標未知系への HNN 誤適用</strong></td>
                    <td>Greydanus et al. (2019, p. 5)：実振り子の微小摩擦減衰を HNN は表現不可。また正準運動量 p が非自明な系や潜在空間での H→0 崩壊に注意</td>
                    <td>散逸系は <strong>Dissipative / Port-Hamiltonian NN</strong>、一般化座標のみの系は <strong>Lagrangian NN（LNN）</strong>＋シンプレクティック積分器を採用</td>
                  </tr>
                  <tr>
                    <td><strong>SINDy の微分ノイズ増幅・過渡軌道不足・座標依存</strong></td>
                    <td>Brunton et al. (2016, p. 3936–3937)：単純有限差分はノイズを大幅増幅し偽高次項を生成。スロー多様体上のデータのみだと誤った 3 次項を同定</td>
                    <td><strong>全変動正則化微分（TVR）</strong>または弱形式 SINDy を用い、多様体外の過渡軌道・POD・制御入力拡張（SINDYc）を組込む</td>
                  </tr>
                  <tr>
                    <td><strong>Hard-BC の複雑形状限界＆PINN の理論誤差保証不足</strong></td>
                    <td>Lagaris (1998) / Cuomo (2022)：複雑非構造形状では距離関数 F の解析構成が困難。また PINN 損失が 10⁻⁵ でも真解から乖離する恐れ</td>
                    <td>単純境界・流関数は Hard-BC、複雑形状は Soft-BC＋LR Annealing。低次元順問題は FEM を優先し、PINN は必ず独立検証データで検算</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0 }}>主要 PIML ソフトウェア・フレームワーク比較（Cuomo et al., 2022 Table 3 準拠）</h2>
            <p className="text-secondary" style={{ margin: 0, fontSize: '0.86rem' }}>
              Cuomo ら（2022, Sec. 5, Table 3）が整理した 13 種の科学機械学習ライブラリから、研究・実務で特に採用実績の高い代表 8 フレームワークを比較します。
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>ライブラリ名</th>
                    <th>基盤バックエンド / ライセンス</th>
                    <th>主な強み・特徴（Cuomo 2022 Table 3）</th>
                    <th>向いている用途</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>DeepXDE</strong></td>
                    <td>PyTorch / TensorFlow / JAX / Paddle（Apache-2.0）</td>
                    <td>残差ベース適応リサンプリング（RAR）、CSG 複雑形状定義、PINN＋DeepONet 統合</td>
                    <td>学術研究・教育・順問題＆逆問題の第一選択</td>
                  </tr>
                  <tr>
                    <td><strong>NVIDIA Modulus（旧 SimNet）</strong></td>
                    <td>PyTorch / CUDA（Apache-2.0）</td>
                    <td>マルチ GPU 分散学習、積分連続性損失、グローバル LR Annealing、CAD/STL 直接読込</td>
                    <td>産業規模 3D CFD・熱流体デジタルツイン</td>
                  </tr>
                  <tr>
                    <td><strong>NeuroDiffEq</strong></td>
                    <td>PyTorch（MIT）</td>
                    <td><strong>Lagaris (1998) 流の Hard-BC（PCNN）</strong>を標準実装、簡潔な ODE/PDE 記述</td>
                    <td>境界条件を厳密満足させたい ODE / 単純形状 PDE</td>
                  </tr>
                  <tr>
                    <td><strong>NeuralPDE.jl</strong></td>
                    <td>Julia / SciML（MIT）</td>
                    <td>記号 PDE 定義（ModelingToolkit.jl）から自動で PINN / B-PINN / 最適化器（L-BFGS 等）へ接続</td>
                    <td>Julia による高速微分方程式×SciML 統合研究</td>
                  </tr>
                  <tr>
                    <td><strong>TensorDiffEq</strong></td>
                    <td>TensorFlow 2（MIT）</td>
                    <td>自己適応型コロケーション重み（Self-Adaptive PINNs）による硬い PDE の自動バランス学習</td>
                    <td>勾配病理が厳しい硬直 PDE・逆問題</td>
                  </tr>
                  <tr>
                    <td><strong>SciANN</strong></td>
                    <td>Keras / TensorFlow（MIT）</td>
                    <td>高レベル機能 API で物理法則を直感的に記述（固体力学・地震波動解析で実績豊富）</td>
                    <td>Keras 経験者によるプロトタイピング</td>
                  </tr>
                  <tr>
                    <td><strong>PySINDy</strong></td>
                    <td>Python / scikit-learn（MIT）</td>
                    <td>Brunton らの公式 OSS。STLSQ・SR3・弱形式 SINDy・全変動微分（TVR）を標準搭載</td>
                    <td>時系列・実験データからの支配 ODE/PDE 自動発見</td>
                  </tr>
                  <tr>
                    <td><strong>GPyTorch / Neural Tangents</strong></td>
                    <td>PyTorch / JAX（MIT / Apache-2.0）</td>
                    <td>GPU 高速ガウス過程（GPyTorch）と無限幅極限 NTK 解析（Neural Tangents）</td>
                    <td>ベイズ不確実性定量化・PINN 収束理論診断</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection title="Physics-Informed 機械学習（PIML）理解度クイズ" questions={pimlQuizzes} />}

      <MultiscaleBridgeNav current="piml" />

      <ReferenceList topic="piml" />
    </GlossaryScope>
  );
};
