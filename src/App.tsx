import React, { useEffect, useState } from 'react';
import { Menu, Search, Bookmark, BookOpen, Image as ImageIcon, FileSpreadsheet, MessageSquare, Globe } from 'lucide-react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { Sidebar } from './components/Sidebar';
import { LevelProvider } from './components/LevelSwitcher';
import { GlossaryProvider } from './components/GlossaryContext';
import { NavigationProvider } from './components/NavigationContext';
import { getSolvedQuizIds, getWrongQuizIds } from './components/QuizSection';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LocalChatbotWidget } from './components/LocalChatbotWidget';
import {
  BOOKMARKS_KEY,
  loadBookmarks,
  loadNotes,
  NOTES_KEY,
  StudyHubDrawer,
} from './components/StudyHubDrawer';
import { exportActiveLabCsv, exportActiveLabPng } from './utils/exportLab';
import { OverviewPage } from './pages/OverviewPage';
import { GuidePage } from './pages/GuidePage';
import { HistoryPage } from './pages/HistoryPage';
import { MathStatsPage } from './pages/MathStatsPage';
import { MDPage } from './pages/MDPage';
import { DFTPage } from './pages/DFTPage';
import { NEBPage } from './pages/NEBPage';
import { MCPage } from './pages/MCPage';
import { CosmoPage } from './pages/CosmoPage';
import { MLIPPage } from './pages/MLIPPage';
import { CGMDPage } from './pages/CGMDPage';
import { MultiscaleFEMPage } from './pages/MultiscaleFEMPage';
import { SurrogatePage } from './pages/SurrogatePage';
import { PIMLPage } from './pages/PIMLPage';
import { MLPage } from './pages/MLPage';
import { MIPage } from './pages/MIPage';
import { ToolkitPage } from './pages/ToolkitPage';
import { QuizHubPage } from './pages/QuizHubPage';
import { UnitConverterPage } from './pages/UnitConverterPage';
import { SoftwarePage } from './pages/SoftwarePage';
import { GlossaryPage } from './pages/GlossaryPage';
import { ReferencesPage } from './pages/ReferencesPage';
import { QUIZ_QUESTIONS } from './data/quizData';
import { DifficultyLevel, PageId } from './types';

const PAGE_TITLES_JA: Record<PageId, string> = {
  overview: 'マルチスケール全体図',
  guide: 'アプリの使い方・学習ガイド',
  history: '歴史タイムライン',
  math: '基礎数学 ＆ 統計学（シミュレーションの土台）',
  dft: 'DFT（密度汎関数理論）',
  neb: '反応経路探索（TS / NEB）',
  md: 'MDシミュレーション & 力場',
  mc: 'モンテカルロ法（MC / GCMC）',
  cosmo: 'COSMO-RS / COSMO-SAC',
  mlip: '機械学習ポテンシャル (MLIP)',
  cgmd: '粗視化 MD（CG-MD / DPD）',
  fem: '有限要素法（FEM：CFD・マイクロ波）',
  surrogate: 'サロゲートモデル（PINNs / FNO / ROM）',
  piml: 'Physics-Informed 機械学習（PIML）',
  ml: '機械学習（ML：手法と基礎理論）',
  mi: 'マテリアルズインフォマティクス（MI）',
  toolkit: '実践ツール & 逆引きナビ',
  'quiz-hub': '総合理解度クイズ（ランダムテスト）',
  units: '単位換算・物性計算',
  software: '代表ソフトウェア図鑑',
  glossary: '用語集 & 検索',
  references: '参考文献リスト',
};

const PAGE_TITLES_EN: Record<PageId, string> = {
  overview: 'Multiscale Overview',
  guide: 'User Guide & Learning Roadmap',
  history: 'Historical Timeline',
  math: 'Foundational Math, Optimization & Statistics',
  dft: 'DFT (Density Functional Theory)',
  neb: 'Reaction Path Search (TS / NEB / MetaD)',
  md: 'Molecular Dynamics & Force Fields',
  mc: 'Monte Carlo Methods (MC / GCMC / kMC)',
  cosmo: 'COSMO-RS / COSMO-SAC',
  mlip: 'Machine Learning Potentials (MLIP)',
  cgmd: 'Coarse-Grained MD (CG-MD / DPD)',
  fem: 'Finite Element Method (FEM: CFD & Microwave)',
  surrogate: 'Surrogate Models (EGO / ROM / FNO)',
  piml: 'Physics-Informed ML (PIML)',
  ml: 'Machine Learning (ML: Methods & Theory)',
  mi: 'Materials Informatics (MI)',
  toolkit: 'Practical Toolkit & Method Selector',
  'quiz-hub': 'Comprehensive Quiz Hub (Random Test)',
  units: 'Unit Converter & Property Calculator',
  software: 'Representative Software Catalog',
  glossary: 'Glossary & Search',
  references: 'Reference Library',
};

