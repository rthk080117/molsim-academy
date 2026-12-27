import React from 'react';
import {
  BookOpen,
  Compass,
  FlaskConical,
  HelpCircle,
  Search,
  Bookmark,
  Image as ImageIcon,
  FileSpreadsheet,
  Smartphone,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
  Link2,
  AlertTriangle,
} from 'lucide-react';
import { PageId } from '../types';
import { GlossaryScope } from '../components/GlossaryContext';
import { useLanguage } from '../i18n/LanguageContext';

interface GuidePageProps {
  onNavigate: (page: PageId) => void;
}

export const GuidePage: React.FC<GuidePageProps> = ({ onNavigate }) => {
  const { isEn, t } = useLanguage();

  const routes: {
    title: string;
    badge: string;
    badgeClass: string;
    target: string;
    steps: { label: string; page: PageId }[];
  }[] = [
    {
      title: t('① 分子シミュレーション王道コース', '1. Core Molecular Simulation Track'),
      badge: t('初めての方におすすめ', 'Recommended for Beginners'),
      badgeClass: 'badge-beginner',
      target: t(
        '原子・分子スケールの原理と使い分けを基礎から体系的に学びたい方向け',
        'For learners who want a systematic foundation in atomic- and molecular-scale physics and method selection'
      ),
      steps: [
        { label: t('全体図', 'Overview'), page: 'overview' },
        { label: t('基礎数学', 'Math Basics'), page: 'math' },
        { label: 'DFT', page: 'dft' },
        { label: 'MD', page: 'md' },
        { label: 'MC', page: 'mc' },
        { label: 'COSMO-RS/SAC', page: 'cosmo' },
      ],
    },
    {
      title: t('② 装置設計・マルチフィジックス＆サロゲートコース', '2. Reactor Design, Multiphysics & Surrogate Track'),
      badge: t('化学工学・CAE 向け', 'For ChemE & CAE'),
      badgeClass: 'badge-intermediate',
      target: t(
        'マイクロ波加熱・CFD・COMSOL 連成解析から高速代理モデル・逆設計まで進みたい方向け',
        'For engineers bridging microwave heating, CFD, and COMSOL coupling into fast surrogate models and inverse design'
      ),
      steps: [
        { label: t('全体図', 'Overview'), page: 'overview' },
        { label: t('COSMO 物性', 'COSMO Properties'), page: 'cosmo' },
        { label: 'FEM (CFD/MW)', page: 'fem' },
        { label: t('サロゲートモデル', 'Surrogate Models'), page: 'surrogate' },
        { label: 'PIML', page: 'piml' },
      ],
    },
    {
      title: t('③ 機械学習・MI・AI ポテンシャルコース', '3. Machine Learning, MI & AI Potentials Track'),
      badge: t('データ駆動・AI 向け', 'For Data-Driven & AI'),
      badgeClass: 'badge-advanced',
      target: t(
        '交差検証・回帰/分類・NN・ベイズ最適化・結晶グラフ・MLIP を一気に身につけたい方向け',
        'For building end-to-end fluency in CV, regression/classification, neural networks, Bayesian optimization, crystal graphs, and MLIPs'
      ),
      steps: [
        { label: t('基礎数学＆最適化', 'Math & Optimization'), page: 'math' },
        { label: t('機械学習 (ML)', 'Machine Learning (ML)'), page: 'ml' },
        { label: t('MI（自律探索）', 'MI (Autonomous Search)'), page: 'mi' },
        { label: 'MLIP', page: 'mlip' },
      ],
    },
    {
      title: t('④ 反応解析・メソスケール発展コース', '4. Reaction Pathways & Mesoscale Advanced Track'),
      badge: t('応用・研究向け', 'For Research & Applied'),
      badgeClass: 'badge-amber',
      target: t(
        '遷移状態探索（NEB/MetaD）や粗視化 MD（Martini/DPD）の難所・落とし穴まで押さえたい方向け',
        'For tackling practical pitfalls in transition-state searches (NEB/MetaD) and coarse-grained MD (Martini/DPD)'
      ),
      steps: [
        { label: 'DFT', page: 'dft' },
        { label: t('反応経路探索', 'TS / NEB'), page: 'neb' },
        { label: t('粗視化 MD', 'Coarse-Grained MD'), page: 'cgmd' },
        { label: t('総合クイズ', 'Quiz Hub'), page: 'quiz-hub' },
      ],
    },
  ];

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <BookOpen size={14} /> User Guide · Learning Roadmap · Features &amp; Offline Tips
        </div>
        <h1>{t('アプリの使い方・学習ガイド', 'User Guide & Learning Roadmap')}</h1>
        <p>
          {isEn ? (
            <>
              A complete guide to <strong>MolSim Academy (Multiscale Simulation Learning Lab)</strong>: basic navigation,
              how to use the <strong>3 depth levels (Intro · Core · Advanced)</strong>, goal-oriented learning tracks,{' '}
              <strong>interactive labs, comprehensive randomized quizzes, global search, and local data backup</strong>, plus mobile and offline setup.
            </>
          ) : (
            <>
              <strong>MolSim Academy（マルチスケールシミュレーション学習ラボ）</strong>の基本操作、
              <strong>「入門・基礎・発展」3 段階レベルの使い分け</strong>、目的別のおすすめ学習ルート、
              <strong>体験ラボ・総合ランダムクイズ・検索・データ保存</strong>、そしてスマホ／オフライン活用法までをまとめました。
            </>
          )}
        </p>
      </section>

      {/* 1. 30-second quick start */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>
          <Sparkles size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {t('まずはここから！30 秒でわかる基本の 3 ステップ', 'Start Here: 3-Step Quick Start (30 Seconds)')}
        </h2>
        <div className="grid-3" style={{ gap: 12 }}>
          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <>
                <strong>Step 1: Pick a Topic from the Left Sidebar</strong>
                <br />
                Topics are ordered from Foundations → Molecular Scale → Continuum &amp; ML → Advanced. Not sure where to begin? Start with{' '}
                <strong>Multiscale Overview</strong> or the <strong>Practical Toolkit &amp; Method Finder</strong>.
              </>
            ) : (
              <>
                <strong>Step 1：左メニューからトピックを選ぶ</strong>
                <br />
                「導入・土台」「分子スケール」「連続体・ML」「発展」の順に並んでいます。迷ったらまず
                <strong>「マルチスケール全体図」</strong>か<strong>「実践ツール ＆ 逆引きナビ」</strong>から始めましょう。
              </>
            )}
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <>
                <strong>Step 2: Switch Depth Level &amp; Concept Diagrams</strong>
                <br />
                Use the top level bar on each page to progressively unlock <strong>deeper theory and advanced lab parameters</strong>, and toggle the{' '}
                <strong>&ldquo;Show Diagrams&rdquo; checkbox</strong> on the right to show or hide visual illustrations across all pages.
              </>
            ) : (
              <>
                <strong>Step 2：「入門・基礎・発展」＆ イメージ図を切り替える</strong>
                <br />
                各ページ上部のレベルバーでは、<strong>解説の深さと体験ラボの詳細パラメータ</strong>を段階的に解放できるほか、
                右側の<strong>「イメージ図を表示」チェックボックス</strong>で全ページの解説図を一括 ON/OFF できます。
              </>
            )}
          </div>
          <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.85rem' }}>
            {isEn ? (
              <>
                <strong>Step 3: Experiment → Read → Test Yourself</strong>
                <br />
                Each topic features tabs for Interactive Lab, Theory (with diagrams), Comparison/Practice, and Quizzes. Finish up with the{' '}
                <strong>Comprehensive Quiz Hub</strong> in the left menu for randomized mastery checks.
              </>
            ) : (
              <>
                <strong>Step 3：触る → 読む → クイズで定着</strong>
                <br />
                各ページは「体験ラボ」「原理解説（イメージ図付き）」「比較・実践」「理解度クイズ」のタブ構成です。
                仕上げに左メニューの<strong>「総合理解度クイズ」</strong>でランダム確認テストができます。
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. Recommended learning routes */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>
          <Compass size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {t('目的別おすすめ学習ルート（ボタンから直接ジャンプ）', 'Recommended Learning Tracks (Click Any Step to Jump)')}
        </h2>
        <div className="grid-2" style={{ gap: 14 }}>
          {routes.map((rt) => (
            <div
              key={rt.title}
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <strong style={{ fontSize: '0.92rem' }}>{rt.title}</strong>
                <span className={`badge ${rt.badgeClass}`}>{rt.badge}</span>
              </div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>{rt.target}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 4 }}>
                {rt.steps.map((st, idx) => (
                  <React.Fragment key={st.page + idx}>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => onNavigate(st.page)}
                      style={{ fontSize: '0.78rem' }}
                    >
                      {st.label}
                    </button>
                    {idx < rt.steps.length - 1 && (
                      <ArrowRight size={13} className="text-muted" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Feature map */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>
          <SlidersHorizontal size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {t('便利な機能マップ（使いこなすコツ）', 'Feature Map & Power-User Tips')}
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="styled-table">
            <thead>
              <tr>
                <th>{t('機能・ボタン', 'Feature / Control')}</th>
                <th>{t('場所', 'Location')}</th>
                <th>{t('できること・活用のコツ', 'Capabilities & Tips')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>
                    <FlaskConical size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {t('体験ラボ ＆ 物性リレー', 'Interactive Labs & Property Relay')}
                  </strong>
                </td>
                <td>{t('各トピックの先頭タブ', 'First tab of each topic')}</td>
                <td>
                  {isEn ? (
                    <>
                      In addition to sliders and presets, you can <strong>click directly inside charts to place data points or initial seeds</strong> in the ML regression, overfitting, and gradient descent labs. Multiscale handoff buttons also relay computed properties across <strong>COSMO → FEM → Surrogate → MI</strong>.
                    </>
                  ) : (
                    <>
                      スライダーやプリセット操作に加え、ML 回帰・過学習・勾配降下ラボでは<strong>グラフ内をクリックしてデータ点や初期点を直接配置</strong>できます。
                      また <strong>COSMO → FEM → サロゲート → MI</strong> と計算物性を引き継ぐマルチスケール連携ボタンも備えています。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>{t('実装体験（手順シミュレータ）', 'Workflow Lab (Step-by-Step Simulator)')}</strong>
                </td>
                <td>{t('全 13 トピックの「実装体験」タブ', '"Workflow Lab" tab across all 13 topics')}</td>
                <td>
                  {isEn ? (
                    <>
                      Walk through standard production pipelines step by step for all 13 methods—such as <strong>COSMO-RS (Structure → DFT → .cosmo → Stat. Thermo → γ)</strong> and <strong>FEM (Geometry → BCs → Mesh → Solver → Verification)</strong>. Toggle between <strong>Recommended Best Practice</strong> and <strong>Common Pitfall</strong> to see how upstream mistakes propagate downstream.
                    </>
                  ) : (
                    <>
                      <strong>COSMO-RS（構造→DFT→.cosmo→統計熱力学→γ）</strong>や<strong>FEM（ジオメトリ→境界条件→メッシュ→ソルバー→検証）</strong>など、
                      全 13 手法の標準実装手順をステップ形式で実践体験できます。<strong>「推奨ベストプラクティス」</strong>と<strong>「典型的な失敗例」</strong>を切り替えて上流ミスが下流へ波及する様子も確認できます。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>
                    <HelpCircle size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {t('総合理解度クイズ', 'Comprehensive Quiz Hub')}
                  </strong>
                </td>
                <td>{t('左メニュー「実務ガイド & 辞典」', 'Left sidebar → Reference & Guides')}</td>
                <td>
                  {isEn ? (
                    <>
                      Build custom randomized quizzes from 164 questions across 14 topics by <strong>selecting difficulty levels (Intro / Core / Advanced) and topics via checkboxes</strong>. Supports prioritizing unsolved or weak items and retrying only missed questions afterward.
                    </>
                  ) : (
                    <>
                      全 14 トピック・164 問から<strong>難易度（入門/基礎/発展）とトピックをチェックボックスで自由選択</strong>してランダムテストを実行できます。
                      未正解・苦手問題の優先出題や、テスト後の誤答だけ再挑戦にも対応。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>
                    <Search size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {t('横断検索（Ctrl+K）', 'Global Search (Ctrl+K)')}
                  </strong>
                </td>
                <td>{t('画面右上ツールバー', 'Top-right toolbar')}</td>
                <td>
                  {isEn ? (
                    <>
                      Search instantly across all pages, glossary entries, troubleshooting items, software, references, and history with a single keyword (<code>Cmd+K</code> on macOS).
                    </>
                  ) : (
                    <>
                      キーワード 1 つでページ・用語集・トラブルシューティングを瞬時に横断検索できます（Mac は <code>Cmd+K</code>）。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>
                    <ImageIcon size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    PNG / <FileSpreadsheet size={14} style={{ verticalAlign: 'middle', marginRight: 2 }} />
                    {t('CSV 保存', 'CSV Export')}
                  </strong>
                </td>
                <td>{t('画面右上ツールバー', 'Top-right toolbar')}</td>
                <td>
                  {isEn ? (
                    <>
                      Export the active lab&apos;s chart as <strong>PNG</strong> or its numerical table as <strong>CSV</strong> in one click—ready for reports and slides.
                    </>
                  ) : (
                    <>
                      現在開いている体験ラボのグラフ画像を <strong>PNG</strong> で、表・計測値を <strong>CSV</strong> でワンクリック保存し、レポートや発表資料にそのまま活用できます。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>
                    <Bookmark size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {t('ブックマーク・メモ・復習', 'Bookmarks, Notes & Review')}
                  </strong>
                </td>
                <td>{t('画面右上ツールバー', 'Top-right toolbar')}</td>
                <td>
                  {isEn ? (
                    <>
                      Keep per-page study notes, pin favorite topics, and drill previously missed quiz questions. Supports JSON export/import for cross-device backups.
                    </>
                  ) : (
                    <>
                      ページごとの自由メモ・お気に入り登録・間違えたクイズの一覧復習ができます。JSON 形式での書き出し／読み込みによるバックアップにも対応。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>
                    <Link2 size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {t('用語リンク ＆ 参考文献プルタブ', 'Inline Glossary Links & References')}
                  </strong>
                </td>
                <td>{t('解説文中 ＆ ページ最下部', 'Inline text & page bottom')}</td>
                <td>
                  {isEn ? (
                    <>
                      Click any dotted-underlined technical term to jump to its glossary entry, then return in one click with the top back button. Collapsible reference trays at the bottom of each page include <strong>PDF badges marking verified primary full-text sources</strong>.
                    </>
                  ) : (
                    <>
                      点線下線の専門用語をクリックすると用語集へジャンプし、上部の戻るボタンで元のページへ 1 クリック復帰できます。
                      各ページ最下部の「参考文献」はプルタブ開閉式で、<strong>PDF バッジは一次論文全文確認済み</strong>を示します。
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <strong>{t('💬 学習質問ボット（完全オフライン）', '💬 Study Q&A Bot (100% Offline)')}</strong>
                </td>
                <td>{t('画面右上ツールバー（「メモ・復習」の隣）', 'Top-right toolbar (next to Study Hub)')}</td>
                <td>
                  {isEn ? (
                    <>
                      Searches the built-in glossary, all 13 theory modules, troubleshooting guides, software catalog, and 114 references offline for instant answers. Ask natural questions like &ldquo;MD vs MC&rdquo;, &ldquo;predict solubility&rdquo;, or &ldquo;DFT SCF not converging&rdquo; and jump straight to relevant pages.
                    </>
                  ) : (
                    <>
                      アプリ内の用語集・全 13 分野理論・トラブル診断・ソフト図鑑・参考文献 114 報をオフライン検索して即答します。
                      「MDとMCの違い」「溶解度を予測したい」「DFTのSCFが収束しない」など自然な言葉で質問でき、関連ページへ直接ジャンプできます。
                    </>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Mobile & Offline guide */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>
          <Smartphone size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {t('スマートフォン（iPhone / Android）・オフラインでの使い方', 'Mobile (iPhone / Android) & Offline Usage')}
        </h2>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <>
                <strong>Method A: Add the Hosted URL (PWA) to Home Screen (Recommended)</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                  <li><strong>iPhone (Safari)</strong>: Share button (□↑) → &ldquo;Add to Home Screen&rdquo;</li>
                  <li><strong>Android (Chrome)</strong>: Top-right menu (︙) → &ldquo;Install app / Add to Home screen&rdquo;</li>
                  <li>Once loaded, the Service Worker automatically caches assets so <strong>equations and labs work fully offline, even in Airplane Mode</strong>.</li>
                </ul>
              </>
            ) : (
              <>
                <strong>方法 A：公開 URL（PWA）をホーム画面に追加（おすすめ）</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                  <li><strong>iPhone (Safari)</strong>：共有ボタン（□↑）→「ホーム画面に追加」</li>
                  <li><strong>Android (Chrome)</strong>：右上メニュー（︙）→「アプリをインストール / ホーム画面に追加」</li>
                  <li>一度開くと Service Worker が自動キャッシュするため、<strong>2 回目以降は機内モードでも数式・ラボ含め完全動作</strong>します。</li>
                </ul>
              </>
            )}
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <>
                <strong>Method B: Save the Standalone Offline HTML Locally</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                  <li>Download a single self-contained HTML file from <strong>&ldquo;Save Offline Copy (iOS/Android)&rdquo;</strong> at the bottom of the left sidebar.</li>
                  <li>Open it directly in any desktop browser with no internet required (note: on Android, open local HTML files via Chrome or an HTML Viewer app).</li>
                </ul>
              </>
            ) : (
              <>
                <strong>方法 B：オフライン単一 HTML をローカル保存</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                  <li>左サイドバー下部の<strong>「オフライン版を保存 (iOS/Android)」</strong>から単一 HTML をダウンロード可能。</li>
                  <li>PC ブラウザで直接開くだけでネット不要で動作します（※Android でローカル HTML を開く際は Chrome または HTML Viewer 系アプリから開いてください）。</li>
                </ul>
              </>
            )}
          </div>
        </div>
        <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.82rem' }}>
          <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          {isEn ? (
            <>
              <strong>Privacy &amp; Progress Storage:</strong>{' '}
              Browsing progress, quiz scores, bookmarks, and study notes are stored exclusively in your browser (<code>localStorage</code>) and are never sent to any external server.
            </>
          ) : (
            <>
              <strong>プライバシーと進捗データの保存について：</strong>
              閲覧履歴・クイズ正誤・ブックマーク・学習メモはすべてお使いのブラウザ内（<code>localStorage</code>）にのみ保存され、外部サーバーへ送信されることはありません。
            </>
          )}
        </div>
      </div>

      {/* 4.5 Usage, Download & Disclaimer Notice */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>
          <AlertTriangle size={18} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--amber)' }} />
          {t('ご利用・ダウンロード時の注意点（免責事項・引用・動作環境）', 'Usage & Download Notices (Disclaimers, Citations & Environment)')}
        </h2>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <>
                <strong>When Using in a Web Browser</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.65 }}>
                  <li><strong>AI-Generated Content (User Verification Required):</strong> Explanations, equations, code snippets, and quizzes in this app were <strong>created using generative AI</strong>. Because inaccuracies or oversimplifications cannot be ruled out, <strong>verifying scientific accuracy and suitability rests solely with the user</strong>.</li>
                  <li><strong>Simplified Educational Models:</strong> Calculation outputs and setup previews in the interactive labs and Workflow Labs are simplified approximations for conceptual understanding. Always revalidate with specialist software and official documentation for real designs, publications, or safety assessments.</li>
                  <li><strong>Primary Literature Citation:</strong> When citing references in papers or reports, always check the original article (via its DOI link) rather than citing summaries in this app (institutional access may be required for paywalled journals).</li>
                  <li><strong>Software Directory Licensing:</strong> Free/OSS, Academic-Free, and Commercial tags are indicative as of authoring. Always verify commercial eligibility and current license terms on each official website.</li>
                  <li><strong>CSV Upload &amp; Sensitive Data (MI Lab):</strong> CSV files are processed strictly locally in the browser without external transmission, but adhere to your institution&apos;s security policy before loading unpublished or proprietary datasets.</li>
                  <li><strong>Q&amp;A Bot Scope:</strong> The Q&amp;A Bot searches the built-in offline knowledge base rather than calling an online LLM; queries never leave your device, but uncovered topics may not yield an answer.</li>
                </ul>
              </>
            ) : (
              <>
                <strong>URL を開いてブラウザで利用する際の注意</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.65 }}>
                  <li><strong>生成 AI による作成（妥当性確認は利用者責任）：</strong>本アプリの解説・数式・コード・クイズ等は<strong>生成 AI を用いて作成されています</strong>。誤記や過度な簡略化が含まれる可能性を排除できないため、<strong>内容の科学的妥当性の確認および利用判断はあくまでも利用者ご自身に委ねられます</strong>。</li>
                  <li><strong>教育・学習目的の近似モデル：</strong>体験ラボや「実装体験」で出力される計算結果・設定プレビューは原理理解のための簡易モデルです。実設計・研究論文・安全評価には必ず専門ソフトと公式マニュアルで再検証してください。</li>
                  <li><strong>参考文献・原著引用ルール：</strong>レポート・論文へ引用する際は本アプリの解説ではなく、必ず原著論文（DOI リンク先）の原文を確認してください（有料誌は所属機関購読等が必要）。</li>
                  <li><strong>代表ソフト図鑑のライセンス：</strong>無償・学術無償・有償区分は作成時点の目安です。商用利用可否・最新条項は必ず各ソフトの公式サイトで確認してください。</li>
                  <li><strong>CSV 読み込みと機密データ（MI ラボ）：</strong>CSV データはブラウザ内のみで処理され外部送信されませんが、未公開研究データや企業機密を扱う際は所属組織の情報管理規定に従ってください。</li>
                  <li><strong>質問ボットの仕様：</strong>オンライン生成 AI ではなくアプリ内知識ベースのオフライン検索のため、外部送信されない一方、未収録の話題には回答できない場合があります。</li>
                </ul>
              </>
            )}
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isEn ? (
              <>
                <strong>Data Management, Downloads &amp; System Requirements</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.65 }}>
                  <li><strong>Local Storage &amp; Loss Risk:</strong> Progress, notes, and quiz history are stored only in browser <code>localStorage</code> and are not synced across devices. Clearing site data removes them—export periodic JSON backups via &ldquo;Study Hub&rdquo; in the top right.</li>
                  <li><strong>No Download Needed for Normal Use:</strong> Every feature works directly from the hosted URL (initial load ~3 MB; latest Chrome, Edge, Safari, or Firefox recommended).</li>
                  <li><strong>Mobile OS Restrictions on Standalone HTML:</strong> Android and iOS may block opening standalone local HTML files directly for security reasons. On mobile, &ldquo;Add to Home Screen (PWA)&rdquo; from the hosted URL is recommended (reload to apply updates).</li>
                  <li><strong>Running from Source Code:</strong> Running the GitHub source locally requires <strong>Node.js 20+</strong> and an initial <code>npm install</code>.</li>
                  <li><strong>Device Load, Updates &amp; No Warranty:</strong> Real-time computations use your device CPU and may run slowly on older smartphones. As an independently published educational resource, content may change or be taken offline without notice and is provided strictly AS IS without warranty under the MIT License.</li>
                </ul>
              </>
            ) : (
              <>
                <strong>データ管理・ダウンロード・動作環境に関する注意</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.65 }}>
                  <li><strong>データ保存と消去リスク：</strong>進捗・メモ・クイズ履歴はブラウザの <code>localStorage</code> にのみ保存され、端末間同期されません。履歴削除で消えるため、右上の「メモ・復習」から JSON バックアップを推奨します。</li>
                  <li><strong>通常利用はダウンロード不要：</strong>公開 URL を開くだけで全機能が使えます（初回のみ約 3 MB 読込、最新 Chrome / Edge / Safari / Firefox 推奨）。</li>
                  <li><strong>スマホ単体 HTML の OS 制限：</strong>Android / iOS では単体 HTML ファイルを直接タップしてもセキュリティ制限で開けない場合があります。スマホは公開 URL から「ホーム画面に追加（PWA）」を推奨します（更新反映時はリロード）。</li>
                  <li><strong>ソースコード実行要件：</strong>GitHub からソースをダウンロードしてローカル起動する場合は <strong>Node.js 20 以上</strong>と初回 <code>npm install</code> が必要です。</li>
                  <li><strong>端末負荷・公開変更・無保証：</strong>リアルタイム計算は端末 CPU を使用するため、古いスマホ等では動作が重くなる場合があります。個人公開教材のため予告なく内容変更・公開停止を行う場合があり、MIT License のもと一切の無保証（AS IS）で提供されます。</li>
                </ul>
              </>
            )}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            paddingTop: 8,
            borderTop: '1px solid rgba(148,163,184,0.18)',
          }}
        >
          <span className="text-secondary" style={{ fontSize: '0.82rem' }}>
            {t(
              '誤記・数式の不具合・追加してほしい教材やラボがあれば、GitHub Issues からお気軽にご報告・ご提案ください。',
              'Spotted a scientific typo, UI bug, or topic you would like added? Please let us know via GitHub Issues.'
            )}
          </span>
          <a
            href="https://github.com/rthk080117/molsim-academy/issues/new/choose"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary btn-sm"
            style={{ textDecoration: 'none' }}
          >
            {t('誤記報告・機能リクエスト (GitHub Issues) ↗', 'Report Issue / Feature Request (GitHub Issues) ↗')}
          </a>
        </div>
      </div>

      {/* 5. Quick jump buttons */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <strong style={{ fontSize: '0.92rem' }}>
          {t('さっそく学習を始めてみましょう！', 'Ready to dive in? Start exploring!')}
        </strong>
        <div className="preset-row">
          <button className="btn-primary btn-sm" onClick={() => onNavigate('overview')}>
            {t('マルチスケール全体図へ', 'Go to Multiscale Overview')}
          </button>
          <button className="btn-secondary btn-sm" onClick={() => onNavigate('toolkit')}>
            {t('手法逆引きナビ（どれを使う？）', 'Method Finder (Which Tool?)')}
          </button>
          <button className="btn-secondary btn-sm" onClick={() => onNavigate('quiz-hub')}>
            {t('総合理解度クイズ（ランダム）', 'Comprehensive Quiz Hub')}
          </button>
        </div>
      </div>
    </GlossaryScope>
  );
};
