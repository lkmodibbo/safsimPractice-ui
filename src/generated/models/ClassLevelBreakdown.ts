/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AttendanceAnalysis } from './AttendanceAnalysis';
import type { ClassLevelDto } from './ClassLevelDto';
import type { MonthlyAttendanceBreakdown } from './MonthlyAttendanceBreakdown';

export type ClassLevelBreakdown = {
  attendance_analysis?: AttendanceAnalysis;
  class_level?: ClassLevelDto;
  monthly_attendance_breakdowns?: Array<MonthlyAttendanceBreakdown>;
  number_of_students?: number;
};
