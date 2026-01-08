/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExpenseCategorySubheadDto } from './ExpenseCategorySubheadDto';

export type ExpenseCategoryDto = {
  category_id?: number;
  description?: string;
  id?: string;
  name?: string;
  subheads?: Array<ExpenseCategorySubheadDto>;
};
