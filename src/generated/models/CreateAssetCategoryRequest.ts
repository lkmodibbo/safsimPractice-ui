/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type CreateAssetCategoryRequest = {
  asset_type: 'CURRENT' | 'NON_CURRENT';
  bank_account_name?: Array<string>;
  description?: string;
  name: string;
};
