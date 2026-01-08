/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TermAssessmentConfiguration } from './TermAssessmentConfiguration';

export type ReportGenerationConfigRequest = {
  assessment_configurations?: Array<TermAssessmentConfiguration>;
  class_level_id: string;
  config_name: string;
  grade_group_id?: string;
  has_subject_scores?: boolean;
  has_subject_traits?: boolean;
  report_template: string;
  scale_to_percent?: boolean;
  term_id: string;
  trait_group_id?: string;
  type: 'CUMULATIVE' | 'NORMAL';
  visible_to_parents?: boolean;
};
