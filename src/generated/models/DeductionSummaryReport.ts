/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { DeductionSummaryItem } from './DeductionSummaryItem';

export type DeductionSummaryReport = {
  deduction_items?: Array<DeductionSummaryItem>;
  payroll_run_id?: string;
  period?: string;
  total_deductions?: number;
};
