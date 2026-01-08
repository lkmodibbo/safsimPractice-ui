/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamAttemptClassData } from './ExamAttemptClassData';
import type { ExamAttemptHistoryStudentResponse } from './ExamAttemptHistoryStudentResponse';

export type MadrasaExamAttemptHistoryResponse = {
  classes?: Array<ExamAttemptClassData>;
  student?: ExamAttemptHistoryStudentResponse;
};
