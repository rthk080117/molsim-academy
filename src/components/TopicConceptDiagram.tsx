import React from 'react';
import { Eye } from 'lucide-react';
import { useShowDiagrams } from './LevelSwitcher';

export type ConceptDiagramTopic =
  | 'math'
  | 'dft'
  | 'md'
  | 'mc'
  | 'cosmo'
  | 'mlip'
  | 'fem'
  | 'ml'
  | 'neb'
  | 'cgmd'
  | 'surrogate'
  | 'piml'
  | 'mi';

interface TopicConceptDiagramProps {
  topic: ConceptDiagramTopic;
}

const DIAGRAM_META: Record<ConceptDiagramTopic, { title: string; caption: string }> = {
  math: {
    title: '概念イメージ図：基礎数学・最適化・統計が全シミュレーションを支える構造',
    caption: '微積分の勾配・線形代数の行列固有値・最適化（BFGS/Adam/SA/BO）・確率統計と FFT が、電子から連続体・AI まで共通の土台を形成します。',
  },
  dft: {
    title: '概念イメージ図：DFT の Kohn–Sham 自己無撞着場（SCF）ループとヤコブの梯子',
    caption: '多体波動関数ではなく 3 次元電子密度 n(r) を基本変数とし、入力密度と出力密度が一致するまで自己無撞着に反復して基底状態エネルギーを求めます。',
  },
  md: {
    title: '概念イメージ図：分子動力学（MD）の 1 ステップ循環とアンサンブル制御',
    caption: '原子間ポテンシャル U(r) の勾配から力 F = −∇U を求め、速度 Verlet 法で微小時間 Δt（1〜2 fs）ずつ位置と速度を更新して動的軌跡を生成します。',
  },
  mc: {
    title: '概念イメージ図：モンテカルロ法（Metropolis / GCMC）の確率的状態遷移',
    caption: '乱数で候補配置（移動・分子挿入/削除）を提案し、エネルギーが下がれば必ず採択、上がってもボルツマン因子 exp(−ΔE/k_BT) の確率で採択して平衡分布をサンプリングします。',
  },
  cosmo: {
    title: '概念イメージ図：COSMO-RS / COSMO-SAC の 2 段階予測パイプライン',
    caption: '①単分子の量子化学計算から導体遮蔽電荷密度 σ を算出 → ②表面ヒストグラム（σ-profile）へ圧縮 → ③統計熱力学で混合液体の活量係数 γ・溶解度・相平衡を高速推算します。',
  },
  mlip: {
    title: '概念イメージ図：機械学習ポテンシャル（MLIP）の局所環境分解と自動微分力計算',
    caption: 'カットオフ半径 r_c 内の局所幾何構造（対称関数や E(3) 等変グラフ）から各原子エネルギー E_i を足し合わせ、自動微分 F_i = −∇_i E で保存力を DFT 並みの精度・古典 MD 並みの速度で算出します。',
  },
  fem: {
    title: '概念イメージ図：有限要素法（FEM：CFD・マイクロ波連成）の離散化と求解フロー',
    caption: '複雑な装置 CAD 形状をメッシュ要素へ分割し、支配 PDE の弱形式から巨大疎行列 Ku = f を組み立てて求解。温度・流速・電磁場を連成反復して装置内部を可視化します。',
  },
  ml: {
    title: '概念イメージ図：機械学習ワークフロー（交差検証＋パイプライン）とニューラルネット学習循環',
    caption: 'データリークを防ぐ Pipeline 内前処理＋k-Fold/Nested CV で厳格検証しつつ、NN は順伝播 → 損失計算 → 誤差逆伝播（VJP）→ AdamW 重み更新のループで特徴表現を自動獲得します。',
  },
  neb: {
    title: '概念イメージ図：反応経路探索（CI-NEB の鞍点クライミング ＆ 自由エネルギーバイアス法）',
    caption: '始状態と終状態をばねで結ぶイメージ列から最高点だけ接線力を反転して厳密な遷移状態（1 次鞍点）へ登らせ（CI-NEB）、さらにメタダイナミクス等で有限温度の自由エネルギー面を探索します。',
  },
  cgmd: {
    title: '概念イメージ図：粗視化 MD（Martini / DPD / MS-CG）による時空間スケール跳躍',
    caption: '重原子約 4 個を 1 ビーズへまとめることで高速な水素結合振動を消去し、自由エネルギー地形を平滑化。時間刻みを 2 fs → 20〜40 fs へ拡大して脂質膜や高分子の自己集合を μs 規模で計算します。',
  },
  surrogate: {
    title: '概念イメージ図：マルチフィデリティ融合（Co-Kriging / MFMC）・PMOR・SciML 逆設計ループ',
    caption: '高コストな精 FEM/CFD に粗モデルや射影低次元化（POD）・ニューラルオペレータ（FNO/MeshGraphNets）を組み合わせ、数 ms で逆設計した最適解を最後に本物の高忠実度計算で検算します。',
  },
  piml: {
    title: '概念イメージ図：Physics-Informed 機械学習（PIML）の 3 大統合パラダイム',
    caption: '①境界条件・ハミルトニアン保存則を構造へ埋め込む（Lagaris / HNN）、②自動微分 PDE 残差＋適応重み（PINN / Wang）、③観測データから支配方程式自体を発見する（SINDy）の 3 系統で物理と AI を融合します。',
  },
  mi: {
    title: '概念イメージ図：マテリアルズインフォマティクス（MI）の自律材料探索閉ループ',
    caption: 'Materials Project 等の計算/実験 DB から分子・結晶グラフ（MPNN/CGCNN）と記述子で μ ± σ を予測し、獲得関数（EI/KG/MOCU）が次の最有望実験・DFT 候補を提案して閉ループで新材料へ到達します。',
  },
};

