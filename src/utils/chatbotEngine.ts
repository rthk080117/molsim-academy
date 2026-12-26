import { PageId } from '../types';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { HISTORY_EVENTS } from '../data/historyData';
import { OA_REFERENCES } from '../data/referencesData';
import { SOFTWARE_CATALOG } from '../data/softwareData';
import { TROUBLESHOOTING_ITEMS } from '../data/toolkitData';
import { LevelDeepTheory } from '../components/DeepTheorySection';
import { DFT_DEEP_THEORY } from '../data/deepTheory/dftTheory';
import { MD_DEEP_THEORY } from '../data/deepTheory/mdTheory';
import { MC_DEEP_THEORY } from '../data/deepTheory/mcTheory';
import { COSMO_DEEP_THEORY } from '../data/deepTheory/cosmoTheory';
import { MLIP_DEEP_THEORY } from '../data/deepTheory/mlipTheory';
import {
  CFD_DEEP_THEORY,
  FEM_CORE_DEEP_THEORY,
  MICROWAVE_DEEP_THEORY,
} from '../data/deepTheory/femTheory';
import { FEM_MESH_SOLVER_DEEP_THEORY } from '../data/deepTheory/femMeshSolverTheory';
import { ML_DEEP_THEORY } from '../data/deepTheory/mlTheory';
import { MI_DEEP_THEORY } from '../data/deepTheory/miTheory';
import { SURROGATE_DEEP_THEORY } from '../data/deepTheory/surrogateTheory';
import { NEB_DEEP_THEORY } from '../data/deepTheory/nebTheory';
import { CGMD_DEEP_THEORY } from '../data/deepTheory/cgmdTheory';
import { PIML_DEEP_THEORY } from '../data/deepTheory/pimlTheory';
import { MATH_STATS_DEEP_THEORY } from '../data/deepTheory/mathStatsTheory';

export interface BotAction {
  label: string;
  page?: PageId;
  glossaryTermId?: string;
}

export interface BotReply {
  headline: string;
  sourceLabel: string;
  paragraphs: string[];
  bullets?: string[];
  actions: BotAction[];
  followUps: string[];
}

interface KnowledgeDoc {
  id: string;
  kind: 'glossary' | 'theory' | 'troubleshoot' | 'software' | 'reference' | 'history';
  title: string;
  text: string;
  snippet: string;
  bullets?: string[];
  page: PageId;
  pageLabel: string;
  glossaryTermId?: string;
  badge?: string;
  searchNorm: string;
  bigrams: Set<string>;
}

const SYNONYM_MAP: Record<string, string[]> = {
  dft: ['密度汎関数', 'kohn', 'sham', 'コーンシャム', '第一原理', '汎関数', 'pbe', 'b3lyp', 'scf'],
  md: ['分子動力学', 'verlet', 'ベルレ', '力場', 'lennard', 'lj', '熱浴', 'nose', 'lammps', 'gromacs'],
  mc: ['モンテカルロ', 'metropolis', 'メトロポリス', 'gcmc', 'kmc', 'イジング', 'ising', '吸着', 'wang'],
  cosmo: ['cosmo-rs', 'cosmo-sac', '活量係数', '溶解度', 'σ-profile', 'シグマプロファイル', '気液平衡', 'vle', 'lle', 'klamt'],
  mlip: ['機械学習ポテンシャル', 'mlff', 'hdnnp', 'behler', 'soap', 'gap', 'nequip', 'mace', 'umlip', '等変'],
  fem: ['有限要素', 'comsol', 'cfd', '流体', 'マイクロ波', '電磁波', 'メッシュ', 'ソルバー', 'navier', 'maxwell', 'p1', 'p2'],
  ml: ['機械学習', '交差検証', 'cv', '過学習', 'ridge', 'lasso', 'svm', 'ランダムフォレスト', 'gbdt', 'xgboost', 'lightgbm', 'ニューラルネット', 'nn', 'mlp', 'transformer', 'adam', 'adamw', 'resnet', 'batchnorm', 'layernorm', '回帰', '分類'],
  mi: ['マテリアルズインフォマティクス', 'ベイズ最適化', '能動学習', 'materials project', 'mpnn', 'cgcnn', 'sisso', '凸包', 'ehull', 'shap', 'lookman', 'schmidt', 'jain', 'xie'],
  surrogate: ['サロゲート', '代理モデル', 'ego', 'kriging', 'co-kriging', 'mfmc', 'マルチフィデリティ', 'pmor', 'pod', 'rom', 'deim', 'fno', 'deeponet', 'meshgraphnets', 'pfaff', 'benner', 'peherstorfer', 'kennedy', 'jones'],
  piml: ['physics-informed', 'pinn', 'pinns', 'sindy', 'hnn', 'ハミルトニアン', 'lagaris', 'raissi', 'karniadakis', 'wang', 'cuomo', 'brunton', '勾配病理', 'ハード境界'],
  neb: ['反応経路', '遷移状態', 'ts', 'ci-neb', '鞍点', 'eyring', 'tst', 'アンブレラ', 'メタダイナミクス', 'metad', 'henkelman', 'laio', 'bussi'],
  cgmd: ['粗視化', 'martini', 'dpd', 'ms-cg', 'フォースマッチング', '脂質膜', 'ビーズ', 'marrink', 'groot', 'noid'],
  math: ['数学', '統計', '最適化', '勾配', 'bfgs', 'l-bfgs', 'fire', '焼きなまし', 'sa', 'kkt', 'パレート', '固有値', '条件数', 'fft', 'フーリエ', 'ベイズ', '自己相関', 'ブロック平均', '自動微分'],
};

