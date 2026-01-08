/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type BulkSchoolFeesCheckoutRequest = {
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
  student_ids?: Array<string>;
  term_id?: string;
  year?: number;
};
