/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassInformationDto } from './ClassInformationDto';

export type SubjectTeacherDto = {
  class_information?: ClassInformationDto;
  full_name?: string;
  id?: string;
  profile_url?: string;
  signature_url?: string;
  staff_id?: string;
  subject_code?: string;
  subject_id?: string;
  subject_name?: string;
};
