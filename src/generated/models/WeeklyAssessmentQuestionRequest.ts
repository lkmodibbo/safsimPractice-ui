/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { CreateWeeklyAssessmentAnswerOptionRequest } from './CreateWeeklyAssessmentAnswerOptionRequest';

export type WeeklyAssessmentQuestionRequest = {
  answer_option_text?: Array<CreateWeeklyAssessmentAnswerOptionRequest>;
  book_id?: string;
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
