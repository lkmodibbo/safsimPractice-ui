/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmDto } from './ArmDto';
import type { ClassLevelDtoRes } from './ClassLevelDtoRes';
import type { FormTeacherDto } from './FormTeacherDto';
import type { TermDto } from './TermDto';

export type ClassInformationDtoRes = {
  arm?: ArmDto;
  assistant_form_teacher?: FormTeacherDto;
  class_level?: ClassLevelDtoRes;
  main_form_teacher?: FormTeacherDto;
  term?: TermDto;
};
