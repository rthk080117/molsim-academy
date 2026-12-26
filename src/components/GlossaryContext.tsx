import React, { createContext, useContext, useMemo } from 'react';
import { GLOSSARY_TERMS } from '../data/glossaryData';

interface GlossaryContextValue {
  jumpToTerm: (termId: string) => void;
}

const GlossaryContext = createContext<GlossaryContextValue>({
  jumpToTerm: () => {},
});

export const GlossaryProvider: React.FC<{
  onJumpToTerm: (termId: string) => void;
  children: React.ReactNode;
}> = ({ onJumpToTerm, children }) => {
  const value = useMemo(() => ({ jumpToTerm: onJumpToTerm }), [onJumpToTerm]);
  return <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>;
};

export function useGlossaryJump() {
  return useContext(GlossaryContext).jumpToTerm;
}

const TERM_MAP = new Map(GLOSSARY_TERMS.map((t) => [t.id, t]));

interface TermLinkProps {
  id: string;
  children: React.ReactNode;
}

/**
 * Clickable inline hyperlink to a specific Glossary term.
 * Shows a concise definition tooltip on hover and jumps directly to the Glossary card on click.
 */
export const TermLink: React.FC<TermLinkProps> = ({ id, children }) => {
  const jumpToTerm = useGlossaryJump();
  const entry = TERM_MAP.get(id);

  if (!entry) {
    return <>{children}</>;
  }

  return (
    <button
      type="button"
      className="glossary-link"
      title={`用語集で解説を見る: ${entry.term} — ${entry.shortDef}`}
      onClick={(e) => {
        e.stopPropagation();
        jumpToTerm(id);
      }}
    >
      {children}
    </button>
  );
};

