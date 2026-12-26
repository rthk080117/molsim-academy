import { TopicWorkflowDef, WorkflowTopicId } from './types';
import { COSMO_WORKFLOW, DFT_WORKFLOW, MD_WORKFLOW, MC_WORKFLOW } from './molecularCoreWorkflows';
import { MLIP_WORKFLOW, NEB_WORKFLOW, CGMD_WORKFLOW } from './molecularAdvWorkflows';
import { FEM_WORKFLOW, SURROGATE_WORKFLOW, PIML_WORKFLOW } from './continuumWorkflows';
import { ML_WORKFLOW, MI_WORKFLOW, MATH_WORKFLOW } from './mlMathWorkflows';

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
