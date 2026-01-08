/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { PayableItemDto } from './PayableItemDto';
import type { StudentDto } from './StudentDto';
import type { TermDto } from './TermDto';

export type StudentSpecialBillDto = {
  comment?: string;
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
  payable_item_dto?: PayableItemDto;
  price?: number;
  quantity?: number;
  student?: StudentDto;
  student_bill_type?: 'SPECIAL_BILL';
  term?: TermDto;
  year?: number;
};
