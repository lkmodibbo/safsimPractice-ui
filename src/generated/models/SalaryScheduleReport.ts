/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SalaryScheduleItem } from './SalaryScheduleItem';

export type SalaryScheduleReport = {
  payroll_run_id?: string;
  period?: string;
  schedule_items?: Array<SalaryScheduleItem>;
  total_deductions?: number;
  total_gross_pay?: number;
  total_net_pay?: number;
  total_staff?: number;
};
