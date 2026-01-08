/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AcademicProfileQuestionDto } from './AcademicProfileQuestionDto';
import type { AcademicProfileQuestionOptionDto } from './AcademicProfileQuestionOptionDto';

export type AcademicProfileQuestionAnswerPair = {
  comments?: string;
  data_source_value?: string;
  notes?: string;
  question?: AcademicProfileQuestionDto;
  selected_option?: AcademicProfileQuestionOptionDto;
};
