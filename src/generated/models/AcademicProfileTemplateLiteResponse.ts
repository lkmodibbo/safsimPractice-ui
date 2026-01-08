/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type AcademicProfileTemplateLiteResponse = {
  end_month?:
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
  end_year?: number;
  id?: string;
  question_count?: number;
  section_count?: number;
  session_id?: string;
  start_month?:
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
  start_year?: number;
  title?: string;
};
