import { AppLanguage } from '../../i18n/LanguageContext';
import { TopicWorkflowDef, WorkflowTopicId } from './types';
import { COSMO_WORKFLOW, DFT_WORKFLOW, MD_WORKFLOW, MC_WORKFLOW } from './molecularCoreWorkflows';
import { MLIP_WORKFLOW, NEB_WORKFLOW, CGMD_WORKFLOW } from './molecularAdvWorkflows';
import { FEM_WORKFLOW, SURROGATE_WORKFLOW, PIML_WORKFLOW } from './continuumWorkflows';
import { ML_WORKFLOW, MI_WORKFLOW, MATH_WORKFLOW } from './mlMathWorkflows';
import {
  COSMO_WORKFLOW_EN,
  DFT_WORKFLOW_EN,
  MD_WORKFLOW_EN,
  MC_WORKFLOW_EN,
} from './en/molecularCoreWorkflowsEn';
import {
  MLIP_WORKFLOW_EN,
  NEB_WORKFLOW_EN,
  CGMD_WORKFLOW_EN,
} from './en/molecularAdvWorkflowsEn';
import {
  FEM_WORKFLOW_EN,
  SURROGATE_WORKFLOW_EN,
  PIML_WORKFLOW_EN,
} from './en/continuumWorkflowsEn';
import {
  ML_WORKFLOW_EN,
  MI_WORKFLOW_EN,
  MATH_WORKFLOW_EN,
} from './en/mlMathWorkflowsEn';

export * from './types';

export const IMPLEMENTATION_WORKFLOWS: Record<WorkflowTopicId, TopicWorkflowDef> = {
  cosmo: COSMO_WORKFLOW,
  fem: FEM_WORKFLOW,
  dft: DFT_WORKFLOW,
  md: MD_WORKFLOW,
  mc: MC_WORKFLOW,
  mlip: MLIP_WORKFLOW,
  ml: ML_WORKFLOW,
  math: MATH_WORKFLOW,
  neb: NEB_WORKFLOW,
  cgmd: CGMD_WORKFLOW,
  surrogate: SURROGATE_WORKFLOW,
  piml: PIML_WORKFLOW,
  mi: MI_WORKFLOW,
};

export const IMPLEMENTATION_WORKFLOWS_EN: Record<WorkflowTopicId, TopicWorkflowDef> = {
  cosmo: COSMO_WORKFLOW_EN,
  fem: FEM_WORKFLOW_EN,
  dft: DFT_WORKFLOW_EN,
  md: MD_WORKFLOW_EN,
  mc: MC_WORKFLOW_EN,
  mlip: MLIP_WORKFLOW_EN,
  ml: ML_WORKFLOW_EN,
  math: MATH_WORKFLOW_EN,
  neb: NEB_WORKFLOW_EN,
  cgmd: CGMD_WORKFLOW_EN,
  surrogate: SURROGATE_WORKFLOW_EN,
  piml: PIML_WORKFLOW_EN,
  mi: MI_WORKFLOW_EN,
};

export function getImplementationWorkflow(
  topic: WorkflowTopicId,
  lang: AppLanguage
): TopicWorkflowDef {
  return lang === 'en' ? IMPLEMENTATION_WORKFLOWS_EN[topic] : IMPLEMENTATION_WORKFLOWS[topic];
}
