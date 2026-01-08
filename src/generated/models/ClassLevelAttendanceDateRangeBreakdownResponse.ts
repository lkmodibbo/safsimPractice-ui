/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AttendanceDateRangeBreakdownResponse } from './AttendanceDateRangeBreakdownResponse';

export type ClassLevelAttendanceDateRangeBreakdownResponse = {
  arm_attendance_breakdown?: Array<AttendanceDateRangeBreakdownResponse>;
  days_school_opened?: number;
  percentage?: number;
  total_absent?: number;
  total_late?: number;
  total_present?: number;
  total_students?: number;
};
