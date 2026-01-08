/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { OverviewBreakdown } from './OverviewBreakdown';
import type { StudentLiteDto } from './StudentLiteDto';

export type ClassProjectionOverviewResponse = {
  overview_breakdowns?: Array<OverviewBreakdown>;
  student?: StudentLiteDto;
};
