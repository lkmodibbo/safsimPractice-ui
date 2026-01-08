/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelDto } from './ClassLevelDto';
import type { GradeGroupDto } from './GradeGroupDto';
import type { TemplateData } from './TemplateData';
import type { TermAssessmentConfiguration } from './TermAssessmentConfiguration';
import type { TermDto } from './TermDto';
import type { TraitGroupDto } from './TraitGroupDto';

export type ResultGenerationConfigDto = {
  assessment_configuration?: Array<TermAssessmentConfiguration>;
  class_level?: ClassLevelDto;
  config_name?: string;
  date_created?: string;
  date_modified?: string;
  grade_group?: GradeGroupDto;
  has_subject_scores?: boolean;
  has_subject_traits?: boolean;
  id?: string;
  report_template_id?: string;
  report_template_name?: string;
  scale_to_percent?: boolean;
  template_data?: TemplateData;
  term?: TermDto;
  trait_group?: TraitGroupDto;
  type?: 'CUMULATIVE' | 'NORMAL';
  visible_to_parents?: boolean;
};
