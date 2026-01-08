/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { QuestionAnswer } from './QuestionAnswer';

export type MadrasaExamAttemptRequest = {
  attempt_passed: boolean;
  comments?: string;
  exam_id: string;
  examiner_id: string;
  question_answer_list: Array<QuestionAnswer>;
  student_id: string;
};
