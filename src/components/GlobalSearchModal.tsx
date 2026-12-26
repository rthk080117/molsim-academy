import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  Compass,
  BookMarked,
  BookOpenCheck,
  History,
  Package,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { PageId } from '../types';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { OA_REFERENCES } from '../data/referencesData';
import { HISTORY_EVENTS } from '../data/historyData';
import { SOFTWARE_CATALOG } from '../data/softwareData';
import { TROUBLESHOOTING_ITEMS } from '../data/toolkitData';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  pageTitles: Record<PageId, string>;
  onNavigate: (page: PageId) => void;
  onJumpGlossary: (termId: string) => void;
  onOpenTroubleshoot: () => void;
}

type ResultKind = 'page' | 'glossary' | 'troubleshoot' | 'software' | 'reference' | 'history';

interface SearchResultItem {
  key: string;
  kind: ResultKind;
  badge: string;
  title: string;
  subtitle: string;
  action: () => void;
}

const PAGE_KEYWORDS: Partial<Record<PageId, string>> = {
  overview: 'マルチスケール 全体図 比較 スケール 橋渡し',
  history: '歴史 タイムライン 年表 ノーベル賞 発展',
  dft: 'DFT 密度汎関数理論 Kohn-Sham SCF 汎関数 量子化学',
  neb: '反応経路 遷移状態 TS NEB CI-NEB 活性化エネルギー 鞍点 虚振動 Eyring',
  md: 'MD 分子動力学 力場 Lennard-Jones Verlet RDF MSD 拡散係数 粘度',
  mc: 'モンテカルロ MC GCMC イジング 相転移 吸着 Metropolis',
  cosmo: 'COSMO-RS COSMO-SAC 活量係数 溶解度 σ-profile 溶媒',
  mlip: '機械学習ポテンシャル MLIP NequIP MACE E(3) 等変 アクティブラーニング',
  cgmd: '粗視化 MD CG-MD Martini DPD 散逸粒子動力学 メソスケール ミセル 二分子膜',
  fem: '有限要素法 FEM COMSOL CFD マイクロ波 電磁波 熱応力 メッシュ ソルバー y+ S11',
  surrogate: 'サロゲートモデル PINNs FNO 逆設計 RBF 代理モデル',
  ml: '機械学習 ML SVM ランダムフォレスト GBDT LightGBM ニューラルネットワーク 正則化',
  mi: 'マテリアルズインフォマティクス MI ベイズ最適化 GPR SHAP CSV',
  toolkit: '実践ツール 逆引き ウィザード トラブル プロジェクト 演習 コード',
  units: '単位換算 eV kJ/mol kcal/mol Hartree 浸透深さ 波長',
  software: '代表ソフトウェア 無償 有償 OSS VASP GROMACS LAMMPS COMSOL ORCA',
  glossary: '用語集 辞典 検索 定義',
  references: '参考文献 論文 オープンアクセス arXiv PMC COMSOL ブログ',
};

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  pageTitles,
  onNavigate,
  onJumpGlossary,
  onOpenTroubleshoot,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResultItem[] = [];

    // 1. Pages (show top pages even when query is empty)
    (Object.keys(pageTitles) as PageId[]).forEach((pid) => {
      const title = pageTitles[pid];
      const kw = PAGE_KEYWORDS[pid] ?? '';
      if (!q || title.toLowerCase().includes(q) || kw.toLowerCase().includes(q) || pid.includes(q)) {
        out.push({
          key: `page-${pid}`,
          kind: 'page',
          badge: 'ページ',
          title,
          subtitle: kw || '学習モジュールへ移動',
          action: () => {
            onNavigate(pid);
            onClose();
          },
        });
      }
    });

    if (!q) {
      return out.slice(0, 10);
    }

    // 2. Troubleshooting symptoms (high priority when user types an error!)
    for (const ts of TROUBLESHOOTING_ITEMS) {
      if (
        ts.symptom.toLowerCase().includes(q) ||
        ts.cause.toLowerCase().includes(q) ||
        ts.solution.toLowerCase().includes(q) ||
        ts.domain.toLowerCase().includes(q)
      ) {
        out.push({
          key: `ts-${ts.id}`,
          kind: 'troubleshoot',
          badge: `トラブル診断 · ${ts.domain}`,
          title: ts.symptom,
          subtitle: ts.solution,
          action: () => {
            onOpenTroubleshoot();
            onClose();
          },
        });
      }
    }

    // 3. Glossary terms
    for (const g of GLOSSARY_TERMS) {
      if (
        g.term.toLowerCase().includes(q) ||
        g.en.toLowerCase().includes(q) ||
        g.shortDef.toLowerCase().includes(q)
      ) {
        out.push({
          key: `gl-${g.id}`,
          kind: 'glossary',
          badge: `用語集 · ${g.category}`,
          title: `${g.term} (${g.en})`,
          subtitle: g.shortDef,
          action: () => {
            onJumpGlossary(g.id);
            onClose();
          },
        });
      }
    }

    // 4. Software
    for (const sw of SOFTWARE_CATALOG) {
      if (
        sw.name.toLowerCase().includes(q) ||
        sw.domain.toLowerCase().includes(q) ||
        sw.strengths.toLowerCase().includes(q) ||
        sw.typicalUse.toLowerCase().includes(q)
      ) {
        out.push({
          key: `sw-${sw.id}`,
          kind: 'software',
          badge: `ソフト · ${sw.domain}`,
          title: sw.name,
          subtitle: `${sw.licenseNote} — ${sw.typicalUse}`,
          action: () => {
            onNavigate('software');
            onClose();
          },
        });
      }
    }

    // 5. References
    for (const ref of OA_REFERENCES) {
      if (
        ref.title.toLowerCase().includes(q) ||
        ref.authors.toLowerCase().includes(q) ||
        ref.note.toLowerCase().includes(q) ||
        ref.venue.toLowerCase().includes(q)
      ) {
        out.push({
          key: `ref-${ref.id}`,
          kind: 'reference',
          badge: `参考文献 (${ref.year})`,
          title: ref.title,
          subtitle: `${ref.authors} — ${ref.note}`,
          action: () => {
            onNavigate('references');
            onClose();
          },
        });
      }
    }

    // 6. History milestones
    for (const ev of HISTORY_EVENTS) {
      if (
        ev.title.toLowerCase().includes(q) ||
        ev.scientists.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.year.includes(q)
      ) {
        out.push({
          key: `hist-${ev.year}-${ev.title}`,
          kind: 'history',
          badge: `歴史 (${ev.year})`,
          title: ev.title,
          subtitle: `${ev.scientists} — ${ev.summary}`,
          action: () => {
            onNavigate('history');
            onClose();
          },
        });
      }
    }

    return out.slice(0, 24);
  }, [query, pageTitles, onNavigate, onJumpGlossary, onOpenTroubleshoot, onClose]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const iconFor = (kind: ResultKind) => {
    switch (kind) {
      case 'page':
        return <Compass size={15} className="text-accent" />;
      case 'glossary':
        return <BookMarked size={15} style={{ color: 'var(--emerald)' }} />;
      case 'troubleshoot':
        return <AlertTriangle size={15} style={{ color: 'var(--rose)' }} />;
      case 'software':
        return <Package size={15} style={{ color: 'var(--amber)' }} />;
      case 'reference':
        return <BookOpenCheck size={15} style={{ color: 'var(--violet)' }} />;
      case 'history':
        return <History size={15} className="text-muted" />;
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="全ページ横断クイック検索"
      onClick={onClose}
    >
      <div className="modal-dialog search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-head">
          <Search size={18} className="text-accent" />
          <input
            ref={inputRef}
            type="text"
            className="search-modal-input"
            placeholder="全 18 ページ・用語集・トラブル診断・ソフト・参考文献・歴史を横断検索..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[activeIdx]) {
                e.preventDefault();
                results[activeIdx].action();
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
          />
          <button type="button" className="btn-ghost btn-sm" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <div className="search-modal-body">
          {results.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center' }} className="text-muted">
              「{query}」に一致する項目が見つかりませんでした。別のキーワード（例：NEB, DPD, COMSOL, 虚振動, y+, SHAP）をお試しください。
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.key}
                type="button"
                className={`search-result-row ${idx === activeIdx ? 'active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={item.action}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
                  <span style={{ flexShrink: 0 }}>{iconFor(item.kind)}</span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{item.title}</strong>
                      <span className="badge badge-intermediate" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                        {item.badge}
                      </span>
                    </div>
                    <div
                      className="text-muted"
                      style={{
                        fontSize: '0.76rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <ArrowRight size={14} className="text-muted" style={{ flexShrink: 0 }} />
              </button>
            ))
          )}
        </div>

        <div className="search-modal-foot">
          <span>↑↓ 移動 · Enter でジャンプ · Esc で閉じる</span>
          <span>{results.length} 件表示</span>
        </div>
      </div>
    </div>
  );
};
