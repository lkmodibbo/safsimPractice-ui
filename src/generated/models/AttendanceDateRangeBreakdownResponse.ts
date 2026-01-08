/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmProjection } from './ArmProjection';
import type { StudentAttendance } from './StudentAttendance';

export type AttendanceDateRangeBreakdownResponse = {
  arm?: ArmProjection;
  days_school_opened?: number;
  percentage?: number;
  student_attendance?: Array<StudentAttendance>;
  total_absent?: number;
  total_late?: number;
  total_present?: number;
  total_students?: number;
};
