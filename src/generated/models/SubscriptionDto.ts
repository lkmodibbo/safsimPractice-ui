/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubscriptionPlanDto } from './SubscriptionPlanDto';
import type { TermLiteDto } from './TermLiteDto';

export type SubscriptionDto = {
  current_system_date?: string;
  grace_expiry_date?: string;
  id?: string;
  is_blocked?: boolean;
  is_trial?: boolean;
  pricing_model?:
    | 'FLAT_FEE_PER_SESSION'
    | 'FLAT_FEE_PER_TERM'
    | 'NON_STANDARD_PER_STUDENT'
    | 'SPLIT'
    | 'STANDARD_PER_STUDENT';
  subscription_plan?: SubscriptionPlanDto;
  term?: TermLiteDto;
  trial_expiry_date?: string;
};
