import React, { useState } from 'react';
import { BookOpenCheck, Calculator, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { MathBlock } from './MathBlock';
import { AutoGlossaryText } from './GlossaryContext';
import { SectionConceptDiagram, SectionDiagramId } from './SectionConceptDiagram';
import { useLanguage } from '../i18n/LanguageContext';
import { DEEP_THEORY_MOLECULAR_EN } from '../i18n/deepTheoryMolecularEn';
import { DEEP_THEORY_CONTINUUM_EN } from '../i18n/deepTheoryContinuumEn';
import { THEORY_COMPANION_PACKS, detectTheoryTopic } from '../data/theoryCompanionData';

const DEEP_THEORY_EN_REGISTRY: Record<string, DeepChapter> = {
  ...DEEP_THEORY_MOLECULAR_EN,
  ...DEEP_THEORY_CONTINUUM_EN,
};

const CHAPTER_DIAGRAM_MAP: Record<string, SectionDiagramId> = {
  'ml-beg-cv-methods': 'ml-cv-leak',
  'ml-int-cv-pipeline-hpo': 'ml-cv-leak',
  'ml-int-nn-deepdive': 'ml-nn-resnet-norm',
  'ml-adv-nn-optimizers-architectures': 'ml-nn-resnet-norm',
  'math-beg-optimization-map': 'math-opt-landscape',
  'math-int-optimization-gradient': 'math-opt-landscape',
  'surr-int-cokriging-kennedy': 'surr-multifidelity-pod',
  'surr-adv-pmor-benner': 'surr-multifidelity-pod',
  'neb-beg-rare-events': 'neb-ci-vs-metad',
  'neb-int-cineb': 'neb-ci-vs-metad',
  'cgmd-beg-why': 'cgmd-mapping-smoothing',
  'cgmd-int-martini2-3': 'cgmd-mapping-smoothing',
  'piml-beg-history-hardbc': 'piml-hard-vs-soft',
  'piml-adv-grad-pathology': 'piml-hard-vs-soft',
};

export interface DeepTable {
  headers: string[];
  rows: string[][];
}

export interface DeepFormula {
  label?: string;
  tex: string;
  legend?: { symbol: string; meaning: string }[];
}

export interface DeepChapter {
  id: string;
  badge?: string;
  title: string;
  paragraphs?: string[];
  formulas?: DeepFormula[];
  bullets?: { lead: string; text: string }[];
  table?: DeepTable;
  callout?: {
    tone?: 'default' | 'emerald' | 'amber' | 'violet' | 'rose';
    title: string;
    text: string;
  };
}

export type LevelDeepTheory = Record<DifficultyLevel, DeepChapter[]>;

interface DeepTheorySectionProps {
  level: DifficultyLevel;
  chapters: DeepChapter[];
}

const LEVEL_BADGE: Record<DifficultyLevel, { cls: string; labelJa: string; labelEn: string }> = {
  beginner: { cls: 'badge-beginner', labelJa: '入門・詳細解説', labelEn: 'Beginner · Deep Dive' },
  intermediate: { cls: 'badge-intermediate', labelJa: '基礎・詳細解説', labelEn: 'Intermediate · Theory' },
  advanced: { cls: 'badge-advanced', labelJa: '発展・応用理論', labelEn: 'Advanced · Theory' },
};

export const DeepTheorySection: React.FC<DeepTheorySectionProps> = ({ level, chapters }) => {
  const { isEn, t } = useLanguage();
  const [showWorkedSol, setShowWorkedSol] = useState<boolean>(false);
  const meta = LEVEL_BADGE[level];

  const localizedChapters = isEn
    ? chapters.map((ch) => DEEP_THEORY_EN_REGISTRY[ch.id] ?? ch)
    : chapters;

  const topicKey = detectTheoryTopic(chapters.map((c) => c.id));
  const companion = topicKey ? THEORY_COMPANION_PACKS[topicKey] : null;

  return (
    <>
      {localizedChapters.map((ch) => (
        <div key={ch.id} className="card">
          <h2>
            <span className={`badge ${meta.cls}`}>{ch.badge ?? (isEn ? meta.labelEn : meta.labelJa)}</span> {ch.title}
          </h2>

          {ch.paragraphs?.map((p, idx) => (
            <p key={idx} style={{ lineHeight: 1.75 }}>
              <AutoGlossaryText text={p} />
            </p>
          ))}

          {CHAPTER_DIAGRAM_MAP[ch.id] && <SectionConceptDiagram id={CHAPTER_DIAGRAM_MAP[ch.id]} />}

          {ch.formulas?.map((f, idx) => (
            <MathBlock key={idx} label={f.label} tex={f.tex} legend={f.legend} />
          ))}

          {ch.bullets && ch.bullets.length > 0 && (
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
              {ch.bullets.map((b, idx) => (
                <li key={idx} style={{ lineHeight: 1.7 }}>
                  <strong>{b.lead}{t('：', ': ')}</strong>
                  <AutoGlossaryText text={b.text} />
                </li>
              ))}
            </ul>
          )}

          {ch.table && (
            <div className="table-wrap" style={{ marginTop: 12, overflowX: 'auto' }}>
              <table className="styled-table">
                <thead>
                  <tr>
                    {ch.table.headers.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ch.table.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>
                          {cIdx === 0 ? <strong><AutoGlossaryText text={cell} /></strong> : <AutoGlossaryText text={cell} />}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {ch.callout && (
            <div
              className={`callout ${
                ch.callout.tone && ch.callout.tone !== 'default' ? `callout-${ch.callout.tone}` : ''
              }`}
              style={{ marginTop: 14, lineHeight: 1.7 }}
            >
              <strong>{ch.callout.title}{t('：', ':')}</strong>{' '}
              <AutoGlossaryText text={ch.callout.text} />
            </div>
          )}
        </div>
      ))}

      {companion && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Step-by-Step Mathematical Derivation */}
          <div className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-advanced">
                <BookOpenCheck size={12} style={{ marginRight: 3 }} />
                {t('理論強化・数式導出', 'Deep Study · Derivation')}
              </span>
              {isEn ? companion.derivationTitleEn : companion.derivationTitleJa}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
              {companion.derivationSteps.map((st, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <p style={{ margin: 0, lineHeight: 1.72, fontSize: '0.9rem' }}>
                    <AutoGlossaryText text={isEn ? st.stepEn : st.stepJa} />
                  </p>
                  {st.tex && (
                    <div style={{ marginTop: 8 }}>
                      <MathBlock tex={st.tex} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 2. Worked Numerical Example */}
          <div className="card" style={{ borderLeft: '4px solid var(--emerald)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-beginner">
                <Calculator size={12} style={{ marginRight: 3 }} />
                {t('手を動かす数値例題', 'Worked Numerical Example')}
              </span>
              {isEn ? companion.workedExample.titleEn : companion.workedExample.titleJa}
            </h2>
            <p style={{ lineHeight: 1.72, marginTop: 8 }}>
              <AutoGlossaryText text={isEn ? companion.workedExample.problemEn : companion.workedExample.problemJa} />
            </p>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setShowWorkedSol((v) => !v)}
            >
              {showWorkedSol ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {showWorkedSol
                ? t('途中計算と解答を閉じる', 'Hide Step-by-Step Solution')
                : t('途中計算と解答を見る', 'Show Step-by-Step Solution')}
            </button>
            {showWorkedSol && (
              <div className="callout callout-emerald" style={{ marginTop: 12, marginBottom: 0 }}>
                <ol style={{ margin: '0 0 8px 18px', padding: 0, display: 'flex', flexDirection: 'column', gap: 6, lineHeight: 1.7 }}>
                  {(isEn ? companion.workedExample.solutionStepsEn : companion.workedExample.solutionStepsJa).map((s, i) => (
                    <li key={i}>
                      <AutoGlossaryText text={s} />
                    </li>
                  ))}
                </ol>
                {companion.workedExample.answerTex && (
                  <MathBlock tex={companion.workedExample.answerTex} />
                )}
              </div>
            )}
          </div>

          {/* 3. Misconception vs. Reality */}
          <div className="card" style={{ borderLeft: '4px solid var(--amber)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-amber">
                <ShieldAlert size={12} style={{ marginRight: 3 }} />
                {t('よくある誤解 vs 正しい物理', 'Common Misconceptions vs. Reality')}
              </span>
            </h2>
            <div className="grid-2" style={{ gap: 12, marginTop: 10 }}>
              {companion.misconceptions.map((mc, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontSize: '0.86rem',
                    lineHeight: 1.65,
                  }}
                >
                  <div style={{ color: 'var(--rose)', fontWeight: 700 }}>
                    ❌ {t('よくある誤解：', 'Myth: ')}
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                      <AutoGlossaryText text={isEn ? mc.mythEn : mc.mythJa} />
                    </span>
                  </div>
                  <div style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                    ✅ {t('正しい物理・実務：', 'Reality: ')}
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                      <AutoGlossaryText text={isEn ? mc.truthEn : mc.truthJa} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
