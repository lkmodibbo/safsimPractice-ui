/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentBreakdown } from './StudentBreakdown';

export type InitiateBulkTermPaymentRequest = {
  email?: string;
  latest_version?: boolean;
  parent_id?: string;
  payment_method?:
    | 'BANK_DEPOSIT'
    | 'BANK_TRANSFER'
    | 'CASH'
    | 'FLUTTERWAVE'
    | 'PAYSTACK'
    | 'PESAPAL'
    | 'POS'
    | 'STRIPE';
  redirect_url?: string;
  session_id?: string;
  student_breakdown_list?: Array<StudentBreakdown>;
  total?: number;
  web?: boolean;
};
