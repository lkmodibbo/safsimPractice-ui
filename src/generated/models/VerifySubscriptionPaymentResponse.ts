/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TermLiteDto } from './TermLiteDto';

export type VerifySubscriptionPaymentResponse = {
  amount_paid?: number;
  payment_status?: 'COMPLETED' | 'FAILED' | 'INVALID' | 'PENDING' | 'REVERSED' | 'SUCCESSFUL';
  safsims_transaction_ref?: string;
  term?: TermLiteDto;
};
