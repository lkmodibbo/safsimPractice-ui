/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Student } from './Student';
import type { Subject } from './Subject';
import type { Term } from './Term';
import type { WeeklyProjection } from './WeeklyProjection';

export type StudentProjectionAssessmentStartWeek = {
  id: string;
  start_week: WeeklyProjection;
  student: Student;
  subject: Subject;
  term: Term;
};
