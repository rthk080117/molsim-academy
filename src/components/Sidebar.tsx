import React from 'react';
import {
  Atom,
  Compass,
  History,
  Sigma,
  Activity,
  Droplets,
  Dices,
  Cpu,
  Mountain,
  Layers,
  Waves,
  Sparkles,
  BrainCircuit,
  Database,
  Wrench,
  Calculator,
  Package,
  BookMarked,
  BookOpenCheck,
  BookOpen,
  HelpCircle,
  Moon,
  Sun,
  Trophy,
  X,
  Download,
} from 'lucide-react';
import { PageId } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface SidebarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  visitedCount: number;
  totalPages: number;
  solvedQuizzes: number;
  totalQuizzes: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  darkMode,
  onToggleDark,
  visitedCount,
  totalPages,
  solvedQuizzes,
  totalQuizzes,
  mobileOpen,
  onCloseMobile,
}) => {
  const { t } = useLanguage();
  const navGroups: {
    heading: string;
    items: {
      id: PageId;
      label: string;
      badge?: string;
      icon: React.ReactNode;
    }[];
  }[] = [
    {
      heading: t('導入・全体像', 'Start & Foundations'),
      items: [
        { id: 'overview', label: t('マルチスケール全体図', 'Multiscale Overview'), icon: <Compass size={17} /> },
        { id: 'guide', label: t('アプリの使い方・ガイド', 'User Guide & Roadmap'), badge: t('案内', 'Guide'), icon: <BookOpen size={17} /> },
        { id: 'history', label: t('歴史タイムライン', 'Historical Timeline'), icon: <History size={17} /> },
        { id: 'math', label: t('基礎数学・最適化 ＆ 統計学', 'Math, Optimization & Stats'), badge: t('土台', 'Core'), icon: <Sigma size={17} /> },
      ],
    },
    {
      heading: t('分子スケール（基礎・体験ラボ）', 'Molecular Scale (Core Labs)'),
      items: [
        { id: 'dft', label: t('DFT（密度汎関数理論）', 'DFT (Density Functional)'), badge: 'SCF', icon: <Atom size={17} /> },
        { id: 'md', label: t('MDシミュレーション & 力場', 'MD & Force Fields'), badge: '2D LJ', icon: <Activity size={17} /> },
        { id: 'mc', label: t('モンテカルロ法（MC）', 'Monte Carlo (MC/GCMC)'), badge: 'Ising', icon: <Dices size={17} /> },
        { id: 'cosmo', label: 'COSMO-RS / COSMO-SAC', badge: 'σ-prof', icon: <Droplets size={17} /> },
        { id: 'mlip', label: t('機械学習ポテンシャル (MLIP)', 'ML Potentials (MLIP)'), badge: 'AI', icon: <Cpu size={17} /> },
      ],
    },
    {
      heading: t('連続体・機械学習（基礎）', 'Continuum & Machine Learning'),
      items: [
        {
          id: 'fem',
          label: t('有限要素法（FEM：CFD・マイクロ波）', 'FEM (CFD & Microwave)'),
          badge: 'CFD/MW',
          icon: <Waves size={17} />,
        },
        {
          id: 'ml',
          label: t('機械学習（ML：分類/回帰/NN）', 'Machine Learning (ML)'),
          badge: t('8+8手法', '8+8'),
          icon: <BrainCircuit size={17} />,
        },
      ],
    },
    {
      heading: t('発展（応用・統合ラボ）', 'Advanced & Integrated Labs'),
      items: [
        { id: 'neb', label: t('反応経路探索（TS / NEB）', 'Reaction Paths (NEB/MetaD)'), badge: t('発展', 'Adv'), icon: <Mountain size={17} /> },
        { id: 'cgmd', label: t('粗視化 MD（CG-MD / DPD）', 'Coarse-Grained MD (DPD)'), badge: t('発展', 'Adv'), icon: <Layers size={17} /> },
        {
          id: 'surrogate',
          label: t('サロゲートモデル（PINNs / FNO）', 'Surrogate Models (ROM/FNO)'),
          badge: t('発展', 'Adv'),
          icon: <Sparkles size={17} />,
        },
        {
          id: 'piml',
          label: 'Physics-Informed ML (PIML)',
          badge: t('発展', 'Adv'),
          icon: <Atom size={17} />,
        },
        {
          id: 'mi',
          label: t('マテリアルズインフォマティクス（MI）', 'Materials Informatics (MI)'),
          badge: t('発展', 'Adv'),
          icon: <Database size={17} />,
        },
      ],
    },
    {
      heading: t('実務ガイド & 辞典', 'Practice Tools & Reference'),
      items: [
        { id: 'quiz-hub', label: t('総合理解度クイズ (ランダム)', 'Quiz Hub (Random Test)'), badge: t(`${totalQuizzes}問`, `${totalQuizzes}Q`), icon: <HelpCircle size={17} /> },
        { id: 'toolkit', label: t('実践ツール & 逆引きナビ', 'Toolkit & Method Selector'), badge: 'Tools', icon: <Wrench size={17} /> },
        { id: 'units', label: t('単位換算・物性計算', 'Unit & Property Converter'), badge: t('換算', 'Units'), icon: <Calculator size={17} /> },
        { id: 'software', label: t('代表ソフト図鑑 (無償/有償)', 'Software Catalog (OSS/Paid)'), icon: <Package size={17} /> },
        { id: 'glossary', label: t('用語集 & 検索', 'Glossary & Search'), icon: <BookMarked size={17} /> },
        { id: 'references', label: t('参考文献リスト', 'Reference Library'), icon: <BookOpenCheck size={17} /> },
      ],
    },
  ];

  const progressPct = Math.round(
    ((visitedCount / Math.max(1, totalPages)) * 0.5 +
      (solvedQuizzes / Math.max(1, totalQuizzes)) * 0.5) *
      100
  );

  const handleNavClick = (id: PageId) => {
    onNavigate(id);
    onCloseMobile();
  };

  const isHttpHosted =
    typeof window !== 'undefined' &&
    window.location.protocol.startsWith('http') &&
    !(window as unknown as { __MOLSIM_OFFLINE__?: boolean }).__MOLSIM_OFFLINE__;

  return (
    <>
      {mobileOpen && (
        <div
          className="mobile-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand-row">
          <div className="sidebar-brand" onClick={() => handleNavClick('overview')}>
            <div className="brand-icon">
              <Atom size={23} />
            </div>
            <div>
              <div className="brand-name">MolSim Academy</div>
              <div className="brand-sub">{t('マルチスケールシミュレーション学習ラボ', 'Multiscale Simulation Learning Lab')}</div>
            </div>
          </div>
          <button
            className="mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="メニューを閉じる"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => (
            <div key={group.heading} className="nav-group">
              <div className="nav-group-title">{group.heading}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                  {item.badge && <span className="nav-badge live">{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.09)',
              borderRadius: 10,
              padding: '10px 12px',
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: 6 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#e2e8f0', fontWeight: 600 }}>
                <Trophy size={13} style={{ color: '#fbbf24' }} /> {t('学習進捗', 'Progress')}
              </span>
              <span className="mono" style={{ color: '#38bdf8', fontWeight: 700 }}>
                {progressPct}%
              </span>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 99,
                background: 'rgba(255,255,255,0.1)',
                overflow: 'hidden',
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #38bdf8, #34d399)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#94a3b8' }}>
              <span>{t('閲覧', 'Visited')}: {visitedCount}/{totalPages}</span>
              <span>{t('クイズ正解', 'Quizzes')}: {solvedQuizzes}/{totalQuizzes}</span>
            </div>
          </div>

          <button className="theme-toggle" onClick={onToggleDark}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            <span>{darkMode ? t('ライトモードへ', 'Light Mode') : t('ダークモードへ', 'Dark Mode')}</span>
          </button>
          {isHttpHosted && (
            <a
              href="./MolSim-Academy-Offline-Mobile.html"
              download="MolSim-Academy-Offline-Mobile.html"
              className="theme-toggle"
              style={{
                marginTop: 8,
                textDecoration: 'none',
                borderColor: 'rgba(56, 189, 248, 0.35)',
                color: '#7dd3fc',
              }}
            >
              <Download size={16} />
              <span>{t('オフライン版を保存 (iOS/Android)', 'Save Offline HTML (Mobile)')}</span>
            </a>
          )}
          <div className="sidebar-version">
            {isHttpHosted ? 'Multiscale Full Edition · iOS/Android' : 'Offline Standalone · iOS/Android Ready'}
          </div>
        </div>
      </aside>
    </>
  );
};
