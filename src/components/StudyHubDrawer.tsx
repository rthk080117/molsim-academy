import React, { useMemo, useState } from 'react';
import {
  X,
  Bookmark,
  FileText,
  RotateCcw,
  Download,
  Upload,
  ArrowRight,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { PageId } from '../types';
import { QUIZ_QUESTIONS } from '../data/quizData';
import {
  getSolvedQuizIds,
  getWrongQuizIds,
  QUIZ_PROGRESS_KEY,
  QUIZ_WRONG_KEY,
  QuizSection,
} from './QuizSection';
import { useLanguage } from '../i18n/LanguageContext';

export const BOOKMARKS_KEY = 'molsim_bookmarks_v1';
export const NOTES_KEY = 'molsim_notes_v1';

export function loadBookmarks(): PageId[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as PageId[]) : [];
  } catch {
    return [];
  }
}

export function loadNotes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

interface StudyHubDrawerProps {
  open: boolean;
  onClose: () => void;
  currentPage: PageId;
  pageTitles: Record<PageId, string>;
  bookmarks: PageId[];
  onToggleBookmark: (page: PageId) => void;
  notes: Record<string, string>;
  onSaveNote: (page: PageId, text: string) => void;
  onNavigate: (page: PageId) => void;
  wrongQuizIds: string[];
}

