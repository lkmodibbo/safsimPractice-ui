/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffLiteDto } from './StaffLiteDto';
import type { WeeklyAssessmentAnswerOptionDto } from './WeeklyAssessmentAnswerOptionDto';
import type { WeeklyAssessmentDto } from './WeeklyAssessmentDto';

export type WeeklyAssessmentQuestionDto = {
  book_id?: string;
  created_by?: StaffLiteDto;
  date_created?: string;
  date_modified?: string;
  deleted?: boolean;
  id?: string;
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
  weekly_assessment_answer_options?: Array<WeeklyAssessmentAnswerOptionDto>;
  weekly_assessment_dto?: WeeklyAssessmentDto;
  weekly_assessment_question_order?: number;
};
