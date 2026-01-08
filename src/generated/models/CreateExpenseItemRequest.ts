/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type CreateExpenseItemRequest = {
  description?: string;
  expense_category_id: string;
  name: string;
  status: 'ACTIVE' | 'INACTIVE';
};
