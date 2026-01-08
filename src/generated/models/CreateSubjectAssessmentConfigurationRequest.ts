/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AssessmentOverrideData } from './AssessmentOverrideData';

export type CreateSubjectAssessmentConfigurationRequest = {
  assessment_breakdown_id?: Array<string>;
  assessment_overrides?: Array<AssessmentOverrideData>;
  class_level_id?: string;
  show_grade_alphabet?: boolean;
  subject_id?: string;
  term_id?: string;
};
