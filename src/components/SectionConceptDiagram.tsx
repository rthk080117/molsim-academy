import React from 'react';
import { useShowDiagrams } from './LevelSwitcher';
import { useLanguage } from '../i18n/LanguageContext';

export type SectionDiagramId =
  | 'dft-wave-to-density'
  | 'dft-hk-ks'
  | 'md-lj-potential'
  | 'md-symplectic'
  | 'mc-metropolis-uphill'
  | 'mc-detailed-balance'
  | 'cosmo-surface-match'
  | 'mlip-scaling-tradeoff'
  | 'mlip-equivariance'
  | 'fem-cfd-boundary'
  | 'fem-mw-penetration'
  | 'fem-weak-mesh'
  | 'ml-overfit-biasvar'
  | 'ml-svm-kernel'
  | 'ml-bagging-vs-boosting'
  | 'ml-cv-leak'
  | 'ml-nn-resnet-norm'
  | 'mi-bo-loop'
  | 'surr-doe-active'
  | 'surr-multifidelity-pod'
  | 'neb-ci-vs-metad'
  | 'cgmd-mapping-smoothing'
  | 'piml-hard-vs-soft'
  | 'math-opt-landscape';

interface SectionConceptDiagramProps {
  id: SectionDiagramId;
}

const CAPTIONS: Record<SectionDiagramId, { ja: string; en: string }> = {
  'dft-wave-to-density': {
    ja: 'イメージ図：3N 次元へ指数爆発する多体波動関数 Ψ から、電子数が増えても常に 3 次元の電子密度 n(x, y, z) への次元圧縮',
    en: 'Diagram: Dimensionality reduction from the exponentially scaling 3N-dimensional wavefunction Ψ to the always-3D electron density n(x, y, z).',
  },
  'dft-hk-ks': {
    ja: 'イメージ図：Hohenberg–Kohn の 1 対 1 対応と、Kohn–Sham 仮想非相互作用系への置き換え（多体効果はすべて V_xc に集約）',
    en: 'Diagram: Hohenberg–Kohn one-to-one mapping and the Kohn–Sham fictitious non-interacting system (all many-body effects collected into V_xc).',
  },
  'md-lj-potential': {
    ja: 'イメージ図：Lennard-Jones ポテンシャル U(r)（近距離の急峻な斥力壁 r⁻¹²・安定谷底 r_m・遠距離引力 r⁻⁶）と力 F = −dU/dr',
    en: 'Diagram: Lennard-Jones potential U(r) showing steep short-range repulsion r⁻¹², equilibrium minimum r_m, long-range attraction −r⁻⁶, and force F = −dU/dr.',
  },
  'md-symplectic': {
    ja: 'イメージ図：陽的オイラー法（位相空間が外へ発散）vs 速度 Verlet 法（シンプレクティック性により軌道・エネルギーが長期安定）',
    en: 'Diagram: Explicit Euler (phase-space trajectory spirals outward) vs. Velocity Verlet (symplectic integration preserves closed orbits and long-term energy).',
  },
  'mc-metropolis-uphill': {
    ja: 'イメージ図：下り坂だけ進むと偽の局所谷で停止するが、Metropolis 確率 exp(−ΔE/k_BT) の登坂許容で障壁を越え真の安定谷へ到達',
    en: 'Diagram: Downhill-only moves get trapped in local minima, whereas Metropolis uphill acceptance exp(−ΔE/k_BT) crosses barriers to reach equilibrium.',
  },
  'mc-detailed-balance': {
    ja: 'イメージ図：詳細釣り合い条件（i→j と j→i の確率流の均衡）および GCMC における化学ポテンシャル貯蔵槽との粒子出し入れ',
    en: 'Diagram: Detailed balance (equal probability flux between states i and j) and GCMC molecule insertion/deletion with a chemical-potential reservoir.',
  },
  'cosmo-surface-match': {
    ja: 'イメージ図：導体遮蔽電荷 σ の表面接触パズル（極性補完 σ+σ\'≈0 と水素結合ドナー/アクセプタ対合による溶解性決定）',
    en: "Diagram: Surface contact matching of screening charges σ (complementary polarity σ+σ'≈0 and H-bond donor/acceptor pairing govern solubility).",
  },
  'mlip-scaling-tradeoff': {
    ja: 'イメージ図：計算精度と原子数スケーリングの壁を突破する MLIP（DFT 並みの精度 × 古典 MD 並みの O(N) 計算速度）',
    en: 'Diagram: MLIP breaks the accuracy-vs-scale barrier—combining DFT-level quantum accuracy with classical-MD O(N) scaling.',
  },
  'mlip-equivariance': {
    ja: 'イメージ図：E(3) 等変性の意味（分子を回転するとエネルギー E は不変、力ベクトル F_i も同じ角度だけ厳密に回転）',
    en: 'Diagram: Meaning of E(3) equivariance—rotating a molecule leaves energy E invariant while force vectors F_i rotate identically.',
  },
  'fem-cfd-boundary': {
    ja: 'イメージ図：管内層流の放物線プロファイル vs 乱流の急峻な壁面境界層（壁面付近の境界層メッシュ細分化が必須な理由）',
    en: 'Diagram: Parabolic laminar pipe profile vs. steep turbulent wall boundary layer (why wall boundary-layer mesh refinement is essential).',
  },
  'fem-mw-penetration': {
    ja: 'イメージ図：マイクロ波の浸透深さ D_p による指数減衰と、温度依存誘電損失 ε"(T) が引き起こす熱暴走フィードバック',
    en: 'Diagram: Exponential microwave decay governed by penetration depth D_p and thermal-runaway feedback driven by temperature-dependent loss ε"(T).',
  },
  'fem-weak-mesh': {
    ja: 'イメージ図：1 次要素（P1：折れ線近似・勾配一定）vs 2 次要素（P2：曲線近似・勾配精度 O(h²)）による解と勾配の再現差',
    en: 'Diagram: Linear elements (P1: piecewise-linear, constant gradient) vs. quadratic elements (P2: curved interpolation, O(h²) gradient accuracy).',
  },
  'ml-overfit-biasvar': {
    ja: 'イメージ図：未学習（高バイアス）→ 最適汎化 → 過学習（高バリアンス）の推移とテスト誤差 U 字曲線',
    en: 'Diagram: Progression from underfitting (high bias) to optimal generalization to overfitting (high variance) along the U-shaped test error curve.',
  },
  'ml-svm-kernel': {
    ja: 'イメージ図：SVM の最大マージン超平面（サポートベクター）と、非線形分離を可能にする高次元へのカーネルトリック写像',
    en: 'Diagram: SVM maximum-margin hyperplane defined by support vectors and the kernel trick lifting non-linearly separable data into higher dimensions.',
  },
  'ml-bagging-vs-boosting': {
    ja: 'イメージ図：バギング（ランダムフォレスト：独立並列平均で分散低減）vs ブースティング（GBDT：残差を直列修正しバイアス低減）',
    en: 'Diagram: Bagging (Random Forest: parallel averaging to reduce variance) vs. Boosting (GBDT: sequential residual correction to reduce bias).',
  },
  'ml-cv-leak': {
    ja: 'イメージ図：データリークを防ぐ Pipeline 内前処理と、ハイパラ調整（内側）× 最終評価（外側）を分離する Nested CV',
    en: 'Diagram: Leak-free in-pipeline preprocessing in k-Fold CV and Nested CV separating inner hyperparameter tuning from outer generalization testing.',
  },
  'ml-nn-resnet-norm': {
    ja: 'イメージ図：BatchNorm（バッチ方向）vs LayerNorm（特徴方向）の違いと、勾配消失を防ぐ ResNet 残差接続（+1 高速道路）',
    en: 'Diagram: Normalization axes of BatchNorm (across batch) vs. LayerNorm (across features), and ResNet skip connections preventing vanishing gradients.',
  },
  'mi-bo-loop': {
    ja: 'イメージ図：ガウス過程の予測平均 μ(x) ± 不確実性 2σ(x) から獲得関数（EI / UCB）で「活用と探索」を両立する自律実験ループ',
    en: 'Diagram: Balancing exploitation and exploration via acquisition functions (EI / UCB) over Gaussian process predictions μ(x) ± 2σ(x).',
  },
  'surr-doe-active': {
    ja: 'イメージ図：次元の呪いを招く格子サーチ vs 空間充填 LHS（ラテン超方格）と、最適候補 x* の高忠実度 FEM 最終検算ループ',
    en: 'Diagram: Curse-of-dimensionality grid search vs. space-filling Latin Hypercube Sampling (LHS) and high-fidelity FEM verification of candidate x*.',
  },
  'surr-multifidelity-pod': {
    ja: 'イメージ図：粗モデル＋少数精モデルの Co-Kriging 融合と、POD-ROM における拡散支配（急減）vs 移流支配（緩慢）の特異値減衰差',
    en: 'Diagram: Co-Kriging fusion of coarse + sparse fine data, and POD singular-value decay in diffusion-dominated (fast) vs. advection-dominated (slow) regimes.',
  },
  'neb-ci-vs-metad': {
    ja: 'イメージ図：CI-NEB（最高点のみばね力を外し接線力を反転して鞍点頂上へ登る）vs メタダイナミクス（ガウス丘で谷を埋めて脱出）',
    en: 'Diagram: CI-NEB (removing spring force and inverting tangent force on the highest image to climb to the saddle) vs. Metadynamics (filling wells with Gaussians).',
  },
  'cgmd-mapping-smoothing': {
    ja: 'イメージ図：ギザギザな全原子ポテンシャル地形を 4:1 ビーズ粗視化で平滑化し、時間刻みを 2 fs → 20–40 fs へ跳躍させる仕組み',
    en: 'Diagram: Smoothing the rugged all-atom energy landscape via 4:1 bead coarse-graining to jump from Δt = 1–2 fs to 20–40 fs.',
  },
  'piml-hard-vs-soft': {
    ja: 'イメージ図：Lagaris ハード境界制約（境界誤差ゼロ保証）vs ソフトペナルティ PINN の勾配不均衡と Wang 適応重み付け',
    en: "Diagram: Lagaris hard boundary constraints (zero BC error by construction) vs. soft-penalty PINN gradient imbalance fixed by Wang's adaptive weighting.",
  },
  'math-opt-landscape': {
    ja: 'イメージ図：細長い谷での最急降下ジグザグ vs BFGS 曲率直線収束、および多峰性地形での焼きなまし法（SA）の障壁越え',
    en: 'Diagram: Steepest-descent zig-zagging vs. BFGS curvature-aware convergence in narrow valleys, and Simulated Annealing escaping local minima.',
  },
};

