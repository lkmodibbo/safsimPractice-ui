/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentLiteDto } from './StudentLiteDto';
import type { WeeklyProjectionDto } from './WeeklyProjectionDto';

export type StudentProjectionAssessmentProgressResponse = {
  actual_week?: WeeklyProjectionDto;
  is_on_track?: boolean;
  pages_read?: number;
  projection_week?: WeeklyProjectionDto;
  start_week?: WeeklyProjectionDto;
  student?: StudentLiteDto;
  total_pages?: number;
};
