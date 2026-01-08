/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TeacherExamResponse } from './TeacherExamResponse';
import type { TeacherStudentResponse } from './TeacherStudentResponse';

export type TeacherMadrasaExamStatusResponse = {
  exam_status?: TeacherExamResponse;
  student?: TeacherStudentResponse;
};
