import React from 'react';
import {
  ArrowRight,
  Atom,
  Activity,
  Droplets,
  Cpu,
  History,
  BookOpen,
  Sparkles,
  Layers,
  Waves,
  BrainCircuit,
  AlertTriangle,
} from 'lucide-react';
import { DifficultyLevel, PageId } from '../types';
import { ReferenceList } from '../components/ReferenceList';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';

interface OverviewPageProps {
  level: DifficultyLevel;
  onNavigate: (page: PageId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ level, onNavigate }) => {
  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> Interactive Molecular Simulation Lab
        </div>
        <h1>電子から装置スケール・サロゲートAIまで、マルチスケール計算を体感して学ぶ</h1>
        <p>
          DFT・MD・モンテカルロ法・COSMO-RS / COSMO-SAC・MLIP に加え、
          COMSOL 等の<strong>有限要素法（CFD・マイクロ波加熱）と機械学習サロゲートモデル</strong>の統合までを、
          レベル切替（入門／基礎／発展）とリアルタイム模擬体験で直感的に理解できます。
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
          <button className="btn-primary" onClick={() => onNavigate('md')}>
            <Activity size={16} /> MD体験 <ArrowRight size={15} />
          </button>
          <button
            className="btn-secondary"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.25)' }}
            onClick={() => onNavigate('cosmo')}
          >
            <Droplets size={16} /> COSMO-RS/SAC
          </button>
          <button
            className="btn-secondary"
            style={{ background: 'rgba(20,184,166,0.22)', color: '#ccfbf1', borderColor: 'rgba(45,212,191,0.45)' }}
            onClick={() => onNavigate('fem')}
          >
            <Waves size={16} /> マイクロ波×CFD &amp; サロゲート
          </button>
          <button
            className="btn-secondary"
            style={{ background: 'rgba(139,92,246,0.22)', color: '#ede9fe', borderColor: 'rgba(167,139,250,0.45)' }}
            onClick={() => onNavigate('ml')}
          >
            <BrainCircuit size={16} /> 機械学習 (ML/MI)
          </button>
          <button
            className="btn-secondary"
            style={{ background: 'rgba(255,255,255,0.06)', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.18)' }}
            onClick={() => onNavigate('history')}
          >
            <History size={16} /> 歴史タイムライン
          </button>
        </div>
      </section>

      <LevelBar />

      {/* Usage & Disclaimer Notice Banner */}
      <div
        className="callout callout-amber"
        style={{ margin: '0 0 18px', fontSize: '0.84rem', lineHeight: 1.65 }}
        role="note"
        aria-label="ご利用にあたっての注意点"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
            <AlertTriangle size={16} /> ご利用にあたっての注意点（URL 利用・ダウンロード共通）
          </strong>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onNavigate('guide')}
            style={{ fontSize: '0.76rem', padding: '4px 10px' }}
          >
            詳しい注意点・オフライン手順を見る →
          </button>
        </div>
        <ul style={{ margin: '0 0 0 18px', padding: 0 }}>
          <li>
            <strong>生成 AI による作成・妥当性確認は利用者責任：</strong>本アプリの解説・数式・シミュレータ・クイズ等は<strong>生成 AI を用いて作成されています</strong>。誤記や簡略化が含まれる可能性があるため、<strong>内容および結果の妥当性の確認はあくまでも利用者ご自身に委ねられます</strong>（必ず一次文献や公式マニュアルで裏付けをご確認ください）。
          </li>
          <li>
            <strong>教育・直感理解用の簡易モデルです：</strong>体験ラボや「実装体験」の数値・設定プレビューは学習目的の近似モデルです。実務設計・論文投稿・安全評価には必ず専門ソフトウェア（VASP / GROMACS / COMSOL 等）と公式マニュアルで検証してください（無保証）。
          </li>
          <li>
            <strong>学習データの保存先：</strong>メモ・クイズ履歴・進捗はお使いのブラウザ内（<code>localStorage</code>）のみに保存されます（外部送信なし）。キャッシュ削除で消える場合があるため、右上「メモ・復習」から JSON バックアップが可能です。
          </li>
          <li>
            <strong>スマホでの利用：</strong>単体 HTML ダウンロードより、この URL を Chrome / Safari で開いて<strong>「ホーム画面に追加（PWA）」</strong>すると安定してオフライン動作します（初回のみ約 3 MB 読込）。
          </li>
        </ul>
      </div>

      {/* Multiscale Visual Map */}
      <section className="card">
        <h2>
          <Layers size={20} className="text-accent" /> マルチスケール全体マップ：手法の守備範囲とつながり
        </h2>
        <p className="text-secondary" style={{ fontSize: '0.92rem' }}>
          {level === 'beginner' &&
            '分子シミュレーションには「顕微鏡の倍率」の違いがあります。電子1粒まで細かく見る方法（DFT）は正確ですが計算が重く、原子を玉として動かす方法（MD）や表面の電気模様から溶けやすさを予測する方法（COSMO-RS/SAC）は、より大きな世界や実用物性を素早く調べられます。'}
          {level === 'intermediate' &&
            '各手法は扱う自由度（電子・原子核・分子表面セグメント）によって空間・時間スケールと計算コストが桁違いに異なります。重要なのは、これらが独立しているのではなく「小スケールの計算結果を大スケールの入力パラメータに渡す」マルチスケール連携で機能している点です。'}
          {level === 'advanced' &&
            '電子ハミルトニアンを直接解く第一原理計算（DFT, O(N³)）を起点に、Born-Oppenheimer ポテンシャル曲面を古典力場や等変GNN型 MLIP で近似して統計集団を生成する（MD/MC）、あるいは連続体溶媒和表面電荷密度 p(σ) を統計熱力学（COSMO-RS/SAC）へ橋渡しすることで、巨視的自由エネルギー・輸送係数を算出します。'}
        </p>

        {/* Interactive SVG Multiscale Diagram */}
        <div style={{ marginTop: 18, overflowX: 'auto' }}>
          <svg
            viewBox="0 0 860 330"
            style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}
            role="img"
            aria-label="分子シミュレーションのマルチスケールマップ"
          >
            <defs>
              <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <marker
                id="arrowCyan"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
              </marker>
            </defs>

            <rect x="0" y="0" width="860" height="330" rx="14" fill="url(#bgGrad)" />

            {/* Axes */}
            <line x1="70" y1="280" x2="820" y2="280" stroke="#475569" strokeWidth="1.5" />
            <line x1="70" y1="280" x2="70" y2="30" stroke="#475569" strokeWidth="1.5" />

            <text x="445" y="312" fill="#94a3b8" fontSize="12" textAnchor="middle" fontWeight="600">
              空間スケール / 系サイズ（小：電子・数分子 → 大：液体・高分子・相平衡）
            </text>
            <text
              x="24"
              y="155"
              fill="#94a3b8"
              fontSize="12"
              textAnchor="middle"
              fontWeight="600"
              transform="rotate(-90 24 155)"
            >
              時間スケール / 熱力学的平均化
            </text>

            {/* Grid labels */}
            <text x="155" y="295" fill="#64748b" fontSize="10.5" textAnchor="middle">Å (~10⁻¹⁰ m)</text>
            <text x="385" y="295" fill="#64748b" fontSize="10.5" textAnchor="middle">nm (~10⁻⁹ m)</text>
            <text x="680" y="295" fill="#64748b" fontSize="10.5" textAnchor="middle">バルク溶液・マクロ物性</text>

            <text x="62" y="245" fill="#64748b" fontSize="10" textAnchor="end">fs–ps</text>
            <text x="62" y="155" fill="#64748b" fontSize="10" textAnchor="end">ns–µs</text>
            <text x="62" y="75" fill="#64748b" fontSize="10" textAnchor="end">熱平衡</text>

            {/* DFT Node */}
            <g
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('dft')}
            >
              <rect
                x="95"
                y="185"
                width="165"
                height="74"
                rx="12"
                fill="rgba(139, 92, 246, 0.24)"
                stroke="#a78bfa"
                strokeWidth="2"
              />
              <text x="177" y="210" fill="#ede9fe" fontSize="13.5" fontWeight="800" textAnchor="middle">
                DFT（量子化学）
              </text>
              <text x="177" y="229" fill="#c4b5fd" fontSize="10.5" textAnchor="middle">
                電子密度 ρ(r)・反応・電荷分布
              </text>
              <text x="177" y="247" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">
                ★ 1D SCF 模擬体験あり
              </text>
            </g>

            {/* MLIP Bridge Node */}
            <g
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('mlip')}
            >
              <rect
                x="280"
                y="194"
                width="150"
                height="62"
                rx="10"
                fill="rgba(236, 72, 153, 0.24)"
                stroke="#f472b6"
                strokeWidth="1.8"
              />
              <text x="355" y="216" fill="#fce7f3" fontSize="12" fontWeight="800" textAnchor="middle">
                古典力場 / MLIP
              </text>
              <text x="355" y="233" fill="#f9a8d4" fontSize="9.8" textAnchor="middle">
                DFT精度を高速モデル化
              </text>
              <text x="355" y="248" fill="#34d399" fontSize="9.5" fontWeight="700" textAnchor="middle">
                ★ AI学習・外挿体験あり
              </text>
            </g>

            {/* MD / MC Node */}
            <g
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('md')}
            >
              <rect
                x="335"
                y="88"
                width="210"
                height="82"
                rx="12"
                fill="rgba(14, 165, 233, 0.24)"
                stroke="#38bdf8"
                strokeWidth="2.2"
              />
              <text x="440" y="114" fill="#e0f2fe" fontSize="14" fontWeight="800" textAnchor="middle">
                MDシミュレーション & MC
              </text>
              <text x="440" y="134" fill="#bae6fd" fontSize="10.5" textAnchor="middle">
                運動方程式・拡散・構造・相転移
              </text>
              <text x="440" y="154" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">
                ★ 2D LJ &amp; Ising 体験あり
              </text>
            </g>

            {/* COSMO-RS / SAC Node */}
            <g
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('cosmo')}
            >
              <rect
                x="560"
                y="175"
                width="195"
                height="84"
                rx="12"
                fill="rgba(16, 185, 129, 0.24)"
                stroke="#34d399"
                strokeWidth="2"
              />
              <text x="657" y="200" fill="#d1fae5" fontSize="13" fontWeight="800" textAnchor="middle">
                COSMO-RS / SAC
              </text>
              <text x="657" y="218" fill="#a7f3d0" fontSize="10" textAnchor="middle">
                σ-profile → 活量係数・溶解度
              </text>
              <text x="657" y="236" fill="#34d399" fontSize="9.8" fontWeight="700" textAnchor="middle">
                ★ σ-profile &amp; γ∞ 体験あり
              </text>
            </g>

            {/* FEM / Microwave / CFD + Surrogate Node */}
            <g
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('fem')}
            >
              <rect
                x="595"
                y="34"
                width="240"
                height="102"
                rx="12"
                fill="rgba(20, 184, 166, 0.25)"
                stroke="#2dd4bf"
                strokeWidth="2.2"
              />
              <text x="715" y="59" fill="#ccfbf1" fontSize="13.5" fontWeight="800" textAnchor="middle">
                FEM（CFD・マイクロ波）
              </text>
              <text x="715" y="77" fill="#99f6e4" fontSize="10.5" fontWeight="700" textAnchor="middle">
                ＋ 機械学習サロゲートモデル
              </text>
              <text x="715" y="96" fill="#a7f3d0" fontSize="9.8" textAnchor="middle">
                COMSOL連成 → PINNs / FNO 逆設計
              </text>
              <text x="715" y="116" fill="#34d399" fontSize="10.2" fontWeight="700" textAnchor="middle">
                ★ マイクロ波×CFD &amp; 逆設計体験
              </text>
            </g>

            {/* Arrows connecting workflows */}
            <path
              d="M 260 225 L 274 225"
              stroke="#38bdf8"
              strokeWidth="1.8"
              markerEnd="url(#arrowCyan)"
            />
            <path
              d="M 390 194 L 415 174"
              stroke="#38bdf8"
              strokeWidth="1.8"
              markerEnd="url(#arrowCyan)"
            />
            <path
              d="M 545 122 L 588 96"
              stroke="#2dd4bf"
              strokeWidth="2"
              markerEnd="url(#arrowCyan)"
            />
            <path
              d="M 675 175 L 690 142"
              stroke="#2dd4bf"
              strokeWidth="2"
              markerEnd="url(#arrowCyan)"
            />
            <path
              d="M 195 185 C 230 26, 515 22, 588 55"
              fill="none"
              stroke="#34d399"
              strokeWidth="1.8"
              strokeDasharray="6 4"
              markerEnd="url(#arrowCyan)"
            />
            <text x="380" y="34" fill="#6ee7b7" fontSize="10" fontWeight="600" textAnchor="middle">
              DFT/MD/COSMO で算出した物性値（誘電率・粘度・溶解度）を FEM &amp; サロゲートへ供給
            </text>
          </svg>
        </div>
      </section>

      {/* Core Module Cards (7 Foundational Labs) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Atom size={19} className="text-accent" /> 基礎・中核モジュール（分子・連続体・機械学習）
          </h2>
          <span className="badge badge-beginner">まず押さえる 7 分野</span>
        </div>
        <div className="grid-3">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>1D Kohn-Sham SCF</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>DFT（密度汎関数理論）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              電子密度 ρ(x) を反復更新して収束させる SCF サイクル、LDA/GGA/ハイブリッド汎関数、混合率 α 過大時の電荷振動を体感。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('dft')}>
              DFT 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-intermediate" style={{ width: 'fit-content' }}>2D Lennard-Jones MD</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>MD &amp; 古典力場</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              固体・液体・気体の相変化、動径分布関数 g(r)、NVE/NVT 切替、Δt 過大による数値発散をリアルタイム体験。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('md')}>
              MD 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-amber" style={{ width: 'fit-content' }}>2D Ising / GCMC / Gillespie</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>モンテカルロ法（MC）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              臨界温度 Tc ≈ 2.27 をまたぐ相転移、GCMC ガス吸着等温線、Gillespie / BKL 確率反応ダイナミクスをリアルタイム観察。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('mc')}>
              MC 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-beginner" style={{ width: 'fit-content' }}>σ-profile &amp; 活量係数</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>COSMO-RS / COSMO-SAC</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              代表分子の σ-profile と σ-potential から無限希釈活量係数 ln γ∞ と2成分混合曲線をリアルタイム計算。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('cosmo')}>
              COSMO 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-rose" style={{ width: 'fit-content' }}>Force Training &amp; E(3)</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>機械学習ポテンシャル (MLIP)</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              エネルギー＋力同時学習、外挿領域の誤差増大、E(3) 等変性・アクティブラーニングによる不確実性削減を対話体験。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('mlip')}>
              MLIP 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-beginner" style={{ width: 'fit-content' }}>CFD・マイクロ波・メッシュ＆ソルバー</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>有限要素法（FEM）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              CFD 単体・マイクロ波単体・両者の連成解析・熱応力に加え、メッシュ品質（y⁺・λ/8）と直接法/反復法ソルバー選択を学習。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('fem')}>
              FEM 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>教師あり 8 手法・教師なし 3 手法・L1/L2</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>機械学習（ML：手法と基礎理論）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              k-NN・ガウス過程を含む教師あり 8 モデル対決、L1 Lasso vs L2 Ridge 正則化比較、教師なし（k-means / DBSCAN / PCA）を体験。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('ml')}>
              機械学習ラボへ <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Advanced Module Cards (5 Specialized / Integrated Labs) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={19} style={{ color: 'var(--violet)' }} /> 発展モジュール（応用・メソスケール・AI 統合）
          </h2>
          <span className="badge badge-advanced">発展 5 分野</span>
        </div>
        <div className="grid-2">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>発展 · CI-NEB / 遷移状態</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>反応経路探索（TS / NEB）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              2D ポテンシャル曲面上の最小エネルギー経路（MEP）と 1 次鞍点（遷移状態）探索、活性化障壁 E_a と Eyring 反応速度計算を体感。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('neb')}>
              反応経路探索ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>発展 · Martini 3 / DPD</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>粗視化 MD（CG-MD / DPD）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              複数原子をビーズへ粗視化し、両親媒性分子のミセル・二分子膜自己組織化や相分離ダイナミクスをメソスケールで体感。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('cgmd')}>
              粗視化 MD ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>発展 · GPR / PINNs / DeepONet / FNO</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>サロゲートモデル（代理モデル）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              高コスト FEM を数万倍高速化する代理モデルと 400 点即時逆設計、PINNs・DeepONet・FNO の物理制約・作用素学習を対話体験。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('surrogate')}>
              サロゲート体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>発展 · PINN / HNN / SINDy / PI-DeepONet</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Physics-Informed 機械学習（PIML）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              観測・帰納・学習の 3 バイアスを体系化し、PINN 外挿＆逆問題・ハミルトニアン NN（エネルギー厳密保存）・SINDy 方程式発見を実演算で体験。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('piml')}>
              PIML 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>発展 · ベイズ最適化・CSV・SHAP</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>マテリアルズインフォマティクス（MI）</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              分子記述子（RDKit / σ-moments）、UCB/EI ベイズ最適化自律探索、ローカル CSV 解析＆SHAP、Scaffold/AD 検証を体験。
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('mi')}>
              MI 体験ラボへ <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Comparison Table */}
      <section className="card">
        <h2>
          <BookOpen size={20} className="text-accent" /> 主要手法のクイック比較表
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="styled-table">
            <thead>
              <tr>
                <th>手法</th>
                <th>主役（自由度）</th>
                <th>得意なこと</th>
                <th>主な制約・注意点</th>
                <th>典型計算コスト</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>DFT（密度汎関数理論）</strong></td>
                <td>電子密度 ρ(r)</td>
                <td>結合の生成・開裂、反応障壁、電子状態、分子表面電荷の算出</td>
                <td>系サイズ上限（数百〜千原子程度）、交換相関汎関数依存性</td>
                <td>高（数分〜数日）</td>
              </tr>
              <tr>
                <td><strong>古典MD（分子動力学）</strong></td>
                <td>原子核の位置・速度</td>
                <td>拡散、粘度、構造変化、タンパク質・高分子の長時間ダイナミクス</td>
                <td>力場精度に依存、通常の古典力場では化学結合の組み替え不可</td>
                <td>中（数分〜数時間）</td>
              </tr>
              <tr>
                <td><strong>モンテカルロ法（MC）</strong></td>
                <td>配位空間の確率サンプリング</td>
                <td>熱平衡物性、吸着等温線（GCMC）、相転移・スピン系</td>
                <td>実時間のダイナミクス（拡散係数等）は直接得られない</td>
                <td>中</td>
              </tr>
              <tr>
                <td><strong>COSMO-RS / COSMO-SAC</strong></td>
                <td>表面電荷密度分布 p(σ)</td>
                <td>活量係数、溶解度、気液・液液平衡、溶媒スクリーニング</td>
                <td>DFT計算が事前必要（1回のみ）、動的物性や局所立体障害の厳密表現は苦手</td>
                <td>極低（1秒未満／混合比）</td>
              </tr>
              <tr>
                <td><strong>MLIP（機械学習ポテンシャル）</strong></td>
                <td>原子配置 → AI予測エネルギー</td>
                <td>DFT精度での大規模・長時間MD、化学反応を含む動力学</td>
                <td>学習データ領域外（外挿）での不安定性に注意</td>
                <td>低〜中（DFTの数千〜数万倍高速）</td>
              </tr>
              <tr>
                <td><strong>FEM（CFD・電磁波/マイクロ波）</strong></td>
                <td>連続体のメッシュ節点（u, T, E）</td>
                <td>反応器の流れ・マイクロ波誘電加熱・マルチフィジックス連成設計（COMSOL等）</td>
                <td>材料物性値（誘電率・粘度等）が入力として必要、3D連成は計算が重い</td>
                <td>中〜高（数分〜数時間）</td>
              </tr>
              <tr>
                <td><strong>サロゲートモデル（PINNs / FNO / GPR）</strong></td>
                <td>設計パラメータ・場 → 代理予測</td>
                <td>FEM/分子計算を10⁴〜10⁶倍高速化し、最適逆設計・デジタルツインを実現</td>
                <td>教師データ設計（実験計画法）や物理制約（PDE残差）の適切な設定が重要</td>
                <td>極低（ミリ秒オーダー）</td>
              </tr>
              <tr>
                <td><strong>Physics-Informed ML（PIML）</strong></td>
                <td>物理法則（PDE・対称性・保存則）× データ</td>
                <td>疎・ノイズ付きデータからの外挿、未知係数逆推定、エネルギー保存軌道、支配方程式発見（SINDy）</td>
                <td>硬い PDE の失敗モード（スペクトルバイアス）対策や適切な物理バイアス選択が鍵</td>
                <td>低〜中（学習後ミリ秒推論）</td>
              </tr>
              <tr>
                <td><strong>機械学習（ML / MI / ベイズ最適化）</strong></td>
                <td>分子記述子・実験条件 → 物性・探索</td>
                <td>実験・計算データからの物性予測、特徴量解析、ベイズ最適化による自律探索</td>
                <td>過学習・データリーク・適用領域（外挿）の管理と適切な交差検証が不可欠</td>
                <td>極低〜低（数秒〜数分）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Secondary Links */}
      <section className="grid-2">
        <div className="card" style={{ cursor: 'pointer', borderLeft: '4px solid var(--accent)' }} onClick={() => onNavigate('math')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Sparkles size={18} className="text-accent" />
            <strong>基礎数学 ＆ 統計学（シミュレーションの土台）</strong>
            <span className="badge badge-beginner">土台</span>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            勾配降下・行列固有値・ボルツマン分布・中心極限定理・ベイズ更新・自己相関とブロック平均・フーリエ変換を対話体験。
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('history')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <History size={18} className="text-accent" />
            <strong>100年の歴史タイムライン</strong>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            1926年の量子力学から2020年代の等変GNNまで、なぜ各手法が生まれたかを辿る。
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('software')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Atom size={18} style={{ color: 'var(--violet)' }} />
            <strong>代表ソフトウェア図鑑</strong>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            全5分野の無償（OSS）・学術無償・有償ソフトウェアを一覧で比較。
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('glossary')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Cpu size={18} style={{ color: 'var(--emerald)' }} />
            <strong>分子シミュレーション用語集</strong>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            アンサンブル、交換相関汎関数、σ-profile など頻出用語を数式付きで検索。
          </p>
        </div>
      </section>

      <ReferenceList topic="overview" />
    </GlossaryScope>
  );
};
