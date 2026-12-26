import React from 'react';
import { useShowDiagrams } from './LevelSwitcher';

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

const CAPTIONS: Record<SectionDiagramId, string> = {
  'dft-wave-to-density': 'イメージ図：3N 次元へ指数爆発する多体波動関数 Ψ から、電子数が増えても常に 3 次元の電子密度 n(x, y, z) への次元圧縮',
  'dft-hk-ks': 'イメージ図：Hohenberg–Kohn の 1 対 1 対応と、Kohn–Sham 仮想非相互作用系への置き換え（多体効果はすべて V_xc に集約）',
  'md-lj-potential': 'イメージ図：Lennard-Jones ポテンシャル U(r)（近距離の急峻な斥力壁 r⁻¹²・安定谷底 r_m・遠距離引力 r⁻⁶）と力 F = −dU/dr',
  'md-symplectic': 'イメージ図：陽的オイラー法（位相空間が外へ発散）vs 速度 Verlet 法（シンプレクティック性により軌道・エネルギーが長期安定）',
  'mc-metropolis-uphill': 'イメージ図：下り坂だけ進むと偽の局所谷で停止するが、Metropolis 確率 exp(−ΔE/k_BT) の登坂許容で障壁を越え真の安定谷へ到達',
  'mc-detailed-balance': 'イメージ図：詳細釣り合い条件（i→j と j→i の確率流の均衡）および GCMC における化学ポテンシャル貯蔵槽との粒子出し入れ',
  'cosmo-surface-match': 'イメージ図：導体遮蔽電荷 σ の表面接触パズル（極性補完 σ+σ\'≈0 と水素結合ドナー/アクセプタ対合による溶解性決定）',
  'mlip-scaling-tradeoff': 'イメージ図：計算精度と原子数スケーリングの壁を突破する MLIP（DFT 並みの精度 × 古典 MD 並みの O(N) 計算速度）',
  'mlip-equivariance': 'イメージ図：E(3) 等変性の意味（分子を回転するとエネルギー E は不変、力ベクトル F_i も同じ角度だけ厳密に回転）',
  'fem-cfd-boundary': 'イメージ図：管内層流の放物線プロファイル vs 乱流の急峻な壁面境界層（壁面付近の境界層メッシュ細分化が必須な理由）',
  'fem-mw-penetration': 'イメージ図：マイクロ波の浸透深さ D_p による指数減衰と、温度依存誘電損失 ε"(T) が引き起こす熱暴走フィードバック',
  'fem-weak-mesh': 'イメージ図：1 次要素（P1：折れ線近似・勾配一定）vs 2 次要素（P2：曲線近似・勾配精度 O(h²)）による解と勾配の再現差',
  'ml-overfit-biasvar': 'イメージ図：未学習（高バイアス）→ 最適汎化 → 過学習（高バリアンス）の推移とテスト誤差 U 字曲線',
  'ml-svm-kernel': 'イメージ図：SVM の最大マージン超平面（サポートベクター）と、非線形分離を可能にする高次元へのカーネルトリック写像',
  'ml-bagging-vs-boosting': 'イメージ図：バギング（ランダムフォレスト：独立並列平均で分散低減）vs ブースティング（GBDT：残差を直列修正しバイアス低減）',
  'ml-cv-leak': 'イメージ図：データリークを防ぐ Pipeline 内前処理と、ハイパラ調整（内側）× 最終評価（外側）を分離する Nested CV',
  'ml-nn-resnet-norm': 'イメージ図：BatchNorm（バッチ方向）vs LayerNorm（特徴方向）の違いと、勾配消失を防ぐ ResNet 残差接続（+1 高速道路）',
  'mi-bo-loop': 'イメージ図：ガウス過程の予測平均 μ(x) ± 不確実性 2σ(x) から獲得関数（EI / UCB）で「活用と探索」を両立する自律実験ループ',
  'surr-doe-active': 'イメージ図：次元の呪いを招く格子サーチ vs 空間充填 LHS（ラテン超方格）と、最適候補 x* の高忠実度 FEM 最終検算ループ',
  'surr-multifidelity-pod': 'イメージ図：粗モデル＋少数精モデルの Co-Kriging 融合と、POD-ROM における拡散支配（急減）vs 移流支配（緩慢）の特異値減衰差',
  'neb-ci-vs-metad': 'イメージ図：CI-NEB（最高点のみばね力を外し接線力を反転して鞍点頂上へ登る）vs メタダイナミクス（ガウス丘で谷を埋めて脱出）',
  'cgmd-mapping-smoothing': 'イメージ図：ギザギザな全原子ポテンシャル地形を 4:1 ビーズ粗視化で平滑化し、時間刻みを 2 fs → 20–40 fs へ跳躍させる仕組み',
  'piml-hard-vs-soft': 'イメージ図：Lagaris ハード境界制約（境界誤差ゼロ保証）vs ソフトペナルティ PINN の勾配不均衡と Wang 適応重み付け',
  'math-opt-landscape': 'イメージ図：細長い谷での最急降下ジグザグ vs BFGS 曲率直線収束、および多峰性地形での焼きなまし法（SA）の障壁越え',
};

