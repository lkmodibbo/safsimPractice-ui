/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type StudentSpecialBillRequest = {
  comment?: string;
  item_id: string;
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
  price: number;
  quantity: number;
  student_bill_type: 'SPECIAL_BILL';
  student_id: string;
  term_id?: string;
  year?: number;
};
