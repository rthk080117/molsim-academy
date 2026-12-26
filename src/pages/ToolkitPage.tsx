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
} from 'lucide-react';
import { PageId } from '../types';
import { CODE_TEMPLATES, TROUBLESHOOTING_ITEMS } from '../data/toolkitData';
import { GlossaryScope } from '../components/GlossaryContext';
import { MultiscaleProjectWorkshop } from '../components/MultiscaleProjectWorkshop';

interface ToolkitPageProps {
  onNavigate: (page: PageId) => void;
  initialTab?: 'wizard' | 'project' | 'troubleshoot' | 'templates';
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
  multiscaleChain: string;
  softwareFree: string;
  softwareCommercial: string;
  keyPitfall: string;
  recommendedPages: { id: PageId; label: string }[];
}

const WIZARD_RECIPES: Record<GoalKey, WizardAdvice> = {
  solubility: {
    primaryMethod: 'COSMO-RS / COSMO-SAC（量子化学＋統計熱力学）',
    multiscaleChain: 'DFT(COSMO) で表面電荷 σ を1回計算 → COSMO-RS / SAC で任意溶媒・温度の活量係数・溶解度を数秒で網羅予測 → 必要なら ML で実験補正',
    softwareFree: 'ORCA（学術無償） + openCOSMO-RS または NIST COSMO-SAC (cCOSMO)',
    softwareCommercial: 'BIOVIA COSMOtherm / AMS COSMO-RS / Aspen Plus',
    keyPitfall: '柔軟分子は必ず複数コンフォーマーをボルツマン平均し、DFT 汎関数（BP86 等）をパラメータセットと統一してください。',
    recommendedPages: [
      { id: 'cosmo', label: 'COSMO-RS / SAC ラボ' },
      { id: 'dft', label: 'DFT ラボ' },
    ],
  },
  reaction: {
    primaryMethod: 'DFT（遷移状態計算） ＋ MLIP（大規模反応ダイナミクス）',
    multiscaleChain: '小モデルで DFT により反応経路・活性化障壁を精密計算 → 溶媒・多分子反応なら MLIP をファインチューニングして反応 MD を実行',
    softwareFree: 'ORCA（学術無償）/ Quantum ESPRESSO / CP2K ＋ MACE / NequIP / DeePMD-kit',
    softwareCommercial: 'Gaussian / VASP ＋ Matlantis (PFP)',
    keyPitfall: 'GGA 汎関数では反応障壁を過小評価しがちなため、ハイブリッド汎関数＋DFT-D3/D4 分散補正での検証が重要です。',
    recommendedPages: [
      { id: 'dft', label: 'DFT ラボ' },
      { id: 'mlip', label: 'MLIP ラボ' },
    ],
  },
  transport: {
    primaryMethod: '古典 MD（分子動力学法）または MLIP-MD',
    multiscaleChain: '古典力場（または DFT 由来 MLIP）で NPT 平衡化 → NVT 本計算で MSD（拡散係数 D）・粘度（Green-Kubo）・g(r) を算出 → 装置設計なら CFD へ入力',
    softwareFree: 'GROMACS / LAMMPS / OpenMM',
    softwareCommercial: 'AMBER / Desmond (Schrödinger) / Materials Studio (Forcite)',
    keyPitfall: '本計算では Berendsen ではなく Nosé-Hoover / Bussi 熱浴を使い、拡散係数の有限サイズ効果（Yeh-Hummer 補正）にも注意してください。',
    recommendedPages: [
      { id: 'md', label: 'MD ラボ' },
      { id: 'fem', label: 'FEM (CFD) ラボ' },
    ],
  },
  adsorption: {
    primaryMethod: 'グランドカノニカル・モンテカルロ法（GCMC）',
    multiscaleChain: 'DFT で多孔体骨格（MOF/ゼオライト）の部分電荷を算出 → GCMC で各圧力におけるガス吸着等温線・分離選択性を計算',
    softwareFree: 'RASPA / Cassandra / MCCCS Towhee',
    softwareCommercial: 'Materials Studio (Sorption)',
    keyPitfall: '高圧や長鎖分子では単なる挿入が失敗しやすいため、Configurational-Bias MC（CBMC）や骨格柔軟性の有無を確認してください。',
    recommendedPages: [
      { id: 'mc', label: 'モンテカルロ (GCMC) ラボ' },
      { id: 'dft', label: 'DFT ラボ' },
    ],
  },
  'microwave-reactor': {
    primaryMethod: '有限要素法マルチフィジックス連成（RF 電磁波 × CFD × 伝熱）＋ サロゲートモデル',
    multiscaleChain: 'MD/実験から複素誘電率 ε*(T) と粘度を取得 → FEM（COMSOL等）でマイクロ波×層流CFD連成 → 数十ケースから ML サロゲート（GPR/PINNs/FNO）を構築して最適逆設計',
    softwareFree: 'Elmer FEM / FEniCSx / OpenFOAM ＋ DeepXDE / NeuralOperator / scikit-learn',
    softwareCommercial: 'COMSOL Multiphysics (RF + CFD + Heat) / ANSYS HFSS + Fluent',
    keyPitfall: '誘電体内のメッシュサイズを媒質内波長の 1/6 以下に設定し、温度依存誘電率による熱暴走の有無を確認してください。',
    recommendedPages: [
      { id: 'fem', label: 'FEM（CFD・マイクロ波）ラボ' },
      { id: 'surrogate', label: 'サロゲート逆設計ラボ' },
      { id: 'mi', label: 'MI（ベイズ最適化）ラボ' },
    ],
  },
  'experimental-opt': {
    primaryMethod: '機械学習（MI）＋ ベイズ最適化（GPR / LightGBM / SHAP）',
    multiscaleChain: 'RDKit 記述子や COSMO σ-moments を特徴量化 → 少量なら GPR＋ベイズ最適化（UCB/EI）で次実験を提案、中規模以上なら LightGBM＋SHAP で因子解明',
    softwareFree: 'scikit-learn / LightGBM / RDKit / Optuna / BoTorch / PyTorch',
    softwareCommercial: 'JMP / MATLAB Statistics & ML Toolbox',
    keyPitfall: 'ランダム分割ではなく GroupKFold / Scaffold Split でデータリークを防ぎ、決定木系の外挿不能性に注意してください。',
    recommendedPages: [
      { id: 'mi', label: 'MI（ベイズ最適化・CSV解析）ラボ' },
      { id: 'ml', label: '機械学習（ML 基礎・手法）ラボ' },
      { id: 'cosmo', label: 'COSMO-RS / SAC ラボ' },
    ],
  },
};

