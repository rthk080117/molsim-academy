import React, { useMemo, useState } from 'react';
import { Shuffle, RotateCcw, LineChart } from 'lucide-react';
import {
  DataPoint,
  MLRegDatasetType,
  MLRegModelType,
  evaluateMLRegressionComparison,
} from '../simulators/mlEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface MLRegressionLabProps {
  level: DifficultyLevel;
}

const REG_MODELS: {
  id: MLRegModelType;
  name: string;
  nameEn: string;
  tag: string;
  tagEn: string;
  note: string;
  noteEn: string;
}[] = [
  {
    id: 'linear',
    name: '線形回帰 (OLS)',
    nameEn: 'Linear Regression (OLS)',
    tag: '高解釈・直線外挿',
    tagEn: 'Interpretable · Linear extrap.',
    note: '単調トレンドの外挿には強いが非線形カーブを捉えきれない（高バイアス）',
    noteEn: 'Extrapolates monotonic trends reliably, but cannot capture nonlinear curvature (high bias).',
  },
  {
    id: 'poly_ridge',
    name: '多項式 Ridge (L2)',
    nameEn: 'Polynomial Ridge (L2)',
    tag: '滑らか大域曲線',
    tagEn: 'Smooth global curve',
    note: '内挿は滑らかだが高次多項式は外挿ゾーンで急激に暴走しやすい',
    noteEn: 'Smooth in interpolation, but high-degree polynomials can diverge violently in extrapolation zones.',
  },
  {
    id: 'knn',
    name: 'k 近傍回帰 (k-NN)',
    nameEn: 'k-NN Regressor',
    tag: '局所距離平均',
    tagEn: 'Local neighbor average',
    note: '近い訓練点の平均を取るため外挿ゾーンでは端点の値で平坦化する',
    noteEn: 'Averages nearby training points, causing predictions to flatten at boundary values during extrapolation.',
  },
  {
    id: 'tree',
    name: '決定木回帰 (CART)',
    nameEn: 'Decision Tree (CART)',
    tag: '階段状・外挿不可',
    tagEn: 'Stepwise · Flat extrap.',
    note: '領域を定数ステップで分割。ノイズに敏感で外挿ゾーンは完全な水平線になる',
    noteEn: 'Partitions space into constant steps. Sensitive to noise and strictly flat outside the training domain.',
  },
  {
    id: 'rf',
    name: 'ランダムフォレスト (RF)',
    nameEn: 'Random Forest (RF)',
    tag: 'バギング平均',
    tagEn: 'Bagged average',
    note: '多数の木を平均してノイズに極めて強いが、決定木系のため外挿は水平のまま',
    noteEn: 'Averages many trees for strong noise robustness, yet remains flat in extrapolation like all tree ensembles.',
  },
  {
    id: 'gbdt',
    name: '勾配ブースティング (GBDT)',
    nameEn: 'Gradient Boosting (GBDT)',
    tag: '残差逐次修正',
    tagEn: 'Sequential residual fit',
    note: '内挿の非線形再現力は最強クラスだが、やはり訓練範囲外への外挿は不可',
    noteEn: 'Top-tier nonlinear interpolation accuracy, yet still cannot extrapolate beyond the training range.',
  },
  {
    id: 'gpr',
    name: 'ガウス過程回帰 (GPR)',
    nameEn: 'Gaussian Process (GPR)',
    tag: '±2σ 不確実性付き',
    tagEn: 'With ±2σ uncertainty',
    note: 'データから離れる外挿ゾーンで不確実性帯（±2σ）が広がり「未知」を正直に警告！',
    noteEn: 'Expands its ±2σ uncertainty band in data-sparse extrapolation regions, honestly signaling the unknown!',
  },
  {
    id: 'mlp',
    name: 'ニューラルネット (MLP)',
    nameEn: 'Neural Network (MLP)',
    tag: '多層非線形・Adam学習',
    tagEn: 'Nonlinear · Adam',
    note: '隠れ層 tanh ユニットの合成で滑らかな非線形曲線を表現（複雑度大で過学習注意）',
    noteEn: 'Composes hidden tanh units to represent smooth nonlinear curves (watch for overfitting at high complexity).',
  },
];

