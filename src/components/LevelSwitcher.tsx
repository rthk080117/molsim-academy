import React, { createContext, useContext, useMemo } from 'react';
import { Sparkles, BookOpen, GraduationCap, Image as ImageIcon } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface LevelContextValue {
  level: DifficultyLevel;
  onChange: (level: DifficultyLevel) => void;
  showDiagrams: boolean;
  onToggleDiagrams: () => void;
}

const LevelContext = createContext<LevelContextValue>({
  level: 'beginner',
  onChange: () => {},
  showDiagrams: true,
  onToggleDiagrams: () => {},
});

export function useShowDiagrams(): boolean {
  return useContext(LevelContext).showDiagrams;
}

export const LevelProvider: React.FC<{
  level: DifficultyLevel;
  onChange: (level: DifficultyLevel) => void;
  showDiagrams: boolean;
  onToggleDiagrams: () => void;
  children: React.ReactNode;
}> = ({ level, onChange, showDiagrams, onToggleDiagrams, children }) => {
  const value = useMemo(
    () => ({ level, onChange, showDiagrams, onToggleDiagrams }),
    [level, onChange, showDiagrams, onToggleDiagrams]
  );
  return <LevelContext.Provider value={value}>{children}</LevelContext.Provider>;
};

interface LevelSwitcherProps {
  level: DifficultyLevel;
  onChange: (level: DifficultyLevel) => void;
}

const LEVELS: {
  id: DifficultyLevel;
  labelJa: string;
  labelEn: string;
  subJa: string;
  subEn: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'beginner',
    labelJa: '入門',
    labelEn: 'Beginner',
    subJa: '直感・イメージ',
    subEn: 'Intuition',
    icon: <Sparkles size={15} />,
  },
  {
    id: 'intermediate',
    labelJa: '基礎',
    labelEn: 'Intermediate',
    subJa: '支配方程式',
    subEn: 'Equations',
    icon: <BookOpen size={15} />,
  },
  {
    id: 'advanced',
    labelJa: '発展',
    labelEn: 'Advanced',
    subJa: '導出・応用理論',
    subEn: 'Derivations',
    icon: <GraduationCap size={15} />,
  },
];

export const LevelSwitcher: React.FC<LevelSwitcherProps> = ({ level, onChange }) => {
  const { t } = useLanguage();
  return (
    <div className="level-switcher" role="tablist" aria-label={t('解説レベル切替', 'Select learning level')}>
      {LEVELS.map((item) => {
        const active = level === item.id;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={active}
            className={`level-btn level-btn-${item.id} ${active ? 'active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span className="level-btn-icon">{item.icon}</span>
            <span className="level-btn-text">
              <strong>{t(item.labelJa, item.labelEn)}</strong>
              <small>{t(item.subJa, item.subEn)}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
};

/**
 * Inline level control bar placed immediately above page sub-tabs (体験ラボ / 原理解説 / クイズ etc.),
 * including the global checkbox to toggle all conceptual diagrams across the entire app.
 */
export const LevelBar: React.FC = () => {
  const { level, onChange, showDiagrams, onToggleDiagrams } = useContext(LevelContext);
  const { t } = useLanguage();
  return (
    <div
      className="level-bar-wrap"
      style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className="level-bar-label">{t('学習レベル：', 'Level:')}</span>
        <LevelSwitcher level={level} onChange={onChange} />
      </div>
      <label
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: '6px 12px',
          borderRadius: 999,
          border: `1px solid ${showDiagrams ? 'var(--accent)' : 'var(--border-strong)'}`,
          background: showDiagrams ? 'var(--bg-subtle)' : 'var(--bg-card)',
          color: 'var(--text-primary)',
          fontSize: '0.8rem',
          fontWeight: 600,
          cursor: 'pointer',
          userSelect: 'none',
        }}
        title={t('全ページの解説イメージ図の表示・非表示を一括切り替え', 'Toggle conceptual diagrams across all pages')}
      >
        <input
          type="checkbox"
          checked={showDiagrams}
          onChange={onToggleDiagrams}
          aria-label={t('イメージ図を表示', 'Show Diagrams')}
        />
        <ImageIcon size={14} className={showDiagrams ? 'text-accent' : 'text-muted'} />
        <span>{t('イメージ図を表示', 'Show Diagrams')}</span>
      </label>
    </div>
  );
};
