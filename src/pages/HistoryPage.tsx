import React, { useMemo, useState } from 'react';
import { History, Filter, Award, Layers, Eye, EyeOff } from 'lucide-react';
import { DifficultyLevel, TimelineEvent } from '../types';
import { HISTORY_EVENTS, DOMAIN_LINEAGE_SUMMARIES } from '../data/historyData';
import { QuizSection } from '../components/QuizSection';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { ReferenceList } from '../components/ReferenceList';
import { GlossaryScope } from '../components/GlossaryContext';
import { LevelBar } from '../components/LevelSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { DOMAIN_LINEAGE_SUMMARIES_EN, HISTORY_EN } from '../i18n/historyEn';

interface HistoryPageProps {
  level: DifficultyLevel;
}

type CategoryFilter = 'all' | TimelineEvent['category'];

const CATEGORY_LABELS: Record<CategoryFilter, { ja: string; en: string }> = {
  all: { ja: 'すべて表示', en: 'Show All' },
  quantum: { ja: '量子力学 / DFT', en: 'Quantum Mechanics / DFT' },
  md: { ja: 'MD / 古典力場', en: 'MD / Force Fields' },
  mc: { ja: 'モンテカルロ法', en: 'Monte Carlo' },
  cosmo: { ja: 'COSMO-RS / SAC', en: 'COSMO-RS / SAC' },
  fem: { ja: 'FEM / CFD / マイクロ波', en: 'FEM / CFD / Microwave' },
  ml: { ja: '機械学習 / MI', en: 'Machine Learning / MI' },
  mlip: { ja: '機械学習ポテンシャル', en: 'MLIP' },
};

