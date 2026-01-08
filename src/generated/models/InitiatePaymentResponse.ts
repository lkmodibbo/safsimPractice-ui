/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { JsonData } from './JsonData';

export type InitiatePaymentResponse = {
  charges?: number;
  client_secret?: string;
  connect_id?: string;
  data?: JsonData;
  fees?: number;
  message?: string;
  redirect_url?: string;
  split_code?: string;
  split_id?: number;
  status?: string;
  total?: number;
};
