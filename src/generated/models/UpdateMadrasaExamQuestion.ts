/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { QuestionOption } from './QuestionOption';
import type { UpdateMadrasaExamQuestionOption } from './UpdateMadrasaExamQuestionOption';

export type UpdateMadrasaExamQuestion = {
  description?: string;
  new_options?: Array<QuestionOption>;
  order: number;
  question_id: string;
  question_type: 'NOTE' | 'OPTIONS' | 'SINGLE_INPUT';
  text: string;
  updated_options?: Array<UpdateMadrasaExamQuestionOption>;
};
