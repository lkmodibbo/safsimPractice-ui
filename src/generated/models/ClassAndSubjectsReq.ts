/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassInformationDtoReq } from './ClassInformationDtoReq';
import type { SubjectDtoReq } from './SubjectDtoReq';

export type ClassAndSubjectsReq = {
  class_arm?: ClassInformationDtoReq;
  subjects?: Array<SubjectDtoReq>;
};
