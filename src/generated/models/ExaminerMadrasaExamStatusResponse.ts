/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExaminerExamResponse } from './ExaminerExamResponse';
import type { ExaminerStudentResponse } from './ExaminerStudentResponse';

export type ExaminerMadrasaExamStatusResponse = {
  exam_status?: ExaminerExamResponse;
  student?: ExaminerStudentResponse;
};
