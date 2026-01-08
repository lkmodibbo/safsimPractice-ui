/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ProfileTemplateQuestionOption } from './ProfileTemplateQuestionOption';
import type { UpdateProfileTemplateQuestionOption } from './UpdateProfileTemplateQuestionOption';

export type UpdateProfileTemplateQuestion = {
  data_source_type?:
    | 'DAYS_ABSENT'
    | 'DAYS_LATE'
    | 'DAYS_PRESENT'
    | 'PROGRESS_STATUS'
    | 'PROGRESS_STATUS_PAGES';
  description?: string;
  new_options?: Array<ProfileTemplateQuestionOption>;
  order: number;
  question_id: string;
  question_type: 'DATA_SOURCE' | 'NOTE' | 'OPTIONS' | 'OPTIONS_WITH_COMMENTS';
  text: string;
  updated_options?: Array<UpdateProfileTemplateQuestionOption>;
};
