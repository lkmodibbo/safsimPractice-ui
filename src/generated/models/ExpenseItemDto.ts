/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExpenseCategoryDto } from './ExpenseCategoryDto';

export type ExpenseItemDto = {
  description?: string;
  expense_category?: ExpenseCategoryDto;
  id?: string;
  name?: string;
  status?: 'ACTIVE' | 'INACTIVE';
};
