/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamAttemptStudentResponse } from './ExamAttemptStudentResponse';
import type { MadrasaExamAttemptData } from './MadrasaExamAttemptData';

export type MadrasaExamAttemptResponse = {
  attempt_data?: Array<MadrasaExamAttemptData>;
  comments?: string;
  exam_id?: string;
  exam_title?: string;
  passed?: boolean;
  student?: ExamAttemptStudentResponse;
};
