/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubscriptionDto } from './SubscriptionDto';

export type SubscriptionCheckoutResponse = {
  balance?: number;
  subscription?: SubscriptionDto;
  total_amount_expected?: number;
  total_amount_paid?: number;
  total_discount?: number;
};
