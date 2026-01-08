/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { CreateDiscountItemRequest } from './CreateDiscountItemRequest';

export type CreateSchoolFeesDiscountRequest = {
  create_discount_item_requests?: Array<CreateDiscountItemRequest>;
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
  student_id?: string;
  term_id?: string;
  year?: number;
};
