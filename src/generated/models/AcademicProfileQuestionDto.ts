/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AcademicProfileQuestionOptionDto } from './AcademicProfileQuestionOptionDto';

export type AcademicProfileQuestionDto = {
  data_source_type?:
    | 'DAYS_ABSENT'
    | 'DAYS_LATE'
    | 'DAYS_PRESENT'
    | 'PROGRESS_STATUS'
    | 'PROGRESS_STATUS_PAGES';
  description?: string;
  id?: string;
  options?: Array<AcademicProfileQuestionOptionDto>;
  question_order?: number;
  question_type?: 'DATA_SOURCE' | 'NOTE' | 'OPTIONS' | 'OPTIONS_WITH_COMMENTS';
  text?: string;
};
