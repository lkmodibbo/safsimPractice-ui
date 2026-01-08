/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { PayrollItemAmount } from './PayrollItemAmount';

export type UpdateStaffPayrollRecordRequest = {
  deductions?: Array<PayrollItemAmount>;
  duration_months?: number;
  entitlements?: Array<PayrollItemAmount>;
  manual_override: boolean;
};
