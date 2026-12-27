import React from 'react';
import { DifficultyLevel } from '../types';
import { MathBlock } from './MathBlock';
import { AutoGlossaryText } from './GlossaryContext';
import { SectionConceptDiagram, SectionDiagramId } from './SectionConceptDiagram';
import { useLanguage } from '../i18n/LanguageContext';
import { DEEP_THEORY_MOLECULAR_EN } from '../i18n/deepTheoryMolecularEn';
import { DEEP_THEORY_CONTINUUM_EN } from '../i18n/deepTheoryContinuumEn';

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
  const meta = LEVEL_BADGE[level];

  const localizedChapters = isEn
    ? chapters.map((ch) => DEEP_THEORY_EN_REGISTRY[ch.id] ?? ch)
    : chapters;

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
    </>
  );
};
