/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { QuestionAnswerRequestPair } from './QuestionAnswerRequestPair';

export type StudentProjectionAssessmentRequest = {
  class_level_id: string;
  date: string;
  general_comments?: string;
  lines?: number;
  pages?: number;
  question_answer_request_pairs: Array<QuestionAnswerRequestPair>;
  revision?: boolean;
  student_id: string;
  subject_id: string;
  term_id: string;
  weekly_assessment_id: string;
};
