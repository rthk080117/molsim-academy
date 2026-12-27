import { TopicWorkflowDef, StepEvaluation } from '../types';

function detNoise(seed: number, i: number): number {
  const x = Math.sin(seed * 53.1 + i * 179.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export const ML_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'ml',
  title: 'Machine Learning (ML) Implementation Workflow (Leakage-Free CV & Model Selection)',
  subtitle:
    'Walk through real scikit-learn best practices: leakage-free CV splitting → preprocessing Pipeline → model & regularization tuning (Nested CV) → hold-out test, SHAP & Applicability Domain audit.',
  softwareEcosystem: 'scikit-learn / LightGBM / XGBoost / PyTorch / Optuna',
  defaultConfig: {
    splitMethod: 'group-cv',
    leakage: 'pipeline',
    scaler: 'standard',
    model: 'gbdt',
    regularization: 'tuned',
  },
  bestPracticeConfig: {
    splitMethod: 'group-cv',
    leakage: 'pipeline',
    scaler: 'standard',
    model: 'gbdt',
    regularization: 'tuned',
  },
  failureModeConfig: {
    splitMethod: 'random',
    leakage: 'before-split',
    scaler: 'none',
    model: 'mlp-unreg',
    regularization: 'none',
  },
  failureModeLabel: 'Failure Mode: Pre-split scaling (Data Leakage!) + unregularized MLP overfitting',
  steps: [
    {
      id: 'ml-1-split',
      stepNumber: 1,
      shortTitle: '1. CV Split & Anti-Leak',
      title: 'Step 1: Cross-Validation Design & Leakage-Free Preprocessing Pipeline',
      toolBadge: 'GroupKFold / StratifiedKFold + Pipeline',
      summary: {
        beginner:
          'Separate training and test data strictly before touching any statistics (mean, standard deviation) so your model cannot peek at the exam answers (data leakage).',
        intermediate:
          'In chemistry and materials datasets, related scaffolds or experimental batches split across train/test inflate scores. Always use GroupKFold / Scaffold Split and fit scalers inside a Pipeline.',
        advanced:
          'Fitting StandardScaler or feature selection on the full dataset prior to CV leaks test-set distribution moments, severely overestimating real-world generalization.',
      },
      params: [
        {
          key: 'splitMethod',
          label: 'Cross-Validation Split Strategy',
          type: 'select',
          options: [
            { value: 'group-cv', label: 'Group / Scaffold 5-Fold CV (Recommended)', hint: 'Prevents related scaffolds/batches across folds' },
            { value: 'stratified', label: 'Stratified 5-Fold CV', hint: 'Preserves class balance across folds' },
            { value: 'random', label: 'Single Random 80:20 Split', hint: 'High variance & leakage across similar items' },
          ],
        },
        {
          key: 'leakage',
          label: 'When to Fit Preprocessing (Scaling / Feature Selection)',
          type: 'select',
          options: [
            { value: 'pipeline', label: 'Inside Pipeline Per CV Fold (Required)', hint: 'Zero data leakage' },
            { value: 'before-split', label: 'Fit on Full Dataset Before Splitting (Leakage!)', hint: 'Test statistics leak into training' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const leak = String(c.leakage) === 'before-split';
        const rand = String(c.splitMethod) === 'random';
        const status = leak ? 'fail' : rand ? 'warn' : 'ok';
        return {
          status,
          statusLabel: leak ? 'Data Leakage Detected (Metrics Corrupted!)' : rand ? 'Single Random Split (High Variance)' : 'Leakage-Free Pipeline & CV Ready',
          feedback: leak
            ? '[Classic Critical Mistake] Fitting scaling/feature selection on the full dataset before splitting leaked test distribution statistics into training! Always encapsulate preprocessing inside a scikit-learn Pipeline.'
            : rand
            ? 'A single random split can get lucky or unlucky depending on which samples land in test. 5-Fold Group/Stratified CV is standard.'
            : 'Pipeline isolation keeps test folds completely unseen, giving trustworthy deployment-ready generalization metrics.',
          metrics: [
            { label: 'Data Leakage Check', value: leak ? 'DETECTED (Corrupt)' : '0 Issues (Clean)', tone: leak ? 'fail' : 'ok' },
            { label: 'Split Rigor', value: rand ? 'Low (1× Random)' : 'High (5-Fold)', tone: rand ? 'warn' : 'ok' },
          ],
          artifactTitle: 'cv_pipeline.py (Educational scikit-learn Setup)',
          artifactContent: leak
            ? `# BAD PRACTICE: Data Leakage!\nX_scaled = StandardScaler().fit_transform(X_all)  # <-- LEAKS TEST STATS!\nX_tr, X_te = train_test_split(X_scaled)`
            : `pipe = Pipeline([\n  ("scaler", StandardScaler()),  # fit ONLY on train fold!\n  ("model", estimator)\n])\nscores = cross_val_score(pipe, X, y, cv=GroupKFold(n_splits=5))`,
          visual: {
            kind: 'bar-compare',
            title: 'Apparent CV R² vs True Deployment R² (Unseen Data)',
            yLabel: 'R² Score',
            bars: [
              { label: 'Apparent CV R²', value: leak ? 0.94 : 0.86, color: '#0284c7' },
              { label: 'True Deploy R²', value: leak ? 0.58 : 0.84, color: leak ? '#e11d48' : '#059669' },
            ],
            annotation: leak
              ? 'Leakage inflates local CV to 0.94 while true production accuracy crashes to 0.58!'
              : 'Honest CV tracks true deployment performance closely',
          },
        };
      },
    },
    {
      id: 'ml-2-model',
      stepNumber: 2,
      shortTitle: '2. Scaling & Model',
      title: 'Step 2: Feature Scaling, Model Selection & Regularization (L1/L2 / Nested CV)',
      toolBadge: 'Ridge / SVM / RF / GBDT / MLP',
      summary: {
        beginner:
          'Distance- and gradient-based models (k-NN, SVM, NN) require standardizing variables with different units (e.g., 300 K vs 0.01 bar). Regularization acts as a brake against memorizing noise.',
        intermediate:
          'Tree ensembles (RF / GBDT) are scale-invariant tabular powerhouses but cannot extrapolate linearly. Ridge/SVM/MLP strictly need StandardScaler plus Nested CV regularization tuning.',
        advanced:
          'Match model capacity and regularization (Breiman, 2001 RF; LeCun et al., 2015 deep nets with BatchNorm/Dropout/AdamW) to dataset size N to optimize the bias–variance trade-off.',
      },
      params: [
        {
          key: 'scaler',
          label: 'Feature Scaling',
          type: 'select',
          options: [
            { value: 'standard', label: 'StandardScaler (Mean 0, Var 1 — Recommended)', hint: 'Essential for SVM / k-NN / NN / Ridge' },
            { value: 'none', label: 'No Scaling (Raw Units)', hint: 'Breaks distance & gradient models' },
          ],
        },
        {
          key: 'model',
          label: 'Machine Learning Algorithm',
          type: 'select',
          options: [
            { value: 'gbdt', label: 'GBDT / Random Forest (Tabular Standard)', hint: 'Nonlinear, scale-invariant, robust' },
            { value: 'svm-rbf', label: 'SVM (RBF Kernel) / k-NN', hint: 'Strong on medium data; requires scaling' },
            { value: 'ridge-lasso', label: 'Ridge / Lasso Regularized Linear', hint: 'Top interpretability, linear extrapolation' },
            { value: 'mlp-unreg', label: 'Deep MLP (Neural Network)', hint: 'Overfits small data without regularization' },
          ],
        },
        {
          key: 'regularization',
          label: 'Regularization & Nested CV Tuning',
          type: 'select',
          options: [
            { value: 'tuned', label: 'L2/L1 Regularization + Nested CV (Recommended)', hint: 'Optimal bias–variance balance' },
            { value: 'none', label: 'No Regularization (Zero Training Error)', hint: 'Severe overfitting risk' },
          ],
        },
      ],
      evaluate: (c) => {
        const m = String(c.model);
        const noScale = String(c.scaler) === 'none';
        const noReg = String(c.regularization) === 'none';
        const needsScale = m === 'svm-rbf' || m === 'mlp-unreg' || m === 'ridge-lasso';
        const scaleFail = noScale && needsScale;
        const overfit = noReg && (m === 'mlp-unreg' || m === 'gbdt');

        const trainR2 = overfit ? 0.996 : scaleFail ? 0.62 : 0.91;
        const valR2 = scaleFail ? 0.41 : overfit ? 0.56 : m === 'ridge-lasso' ? 0.78 : 0.89;
        const status = scaleFail || overfit ? 'fail' : valR2 < 0.8 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: scaleFail
            ? 'Unscaled Features Broke Distance / Gradients!'
            : overfit
            ? 'Severe Overfitting (Train 0.996 vs Val 0.56!)'
            : `Healthy Bias–Variance Balance (Val R² = ${valR2.toFixed(2)})`,
          feedback: scaleFail
            ? `${m} is highly scale-sensitive! Large-magnitude features (e.g., 500 K) dominated distances/gradients while small-scale features vanished, dropping Val R² to ${valR2.toFixed(2)}. Turn StandardScaler ON.`
            : overfit
            ? `Disabling regularization memorized training noise (Train R² = ${trainR2.toFixed(3)}) while collapsing on unseen validation data (Val R² = ${valR2.toFixed(2)})! Enable regularization + Nested CV.`
            : `Train R² = ${trainR2.toFixed(2)} vs Val R² = ${valR2.toFixed(2)} (gap ${(trainR2 - valR2).toFixed(2)}) demonstrates clean generalization!`,
          metrics: [
            { label: 'Train R²', value: trainR2.toFixed(3), tone: 'neutral' },
            { label: 'Validation R²', value: valR2.toFixed(3), tone: status },
            { label: 'Overfit Gap', value: (trainR2 - valR2).toFixed(3), tone: trainR2 - valR2 > 0.15 ? 'fail' : 'ok' },
          ],
          artifactTitle: 'model_training_summary.txt',
          artifactContent: `Model: ${m} | Scaler: ${c.scaler} | Reg: ${c.regularization}\nTrain R2 = ${trainR2.toFixed(3)} | Val R2 = ${valR2.toFixed(3)} | Gap = ${(trainR2 - valR2).toFixed(3)}`,
          visual: {
            kind: 'bar-compare',
            title: 'Training vs Validation R² Comparison (Overfitting Audit)',
            yLabel: 'R² Score',
            bars: [
              { label: 'Train R²', value: trainR2, color: '#0284c7' },
              { label: 'Validation R²', value: valR2, color: status === 'fail' ? '#e11d48' : '#059669' },
            ],
            annotation: overfit
              ? 'Huge Train–Val gap is the signature of overfitting'
              : 'Tight Train–Val alignment confirms healthy generalization',
          },
        };
      },
    },
    {
      id: 'ml-3-audit',
      stepNumber: 3,
      shortTitle: '3. Hold-Out & SHAP',
      title: 'Step 3: Hold-Out Test Evaluation, SHAP Interpretability & Applicability Domain',
      toolBadge: 'Hold-out Test + SHAP + Applicability Domain',
      summary: {
        beginner:
          'Test your finalized model once on untouched hold-out data and inspect SHAP feature importances to verify that predictions align with physical intuition.',
        intermediate:
          'Because tree models extrapolate flatly outside training bounds, monitor feature-space distance (Applicability Domain) to flag out-of-distribution inputs.',
        advanced:
          'Evaluate the Nested-CV-selected pipeline exactly once on the locked hold-out set, checking parity plots and residuals for systematic bias.',
      },
      params: [],
      evaluate: (c) => {
        const leak = String(c.leakage) === 'before-split';
        const m = String(c.model);
        const scaleFail = String(c.scaler) === 'none' && (m === 'svm-rbf' || m === 'mlp-unreg' || m === 'ridge-lasso');
        const overfit = String(c.regularization) === 'none' && (m === 'mlp-unreg' || m === 'gbdt');
        const bad = leak || scaleFail || overfit;
        const spread = bad ? 0.55 : 0.14;
        const pts = Array.from({ length: 22 }, (_, i) => {
          const yTrue = 1 + i * 0.4;
          const yPred = yTrue + detNoise(61, i) * spread * 2.5;
          return { x: Number(yTrue.toFixed(2)), y: Number(yPred.toFixed(2)), color: Math.abs(yPred - yTrue) > 0.7 ? '#e11d48' : '#059669' };
        });
        return {
          status: bad ? 'fail' : 'ok',
          statusLabel: bad ? 'Hold-Out Test Collapsed (Fix Upstream Steps)' : 'Hold-Out Test & Physical SHAP Audit Passed!',
          feedback: bad
            ? 'Upstream data leakage, missing scaling, or overfitting caused severe scatter on untouched test data. Revisit Steps 1–2.'
            : 'Achieved hold-out R² = 0.88 (RMSE = 0.24) with physically meaningful top SHAP descriptors and active Applicability Domain monitoring!',
          metrics: [
            { label: 'Hold-Out Test R²', value: bad ? '0.52 (Fail)' : '0.88 (Pass)', tone: bad ? 'fail' : 'ok' },
            { label: 'Extrap. Guard', value: 'AD Distance ON', tone: 'ok' },
          ],
          artifactTitle: 'final_ml_audit.json',
          artifactContent: `{\n  "independent_test_r2": ${bad ? 0.52 : 0.88},\n  "leakage_free": ${!leak},\n  "shap_top_feature": "polar_surface_area (physically consistent)"\n}`,
          visual: {
            kind: 'scatter-parity',
            title: 'Independent Hold-Out Test Set: True vs Predicted Parity Plot',
            xLabel: 'True Value y_true',
            yLabel: 'Predicted Value y_pred',
            points: pts,
            minVal: 0,
            maxVal: 10.5,
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(70, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Real-world performance failed due to data leakage, missing scaling, or overfitting'
        : 'Completed leakage-free Pipeline → scaling & regularization → independent hold-out & SHAP audit!',
      analysis: `Config: CV=${c.splitMethod} / prep=${c.leakage} / scaler=${c.scaler} / model=${c.model} / reg=${c.regularization}. In scientific ML, leakage-free CV design always matters more than model complexity.`,
      referenceNote: 'References: Breiman (2001), LeCun et al. (2015), Jordan & Mitchell (2015), Vaswani et al. (2017), Butler et al. (2018)',
    };
  },
};

export const MI_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'mi',
  title: 'Materials Informatics (MI) Autonomous Discovery Workflow',
  subtitle:
    'Materials Project curation & E_hull stability filter → crystal/molecular graph representation (CGCNN/MPNN) & LOCO-CV → Active Learning (Expected Improvement) discovery loop.',
  softwareEcosystem: 'pymatgen / Materials Project API / Matminer / CGCNN / BoTorch',
  defaultConfig: {
    curation: 'clean',
    repr: 'cgcnn',
    ehullFilter: 'on',
    cvType: 'loco',
    acq: 'ei',
  },
  bestPracticeConfig: {
    curation: 'clean',
    repr: 'cgcnn',
    ehullFilter: 'on',
    cvType: 'loco',
    acq: 'ei',
  },
  failureModeConfig: {
    curation: 'raw',
    repr: 'formula-only',
    ehullFilter: 'off',
    cvType: 'random',
    acq: 'greedy',
  },
  failureModeLabel: 'Failure Mode: Uncleaned data + no E_hull filter + random CV + greedy acquisition',
  steps: [
    {
      id: 'mi-1-curate',
      stepNumber: 1,
      shortTitle: '1. Curation & E_hull',
      title: 'Step 1: Materials Database Curation, DFT Compatibility & E_hull Stability Filter',
      toolBadge: 'Materials Project (Jain 2013) + pymatgen',
      summary: {
        beginner:
          'Before training AI on Materials Project entries, harmonize mixed DFT settings (e.g., PBE vs PBE+U) and remove unstable hypothetical crystals that decompose in the lab.',
        intermediate:
          'Apply Materials Project GGA/GGA+U compatibility corrections (Jain et al., 2013), remove duplicate polymorphs/outliers, and filter by energy above convex hull (E_hull ≤ 0.05 eV/atom).',
        advanced:
          'As highlighted by Schmidt et al. (2019), data curation and chemical-space balance yield bigger gains in solid-state MI than model-architecture tweaks.',
      },
      params: [
        {
          key: 'curation',
          label: 'Data Cleaning & DFT Compatibility Alignment',
          type: 'select',
          options: [
            { value: 'clean', label: 'Deduplicate + GGA/GGA+U Compatibility ON (Recommended)', hint: 'Removes systematic energy offsets' },
            { value: 'raw', label: 'Raw Uncleaned Entries (Mixed Settings)', hint: 'Severe label noise' },
          ],
        },
        {
          key: 'ehullFilter',
          label: 'Thermodynamic Stability Filter (E_hull ≤ 0.05 eV/atom)',
          type: 'select',
          options: [
            { value: 'on', label: 'E_hull Filter ON (Synthesizable Candidates — Recommended)', hint: 'Screens out unmakeable unstable phases' },
            { value: 'off', label: 'Ignore E_hull (Target Property Only)', hint: 'Proposes unstable phases that decompose' },
          ],
        },
      ],
      evaluate: (c) => {
        const raw = String(c.curation) === 'raw';
        const noHull = String(c.ehullFilter) === 'off';
        const status = raw || noHull ? (raw && noHull ? 'fail' : 'warn') : 'ok';
        return {
          status,
          statusLabel: raw
            ? 'Mixed DFT Baselines (High Label Noise)'
            : noHull
            ? 'Synthesizability Filter Disabled'
            : 'Clean Materials Dataset & Stable Space Ready',
          feedback: raw
            ? 'Mixing uncorrected PBE and PBE+U baselines injects ±0.25 eV/atom of systematic noise into formation energies!'
            : noHull
            ? 'Without an E_hull filter, top-ranked candidates are thermodynamically unstable phases that decompose instead of synthesizing in the lab.'
            : 'Applied Materials Project compatibility corrections and E_hull ≤ 0.05 eV/atom screening to curate 4,200 synthesizable crystal entries.',
          metrics: [
            { label: 'Curated Entries', value: raw ? '5,120 (Noisy/Dup)' : '4,200 clean', tone: raw ? 'fail' : 'ok' },
            { label: 'Synthesizable Rate', value: noHull ? '24% (Mostly Unstable)' : '92% (Stable/Meta)', tone: noHull ? 'warn' : 'ok' },
          ],
          artifactTitle: 'mp_curation_log.py',
          artifactContent: `from pymatgen.entries.compatibility import MaterialsProject2020Compatibility\ncuration = "${c.curation}" | ehull_max = ${noHull ? 'None (UNFILTERED!)' : '0.05 eV/atom'}`,
          visual: {
            kind: 'bar-compare',
            title: 'Experimental Synthesis Success Rate (With vs Without E_hull Filter)',
            yLabel: 'Synthesizable (%)',
            bars: [
              { label: 'E_hull Filter ON', value: 92, color: noHull ? '#94a3b8' : '#059669' },
              { label: 'E_hull Ignored', value: 24, color: noHull ? '#e11d48' : '#94a3b8' },
            ],
          },
        };
      },
    },
    {
      id: 'mi-2-repr',
      stepNumber: 2,
      shortTitle: '2. Graph & LOCO-CV',
      title: 'Step 2: Crystal/Molecular Graph Representation (CGCNN / MPNN) & LOCO-CV',
      toolBadge: 'CGCNN (Xie 2018) / MPNN (Gilmer 2017) + LOCO-CV',
      summary: {
        beginner:
          'Feed atomic connectivity (crystal graphs) rather than just chemical formulas so the AI distinguishes polymorphs, and evaluate true discovery power on unseen chemical clusters (LOCO-CV).',
        intermediate:
          'Composition-only features cannot distinguish polymorphs (e.g., diamond vs graphite). CGCNN (Xie & Grossman, 2018) learns directly from periodic crystal graphs.',
        advanced:
          'Because materials discovery extrapolates into novel chemistries, Leave-One-Cluster-Out CV (LOCO-CV) measures realistic discovery error far more honestly than random K-Fold.',
      },
      params: [
        {
          key: 'repr',
          label: 'Material Representation / Descriptor',
          type: 'select',
          options: [
            { value: 'cgcnn', label: 'Crystal Graph CGCNN / MPNN (Structure-Aware — Recommended)', hint: 'Distinguishes polymorphs & coordination' },
            { value: 'formula-only', label: 'Composition Averages Only (No Structure)', hint: 'Blind to polymorphs of the same formula' },
          ],
        },
        {
          key: 'cvType',
          label: 'Extrapolation Validation Protocol',
          type: 'select',
          options: [
            { value: 'loco', label: 'LOCO-CV (Leave-One-Cluster-Out — Recommended)', hint: 'Honest measure of novel-chemistry discovery' },
            { value: 'random', label: 'Random K-Fold (Optimistic Interpolation)', hint: 'Overestimates accuracy on new chemical families' },
          ],
        },
      ],
      evaluate: (c) => {
        const noStruct = String(c.repr) === 'formula-only';
        const randCv = String(c.cvType) === 'random';
        const raw = String(c.curation) === 'raw';
        const mae = Number(((noStruct ? 0.14 : 0.039) * (raw ? 1.9 : 1)).toFixed(3));
        const status = raw ? 'fail' : noStruct || randCv ? 'warn' : 'ok';
        return {
          status,
          statusLabel: raw
            ? 'Label Noise Degraded Prediction MAE'
            : noStruct
            ? 'Cannot Distinguish Polymorphs (No Geometry)'
            : randCv
            ? 'Random CV (Novel-System Extrapolation Unverified)'
            : `CGCNN + LOCO-CV Benchmark Achieved (MAE ${mae} eV/atom)`,
          feedback: noStruct
            ? 'Composition-only features assign identical predictions to distinct polymorphs (e.g., anatase vs rutile TiO₂). Use CGCNN / MPNN crystal graphs to encode local coordination.'
            : randCv
            ? 'Random K-Fold keeps closely related compositions in both train and test, hiding real extrapolation error. Switch to LOCO-CV.'
            : `CGCNN crystal graph convolutions achieved formation-energy MAE = ${mae} eV/atom (matching Xie & Grossman 2018 benchmark ≈ 0.039 eV/atom) under rigorous LOCO-CV.`,
          metrics: [
            { label: 'Pred. MAE (eV/atom)', value: `${mae}`, tone: mae > 0.1 ? 'fail' : mae > 0.06 ? 'warn' : 'ok' },
            { label: 'Polymorph Sensitivity', value: noStruct ? 'Blind (Identical)' : 'Distinguishable', tone: noStruct ? 'warn' : 'ok' },
          ],
          artifactTitle: 'cgcnn_loco_eval.log',
          artifactContent: `Representation : ${c.repr}\nValidation     : ${c.cvType}\nFormation Energy MAE = ${mae} eV/atom (CGCNN benchmark: 0.039 eV/atom)`,
          visual: {
            kind: 'bar-compare',
            title: 'Formation-Energy Prediction MAE (Lower is Better)',
            yLabel: 'MAE (eV/atom)',
            bars: [
              { label: 'Your Design', value: mae, color: status === 'fail' ? '#e11d48' : status === 'warn' ? '#d97706' : '#059669' },
              { label: 'CGCNN Paper Ref', value: 0.039, color: '#0284c7' },
            ],
          },
        };
      },
    },
    {
      id: 'mi-3-al',
      stepNumber: 3,
      shortTitle: '3. Active Learning',
      title: 'Step 3: Autonomous Discovery Loop via Active Learning (Expected Improvement)',
      toolBadge: 'Lookman et al. (2019) Active Learning Loop',
      summary: {
        beginner:
          'Balance picking high-predicted candidates (exploitation) with uncertain ones that could break records (exploration) using Expected Improvement (EI) to discover peak materials in minimal experiments.',
        intermediate:
          'As shown by Lookman et al. (2019), pure greedy exploitation gets trapped in local optima. EI leverages uncertainty σ to locate global optima rapidly.',
        advanced:
          'Recognize the "accuracy paradox" — minimizing global average RMSE differs from discovering the single best material fastest — and govern campaigns via EI stopping criteria.',
      },
      params: [
        {
          key: 'acq',
          label: 'Active Learning Acquisition Function',
          type: 'select',
          options: [
            { value: 'ei', label: 'Expected Improvement (EI: Explore × Exploit — Recommended)', hint: 'Uses uncertainty σ for fastest discovery' },
            { value: 'greedy', label: 'Pure Greedy (Max Predicted Mean Only)', hint: 'Gets trapped in known local optima' },
          ],
        },
      ],
      evaluate: (c) => {
        const ei = String(c.acq) === 'ei';
        const noHull = String(c.ehullFilter) === 'off';
        const raw = String(c.curation) === 'raw';
        const curveEi = Array.from({ length: 12 }, (_, i) => ({
          x: i + 1,
          y: Number((62 + 34 * (1 - Math.exp(-i / 3.2)) - (raw ? 12 : 0)).toFixed(1)),
        }));
        const curveGreedy = Array.from({ length: 12 }, (_, i) => ({
          x: i + 1,
          y: Number((62 + 16 * (1 - Math.exp(-i / 2.2)) - (raw ? 12 : 0)).toFixed(1)),
        }));
        const bestFound = ei ? curveEi[11].y : curveGreedy[11].y;
        const status = raw || noHull ? 'warn' : ei ? 'ok' : 'warn';
        return {
          status,
          statusLabel: !ei
            ? 'Stalled in Local Optimum (Greedy Limit)'
            : noHull
            ? 'Check Synthesizability of Discovered Candidate'
            : `Hit Target Performance ${bestFound} in Just 12 Cycles!`,
          feedback: !ei
            ? 'Pure greedy exploitation ignored uncertain regions and stalled around score 78! Switching to Expected Improvement (EI) discovers candidates exceeding 95.'
            : `Expected Improvement discovered a top-performing stable candidate (score ${bestFound}) in just 12 iterations — ~6.2× faster than random screening!`,
          metrics: [
            { label: 'Best After 12 Cycles', value: `${bestFound} / 100`, tone: bestFound > 88 ? 'ok' : 'warn' },
            { label: 'Discovery Speedup', value: ei ? '6.2× vs Random' : '1.8× (Stalled)', tone: ei ? 'ok' : 'warn' },
          ],
          artifactTitle: 'active_learning_campaign.log',
          artifactContent: `Acquisition : ${String(c.acq).toUpperCase()} | E_hull filter : ${c.ehullFilter}\nCycle 1 best: 62.0 -> Cycle 6 best: ${ei ? curveEi[5].y : curveGreedy[5].y} -> Cycle 12 best: ${bestFound}\nStopping criterion: max(EI) < 0.01 reached.`,
          visual: {
            kind: 'line-chart',
            title: 'Active Learning Cycles vs Best Discovered Performance (EI vs Greedy)',
            xLabel: 'Experiment / DFT Verification Cycle',
            yLabel: 'Best Discovered Score',
            series: [
              { name: 'EI (Explore × Exploit)', color: '#059669', points: curveEi, dashed: !ei },
              { name: 'Greedy (Exploit Only)', color: '#d97706', points: curveGreedy, dashed: ei },
            ],
            thresholdY: { value: 90, label: 'Breakthrough Target', color: '#0284c7' },
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 30 : Math.max(66, 100 - warns * 13);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Uncleaned DFT baselines compromised MI prediction reliability'
        : score >= 88
        ? 'Completed the gold-standard MI pipeline (Curation → E_hull → CGCNN+LOCO-CV → EI Active Learning)!'
        : 'Autonomous loop finished; add graph structure, LOCO-CV, or EI to accelerate real discoveries',
      analysis: `Config: curation=${c.curation} / E_hull=${c.ehullFilter} / repr=${c.repr} / CV=${c.cvType} / acq=${c.acq}. Thermodynamic synthesizability (E_hull) and uncertainty-driven Active Learning turn MI predictions into real lab discoveries.`,
      referenceNote: 'References: Jain et al. (2013), Gilmer et al. (2017), Xie & Grossman (2018), Schmidt et al. (2019), Lookman et al. (2019)',
    };
  },
};

export const MATH_WORKFLOW_EN: TopicWorkflowDef = {
  topicId: 'math',
  title: 'Numerical Optimization, Gradients & Conditioning Implementation Workflow',
  subtitle:
    'Non-dimensionalize & reduce condition number κ → evaluate gradients (Autodiff vs Finite Differences) → run optimizers (SD / BFGS / FIRE / Adam) with line search → audit convergence.',
  softwareEcosystem: 'NumPy / SciPy.optimize / JAX / PyTorch Autograd',
  defaultConfig: {
    scaling: 'normalized',
    gradMethod: 'autodiff',
    optimizer: 'bfgs',
    stepSize: 'adaptive',
  },
  bestPracticeConfig: {
    scaling: 'normalized',
    gradMethod: 'autodiff',
    optimizer: 'bfgs',
    stepSize: 'adaptive',
  },
  failureModeConfig: {
    scaling: 'raw',
    gradMethod: 'coarse-fd',
    optimizer: 'sd',
    stepSize: 'fixed-large',
  },
  failureModeLabel: 'Failure Mode: Unscaled (κ=10⁵) + coarse FD (h=10⁻¹) + Steepest Descent + oversized step',
  steps: [
    {
      id: 'math-1-scale',
      stepNumber: 1,
      shortTitle: '1. Scaling & κ',
      title: 'Step 1: Objective Formulation & Variable Non-Dimensionalization (Condition Number κ)',
      toolBadge: 'Condition Number & Preconditioning',
      summary: {
        beginner:
          'When variables differ by orders of magnitude (e.g., 0.001 m vs 1000 K), contours stretch into narrow canyons where optimizers zig-zag painfully. Rescaling variables to O(1) is step zero.',
        intermediate:
          'A large Hessian condition number κ = λ_max / λ_min cripples first-order convergence rate as (κ-1)/(κ+1).',
        advanced:
          'Proper non-dimensionalization and diagonal preconditioning shrink κ by orders of magnitude, dramatically accelerating FEM linear solves (CG/GMRES) and molecular geometry optimization (BFGS).',
      },
      params: [
        {
          key: 'scaling',
          label: 'Variable Scaling / Non-Dimensionalization',
          type: 'select',
          options: [
            { value: 'normalized', label: 'Non-Dimensionalized / Diagonal Scaling ON (Recommended)', hint: 'Condition number κ ≈ 8 (well-conditioned)' },
            { value: 'raw', label: 'Raw Unscaled Units (10³× Magnitude Gap)', hint: 'Condition number κ ≈ 10⁵ (narrow canyon)' },
          ],
        },
      ],
      evaluate: (c): StepEvaluation => {
        const raw = String(c.scaling) === 'raw';
        return {
          status: raw ? 'warn' : 'ok',
          statusLabel: raw ? 'Ill-Conditioned Problem (κ ≈ 10⁵!)' : 'Well-Conditioned After Scaling (κ ≈ 8)',
          feedback: raw
            ? 'A 10³× unit mismatch stretches level sets into an elongated canyon (κ ≈ 10⁵), forcing steepest descent to zig-zag endlessly.'
            : 'Non-dimensionalization cut the Hessian condition number from 10⁵ down to 8.4, turning elongated canyons into nearly circular contours!',
          metrics: [
            { label: 'Hessian κ', value: raw ? '1.2×10⁵ (Ill-Cond.)' : '8.4 (Well-Cond.)', tone: raw ? 'warn' : 'ok' },
            { label: 'Contour Aspect', value: raw ? '350 : 1' : '2.9 : 1', tone: raw ? 'warn' : 'ok' },
          ],
          artifactTitle: 'problem_scaling.py',
          artifactContent: `# Non-dimensionalization check\nkappa_before = 1.2e5\nkappa_after  = ${raw ? '1.2e5  # UNSCALED!' : '8.4    # Well-conditioned'}`,
          visual: {
            kind: 'bar-compare',
            title: 'log10(Condition Number κ) Comparison (Lower Converges Faster)',
            yLabel: 'log10(κ)',
            bars: [
              { label: 'Current Setup', value: raw ? 5.1 : 0.9, color: raw ? '#d97706' : '#059669' },
              { label: 'Ideal Target (<2)', value: 2.0, color: '#0284c7' },
            ],
          },
        };
      },
    },
    {
      id: 'math-2-grad',
      stepNumber: 2,
      shortTitle: '2. Gradients (AD/FD)',
      title: 'Step 2: Gradient & Jacobian Evaluation (Automatic Differentiation vs Finite Difference)',
      toolBadge: 'Autograd / Central Finite Difference',
      summary: {
        beginner:
          'Choose how to compute downhill slopes (gradients). Modern ML and PINNs use exact Automatic Differentiation; finite differences must balance truncation error (large h) against round-off error (tiny h).',
        intermediate:
          'Finite differences suffer truncation error O(h²) for large h and floating-point cancellation O(ε_mach / h) for tiny h. Reverse-mode AD delivers exact gradients to ~10⁻¹⁶ machine precision.',
        advanced:
          'Noisy gradients (e.g., loose DFT SCF or coarse FD) corrupt BFGS curvature pairs (s_k, y_k) and stall line searches prematurely.',
      },
      params: [
        {
          key: 'gradMethod',
          label: 'Gradient Computation Method',
          type: 'select',
          options: [
            { value: 'autodiff', label: 'Automatic Diff. / Analytic Gradient (10⁻¹⁶ — Recommended)', hint: 'Fastest, machine precision' },
            { value: 'central-fd', label: 'Central Finite Difference (Optimal h = 10⁻⁶)', hint: 'Useful for black-box solvers' },
            { value: 'coarse-fd', label: 'Coarse Forward Difference (h = 10⁻¹ — Failure Mode)', hint: 'Huge truncation error → stalls early' },
          ],
        },
      ],
      evaluate: (c) => {
        const g = String(c.gradMethod);
        const coarse = g === 'coarse-fd';
        const errLog = g === 'autodiff' ? -15.5 : g === 'central-fd' ? -10.2 : -1.8;
        return {
          status: coarse ? 'fail' : 'ok',
          statusLabel: coarse ? '1.6% Gradient Truncation Error (Wrong Direction!)' : `High-Precision Gradient (Rel. Err 10^${errLog.toFixed(0)})`,
          feedback: coarse
            ? 'Forward difference with h = 10⁻¹ carries massive truncation error and loses the true descent direction near the minimum! Switch to Autodiff or central FD (h ≈ 10⁻⁶).'
            : g === 'autodiff'
            ? 'Reverse-mode automatic differentiation computes exact gradients to machine precision (~10⁻¹⁶) at O(1) cost independent of dimension.'
            : 'Central difference at h = 10⁻⁶ hits the sweet spot between truncation and round-off (~10⁻¹⁰ accuracy).',
          metrics: [
            { label: 'Grad Rel. Error', value: `10^${errLog.toFixed(1)}`, tone: coarse ? 'fail' : 'ok' },
            { label: 'Eval Cost', value: g === 'autodiff' ? 'O(1) Backprop' : 'O(2d) Evals', tone: 'neutral' },
          ],
          artifactTitle: 'gradient_check.log',
          artifactContent: `Method: ${g}\nGradient relative error vs exact: 10^(${errLog.toFixed(1)})\nStatus: ${coarse ? 'FAIL - line search will stall!' : 'PASS'}`,
          visual: {
            kind: 'line-chart',
            title: 'Finite-Difference Step Size h vs Gradient Error (V-Shaped Trade-Off)',
            xLabel: 'log10(Step Size h)',
            yLabel: 'log10(Grad Rel. Error)',
            series: [
              {
                name: 'Central FD Error Curve',
                color: '#0284c7',
                points: [-12, -10, -8, -6, -5, -4, -3, -2, -1].map((lh) => ({
                  x: lh,
                  y: Number(Math.log10(Math.pow(10, 2 * lh) + 1e-16 / Math.pow(10, lh)).toFixed(1)),
                })),
              },
            ],
            thresholdY: { value: -15, label: 'Autodiff (AD) Machine Precision', color: '#059669' },
          },
        };
      },
    },
    {
      id: 'math-3-opt',
      stepNumber: 3,
      shortTitle: '3. Optimizer & Audit',
      title: 'Step 3: Optimizer Execution (SD / BFGS / FIRE / Adam) & Convergence Diagnostics',
      toolBadge: 'L-BFGS / FIRE / Adam + Residual Diagnostics',
      summary: {
        beginner:
          'Run your selected optimizer and watch how fast the gradient norm ||∇f|| drops toward zero (the bottom of the valley).',
        intermediate:
          'For smooth deterministic objectives (DFT/MD/PINN polish), curvature-aware BFGS / L-BFGS and momentum-damped FIRE converge fastest. For noisy mini-batches, Adam excels.',
        advanced:
          'Oversized fixed steps overshoot valleys and diverge. L-BFGS paired with Armijo–Wolfe line search guarantees global descent and superlinear local convergence.',
      },
      params: [
        {
          key: 'optimizer',
          label: 'Optimization Algorithm',
          type: 'select',
          options: [
            { value: 'bfgs', label: 'Quasi-Newton BFGS / L-BFGS (Fastest on Smooth Systems)', hint: 'Superlinear convergence via curvature' },
            { value: 'fire', label: 'FIRE (MD / NEB Structural Relaxation Standard)', hint: 'Inertial damping handles steep forces robustly' },
            { value: 'adam', label: 'Adam (Stochastic Gradients / Deep Learning)', hint: 'Adaptive per-parameter step sizes' },
            { value: 'sd', label: 'Steepest Descent SD (Basic 1st-Order)', hint: 'Zig-zags severely in ill-conditioned valleys' },
          ],
        },
        {
          key: 'stepSize',
          label: 'Step-Size Control (Line Search)',
          type: 'select',
          options: [
            { value: 'adaptive', label: 'Wolfe Line Search / Adaptive Control (Recommended)', hint: 'Guarantees monotonic decrease' },
            { value: 'fixed-large', label: 'Fixed Oversized Step (Divergence Test)', hint: 'Overshoots minimum and oscillates/diverges' },
          ],
        },
      ],
      evaluate: (c) => {
        const raw = String(c.scaling) === 'raw';
        const coarseGrad = String(c.gradMethod) === 'coarse-fd';
        const opt = String(c.optimizer);
        const div = String(c.stepSize) === 'fixed-large';
        const slow = opt === 'sd' && raw;

        const pts = Array.from({ length: 24 }, (_, i) => {
          const it = i + 1;
          if (div) return { x: it, y: Number((0.4 + it * 0.28 + Math.sin(it * 2) * 0.6).toFixed(2)) };
          if (coarseGrad) return { x: it, y: Number(Math.max(-1.6, 0.3 - it * 0.14 + detNoise(17, i) * 0.1).toFixed(2)) };
          const rate = opt === 'bfgs' ? (raw ? 0.38 : 0.65) : opt === 'fire' ? 0.36 : opt === 'adam' ? 0.28 : raw ? 0.04 : 0.22;
          return { x: it, y: Number(Math.max(-9.5, 0.5 - it * rate).toFixed(2)) };
        });

        const finalLogG = pts[pts.length - 1].y;
        const status = div || coarseGrad ? 'fail' : slow || finalLogG > -4 ? 'warn' : 'ok';

        return {
          status,
          statusLabel: div
            ? 'Diverged Due to Oversized Step Size!'
            : coarseGrad
            ? 'Stalled at 10⁻¹·⁶ Error Floor (Gradient Error)'
            : slow
            ? 'Crawling Zig-Zag (Ill-Conditioned SD)'
            : `Converged Tightly with ${opt.toUpperCase()} (||∇f|| = 10^${finalLogG.toFixed(1)})`,
          feedback: div
            ? 'Fixed oversized steps repeatedly overshot the valley and diverged! Enable Wolfe line search / adaptive step control.'
            : coarseGrad
            ? 'Hit the truncation error floor of Step 2’s coarse finite difference (h = 10⁻¹), stalling above 10⁻². Switch to Autodiff or h = 10⁻⁶.'
            : slow
            ? 'Running Steepest Descent on an unscaled κ ≈ 10⁵ canyon bounced between walls with minimal progress over 24 steps! Compare with scaling ON or BFGS.'
            : `${opt.toUpperCase()} with adaptive line search rapidly drove ||∇f|| down to 10^${finalLogG.toFixed(1)}, locking onto the exact minimum!`,
          metrics: [
            { label: 'Final log10||∇f||', value: `${finalLogG.toFixed(1)}`, tone: status },
            { label: 'Convergence Speed', value: div || coarseGrad ? 'Not Converged' : opt === 'bfgs' ? 'Superlinear (Fastest)' : slow ? 'Very Slow' : 'Good', tone: status },
          ],
          artifactTitle: 'optimization_trace.log',
          artifactContent: `Optimizer : ${opt.toUpperCase()} | StepControl: ${c.stepSize}\nScaling   : ${c.scaling} | Grad: ${c.gradMethod}\nFinal log10(||grad||) = ${finalLogG.toFixed(2)} ${status === 'ok' ? '[CONVERGED < 1e-6]' : '[NOT CONVERGED]'}`,
          visual: {
            kind: 'line-chart',
            title: 'Gradient Norm Decay log10(||∇f||) Across Iterations',
            xLabel: 'Iteration',
            yLabel: 'log10(||∇f||)',
            series: [{ name: `${opt.toUpperCase()} Trace`, color: status === 'fail' ? '#e11d48' : status === 'warn' ? '#d97706' : '#059669', points: pts }],
            thresholdY: { value: -6, label: 'Target 1e-6', color: '#0284c7' },
            yRange: div ? [-1, 8] : [-10, 1],
          },
        };
      },
    },
  ],
  finalSummary: (c, results) => {
    const hasFail = results.some((r) => r.status === 'fail');
    const warns = results.filter((r) => r.status === 'warn').length;
    const score = hasFail ? 25 : Math.max(68, 100 - warns * 14);
    return {
      score,
      verdict: hasFail ? 'failed' : score >= 88 ? 'excellent' : 'usable',
      headline: hasFail
        ? 'Optimization failed to converge due to gradient error or oversized step size'
        : 'Completed the numerical foundations workflow (conditioning → exact gradients → curvature-aware optimization)!',
      analysis: `Config: scaling=${c.scaling} / grad=${c.gradMethod} / optimizer=${c.optimizer} / step=${c.stepSize}. These three pillars (well-conditioned scaling, accurate gradients, and line-searched optimizers) underpin DFT, MD, FEM, and ML alike.`,
      referenceNote: 'References: Nocedal & Wright (Numerical Optimization), Bitzek et al. (2006, FIRE), Kingma & Ba (2015, Adam)',
    };
  },
};