export const ToolkitPage: React.FC<ToolkitPageProps> = ({
  onNavigate,
  initialTab = 'wizard',
}) => {
  const [tab, setTab] = useState<'wizard' | 'project' | 'templates' | 'troubleshoot'>(initialTab);
  const [goal, setGoal] = useState<GoalKey>('solubility');
  const [budget, setBudget] = useState<BudgetKey>('free');
  const [selectedTpl, setSelectedTpl] = useState<string>(CODE_TEMPLATES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tsFilter, setTsFilter] = useState<string>('ALL');
  const [tsQuery, setTsQuery] = useState<string>('');

  const advice = WIZARD_RECIPES[goal];
  const activeTemplate =
    CODE_TEMPLATES.find((t) => t.id === selectedTpl) ?? CODE_TEMPLATES[0];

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
        item.domain.toLowerCase().includes(q)
      );
    });
  }, [tsFilter, tsQuery]);

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Compass size={14} /> Practical Simulation Toolkit
        </div>
        <h1>実践ツールボックス：逆引きナビ・入力テンプレート・トラブル図鑑</h1>
        <p>
          「どの手法とソフトを選べばいい？」「最初の入力ファイルはどう書く？」「計算が発散・収束しないときは？」——
          学習した知識をそのまま研究・業務の現場へつなげる実践リファレンスです。
        </p>
      </section>

      <div className="sub-tabs">
        <button className={`sub-tab ${tab === 'wizard' ? 'active' : ''}`} onClick={() => setTab('wizard')}>
          <Sparkles size={16} /> 逆引き・手法選定ウィザード
        </button>
        <button className={`sub-tab ${tab === 'project' ? 'active' : ''}`} onClick={() => setTab('project')}>
          <GitBranch size={16} /> 一気通貫プロジェクト演習
        </button>
        <button className={`sub-tab ${tab === 'troubleshoot' ? 'active' : ''}`} onClick={() => setTab('troubleshoot')}>
          <AlertTriangle size={16} /> 計算トラブル逆引き診断 ({TROUBLESHOOTING_ITEMS.length}件)
        </button>
        <button className={`sub-tab ${tab === 'templates' ? 'active' : ''}`} onClick={() => setTab('templates')}>
          <Code2 size={16} /> 参考コード集 (8種)
        </button>
      </div>

      {tab === 'project' && <MultiscaleProjectWorkshop onNavigate={onNavigate} />}

      {tab === 'wizard' && (
        <div className="sim-layout">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: 0 }}>Q1. 調べたい物性・課題は何ですか？</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(
                [
                  ['solubility', '溶解度・活量係数・気液/液液相平衡・溶媒スクリーニング'],
                  ['reaction', '化学反応経路・活性化障壁・触媒活性・結合開裂ダイナミクス'],
                  ['transport', '拡散係数・粘度・熱伝導率・高分子/生体分子の動的構造'],
                  ['adsorption', 'MOF / ゼオライト等多孔性材料へのガス吸着等温線・分離'],
                  ['microwave-reactor', 'マイクロ波加熱・反応器の熱流動（CFD）と最適運転逆設計'],
                  ['experimental-opt', '既存実験データの物性予測（MI）と最少試行での条件最適化'],
                ] as [GoalKey, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  className={`quiz-option ${goal === k ? 'correct' : ''}`}
                  onClick={() => setGoal(k)}
                >
                  <span className="quiz-opt-text">{label}</span>
                </button>
              ))}
            </div>

            <div className="control-group">
              <label className="control-label">Q2. ソフトウェア予算・環境</label>
              <div className="preset-row">
                <button
                  className={`btn-secondary btn-sm ${budget === 'free' ? 'active-pill' : ''}`}
                  onClick={() => setBudget('free')}
                >
                  無償 OSS / 学術無償を優先
                </button>
                <button
                  className={`btn-secondary btn-sm ${budget === 'commercial-ok' ? 'active-pill' : ''}`}
                  onClick={() => setBudget('commercial-ok')}
                >
                  商用ソフト（COMSOL / VASP / COSMOtherm等）も可
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="badge badge-beginner" style={{ width: 'fit-content' }}>
              推奨マルチスケール診断結果
            </span>
            <h2 style={{ margin: 0 }}>{advice.primaryMethod}</h2>

            <div className="callout" style={{ margin: 0 }}>
              <strong>推奨ワークフロー（マルチスケール連携）：</strong>
              <br />
              {advice.multiscaleChain}
            </div>

            <div className="callout callout-emerald" style={{ margin: 0 }}>
              <strong>おすすめソフトウェア：</strong>
              <br />
              {budget === 'free' ? (
                <>
                  <span className="badge badge-beginner">無償優先</span> {advice.softwareFree}
                  <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                    （参考・商用定番: {advice.softwareCommercial}）
                  </div>
                </>
              ) : (
                <>
                  <span className="badge badge-rose">商用定番</span> {advice.softwareCommercial}
                  <div className="text-muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
                    （無償 OSS 代替: {advice.softwareFree}）
                  </div>
                </>
              )}
            </div>

            <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.86rem' }}>
              <strong>最初につまずきやすい注意点：</strong>
              <br />
              {advice.keyPitfall}
            </div>

            <div className="preset-row">
              {advice.recommendedPages.map((p) => (
                <button key={p.id} className="btn-primary btn-sm" onClick={() => onNavigate(p.id)}>
                  {p.label} をひらく <ArrowRight size={14} />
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
                  {tpl.software}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0 }}>{activeTemplate.software}</h2>
                <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <span className="badge badge-intermediate mono">{activeTemplate.filename}</span>
                  <span className="badge badge-beginner">{activeTemplate.license}</span>
                </div>
              </div>
              <button
                className="btn-primary btn-sm"
                onClick={() => handleCopy(activeTemplate.id, activeTemplate.code)}
              >
                {copiedId === activeTemplate.id ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === activeTemplate.id ? 'コピーしました！' : 'テンプレートをコピー'}
              </button>
            </div>

            <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
              {activeTemplate.summary}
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
              <code>{activeTemplate.code}</code>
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
                placeholder="エラー症状で逆引き検索（例：NaN, SCF, 虚振動, y+, GMRES, メモリ不足, 外挿, リーク）..."
                value={tsQuery}
                onChange={(e) => setTsQuery(e.target.value)}
              />
            </div>
            <div className="preset-row">
              {tsDomains.map((d) => (
                <button
                  key={d}
                  className={`btn-secondary btn-sm ${tsFilter === d ? 'active-pill' : ''}`}
                  onClick={() => setTsFilter(d)}
                >
                  {d === 'ALL' ? `すべて (${TROUBLESHOOTING_ITEMS.length})` : d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredTs.map((item) => (
              <article key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-rose">{item.domain} トラブル</span>
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => onNavigate(item.targetPage)}
                  >
                    体験ラボで確認 <ArrowRight size={13} />
                  </button>
                </div>
                <h3 style={{ margin: 0, fontSize: '0.96rem' }}>症状：{item.symptom}</h3>
                <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.83rem' }}>
                  <strong>主な原因：</strong> {item.cause}
                </div>
                <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.83rem' }}>
                  <strong>解決策・ベストプラクティス：</strong> {item.solution}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </GlossaryScope>
  );
};
