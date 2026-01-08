/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type ProjectionCommentRequest = {
  comments: string;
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
  student_id: string;
  subject_id: string;
  year: number;
};
