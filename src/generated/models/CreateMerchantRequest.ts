/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type CreateMerchantRequest = {
  email: string;
  inventory_items: Array<string>;
  name: string;
  phone_number: string;
  tax_id?: string;
};
