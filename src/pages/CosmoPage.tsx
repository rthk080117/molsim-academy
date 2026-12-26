import React, { useState } from 'react';
import { Droplets, FlaskConical, BookOpen, GitCompare, HelpCircle, ListChecks } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock, MathInline } from '../components/MathBlock';
import { CosmoSimulator } from '../components/CosmoSimulator';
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
import { COSMO_DEEP_THEORY } from '../data/deepTheory/cosmoTheory';

interface CosmoPageProps {
  level: DifficultyLevel;
  onRelayToFEM?: (materialId: string) => void;
}

type CosmoTab = 'sim' | 'workflow' | 'theory' | 'compare' | 'quiz';

export const CosmoPage: React.FC<CosmoPageProps> = ({ level, onRelayToFEM }) => {
  const [tab, setTab] = useState<CosmoTab>('sim');
  const cosmoQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'cosmo');

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Droplets size={14} /> Quantum Chemistry × Statistical Thermodynamics
        </div>
        <h1>COSMO-RS / COSMO-SAC（連続体溶媒和と相平衡予測）</h1>
        <p>
          量子化学計算（DFT）で分子表面の「電気的な模様（遮蔽電荷密度 σ）」を1回だけ求め、
          その表面ピース同士が液体中でどう出会うかを統計熱力学で解くことで、
          実験データなしに活量係数・溶解度・気液平衡を予測する革新的な手法です。
        </p>
      </section>

      <LevelBar />

      <div className="sub-tabs">
        <button
          className={`sub-tab ${tab === 'sim' ? 'active' : ''}`}
          onClick={() => setTab('sim')}
        >
          <FlaskConical size={16} /> σ-profile & 活量係数シミュレータ
        </button>
        <button
          className={`sub-tab ${tab === 'workflow' ? 'active' : ''}`}
          onClick={() => setTab('workflow')}
        >
          <ListChecks size={16} /> 実装体験（DFT→.cosmo→γ）
        </button>
        <button
          className={`sub-tab ${tab === 'theory' ? 'active' : ''}`}
          onClick={() => setTab('theory')}
        >
          <BookOpen size={16} /> 原理解説（レベル連動）
        </button>
        <button
          className={`sub-tab ${tab === 'compare' ? 'active' : ''}`}
          onClick={() => setTab('compare')}
        >
          <GitCompare size={16} /> COSMO-RS と COSMO-SAC の違い
        </button>
        <button
          className={`sub-tab ${tab === 'quiz' ? 'active' : ''}`}
          onClick={() => setTab('quiz')}
        >
          <HelpCircle size={16} /> 理解度クイズ
        </button>
      </div>

      {tab === 'sim' && <CosmoSimulator level={level} onRelayToFEM={onRelayToFEM} />}

      {tab === 'workflow' && <ImplementationWorkflowLab topic="cosmo" level={level} />}

      {tab === 'theory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <TopicConceptDiagram topic="cosmo" />
          {level === 'beginner' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-beginner">入門レベル</span> なぜ「表面の模様」だけで溶けやすさが分かるの？
                </h2>
                <p>
                  液体の中では、分子同士がすき間なくびっしり接触しています。
                  このとき分子が「居心地がいい（よく溶ける）」か「居心地が悪い（分離する）」かを決めるのは、
                  <strong>ぶつかり合う分子表面のプラス・マイナスの相性</strong>です。
                </p>
                <SectionConceptDiagram id="cosmo-surface-match" />
                <div className="grid-3" style={{ marginTop: 14 }}>
                  <div className="callout callout-emerald" style={{ margin: 0 }}>
                    <strong>Step 1：型取り（COSMO）</strong>
                    <br />
                    まず分子を金属のような完全導体の中に埋めて DFT 計算し、表面各所の電気の強さ（遮蔽電荷密度 σ）を調べます。
                  </div>
                  <div className="callout" style={{ margin: 0 }}>
                    <strong>Step 2：ヒストグラム化（σ-profile）</strong>
                    <br />
                    3次元の複雑な形を忘れて、「プラスの面が何%・中性が何%・マイナスが何%」という棒グラフ（σ-profile）に要約します。
                  </div>
                  <div className="callout callout-amber" style={{ margin: 0 }}>
                    <strong>Step 3：お見合い計算（統計熱力学）</strong>
                    <br />
                    プラス面とマイナス面が出会うと大喜び（低エネルギー）、プラス同士だと反発！この出会いの確率を統計計算して溶解度を予測します。
                  </div>
                </div>
              </div>

              <div className="card">
                <h2>最重要ポイント：遮蔽電荷密度 σ の符号に注意！</h2>
                <p>
                  COSMO では「分子自身の電荷」ではなく、それを打ち消すために周囲の導体側に現れる<strong>遮蔽電荷（Screening charge）の密度 σ</strong> を記録します。
                  そのため<strong>符号が分子の電荷と逆転</strong>します：
                </p>
                <ul>
                  <li><strong>σ &lt; 0（左側）</strong>：分子のプラス極（例：水の H 原子＝水素結合ドナー）</li>
                  <li><strong>σ ≈ 0（中央）</strong>：電気的に中性な非極性部分（例：ヘキサンの CH₂ 鎖）</li>
                  <li><strong>σ &gt; 0（右側）</strong>：分子のマイナス極（例：水やアセトンの O 原子＝水素結合アクセプタ）</li>
                </ul>
              </div>
            </>
          )}

          {level === 'intermediate' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-intermediate">基礎レベル</span> 表面セグメント対の相互作用エネルギー
                </h2>
                <p>
                  COSMO-RS / SAC では、液体を面積 <MathInline tex="a_{\mathrm{eff}}" /> の微小な表面セグメントの集合体と見なします。
                  電荷密度 <MathInline tex="\sigma" /> と <MathInline tex="\sigma'" /> を持つ2つのセグメントが接触したとき、
                  もし <MathInline tex="\sigma + \sigma' = 0" /> なら導体境界が完全に消えて静電エネルギー損失はゼロになります。
                  ズレ（ミスマッチ）があると正のエネルギーペナルティが生じます。
                </p>
                <SectionConceptDiagram id="cosmo-surface-match" />
                <MathBlock
                  label="静電ミスマッチ項 + 水素結合項"
                  tex="E_{\mathrm{pair}}(\sigma, \sigma') = \underbrace{\frac{\alpha'}{2}(\sigma + \sigma')^2}_{\text{静電ミスマッチ（常に } \ge 0 \text{）}} + \underbrace{c_{\mathrm{HB}} \max(0, \sigma_{\mathrm{acc}} - \sigma_{\mathrm{HB}}) \min(0, \sigma_{\mathrm{don}} + \sigma_{\mathrm{HB}})}_{\text{水素結合相互作用（ドナー・アクセプタ対で負＝安定化）}}"
                  legend={[
                    { symbol: '\\alpha\'', meaning: '静電ミスマッチ定数' },
                    { symbol: 'c_{\\mathrm{HB}}', meaning: '水素結合の強さを表す定数' },
                    { symbol: '\\sigma_{\\mathrm{HB}}', meaning: '水素結合が発現する閾値（約 0.0084 e/Å²）' },
                    { symbol: '\\sigma_{\\mathrm{acc}}, \\sigma_{\\mathrm{don}}', meaning: 'ペアのうち大きい方 max(σ,σ\') と小さい方 min(σ,σ\')' },
                  ]}
                />
              </div>

              <div className="card">
                <h2>σ-potential と化学ポテンシャル・活量係数</h2>
                <p>
                  混合溶媒 <MathInline tex="S" /> の規格化 σ-profile を <MathInline tex="p_S(\sigma) = \sum_i x_i A_i p_i(\sigma) / \sum_j x_j A_j" /> とすると、
                  溶媒 <MathInline tex="S" /> が電荷密度 <MathInline tex="\sigma" /> の表面セグメントに対して持つ親和性（<strong>σ-potential</strong> <MathInline tex="\mu_S(\sigma)" />）は
                  次の自己無撞着方程式を反復解法で解いて得られます。
                </p>
                <MathBlock
                  label="COSMO-RS の自己無撞着 σ-potential 方程式"
                  tex="\mu_S(\sigma) = -\frac{RT}{a_{\mathrm{eff}}} \ln \left[ \int p_S(\sigma') \exp\left( \frac{a_{\mathrm{eff}}(\mu_S(\sigma') - E_{\mathrm{pair}}(\sigma, \sigma'))}{RT} \right) d\sigma' \right]"
                />
                <p>
                  得られた <MathInline tex="\mu_S(\sigma)" /> に溶質分子 <MathInline tex="i" /> の σ-profile を掛けて積分することで化学ポテンシャル、
                  さらに純粋状態との差から残余活量係数 <MathInline tex="\ln \gamma_i^{\mathrm{res}}" /> が決まります。
                </p>
                <MathBlock
                  label="活量係数（残余項 + 組合せ項）"
                  tex="\ln \gamma_i = \underbrace{\frac{1}{RT} \int P_i(\sigma) \left( \mu_S(\sigma) - \mu_i(\sigma) \right) d\sigma}_{\text{残余項 } \ln\gamma_i^{\mathrm{res}}\text{（極性・水素結合）}} + \underbrace{\ln \gamma_i^{\mathrm{comb}}}_{\text{組合せ項（分子サイズ・形状差）}}"
                />
                <h3>活量係数から「溶解度・気液平衡（VLE）・液液平衡（LLE）」へ</h3>
                <MathBlock
                  label="固体溶解度式（融解ギブズエネルギー）と修正ラウールの法則（VLE）"
                  tex="\ln x_i^{\mathrm{sat}} = -\frac{\Delta G_{\mathrm{fus},i}(T)}{RT} - \ln \gamma_i(x_i^{\mathrm{sat}}, T), \qquad y_i P = x_i \gamma_i P_i^{\mathrm{sat}}(T)"
                  legend={[
                    { symbol: '\\Delta G_{\\mathrm{fus},i}', meaning: '固体溶質の融解自由エネルギー（融点・融解エンタルピーから決定）' },
                    { symbol: 'P_i^{\\mathrm{sat}}', meaning: '純成分 i の飽和蒸気圧（アントワン式等で与える）' },
                  ]}
                />
                <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                  また液液相分離（LLE：水とヘキサンなど）の2相平衡組成は、両相（<MathInline tex="\alpha, \beta" />）での活量一致条件{' '}
                  <MathInline tex="x_i^\alpha \gamma_i^\alpha = x_i^\beta \gamma_i^\beta" /> を解くことで予測できます。
                </p>
              </div>
            </>
          )}

          {level === 'advanced' && (
            <>
              <div className="card">
                <h2>
                  <span className="badge badge-advanced">発展・応用レベル</span> 統計熱力学導出と COSMO-SAC 定式化
                </h2>
                <p>
                  COSMO-RS の統計熱力学は、独立した表面セグメント対の集合体に対する大分配関数（または準化学近似 / Bethe 近似と同等な自己無撞着場）から導かれます。
                  一方、Lin &amp; Sandler（2002）による COSMO-SAC では、表面セグメントの「セグメント活量係数 <MathInline tex="\Gamma_S(\sigma)" />」を直接定義して定式化します。
                </p>
                <MathBlock
                  label="COSMO-SAC のセグメント活量係数方程式"
                  tex="\ln \Gamma_S(\sigma_m) = -\ln \left[ \sum_{\sigma_n} p_S(\sigma_n) \, \Gamma_S(\sigma_n) \exp\left( -\frac{\Delta W(\sigma_m, \sigma_n)}{RT} \right) \right]"
                  legend={[
                    { symbol: '\\Gamma_S(\\sigma_m)', meaning: '混合物 S 中での電荷密度 σ_m セグメントの活量係数' },
                    { symbol: '\\Delta W(\\sigma_m, \\sigma_n)', meaning: 'セグメント m-n 対の交換エネルギー（静電ミスマッチ + HB）' },
                  ]}
                />
                <p>
                  なお、数学的には <MathInline tex="a_{\mathrm{eff}}\mu_S(\sigma) \equiv RT \ln \Gamma_S(\sigma)" /> の対応関係があり、
                  両モデルの真の差異は、<strong>①表面平均化半径 <MathInline tex="r_{\mathrm{av}}" /> と有効接触面積 <MathInline tex="a_{\mathrm{eff}}" /> の設定</strong>、
                  <strong>②水素結合の原子種分離（COSMO-SAC-2010 における OH / OT / NHB 3分割 σ-profile）</strong>、
                  <strong>③分散相互作用（COSMO-SAC-dsp）および Staverman-Guggenheim 組合せ項の扱い</strong>に現れます。
                </p>
              </div>

              <div className="card">
                <h2>実務・研究での適用限界と注意点</h2>
                <ul>
                  <li>
                    <strong>コンフォーマー（配座異性体）の影響</strong>：分子内水素結合を形成する柔軟な分子（例：エチレングリコール、医薬候補化合物）では、
                    単一配座の σ-profile では誤差が大きくなるため、複数配座のボルツマン重み付き平均が不可欠です。
                  </li>
                  <li>
                    <strong>空洞（Cavity）半径と量子化学汎関数の一貫性</strong>：COSMO-RS/SAC の汎用パラメータは特定の DFT 条件
                    （例：BP86 / TZVP + 特定の元素別 COSMO 半径）に最適化されているため、異なる汎関数・基底関数の計算結果を混在させてはなりません。
                  </li>
                  <li>
                    <strong>イオン液体・電解質・高分子への拡張</strong>：長距離静電相関（Debye-Hückel 項）の追加や、
                    高分子系における自由体積（Free-volume）項の補正が研究されています。
                  </li>
                  <li>
                    <strong>σ-moments による機械学習（QSPR / MI）連携</strong>：
                    <MathInline tex="M_n = \int P(\sigma)\sigma^n\,d\sigma" />（<MathInline tex="n = 0,1,2,3" />）および水素結合モーメント（<MathInline tex="M_{\mathrm{HB,acc}}, M_{\mathrm{HB,don}}" />）は、
                    分子表面積・極性・非対称性・水素結合能を物理的に要約した強力な記述子として、LightGBM や GPR による物性予測モデルに広く組み込まれています。
                  </li>
                </ul>
              </div>
            </>
          )}

          <DeepTheorySection level={level} chapters={COSMO_DEEP_THEORY[level]} />
        </div>
      )}

      {tab === 'compare' && (
        <div className="card">
          <h2>COSMO-RS と COSMO-SAC の比較</h2>
          <p className="text-secondary">
            どちらも「DFT 連続体溶媒和計算（COSMO）＋表面電荷統計熱力学」という同じ思想に立つ兄弟モデルですが、
            開発背景・パラメータ公開性・理論細部に違いがあります。
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>比較項目</th>
                  <th>COSMO-RS (Real Solvents)</th>
                  <th>COSMO-SAC (Segment Activity Coefficient)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>提唱者・年代</strong></td>
                  <td>A. Klamt (1995)</td>
                  <td>S.-T. Lin &amp; S. I. Sandler (2002)</td>
                </tr>
                <tr>
                  <td><strong>中心物理量</strong></td>
                  <td>σ-potential <MathInline tex="\mu_S(\sigma)" />（化学ポテンシャル基準）</td>
                  <td>セグメント活量係数 <MathInline tex="\Gamma_S(\sigma)" />（活量係数基準）</td>
                </tr>
                <tr>
                  <td><strong>水素結合の扱い</strong></td>
                  <td>基本モデルでは σ 閾値ベース、商用最新版では元素別補正や温度依存 HB を精緻化</td>
                  <td>2002版は単一 σ-profile、2010版（Hsiehら）で OH / OT / 非HB の3分割 σ-profile を導入</td>
                </tr>
                <tr>
                  <td><strong>組合せ項（サイズ差）</strong></td>
                  <td>Klamt 独自の修正組合せ項（体積・表面積比率に基づく）</td>
                  <td>Staverman-Guggenheim（SG）式を標準採用（UNIQUAC と同じ系譜）</td>
                </tr>
                <tr>
                  <td><strong>利用環境・公開性</strong></td>
                  <td>主に商用ソフト（COSMOtherm, AMS COSMO-RS 等）で高精度パラメータ提供</td>
                  <td>数式・パラメータが論文公開されており、オープンソース実装（cCOSMO 等）や自作コードが豊富</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <QuizSection title="COSMO-RS / COSMO-SAC 理解度クイズ" questions={cosmoQuizzes} />
      )}

      <MultiscaleBridgeNav current="cosmo" />

      <ReferenceList topic="cosmo" />
    </GlossaryScope>
  );
};
