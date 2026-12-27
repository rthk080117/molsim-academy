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
import { useLanguage } from '../i18n/LanguageContext';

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

const PAGE_KEYWORDS_EN: Partial<Record<PageId, string>> = {
  overview: 'multiscale overview landscape comparison scale bridge',
  guide: 'user guide roadmap tutorial offline PWA quick start',
  history: 'history timeline milestones Nobel Prize evolution',
  math: 'math statistics gradient eigenvalue Boltzmann CLT Bayes autocorrelation FFT',
  dft: 'DFT density functional theory Kohn-Sham SCF functional quantum chemistry',
  neb: 'reaction pathway transition state TS NEB CI-NEB activation energy saddle imaginary frequency Eyring',
  md: 'MD molecular dynamics force field Lennard-Jones Verlet RDF MSD diffusion viscosity',
  mc: 'Monte Carlo MC GCMC Ising phase transition adsorption Metropolis Gillespie',
  cosmo: 'COSMO-RS COSMO-SAC activity coefficient solubility sigma-profile solvent',
  mlip: 'machine learning interatomic potential MLIP NequIP MACE E(3) equivariant active learning',
  cgmd: 'coarse-grained MD CG-MD Martini DPD dissipative particle dynamics mesoscale micelle bilayer',
  fem: 'finite element method FEM COMSOL CFD microwave electromagnetics thermal stress mesh solver y+ S11',
  surrogate: 'surrogate model PINNs FNO DeepONet inverse design RBF Kriging digital twin',
  piml: 'physics-informed ML PIML PINN HNN SINDy inductive bias conservation equation discovery',
  ml: 'machine learning ML SVM random forest GBDT LightGBM neural network regularization L1 L2 PCA',
  mi: 'materials informatics MI Bayesian optimization GPR SHAP CSV scaffold applicability domain',
  toolkit: 'practical toolkit method finder wizard troubleshooting error log LINCS ZBRENT worksheets exercises validation experiment code templates',
  'quiz-hub': 'quiz hub mastery test random questions practice',
  units: 'unit converter eV kJ/mol kcal/mol Hartree Rydberg Angstrom Bohr fs ps THz cm-1 force viscosity diffusivity Debye conductivity penetration depth wavelength compute cost RAM estimator',
  software: 'software directory OSS academic commercial VASP GROMACS LAMMPS COMSOL ORCA',
  glossary: 'glossary dictionary terms definitions equations',
  references: 'references papers open access arXiv PMC DOI literature',
};

const CATEGORY_EN_MAP: Record<string, string> = {
  'MD / 力場': 'MD / Force Fields',
  'DFT / 量子化学': 'DFT / Quantum Chem.',
  'COSMO-RS / SAC': 'COSMO-RS / SAC',
  '統計力学 / MC': 'Stat. Mech. / MC',
  'FEM / CFD / 電磁波': 'FEM / CFD / EM',
  'MLIP / サロゲート': 'MLIP / Surrogate',
  '基礎数理・最適化・発展': 'Math / Opt / Advanced',
  '機械学習 / MI / サロゲート': 'ML / MI / Surrogate',
};

function localizeDomainLabel(label: string, isEn: boolean): string {
  if (!isEn) return label;
  return CATEGORY_EN_MAP[label] ?? label;
}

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
  const { isEn, t } = useLanguage();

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
      const kwJa = PAGE_KEYWORDS[pid] ?? '';
      const kwEn = PAGE_KEYWORDS_EN[pid] ?? '';
      const kwDisplay = isEn ? kwEn || kwJa : kwJa;
      if (
        !q ||
        title.toLowerCase().includes(q) ||
        kwJa.toLowerCase().includes(q) ||
        kwEn.toLowerCase().includes(q) ||
        pid.includes(q)
      ) {
        out.push({
          key: `page-${pid}`,
          kind: 'page',
          badge: t('ページ', 'Page'),
          title,
          subtitle: kwDisplay || t('学習モジュールへ移動', 'Go to learning module'),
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
          badge: `${t('トラブル診断', 'Troubleshooting')} · ${localizeDomainLabel(ts.domain, isEn)}`,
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
          badge: `${t('用語集', 'Glossary')} · ${localizeDomainLabel(g.category, isEn)}`,
          title: isEn ? `${g.en} (${g.term})` : `${g.term} (${g.en})`,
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
          badge: `${t('ソフト', 'Software')} · ${localizeDomainLabel(sw.domain, isEn)}`,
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
          badge: `${t('参考文献', 'Reference')} (${ref.year})`,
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
          badge: `${t('歴史', 'History')} (${ev.year})`,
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
  }, [query, pageTitles, onNavigate, onJumpGlossary, onOpenTroubleshoot, onClose, isEn, t]);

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
      aria-label={t('全ページ横断クイック検索', 'Global Quick Search')}
      onClick={onClose}
    >
      <div className="modal-dialog search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-head">
          <Search size={18} className="text-accent" />
          <input
            ref={inputRef}
            type="text"
            className="search-modal-input"
            placeholder={t(
              '全 18 ページ・用語集・トラブル診断・ソフト・参考文献・歴史を横断検索...',
              'Search pages, glossary, troubleshooting, software, references & history...'
            )}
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
          <button type="button" className="btn-ghost btn-sm" onClick={onClose} aria-label={t('閉じる', 'Close')}>
            <X size={18} />
          </button>
        </div>

        <div className="search-modal-body">
          {results.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center' }} className="text-muted">
              {isEn
                ? `No matches found for "${query}". Try another keyword (e.g., NEB, DPD, COMSOL, SCF, y+, SHAP).`
                : `「${query}」に一致する項目が見つかりませんでした。別のキーワード（例：NEB, DPD, COMSOL, 虚振動, y+, SHAP）をお試しください。`}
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
          <span>{t('↑↓ 移動 · Enter でジャンプ · Esc で閉じる', '↑↓ Navigate · Enter to jump · Esc to close')}</span>
          <span>
            {isEn
              ? `${results.length} ${results.length === 1 ? 'result' : 'results'}`
              : `${results.length} 件表示`}
          </span>
        </div>
      </div>
    </div>
  );
};
