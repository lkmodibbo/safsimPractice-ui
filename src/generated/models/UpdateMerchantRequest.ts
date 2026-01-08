/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type UpdateMerchantRequest = {
  email: string;
  inventory_items: Array<string>;
  merchant_id: string;
  name: string;
  phone_number: string;
  tax_id?: string;
};
