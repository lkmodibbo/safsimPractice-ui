/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentMonthlyBreakdown } from './StudentMonthlyBreakdown';

export type YearlySchoolFeesPayment = {
  currency?: 'AUD' | 'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD';
  email: string;
  latest_version?: boolean;
  parent_id?: string;
  payment_channel?: 'DIRECT_DEBIT' | 'MOBILE_APP' | 'WEB_DESKTOP' | 'WEB_MOBILE' | 'WEB_TABLET';
  payment_method:
    | 'BANK_DEPOSIT'
    | 'BANK_TRANSFER'
    | 'CASH'
    | 'FLUTTERWAVE'
    | 'PAYSTACK'
    | 'PESAPAL'
    | 'POS'
    | 'STRIPE';
  redirect_url: string;
  student_monthly_breakdown_list?: Array<StudentMonthlyBreakdown>;
  total: number;
  web?: boolean;
};
