/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type MonthlyProjectionNotificationRequest = {
  month:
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
  student_ids: Array<string>;
  subject_id: string;
  year: number;
};
