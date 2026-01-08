/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExaminerData } from './ExaminerData';

export type ExamAttemptData = {
  attempt_date?: string;
  attempt_id?: string;
  examiner?: ExaminerData;
  passed?: boolean;
};