export const SectionConceptDiagram: React.FC<SectionConceptDiagramProps> = ({ id }) => {
  const showDiagrams = useShowDiagrams();
  if (!showDiagrams) return null;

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
        aria-label={CAPTIONS[id]}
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
            <text x="146" y="37" fill="#fb7185" fontSize="11" fontWeight="700" textAnchor="middle">多体波動関数 Ψ(r₁, r₂, …, r_N)</text>
            <text x="146" y="56" fill="#fecdd3" fontSize="10" textAnchor="middle">変数＝ 3N 次元（電子ごとに 3 座標）</text>
            <rect x="34" y="68" width="224" height="24" rx="5" fill="rgba(244,63,94,0.16)" />
            <text x="146" y="84" fill="#e2e8f0" fontSize="9.3" textAnchor="middle">水 1 分子 (N=10): 30 次元 → 10³⁰ 格子点！</text>
            <rect x="34" y="98" width="224" height="24" rx="5" fill="rgba(244,63,94,0.24)" />
            <text x="146" y="114" fill="#fda4af" fontSize="9.3" textAnchor="middle">鉄原子 1 個 (N=26): 78 次元 → 保存不可能</text>
            <text x="146" y="138" fill="#94a3b8" fontSize="8.8" textAnchor="middle">電子数 N に対してメモリが指数爆発（次元の壁）</text>

            <line x1="278" y1="82" x2="346" y2="82" stroke="#34d399" strokeWidth="2.6" markerEnd={`url(#sarr-em-${id})`} />
            <text x="312" y="68" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">DFT の転換</text>
            <text x="312" y="102" fill="#94a3b8" fontSize="8.5" textAnchor="middle">Hohenberg–Kohn</text>

            <rect x="352" y="16" width="270" height="132" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="487" y="37" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">電子密度分布 n(x, y, z)</text>
            <text x="487" y="56" fill="#a7f3d0" fontSize="10" textAnchor="middle">変数＝ 常に 3 次元のみ！（電子数 N に無関係）</text>
            {/* 3D cloud illustration */}
            <ellipse cx="458" cy="96" rx="46" ry="24" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="1.4" />
            <ellipse cx="458" cy="96" rx="22" ry="12" fill="rgba(52,211,153,0.45)" />
            <circle cx="458" cy="96" r="4.5" fill="#fbbf24" />
            <text x="556" y="90" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">水でも鉄でも</text>
            <text x="556" y="105" fill="#34d399" fontSize="9.6" fontWeight="700" textAnchor="middle">3D の雲 1 枚</text>
            <text x="487" y="138" fill="#94a3b8" fontSize="8.8" textAnchor="middle">基底状態の全エネルギー E[n] が一意に決定！</text>
          </>
        )}

        {id === 'dft-hk-ks' && (
          <>
            <rect x="20" y="24" width="185" height="114" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="112" y="46" fill="#fb7185" fontSize="10.5" fontWeight="700" textAnchor="middle">現実の相互作用多体系</text>
            <circle cx="80" cy="84" r="7" fill="#38bdf8" />
            <circle cx="144" cy="78" r="7" fill="#38bdf8" />
            <circle cx="112" cy="110" r="7" fill="#38bdf8" />
            <line x1="87" y1="84" x2="137" y2="78" stroke="#fb7185" strokeDasharray="3 2" />
            <line x1="84" y1="90" x2="108" y2="105" stroke="#fb7185" strokeDasharray="3 2" />
            <line x1="140" y1="84" x2="117" y2="105" stroke="#fb7185" strokeDasharray="3 2" />
            <text x="112" y="130" fill="#94a3b8" fontSize="8.6" textAnchor="middle">電子同士が複雑に絡み合い直解不可</text>

            <line x1="205" y1="81" x2="262" y2="81" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="234" y="64" fill="#34d399" fontSize="9" fontWeight="700" textAnchor="middle">同じ密度 n(r)</text>
            <text x="234" y="100" fill="#94a3b8" fontSize="8.3" textAnchor="middle">Kohn–Sham 写像</text>

            <rect x="268" y="24" width="190" height="114" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="363" y="46" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">仮想「非相互作用」電子系</text>
            <circle cx="322" cy="88" r="7" fill="#34d399" />
            <circle cx="363" cy="88" r="7" fill="#34d399" />
            <circle cx="404" cy="88" r="7" fill="#34d399" />
            <text x="363" y="116" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">独立 1 電子方程式 H_KS φ_i = ε_i φ_i</text>
            <text x="363" y="131" fill="#94a3b8" fontSize="8.5" textAnchor="middle">厳密に解ける！</text>

            <line x1="458" y1="81" x2="486" y2="81" stroke="#fbbf24" strokeWidth="2" markerEnd={`url(#sarr-am-${id})`} />

            <rect x="490" y="24" width="132" height="114" rx="10" fill="rgba(251,191,36,0.14)" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="556" y="48" fill="#fbbf24" fontSize="10.2" fontWeight="700" textAnchor="middle">未知の多体効果</text>
            <text x="556" y="74" fill="#f8fafc" fontSize="11.5" fontWeight="700" textAnchor="middle">E_xc[n]</text>
            <text x="556" y="96" fill="#e2e8f0" fontSize="8.8" textAnchor="middle">すべて交換相関汎関数</text>
            <text x="556" y="111" fill="#e2e8f0" fontSize="8.8" textAnchor="middle">（PBE / B3LYP 等）</text>
            <text x="556" y="126" fill="#fbbf24" fontSize="8.8" textAnchor="middle">に集約して近似！</text>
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
            <text x="176" y="79" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">最安定距離 r_m = 2^(1/6)σ</text>
            <text x="218" y="146" fill="#34d399" fontSize="9">井戸深さ −ε（F = 0）</text>
            {/* Repulsion & Attraction annotations */}
            <text x="86" y="42" fill="#fb7185" fontSize="9.8" fontWeight="700">強い斥力 r⁻¹²</text>
            <text x="86" y="56" fill="#fda4af" fontSize="8.6">F &gt; 0（押し返す）</text>
            <text x="390" y="114" fill="#fbbf24" fontSize="9.8" fontWeight="700">穏やかな分散引力 −r⁻⁶</text>
            <text x="390" y="129" fill="#fde68a" fontSize="8.6">F &lt; 0（引き合う）</text>
            <text x="28" y="30" fill="#94a3b8" fontSize="9">U(r)</text>
            <text x="580" y="102" fill="#94a3b8" fontSize="9">距離 r</text>
          </>
        )}

        {id === 'md-symplectic' && (
          <>
            <rect x="20" y="18" width="286" height="130" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="163" y="38" fill="#fb7185" fontSize="10.5" fontWeight="700" textAnchor="middle">陽的オイラー法（非シンプレクティック）</text>
            <path d="M 163 92 m -14 0 a 14 14 0 1 1 28 0 a 19 19 0 1 1 -38 0 a 25 25 0 1 1 50 0 a 32 32 0 1 1 -64 0" fill="none" stroke="#fb7185" strokeWidth="1.8" />
            <text x="163" y="139" fill="#fda4af" fontSize="9" textAnchor="middle">位相空間 (q, p) で外へ渦巻き → エネルギー発散</text>

            <rect x="334" y="18" width="286" height="130" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="477" y="38" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">速度 Verlet 法（シンプレクティック積分）</text>
            <ellipse cx="477" cy="88" rx="46" ry="30" fill="rgba(52,211,153,0.12)" stroke="#34d399" strokeWidth="2.4" />
            <circle cx="523" cy="88" r="4.5" fill="#fbbf24" />
            <text x="477" y="139" fill="#a7f3d0" fontSize="9" textAnchor="middle">閉軌道を保持 → 長時間 MD でもエネルギードリフトなし</text>
          </>
        )}

        {id === 'mc-metropolis-uphill' && (
          <>
            <path d="M 30 100 Q 95 45 160 112 Q 210 142 260 108 Q 315 48 370 96 Q 430 155 510 132 Q 565 114 610 55" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
            {/* Local min */}
            <circle cx="205" cy="126" r="6" fill="#fb7185" />
            <text x="205" y="148" fill="#fb7185" fontSize="9.2" fontWeight="700" textAnchor="middle">偽の局所谷（下り専用だと停止）</text>
            {/* Uphill jump arc */}
            <path d="M 212 120 Q 308 18 446 130" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="5 3" markerEnd={`url(#sarr-am-${id})`} />
            <text x="335" y="34" fill="#fbbf24" fontSize="9.8" fontWeight="700" textAnchor="middle">確率 exp(−ΔE / k_B T) で登坂を許容！</text>
            {/* Global min */}
            <circle cx="458" cy="138" r="7" fill="#34d399" stroke="#fff" strokeWidth="1.4" />
            <text x="475" y="156" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">真の最安定谷（平衡分布）</text>
          </>
        )}

        {id === 'mc-detailed-balance' && (
          <>
            <rect x="24" y="32" width="122" height="62" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="85" y="57" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">状態 i</text>
            <text x="85" y="77" fill="#94a3b8" fontSize="9.2" textAnchor="middle">確率 P(i)</text>

            <line x1="146" y1="50" x2="240" y2="50" stroke="#34d399" strokeWidth="2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="193" y="42" fill="#34d399" fontSize="9" textAnchor="middle">P(i)·W(i→j)</text>
            <line x1="244" y1="76" x2="150" y2="76" stroke="#fbbf24" strokeWidth="2" markerEnd={`url(#sarr-am-${id})`} />
            <text x="193" y="94" fill="#fbbf24" fontSize="9" textAnchor="middle">P(j)·W(j→i)</text>

            <rect x="244" y="32" width="122" height="62" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.8" />
            <text x="305" y="57" fill="#c084fc" fontSize="11" fontWeight="700" textAnchor="middle">状態 j</text>
            <text x="305" y="77" fill="#94a3b8" fontSize="9.2" textAnchor="middle">確率 P(j)</text>
            <text x="195" y="132" fill="#e2e8f0" fontSize="9.5" fontWeight="700" textAnchor="middle">詳細釣り合い：往復の確率流が一致 → 不変平衡</text>

            <rect x="406" y="22" width="214" height="122" rx="10" fill="rgba(52,211,153,0.12)" stroke="#34d399" strokeWidth="1.6" />
            <text x="513" y="45" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">GCMC（μVT アンサンブル）</text>
            <text x="513" y="68" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">ガス貯蔵槽（化学ポテンシャル μ）</text>
            <text x="513" y="90" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">⇅ 分子の直接「挿入 / 削除」</text>
            <text x="513" y="112" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">MOF / ゼオライト細孔（N が変動）</text>
            <text x="513" y="131" fill="#94a3b8" fontSize="8.5" textAnchor="middle">拡散待ちなしで吸着等温線を算出</text>
          </>
        )}

        {id === 'cosmo-surface-match' && (
          <>
            <rect x="22" y="22" width="275" height="120" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="160" y="43" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">よく溶ける組合せ（極性補完：σ + σ&apos; ≈ 0）</text>
            <circle cx="110" cy="88" r="26" fill="rgba(56,189,248,0.24)" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="164" cy="88" r="26" fill="rgba(244,63,94,0.24)" stroke="#fb7185" strokeWidth="2" />
            <text x="110" y="92" fill="#bae6fd" fontSize="9.5" fontWeight="700" textAnchor="middle">σ = −0.015</text>
            <text x="164" y="92" fill="#fecdd3" fontSize="9.5" fontWeight="700" textAnchor="middle">σ&apos; = +0.015</text>
            <text x="160" y="130" fill="#a7f3d0" fontSize="9" textAnchor="middle">H-供与 × H-受容がピタリと対合 → E_misfit 最小＋水素結合！</text>

            <rect x="332" y="22" width="286" height="120" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="475" y="43" fill="#fb7185" fontSize="10.5" fontWeight="700" textAnchor="middle">溶けにくい組合せ（水 × 油：σ + σ&apos; ≠ 0）</text>
            <circle cx="430" cy="88" r="26" fill="rgba(244,63,94,0.24)" stroke="#fb7185" strokeWidth="2" />
            <circle cx="512" cy="88" r="26" fill="rgba(148,163,184,0.2)" stroke="#94a3b8" strokeWidth="2" />
            <text x="430" y="92" fill="#fecdd3" fontSize="9.5" fontWeight="700" textAnchor="middle">極性 σ = +0.015</text>
            <text x="512" y="92" fill="#cbd5e1" fontSize="9.5" fontWeight="700" textAnchor="middle">非極性 σ&apos; ≈ 0</text>
            <text x="475" y="130" fill="#fda4af" fontSize="9" textAnchor="middle">電荷が打ち消せず E_misfit 大 → 活量係数 γ 増大・相分離</text>
          </>
        )}

        {id === 'mlip-scaling-tradeoff' && (
          <>
            <line x1="64" y1="20" x2="64" y2="136" stroke="#475569" strokeWidth="1.5" />
            <line x1="64" y1="136" x2="600" y2="136" stroke="#475569" strokeWidth="1.5" />
            <text x="26" y="80" fill="#94a3b8" fontSize="9.5" transform="rotate(-90 26 80)" textAnchor="middle">物理精度（量子精度）↑</text>
            <text x="330" y="155" fill="#94a3b8" fontSize="9.5" textAnchor="middle">扱える原子数・時間スケール（計算速度）→</text>

            {/* DFT */}
            <rect x="86" y="26" width="136" height="44" rx="8" fill="rgba(192,132,252,0.2)" stroke="#c084fc" strokeWidth="1.6" />
            <text x="154" y="45" fill="#c084fc" fontSize="10.2" fontWeight="700" textAnchor="middle">DFT / AIMD</text>
            <text x="154" y="61" fill="#e2e8f0" fontSize="8.6" textAnchor="middle">超高精度だが O(N³)・数百原子</text>

            {/* Classical FF */}
            <rect x="430" y="86" width="154" height="42" rx="8" fill="rgba(148,163,184,0.16)" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="507" y="104" fill="#cbd5e1" fontSize="10" fontWeight="700" textAnchor="middle">古典力場 MD (LJ/AMBER)</text>
            <text x="507" y="119" fill="#94a3b8" fontSize="8.5" textAnchor="middle">超高速 O(N)・結合開裂は困難</text>

            {/* MLIP breakthrough */}
            <line x1="224" y1="48" x2="404" y2="48" stroke="#34d399" strokeWidth="2.4" strokeDasharray="5 3" markerEnd={`url(#sarr-em-${id})`} />
            <rect x="410" y="22" width="182" height="52" rx="10" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="2.2" />
            <text x="501" y="43" fill="#34d399" fontSize="11" fontWeight="700" textAnchor="middle">MLIP (MACE / NequIP)</text>
            <text x="501" y="61" fill="#f8fafc" fontSize="9" textAnchor="middle">DFT 精度 × O(N) 速度（10⁴〜10⁶×）</text>
          </>
        )}

        {id === 'mlip-equivariance' && (
          <>
            <rect x="24" y="20" width="235" height="124" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="141" y="40" fill="#38bdf8" fontSize="10.5" fontWeight="700" textAnchor="middle">元の分子配置 R</text>
            <circle cx="112" cy="92" r="9" fill="#fb7185" />
            <circle cx="154" cy="74" r="7" fill="#e2e8f0" />
            <circle cx="154" cy="110" r="7" fill="#e2e8f0" />
            <line x1="120" y1="88" x2="147" y2="77" stroke="#94a3b8" strokeWidth="2" />
            <line x1="120" y1="96" x2="147" y2="107" stroke="#94a3b8" strokeWidth="2" />
            <line x1="154" y1="74" x2="196" y2="62" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="196" y="55" fill="#34d399" fontSize="9.5" fontWeight="700">力 F</text>
            <text x="141" y="134" fill="#fbbf24" fontSize="9.5" textAnchor="middle">エネルギー E = −76.4 eV</text>

            <line x1="264" y1="82" x2="352" y2="82" stroke="#c084fc" strokeWidth="2.2" markerEnd={`url(#sarr-${id})`} />
            <text x="308" y="68" fill="#c084fc" fontSize="9.5" fontWeight="700" textAnchor="middle">90° 回転 Q</text>
            <text x="308" y="100" fill="#94a3b8" fontSize="8.5" textAnchor="middle">E(3) 等変保証</text>

            <rect x="358" y="20" width="258" height="124" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="487" y="40" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">回転後の配置 Q·R</text>
            <circle cx="487" cy="70" r="9" fill="#fb7185" />
            <circle cx="468" cy="104" r="7" fill="#e2e8f0" />
            <circle cx="506" cy="104" r="7" fill="#e2e8f0" />
            <line x1="482" y1="78" x2="471" y2="98" stroke="#94a3b8" strokeWidth="2" />
            <line x1="492" y1="78" x2="503" y2="98" stroke="#94a3b8" strokeWidth="2" />
            <line x1="506" y1="104" x2="520" y2="132" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="556" y="124" fill="#34d399" fontSize="9.5" fontWeight="700">力 Q·F（同回転）</text>
            <text x="424" y="134" fill="#fbbf24" fontSize="9.5" textAnchor="middle">E = −76.4 eV（完全不変）</text>
          </>
        )}

        {id === 'fem-cfd-boundary' && (
          <>
            <rect x="20" y="22" width="286" height="120" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="163" y="41" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">層流（低 Re：ポアズイユ放物線）</text>
            <line x1="44" y1="54" x2="282" y2="54" stroke="#64748b" strokeWidth="2.5" />
            <line x1="44" y1="126" x2="282" y2="126" stroke="#64748b" strokeWidth="2.5" />
            <path d="M 90 54 Q 245 90 90 126" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.2" />
            {[66, 78, 90, 102, 114].map((y) => {
              const d = (y - 90) / 36;
              const len = Math.max(12, (1 - d * d) * 82);
              return <line key={y} x1="90" y1={y} x2={90 + len} y2={y} stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#sarr-${id})`} />;
            })}

            <rect x="334" y="22" width="286" height="120" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="477" y="41" fill="#fbbf24" fontSize="10.2" fontWeight="700" textAnchor="middle">乱流（高 Re：壁面境界層が極めて急峻）</text>
            <line x1="358" y1="54" x2="596" y2="54" stroke="#64748b" strokeWidth="2.5" />
            <line x1="358" y1="126" x2="596" y2="126" stroke="#64748b" strokeWidth="2.5" />
            {/* Thin boundary mesh band */}
            <rect x="358" y="55" width="238" height="10" fill="rgba(251,191,36,0.22)" />
            <rect x="358" y="115" width="238" height="10" fill="rgba(251,191,36,0.22)" />
            <path d="M 404 54 C 460 56 496 64 496 90 C 496 116 460 124 404 126" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" strokeWidth="2.2" />
            <text x="536" y="92" fill="#fde68a" fontSize="8.8" textAnchor="middle">壁面に薄い</text>
            <text x="536" y="105" fill="#fde68a" fontSize="8.8" textAnchor="middle">境界層メッシュ必須</text>
          </>
        )}

        {id === 'fem-mw-penetration' && (
          <>
            <rect x="20" y="20" width="320" height="124" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="180" y="39" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">マイクロ波の浸透深さ D_p（指数減衰）</text>
            <path d="M 46 58 Q 100 62 150 96 Q 210 124 316 130" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
            <path d="M 46 95 Q 58 60 70 95 Q 82 122 94 95 Q 106 74 118 95 Q 130 112 142 95 Q 154 84 166 95 Q 178 104 190 95" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="150" y1="54" x2="150" y2="134" stroke="#34d399" strokeDasharray="4 3" />
            <text x="156" y="72" fill="#34d399" fontSize="9" fontWeight="700">x = D_p（強度 1/e ≈ 37%）</text>
            <text x="180" y="140" fill="#94a3b8" fontSize="8.5" textAnchor="middle">tan δ が大きいほど表面集中加熱（D_p が短い）</text>

            <rect x="358" y="20" width="262" height="124" rx="10" fill="rgba(244,63,94,0.12)" stroke="#fb7185" strokeWidth="1.6" />
            <text x="489" y="42" fill="#fb7185" fontSize="10.5" fontWeight="700" textAnchor="middle">双方向強連成：熱暴走ループ</text>
            <text x="489" y="68" fill="#f8fafc" fontSize="9.8" textAnchor="middle">温度 T 上昇 → 誘電損失 ε&quot;(T) 増大</text>
            <text x="489" y="92" fill="#fbbf24" fontSize="9.8" fontWeight="700" textAnchor="middle">↓ 発熱 Q = ½ωε₀ε&quot;|E|² 急増</text>
            <text x="489" y="116" fill="#fda4af" fontSize="9.8" textAnchor="middle">局所ホットスポット発生 → さらなる T↑</text>
          </>
        )}

        {id === 'fem-weak-mesh' && (
          <>
            <rect x="20" y="20" width="286" height="124" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="163" y="40" fill="#cbd5e1" fontSize="10.2" fontWeight="700" textAnchor="middle">1 次要素（P1：折れ線・誤差 O(h²)）</text>
            <path d="M 48 118 Q 163 40 278 118" fill="none" stroke="#64748b" strokeDasharray="4 3" strokeWidth="1.6" />
            <polyline points="48,118 163,79 278,118" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
            {[48, 163, 278].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? 79 : 118} r="4.5" fill="#fbbf24" />)}
            <text x="163" y="136" fill="#94a3b8" fontSize="8.8" textAnchor="middle">要素内の勾配（応力・熱流束）が階段状にカクつく</text>

            <rect x="334" y="20" width="286" height="124" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="477" y="40" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">2 次要素（P2：放物線・誤差 O(h³)）</text>
            <path d="M 362 118 Q 477 40 592 118" fill="none" stroke="#34d399" strokeWidth="2.6" />
            {[
              [362, 118], [419, 88], [477, 79], [534, 88], [592, 118],
            ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#34d399" />)}
            <text x="477" y="136" fill="#a7f3d0" fontSize="8.8" textAnchor="middle">中点節点により曲面も勾配も高精度（実務標準）</text>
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
            <text x="175" y="64" fill="#fbbf24" fontSize="10" fontWeight="700" textAnchor="middle">未学習（高バイアス）</text>
            <text x="325" y="18" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">最適汎化スイートスポット</text>
            <text x="485" y="64" fill="#fb7185" fontSize="10" fontWeight="700" textAnchor="middle">過学習（高バリアンス）</text>
            <text x="530" y="118" fill="#38bdf8" fontSize="9.2">訓練誤差 ↓</text>
            <text x="515" y="38" fill="#fb7185" fontSize="9.2">テスト誤差 ↑</text>
            <text x="325" y="152" fill="#94a3b8" fontSize="9.2" textAnchor="middle">モデルの複雑度（多項式次数・木の深さ・パラメータ数）→</text>
          </>
        )}

        {id === 'ml-svm-kernel' && (
          <>
            <rect x="20" y="18" width="278" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="159" y="37" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">最大マージン超平面 ＆ サポートベクター</text>
            <line x1="70" y1="132" x2="245" y2="48" stroke="#34d399" strokeWidth="2.4" />
            <line x1="56" y1="114" x2="215" y2="38" stroke="#64748b" strokeDasharray="4 3" />
            <line x1="88" y1="142" x2="262" y2="60" stroke="#64748b" strokeDasharray="4 3" />
            <circle cx="115" cy="86" r="6" fill="#38bdf8" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="195" cy="92" r="6" fill="#fb7185" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="85" cy="64" r="5" fill="#38bdf8" />
            <circle cx="225" cy="116" r="5" fill="#fb7185" />
            <text x="160" y="138" fill="#fbbf24" fontSize="8.8" textAnchor="middle">黄枠点（サポートベクター）だけが境界を決定</text>

            <line x1="302" y1="82" x2="342" y2="82" stroke="#c084fc" strokeWidth="2.2" markerEnd={`url(#sarr-${id})`} />

            <rect x="346" y="18" width="274" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="483" y="37" fill="#c084fc" fontSize="10.2" fontWeight="700" textAnchor="middle">カーネルトリック（高次元へ持ち上げ）</text>
            <circle cx="420" cy="92" r="30" fill="none" stroke="#fb7185" strokeWidth="2" />
            <circle cx="420" cy="92" r="12" fill="rgba(56,189,248,0.4)" stroke="#38bdf8" strokeWidth="2" />
            <text x="420" y="135" fill="#94a3b8" fontSize="8.4" textAnchor="middle">2D では直線分離不可</text>
            <text x="476" y="94" fill="#c084fc" fontSize="12" fontWeight="700">⇒</text>
            <path d="M 505 112 Q 555 46 605 112" fill="none" stroke="#fb7185" strokeWidth="2" />
            <line x1="500" y1="84" x2="608" y2="84" stroke="#34d399" strokeWidth="2.2" />
            <circle cx="555" cy="68" r="5" fill="#38bdf8" />
            <text x="555" y="135" fill="#34d399" fontSize="8.4" textAnchor="middle">3D 平面で一刀両断！</text>
          </>
        )}

        {id === 'ml-bagging-vs-boosting' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="163" y="38" fill="#34d399" fontSize="10.4" fontWeight="700" textAnchor="middle">バギング（ランダムフォレスト：並列）</text>
            {[75, 163, 251].map((x, i) => (
              <g key={i}>
                <rect x={x - 32} y="54" width="64" height="32" rx="6" fill="#1e293b" stroke="#34d399" />
                <text x={x} y="74" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">木 {i + 1}</text>
                <line x1={x} y1="86" x2="163" y2="110" stroke="#34d399" strokeWidth="1.4" />
              </g>
            ))}
            <rect x="106" y="110" width="114" height="24" rx="6" fill="rgba(52,211,153,0.22)" stroke="#34d399" />
            <text x="163" y="126" fill="#f8fafc" fontSize="9.2" fontWeight="700" textAnchor="middle">多数決 / 平均（ノイズ強）</text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="477" y="38" fill="#fbbf24" fontSize="10.4" fontWeight="700" textAnchor="middle">ブースティング（GBDT：直列リレー）</text>
            {[384, 477, 570].map((x, i) => (
              <g key={i}>
                <rect x={x - 34} y="60" width="68" height="36" rx="6" fill="#1e293b" stroke="#fbbf24" />
                <text x={x} y="76" fill="#fbbf24" fontSize="9" fontWeight="700" textAnchor="middle">木 {i + 1}</text>
                <text x={x} y="90" fill="#cbd5e1" fontSize="8" textAnchor="middle">{i === 0 ? '初期予測' : `残差${i}修正`}</text>
                {i < 2 && <line x1={x + 34} y1="78" x2={x + 56} y2="78" stroke="#fbbf24" strokeWidth="1.8" markerEnd={`url(#sarr-am-${id})`} />}
              </g>
            ))}
            <text x="477" y="128" fill="#fde68a" fontSize="9.2" textAnchor="middle">ŷ = f₁ + ηf₂ + ηf₃ + …（表形式最強クラスの精度）</text>
          </>
        )}

        {id === 'ml-cv-leak' && (
          <>
            <rect x="20" y="18" width="335" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="187" y="37" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">5-Fold 交差検証（各折で検証役を交代）</text>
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
            <text x="187" y="141" fill="#94a3b8" fontSize="8.6" textAnchor="middle">青＝訓練折（Pipeline 内で標準化）｜ 黄＝検証折（平均スコア評価）</text>

            <rect x="372" y="18" width="248" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="496" y="38" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">Nested CV（入れ子検証）</text>
            <rect x="390" y="50" width="212" height="78" rx="8" fill="rgba(52,211,153,0.10)" stroke="#34d399" />
            <text x="496" y="66" fill="#34d399" fontSize="9" fontWeight="700" textAnchor="middle">外側ループ：真の汎化テスト</text>
            <rect x="408" y="76" width="176" height="42" rx="6" fill="rgba(192,132,252,0.18)" stroke="#c084fc" />
            <text x="496" y="94" fill="#c084fc" fontSize="9" fontWeight="700" textAnchor="middle">内側ループ：ハイパラ探索</text>
            <text x="496" y="110" fill="#cbd5e1" fontSize="8.2" textAnchor="middle">（テスト情報リークを完全遮断）</text>
          </>
        )}

        {id === 'ml-nn-resnet-norm' && (
          <>
            <rect x="20" y="18" width="290" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="165" y="37" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">BatchNorm vs LayerNorm（正規化軸の違い）</text>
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
            <text x="235" y="72" fill="#38bdf8" fontSize="8.8" fontWeight="700">縦(青): BatchNorm</text>
            <text x="235" y="86" fill="#94a3b8" fontSize="8">CNN 画像向け</text>
            <text x="235" y="108" fill="#c084fc" fontSize="8.8" fontWeight="700">横(紫): LayerNorm</text>
            <text x="235" y="122" fill="#94a3b8" fontSize="8">Transformer/GNN 標準</text>

            <rect x="328" y="18" width="292" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="474" y="37" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">ResNet 残差接続（勾配消失を防ぐ高速道路）</text>
            <rect x="348" y="76" width="46" height="28" rx="6" fill="#1e293b" stroke="#38bdf8" />
            <text x="371" y="94" fill="#e2e8f0" fontSize="9.5" textAnchor="middle">h^(l)</text>
            <rect x="424" y="76" width="84" height="28" rx="6" fill="#1e293b" stroke="#c084fc" />
            <text x="466" y="94" fill="#c084fc" fontSize="9.2" textAnchor="middle">F(h^(l); θ)</text>
            <circle cx="536" cy="90" r="13" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="1.8" />
            <text x="536" y="94" fill="#34d399" fontSize="13" fontWeight="700" textAnchor="middle">+</text>
            <line x1="394" y1="90" x2="420" y2="90" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#sarr-${id})`} />
            <line x1="508" y1="90" x2="520" y2="90" stroke="#38bdf8" strokeWidth="1.6" markerEnd={`url(#sarr-${id})`} />
            <path d="M 371 76 L 371 54 L 536 54 L 536 74" fill="none" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />
            <text x="454" y="49" fill="#34d399" fontSize="8.8" fontWeight="700" textAnchor="middle">恒等ショートカット（逆伝播勾配 +1 直通）</text>
            <line x1="549" y1="90" x2="588" y2="90" stroke="#34d399" strokeWidth="1.8" markerEnd={`url(#sarr-em-${id})`} />
            <text x="474" y="134" fill="#a7f3d0" fontSize="8.8" textAnchor="middle">数十〜数百層でも勾配が潰れず学習可能！</text>
          </>
        )}

        {id === 'mi-bo-loop' && (
          <>
            <path d="M 30 112 Q 110 52 190 95 Q 290 132 390 46 Q 480 86 585 98" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
            <path d="M 30 98 Q 110 42 190 80 Q 290 96 390 18 Q 480 56 585 70 L 585 124 Q 480 114 390 76 Q 290 152 190 110 Q 110 64 30 124 Z" fill="rgba(56,189,248,0.18)" />
            <circle cx="115" cy="70" r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.2" />
            <circle cx="195" cy="94" r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.2" />
            <line x1="390" y1="18" x2="390" y2="144" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
            <text x="155" y="142" fill="#fbbf24" fontSize="9.2" textAnchor="middle">既知の局所ピーク付近（σ小）</text>
            <text x="390" y="155" fill="#34d399" fontSize="9.8" fontWeight="700" textAnchor="middle">EI / UCB が選ぶ次実験点 x_next（高 μ ＆ 高 σ）</text>
          </>
        )}

        {id === 'surr-doe-active' && (
          <>
            <rect x="20" y="18" width="165" height="128" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
            <text x="102" y="37" fill="#cbd5e1" fontSize="9.8" fontWeight="700" textAnchor="middle">格子サーチ（次元爆発）</text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => <circle key={`${r}-${c}`} cx={62 + c * 40} cy={60 + r * 30} r="4.5" fill="#94a3b8" />)
            )}
            <text x="102" y="138" fill="#94a3b8" fontSize="8.4" textAnchor="middle">軸射影が重複し無駄が多い</text>

            <rect x="204" y="18" width="165" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="286" y="37" fill="#34d399" fontSize="9.8" fontWeight="700" textAnchor="middle">空間充填 LHS（標準 DOE）</text>
            {[
              [230, 118], [258, 62], [286, 98], [314, 52], [342, 82],
            ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#34d399" />)}
            <text x="286" y="138" fill="#a7f3d0" fontSize="8.4" textAnchor="middle">各軸へ均等射影・少数点で網羅</text>

            <line x1="369" y1="82" x2="402" y2="82" stroke="#38bdf8" strokeWidth="2" markerEnd={`url(#sarr-${id})`} />

            <rect x="406" y="18" width="214" height="128" rx="10" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="513" y="40" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">アクティブ・サロゲート検算</text>
            <text x="513" y="66" fill="#e2e8f0" fontSize="9.2" textAnchor="middle">① サロゲートで 0.001 秒逆設計 → x*</text>
            <text x="513" y="90" fill="#fbbf24" fontSize="9.2" fontWeight="700" textAnchor="middle">② 必ず本物の精 FEM で 1 回検算！</text>
            <text x="513" y="114" fill="#34d399" fontSize="9.2" textAnchor="middle">③ 誤差大なら x* を追加学習し反復</text>
          </>
        )}

        {id === 'surr-multifidelity-pod' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="163" y="38" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">Co-Kriging：z₂(x) = ρ z₁(x) + δ₂(x)</text>
            <path d="M 42 110 Q 110 74 175 102 Q 230 120 284 74" fill="none" stroke="#64748b" strokeDasharray="4 3" strokeWidth="1.8" />
            <path d="M 42 102 Q 110 52 175 88 Q 230 112 284 52" fill="none" stroke="#34d399" strokeWidth="2.5" />
            {[56, 130, 212, 274].map((x, i) => <circle key={i} cx={x} cy={[92, 68, 102, 58][i]} r="4.5" fill="#fbbf24" stroke="#fff" />)}
            <text x="163" y="136" fill="#a7f3d0" fontSize="8.6" textAnchor="middle">多数の粗計算（灰）＋少数精計算（黄）で高精度復元</text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="477" y="38" fill="#c084fc" fontSize="10.2" fontWeight="700" textAnchor="middle">POD 特異値減衰：拡散支配 vs 移流支配</text>
            <path d="M 366 56 Q 386 116 450 124 L 594 126" fill="none" stroke="#34d399" strokeWidth="2.4" />
            <path d="M 366 56 Q 460 72 594 114" fill="none" stroke="#fb7185" strokeWidth="2.4" strokeDasharray="5 3" />
            <text x="415" y="114" fill="#34d399" fontSize="8.8" fontWeight="700">拡散型（r=3 で 99.9%）</text>
            <text x="530" y="76" fill="#fb7185" fontSize="8.8" fontWeight="700">移流型（Kolmogorov 壁）</text>
            <text x="477" y="140" fill="#94a3b8" fontSize="8.4" textAnchor="middle">モード数 r →</text>
          </>
        )}

        {id === 'neb-ci-vs-metad' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.6" />
            <text x="163" y="38" fill="#fb7185" fontSize="10.2" fontWeight="700" textAnchor="middle">CI-NEB：最高イメージの鞍点登り</text>
            <path d="M 42 124 Q 163 40 284 124" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="132" cy="86" r="6" fill="#fb7185" stroke="#fff" strokeWidth="1.3" />
            <line x1="138" y1="82" x2="162" y2="66" stroke="#fbbf24" strokeWidth="2.2" markerEnd={`url(#sarr-am-${id})`} />
            <text x="163" y="136" fill="#fda4af" fontSize="8.6" textAnchor="middle">ばね力を切り接線力を反転 → 厳密 1 次鞍点へ収束</text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="477" y="38" fill="#c084fc" fontSize="10.2" fontWeight="700" textAnchor="middle">メタダイナミクス：ガウス丘で谷を埋める</text>
            <path d="M 356 70 Q 416 138 477 72 Q 538 134 598 70" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M 380 100 Q 416 74 452 100 Q 416 124 380 100" fill="rgba(192,132,252,0.34)" stroke="#c084fc" />
            <text x="477" y="136" fill="#e9d5ff" fontSize="8.6" textAnchor="middle">履歴バイアス V_G(s,t) を積み上げ自律脱出 → −V_G ≈ F(s)</text>
          </>
        )}

        {id === 'cgmd-mapping-smoothing' && (
          <>
            <rect x="20" y="18" width="280" height="128" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="160" y="38" fill="#38bdf8" fontSize="10.2" fontWeight="700" textAnchor="middle">全原子 MD のギザギザな地形</text>
            <path d="M 40 105 L 55 82 L 70 112 L 88 74 L 106 106 L 125 60 L 145 96 L 164 56 L 184 94 L 204 68 L 224 108 L 246 80 L 272 102" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="160" y="136" fill="#94a3b8" fontSize="8.6" textAnchor="middle">微小な結合振動の山谷が多く Δt = 1–2 fs 制限</text>

            <line x1="304" y1="82" x2="342" y2="82" stroke="#34d399" strokeWidth="2.2" markerEnd={`url(#sarr-em-${id})`} />

            <rect x="346" y="18" width="274" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="483" y="38" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">粗視化 MD の平滑化地形（4:1 ビーズ）</text>
            <path d="M 366 104 Q 430 62 483 84 Q 540 106 598 86" fill="none" stroke="#34d399" strokeWidth="2.8" />
            <text x="483" y="136" fill="#a7f3d0" fontSize="8.6" textAnchor="middle">高速振動消去＋摩擦減 → Δt = 20–40 fs ＆ 4× 実効高速化</text>
          </>
        )}

        {id === 'piml-hard-vs-soft' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
            <text x="163" y="38" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">Lagaris ハード境界制約（BC 誤差 ≡ 0）</text>
            <text x="163" y="68" fill="#f8fafc" fontSize="10.5" fontWeight="700" textAnchor="middle">Ψ_t(x) = A(x) + x(1−x)·N(x, p)</text>
            <text x="163" y="96" fill="#a7f3d0" fontSize="9.2" textAnchor="middle">x = 0, 1 で NN 項が厳密にゼロ化</text>
            <text x="163" y="118" fill="#94a3b8" fontSize="8.8" textAnchor="middle">制約なし最適化へ帰着（単純形状で最高精度）</text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
            <text x="477" y="38" fill="#fbbf24" fontSize="10.2" fontWeight="700" textAnchor="middle">ソフト制約 PINN ＆ Wang 勾配均衡</text>
            <rect x="368" y="58" width="180" height="16" rx="4" fill="#fb7185" />
            <text x="372" y="54" fill="#fda4af" fontSize="8.5">|∇L_PDE|（巨大すぎて境界を圧倒）</text>
            <rect x="368" y="94" width="28" height="16" rx="4" fill="#38bdf8" />
            <rect x="402" y="94" width="146" height="16" rx="4" fill="rgba(52,211,153,0.45)" stroke="#34d399" strokeDasharray="3 2" />
            <text x="372" y="90" fill="#bae6fd" fontSize="8.5">λ̂·|∇L_BC|（適応重み λ̂ で均衡化 → 50〜100× 改善）</text>
          </>
        )}

        {id === 'math-opt-landscape' && (
          <>
            <rect x="20" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
            <text x="163" y="37" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">細長い谷：SD ジグザグ vs BFGS 直線収束</text>
            <ellipse cx="163" cy="88" rx="110" ry="26" fill="none" stroke="#334155" strokeDasharray="3 3" />
            <ellipse cx="163" cy="88" rx="64" ry="14" fill="none" stroke="#334155" strokeDasharray="3 3" />
            <polyline points="66,74 102,102 128,76 148,96 163,88" fill="none" stroke="#94a3b8" strokeWidth="1.8" />
            <path d="M 66 74 Q 112 86 163 88" fill="none" stroke="#34d399" strokeWidth="2.6" markerEnd={`url(#sarr-em-${id})`} />
            <circle cx="163" cy="88" r="4.5" fill="#34d399" />
            <text x="163" y="136" fill="#a7f3d0" fontSize="8.6" textAnchor="middle">灰＝SD（ジグザグ減速）｜ 緑＝BFGS（曲率学習で一気収束）</text>

            <rect x="334" y="18" width="286" height="128" rx="10" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
            <text x="477" y="37" fill="#c084fc" fontSize="10.2" fontWeight="700" textAnchor="middle">多峰性地形：勾配法 vs 焼きなまし法 (SA)</text>
            <path d="M 356 80 Q 406 130 456 86 Q 510 44 556 126 Q 584 110 604 68" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="406" cy="112" r="5" fill="#fb7185" />
            <path d="M 412 108 Q 486 24 552 120" fill="none" stroke="#c084fc" strokeWidth="2.2" strokeDasharray="4 3" markerEnd={`url(#sarr-${id})`} />
            <circle cx="556" cy="126" r="6" fill="#34d399" />
            <text x="477" y="140" fill="#e9d5ff" fontSize="8.5" textAnchor="middle">赤＝勾配法は局所谷停止 ｜ 紫＝SA は高温ジャンプで大域到達</text>
          </>
        )}
      </svg>
      <figcaption className="text-muted" style={{ fontSize: '0.76rem', marginTop: 6 }}>
        {CAPTIONS[id]}
      </figcaption>
    </figure>
  );
};
