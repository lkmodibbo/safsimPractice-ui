/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffPayrollRecordDto } from './StaffPayrollRecordDto';

export type PayrollRunDto = {
  approved_by?: string;
  approved_date?: string;
  created_by?: string;
  date_created?: string;
  date_modified?: string;
  deleted?: boolean;
  id?: string;
  modified_by?: string;
  period?: string;
  rejected_by?: string;
  rejected_date?: string;
  rejection_reason?: string;
  staff_records?: Array<StaffPayrollRecordDto>;
  status?: 'APPROVED' | 'DRAFT' | 'PAID' | 'PENDING_APPROVAL' | 'REJECTED';
  submitted_by?: string;
  submitted_date?: string;
  total_deductions?: number;
  total_gross_pay?: number;
  total_net_pay?: number;
  total_staff?: number;
};
