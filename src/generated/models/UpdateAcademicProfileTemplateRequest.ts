/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ProfileTemplateSection } from './ProfileTemplateSection';
import type { UpdateProfileTemplateSection } from './UpdateProfileTemplateSection';

export type UpdateAcademicProfileTemplateRequest = {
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
  new_sections?: Array<ProfileTemplateSection>;
  profile_template_id: string;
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
  updated_sections: Array<UpdateProfileTemplateSection>;
};
