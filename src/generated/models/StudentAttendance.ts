/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AttendanceData } from './AttendanceData';
import type { StudentProjection } from './StudentProjection';

export type StudentAttendance = {
  attendance?: Array<AttendanceData>;
  days_school_opened?: number;
  percentage?: number;
  student?: StudentProjection;
  total_absent?: number;
  total_late?: number;
  total_present?: number;
};
