import React, { createContext, useContext, useMemo } from 'react';
import { Sparkles, BookOpen, GraduationCap, Image as ImageIcon } from 'lucide-react';
import { DifficultyLevel } from '../types';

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
  label: string;
  sub: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'beginner',
    label: '入門',
    sub: '直感・イメージ',
    icon: <Sparkles size={15} />,
  },
  {
    id: 'intermediate',
    label: '基礎',
    sub: '支配方程式',
    icon: <BookOpen size={15} />,
  },
  {
    id: 'advanced',
    label: '発展',
    sub: '導出・応用理論',
    icon: <GraduationCap size={15} />,
  },
];

export const LevelSwitcher: React.FC<LevelSwitcherProps> = ({ level, onChange }) => {
  return (
    <div className="level-switcher" role="tablist" aria-label="解説レベル切替">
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
              <strong>{item.label}</strong>
              <small>{item.sub}</small>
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
  return (
    <div
      className="level-bar-wrap"
      style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className="level-bar-label">学習レベル：</span>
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
        title="全ページの解説イメージ図の表示・非表示を一括切り替え"
      >
        <input
          type="checkbox"
          checked={showDiagrams}
          onChange={onToggleDiagrams}
          aria-label="イメージ図を表示"
        />
        <ImageIcon size={14} className={showDiagrams ? 'text-accent' : 'text-muted'} />
        <span>イメージ図を表示</span>
      </label>
    </div>
  );
};
