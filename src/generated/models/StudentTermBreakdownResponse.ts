/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentLiteDto } from './StudentLiteDto';
import type { TermBreakdown } from './TermBreakdown';

export type StudentTermBreakdownResponse = {
  student?: StudentLiteDto;
  term_breakdowns?: Array<TermBreakdown>;
};
