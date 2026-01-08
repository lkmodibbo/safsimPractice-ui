/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type TeacherExamResponse = {
  attempts?: number;
  id?: string;
  status?: 'NOT_READY' | 'PASSED' | 'READY';
  title?: string;
};
