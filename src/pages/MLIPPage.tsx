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

interface MLIPPageProps {
  level: DifficultyLevel;
}

type MLIPTab = 'sim' | 'workflow' | 'theory' | 'architectures' | 'practice' | 'quiz';

export const MLIPPage: React.FC<MLIPPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MLIPTab>('sim');
  const mlipQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'mlip');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Cpu size={14} /> Machine Learning Interatomic Potentials (MLIP) · 原理・世代・実践
        </div>
        <h1>機械学習ポテンシャル（MLIP）とマルチスケール連携</h1>
        <p>
          DFT 計算の正確なエネルギー・原子間力・応力を物理対称性を組み込んだ機械学習モデルに学習させ、
          「第一原理の精度（結合の切断・生成を含む化学反応）」と「古典 MD 並みの線形スケーリング高速性」を両立する次世代ポテンシャル手法を、
          入門直感から第1〜4世代・E(3)等変 GNN・汎用基盤モデル（uMLIP）・MD安定性検証まで徹底解説します。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'sim' ? 'active' : ''}`} onClick={() => setTab('sim')}>
          <FlaskConical size={16} /> 体験ラボ（PES・MD・対称性）
        </button>
        <button className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`} onClick={() => setTab('workflow')}>
          <ListChecks size={16} /> 実装体験（DFTデータ→学習→AL・MD検証）
        </button>
        <button className={`sub-tab ${tab === 'theory' ? 'active' : ''}`} onClick={() => setTab('theory')}>
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button
          className={`sub-tab ${tab === 'architectures' ? 'active' : ''}`}
          onClick={() => setTab('architectures')}
        >
          <Layers size={16} /> 世代・モデル比較＆基盤モデル
        </button>
        <button className={`sub-tab ${tab === 'practice' ? 'active' : ''}`} onClick={() => setTab('practice')}>
          <ShieldAlert size={16} /> 学習・検証・失敗パターン
        </button>
        <button className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          <HelpCircle size={16} /> 理解度クイズ ({mlipQuizzes.length}問)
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
                  <span className="badge badge-beginner">入門レベル</span> なぜ MLIP が分子シミュレーションのゲームチェンジャーなの？
                </h2>
                <p>
                  これまでの原子シミュレーションには<strong>「精度」と「速さ」の深刻なジレンマ</strong>がありました。
                  <strong>DFT（第一原理計算）</strong>は電子の振る舞いを直接解くため化学反応まで正確に予測できますが、原子数が増えると計算量が 3 乗（<MathInline tex="O(N^3)" />）で爆発し、数百原子・数ピコ秒が限界です。
                  一方、<strong>古典力場 MD</strong>は数百万原子をナノ〜マイクロ秒動かせますが、「あらかじめ決めた結合をバネで固定する」ため、結合が切れたり新しくできたりする化学反応を原則扱えません。
                </p>

                <SectionConceptDiagram id="mlip-scaling-tradeoff" />

                <div className="table-wrap" style={{ marginTop: 12 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>手法</th>
                        <th>計算コスト（原子数 N）</th>
                        <th>化学反応（結合組換え）</th>
                        <th>扱える典型規模</th>
                        <th>代表的な弱点</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>第一原理 MD (AIMD / DFT)</strong></td>
                        <td>非常に重い（<MathInline tex="O(N^3)" />）</td>
                        <td>高精度に再現可能</td>
                        <td>〜300 原子 / 〜50 ps</td>
                        <td>計算コストが高く、拡散や相転移の長時間観測が困難</td>
                      </tr>
                      <tr>
                        <td><strong>古典力場 MD (OPLS, CHARMM 等)</strong></td>
                        <td>超高速（<MathInline tex="O(N)" />）</td>
                        <td>原則不可（結合固定）</td>
                        <td>10⁵〜10⁷ 原子 / μs</td>
                        <td>反応・未知材料・複雑界面のパラメータ作成が困難</td>
                      </tr>
                      <tr>
                        <td><strong>機械学習ポテンシャル (MLIP)</strong></td>
                        <td>高速（<MathInline tex="O(N)" />、DFT の 10³〜10⁵ 倍）</td>
                        <td>DFT 精度で再現可能</td>
                        <td>10³〜10⁶ 原子 / ns〜μs</td>
                        <td>未学習の配置（外挿領域）で破綻するリスク・長距離静電の課題</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="callout callout-emerald" style={{ marginTop: 14 }}>
                  <strong>MLIP の 3 ステップ直感イメージ：</strong>
                  <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
                    <li><strong>先生（DFT）に問題を解いてもらう：</strong> さまざまな原子配置の「エネルギー」と「各原子に働く力」を DFT で数百〜数千パターン計算します。</li>
                    <li><strong>AI に“原子の周りの形”から力を当てるルールを覚えさせる：</strong> 分子を回転させたり移動させても答えが狂わない特殊な AI（対称性・等変モデル）に学習させます。</li>
                    <li><strong>超高速 MD を回しながら弱点を補強する：</strong> AI を使って大規模 MD を回し、AI が「自信がない（不確実性が高い）」とアラートを出した配置だけ再び DFT で答え合わせをして追加学習します（<strong>アクティブラーニング</strong>）。</li>
                  </ol>
                </div>
              </div>

              <div className="card">
                <h3>MLIP が大活躍している具体的な研究・産業応用</h3>
                <div className="grid-2">
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--accent)' }}>🔋 次世代電池（全固体電池・電解液分解）</strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      固体電解質中の Li⁺ イオン伝導度や、負極界面での電解液分解（SEI 膜形成）など、数千原子＋反応＋ナノ秒が必要な現象を DFT 精度で追跡できます。
                    </p>
                  </div>
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--emerald)' }}>⚗️ 触媒反応・CO₂ 還元・アンモニア合成</strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      金属ナノ粒子表面や担持触媒上で、温度・溶媒分子の揺らぎを含めながら吸着・解離・再結合の動的反応経路を探索できます。
                    </p>
                  </div>
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--violet)' }}>🧱 アモルファス材料・相転移・ガラス</strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      結晶だけでなく急冷アモルファス SiO₂・合金・相変化メモリなどの欠陥構造や融点・熱伝導率を、古典力場なしに第一原理精度で予測できます。
                    </p>
                  </div>
                  <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                    <strong style={{ color: 'var(--amber)' }}>💊 創薬・有機分子・高分子のコンフォメーション</strong>
                    <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>
                      量子効果の強い共役分子やプロトン移動を伴う酵素反応、複雑な有機結晶多形の安定性ランキングに広く活用されています。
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
                  <span className="badge badge-intermediate">基礎レベル</span> 局所エネルギー分解・保存則・力の同時学習
                </h2>
                <p>
                  任意の原子数 <MathInline tex="N" /> や周期セルサイズへスケールさせるため、MLIP の多くは Kohn の<strong>近視眼原理（Nearsightedness of Electronic Matter）</strong>に基づき、
                  全ポテンシャルエネルギーを各原子の局所環境 <MathInline tex="\mathcal{G}_i" />（カットオフ半径 <MathInline tex="r_c" /> 内の近傍原子配置、通常 4〜6 Å）のエネルギー和に分解します（Unke et al., 2021; Batatia et al., 2022）。
                  これにより計算量が原子数に対して線形 <MathInline tex="O(N)" /> となり、小セルの DFT データで学習して数万原子の大セル MD に展開できます。
                </p>

                <MathBlock
                  label="局所エネルギー分解・保存力・ビリアル応力テンソル"
                  tex="E_{\mathrm{total}}(\{\mathbf{r}_k\}) = \sum_{i=1}^{N} E_i(\mathcal{G}_i), \qquad \mathbf{F}_i = -\nabla_{\mathbf{r}_i} E_{\mathrm{total}}, \qquad \boldsymbol{\sigma} = \frac{1}{V} \frac{\partial E_{\mathrm{total}}}{\partial \boldsymbol{\varepsilon}}"
                  legend={[
                    { symbol: 'E_i(\\mathcal{G}_i)', meaning: '原子 i のカットオフ半径 r_c 以内の局所環境から予測される原子エネルギー' },
                    { symbol: '\\mathbf{F}_i = -\\nabla E', meaning: 'エネルギーの厳密な自動微分（逆伝播）で力を求めることで、保存力（∇×F = 0）と MD でのエネルギー保存を厳密保証' },
                    { symbol: '\\boldsymbol{\\sigma}', meaning: 'セルひずみ ε に対するエネルギー微分（ビリアル応力）。定圧 NPT-MD や結晶の弾性定数計算に不可欠' },
                  ]}
                />

                <p style={{ marginTop: 10 }}>
                  原子がカットオフ半径 <MathInline tex="r_c" /> の境界を出入りした瞬間にエネルギーや力が不連続に跳ぶと MD のエネルギー保存が破綻します。
                  そのため、距離 <MathInline tex="r_{ij} = r_c" /> で値と 1 次微分（さらに理想的には 2 次微分）が滑らかに 0 になる<strong>カットオフ関数</strong>（例：コサイン型や多項式包絡関数）を必ず掛け合わせます。
                </p>
                <MathBlock
                  label="Behler-Parrinello 滑らかカットオフ関数 f_c(r)"
                  tex="f_c(r_{ij}) = \begin{cases} \frac{1}{2}\left[\cos\!\left(\frac{\pi r_{ij}}{r_c}\right) + 1\right] & (r_{ij} \le r_c) \\ 0 & (r_{ij} > r_c) \end{cases}"
                />
              </div>

              <div className="card">
                <h3>1. なぜ「力（Force）」と「応力（Stress）」を同時学習するのか？</h3>
                <p>
                  1 つの <MathInline tex="N" /> 原子構造を DFT 計算すると、全エネルギー <MathInline tex="E^{\mathrm{DFT}}" /> は <strong>1 個のスカラー</strong>しか得られませんが、
                  Hellmann–Feynman 定理により追加コストほぼゼロで <strong><MathInline tex="3N" /> 個の力成分</strong>と <strong>6 個の独立な応力テンソル成分</strong>が得られます。
                  例えば 100 原子の系なら、1 回の DFT 計算から 307 個の教師信号が得られる計算になり、エネルギーのみで学習する場合と比べてデータ効率が 1〜2 桁向上します（Unke et al., 2021; Brunken et al., 2025）。
                </p>
                <MathBlock
                  label="エネルギー・力・応力の結合損失関数"
                  tex="\mathcal{L} = w_E \left( \frac{\hat{E} - E^{\mathrm{DFT}}}{N} \right)^2 + \frac{w_F}{3N}\sum_{i=1}^{N} \left\| \hat{\mathbf{F}}_i - \mathbf{F}_i^{\mathrm{DFT}} \right\|^2 + \frac{w_\sigma}{6} \left\| \hat{\boldsymbol{\sigma}} - \boldsymbol{\sigma}^{\mathrm{DFT}} \right\|_F^2"
                  legend={[
                    { symbol: 'w_E, w_F, w_\\sigma', meaning: '学習スケジューリングで調整する重み（初期は w_F ≫ w_E で勾配形状を学び、終盤に w_E を上げてエネルギー絶対値を詰める戦略が定番）' },
                  ]}
                />

                <div className="callout callout-amber" style={{ marginTop: 12 }}>
                  <strong>直接力予測（Direct Force）vs 保存力（Conservative Force）：</strong>
                  推論速度を上げるためにエネルギーを微分せずニューラルネットから直接ベクトル <MathInline tex="\hat{\mathbf{F}}_i" /> を出力するモデル（一部の大規模モデル等）も存在しますが、
                  <MathInline tex="\nabla \times \hat{\mathbf{F}} \neq \mathbf{0}" /> となり得るため、NVE アンサンブルでエネルギーが単調ドリフトしたり、構造最適化が収束しにくくなる問題が知られています。精密な熱力学・MD にはエネルギー自動微分による<strong>保存力</strong>が強く推奨されます。
                </div>
              </div>

              <div className="card">
                <h3>2. 絶対に破ってはならない 4 つの物理対称性（体験ラボ②で確認可能）</h3>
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
              </div>
            </>
          )}

          {level === 'advanced' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> 記述子理論（BP対称関数・SOAP・ACE）から E(3) 等変 GNN へ
                </h2>
                <p>
                  局所環境 <MathInline tex="\mathcal{G}_i" /> をいかに対称性を保ちながら情報欠落なく表現するかが、過去 15 年間の MLIP 理論発展の核心です。
                </p>

                <SectionConceptDiagram id="mlip-equivariance" />

                <h3>1. 手設計不変記述子：Behler-Parrinello 対称関数と SOAP</h3>
                <p>
                  第2世代の代表である <strong>Behler-Parrinello ニューラルネットワーク（HDNNP）</strong>は、2体動径対称関数 <MathInline tex="G_i^2" /> と3体角度対称関数 <MathInline tex="G_i^4" /> の組で局所環境を回転不変ベクトルへ写像します。
                </p>
                <MathBlock
                  label="Behler-Parrinello 動径・角度対称関数（2体・3体不変量）"
                  tex="G_i^2 = \sum_{j \neq i} e^{-\eta (r_{ij} - R_s)^2} f_c(r_{ij}), \qquad G_i^4 = 2^{1-\zeta} \sum_{j,k \neq i} (1 + \lambda \cos\theta_{ijk})^\zeta e^{-\eta(r_{ij}^2 + r_{ik}^2 + r_{jk}^2)} f_c(r_{ij}) f_c(r_{ik}) f_c(r_{jk})"
                />
                <p style={{ marginTop: 8 }}>
                  一方、ガウス近似ポテンシャル（<strong>GAP</strong>）の標準記述子である <strong>SOAP（Smooth Overlap of Atomic Positions）</strong>（Bartók et al., 2013）は、
                  原子 <MathInline tex="i" /> の近傍原子密度をガウス関数で平滑化し、動径基底 <MathInline tex="g_n(r)" /> と球面調和関数 <MathInline tex="Y_\ell^m(\hat{\mathbf{r}})" /> で展開した係数 <MathInline tex="c_{n\ell m}" /> から、回転不変な<strong>パワースペクトル</strong>を構成します。
                </p>
                <MathBlock
                  label="SOAP 局所原子密度展開と回転不変パワースペクトル"
                  tex="\rho_i(\mathbf{r}) = \sum_{j \in \mathcal{N}(i)} \exp\!\left(-\frac{\|\mathbf{r}-\mathbf{r}_{ij}\|^2}{2\sigma_{\mathrm{at}}^2}\right) = \sum_{n,\ell,m} c_{n\ell m} \, g_n(r) Y_\ell^m(\hat{\mathbf{r}}), \qquad p_{nn'\ell} = \pi \sqrt{\frac{8}{2\ell+1}} \sum_{m=-\ell}^{\ell} c_{n\ell m}^* c_{n'\ell m}"
                />
                <div className="callout callout-rose" style={{ marginTop: 10 }}>
                  <strong>3体不変量の限界（幾何学的縮退）：</strong>
                  2体距離や3体パワースペクトル（SOAP / <MathInline tex="G^4" />）だけでは、異なる 3 次元配置が同一の記述子値になってしまう「幾何学的縮退（degeneracy）」が存在することが数学的に示されています。
                  また、元素種数 <MathInline tex="S" /> が増えるとペア・トリプレットの組合せが <MathInline tex="O(S^2)" />〜<MathInline tex="O(S^3)" /> で爆発する「化学種スケーリング問題」も手設計記述子の大きな壁でした。
                </div>
              </div>

              <div className="card">
                <h3>2. E(3) 等変メッセージパッシング（NequIP）と高次多体展開（MACE / ACE）</h3>
                <p>
                  <strong>NequIP</strong>（Batzner et al., 2022）は、ノード特徴量を単なるスカラー（<MathInline tex="\ell=0" />）ではなく、
                  <MathInline tex="E(3)" /> 群の既約表現（irreps：スカラー <MathInline tex="\ell=0" />、ベクトル <MathInline tex="\ell=1" />、2階対称テンソル <MathInline tex="\ell=2" />…）として保持し、
                  エッジ方向の球面調和関数 <MathInline tex="Y_{\ell_2}^{m_2}(\hat{\mathbf{r}}_{ij})" /> と <strong>Clebsch-Gordan テンソル積</strong>で結合することで、層間メッセージ自体に方向情報を保ったまま伝播させます。
                </p>
                <MathBlock
                  label="E(3) 等変テンソル積（Clebsch-Gordan 結合）とメッセージパッシング"
                  tex="\left( \mathbf{h}_j^{(\ell_1)} \otimes_{\mathrm{CG}} Y^{(\ell_2)}(\hat{\mathbf{r}}_{ij}) \right)_{L M} = \sum_{m_1, m_2} C_{\ell_1 m_1,\, \ell_2 m_2}^{L M} \, R_{c,\ell_1\ell_2 L}(r_{ij}) \, h_{j,\ell_1 m_1} \, Y_{\ell_2}^{m_2}(\hat{\mathbf{r}}_{ij})"
                  legend={[
                    { symbol: 'C_{\\ell_1 m_1, \\ell_2 m_2}^{LM}', meaning: '角運動量合成の Clebsch-Gordan 係数（回転対称性を代数的に厳密保証）' },
                    { symbol: 'R_{c,\\ell_1\\ell_2 L}(r_{ij})', meaning: '距離 r_ij のみに依存する学習可能な動径多層パーセプトロン（Radial MLP）' },
                  ]}
                />

                <p style={{ marginTop: 10 }}>
                  さらに <strong>MACE</strong>（Batatia et al., 2022）は、Drautz の <strong>ACE（Atomic Cluster Expansion）</strong>における「密度トリック（Density Trick）」を等変メッセージパッシングに融合しました。
                  1 体の原子基底和 <MathInline tex="A_{i, k \ell m}" /> を先に計算してから <MathInline tex="\nu" /> 乗のテンソル積（相関次数 <MathInline tex="\nu = 3" /> なら 4 体相互作用）を 1 回のノード更新内で構築することで、
                  <strong>わずか 2 層のメッセージパッシング</strong>で高精度な高次多体相互作用を達成します。層数が少ないため有効受容野（<MathInline tex="2 r_c \approx 10\text{–}12\text{ Å}" />）が過剰に広がらず、大規模並列 MD（LAMMPS 等）でのドメイン分割効率に極めて優れます。
                </p>
                <MathBlock
                  label="MACE の多体相関基底（密度トリックによる O(N_neigh) 高次多体構築）"
                  tex="A_{i, k \ell_3 m_3}^{(t)} = \sum_{j \in \mathcal{N}(i)} \phi_{ij, k \ell_3 m_3}^{(t)}, \qquad B_{i, \eta_\nu k L M}^{(t)} = \sum_{\boldsymbol{\ell}\mathbf{m}} \mathcal{C}_{\eta_\nu, \boldsymbol{\ell}\mathbf{m}}^{L M} \prod_{\xi=1}^{\nu} A_{i, k \ell_\xi m_\xi}^{(t)}"
                />
              </div>

              <div className="card">
                <h3>3. カットオフの壁を越える長距離物理：第4世代 MLIP（4G-HDNNP / QEq）と補正項</h3>
                <p>
                  局所モデルでは、イオン結晶・電解液界面・極性分子・酸化還元反応における<strong>長距離静電相互作用（<MathInline tex="1/r" />）</strong>や、
                  離れた官能基からの<strong>非局所的な電荷移動</strong>が表現できません。
                  <strong>第4世代 HDNNP（4G-HDNNP）</strong>（Ko et al., 2021）は、ニューラルネットで各原子の局所環境依存の<strong>電気陰性度 <MathInline tex="\chi_i(\mathcal{G}_i)" /></strong> を予測し、
                  全系にわたる<strong>電荷平衡法（Charge Equilibration, QEq）</strong>の連立方程式を解くことで大域的な部分電荷 <MathInline tex="\{q_i\}" /> を決定します。
                </p>
                <MathBlock
                  label="4G-HDNNP の電荷平衡（QEq）変分原理と全エネルギー分解"
                  tex="E_{\mathrm{QEq}}(\mathbf{q}) = E_{\mathrm{elec}}(\mathbf{q}) + \sum_{i=1}^{N} \left( \chi_i(\mathcal{G}_i) \, q_i + \frac{1}{2} J_i \, q_i^2 \right), \qquad \text{s.t. } \sum_{i=1}^{N} q_i = Q_{\mathrm{tot}}"
                />
                <MathBlock
                  tex="E_{\mathrm{total}} = E_{\mathrm{short}}(\{\mathcal{G}_i, q_i\}) + E_{\mathrm{elec}}(\{q_i\}) + E_{\mathrm{disp}}^{\mathrm{D3/D4}} + E_{\mathrm{rep}}^{\mathrm{ZBL}}"
                  legend={[
                    { symbol: 'q_i', meaning: '大域的 QEq から求まる部分電荷。短距離 NN にも入力されるため酸化状態の変化を反映可能' },
                    { symbol: 'E_{\\mathrm{disp}}^{\\mathrm{D3/D4}}', meaning: 'PBE 等で不足する長距離ファンデルワールス分散力（Grimme DFT-D3/D4 等）の陽な加算' },
                    { symbol: 'E_{\\mathrm{rep}}^{\\mathrm{ZBL}}', meaning: '高エネルギー衝突時の原子核重なり崩壊を防ぐ Ziegler-Biersack-Littmark 短距離斥力事前項' },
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
            <h2>MLIP の 4 世代＋等変 GNN・汎用基盤モデル（uMLIP）の進化系統</h2>
            <p>
              機械学習ポテンシャルは、小分子の低次元曲面フィッティング（第1世代）から始まり、局所分解（第2世代）、長距離静電・非局所電荷移動（第3・第4世代）、
              そして幾何学的深層学習（<MathInline tex="E(3)" /> 等変 GNN）と元素横断の<strong>ユニバーサル基盤モデル（uMLIP）</strong>へと劇的に進化しました（Unke et al., 2021; Ko et al., 2021; Batatia et al., 2024）。
            </p>

            <div className="table-wrap" style={{ marginTop: 12 }}>
              <table>
                <thead>
                  <tr>
                    <th>世代 / 系譜</th>
                    <th>代表モデル</th>
                    <th>記述子・対称性</th>
                    <th>多体次数・受容野</th>
                    <th>長距離・電荷</th>
                    <th>特徴・適した用途</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>第1世代 (1G)</strong></td>
                    <td>初期 PES-NN (Blank 1995)</td>
                    <td>内部座標（距離・角度）</td>
                    <td>全原子結合</td>
                    <td>小分子内のみ</td>
                    <td>数原子の気相小分子反応に限定（スケーリング不可）</td>
                  </tr>
                  <tr>
                    <td><strong>第2世代 (2G)<br />局所不変モデル</strong></td>
                    <td>HDNNP (BPNN), GAP (SOAP), MTP, ACE, DeePMD</td>
                    <td>手設計不変量（<MathInline tex="G^2, G^4" />, SOAP, 多項式基底）</td>
                    <td>2〜4体（ACE/MTPは任意高次）、局所 <MathInline tex="r_c" /></td>
                    <td>局所のみ</td>
                    <td>高速・安定で大規模並列 MD（数百万原子）に強い。元素種が多いと設計が複雑化</td>
                  </tr>
                  <tr>
                    <td><strong>第3世代 (3G)<br />局所電荷静電</strong></td>
                    <td>3G-HDNNP, PhysNet, SpookyNet</td>
                    <td>不変特徴＋環境依存の部分電荷 <MathInline tex="q_i(\mathcal{G}_i)" /></td>
                    <td>局所＋Ewald <MathInline tex="1/r" /></td>
                    <td>長距離クーロン対応（局所電荷）</td>
                    <td>極性分子・イオン液体の長距離静電を改善。ただし <MathInline tex="r_c" /> 外からの電荷移動は不可</td>
                  </tr>
                  <tr>
                    <td><strong>第4世代 (4G)<br />非局所電荷移動</strong></td>
                    <td>4G-HDNNP (QEq), CENT</td>
                    <td>電気陰性度 <MathInline tex="\chi_i(\mathcal{G}_i)" /> ＋大域 QEq 方程式</td>
                    <td>局所＋大域結合</td>
                    <td>非局所電荷移動・総電荷変化に対応</td>
                    <td>酸化還元・電極界面・プロトン移動・異なる帯電状態の系に強力（Ko et al., 2021）</td>
                  </tr>
                  <tr>
                    <td><strong>等変 GNN 世代<br />(現代の主力)</strong></td>
                    <td>NequIP, MACE, Allegro, PaiNN, SevenNet</td>
                    <td><MathInline tex="E(3)" /> 等変球面調和テンソル（学習型記述子）</td>
                    <td>多層 MP または MACE 2層高次多体</td>
                    <td>拡張受容野（＋外部 D3/静電併用）</td>
                    <td>極めて高いデータ効率・精度。元素種が増えてもパラメータ爆発しにくい（Batzner 2022; Batatia 2022）</td>
                  </tr>
                  <tr>
                    <td><strong>汎用基盤モデル<br />(uMLIP)</strong></td>
                    <td>MACE-MP-0, CHGNet, SevenNet-0, MatterSim, Orb, PFP</td>
                    <td>周期表全体（〜89元素）を事前学習した等変/グラフモデル</td>
                    <td>結晶・分子・界面を横断</td>
                    <td>磁気モーメント学習（CHGNet等）＋D3補正併用</td>
                    <td>ゼロショット構造緩和・予備 MD が即座に実行可能。少量 DFT で微調整（Fine-tuning）する現代の標準戦略</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3>カーネル法（GAP / sGDML）vs ニューラルネットワーク（MACE / DeePMD / NequIP）の使い分け</h3>
            <div className="grid-2">
              <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                <strong style={{ color: 'var(--accent)' }}>カーネル法（GAP-SOAP, sGDML, FLARE）</strong>
                <ul style={{ fontSize: '0.84rem', margin: '8px 0 0', paddingLeft: 18 }}>
                  <li><strong>強み：</strong> 学習データが数百点と極めて少ない領域で過学習しにくく、ガウス過程の<strong>解析的な予測不確実性（分散 <MathInline tex="\sigma^2" />）</strong>がそのまま手に入る（FLARE 等のオンザフライ学習に最適）。</li>
                  <li><strong>弱み：</strong> 訓練点数 <MathInline tex="N_{\mathrm{train}}" /> が数万点を超えるとカーネル行列サイズと推論コストが増大（スパース誘導点近似が必要）。</li>
                </ul>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 14 }}>
                <strong style={{ color: 'var(--violet)' }}>ニューラルネット型（MACE, NequIP, DeePMD, Allegro）</strong>
                <ul style={{ fontSize: '0.84rem', margin: '8px 0 0', paddingLeft: 18 }}>
                  <li><strong>強み：</strong> データ量が数万〜数百万構造に増えても推論速度が一定で、GPU 並列化との相性が抜群。周期表横断の基盤モデル化が可能。</li>
                  <li><strong>弱み：</strong> 単体では不確実性が出ないため、アンサンブル（Query-by-Committee）や最終層特徴距離などで外挿を検知する必要がある。</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>ユニバーサル基盤モデル（uMLIP）の賢い使い方：ゼロショット・ファインチューニング・Δ-学習</h3>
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
          </div>
        </div>
      )}

      {/* ======================== PRACTICE, VALIDATION & FAILURE MODES TAB ======================== */}
      {tab === 'practice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>失敗しない MLIP 構築・アクティブラーニング標準ワークフロー</h2>
            <p>
              Unke et al. (2021) および Brunken et al. (2025) に基づく、実務で再現性の高い 5 ステップの MLIP 開発手順です。
            </p>
            <ol style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li>
                <strong>Step 1：初期データセットの多様性確保（平衡点だけでは絶対にダメ！）</strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  室温平衡 MD のスナップショットだけ集めても配置が似通っており、少し高温や歪みが加わると即座に外挿破綻します。
                  高温 AIMD、体積伸縮（圧縮・膨張）、ランダム微小変位（rattling）、NEB 等の中間反応構造を意図的に混ぜて空間を広くカバーします。
                </div>
              </li>
              <li>
                <strong>Step 2：DFT ラベル計算の厳密な一貫性と収束管理</strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  すべての構造で<strong>同一の汎関数・擬ポテンシャル・カットオフエネルギー・同等の k 点密度</strong>を厳守します。
                  力のノイズが 10 meV/Å を超えると MLIP の精度上限がそこで頭打ちになるため、SCF 収束閾値を通常より厳しめ（例：<MathInline tex="10^{-7}\text{–}10^{-8}\text{ eV}" />）に設定します。
                </div>
              </li>
              <li>
                <strong>Step 3：リークのないデータ分割（ランダムフレーム分割の罠を避ける）</strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  連続した AIMD 軌道からランダムにフレームを Train / Test に分けると、1 fs 隣のほぼ同一構造が Test に入り見かけの RMSE が不当に小さくなります。
                  必ず<strong>時間ブロック単位または独立した軌道・温度条件単位</strong>で分割して真の汎化性能を測ります。
                </div>
              </li>
              <li>
                <strong>Step 4：アクティブラーニング（Query-by-Committee）反復</strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  初期重みやデータ分割が異なる <MathInline tex="M" /> 個（通常 3〜5 個）のモデルを訓練し、MLIP-MD を走らせながら各原子の力の予測標準偏差（アンサンブル不一致度）を常時監視します。
                </div>
                <MathBlock
                  label="Query-by-Committee（アンサンブル力不確実性指標）"
                  tex="\sigma_{F,i} = \sqrt{\frac{1}{M}\sum_{m=1}^{M} \left\| \mathbf{F}_i^{(m)} - \bar{\mathbf{F}}_i \right\|^2}, \qquad \sigma_{\mathrm{low}} < \max_i \sigma_{F,i} < \sigma_{\mathrm{high}}"
                />
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                  ※ <MathInline tex="\sigma_{\mathrm{low}}" /> を超えた「ほどよく未知な構造」だけを自動抽出して DFT 計算し再学習します（すでに完全に崩壊した <MathInline tex="\sigma > \sigma_{\mathrm{high}}" /> の非物理構造は除外するのがコツ）。
                </div>
              </li>
              <li>
                <strong>Step 5：動的 MD 検証（静的 RMSE ではなく物理観測量で合否判定）</strong>
                <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                  最終的な採用判定は、目的温度・圧力での長時間 MD におけるエネルギー保存・構造安定性・動的物性で行います。
                </div>
              </li>
            </ol>
          </div>

          <div className="card">
            <h2>
              <span className="badge badge-rose">最重要教訓</span> 「Forces are not Enough」— 静的 RMSE が低くても MD が崩壊する理由
            </h2>
            <p>
              Fu ら（2023, <em>Forces are not Enough</em>, arXiv:2210.07237）は、テストセット上の力 MAE/RMSE が極めて優秀な MLIP であっても、
              実際に長時間 MD を実行すると<strong>構造崩壊・結合の異常断裂・エネルギー爆発</strong>を起こし得ることを大規模ベンチマークで実証しました。
            </p>
            <div className="callout callout-amber">
              <strong>なぜ起きるのか？</strong>
              MLIP-MD は 10 万〜1000 万ステップにわたり予測誤差を自己回帰的に蓄積します。
              高次元ポテンシャル曲面のどこか 1 箇所に未学習の<strong>「偽のエネルギーの谷（ポテンシャルの穴：Hole）」</strong>があると、熱揺らぎで偶然そこへ近づいた瞬間に粒子が穴へ吸い込まれ、二度と戻れずシミュレーションが崩壊します（体験ラボ①の 1D MLIP-MD テストで再現できます！）。
            </div>

            <h3 style={{ marginTop: 14 }}>静的 RMSE に加えて必ず確認すべき 5 つの動的検証指標</h3>
            <div className="grid-2">
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>1. NVE エネルギー保存テスト</strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  熱浴を切った NVE-MD で全エネルギーが漂流（ドリフト）しないか確認。力の保存性・カットオフの滑らかさ・Δt 妥当性を一発で検査できます。
                </div>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>2. 動径分布関数 <MathInline tex="g(r)" /> と配位数</strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  短距離ピーク位置・幅・最小値が短時間 AIMD や実験 X 線/中性子回折と一致するか（非物理的な原子接近がないか）を検証。
                </div>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>3. 自己拡散係数 <MathInline tex="D" /> と粘度</strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  ポテンシャル障壁のわずかな系統誤差（数 meV）が指数関数的に効くため、静的 RMSE よりも遥かに鋭敏なテストになります。
                </div>
              </div>
              <div className="metric-box" style={{ textAlign: 'left', padding: 12 }}>
                <strong>4. 振動状態密度（VDOS）・フォノン分散</strong>
                <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  ポテンシャルの 2 次微分（曲率 / Hessian）が正しいかを検証。虚数振動数（不安定モード）の有無をチェックします。
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>現場で頻発する 6 つの失敗パターンと処方箋</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>失敗パターン</th>
                    <th>典型的な症状</th>
                    <th>原因と実践的な対策</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>① 原子重なり・高エネ衝突崩壊</strong></td>
                    <td>高温 MD やイオン照射で 2 原子が 0.5 Å 以下にめり込み NaN 爆発</td>
                    <td>学習データに近距離斥力領域が無い。<strong>対策：</strong> ZBL 斥力事前項を解析的に加算するか、圧縮構造を学習データに追加。</td>
                  </tr>
                  <tr>
                    <td><strong>② DFT 収束ノイズ汚染</strong></td>
                    <td>モデルを大きくしても Force RMSE が下がらない・MD がガタつく</td>
                    <td>DFT の実空間グリッド（egg-box 効果）や SCF 未収束が偽の力を混入。<strong>対策：</strong> SCF 閾値を厳格化し、未収束フレームを自動除外。</td>
                  </tr>
                  <tr>
                    <td><strong>③ 分散力（vdW）欠落による密度ズレ</strong></td>
                    <td>液体や層状結晶の NPT-MD で体積が膨張・気化してしまう</td>
                    <td>学習元の PBE 汎関数が分散力を欠いている（MLIP のせいではない！）。<strong>対策：</strong> 学習データ自体に DFT-D3/D4 を含めるか、推論時に解析的 D3 補正を加算。</td>
                  </tr>
                  <tr>
                    <td><strong>④ 孤立原子エネルギーの未減算</strong></td>
                    <td>組成の異なる構造を混ぜるとエネルギー誤差が極端に悪化</td>
                    <td>全エネルギーの 99% 以上を占める内殻・孤立原子エネルギーをそのまま学習している。<strong>対策：</strong> 元素ごとの孤立原子基準エネルギー <MathInline tex="E_0(Z_i)" /> を差し引いた形成・凝集エネルギーを学習。</td>
                  </tr>
                  <tr>
                    <td><strong>⑤ 磁気・スピン状態・電荷状態の混在</strong></td>
                    <td>遷移金属酸化物や錯体で同じ座標なのにエネルギーが一致しない</td>
                    <td>高スピン／低スピンや酸化数が異なる DFT 解が混在すると多価関数になり学習不能。<strong>対策：</strong> スピン状態を統一するか、磁気モーメント／電荷を明示入力するモデル（CHGNet, 4G-HDNNP 等）を使用。</td>
                  </tr>
                  <tr>
                    <td><strong>⑥ 温度・相空間のカバー不足</strong></td>
                    <td>300 K では動くが 600 K や相転移点で崩壊</td>
                    <td>目標温度より 1.3〜1.5 倍高い温度での探索やメタダイナミクス＋アクティブラーニングで遷移状態・高エネルギー領域を事前補完。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection title="機械学習ポテンシャル（MLIP）理解度クイズ" questions={mlipQuizzes} />}

      <MultiscaleBridgeNav current="mlip" />

      <ReferenceList topic="mlip" />
    </GlossaryScope>
  );
};
