/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AssessmentAnalysis } from './AssessmentAnalysis';
import type { ClassInformation_ } from './ClassInformation_';
import type { Student_ } from './Student_';
import type { SubjectAssessmentConfigDto } from './SubjectAssessmentConfigDto';
import type { SubjectGroupDto } from './SubjectGroupDto';
import type { SubjectGroupResult } from './SubjectGroupResult';
import type { SubjectResult } from './SubjectResult';
import type { Term_ } from './Term_';

export type StudentTermResultDto = {
  assessment_averages?: Record<string, number>;
  class_information?: ClassInformation_;
  end_of_term_comments?: Record<string, string>;
  non_computable_subject_comments?: Record<string, string>;
  result?: AssessmentAnalysis;
  result_approved?: boolean;
  student?: Student_;
  subject_assessment_configs?: Array<SubjectAssessmentConfigDto>;
  subject_group_results?: Array<SubjectGroupResult>;
  subject_groups?: Array<SubjectGroupDto>;
  subject_results?: Array<SubjectResult>;
  term?: Term_;
};
