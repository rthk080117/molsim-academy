import { DifficultyLevel } from '../../types';

export type WorkflowTopicId =
  | 'cosmo'
  | 'fem'
  | 'dft'
  | 'md'
  | 'mc'
  | 'mlip'
  | 'ml'
  | 'math'
  | 'neb'
  | 'cgmd'
  | 'surrogate'
  | 'piml'
  | 'mi';

export type StepStatus = 'ok' | 'warn' | 'fail';

export type WorkflowConfig = Record<string, string | number>;

export interface WorkflowSelectOption {
  value: string;
  label: string;
  hint?: string;
}

export interface WorkflowParamDef {
  key: string;
  label: string;
  type: 'select' | 'slider';
  options?: WorkflowSelectOption[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  help?: string;
  /** Optional predicate to hide/show a parameter depending on earlier choices (e.g., CFD vs Microwave in FEM) */
  visibleWhen?: (config: WorkflowConfig) => boolean;
}

export interface StepMetric {
  label: string;
  value: string;
  tone?: 'ok' | 'warn' | 'fail' | 'neutral';
}

export interface LineChartSeries {
  name: string;
  color: string;
  dashed?: boolean;
  points: { x: number; y: number }[];
}

export interface LineChartVisual {
  kind: 'line-chart';
  title: string;
  xLabel: string;
  yLabel: string;
  series: LineChartSeries[];
  thresholdY?: { value: number; label: string; color?: string };
  yRange?: [number, number];
  annotation?: string;
}

export interface BarCompareVisual {
  kind: 'bar-compare';
  title: string;
  xLabel?: string;
  yLabel: string;
  bars: { label: string; value: number; color: string; subLabel?: string }[];
  referenceValue?: { value: number; label: string };
  annotation?: string;
}

export interface ScatterParityVisual {
  kind: 'scatter-parity';
  title: string;
  xLabel: string;
  yLabel: string;
  points: { x: number; y: number; color?: string; label?: string }[];
  minVal: number;
  maxVal: number;
  annotation?: string;
}

export interface EnergyProfileVisual {
  kind: 'energy-profile';
  title: string;
  xLabel: string;
  yLabel: string;
  curve: { x: number; y: number }[];
  markers?: { x: number; y: number; label?: string; color?: string; highlight?: boolean }[];
  overlayCurve?: { x: number; y: number }[];
  overlayLabel?: string;
  annotation?: string;
}

export interface CosmoSurfaceVisual {
  kind: 'cosmo-surface';
  title: string;
  moleculeName: string;
  screeningActive: boolean;
  /** Surface segment charge values in e/nm^2 (or e/A^2 scaled) around the molecule */
  segments: { angle: number; sigma: number }[];
  /** Histogram bins for sigma-profile */
  profileBins: { sigma: number; area: number }[];
  annotation?: string;
}

export interface FemBlueprintVisual {
  kind: 'fem-blueprint';
  title: string;
  physicsMode: 'cfd' | 'microwave';
  stage: 'geometry' | 'bc' | 'mesh' | 'field';
  geometryType: 'pipe' | 'step' | 'cavity';
  meshType: 'tri' | 'quad-bl';
  meshDensity: 'coarse' | 'normal' | 'fine';
  bcWarning?: string;
  fieldIntensity: number; // 0..1 normalized intensity for heatmap visualization
  inletLabel: string;
  wallLabel: string;
  outletLabel: string;
  annotation?: string;
}

export type VisualSpec =
  | LineChartVisual
  | BarCompareVisual
  | ScatterParityVisual
  | EnergyProfileVisual
  | CosmoSurfaceVisual
  | FemBlueprintVisual;

export interface StepEvaluation {
  status: StepStatus;
  statusLabel: string;
  feedback: string;
  nextHint?: string;
  metrics: StepMetric[];
  artifactTitle: string;
  artifactContent: string;
  visual: VisualSpec;
}

export interface WorkflowStepDef {
  id: string;
  stepNumber: number;
  shortTitle: string;
  title: string;
  toolBadge: string;
  summary: Record<DifficultyLevel, string>;
  params: WorkflowParamDef[];
  evaluate: (config: WorkflowConfig) => StepEvaluation;
}

export interface WorkflowFinalSummary {
  score: number;
  verdict: 'excellent' | 'usable' | 'failed';
  headline: string;
  analysis: string;
  referenceNote: string;
}

export interface TopicWorkflowDef {
  topicId: WorkflowTopicId;
  title: string;
  subtitle: string;
  softwareEcosystem: string;
  defaultConfig: WorkflowConfig;
  bestPracticeConfig: WorkflowConfig;
  failureModeConfig: WorkflowConfig;
  failureModeLabel: string;
  steps: WorkflowStepDef[];
  finalSummary: (config: WorkflowConfig, stepResults: StepEvaluation[]) => WorkflowFinalSummary;
}