const REG_DATASETS: { id: MLRegDatasetType; label: string; labelEn: string }[] = [
  { id: 'sine', label: '非線形振動（正弦＋トレンド）', labelEn: 'Nonlinear Oscillation (Sine + Trend)' },
  { id: 'exp_extrap', label: '指数上昇（外挿テスト）', labelEn: 'Exponential Growth (Extrapolation)' },
  { id: 'step', label: '相転移・階段ステップ', labelEn: 'Phase Transition / Step' },
  { id: 'bimodal', label: '二峰性物性（触媒ボルケーノ）', labelEn: 'Bimodal Property (Catalyst Volcano)' },
];

export const MLRegressionLab: React.FC<MLRegressionLabProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [dataset, setDataset] = useState<MLRegDatasetType>('exp_extrap');
  const [primaryModel, setPrimaryModel] = useState<MLRegModelType>('gpr');
  const [secondaryModel, setSecondaryModel] = useState<MLRegModelType | 'none'>('rf');
  const [complexity, setComplexity] = useState<number>(6);
  const [noiseStd, setNoiseStd] = useState<number>(0.16);
  const [numTrain, setNumTrain] = useState<number>(22);
  const [seed, setSeed] = useState<number>(17);
  const [extraPts, setExtraPts] = useState<DataPoint[]>([]);

  const res = useMemo(
    () =>
      evaluateMLRegressionComparison(
        dataset,
        primaryModel,
        secondaryModel,
        complexity,
        noiseStd,
        numTrain,
        seed,
        extraPts
      ),
    [dataset, primaryModel, secondaryModel, complexity, noiseStd, numTrain, seed, extraPts]
  );

  const W = 560;
  const H = 265;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 32;
  const minY = -1.6;
  const maxY = 2.2;
  const mx = (x: number) => padL + x * (W - padL - padR);
  const my = (y: number) =>
    padT + ((maxY - Math.max(minY, Math.min(maxY, y))) / (maxY - minY)) * (H - padT - padB);

  const mkPath = (arr: number[]) =>
    res.gridX.map((x, i) => `${i === 0 ? 'M' : 'L'}${mx(x).toFixed(1)},${my(arr[i]).toFixed(1)}`).join(' ');

  const gprBand = useMemo(() => {
    const target = res.primary.gridStd
      ? res.primary
      : res.secondary?.gridStd
      ? res.secondary
      : null;
    if (!target || !target.gridStd) return null;
    const upper = res.gridX.map(
      (x, i) => `${mx(x).toFixed(1)},${my(target.gridY[i] + 1.96 * target.gridStd![i]).toFixed(1)}`
    );
    const lower = [...res.gridX]
      .reverse()
      .map((x, rIdx) => {
        const i = res.gridX.length - 1 - rIdx;
        return `${mx(x).toFixed(1)},${my(target.gridY[i] - 1.96 * target.gridStd![i]).toFixed(1)}`;
      });
    return `M${upper.join(' L')} L${lower.join(' L')} Z`;
  }, [res]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (extraPts.length >= 10) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    const x = (sx - padL) / (W - padL - padR);
    const y = maxY - ((sy - padT) / (H - padT - padB)) * (maxY - minY);
    if (x < 0 || x > 1 || y < minY || y > maxY) return;
    setExtraPts((prev) => [...prev, { x, y }]);
  };

  const primaryMeta = REG_MODELS.find((m) => m.id === primaryModel)!;
  const secondaryMeta = REG_MODELS.find((m) => m.id === secondaryModel);
  const primaryName = isEn ? primaryMeta.nameEn : primaryMeta.name;
  const secondaryName = secondaryMeta ? (isEn ? secondaryMeta.nameEn : secondaryMeta.name) : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Dataset & Primary Model Bar */}
      <div className="card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <strong style={{ fontSize: '0.92rem' }}>
            <LineChart size={15} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {t(
              '教師あり回帰：8 アルゴリズム対決（内挿精度・外挿挙動・不確実性 ±2σ）',
              'Supervised Regression: 8-Algorithm Arena (Interpolation, Extrapolation & ±2σ Uncertainty)'
            )}
          </strong>
          <div className="preset-row">
            {REG_DATASETS.map((ds) => (
              <button
                key={ds.id}
                className={`btn-secondary btn-sm ${dataset === ds.id ? 'active-pill' : ''}`}
                onClick={() => {
                  setDataset(ds.id);
                  setExtraPts([]);
                }}
              >
                {isEn ? ds.labelEn : ds.label}
              </button>
            ))}
          </div>
        </div>

        <div className="preset-row">
          {REG_MODELS.map((m) => (
            <button
              key={m.id}
              className={`btn-secondary btn-sm ${primaryModel === m.id ? 'active-pill' : ''}`}
              onClick={() => setPrimaryModel(m.id)}
            >
              {isEn ? m.nameEn : m.name}
            </button>
          ))}
        </div>
      </div>

      <div className="sim-layout">
        {/* Left: Regression SVG */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.94rem' }}>
              {isEn
                ? `Prediction Curve (Blue = ${primaryName}${secondaryMeta ? ` / Purple dashed = ${secondaryName}` : ''})`
                : `予測曲線（青＝${primaryName}${secondaryMeta ? ` ／ 紫破線＝${secondaryName}` : ''}）`}
            </strong>
            <span className="badge badge-beginner">
              {t('内挿', 'Interp.')} R² = {res.primary.r2Interp.toFixed(3)} / {t('外挿', 'Extrap.')} RMSE = {res.primary.extrapRmse.toFixed(3)}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: '100%', height: 'auto', cursor: 'crosshair' }}
            onClick={handleSvgClick}
          >
            <rect x={0} y={0} width={W} height={H} rx={10} fill="#060b16" />
            {/* Extrapolation zone highlight */}
            <rect
              x={mx(res.extrapStartX)}
              y={padT}
              width={W - padR - mx(res.extrapStartX)}
              height={H - padT - padB}
              fill="rgba(244, 63, 94, 0.10)"
            />
            <line
              x1={mx(res.extrapStartX)}
              y1={padT}
              x2={mx(res.extrapStartX)}
              y2={H - padB}
              stroke="#fb7185"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <text x={mx(res.extrapStartX) + 6} y={padT + 13} fontSize={9} fill="#fda4af" fontWeight={700}>
              {t('外挿ゾーン（未学習域）', 'Extrapolation Zone (Unseen)')}
            </text>

            {/* GPR ±2σ band */}
            {gprBand && <path d={gprBand} fill="rgba(56, 189, 248, 0.20)" />}

            {/* True curve */}
            <path d={mkPath(res.trueY)} fill="none" stroke="#94a3b8" strokeWidth={1.8} strokeDasharray="5 3" />

            {/* Secondary overlay */}
            {res.secondary && (
              <path
                d={mkPath(res.secondary.gridY)}
                fill="none"
                stroke="#c084fc"
                strokeWidth={2.2}
                strokeDasharray="6 3"
              />
            )}

            {/* Primary prediction */}
            <path d={mkPath(res.primary.gridY)} fill="none" stroke="#38bdf8" strokeWidth={2.7} />

            {/* Extrap true dots */}
            {res.testExtrap.map((p, i) => (
              <circle key={`ex-${i}`} cx={mx(p.x)} cy={my(p.y)} r={3} fill="#fb7185" fillOpacity={0.75} />
            ))}
            {/* Train points */}
            {res.train.map((p, i) => (
              <circle
                key={`tr-${i}`}
                cx={mx(p.x)}
                cy={my(p.y)}
                r={4.6}
                fill="#f59e0b"
                stroke="#fff"
                strokeWidth={1.3}
              />
            ))}

            <text x={8} y={26} fontSize={9} fill="#94a3b8">+2.2</text>
            <text x={8} y={my(0) + 3} fontSize={9} fill="#94a3b8">0.0</text>
            <text x={8} y={H - padB} fontSize={9} fill="#94a3b8">-1.6</text>
            <text x={W / 2} y={H - 8} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
              {t(
                '入力特徴量 x (0.0 〜 1.0) · グラフ内クリックで任意位置に訓練点（橙）を追加可能',
                'Input feature x (0.0 – 1.0) · Click plot to add training points (amber)'
              )}
            </text>
          </svg>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.75rem' }}>
            <span style={{ color: '#94a3b8' }}>{t('-- 真の物性関数', '-- True property function')}</span>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>― {t('主モデル', 'Primary')} ({primaryName})</span>
            {secondaryMeta && (
              <span style={{ color: '#c084fc', fontWeight: 700 }}>-- {t('比較モデル', 'Overlay')} ({secondaryName})</span>
            )}
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>● {t(`訓練点 (${res.train.length}点)`, `Train (${res.train.length} pts)`)}</span>
            <span style={{ color: '#fb7185' }}>{t('■ 赤帯＝外挿検証域', '■ Red band = Extrapolation test')}</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn-secondary btn-sm" onClick={() => setSeed((s) => s + 7)}>
              <Shuffle size={14} /> {t('訓練データを再生成', 'Regenerate Training Data')}
            </button>
            {extraPts.length > 0 && (
              <button className="btn-ghost btn-sm" onClick={() => setExtraPts([])}>
                <RotateCcw size={14} /> {t(`追加点 (${extraPts.length}) をリセット`, `Reset Added (${extraPts.length})`)}
              </button>
            )}
          </div>
        </div>

        {/* Right: Metrics, Overlay Compare, Sliders */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t('訓練 RMSE', 'Train RMSE')}</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {res.primary.trainRmse.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('内挿テスト RMSE', 'Interp. RMSE')}</div>
              <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                {res.primary.interpRmse.toFixed(3)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('外挿テスト RMSE', 'Extrap. RMSE')}</div>
              <div className="metric-box-val" style={{ color: 'var(--rose)' }}>
                {res.primary.extrapRmse.toFixed(3)}
              </div>
            </div>
          </div>

          {res.secondary && secondaryMeta && (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 8,
                background: 'var(--violet-bg)',
                border: '1px solid var(--border-strong)',
                fontSize: '0.78rem',
              }}
            >
              <strong>{isEn ? `Overlay (${secondaryName}): ` : `比較モデル（${secondaryName}）：`}</strong>
              {t('内挿', 'Interp.')} RMSE = <strong>{res.secondary.interpRmse.toFixed(3)}</strong> (R² ={' '}
              {res.secondary.r2Interp.toFixed(3)}) {isEn ? '/ Extrap.' : '／ 外挿'} RMSE ={' '}
              <strong>{res.secondary.extrapRmse.toFixed(3)}</strong>
            </div>
          )}

          <div className="control-group">
            <div className="control-label">
              <span>{t('重ねて比較するモデル（紫破線）', 'Overlay Comparison Model (Purple Dashed)')}</span>
            </div>
            <select
              value={secondaryModel}
              onChange={(e) => setSecondaryModel(e.target.value as MLRegModelType | 'none')}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="none">{t('比較なし（単体表示）', 'None (Single Model)')}</option>
              {REG_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {isEn ? `${m.nameEn} (${m.tagEn})` : `${m.name}（${m.tag}）`}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>{t('モデル複雑度（次数 / 木の深さ / MLP ユニット数 / 1/k）', 'Model Complexity (Degree / Tree Depth / MLP Units / 1/k)')}</span>
              <span className="control-value">Lv.{complexity} / 10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={complexity}
              onChange={(e) => setComplexity(parseInt(e.target.value, 10))}
            />
          </div>

          {level !== 'beginner' && (
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('観測ノイズ σ', 'Observation Noise σ')}</span>
                  <span className="control-value">{noiseStd.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={0.45}
                  step={0.02}
                  value={noiseStd}
                  onChange={(e) => setNoiseStd(parseFloat(e.target.value))}
                />
              </div>
              <div className="control-group">
                <div className="control-label">
                  <span>{t('訓練データ数', 'Training Samples')}</span>
                  <span className="control-value">{numTrain} {t('点', 'pts')}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={45}
                  step={3}
                  value={numTrain}
                  onChange={(e) => setNumTrain(parseInt(e.target.value, 10))}
                />
              </div>
            </div>
          )}

          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.8rem' }}>
            <strong>{isEn ? `${primaryName} Characteristics:` : `${primaryName} の特徴：`}</strong>
            <br />
            {isEn ? primaryMeta.noteEn : primaryMeta.note}
            <br />
            <span className="text-muted">
              {isEn ? (
                <>
                  * On "Exponential Growth (Extrapolation)", overlay <strong>GPR</strong> with <strong>Random Forest / GBDT</strong> to see the crucial contrast: tree models flatten horizontally outside the training range, while GPR widens its ±2σ band to warn of extrapolation risk.
                </>
              ) : (
                <>
                  ※「指数上昇（外挿テスト）」で <strong>GPR</strong> と <strong>ランダムフォレスト／GBDT</strong> を重ねると、木モデルが外挿ゾーンで水平になる一方、GPR は ±2σ の不確実性帯を広げて危険を知らせる決定的な違いを一目で体感できます。
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
