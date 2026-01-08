/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type PayrollItemResponse = {
  base_entitlement_id?: string;
  base_entitlement_name?: string;
  calculation_type?: 'FIX_AMOUNT' | 'PERCENTAGE';
  created_by?: string;
  date_created?: string;
  date_modified?: string;
  deleted?: boolean;
  description?: string;
  id?: string;
  modified_by?: string;
  name?: string;
  statutory?: boolean;
  type?: 'DEDUCTION' | 'ENTITLEMENT';
};
