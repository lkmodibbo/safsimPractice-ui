/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { BankTransferScheduleReport } from './BankTransferScheduleReport';
import type { DeductionSummaryReport } from './DeductionSummaryReport';
import type { NHFReport } from './NHFReport';
import type { PensionContributionReport } from './PensionContributionReport';
import type { SalaryScheduleReport } from './SalaryScheduleReport';

export type AllPayrollReportsResponse = {
  bank_transfer_schedule?: BankTransferScheduleReport;
  deduction_summary?: DeductionSummaryReport;
  nhf_report?: NHFReport;
  payroll_run_id?: string;
  pension_contribution?: PensionContributionReport;
  salary_schedule?: SalaryScheduleReport;
};