export const HistoryPage: React.FC<HistoryPageProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [showAllNotes, setShowAllNotes] = useState<boolean>(false);

  const catLabel = (cat: CategoryFilter) => (isEn ? CATEGORY_LABELS[cat].en : CATEGORY_LABELS[cat].ja);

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
  const lineageMap = isEn ? DOMAIN_LINEAGE_SUMMARIES_EN : DOMAIN_LINEAGE_SUMMARIES;
  const activeLineage = filter !== 'all' ? lineageMap[filter] : null;

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <History size={14} /> 200 Years of Computational Physics, Chemistry &amp; AI · {HISTORY_EVENTS.length}{' '}
          {t('マイルストーン', 'Milestones')}
        </div>
        <h1>
          {t(
            '分子＆マルチスケールシミュレーション詳細歴史タイムライン',
            'Detailed History Timeline of Molecular & Multiscale Simulation'
          )}
        </h1>
        <p>
          {t(
            '19 世紀の Navier-Stokes・Maxwell 方程式から、1920 年代の量子力学、電子計算機の誕生、統計力学アルゴリズム（MC / MD）、DFT、COSMO-RS/SAC、有限要素法（CFD・マイクロ波）、機械学習（MI）、そして現代の等変 MLIP 基盤モデル・PINNs/FNO へと至る全 7 分野の知のリレーを、「当時の壁 → ブレイクスルー → 後世への連鎖」まで年代順に徹底解説します。',
            'Trace the 200-year intellectual relay across all 7 domains—from 19th-century Navier-Stokes and Maxwell equations, 1920s quantum mechanics, early digital computers, statistical-mechanics algorithms (MC / MD), DFT, COSMO-RS/SAC, FEM (CFD & microwaves), and Materials Informatics (MI) to modern E(3)-equivariant foundation MLIPs and PINNs/FNO—chronologically from historical bottlenecks to breakthroughs and lasting impact.'
          )}
        </p>
      </section>

      <LevelBar />

      {/* Domain Lineage Quick-Overview Grid when viewing all */}
      {filter === 'all' && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>
            <Layers size={18} className="text-accent" />{' '}
            {t(
              '全 7 分野の系譜サマリー（タップで各分野の歴史へ絞り込み）',
              'Lineage Summary Across All 7 Domains (Click to Filter Timeline)'
            )}
          </h2>
          <div className="grid-2" style={{ gap: 12 }}>
            {(Object.keys(lineageMap) as TimelineEvent['category'][]).map((cat) => {
              const info = lineageMap[cat];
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
                      {t(`${counts[cat]} 件を見る`, `View ${counts[cat]}`)}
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
            <strong style={{ fontSize: '0.9rem' }}>
              {t(`分野フィルタ（全 ${HISTORY_EVENTS.length} 項目）：`, `Domain Filter (${HISTORY_EVENTS.length} Milestones):`)}
            </strong>
          </div>
          <button
            className={`btn-secondary btn-sm ${showAllNotes ? 'active-pill' : ''}`}
            onClick={() => setShowAllNotes((v) => !v)}
          >
            {showAllNotes ? <EyeOff size={14} /> : <Eye size={14} />}
            {showAllNotes
              ? t('現在レベルのみ表示', 'Show Current Level Only')
              : t('入門・基礎・発展の解説をすべて同時表示', 'Show Beginner, Intermediate & Advanced Notes Together')}
          </button>
        </div>

        <div className="preset-row" style={{ marginBottom: 18 }}>
          {(Object.keys(CATEGORY_LABELS) as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              className={`btn-secondary btn-sm ${filter === cat ? 'active-pill' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {catLabel(cat)} ({counts[cat]})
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
          {filtered.map((ev) => {
            const enEv = isEn ? HISTORY_EN[ev.title] : undefined;
            const yearText = enEv?.year ?? ev.year;
            const titleText = enEv?.title ?? ev.title;
            const scientistsText = enEv?.scientists ?? ev.scientists;
            const milestoneTagText = enEv?.milestoneTag ?? ev.milestoneTag;
            const backgroundText = enEv?.background ?? ev.background;
            const summaryText = enEv?.summary ?? ev.summary;
            const beginnerText = enEv?.beginnerNote ?? ev.beginnerNote;
            const impactText = enEv?.impact ?? ev.impact;
            const advancedText = enEv?.advancedNote ?? ev.advancedNote;

            return (
              <article key={ev.year + ev.title} className="timeline-card">
                <div className={`timeline-dot cat-${ev.category}`} />
                <div className="timeline-head">
                  <span className="timeline-year">{yearText}</span>
                  <span className="badge badge-intermediate">
                    {catLabel(ev.category)}
                  </span>
                  {milestoneTagText && (
                    <span className="badge badge-amber">
                      <Award size={12} /> {milestoneTagText}
                    </span>
                  )}
                  <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {scientistsText}
                  </span>
                </div>

                <h3 style={{ margin: '6px 0 8px' }}>{titleText}</h3>

                {backgroundText && (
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
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {t('当時の壁・背景：', 'Historical Bottleneck & Context: ')}
                    </strong>
                    <span className="text-secondary">{backgroundText}</span>
                  </div>
                )}

                <p className="text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.72 }}>
                  {summaryText}
                </p>

                {(showAllNotes || level === 'beginner') && (
                  <div className="callout callout-emerald" style={{ marginTop: 10, lineHeight: 1.68 }}>
                    <strong>{t('直感ポイント（入門）：', 'Intuitive Takeaway (Beginner):')}</strong> {beginnerText}
                  </div>
                )}

                {(showAllNotes || level === 'intermediate') && (
                  <div className="callout" style={{ marginTop: 10, lineHeight: 1.68 }}>
                    <strong>{t('歴史的インパクト（基礎）：', 'Historical Impact (Intermediate):')}</strong> {impactText}
                  </div>
                )}

                {(showAllNotes || level === 'advanced') && (
                  <div className="callout callout-violet" style={{ marginTop: 10, lineHeight: 1.68 }}>
                    <strong>{t('理論・アルゴリズム上の核心（発展）：', 'Theoretical & Algorithmic Core (Advanced):')}</strong> {advancedText}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <QuizSection
        title={t('歴史・系譜の理解度チェック（6問）', `History & Lineage Comprehension Quiz (${historyQuizzes.length} Questions)`)}
        questions={historyQuizzes}
      />
      <ReferenceList topic="history" />
    </GlossaryScope>
  );
};
