import React, { useMemo, useState } from 'react';
import {
  Compass,
  Code2,
  AlertTriangle,
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  Search,
  GitBranch,
  ClipboardCheck,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
import { PageId } from '../types';
import { CODE_TEMPLATES, TROUBLESHOOTING_ITEMS, TROUBLESHOOT_DOMAIN_EN } from '../data/toolkitData';
import { LAB_WORKSHEETS } from '../data/labWorksheetsData';
import { EXP_VALIDATION_ROWS } from '../data/expValidationData';
import { GlossaryScope } from '../components/GlossaryContext';
import { MultiscaleProjectWorkshop } from '../components/MultiscaleProjectWorkshop';
import { useLanguage } from '../i18n/LanguageContext';

type ToolkitTab = 'wizard' | 'worksheets' | 'validation' | 'project' | 'troubleshoot' | 'templates';

interface ToolkitPageProps {
  onNavigate: (page: PageId) => void;
  initialTab?: ToolkitTab;
}

type GoalKey =
  | 'solubility'
  | 'reaction'
  | 'transport'
  | 'adsorption'
  | 'microwave-reactor'
  | 'experimental-opt';
type BudgetKey = 'free' | 'commercial-ok';

interface WizardAdvice {
  primaryMethod: string;
  primaryMethodEn: string;
  multiscaleChain: string;
  multiscaleChainEn: string;
  softwareFree: string;
  softwareFreeEn: string;
  softwareCommercial: string;
  softwareCommercialEn: string;
  keyPitfall: string;
  keyPitfallEn: string;
  recommendedPages: { id: PageId; label: string; labelEn: string }[];
}

const WIZARD_RECIPES: Record<GoalKey, WizardAdvice> = {
  solubility: {
    primaryMethod: 'COSMO-RS / COSMO-SAC（量子化学＋統計熱力学）',
    primaryMethodEn: 'COSMO-RS / COSMO-SAC (Quantum Chemistry + Statistical Thermodynamics)',
    multiscaleChain: 'DFT(COSMO) で表面電荷 σ を1回計算 → COSMO-RS / SAC で任意溶媒・温度の活量係数・溶解度を数秒で網羅予測 → 必要なら ML で実験補正',
    multiscaleChainEn: 'Compute surface charge σ once via DFT(COSMO) → screen activity coefficients & solubility across arbitrary solvents/temperatures in seconds with COSMO-RS/SAC → optionally calibrate against experiment with ML',
    softwareFree: 'ORCA（学術無償） + openCOSMO-RS または NIST COSMO-SAC (cCOSMO)',
    softwareFreeEn: 'ORCA (academic free) + openCOSMO-RS or NIST COSMO-SAC (cCOSMO)',
    softwareCommercial: 'BIOVIA COSMOtherm / AMS COSMO-RS / Aspen Plus',
    softwareCommercialEn: 'BIOVIA COSMOtherm / AMS COSMO-RS / Aspen Plus',
    keyPitfall: '柔軟分子は必ず複数コンフォーマーをボルツマン平均し、DFT 汎関数（BP86 等）をパラメータセットと統一してください。',
    keyPitfallEn: 'Always Boltzmann-average multiple conformers for flexible molecules and keep the DFT functional (e.g., BP86) strictly matched to the COSMO parameterization.',
    recommendedPages: [
      { id: 'cosmo', label: 'COSMO-RS / SAC ラボ', labelEn: 'COSMO-RS / SAC Lab' },
      { id: 'dft', label: 'DFT ラボ', labelEn: 'DFT Lab' },
    ],
  },
  reaction: {
    primaryMethod: 'DFT（遷移状態計算） ＋ MLIP（大規模反応ダイナミクス）',
    primaryMethodEn: 'DFT (Transition-State Search) + MLIP (Large-Scale Reactive Dynamics)',
    multiscaleChain: '小モデルで DFT により反応経路・活性化障壁を精密計算 → 溶媒・多分子反応なら MLIP をファインチューニングして反応 MD を実行',
    multiscaleChainEn: 'Compute reaction paths and barriers accurately with DFT on a cluster/slab model → fine-tune an MLIP to run large-scale solvated or multi-molecule reactive MD',
    softwareFree: 'ORCA（学術無償）/ Quantum ESPRESSO / CP2K ＋ MACE / NequIP / DeePMD-kit',
    softwareFreeEn: 'ORCA (academic free) / Quantum ESPRESSO / CP2K + MACE / NequIP / DeePMD-kit',
    softwareCommercial: 'Gaussian / VASP ＋ Matlantis (PFP)',
    softwareCommercialEn: 'Gaussian / VASP + Matlantis (PFP)',
    keyPitfall: 'GGA 汎関数では反応障壁を過小評価しがちなため、ハイブリッド汎関数＋DFT-D3/D4 分散補正での検証が重要です。',
    keyPitfallEn: 'Pure GGA functionals often underestimate reaction barriers; validate with hybrid functionals plus DFT-D3/D4 dispersion corrections.',
    recommendedPages: [
      { id: 'dft', label: 'DFT ラボ', labelEn: 'DFT Lab' },
      { id: 'mlip', label: 'MLIP ラボ', labelEn: 'MLIP Lab' },
    ],
  },
  transport: {
    primaryMethod: '古典 MD（分子動力学法）または MLIP-MD',
    primaryMethodEn: 'Classical MD or MLIP-MD',
    multiscaleChain: '古典力場（または DFT 由来 MLIP）で NPT 平衡化 → NVT 本計算で MSD（拡散係数 D）・粘度（Green-Kubo）・g(r) を算出 → 装置設計なら CFD へ入力',
    multiscaleChainEn: 'Equilibrate in NPT with a classical force field (or DFT-trained MLIP) → run NVT production for MSD (diffusivity D), viscosity (Green–Kubo), and g(r) → pass transport properties into CFD',
    softwareFree: 'GROMACS / LAMMPS / OpenMM',
    softwareFreeEn: 'GROMACS / LAMMPS / OpenMM',
    softwareCommercial: 'AMBER / Desmond (Schrödinger) / Materials Studio (Forcite)',
    softwareCommercialEn: 'AMBER / Desmond (Schrödinger) / Materials Studio (Forcite)',
    keyPitfall: '本計算では Berendsen ではなく Nosé-Hoover / Bussi 熱浴を使い、拡散係数の有限サイズ効果（Yeh-Hummer 補正）にも注意してください。',
    keyPitfallEn: 'Use Nosé–Hoover or Bussi thermostats (not Berendsen) in production runs, and account for finite-size effects on diffusivity (Yeh–Hummer correction).',
    recommendedPages: [
      { id: 'md', label: 'MD ラボ', labelEn: 'MD Lab' },
      { id: 'fem', label: 'FEM (CFD) ラボ', labelEn: 'FEM (CFD) Lab' },
    ],
  },
  adsorption: {
    primaryMethod: 'グランドカノニカル・モンテカルロ法（GCMC）',
    primaryMethodEn: 'Grand Canonical Monte Carlo (GCMC)',
    multiscaleChain: 'DFT で多孔体骨格（MOF/ゼオライト）の部分電荷を算出 → GCMC で各圧力におけるガス吸着等温線・分離選択性を計算',
    multiscaleChainEn: 'Compute partial charges of the porous framework (MOF/zeolite) via DFT → run GCMC across pressures to obtain adsorption isotherms and separation selectivities',
    softwareFree: 'RASPA / Cassandra / MCCCS Towhee',
    softwareFreeEn: 'RASPA / Cassandra / MCCCS Towhee',
    softwareCommercial: 'Materials Studio (Sorption)',
    softwareCommercialEn: 'Materials Studio (Sorption)',
    keyPitfall: '高圧や長鎖分子では単なる挿入が失敗しやすいため、Configurational-Bias MC（CBMC）や骨格柔軟性の有無を確認してください。',
    keyPitfallEn: 'Simple insertions fail at high pressure or for chain molecules; enable Configurational-Bias MC (CBMC) and check whether framework flexibility matters.',
    recommendedPages: [
      { id: 'mc', label: 'モンテカルロ (GCMC) ラボ', labelEn: 'Monte Carlo (GCMC) Lab' },
      { id: 'dft', label: 'DFT ラボ', labelEn: 'DFT Lab' },
    ],
  },
  'microwave-reactor': {
    primaryMethod: '有限要素法マルチフィジックス連成（RF 電磁波 × CFD × 伝熱）＋ サロゲートモデル',
    primaryMethodEn: 'Multiphysics FEM (RF Electromagnetics × CFD × Heat Transfer) + Surrogate Model',
    multiscaleChain: 'MD/実験から複素誘電率 ε*(T) と粘度を取得 → FEM（COMSOL等）でマイクロ波×層流CFD連成 → 数十ケースから ML サロゲート（GPR/PINNs/FNO）を構築して最適逆設計',
    multiscaleChainEn: 'Obtain complex permittivity ε*(T) and viscosity from MD/experiment → solve coupled microwave × laminar CFD in FEM (e.g., COMSOL) → train an ML surrogate (GPR/PINNs/FNO) on dozens of cases for inverse optimal design',
    softwareFree: 'Elmer FEM / FEniCSx / OpenFOAM ＋ DeepXDE / NeuralOperator / scikit-learn',
    softwareFreeEn: 'Elmer FEM / FEniCSx / OpenFOAM + DeepXDE / NeuralOperator / scikit-learn',
    softwareCommercial: 'COMSOL Multiphysics (RF + CFD + Heat) / ANSYS HFSS + Fluent',
    softwareCommercialEn: 'COMSOL Multiphysics (RF + CFD + Heat) / ANSYS HFSS + Fluent',
    keyPitfall: '誘電体内のメッシュサイズを媒質内波長の 1/6 以下に設定し、温度依存誘電率による熱暴走の有無を確認してください。',
    keyPitfallEn: 'Keep dielectric mesh elements ≤ λ_m/6 and check for thermal runaway driven by temperature-dependent dielectric loss.',
    recommendedPages: [
      { id: 'fem', label: 'FEM（CFD・マイクロ波）ラボ', labelEn: 'FEM (CFD & Microwave) Lab' },
      { id: 'surrogate', label: 'サロゲート逆設計ラボ', labelEn: 'Surrogate Inverse Design Lab' },
      { id: 'mi', label: 'MI（ベイズ最適化）ラボ', labelEn: 'MI (Bayesian Opt.) Lab' },
    ],
  },
  'experimental-opt': {
    primaryMethod: '機械学習（MI）＋ ベイズ最適化（GPR / LightGBM / SHAP）',
    primaryMethodEn: 'Materials Informatics (MI) + Bayesian Optimization (GPR / LightGBM / SHAP)',
    multiscaleChain: 'RDKit 記述子や COSMO σ-moments を特徴量化 → 少量なら GPR＋ベイズ最適化（UCB/EI）で次実験を提案、中規模以上なら LightGBM＋SHAP で因子解明',
    multiscaleChainEn: 'Featurize candidates with RDKit descriptors or COSMO σ-moments → use GPR + Bayesian optimization (UCB/EI) in small-data regimes, or LightGBM + SHAP at medium scale for mechanistic insight',
    softwareFree: 'scikit-learn / LightGBM / RDKit / Optuna / BoTorch / PyTorch',
    softwareFreeEn: 'scikit-learn / LightGBM / RDKit / Optuna / BoTorch / PyTorch',
    softwareCommercial: 'JMP / MATLAB Statistics & ML Toolbox',
    softwareCommercialEn: 'JMP / MATLAB Statistics & ML Toolbox',
    keyPitfall: 'ランダム分割ではなく GroupKFold / Scaffold Split でデータリークを防ぎ、決定木系の外挿不能性に注意してください。',
    keyPitfallEn: 'Use GroupKFold or Scaffold Split instead of random splits to prevent data leakage, and remember that tree models cannot extrapolate.',
    recommendedPages: [
      { id: 'mi', label: 'MI（ベイズ最適化・CSV解析）ラボ', labelEn: 'MI (Bayesian Opt. & CSV) Lab' },
      { id: 'ml', label: '機械学習（ML 基礎・手法）ラボ', labelEn: 'Machine Learning (ML) Lab' },
      { id: 'cosmo', label: 'COSMO-RS / SAC ラボ', labelEn: 'COSMO-RS / SAC Lab' },
    ],
  },
};

export const ToolkitPage: React.FC<ToolkitPageProps> = ({
  onNavigate,
  initialTab = 'wizard',
}) => {
  const { isEn, t } = useLanguage();
  const [tab, setTab] = useState<ToolkitTab>(initialTab);
  const [goal, setGoal] = useState<GoalKey>('solubility');
  const [budget, setBudget] = useState<BudgetKey>('free');
  const [selectedTpl, setSelectedTpl] = useState<string>(CODE_TEMPLATES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tsFilter, setTsFilter] = useState<string>('ALL');
  const [tsQuery, setTsQuery] = useState<string>('');

  // A-1: Lab worksheets state (persisted in localStorage)
  const [wsDone, setWsDone] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('molsim_worksheets_done_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [wsOpenAnswer, setWsOpenAnswer] = useState<Record<string, boolean>>({});
  const [wsLevelFilter, setWsLevelFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  // B: Experimental validation guide filter
  const [valDomain, setValDomain] = useState<string>('ALL');

  const toggleWsDone = (id: string) => {
    setWsDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('molsim_worksheets_done_v1', JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const completedWsCount = useMemo(
    () => LAB_WORKSHEETS.filter((w) => wsDone[w.id]).length,
    [wsDone]
  );

  const filteredWorksheets = useMemo(
    () =>
      wsLevelFilter === 'all'
        ? LAB_WORKSHEETS
        : LAB_WORKSHEETS.filter((w) => w.level === wsLevelFilter),
    [wsLevelFilter]
  );

  const valDomains = ['ALL', ...Array.from(new Set(EXP_VALIDATION_ROWS.map((r) => r.domain)))];
  const filteredValRows = useMemo(
    () =>
      valDomain === 'ALL'
        ? EXP_VALIDATION_ROWS
        : EXP_VALIDATION_ROWS.filter((r) => r.domain === valDomain),
    [valDomain]
  );

  const advice = WIZARD_RECIPES[goal];
  const activeTemplate =
    CODE_TEMPLATES.find((tpl) => tpl.id === selectedTpl) ?? CODE_TEMPLATES[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // clipboard fallback ignored
    }
  };

  const tsDomains = ['ALL', ...Array.from(new Set(TROUBLESHOOTING_ITEMS.map((i) => i.domain)))];
  const filteredTs = useMemo(() => {
    const q = tsQuery.trim().toLowerCase();
    return TROUBLESHOOTING_ITEMS.filter((item) => {
      if (tsFilter !== 'ALL' && item.domain !== tsFilter) return false;
      if (!q) return true;
      return (
        item.symptom.toLowerCase().includes(q) ||
        item.cause.toLowerCase().includes(q) ||
        item.solution.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.symptomEn.toLowerCase().includes(q) ||
        item.causeEn.toLowerCase().includes(q) ||
        item.solutionEn.toLowerCase().includes(q) ||
        item.domainEn.toLowerCase().includes(q) ||
        (item.errorLog ? item.errorLog.toLowerCase().includes(q) : false)
      );
    });
  }, [tsFilter, tsQuery]);

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Compass size={14} /> Practical Simulation Toolkit
        </div>
        <h1>
          {t(
            '実践ツールボックス：逆引きナビ・入力テンプレート・トラブル図鑑',
            'Practical Toolkit: Method Selector, Templates & Troubleshooting'
          )}
        </h1>
        <p>
          {t(
            '「どの手法とソフトを選べばいい？」「最初の入力ファイルはどう書く？」「計算が発散・収束しないときは？」——学習した知識をそのまま研究・業務の現場へつなげる実践リファレンスです。',
            '"Which method and software should I pick?" "How do I write my first input file?" "Why is my run diverging?" — A hands-on reference connecting theory directly to research and engineering workflows.'
          )}
        </p>
      </section>

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'wizard' ? 'active' : ''}`} onClick={() => setTab('wizard')}>
          <Sparkles size={15} /> {t('逆引き・手法選定', 'Method Selector')}
        </button>
        <button className={`sub-tab ${tab === 'worksheets' ? 'active' : ''}`} onClick={() => setTab('worksheets')}>
          <ClipboardCheck size={15} /> {t(`体験ラボ実習課題 (${completedWsCount}/${LAB_WORKSHEETS.length})`, `Lab Worksheets (${completedWsCount}/${LAB_WORKSHEETS.length})`)}
        </button>
        <button className={`sub-tab ${tab === 'validation' ? 'active' : ''}`} onClick={() => setTab('validation')}>
          <FlaskConical size={15} /> {t('計算⇄実験 妥当性ガイド', 'Exp. Validation Guide')}
        </button>
        <button className={`sub-tab ${tab === 'troubleshoot' ? 'active' : ''}`} onClick={() => setTab('troubleshoot')}>
          <AlertTriangle size={15} /> {t(`エラーログ・トラブル診断 (${TROUBLESHOOTING_ITEMS.length})`, `Error-Log & Troubleshooting (${TROUBLESHOOTING_ITEMS.length})`)}
        </button>
        <button className={`sub-tab ${tab === 'project' ? 'active' : ''}`} onClick={() => setTab('project')}>
          <GitBranch size={15} /> {t('一気通貫演習', 'Project Workshop')}
        </button>
        <button className={`sub-tab ${tab === 'templates' ? 'active' : ''}`} onClick={() => setTab('templates')}>
          <Code2 size={15} /> {t('参考コード (8種)', 'Templates (8)')}
        </button>
      </div>

      {tab === 'project' && <MultiscaleProjectWorkshop onNavigate={onNavigate} />}

      {/* A-1: HANDS-ON LAB WORKSHEETS */}
      {tab === 'worksheets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: '0 0 4px 0' }}>
                  {t('研究室ゼミ・新入生研修向け 体験ラボ連動ミニ演習課題 (全13テーマ)', 'Hands-On Lab Worksheets for Seminars & Onboarding (13 Topics)')}
                </h2>
                <p className="text-secondary" style={{ margin: 0, fontSize: '0.86rem' }}>
                  {t(
                    '各分野の体験ラボを実際に操作して「なぜ失敗するか・どう直すか」を自分の手で確かめる課題集です。完了チェックはブラウザに保存されます。',
                    'Structured hands-on tasks guiding you through each interactive lab to trigger failure modes and verify fixes. Completion checkboxes persist locally in your browser.'
                  )}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-beginner" style={{ fontSize: '0.82rem', padding: '5px 10px' }}>
                  <CheckCircle2 size={14} style={{ marginRight: 4 }} />
                  {t(`完了: ${completedWsCount} / ${LAB_WORKSHEETS.length}`, `Completed: ${completedWsCount} / ${LAB_WORKSHEETS.length}`)}
                </span>
              </div>
            </div>

            <div style={{ height: 8, borderRadius: 999, background: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.round((completedWsCount / LAB_WORKSHEETS.length) * 100)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--accent), var(--emerald))',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>

            <div className="preset-row">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lv) => (
                <button
                  key={lv}
                  className={`btn-secondary btn-sm ${wsLevelFilter === lv ? 'active-pill' : ''}`}
                  onClick={() => setWsLevelFilter(lv)}
                >
                  {lv === 'all' && t(`すべて (${LAB_WORKSHEETS.length})`, `All (${LAB_WORKSHEETS.length})`)}
                  {lv === 'beginner' && t('入門', 'Beginner')}
                  {lv === 'intermediate' && t('中級', 'Intermediate')}
                  {lv === 'advanced' && t('発展', 'Advanced')}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filteredWorksheets.map((ws) => {
              const done = !!wsDone[ws.id];
              const ansOpen = !!wsOpenAnswer[ws.id];
              const levelBadge =
                ws.level === 'beginner'
                  ? 'badge-beginner'
                  : ws.level === 'intermediate'
                  ? 'badge-intermediate'
                  : 'badge-advanced';
              return (
                <article
                  key={ws.id}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    borderLeft: done ? '4px solid var(--emerald)' : '4px solid var(--accent)',
                    opacity: done ? 0.92 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.84rem', fontWeight: 700 }}>
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => toggleWsDone(ws.id)}
                          style={{ width: 16, height: 16, accentColor: '#10b981' }}
                        />
                        {done ? t('完了済み', 'Done') : t('未完了', 'To Do')}
                      </label>
                      <span className={`badge ${levelBadge}`}>{isEn ? ws.topicEn : ws.topicJa}</span>
                    </div>
                    <button className="btn-primary btn-sm" onClick={() => onNavigate(ws.targetPage)}>
                      {t('対応ラボをひらく', 'Open Lab')} <ArrowRight size={13} />
                    </button>
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.0rem' }}>{isEn ? ws.titleEn : ws.titleJa}</h3>
                  <p className="text-secondary" style={{ margin: 0, fontSize: '0.86rem' }}>
                    <strong>{t('ねらい：', 'Objective: ')}</strong>
                    {isEn ? ws.objectiveEn : ws.objectiveJa}
                  </p>

                  <ol style={{ margin: '2px 0 4px 20px', padding: 0, display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.86rem', lineHeight: 1.6 }}>
                    {(isEn ? ws.stepsEn : ws.stepsJa).map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>

                  <div>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => setWsOpenAnswer((prev) => ({ ...prev, [ws.id]: !prev[ws.id] }))}
                    >
                      {ansOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      {ansOpen ? t('模範解答・考察ポイントを閉じる', 'Hide Model Answer & Key Insight') : t('模範解答・考察ポイントを見る', 'Show Model Answer & Key Insight')}
                    </button>
                    {ansOpen && (
                      <div className="callout callout-emerald" style={{ marginTop: 10, marginBottom: 0, fontSize: '0.85rem' }}>
                        <strong>{t('模範解答・ゼミ考察ポイント：', 'Model Answer & Discussion Key: ')}</strong>
                        {isEn ? ws.answerEn : ws.answerJa}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* B: COMPUTATION VS. EXPERIMENT VALIDATION GUIDE */}
      {tab === 'validation' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0 }}>
              {t('計算結果 ⇄ 実験測定 照合・妥当性判断ガイド（許容誤差＆危険サイン）', 'Computation ⇄ Experiment Validation Guide (Acceptable Errors & Red Flags)')}
            </h2>
            <p className="text-secondary" style={{ margin: 0, fontSize: '0.87rem' }}>
              {t(
                '「自分の計算結果は実験とズレすぎなのか、手法の理論限界として妥当な範囲なのか？」を判断するための実務ベンチマーク表です。典型的な系統バイアスと、設定ミスを疑うべき赤信号サインを対照整理しています。',
                'A practical reference to judge whether a simulation–experiment gap falls within expected method accuracy or signals a setup error, summarizing typical systematic biases and red-flag indicators.'
              )}
            </p>
            <div className="preset-row">
              {valDomains.map((d) => {
                const sample = EXP_VALIDATION_ROWS.find((r) => r.domain === d);
                return (
                  <button
                    key={d}
                    className={`btn-secondary btn-sm ${valDomain === d ? 'active-pill' : ''}`}
                    onClick={() => setValDomain(d)}
                  >
                    {d === 'ALL'
                      ? t(`すべて (${EXP_VALIDATION_ROWS.length})`, `All (${EXP_VALIDATION_ROWS.length})`)
                      : isEn
                      ? (sample?.domainEn ?? d)
                      : d}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredValRows.map((row) => (
              <article key={row.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span className="badge badge-intermediate">{isEn ? row.domainEn : row.domain}</span>
                  <button className="btn-ghost btn-sm" onClick={() => onNavigate(row.targetPage)}>
                    {t('関連モジュールへ', 'Open Module')} <ArrowRight size={13} />
                  </button>
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.2)', borderRadius: 10, padding: '10px 12px' }}>
                    <div className="text-muted" style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
                      {t('実験測定・観測量', 'Experimental Measurement')}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 2 }}>
                      {isEn ? row.experimentEn : row.experimentJa}
                    </div>
                  </div>
                  <div style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 10, padding: '10px 12px' }}>
                    <div className="text-muted" style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
                      {t('対応する計算出力量', 'Corresponding Computed Output')}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: 2 }}>
                      {isEn ? row.computedEn : row.computedJa}
                    </div>
                  </div>
                </div>

                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
                  <strong>{t('典型的な許容誤差の目安：', 'Typical Acceptable Error Range: ')}</strong>
                  {isEn ? row.acceptableErrorEn : row.acceptableErrorJa}
                </div>
                <div className="callout" style={{ margin: 0, fontSize: '0.83rem' }}>
                  <strong>{t('知っておくべき系統バイアス・換算上の注意：', 'Known Systematic Bias / Comparison Note: ')}</strong>
                  {isEn ? row.biasNoteEn : row.biasNoteJa}
                </div>
                <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.83rem' }}>
                  <strong>{t('🚩 設定ミスを疑うべき赤信号サイン：', '🚩 Red-Flag Misconfiguration Sign: ')}</strong>
                  {isEn ? row.redFlagEn : row.redFlagJa}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'wizard' && (
        <div className="sim-layout">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: 0 }}>{t('Q1. 調べたい物性・課題は何ですか？', 'Q1. What property or engineering goal are you investigating?')}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(
                [
                  [
                    'solubility',
                    '溶解度・活量係数・気液/液液相平衡・溶媒スクリーニング',
                    'Solubility, activity coefficients, VLE/LLE phase equilibria & solvent screening',
                  ],
                  [
                    'reaction',
                    '化学反応経路・活性化障壁・触媒活性・結合開裂ダイナミクス',
                    'Reaction pathways, activation barriers, catalytic activity & bond-breaking dynamics',
                  ],
                  [
                    'transport',
                    '拡散係数・粘度・熱伝導率・高分子/生体分子の動的構造',
                    'Diffusivity, viscosity, thermal conductivity & polymer/biomolecular dynamics',
                  ],
                  [
                    'adsorption',
                    'MOF / ゼオライト等多孔性材料へのガス吸着等温線・分離',
                    'Gas adsorption isotherms & separation in MOFs, zeolites, and nanoporous materials',
                  ],
                  [
                    'microwave-reactor',
                    'マイクロ波加熱・反応器の熱流動（CFD）と最適運転逆設計',
                    'Microwave heating, reactor thermofluids (CFD) & optimal operating inverse design',
                  ],
                  [
                    'experimental-opt',
                    '既存実験データの物性予測（MI）と最少試行での条件最適化',
                    'Property prediction from experimental data (MI) & minimal-trial condition optimization',
                  ],
                ] as [GoalKey, string, string][]
              ).map(([k, labelJa, labelEn]) => (
                <button
                  key={k}
                  className={`quiz-option ${goal === k ? 'correct' : ''}`}
                  onClick={() => setGoal(k)}
                >
                  <span className="quiz-opt-text">{isEn ? labelEn : labelJa}</span>
                </button>
              ))}
            </div>

            <div className="control-group">
              <label className="control-label">{t('Q2. ソフトウェア予算・環境', 'Q2. Software Budget & Licensing Preference')}</label>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${budget === 'free' ? 'active-pill' : ''}`}
                  onClick={() => setBudget('free')}
                >
                  {t('無償 OSS / 学術無償を優先', 'Prefer Free OSS / Academic Free')}
                </button>
                <button
                  className={`btn-secondary btn-sm ${budget === 'commercial-ok' ? 'active-pill' : ''}`}
                  onClick={() => setBudget('commercial-ok')}
                >
                  {t('商用ソフト（COMSOL / VASP / COSMOtherm等）も可', 'Commercial tools OK (COMSOL / VASP / COSMOtherm, etc.)')}
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="badge badge-beginner" style={{ width: 'fit-content' }}>
              {t('推奨マルチスケール診断結果', 'Recommended Multiscale Strategy')}
            </span>
            <h2 style={{ margin: 0 }}>{isEn ? advice.primaryMethodEn : advice.primaryMethod}</h2>

            <div className="callout" style={{ margin: 0 }}>
              <strong>{t('推奨ワークフロー（マルチスケール連携）：', 'Recommended Multiscale Workflow:')}</strong>
              <br />
              {isEn ? advice.multiscaleChainEn : advice.multiscaleChain}
            </div>

            <div className="callout callout-emerald" style={{ margin: 0 }}>
              <strong>{t('おすすめソフトウェア：', 'Recommended Software:')}</strong>
              <br />
              {budget === 'free' ? (
                <>
                  <span className="badge badge-beginner">{t('無償優先', 'Free First')}</span>{' '}
                  {isEn ? advice.softwareFreeEn : advice.softwareFree}
                  <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                    {isEn
                      ? `(Commercial benchmarks: ${advice.softwareCommercialEn})`
                      : `（参考・商用定番: ${advice.softwareCommercial}）`}
                  </div>
                </>
              ) : (
                <>
                  <span className="badge badge-rose">{t('商用定番', 'Commercial Standard')}</span>{' '}
                  {isEn ? advice.softwareCommercialEn : advice.softwareCommercial}
                  <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                    {isEn
                      ? `(Free OSS alternatives: ${advice.softwareFreeEn})`
                      : `（無償 OSS 代替: ${advice.softwareFree}）`}
                  </div>
                </>
              )}
            </div>

            <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.86rem' }}>
              <strong>{t('最初につまずきやすい注意点：', 'Key Pitfall to Watch Out For:')}</strong>
              <br />
              {isEn ? advice.keyPitfallEn : advice.keyPitfall}
            </div>

            <div className="preset-row">
              {advice.recommendedPages.map((p) => (
                <button key={p.id} className="btn-primary btn-sm" onClick={() => onNavigate(p.id)}>
                  {isEn ? `Open ${p.labelEn}` : `${p.label} をひらく`} <ArrowRight size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: '14px 18px' }}>
            <div className="preset-row">
              {CODE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  className={`btn-secondary btn-sm ${selectedTpl === tpl.id ? 'active-pill' : ''}`}
                  onClick={() => setSelectedTpl(tpl.id)}
                >
                  {isEn ? (tpl.softwareEn ?? tpl.software) : tpl.software}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0 }}>{isEn ? (activeTemplate.softwareEn ?? activeTemplate.software) : activeTemplate.software}</h2>
                <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <span className="badge badge-intermediate mono">{activeTemplate.filename}</span>
                  <span className="badge badge-beginner">{isEn ? activeTemplate.licenseEn : activeTemplate.license}</span>
                </div>
              </div>
              <button
                className="btn-primary btn-sm"
                onClick={() => handleCopy(activeTemplate.id, isEn ? activeTemplate.codeEn : activeTemplate.code)}
              >
                {copiedId === activeTemplate.id ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === activeTemplate.id
                  ? t('コピーしました！', 'Copied!')
                  : t('テンプレートをコピー', 'Copy Template')}
              </button>
            </div>

            <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
              {isEn ? activeTemplate.summaryEn : activeTemplate.summary}
            </p>

            <pre
              style={{
                background: '#0b1120',
                color: '#e2e8f0',
                padding: '16px 18px',
                borderRadius: 12,
                overflowX: 'auto',
                fontSize: '0.82rem',
                lineHeight: 1.65,
                border: '1px solid rgba(56, 189, 248, 0.2)',
              }}
            >
              <code>{isEn ? activeTemplate.codeEn : activeTemplate.code}</code>
            </pre>
          </div>
        </div>
      )}

      {tab === 'troubleshoot' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="search-input-wrap">
              <Search size={17} />
              <input
                type="text"
                className="search-input"
                placeholder={t(
                  '実エラーログや症状で逆引き検索（例：LINCS, ZBRENT, Lost atoms, Singular matrix, CUDA out of memory, NaN, SCF, 虚振動）...',
                  'Paste solver error log or search symptom (e.g., LINCS, ZBRENT, Lost atoms, Singular matrix, CUDA out of memory, NaN, SCF)...'
                )}
                value={tsQuery}
                onChange={(e) => setTsQuery(e.target.value)}
              />
            </div>
            <div className="preset-row" style={{ alignItems: 'center' }}>
              <span className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                <Terminal size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                {t('定番エラー即検索:', 'Quick error lookup:')}
              </span>
              {['LINCS', 'Lost atoms', 'ZBRENT', 'SCF NOT CONVERGED', 'Singular matrix', 'Inverted mesh', 'CUDA out of memory', 'NaN'].map((kw) => (
                <button
                  key={kw}
                  className="btn-ghost btn-sm mono"
                  style={{ fontSize: '0.74rem', padding: '2px 8px' }}
                  onClick={() => {
                    setTsFilter('ALL');
                    setTsQuery(kw);
                  }}
                >
                  {kw}
                </button>
              ))}
              {tsQuery && (
                <button className="btn-ghost btn-sm" onClick={() => setTsQuery('')}>
                  {t('クリア', 'Clear')}
                </button>
              )}
            </div>
            <div className="preset-row">
              {tsDomains.map((d) => (
                <button
                  key={d}
                  className={`btn-secondary btn-sm ${tsFilter === d ? 'active-pill' : ''}`}
                  onClick={() => setTsFilter(d)}
                >
                  {d === 'ALL'
                    ? `${t('すべて', 'All')} (${TROUBLESHOOTING_ITEMS.length})`
                    : isEn
                    ? (TROUBLESHOOT_DOMAIN_EN[d] ?? d)
                    : d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredTs.map((item) => (
              <article key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-rose">
                    {isEn ? `${item.domainEn} Issue` : `${item.domain} トラブル`}
                  </span>
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => onNavigate(item.targetPage)}
                  >
                    {t('体験ラボで確認', 'Verify in Lab')} <ArrowRight size={13} />
                  </button>
                </div>
                <h3 style={{ margin: 0, fontSize: '0.96rem' }}>
                  {t('症状：', 'Symptom: ')}{isEn ? item.symptomEn : item.symptom}
                </h3>
                {item.errorLog && (
                  <div
                    className="mono"
                    style={{
                      background: 'rgba(15, 23, 42, 0.85)',
                      color: '#fca5a5',
                      border: '1px solid rgba(244, 63, 94, 0.35)',
                      borderRadius: 8,
                      padding: '7px 10px',
                      fontSize: '0.76rem',
                      lineHeight: 1.5,
                      overflowX: 'auto',
                    }}
                  >
                    <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    {item.errorLog}
                  </div>
                )}
                <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.83rem' }}>
                  <strong>{t('主な原因：', 'Root Cause: ')}</strong> {isEn ? item.causeEn : item.cause}
                </div>
                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.83rem' }}>
                  <strong>{t('解決策・ベストプラクティス：', 'Fix & Best Practice: ')}</strong> {isEn ? item.solutionEn : item.solution}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </GlossaryScope>
  );
};
