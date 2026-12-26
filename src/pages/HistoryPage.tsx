import React, { useMemo, useState } from 'react';
import { History, Filter, Award, Layers, Eye, EyeOff } from 'lucide-react';
import { DifficultyLevel, TimelineEvent } from '../types';
import { HISTORY_EVENTS, DOMAIN_LINEAGE_SUMMARIES } from '../data/historyData';
import { QuizSection } from '../components/QuizSection';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { ReferenceList } from '../components/ReferenceList';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';

interface HistoryPageProps {
  level: DifficultyLevel;
}

type CategoryFilter = 'all' | TimelineEvent['category'];

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'すべて表示',
  quantum: '量子力学 / DFT',
  md: 'MD / 古典力場',
  mc: 'モンテカルロ法',
  cosmo: 'COSMO-RS / SAC',
  fem: 'FEM / CFD / マイクロ波',
  ml: '機械学習 / MI',
  mlip: '機械学習ポテンシャル',
};

export const HistoryPage: React.FC<HistoryPageProps> = ({ level }) => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [showAllNotes, setShowAllNotes] = useState<boolean>(false);

  const counts = useMemo(() => {
    const map: Record<CategoryFilter, number> = {
      all: HISTORY_EVENTS.length,
      quantum: 0,
      md: 0,
      mc: 0,
      cosmo: 0,
      fem: 0,
      ml: 0,
      mlip: 0,
    };
    for (const ev of HISTORY_EVENTS) {
      map[ev.category] += 1;
    }
    return map;
  }, []);

  const filtered =
    filter === 'all'
      ? HISTORY_EVENTS
      : HISTORY_EVENTS.filter((e) => e.category === filter);

  const historyQuizzes = QUIZ_QUESTIONS.filter((q) => q.module === 'history');
  const activeLineage = filter !== 'all' ? DOMAIN_LINEAGE_SUMMARIES[filter] : null;

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <History size={14} /> 200 Years of Computational Physics, Chemistry &amp; AI · {HISTORY_EVENTS.length} マイルストーン
        </div>
        <h1>分子＆マルチスケールシミュレーション詳細歴史タイムライン</h1>
        <p>
          19 世紀の Navier-Stokes・Maxwell 方程式から、1920 年代の量子力学、電子計算機の誕生、
          統計力学アルゴリズム（MC / MD）、DFT、COSMO-RS/SAC、有限要素法（CFD・マイクロ波）、機械学習（MI）、
          そして現代の等変 MLIP 基盤モデル・PINNs/FNO へと至る全 7 分野の知のリレーを、
          「当時の壁 → ブレイクスルー → 後世への連鎖」まで年代順に徹底解説します。
        </p>
      </section>

      <LevelBar />

      {/* Domain Lineage Quick-Overview Grid when viewing all */}
      {filter === 'all' && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>
            <Layers size={18} className="text-accent" /> 全 7 分野の系譜サマリー（タップで各分野の歴史へ絞り込み）
          </h2>
          <div className="grid-2" style={{ gap: 12 }}>
            {(Object.keys(DOMAIN_LINEAGE_SUMMARIES) as TimelineEvent['category'][]).map((cat) => {
              const info = DOMAIN_LINEAGE_SUMMARIES[cat];
              return (
                <div
                  key={cat}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{info.title}</strong>
                    <button
                      className="btn-secondary btn-sm"
                      style={{ padding: '3px 9px', fontSize: '0.74rem', minHeight: 28 }}
                      onClick={() => setFilter(cat)}
                    >
                      {counts[cat]} 件を見る
                    </button>
                  </div>
                  <div className="mono text-accent" style={{ fontSize: '0.74rem', lineHeight: 1.5 }}>
                    {info.arc}
                  </div>
                  <div className="text-secondary" style={{ fontSize: '0.82rem', lineHeight: 1.55 }}>
                    {info.keyShift}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={16} className="text-accent" />
            <strong style={{ fontSize: '0.9rem' }}>分野フィルタ（全 {HISTORY_EVENTS.length} 項目）：</strong>
          </div>
          <button
            className={`btn-secondary btn-sm ${showAllNotes ? 'active-pill' : ''}`}
            onClick={() => setShowAllNotes((v) => !v)}
          >
            {showAllNotes ? <EyeOff size={14} /> : <Eye size={14} />}
            {showAllNotes ? '現在レベルのみ表示' : '入門・基礎・発展の解説をすべて同時表示'}
          </button>
        </div>

        <div className="preset-row" style={{ marginBottom: 18 }}>
          {(Object.keys(CATEGORY_LABELS) as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              className={`btn-secondary btn-sm ${filter === cat ? 'active-pill' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {CATEGORY_LABELS[cat]} ({counts[cat]})
            </button>
          ))}
        </div>

        {activeLineage && (
          <div className="callout callout-violet" style={{ marginBottom: 18 }}>
            <strong style={{ fontSize: '0.95rem' }}>{activeLineage.title}</strong>
            <div className="mono" style={{ fontSize: '0.78rem', margin: '6px 0', color: 'var(--violet)' }}>
              {activeLineage.arc}
            </div>
            <div style={{ fontSize: '0.87rem', lineHeight: 1.65 }}>{activeLineage.keyShift}</div>
          </div>
        )}

        <div className="timeline-list">
          {filtered.map((ev) => (
            <article key={ev.year + ev.title} className="timeline-card">
              <div className={`timeline-dot cat-${ev.category}`} />
              <div className="timeline-head">
                <span className="timeline-year">{ev.year}</span>
                <span className="badge badge-intermediate">
                  {CATEGORY_LABELS[ev.category]}
                </span>
                {ev.milestoneTag && (
                  <span className="badge badge-amber">
                    <Award size={12} /> {ev.milestoneTag}
                  </span>
                )}
                <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                  {ev.scientists}
                </span>
              </div>

              <h3 style={{ margin: '6px 0 8px' }}>{ev.title}</h3>

              {ev.background && (
                <div
                  style={{
                    fontSize: '0.84rem',
                    lineHeight: 1.65,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    marginBottom: 10,
                  }}
                >
                  <strong style={{ color: 'var(--text-primary)' }}>当時の壁・背景：</strong>
                  <span className="text-secondary">{ev.background}</span>
                </div>
              )}

              <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.72 }}>
                {ev.summary}
              </p>

              {(showAllNotes || level === 'beginner') && (
                <div className="callout callout-emerald" style={{ marginTop: 10, lineHeight: 1.68 }}>
                  <strong>直感ポイント（入門）：</strong> {ev.beginnerNote}
                </div>
              )}

              {(showAllNotes || level === 'intermediate') && (
                <div className="callout" style={{ marginTop: 10, lineHeight: 1.68 }}>
                  <strong>歴史的インパクト（基礎）：</strong> {ev.impact}
                </div>
              )}

              {(showAllNotes || level === 'advanced') && (
                <div className="callout callout-violet" style={{ marginTop: 10, lineHeight: 1.68 }}>
                  <strong>理論・アルゴリズム上の核心（発展）：</strong> {ev.advancedNote}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <QuizSection title="歴史・系譜の理解度チェック（6問）" questions={historyQuizzes} />
      <ReferenceList topic="history" />
    </GlossaryScope>
  );
};
