import React, { useMemo, useState } from 'react';
import { BookOpenCheck, ExternalLink, Search } from 'lucide-react';
import { OA_REFERENCES, ReferenceItem, ReferenceKind } from '../data/referencesData';
import { GlossaryScope } from '../components/GlossaryContext';
import { CitationBenchmarkChart } from '../components/CitationBenchmarkChart';
import { useLanguage } from '../i18n/LanguageContext';
import { REFERENCE_NOTES_EN } from '../i18n/referencesEn';

type TopicFilter = 'all' | ReferenceItem['topics'][number];
type KindFilter = 'all' | ReferenceKind;

const KIND_EN_MAP: Record<ReferenceKind, string> = {
  原著論文: 'Primary Paper',
  レビュー論文: 'Review Paper',
  '教科書・解説': 'Textbook / Tutorial',
  技術資料: 'Technical Note',
};

const ACCESS_LABEL_EN_MAP: Record<string, string> = {
  'DOI (原著)': 'DOI (Primary)',
  'Open Access (COMSOL 公式ブログ)': 'Open Access (COMSOL Official Blog)',
  'Open Access (MIT Press 全文)': 'Open Access (MIT Press Full Text)',
  'Open Access (公式著者版 PDF)': 'Open Access (Author PDF)',
};

const KIND_FILTERS: { id: KindFilter; label: string; labelEn: string }[] = [
  { id: 'all', label: 'すべての種別', labelEn: 'All Types' },
  { id: '原著論文', label: '原著論文', labelEn: 'Primary Paper' },
  { id: 'レビュー論文', label: 'レビュー論文', labelEn: 'Review Paper' },
  { id: '教科書・解説', label: '教科書・解説', labelEn: 'Textbook / Tutorial' },
  { id: '技術資料', label: '技術資料', labelEn: 'Technical Note' },
];

const TOPIC_LABELS: { id: TopicFilter; label: string; labelEn: string }[] = [
  { id: 'all', label: 'すべて', labelEn: 'All' },
  { id: 'math', label: '基礎数学・統計', labelEn: 'Math & Statistics' },
  { id: 'dft', label: 'DFT', labelEn: 'DFT' },
  { id: 'neb', label: '反応経路 (NEB)', labelEn: 'Reaction Paths (NEB)' },
  { id: 'md', label: 'MD / 力場', labelEn: 'MD / Force Fields' },
  { id: 'cgmd', label: '粗視化MD / DPD', labelEn: 'Coarse-Grained MD / DPD' },
  { id: 'mc', label: 'モンテカルロ', labelEn: 'Monte Carlo' },
  { id: 'cosmo', label: 'COSMO-RS / SAC', labelEn: 'COSMO-RS / SAC' },
  { id: 'mlip', label: 'MLIP', labelEn: 'MLIP' },
  { id: 'fem', label: 'FEM / COMSOL', labelEn: 'FEM / COMSOL' },
  { id: 'surrogate', label: 'サロゲート', labelEn: 'Surrogates' },
  { id: 'piml', label: 'PIML', labelEn: 'PIML' },
  { id: 'ml', label: '機械学習 (ML)', labelEn: 'Machine Learning (ML)' },
  { id: 'mi', label: 'MI', labelEn: 'MI' },
  { id: 'history', label: '歴史', labelEn: 'History' },
];

