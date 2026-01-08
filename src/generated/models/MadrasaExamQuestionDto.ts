/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { MadrasaExamQuestionOptionDto } from './MadrasaExamQuestionOptionDto';

export type MadrasaExamQuestionDto = {
  description?: string;
  id?: string;
  options?: Array<MadrasaExamQuestionOptionDto>;
  question_order?: number;
  question_type?: 'NOTE' | 'OPTIONS' | 'SINGLE_INPUT';
  text?: string;
};
