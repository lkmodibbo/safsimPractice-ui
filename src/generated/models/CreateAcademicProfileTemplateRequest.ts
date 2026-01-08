/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ProfileTemplateSection } from './ProfileTemplateSection';

export type CreateAcademicProfileTemplateRequest = {
  class_level_id: string;
  end_month:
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
  end_year: number;
  sections: Array<ProfileTemplateSection>;
  session_id: string;
  start_month:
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
  start_year: number;
  title: string;
};
