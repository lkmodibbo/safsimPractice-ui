/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { DeductionItem } from './DeductionItem';
import type { EntitlementItem } from './EntitlementItem';

export type PayslipReport = {
  deductions?: Array<DeductionItem>;
  entitlements?: Array<EntitlementItem>;
  gross_pay?: number;
  is_prorated?: boolean;
  net_pay?: number;
  payroll_run_id?: string;
  period?: string;
  prorate_reason?: 'DEPARTURE' | 'NEW_HIRE';
  staff_id?: string;
  staff_id_number?: string;
  staff_name?: string;
  total_days_in_month?: number;
  total_deductions?: number;
  working_days?: number;
};
