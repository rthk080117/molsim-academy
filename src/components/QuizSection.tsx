import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from 'lucide-react';
import { QuizQuestion } from '../types';
import { AutoGlossaryText } from './GlossaryContext';
import { useLanguage } from '../i18n/LanguageContext';
import { QUIZ_EN } from '../i18n/quizEn';

interface QuizSectionProps {
  title?: string;
  questions: QuizQuestion[];
}

export const QUIZ_PROGRESS_KEY = 'molsim_quiz_solved_v1';
export const QUIZ_WRONG_KEY = 'molsim_quiz_wrong_v1';

export function getSolvedQuizIds(): string[] {
  try {
    const raw = localStorage.getItem(QUIZ_PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function getWrongQuizIds(): string[] {
  try {
    const raw = localStorage.getItem(QUIZ_WRONG_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markQuizSolved(qId: string) {
  try {
    const prev = new Set(getSolvedQuizIds());
    prev.add(qId);
    localStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify([...prev]));
    // Clear from wrong list once answered correctly!
    const wrong = new Set(getWrongQuizIds());
    if (wrong.delete(qId)) {
      localStorage.setItem(QUIZ_WRONG_KEY, JSON.stringify([...wrong]));
    }
    window.dispatchEvent(new Event('molsim-progress-updated'));
  } catch {
    // ignore storage errors
  }
}

export function markQuizWrong(qId: string) {
  try {
    const wrong = new Set(getWrongQuizIds());
    wrong.add(qId);
    localStorage.setItem(QUIZ_WRONG_KEY, JSON.stringify([...wrong]));
    window.dispatchEvent(new Event('molsim-progress-updated'));
  } catch {
    // ignore storage errors
  }
}

export const QuizSection: React.FC<QuizSectionProps> = ({
  title,
  questions,
}) => {
  const { isEn, t } = useLanguage();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const displayTitle = title ?? t('理解度チェッククイズ', 'Comprehension Quiz');

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.filter(
    (q) => selected[q.id] === q.correctIndex
  ).length;

  const handleSelect = (q: QuizQuestion, optionIdx: number) => {
    if (selected[q.id] !== undefined) return;
    setSelected((prev) => ({ ...prev, [q.id]: optionIdx }));
    if (optionIdx === q.correctIndex) {
      markQuizSolved(q.id);
    } else {
      markQuizWrong(q.id);
    }
  };

  const handleReset = () => {
    setSelected({});
  };

  const levelLabel = (lvl: QuizQuestion['level']) => {
    if (lvl === 'beginner') return t('入門', 'Beginner');
    if (lvl === 'intermediate') return t('基礎', 'Intermediate');
    return t('発展', 'Advanced');
  };

  return (
    <section className="quiz-section">
      <div className="quiz-header">
        <div className="quiz-title-wrap">
          <HelpCircle size={20} className="text-accent" />
          <h3>{displayTitle}</h3>
        </div>
        <div className="quiz-meta">
          <span className="quiz-score">
            {t('正解', 'Score')}: <strong>{correctCount}</strong> / {questions.length}
          </span>
          {answeredCount > 0 && (
            <button className="btn-ghost btn-sm" onClick={handleReset}>
              <RotateCcw size={14} /> {t('やり直す', 'Reset')}
            </button>
          )}
        </div>
      </div>

      <div className="quiz-list">
        {questions.map((q, qIdx) => {
          const picked = selected[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;
          const enQ = isEn ? QUIZ_EN[q.id] : undefined;
          const questionText = enQ?.question ?? q.question;
          const explanationText = enQ?.explanation ?? q.explanation;

          return (
            <div key={q.id} className="quiz-card">
              <div className="quiz-q-head">
                <span className="quiz-num">Q{qIdx + 1}</span>
                <span className={`badge badge-${q.level}`}>{levelLabel(q.level)}</span>
                <p className="quiz-question">{questionText}</p>
              </div>
              <div className="quiz-options">
                {q.options.map((opt, idx) => {
                  const optText = enQ?.options[idx] ?? opt;
                  let stateClass = '';
                  if (isAnswered) {
                    if (idx === q.correctIndex) stateClass = 'correct';
                    else if (idx === picked) stateClass = 'wrong';
                    else stateClass = 'dimmed';
                  }
                  return (
                    <button
                      key={idx}
                      className={`quiz-option ${stateClass}`}
                      onClick={() => handleSelect(q, idx)}
                      disabled={isAnswered}
                    >
                      <span className="quiz-opt-letter">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="quiz-opt-text">{optText}</span>
                      {isAnswered && idx === q.correctIndex && (
                        <CheckCircle2 size={16} className="quiz-opt-icon ok" />
                      )}
                      {isAnswered && idx === picked && idx !== q.correctIndex && (
                        <XCircle size={16} className="quiz-opt-icon ng" />
                      )}
                    </button>
                  );
                })}
              </div>
              {isAnswered && (
                <div className={`quiz-explanation ${isCorrect ? 'ok' : 'ng'}`}>
                  <strong>{isCorrect ? t('正解！', 'Correct!') : t('惜しい！', 'Not quite!')}</strong>{' '}
                  <AutoGlossaryText text={explanationText} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