// Ordered keyword-to-termId rules for automatic linking in plain-text strings
// (longest / most specific phrases first to prevent partial overlap).
const AUTO_LINK_RULES: { pattern: string; id: string }[] = [
  { pattern: 'グランドカノニカル・モンテカルロ法', id: 'gcmc' },
  { pattern: '散逸粒子動力学', id: 'dpd' },
  { pattern: 'Climbing-Image NEB', id: 'neb' },
  { pattern: 'von Mises 応力', id: 'thermal-stress' },
  { pattern: 'von Mises 相当応力', id: 'thermal-stress' },
  { pattern: '粗視化 MD', id: 'cgmd' },
  { pattern: 'Martini 3', id: 'cgmd' },
  { pattern: 'Martini 力場', id: 'cgmd' },
  { pattern: 'CI-NEB', id: 'neb' },
  { pattern: 'NEB 法', id: 'neb' },
  { pattern: '遷移状態', id: 'neb' },
  { pattern: '熱応力', id: 'thermal-stress' },
  { pattern: 'DPD', id: 'dpd' },
  { pattern: 'CG-MD', id: 'cgmd' },
  { pattern: 'NEB', id: 'neb' },
  { pattern: 'Fourier Neural Operator', id: 'fno' },
  { pattern: 'Lennard-Jones ポテンシャル', id: 'lj' },
  { pattern: 'Lennard-Jonesポテンシャル', id: 'lj' },
  { pattern: 'Lennard-Jones', id: 'lj' },
  { pattern: 'Velocity Verlet 法', id: 'verlet' },
  { pattern: 'Velocity Verlet法', id: 'verlet' },
  { pattern: 'Velocity Verlet', id: 'verlet' },
  { pattern: 'Query-by-Committee', id: 'active-learning' },
  { pattern: 'アクティブラーニング', id: 'active-learning' },
  { pattern: '勾配ブースティング決定木', id: 'gbdt' },
  { pattern: 'サポートベクターマシン', id: 'svm' },
  { pattern: 'ニューラルネットワーク', id: 'neural-network' },
  { pattern: 'ニューラルオペレータ', id: 'fno' },
  { pattern: 'グラフニューラルネット', id: 'molecular-descriptor' },
  { pattern: '機械学習ポテンシャル', id: 'mlip' },
  { pattern: '無限希釈活量係数', id: 'activity-coeff' },
  { pattern: '自己無撞着場（SCF）', id: 'scf' },
  { pattern: '自己無撞着（SCF）', id: 'scf' },
  { pattern: '交換相関汎関数', id: 'xc' },
  { pattern: 'ヤコブの梯子', id: 'xc' },
  { pattern: '密度汎関数理論', id: 'dft' },
  { pattern: '分子動力学法', id: 'md' },
  { pattern: '周期境界条件', id: 'pbc' },
  { pattern: '動径分布関数', id: 'rdf' },
  { pattern: '平均二乗変位', id: 'msd' },
  { pattern: '自己拡散係数', id: 'msd' },
  { pattern: 'イジングモデル', id: 'ising' },
  { pattern: 'モンテカルロ法', id: 'mc' },
  { pattern: 'Metropolis', id: 'mc' },
  { pattern: 'サロゲートモデル', id: 'surrogate' },
  { pattern: 'アンサンブル学習', id: 'ensemble-ml' },
  { pattern: 'ランダムフォレスト', id: 'ensemble-ml' },
  { pattern: 'ガウス過程回帰', id: 'gpr' },
  { pattern: 'ベイズ最適化', id: 'bayesian-opt' },
  { pattern: 'レイノルズ数', id: 'reynolds' },
  { pattern: '遮断周波数', id: 'waveguide' },
  { pattern: 'Sパラメータ', id: 'waveguide' },
  { pattern: '誘電損失', id: 'microwave-heating' },
  { pattern: '浸透深さ', id: 'microwave-heating' },
  { pattern: '有限要素メッシュ', id: 'fem-mesh' },
  { pattern: '境界層メッシュ', id: 'fem-mesh' },
  { pattern: 'メッシュ独立性', id: 'fem-mesh' },
  { pattern: 'Newton-Raphson', id: 'fem-solver' },
  { pattern: '予条件付け', id: 'fem-solver' },
  { pattern: '直接法', id: 'fem-solver' },
  { pattern: '反復法', id: 'fem-solver' },
  { pattern: 'MUMPS', id: 'fem-solver' },
  { pattern: 'PARDISO', id: 'fem-solver' },
  { pattern: 'GMRES', id: 'fem-solver' },
  { pattern: '有限要素法', id: 'fem' },
  { pattern: '数値流体力学', id: 'cfd' },
  { pattern: '電荷平衡法', id: 'qeq' },
  { pattern: '4G-HDNNP', id: 'qeq' },
  { pattern: 'E(3) 等変', id: 'equivariance' },
  { pattern: 'E(3)等変', id: 'equivariance' },
  { pattern: '等変メッセージパッシング', id: 'equivariance' },
  { pattern: '等変 GNN', id: 'equivariance' },
  { pattern: '等変GNN', id: 'equivariance' },
  { pattern: 'NequIP', id: 'equivariance' },
  { pattern: 'エバネッセント波', id: 'waveguide' },
  { pattern: 'Navier-Stokes', id: 'cfd' },
  { pattern: 'Kohn-Sham', id: 'dft' },
  { pattern: 'Hohenberg-Kohn', id: 'dft' },
  { pattern: 'Maxwell', id: 'microwave-heating' },
  { pattern: 'COSMO-SAC', id: 'cosmo' },
  { pattern: 'COSMO-RS', id: 'cosmo' },
  { pattern: '導波管', id: 'waveguide' },
  { pattern: 'σ-potential', id: 'sigma-potential' },
  { pattern: 'σ-profile', id: 'sigma-profile' },
  { pattern: '活量係数', id: 'activity-coeff' },
  { pattern: '分子記述子', id: 'molecular-descriptor' },
  { pattern: '誤差逆伝播法', id: 'neural-network' },
  { pattern: 'L2 正則化', id: 'overfitting' },
  { pattern: 'L2正則化', id: 'overfitting' },
  { pattern: '過学習', id: 'overfitting' },
  { pattern: '古典力場', id: 'forcefield' },
  { pattern: 'アンサンブル', id: 'ensemble' },
  { pattern: 'GCMC', id: 'gcmc' },
  { pattern: 'MLIP', id: 'mlip' },
  { pattern: 'PINNs', id: 'pinns' },
  { pattern: 'SHAP', id: 'shap' },
  { pattern: 'GBDT', id: 'gbdt' },
  { pattern: 'LightGBM', id: 'gbdt' },
  { pattern: 'XGBoost', id: 'gbdt' },
  { pattern: 'RANS', id: 'reynolds' },
  { pattern: 'FNO', id: 'fno' },
  { pattern: 'QEq', id: 'qeq' },
  { pattern: 'SCF', id: 'scf' },
  { pattern: 'PBC', id: 'pbc' },
  { pattern: 'MSD', id: 'msd' },
  { pattern: 'COSMO', id: 'cosmo' },
  { pattern: 'DFT', id: 'dft' },
  { pattern: 'CFD', id: 'cfd' },
  { pattern: 'FEM', id: 'fem' },
  { pattern: 'SVM', id: 'svm' },
  { pattern: 'GPR', id: 'gpr' },
  { pattern: 'GNN', id: 'molecular-descriptor' },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ASCII_WORD_RE = /^[A-Za-z0-9_]+$/;
const ASCII_CHAR_RE = /[A-Za-z0-9_]/;

// Universal regex without ES2018 lookbehind so all iOS Safari versions (including <16.4) parse safely.
// ASCII token boundaries are checked explicitly in JS via isTokenBoundaryValid().
const COMBINED_AUTO_REGEX = new RegExp(
  AUTO_LINK_RULES.map((r) => escapeRegExp(r.pattern)).join('|'),
  'g'
);

function isTokenBoundaryValid(text: string, start: number, end: number, matchedText: string): boolean {
  if (!ASCII_WORD_RE.test(matchedText)) return true;
  if (start > 0 && ASCII_CHAR_RE.test(text[start - 1])) return false;
  if (end < text.length && ASCII_CHAR_RE.test(text[end])) return false;
  return true;
}

const PATTERN_TO_ID = new Map(AUTO_LINK_RULES.map((r) => [r.pattern, r.id]));

interface AutoGlossaryTextProps {
  text: string;
  excludeId?: string;
  maxLinksPerTerm?: number;
}

/**
 * Automatically turns known glossary keywords in a plain string into React <TermLink> elements.
 * Links at most `maxLinksPerTerm` (default 1) occurrence of each term per paragraph to keep prose clean and readable.
 */
export const AutoGlossaryText: React.FC<AutoGlossaryTextProps> = ({
  text,
  excludeId,
  maxLinksPerTerm = 1,
}) => {
  if (!text) return null;

  const nodes: React.ReactNode[] = [];
  const counts = new Map<string, number>();
  let lastIndex = 0;

  COMBINED_AUTO_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = COMBINED_AUTO_REGEX.exec(text)) !== null) {
    const matchedText = match[0];
    const termId = PATTERN_TO_ID.get(matchedText);
    const start = match.index;
    const end = start + matchedText.length;

    if (!termId || termId === excludeId || !isTokenBoundaryValid(text, start, end, matchedText)) {
      continue;
    }

    const used = counts.get(termId) ?? 0;
    if (used >= maxLinksPerTerm) {
      continue;
    }

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }
    counts.set(termId, used + 1);
    nodes.push(
      <TermLink key={`${termId}-${start}`} id={termId}>
        {matchedText}
      </TermLink>
    );
    lastIndex = end;
  }

  if (lastIndex === 0) {
    return <>{text}</>;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return <>{nodes}</>;
};

