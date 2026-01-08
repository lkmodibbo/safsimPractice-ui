/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { PayrollGroupItemRequest } from './PayrollGroupItemRequest';
import type { PayrollGroupStaffRequest } from './PayrollGroupStaffRequest';

export type UpdatePayrollGroupRequest = {
  description?: string;
  items?: Array<PayrollGroupItemRequest>;
  name: string;
  staff?: Array<PayrollGroupStaffRequest>;
  status: 'ACTIVE' | 'INACTIVE';
};
