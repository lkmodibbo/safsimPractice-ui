/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AssetBankAccountResponse } from './AssetBankAccountResponse';
import type { ExpenseCategorySubheadResponse } from './ExpenseCategorySubheadResponse';
import type { ExpenseItemResponse } from './ExpenseItemResponse';
import type { MerchantResponse } from './MerchantResponse';

export type ExpenseRecordResponse = {
  amount?: number;
  asset_bank_account?: AssetBankAccountResponse;
  date?: string;
  expense_item?: ExpenseItemResponse;
  id: string;
  invoice_category_subhead?: ExpenseCategorySubheadResponse;
  merchant?: MerchantResponse;
  narration?: string;
  receipt?: string;
};
