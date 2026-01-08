/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Assessment } from './Assessment';

export type ScoreEntryUploadTemplateDto = {
  arm_id: string;
  assessment_list?: Array<Assessment>;
  class_level_id: string;
  subject_id: string;
  term_id: string;
};
