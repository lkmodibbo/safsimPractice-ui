/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffPayrollDeductionDto } from './StaffPayrollDeductionDto';
import type { StaffPayrollEntitlementDto } from './StaffPayrollEntitlementDto';

export type StaffPayrollRecordDto = {
  created_by?: string;
  date_created?: string;
  date_modified?: string;
  deductions?: Array<StaffPayrollDeductionDto>;
  deleted?: boolean;
  entitlements?: Array<StaffPayrollEntitlementDto>;
  gross_pay?: number;
  id?: string;
  is_prorated_salary?: boolean;
  manual_override?: boolean;
  modified_by?: string;
  net_pay?: number;
  payroll_group_id?: string;
  payroll_group_name?: string;
  payroll_run_id?: string;
  prorate_reason?: 'DEPARTURE' | 'NEW_HIRE';
  prorate_start_date?: string;
  staff_account_number?: string;
  staff_bank_name?: string;
  staff_id?: string;
  staff_id_number?: string;
  staff_name?: string;
  staff_nhf_number?: string;
  staff_pfa_name?: string;
  staff_pfa_number?: string;
  staff_profile_pic?: string;
  staff_role?: string;
  total_days_in_month?: number;
  total_deductions?: number;
  working_days?: number;
};
