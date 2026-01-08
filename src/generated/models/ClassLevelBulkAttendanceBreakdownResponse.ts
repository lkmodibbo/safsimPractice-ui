/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelAttendanceDateRangeBreakdownResponse } from './ClassLevelAttendanceDateRangeBreakdownResponse';
import type { ClassLevelLiteDto } from './ClassLevelLiteDto';

export type ClassLevelBulkAttendanceBreakdownResponse = {
  class_level?: ClassLevelLiteDto;
  class_level_attendance_breakdown?: ClassLevelAttendanceDateRangeBreakdownResponse;
};
