/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AmountBreakdown } from './AmountBreakdown';

export type InitiateBulkPaymentRequest = {
  breakdown?: Array<AmountBreakdown>;
  currency?: 'AUD' | 'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD';
  email: string;
  latest_version?: boolean;
  month?:
    | 'APRIL'
    | 'AUGUST'
    | 'DECEMBER'
    | 'FEBRUARY'
    | 'JANUARY'
    | 'JULY'
    | 'JUNE'
    | 'MARCH'
    | 'MAY'
    | 'NOVEMBER'
    | 'OCTOBER'
    | 'SEPTEMBER';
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
  term_id?: string;
  total: number;
  web?: boolean;
  year?: number;
};
