/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type CreateExpenseRecordRequest = {
  amount: number;
  bank_account_id: string;
  date: string;
  expense_category_subhead_id: string;
  expense_item_id: string;
  merchant_id: string;
  narration: string;
  payment_method: 'CARD' | 'CASH' | 'CHEQUE' | 'TRANSFER';
  tax_amount?: number;
};
