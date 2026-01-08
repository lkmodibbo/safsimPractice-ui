/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Book } from './Book';
import type { Staff } from './Staff';
import type { Subject } from './Subject';
import type { WeeklyAssessment } from './WeeklyAssessment';
import type { WeeklyAssessmentAnswerOption } from './WeeklyAssessmentAnswerOption';

export type WeeklyAssessmentQuestion = {
  book?: Book;
  created_by?: Staff;
  date_created?: string;
  date_modified?: string;
  deleted: boolean;
  id: string;
  subject?: Subject;
  text: string;
  visible_in_report_header: boolean;
  visible_in_reports: boolean;
  weekly_assessment?: WeeklyAssessment;
  weekly_assessment_answer_option_type:
    | 'BOOK'
    | 'BOOK_RANGE'
    | 'CHECKLIST'
    | 'CHECK_BOX'
    | 'DROP_DOWN'
    | 'PERSONA'
    | 'TEXT';
  weekly_assessment_answer_options?: Array<WeeklyAssessmentAnswerOption>;
  weekly_assessment_question_order: number;
};
