/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { BankTransferItem } from './BankTransferItem';

export type BankTransferScheduleReport = {
  payroll_run_id?: string;
  period?: string;
  total_staff?: number;
  total_transfer_amount?: number;
  transfer_items?: Array<BankTransferItem>;
};
