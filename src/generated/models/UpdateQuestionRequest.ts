/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AnswerOption } from './AnswerOption';
import type { CreateWeeklyAssessmentAnswerOptionRequest } from './CreateWeeklyAssessmentAnswerOptionRequest';

export type UpdateQuestionRequest = {
  answer_options?: Array<AnswerOption>;
  answer_options_to_delete?: Array<string>;
  book_id?: string;
  new_answer_options?: Array<CreateWeeklyAssessmentAnswerOptionRequest>;
  question_id?: string;
  text?: string;
  visible_in_report_header?: boolean;
  visible_in_reports?: boolean;
  weekly_assessment_answer_option_type?:
    | 'BOOK'
    | 'BOOK_RANGE'
    | 'CHECKLIST'
    | 'CHECK_BOX'
    | 'DROP_DOWN'
    | 'PERSONA'
    | 'TEXT';
  weekly_assessment_question_order?: number;
};
