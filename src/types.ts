export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type PageId =
  | 'overview'
  | 'guide'
  | 'history'
  | 'math'
  | 'md'
  | 'dft'
  | 'neb'
  | 'mc'
  | 'cosmo'
  | 'mlip'
  | 'cgmd'
  | 'fem'
  | 'surrogate'
  | 'piml'
  | 'ml'
  | 'mi'
  | 'toolkit'
  | 'quiz-hub'
  | 'units'
  | 'software'
  | 'glossary'
  | 'references';

export interface QuizQuestion {
  id: string;
  module: 'md' | 'cosmo' | 'dft' | 'neb' | 'mc' | 'mlip' | 'cgmd' | 'fem' | 'surrogate' | 'piml' | 'ml' | 'mi' | 'math' | 'history' | 'general';
  level: DifficultyLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  en: string;
  category: 'MD / 力場' | 'DFT / 量子化学' | 'COSMO-RS / SAC' | '統計力学 / MC' | 'FEM / CFD / 電磁波' | 'MLIP / サロゲート' | '基礎数理・最適化・発展';
  shortDef: string;
  detailDef: string;
  mechanism?: string;
  practicalTips?: string;
  examples?: string;
  formula?: string;
  formulaNote?: string;
  relatedIds?: string[];
}

export interface TimelineEvent {
  year: string;
  numericYear: number;
  title: string;
  scientists: string;
  category: 'quantum' | 'md' | 'mc' | 'cosmo' | 'mlip' | 'fem' | 'ml';
  milestoneTag?: string;
  background?: string;
  summary: string;
  beginnerNote: string;
  advancedNote: string;
  impact: string;
}
