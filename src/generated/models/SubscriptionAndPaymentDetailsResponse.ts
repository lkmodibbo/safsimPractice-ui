/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubscriptionDto } from './SubscriptionDto';

export type SubscriptionAndPaymentDetailsResponse = {
  amount_per_student?: number;
  class_member_count?: number;
  session_total?: number;
  subscription?: SubscriptionDto;
  term_total?: number;
};
