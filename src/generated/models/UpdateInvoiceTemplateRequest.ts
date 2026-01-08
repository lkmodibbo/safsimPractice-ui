/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Item } from './Item';

export type UpdateInvoiceTemplateRequest = {
  apply?: boolean;
  class_level_id: string;
  items?: Array<Item>;
  month?:
    | 'APRIL'
    | 'AUGUST'
    | 'DECEMBER'
    | 'FEBRUARY'
    | 'JANUARY'
    | 'JULY'
    | 'JUNE'
    | 'MARCH'
    | 'MAY'
    | 'NOVEMBER'
    | 'OCTOBER'
    | 'SEPTEMBER';
  notes?: string;
  term_id?: string;
  year?: number;
};
