/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SchoolFeesCheckoutRequest = {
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
  student_id: string;
  term_id?: string;
  year?: number;
};
