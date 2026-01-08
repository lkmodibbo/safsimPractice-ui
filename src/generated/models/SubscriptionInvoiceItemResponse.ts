/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SubscriptionInvoiceItemResponse = {
  currency?: 'AUD' | 'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD';
  date_modified?: string;
  description?: string;
  invoice_amount?: number;
  session_id?: string;
  status?: 'COMPLETED' | 'FAILED' | 'INVALID' | 'PENDING' | 'REVERSED' | 'SUCCESSFUL';
  term_definition_id?: string;
  term_id?: string;
};
