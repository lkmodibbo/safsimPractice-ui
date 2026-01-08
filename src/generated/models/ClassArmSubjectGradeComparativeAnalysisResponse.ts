/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmDto } from './ArmDto';
import type { TermSubjectGradeAnalysis } from './TermSubjectGradeAnalysis';

export type ClassArmSubjectGradeComparativeAnalysisResponse = {
  arm?: ArmDto;
  term_subject_grade_analysis?: Array<TermSubjectGradeAnalysis>;
};
