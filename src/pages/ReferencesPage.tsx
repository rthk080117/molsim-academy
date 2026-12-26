import React, { useMemo, useState } from 'react';
import { BookOpenCheck, ExternalLink, Search } from 'lucide-react';
import { OA_REFERENCES, ReferenceItem, ReferenceKind } from '../data/referencesData';
import { GlossaryScope } from '../components/GlossaryContext';
import { CitationBenchmarkChart } from '../components/CitationBenchmarkChart';

type TopicFilter = 'all' | ReferenceItem['topics'][number];
type KindFilter = 'all' | ReferenceKind;

const KIND_FILTERS: { id: KindFilter; label: string }[] = [
  { id: 'all', label: 'すべての種別' },
  { id: '原著論文', label: '原著論文' },
  { id: 'レビュー論文', label: 'レビュー論文' },
  { id: '教科書・解説', label: '教科書・解説' },
  { id: '技術資料', label: '技術資料' },
];

const TOPIC_LABELS: { id: TopicFilter; label: string }[] = [
  { id: 'all', label: 'すべて' },
  { id: 'math', label: '基礎数学・統計' },
  { id: 'dft', label: 'DFT' },
  { id: 'neb', label: '反応経路 (NEB)' },
  { id: 'md', label: 'MD / 力場' },
  { id: 'cgmd', label: '粗視化MD / DPD' },
  { id: 'mc', label: 'モンテカルロ' },
  { id: 'cosmo', label: 'COSMO-RS / SAC' },
  { id: 'mlip', label: 'MLIP' },
  { id: 'fem', label: 'FEM / COMSOL' },
  { id: 'surrogate', label: 'サロゲート' },
  { id: 'piml', label: 'PIML' },
  { id: 'ml', label: '機械学習 (ML)' },
  { id: 'mi', label: 'MI' },
  { id: 'history', label: '歴史' },
];

export const ReferencesPage: React.FC = () => {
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
        r.year.toLowerCase().includes(q) ||
        r.kind.toLowerCase().includes(q)
      );
    });
  }, [topic, kindFilter, query]);

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <BookOpenCheck size={14} /> Open Access Papers &amp; Official Technical References · {OA_REFERENCES.length} 件
        </div>
        <h1>参考文献リスト（オープンアクセス論文 ＆ 公式技術資料）</h1>
        <p>
          本アプリ内の理論解説・数式・シミュレーション設計の根拠となっている共有 PDF 原著・総説 40 報およびオープンアクセス論文（arXiv・PMC・LiveCoMS・JMLR・JOSS）・
          COMSOL 公式技術ブログ記事を、対数軸引用数ベンチマーク図・分野フィルタ・全文検索で一覧できます。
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
            placeholder="著者・論文タイトル・COMSOL・arXiv・キーワードで検索..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="preset-row">
          {TOPIC_LABELS.map((t) => {
            const count =
              t.id === 'all'
                ? OA_REFERENCES.length
                : OA_REFERENCES.filter((r) => r.topics.includes(t.id as ReferenceItem['topics'][number])).length;
            return (
              <button
                key={t.id}
                className={`btn-secondary btn-sm ${topic === t.id ? 'active-pill' : ''}`}
                onClick={() => setTopic(t.id)}
              >
                {t.label} ({count})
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
                {kf.label} ({count})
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
                    {ref.kind}
                  </span>
                  <span className="mono text-muted" style={{ fontSize: '0.78rem' }}>
                    {ref.year}
                  </span>
                  {ref.topics.map((tp) => {
                    const found = TOPIC_LABELS.find((x) => x.id === tp);
                    if (!found) return null;
                    return (
                      <span key={tp} className="badge badge-amber" style={{ fontSize: '0.68rem' }}>
                        {found.label}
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
                {ref.accessLabel} <ExternalLink size={12} />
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
              <strong>根拠・活用範囲：</strong> {ref.note}
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: 'center' }}>
            該当する参考文献が見つかりませんでした。検索語や分野フィルタを変えてお試しください。
          </div>
        )}
      </section>
    </GlossaryScope>
  );
};
