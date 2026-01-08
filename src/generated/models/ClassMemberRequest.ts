/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassInformationDtoReq } from './ClassInformationDtoReq';

export type ClassMemberRequest = {
  class_information_dto?: ClassInformationDtoReq;
  load_subjects_from_previous_term?: boolean;
  student_ids?: Array<string>;
};
