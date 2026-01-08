/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TemplateField } from './TemplateField';

export type EditLessonPlanTemplateRequest = {
  additional_fields?: Array<TemplateField>;
  class_level_ids?: Array<string>;
  content_columns?: Array<TemplateField>;
  id?: string;
  name?: string;
  required_fields?: Array<TemplateField>;
  reviewers?: Array<string>;
};