export const SectionConceptDiagram: React.FC<SectionConceptDiagramProps> = ({ id }) => {
  const showDiagrams = useShowDiagrams();
  const { isEn, t } = useLanguage();
  if (!showDiagrams) return null;
  const caption = isEn ? CAPTIONS[id].en : CAPTIONS[id].ja;

  return (
    <figure
      style={{
        margin: '12px 0 4px',
        padding: '10px 12px',
        borderRadius: 12,
        background: 'var(--bg-subtle)',
        border: '1px solid var(--border)',
      }}
    >
      <svg
        viewBox="0 0 640 165"
        style={{ width: '100%', height: 'auto', borderRadius: 8, background: '#060b16', display: 'block' }}
        role="img"
        aria-label={caption}
      >
        <defs>
          <marker id={`sarr-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
          </marker>
          <marker id={`sarr-em-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
          <marker id={`sarr-am-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
          </marker>
        </defs>

        {id === 'dft-wave-to-density' && (
          <>
            <rect x="18" y="16" width="256" height="132" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.7" />
            <text x="146" y="37" fill="#fb7185" fontSize={isEn ? '10.4' : '11'} fontWeight="700" textAnchor="middle">
              {t('多体波動関数 Ψ(r₁, r₂, …, r_N)', 'Many-Body Wavefunction Ψ(r₁,…,r_N)')}
            </text>
            <text x="146" y="56" fill="#fecdd3" fontSize={isEn ? '9.3' : '10'} textAnchor="middle">
              {t('変数＝ 3N 次元（電子ごとに 3 座標）', 'Variables = 3N dims (3 coords per e⁻)')}
            </text>
            <rect x="34" y="68" width="224" height="24" rx="5" fill="rgba(244,63,94,0.16)" />
            <text x="146" y="84" fill="#e2e8f0" fontSize={isEn ? '9' : '9.3'} textAnchor="middle">
              {t('水 1 分子 (N=10): 30 次元 → 10³⁰ 格子点！', '1 H₂O (N=10): 30D → 10³⁰ grid pts!')}
            </text>
            <rect x="34" y="98" width="224" height="24" rx="5" fill="rgba(244,63,94,0.24)" />
            <text x="146" y="114" fill="#fda4af" fontSize={isEn ? '9' : '9.3'} textAnchor="middle">
              {t('鉄原子 1 個 (N=26): 78 次元 → 保存不可能', '1 Fe atom (N=26): 78D → Unstorable')}
            </text>
            <text x="146" y="138" fill="#94a3b8" fontSize={isEn ? '8.5' : '8.8'} textAnchor="middle">
              {t('電子数 N に対してメモリが指数爆発（次元の壁）', 'Exponential memory wall in electron count N')}
            </text>

            <line x1="278" y1="82" x2="346" y2="82" stroke="#34d399" strokeWidth="2.6" markerEnd={`url(#sarr-em-${id})`} />
            <text x="312" y="68" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">
              {t('DFT の転換', 'DFT Shift')}
            </text>
            <text x="312" y="102" fill="#94a3b8" fontSize="8.5" textAnchor="middle">Hohenberg–Kohn</text>

            <rect x="352" y="16" width="270" height="132" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="487" y="37" fill="#34d399" fontSize={isEn ? '10.4' : '11'} fontWeight="700" textAnchor="middle">
              {t('電子密度分布 n(x, y, z)', 'Electron Density n(x, y, z)')}
            </text>
            <text x="487" y="56" fill="#a7f3d0" fontSize={isEn ? '9.3' : '10'} textAnchor="middle">
              {t('変数＝ 常に 3 次元のみ！（電子数 N に無関係）', 'Variables = Always 3D! (Independent of N)')}
            </text>
            {/* 3D cloud illustration */}
            <ellipse cx="458" cy="96" rx="46" ry="24" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="1.4" />
            <ellipse cx="458" cy="96" rx="22" ry="12" fill="rgba(52,211,153,0.45)" />
            <circle cx="458" cy="96" r="4.5" fill="#fbbf24" />
            <text x="556" y="90" fill="#e2e8f0" fontSize={isEn ? '8.9' : '9.2'} textAnchor="middle">
              {t('水でも鉄でも', 'H₂O or Fe:')}
            </text>
            <text x="556" y="105" fill="#34d399" fontSize={isEn ? '9.1' : '9.6'} fontWeight="700" textAnchor="middle">
              {t('3D の雲 1 枚', 'Just 1 3D Cloud')}
            </text>
            <text x="487" y="138" fill="#94a3b8" fontSize={isEn ? '8.5' : '8.8'} textAnchor="middle">
              {t('基底状態の全エネルギー E[n] が一意に決定！', 'Uniquely determines ground-state energy E[n]!')}
            </text>
          </>
        )}

        {id === 'dft-hk-ks' && (
          <>
            <rect x="20" y="24" width="185" height="114" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="112" y="46" fill="#fb7185" fontSize={isEn ? '10' : '10.5'} fontWeight="700" textAnchor="middle">
              {t('現実の相互作用多体系', 'Real Interacting System')}
            </text>
            <circle cx="80" cy="84" r="7" fill="#38bdf8" />
            <circle cx="144" cy="78" r="7" fill="#38bdf8" />
            <circle cx="112" cy="110" r="7" fill="#38bdf8" />
            <line x1="87" y1="84" x2="137" y2="78" stroke="#fb7185" strokeDasharray="3 2" />
            <line x1="84" y1="90" x2="108" y2="105" stroke="#fb7185" strokeDasharray="3 2" />
            <line x1="140" y1="84" x2="117" y2="105" stroke="#fb7185" strokeDasharray="3 2" />
            <text x="112" y="130" fill="#94a3b8" fontSize={isEn ? '8.2' : '8.6'} textAnchor="middle">
              {t('電子同士が複雑に絡み合い直解不可', 'Coupled e⁻–e⁻: intractable directly')}
            </text>

            <line x1="205" y1="81" x2="262" y2="81" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="234" y="64" fill="#34d399" fontSize={isEn ? '8.6' : '9'} fontWeight="700" textAnchor="middle">
              {t('同じ密度 n(r)', 'Same n(r)')}
            </text>
            <text x="234" y="100" fill="#94a3b8" fontSize={isEn ? '8' : '8.3'} textAnchor="middle">
              {t('Kohn–Sham 写像', 'KS Mapping')}
            </text>

            <rect x="268" y="24" width="190" height="114" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="363" y="46" fill="#34d399" fontSize={isEn ? '9.8' : '10.5'} fontWeight="700" textAnchor="middle">
              {t('仮想「非相互作用」電子系', 'Fictitious Non-Interacting e⁻')}
            </text>
            <circle cx="322" cy="88" r="7" fill="#34d399" />
            <circle cx="363" cy="88" r="7" fill="#34d399" />
            <circle cx="404" cy="88" r="7" fill="#34d399" />
            <text x="363" y="116" fill="#e2e8f0" fontSize={isEn ? '8.8' : '9.2'} textAnchor="middle">
              {t('独立 1 電子方程式 H_KS φ_i = ε_i φ_i', '1-Electron Eq: H_KS φ_i = ε_i φ_i')}
            </text>
            <text x="363" y="131" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
              {t('厳密に解ける！', 'Exactly solvable!')}
            </text>

            <line x1="458" y1="81" x2="486" y2="81" stroke="#fbbf24" strokeWidth="2" markerEnd={`url(#sarr-am-${id})`} />

            <rect x="490" y="24" width="132" height="114" rx="10" fill="rgba(251,191,36,0.14)" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="556" y="48" fill="#fbbf24" fontSize={isEn ? '9.6' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('未知の多体効果', 'Many-Body Term')}
            </text>
            <text x="556" y="74" fill="#f8fafc" fontSize="11.5" fontWeight="700" textAnchor="middle">E_xc[n]</text>
            <text x="556" y="96" fill="#e2e8f0" fontSize={isEn ? '8.4' : '8.8'} textAnchor="middle">
              {t('すべて交換相関汎関数', 'All collected into')}
            </text>
            <text x="556" y="111" fill="#e2e8f0" fontSize={isEn ? '8.4' : '8.8'} textAnchor="middle">
              {t('（PBE / B3LYP 等）', 'XC functional (PBE,')}
            </text>
            <text x="556" y="126" fill="#fbbf24" fontSize={isEn ? '8.4' : '8.8'} textAnchor="middle">
              {t('に集約して近似！', 'B3LYP, etc.)')}
            </text>
          </>
        )}

        {id === 'md-lj-potential' && (
          <>
            <line x1="56" y1="20" x2="56" y2="142" stroke="#475569" />
            <line x1="56" y1="88" x2="600" y2="88" stroke="#475569" strokeDasharray="4 3" />
            {/* LJ curve */}
            <path d="M 110 18 Q 134 115 170 132 Q 218 142 300 106 Q 420 90 580 88" fill="none" stroke="#38bdf8" strokeWidth="2.8" />
            {/* Minimum point */}
            <circle cx="176" cy="133" r="5.5" fill="#34d399" stroke="#fff" strokeWidth="1.3" />
            <line x1="176" y1="88" x2="176" y2="133" stroke="#34d399" strokeDasharray="3 2" />
            <text x="176" y="79" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">
              {t('最安定距離 r_m = 2^(1/6)σ', 'Equilibrium r_m = 2^(1/6)σ')}
            </text>
            <text x="218" y="146" fill="#34d399" fontSize="9">
              {t('井戸深さ −ε（F = 0）', 'Well depth −ε (F = 0)')}
            </text>
            {/* Repulsion & Attraction annotations */}
            <text x="86" y="42" fill="#fb7185" fontSize="9.8" fontWeight="700">
              {t('強い斥力 r⁻¹²', 'Steep repulsion r⁻¹²')}
            </text>
            <text x="86" y="56" fill="#fda4af" fontSize="8.6">
              {t('F > 0（押し返す）', 'F > 0 (repulsive)')}
            </text>
            <text x="390" y="114" fill="#fbbf24" fontSize="9.8" fontWeight="700">
              {t('穏やかな分散引力 −r⁻⁶', 'Dispersion attraction −r⁻⁶')}
            </text>
            <text x="390" y="129" fill="#fde68a" fontSize="8.6">
              {t('F < 0（引き合う）', 'F < 0 (attractive)')}
            </text>
            <text x="28" y="30" fill="#94a3b8" fontSize="9">U(r)</text>
            <text x="580" y="102" fill="#94a3b8" fontSize="9">
              {t('距離 r', 'Dist. r')}
            </text>
          </>
        )}

        {id === 'md-symplectic' && (
          <>
            <rect x="20" y="18" width="286" height="130" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="163" y="38" fill="#fb7185" fontSize={isEn ? '10' : '10.5'} fontWeight="700" textAnchor="middle">
              {t('陽的オイラー法（非シンプレクティック）', 'Explicit Euler (Non-Symplectic)')}
            </text>
            <path d="M 163 92 m -14 0 a 14 14 0 1 1 28 0 a 19 19 0 1 1 -38 0 a 25 25 0 1 1 50 0 a 32 32 0 1 1 -64 0" fill="none" stroke="#fb7185" strokeWidth="1.8" />
            <text x="163" y="139" fill="#fda4af" fontSize={isEn ? '8.6' : '9'} textAnchor="middle">
              {t('位相空間 (q, p) で外へ渦巻き → エネルギー発散', 'Spirals outward in (q, p) → Energy drifts/explodes')}
            </text>

            <rect x="334" y="18" width="286" height="130" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="477" y="38" fill="#34d399" fontSize={isEn ? '10' : '10.5'} fontWeight="700" textAnchor="middle">
              {t('速度 Verlet 法（シンプレクティック積分）', 'Velocity Verlet (Symplectic Integrator)')}
            </text>
            <ellipse cx="477" cy="88" rx="46" ry="30" fill="rgba(52,211,153,0.12)" stroke="#34d399" strokeWidth="2.4" />
            <circle cx="523" cy="88" r="4.5" fill="#fbbf24" />
            <text x="477" y="139" fill="#a7f3d0" fontSize={isEn ? '8.6' : '9'} textAnchor="middle">
              {t('閉軌道を保持 → 長時間 MD でもエネルギードリフトなし', 'Preserves closed orbits → No long-term energy drift')}
            </text>
          </>
        )}

        {id === 'mc-metropolis-uphill' && (
          <>
            <path d="M 30 100 Q 95 45 160 112 Q 210 142 260 108 Q 315 48 370 96 Q 430 155 510 132 Q 565 114 610 55" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
            {/* Local min */}
            <circle cx="205" cy="126" r="6" fill="#fb7185" />
            <text x="205" y="148" fill="#fb7185" fontSize={isEn ? '8.8' : '9.2'} fontWeight="700" textAnchor="middle">
              {t('偽の局所谷（下り専用だと停止）', 'Local minimum (downhill gets stuck)')}
            </text>
            {/* Uphill jump arc */}
            <path d="M 212 120 Q 308 18 446 130" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="5 3" markerEnd={`url(#sarr-am-${id})`} />
            <text x="335" y="34" fill="#fbbf24" fontSize={isEn ? '9.4' : '9.8'} fontWeight="700" textAnchor="middle">
              {t('確率 exp(−ΔE / k_B T) で登坂を許容！', 'Allow uphill moves with prob exp(−ΔE / k_B T)!')}
            </text>
            {/* Global min */}
            <circle cx="458" cy="138" r="7" fill="#34d399" stroke="#fff" strokeWidth="1.4" />
            <text x="475" y="156" fill="#34d399" fontSize={isEn ? '9.1' : '9.5'} fontWeight="700" textAnchor="middle">
              {t('真の最安定谷（平衡分布）', 'Global minimum (equilibrium)')}
            </text>
          </>
        )}

        {id === 'mc-detailed-balance' && (
          <>
            <rect x="24" y="32" width="122" height="62" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="85" y="57" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">
              {t('状態 i', 'State i')}
            </text>
            <text x="85" y="77" fill="#94a3b8" fontSize="9.2" textAnchor="middle">
              {t('確率 P(i)', 'Prob P(i)')}
            </text>

            <line x1="146" y1="50" x2="240" y2="50" stroke="#34d399" strokeWidth="2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="193" y="42" fill="#34d399" fontSize="9" textAnchor="middle">P(i)·W(i→j)</text>
            <line x1="244" y1="76" x2="150" y2="76" stroke="#fbbf24" strokeWidth="2" markerEnd={`url(#sarr-am-${id})`} />
            <text x="193" y="94" fill="#fbbf24" fontSize="9" textAnchor="middle">P(j)·W(j→i)</text>

            <rect x="244" y="32" width="122" height="62" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="305" y="57" fill="#c084fc" fontSize="11" fontWeight="700" textAnchor="middle">
              {t('状態 j', 'State j')}
            </text>
            <text x="305" y="77" fill="#94a3b8" fontSize="9.2" textAnchor="middle">
              {t('確率 P(j)', 'Prob P(j)')}
            </text>
            <text x="195" y="132" fill="#e2e8f0" fontSize={isEn ? '9.1' : '9.5'} fontWeight="700" textAnchor="middle">
              {t('詳細釣り合い：往復の確率流が一致 → 不変平衡', 'Detailed Balance: Equal fluxes → Stationary eq.')}
            </text>

            <rect x="406" y="22" width="214" height="122" rx="10" fill="rgba(52,211,153,0.12)" stroke="#34d399" strokeWidth="1.6" />
            <text x="513" y="45" fill="#34d399" fontSize={isEn ? '10' : '10.5'} fontWeight="700" textAnchor="middle">
              {t('GCMC（μVT アンサンブル）', 'GCMC (μVT Ensemble)')}
            </text>
            <text x="513" y="68" fill="#e2e8f0" fontSize={isEn ? '8.9' : '9.2'} textAnchor="middle">
              {t('ガス貯蔵槽（化学ポテンシャル μ）', 'Gas Reservoir (Chemical Potential μ)')}
            </text>
            <text x="513" y="90" fill="#fbbf24" fontSize={isEn ? '9.5' : '10'} fontWeight="700" textAnchor="middle">
              {t('⇅ 分子の直接「挿入 / 削除」', '⇅ Direct Insert / Delete Moves')}
            </text>
            <text x="513" y="112" fill="#e2e8f0" fontSize={isEn ? '8.9' : '9.2'} textAnchor="middle">
              {t('MOF / ゼオライト細孔（N が変動）', 'MOF / Zeolite Pores (N fluctuates)')}
            </text>
            <text x="513" y="131" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
              {t('拡散待ちなしで吸着等温線を算出', 'Isotherms without waiting for diffusion')}
            </text>
          </>
        )}

        {id === 'cosmo-surface-match' && (
          <>
            <rect x="22" y="22" width="275" height="120" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="160" y="43" fill="#34d399" fontSize={isEn ? '9.8' : '10.5'} fontWeight="700" textAnchor="middle">
              {t("よく溶ける組合せ（極性補完：σ + σ' ≈ 0）", "Miscible Pair (Complementary: σ + σ' ≈ 0)")}
            </text>
            <circle cx="110" cy="88" r="26" fill="rgba(56,189,248,0.24)" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="164" cy="88" r="26" fill="rgba(244,63,94,0.24)" stroke="#fb7185" strokeWidth="2" />
            <text x="110" y="92" fill="#bae6fd" fontSize="9.5" fontWeight="700" textAnchor="middle">σ = −0.015</text>
            <text x="164" y="92" fill="#fecdd3" fontSize="9.5" fontWeight="700" textAnchor="middle">σ&apos; = +0.015</text>
            <text x="160" y="130" fill="#a7f3d0" fontSize={isEn ? '8.4' : '9'} textAnchor="middle">
              {t('H-供与 × H-受容がピタリと対合 → E_misfit 最小＋水素結合！', 'H-donor × H-acceptor match → Low E_misfit + H-bond!')}
            </text>

            <rect x="332" y="22" width="286" height="120" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="475" y="43" fill="#fb7185" fontSize={isEn ? '9.8' : '10.5'} fontWeight="700" textAnchor="middle">
              {t("溶けにくい組合せ（水 × 油：σ + σ' ≠ 0）", "Immiscible Pair (Water × Oil: σ + σ' ≠ 0)")}
            </text>
            <circle cx="430" cy="88" r="26" fill="rgba(244,63,94,0.24)" stroke="#fb7185" strokeWidth="2" />
            <circle cx="512" cy="88" r="26" fill="rgba(148,163,184,0.2)" stroke="#94a3b8" strokeWidth="2" />
            <text x="430" y="92" fill="#fecdd3" fontSize={isEn ? '8.8' : '9.5'} fontWeight="700" textAnchor="middle">
              {t('極性 σ = +0.015', 'Polar +0.015')}
            </text>
            <text x="512" y="92" fill="#cbd5e1" fontSize={isEn ? '8.8' : '9.5'} fontWeight="700" textAnchor="middle">
              {t("非極性 σ' ≈ 0", "Nonpolar ≈ 0")}
            </text>
            <text x="475" y="130" fill="#fda4af" fontSize={isEn ? '8.4' : '9'} textAnchor="middle">
              {t('電荷が打ち消せず E_misfit 大 → 活量係数 γ 増大・相分離', 'Unmatched charge → High E_misfit → Large γ & phase split')}
            </text>
          </>
        )}

        {id === 'mlip-scaling-tradeoff' && (
          <>
            <line x1="64" y1="20" x2="64" y2="136" stroke="#475569" strokeWidth="1.5" />
            <line x1="64" y1="136" x2="600" y2="136" stroke="#475569" strokeWidth="1.5" />
            <text x="26" y="80" fill="#94a3b8" fontSize="9.5" transform="rotate(-90 26 80)" textAnchor="middle">
              {t('物理精度（量子精度）↑', 'Quantum Accuracy ↑')}
            </text>
            <text x="330" y="155" fill="#94a3b8" fontSize="9.5" textAnchor="middle">
              {t('扱える原子数・時間スケール（計算速度）→', 'System Size & Time Scale (Speed) →')}
            </text>

            {/* DFT */}
            <rect x="86" y="26" width="136" height="44" rx="8" fill="rgba(192,132,252,0.2)" stroke="#c084fc" strokeWidth="1.6" />
            <text x="154" y="45" fill="#c084fc" fontSize="10.2" fontWeight="700" textAnchor="middle">DFT / AIMD</text>
            <text x="154" y="61" fill="#e2e8f0" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('超高精度だが O(N³)・数百原子', 'High acc., O(N³), ~100s atoms')}
            </text>

            {/* Classical FF */}
            <rect x="430" y="86" width="154" height="42" rx="8" fill="rgba(148,163,184,0.16)" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="507" y="104" fill="#cbd5e1" fontSize={isEn ? '9.5' : '10'} fontWeight="700" textAnchor="middle">
              {t('古典力場 MD (LJ/AMBER)', 'Classical MD (LJ/AMBER)')}
            </text>
            <text x="507" y="119" fill="#94a3b8" fontSize={isEn ? '8.2' : '8.5'} textAnchor="middle">
              {t('超高速 O(N)・結合開裂は困難', 'Fast O(N), no bond breaking')}
            </text>

            {/* MLIP breakthrough */}
            <line x1="224" y1="48" x2="404" y2="48" stroke="#34d399" strokeWidth="2.4" strokeDasharray="5 3" markerEnd={`url(#sarr-em-${id})`} />
            <rect x="410" y="22" width="182" height="52" rx="10" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="2.2" />
            <text x="501" y="43" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">MLIP (MACE / NequIP)</text>
            <text x="501" y="61" fill="#f8fafc" fontSize={isEn ? '8.7' : '9'} textAnchor="middle">
              {t('DFT 精度 × O(N) 速度（10⁴〜10⁶×）', 'DFT Acc. × O(N) Speed (10⁴–10⁶×)')}
            </text>
          </>
        )}

        {id === 'mlip-equivariance' && (
          <>
            <rect x="24" y="20" width="235" height="124" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="141" y="40" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">
              {t('元の分子配置 R', 'Original Config R')}
            </text>
            <circle cx="112" cy="92" r="9" fill="#fb7185" />
            <circle cx="154" cy="74" r="7" fill="#e2e8f0" />
            <circle cx="154" cy="110" r="7" fill="#e2e8f0" />
            <line x1="120" y1="88" x2="147" y2="77" stroke="#94a3b8" strokeWidth="2" />
            <line x1="120" y1="96" x2="147" y2="107" stroke="#94a3b8" strokeWidth="2" />
            <line x1="154" y1="74" x2="196" y2="62" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="196" y="55" fill="#34d399" fontSize="9.5" fontWeight="700">
              {t('力 F', 'Force F')}
            </text>
            <text x="141" y="134" fill="#fbbf24" fontSize="9.5" textAnchor="middle">
              {t('エネルギー E = −76.4 eV', 'Energy E = −76.4 eV')}
            </text>

            <line x1="264" y1="82" x2="352" y2="82" stroke="#c084fc" strokeWidth="2.2" markerEnd={`url(#sarr-${id})`} />
            <text x="308" y="68" fill="#c084fc" fontSize="9.5" fontWeight="700" textAnchor="middle">
              {t('90° 回転 Q', 'Rotate 90° (Q)')}
            </text>
            <text x="308" y="100" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
              {t('E(3) 等変保証', 'E(3) Equivariant')}
            </text>

            <rect x="358" y="20" width="258" height="124" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="487" y="40" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">
              {t('回転後の配置 Q·R', 'Rotated Config Q·R')}
            </text>
            <circle cx="487" cy="70" r="9" fill="#fb7185" />
            <circle cx="468" cy="104" r="7" fill="#e2e8f0" />
            <circle cx="506" cy="104" r="7" fill="#e2e8f0" />
            <line x1="482" y1="78" x2="471" y2="98" stroke="#94a3b8" strokeWidth="2" />
            <line x1="492" y1="78" x2="503" y2="98" stroke="#94a3b8" strokeWidth="2" />
            <line x1="506" y1="104" x2="520" y2="132" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x={isEn ? '530' : '556'} y="124" fill="#34d399" fontSize={isEn ? '8.8' : '9.5'} fontWeight="700">
              {t('力 Q·F（同回転）', 'Q·F (rotated)')}
            </text>
            <text x="424" y="134" fill="#fbbf24" fontSize={isEn ? '8.8' : '9.5'} textAnchor="middle">
              {t('E = −76.4 eV（完全不変）', 'E = −76.4 eV (Invariant)')}
            </text>
          </>
        )}

        {id === 'fem-cfd-boundary' && (
          <>
            <rect x="20" y="22" width="286" height="120" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="163" y="41" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('層流（低 Re：ポアズイユ放物線）', 'Laminar (Low Re: Parabolic Poiseuille)')}
            </text>
            <line x1="44" y1="54" x2="282" y2="54" stroke="#64748b" strokeWidth="2.5" />
            <line x1="44" y1="126" x2="282" y2="126" stroke="#64748b" strokeWidth="2.5" />
            <path d="M 90 54 Q 245 90 90 126" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.2" />
            {[66, 78, 90, 102, 114].map((y) => {
              const d = (y - 90) / 36;
              const len = Math.max(12, (1 - d * d) * 82);
              return <line key={y} x1="90" y1={y} x2={90 + len} y2={y} stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#sarr-${id})`} />;
            })}

            <rect x="334" y="22" width="286" height="120" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="477" y="41" fill="#fbbf24" fontSize={isEn ? '9.6' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('乱流（高 Re：壁面境界層が極めて急峻）', 'Turbulent (High Re: Steep Wall Layer)')}
            </text>
            <line x1="358" y1="54" x2="596" y2="54" stroke="#64748b" strokeWidth="2.5" />
            <line x1="358" y1="126" x2="596" y2="126" stroke="#64748b" strokeWidth="2.5" />
            {/* Thin boundary mesh band */}
            <rect x="358" y="55" width="238" height="10" fill="rgba(251,191,36,0.22)" />
            <rect x="358" y="115" width="238" height="10" fill="rgba(251,191,36,0.22)" />
            <path d="M 404 54 C 460 56 496 64 496 90 C 496 116 460 124 404 126" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" strokeWidth="2.2" />
            <text x="540" y="92" fill="#fde68a" fontSize="8.6" textAnchor="middle">
              {t('壁面に薄い', 'Fine wall')}
            </text>
            <text x="540" y="105" fill="#fde68a" fontSize="8.6" textAnchor="middle">
              {t('境界層メッシュ必須', 'boundary mesh')}
            </text>
          </>
        )}

        {id === 'fem-mw-penetration' && (
          <>
            <rect x="20" y="20" width="320" height="124" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="180" y="39" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('マイクロ波の浸透深さ D_p（指数減衰）', 'Microwave Penetration Depth D_p (Decay)')}
            </text>
            <path d="M 46 58 Q 100 62 150 96 Q 210 124 316 130" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
            <path d="M 46 95 Q 58 60 70 95 Q 82 122 94 95 Q 106 74 118 95 Q 130 112 142 95 Q 154 84 166 95 Q 178 104 190 95" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="150" y1="54" x2="150" y2="134" stroke="#34d399" strokeDasharray="4 3" />
            <text x="156" y="72" fill="#34d399" fontSize="9" fontWeight="700">
              {t('x = D_p（強度 1/e ≈ 37%）', 'x = D_p (power 1/e ≈ 37%)')}
            </text>
            <text x="180" y="140" fill="#94a3b8" fontSize={isEn ? '8.2' : '8.5'} textAnchor="middle">
              {t('tan δ が大きいほど表面集中加熱（D_p が短い）', 'Higher tan δ → shallower D_p (surface heating)')}
            </text>

            <rect x="358" y="20" width="262" height="124" rx="10" fill="rgba(244,63,94,0.12)" stroke="#fb7185" strokeWidth="1.6" />
            <text x="489" y="42" fill="#fb7185" fontSize={isEn ? '9.8' : '10.5'} fontWeight="700" textAnchor="middle">
              {t('双方向強連成：熱暴走ループ', 'Two-Way Coupling: Thermal Runaway')}
            </text>
            <text x="489" y="68" fill="#f8fafc" fontSize={isEn ? '9.3' : '9.8'} textAnchor="middle">
              {t('温度 T 上昇 → 誘電損失 ε"(T) 増大', 'Temp T rises → Loss ε"(T) increases')}
            </text>
            <text x="489" y="92" fill="#fbbf24" fontSize={isEn ? '9.3' : '9.8'} fontWeight="700" textAnchor="middle">
              {t('↓ 発熱 Q = ½ωε₀ε"|E|² 急増', '↓ Heat Q = ½ωε₀ε"|E|² surges')}
            </text>
            <text x="489" y="116" fill="#fda4af" fontSize={isEn ? '9.3' : '9.8'} textAnchor="middle">
              {t('局所ホットスポット発生 → さらなる T↑', 'Local hotspot forms → Further T↑')}
            </text>
          </>
        )}

        {id === 'fem-weak-mesh' && (
          <>
            <rect x="20" y="20" width="286" height="124" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="163" y="40" fill="#cbd5e1" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('1 次要素（P1：折れ線・誤差 O(h²)）', 'Linear Element (P1: Piecewise Linear, O(h²))')}
            </text>
            <path d="M 48 118 Q 163 40 278 118" fill="none" stroke="#64748b" strokeDasharray="4 3" strokeWidth="1.6" />
            <polyline points="48,118 163,79 278,118" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
            {[48, 163, 278].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? 79 : 118} r="4.5" fill="#fbbf24" />)}
            <text x="163" y="136" fill="#94a3b8" fontSize={isEn ? '8.5' : '8.8'} textAnchor="middle">
              {t('要素内の勾配（応力・熱流束）が階段状にカクつく', 'Gradients (stress/flux) are piecewise constant')}
            </text>

            <rect x="334" y="20" width="286" height="124" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="477" y="40" fill="#34d399" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('2 次要素（P2：放物線・誤差 O(h³)）', 'Quadratic Element (P2: Parabolic, O(h³))')}
            </text>
            <path d="M 362 118 Q 477 40 592 118" fill="none" stroke="#34d399" strokeWidth="2.6" />
            {[
              [362, 118], [419, 88], [477, 79], [534, 88], [592, 118],
            ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#34d399" />)}
            <text x="477" y="136" fill="#a7f3d0" fontSize={isEn ? '8.5' : '8.8'} textAnchor="middle">
              {t('中点節点により曲面も勾配も高精度（実務標準）', 'Mid-edge nodes capture curves & gradients accurately')}
            </text>
          </>
        )}

        {id === 'ml-overfit-biasvar' && (
          <>
            <line x1="60" y1="20" x2="60" y2="132" stroke="#475569" />
            <line x1="60" y1="132" x2="590" y2="132" stroke="#475569" />
            {/* Train error curve */}
            <path d="M 85 40 Q 250 105 560 124" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
            {/* Test error U-curve */}
            <path d="M 85 34 Q 290 128 330 96 Q 430 78 560 28" fill="none" stroke="#fb7185" strokeWidth="2.8" />
            <line x1="325" y1="22" x2="325" y2="132" stroke="#34d399" strokeDasharray="4 3" strokeWidth="1.8" />
            <text x="175" y="64" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">
              {t('未学習（高バイアス）', 'Underfitting (High Bias)')}
            </text>
            <text x="325" y="18" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">
              {t('最適汎化スイートスポット', 'Optimal Sweet Spot')}
            </text>
            <text x="485" y="64" fill="#fb7185" fontSize="10" fontWeight="700" textAnchor="middle">
              {t('過学習（高バリアンス）', 'Overfitting (High Var.)')}
            </text>
            <text x="530" y="118" fill="#38bdf8" fontSize="9.2">
              {t('訓練誤差 ↓', 'Train Err ↓')}
            </text>
            <text x="515" y="38" fill="#fb7185" fontSize="9.2">
              {t('テスト誤差 ↑', 'Test Err ↑')}
            </text>
            <text x="325" y="152" fill="#94a3b8" fontSize="9.2" textAnchor="middle">
              {t('モデルの複雑度（多項式次数・木の深さ・パラメータ数）→', 'Model Complexity (Polynomial Degree / Tree Depth / Parameters) →')}
            </text>
          </>
        )}

        {id === 'ml-svm-kernel' && (
          <>
            <rect x="20" y="18" width="278" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="159" y="37" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('最大マージン超平面 ＆ サポートベクター', 'Max-Margin Hyperplane & Support Vectors')}
            </text>
            <line x1="70" y1="132" x2="245" y2="48" stroke="#34d399" strokeWidth="2.4" />
            <line x1="56" y1="114" x2="215" y2="38" stroke="#64748b" strokeDasharray="4 3" />
            <line x1="88" y1="142" x2="262" y2="60" stroke="#64748b" strokeDasharray="4 3" />
            <circle cx="115" cy="86" r="6" fill="#38bdf8" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="195" cy="92" r="6" fill="#fb7185" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="85" cy="64" r="5" fill="#38bdf8" />
            <circle cx="225" cy="116" r="5" fill="#fb7185" />
            <text x="160" y="138" fill="#fbbf24" fontSize={isEn ? '8.4' : '8.8'} textAnchor="middle">
              {t('黄枠点（サポートベクター）だけが境界を決定', 'Only ringed points (SVs) determine the boundary')}
            </text>

            <line x1="302" y1="82" x2="342" y2="82" stroke="#c084fc" strokeWidth="2.2" markerEnd={`url(#sarr-${id})`} />

            <rect x="346" y="18" width="274" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="483" y="37" fill="#c084fc" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('カーネルトリック（高次元へ持ち上げ）', 'Kernel Trick (Lift to Higher Dimension)')}
            </text>
            <circle cx="420" cy="92" r="30" fill="none" stroke="#fb7185" strokeWidth="2" />
            <circle cx="420" cy="92" r="12" fill="rgba(56,189,248,0.4)" stroke="#38bdf8" strokeWidth="2" />
            <text x="420" y="135" fill="#94a3b8" fontSize="8.4" textAnchor="middle">
              {t('2D では直線分離不可', 'Non-linear in 2D')}
            </text>
            <text x="476" y="94" fill="#c084fc" fontSize="12" fontWeight="700">⇒</text>
            <path d="M 505 112 Q 555 46 605 112" fill="none" stroke="#fb7185" strokeWidth="2" />
            <line x1="500" y1="84" x2="608" y2="84" stroke="#34d399" strokeWidth="2.2" />
            <circle cx="555" cy="68" r="5" fill="#38bdf8" />
            <text x="555" y="135" fill="#34d399" fontSize="8.4" textAnchor="middle">
              {t('3D 平面で一刀両断！', 'Linearly split in 3D!')}
            </text>
          </>
        )}

        {id === 'ml-bagging-vs-boosting' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="163" y="38" fill="#34d399" fontSize={isEn ? '9.9' : '10.4'} fontWeight="700" textAnchor="middle">
              {t('バギング（ランダムフォレスト：並列）', 'Bagging (Random Forest: Parallel)')}
            </text>
            {[75, 163, 251].map((x, i) => (
              <g key={i}>
                <rect x={x - 32} y="54" width="64" height="32" rx="6" fill="#1e293b" stroke="#34d399" />
                <text x={x} y="74" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">
                  {t(`木 ${i + 1}`, `Tree ${i + 1}`)}
                </text>
                <line x1={x} y1="86" x2="163" y2="110" stroke="#34d399" strokeWidth="1.4" />
              </g>
            ))}
            <rect x="96" y="110" width="134" height="24" rx="6" fill="rgba(52,211,153,0.22)" stroke="#34d399" />
            <text x="163" y="126" fill="#f8fafc" fontSize={isEn ? '8.8' : '9.2'} fontWeight="700" textAnchor="middle">
              {t('多数決 / 平均（ノイズ強）', 'Vote / Avg (Low Variance)')}
            </text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="477" y="38" fill="#fbbf24" fontSize={isEn ? '9.9' : '10.4'} fontWeight="700" textAnchor="middle">
              {t('ブースティング（GBDT：直列リレー）', 'Boosting (GBDT: Sequential Relay)')}
            </text>
            {[384, 477, 570].map((x, i) => (
              <g key={i}>
                <rect x={x - 34} y="60" width="68" height="36" rx="6" fill="#1e293b" stroke="#fbbf24" />
                <text x={x} y="76" fill="#fbbf24" fontSize="9" fontWeight="700" textAnchor="middle">
                  {t(`木 ${i + 1}`, `Tree ${i + 1}`)}
                </text>
                <text x={x} y="90" fill="#cbd5e1" fontSize="8" textAnchor="middle">
                  {i === 0 ? t('初期予測', 'Base Pred') : t(`残差${i}修正`, `Fix Res ${i}`)}
                </text>
                {i < 2 && <line x1={x + 34} y1="78" x2={x + 56} y2="78" stroke="#fbbf24" strokeWidth="1.8" markerEnd={`url(#sarr-am-${id})`} />}
              </g>
            ))}
            <text x="477" y="128" fill="#fde68a" fontSize={isEn ? '8.9' : '9.2'} textAnchor="middle">
              {t('ŷ = f₁ + ηf₂ + ηf₃ + …（表形式最強クラスの精度）', 'ŷ = f₁ + ηf₂ + ηf₃ + … (Top Tabular Accuracy)')}
            </text>
          </>
        )}

        {id === 'ml-cv-leak' && (
          <>
            <rect x="20" y="18" width="335" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="187" y="37" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('5-Fold 交差検証（各折で検証役を交代）', '5-Fold Cross-Validation (Rotating Val Fold)')}
            </text>
            {[0, 1, 2, 3, 4].map((row) => (
              <g key={row}>
                {[0, 1, 2, 3, 4].map((col) => (
                  <rect
                    key={col}
                    x={38 + col * 60}
                    y={48 + row * 17}
                    width="54"
                    height="12"
                    rx="3"
                    fill={row === col ? '#fbbf24' : '#1e3a5f'}
                  />
                ))}
              </g>
            ))}
            <text x="187" y="141" fill="#94a3b8" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('青＝訓練折（Pipeline 内で標準化）｜ 黄＝検証折（平均スコア評価）', 'Blue = Train (scale inside Pipeline) | Yellow = Val (avg score)')}
            </text>

            <rect x="372" y="18" width="248" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="496" y="38" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">
              {t('Nested CV（入れ子検証）', 'Nested CV (Leak-Free Eval)')}
            </text>
            <rect x="390" y="50" width="212" height="78" rx="8" fill="rgba(52,211,153,0.10)" stroke="#34d399" />
            <text x="496" y="66" fill="#34d399" fontSize="9" fontWeight="700" textAnchor="middle">
              {t('外側ループ：真の汎化テスト', 'Outer Loop: Unbiased Test')}
            </text>
            <rect x="408" y="76" width="176" height="42" rx="6" fill="rgba(192,132,252,0.18)" stroke="#c084fc" />
            <text x="496" y="94" fill="#c084fc" fontSize="9" fontWeight="700" textAnchor="middle">
              {t('内側ループ：ハイパラ探索', 'Inner Loop: Hyperparam HPO')}
            </text>
            <text x="496" y="110" fill="#cbd5e1" fontSize="8.2" textAnchor="middle">
              {t('（テスト情報リークを完全遮断）', '(Zero test-set leakage)')}
            </text>
          </>
        )}

        {id === 'ml-nn-resnet-norm' && (
          <>
            <rect x="20" y="18" width="290" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="165" y="37" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('BatchNorm vs LayerNorm（正規化軸の違い）', 'BatchNorm vs LayerNorm (Norm Axis)')}
            </text>
            {/* Grid of Batch x Features */}
            {[0, 1, 2].map((b) =>
              [0, 1, 2, 3].map((f) => (
                <rect
                  key={`${b}-${f}`}
                  x={52 + f * 30}
                  y={52 + b * 22}
                  width="24"
                  height="16"
                  rx="3"
                  fill={f === 0 ? 'rgba(56,189,248,0.45)' : b === 2 ? 'rgba(192,132,252,0.45)' : '#1e293b'}
                  stroke={f === 0 ? '#38bdf8' : b === 2 ? '#c084fc' : '#475569'}
                />
              ))
            )}
            <text x="235" y="72" fill="#38bdf8" fontSize={isEn ? '8.4' : '8.8'} fontWeight="700" textAnchor={isEn ? 'middle' : 'start'}>
              {t('縦(青): BatchNorm', 'Col: BatchNorm')}
            </text>
            <text x="235" y="86" fill="#94a3b8" fontSize="8" textAnchor={isEn ? 'middle' : 'start'}>
              {t('CNN 画像向け', 'CNNs / Vision')}
            </text>
            <text x="235" y="108" fill="#c084fc" fontSize={isEn ? '8.4' : '8.8'} fontWeight="700" textAnchor={isEn ? 'middle' : 'start'}>
              {t('横(紫): LayerNorm', 'Row: LayerNorm')}
            </text>
            <text x="235" y="122" fill="#94a3b8" fontSize="8" textAnchor={isEn ? 'middle' : 'start'}>
              {t('Transformer/GNN 標準', 'Transformers / GNNs')}
            </text>

            <rect x="328" y="18" width="292" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="474" y="37" fill="#34d399" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('ResNet 残差接続（勾配消失を防ぐ高速道路）', 'ResNet Skip Connection (Gradient Highway)')}
            </text>
            <rect x="348" y="76" width="46" height="28" rx="6" fill="#1e293b" stroke="#38bdf8" />
            <text x="371" y="94" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">h^(l)</text>
            <rect x="424" y="76" width="84" height="28" rx="6" fill="#1e293b" stroke="#c084fc" />
            <text x="466" y="94" fill="#c084fc" fontSize="9.2" textAnchor="middle">F(h^(l); θ)</text>
            <circle cx="536" cy="90" r="13" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="1.8" />
            <text x="536" y="94" fill="#34d399" fontSize="13" fontWeight="700" textAnchor="middle">+</text>
            <line x1="394" y1="90" x2="420" y2="90" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#sarr-${id})`} />
            <line x1="508" y1="90" x2="520" y2="90" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#sarr-${id})`} />
            <path d="M 371 76 L 371 54 L 536 54 L 536 74" fill="none" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="454" y="49" fill="#34d399" fontSize={isEn ? '8.4' : '8.8'} fontWeight="700" textAnchor="middle">
              {t('恒等ショートカット（逆伝播勾配 +1 直通）', 'Identity Shortcut (+1 Gradient Pass-Through)')}
            </text>
            <line x1="549" y1="90" x2="588" y2="90" stroke="#34d399" strokeWidth="1.8" markerEnd={`url(#sarr-em-${id})`} />
            <text x="474" y="134" fill="#a7f3d0" fontSize={isEn ? '8.5' : '8.8'} textAnchor="middle">
              {t('数十〜数百層でも勾配が潰れず学習可能！', 'Trains 100s of layers without vanishing gradients!')}
            </text>
          </>
        )}

        {id === 'mi-bo-loop' && (
          <>
            <path d="M 30 112 Q 110 52 190 95 Q 290 132 390 46 Q 480 86 585 98" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
            <path d="M 30 98 Q 110 42 190 80 Q 290 96 390 18 Q 480 56 585 70 L 585 124 Q 480 114 390 76 Q 290 152 190 110 Q 110 64 30 124 Z" fill="rgba(56,189,248,0.18)" />
            <circle cx="115" cy="70" r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.2" />
            <circle cx="195" cy="94" r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.2" />
            <line x1="390" y1="18" x2="390" y2="144" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
            <text x="155" y="142" fill="#fbbf24" fontSize="9.2" textAnchor="middle">
              {t('既知の局所ピーク付近（σ小）', 'Known local peak (small σ)')}
            </text>
            <text x="390" y="155" fill="#34d399" fontSize={isEn ? '9.3' : '9.8'} fontWeight="700" textAnchor="middle">
              {t('EI / UCB が選ぶ次実験点 x_next（高 μ ＆ 高 σ）', 'Next query x_next by EI / UCB (high μ & high σ)')}
            </text>
          </>
        )}

        {id === 'surr-doe-active' && (
          <>
            <rect x="20" y="18" width="165" height="128" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
            <text x="102" y="37" fill="#cbd5e1" fontSize={isEn ? '9.4' : '9.8'} fontWeight="700" textAnchor="middle">
              {t('格子サーチ（次元爆発）', 'Grid Search (Curse of Dim)')}
            </text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => <circle key={`${r}-${c}`} cx={62 + c * 40} cy={60 + r * 30} r="4.5" fill="#94a3b8" />)
            )}
            <text x="102" y="138" fill="#94a3b8" fontSize="8.4" textAnchor="middle">
              {t('軸射影が重複し無駄が多い', 'Redundant axis projections')}
            </text>

            <rect x="204" y="18" width="165" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="286" y="37" fill="#34d399" fontSize={isEn ? '9.4' : '9.8'} fontWeight="700" textAnchor="middle">
              {t('空間充填 LHS（標準 DOE）', 'Space-Filling LHS (DOE)')}
            </text>
            {[
              [230, 118], [258, 62], [286, 98], [314, 52], [342, 82],
            ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#34d399" />)}
            <text x="286" y="138" fill="#a7f3d0" fontSize="8.4" textAnchor="middle">
              {t('各軸へ均等射影・少数点で網羅', 'Uniform projections, few pts')}
            </text>

            <line x1="369" y1="82" x2="402" y2="82" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#sarr-${id})`} />

            <rect x="406" y="18" width="214" height="128" rx="10" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="513" y="40" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('アクティブ・サロゲート検算', 'Active Surrogate Verification')}
            </text>
            <text x="513" y="66" fill="#e2e8f0" fontSize={isEn ? '8.8' : '9.2'} textAnchor="middle">
              {t('① サロゲートで 0.001 秒逆設計 → x*', '① Inverse design in 1 ms → x*')}
            </text>
            <text x="513" y="90" fill="#fbbf24" fontSize={isEn ? '8.8' : '9.2'} fontWeight="700" textAnchor="middle">
              {t('② 必ず本物の精 FEM で 1 回検算！', '② Verify x* with 1 true fine FEM run!')}
            </text>
            <text x="513" y="114" fill="#34d399" fontSize={isEn ? '8.8' : '9.2'} textAnchor="middle">
              {t('③ 誤差大なら x* を追加学習し反復', '③ If error high, append x* & retrain')}
            </text>
          </>
        )}

        {id === 'surr-multifidelity-pod' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="163" y="38" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">
              {t('Co-Kriging：z₂(x) = ρ z₁(x) + δ₂(x)', 'Co-Kriging: z₂(x) = ρ z₁(x) + δ₂(x)')}
            </text>
            <path d="M 42 110 Q 110 74 175 102 Q 230 120 284 74" fill="none" stroke="#64748b" strokeDasharray="4 3" strokeWidth="1.8" />
            <path d="M 42 102 Q 110 52 175 88 Q 230 112 284 52" fill="none" stroke="#34d399" strokeWidth="2.5" />
            {[56, 130, 212, 274].map((x, i) => <circle key={i} cx={x} cy={[92, 68, 102, 58][i]} r="4.5" fill="#fbbf24" stroke="#fff" />)}
            <text x="163" y="136" fill="#a7f3d0" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('多数の粗計算（灰）＋少数精計算（黄）で高精度復元', 'Many coarse (gray) + few fine (yellow) → high accuracy')}
            </text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="477" y="38" fill="#c084fc" fontSize={isEn ? '9.7' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('POD 特異値減衰：拡散支配 vs 移流支配', 'POD Decay: Diffusion vs Advection')}
            </text>
            <path d="M 366 56 Q 386 116 450 124 L 594 126" fill="none" stroke="#34d399" strokeWidth="2.4" />
            <path d="M 366 56 Q 460 72 594 114" fill="none" stroke="#fb7185" strokeWidth="2.4" strokeDasharray="5 3" />
            <text x="415" y="114" fill="#34d399" fontSize="8.6" fontWeight="700">
              {t('拡散型（r=3 で 99.9%）', 'Diffusion (r=3 → 99.9%)')}
            </text>
            <text x={isEn ? '500' : '530'} y="76" fill="#fb7185" fontSize="8.6" fontWeight="700">
              {t('移流型（Kolmogorov 壁）', 'Advection (Kolmogorov)')}
            </text>
            <text x="477" y="140" fill="#94a3b8" fontSize="8.4" textAnchor="middle">
              {t('モード数 r →', 'Modes r →')}
            </text>
          </>
        )}

        {id === 'neb-ci-vs-metad' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="163" y="38" fill="#fb7185" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('CI-NEB：最高イメージの鞍点登り', 'CI-NEB: Highest Image Saddle Climb')}
            </text>
            <path d="M 42 124 Q 163 40 284 124" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="132" cy="86" r="6" fill="#fb7185" stroke="#fff" strokeWidth="1.3" />
            <line x1="138" y1="82" x2="162" y2="66" stroke="#fbbf24" strokeWidth="2.2" markerEnd={`url(#sarr-am-${id})`} />
            <text x="163" y="136" fill="#fda4af" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('ばね力を切り接線力を反転 → 厳密 1 次鞍点へ収束', 'Drop springs & invert tangent force → exact 1st-order TS')}
            </text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="477" y="38" fill="#c084fc" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('メタダイナミクス：ガウス丘で谷を埋める', 'Metadynamics: Fill Wells with Gaussians')}
            </text>
            <path d="M 356 70 Q 416 138 477 72 Q 538 134 598 70" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M 380 100 Q 416 74 452 100 Q 416 124 380 100" fill="rgba(192,132,252,0.34)" stroke="#c084fc" />
            <text x="477" y="136" fill="#e9d5ff" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('履歴バイアス V_G(s,t) を積み上げ自律脱出 → −V_G ≈ F(s)', 'Stack history bias V_G(s,t) to escape → −V_G ≈ F(s)')}
            </text>
          </>
        )}

        {id === 'cgmd-mapping-smoothing' && (
          <>
            <rect x="20" y="18" width="280" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="160" y="38" fill="#38bdf8" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('全原子 MD のギザギザな地形', 'Rugged All-Atom Energy Landscape')}
            </text>
            <path d="M 40 105 L 55 82 L 70 112 L 88 74 L 106 106 L 125 60 L 145 96 L 164 56 L 184 94 L 204 68 L 224 108 L 246 80 L 272 102" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="160" y="136" fill="#94a3b8" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('微小な結合振動の山谷が多く Δt = 1–2 fs 制限', 'Fast bond vibrations limit Δt to 1–2 fs')}
            </text>

            <line x1="304" y1="82" x2="342" y2="82" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />

            <rect x="346" y="18" width="274" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="483" y="38" fill="#34d399" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('粗視化 MD の平滑化地形（4:1 ビーズ）', 'Smoothed CG Landscape (4:1 Beads)')}
            </text>
            <path d="M 366 104 Q 430 62 483 84 Q 540 106 598 86" fill="none" stroke="#34d399" strokeWidth="2.8" />
            <text x="483" y="136" fill="#a7f3d0" fontSize={isEn ? '8.3' : '8.6'} textAnchor="middle">
              {t('高速振動消去＋摩擦減 → Δt = 20–40 fs ＆ 4× 実効高速化', 'No fast modes + less friction → Δt = 20–40 fs & ~4× speedup')}
            </text>
          </>
        )}

        {id === 'piml-hard-vs-soft' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="163" y="38" fill="#34d399" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('Lagaris ハード境界制約（BC 誤差 ≡ 0）', 'Lagaris Hard BC Constraint (BC Err ≡ 0)')}
            </text>
            <text x="163" y="68" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">Ψ_t(x) = A(x) + x(1−x)·N(x, p)</text>
            <text x="163" y="96" fill="#a7f3d0" fontSize={isEn ? '8.9' : '9.2'} textAnchor="middle">
              {t('x = 0, 1 で NN 項が厳密にゼロ化', 'NN term vanishes identically at x = 0, 1')}
            </text>
            <text x="163" y="118" fill="#94a3b8" fontSize={isEn ? '8.4' : '8.8'} textAnchor="middle">
              {t('制約なし最適化へ帰着（単純形状で最高精度）', 'Unconstrained opt. (highest accuracy on simple BCs)')}
            </text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="477" y="38" fill="#fbbf24" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('ソフト制約 PINN ＆ Wang 勾配均衡', 'Soft PINN & Wang Gradient Balancing')}
            </text>
            <rect x="368" y="58" width="180" height="16" rx="4" fill="#fb7185" />
            <text x="372" y="54" fill="#fda4af" fontSize={isEn ? '8.3' : '8.5'}>
              {t('|∇L_PDE|（巨大すぎて境界を圧倒）', '|∇L_PDE| (dominates & starves BC)')}
            </text>
            <rect x="368" y="94" width="28" height="16" rx="4" fill="#38bdf8" />
            <rect x="402" y="94" width="146" height="16" rx="4" fill="rgba(52,211,153,0.45)" stroke="#34d399" strokeDasharray="3 2" />
            <text x="372" y="90" fill="#bae6fd" fontSize={isEn ? '8.2' : '8.5'}>
              {t('λ̂·|∇L_BC|（適応重み λ̂ で均衡化 → 50〜100× 改善）', 'λ̂·|∇L_BC| (adaptive λ̂ balances → 50–100× gain)')}
            </text>
          </>
        )}

        {id === 'math-opt-landscape' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="163" y="37" fill="#34d399" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('細長い谷：SD ジグザグ vs BFGS 直線収束', 'Narrow Valley: SD Zig-Zag vs BFGS Direct')}
            </text>
            <ellipse cx="163" cy="88" rx="110" ry="26" fill="none" stroke="#334155" strokeDasharray="3 3" />
            <ellipse cx="163" cy="88" rx="64" ry="14" fill="none" stroke="#334155" strokeDasharray="3 3" />
            <polyline points="66,74 102,102 128,76 148,96 163,88" fill="none" stroke="#94a3b8" strokeWidth="1.8" />
            <path d="M 66 74 Q 112 86 163 88" fill="none" stroke="#34d399" strokeWidth="2.6" markerEnd={`url(#sarr-em-${id})`} />
            <circle cx="163" cy="88" r="4.5" fill="#34d399" />
            <text x="163" y="136" fill="#a7f3d0" fontSize={isEn ? '8.2' : '8.6'} textAnchor="middle">
              {t('灰＝SD（ジグザグ減速）｜ 緑＝BFGS（曲率学習で一気収束）', 'Gray = SD (zig-zags) | Green = BFGS (curvature-aware)')}
            </text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="477" y="37" fill="#c084fc" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
              {t('多峰性地形：勾配法 vs 焼きなまし法 (SA)', 'Multimodal: Gradient vs Simulated Annealing')}
            </text>
            <path d="M 356 80 Q 406 130 456 86 Q 510 44 556 126 Q 584 110 604 68" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="406" cy="112" r="5" fill="#fb7185" />
            <path d="M 412 108 Q 486 24 552 120" fill="none" stroke="#c084fc" strokeWidth="2.2" strokeDasharray="4 3" markerEnd={`url(#sarr-${id})`} />
            <circle cx="556" cy="126" r="6" fill="#34d399" />
            <text x="477" y="140" fill="#e9d5ff" fontSize={isEn ? '8.2' : '8.5'} textAnchor="middle">
              {t('赤＝勾配法は局所谷停止 ｜ 紫＝SA は高温ジャンプで大域到達', 'Red = Grad trapped locally | Purple = SA jumps to global')}
            </text>
          </>
        )}
      </svg>
      <figcaption className="text-muted" style={{ fontSize: '0.76rem', marginTop: 6 }}>
        {caption}
      </figcaption>
    </figure>
  );
};