const SKIP_TAGS = new Set([
  'a',
  'button',
  'code',
  'pre',
  'svg',
  'canvas',
  'input',
  'select',
  'textarea',
  'label',
  'option',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'th',
]);

const BLOCK_RESET_TAGS = new Set(['p', 'li', 'tr', 'section', 'article', 'blockquote']);

function transformTextWithSet(
  text: string,
  seen: Set<string>,
  excludeId?: string
): React.ReactNode {
  if (!text) return text;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  COMBINED_AUTO_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = COMBINED_AUTO_REGEX.exec(text)) !== null) {
    const matchedText = match[0];
    const termId = PATTERN_TO_ID.get(matchedText);
    const start = match.index;
    const end = start + matchedText.length;

    if (
      !termId ||
      termId === excludeId ||
      seen.has(termId) ||
      !isTokenBoundaryValid(text, start, end, matchedText)
    ) {
      continue;
    }

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }
    seen.add(termId);
    nodes.push(
      <TermLink key={`${termId}-${start}`} id={termId}>
        {matchedText}
      </TermLink>
    );
    lastIndex = end;
  }

  if (lastIndex === 0) return text;
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function walkAndLink(
  node: React.ReactNode,
  seen: Set<string>,
  excludeId?: string
): React.ReactNode {
  if (typeof node === 'string') {
    return transformTextWithSet(node, seen, excludeId);
  }
  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <React.Fragment key={idx}>{walkAndLink(child, seen, excludeId)}</React.Fragment>
    ));
  }
  if (!React.isValidElement(node)) {
    return node;
  }

  // Only recurse into React.Fragment or safe intrinsic HTML elements; skip custom components (MathBlock, MathInline, Simulators, TermLink, etc.)
  if (node.type === React.Fragment) {
    const props = node.props as { children?: React.ReactNode };
    return React.cloneElement(
      node,
      undefined,
      React.Children.map(props.children, (child) => walkAndLink(child, seen, excludeId))
    );
  }

  if (typeof node.type !== 'string') {
    return node;
  }

  if (SKIP_TAGS.has(node.type)) {
    return node;
  }

  const props = node.props as {
    children?: React.ReactNode;
    className?: string;
    onClick?: unknown;
  };
  if (!props.children || props.onClick) {
    return node;
  }

  // Skip badges and hero-eyebrow flex labels so layout stays clean
  if (
    props.className &&
    (props.className.includes('badge') || props.className.includes('hero-eyebrow'))
  ) {
    return node;
  }

  const childSeen = BLOCK_RESET_TAGS.has(node.type) ? new Set<string>() : seen;
  const nextChildren = React.Children.map(props.children, (child) =>
    walkAndLink(child, childSeen, excludeId)
  );
  return React.cloneElement(node, undefined, nextChildren);
}

/**
 * Pure-React wrapper that recursively converts recognized glossary terms inside static JSX prose
 * into clickable <TermLink> elements (once per term per paragraph/list item/row), without touching
 * DOM text nodes, headings, buttons, math blocks, or interactive simulators.
 */
export const GlossaryScope: React.FC<{
  children: React.ReactNode;
  excludeId?: string;
}> = ({ children, excludeId }) => {
  return <>{walkAndLink(children, new Set<string>(), excludeId)}</>;
};