const PAGE_LABELS: Record<PageId, string> = {
  overview: 'マルチスケール全体図',
  guide: 'アプリの使い方',
  history: '歴史タイムライン',
  math: '基礎数学・最適化 ＆ 統計学',
  dft: 'DFT（密度汎関数理論）',
  md: 'MDシミュレーション ＆ 力場',
  mc: 'モンテカルロ法（MC）',
  cosmo: 'COSMO-RS / COSMO-SAC',
  mlip: '機械学習ポテンシャル (MLIP)',
  fem: '有限要素法（FEM：CFD・MW）',
  ml: '機械学習（ML）',
  neb: '反応経路探索（TS / NEB）',
  cgmd: '粗視化 MD（CG-MD / DPD）',
  surrogate: 'サロゲートモデル',
  piml: 'Physics-Informed ML (PIML)',
  mi: 'マテリアルズインフォマティクス（MI）',
  toolkit: '実践ツール ＆ 逆引きナビ',
  'quiz-hub': '総合理解度クイズ',
  units: '単位換算・物性計算',
  software: '代表ソフト図鑑',
  glossary: '用語集 ＆ 検索',
  references: '参考文献リスト',
};

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[‐‑–—―−]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeBigrams(s: string): Set<string> {
  const clean = normalizeText(s).replace(/[^\p{L}\p{N}]/gu, '');
  const set = new Set<string>();
  for (let i = 0; i < clean.length - 1; i++) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

function extractTokens(q: string): string[] {
  const norm = normalizeText(q);
  const raw = norm
    .replace(/[？?！!。、.,()（）「」『』・/:：]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 1);

  const expanded = new Set<string>(raw);
  // Also match known domain keywords as substrings inside continuous Japanese queries
  for (const [key, syns] of Object.entries(SYNONYM_MAP)) {
    const allTerms = [key, ...syns];
    const hit = allTerms.some((term) => term.length >= 2 && norm.includes(term));
    if (hit) {
      expanded.add(key);
      for (const s of syns.slice(0, 4)) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

let CACHED_DOCS: KnowledgeDoc[] | null = null;

function buildKnowledgeDocs(): KnowledgeDoc[] {
  if (CACHED_DOCS) return CACHED_DOCS;
  const docs: KnowledgeDoc[] = [];

  // 1. Glossary terms
  for (const g of GLOSSARY_TERMS) {
    const text = `${g.term} ${g.en} ${g.category} ${g.shortDef} ${g.detailDef} ${g.mechanism ?? ''} ${g.practicalTips ?? ''}`;
    const bullets: string[] = [];
    if (g.mechanism) bullets.push(`仕組み：${g.mechanism}`);
    if (g.practicalTips) bullets.push(`実務ポイント：${g.practicalTips}`);
    if (g.examples) bullets.push(`具体例：${g.examples}`);
    docs.push({
      id: `gloss-${g.id}`,
      kind: 'glossary',
      title: `${g.term}（${g.en}）`,
      text,
      snippet: g.detailDef || g.shortDef,
      bullets: bullets.slice(0, 3),
      page: 'glossary',
      pageLabel: '用語集で詳しく見る',
      glossaryTermId: g.id,
      badge: g.category,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(`${g.term} ${g.en} ${g.shortDef}`),
    });
  }

  // 2. All Deep Theory Chapters
  const theorySources: { page: PageId; theory: LevelDeepTheory }[] = [
    { page: 'math', theory: MATH_STATS_DEEP_THEORY },
    { page: 'dft', theory: DFT_DEEP_THEORY },
    { page: 'md', theory: MD_DEEP_THEORY },
    { page: 'mc', theory: MC_DEEP_THEORY },
    { page: 'cosmo', theory: COSMO_DEEP_THEORY },
    { page: 'mlip', theory: MLIP_DEEP_THEORY },
    { page: 'fem', theory: FEM_CORE_DEEP_THEORY },
    { page: 'fem', theory: CFD_DEEP_THEORY },
    { page: 'fem', theory: MICROWAVE_DEEP_THEORY },
    { page: 'fem', theory: FEM_MESH_SOLVER_DEEP_THEORY },
    { page: 'ml', theory: ML_DEEP_THEORY },
    { page: 'mi', theory: MI_DEEP_THEORY },
    { page: 'surrogate', theory: SURROGATE_DEEP_THEORY },
    { page: 'neb', theory: NEB_DEEP_THEORY },
    { page: 'cgmd', theory: CGMD_DEEP_THEORY },
    { page: 'piml', theory: PIML_DEEP_THEORY },
  ];

  for (const src of theorySources) {
    for (const lvl of ['beginner', 'intermediate', 'advanced'] as const) {
      const lvlName = lvl === 'beginner' ? '入門' : lvl === 'intermediate' ? '基礎' : '発展';
      for (const ch of src.theory[lvl]) {
        const paraStr = (ch.paragraphs ?? []).join(' ');
        const bulletStr = (ch.bullets ?? []).map((b) => `${b.lead} ${b.text}`).join(' ');
        const tableStr = ch.table
          ? `${ch.table.headers.join(' ')} ${ch.table.rows.map((r) => r.join(' ')).join(' ')}`
          : '';
        const calloutStr = ch.callout ? `${ch.callout.title} ${ch.callout.text}` : '';
        const full = `${ch.title} ${paraStr} ${bulletStr} ${tableStr} ${calloutStr}`;
        const snippet =
          (ch.paragraphs && ch.paragraphs[0]) ||
          (ch.callout && ch.callout.text) ||
          (ch.bullets && ch.bullets[0] ? `${ch.bullets[0].lead}：${ch.bullets[0].text}` : ch.title);
        const bullets: string[] = [];
        if (ch.bullets) {
          for (const b of ch.bullets.slice(0, 3)) bullets.push(`${b.lead}：${b.text}`);
        } else if (ch.callout) {
          bullets.push(`${ch.callout.title}：${ch.callout.text}`);
        } else if (ch.paragraphs && ch.paragraphs[1]) {
          bullets.push(ch.paragraphs[1]);
        }
        docs.push({
          id: `th-${src.page}-${ch.id}`,
          kind: 'theory',
          title: ch.title,
          text: full,
          snippet: snippet.length > 260 ? snippet.slice(0, 260) + '…' : snippet,
          bullets: bullets.map((b) => (b.length > 180 ? b.slice(0, 180) + '…' : b)),
          page: src.page,
          pageLabel: `${PAGE_LABELS[src.page]}（${lvlName}）`,
          badge: `${PAGE_LABELS[src.page]}・${lvlName}`,
          searchNorm: normalizeText(full),
          bigrams: makeBigrams(`${ch.title} ${snippet}`),
        });
      }
    }
  }

  // 3. Troubleshooting Items
  for (const ts of TROUBLESHOOTING_ITEMS) {
    const text = `${ts.domain} ${ts.symptom} ${ts.cause} ${ts.solution}`;
    docs.push({
      id: `ts-${ts.id}`,
      kind: 'troubleshoot',
      title: `トラブル診断（${ts.domain}）：${ts.symptom}`,
      text,
      snippet: `原因：${ts.cause}`,
      bullets: [`対策：${ts.solution}`],
      page: ts.targetPage,
      pageLabel: `${PAGE_LABELS[ts.targetPage]}へ移動`,
      badge: `トラブル診断・${ts.domain}`,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(text),
    });
  }

  // 4. Software Catalog
  for (const sw of SOFTWARE_CATALOG) {
    const tierLbl =
      sw.tier === 'free-oss' ? '無償 OSS' : sw.tier === 'academic-free' ? '学術無償' : '有償商用';
    const text = `${sw.name} ${sw.domain} ${tierLbl} ${sw.licenseNote} ${sw.strengths} ${sw.typicalUse}`;
    docs.push({
      id: `sw-${sw.id}`,
      kind: 'software',
      title: `${sw.name}（${sw.domain} / ${tierLbl}）`,
      text,
      snippet: sw.strengths,
      bullets: [`ライセンス：${sw.licenseNote}`, `主な用途：${sw.typicalUse}`],
      page: 'software',
      pageLabel: '代表ソフト図鑑を見る',
      badge: tierLbl,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(text),
    });
  }

  // 5. References (114 papers)
  for (const ref of OA_REFERENCES) {
    const text = `${ref.authors} ${ref.year} ${ref.title} ${ref.venue} ${ref.note} ${ref.accessLabel}`;
    docs.push({
      id: `ref-${ref.id}`,
      kind: 'reference',
      title: `${ref.authors} (${ref.year}) — ${ref.title}`,
      text,
      snippet: ref.note,
      bullets: [`掲載誌：${ref.venue}`, `種別・アクセス：${ref.kind} / ${ref.accessLabel}`],
      page: 'references',
      pageLabel: '参考文献リストを開く',
      badge: ref.accessLabel,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(`${ref.authors} ${ref.title} ${ref.note}`),
    });
  }

  // 6. History Events
  for (const ev of HISTORY_EVENTS) {
    const text = `${ev.year} ${ev.title} ${ev.scientists} ${ev.summary} ${ev.impact}`;
    docs.push({
      id: `hist-${ev.numericYear}-${ev.title.slice(0, 8)}`,
      kind: 'history',
      title: `${ev.year}：${ev.title}（${ev.scientists}）`,
      text,
      snippet: ev.summary,
      bullets: [`歴史的インパクト：${ev.impact}`],
      page: 'history',
      pageLabel: '歴史タイムラインを見る',
      badge: `歴史・${ev.year}`,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(`${ev.title} ${ev.scientists} ${ev.summary}`),
    });
  }

  CACHED_DOCS = docs;
  return docs;
}

// =========================================================================
// Layer 1 & 2: Curated High-Precision Answers (App Guide / Comparisons / Recommendations)
// =========================================================================

interface CuratedComparison {
  keysA: string[];
  keysB: string[];
  reply: BotReply;
}

const CURATED_COMPARISONS: CuratedComparison[] = [
  {
    keysA: ['md', '分子動力学'],
    keysB: ['mc', 'モンテカルロ', 'gcmc'],
    reply: {
      headline: 'MD（分子動力学）と MC（モンテカルロ法）の違いと使い分け',
      sourceLabel: '比較ガイド（MD / MC 原理解説より）',
      paragraphs: [
        'MD はニュートンの運動方程式を時間積分して原子の「実際の動き（動的軌跡）」を追う手法であるのに対し、MC は乱数で候補状態を生成してボルツマン因子で採択する「確率的サンプリング」手法です。',
      ],
      bullets: [
        'MD が得意：拡散係数・粘度などの輸送特性、タンパク質揺らぎ、時間発展する動力学現象（ただし Δt ≈ 1–2 fs の壁あり）。',
        'MC / GCMC が得意：MOF へのガス吸着等温線（分子の直接挿入・削除）、相転移・スピン系、大きな自由エネルギー障壁をまたぐ平衡サンプリング。',
        '希少反応の時間発展には、素過程速度カタログから棄却なしで時間 Δt を進める速度論的 MC（kMC：BKL / Gillespie 法）が活躍します。',
      ],
      actions: [
        { label: 'MD 体験ラボへ', page: 'md' },
        { label: 'MC / GCMC ラボへ', page: 'mc' },
      ],
      followUps: ['GCMCはどんな時に使う？', 'MDの時間刻みが2fsの理由は？', '無料のMDソフトは？'],
    },
  },
  {
    keysA: ['cosmo-rs', 'cosmors'],
    keysB: ['cosmo-sac', 'cosmosac'],
    reply: {
      headline: 'COSMO-RS と COSMO-SAC の共通点と違い',
      sourceLabel: '比較ガイド（Klamt 1995/2011・Lin & Sandler 2002 より）',
      paragraphs: [
        'どちらも単分子の量子化学 COSMO 計算から得られる表面遮蔽電荷ヒストグラム（σ-profile）を統計熱力学で処理し、混合液体の活量係数 γ・溶解度・気液平衡（VLE）・液液平衡（LLE）を高速推算する手法です。',
      ],
      bullets: [
        'COSMO-RS（Klamt 1995/1998）：原典理論。主に商用 COSMOtherm として高精度パラメータ化・産業標準化されています。',
        'COSMO-SAC（Lin & Sandler 2002）：セグメント活量係数モデルとして明確な定式化を与え、学術界・オープンソース実装や無料 σ-profile DB で広く普及しています。',
        '共通の強み：1 分子ごとに DFT 計算は 1 回だけで済み、任意の多成分混合比・温度を数ミリ秒でスクリーニング可能。',
      ],
      actions: [{ label: 'COSMO-RS / SAC ラボへ', page: 'cosmo' }],
      followUps: ['σ-profileの読み方は？', 'COSMO-RSの限界は？'],
    },
  },
  {
    keysA: ['l1', 'lasso', 'ラッソ'],
    keysB: ['l2', 'ridge', 'リッジ'],
    reply: {
      headline: 'L1 正則化（Lasso）と L2 正則化（Ridge）の違い',
      sourceLabel: '比較ガイド（ML / 基礎数学より）',
      paragraphs: [
        'どちらも回帰の重み w が大きくなりすぎる過学習を防ぐペナルティ項ですが、重みの削り方と統計的意味（MAP 推定の事前分布）が大きく異なります。',
      ],
      bullets: [
        'L2 正則化（Ridge：λ‖w‖₂²）：全重みを滑らかにゼロ方向へ縮小。共線性の強い特徴量を安定化し、ガウス事前分布の MAP 推定に対応します。',
        'L1 正則化（Lasso：λ‖w‖₁）：ひし形制約の角に解が当たりやすく不要な特徴量の重みを厳密に 0 にするため、自動変数選択（スパース化）に強力。ラプラス事前分布に対応します。',
        '両方混ぜた ElasticNet は、相関の強い特徴量群をまとめて選びつつスパース化したいときに有効です。',
      ],
      actions: [
        { label: 'L1 vs L2 体験ラボへ', page: 'ml' },
        { label: 'MAP 推定の数理（基礎数学）', page: 'math' },
      ],
      followUps: ['過学習を防ぐ交差検証法は？', '回帰で外挿できるモデルは？'],
    },
  },
  {
    keysA: ['pinn', 'pinns', 'piml'],
    keysB: ['fem', '有限要素', 'comsol'],
    reply: {
      headline: 'PINNs（物理情報ニューラルネット）と FEM（有限要素法）の使い分け',
      sourceLabel: '比較ガイド（Raissi 2019・Cuomo 2022・Karniadakis 2021 より）',
      paragraphs: [
        'Raissi et al. (2019) や Cuomo et al. (2022) が明言している通り、PINNs は古典的 FEM を全面置換する万能ソルバーではありません。問題のタイプ（順問題 vs 逆問題）で明確に使い分けます。',
      ],
      bullets: [
        'FEM を選ぶべき場面：支配方程式・境界条件・物性値が完全に既知な「順問題」を 1 回高精度に解きたい場合（精度保証・計算コストともに FEM が優位）。',
        'PINNs が無敵な場面：少数のノイズ混じり実験センサーデータから未知の物性分布・PDE 係数を推定する「逆問題」や、境界条件が一部欠けた「データ同化」（圧力データゼロからの圧力場復元など）。',
        '多数条件の高速応答が必要な場合は、FEM 教師データから学習する FNO / DeepONet / MeshGraphNets や POD-ROM を選びます。',
      ],
      actions: [
        { label: 'PIML ラボへ', page: 'piml' },
        { label: 'FEM ラボへ', page: 'fem' },
        { label: 'サロゲート比較へ', page: 'surrogate' },
      ],
      followUps: ['PINNの勾配フロー病理とは？', 'FNOとMeshGraphNetsの違いは？'],
    },
  },
  {
    keysA: ['ランダムフォレスト', 'rf', 'バギング'],
    keysB: ['gbdt', 'xgboost', 'lightgbm', 'ブースティング'],
    reply: {
      headline: 'ランダムフォレスト（バギング）と GBDT（ブースティング）の違い',
      sourceLabel: '比較ガイド（Breiman 2001・Chen & Guestrin 2016 より）',
      paragraphs: [
        'どちらも複数の決定木を束ねるアンサンブル学習ですが、木の作り方（並列平均 vs 直列残差修正）によりノイズ耐性と精度特性が変わります。',
      ],
      bullets: [
        'ランダムフォレスト（RF）：独立に並列作成した多数の深い木を平均。木を増やしても過学習せず（Breiman Theorem 1.2）、5% ラベルノイズにも極めて頑健で OOB 誤差を内部評価できます。',
        'GBDT（LightGBM / XGBoost）：前の木の予測誤差（負の勾配・残差）を次の木が直列に修正。表形式データでトップクラスの精度と TreeSHAP 解釈性を誇りますが、学習率 η や葉数の調整と Early Stopping が重要です。',
        '共通の弱点：どちらも決定木系のため、訓練範囲外への単調「外挿」はできません（ML 回帰ラボで可視化可能）。',
      ],
      actions: [{ label: 'ML 分類・回帰ラボで比較する', page: 'ml' }],
      followUps: ['回帰で外挿できるモデルは？', '交差検証とデータリーク防止は？'],
    },
  },
  {
    keysA: ['batchnorm', 'バッチ正規化'],
    keysB: ['layernorm', '層正規化'],
    reply: {
      headline: 'BatchNorm（バッチ正規化）と LayerNorm（層正規化）の違い',
      sourceLabel: 'ML ニューラルネットワーク深掘り解説より',
      paragraphs: [
        'どちらも深層ニューラルネットワークの中間層分布を安定化させ学習を高速化しますが、「平均・分散を計算する方向」が異なります。',
      ],
      bullets: [
        'BatchNorm：ミニバッチ内の複数サンプルを横断してチャンネルごとに正規化。CNN（画像・規則格子場）で強力ですが、ミニバッチサイズが小さいと統計が不安定になります。',
        'LayerNorm：1 サンプル内の特徴次元方向だけで正規化。バッチサイズや系列長に依存しないため、Transformer・GNN（MeshGraphNets / MACE 等）・可変長分子データの標準となっています。',
      ],
      actions: [{ label: 'ML 基礎理論（NN 深掘り）へ', page: 'ml' }],
      followUps: ['AdamWとAdamの違いは？', 'ResNetの残差接続とは？'],
    },
  },
  {
    keysA: ['adam', 'adamw'],
    keysB: ['bfgs', 'l-bfgs', '準ニュートン', 'sd', '最急降下'],
    reply: {
      headline: 'Adam / AdamW と BFGS / L-BFGS（準ニュートン法）の使い分け',
      sourceLabel: '基礎数学・最適化手法 ＆ ML 理論より',
      paragraphs: [
        'どちらも勾配を使う最適化法ですが、ミニバッチの確率的ノイズの有無と求める収束精度によって使い分けます。',
      ],
      bullets: [
        'Adam / AdamW：1 次・2 次モーメントから要素ごとの学習率を適応制御。ミニバッチノイズがある大規模深層学習・MLIP・Transformer 訓練の主力（Weight Decay を分離した AdamW が標準）。',
        'BFGS / L-BFGS：過去ステップの勾配差から逆ヘッセ行列（曲率）を近似し超一次収束を実現。全データ/決定論的評価ができる DFT 構造最適化・NEB・PINNs の後半仕上げで圧倒的高精度を発揮します。',
        'PINNs（Raissi 2019）では「まず Adam で大域領域へ落とし、後半を L-BFGS で仕上げる」ハイブリッド訓練が定番です。',
      ],
      actions: [
        { label: '基礎数学 5 手法最適化ラボへ', page: 'math' },
        { label: 'ML 理論（NN 最適化）へ', page: 'ml' },
      ],
      followUps: ['FIRE法とは何ですか？', '多峰性地形に強い最適化法は？'],
    },
  },
  {
    keysA: ['dft', '第一原理'],
    keysB: ['mlip', '機械学習ポテンシャル', '古典md'],
    reply: {
      headline: 'DFT と MLIP（機械学習ポテンシャル）の違いと関係',
      sourceLabel: '比較ガイド（DFT / MLIP 原理解説より）',
      paragraphs: [
        'DFT は電子密度から量子力学的に直接エネルギーと力を計算するため高精度（ただし O(N³) で数百原子・数十 ps が限界）である一方、MLIP は DFT が計算したエネルギー・力を教師データとして学習し、量子力学並みの精度を線形 O(N) の古典 MD 並みの速度（10³〜10⁶ 倍高速）へ解放する橋渡し技術です。',
      ],
      bullets: [
        'DFT：電子状態・バンド構造・未知反応の厳密な一次計算、および MLIP 教師データ生成の基盤。',
        'MLIP（HDNNP / SOAP-GAP / NequIP / MACE / 汎用 uMLIP）：数万〜数億原子・ナノ秒規模の反応 MD や熱伝導・相転移計算に威力。自動微分 F_i = −∇_i E で保存力を保証。',
        '注意点：MLIP は訓練分布外の異常配置で破綻し得るため、アンサンブル不確実性監視とオンザフライ DFT 追加学習（能動学習）が不可欠です。',
      ],
      actions: [
        { label: 'DFT ラボへ', page: 'dft' },
        { label: 'MLIP ラボへ', page: 'mlip' },
      ],
      followUps: ['汎用基盤モデルuMLIPとは？', 'PBEとB3LYPの違いは？'],
    },
  },
  {
    keysA: ['neb', 'ci-neb'],
    keysB: ['メタダイナミクス', 'metad', 'アンブレラ'],
    reply: {
      headline: 'CI-NEB とメタダイナミクス / アンブレラサンプリングの違い',
      sourceLabel: '比較ガイド（Henkelman 2000・Torrie 1977・Laio 2002・Bussi 2020 より）',
      paragraphs: [
        'どちらも反応障壁・遷移状態を調べる手法ですが、「0 K の静的ポテンシャル面」を見るか「有限温度の自由エネルギー面（エントロピー含む）」を見るかが決定的に異なります。',
      ],
      bullets: [
        'CI-NEB（Henkelman 2000）：反応物と生成物をばねで結び、最高エネルギーイメージの接線力を反転して 0 K ポテンシャル面上の厳密な 1 次鞍点（遷移状態）を特定します。',
        'アンブレラサンプリング（Torrie & Valleau 1977）：反応座標に沿って調和拘束ウィンドウを並べ、WHAM/MBAR で有限温度の自由エネルギー曲線（PMF）を復元します。',
        'メタダイナミクス（Laio & Parrinello 2002 / WT-MetaD）：集団変数（CV）空間にガウス丘を積んで自律的に谷を脱出。未知の中間体探索に強力ですが、遅い CV の見落としに注意が必要です。',
      ],
      actions: [{ label: '反応経路探索（NEB/MetaD）ラボへ', page: 'neb' }],
      followUps: ['Eyringの遷移状態理論とは？', 'WT-MetaDの収束確認方法は？'],
    },
  },
  {
    keysA: ['co-kriging', 'cokriging', 'コクリギング'],
    keysB: ['mfmc', 'マルチフィデリティモンテカルロ'],
    reply: {
      headline: '自己回帰 Co-Kriging と MFMC（制御変量）の使い分け',
      sourceLabel: '比較ガイド（Kennedy & O’Hagan 2000・Peherstorfer 2018 より）',
      paragraphs: [
        'どちらも高忠実度モデルと高速な低忠実度モデルを融合（Fusion）するマルチフィデリティ手法ですが、目的が「応答曲面予測・最適化」か「期待値・不確実性伝播」かで選び分けます。',
      ],
      bullets: [
        'Co-Kriging（Kennedy & O’Hagan 2000）：z₂(x) = ρ z₁(x) + δ₂(x) により関数曲面と不確実性を予測。油層 FEM で粗 45＋精 7 点により精 15 点相当の精度を達成（ρ=1 固定は悪化するため ρ 推定が必須）。',
        'MFMC（Peherstorfer 2018）：制御変量により低忠実度モデルに大きなバイアスがあっても高忠実度に対して「厳密不偏」な統計平均を推定し、相関 ρ₁ とコスト比に応じて分散を劇的に削減します。',
      ],
      actions: [{ label: 'サロゲート Co-Kriging / MFMC ラボへ', page: 'surrogate' }],
      followUps: ['POD-ROMが移流問題で苦手な理由は？', 'EGOとは何ですか？'],
    },
  },
  {
    keysA: ['k-means', 'kmeans'],
    keysB: ['dbscan'],
    reply: {
      headline: 'k-means と DBSCAN（教師なしクラスタリング）の違い',
      sourceLabel: '比較ガイド（ML 教師なし学習より）',
      paragraphs: [
        'どちらもラベルなしデータを自動でグループ分けする手法ですが、クラスタの形状仮定と外れ値の扱いが大きく異なります。',
      ],
      bullets: [
        'k-means：クラスタ数 k を事前に指定し、重心との二乗距離和（SSE）を最小化。超高速ですが球状クラスタしか分けられず外れ値に引っ張られます。',
        'DBSCAN：半径 ε 内に minPts 個以上集まる密度連結領域を自動抽出。クラスタ数 k の指定不要で、三日月形など非凸形状や「どのグループにも属さない異常値（ノイズ）」を自動分離できます。',
      ],
      actions: [{ label: 'ML 教師なし体験ラボへ', page: 'ml' }],
      followUps: ['PCAとUMAP/t-SNEの違いは？', '分類と回帰のラボを比較したい'],
    },
  },
  {
    keysA: ['fno', 'フーリエニューラルオペレータ'],
    keysB: ['meshgraphnets', 'deeponet'],
    reply: {
      headline: 'FNO・DeepONet・MeshGraphNets（ニューラルオペレータ系）の違い',
      sourceLabel: '比較ガイド（Lu 2021・Li 2021・Pfaff 2021 より）',
      paragraphs: [
        'いずれも PDE 解の空間場全体を数ミリ秒で予測する高速サロゲートですが、扱うメッシュ・幾何形状の種類で明確に棲み分けます。',
      ],
      bullets: [
        'FNO（Li 2021）：FFT（O(n log n)）による規則直交格子向け。解像度不変で 64×64 訓練 → 256×256 ゼロショット超解像、440〜1,000 倍高速化を実現。',
        'DeepONet（Lu 2021）：Branch ネット（入力関数）× Trunk ネット（任意連続座標）の内積。不規則センサー点や任意座標評価に強い。',
        'MeshGraphNets（Pfaff 2021）：非構造 FEM メッシュ辺（E^M）＋動的接触辺（E^W）の二重 GNN。複雑 CAD 形状・大変形・接触・適応リメッシングを伴う COMSOL/SU2/ArcSim を 11〜289 倍高速化。',
      ],
      actions: [{ label: 'サロゲートモデル解説・ラボへ', page: 'surrogate' }],
      followUps: ['POD-ROMとFNOはどう使い分ける？', 'Co-KrigingとMFMCの違いは？'],
    },
  },
];

function checkAppGuideIntent(norm: string): BotReply | null {
  if (
    norm.includes('使い方') ||
    norm.includes('はじめかた') ||
    norm.includes('始め方') ||
    norm.includes('何から') ||
    norm.includes('どこから')
  ) {
    return {
      headline: 'MolSim Academy のおすすめな使い方（3 ステップ）',
      sourceLabel: 'アプリの使い方ガイドより',
      paragraphs: [
        '左メニューから興味のあるトピックを選び、上部の「入門 → 基礎 → 発展」レベルバーで深さを調整しながら「体験ラボ → 原理解説（イメージ図付き）→ 理解度クイズ」の順に進めるのが最も効果的です。',
      ],
      bullets: [
        '初めての方：左メニューの「アプリの使い方・ガイド」に目的別 4 コースの直通ボタンがあります。',
        '実力チェック：左メニュー「総合理解度クイズ」で難易度・トピックを選んでランダムテスト可能（全 164 問）。',
        '便利機能：右上の「横断検索 (Ctrl+K)」「PNG/CSV 保存」「メモ・復習」もどのページからでも使えます。',
      ],
      actions: [
        { label: 'アプリの使い方・ガイドを開く', page: 'guide' },
        { label: '総合理解度クイズへ', page: 'quiz-hub' },
        { label: '手法逆引きナビへ', page: 'toolkit' },
      ],
      followUps: ['ランダムクイズのやり方は？', 'スマホやオフラインで使える？', 'どのシミュレーションを使うべき？'],
    };
  }

  if (
    (norm.includes('クイズ') || norm.includes('テスト') || norm.includes('問題')) &&
    (norm.includes('ランダム') || norm.includes('まとめ') || norm.includes('難易度') || norm.includes('やり方') || norm.includes('どこ'))
  ) {
    return {
      headline: '総合理解度クイズ（難易度・トピック選択ランダムテスト）の使い方',
      sourceLabel: '総合理解度クイズ機能ガイドより',
      paragraphs: [
        '左サイドバーの「実務ガイド & 辞典」先頭にある「総合理解度クイズ (ランダム)」から、全 14 トピック・計 164 問を対象にカスタムランダムテストを実施できます。',
      ],
      bullets: [
        '難易度（入門・基礎・発展）と 14 トピックをチェックボックスで自由に組み合わせ可能。',
        '出題数（5 / 10 / 15 / 20 / 全問）、選択肢シャッフル、未正解・苦手問題の優先出題に対応。',
        '終了後に難易度別・トピック別スコアが表示され、間違えた問題だけの再挑戦もワンクリックです。',
      ],
      actions: [{ label: '総合理解度クイズを開く', page: 'quiz-hub' }],
      followUps: ['アプリの基本的な使い方は？', 'オフラインでも使える？'],
    };
  }

  if (norm.includes('オフライン') || norm.includes('スマホ') || norm.includes('iphone') || norm.includes('android') || norm.includes('ホーム画面')) {
    return {
      headline: 'スマホ（iPhone / Android）・オフラインでの利用方法',
      sourceLabel: 'アプリの使い方（モバイル・オフライン案内）より',
      paragraphs: [
        'このアプリは PWA（Service Worker オフラインキャッシュ）と単一オフライン HTML の両方に対応しており、数式や体験ラボ、このチャットボットも含めて通信なしで動作します。',
      ],
      bullets: [
        'iPhone (Safari)：公開 URL を開き、共有ボタン（□↑）→「ホーム画面に追加」でアプリ化＋自動オフライン保存。',
        'Android (Chrome)：右上メニュー（︙）→「アプリをインストール / ホーム画面に追加」。',
        '学習履歴・メモ・ブックマークはブラウザ内の localStorage にのみ保存され、外部送信されません。',
      ],
      actions: [{ label: '詳しい使い方ガイドを見る', page: 'guide' }],
      followUps: ['グラフをPNGやCSVで保存できる？', 'ランダムクイズのやり方は？'],
    };
  }

  if (norm.includes('png') || norm.includes('csv') || norm.includes('保存') || norm.includes('エクスポート') || norm.includes('メモ')) {
    return {
      headline: 'グラフ画像（PNG）・数値（CSV）保存と学習メモ機能',
      sourceLabel: 'ツールバー機能ガイドより',
      paragraphs: [
        '画面右上のツールバーから、現在表示中の体験ラボのグラフを PNG 画像として、また計測値・表データを CSV としてワンクリック保存できます。',
      ],
      bullets: [
        '「PNG」ボタン：アクティブな体験ラボの SVG / Canvas を高解像度 PNG で保存。',
        '「CSV」ボタン：画面内のパラメータや表データを CSV 形式で書き出し。',
        '「メモ・復習」ボタン：ページごとの自由メモ・ブックマーク・苦手クイズ一覧、JSON バックアップ復元が可能。',
      ],
      actions: [{ label: 'アプリの使い方・ガイドへ', page: 'guide' }],
      followUps: ['横断検索のショートカットは？', '総合ランダムクイズのやり方は？'],
    };
  }

  return null;
}

function checkMethodRecommendation(norm: string): BotReply | null {
  const isAskingChoice =
    norm.includes('したい') ||
    norm.includes('予測') ||
    norm.includes('計算したい') ||
    norm.includes('どれを使') ||
    norm.includes('おすすめ') ||
    norm.includes('選び方') ||
    norm.includes('向いて');

  if (!isAskingChoice) return null;

  if (norm.includes('溶解度') || norm.includes('活量') || norm.includes('気液平衡') || norm.includes('液液平衡') || norm.includes('溶媒')) {
    return {
      headline: '溶解度・溶媒選定・相平衡（VLE/LLE）なら「COSMO-RS / COSMO-SAC」が第一選択です',
      sourceLabel: '手法逆引きガイドより',
      paragraphs: [
        '単分子ごとに 1 回だけ量子化学 COSMO 計算を行えば、任意の混合比・温度における活量係数 γ・溶解度・溶媒スクリーニングを MD より数桁高速に推算できます。',
      ],
      bullets: [
        '無償で始めるなら COSMO-SAC（OpenCOSMO-RS / pyCOSMO）、産業標準精度なら商用 COSMOtherm。',
        'カルボン酸二量体など強い立体協調クラスターがある系では明示的会合種や MD 検証を併用します。',
      ],
      actions: [
        { label: 'COSMO-RS / SAC ラボへ', page: 'cosmo' },
        { label: '手法逆引きナビへ', page: 'toolkit' },
      ],
      followUps: ['COSMO-RSとCOSMO-SACの違いは？', 'σ-profileの読み方は？'],
    };
  }

  if (norm.includes('吸着') || norm.includes('mof') || norm.includes('ゼオライト') || norm.includes('等温線')) {
    return {
      headline: '多孔質材料（MOF/ゼオライト）のガス吸着等温線なら「GCMC（大正準モンテカルロ）」が最適です',
      sourceLabel: '手法逆引きガイドより',
      paragraphs: [
        '細孔内へのガス拡散は MD の時間スケールでは極めて遅いため、温度 T・体積 V・化学ポテンシャル μ を固定して分子の挿入・削除を直接試行する GCMC が標準です。',
      ],
      bullets: [
        'RASPA や Cassandra などの無償 OSS で広く実装されています。',
        'フレームワークの柔軟性や拡散係数を知りたい場合は MD と組み合わせます。',
      ],
      actions: [
        { label: 'MC / GCMC 体験ラボへ', page: 'mc' },
        { label: '代表ソフト図鑑へ', page: 'software' },
      ],
      followUps: ['MDとMCの違いは？', 'バーンイン期間とは？'],
    };
  }

  if (norm.includes('反応') || norm.includes('遷移状態') || norm.includes('障壁') || norm.includes('活性化エネルギー')) {
    return {
      headline: '化学反応の活性化障壁・遷移状態探索なら「DFT ＋ CI-NEB / メタダイナミクス」が王道です',
      sourceLabel: '手法逆引きガイドより',
      paragraphs: [
        '共有結合の生成・開裂には電子状態（DFT または反応対応 MLIP）が必須です。始状態と終状態が既知なら CI-NEB で厳密な 1 次鞍点を探し、有限温度の自由エネルギー面が必要ならメタダイナミクスやアンブレラサンプリングを用います。',
      ],
      bullets: [
        '速度定数の算出には Eyring の遷移状態理論（TST）で活性化自由エネルギー ΔG‡ を評価します。',
        '複雑な反応ネットワークの長時間動力学には DFT+TST の速度カタログを用いた kMC（BKL / Gillespie）へ接続します。',
      ],
      actions: [
        { label: '反応経路探索（NEB/MetaD）へ', page: 'neb' },
        { label: 'DFT 体験ラボへ', page: 'dft' },
      ],
      followUps: ['NEBとメタダイナミクスの違いは？', 'DFTとMLIPの違いは？'],
    };
  }

  if (norm.includes('マイクロ波') || norm.includes('加熱') || norm.includes('流れ') || norm.includes('熱') || norm.includes('装置')) {
    return {
      headline: '装置スケールの流れ・伝熱・マイクロ波加熱なら「FEM（CFD・電磁波連成）＋ サロゲート」です',
      sourceLabel: '手法逆引きガイドより',
      paragraphs: [
        '実機リアクターの電場分布・誘電発熱・対流温度分布は有限要素法（COMSOL Multiphysics や OpenFOAM / FEniCSx 等）で連成解析します。さらに多数条件の最適設計を行いたい場合は、少数 FEM 計算からサロゲートモデルを構築して数ミリ秒で逆設計します。',
      ],
      bullets: [
        '誘電率 ε*(T) や粘度 μ(T) の温度依存が大きい場合は双方向強連成＋境界層メッシュ細分化が必須です。',
        '高コスト FEM の最適化には EGO・Co-Kriging・POD-ROM・MeshGraphNets が強力です。',
      ],
      actions: [
        { label: 'FEM（CFD・マイクロ波）ラボへ', page: 'fem' },
        { label: 'サロゲート逆設計ラボへ', page: 'surrogate' },
      ],
      followUps: ['PINNとFEMの違いは？', 'Co-KrigingとMFMCの違いは？'],
    };
  }

  if (norm.includes('脂質') || norm.includes('高分子') || norm.includes('膜') || norm.includes('自己集合') || norm.includes('ミセル')) {
    return {
      headline: '脂質膜・高分子の 100 nm・μs 規模の自己集合なら「粗視化 MD（Martini 3 / DPD）」が最適です',
      sourceLabel: '手法逆引きガイドより',
      paragraphs: [
        '全原子 MD（Δt = 1–2 fs）では到達困難なメソスケール現象に対し、重原子約 4 個を 1 ビーズにまとめて自由エネルギー地形を平滑化することで、Δt = 20–40 fs の高速計算が可能になります。',
      ],
      bullets: [
        '生体膜・タンパク質・汎用高分子には Martini 3（Souza 2021）、流体力学的相分離や界面には DPD（Groot & Warren 1997）。',
        '特定分子の精密構造再現には全原子 MD から力を学習するボトムアップ MS-CG（Izvekov & Voth 2005）を使います。',
      ],
      actions: [{ label: '粗視化 MD（CG-MD / DPD）ラボへ', page: 'cgmd' }],
      followUps: ['Martini 3の改良点は？', 'DPDのシュミット数の注意点は？'],
    };
  }

  if (norm.includes('少ない') || norm.includes('少量') || norm.includes('配合') || norm.includes('実験回数') || norm.includes('新材料')) {
    return {
      headline: '少量実験データからの最適材料・配合探索なら「MI（物理記述子 ＋ 能動学習 / ベイズ最適化）」が王道です',
      sourceLabel: '手法逆引きガイドより',
      paragraphs: [
        'データ数が数十〜数百点の現場では、いきなり大規模深層学習ではなく、COSMO σ-moments や RDKit / DFT 物理記述子＋ Ridge / GPR / RF による厳格検証（Scaffold / LOCO-CV）と、不確実性 σ を活かす能動学習（EI / KG / MOCU）を組み合わせます。',
      ],
      bullets: [
        'Lookman et al. (2019) は BaTiO₃ 605,000 候補のわずか 0.01%（初期 61 点）から EI 戦略で最高性能材料を実証しました。',
        '結晶スクリーニングでは Materials Project・CGCNN・凸包準安定基準（E_hull ≤ 150–200 meV/atom）が標準です。',
      ],
      actions: [
        { label: 'MI（能動学習・凸包/CGCNN）ラボへ', page: 'mi' },
        { label: 'ML（分類・回帰・CV）ラボへ', page: 'ml' },
      ],
      followUps: ['交差検証とデータリーク防止は？', '回帰で外挿できるモデルは？'],
    };
  }

  if (norm.includes('どれを使') || norm.includes('選び方')) {
    return {
      headline: '手法選定に迷ったら「実践ツール ＆ 逆引きナビ」をご活用ください',
      sourceLabel: '手法選定ガイドより',
      paragraphs: [
        '扱いたい「空間・時間スケール」と「知りたい物性」で手法が決まります：電子・反応なら DFT、原子動力学なら MD / MLIP、吸着・相転移なら MC / GCMC、溶液相平衡なら COSMO-RS/SAC、メソ自己集合なら粗視化 MD、装置連続体なら FEM、高速設計・データ駆動ならサロゲート / PIML / MI です。',
      ],
      actions: [
        { label: '対話式・手法逆引きナビを開く', page: 'toolkit' },
        { label: 'マルチスケール全体図を見る', page: 'overview' },
      ],
      followUps: ['溶解度を予測したい', 'ガス吸着を計算したい', '少ない実験データから最適配合を探したい'],
    };
  }

  return null;
}

export function askLocalChatbot(rawQuery: string): BotReply {
  const query = rawQuery.trim();
  const norm = normalizeText(query);

  if (!norm) {
    return {
      headline: '何でも質問してみてください！',
      sourceLabel: 'MolSim ローカル学習ボット',
      paragraphs: [
        '用語の意味、手法同士の違い、計算が収束しない時の対処法、無償ソフト、参考文献、アプリの使い方などをキーワードや文章で入力してください。',
      ],
      actions: [{ label: 'アプリの使い方・ガイド', page: 'guide' }],
      followUps: ['MDとMCの違いは？', '溶解度を予測したい', 'DFTのSCFが収束しない'],
    };
  }

  // 1. App guide / meta intents
  const appGuide = checkAppGuideIntent(norm);
  if (appGuide) return appGuide;

  // 2. Side-by-side comparison intents
  const isCompare =
    norm.includes('違い') ||
    norm.includes('比較') ||
    norm.includes('vs') ||
    norm.includes('使い分け') ||
    norm.includes('と');
  if (isCompare) {
    for (const cmp of CURATED_COMPARISONS) {
      const hitA = cmp.keysA.some((k) => norm.includes(k));
      const hitB = cmp.keysB.some((k) => norm.includes(k));
      if (hitA && hitB) return cmp.reply;
    }
  }

  // 3. Method recommendation intents
  const rec = checkMethodRecommendation(norm);
  if (rec) return rec;

  // 3.5. Dedicated Software Finder (Free / Paid + Domain exact filtering)
  const wantsSoftwareDirect =
    norm.includes('ソフト') ||
    norm.includes('ツール') ||
    norm.includes('ライブラリ') ||
    norm.includes('フリー');
  if (wantsSoftwareDirect) {
    const wantsFree = norm.includes('無料') || norm.includes('無償') || norm.includes('フリー') || norm.includes('oss');
    const wantsPaid = norm.includes('有償') || norm.includes('商用') || norm.includes('有料');
    const domainFilter: Record<string, string[]> = {
      MD: ['md', '分子動力学', 'gromacs', 'lammps', 'openmm'],
      DFT: ['dft', '密度汎関数', '量子', 'vasp', 'orca', 'espresso'],
      'COSMO-RS / SAC': ['cosmo', '溶解度', '活量'],
      MC: ['mc', 'モンテカルロ', 'gcmc', 'raspa'],
      MLIP: ['mlip', '機械学習ポテンシャル', 'mace', 'nequip', 'deepmd'],
      'FEM / CFD / 電磁波': ['fem', '有限要素', 'cfd', 'マイクロ波', '電磁波', 'comsol', 'openfoam'],
      '機械学習 / MI / サロゲート': ['ml', '機械学習', 'mi', 'サロゲート', 'pinn', 'deepxde', 'optuna'],
    };
    const matchedDomains = Object.entries(domainFilter)
      .filter(([, keys]) => keys.some((k) => norm.includes(k)))
      .map(([dom]) => dom);

    const hits = SOFTWARE_CATALOG.filter((sw) => {
      const domOk = matchedDomains.length === 0 || matchedDomains.includes(sw.domain);
      const tierOk =
        wantsFree && !wantsPaid
          ? sw.tier === 'free-oss' || sw.tier === 'academic-free'
          : wantsPaid && !wantsFree
          ? sw.tier === 'commercial'
          : true;
      return domOk && tierOk;
    });

    if (hits.length > 0) {
      const tierTag = wantsFree && !wantsPaid ? '無償（OSS・学術無償）' : wantsPaid && !wantsFree ? '有償（商用）' : '無償・有償';
      const domTitle = matchedDomains.length > 0 ? matchedDomains.join(' / ') : 'マルチスケール全般';
      return {
        headline: `${domTitle} の代表的 ${tierTag} ソフトウェア（${hits.length} 件）`,
        sourceLabel: '代表ソフト図鑑より',
        paragraphs: [
          `条件に一致する代表的なソフトウェアをピックアップしました。詳細は「代表ソフト図鑑」でライセンス条件や公式リンクと併せて一覧比較できます。`,
        ],
        bullets: hits.slice(0, 5).map((sw) => {
          const t = sw.tier === 'free-oss' ? '無償OSS' : sw.tier === 'academic-free' ? '学術無償' : '有償商用';
          return `[${t}] ${sw.name}：${sw.strengths}`;
        }),
        actions: [{ label: '代表ソフト図鑑で全一覧を見る', page: 'software' }],
        followUps: [
          wantsFree ? `${matchedDomains[0] ?? 'MD'}の有償ソフトは？` : `${matchedDomains[0] ?? 'MD'}の無料ソフトは？`,
          'どのシミュレーションを使うべき？',
        ],
      };
    }
  }

  // 4. Full local knowledge base hybrid scoring (Glossary + Theory + Troubleshoot + Software + References + History)
  const docs = buildKnowledgeDocs();
  const tokens = extractTokens(query);
  const qBigrams = makeBigrams(query);

  const wantsTroubleshoot =
    norm.includes('収束しない') ||
    norm.includes('発散') ||
    norm.includes('エラー') ||
    norm.includes('爆発') ||
    norm.includes('nan') ||
    norm.includes('うまくいかない') ||
    norm.includes('過学習') ||
    norm.includes('リーク');
  const wantsSoftware =
    norm.includes('ソフト') ||
    norm.includes('無料') ||
    norm.includes('無償') ||
    norm.includes('有償') ||
    norm.includes('商用') ||
    norm.includes('oss') ||
    norm.includes('ライブラリ') ||
    norm.includes('ツール');
  const wantsRef =
    norm.includes('論文') ||
    norm.includes('文献') ||
    norm.includes('原著') ||
    norm.includes('引用') ||
    norm.includes('pdf');
  const wantsHistory =
    norm.includes('歴史') || norm.includes('いつ') || norm.includes('誰が') || norm.includes('年代');

  const scored = docs
    .map((doc) => {
      let score = 0;
      const titleNorm = normalizeText(doc.title);

      // Exact phrase boost
      if (norm.length >= 2 && titleNorm.includes(norm)) score += 35;
      else if (norm.length >= 3 && doc.searchNorm.includes(norm)) score += 16;

      // Token matching (title heavy + body)
      for (const tk of tokens) {
        if (tk.length < 2) continue;
        if (titleNorm.includes(tk)) score += 10;
        else if (doc.searchNorm.includes(tk)) score += 3.2;
      }

      // Japanese character bigram overlap
      if (qBigrams.size > 0) {
        let overlap = 0;
        for (const bg of qBigrams) {
          if (doc.bigrams.has(bg)) overlap++;
        }
        score += (overlap / Math.sqrt(qBigrams.size + 1)) * 7.5;
      }

      // Intent boosts
      if (wantsTroubleshoot && doc.kind === 'troubleshoot') score *= 1.9;
      if (wantsSoftware && doc.kind === 'software') score *= 2.0;
      if (wantsRef && doc.kind === 'reference') score *= 1.85;
      if (wantsHistory && doc.kind === 'history') score *= 1.85;
      if (!wantsSoftware && !wantsRef && !wantsHistory && (doc.kind === 'glossary' || doc.kind === 'theory')) {
        score *= 1.18;
      }

      return { doc, score };
    })
    .filter((x) => x.score >= 6.5)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      headline: `「${query}」に完全一致する項目が見つかりませんでした`,
      sourceLabel: 'ローカル知識ベース検索',
      paragraphs: [
        'このチャットボットはアプリ内蔵の理論解説・用語集・ソフト図鑑・参考文献（114 報）を完全オフラインで検索します。少し短いキーワード（例：「Kohn-Sham」「BFGS」「CGCNN」「過学習」「無償 MD ソフト」）で試してみてください。',
      ],
      actions: [
        { label: '用語集で検索する', page: 'glossary' },
        { label: '手法逆引きナビへ', page: 'toolkit' },
        { label: 'アプリの使い方へ', page: 'guide' },
      ],
      followUps: ['MDとMCの違いは？', '無料のDFTソフトは？', '交差検証とリーク防止は？'],
    };
  }

  const top = scored[0].doc;
  const secondary = scored
    .slice(1, 5)
    .filter((x) => x.doc.id !== top.id && x.score >= scored[0].score * 0.55)
    .slice(0, 3);

  const kindNames: Record<KnowledgeDoc['kind'], string> = {
    glossary: '用語集より',
    theory: '原理解説より',
    troubleshoot: 'トラブルシューティング辞典より',
    software: '代表ソフト図鑑より',
    reference: '参考文献リストより',
    history: '歴史タイムラインより',
  };

  const bullets: string[] = [];
  if (top.bullets && top.bullets.length > 0) {
    bullets.push(...top.bullets.slice(0, 2));
  }
  for (const s of secondary) {
    const tag = s.doc.badge ? `[${s.doc.badge}] ` : '';
    const shortSnip =
      s.doc.snippet.length > 105 ? s.doc.snippet.slice(0, 105) + '…' : s.doc.snippet;
    bullets.push(`${tag}${s.doc.title}：${shortSnip}`);
  }

  // Deduplicate navigation actions
  const actions: BotAction[] = [];
  const seenKey = new Set<string>();
  const pushAction = (d: KnowledgeDoc) => {
    const key = d.glossaryTermId ? `g:${d.glossaryTermId}` : `p:${d.page}`;
    if (seenKey.has(key) || actions.length >= 3) return;
    seenKey.add(key);
    actions.push({
      label: d.pageLabel,
      page: d.page,
      glossaryTermId: d.glossaryTermId,
    });
  };
  pushAction(top);
  for (const s of secondary) pushAction(s.doc);

  const followUps: string[] = [];
  if (top.kind === 'software') {
    followUps.push('有償ソフトとの違いは？', '代表ソフト一覧を見たい');
  } else if (top.kind === 'troubleshoot') {
    followUps.push('他にもよくある失敗例は？', '交差検証とリーク防止は？');
  } else if (top.kind === 'reference') {
    followUps.push('この分野の基本原理を教えて', '関連する体験ラボは？');
  } else {
    followUps.push(`${top.page === 'ml' ? 'L1とL2の違いは？' : '関連する参考文献（PDF）は？'}`, '無償ソフトウェアのおすすめは？');
  }

  return {
    headline: top.title,
    sourceLabel: `${kindNames[top.kind]}${top.badge ? `（${top.badge}）` : ''}`,
    paragraphs: [top.snippet],
    bullets: bullets.slice(0, 4),
    actions,
    followUps,
  };
}

export function getContextualSuggestions(page: PageId): string[] {
  const map: Partial<Record<PageId, string[]>> = {
    dft: ['DFTのSCFが収束しない', 'DFTとMLIPの違いは？', '無料のDFTソフトは？'],
    md: ['MDとMCの違いは？', 'MDがNaNで爆発する原因は？', '無料のMDソフトは？'],
    mc: ['GCMCはどんな時に使う？', 'MDとMCの違いは？', 'Wang-Landau法とは？'],
    cosmo: ['COSMO-RSとCOSMO-SACの違いは？', '溶解度を予測したい', 'σ-profileとは？'],
    mlip: ['DFTとMLIPの違いは？', 'MACEやNequIPの特徴は？', 'MLIPの論文（PDF）は？'],
    fem: ['PINNとFEMの違いは？', 'マイクロ波加熱の連成解析とは？', '無料のFEMソフトは？'],
    ml: ['L1とL2の違いは？', 'RFとGBDTの違いは？', 'BatchNormとLayerNormの違いは？'],
    mi: ['少ない実験データから最適配合を探したい', 'CGCNNとは？', 'E_hullの準安定基準は？'],
    surrogate: ['Co-KrigingとMFMCの違いは？', 'FNOとMeshGraphNetsの違いは？', 'POD-ROMの移流の壁とは？'],
    piml: ['PINNとFEMの違いは？', 'SINDyのノイズ対策は？', 'HNNの保存則とは？'],
    neb: ['NEBとメタダイナミクスの違いは？', 'FIRE法とは？', '遷移状態理論（Eyring）とは？'],
    cgmd: ['脂質膜の自己集合を計算したい', 'Martini 3の改良点は？', 'DPDの注意点は？'],
    math: ['AdamとBFGSの違いは？', 'KKT条件の相補性とは？', '焼きなまし法（SA）とは？'],
    'quiz-hub': ['ランダムクイズのやり方は？', 'アプリの基本的な使い方は？'],
  };
  return (
    map[page] ?? [
      'MDとMCの違いは？',
      '溶解度を予測したい',
      'PINNとFEMの違いは？',
      '無料のMDソフトは？',
    ]
  );
}
