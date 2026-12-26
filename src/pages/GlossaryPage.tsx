import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Search,
  ArrowLeft,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Cpu,
  AlertTriangle,
  Compass,
  Link2,
} from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { GlossaryTerm } from '../types';
import { MathBlock } from '../components/MathBlock';
import { AutoGlossaryText, useGlossaryJump } from '../components/GlossaryContext';

type CatFilter = 'ALL' | GlossaryTerm['category'];

const CATS: CatFilter[] = [
  'ALL',
  'MD / 力場',
  'DFT / 量子化学',
  'COSMO-RS / SAC',
  '統計力学 / MC',
  'FEM / CFD / 電磁波',
  'MLIP / サロゲート',
];

const TERM_TITLE_MAP = new Map(GLOSSARY_TERMS.map((t) => [t.id, t.term]));

interface GlossaryPageProps {
  targetTermId?: string | null;
  jumpNonce?: number;
  returnPageTitle?: string | null;
  onReturn?: () => void;
}

export const GlossaryPage: React.FC<GlossaryPageProps> = ({
  targetTermId,
  jumpNonce = 0,
  returnPageTitle,
  onReturn,
}) => {
  const jumpToTerm = useGlossaryJump();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<CatFilter>('ALL');
  const [highlightedId, setHighlightedId] = useState<string | null>(targetTermId ?? null);
  const [expandAll, setExpandAll] = useState<boolean>(true);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!targetTermId) return;
    setQuery('');
    setCat('ALL');
    setHighlightedId(targetTermId);
    setExpandedMap((prev) => ({ ...prev, [targetTermId]: true }));

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`glossary-term-${targetTermId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [targetTermId, jumpNonce]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (cat !== 'ALL' && item.category !== cat) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.shortDef.toLowerCase().includes(q) ||
        item.detailDef.toLowerCase().includes(q) ||
        (item.mechanism && item.mechanism.toLowerCase().includes(q)) ||
        (item.practicalTips && item.practicalTips.toLowerCase().includes(q)) ||
        (item.examples && item.examples.toLowerCase().includes(q))
      );
    });
  }, [query, cat]);

  const targetTerm = useMemo(
    () => (highlightedId ? GLOSSARY_TERMS.find((t) => t.id === highlightedId) ?? null : null),
    [highlightedId]
  );

  const isExpanded = (id: string) =>
    expandedMap[id] !== undefined ? expandedMap[id] : expandAll;

  const toggleCard = (id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !isExpanded(id) }));
  };

  const handleToggleAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    setExpandedMap({});
  };

  return (
    <>
      {onReturn && returnPageTitle && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            borderColor: 'var(--accent)',
            background: 'var(--accent-light)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600 }}>
            <Sparkles size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            <span>
              {targetTerm ? `「${targetTerm.term}」へジャンプしました` : '用語集へジャンプしました'}
            </span>
          </div>
          <button className="btn-primary btn-sm" onClick={onReturn}>
            <ArrowLeft size={15} /> {returnPageTitle} へ戻る
          </button>
        </div>
      )}

      <section className="hero-card">
        <div className="hero-eyebrow">
          <BookMarked size={14} /> Encyclopedia &amp; Formula Reference · {GLOSSARY_TERMS.length} 用語・詳細解説収録
        </div>
        <h1>分子＆マルチスケールシミュレーション詳細用語事典</h1>
        <p>
          MD、DFT、COSMO-RS / COSMO-SAC、モンテカルロ法、MLIP、FEM（CFD・マイクロ波）、機械学習（MI）の重要 {GLOSSARY_TERMS.length} 用語を、
          <strong>基本定義・数理アルゴリズム・実務の注意点と典型値・具体例と代表ソフト・数式解説・関連用語リンク</strong>まで体系的に収録しています。
        </p>
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrap" style={{ flex: 1, minWidth: 220 }}>
            <Search size={17} />
            <input
              type="text"
              className="search-input"
              placeholder="キーワード・ソフト名・数式用語で全文検索（例：Verlet、σ-profile、QEq、y+、LightGBM）..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button className="btn-secondary btn-sm" onClick={handleToggleAll}>
            {expandAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {expandAll ? 'すべてコンパクト表示' : 'すべて詳細展開'}
          </button>
        </div>

        <div className="preset-row">
          {CATS.map((c) => (
            <button
              key={c}
              className={`btn-secondary btn-sm ${cat === c ? 'active-pill' : ''}`}
              onClick={() => setCat(c)}
            >
              {c === 'ALL' ? `すべて (${GLOSSARY_TERMS.length})` : c}
            </button>
          ))}
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {filtered.map((item) => {
          const isHighlighted = highlightedId === item.id;
          const open = isExpanded(item.id);
          return (
            <article
              key={item.id}
              id={`glossary-term-${item.id}`}
              className={`card ${isHighlighted ? 'glossary-card-highlighted' : ''}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 10, scrollMarginTop: 90 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="badge badge-intermediate">{item.category}</span>
                  {isHighlighted && <span className="badge badge-beginner">選択中</span>}
                </div>
                <span className="mono text-muted" style={{ fontSize: '0.76rem' }}>
                  {item.en}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ margin: '2px 0 0', fontSize: '1.14rem' }}>{item.term}</h2>
                <button
                  className="btn-ghost btn-sm"
                  onClick={() => toggleCard(item.id)}
                  aria-expanded={open}
                >
                  {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {open ? '詳細を閉じる' : '仕組み・実務・具体例を開く'}
                </button>
              </div>

              <p style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0 }}>
                <AutoGlossaryText text={item.shortDef} excludeId={item.id} />
              </p>

              <p className="text-secondary" style={{ fontSize: '0.89rem', lineHeight: 1.72, margin: 0 }}>
                <AutoGlossaryText text={item.detailDef} excludeId={item.id} />
              </p>

              {item.formula && (
                <div>
                  <MathBlock tex={item.formula} />
                  {item.formulaNote && (
                    <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: -6, paddingLeft: 4 }}>
                      ※ {item.formulaNote}
                    </div>
                  )}
                </div>
              )}

              {open && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
                  {item.mechanism && (
                    <div className="callout" style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                        <Cpu size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                        数理的仕組み・計算アルゴリズム
                      </div>
                      <AutoGlossaryText text={item.mechanism} excludeId={item.id} />
                    </div>
                  )}

                  {item.practicalTips && (
                    <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                        <AlertTriangle size={14} style={{ color: 'var(--amber)', flexShrink: 0 }} />
                        実務での目安・典型値・よくある落とし穴
                      </div>
                      <AutoGlossaryText text={item.practicalTips} excludeId={item.id} />
                    </div>
                  )}

                  {item.examples && (
                    <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                        <Compass size={14} style={{ color: 'var(--emerald)', flexShrink: 0 }} />
                        代表的な応用例・ソフトウェア
                      </div>
                      <AutoGlossaryText text={item.examples} excludeId={item.id} />
                    </div>
                  )}

                  {item.relatedIds && item.relatedIds.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', paddingTop: 4 }}>
                      <span className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Link2 size={13} /> 関連用語：
                      </span>
                      {item.relatedIds.map((rid) => {
                        const rTitle = TERM_TITLE_MAP.get(rid);
                        if (!rTitle) return null;
                        return (
                          <button
                            key={rid}
                            className="btn-secondary btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.76rem', minHeight: 30 }}
                            onClick={() => jumpToTerm(rid)}
                          >
                            {rTitle}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: 'center' }}>
            該当する用語が見つかりませんでした。検索語を変えてお試しください。
          </div>
        )}
      </section>
    </>
  );
};
