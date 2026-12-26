import React, { useMemo, useState } from 'react';
import {
  HelpCircle,
  Shuffle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
  AlertTriangle,
  Play,
  ArrowLeft,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { DifficultyLevel, QuizQuestion } from '../types';
import { AutoGlossaryText, GlossaryScope } from '../components/GlossaryContext';
import {
  getSolvedQuizIds,
  getWrongQuizIds,
  markQuizSolved,
  markQuizWrong,
} from '../components/QuizSection';

type QuizTopicId = QuizQuestion['module'];

interface TopicMeta {
  id: QuizTopicId;
  label: string;
  group: '導入・土台' | '分子スケール（基礎）' | '連続体・ML（基礎）' | '発展・統合';
}

const TOPIC_LIST: TopicMeta[] = [
  { id: 'math', label: '基礎数学・最適化 ＆ 統計学', group: '導入・土台' },
  { id: 'history', label: 'シミュレーションの歴史', group: '導入・土台' },
  { id: 'dft', label: 'DFT（密度汎関数理論）', group: '分子スケール（基礎）' },
  { id: 'md', label: 'MDシミュレーション ＆ 力場', group: '分子スケール（基礎）' },
  { id: 'mc', label: 'モンテカルロ法（MC / GCMC / kMC）', group: '分子スケール（基礎）' },
  { id: 'cosmo', label: 'COSMO-RS / COSMO-SAC', group: '分子スケール（基礎）' },
  { id: 'mlip', label: '機械学習ポテンシャル (MLIP)', group: '分子スケール（基礎）' },
  { id: 'fem', label: '有限要素法（FEM：CFD・マイクロ波）', group: '連続体・ML（基礎）' },
  { id: 'ml', label: '機械学習（ML：手法・CV・NN）', group: '連続体・ML（基礎）' },
  { id: 'neb', label: '反応経路探索（TS / NEB / MetaD）', group: '発展・統合' },
  { id: 'cgmd', label: '粗視化 MD（CG-MD / Martini / DPD）', group: '発展・統合' },
  { id: 'surrogate', label: 'サロゲートモデル（EGO / PMOR / FNO）', group: '発展・統合' },
  { id: 'piml', label: 'Physics-Informed ML (PIML)', group: '発展・統合' },
  { id: 'mi', label: 'マテリアルズインフォマティクス（MI）', group: '発展・統合' },
];

const TOPIC_LABEL_MAP: Record<string, string> = Object.fromEntries(
  TOPIC_LIST.map((t) => [t.id, t.label])
);

const LEVEL_META: { id: DifficultyLevel; label: string; badgeClass: string }[] = [
  { id: 'beginner', label: '入門', badgeClass: 'badge-beginner' },
  { id: 'intermediate', label: '基礎', badgeClass: 'badge-intermediate' },
  { id: 'advanced', label: '発展', badgeClass: 'badge-advanced' },
];

interface ActiveTestItem {
  question: QuizQuestion;
  shuffledOptions: { text: string; origIndex: number }[];
}

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizHubPage: React.FC = () => {
  const [selectedLevels, setSelectedLevels] = useState<Record<DifficultyLevel, boolean>>({
    beginner: true,
    intermediate: true,
    advanced: true,
  });
  const [selectedTopics, setSelectedTopics] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(TOPIC_LIST.map((t) => [t.id, true]))
  );
  const [questionLimit, setQuestionLimit] = useState<number>(10);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);
  const [prioritizeUnsolved, setPrioritizeUnsolved] = useState<boolean>(false);

  // Active random test state
  const [testItems, setTestItems] = useState<ActiveTestItem[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [progressTick, setProgressTick] = useState<number>(0);

  const solvedSet = useMemo(() => new Set(getSolvedQuizIds()), [progressTick]);
  const wrongSet = useMemo(() => new Set(getWrongQuizIds()), [progressTick]);

  // Pool matching current checkbox selections
  const matchingPool = useMemo(() => {
    return QUIZ_QUESTIONS.filter(
      (q) => selectedLevels[q.level] && selectedTopics[q.module]
    );
  }, [selectedLevels, selectedTopics]);

  const toggleLevel = (lvl: DifficultyLevel) => {
    setSelectedLevels((prev) => ({ ...prev, [lvl]: !prev[lvl] }));
  };

  const toggleTopic = (tid: string) => {
    setSelectedTopics((prev) => ({ ...prev, [tid]: !prev[tid] }));
  };

  const applyTopicPreset = (mode: 'all' | 'none' | 'basic' | 'advanced' | 'ml_math') => {
    const basicIds = new Set(['math', 'history', 'dft', 'md', 'mc', 'cosmo', 'mlip', 'fem', 'ml']);
    const advIds = new Set(['neb', 'cgmd', 'surrogate', 'piml', 'mi']);
    const mlMathIds = new Set(['math', 'ml', 'mi', 'mlip', 'surrogate', 'piml']);

    setSelectedTopics(
      Object.fromEntries(
        TOPIC_LIST.map((t) => {
          if (mode === 'all') return [t.id, true];
          if (mode === 'none') return [t.id, false];
          if (mode === 'basic') return [t.id, basicIds.has(t.id)];
          if (mode === 'advanced') return [t.id, advIds.has(t.id)];
          return [t.id, mlMathIds.has(t.id)];
        })
      )
    );
  };

  const launchTest = (customQuestions?: QuizQuestion[]) => {
    const source = customQuestions ?? matchingPool;
    if (source.length === 0) return;

    let ordered: QuizQuestion[];
    if (!customQuestions && prioritizeUnsolved) {
      const wrongOnes = fisherYatesShuffle(source.filter((q) => wrongSet.has(q.id)));
      const unsolvedOnes = fisherYatesShuffle(
        source.filter((q) => !wrongSet.has(q.id) && !solvedSet.has(q.id))
      );
      const solvedOnes = fisherYatesShuffle(source.filter((q) => solvedSet.has(q.id)));
      ordered = [...wrongOnes, ...unsolvedOnes, ...solvedOnes];
    } else {
      ordered = fisherYatesShuffle(source);
    }

    const picked =
      customQuestions || questionLimit <= 0
        ? ordered
        : ordered.slice(0, Math.min(questionLimit, ordered.length));

    const built: ActiveTestItem[] = picked.map((q) => {
      const opts = q.options.map((text, origIndex) => ({ text, origIndex }));
      return {
        question: q,
        shuffledOptions: shuffleOptions ? fisherYatesShuffle(opts) : opts,
      };
    });

    setTestItems(built);
    setAnswers({});
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  const handleAnswer = (item: ActiveTestItem, displayIdx: number) => {
    const q = item.question;
    if (answers[q.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [q.id]: displayIdx }));
    const origIdx = item.shuffledOptions[displayIdx].origIndex;
    if (origIdx === q.correctIndex) {
      markQuizSolved(q.id);
    } else {
      markQuizWrong(q.id);
    }
    setProgressTick((t) => t + 1);
  };

  const activeStats = useMemo(() => {
    if (!testItems) return null;
    const answered = Object.keys(answers).length;
    let correct = 0;
    const wrongList: QuizQuestion[] = [];
    const byTopic: Record<string, { total: number; correct: number }> = {};
    const byLevel: Record<DifficultyLevel, { total: number; correct: number }> = {
      beginner: { total: 0, correct: 0 },
      intermediate: { total: 0, correct: 0 },
      advanced: { total: 0, correct: 0 },
    };

    for (const item of testItems) {
      const q = item.question;
      const pick = answers[q.id];
      byTopic[q.module] = byTopic[q.module] ?? { total: 0, correct: 0 };
      byTopic[q.module].total++;
      byLevel[q.level].total++;
      if (pick !== undefined) {
        const ok = item.shuffledOptions[pick].origIndex === q.correctIndex;
        if (ok) {
          correct++;
          byTopic[q.module].correct++;
          byLevel[q.level].correct++;
        } else {
          wrongList.push(q);
        }
      }
    }

    return {
      total: testItems.length,
      answered,
      correct,
      wrongList,
      isComplete: answered === testItems.length && testItems.length > 0,
      pct: testItems.length > 0 ? Math.round((correct / testItems.length) * 100) : 0,
      byTopic,
      byLevel,
    };
  }, [testItems, answers]);

  const groups: TopicMeta['group'][] = [
    '導入・土台',
    '分子スケール（基礎）',
    '連続体・ML（基礎）',
    '発展・統合',
  ];

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <HelpCircle size={14} /> Comprehensive Quiz Hub · Custom Random Test · {QUIZ_QUESTIONS.length} Questions
        </div>
        <h1>総合理解度クイズ（難易度・トピック選択ランダムテスト）</h1>
        <p>
          全 14 トピック・<strong>計 {QUIZ_QUESTIONS.length} 問</strong>の理解度クイズを一覧にまとめました。
          <strong>難易度（入門・基礎・発展）</strong>と<strong>出題トピック</strong>をチェックボックスで自由に組み合わせ、
          任意の問題数でランダムテストに挑戦できます（正誤記録・苦手復習と自動連動）。
        </p>
      </section>

      {/* ==================== SETUP VIEW ==================== */}
      {!testItems && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Top summary metrics */}
          <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
            <div className="metric-box">
              <div className="metric-box-label">総収録クイズ数</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {QUIZ_QUESTIONS.length} 問
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">現在の条件に一致</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {matchingPool.length} 問
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">累計正解済み</div>
              <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                {solvedSet.size} / {QUIZ_QUESTIONS.length}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">要復習（誤答履歴）</div>
              <div className="metric-box-val" style={{ color: wrongSet.size > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
                {wrongSet.size} 問
              </div>
            </div>
          </div>

          {/* Step 1: Difficulty Checkboxes */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                <SlidersHorizontal size={16} className="text-accent" /> ① 難易度を選択（複数チェック可）
              </strong>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {LEVEL_META.map((lv) => {
                const count = QUIZ_QUESTIONS.filter((q) => q.level === lv.id).length;
                const active = selectedLevels[lv.id];
                return (
                  <label
                    key={lv.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 16px',
                      borderRadius: 10,
                      border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border-strong)'}`,
                      background: active ? 'var(--bg-subtle)' : 'var(--bg-card)',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.88rem',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleLevel(lv.id)}
                    />
                    <span className={`badge ${lv.badgeClass}`}>{lv.label}</span>
                    <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                      （全 {count} 問）
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Step 2: Topic Checkboxes */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <strong style={{ fontSize: '0.96rem' }}>
                ② 出題トピックを選択（複数チェック可）
              </strong>
              <div className="preset-row">
                <button className="btn-secondary btn-sm" onClick={() => applyTopicPreset('all')}>
                  すべて選択
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyTopicPreset('none')}>
                  すべて解除
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyTopicPreset('basic')}>
                  基礎トピックのみ
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyTopicPreset('advanced')}>
                  発展トピックのみ
                </button>
                <button className="btn-secondary btn-sm" onClick={() => applyTopicPreset('ml_math')}>
                  数学・ML・MI・SciML のみ
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              {groups.map((grp) => (
                <div
                  key={grp}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)' }}>{grp}</div>
                  {TOPIC_LIST.filter((t) => t.group === grp).map((t) => {
                    const totalInTopic = QUIZ_QUESTIONS.filter((q) => q.module === t.id).length;
                    const matchInTopic = QUIZ_QUESTIONS.filter(
                      (q) => q.module === t.id && selectedLevels[q.level]
                    ).length;
                    const solvedInTopic = QUIZ_QUESTIONS.filter(
                      (q) => q.module === t.id && solvedSet.has(q.id)
                    ).length;
                    return (
                      <label
                        key={t.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          padding: '4px 6px',
                          borderRadius: 6,
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="checkbox"
                            checked={!!selectedTopics[t.id]}
                            onChange={() => toggleTopic(t.id)}
                          />
                          <span>{t.label}</span>
                        </span>
                        <span className="text-muted mono" style={{ fontSize: '0.73rem', whiteSpace: 'nowrap' }}>
                          該当 {matchInTopic} / 計{totalInTopic}（済{solvedInTopic}）
                        </span>
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Question Count & Launch */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <strong style={{ fontSize: '0.96rem' }}>③ 出題数・オプションを選んでランダムテスト開始</strong>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>出題数：</span>
              {[5, 10, 15, 20, 0].map((num) => (
                <button
                  key={num}
                  className={`btn-secondary btn-sm ${questionLimit === num ? 'active-pill' : ''}`}
                  onClick={() => setQuestionLimit(num)}
                >
                  {num === 0 ? `条件一致すべて (${matchingPool.length}問)` : `${num} 問`}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: '0.84rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                />
                選択肢（A〜D）の順番も毎回シャッフルする
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={prioritizeUnsolved}
                  onChange={(e) => setPrioritizeUnsolved(e.target.checked)}
                />
                未正解・苦手問題を優先的に出題する
              </label>
            </div>

            {matchingPool.length === 0 && (
              <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
                <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                現在のチェック条件に一致する問題がありません。難易度とトピックをそれぞれ 1 つ以上選択してください。
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn-primary"
                disabled={matchingPool.length === 0}
                onClick={() => launchTest()}
              >
                <Play size={16} /> ランダムテストを開始する（
                {questionLimit === 0
                  ? matchingPool.length
                  : Math.min(questionLimit, matchingPool.length)}
                問）
              </button>
              {wrongSet.size > 0 && (
                <button
                  className="btn-secondary"
                  onClick={() =>
                    launchTest(QUIZ_QUESTIONS.filter((q) => wrongSet.has(q.id)))
                  }
                >
                  <RotateCcw size={15} /> 苦手問題だけ総復習テスト ({wrongSet.size}問)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ACTIVE TEST VIEW ==================== */}
      {testItems && activeStats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Sticky-like top bar */}
          <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn-ghost btn-sm" onClick={() => setTestItems(null)}>
                  <ArrowLeft size={14} /> 条件設定へ戻る
                </button>
                <strong style={{ fontSize: '0.95rem' }}>
                  ランダムテスト実施中（回答 {activeStats.answered} / {activeStats.total} 問）
                </strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="badge badge-beginner">
                  正解：{activeStats.correct} / {activeStats.total}（{activeStats.pct}%）
                </span>
                <button className="btn-secondary btn-sm" onClick={() => launchTest()}>
                  <Shuffle size={14} /> 別問題で再シャッフル
                </button>
              </div>
            </div>
            <div style={{ height: 7, borderRadius: 99, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.round((activeStats.answered / Math.max(1, activeStats.total)) * 100)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #38bdf8, #34d399)',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>

          {/* Completion Scorecard */}
          {activeStats.isComplete && (
            <div className="card" style={{ borderColor: 'var(--emerald)', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Trophy size={22} style={{ color: '#f59e0b' }} />
                  テスト完了！ 正答率 {activeStats.pct}%（{activeStats.correct} / {activeStats.total} 問正解）
                </h2>
                <div className="preset-row">
                  <button className="btn-primary btn-sm" onClick={() => launchTest()}>
                    <Shuffle size={14} /> 同じ条件で新しくランダム挑戦
                  </button>
                  {activeStats.wrongList.length > 0 && (
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => launchTest(activeStats.wrongList)}
                    >
                      <RotateCcw size={14} /> 間違えた {activeStats.wrongList.length} 問だけ再挑戦
                    </button>
                  )}
                  <button className="btn-ghost btn-sm" onClick={() => setTestItems(null)}>
                    条件を変更する
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>難易度別スコア</div>
                  {LEVEL_META.filter((lv) => activeStats.byLevel[lv.id].total > 0).map((lv) => {
                    const st = activeStats.byLevel[lv.id];
                    const p = Math.round((st.correct / st.total) * 100);
                    return (
                      <div key={lv.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
                        <span>{lv.label}</span>
                        <strong>{st.correct} / {st.total}（{p}%）</strong>
                      </div>
                    );
                  })}
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>トピック別スコア</div>
                  {Object.entries(activeStats.byTopic).map(([tid, st]) => {
                    const p = Math.round((st.correct / st.total) * 100);
                    return (
                      <div key={tid} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                        <span>{TOPIC_LABEL_MAP[tid] ?? tid}</span>
                        <strong>{st.correct} / {st.total}（{p}%）</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Question Cards */}
          <div className="quiz-list">
            {testItems.map((item, qIdx) => {
              const q = item.question;
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              const isCorrect =
                isAnswered && item.shuffledOptions[picked].origIndex === q.correctIndex;
              const lvLabel =
                q.level === 'beginner' ? '入門' : q.level === 'intermediate' ? '基礎' : '発展';

              return (
                <div key={q.id} className="quiz-card">
                  <div className="quiz-q-head">
                    <span className="quiz-num">Q{qIdx + 1}</span>
                    <span className={`badge badge-${q.level}`}>{lvLabel}</span>
                    <span className="badge" style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>
                      {TOPIC_LABEL_MAP[q.module] ?? q.module}
                    </span>
                    <p className="quiz-question">{q.question}</p>
                  </div>
                  <div className="quiz-options">
                    {item.shuffledOptions.map((opt, dIdx) => {
                      let stateClass = '';
                      const isTrueOpt = opt.origIndex === q.correctIndex;
                      if (isAnswered) {
                        if (isTrueOpt) stateClass = 'correct';
                        else if (dIdx === picked) stateClass = 'wrong';
                        else stateClass = 'dimmed';
                      }
                      return (
                        <button
                          key={dIdx}
                          className={`quiz-option ${stateClass}`}
                          onClick={() => handleAnswer(item, dIdx)}
                          disabled={isAnswered}
                        >
                          <span className="quiz-opt-letter">{String.fromCharCode(65 + dIdx)}</span>
                          <span className="quiz-opt-text">{opt.text}</span>
                          {isAnswered && isTrueOpt && (
                            <CheckCircle2 size={16} className="quiz-opt-icon ok" />
                          )}
                          {isAnswered && dIdx === picked && !isTrueOpt && (
                            <XCircle size={16} className="quiz-opt-icon ng" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <div className={`quiz-explanation ${isCorrect ? 'ok' : 'ng'}`}>
                      <strong>{isCorrect ? '正解！' : '惜しい！'}</strong>{' '}
                      <AutoGlossaryText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </GlossaryScope>
  );
};
