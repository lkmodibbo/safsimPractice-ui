/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubjectDto } from './SubjectDto';
import type { SubjectGradeAnalysis } from './SubjectGradeAnalysis';
import type { TermDto } from './TermDto';

export type TermSubjectGradeAnalysis = {
  subject_grade_analysis?: Array<SubjectGradeAnalysis>;
  subjects_offered?: Array<SubjectDto>;
  term_dto?: TermDto;
  total_term_students?: number;
};
