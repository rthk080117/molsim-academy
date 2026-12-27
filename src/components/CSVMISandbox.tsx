import React, { useMemo, useState } from 'react';
import { Upload, Table2, BarChart3 } from 'lucide-react';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const SAMPLE_SOLVENT_CSV = `Solvent,MW,Dipole_D,HB_Donor,HB_Acceptor,SurfaceArea_A2,BoilingPt_C
Water,18.0,1.85,2,2,43.2,100.0
Methanol,32.0,1.70,1,1,62.5,64.7
Ethanol,46.1,1.69,1,1,87.5,78.4
Propanol,60.1,1.68,1,1,110.2,97.2
Butanol,74.1,1.66,1,1,132.8,117.7
Acetone,58.1,2.88,0,1,98.0,56.1
Acetonitrile,41.1,3.92,0,1,76.4,81.6
DMSO,78.1,3.96,0,2,106.0,189.0
DMF,73.1,3.82,0,1,109.5,153.0
THF,72.1,1.75,0,1,105.0,66.0
Chloroform,119.4,1.04,1,0,112.0,61.2
DCM,84.9,1.60,0,0,88.5,39.6
EthylAcetate,88.1,1.78,0,2,126.0,77.1
Hexane,86.2,0.00,0,0,158.0,68.7
Heptane,100.2,0.00,0,0,181.0,98.4
Benzene,78.1,0.00,0,0,121.0,80.1
Toluene,92.1,0.36,0,0,143.0,110.6
Glycerol,92.1,2.56,3,3,118.0,290.0`;

interface ParsedTable {
  headers: string[];
  numericCols: string[];
  rows: Record<string, string | number>[];
}

function parseCSV(text: string): ParsedTable {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 3) return { headers: [], numericCols: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows: Record<string, string | number>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((c) => c.trim());
    if (parts.length !== headers.length) continue;
    const obj: Record<string, string | number> = {};
    headers.forEach((h, idx) => {
      const num = Number(parts[idx]);
      obj[h] = parts[idx] !== '' && Number.isFinite(num) ? num : parts[idx];
    });
    rows.push(obj);
  }

  const numericCols = headers.filter(
    (h) => rows.length > 0 && rows.every((r) => typeof r[h] === 'number')
  );
  return { headers, numericCols, rows };
}

function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    }
    if (piv !== c) {
      const tmp = M[c];
      M[c] = M[piv];
      M[piv] = tmp;
    }
    const d = M[c][c];
    if (Math.abs(d) < 1e-12) continue;
    for (let j = c; j <= n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c];
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  return M.map((row) => row[n]);
}

function fitStandardizedRidge(X: number[][], y: number[], lambda = 0.25) {
  const n = X.length;
  const p = X[0]?.length ?? 0;
  const means = new Array<number>(p).fill(0);
  const stds = new Array<number>(p).fill(1);
  for (let j = 0; j < p; j++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += X[i][j];
    means[j] = s / n;
    let v = 0;
    for (let i = 0; i < n; i++) v += (X[i][j] - means[j]) ** 2;
    stds[j] = Math.sqrt(v / n) || 1;
  }
  const yMean = y.reduce((a, b) => a + b, 0) / n;

  const Z = X.map((row) => row.map((v, j) => (v - means[j]) / stds[j]));
  const ZtZ: number[][] = Array.from({ length: p }, () => new Array(p).fill(0));
  const Zty: number[] = new Array(p).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) {
      Zty[j] += Z[i][j] * (y[i] - yMean);
      for (let k = 0; k < p; k++) ZtZ[j][k] += Z[i][j] * Z[i][k];
    }
  }
  for (let j = 0; j < p; j++) ZtZ[j][j] += lambda;
  const w = solveLinear(ZtZ, Zty);

  return {
    means,
    stds,
    yMean,
    weights: w,
    predict: (row: number[]) => {
      let s = yMean;
      for (let j = 0; j < p; j++) s += w[j] * ((row[j] - means[j]) / stds[j]);
      return s;
    },
    shapRow: (row: number[]) =>
      w.map((wj, j) => wj * ((row[j] - means[j]) / stds[j])),
  };
}

