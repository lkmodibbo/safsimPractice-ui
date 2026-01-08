/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmDto } from './ArmDto';
import type { ClassLevelDtoReq } from './ClassLevelDtoReq';
import type { FormTeacherDto } from './FormTeacherDto';
import type { TermDto } from './TermDto';

export type ClassInformationDtoReq = {
  arm?: ArmDto;
  assistant_form_teacher?: FormTeacherDto;
  class_level?: ClassLevelDtoReq;
  main_form_teacher?: FormTeacherDto;
  term?: TermDto;
};
