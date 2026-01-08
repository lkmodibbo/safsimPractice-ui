/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AcademicProfileSectionDto } from './AcademicProfileSectionDto';
import type { SessionDto } from './SessionDto';

export type AcademicProfileTemplateDto = {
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
  sections?: Array<AcademicProfileSectionDto>;
  session?: SessionDto;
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
