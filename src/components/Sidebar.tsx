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
      heading: '導入・全体像',
      items: [
        { id: 'overview', label: 'マルチスケール全体図', icon: <Compass size={17} /> },
        { id: 'guide', label: 'アプリの使い方・ガイド', badge: '案内', icon: <BookOpen size={17} /> },
        { id: 'history', label: '歴史タイムライン', icon: <History size={17} /> },
        { id: 'math', label: '基礎数学・最適化 ＆ 統計学', badge: '土台', icon: <Sigma size={17} /> },
      ],
    },
    {
      heading: '分子スケール（基礎・体験ラボ）',
      items: [
        { id: 'dft', label: 'DFT（密度汎関数理論）', badge: 'SCF', icon: <Atom size={17} /> },
        { id: 'md', label: 'MDシミュレーション & 力場', badge: '2D LJ', icon: <Activity size={17} /> },
        { id: 'mc', label: 'モンテカルロ法（MC）', badge: 'Ising', icon: <Dices size={17} /> },
        { id: 'cosmo', label: 'COSMO-RS / COSMO-SAC', badge: 'σ-prof', icon: <Droplets size={17} /> },
        { id: 'mlip', label: '機械学習ポテンシャル (MLIP)', badge: 'AI', icon: <Cpu size={17} /> },
      ],
    },
    {
      heading: '連続体・機械学習（基礎）',
      items: [
        {
          id: 'fem',
          label: '有限要素法（FEM：CFD・マイクロ波）',
          badge: 'CFD/MW',
          icon: <Waves size={17} />,
        },
        {
          id: 'ml',
          label: '機械学習（ML：分類/回帰/NN）',
          badge: '8+8手法',
          icon: <BrainCircuit size={17} />,
        },
      ],
    },
    {
      heading: '発展（応用・統合ラボ）',
      items: [
        { id: 'neb', label: '反応経路探索（TS / NEB）', badge: '発展', icon: <Mountain size={17} /> },
        { id: 'cgmd', label: '粗視化 MD（CG-MD / DPD）', badge: '発展', icon: <Layers size={17} /> },
        {
          id: 'surrogate',
          label: 'サロゲートモデル（PINNs / FNO）',
          badge: '発展',
          icon: <Sparkles size={17} />,
        },
        {
          id: 'piml',
          label: 'Physics-Informed ML (PIML)',
          badge: '発展',
          icon: <Atom size={17} />,
        },
        {
          id: 'mi',
          label: 'マテリアルズインフォマティクス（MI）',
          badge: '発展',
          icon: <Database size={17} />,
        },
      ],
    },
    {
      heading: '実務ガイド & 辞典',
      items: [
        { id: 'quiz-hub', label: '総合理解度クイズ (ランダム)', badge: `${totalQuizzes}問`, icon: <HelpCircle size={17} /> },
        { id: 'toolkit', label: '実践ツール & 逆引きナビ', badge: 'New', icon: <Wrench size={17} /> },
        { id: 'units', label: '単位換算・物性計算', badge: '換算', icon: <Calculator size={17} /> },
        { id: 'software', label: '代表ソフト図鑑 (無償/有償)', icon: <Package size={17} /> },
        { id: 'glossary', label: '用語集 & 検索', icon: <BookMarked size={17} /> },
        { id: 'references', label: '参考文献リスト', icon: <BookOpenCheck size={17} /> },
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
              <div className="brand-sub">マルチスケールシミュレーション学習ラボ</div>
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
                <Trophy size={13} style={{ color: '#fbbf24' }} /> 学習進捗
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
              <span>閲覧: {visitedCount}/{totalPages}</span>
              <span>クイズ正解: {solvedQuizzes}/{totalQuizzes}</span>
            </div>
          </div>

          <button className="theme-toggle" onClick={onToggleDark}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            <span>{darkMode ? 'ライトモードへ' : 'ダークモードへ'}</span>
          </button>
          {isHttpHosted && (
            <a
              href="/MolSim-Academy-Offline-Mobile.html"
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
              <span>オフライン版を保存 (iOS/Android)</span>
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
