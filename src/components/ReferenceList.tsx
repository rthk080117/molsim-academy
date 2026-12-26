import React, { useState } from 'react';
import { BookOpenCheck, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { OA_REFERENCES, ReferenceItem } from '../data/referencesData';

interface ReferenceListProps {
  topic: ReferenceItem['topics'][number];
  title?: string;
}

export const ReferenceList: React.FC<ReferenceListProps> = ({
  topic,
  title = '参考文献',
}) => {
  const [open, setOpen] = useState<boolean>(false);
  const items = OA_REFERENCES.filter((r) => r.topics.includes(topic));
  if (items.length === 0) return null;

  return (
    <section className="card" style={{ padding: open ? '18px 22px' : '12px 18px' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          background: 'transparent',
          border: 'none',
          padding: '2px 0',
          cursor: 'pointer',
          color: 'var(--text-primary)',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.98rem', fontWeight: 700 }}>
          <BookOpenCheck size={18} className="text-accent" />
          {title}
          <span className="badge badge-intermediate">{items.length} 件</span>
        </span>
        <span
          className="btn-ghost btn-sm"
          style={{ pointerEvents: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          {open ? (
            <>
              閉じる <ChevronUp size={15} />
            </>
          ) : (
            <>
              すべて表示 <ChevronDown size={15} />
            </>
          )}
        </span>
      </button>

      {open && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
          {items.map((ref) => (
            <div
              key={ref.id}
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                fontSize: '0.84rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <span
                    className={`badge ${
                      ref.kind === 'レビュー論文'
                        ? 'badge-advanced'
                        : ref.kind === '原著論文'
                        ? 'badge-intermediate'
                        : ref.kind === '技術資料'
                        ? 'badge-amber'
                        : 'badge-beginner'
                    }`}
                    style={{ fontSize: '0.68rem', marginRight: 6 }}
                  >
                    {ref.kind}
                  </span>
                  <strong>{ref.authors}</strong> ({ref.year}).{' '}
                  <em>&ldquo;{ref.title}&rdquo;</em>, {ref.venue}.
                </div>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="badge badge-beginner"
                  style={{ textDecoration: 'none', flexShrink: 0 }}
                >
                  {ref.accessLabel} <ExternalLink size={11} />
                </a>
              </div>
              <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                根拠範囲: {ref.note}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
