import { GlossaryTerm } from '../types';
import { GLOSSARY_MD_DFT } from './glossary/glossaryMD_DFT';
import { GLOSSARY_COSMO_MC } from './glossary/glossaryCosmo_MC';
import { GLOSSARY_FEM_ML } from './glossary/glossaryFEM_ML';
import { GLOSSARY_ADVANCED } from './glossary/glossaryAdvanced';
import { GLOSSARY_FOUNDATIONS } from './glossary/glossaryFoundations';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  ...GLOSSARY_MD_DFT,
  ...GLOSSARY_COSMO_MC,
  ...GLOSSARY_FEM_ML,
  ...GLOSSARY_ADVANCED,
  ...GLOSSARY_FOUNDATIONS,
];
