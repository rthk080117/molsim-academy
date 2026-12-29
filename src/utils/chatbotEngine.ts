import { PageId } from '../types';
import { AppLanguage, getCurrentLanguage } from '../i18n/LanguageContext';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { HISTORY_EVENTS } from '../data/historyData';
import { OA_REFERENCES } from '../data/referencesData';
import { SOFTWARE_CATALOG, SOFTWARE_DOMAIN_EN } from '../data/softwareData';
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
        '実力チェック：左メニュー「総合理解度クイズ」で難易度・トピックを選んでランダムテスト可能（全 200 問）。',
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
        '左サイドバーの「実務ガイド & 辞典」先頭にある「総合理解度クイズ (ランダム)」から、全 14 トピック・計 200 問を対象にカスタムランダムテストを実施できます。',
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

export function askLocalChatbot(rawQuery: string, lang: AppLanguage = getCurrentLanguage()): BotReply {
  if (lang === 'en') {
    return askLocalChatbotEn(rawQuery);
  }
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

export function getContextualSuggestions(
  page: PageId,
  lang: AppLanguage = getCurrentLanguage()
): string[] {
  if (lang === 'en') {
    const mapEn: Partial<Record<PageId, string[]>> = {
      dft: ['DFT SCF not converging', 'DFT vs MLIP?', 'Free DFT software?'],
      md: ['Difference between MD and MC?', 'Why does MD explode with NaN?', 'Free MD software?'],
      mc: ['When to use GCMC?', 'Difference between MD and MC?', 'What is Wang-Landau MC?'],
      cosmo: ['COSMO-RS vs COSMO-SAC?', 'Predict solubility', 'What is a σ-profile?'],
      mlip: ['DFT vs MLIP?', 'What are MACE and NequIP?', 'Key MLIP papers?'],
      fem: ['PINN vs FEM?', 'Coupled microwave heating FEM?', 'Free FEM software?'],
      ml: ['L1 vs L2 regularization?', 'Random Forest vs GBDT?', 'BatchNorm vs LayerNorm?'],
      mi: ['Optimize formulation with small data', 'What is CGCNN?', 'What is the E_hull threshold?'],
      surrogate: ['Co-Kriging vs MFMC?', 'FNO vs MeshGraphNets?', 'Why does POD-ROM struggle with advection?'],
      piml: ['PINN vs FEM?', 'SINDy noise robustness?', 'How do HNNs conserve energy?'],
      neb: ['CI-NEB vs Metadynamics?', 'What is the FIRE optimizer?', 'What is Eyring TST?'],
      cgmd: ['Simulate lipid membrane self-assembly', 'What improved in Martini 3?', 'DPD Schmidt number caution?'],
      math: ['Adam vs BFGS?', 'What is KKT complementarity?', 'What is Simulated Annealing?'],
      'quiz-hub': ['How to use random quiz?', 'How to use this app?'],
    };
    return (
      mapEn[page] ?? [
        'Difference between MD and MC?',
        'Predict solubility',
        'PINN vs FEM?',
        'Free MD software?',
      ]
    );
  }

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

// =========================================================================
// English Offline Assistant Engine (100% Native Scientific English)
// =========================================================================

const PAGE_LABELS_EN: Record<PageId, string> = {
  overview: 'Multiscale Overview',
  guide: 'App Guide',
  history: 'History Timeline',
  math: 'Math, Optimization & Statistics',
  dft: 'DFT (Density Functional Theory)',
  md: 'MD Simulation & Force Fields',
  mc: 'Monte Carlo (MC / GCMC)',
  cosmo: 'COSMO-RS / COSMO-SAC',
  mlip: 'Machine Learning Potentials (MLIP)',
  fem: 'Finite Element Method (FEM: CFD & MW)',
  ml: 'Machine Learning (ML)',
  neb: 'Reaction Paths (TS / NEB / MetaD)',
  cgmd: 'Coarse-Grained MD (CG-MD / DPD)',
  surrogate: 'Surrogate Modeling & ROM',
  piml: 'Physics-Informed ML (PIML)',
  mi: 'Materials Informatics (MI)',
  toolkit: 'Toolkit & Method Selector',
  'quiz-hub': 'Comprehensive Random Quiz',
  units: 'Unit & Property Converter',
  software: 'Software Catalog',
  glossary: 'Glossary & Search',
  references: 'References (114 Papers)',
};

const EN_STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how',
  'do', 'does', 'did', 'can', 'could', 'should', 'would', 'will',
  'to', 'of', 'in', 'on', 'at', 'for', 'from', 'by', 'with', 'about',
  'and', 'or', 'vs', 'versus', 'between', 'my', 'your', 'this', 'that',
  'i', 'me', 'we', 'it', 'its', 'use', 'using', 'get', 'tell', 'explain',
]);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasEnKeyword(norm: string, kw: string): boolean {
  if (kw.length <= 4 && /^[a-z0-9-]+$/.test(kw)) {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(kw)}([^a-z0-9]|$)`);
    return re.test(norm);
  }
  return norm.includes(kw);
}

const CURATED_COMPARISONS_EN: CuratedComparison[] = [
  {
    keysA: ['md', 'molecular dynamics'],
    keysB: ['mc', 'monte carlo', 'gcmc'],
    reply: {
      headline: 'MD (Molecular Dynamics) vs MC (Monte Carlo): Key Differences',
      sourceLabel: 'Comparison Guide (MD / MC Foundations)',
      paragraphs: [
        'MD integrates Newton’s equations of motion over physical time to trace real atomic trajectories, whereas MC generates random trial configurations accepted via Boltzmann probabilities to sample thermodynamic ensembles without real time.',
      ],
      bullets: [
        'Choose MD for: transport properties (diffusion, viscosity, thermal conductivity), protein fluctuations, and time-evolving dynamics (constrained by Δt ≈ 1–2 fs).',
        'Choose MC / GCMC for: gas adsorption isotherms in MOFs/zeolites (direct particle insertion/deletion), spin phase transitions, and equilibrium sampling across high barriers.',
        'For rare-event kinetics over long times, Kinetic MC (kMC: BKL / Gillespie) advances time Δt rejection-free using a catalog of elementary reaction rates.',
      ],
      actions: [
        { label: 'Open MD Lab', page: 'md' },
        { label: 'Open MC / GCMC Lab', page: 'mc' },
      ],
      followUps: ['When to use GCMC?', 'Why is MD timestep 2 fs?', 'Free MD software?'],
    },
  },
  {
    keysA: ['cosmo-rs', 'cosmors'],
    keysB: ['cosmo-sac', 'cosmosac'],
    reply: {
      headline: 'COSMO-RS vs COSMO-SAC: Similarities & Differences',
      sourceLabel: 'Comparison Guide (Klamt 1995/2011; Lin & Sandler 2002)',
      paragraphs: [
        'Both methods transform single-molecule quantum-chemical COSMO surface charge histograms (σ-profiles) via statistical thermodynamics to predict activity coefficients γ, solubility, VLE, and LLE in milliseconds.',
      ],
      bullets: [
        'COSMO-RS (Klamt 1995/1998): The original formulation, refined and parameterized commercially in COSMOtherm as an industrial standard.',
        'COSMO-SAC (Lin & Sandler 2002): Explicit segment activity coefficient formulation widely adopted in academia, open-source packages (NIST cCOSMO), and Aspen Plus.',
        'Shared advantage: Run DFT only once per molecule, then screen arbitrary multi-component compositions and temperatures instantaneously.',
      ],
      actions: [{ label: 'Open COSMO-RS / SAC Lab', page: 'cosmo' }],
      followUps: ['What is a σ-profile?', 'Limitations of COSMO-RS?'],
    },
  },
  {
    keysA: ['l1', 'lasso'],
    keysB: ['l2', 'ridge'],
    reply: {
      headline: 'L1 Regularization (Lasso) vs L2 Regularization (Ridge)',
      sourceLabel: 'Comparison Guide (ML & Math Foundations)',
      paragraphs: [
        'Both add a penalty on regression weights w to prevent overfitting, but they shrink coefficients differently and correspond to distinct Bayesian MAP priors.',
      ],
      bullets: [
        'L2 Regularization (Ridge: λ‖w‖₂²): Smoothly shrinks all weights toward zero, stabilizes collinear features, and corresponds to a Gaussian prior in MAP estimation.',
        'L1 Regularization (Lasso: λ‖w‖₁): Diamond-shaped constraint corners drive irrelevant weights to exact zero for automatic sparse feature selection; corresponds to a Laplace prior.',
        'ElasticNet blends L1 + L2 to select correlated feature groups together while preserving sparsity.',
      ],
      actions: [
        { label: 'Open L1 vs L2 Lab', page: 'ml' },
        { label: 'MAP Estimation Math', page: 'math' },
      ],
      followUps: ['Cross-validation & data leakage?', 'Which regression models can extrapolate?'],
    },
  },
  {
    keysA: ['pinn', 'pinns', 'piml'],
    keysB: ['fem', 'finite element', 'comsol'],
    reply: {
      headline: 'PINNs (Physics-Informed Neural Networks) vs Classical FEM',
      sourceLabel: 'Comparison Guide (Raissi 2019; Cuomo 2022; Karniadakis 2021)',
      paragraphs: [
        'As Raissi et al. (2019) and Cuomo et al. (2022) emphasize, PINNs do not replace classical FEM everywhere. Choose based on forward vs inverse problem structure.',
      ],
      bullets: [
        'Choose FEM for: well-posed forward PDE solves where governing equations, geometry, BCs, and material properties are fully known (FEM wins on accuracy guarantees and speed).',
        'Choose PINNs for: inverse problems inferring unknown spatially varying parameters/PDE coefficients from sparse noisy sensor data, or data assimilation with incomplete BCs.',
        'For fast multi-query forward sweeps, train neural operators (FNO / DeepONet / MeshGraphNets) or POD-ROM surrogates on FEM snapshots.',
      ],
      actions: [
        { label: 'Open PIML Lab', page: 'piml' },
        { label: 'Open FEM Lab', page: 'fem' },
        { label: 'Compare Surrogates', page: 'surrogate' },
      ],
      followUps: ['What is PINN gradient flow pathology?', 'FNO vs MeshGraphNets?'],
    },
  },
  {
    keysA: ['random forest', 'rf', 'bagging'],
    keysB: ['gbdt', 'xgboost', 'lightgbm', 'boosting'],
    reply: {
      headline: 'Random Forest (Bagging) vs GBDT (Gradient Boosting)',
      sourceLabel: 'Comparison Guide (Breiman 2001; Chen & Guestrin 2016)',
      paragraphs: [
        'Both ensemble decision trees, but parallel averaging (Bagging) vs sequential residual correction (Boosting) give distinct noise-robustness and accuracy profiles.',
      ],
      bullets: [
        'Random Forest (RF): Averages many independent deep trees in parallel; resistant to overfitting as trees increase (Breiman Theorem 1.2), robust to label noise, and provides OOB validation.',
        'GBDT (LightGBM / XGBoost): Sequentially fits trees to negative gradients (residuals), achieving state-of-the-art tabular accuracy and TreeSHAP interpretability (requires tuning learning rate η and early stopping).',
        'Shared caveat: Both are tree-based and extrapolate as flat constants outside the training domain.',
      ],
      actions: [{ label: 'Compare in ML Lab', page: 'ml' }],
      followUps: ['Which regression models can extrapolate?', 'Cross-validation & data leakage?'],
    },
  },
  {
    keysA: ['batchnorm', 'batch norm'],
    keysB: ['layernorm', 'layer norm'],
    reply: {
      headline: 'BatchNorm vs LayerNorm in Deep Neural Networks',
      sourceLabel: 'ML Neural Network Deep Theory',
      paragraphs: [
        'Both stabilize hidden-layer activation distributions and accelerate training, differing in the axis across which mean and variance are computed.',
      ],
      bullets: [
        'BatchNorm: Normalizes each channel across samples in the mini-batch. Strong in CNNs on regular grids, but degrades when mini-batch sizes are tiny.',
        'LayerNorm: Normalizes across feature dimensions within each single sample independently of batch size or sequence length — the standard for Transformers, GNNs (MACE, MeshGraphNets), and variable-size molecules.',
      ],
      actions: [{ label: 'Open ML Deep Theory', page: 'ml' }],
      followUps: ['AdamW vs Adam?', 'What are ResNet residual connections?'],
    },
  },
  {
    keysA: ['adam', 'adamw'],
    keysB: ['bfgs', 'l-bfgs', 'quasi-newton', 'sd', 'steepest descent'],
    reply: {
      headline: 'Adam / AdamW vs BFGS / L-BFGS (Quasi-Newton Optimizers)',
      sourceLabel: 'Math Optimization & ML Theory',
      paragraphs: [
        'Choose between stochastic adaptive first-order optimizers and curvature-aware quasi-Newton methods depending on gradient noise and precision requirements.',
      ],
      bullets: [
        'Adam / AdamW: Tracks 1st and 2nd gradient moments for adaptive per-parameter learning rates; the workhorse for noisy mini-batch training in deep learning, MLIPs, and Transformers (AdamW decouples weight decay).',
        'BFGS / L-BFGS: Approximates the inverse Hessian from past gradient steps for superlinear convergence — vastly faster and tighter on deterministic objectives (DFT relaxation, NEB, PINN fine-tuning).',
        'Hybrid trick (Raissi 2019): Start PINNs with Adam to reach the basin, then polish with L-BFGS for 1–2 orders of magnitude lower residual.',
      ],
      actions: [
        { label: 'Open 5-Optimizer Math Lab', page: 'math' },
        { label: 'Open ML Theory', page: 'ml' },
      ],
      followUps: ['What is the FIRE optimizer?', 'What is Simulated Annealing?'],
    },
  },
  {
    keysA: ['dft', 'first principles', 'ab initio'],
    keysB: ['mlip', 'machine learning potential', 'classical md'],
    reply: {
      headline: 'DFT vs MLIP (Machine Learning Interatomic Potentials)',
      sourceLabel: 'Comparison Guide (DFT / MLIP Foundations)',
      paragraphs: [
        'DFT solves quantum-mechanical electronic structure directly (O(N³), limited to hundreds of atoms and tens of ps), whereas MLIPs learn DFT energies and forces to unlock quantum accuracy at O(N) classical MD speeds (10³–10⁶× faster).',
      ],
      bullets: [
        'DFT: Ground-truth electronic structure, band gaps, novel reactions, and reference dataset generation for MLIPs.',
        'MLIP (HDNNP / SOAP-GAP / NequIP / MACE / uMLIP): Enables ns-scale reactive MD, thermal transport, and phase transitions on 10⁴–10⁸ atoms with conservative forces F_i = -∇_i E via autodiff.',
        'Key safeguard: Because MLIPs can fail on unseen geometries, monitor ensemble uncertainty and run on-the-fly DFT Active Learning.',
      ],
      actions: [
        { label: 'Open DFT Lab', page: 'dft' },
        { label: 'Open MLIP Lab', page: 'mlip' },
      ],
      followUps: ['What are universal uMLIPs?', 'PBE vs B3LYP?'],
    },
  },
  {
    keysA: ['neb', 'ci-neb'],
    keysB: ['metadynamics', 'metad', 'umbrella'],
    reply: {
      headline: 'CI-NEB vs Metadynamics / Umbrella Sampling',
      sourceLabel: 'Comparison Guide (Henkelman 2000; Torrie 1977; Laio 2002; Bussi 2020)',
      paragraphs: [
        'Both characterize reaction barriers and transition states, but differ fundamentally between static 0 K potential energy surfaces (PES) and finite-temperature free-energy surfaces (FES including entropy).',
      ],
      bullets: [
        'CI-NEB (Henkelman 2000): Connects reactant and product with elastic springs and climbs the highest image onto the exact 1st-order saddle point on the 0 K PES.',
        'Umbrella Sampling (Torrie & Valleau 1977): Places harmonic bias windows along a reaction coordinate and reconstructs the finite-T PMF via WHAM/MBAR.',
        'Well-Tempered Metadynamics (Laio & Parrinello 2002 / Bussi 2020): Deposits decaying Gaussian hills in CV space to escape minima and discover unknown intermediates; requires careful CV choice.',
      ],
      actions: [{ label: 'Open NEB / MetaD Lab', page: 'neb' }],
      followUps: ['What is Eyring TST?', 'How to verify WT-MetaD convergence?'],
    },
  },
  {
    keysA: ['co-kriging', 'cokriging'],
    keysB: ['mfmc', 'multi-fidelity monte carlo'],
    reply: {
      headline: 'Autoregressive Co-Kriging vs MFMC (Multi-Fidelity Monte Carlo)',
      sourceLabel: 'Comparison Guide (Kennedy & O’Hagan 2000; Peherstorfer 2018)',
      paragraphs: [
        'Both fuse expensive high-fidelity models with cheap low-fidelity models, but serve different goals: response-surface prediction/optimization vs unbiased expectation/UQ estimation.',
      ],
      bullets: [
        'Co-Kriging (Kennedy & O’Hagan 2000): Models z₂(x) = ρ z₁(x) + δ₂(x) to predict full response surfaces and uncertainty σ(x) for Bayesian optimization / EGO (estimating ρ is crucial; fixing ρ = 1 degrades accuracy).',
        'MFMC (Peherstorfer 2018): Uses low-fidelity models as control variates to produce strictly unbiased estimates of high-fidelity expectations even when low-fidelity models carry large bias, drastically reducing variance.',
      ],
      actions: [{ label: 'Open Surrogate Lab', page: 'surrogate' }],
      followUps: ['Why does POD-ROM struggle with advection?', 'What is EGO?'],
    },
  },
  {
    keysA: ['k-means', 'kmeans'],
    keysB: ['dbscan'],
    reply: {
      headline: 'k-means vs DBSCAN (Unsupervised Clustering)',
      sourceLabel: 'Comparison Guide (ML Unsupervised Learning)',
      paragraphs: [
        'Both cluster unlabeled data automatically, but differ in cluster-shape assumptions and outlier handling.',
      ],
      bullets: [
        'k-means: Minimizes squared Euclidean distance to k centroids; ultra-fast, but requires specifying k up front, assumes spherical clusters, and is sensitive to outliers.',
        'DBSCAN: Connects density-reachable points within radius ε (≥ minPts); automatically discovers k, handles non-convex crescent shapes, and labels isolated anomalies as noise.',
      ],
      actions: [{ label: 'Open ML Unsupervised Lab', page: 'ml' }],
      followUps: ['PCA vs UMAP / t-SNE?', 'Random Forest vs GBDT?'],
    },
  },
  {
    keysA: ['fno', 'fourier neural operator'],
    keysB: ['meshgraphnets', 'deeponet'],
    reply: {
      headline: 'FNO vs DeepONet vs MeshGraphNets (Neural Operators)',
      sourceLabel: 'Comparison Guide (Lu 2021; Li 2021; Pfaff 2021)',
      paragraphs: [
        'All three predict full spatial PDE solution fields in milliseconds, tailored to different grid and geometry regimes.',
      ],
      bullets: [
        'FNO (Li 2021): Uses FFT convolutions O(n log n) on regular Cartesian grids; resolution-invariant (train on 64×64, zero-shot super-resolve 256×256) with 440–1,000× speedup.',
        'DeepONet (Lu 2021): Inner product of a Branch net (input function) and Trunk net (arbitrary continuous coordinates); excels with irregular sensor layouts.',
        'MeshGraphNets (Pfaff 2021): Dual-edge GNN over unstructured FEM mesh edges (E^M) + dynamic contact edges (E^W); accelerates complex CAD, large deformation, and adaptive remeshing by 11–289×.',
      ],
      actions: [{ label: 'Open Surrogate Lab', page: 'surrogate' }],
      followUps: ['Why does POD-ROM struggle with advection?', 'Co-Kriging vs MFMC?'],
    },
  },
];

function checkAppGuideIntentEn(norm: string): BotReply | null {
  if (
    norm.includes('how to use') ||
    norm.includes('getting started') ||
    norm.includes('where to start') ||
    norm.includes('app guide')
  ) {
    return {
      headline: 'How to Get the Most Out of MolSim Academy (3 Steps)',
      sourceLabel: 'App Guide',
      paragraphs: [
        'Pick any topic from the left sidebar, set your depth with the top Beginner / Intermediate / Advanced selector, and progress through Interactive Lab → Implementation Workflow → Deep Theory → Quiz.',
      ],
      bullets: [
        'New here? Open "App Guide" in the sidebar for 4 curated role-based learning paths.',
        'Test yourself: Use "Comprehensive Random Quiz" for custom multi-topic drills across all 200 questions.',
        'Handy toolbar tools: Global Search (Ctrl+K), PNG/CSV export, Study Notes, and JA/EN toggle work on every page.',
      ],
      actions: [
        { label: 'Open App Guide', page: 'guide' },
        { label: 'Open Random Quiz', page: 'quiz-hub' },
        { label: 'Open Method Selector', page: 'toolkit' },
      ],
      followUps: ['How to use random quiz?', 'Can I use this offline or on mobile?', 'Which simulation method should I choose?'],
    };
  }

  if (
    (norm.includes('quiz') || norm.includes('test') || norm.includes('drill')) &&
    (norm.includes('random') || norm.includes('how') || norm.includes('where') || norm.includes('all'))
  ) {
    return {
      headline: 'How to Use the Comprehensive Random Quiz (200 Questions)',
      sourceLabel: 'Quiz Hub Guide',
      paragraphs: [
        'Open "Comprehensive Random Quiz" in the Practice & Reference section of the sidebar to launch custom quizzes across all 14 topics and 200 questions.',
      ],
      bullets: [
        'Filter freely by difficulty (Beginner / Intermediate / Advanced) and any combination of the 14 topics.',
        'Choose question count (5 / 10 / 15 / 20 / All), shuffle choices, and prioritize missed or unattempted questions.',
        'Review per-topic and per-difficulty breakdowns afterward and retry missed items in one click.',
      ],
      actions: [{ label: 'Open Random Quiz', page: 'quiz-hub' }],
      followUps: ['How to use this app?', 'Can I use this offline or on mobile?'],
    };
  }

  if (
    norm.includes('offline') ||
    norm.includes('mobile') ||
    norm.includes('phone') ||
    norm.includes('iphone') ||
    norm.includes('android') ||
    norm.includes('pwa')
  ) {
    return {
      headline: 'Using MolSim Academy Offline & on Mobile (iPhone / Android)',
      sourceLabel: 'Mobile & Offline Guide',
      paragraphs: [
        'MolSim Academy supports both PWA offline caching (Service Worker) and standalone single-file HTML builds — math rendering, interactive labs, and this assistant run 100% offline with zero network calls.',
      ],
      bullets: [
        'iPhone (Safari): Tap Share (□↑) → "Add to Home Screen" for full-screen offline access.',
        'Android (Chrome): Tap menu (⋮) → "Install app / Add to Home screen".',
        'All progress, notes, and bookmarks stay strictly in your browser’s localStorage.',
      ],
      actions: [{ label: 'Open App Guide', page: 'guide' }],
      followUps: ['Can I export PNG or CSV?', 'How to use random quiz?'],
    };
  }

  if (
    norm.includes('png') ||
    norm.includes('csv') ||
    norm.includes('export') ||
    norm.includes('download') ||
    norm.includes('notes') ||
    norm.includes('bookmark')
  ) {
    return {
      headline: 'Exporting Charts (PNG), Data (CSV) & Study Notes',
      sourceLabel: 'Toolbar Feature Guide',
      paragraphs: [
        'Use the top-right toolbar buttons on any lab page to download high-resolution PNG snapshots, UTF-8 CSV telemetry/tables, or save personal study notes.',
      ],
      bullets: [
        'PNG button: Captures the active simulator Canvas or SVG chart at crisp resolution.',
        'CSV button: Exports live telemetry metrics, slider parameters, and visible tables.',
        'Notes / Review drawer: Store per-page notes, bookmarks, weak quiz items, and export/import JSON backups.',
      ],
      actions: [{ label: 'Open App Guide', page: 'guide' }],
      followUps: ['How to use random quiz?', 'Can I use this offline or on mobile?'],
    };
  }

  return null;
}

function checkMethodRecommendationEn(norm: string): BotReply | null {
  const isGoal =
    norm.includes('predict') ||
    norm.includes('calculate') ||
    norm.includes('compute') ||
    norm.includes('simulate') ||
    norm.includes('optimize') ||
    norm.includes('which method') ||
    norm.includes('choose') ||
    norm.includes('recommend') ||
    norm.includes('best for') ||
    norm.includes('how to model');

  if (
    norm.includes('solubility') ||
    norm.includes('activity coefficient') ||
    norm.includes('vle') ||
    norm.includes('lle') ||
    norm.includes('solvent screening')
  ) {
    return {
      headline: 'For Solubility, Solvent Screening & Phase Equilibria (VLE/LLE): Start with COSMO-RS / COSMO-SAC',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'Run a single quantum-chemical COSMO calculation per molecule, then predict activity coefficients γ, solubilities, and partition coefficients across arbitrary mixtures and temperatures orders of magnitude faster than MD.',
      ],
      bullets: [
        'Free open-source options: openCOSMO-RS and NIST COSMO-SAC (cCOSMO); industrial benchmark: BIOVIA COSMOtherm.',
        'For strongly cooperative dimers or stereospecific clusters, complement with explicit conformer ensembles or MD validation.',
      ],
      actions: [
        { label: 'Open COSMO-RS / SAC Lab', page: 'cosmo' },
        { label: 'Open Method Selector', page: 'toolkit' },
      ],
      followUps: ['COSMO-RS vs COSMO-SAC?', 'What is a σ-profile?'],
    };
  }

  if (
    isGoal &&
    (norm.includes('adsorption') || norm.includes('mof') || norm.includes('zeolite') || norm.includes('isotherm'))
  ) {
    return {
      headline: 'For Gas Adsorption Isotherms in MOFs / Zeolites: Use GCMC (Grand Canonical Monte Carlo)',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'Because gas diffusion inside nanopores is far slower than MD timescales, GCMC fixes temperature T, volume V, and chemical potential μ (pressure P) to equilibrate pore uptake directly via insertion/deletion moves.',
      ],
      bullets: [
        'Widely available in free OSS packages such as RASPA and Cassandra.',
        'Pair with MD when framework flexibility or pore diffusion coefficients are also needed.',
      ],
      actions: [
        { label: 'Open MC / GCMC Lab', page: 'mc' },
        { label: 'Browse Software Catalog', page: 'software' },
      ],
      followUps: ['Difference between MD and MC?', 'What is burn-in in MC?'],
    };
  }

  if (
    isGoal &&
    (norm.includes('reaction') || norm.includes('transition state') || norm.includes('barrier') || norm.includes('activation energy'))
  ) {
    return {
      headline: 'For Reaction Barriers & Transition States: Use DFT + CI-NEB or Metadynamics',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'Bond breaking/forming requires electronic structure (DFT or reactive MLIP). Use CI-NEB for exact 0 K 1st-order saddle points when endpoints are known, or WT-Metadynamics / Umbrella Sampling for finite-temperature free-energy surfaces.',
      ],
      bullets: [
        'Convert ΔG‡ to rate constants k(T) via Eyring Transition State Theory (TST).',
        'Feed DFT+TST elementary rates into Kinetic MC (kMC) for complex reaction networks over macroscopic times.',
      ],
      actions: [
        { label: 'Open NEB / MetaD Lab', page: 'neb' },
        { label: 'Open DFT Lab', page: 'dft' },
      ],
      followUps: ['CI-NEB vs Metadynamics?', 'DFT vs MLIP?'],
    };
  }

  if (
    isGoal &&
    (norm.includes('microwave') || norm.includes('heating') || norm.includes('reactor') || norm.includes('fluid flow') || norm.includes('heat transfer'))
  ) {
    return {
      headline: 'For Reactor-Scale Flow, Heat Transfer & Microwave Heating: Use Multiphysics FEM + Surrogates',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'Solve coupled Maxwell + heat transfer + Navier-Stokes PDEs using FEM/FVM (COMSOL Multiphysics, OpenFOAM, FEniCSx). For rapid multi-condition design optimization, build a surrogate (Co-Kriging / POD-ROM / MeshGraphNets) from FEM snapshots.',
      ],
      bullets: [
        'When complex permittivity ε*(T) or viscosity μ(T) varies strongly with T, use bidirectional coupling and resolve meshes to ≤ λ_m/10 plus wall boundary layers.',
        'Always verify candidate surrogate optima with a final high-fidelity FEM run.',
      ],
      actions: [
        { label: 'Open FEM (CFD & MW) Lab', page: 'fem' },
        { label: 'Open Surrogate Lab', page: 'surrogate' },
      ],
      followUps: ['PINN vs FEM?', 'Co-Kriging vs MFMC?'],
    };
  }

  if (
    isGoal &&
    (norm.includes('lipid') || norm.includes('membrane') || norm.includes('polymer') || norm.includes('self-assembly') || norm.includes('micelle'))
  ) {
    return {
      headline: 'For Lipid Membrane & Polymer Self-Assembly (100 nm, μs): Use Coarse-Grained MD (Martini 3 / DPD)',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'Grouping ~4 heavy atoms per bead smooths free-energy landscapes and permits Δt = 20–40 fs, unlocking microsecond mesoscale self-assembly 100–1000× beyond all-atom MD.',
      ],
      bullets: [
        'Use Martini 3 (Souza 2021) for biomembranes, proteins, and polymers; DPD (Groot & Warren 1997) for mesoscale hydrodynamics and phase separation.',
        'Use bottom-up MS-CG (Izvekov & Voth 2005) when exact structural fidelity to an all-atom reference is paramount.',
      ],
      actions: [{ label: 'Open CG-MD / DPD Lab', page: 'cgmd' }],
      followUps: ['What improved in Martini 3?', 'DPD Schmidt number caution?'],
    };
  }

  if (
    isGoal &&
    (norm.includes('small data') || norm.includes('formulation') || norm.includes('few experiments') || norm.includes('new material') || norm.includes('materials discovery'))
  ) {
    return {
      headline: 'For Small-Data Formulation & Materials Discovery: Use MI (Physical Descriptors + Active Learning)',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'With tens to hundreds of experimental data points, combine physically meaningful descriptors (COSMO σ-moments, RDKit, DFT) with regularized models (Ridge / GPR / RF), strict Scaffold or LOCO-CV, and Bayesian Active Learning (EI).',
      ],
      bullets: [
        'Lookman et al. (2019) found optimal BaTiO₃ piezoelectrics from 605,000 candidates starting with just 61 points (0.01%) using Expected Improvement.',
        'For inorganic crystals, screen synthesizability with convex-hull distance (E_hull ≤ 50–150 meV/atom) and crystal graphs (CGCNN).',
      ],
      actions: [
        { label: 'Open MI Lab', page: 'mi' },
        { label: 'Open ML Lab', page: 'ml' },
      ],
      followUps: ['Cross-validation & data leakage?', 'What is the E_hull threshold?'],
    };
  }

  if (
    norm.includes('which method') ||
    norm.includes('which simulation') ||
    norm.includes('how to choose')
  ) {
    return {
      headline: 'Not Sure Which Simulation Method to Use? Try the Interactive Method Selector',
      sourceLabel: 'Method Selection Guide',
      paragraphs: [
        'Your length/time scale and target observable determine the method: DFT for electrons & reactions, MD / MLIP for atomistic dynamics, MC / GCMC for adsorption & phase equilibria, COSMO-RS/SAC for liquid solubility, CG-MD for mesoscale self-assembly, FEM for continuum reactors, and Surrogates / PIML / MI for fast inverse design.',
      ],
      actions: [
        { label: 'Open Interactive Method Selector', page: 'toolkit' },
        { label: 'View Multiscale Overview', page: 'overview' },
      ],
      followUps: ['Predict solubility', 'Simulate gas adsorption in MOF', 'Optimize formulation with small data'],
    };
  }

  return null;
}

interface EnConceptDoc {
  id: string;
  title: string;
  keywords: string[];
  snippet: string;
  bullets: string[];
  page: PageId;
  badge: string;
}

const EN_CURATED_CONCEPTS: EnConceptDoc[] = [
  {
    id: 'en-gcmc',
    title: 'Grand Canonical Monte Carlo (GCMC, μVT Ensemble)',
    keywords: ['gcmc', 'grand canonical', 'insertion', 'deletion', 'adsorption', 'mof', 'zeolite'],
    snippet:
      'GCMC fixes chemical potential μ (fugacity/pressure), volume V, and temperature T, sampling particle insertion and deletion moves directly to compute gas adsorption isotherms in porous materials.',
    bullets: [
      'Bypasses slow nanopore diffusion that limits MD timescales.',
      'Requires equal proposal probabilities for insertion and deletion to satisfy detailed balance.',
      'Standard free software: RASPA, Cassandra, MCCCS Towhee.',
    ],
    page: 'mc',
    badge: 'MC / GCMC',
  },
  {
    id: 'en-md-2fs',
    title: 'Why All-Atom MD Uses Δt = 2 fs (and Why MD Explodes with NaN)',
    keywords: ['2fs', '2 fs', 'timestep', 'dt', 'nan', 'explode', 'explosion', 'blow up', 'lincs', 'shake'],
    snippet:
      'The fastest motion in all-atom systems is O–H / C–H bond stretching (~10 fs period). Velocity Verlet stability requires Δt ≤ ~1/10 of the shortest period: ≤ 1 fs unconstrained, or 2 fs when H-bonds are constrained with LINCS/SHAKE.',
    bullets: [
      'Common causes of NaN explosion: skipping Energy Minimization (steric clashes), Δt too large for unconstrained H-bonds, or bad topology/cutoff settings.',
      'Fix: Always run Steepest Descent EM until |F_max| < 1000 kJ/(mol·nm), enable H-bond constraints for Δt = 2 fs, and equilibrate NVT → NPT gently.',
    ],
    page: 'md',
    badge: 'MD Stability',
  },
  {
    id: 'en-sigma-profile',
    title: 'Reading a COSMO σ-Profile p(σ)',
    keywords: ['sigma', 'σ-profile', 'sigma-profile', 'screening charge', 'donor', 'acceptor'],
    snippet:
      'A σ-profile is the 1D histogram of surface area versus screening charge density σ (e/Å²) induced on a molecule inside an ideal conductor (ε = ∞). It compresses 3D quantum electrostatics into a fast thermodynamic fingerprint.',
    bullets: [
      'Sign convention alert: Negative σ (< -0.0084 e/Å²) reflects positive molecular H atoms (H-bond donors); positive σ (> +0.0084 e/Å²) reflects electronegative O/N lone pairs (H-bond acceptors).',
      'Center peak near σ ≈ 0 represents nonpolar hydrocarbon surfaces (e.g., n-hexane has a single sharp peak near 0).',
    ],
    page: 'cosmo',
    badge: 'COSMO-RS / SAC',
  },
  {
    id: 'en-cosmo-limits',
    title: 'Applicability Limits of COSMO-RS / COSMO-SAC',
    keywords: ['cosmo-rs', 'cosmo', 'limit', 'limitation', 'weakness', 'error', 'dimer'],
    snippet:
      'COSMO-RS achieves typical RMSE(ln γ) ≈ 0.3–0.5 across diverse organic mixtures, but loses accuracy when 3D steric/cooperative effects cannot be reduced to independent pairwise surface contacts.',
    bullets: [
      'Challenging cases: strong carboxylic acid dimers, steric-hindered chelates, dense ionic liquids with strong ion-pairing, and flexible molecules modeled with only a single conformer.',
      'Mitigation: Include multi-conformer Boltzmann ensembles, explicit associated dimer species when needed, and keep DFT functional/basis strictly consistent (e.g., BP86/def2-TZVP).',
    ],
    page: 'cosmo',
    badge: 'COSMO-RS / SAC',
  },
  {
    id: 'en-cv-leakage',
    title: 'Cross-Validation (CV) & Preventing Data Leakage',
    keywords: ['cross-validation', 'cross validation', 'cv', 'leakage', 'data leak', 'scaffold', 'groupkfold', 'pipeline', 'overfit'],
    snippet:
      'Data leakage happens whenever test-set information enters preprocessing or training (e.g., fitting StandardScaler before splitting, or letting near-duplicate molecules appear in both train and test).',
    bullets: [
      'Always wrap scaling, imputation, and feature selection inside a scikit-learn Pipeline fit strictly per training fold.',
      'Use Scaffold Split (molecules), GroupKFold (experimental batches), or LOCO-CV (novel crystal clusters) instead of naive random splitting.',
    ],
    page: 'ml',
    badge: 'ML Best Practice',
  },
  {
    id: 'en-extrapolation',
    title: 'Which Regression Models Can Extrapolate Outside Training Data?',
    keywords: ['extrapolate', 'extrapolation', 'tree', 'linear', 'gpr', 'applicability domain'],
    snippet:
      'Decision-tree ensembles (Random Forest, XGBoost, LightGBM) output piecewise-constant averages and cannot extrapolate linear trends outside the training range.',
    bullets: [
      'Linear / Ridge / Lasso and physics-informed models (PIML / symbolic SISSO) can extrapolate smooth monotonic trends when the underlying law holds.',
      'Gaussian Process Regression (GPR) reverts toward its prior mean far from data while inflating predictive uncertainty σ(x), alerting you automatically that you left the Applicability Domain.',
    ],
    page: 'ml',
    badge: 'ML Regression',
  },
  {
    id: 'en-pinn-pathology',
    title: 'Gradient Flow Pathology in PINNs (Wang et al., 2021)',
    keywords: ['gradient flow', 'pathology', 'pinn', 'wang', 'hard bc', 'lagaris', 'weighting'],
    snippet:
      'In vanilla fixed-weight PINNs, PDE residual loss gradients |∇L_PDE| can overwhelm boundary/initial-condition gradients |∇L_BC| by 10²–10⁴×, causing the network to ignore boundary conditions and stall at 15–30% error.',
    bullets: [
      'Remedy 1 (Wang et al., 2021): Learning-rate annealing adaptive weights λ̂ = max|∇L_r| / mean|∇L_b| + modified MLP architecture (50–100× error reduction).',
      'Remedy 2 (Lagaris et al., 1998): Hard boundary trial functions Ψ_t(x) = A(x) + D(x)N(x;θ) satisfy BCs identically by construction.',
    ],
    page: 'piml',
    badge: 'PIML / PINNs',
  },
  {
    id: 'en-adamw',
    title: 'AdamW vs Adam & ResNet Residual Connections',
    keywords: ['adamw', 'weight decay', 'resnet', 'residual', 'skip connection', 'vanishing gradient'],
    snippet:
      'AdamW (Loshchilov & Hutter, 2019) decouples L2 weight decay from Adam’s adaptive variance scaling, yielding far better generalization in Transformers and GNNs. ResNet skip connections y = x + F(x) preserve gradient flow in deep networks.',
    bullets: [
      'In standard Adam, L2 regularization gets distorted by the adaptive denominator √v_t; AdamW applies decay directly to weights.',
      'Residual connections prevent vanishing gradients and degradation as network depth grows.',
    ],
    page: 'ml',
    badge: 'Deep Learning',
  },
  {
    id: 'en-fire',
    title: 'FIRE Optimizer (Fast Inertial Relaxation Engine, Bitzek et al., 2006)',
    keywords: ['fire', 'inertial', 'relaxation', 'bitzek', 'neb optimizer'],
    snippet:
      'FIRE is a damped molecular-dynamics-inspired optimizer widely favored for atomistic structural relaxation and CI-NEB because it handles steep forces and non-quadratic landscapes robustly without fragile line searches.',
    bullets: [
      'Accelerates along consistent downhill directions and immediately resets velocity whenever power P = F·v < 0 (overshoot).',
      'Standard choice in VASP VTST (IOPT=7), ASE, and LAMMPS for NEB and large-cell relaxations.',
    ],
    page: 'math',
    badge: 'Optimization',
  },
  {
    id: 'en-sa',
    title: 'Simulated Annealing (SA) for Multimodal Global Optimization',
    keywords: ['simulated annealing', 'sa', 'multimodal', 'global optimization', 'local minima', 'cooling'],
    snippet:
      'Simulated Annealing escapes local minima on rugged multimodal landscapes by probabilistically accepting uphill moves with Metropolis probability exp(-ΔE / k_B T) while gradually lowering temperature T.',
    bullets: [
      'High initial T explores globally across barriers; slow logarithmic/geometric cooling settles into deep global minima.',
      'Pairs well with local BFGS/FIRE polishing at the end.',
    ],
    page: 'math',
    badge: 'Global Optimization',
  },
  {
    id: 'en-umlip',
    title: 'Universal Foundation MLIPs (uMLIP: MACE-MP, CHGNet, MatterSim, PFP)',
    keywords: ['umlip', 'universal', 'foundation', 'mace', 'nequip', 'allegro', 'chgnet', 'pfp'],
    snippet:
      'Universal MLIPs are E(3)-equivariant or graph potentials pretrained across massive DFT databases (e.g., Materials Project trajectories covering 70–89 elements) that work out of the box or with tiny fine-tuning datasets.',
    bullets: [
      'MACE combines higher-order many-body equivariant messages for fast, data-efficient accuracy; NequIP/Allegro scale to millions of atoms in LAMMPS.',
      'Caution: Foundation models can show slight systematic softening on rare chemistries — always benchmark or fine-tune with a handful of target DFT frames.',
    ],
    page: 'mlip',
    badge: 'MLIP',
  },
  {
    id: 'en-pbe-b3lyp',
    title: 'PBE (GGA) vs B3LYP / HSE06 (Hybrid Functionals)',
    keywords: ['pbe', 'b3lyp', 'hse06', 'gga', 'hybrid', 'band gap', 'jacob', 'functional', 'kohn-sham'],
    snippet:
      'PBE (Perdew-Burke-Ernzerhof, 1996) is a fast non-empirical GGA standard for periodic solids, whereas B3LYP and HSE06 mix exact Hartree-Fock exchange to dramatically improve molecular thermochemistry and semiconductor band gaps.',
    bullets: [
      'Plain PBE underestimates semiconductor band gaps by ~40–50% (self-interaction error) and omits London dispersion (add DFT-D3/D4).',
      'HSE06 screens exact exchange for accurate solid-state band gaps; B3LYP+D3 is a classic molecular chemistry workhorse.',
    ],
    page: 'dft',
    badge: 'DFT Functionals',
  },
  {
    id: 'en-eyring',
    title: 'Eyring Transition State Theory (TST, 1935)',
    keywords: ['eyring', 'tst', 'transition state theory', 'rate constant', 'arrhenius', 'imaginary frequency'],
    snippet:
      'Eyring’s equation k(T) = κ (k_B T / h) exp(-ΔG‡ / k_B T) links the computed activation free energy ΔG‡ of a verified 1st-order saddle point (exactly 1 imaginary Hessian frequency) to the macroscopic reaction rate constant.',
    bullets: [
      'Exponential sensitivity: just 0.06 eV (~1.4 kcal/mol) of barrier error shifts k(300 K) by a factor of 10.',
      'Always confirm exactly 1 imaginary frequency along the reaction coordinate and verify endpoints via IRC.',
    ],
    page: 'neb',
    badge: 'Reaction Kinetics',
  },
  {
    id: 'en-wtmetad',
    title: 'Checking Convergence in Well-Tempered Metadynamics (WT-MetaD)',
    keywords: ['wt-metad', 'well-tempered', 'bias factor', 'convergence', 'fes', 'collective variable'],
    snippet:
      'In WT-MetaD (Barducci 2008; Bussi & Laio 2020), Gaussian hill heights decay exponentially so the bias converges smoothly to -(1 - 1/γ) F(s).',
    bullets: [
      'Convergence checklist: (1) Hill heights decay toward zero, (2) CVs diffuse back and forth across barriers multiple times (recrossings), and (3) free-energy differences ΔF(t) plateau over time.',
      'Missing a slow orthogonal degree of freedom causes hysteresis — inspect trajectory recrossings carefully.',
    ],
    page: 'neb',
    badge: 'Enhanced Sampling',
  },
  {
    id: 'en-pod-advection',
    title: 'Why POD-ROM Struggles with Advection-Dominated PDEs',
    keywords: ['pod', 'pod-rom', 'rom', 'advection', 'kolmogorov', 'n-width', 'svd'],
    snippet:
      'POD-ROM projects PDEs onto a low-rank linear SVD subspace. While diffusion problems have rapidly decaying singular values, moving shocks or waves (advection) exhibit slow Kolmogorov n-width decay, requiring huge numbers of linear modes.',
    bullets: [
      'For smooth diffusive/elliptic fields, 8–15 POD modes capture > 99.9% energy with 10³× speedup.',
      'For strong advection or moving fronts, consider nonlinear autoencoder ROMs, shifted POD, or neural operators (FNO / MeshGraphNets).',
    ],
    page: 'surrogate',
    badge: 'Surrogate / ROM',
  },
  {
    id: 'en-ego',
    title: 'EGO (Efficient Global Optimization, Jones et al., 1998)',
    keywords: ['ego', 'expected improvement', 'ei', 'bayesian optimization', 'kriging', 'infill'],
    snippet:
      'EGO fits a Kriging (Gaussian Process) surrogate to initial space-filling samples (LHS) and iteratively picks the next expensive simulation by maximizing Expected Improvement (EI), balancing predicted performance and uncertainty σ(x).',
    bullets: [
      'Finds global optima in far fewer high-fidelity FEM/DFT evaluations than grid or random search.',
      'Always confirm the final candidate with a real high-fidelity simulation to rule out false optima.',
    ],
    page: 'surrogate',
    badge: 'Surrogate / BO',
  },
  {
    id: 'en-pca-umap',
    title: 'PCA vs UMAP / t-SNE (Dimensionality Reduction)',
    keywords: ['pca', 'umap', 't-sne', 'tsne', 'dimensionality reduction'],
    snippet:
      'PCA is a linear, deterministic orthogonal projection preserving global variance (great for preprocessing and explained-variance analysis), whereas t-SNE and UMAP are nonlinear embeddings preserving local neighborhood clusters for visualization.',
    bullets: [
      'Use PCA for lossless-like linear compression, interpretability (loadings), and projecting new test points cleanly.',
      'Use UMAP / t-SNE for visualizing complex chemical or conformational clusters — avoid over-interpreting global distances in t-SNE.',
    ],
    page: 'ml',
    badge: 'Unsupervised ML',
  },
  {
    id: 'en-wang-landau',
    title: 'Wang-Landau Monte Carlo (2001)',
    keywords: ['wang-landau', 'wang landau', 'density of states', 'flat histogram'],
    snippet:
      'Wang-Landau MC directly estimates the density of states g(E) by performing a random walk that produces a flat energy histogram, dynamically updating ln g(E) += ln f and shrinking modification factor f → 1.',
    bullets: [
      'Overcomes severe free-energy barriers and critical slowing down at first-order phase transitions.',
      'Once g(E) is obtained, thermodynamic properties (free energy, heat capacity, entropy) follow at ANY temperature from a single run.',
    ],
    page: 'mc',
    badge: 'Advanced MC',
  },
  {
    id: 'en-cgcnn',
    title: 'CGCNN (Crystal Graph Convolutional Neural Networks, Xie & Grossman 2018)',
    keywords: ['cgcnn', 'crystal graph', 'mpnn', 'polymorph'],
    snippet:
      'CGCNN represents periodic crystals as multi-edge graphs (atoms as nodes, neighbor distances as edges) and applies graph convolutions to predict formation energy (~0.039 eV/atom MAE), band gap, and elastic moduli directly from 3D structure.',
    bullets: [
      'Unlike composition-only descriptors, CGCNN cleanly distinguishes crystal polymorphs (e.g., anatase vs rutile TiO₂).',
      'Always evaluate discovery performance with LOCO-CV rather than naive random splits.',
    ],
    page: 'mi',
    badge: 'Materials Informatics',
  },
  {
    id: 'en-ehull',
    title: 'Energy Above Convex Hull (E_hull) Synthesizability Criterion',
    keywords: ['ehull', 'e_hull', 'convex hull', 'metastable', 'synthesizable', 'stability'],
    snippet:
      'E_hull measures a crystal’s energy above the competing ground-state phase diagram hull. E_hull = 0 means thermodynamically stable; E_hull ≤ 50–150 meV/atom is the practical metastability window for synthesizable inorganic compounds.',
    bullets: [
      'Filtering MI candidates by E_hull prevents proposing high-scoring hypothetical crystals that immediately decompose in the lab.',
      'Requires consistent DFT GGA/GGA+U compatibility corrections (e.g., MaterialsProject2020Compatibility).',
    ],
    page: 'mi',
    badge: 'Materials Informatics',
  },
  {
    id: 'en-sindy',
    title: 'SINDy (Sparse Identification of Nonlinear Dynamics) & Noise Robustness',
    keywords: ['sindy', 'sparse', 'equation discovery', 'stlsq', 'brunton', 'noise'],
    snippet:
      'SINDy (Brunton et al., 2016) discovers compact governing ODE/PDE equations ẋ = Θ(x)Ξ from trajectory data via Sequentially Thresholded Least Squares (STLSQ) over a library of candidate functions.',
    bullets: [
      'Key pitfall: Naive finite differences amplify measurement noise in ẋ, corrupting sparse recovery.',
      'Remedies: Use Total Variation Regularized Differentiation (TVDiff), Savitzky-Golay smoothing, or Weak-Form SINDy (integrating against smooth test functions).',
    ],
    page: 'piml',
    badge: 'PIML / SINDy',
  },
  {
    id: 'en-hnn',
    title: 'Hamiltonian Neural Networks (HNN, Greydanus et al., 2019)',
    keywords: ['hnn', 'hamiltonian', 'symplectic', 'energy conservation', 'greydanus'],
    snippet:
      'Instead of predicting derivatives directly, an HNN outputs a scalar Hamiltonian H_θ(q, p) and computes dynamics via Hamilton’s equations dq/dt = ∂H/∂p, dp/dt = -∂H/∂q — enforcing exact energy conservation structurally.',
    bullets: [
      'Eliminates the long-horizon energy drift / inward spiraling seen in standard MLPs.',
      'Caution: Pure HNNs assume conservative mechanics; use dissipative extensions (e.g., D-HNN / port-Hamiltonian) when friction or external forcing is present.',
    ],
    page: 'piml',
    badge: 'PIML / HNN',
  },
  {
    id: 'en-martini3',
    title: 'Key Improvements in Martini 3 (Souza et al., 2021)',
    keywords: ['martini', 'martini 3', 'martini3', 'over-stickiness', 'coarse-grained', 'bead'],
    snippet:
      'Martini 3 resolved the well-known protein–protein over-aggregation ("over-stickiness") of Martini 2 by rebalancing interaction matrices and introducing finer Small (S) and Tiny (T) bead sizes alongside Regular (R) beads.',
    bullets: [
      'Enables accurate packing of aromatic rings, small-molecule ligands, and water–solute interactions at ~10× fewer degrees of freedom.',
      'Keep Δt ≤ 20 fs and apply ~4× time-scale calibration when comparing CG kinetics to experiment.',
    ],
    page: 'cgmd',
    badge: 'Coarse-Grained MD',
  },
  {
    id: 'en-dpd',
    title: 'DPD (Dissipative Particle Dynamics) & the Schmidt Number Caution',
    keywords: ['dpd', 'schmidt', 'groot', 'warren', 'flory-huggins', 'chi'],
    snippet:
      'DPD (Groot & Warren, 1997) uses soft repulsive beads plus pairwise conservative, dissipative, and random forces that strictly conserve local momentum (reproducing mesoscale hydrodynamics) and map to Flory-Huggins χ via Δa_ij = 3.27 χ.',
    bullets: [
      'Schmidt number caution: Standard soft DPD fluids have a low Schmidt number (Sc ~ 1, gas-like momentum vs mass diffusion) instead of water-like Sc ~ 10³.',
      'When accurate liquid hydrodynamic scaling matters, increase friction γ or modify the dissipative weight exponent.',
    ],
    page: 'cgmd',
    badge: 'CG-MD / DPD',
  },
  {
    id: 'en-kkt',
    title: 'KKT Conditions & Complementary Slackness in Constrained Optimization',
    keywords: ['kkt', 'karush', 'kuhn', 'tucker', 'complementary', 'slackness', 'lagrange'],
    snippet:
      'The Karush–Kuhn–Tucker (KKT) conditions generalize Lagrange multipliers to inequality constraints g_i(x) ≤ 0 via stationarity, primal/dual feasibility, and complementary slackness μ_i g_i(x) = 0.',
    bullets: [
      'Complementary slackness means each inequality is either active on the boundary (g_i = 0, μ_i ≥ 0) or inactive inside the feasible region (g_i < 0, μ_i = 0).',
      'Directly underpins SVM support vectors (only active margin points have α_i > 0) and constrained engineering optimization.',
    ],
    page: 'math',
    badge: 'Optimization Math',
  },
  {
    id: 'en-burnin',
    title: 'Burn-in (Equilibration Discard) & Block Averaging in MC / MD',
    keywords: ['burn-in', 'burnin', 'equilibration', 'autocorrelation', 'block average', 'ergodicity'],
    snippet:
      'Burn-in discards the initial non-equilibrium ramp-up before collecting ensemble averages, while Flyvbjerg-Petersen block averaging accounts for autocorrelation time τ_int to compute honest error bars.',
    bullets: [
      'Effective independent sample size is N_eff = N / (1 + 2 τ_int); naive σ/√N severely underestimates uncertainty.',
      'Verify ergodicity by confirming convergence from different initial seeds or empty vs filled starting states.',
    ],
    page: 'mc',
    badge: 'Statistical Mechanics',
  },
  {
    id: 'en-mw-fem',
    title: 'Coupled Microwave Heating FEM (Electromagnetics + Heat Transfer + CFD)',
    keywords: ['microwave', 'dielectric', 'hotspot', 'thermal runaway', 'penetration depth', 'maxwell'],
    snippet:
      'Microwave reactor FEM couples frequency-domain Maxwell equations (2.45 GHz) with transient heat transfer and fluid flow through dielectric loss heat generation Q_e = π f ε₀ ε"(T) |E|².',
    bullets: [
      'Resolve mesh size inside high-permittivity solvents (e.g., water λ_m ≈ 1.4 cm) to h ≤ λ_m/10 to avoid severe standing-wave errors.',
      'Capture temperature-dependent ε"(T) when predicting localized hotspots and thermal runaway.',
    ],
    page: 'fem',
    badge: 'Multiphysics FEM',
  },
];

let CACHED_DOCS_EN: KnowledgeDoc[] | null = null;

function buildKnowledgeDocsEn(): KnowledgeDoc[] {
  if (CACHED_DOCS_EN) return CACHED_DOCS_EN;
  const docs: KnowledgeDoc[] = [];

  // 1. Curated English Concept Docs
  for (const c of EN_CURATED_CONCEPTS) {
    const text = `${c.title} ${c.keywords.join(' ')} ${c.snippet} ${c.bullets.join(' ')}`;
    docs.push({
      id: c.id,
      kind: 'theory',
      title: c.title,
      text,
      snippet: c.snippet,
      bullets: c.bullets,
      page: c.page,
      pageLabel: `Open ${PAGE_LABELS_EN[c.page]}`,
      badge: c.badge,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(`${c.title} ${c.keywords.join(' ')}`),
    });
  }

  // 2. Troubleshooting Items (native English fields)
  for (const ts of TROUBLESHOOTING_ITEMS) {
    const text = `${ts.domainEn} ${ts.symptomEn} ${ts.causeEn} ${ts.solutionEn}`;
    docs.push({
      id: `ts-en-${ts.id}`,
      kind: 'troubleshoot',
      title: `Troubleshooting (${ts.domainEn}): ${ts.symptomEn}`,
      text,
      snippet: `Root Cause: ${ts.causeEn}`,
      bullets: [`Fix: ${ts.solutionEn}`],
      page: ts.targetPage,
      pageLabel: `Open ${PAGE_LABELS_EN[ts.targetPage]}`,
      badge: `Troubleshooting • ${ts.domainEn}`,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(text),
    });
  }

  // 3. Software Catalog (native English fields)
  for (const sw of SOFTWARE_CATALOG) {
    const tierLbl =
      sw.tier === 'free-oss' ? 'Free OSS' : sw.tier === 'academic-free' ? 'Academic Free' : 'Commercial';
    const domEn = SOFTWARE_DOMAIN_EN[sw.domain] || sw.domain;
    const swName = sw.nameEn || sw.name;
    const text = `${swName} ${domEn} ${tierLbl} ${sw.licenseNoteEn} ${sw.strengthsEn} ${sw.typicalUseEn}`;
    docs.push({
      id: `sw-en-${sw.id}`,
      kind: 'software',
      title: `${swName} (${domEn} / ${tierLbl})`,
      text,
      snippet: sw.strengthsEn,
      bullets: [`License: ${sw.licenseNoteEn}`, `Typical Use: ${sw.typicalUseEn}`],
      page: 'software',
      pageLabel: 'Open Software Catalog',
      badge: tierLbl,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(text),
    });
  }

  // 4. References (114 papers — all titles, authors, venues, accessLabels are in English)
  for (const ref of OA_REFERENCES) {
    const topicLabels = ref.topics.map((tp) => PAGE_LABELS_EN[tp] || tp).join(', ');
    const text = `${ref.authors} ${ref.year} ${ref.title} ${ref.venue} ${ref.accessLabel} ${ref.topics.join(' ')} ${topicLabels}`;
    docs.push({
      id: `ref-en-${ref.id}`,
      kind: 'reference',
      title: `${ref.authors} (${ref.year}) — ${ref.title}`,
      text,
      snippet: `Published in ${ref.venue}. Topics: ${topicLabels}.`,
      bullets: [`Access: ${ref.accessLabel}`],
      page: 'references',
      pageLabel: 'Open References (114 Papers)',
      badge: ref.accessLabel,
      searchNorm: normalizeText(text),
      bigrams: makeBigrams(`${ref.authors} ${ref.title} ${ref.topics.join(' ')}`),
    });
  }

  CACHED_DOCS_EN = docs;
  return docs;
}

function askLocalChatbotEn(rawQuery: string): BotReply {
  const query = rawQuery.trim();
  const norm = normalizeText(query);

  if (!norm) {
    return {
      headline: 'Ask me anything about multiscale simulation!',
      sourceLabel: 'MolSim Local Study Assistant',
      paragraphs: [
        'Ask about method comparisons ("MD vs MC", "PINN vs FEM"), troubleshooting ("DFT SCF not converging"), free software, solubility prediction, or classic papers.',
      ],
      actions: [{ label: 'Open App Guide', page: 'guide' }],
      followUps: ['Difference between MD and MC?', 'Predict solubility', 'DFT SCF not converging'],
    };
  }

  // 1. App guide / meta intents
  const appGuide = checkAppGuideIntentEn(norm);
  if (appGuide) return appGuide;

  // 2. Side-by-side comparison intents
  const isCompare =
    norm.includes('difference') ||
    norm.includes('diff') ||
    norm.includes('compare') ||
    norm.includes('comparison') ||
    norm.includes('versus') ||
    hasEnKeyword(norm, 'vs') ||
    norm.includes('between') ||
    norm.includes('when to use');
  if (isCompare) {
    for (const cmp of CURATED_COMPARISONS_EN) {
      const hitA = cmp.keysA.some((k) => hasEnKeyword(norm, k));
      const hitB = cmp.keysB.some((k) => hasEnKeyword(norm, k));
      if (hitA && hitB) return cmp.reply;
    }
  }

  // 3. Method recommendation intents
  const rec = checkMethodRecommendationEn(norm);
  if (rec) return rec;

  // 3.5. Dedicated English Software Finder
  const wantsSoftwareDirect =
    norm.includes('software') ||
    norm.includes('tool') ||
    norm.includes('package') ||
    norm.includes('library') ||
    norm.includes('program') ||
    norm.includes('code') ||
    norm.includes('open source') ||
    hasEnKeyword(norm, 'oss');
  if (wantsSoftwareDirect) {
    const wantsFree =
      norm.includes('free') || norm.includes('open source') || norm.includes('open-source') || hasEnKeyword(norm, 'oss');
    const wantsPaid = norm.includes('paid') || norm.includes('commercial');
    const domainFilter: Record<string, string[]> = {
      MD: ['md', 'molecular dynamics', 'gromacs', 'lammps', 'openmm'],
      DFT: ['dft', 'density functional', 'quantum', 'vasp', 'orca', 'espresso'],
      'COSMO-RS / SAC': ['cosmo', 'solubility', 'activity'],
      MC: ['mc', 'monte carlo', 'gcmc', 'raspa'],
      MLIP: ['mlip', 'interatomic potential', 'mace', 'nequip', 'deepmd'],
      'FEM / CFD / 電磁波': ['fem', 'finite element', 'cfd', 'microwave', 'electromagnetic', 'comsol', 'openfoam', 'fenics'],
      '機械学習 / MI / サロゲート': ['ml', 'machine learning', 'mi', 'surrogate', 'pinn', 'deepxde', 'optuna', 'scikit'],
    };
    const matchedDomains = Object.entries(domainFilter)
      .filter(([, keys]) => keys.some((k) => hasEnKeyword(norm, k)))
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
      const tierTag =
        wantsFree && !wantsPaid
          ? 'Free (OSS / Academic Free)'
          : wantsPaid && !wantsFree
          ? 'Commercial'
          : 'Free & Commercial';
      const domTitle =
        matchedDomains.length > 0
          ? matchedDomains.map((d) => SOFTWARE_DOMAIN_EN[d as keyof typeof SOFTWARE_DOMAIN_EN] || d).join(' / ')
          : 'Multiscale Simulation';
      const domShort =
        matchedDomains.length > 0
          ? SOFTWARE_DOMAIN_EN[matchedDomains[0] as keyof typeof SOFTWARE_DOMAIN_EN] || matchedDomains[0]
          : 'MD';
      return {
        headline: `Top ${tierTag} Software for ${domTitle} (${hits.length} entries)`,
        sourceLabel: 'Software Catalog',
        paragraphs: [
          'Here are representative tools matching your criteria. Open the Software Catalog to compare license notes, typical uses, and official links side by side.',
        ],
        bullets: hits.slice(0, 5).map((sw) => {
          const t = sw.tier === 'free-oss' ? 'Free OSS' : sw.tier === 'academic-free' ? 'Academic Free' : 'Commercial';
          return `[${t}] ${sw.nameEn || sw.name}: ${sw.strengthsEn}`;
        }),
        actions: [{ label: 'Open Full Software Catalog', page: 'software' }],
        followUps: [
          wantsFree ? `Commercial ${domShort} software?` : `Free ${domShort} software?`,
          'Which simulation method should I choose?',
        ],
      };
    }
  }

  // 4. Hybrid Scoring over English Knowledge Base
  const docs = buildKnowledgeDocsEn();
  const rawTokens = norm
    .replace(/[?!.,()[\]"'/:;]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !EN_STOP_WORDS.has(t));
  const qBigrams = makeBigrams(rawTokens.join(' '));

  const wantsTroubleshoot =
    norm.includes('converg') ||
    norm.includes('diverg') ||
    norm.includes('error') ||
    norm.includes('explod') ||
    norm.includes('blow') ||
    norm.includes('crash') ||
    hasEnKeyword(norm, 'nan') ||
    norm.includes('fail') ||
    norm.includes('stall') ||
    norm.includes('overfit') ||
    norm.includes('leak');
  const wantsSoftware =
    norm.includes('software') ||
    norm.includes('free') ||
    norm.includes('commercial') ||
    hasEnKeyword(norm, 'oss') ||
    norm.includes('library') ||
    norm.includes('tool');
  const wantsRef =
    norm.includes('paper') ||
    norm.includes('reference') ||
    norm.includes('citation') ||
    norm.includes('literature') ||
    norm.includes('pdf');

  const scored = docs
    .map((doc) => {
      let score = 0;
      const titleNorm = normalizeText(doc.title);

      if (rawTokens.length > 0) {
        const joined = rawTokens.join(' ');
        if (joined.length >= 3 && titleNorm.includes(joined)) score += 32;
        else if (joined.length >= 4 && doc.searchNorm.includes(joined)) score += 14;
      }

      for (const tk of rawTokens) {
        if (hasEnKeyword(titleNorm, tk)) score += 12;
        else if (hasEnKeyword(doc.searchNorm, tk)) score += 4.5;
      }

      if (qBigrams.size > 0) {
        let overlap = 0;
        for (const bg of qBigrams) {
          if (doc.bigrams.has(bg)) overlap++;
        }
        score += (overlap / Math.sqrt(qBigrams.size + 1)) * 5.0;
      }

      if (wantsTroubleshoot && doc.kind === 'troubleshoot') score *= 1.95;
      if (wantsSoftware && doc.kind === 'software') score *= 2.0;
      if (wantsRef && doc.kind === 'reference') score *= 2.1;
      if (!wantsSoftware && !wantsRef && doc.kind === 'theory') score *= 1.25;

      return { doc, score };
    })
    .filter((x) => x.score >= 7.0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      headline: `No exact match found for "${query}"`,
      sourceLabel: 'Offline Knowledge Base Search',
      paragraphs: [
        'This offline assistant searches built-in concept guides, troubleshooting diagnostics, software catalog, and 114 open-access references. Try shorter keywords such as "MD vs MC", "Predict solubility", "DFT SCF", "CGCNN", "EGO", or "Free FEM software".',
      ],
      actions: [
        { label: 'Search Glossary', page: 'glossary' },
        { label: 'Open Method Selector', page: 'toolkit' },
        { label: 'Open App Guide', page: 'guide' },
      ],
      followUps: ['Difference between MD and MC?', 'Free DFT software?', 'Cross-validation & data leakage?'],
    };
  }

  const top = scored[0].doc;
  const secondary = scored
    .slice(1, 5)
    .filter((x) => x.doc.id !== top.id && x.score >= scored[0].score * 0.55)
    .slice(0, 3);

  const kindNamesEn: Record<KnowledgeDoc['kind'], string> = {
    glossary: 'Glossary',
    theory: 'Concept Guide',
    troubleshoot: 'Troubleshooting Diagnostics',
    software: 'Software Catalog',
    reference: 'References (114 Papers)',
    history: 'History Timeline',
  };

  const bullets: string[] = [];
  if (top.bullets && top.bullets.length > 0) {
    bullets.push(...top.bullets.slice(0, 2));
  }
  for (const s of secondary) {
    const tag = s.doc.badge ? `[${s.doc.badge}] ` : '';
    const shortSnip =
      s.doc.snippet.length > 115 ? s.doc.snippet.slice(0, 115) + '…' : s.doc.snippet;
    bullets.push(`${tag}${s.doc.title}: ${shortSnip}`);
  }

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
    followUps.push('Free MD software?', 'Which simulation method should I choose?');
  } else if (top.kind === 'troubleshoot') {
    followUps.push('Why does MD explode with NaN?', 'Cross-validation & data leakage?');
  } else if (top.kind === 'reference') {
    followUps.push('DFT vs MLIP?', 'PINN vs FEM?');
  } else {
    followUps.push(
      top.page === 'ml' ? 'L1 vs L2 regularization?' : 'Key MLIP papers?',
      'Free MD software?'
    );
  }

  return {
    headline: top.title,
    sourceLabel: `${kindNamesEn[top.kind]}${top.badge ? ` (${top.badge})` : ''}`,
    paragraphs: [top.snippet],
    bullets: bullets.slice(0, 4),
    actions,
    followUps,
  };
}