export const ReferencesPage: React.FC = () => {
  const { isEn, t } = useLanguage();
  const [topic, setTopic] = useState<TopicFilter>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OA_REFERENCES.filter((r) => {
      if (topic !== 'all' && !r.topics.includes(topic)) return false;
      if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.authors.toLowerCase().includes(q) ||
        r.venue.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q) ||
        (REFERENCE_NOTES_EN[r.id] ?? '').toLowerCase().includes(q) ||
        r.year.toLowerCase().includes(q) ||
        r.kind.toLowerCase().includes(q) ||
        KIND_EN_MAP[r.kind].toLowerCase().includes(q)
      );
    });
  }, [topic, kindFilter, query]);

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <BookOpenCheck size={14} /> Open Access Papers &amp; Official Technical References · {OA_REFERENCES.length} {t('件', 'entries')}
        </div>
        <h1>{t('参考文献リスト（オープンアクセス論文 ＆ 公式技術資料）', 'Reference Library (Open-Access Papers & Official Technical Docs)')}</h1>
        <p>
          {t(
            '本アプリ内の理論解説・数式・シミュレーション設計の根拠となっている共有 PDF 原著・総説 40 報およびオープンアクセス論文（arXiv・PMC・LiveCoMS・JMLR・JOSS）・COMSOL 公式技術ブログ記事を、対数軸引用数ベンチマーク図・分野フィルタ・全文検索で一覧できます。',
            'Browse the 40 landmark primary/review papers plus open-access articles (arXiv, PMC, LiveCoMS, JMLR, JOSS) and official COMSOL technical notes underlying the theories, equations, and simulations in this app, complete with a log-scale citation benchmark chart, topic filters, and full-text search.'
          )}
        </p>
      </section>

      <CitationBenchmarkChart
        onFilterReference={(authorQuery, fieldTopic) => {
          setTopic(fieldTopic);
          setQuery(authorQuery);
        }}
      />

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="search-input"
            placeholder={t(
              '著者・論文タイトル・COMSOL・arXiv・キーワードで検索...',
              'Search by author, paper title, COMSOL, arXiv, or keyword...'
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="preset-row">
          {TOPIC_LABELS.map((tp) => {
            const count =
              tp.id === 'all'
                ? OA_REFERENCES.length
                : OA_REFERENCES.filter((r) => r.topics.includes(tp.id as ReferenceItem['topics'][number])).length;
            return (
              <button
                key={tp.id}
                className={`btn-secondary btn-sm ${topic === tp.id ? 'active-pill' : ''}`}
                onClick={() => setTopic(tp.id)}
              >
                {isEn ? tp.labelEn : tp.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="preset-row">
          {KIND_FILTERS.map((kf) => {
            const count =
              kf.id === 'all'
                ? OA_REFERENCES.length
                : OA_REFERENCES.filter((r) => r.kind === kf.id).length;
            return (
              <button
                key={kf.id}
                className={`btn-secondary btn-sm ${kindFilter === kf.id ? 'active-pill' : ''}`}
                onClick={() => setKindFilter(kf.id)}
                style={{ fontSize: '0.76rem' }}
              >
                {isEn ? kf.labelEn : kf.label} ({count})
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((ref, idx) => (
          <article key={ref.id} className="card" style={{ padding: '16px 20px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="badge badge-intermediate">#{idx + 1}</span>
                  <span
                    className={`badge ${
                      ref.kind === 'レビュー論文'
                        ? 'badge-advanced'
                        : ref.kind === '原著論文'
                        ? 'badge-beginner'
                        : ref.kind === '技術資料'
                        ? 'badge-amber'
                        : 'badge-intermediate'
                    }`}
                    style={{ fontSize: '0.7rem' }}
                  >
                    {isEn ? KIND_EN_MAP[ref.kind] : ref.kind}
                  </span>
                  <span className="mono text-muted" style={{ fontSize: '0.78rem' }}>
                    {ref.year}
                  </span>
                  {ref.topics.map((tp) => {
                    const found = TOPIC_LABELS.find((x) => x.id === tp);
                    if (!found) return null;
                    return (
                      <span key={tp} className="badge badge-amber" style={{ fontSize: '0.68rem' }}>
                        {isEn ? found.labelEn : found.label}
                      </span>
                    );
                  })}
                </div>
                <div style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: 4 }}>
                  {ref.title}
                </div>
                <div className="text-secondary" style={{ fontSize: '0.84rem' }}>
                  {ref.authors} — <em>{ref.venue}</em>
                </div>
              </div>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="badge badge-beginner"
                style={{ textDecoration: 'none', flexShrink: 0, padding: '6px 11px' }}
              >
                {isEn ? (ACCESS_LABEL_EN_MAP[ref.accessLabel] ?? ref.accessLabel) : ref.accessLabel} <ExternalLink size={12} />
              </a>
            </div>
            <div
              style={{
                marginTop: 10,
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                fontSize: '0.82rem',
              }}
              className="text-secondary"
            >
              <strong>{t('根拠・活用範囲：', 'Basis & Coverage:')}</strong> {isEn ? (REFERENCE_NOTES_EN[ref.id] ?? ref.note) : ref.note}
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: 'center' }}>
            {t(
              '該当する参考文献が見つかりませんでした。検索語や分野フィルタを変えてお試しください。',
              'No matching references found. Try adjusting your search query or filters.'
            )}
          </div>
        )}
      </section>
    </GlossaryScope>
  );
};
