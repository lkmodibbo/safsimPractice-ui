/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { MonthData } from './MonthData';
import type { SessionDto } from './SessionDto';

export type SessionBreakdownResponse = {
  months?: Array<MonthData>;
  session?: SessionDto;
};
