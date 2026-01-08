/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentTermBreakdownResponse } from './StudentTermBreakdownResponse';

export type MadrasaStudentProgressResponse = {
  student_term_breakdowns?: Array<StudentTermBreakdownResponse>;
  term_averages?: Array<number>;
  term_memorizing_count?: Array<number>;
};
