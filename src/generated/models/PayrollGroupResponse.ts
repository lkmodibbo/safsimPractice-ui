/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { PayrollGroupItemResponse } from './PayrollGroupItemResponse';
import type { PayrollGroupStaffResponse } from './PayrollGroupStaffResponse';

export type PayrollGroupResponse = {
  created_by?: string;
  date_created?: string;
  date_modified?: string;
  deduction_count?: number;
  deleted?: boolean;
  description?: string;
  entitlement_count?: number;
  id?: string;
  items?: Array<PayrollGroupItemResponse>;
  modified_by?: string;
  name?: string;
  staff?: Array<PayrollGroupStaffResponse>;
  staff_count?: number;
  status?: 'ACTIVE' | 'INACTIVE';
  total_basic_salary?: number;
};