function pearson(a: number[], b: number[]): number {
  const n = a.length;
  if (n < 2) return 0;
  const ma = a.reduce((s, v) => s + v, 0) / n;
  const mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - ma;
    const y = b[i] - mb;
    num += x * y;
    da += x * x;
    db += y * y;
  }
  const den = Math.sqrt(da * db);
  return den > 1e-12 ? num / den : 0;
}

interface CSVMISandboxProps {
  level: DifficultyLevel;
}

export const CSVMISandbox: React.FC<CSVMISandboxProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [csvText, setCsvText] = useState<string>(SAMPLE_SOLVENT_CSV);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [targetCol, setTargetCol] = useState<string>('BoilingPt_C');
  const [lambda, setLambda] = useState<number>(0.3);
  const [cvFolds, setCvFolds] = useState<number>(5);
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(0);

  const parsed = useMemo(() => parseCSV(csvText), [csvText]);

  const effectiveTarget = parsed.numericCols.includes(targetCol)
    ? targetCol
    : parsed.numericCols[parsed.numericCols.length - 1] ?? '';

  const featureCols = useMemo(
    () => parsed.numericCols.filter((c) => c !== effectiveTarget),
    [parsed.numericCols, effectiveTarget]
  );

  const analysis = useMemo(() => {
    if (parsed.rows.length < 5 || featureCols.length === 0 || !effectiveTarget) return null;

    const X = parsed.rows.map((r) => featureCols.map((c) => Number(r[c])));
    const y = parsed.rows.map((r) => Number(r[effectiveTarget]));
    const n = y.length;

    // k-fold cross-validation (or LOOCV when cvFolds === 0)
    const kFolds = cvFolds === 0 ? n : Math.min(cvFolds, n);
    const cvPreds = new Array<number>(n).fill(0);
    for (let f = 0; f < kFolds; f++) {
      const trX: number[][] = [];
      const trY: number[] = [];
      const vaIdx: number[] = [];
      for (let i = 0; i < n; i++) {
        if (i % kFolds === f) vaIdx.push(i);
        else {
          trX.push(X[i]);
          trY.push(y[i]);
        }
      }
      const m = fitStandardizedRidge(trX, trY, lambda);
      for (const idx of vaIdx) cvPreds[idx] = m.predict(X[idx]);
    }

    const yMean = y.reduce((a, b) => a + b, 0) / n;
    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
      ssRes += (y[i] - cvPreds[i]) ** 2;
      ssTot += (y[i] - yMean) ** 2;
    }
    const cvRmse = Math.sqrt(ssRes / n);
    const cvR2 = ssTot > 1e-12 ? 1 - ssRes / ssTot : 0;

    // Full fit for SHAP-like linear additive explanations
    const fullModel = fitStandardizedRidge(X, y, lambda);
    const safeIdx = Math.min(selectedRowIdx, n - 1);
    const rowShap = fullModel.shapRow(X[safeIdx]);
    const rowPred = fullModel.predict(X[safeIdx]);

    // Correlation matrix (numericCols up to 6)
    const corrCols = parsed.numericCols.slice(0, 6);
    const corrMat = corrCols.map((c1) =>
      corrCols.map((c2) =>
        pearson(
          parsed.rows.map((r) => Number(r[c1])),
          parsed.rows.map((r) => Number(r[c2]))
        )
      )
    );

    const labelCol = parsed.headers.find((h) => !parsed.numericCols.includes(h));
    const rowLabels = parsed.rows.map((r, i) =>
      labelCol ? String(r[labelCol]) : `Sample #${i + 1}`
    );

    return {
      y,
      cvPreds,
      cvRmse,
      cvR2,
      yMean,
      weights: fullModel.weights,
      rowShap,
      rowPred,
      rowTrue: y[safeIdx],
      rowLabel: rowLabels[safeIdx],
      rowLabels,
      corrCols,
      corrMat,
    };
  }, [parsed, featureCols, effectiveTarget, lambda, cvFolds, selectedRowIdx]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
        setUploadedFileName(file.name);
        setSelectedRowIdx(0);
      }
    };
    reader.readAsText(file);
  };

  const sourceName = uploadedFileName
    ? t(`アップロード: ${uploadedFileName}`, `Uploaded: ${uploadedFileName}`)
    : t('内蔵サンプル：有機溶媒18種の物性データ', 'Built-in sample: 18 organic solvents dataset');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Upload & Target Selector */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Table2 size={16} className="text-accent" /> {t('ローカル CSV 持ち込み MI サンドボックス（ブラウザ内完結・外部送信なし）', 'Local CSV MI Sandbox (100% In-Browser · Zero Server Upload)')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t('現在データ', 'Current dataset')}: <strong>{sourceName}</strong> ({parsed.rows.length} {t('行', 'rows')} × {parsed.numericCols.length} {t('数値列', 'numeric cols')})
            </div>
          </div>
          <div className="preset-row">
            <label className="btn-primary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> {t('自分の CSV を読み込む', 'Load Your CSV')}
              <input
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </label>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                setCsvText(SAMPLE_SOLVENT_CSV);
                setUploadedFileName(null);
                setTargetCol('BoilingPt_C');
              }}
            >
              {t('サンプルCSVに戻す', 'Reset to Sample CSV')}
            </button>
          </div>
        </div>

        <div className="grid-3" style={{ gap: 12 }}>
          <div className="control-group">
            <label className="control-label">{t('目的変数 y（予測したい物性）', 'Target Variable y (Property to Predict)')}</label>
            <select
              className="sim-select"
              value={effectiveTarget}
              onChange={(e) => setTargetCol(e.target.value)}
            >
              {parsed.numericCols.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {level !== 'beginner' && (
            <div className="control-group">
              <div className="control-label">
                <span>{t('Ridge 正則化 λ', 'Ridge Regularization λ')}</span>
                <span className="control-value">{lambda.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={5.0}
                step={0.05}
                value={lambda}
                onChange={(e) => setLambda(parseFloat(e.target.value))}
              />
            </div>
          )}

          {level === 'advanced' && (
            <div className="control-group">
              <label className="control-label">{t('交差検証 k-fold 分割数', 'Cross-Validation k-Folds')}</label>
              <select
                className="sim-select"
                value={cvFolds}
                onChange={(e) => setCvFolds(parseInt(e.target.value, 10))}
              >
                <option value={3}>3-fold CV</option>
                <option value={5}>{t('5-fold CV（標準）', '5-fold CV (Standard)')}</option>
                <option value={10}>10-fold CV</option>
                <option value={0}>{t('LOOCV（1個抜き交差検証）', 'LOOCV (Leave-One-Out CV)')}</option>
              </select>
            </div>
          )}

          {analysis && (
            <div className="control-group">
              <label className="control-label">{t('SHAP 寄与分解を見るサンプル', 'Sample for SHAP Contribution Breakdown')}</label>
              <select
                className="sim-select"
                value={Math.min(selectedRowIdx, analysis.rowLabels.length - 1)}
                onChange={(e) => setSelectedRowIdx(parseInt(e.target.value, 10))}
              >
                {analysis.rowLabels.map((lbl, idx) => (
                  <option key={idx} value={idx}>
                    {lbl} ({t('実測', 'True')} {analysis.y[idx].toFixed(1)})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {analysis && (
        <div className="grid-2">
          {/* Left: 5-Fold CV Parity Plot */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: '0.92rem' }}>
                {isEn
                  ? `${cvFolds === 0 ? 'LOOCV' : `${cvFolds}-Fold CV`} Parity Plot (Observed vs Predicted)`
                  : `${cvFolds === 0 ? 'LOOCV' : `${cvFolds}-分割交差検証（CV）`} 実測 vs 予測プロット`}
              </strong>
              <span className="badge badge-beginner">
                CV R² = {analysis.cvR2.toFixed(3)} · RMSE = {analysis.cvRmse.toFixed(1)}
              </span>
            </div>

            {(() => {
              const W = 400;
              const H = 220;
              const padL = 42;
              const padR = 14;
              const padT = 14;
              const padB = 30;
              const all = [...analysis.y, ...analysis.cvPreds];
              const minV = Math.min(...all);
              const maxV = Math.max(...all);
              const span = Math.max(1e-3, maxV - minV);
              const mx = (v: number) => padL + ((v - minV) / span) * (W - padL - padR);
              const my = (v: number) => padT + ((maxV - v) / span) * (H - padT - padB);

              return (
                <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
                  <rect x={0} y={0} width={W} height={H} rx={10} fill="#060b16" />
                  <line
                    x1={mx(minV)}
                    y1={my(minV)}
                    x2={mx(maxV)}
                    y2={my(maxV)}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                  />
                  {analysis.y.map((yv, i) => (
                    <circle
                      key={i}
                      cx={mx(yv)}
                      cy={my(analysis.cvPreds[i])}
                      r={i === selectedRowIdx ? 6.5 : 4.5}
                      fill={i === selectedRowIdx ? '#34d399' : '#38bdf8'}
                      stroke="#fff"
                      strokeWidth={1.2}
                    />
                  ))}
                  <text x={W / 2} y={H - 7} fontSize={9.5} fill="#94a3b8" textAnchor="middle">
                    {t(`実測値 (${effectiveTarget}) — 対角線に近いほど高精度`, `Observed (${effectiveTarget}) — closer to diagonal = higher accuracy`)}
                  </text>
                </svg>
              );
            })()}

            {/* Correlation Matrix */}
            <strong style={{ fontSize: '0.84rem', marginTop: 4 }}>{t('相関係数マトリクス（上位6数値列）', 'Pearson Correlation Matrix (Top 6 Numeric Columns)')}</strong>
            <div style={{ overflowX: 'auto' }}>
              <table className="styled-table" style={{ fontSize: '0.73rem' }}>
                <thead>
                  <tr>
                    <th />
                    {analysis.corrCols.map((c) => (
                      <th key={c} style={{ padding: '5px 6px' }}>{c.slice(0, 7)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {analysis.corrCols.map((c, i) => (
                    <tr key={c}>
                      <td style={{ fontWeight: 700, padding: '5px 6px' }}>{c.slice(0, 8)}</td>
                      {analysis.corrMat[i].map((r, j) => {
                        const bg =
                          r >= 0
                            ? `rgba(14, 165, 233, ${Math.abs(r) * 0.45})`
                            : `rgba(244, 63, 94, ${Math.abs(r) * 0.45})`;
                        return (
                          <td
                            key={j}
                            className="mono"
                            style={{ background: bg, textAlign: 'center', padding: '5px 6px', color: 'var(--text-primary)' }}
                          >
                            {r.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: SHAP-style Individual Waterfall Breakdown */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <strong style={{ fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <BarChart3 size={16} className="text-accent" /> {t('SHAP 風 特徴量寄与度分解', 'SHAP-Style Feature Attribution')}: {analysis.rowLabel}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              {t(
                `基準値 φ₀（全体平均 ${analysis.yMean.toFixed(1)}）に対し、各特徴量が予測値をどれだけ押し上げたか（＋赤）／押し下げたか（−青）を可視化しています。`,
                `Shows how each feature pushes the prediction above (+ red) or below (− blue) the baseline mean φ₀ (${analysis.yMean.toFixed(1)}).`
              )}
            </div>

            <div className="metric-grid">
              <div className="metric-box">
                <div className="metric-box-label">{t('全体平均 φ₀', 'Baseline Mean φ₀')}</div>
                <div className="metric-box-val">{analysis.yMean.toFixed(1)}</div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('モデル予測 ŷ', 'Predicted ŷ')}</div>
                <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                  {analysis.rowPred.toFixed(1)}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-box-label">{t('実測値 y', 'Observed y')}</div>
                <div className="metric-box-val" style={{ color: 'var(--emerald)' }}>
                  {analysis.rowTrue.toFixed(1)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 4 }}>
              {(() => {
                const maxAbs = Math.max(1, ...analysis.rowShap.map((v) => Math.abs(v)));
                return featureCols.map((col, idx) => {
                  const val = analysis.rowShap[idx];
                  const pct = (Math.abs(val) / maxAbs) * 100;
                  const pos = val >= 0;
                  return (
                    <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <strong>{col}</strong>
                        <span
                          className="mono"
                          style={{ color: pos ? 'var(--rose)' : 'var(--accent)', fontWeight: 700 }}
                        >
                          {pos ? '+' : ''}
                          {val.toFixed(2)}
                        </span>
                      </div>
                      <div
                        style={{
                          height: 10,
                          borderRadius: 6,
                          background: 'var(--bg-subtle)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: pos ? '#f43f5e' : '#0284c7',
                            borderRadius: 6,
                          }}
                        />
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