const VISITED_KEY = 'molsim_visited_pages_v3';
const SHOW_DIAGRAMS_KEY = 'molsim_show_diagrams_v1';
const ALL_TRACKED_PAGES: PageId[] = [
  'overview',
  'guide',
  'history',
  'math',
  'dft',
  'neb',
  'md',
  'mc',
  'cosmo',
  'mlip',
  'cgmd',
  'fem',
  'surrogate',
  'piml',
  'ml',
  'mi',
  'toolkit',
  'quiz-hub',
  'units',
  'software',
  'glossary',
  'references',
];

function loadVisited(): PageId[] {
  try {
    const raw = localStorage.getItem(VISITED_KEY);
    return raw ? (JSON.parse(raw) as PageId[]) : ['overview'];
  } catch {
    return ['overview'];
  }
}

const AppInner: React.FC = () => {
  const { lang, isEn, toggleLang, t } = useLanguage();
  const PAGE_TITLES = isEn ? PAGE_TITLES_EN : PAGE_TITLES_JA;
  const [page, setPage] = useState<PageId>('overview');
  const [level, setLevel] = useState<DifficultyLevel>('beginner');
  const [showDiagrams, setShowDiagrams] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(SHOW_DIAGRAMS_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [relayedMaterialId, setRelayedMaterialId] = useState<string | undefined>(undefined);
  const [relayNotice, setRelayNotice] = useState<string | null>(null);
  const [targetGlossaryId, setTargetGlossaryId] = useState<string | null>(null);
  const [glossaryJumpNonce, setGlossaryJumpNonce] = useState<number>(0);
  const [glossaryReturnPage, setGlossaryReturnPage] = useState<PageId | null>(null);
  const [visitedPages, setVisitedPages] = useState<PageId[]>(loadVisited);
  const [solvedQuizzes, setSolvedQuizzes] = useState<number>(() => getSolvedQuizIds().length);
  const [wrongQuizIds, setWrongQuizIds] = useState<string[]>(() => getWrongQuizIds());
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [studyHubOpen, setStudyHubOpen] = useState<boolean>(false);
  const [chatbotOpen, setChatbotOpen] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<PageId[]>(loadBookmarks);
  const [notes, setNotes] = useState<Record<string, string>>(loadNotes);
  const [toolkitInitialTab, setToolkitInitialTab] = useState<'wizard' | 'project' | 'troubleshoot' | 'templates'>('wizard');
  const [toolkitTabNonce, setToolkitTabNonce] = useState<number>(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const onProgress = () => {
      setSolvedQuizzes(getSolvedQuizIds().length);
      setWrongQuizIds(getWrongQuizIds());
    };
    const onStudyImported = () => {
      setBookmarks(loadBookmarks());
      setNotes(loadNotes());
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('molsim-progress-updated', onProgress);
    window.addEventListener('molsim-study-imported', onStudyImported);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('molsim-progress-updated', onProgress);
      window.removeEventListener('molsim-study-imported', onStudyImported);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const showToast = (msg: string) => {
    setRelayNotice(msg);
    setTimeout(() => setRelayNotice(null), 4200);
  };

  const handleToggleBookmark = (pid: PageId) => {
    setBookmarks((prev) => {
      const next = prev.includes(pid) ? prev.filter((p) => p !== pid) : [...prev, pid];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSaveNote = (pid: PageId, text: string) => {
    setNotes((prev) => {
      const next = { ...prev, [pid]: text };
      try {
        localStorage.setItem(NOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleExportPng = async () => {
    const msg = await exportActiveLabPng(PAGE_TITLES[page]);
    showToast(msg);
  };

  const handleExportCsv = () => {
    const msg = exportActiveLabCsv(PAGE_TITLES[page]);
    showToast(msg);
  };

  const handleNavigate = (next: PageId) => {
    setPage(next);
    if (next !== 'glossary') {
      setTargetGlossaryId(null);
      setGlossaryReturnPage(null);
    }
    setVisitedPages((prev) => {
      if (prev.includes(next)) return prev;
      const updated = [...prev, next];
      try {
        localStorage.setItem(VISITED_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  const handleJumpToGlossaryTerm = (termId: string) => {
    if (page !== 'glossary') {
      setGlossaryReturnPage(page);
    }
    setTargetGlossaryId(termId);
    setGlossaryJumpNonce((n) => n + 1);
    setPage('glossary');
    setVisitedPages((prev) => {
      if (prev.includes('glossary')) return prev;
      const updated: PageId[] = [...prev, 'glossary'];
      try {
        localStorage.setItem(VISITED_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleRelayCosmoToFEM = (materialId: string) => {
    setRelayedMaterialId(materialId);
    setRelayNotice(
      t(
        `COSMO-RS/SAC ラボから溶媒 (${materialId}) の物性を FEM マイクロ波×CFD ラボへ引き継ぎました！`,
        `Relayed solvent (${materialId}) properties from COSMO-RS/SAC Lab to FEM Microwave×CFD Lab!`
      )
    );
    handleNavigate('fem');
    setTimeout(() => setRelayNotice(null), 5000);
  };

  const handleRelayFEMToSurrogate = (materialId: string) => {
    setRelayedMaterialId(materialId);
    setRelayNotice(
      t(
        `FEM 連成ラボの溶媒 (${materialId}) を引き継ぎ、サロゲートモデル逆設計ラボへ移動しました！`,
        `Relayed solvent (${materialId}) from FEM Multiphysics Lab to Surrogate Inverse Design Lab!`
      )
    );
    handleNavigate('surrogate');
    setTimeout(() => setRelayNotice(null), 5000);
  };

  const handleRelaySurrogateToMI = () => {
    setRelayNotice(
      t(
        'サロゲート逆設計からマテリアルズインフォマティクス（ベイズ最適化・CSV解析）へ移動しました！',
        'Moved from Surrogate Inverse Design to Materials Informatics (Bayesian Optimization & CSV Analysis)!'
      )
    );
    handleNavigate('mi');
    setTimeout(() => setRelayNotice(null), 5000);
  };

  const handleToggleDiagrams = () => {
    setShowDiagrams((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SHOW_DIAGRAMS_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <NavigationProvider onNavigate={handleNavigate}>
    <GlossaryProvider onJumpToTerm={handleJumpToGlossaryTerm}>
      <LevelProvider
        level={level}
        onChange={setLevel}
        showDiagrams={showDiagrams}
        onToggleDiagrams={handleToggleDiagrams}
      >
      <div className="app-shell">
      <Sidebar
        currentPage={page}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        visitedCount={visitedPages.length}
        totalPages={ALL_TRACKED_PAGES.length}
        solvedQuizzes={solvedQuizzes}
        totalQuizzes={QUIZ_QUESTIONS.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="main-area">
        <header className="top-bar">
          <div className="top-bar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="メニューを開く"
            >
              <Menu size={22} />
            </button>
            <div className="top-bar-title">
              <span>{PAGE_TITLES[page]}</span>
            </div>
          </div>
          <div className="top-bar-actions">
            <button
              type="button"
              className="btn-secondary btn-sm top-action-btn"
              onClick={toggleLang}
              title={t('英語表示（English）へ切り替え', 'Switch to Japanese (日本語)')}
              aria-label={t('Switch language to English', '言語を日本語に切り替え')}
              style={{ fontWeight: 700 }}
            >
              <Globe size={14} />
              <span>{lang === 'ja' ? 'EN' : '日本語'}</span>
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm top-action-btn"
              onClick={() => setSearchOpen(true)}
              title={t('全ページ横断クイック検索 (Ctrl+K)', 'Quick search across all pages (Ctrl+K)')}
            >
              <Search size={14} />
              <span className="action-label">{t('横断検索', 'Search')}</span>
              <kbd className="kbd-hint">Ctrl+K</kbd>
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm top-action-btn"
              onClick={handleExportPng}
              title={t('現在のシミュレータ画像を PNG 保存', 'Export active simulator chart as PNG')}
            >
              <ImageIcon size={14} />
              <span className="action-label">PNG</span>
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm top-action-btn"
              onClick={handleExportCsv}
              title={t('現在の計測値・パラメータ・表を CSV 保存', 'Export active metrics and table as CSV')}
            >
              <FileSpreadsheet size={14} />
              <span className="action-label">CSV</span>
            </button>
            <button
              type="button"
              className={`btn-secondary btn-sm top-action-btn ${bookmarks.includes(page) ? 'active-pill' : ''}`}
              onClick={() => handleToggleBookmark(page)}
              title={t('このページをブックマーク', 'Bookmark this page')}
              aria-label={t('このページをブックマーク', 'Bookmark this page')}
            >
              <Bookmark size={14} fill={bookmarks.includes(page) ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm top-action-btn"
              onClick={() => setStudyHubOpen(true)}
              title={t('学習メモ・ブックマーク・苦手クイズ復習', 'Study notes, bookmarks & wrong-quiz review')}
            >
              <BookOpen size={14} />
              <span className="action-label">{t('メモ・復習', 'Notes')}</span>
              {wrongQuizIds.length > 0 && (
                <span className="badge badge-rose" style={{ padding: '1px 5px', fontSize: '0.68rem' }}>
                  {wrongQuizIds.length}
                </span>
              )}
            </button>
            <button
              type="button"
              className={`btn-secondary btn-sm top-action-btn ${chatbotOpen ? 'active-pill' : ''}`}
              onClick={() => setChatbotOpen((v) => !v)}
              title={t('アプリ内蔵・完全オフライン学習質問ボット', 'Built-in 100% offline study Q&A bot')}
              aria-label={t('学習質問ボットを開く', 'Toggle study Q&A bot')}
            >
              <MessageSquare size={14} />
              <span className="action-label">{t('質問ボット', 'Ask Bot')}</span>
            </button>
          </div>
        </header>

        <main className="page-content">
          {relayNotice && (
            <div className="callout callout-emerald" style={{ margin: 0, fontWeight: 600 }}>
              🔗 {t('マルチスケール連携', 'Multiscale Relay')}: {relayNotice}
            </div>
          )}

          {page === 'overview' && (
            <OverviewPage level={level} onNavigate={handleNavigate} />
          )}
          {page === 'guide' && <GuidePage onNavigate={handleNavigate} />}
          {page === 'history' && <HistoryPage level={level} />}
          {page === 'math' && <MathStatsPage level={level} />}
          {page === 'dft' && <DFTPage level={level} />}
          {page === 'neb' && <NEBPage level={level} />}
          {page === 'md' && <MDPage level={level} />}
          {page === 'mc' && <MCPage level={level} />}
          {page === 'cosmo' && (
            <CosmoPage level={level} onRelayToFEM={handleRelayCosmoToFEM} />
          )}
          {page === 'mlip' && <MLIPPage level={level} />}
          {page === 'cgmd' && <CGMDPage level={level} />}
          {page === 'fem' && (
            <MultiscaleFEMPage
              level={level}
              relayedMaterialId={relayedMaterialId}
              onRelayToSurrogate={handleRelayFEMToSurrogate}
            />
          )}
          {page === 'surrogate' && (
            <SurrogatePage
              level={level}
              relayedMaterialId={relayedMaterialId}
              onRelayToFEM={() => handleNavigate('fem')}
              onRelayToMI={handleRelaySurrogateToMI}
            />
          )}
          {page === 'piml' && <PIMLPage level={level} />}
          {page === 'ml' && <MLPage level={level} />}
          {page === 'mi' && <MIPage level={level} />}
          {page === 'toolkit' && (
            <ToolkitPage
              key={toolkitTabNonce}
              onNavigate={handleNavigate}
              initialTab={toolkitInitialTab}
            />
          )}
          {page === 'quiz-hub' && <QuizHubPage />}
          {page === 'units' && <UnitConverterPage />}
          {page === 'software' && <SoftwarePage />}
          {page === 'glossary' && (
            <GlossaryPage
              targetTermId={targetGlossaryId}
              jumpNonce={glossaryJumpNonce}
              returnPageTitle={glossaryReturnPage ? PAGE_TITLES[glossaryReturnPage] : null}
              onReturn={
                glossaryReturnPage
                  ? () => {
                      const back = glossaryReturnPage;
                      setGlossaryReturnPage(null);
                      setTargetGlossaryId(null);
                      handleNavigate(back);
                    }
                  : undefined
              }
            />
          )}
          {page === 'references' && <ReferencesPage />}
        </main>
      </div>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        pageTitles={PAGE_TITLES}
        onNavigate={handleNavigate}
        onJumpGlossary={handleJumpToGlossaryTerm}
        onOpenTroubleshoot={() => {
          setToolkitInitialTab('troubleshoot');
          setToolkitTabNonce((n) => n + 1);
          handleNavigate('toolkit');
        }}
      />

      <StudyHubDrawer
        open={studyHubOpen}
        onClose={() => setStudyHubOpen(false)}
        currentPage={page}
        pageTitles={PAGE_TITLES}
        bookmarks={bookmarks}
        onToggleBookmark={handleToggleBookmark}
        notes={notes}
        onSaveNote={handleSaveNote}
        onNavigate={handleNavigate}
        wrongQuizIds={wrongQuizIds}
      />

      <LocalChatbotWidget
        open={chatbotOpen}
        onClose={() => setChatbotOpen(false)}
        currentPage={page}
        onNavigate={handleNavigate}
        onJumpGlossary={handleJumpToGlossaryTerm}
      />
      </LevelProvider>
    </GlossaryProvider>
    </NavigationProvider>
  );
};

export const App: React.FC = () => (
  <LanguageProvider>
    <AppInner />
  </LanguageProvider>
);

export default App;
