/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TermDto } from './TermDto';

export type TermGradeAnalysis = {
  grade_distribution?: Record<string, number>;
  grade_percentages?: Record<string, number>;
  term?: TermDto;
  total_students?: number;
};
