/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type CreatePayrollItemRequest = {
  base_entitlement_id?: string;
  calculation_type: 'FIX_AMOUNT' | 'PERCENTAGE';
  description?: string;
  name: string;
  statutory: boolean;
  type: 'DEDUCTION' | 'ENTITLEMENT';
};
