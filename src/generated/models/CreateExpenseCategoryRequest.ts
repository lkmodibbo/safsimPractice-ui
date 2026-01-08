/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { CreateExpenseCategorySubheadRequest } from './CreateExpenseCategorySubheadRequest';

export type CreateExpenseCategoryRequest = {
  description?: string;
  name: string;
  subheads?: Array<CreateExpenseCategorySubheadRequest>;
};
