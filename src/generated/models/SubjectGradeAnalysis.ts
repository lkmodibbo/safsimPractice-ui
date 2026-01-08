/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SubjectGradeAnalysis = {
  grade_distribution?: Record<string, number>;
  grade_percentages?: Record<string, number>;
  subject?: string;
  total_students?: number;
};
