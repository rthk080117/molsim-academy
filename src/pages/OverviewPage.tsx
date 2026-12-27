import React, { useState } from 'react';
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
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DifficultyLevel, PageId } from '../types';
import { ReferenceList } from '../components/ReferenceList';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { useLanguage } from '../i18n/LanguageContext';

interface OverviewPageProps {
  level: DifficultyLevel;
  onNavigate: (page: PageId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ level, onNavigate }) => {
  const [noticeOpen, setNoticeOpen] = useState(false);
  const { isEn, t } = useLanguage();

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> Interactive Molecular Simulation Lab
        </div>
        <h1>
          {t(
            '電子から装置スケール・サロゲートAIまで、マルチスケール計算を体感して学ぶ',
            'Learn Multiscale Simulation Hands-On — From Electrons to Reactors & Surrogate AI'
          )}
        </h1>
        <p>
          {isEn ? (
            <>
              Explore DFT, MD, Monte Carlo, COSMO-RS / COSMO-SAC, and MLIP alongside{' '}
              <strong>Finite Element Method (CFD &amp; Microwave Heating) coupled with Machine Learning Surrogates</strong>{' '}
              (such as COMSOL workflows), with three selectable depth levels (Intro / Core / Advanced) and real-time interactive labs.
            </>
          ) : (
            <>
              DFT・MD・モンテカルロ法・COSMO-RS / COSMO-SAC・MLIP に加え、
              COMSOL 等の<strong>有限要素法（CFD・マイクロ波加熱）と機械学習サロゲートモデル</strong>の統合までを、
              レベル切替（入門／基礎／発展）とリアルタイム模擬体験で直感的に理解できます。
            </>
          )}
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
          <button className="btn-primary" onClick={() => onNavigate('md')}>
            <Activity size={16} /> {t('MD体験', 'MD Lab')} <ArrowRight size={15} />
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
            <Waves size={16} /> {t('マイクロ波×CFD & サロゲート', 'Microwave × CFD & Surrogates')}
          </button>
          <button
            className="btn-secondary"
            style={{ background: 'rgba(139,92,246,0.22)', color: '#ede9fe', borderColor: 'rgba(167,139,250,0.45)' }}
            onClick={() => onNavigate('ml')}
          >
            <BrainCircuit size={16} /> {t('機械学習 (ML/MI)', 'Machine Learning (ML/MI)')}
          </button>
          <button
            className="btn-secondary"
            style={{ background: 'rgba(255,255,255,0.06)', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.18)' }}
            onClick={() => onNavigate('history')}
          >
            <History size={16} /> {t('歴史タイムライン', 'History Timeline')}
          </button>
        </div>
      </section>

      <LevelBar />

      {/* Usage & Disclaimer Collapsible Pull-Tab */}
      <div
        className="callout callout-amber"
        style={{ margin: '0 0 18px', padding: 0, overflow: 'hidden' }}
        role="note"
        aria-label={t('ご利用にあたっての注意点', 'Usage and disclaimer notices')}
      >
        <button
          type="button"
          onClick={() => setNoticeOpen((v) => !v)}
          aria-expanded={noticeOpen}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '12px 16px',
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.9rem' }}>
            <AlertTriangle size={16} />
            {t(
              'ご利用・ダウンロード時の注意点（必ずお読みください・全 9 項目）',
              'Usage & Download Notices (Please Read · 9 Items)'
            )}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
            {noticeOpen ? t('閉じる', 'Close') : t('開いて確認', 'Expand & Read')}
            {noticeOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </button>

        {noticeOpen && (
          <div style={{ padding: '0 16px 14px', fontSize: '0.84rem', lineHeight: 1.68, borderTop: '1px solid rgba(217, 119, 6, 0.25)' }}>
            {isEn ? (
              <ul style={{ margin: '10px 0 10px 18px', padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <li>
                  <strong>1. AI-Generated Content — User Responsibility for Verification:</strong> The explanations, equations, simulators, and quizzes in this app were <strong>created with generative AI</strong>. Because errors or simplifications may be present, <strong>verifying the scientific validity of all content and outputs rests solely with the user</strong>.
                </li>
                <li>
                  <strong>2. Simplified Educational Models (No Warranty):</strong> Numerical outputs and configuration previews in the interactive labs and workflow simulators are simplified approximations for conceptual learning. For engineering design, academic publications, or safety assessments, always validate with dedicated software (e.g., VASP, GROMACS, COMSOL) and official manuals (MIT License, provided AS IS).
                </li>
                <li>
                  <strong>3. References &amp; Primary Source Citation:</strong> When citing literature in papers or reports, <strong>always inspect and cite the original primary articles (via the DOI links)</strong> rather than relying on summaries in this app (institutional subscriptions may be required for paywalled journals).
                </li>
                <li>
                  <strong>4. Software License Verification:</strong> The Free/OSS, Academic-Free, and Commercial tiers in the Software Directory reflect status at the time of writing. Always verify commercial usage terms and current licensing directly on each vendor&apos;s official website.
                </li>
                <li>
                  <strong>5. Local Data Storage &amp; Backups:</strong> Notes, quiz history, and progress are stored strictly in your browser (<code>localStorage</code>) and are never transmitted externally or synced across devices. Clearing browser cache may erase them; use &ldquo;Study Hub&rdquo; in the top-right bar to export a JSON backup.
                </li>
                <li>
                  <strong>6. CSV Uploads (MI Lab) &amp; Confidential Data:</strong> Uploaded CSV files are processed entirely inside your browser without external upload, but please follow your organization&apos;s data governance policies when handling unpublished research or proprietary datasets (sample or public data is recommended for practice).
                </li>
                <li>
                  <strong>7. Offline Q&amp;A Bot Behavior:</strong> The Q&amp;A Bot in the top-right bar is not an online LLM; it performs offline search over the built-in knowledge base. Questions are never sent externally, though topics outside the built-in curriculum may not be answered.
                </li>
                <li>
                  <strong>8. Mobile &amp; Offline Usage:</strong> Standard browser usage requires no download—just open the URL. Because Android and iOS often restrict opening standalone local HTML files directly, opening the URL in Chrome/Safari and choosing <strong>&ldquo;Add to Home Screen (PWA)&rdquo;</strong> is recommended (initial load ~3 MB; running from source requires Node.js 20+).
                </li>
                <li>
                  <strong>9. Device Load, PWA Updates &amp; Unannounced Changes:</strong> Real-time simulations run on your device&apos;s CPU and may feel sluggish on older mobile devices. Reload the page if a PWA installation does not immediately reflect the latest version. As a personally published educational resource, content may be modified or discontinued without prior notice.
                </li>
              </ul>
            ) : (
              <ul style={{ margin: '10px 0 10px 18px', padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <li>
                  <strong>① 生成 AI による作成・妥当性確認は利用者責任：</strong>本アプリの解説・数式・シミュレータ・クイズ等は<strong>生成 AI を用いて作成されています</strong>。誤記や簡略化が含まれる可能性があるため、<strong>内容および結果の科学的妥当性の確認はあくまでも利用者ご自身に委ねられます</strong>。
                </li>
                <li>
                  <strong>② 教育・直感理解用の簡易モデル（無保証）：</strong>体験ラボや「実装体験」の数値・設定プレビューは学習目的の近似モデルです。実務設計・論文投稿・安全評価には必ず専門ソフトウェア（VASP / GROMACS / COMSOL 等）と公式マニュアルで検証してください（MIT License・無保証）。
                </li>
                <li>
                  <strong>③ 参考文献・原著引用のルール：</strong>論文やレポートに引用する際は、本アプリの要約ではなく<strong>必ず原著論文（DOI リンク先）の原文を確認した上で引用</strong>してください（有料誌の閲覧には所属機関の購読等が必要です）。
                </li>
                <li>
                  <strong>④ 代表ソフトウェアのライセンス最新確認：</strong>「代表ソフトウェア図鑑」の無償・学術無償・有償区分は作成時点の目安です。商用利用可否や最新ライセンス条件は必ず各ソフトの公式サイトでご確認ください。
                </li>
                <li>
                  <strong>⑤ 学習データの保存先とバックアップ：</strong>メモ・クイズ履歴・進捗はお使いのブラウザ内（<code>localStorage</code>）のみに保存され、外部送信・他端末同期は行われません。キャッシュ削除で消える場合があるため、右上「メモ・復習」から JSON バックアップが可能です。
                </li>
                <li>
                  <strong>⑥ CSV 読み込み機能（MI ラボ）と機密データ：</strong>読み込んだ CSV はブラウザ内のみで処理され外部送信されませんが、未公開研究データや企業機密を扱う際は所属組織の情報管理ポリシーに従ってください（学習時はサンプル／公開データを推奨）。
                </li>
                <li>
                  <strong>⑦ 質問ボットの仕様：</strong>右上の「質問ボット」はオンライン生成 AI ではなく、アプリ内知識ベースをオフライン検索する仕組みです。質問文は外部送信されませんが、未収録の話題には回答できない場合があります。
                </li>
                <li>
                  <strong>⑧ スマホ・ダウンロード利用時の注意：</strong>通常利用は URL を開くだけでダウンロード不要です。Android / iOS では単体 HTML を直接開けない場合があるため、この URL を Chrome / Safari で開き<strong>「ホーム画面に追加（PWA）」</strong>する方法を推奨します（初回のみ約 3 MB 読込、ソース実行は Node.js 20+ 必要）。
                </li>
                <li>
                  <strong>⑨ 端末負荷・PWA 更新・予告なしの変更：</strong>リアルタイム計算は端末 CPU を使用するため、古いスマホ等では動作が重くなる場合があります。PWA で最新版が反映されない際はページを再読み込みしてください。また個人公開教材のため、予告なく内容変更・公開停止を行う場合があります。
                </li>
              </ul>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <a
                href="https://github.com/rthk080117/molsim-academy/issues/new/choose"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn-sm"
                style={{ fontSize: '0.77rem', padding: '5px 11px', textDecoration: 'none' }}
              >
                {t('誤記報告・機能リクエスト (GitHub Issues) ↗', 'Report Error / Request Feature (GitHub Issues) ↗')}
              </a>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => onNavigate('guide')}
                style={{ fontSize: '0.77rem', padding: '5px 11px' }}
              >
                {t('アプリの使い方・オフライン手順ページへ →', 'Go to User Guide & Offline Setup →')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Multiscale Visual Map */}
      <section className="card">
        <h2>
          <Layers size={20} className="text-accent" />{' '}
          {t('マルチスケール全体マップ：手法の守備範囲とつながり', 'Multiscale Landscape: Domains & Cross-Scale Bridges')}
        </h2>
        <p className="text-secondary" style={{ fontSize: '0.92rem' }}>
          {level === 'beginner' &&
            t(
              '分子シミュレーションには「顕微鏡の倍率」の違いがあります。電子1粒まで細かく見る方法（DFT）は正確ですが計算が重く、原子を玉として動かす方法（MD）や表面の電気模様から溶けやすさを予測する方法（COSMO-RS/SAC）は、より大きな世界や実用物性を素早く調べられます。',
              'Molecular simulation methods differ like microscope magnifications. Resolving individual electrons (DFT) is highly accurate but computationally heavy, whereas moving atoms as classical spheres (MD) or predicting solubility from surface charge patterns (COSMO-RS/SAC) lets you explore larger systems and practical properties much faster.'
            )}
          {level === 'intermediate' &&
            t(
              '各手法は扱う自由度（電子・原子核・分子表面セグメント）によって空間・時間スケールと計算コストが桁違いに異なります。重要なのは、これらが独立しているのではなく「小スケールの計算結果を大スケールの入力パラメータに渡す」マルチスケール連携で機能している点です。',
              'Each method spans orders of magnitude different length scales, timescales, and computational costs depending on its degrees of freedom (electrons, nuclei, or molecular surface segments). Crucially, these methods operate not in isolation, but as a multiscale hierarchy where finer-scale outputs parameterize coarser-scale models.'
            )}
          {level === 'advanced' &&
            t(
              '電子ハミルトニアンを直接解く第一原理計算（DFT, O(N³)）を起点に、Born-Oppenheimer ポテンシャル曲面を古典力場や等変GNN型 MLIP で近似して統計集団を生成する（MD/MC）、あるいは連続体溶媒和表面電荷密度 p(σ) を統計熱力学（COSMO-RS/SAC）へ橋渡しすることで、巨視的自由エネルギー・輸送係数を算出します。',
              'Starting from ab initio electronic structure calculations (DFT, O(N³)), the Born–Oppenheimer potential energy surface is approximated via classical force fields or E(3)-equivariant GNN MLIPs to sample statistical ensembles (MD/MC), or mapped via continuum solvation screening charge distributions p(σ) into statistical thermodynamics (COSMO-RS/SAC) to yield macroscopic free energies and transport coefficients.'
            )}
        </p>

        {/* Interactive SVG Multiscale Diagram */}
        <div style={{ marginTop: 18, overflowX: 'auto' }}>
          <svg
            viewBox="0 0 860 330"
            style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}
            role="img"
            aria-label={t('分子シミュレーションのマルチスケールマップ', 'Multiscale map of molecular and continuum simulation methods')}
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
              {t(
                '空間スケール / 系サイズ（小：電子・数分子 → 大：液体・高分子・相平衡）',
                'Spatial Scale / System Size (Small: Electrons & Molecules → Large: Liquids, Polymers & Phase Equilibria)'
              )}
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
              {t('時間スケール / 熱力学的平均化', 'Time Scale / Thermodynamic Averaging')}
            </text>

            {/* Grid labels */}
            <text x="155" y="295" fill="#64748b" fontSize="10.5" textAnchor="middle">Å (~10⁻¹⁰ m)</text>
            <text x="385" y="295" fill="#64748b" fontSize="10.5" textAnchor="middle">nm (~10⁻⁹ m)</text>
            <text x="680" y="295" fill="#64748b" fontSize="10.5" textAnchor="middle">
              {t('バルク溶液・マクロ物性', 'Bulk Solutions & Macro Properties')}
            </text>

            <text x="62" y="245" fill="#64748b" fontSize="10" textAnchor="end">fs–ps</text>
            <text x="62" y="155" fill="#64748b" fontSize="10" textAnchor="end">ns–µs</text>
            <text x="62" y="75" fill="#64748b" fontSize="10" textAnchor="end">
              {t('熱平衡', 'Equilibrium')}
            </text>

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
              <text x="177" y="210" fill="#ede9fe" fontSize={isEn ? '12.5' : '13.5'} fontWeight="800" textAnchor="middle">
                {t('DFT（量子化学）', 'DFT (Quantum Chem.)')}
              </text>
              <text x="177" y="229" fill="#c4b5fd" fontSize={isEn ? '9.8' : '10.5'} textAnchor="middle">
                {t('電子密度 ρ(r)・反応・電荷分布', 'Density ρ(r) · Reactions · Charge')}
              </text>
              <text x="177" y="247" fill="#34d399" fontSize="10" fontWeight="700" textAnchor="middle">
                {t('★ 1D SCF 模擬体験あり', '★ 1D SCF Interactive Lab')}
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
                {t('古典力場 / MLIP', 'Force Fields / MLIP')}
              </text>
              <text x="355" y="233" fill="#f9a8d4" fontSize="9.8" textAnchor="middle">
                {t('DFT精度を高速モデル化', 'Fast DFT-accuracy models')}
              </text>
              <text x="355" y="248" fill="#34d399" fontSize={isEn ? '9' : '9.5'} fontWeight="700" textAnchor="middle">
                {t('★ AI学習・外挿体験あり', '★ Training & Extrapolation Lab')}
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
                {t('MDシミュレーション & MC', 'MD Simulation & MC')}
              </text>
              <text x="440" y="134" fill="#bae6fd" fontSize={isEn ? '9.8' : '10.5'} textAnchor="middle">
                {t('運動方程式・拡散・構造・相転移', 'Newtonian motion · Diffusion · Phases')}
              </text>
              <text x="440" y="154" fill="#34d399" fontSize="10.5" fontWeight="700" textAnchor="middle">
                {t('★ 2D LJ & Ising 体験あり', '★ 2D LJ & Ising Interactive Lab')}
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
              <text x="657" y="218" fill="#a7f3d0" fontSize={isEn ? '9.6' : '10'} textAnchor="middle">
                {t('σ-profile → 活量係数・溶解度', 'σ-profile → Activity Coeff. & Sol.')}
              </text>
              <text x="657" y="236" fill="#34d399" fontSize="9.8" fontWeight="700" textAnchor="middle">
                {t('★ σ-profile & γ∞ 体験あり', '★ σ-profile & γ∞ Interactive Lab')}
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
                {t('FEM（CFD・マイクロ波）', 'FEM (CFD · Microwave)')}
              </text>
              <text x="715" y="77" fill="#99f6e4" fontSize="10.5" fontWeight="700" textAnchor="middle">
                {t('＋ 機械学習サロゲートモデル', '+ ML Surrogate Models')}
              </text>
              <text x="715" y="96" fill="#a7f3d0" fontSize={isEn ? '9.4' : '9.8'} textAnchor="middle">
                {t('COMSOL連成 → PINNs / FNO 逆設計', 'COMSOL Coupling → PINNs / FNO Design')}
              </text>
              <text x="715" y="116" fill="#34d399" fontSize={isEn ? '9.8' : '10.2'} fontWeight="700" textAnchor="middle">
                {t('★ マイクロ波×CFD & 逆設計体験', '★ Microwave × CFD & Inverse Design')}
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
            <text x="380" y="34" fill="#6ee7b7" fontSize={isEn ? '9.6' : '10'} fontWeight="600" textAnchor="middle">
              {t(
                'DFT/MD/COSMO で算出した物性値（誘電率・粘度・溶解度）を FEM & サロゲートへ供給',
                'Properties from DFT/MD/COSMO (permittivity, viscosity, solubility) feed FEM & Surrogates'
              )}
            </text>
          </svg>
        </div>
      </section>

      {/* Core Module Cards (7 Foundational Labs) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Atom size={19} className="text-accent" />{' '}
            {t('基礎・中核モジュール（分子・連続体・機械学習）', 'Core Foundational Modules (Molecular, Continuum & ML)')}
          </h2>
          <span className="badge badge-beginner">{t('まず押さえる 7 分野', '7 Core Pillars')}</span>
        </div>
        <div className="grid-3">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>1D Kohn-Sham SCF</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('DFT（密度汎関数理論）', 'DFT (Density Functional Theory)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '電子密度 ρ(x) を反復更新して収束させる SCF サイクル、LDA/GGA/ハイブリッド汎関数、混合率 α 過大時の電荷振動を体感。',
                'Experience the iterative SCF cycle converging electron density ρ(x), compare LDA/GGA/hybrid functionals, and observe charge sloshing when mixing α is too large.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('dft')}>
              {t('DFT 体験ラボへ', 'Open DFT Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-intermediate" style={{ width: 'fit-content' }}>2D Lennard-Jones MD</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('MD & 古典力場', 'MD & Classical Force Fields')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '固体・液体・気体の相変化、動径分布関数 g(r)、NVE/NVT 切替、Δt 過大による数値発散をリアルタイム体験。',
                'Explore solid–liquid–gas phase behavior, radial distribution function g(r), NVE/NVT ensembles, and numerical blow-up from oversized time steps Δt in real time.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('md')}>
              {t('MD 体験ラボへ', 'Open MD Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-amber" style={{ width: 'fit-content' }}>2D Ising / GCMC / Gillespie</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('モンテカルロ法（MC）', 'Monte Carlo Methods (MC)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '臨界温度 Tc ≈ 2.27 をまたぐ相転移、GCMC ガス吸着等温線、Gillespie / BKL 確率反応ダイナミクスをリアルタイム観察。',
                'Watch phase transitions across the critical temperature Tc ≈ 2.27, GCMC gas adsorption isotherms, and stochastic Gillespie/BKL reaction kinetics live.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('mc')}>
              {t('MC 体験ラボへ', 'Open MC Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-beginner" style={{ width: 'fit-content' }}>
              {t('σ-profile & 活量係数', 'σ-profile & Activity Coeff.')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>COSMO-RS / COSMO-SAC</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '代表分子の σ-profile と σ-potential から無限希釈活量係数 ln γ∞ と2成分混合曲線をリアルタイム計算。',
                'Compute infinite-dilution activity coefficients ln γ∞ and binary mixing curves in real time from molecular σ-profiles and σ-potentials.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('cosmo')}>
              {t('COSMO 体験ラボへ', 'Open COSMO Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-rose" style={{ width: 'fit-content' }}>Force Training &amp; E(3)</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('機械学習ポテンシャル (MLIP)', 'Machine Learning Potentials (MLIP)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                'エネルギー＋力同時学習、外挿領域の誤差増大、E(3) 等変性・アクティブラーニングによる不確実性削減を対話体験。',
                'Interactively explore joint energy + force training, extrapolation errors, E(3) equivariance, and uncertainty reduction via active learning.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('mlip')}>
              {t('MLIP 体験ラボへ', 'Open MLIP Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-beginner" style={{ width: 'fit-content' }}>
              {t('CFD・マイクロ波・メッシュ＆ソルバー', 'CFD · Microwave · Mesh & Solvers')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('有限要素法（FEM）', 'Finite Element Method (FEM)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                'CFD 単体・マイクロ波単体・両者の連成解析・熱応力に加え、メッシュ品質（y⁺・λ/8）と直接法/反復法ソルバー選択を学習。',
                'Master standalone CFD, microwave heating, multiphysics coupling, and thermal stress alongside mesh criteria (y⁺, λ/8) and direct vs. iterative solver selection.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('fem')}>
              {t('FEM 体験ラボへ', 'Open FEM Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
              {t('教師あり 8 手法・教師なし 3 手法・L1/L2', '8 Supervised · 3 Unsupervised · L1/L2')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('機械学習（ML：手法と基礎理論）', 'Machine Learning (ML Theory & Methods)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                'k-NN・ガウス過程を含む教師あり 8 モデル対決、L1 Lasso vs L2 Ridge 正則化比較、教師なし（k-means / DBSCAN / PCA）を体験。',
                'Compare 8 supervised models including k-NN and Gaussian Processes, contrast L1 Lasso vs. L2 Ridge regularization, and explore k-means, DBSCAN, and PCA.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('ml')}>
              {t('機械学習ラボへ', 'Open ML Lab')} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Advanced Module Cards (5 Specialized / Integrated Labs) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={19} style={{ color: 'var(--violet)' }} />{' '}
            {t('発展モジュール（応用・メソスケール・AI 統合）', 'Advanced Modules (Applied, Mesoscale & AI Integration)')}
          </h2>
          <span className="badge badge-advanced">{t('発展 5 分野', '5 Advanced Topics')}</span>
        </div>
        <div className="grid-2">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
              {t('発展 · CI-NEB / 遷移状態', 'Advanced · CI-NEB / Transition States')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('反応経路探索（TS / NEB）', 'Reaction Pathway Search (TS / NEB)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '2D ポテンシャル曲面上の最小エネルギー経路（MEP）と 1 次鞍点（遷移状態）探索、活性化障壁 E_a と Eyring 反応速度計算を体感。',
                'Find minimum energy paths (MEPs) and first-order saddle points (transition states) on 2D potential energy surfaces, and compute activation barriers E_a and Eyring rates.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('neb')}>
              {t('反応経路探索ラボへ', 'Open TS / NEB Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
              {t('発展 · Martini 3 / DPD', 'Advanced · Martini 3 / DPD')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('粗視化 MD（CG-MD / DPD）', 'Coarse-Grained MD (CG-MD / DPD)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '複数原子をビーズへ粗視化し、両親媒性分子のミセル・二分子膜自己組織化や相分離ダイナミクスをメソスケールで体感。',
                'Group atoms into coarse-grained beads to simulate mesoscale micelle/bilayer self-assembly of amphiphiles and phase-separation dynamics.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('cgmd')}>
              {t('粗視化 MD ラボへ', 'Open CG-MD Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
              {t('発展 · GPR / PINNs / DeepONet / FNO', 'Advanced · GPR / PINNs / DeepONet / FNO')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('サロゲートモデル（代理モデル）', 'Surrogate Models')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '高コスト FEM を数万倍高速化する代理モデルと 400 点即時逆設計、PINNs・DeepONet・FNO の物理制約・作用素学習を対話体験。',
                'Accelerate expensive FEM solves by orders of magnitude for instant 400-point inverse design, and compare PINNs, DeepONet, and FNO operator learning interactively.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('surrogate')}>
              {t('サロゲート体験ラボへ', 'Open Surrogate Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
              {t('発展 · PINN / HNN / SINDy / PI-DeepONet', 'Advanced · PINN / HNN / SINDy / PI-DeepONet')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('Physics-Informed 機械学習（PIML）', 'Physics-Informed Machine Learning (PIML)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '観測・帰納・学習の 3 バイアスを体系化し、PINN 外挿＆逆問題・ハミルトニアン NN（エネルギー厳密保存）・SINDy 方程式発見を実演算で体験。',
                'Unify observational, inductive, and learning biases with live demos of PINN extrapolation & inverse problems, energy-conserving Hamiltonian NNs, and SINDy equation discovery.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('piml')}>
              {t('PIML 体験ラボへ', 'Open PIML Lab')} <ArrowRight size={14} />
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
              {t('発展 · ベイズ最適化・CSV・SHAP', 'Advanced · Bayesian Opt. · CSV · SHAP')}
            </span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{t('マテリアルズインフォマティクス（MI）', 'Materials Informatics (MI)')}</h2>
            <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>
              {t(
                '分子記述子（RDKit / σ-moments）、UCB/EI ベイズ最適化自律探索、ローカル CSV 解析＆SHAP、Scaffold/AD 検証を体験。',
                'Practice molecular descriptors (RDKit / σ-moments), UCB/EI Bayesian optimization, local CSV analysis with SHAP, and scaffold-split / applicability-domain validation.'
              )}
            </p>
            <button className="btn-primary btn-sm" onClick={() => onNavigate('mi')}>
              {t('MI 体験ラボへ', 'Open MI Lab')} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Comparison Table */}
      <section className="card">
        <h2>
          <BookOpen size={20} className="text-accent" />{' '}
          {t('主要手法のクイック比較表', 'Quick Comparison of Core Methods')}
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="styled-table">
            <thead>
              <tr>
                <th>{t('手法', 'Method')}</th>
                <th>{t('主役（自由度）', 'Primary Degrees of Freedom')}</th>
                <th>{t('得意なこと', 'Key Strengths')}</th>
                <th>{t('主な制約・注意点', 'Main Limitations & Caveats')}</th>
                <th>{t('典型計算コスト', 'Typical Cost')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{t('DFT（密度汎関数理論）', 'DFT (Density Functional Theory)')}</strong></td>
                <td>{t('電子密度 ρ(r)', 'Electron density ρ(r)')}</td>
                <td>{t('結合の生成・開裂、反応障壁、電子状態、分子表面電荷の算出', 'Bond formation/breaking, reaction barriers, electronic structure, surface charges')}</td>
                <td>{t('系サイズ上限（数百〜千原子程度）、交換相関汎関数依存性', 'System size limit (~100–1,000 atoms); dependence on exchange–correlation functional')}</td>
                <td>{t('高（数分〜数日）', 'High (minutes–days)')}</td>
              </tr>
              <tr>
                <td><strong>{t('古典MD（分子動力学）', 'Classical MD (Molecular Dynamics)')}</strong></td>
                <td>{t('原子核の位置・速度', 'Nuclear positions & velocities')}</td>
                <td>{t('拡散、粘度、構造変化、タンパク質・高分子の長時間ダイナミクス', 'Diffusion, viscosity, conformational changes, long-time biomolecular/polymer dynamics')}</td>
                <td>{t('力場精度に依存、通常の古典力場では化学結合の組み替え不可', 'Limited by force-field accuracy; standard non-reactive FFs cannot break/form bonds')}</td>
                <td>{t('中（数分〜数時間）', 'Medium (minutes–hours)')}</td>
              </tr>
              <tr>
                <td><strong>{t('モンテカルロ法（MC）', 'Monte Carlo (MC)')}</strong></td>
                <td>{t('配位空間の確率サンプリング', 'Stochastic configuration sampling')}</td>
                <td>{t('熱平衡物性、吸着等温線（GCMC）、相転移・スピン系', 'Equilibrium thermodynamics, adsorption isotherms (GCMC), phase transitions & spin models')}</td>
                <td>{t('実時間のダイナミクス（拡散係数等）は直接得られない', 'Does not directly yield real-time dynamics (e.g., diffusion coefficients)')}</td>
                <td>{t('中', 'Medium')}</td>
              </tr>
              <tr>
                <td><strong>COSMO-RS / COSMO-SAC</strong></td>
                <td>{t('表面電荷密度分布 p(σ)', 'Surface screening charge distribution p(σ)')}</td>
                <td>{t('活量係数、溶解度、気液・液液平衡、溶媒スクリーニング', 'Activity coefficients, solubility, VLE/LLE equilibria, rapid solvent screening')}</td>
                <td>{t('DFT計算が事前必要（1回のみ）、動的物性や局所立体障害の厳密表現は苦手', 'Requires one-time DFT precomputation; lacks dynamical properties & explicit steric details')}</td>
                <td>{t('極低（1秒未満／混合比）', 'Very low (<1 s per mixture)')}</td>
              </tr>
              <tr>
                <td><strong>{t('MLIP（機械学習ポテンシャル）', 'MLIP (ML Interatomic Potentials)')}</strong></td>
                <td>{t('原子配置 → AI予測エネルギー', 'Atomic coordinates → ML energy & forces')}</td>
                <td>{t('DFT精度での大規模・長時間MD、化学反応を含む動力学', 'Large-scale, long-time MD and reactive dynamics at near-DFT accuracy')}</td>
                <td>{t('学習データ領域外（外挿）での不安定性に注意', 'Risk of instability when extrapolating outside the training domain')}</td>
                <td>{t('低〜中（DFTの数千〜数万倍高速）', 'Low–Med (10³–10⁴× faster than DFT)')}</td>
              </tr>
              <tr>
                <td><strong>{t('FEM（CFD・電磁波/マイクロ波）', 'FEM (CFD & EM / Microwave)')}</strong></td>
                <td>{t('連続体のメッシュ節点（u, T, E）', 'Continuum mesh fields (u, T, E)')}</td>
                <td>{t('反応器の流れ・マイクロ波誘電加熱・マルチフィジックス連成設計（COMSOL等）', 'Reactor fluid flow, microwave dielectric heating, coupled multiphysics design (e.g., COMSOL)')}</td>
                <td>{t('材料物性値（誘電率・粘度等）が入力として必要、3D連成は計算が重い', 'Requires input material properties (permittivity, viscosity, etc.); 3D coupling is heavy')}</td>
                <td>{t('中〜高（数分〜数時間）', 'Med–High (minutes–hours)')}</td>
              </tr>
              <tr>
                <td><strong>{t('サロゲートモデル（PINNs / FNO / GPR）', 'Surrogate Models (PINNs / FNO / GPR)')}</strong></td>
                <td>{t('設計パラメータ・場 → 代理予測', 'Design parameters / fields → fast proxy')}</td>
                <td>{t('FEM/分子計算を10⁴〜10⁶倍高速化し、最適逆設計・デジタルツインを実現', '10⁴–10⁶× speedup over FEM/molecular solvers for inverse design & digital twins')}</td>
                <td>{t('教師データ設計（実験計画法）や物理制約（PDE残差）の適切な設定が重要', 'Requires careful training design (DoE) and well-posed physical constraints (PDE residuals)')}</td>
                <td>{t('極低（ミリ秒オーダー）', 'Very low (milliseconds)')}</td>
              </tr>
              <tr>
                <td><strong>{t('Physics-Informed ML（PIML）', 'Physics-Informed ML (PIML)')}</strong></td>
                <td>{t('物理法則（PDE・対称性・保存則）× データ', 'Physical laws (PDEs, symmetries, conservation) × data')}</td>
                <td>{t('疎・ノイズ付きデータからの外挿、未知係数逆推定、エネルギー保存軌道、支配方程式発見（SINDy）', 'Extrapolation from sparse/noisy data, inverse parameter estimation, energy-conserving orbits, equation discovery (SINDy)')}</td>
                <td>{t('硬い PDE の失敗モード（スペクトルバイアス）対策や適切な物理バイアス選択が鍵', 'Mitigating stiff-PDE failure modes (spectral bias) and choosing the right physical bias are critical')}</td>
                <td>{t('低〜中（学習後ミリ秒推論）', 'Low–Med (ms inference after training)')}</td>
              </tr>
              <tr>
                <td><strong>{t('機械学習（ML / MI / ベイズ最適化）', 'Machine Learning (ML / MI / Bayesian Opt.)')}</strong></td>
                <td>{t('分子記述子・実験条件 → 物性・探索', 'Descriptors & process variables → properties / search')}</td>
                <td>{t('実験・計算データからの物性予測、特徴量解析、ベイズ最適化による自律探索', 'Property prediction from experimental/simulation data, feature attribution, autonomous Bayesian discovery')}</td>
                <td>{t('過学習・データリーク・適用領域（外挿）の管理と適切な交差検証が不可欠', 'Must guard against overfitting, data leakage, and out-of-domain extrapolation with rigorous CV')}</td>
                <td>{t('極低〜低（数秒〜数分）', 'Very low–Low (seconds–minutes)')}</td>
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
            <strong>{t('基礎数学 ＆ 統計学（シミュレーションの土台）', 'Foundational Math & Statistics (Simulation Bedrock)')}</strong>
            <span className="badge badge-beginner">{t('土台', 'Foundation')}</span>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            {t(
              '勾配降下・行列固有値・ボルツマン分布・中心極限定理・ベイズ更新・自己相関とブロック平均・フーリエ変換を対話体験。',
              'Interactively explore gradient descent, matrix eigenvalues, Boltzmann distributions, CLT, Bayesian updates, autocorrelation & block averaging, and Fourier transforms.'
            )}
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('history')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <History size={18} className="text-accent" />
            <strong>{t('100年の歴史タイムライン', '100-Year History Timeline')}</strong>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            {t(
              '1926年の量子力学から2020年代の等変GNNまで、なぜ各手法が生まれたかを辿る。',
              'Trace how each breakthrough emerged—from 1926 quantum mechanics to 2020s equivariant GNNs.'
            )}
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('software')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Atom size={18} style={{ color: 'var(--violet)' }} />
            <strong>{t('代表ソフトウェア図鑑', 'Representative Software Directory')}</strong>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            {t(
              '全5分野の無償（OSS）・学術無償・有償ソフトウェアを一覧で比較。',
              'Compare Free/OSS, academic-free, and commercial software packages across all simulation domains.'
            )}
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('glossary')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Cpu size={18} style={{ color: 'var(--emerald)' }} />
            <strong>{t('分子シミュレーション用語集', 'Molecular Simulation Glossary')}</strong>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.84rem' }}>
            {t(
              'アンサンブル、交換相関汎関数、σ-profile など頻出用語を数式付きで検索。',
              'Search essential terms—ensembles, exchange–correlation functionals, σ-profiles, and more—with equations.'
            )}
          </p>
        </div>
      </section>

      <ReferenceList topic="overview" />
    </GlossaryScope>
  );
};
