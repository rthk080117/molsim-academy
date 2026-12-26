import React, { useState } from 'react';
import { Activity, BookOpen, FlaskConical, Wrench, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { MDSimulator } from '../components/MDSimulator';
import { MDPotentialLab } from '../components/MDPotentialLab';
import { ImplementationWorkflowLab } from '../components/ImplementationWorkflowLab';
import { QuizSection } from '../components/QuizSection';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { ReferenceList } from '../components/ReferenceList';
import { MultiscaleBridgeNav } from '../components/MultiscaleBridgeNav';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { TopicConceptDiagram } from '../components/TopicConceptDiagram';
import { SectionConceptDiagram } from '../components/SectionConceptDiagram';
import { DeepTheorySection } from '../components/DeepTheorySection';
import { MD_DEEP_THEORY } from '../data/deepTheory/mdTheory';

interface MDPageProps {
  level: DifficultyLevel;
}

type MDTab = 'sim' | 'potentials' | 'workflow' | 'theory' | 'forcefield' | 'quiz';

export const MDPage: React.FC<MDPageProps> = ({ level }) => {
  const [tab, setTab] = useState<MDTab>('sim');
  const mdQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'md');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Activity size={14} /> Molecular Dynamics & Classical Force Fields
        </div>
        <h1>MDシミュレーション（分子動力学法）と古典力場</h1>
        <p>
          原子ひとつひとつに働く力を計算し、ニュートンの運動方程式をわずかな時間刻み（フェムト秒）で繰り返し解くことで、
          分子が動く「仮想の顕微鏡ムービー」を作り出す手法です。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button
          className={`sub-tab ${tab === 'sim' ? 'active' : ''}`}
          onClick={() => setTab('sim')}
        >
          <FlaskConical size={16} /> 2D 模擬体験ラボ (LJ)
        </button>
        <button
          className={`sub-tab ${tab === 'potentials' ? 'active' : ''}`}
          onClick={() => setTab('potentials')}
        >
          <Activity size={16} /> ポテンシャル比較ラボ（LJ 以外）
        </button>
        <button
          className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`}
          onClick={() => setTab('workflow')}
        >
          <ListChecks size={16} /> 実装体験（構築→EM→平衡化→解析）
        </button>
        <button
          className={`sub-tab ${tab === 'theory' ? 'active' : ''}`}
          onClick={() => setTab('theory')}
        >
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button
          className={`sub-tab ${tab === 'forcefield' ? 'active' : ''}`}
          onClick={() => setTab('forcefield')}
        >
          <Wrench size={16} /> 古典力場（AMBER / CHARMM）
        </button>
        <button
          className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`}
          onClick={() => setTab('quiz')}
        >
          <HelpCircle size={16} /> 理解度クイズ
        </button>
      </div>

      {tab === 'sim' && <MDSimulator level={level} />}

      {tab === 'potentials' && <MDPotentialLab level={level} />}

      {tab === 'workflow' && <ImplementationWorkflowLab topic="md" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="md" />
          {/* Beginner */}
          {level === 'beginner' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-beginner">入門レベル</span> MDシミュレーションを一言でいうと？
                </h2>
                <p>
                  MD（Molecular Dynamics：分子動力学）は、<strong>「原子のコマ送りアニメを物理法則から自動生成する計算」</strong>です。
                  コンピュータの中にたくさんの原子（小さな球）を置き、次の3ステップを何百万回も繰り返します。
                </p>
                <div className="grid-3" style={{ marginTop: 14 }}>
                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>Step 1：力を測る</strong>
                    <br />
                    近い原子同士は「近づきすぎたら強く反発、ちょうどよい距離なら少し引き合う」力を計算します。
                  </div>
                  <div className="callout" style={{ margin: 0 }}>
                    <strong>Step 2：少しだけ動かす</strong>
                    <br />
                    その力に従って、ほんの一瞬（1フェムト秒 = 10⁻¹⁵秒）だけ原子の位置と速度を更新します。
                  </div>
                  <div className="callout callout-amber" style={{ margin: 0 }}>
                    <strong>Step 3：繰り返して観察</strong>
                    <br />
                    何十万回も繰り返すと、溶けたり凍ったり拡散したりする「分子の世界の現象」が見えてきます。
                  </div>
                </div>
              </div>

              <div className="card">
                <h2>なぜ「壁のない箱（周期境界条件）」を使うの？</h2>
                <p>
                  現実のコップ1杯の水には <MathInline tex="10^{24}" /> 個もの分子がありますが、コンピュータで扱えるのは数千〜数百万個です。
                  そのまま箱に入れると、ほとんどの分子が「箱の壁」に当たってしまい、本物の液体の中心部（バルク）とは違う振る舞いになってしまいます。
                </p>
                <p>
                  そこで、<strong>「右端から飛び出したら左端から同じ速度で出てくる」</strong>（パックマンやRPGの世界地図のような）仕組みを使います。
                  これが<strong>周期境界条件（PBC）</strong>です。体験ラボの2Dボックスもこのルールで動いています。
                </p>
              </div>
            </>
          )}

          {/* Intermediate */}
          {level === 'intermediate' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">基礎レベル</span> 支配方程式と Lennard-Jones ポテンシャル
                </h2>
                <p>
                  質量 <MathInline tex="m_i" />、位置 <MathInline tex="\mathbf{r}_i" /> を持つ各原子は、
                  全ポテンシャルエネルギー <MathInline tex="U(\mathbf{r}_1, \dots, \mathbf{r}_N)" /> の勾配から決まる力を受けて運動します。
                </p>
                <MathBlock
                  label="ニュートンの運動方程式"
                  tex="m_i \frac{d^2 \mathbf{r}_i}{dt^2} = \mathbf{F}_i = -\nabla_i U(\mathbf{r}_1, \dots, \mathbf{r}_N)"
                  legend={[
                    { symbol: 'm_i', meaning: '原子 i の質量' },
                    { symbol: '\\mathbf{F}_i', meaning: '原子 i に働く合力' },
                    { symbol: 'U', meaning: '系のポテンシャルエネルギー関数（力場）' },
                  ]}
                />
                <p>
                  非結合相互作用（ファンデルワールス力とパウリ排他律による近距離斥力）の最も代表的なモデルが
                  <strong>Lennard-Jones（12-6）ポテンシャル</strong>です。
                </p>
                <SectionConceptDiagram id="md-lj-potential" />
                <MathBlock
                  label="Lennard-Jones (12-6) ポテンシャル"
                  tex="V_{\mathrm{LJ}}(r) = 4\varepsilon \left[ \left(\frac{\sigma}{r}\right)^{12} - \left(\frac{\sigma}{r}\right)^{6} \right]"
                  legend={[
                    { symbol: '\\varepsilon', meaning: 'ポテンシャル井戸の深さ（引力の強さ）' },
                    { symbol: '\\sigma', meaning: 'ポテンシャルが 0 になる距離（粒子の有効直径）' },
                    { symbol: 'r^{-12}', meaning: '電子雲の重なりによる急激な近距離斥力' },
                    { symbol: 'r^{-6}', meaning: 'London 分散力（誘起双極子間引力）' },
                  ]}
                />
                <div className="callout">
                  <strong>平衡距離の豆知識：</strong> <MathInline tex="dV_{\mathrm{LJ}}/dr = 0" /> を解くと、エネルギー最小距離は{' '}
                  <MathInline tex="r_{\min} = 2^{1/6}\sigma \approx 1.122\sigma" /> になります。
                  体験ラボの動径分布関数 <MathInline tex="g(r)" /> の第1ピークがまさに <MathInline tex="1.12\sigma" /> 付近に出るのを確かめてみてください！
                </div>
              </div>

              <div className="card">
                <h2>Velocity Verlet 時間積分アルゴリズム</h2>
                <p>
                  単純なオイラー法ではエネルギーが時間とともにどんどん増加して破綻します。MDでは精度と長期エネルギー保存性に優れた
                  <strong>Velocity Verlet 法</strong>が広く使われます。
                </p>
                <MathBlock
                  label="Velocity Verlet の1ステップ更新"
                  tex="\mathbf{r}(t+\Delta t) = \mathbf{r}(t) + \mathbf{v}(t)\Delta t + \frac{1}{2}\mathbf{a}(t)\Delta t^2"
                />
                <MathBlock
                  tex="\mathbf{v}(t+\Delta t) = \mathbf{v}(t) + \frac{\mathbf{a}(t) + \mathbf{a}(t+\Delta t)}{2}\Delta t"
                  legend={[
                    { symbol: '\\Delta t', meaning: '時間刻み（通常 1–2 fs、最速の原子振動周期の約1/10以下）' },
                    { symbol: '\\mathbf{a}(t)', meaning: '時刻 t の加速度 F(t)/m' },
                  ]}
                />
                <h3>輸送物性の計算：平均二乗変位（MSD）と自己拡散係数</h3>
                <p className="text-secondary">
                  MD の最大の強みは、時間相関から拡散係数 <MathInline tex="D" /> や粘度 <MathInline tex="\eta" /> などの<strong>動的輸送物性</strong>を直接計算できる点です。
                  体験ラボの MSD グラフは次の <strong>Einstein 関係式</strong>を用いて自己拡散係数 <MathInline tex="D" /> をリアルタイム推定しています。
                </p>
                <MathBlock
                  label="Einstein 関係式（d 次元：2D では 4Dt、3D では 6Dt）"
                  tex="\mathrm{MSD}(t) = \left\langle \left|\mathbf{r}_i(t) - \mathbf{r}_i(0)\right|^2 \right\rangle \xrightarrow{t \to \infty} 2d D t"
                />
              </div>
            </>
          )}

          {/* Advanced */}
          {level === 'advanced' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> シンプレクティック積分と保存量
                </h2>
                <p>
                  ハミルトン系 <MathInline tex="\mathcal{H}(\mathbf{q}, \mathbf{p}) = K(\mathbf{p}) + U(\mathbf{q})" /> の時間発展はリウヴィル演算子{' '}
                  <MathInline tex="i\mathcal{L} = i\mathcal{L}_p + i\mathcal{L}_q" /> によって記述されます。
                  Velocity Verlet 法はトロッター分解（Trotter factorization）に対応します。
                </p>
                <SectionConceptDiagram id="md-symplectic" />
                <MathBlock
                  label="Liouville 演算子の対称トロッター分解"
                  tex="e^{i\mathcal{L}\Delta t} \approx e^{i\mathcal{L}_p \frac{\Delta t}{2}} \, e^{i\mathcal{L}_q \Delta t} \, e^{i\mathcal{L}_p \frac{\Delta t}{2}} + \mathcal{O}(\Delta t^3)"
                />
                <ul>
                  <li>
                    <strong>シンプレクティック性（相空間体積保存）</strong>：各部分プロパゲータが正準変換であるため、
                    厳密なハミルトニアン <MathInline tex="\mathcal{H}" /> に近い「シャドウハミルトニアン <MathInline tex="\tilde{\mathcal{H}}" />」が保存され、
                    ルンゲ＝クッタ法のような単調なエネルギー漂流（ドリフト）が起きません。
                  </li>
                  <li>
                    <strong>カットオフと長距離補正</strong>：LJ ポテンシャルの打ち切りはエネルギー・圧力の不連続性を生むため、
                    力シフト（Force-switch）やテール補正（Tail correction）を行います。クーロン相互作用（<MathInline tex="r^{-1}" />）は条件収束するため、
                    実空間と逆格子空間に分割する <strong>Ewald 和 / PME（Particle Mesh Ewald）</strong> が必須です。
                  </li>
                </ul>
              </div>

              <div className="card">
                <h2>熱統計アンサンブルと Nosé-Hoover 熱浴</h2>
                <p>
                  単純な速度リスケーリングや Berendsen 熱浴は、平均温度は合わせられても運動エネルギーの揺らぎが厳密なカノニカル分布（NVT）と一致しません。
                  厳密なカノニカル集団を得るには、<strong>Nosé-Hoover 熱浴</strong>（決定論的拡張ハミルトニアン）や{' '}
                  <strong>Langevin / Bussi（CSVR）熱浴</strong>（確率的熱浴）を用います。
                </p>
                <MathBlock
                  label="Nosé-Hoover の運動方程式（摩擦係数 ζ を導入）"
                  tex="\dot{\mathbf{p}}_i = \mathbf{F}_i - \zeta \mathbf{p}_i, \qquad \dot{\zeta} = \frac{1}{Q}\left( \sum_{i=1}^N \frac{\mathbf{p}_i^2}{m_i} - g k_B T \right)"
                  legend={[
                    { symbol: '\\zeta', meaning: '熱浴とのエネルギー授受を司る動的摩擦変数' },
                    { symbol: 'Q', meaning: '熱浴の仮想質量（結合緩和時間を決定）' },
                    { symbol: 'g', meaning: '系の自由度数' },
                  ]}
                />
                <div className="callout callout-violet">
                  <strong>エルゴード仮説と拡張サンプリング（Enhanced Sampling）：</strong> MDで計算する物理量 <MathInline tex="\langle A \rangle_t" /> が統計力学のアンサンブル平均{' '}
                  <MathInline tex="\langle A \rangle_{\text{ens}}" /> と一致するには系がエルゴード的である必要があります。
                  高エネルギー障壁を持つタンパク質折り畳みや結晶核生成では準エルゴード性が破れるため、
                  複数温度を並列交換する <strong>レプリカ交換法（REMD）</strong>、履歴依存バイアスを加える <strong>メタダイナミクス（Metadynamics）</strong>、反応座標を拘束する <strong>アンブレラサンプリング（WHAM）</strong>が併用されます。
                </div>
                <h3>Green-Kubo 関係式（粘度・熱伝導率）と結合拘束（SHAKE / LINCS）</h3>
                <MathBlock
                  label="Green-Kubo 関係式によるせん断粘度 η（CFD へ渡す重要物性）"
                  tex="\eta = \frac{V}{k_B T} \int_0^\infty \left\langle P_{\alpha\beta}(0)\, P_{\alpha\beta}(t) \right\rangle dt"
                  legend={[
                    { symbol: 'P_{\\alpha\\beta}(t)', meaning: '時刻 t における応力テンソルの非対角成分' },
                  ]}
                />
                <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                  実務 MD では最速振動である X–H 結合伸縮（周期 ~10 fs）を <strong>SHAKE / LINCS</strong> アルゴリズムで拘束することで時間刻みを 1 fs → 2 fs へ倍増します。また水溶液系では剛体3点水モデル（TIP3P / SPC/E）や4点モデル（TIP4P/2005, OPC）の選択が拡散・誘電率精度を大きく左右します。
                </p>
              </div>
            </>
          )}

          <DeepTheorySection level={level} chapters={MD_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'forcefield' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2>
              <span
                className={`badge ${
                  level === 'beginner'
                    ? 'badge-beginner'
                    : level === 'intermediate'
                    ? 'badge-intermediate'
                    : 'badge-advanced'
                }`}
                style={{ marginRight: 8 }}
              >
                {level === 'beginner' ? '入門レベル' : level === 'intermediate' ? '基礎レベル' : '発展レベル'}
              </span>
              古典力場（AMBER / CHARMM / OPLS / GROMOS / COMPASS / 水モデル）の徹底解説
            </h2>
            <p className="text-secondary">
              実際の有機分子・高分子・タンパク質・イオン液体では、単純な球（Lennard-Jones）だけでは化学結合の方向性や柔軟なねじれを表現できません。
              そこで分子内の共有結合を「伸縮バネ・変角バネ・二面角ねじれ・面外不適正二面角」で表し、分子間を「vdW＋静電クーロン」で表したパラメータ体系を<strong>古典力場（Classical Force Field）</strong>と呼びます（Braun et al., 2019; Vanommeslaeghe et al., 2012）。
            </p>

          <MathBlock
            label="代表的な古典力場の全ポテンシャルエネルギー"
            tex="U_{\text{total}} = \underbrace{\sum_{\text{bonds}} k_b (r - r_0)^2}_{\text{結合伸縮}} + \underbrace{\sum_{\text{angles}} k_\theta (\theta - \theta_0)^2}_{\text{結合角変角}} + \underbrace{\sum_{\text{dihedrals}} \frac{V_n}{2}[1 + \cos(n\phi - \gamma)]}_{\text{二面角（ねじれ）}} + \underbrace{\sum_{i<j}\left\{ 4\varepsilon_{ij}\left[\left(\frac{\sigma_{ij}}{r_{ij}}\right)^{12} - \left(\frac{\sigma_{ij}}{r_{ij}}\right)^6\right] + \frac{q_i q_j}{4\pi\varepsilon_0 r_{ij}} \right\}}_{\text{非結合相互作用（vdW + クーロン）}}"
          />

          <div className="callout" style={{ marginTop: 10, marginBottom: 0, fontSize: '0.84rem' }}>
            <strong>4 大結合項＋非結合項の物理的意味：</strong>
            <ul style={{ marginTop: 6, marginBottom: 0 }}>
              <li><strong>結合伸縮・結合角変角（<MathInline tex="k_b, k_\theta" />）</strong>：IR / Raman 振動分光や量子化学 Hessian に合わせて最適化された調和バネ項。</li>
              <li><strong>二面角ねじれ（<MathInline tex="V_n" />）</strong>：単結合まわりの回転障壁。高分子鎖の柔軟性やタンパク質主鎖 φ/ψ 配座を支配する最重要項。</li>
              <li><strong>不適正二面角（Improper）</strong>：ベンゼン環・アミド結合・sp² 炭素の平面性保持およびキラル中心の立体反転防止。</li>
              <li><strong>非結合（LJ + クーロン）</strong>：1-2・1-3 隣接ペアは除外し、1-4 ペアには力場固有の縮小係数を適用。</li>
            </ul>
          </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>主要古典力場ファミリーの詳細比較（設計思想・1-4 縮尺・電荷法・得意分野）</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>力場ファミリー</th>
                    <th>標準電荷法</th>
                    <th>1-4 縮尺 (vdW / Elec)</th>
                    <th>混合則 (σ_ij)</th>
                    <th>得意分野・設計哲学</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>AMBER / GAFF / GAFF2</strong></td>
                    <td>RESP (HF/6-31G*) / AM1-BCC</td>
                    <td className="mono">1/2.0 / 1/1.2</td>
                    <td>Lorentz–Berthelot（算術平均）</td>
                    <td>核酸・タンパク質・低分子薬剤リガンド（GAFF2）の標準。TIP3P/OPC 水と整合。</td>
                  </tr>
                  <tr>
                    <td><strong>CHARMM36m / CGenFF</strong></td>
                    <td>水分子との量子相互作用整合</td>
                    <td className="mono">1.0 / 1.0（専用 LJ14）</td>
                    <td>Lorentz–Berthelot（算術平均）</td>
                    <td>脂質二重膜・膜タンパク質・糖鎖に抜群の精度。Urey–Bradley 項・主鎖 CMAP 補正を搭載。</td>
                  </tr>
                  <tr>
                    <td><strong>OPLS-AA / OPLS4</strong></td>
                    <td>CM1A / 1.14*CM1A-LBCC</td>
                    <td className="mono">0.5 / 0.5</td>
                    <td>幾何平均 √(σ_i σ_j)</td>
                    <td>有機液体・溶媒の密度・蒸発熱 ΔH_vap・水和自由エネルギーを実験値に精密フィッティング。</td>
                  </tr>
                  <tr>
                    <td><strong>GROMOS（統合原子 UA）</strong></td>
                    <td>液相自由エネルギー整合</td>
                    <td className="mono">専用 C6/C12 ペア</td>
                    <td>幾何平均（C6/C12）</td>
                    <td>CH₂/CH₃ の無極性水素を炭素に統合（United-Atom）して自由度を削減・高速化。</td>
                  </tr>
                  <tr>
                    <td><strong>COMPASS / PCFF（Class II）</strong></td>
                    <td>結合増分電荷</td>
                    <td className="mono">1.0 / 1.0</td>
                    <td>6 乗平均 (LJ 9-6)</td>
                    <td>結合伸縮の 3/4 次非調和項・伸縮×変角クロスタームを含み、高分子・無機結晶の弾性率に強い。</td>
                  </tr>
                  <tr>
                    <td><strong>AMOEBA / Drude / ReaxFF</strong></td>
                    <td>誘起双極子 / 動的 QEq</td>
                    <td>極性応答 / 結合次数依存</td>
                    <td>Buffered 14-7 等</td>
                    <td>固定電荷を超えた電子分極（AMOEBA/Drude）や結合開裂・燃焼反応（ReaxFF）を扱う次世代力場。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {level !== 'beginner' && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>水溶液 MD の精度を決める「水モデル（3 点・4 点・分極型）」比較</h3>
              <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                生体分子・化学プロセス MD では計算コストの大半が水分子であり、<strong>水モデルの選び方だけで拡散係数・粘度・融点・誘電率が 2 倍以上変わる</strong>ことがあります。力場は特定の水モデルとセットでパラメータ化されているため、原則として互換性のあるペアを使います。
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>水モデル</th>
                      <th>サイト数</th>
                      <th>拡散係数 D (298 K)</th>
                      <th>融点 T_m</th>
                      <th>静的誘電率 ε_r</th>
                      <th>実務での位置づけ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>実験値（純水）</strong></td>
                      <td>—</td>
                      <td className="mono">2.30 ×10⁻⁹ m²/s</td>
                      <td className="mono">273 K</td>
                      <td className="mono">78.4</td>
                      <td>参照基準（密度最大 277 K）</td>
                    </tr>
                    <tr>
                      <td><strong>TIP3P</strong></td>
                      <td>3 点 (O, H, H)</td>
                      <td className="mono">~5.2（約 2.3 倍速すぎ）</td>
                      <td className="mono">~146 K</td>
                      <td className="mono">~94</td>
                      <td>超高速・旧 AMBER/CHARMM 標準だが動的物性（粘度・拡散）は過大/過小評価。</td>
                    </tr>
                    <tr>
                      <td><strong>SPC/E</strong></td>
                      <td>3 点（自己分極補正）</td>
                      <td className="mono">~2.5（良好）</td>
                      <td className="mono">~215 K</td>
                      <td className="mono">~71</td>
                      <td>3 点最良クラスの拡散・粘度・誘電率バランス。電解質・界面 MD の定番。</td>
                    </tr>
                    <tr>
                      <td><strong>TIP4P/2005</strong></td>
                      <td>4 点（負電荷 M サイト）</td>
                      <td className="mono">~2.1（極めて高精度）</td>
                      <td className="mono">~252 K</td>
                      <td className="mono">~58</td>
                      <td>相図・密度異常・表面張力・粘度を広温度域で最高精度に再現する剛体水モデルの金字塔。</td>
                    </tr>
                    <tr>
                      <td><strong>OPC (4 点最適)</strong></td>
                      <td>4 点（四重極最適化）</td>
                      <td className="mono">~2.3（極めて高精度）</td>
                      <td className="mono">~248 K</td>
                      <td className="mono">~78.4</td>
                      <td>実験誘電率・拡散・天然変性タンパク質（IDP）の構造再現に優れた現代 AMBER 推奨モデル。</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {level === 'advanced' && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>発展：Class II クロスターム・電子分極（ECC / Drude / AMOEBA）・力場混在の絶対禁忌</h3>
              <MathBlock
                label="Class II 非調和・クロスターム（COMPASS）と Drude 振動子分極モデル"
                tex="U_{\text{Class II}} = \sum \left[ k_2(r-r_0)^2 + k_3(r-r_0)^3 + k_4(r-r_0)^4 \right] + \sum k_{b\theta}(r-r_0)(\theta-\theta_0), \qquad U_{\text{Drude}} = \frac{1}{2} k_D |\mathbf{d}_i|^2 \; \left(\alpha_i = \frac{q_D^2}{k_D}\right)"
                legend={[
                  { symbol: 'k_{b\\theta}', meaning: '結合伸縮と結合角変角の連成項（分子振動スペクトルや結晶弾性テンソルの高精度再現に有効）' },
                  { symbol: '\\mathbf{d}_i, \\alpha_i', meaning: 'Drude 粒子（荷電 q_D の仮想質量）の原子核からの変位と原子分極率 α_i（液体の高周波誘電応答を陽に再現）' },
                ]}
              />
              <div className="callout callout-rose" style={{ marginBottom: 0 }}>
                <strong>実務で絶対に守るべき古典力場の 3 大鉄則（Braun et al., 2019）：</strong>
                <ul style={{ marginTop: 6, marginBottom: 0 }}>
                  <li><strong>異種力場の無断混在禁止</strong>：AMBER（1-4 縮尺 1/2・1/1.2、算術混合）と OPLS-AA（1-4 縮尺 0.5・0.5、幾何混合）は非結合と二面角が相互補償して最適化されているため、混ぜると配座・溶解エネルギーが破綻します。</li>
                  <li><strong>高濃度イオン溶液の過分極と ECC（電子連続体補正）</strong>：固定電荷 +1/−1 のままだと電子分極遮蔽（ε_el ≈ 1.78）が欠落し、イオン対が過度に凝集して拡散が遅くなります。実務では電荷を 0.75〜0.85 倍にスケールする ECC 法や分極力場（Drude/AMOEBA）で補正します。</li>
                  <li><strong>化学反応・結合開裂には ReaxFF または MLIP</strong>：Class I/II の調和バネは結合切断を許さないため、反応解析は結合次数型 ReaxFF または DFT 学習済み MLIP へ切り替えます。</li>
                </ul>
              </div>
            </div>
          )}

          <div className="grid-2">
            <div className="callout callout-emerald" style={{ margin: 0 }}>
              <strong>パラメータ決定の標準ワークフロー</strong>
              <ul style={{ marginTop: 6, marginBottom: 0 }}>
                <li>① 原子タイプ割当（Antechamber / CGenFF / LigParGen）</li>
                <li>② 部分電荷算出（DFT ESP 適合 RESP または半経験 AM1-BCC）</li>
                <li>③ 未知二面角は DFT 1D 回転ポテンシャルスキャンへフィッティング</li>
                <li>④ 純液体密度・蒸発熱 ΔH_vap・拡散係数を実験値と照合検証</li>
              </ul>
            </div>
            <div className="callout callout-amber" style={{ margin: 0 }}>
              <strong>古典力場の限界（なぜ DFT や MLIP が必要か？）</strong>
              <ul style={{ marginTop: 6, marginBottom: 0 }}>
                <li>結合伸縮が調和バネのため、<strong>化学結合の切断や生成（化学反応）は表現できない</strong>（ReaxFF 等を除く）。</li>
                <li>部分電荷 <MathInline tex="q_i" /> が固定のため、界面・強電場下での電子分極変化が反映されにくい。</li>
                <li>→ これらを突破するアプローチが <strong>DFT</strong> や <strong>機械学習ポテンシャル（MLIP）</strong> です。</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && <QuizSection title="MDシミュレーション理解度クイズ" questions={mdQuizzes} />}

      <MultiscaleBridgeNav current="md" />

      <ReferenceList topic="md" />
    </GlossaryScope>
  );
};
