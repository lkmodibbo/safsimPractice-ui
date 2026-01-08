/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmProjection } from './ArmProjection';
import type { TermGradeAnalysis } from './TermGradeAnalysis';

export type ArmGradeComparativeAnalysis = {
  arm?: ArmProjection;
  term_grade_analysis?: Array<TermGradeAnalysis>;
};
