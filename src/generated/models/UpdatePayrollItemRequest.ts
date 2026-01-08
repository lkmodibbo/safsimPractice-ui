/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type UpdatePayrollItemRequest = {
  base_entitlement_id?: string;
  calculation_type: 'FIX_AMOUNT' | 'PERCENTAGE';
  description?: string;
  name: string;
  statutory: boolean;
  type: 'DEDUCTION' | 'ENTITLEMENT';
};
