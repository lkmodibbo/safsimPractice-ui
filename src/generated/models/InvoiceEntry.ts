/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type InvoiceEntry = {
  date_modified?: string;
  description?: string;
  payment_status?: 'COMPLETED' | 'FAILED' | 'INVALID' | 'PENDING' | 'REVERSED' | 'SUCCESSFUL';
  session?: string;
  term?: string;
  total?: number;
};
