/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { QuestionOption } from './QuestionOption';

export type ExamSectionQuestion = {
  description?: string;
  options?: Array<QuestionOption>;
  order: number;
  question_type: 'NOTE' | 'OPTIONS' | 'SINGLE_INPUT';
  text: string;
};
