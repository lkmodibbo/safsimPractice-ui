/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type ResultGenerationConfigLiteDto = {
  config_name?: string;
  date_created?: string;
  date_modified?: string;
  has_subject_scores?: boolean;
  has_subject_traits?: boolean;
  id?: string;
  report_template_id?: string;
  report_template_name?: string;
  scale_to_percent?: boolean;
  type?: 'CUMULATIVE' | 'NORMAL';
  visible_to_parents?: boolean;
};
