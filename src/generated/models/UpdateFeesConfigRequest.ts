/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type UpdateFeesConfigRequest = {
  charge_bearer: 'PAYER' | 'SCHOOL';
  enable_manual_payment: boolean;
  enable_minimum_part_payment: boolean;
  enable_part_payment: boolean;
  enable_recurring_payment: boolean;
  minimum_part_payment_percentage: number;
};
