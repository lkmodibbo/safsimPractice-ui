/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AssetBankAccountDto } from './AssetBankAccountDto';

export type AssetCategoryDto = {
  asset_bank_account_dtos?: Array<AssetBankAccountDto>;
  asset_number?: number;
  asset_type?: 'CURRENT' | 'NON_CURRENT';
  description?: string;
  id?: string;
  name?: string;
};
