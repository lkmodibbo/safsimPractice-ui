/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { DateReport } from './DateReport';
import type { FirstSection } from './FirstSection';

export type StudentProjectionAssessmentReportResponse = {
  attendance?: number;
  date_reports?: Array<DateReport>;
  first_section?: FirstSection;
  full_name?: string;
  is_on_track?: boolean;
  juz?: number;
  pages_read?: number;
  progress?: number;
  progress_status?: 'AHEAD' | 'BEHIND' | 'NO_ASSESSMENT' | 'ON_TRACK';
  progress_status_pages?: number;
  total_pages?: number;
};