export const TopicConceptDiagram: React.FC<TopicConceptDiagramProps> = ({ topic }) => {
  const showDiagrams = useShowDiagrams();
  if (!showDiagrams) return null;
  const meta = DIAGRAM_META[topic];

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 7 }}>
          <Eye size={16} className="text-accent" /> {meta.title}
        </strong>
        <span className="badge badge-beginner">視覚イメージ図</span>
      </div>

      <svg
        viewBox="0 0 680 215"
        style={{ width: '100%', height: 'auto', borderRadius: 10, background: '#060b16' }}
        role="img"
        aria-label={meta.title}
      >
        <defs>
          <marker id={`arrow-${topic}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
          </marker>
          <marker id={`arrow-em-${topic}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
          <marker id={`arrow-am-${topic}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
          </marker>
        </defs>

        {topic === 'math' && (
          <>
            <rect x="20" y="24" width="145" height="72" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="92" y="47" fill="#38bdf8" fontSize="11.5" fontWeight="700" textAnchor="middle">① 微積分・勾配 ∇</text>
            <text x="92" y="66" fill="#e2e8f0" fontSize="9.8" textAnchor="middle">力 F = −∇U</text>
            <text x="92" y="82" fill="#94a3b8" fontSize="9" textAnchor="middle">自動微分 AD / 弱形式</text>

            <rect x="185" y="24" width="145" height="72" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="257" y="47" fill="#34d399" fontSize="11.5" fontWeight="700" textAnchor="middle">② 線形代数・固有値</text>
            <text x="257" y="66" fill="#e2e8f0" fontSize="9.8" textAnchor="middle">Ku = f / Hψ = εψ</text>
            <text x="257" y="82" fill="#94a3b8" fontSize="9" textAnchor="middle">SVD・条件数 κ(A)</text>

            <rect x="350" y="24" width="145" height="72" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="422" y="47" fill="#fbbf24" fontSize="11.5" fontWeight="700" textAnchor="middle">③ 最適化手法</text>
            <text x="422" y="66" fill="#e2e8f0" fontSize="9.8" textAnchor="middle">BFGS / FIRE / AdamW</text>
            <text x="422" y="82" fill="#94a3b8" fontSize="9" textAnchor="middle">SA / BO / KKT / パレート</text>

            <rect x="515" y="24" width="145" height="72" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="587" y="47" fill="#c084fc" fontSize="11.5" fontWeight="700" textAnchor="middle">④ 確率統計 ＆ FFT</text>
            <text x="587" y="66" fill="#e2e8f0" fontSize="9.8" textAnchor="middle">Boltzmann / ベイズ</text>
            <text x="587" y="82" fill="#94a3b8" fontSize="9" textAnchor="middle">自己相関 τ / O(N log N)</text>

            <line x1="92" y1="96" x2="210" y2="132" stroke="#38bdf8" strokeWidth="1.5" markerEnd={`url(#arrow-${topic})`} />
            <line x1="257" y1="96" x2="290" y2="132" stroke="#34d399" strokeWidth="1.5" markerEnd={`url(#arrow-em-${topic})`} />
            <line x1="422" y1="96" x2="390" y2="132" stroke="#fbbf24" strokeWidth="1.5" markerEnd={`url(#arrow-am-${topic})`} />
            <line x1="587" y1="96" x2="470" y2="132" stroke="#38bdf8" strokeWidth="1.5" markerEnd={`url(#arrow-${topic})`} />

            <rect x="75" y="136" width="530" height="58" rx="12" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="340" y="160" fill="#f8fafc" fontSize="12" fontWeight="700" textAnchor="middle">全マルチスケールシミュレーションの共通エンジン</text>
            <text x="340" y="180" fill="#cbd5e1" fontSize="10" textAnchor="middle">DFT（固有値・BFGS・FFT）｜ MD/MC（−∇U・Verlet・Boltzmann）｜ FEM（弱形式・Ku=f）｜ ML/MI（AD・AdamW・BO）</text>
          </>
        )}

        {topic === 'dft' && (
          <>
            <rect x="24" y="28" width="132" height="58" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="90" y="52" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">初期電子密度 n₀(r)</text>
            <text x="90" y="70" fill="#94a3b8" fontSize="9.5" textAnchor="middle">原子座標 R + 基底関数</text>

            <line x1="156" y1="57" x2="196" y2="57" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="200" y="22" width="166" height="70" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="283" y="45" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">有効ポテンシャル V_eff[n]</text>
            <text x="283" y="63" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">V_ext + V_Hartree + V_xc</text>
            <text x="283" y="79" fill="#94a3b8" fontSize="9" textAnchor="middle">汎関数選択 (LDA/PBE/B3LYP)</text>

            <line x1="366" y1="57" x2="404" y2="57" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="408" y="22" width="150" height="70" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="483" y="45" fill="#c084fc" fontSize="11" fontWeight="700" textAnchor="middle">Kohn–Sham 方程式</text>
            <text x="483" y="63" fill="#e2e8f0" fontSize="9.8" textAnchor="middle">(−½∇² + V_eff) φ_i = ε_i φ_i</text>
            <text x="483" y="79" fill="#94a3b8" fontSize="9" textAnchor="middle">固有値対角化 → 軌道 φ_i</text>

            <line x1="483" y1="92" x2="483" y2="124" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="385" y="128" width="196" height="60" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="483" y="152" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">新電子密度 n_new(r) = Σ|φ_i|²</text>
            <text x="483" y="172" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">|E_new − E_old| &lt; 10⁻⁶ なら収束！</text>

            {/* Feedback arrow */}
            <path d="M 385 158 L 283 158 L 283 96" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={`url(#arrow-am-${topic})`} />
            <text x="334" y="150" fill="#fbbf24" fontSize="9.2" textAnchor="middle">未収束：密度混合（Pulay/DIIS）</text>

            {/* Final Output */}
            <rect x="24" y="128" width="215" height="60" rx="10" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="1.8" />
            <text x="131" y="150" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">収束出力 → 上位スケールへ</text>
            <text x="131" y="168" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">全エネルギー・力（MLIP/NEB）</text>
            <text x="131" y="182" fill="#94a3b8" fontSize="9" textAnchor="middle">バンド構造・σ-profile (COSMO)</text>
            <line x1="385" y1="176" x2="244" y2="176" stroke="#34d399" strokeWidth="1.8" markerEnd={`url(#arrow-em-${topic})`} />

            {/* Side badge: Jacob's Ladder */}
            <rect x="594" y="22" width="72" height="166" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="630" y="40" fill="#f8fafc" fontSize="9" fontWeight="700" textAnchor="middle">ヤコブの梯子</text>
            <text x="630" y="64" fill="#c084fc" fontSize="8.8" textAnchor="middle">Hybrid</text>
            <text x="630" y="88" fill="#38bdf8" fontSize="8.8" textAnchor="middle">meta-GGA</text>
            <text x="630" y="114" fill="#34d399" fontSize="8.8" textAnchor="middle">GGA (PBE)</text>
            <text x="630" y="140" fill="#fbbf24" fontSize="8.8" textAnchor="middle">LDA</text>
            <text x="630" y="172" fill="#94a3b8" fontSize="8" textAnchor="middle">↑高精度/高負荷</text>
          </>
        )}

        {topic === 'md' && (
          <>
            <rect x="24" y="34" width="142" height="68" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="95" y="58" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">① 原子配置 r(t), v(t)</text>
            <text x="95" y="76" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">周期境界条件 (PBC)</text>
            <text x="95" y="91" fill="#94a3b8" fontSize="8.8" textAnchor="middle">Verlet 近接リスト</text>

            <line x1="166" y1="68" x2="206" y2="68" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="210" y="28" width="185" height="80" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="302" y="50" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">② ポテンシャル力 F = −∇U</text>
            <text x="302" y="68" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">結合項（伸縮・変角・二面角）</text>
            <text x="302" y="83" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">＋ 非結合（LJ・Coulomb/PME）</text>
            <text x="302" y="98" fill="#94a3b8" fontSize="8.6" textAnchor="middle">（または MLIP / AIMD による力）</text>

            <line x1="395" y1="68" x2="435" y2="68" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="439" y="28" width="215" height="80" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="546" y="50" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">③ 速度 Verlet 積分（Δt ≈ 1–2 fs）</text>
            <text x="546" y="68" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">r(t+Δt) = r + vΔt + ½aΔt²</text>
            <text x="546" y="84" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">v(t+Δt) = v + ½(a(t)+a(t+Δt))Δt</text>
            <text x="546" y="99" fill="#94a3b8" fontSize="8.8" textAnchor="middle">Nosé–Hoover 熱浴 / P–R 圧浴 (NVT/NPT)</text>

            <path d="M 546 108 L 546 146 L 95 146 L 95 106" fill="none" stroke="#34d399" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={`url(#arrow-em-${topic})`} />
            <text x="320" y="139" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">数百万〜数億ステップ反復（ns 〜 μs の分子軌跡を生成）</text>

            <rect x="120" y="160" width="440" height="42" rx="9" fill="rgba(192,132,252,0.14)" stroke="#c084fc" strokeWidth="1.5" />
            <text x="340" y="185" fill="#e2e8f0" fontSize="10.2" textAnchor="middle">統計解析出力：動径分布関数 g(r) ｜ 拡散係数 D（MSD）｜ 粘度・熱伝導率（Green–Kubo）｜ 構造変化</text>
          </>
        )}

        {topic === 'mc' && (
          <>
            <rect x="20" y="34" width="130" height="64" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="85" y="58" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">現在状態 x</text>
            <text x="85" y="76" fill="#94a3b8" fontSize="9.5" textAnchor="middle">エネルギー E(x)</text>

            <line x1="150" y1="66" x2="188" y2="66" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="192" y="28" width="152" height="76" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="268" y="50" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">乱数試行提案 x → x&apos;</text>
            <text x="268" y="68" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">スピン反転 / 粒子変位</text>
            <text x="268" y="84" fill="#94a3b8" fontSize="9" textAnchor="middle">GCMC: 分子の挿入・削除</text>

            <line x1="344" y1="66" x2="380" y2="66" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="384" y="20" width="274" height="92" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="521" y="42" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">Metropolis–Hastings 採択判定</text>
            <text x="521" y="62" fill="#34d399" fontSize="10" textAnchor="middle">ΔE ≤ 0 なら確率 1 で必ず採択</text>
            <text x="521" y="80" fill="#fbbf24" fontSize="10" textAnchor="middle">ΔE &gt; 0 なら確率 exp(−ΔE / k_B T) で採択</text>
            <text x="521" y="99" fill="#94a3b8" fontSize="9" textAnchor="middle">詳細釣り合い条件により平衡ボルツマン分布へ厳密収束</text>

            <rect x="28" y="136" width="295" height="58" rx="9" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" />
            <text x="175" y="158" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">平衡統計 MC（NVT / GCMC / Wang–Landau）</text>
            <text x="175" y="177" fill="#cbd5e1" fontSize="9.3" textAnchor="middle">相転移・MOF ガス吸着等温線・状態密度 g(E) の直接計算</text>

            <rect x="355" y="136" width="303" height="58" rx="9" fill="rgba(192,132,252,0.12)" stroke="#c084fc" />
            <text x="506" y="158" fill="#c084fc" fontSize="10.5" fontWeight="700" textAnchor="middle">時間発展 MC（kMC: BKL法 / Gillespie 法）</text>
            <text x="506" y="177" fill="#cbd5e1" fontSize="9.3" textAnchor="middle">棄却なしで素過程遷移と経過時間 Δt を進める（触媒・結晶成長）</text>
          </>
        )}

        {topic === 'cosmo' && (
          <>
            <rect x="18" y="28" width="185" height="94" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="110" y="50" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">Step 1：量子化学 COSMO</text>
            <circle cx="80" cy="84" r="20" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="116" cy="84" r="14" fill="rgba(244,63,94,0.28)" stroke="#fb7185" strokeWidth="1.5" />
            <text x="80" y="88" fill="#bae6fd" fontSize="9" textAnchor="middle">σ− (δ+)</text>
            <text x="116" y="88" fill="#fecdd3" fontSize="9" textAnchor="middle">σ+ (δ−)</text>
            <text x="110" y="114" fill="#94a3b8" fontSize="8.8" textAnchor="middle">仮想導体内の表面遮蔽電荷 σ</text>

            <line x1="203" y1="75" x2="238" y2="75" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="242" y="28" width="185" height="94" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="334" y="50" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">Step 2：σ-profile p(σ)</text>
            {/* Mini histogram */}
            <path d="M 262 104 Q 284 62 300 94 Q 334 55 365 92 Q 388 68 408 104" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" strokeWidth="2" />
            <text x="278" y="115" fill="#94a3b8" fontSize="8.3" textAnchor="middle">H-供与</text>
            <text x="334" y="115" fill="#94a3b8" fontSize="8.3" textAnchor="middle">非極性</text>
            <text x="392" y="115" fill="#94a3b8" fontSize="8.3" textAnchor="middle">H-受容</text>

            <line x1="427" y1="75" x2="462" y2="75" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="466" y="28" width="196" height="94" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="564" y="50" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">Step 3：統計熱力学 (RS/SAC)</text>
            <text x="564" y="70" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">セグメント対相互作用 E_misfit + E_HB</text>
            <text x="564" y="88" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">σ-ポテンシャル μ_S(σ) を反復求解</text>
            <text x="564" y="108" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">→ 活量係数 γ・溶解度・VLE/LLE</text>

            <rect x="45" y="146" width="590" height="48" rx="9" fill="rgba(52,211,153,0.12)" stroke="#34d399" />
            <text x="340" y="167" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">強み：1 分子ごとに DFT 計算は 1 回だけ！</text>
            <text x="340" y="184" fill="#cbd5e1" fontSize="9.3" textAnchor="middle">どんな多成分混合比・温度の組合せでも数ミリ秒で相平衡・溶媒スクリーニングが可能（化学工学 ⇄ 量子化学の架け橋）</text>
          </>
        )}

        {topic === 'mlip' && (
          <>
            <rect x="18" y="30" width="138" height="78" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="87" y="54" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">3D 原子構造 R</text>
            <circle cx="65" cy="82" r="7" fill="#38bdf8" />
            <circle cx="105" cy="76" r="7" fill="#f59e0b" />
            <circle cx="88" cy="96" r="6" fill="#34d399" />
            <circle cx="87" cy="84" r="24" fill="none" stroke="#64748b" strokeDasharray="3 3" />
            <text x="122" y="102" fill="#94a3b8" fontSize="8.5">r_c</text>

            <line x1="156" y1="69" x2="190" y2="69" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="194" y="24" width="186" height="90" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="287" y="47" fill="#c084fc" fontSize="11" fontWeight="700" textAnchor="middle">対称性表現 / E(3) 等変 GNN</text>
            <text x="287" y="66" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">HDNNP (ACSF) / SOAP-GAP</text>
            <text x="287" y="82" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">NequIP / MACE（球面調和・多体）</text>
            <text x="287" y="100" fill="#94a3b8" fontSize="8.8" textAnchor="middle">並進・回転・原子置換の厳密保証</text>

            <line x1="380" y1="69" x2="414" y2="69" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="418" y="24" width="242" height="90" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="539" y="47" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">全エネルギー ＆ 自動微分保存力</text>
            <text x="539" y="68" fill="#f8fafc" fontSize="10.2" textAnchor="middle">E = Σ E_i（線形 O(N) スケーリング）</text>
            <text x="539" y="88" fill="#fbbf24" fontSize="10.2" fontWeight="700" textAnchor="middle">F_i = −∂E / ∂R_i ｜ 応力 σ = (1/V)∂E/∂ε</text>
            <text x="539" y="104" fill="#94a3b8" fontSize="8.8" textAnchor="middle">保存力保証 → 長時間 MD でもエネルギー保存</text>

            <rect x="42" y="138" width="596" height="54" rx="10" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" />
            <text x="340" y="160" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">能動学習ループ（オンザフライ検証）</text>
            <text x="340" y="179" fill="#cbd5e1" fontSize="9.3" textAnchor="middle">大規模 MD 実行 → 未知局所環境（アンサンブル不確実性大）を検知 → 少数 DFT で再計算して教師データ追加 → 再訓練</text>
          </>
        )}

        {topic === 'fem' && (
          <>
            <rect x="16" y="30" width="136" height="78" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="84" y="52" fill="#38bdf8" fontSize="10.8" fontWeight="700" textAnchor="middle">① 形状 ＆ メッシュ</text>
            <polygon points="48,94 84,64 118,94" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" />
            <line x1="84" y1="64" x2="84" y2="94" stroke="#38bdf8" strokeDasharray="2 2" />
            <text x="84" y="104" fill="#94a3b8" fontSize="8.5" textAnchor="middle">P1/P2 要素・境界層細分化</text>

            <line x1="152" y1="69" x2="180" y2="69" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="184" y="30" width="150" height="78" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="259" y="52" fill="#fbbf24" fontSize="10.8" fontWeight="700" textAnchor="middle">② 弱形式・疎行列化</text>
            <text x="259" y="72" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">∫(∇v·κ∇u)dΩ = ∫fv dΩ</text>
            <text x="259" y="92" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">K u = f（疎行列）</text>

            <line x1="334" y1="69" x2="362" y2="69" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="366" y="30" width="138" height="78" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="435" y="52" fill="#c084fc" fontSize="10.8" fontWeight="700" textAnchor="middle">③ ソルバー求解</text>
            <text x="435" y="72" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">直接法 (MUMPS/LU)</text>
            <text x="435" y="88" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">反復法 (GMRES/AMG)</text>
            <text x="435" y="102" fill="#94a3b8" fontSize="8.5" textAnchor="middle">Newton 非線形収束</text>

            <line x1="504" y1="69" x2="532" y2="69" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="536" y="30" width="128" height="78" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="600" y="52" fill="#34d399" fontSize="10.8" fontWeight="700" textAnchor="middle">④ 物理場可視化</text>
            <text x="600" y="72" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">電場 |E| → 発熱 Q</text>
            <text x="600" y="88" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">流速 u → 温度 T</text>
            <text x="600" y="102" fill="#34d399" fontSize="8.5" textAnchor="middle">メッシュ収束検証</text>

            <rect x="42" y="134" width="596" height="58" rx="10" fill="rgba(251,191,36,0.12)" stroke="#fbbf24" />
            <text x="340" y="156" fill="#fbbf24" fontSize="10.5" fontWeight="700" textAnchor="middle">マルチフィジックス双方向強連成ループ（COMSOL 等）</text>
            <text x="340" y="177" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">電磁波 Maxwell（ε*(T)） ⇄ 誘電発熱 Q = ½ωε₀ε&quot;|E|² ⇄ 伝熱・CFD 対流（粘度 μ(T)・浮力）</text>
          </>
        )}

        {topic === 'ml' && (
          <>
            {/* Top: Pipeline + CV */}
            <rect x="20" y="18" width="640" height="68" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="340" y="37" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">データリークを防ぐ標準 ML パイプライン ＆ 交差検証（k-Fold / Nested CV）</text>
            <rect x="36" y="47" width="125" height="28" rx="6" fill="#1e293b" stroke="#64748b" />
            <text x="98" y="65" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">全データ分割</text>
            <line x1="161" y1="61" x2="188" y2="61" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#arrow-${topic})`} />
            <rect x="192" y="47" width="160" height="28" rx="6" fill="#1e293b" stroke="#fbbf24" />
            <text x="272" y="65" fill="#fbbf24" fontSize="9.2" textAnchor="middle">訓練折内のみ前処理＋学習</text>
            <line x1="352" y1="61" x2="379" y2="61" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#arrow-${topic})`} />
            <rect x="383" y="47" width="122" height="28" rx="6" fill="#1e293b" stroke="#c084fc" />
            <text x="444" y="65" fill="#c084fc" fontSize="9.2" textAnchor="middle">検証折で HPO</text>
            <line x1="505" y1="61" x2="532" y2="61" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#arrow-${topic})`} />
            <rect x="536" y="47" width="110" height="28" rx="6" fill="rgba(52,211,153,0.18)" stroke="#34d399" />
            <text x="591" y="65" fill="#34d399" fontSize="9.2" textAnchor="middle">最終テスト・外挿</text>

            {/* Bottom: Neural Network Forward & Backprop */}
            <rect x="20" y="102" width="640" height="98" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.5" />
            <text x="340" y="120" fill="#c084fc" fontSize="10.5" fontWeight="700" textAnchor="middle">ニューラルネットワークの学習原理：順伝播（Forward）→ 損失 L → 誤差逆伝播（Backprop / AdamW）</text>

            {/* Input nodes */}
            {[140, 162, 184].map((cy, i) => (
              <circle key={`in-${i}`} cx="85" cy={cy} r="7" fill="#38bdf8" />
            ))}
            <text x="85" y="130" fill="#94a3b8" fontSize="8.5" textAnchor="middle">入力 x</text>

            {/* Hidden 1 */}
            {[136, 154, 172, 190].map((cy, i) => (
              <circle key={`h1-${i}`} cx="220" cy={cy} r="7" fill="#c084fc" />
            ))}
            <text x="220" y="128" fill="#94a3b8" fontSize="8.5" textAnchor="middle">隠れ層1 (LN+SiLU)</text>

            {/* Hidden 2 */}
            {[140, 162, 184].map((cy, i) => (
              <circle key={`h2-${i}`} cx="355" cy={cy} r="7" fill="#c084fc" />
            ))}
            <text x="355" y="128" fill="#94a3b8" fontSize="8.5" textAnchor="middle">隠れ層2 (+ResNet)</text>

            {/* Output */}
            <circle cx="480" cy="162" r="9" fill="#34d399" />
            <text x="480" y="144" fill="#34d399" fontSize="9" textAnchor="middle">予測 ŷ</text>

            {/* Connections */}
            <line x1="92" y1="140" x2="213" y2="136" stroke="#475569" />
            <line x1="92" y1="162" x2="213" y2="154" stroke="#475569" />
            <line x1="92" y1="184" x2="213" y2="172" stroke="#475569" />
            <line x1="92" y1="162" x2="213" y2="190" stroke="#475569" />
            <line x1="227" y1="136" x2="348" y2="140" stroke="#475569" />
            <line x1="227" y1="154" x2="348" y2="162" stroke="#475569" />
            <line x1="227" y1="172" x2="348" y2="184" stroke="#475569" />
            <line x1="362" y1="140" x2="471" y2="162" stroke="#475569" />
            <line x1="362" y1="162" x2="471" y2="162" stroke="#475569" />
            <line x1="362" y1="184" x2="471" y2="162" stroke="#475569" />
            {/* Skip connection */}
            <path d="M 220 130 Q 287 116 355 132" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" />

            {/* Loss box & Backprop arrow */}
            <rect x="520" y="142" width="124" height="40" rx="8" fill="#1e293b" stroke="#fbbf24" />
            <text x="582" y="159" fill="#fbbf24" fontSize="9.5" fontWeight="700" textAnchor="middle">損失 L(ŷ, y)</text>
            <text x="582" y="174" fill="#94a3b8" fontSize="8.5" textAnchor="middle">∂L/∂W を逆伝播</text>
            <line x1="489" y1="162" x2="516" y2="162" stroke="#38bdf8" strokeWidth="1.8" markerEnd={`url(#arrow-${topic})`} />
            <path d="M 520 178 Q 340 202 150 188" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 3" markerEnd={`url(#arrow-am-${topic})`} />
          </>
        )}

        {topic === 'neb' && (
          <>
            {/* Energy barrier curve */}
            <path d="M 40 160 Q 110 185 170 155 Q 250 42 340 42 Q 430 42 500 148 Q 560 175 635 135" fill="none" stroke="#38bdf8" strokeWidth="2.8" />
            {/* Spring-connected images */}
            {[
              { x: 112, y: 168, c: '#34d399', lbl: '反応物 R₀' },
              { x: 190, y: 132, c: '#94a3b8', lbl: '' },
              { x: 256, y: 74, c: '#94a3b8', lbl: '' },
              { x: 340, y: 42, c: '#fb7185', lbl: '遷移状態 TS (CI)' },
              { x: 422, y: 76, c: '#94a3b8', lbl: '' },
              { x: 492, y: 140, c: '#94a3b8', lbl: '' },
              { x: 562, y: 158, c: '#34d399', lbl: '生成物 R_N' },
            ].map((pt, i) => (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r={pt.c === '#fb7185' ? 8 : 5.5} fill={pt.c} stroke="#fff" strokeWidth="1.3" />
                {pt.lbl && (
                  <text x={pt.x} y={pt.c === '#fb7185' ? 24 : 192} fill={pt.c} fontSize="10" fontWeight="700" textAnchor="middle">
                    {pt.lbl}
                  </text>
                )}
              </g>
            ))}
            {/* Barrier arrow */}
            <line x1="340" y1="54" x2="340" y2="166" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="392" y="114" fill="#fbbf24" fontSize="10.2" fontWeight="700">活性化障壁 ΔG‡</text>
            <text x="392" y="130" fill="#cbd5e1" fontSize="9.2">k = κ(k_BT/h)exp(−ΔG‡/RT)</text>
            {/* MetaD Gaussian fill */}
            <path d="M 80 166 Q 112 142 144 166" fill="rgba(192,132,252,0.28)" stroke="#c084fc" strokeWidth="1.4" />
            <text x="112" y="136" fill="#c084fc" fontSize="8.8" textAnchor="middle">MetaD ガウス丘で谷を埋める</text>
          </>
        )}

        {topic === 'cgmd' && (
          <>
            <rect x="20" y="28" width="185" height="106" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="112" y="49" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">全原子 MD (AA-MD)</text>
            {[
              [70, 76], [86, 70], [102, 78], [78, 92], [94, 94], [124, 82], [140, 74], [150, 90], [132, 98],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="5" fill={i % 2 === 0 ? '#38bdf8' : '#e2e8f0'} />
            ))}
            <text x="112" y="122" fill="#94a3b8" fontSize="9" textAnchor="middle">Δt = 1–2 fs ｜ nm・ns 規模</text>

            <line x1="205" y1="81" x2="262" y2="81" stroke="#fbbf24" strokeWidth="2.4" markerEnd={`url(#arrow-am-${topic})`} />
            <text x="234" y="68" fill="#fbbf24" fontSize="9.2" fontWeight="700" textAnchor="middle">4:1 写像</text>
            <text x="234" y="100" fill="#94a3b8" fontSize="8.4" textAnchor="middle">Martini / MS-CG</text>

            <rect x="268" y="28" width="185" height="106" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="360" y="49" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">粗視化ビーズ (CG-MD / DPD)</text>
            <circle cx="326" cy="84" r="16" fill="rgba(52,211,153,0.28)" stroke="#34d399" strokeWidth="2" />
            <circle cx="386" cy="84" r="16" fill="rgba(251,191,36,0.28)" stroke="#fbbf24" strokeWidth="2" />
            <line x1="342" y1="84" x2="370" y2="84" stroke="#e2e8f0" strokeWidth="2.2" />
            <text x="360" y="122" fill="#34d399" fontSize="9" textAnchor="middle">Δt = 20–40 fs ｜ 100 nm・μs〜ms</text>

            <line x1="453" y1="81" x2="485" y2="81" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="490" y="28" width="172" height="106" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="576" y="49" fill="#c084fc" fontSize="10.8" fontWeight="700" textAnchor="middle">メソスケール自己集合</text>
            <text x="576" y="72" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・脂質二分子膜・膜タンパク質</text>
            <text x="576" y="90" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・ブロック共重合体相分離</text>
            <text x="576" y="108" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・ミセル・液滴界面張力</text>

            <rect x="42" y="152" width="596" height="44" rx="9" fill="rgba(244,63,94,0.12)" stroke="#fb7185" />
            <text x="340" y="178" fill="#fecdd3" fontSize="9.6" textAnchor="middle">注意点（Noid 2013）：自由度削減でエントロピーが有効ポテンシャルへ移るため「温度移植性・圧力代表性」と 4× 実効時間換算に注意</text>
          </>
        )}

        {topic === 'surrogate' && (
          <>
            <rect x="18" y="22" width="166" height="58" rx="9" fill="#0f172a" stroke="#fb7185" strokeWidth="1.8" />
            <text x="101" y="45" fill="#fb7185" fontSize="10.5" fontWeight="700" textAnchor="middle">高忠実度 FEM/CFD</text>
            <text x="101" y="64" fill="#94a3b8" fontSize="9" textAnchor="middle">高精度・1 回数時間〜数日</text>

            <rect x="18" y="96" width="166" height="58" rx="9" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="101" y="119" fill="#cbd5e1" fontSize="10.5" fontWeight="700" textAnchor="middle">低忠実度モデル（粗格子等）</text>
            <text x="101" y="138" fill="#94a3b8" fontSize="9" textAnchor="middle">高速（36〜100×）・バイアスあり</text>

            <line x1="184" y1="51" x2="232" y2="78" stroke="#fb7185" strokeWidth="1.8" markerEnd={`url(#arrow-${topic})`} />
            <line x1="184" y1="125" x2="232" y2="96" stroke="#94a3b8" strokeWidth="1.8" markerEnd={`url(#arrow-${topic})`} />

            <rect x="236" y="24" width="218" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="345" y="47" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">サロゲート / 融合 / 低次元化</text>
            <text x="345" y="68" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・EGO / Co-Kriging / 不偏 MFMC</text>
            <text x="345" y="86" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・PMOR（POD / BT / IRKA / DEIM）</text>
            <text x="345" y="104" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・DeepONet / FNO（ゼロショット超解像）</text>
            <text x="345" y="122" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">・MeshGraphNets（非構造メッシュ GNN）</text>
            <text x="345" y="140" fill="#34d399" fontSize="9" fontWeight="700" textAnchor="middle">推論 10²〜10⁶ 倍高速化！</text>

            <line x1="454" y1="88" x2="492" y2="88" stroke="#34d399" strokeWidth="2" markerEnd={`url(#arrow-em-${topic})`} />

            <rect x="496" y="34" width="166" height="108" rx="10" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="1.8" />
            <text x="579" y="58" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">逆設計 ＆ デジタルツイン</text>
            <text x="579" y="78" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">数千通りの条件を数 ms 探索</text>
            <text x="579" y="96" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">不確実性伝播・リアルタイム制御</text>
            <text x="579" y="120" fill="#fbbf24" fontSize="9.2" fontWeight="700" textAnchor="middle">最適候補 x* を精 FEM 検算</text>

            <path d="M 579 142 L 579 184 L 101 184 L 101 158" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 3" markerEnd={`url(#arrow-am-${topic})`} />
            <text x="340" y="177" fill="#fbbf24" fontSize="9.4" fontWeight="700" textAnchor="middle">高忠実度モデルをループ内に残す（Adaptation / Fusion / Filtering：Peherstorfer 2018）</text>
          </>
        )}

        {topic === 'piml' && (
          <>
            <rect x="18" y="24" width="200" height="114" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="118" y="46" fill="#34d399" fontSize="10.8" fontWeight="700" textAnchor="middle">① ハード制約・保存則埋込み</text>
            <text x="118" y="68" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">Lagaris (1998): Ψ_t = A + F·N</text>
            <text x="118" y="86" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">境界条件を構造的に厳密満足</text>
            <text x="118" y="106" fill="#34d399" fontSize="9.4" textAnchor="middle">HNN (2019): q̇=∂H/∂p, ṗ=−∂H/∂q</text>
            <text x="118" y="124" fill="#94a3b8" fontSize="8.8" textAnchor="middle">エネルギー保存を自動保証</text>

            <rect x="240" y="24" width="200" height="114" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="340" y="46" fill="#38bdf8" fontSize="10.8" fontWeight="700" textAnchor="middle">② ソフト PDE 残差制約 (PINN)</text>
            <text x="340" y="68" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">L = L_data + λ_r L_PDE + λ_b L_BC</text>
            <text x="340" y="86" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">自動微分で支配 PDE 残差を評価</text>
            <text x="340" y="106" fill="#fbbf24" fontSize="9.4" textAnchor="middle">Wang (2021): 勾配適応重み付け</text>
            <text x="340" y="124" fill="#94a3b8" fontSize="8.8" textAnchor="middle">勾配フロー病理を 50〜100 倍改善</text>

            <rect x="462" y="24" width="200" height="114" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="562" y="46" fill="#c084fc" fontSize="10.8" fontWeight="700" textAnchor="middle">③ 支配方程式の自動発見</text>
            <text x="562" y="68" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">SINDy (Brunton 2016)</text>
            <text x="562" y="86" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">Ẋ = Θ(X) Ξ（スパース回帰）</text>
            <text x="562" y="106" fill="#c084fc" fontSize="9.4" textAnchor="middle">候補関数群から真の少数項抽出</text>
            <text x="562" y="124" fill="#94a3b8" fontSize="8.8" textAnchor="middle">解釈可能な記号微分方程式を獲得</text>

            <rect x="42" y="156" width="596" height="42" rx="9" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" />
            <text x="340" y="181" fill="#e2e8f0" fontSize="9.8" textAnchor="middle">真価：疎・ノイズ混じりの観測データ＋部分的な物理知識から「逆問題・データ同化・長期外挿保存」を実現（Cuomo 2022）</text>
          </>
        )}

        {topic === 'mi' && (
          <>
            <rect x="18" y="26" width="144" height="78" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="90" y="48" fill="#38bdf8" fontSize="10.8" fontWeight="700" textAnchor="middle">① 材料 DB / 失敗記録</text>
            <text x="90" y="67" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">Materials Project / ICSD</text>
            <text x="90" y="83" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">実験合成データ（少量）</text>
            <text x="90" y="97" fill="#94a3b8" fontSize="8.5" textAnchor="middle">FAIR・重複/異常値精査</text>

            <line x1="162" y1="65" x2="192" y2="65" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="196" y="26" width="152" height="78" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="272" y="48" fill="#c084fc" fontSize="10.8" fontWeight="700" textAnchor="middle">② 対称不変表現・GNN</text>
            <text x="272" y="67" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">MPNN / CGCNN 結晶グラフ</text>
            <text x="272" y="83" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">SISSO τ / COSMO σ / Magpie</text>
            <text x="272" y="97" fill="#94a3b8" fontSize="8.5" textAnchor="middle">LOCO-CV / Scaffold 検証</text>

            <line x1="348" y1="65" x2="378" y2="65" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="382" y="26" width="134" height="78" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <text x="449" y="48" fill="#fbbf24" fontSize="10.8" fontWeight="700" textAnchor="middle">③ 予測 μ ± σ ＆ 解釈</text>
            <text x="449" y="67" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">GPR / RF アンサンブル</text>
            <text x="449" y="83" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">SHAP / サイト分解</text>
            <text x="449" y="97" fill="#94a3b8" fontSize="8.5" textAnchor="middle">適用領域 (AD) 監視</text>

            <line x1="516" y1="65" x2="546" y2="65" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#arrow-${topic})`} />

            <rect x="550" y="26" width="114" height="78" rx="10" fill="rgba(52,211,153,0.16)" stroke="#34d399" strokeWidth="1.8" />
            <text x="607" y="48" fill="#34d399" fontSize="10.8" fontWeight="700" textAnchor="middle">④ 能動学習提案</text>
            <text x="607" y="68" fill="#e2e8f0" fontSize="9.4" textAnchor="middle">EI / KG / MOCU</text>
            <text x="607" y="84" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">E_hull 準安定選別</text>
            <text x="607" y="98" fill="#34d399" fontSize="8.6" textAnchor="middle">次実験・DFT 決定</text>

            <path d="M 607 104 L 607 156 L 90 156 L 90 108" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="5 3" markerEnd={`url(#arrow-em-${topic})`} />
            <text x="348" y="148" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">自律閉ループ：ロボット合成・DFT 計算の結果を DB へ追加学習し最少回数で新材料を発見</text>
            <text x="348" y="182" fill="#94a3b8" fontSize="9" textAnchor="middle">実証例：BaTiO₃ 605,000 候補の 0.01%（初期 61 点）から 20 回の新規合成中 9 回記録更新（Lookman et al., 2019）</text>
          </>
        )}
      </svg>

      <div className="text-secondary" style={{ fontSize: '0.82rem' }}>
        {meta.caption}
      </div>
    </div>
  );
};
