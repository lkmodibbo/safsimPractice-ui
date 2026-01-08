/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ProfileTemplateQuestionOption } from './ProfileTemplateQuestionOption';

export type ProfileTemplateQuestion = {
  data_source_type?:
    | 'DAYS_ABSENT'
    | 'DAYS_LATE'
    | 'DAYS_PRESENT'
    | 'PROGRESS_STATUS'
    | 'PROGRESS_STATUS_PAGES';
  description?: string;
  options?: Array<ProfileTemplateQuestionOption>;
  order: number;
  question_type: 'DATA_SOURCE' | 'NOTE' | 'OPTIONS' | 'OPTIONS_WITH_COMMENTS';
  text: string;
};
