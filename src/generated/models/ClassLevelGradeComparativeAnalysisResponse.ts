/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelProjection } from './ClassLevelProjection';
import type { TermGradeAnalysis } from './TermGradeAnalysis';

export type ClassLevelGradeComparativeAnalysisResponse = {
  class_level?: ClassLevelProjection;
  term_grade_analysis?: Array<TermGradeAnalysis>;
};
