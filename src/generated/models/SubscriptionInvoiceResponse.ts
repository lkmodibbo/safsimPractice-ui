/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { InvoiceEntry } from './InvoiceEntry';

export type SubscriptionInvoiceResponse = {
  currency?: 'AUD' | 'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD';
  flexisaf_address?: string;
  flexisaf_finance_email?: string;
  flexisaf_numbers?: string;
  invoice_entries?: Array<InvoiceEntry>;
  payment_link?: string;
  school_address?: string;
  school_name?: string;
  total?: number;
};
