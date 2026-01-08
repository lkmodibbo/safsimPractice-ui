/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type AssessmentAnalysis = {
  assessment_id?: string;
  assessment_name?: string;
  assessment_type?: 'CA' | 'EXAM' | 'OTHER';
  average_score?: number;
  class_average_grade?: string;
  comments?: string;
  final_average?: number;
  grade?: string;
  highest_score?: number;
  lowest_score?: number;
  out_of?: number;
  percentage?: number;
  position?: number;
  score?: number;
};
