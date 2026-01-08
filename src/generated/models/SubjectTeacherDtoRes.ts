/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassInformationDtoRes } from './ClassInformationDtoRes';

export type SubjectTeacherDtoRes = {
  class_information?: ClassInformationDtoRes;
  full_name?: string;
  id?: string;
  profile_url?: string;
  signature_url?: string;
  staff_id?: string;
  subject_code?: string;
  subject_id?: string;
  subject_name?: string;
};