export const StudyHubDrawer: React.FC<StudyHubDrawerProps> = ({
  open,
  onClose,
  currentPage,
  pageTitles,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
  onNavigate,
  wrongQuizIds,
}) => {
  const [tab, setTab] = useState<'review' | 'notes' | 'bookmarks'>('review');
  const [backupNotice, setBackupNotice] = useState<'exported' | 'imported' | 'error' | null>(null);
  const { isEn, t } = useLanguage();

  const wrongQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => wrongQuizIds.includes(q.id)),
    [wrongQuizIds]
  );

  const unsolvedSample = useMemo(() => {
    const solved = new Set(getSolvedQuizIds());
    return QUIZ_QUESTIONS.filter((q) => !solved.has(q.id)).slice(0, 5);
  }, [wrongQuizIds, open]);

  if (!open) return null;

  const noteEntries = Object.entries(notes).filter(([, txt]) => txt.trim().length > 0);

  const handleExportJson = () => {
    const payload = {
      app: 'MolSim Academy',
      exportedAt: new Date().toISOString(),
      bookmarks,
      notes,
      solvedQuizIds: getSolvedQuizIds(),
      wrongQuizIds: getWrongQuizIds(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MolSim_StudyData_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupNotice('exported');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.bookmarks)) {
          localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(parsed.bookmarks));
        }
        if (parsed.notes && typeof parsed.notes === 'object') {
          localStorage.setItem(NOTES_KEY, JSON.stringify(parsed.notes));
        }
        if (Array.isArray(parsed.solvedQuizIds)) {
          localStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(parsed.solvedQuizIds));
        }
        if (Array.isArray(parsed.wrongQuizIds)) {
          localStorage.setItem(QUIZ_WRONG_KEY, JSON.stringify(parsed.wrongQuizIds));
        }
        window.dispatchEvent(new Event('molsim-progress-updated'));
        window.dispatchEvent(new Event('molsim-study-imported'));
        setBackupNotice('imported');
      } catch {
        setBackupNotice('error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const backupNoticeText =
    backupNotice === 'exported'
      ? t(
          '学習メモ・ブックマーク・クイズ進捗を JSON 保存しました！',
          'Exported study notes, bookmarks, and quiz progress to JSON!'
        )
      : backupNotice === 'imported'
        ? t('学習データを復元しました！', 'Restored study data from JSON!')
        : backupNotice === 'error'
          ? t(
              'JSON の読み込みに失敗しました（形式を確認してください）。',
              'Failed to read JSON file (please check the file format).'
            )
          : null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t('学習ノート・ブックマーク・苦手復習', 'Study Notes, Bookmarks & Weak-Spot Review')}
      onClick={onClose}
    >
      <div className="modal-dialog study-modal" onClick={(e) => e.stopPropagation()}>
        <div className="study-modal-head">
          <div>
            <strong style={{ fontSize: '1.02rem' }}>
              {t('学習ハブ（苦手復習・メモ・ブックマーク）', 'Study Hub (Review · Notes · Bookmarks)')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                'データはブラウザ内（オフライン HTML 含む）に自動保存されます',
                'Saved automatically in your browser (including standalone offline HTML)'
              )}
            </div>
          </div>
          <button type="button" className="btn-ghost btn-sm" onClick={onClose} aria-label={t('閉じる', 'Close')}>
            <X size={18} />
          </button>
        </div>

        <div className="sub-tabs" style={{ marginBottom: 14, paddingBottom: 8 }}>
          <button
            className={`sub-tab ${tab === 'review' ? 'active' : ''}`}
            onClick={() => setTab('review')}
          >
            <RotateCcw size={15} /> {t('苦手クイズ復習', 'Weak-Spot Review')} ({wrongQuestions.length})
          </button>
          <button
            className={`sub-tab ${tab === 'notes' ? 'active' : ''}`}
            onClick={() => setTab('notes')}
          >
            <FileText size={15} /> {t('学習メモ', 'Study Notes')} ({noteEntries.length})
          </button>
          <button
            className={`sub-tab ${tab === 'bookmarks' ? 'active' : ''}`}
            onClick={() => setTab('bookmarks')}
          >
            <Bookmark size={15} /> {t('ブックマーク', 'Bookmarks')} ({bookmarks.length})
          </button>
        </div>

        <div className="study-modal-body">
          {tab === 'review' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {wrongQuestions.length > 0 ? (
                <>
                  <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
                    {isEn ? (
                      <>
                        <strong>Focused review of {wrongQuestions.length} previously missed {wrongQuestions.length === 1 ? 'question' : 'questions'}.</strong>{' '}
                        Answering correctly automatically clears an item from your review list!
                      </>
                    ) : (
                      <>
                        <strong>過去に間違えた {wrongQuestions.length} 問だけを集中的に出題しています。</strong>
                        正解すると苦手リストから自動的にクリアされます！
                      </>
                    )}
                  </div>
                  <QuizSection
                    title={t('間違い問題・集中リベンジ', 'Missed Questions — Focused Retake')}
                    questions={wrongQuestions}
                  />
                </>
              ) : (
                <>
                  <div className="callout callout-emerald" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
                    <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                    <span>
                      {t(
                        '現在、未克服の間違いクイズはありません！各分野のクイズで間違えると、ここに自動で復習リストが作られます。',
                        'No outstanding missed quiz questions! Any question you miss in a topic quiz will automatically appear here for review.'
                      )}
                    </span>
                  </div>
                  {unsolvedSample.length > 0 && (
                    <QuizSection
                      title={t('未解答クイズからランダム特訓（5問）', 'Random Practice from Unsolved Questions (5 Items)')}
                      questions={unsolvedSample}
                    />
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'notes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="card" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong style={{ fontSize: '0.9rem' }}>
                    {t('現在のページメモ：', 'Notes for Current Page: ')}
                    {pageTitles[currentPage]}
                  </strong>
                  <span className="badge badge-beginner">{t('自動保存', 'Auto-saved')}</span>
                </div>
                <textarea
                  className="study-note-textarea"
                  rows={5}
                  placeholder={t(
                    '気になった数式、自分の研究テーマでの設定メモ、疑問点などを自由に記録...',
                    'Jot down key equations, simulation settings for your research, or open questions...'
                  )}
                  value={notes[currentPage] ?? ''}
                  onChange={(e) => onSaveNote(currentPage, e.target.value)}
                />
              </div>

              {noteEntries.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <strong style={{ fontSize: '0.86rem' }}>
                    {isEn
                      ? `All Saved Page Notes (${noteEntries.length})`
                      : `保存済みの全ページメモ (${noteEntries.length} 件)`}
                  </strong>
                  {noteEntries.map(([pid, txt]) => (
                    <div
                      key={pid}
                      className="card"
                      style={{ padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <strong style={{ fontSize: '0.85rem' }}>
                          {pageTitles[pid as PageId] ?? pid}
                        </strong>
                        <p
                          className="text-secondary"
                          style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap', marginTop: 4 }}
                        >
                          {txt}
                        </p>
                      </div>
                      <button
                        className="btn-ghost btn-sm"
                        onClick={() => {
                          onNavigate(pid as PageId);
                          onClose();
                        }}
                      >
                        {t('開く', 'Open')} <ArrowRight size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'bookmarks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {bookmarks.length === 0 ? (
                <div className="callout" style={{ margin: 0, fontSize: '0.85rem' }}>
                  {t(
                    'まだブックマークがありません。画面右上の「★ ブックマーク」ボタンを押すと、よく見るページをピン留めできます。',
                    'No bookmarks yet. Click the "★ Bookmark" button in the top-right toolbar to pin frequently visited pages.'
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {bookmarks.map((pid) => (
                    <div
                      key={pid}
                      className="card"
                      style={{
                        padding: '11px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <strong style={{ fontSize: '0.88rem' }}>{pageTitles[pid]}</strong>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn-primary btn-sm"
                          onClick={() => {
                            onNavigate(pid);
                            onClose();
                          }}
                        >
                          {t('移動', 'Go')} <ArrowRight size={13} />
                        </button>
                        <button
                          className="btn-ghost btn-sm"
                          onClick={() => onToggleBookmark(pid)}
                          aria-label={t('ブックマーク解除', 'Remove bookmark')}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <strong style={{ fontSize: '0.88rem' }}>
                  {t('PC ⇄ iPhone / Android 間データバックアップ（JSON）', 'Cross-Device Data Backup (JSON · PC ⇄ Mobile)')}
                </strong>
                <div className="preset-row">
                  <button className="btn-secondary btn-sm" onClick={handleExportJson}>
                    <Download size={14} /> {t('学習データを JSON 保存', 'Export Study Data (JSON)')}
                  </button>
                  <label className="btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> {t('JSON から復元', 'Restore from JSON')}
                    <input
                      type="file"
                      accept=".json,application/json"
                      style={{ display: 'none' }}
                      onChange={handleImportJson}
                    />
                  </label>
                </div>
                {backupNoticeText && (
                  <div className="text-accent" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {backupNoticeText}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
