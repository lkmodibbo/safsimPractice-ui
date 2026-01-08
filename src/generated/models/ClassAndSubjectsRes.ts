/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassInformationDtoRes } from './ClassInformationDtoRes';
import type { SubjectDtoRes } from './SubjectDtoRes';

export type ClassAndSubjectsRes = {
  class_arm?: ClassInformationDtoRes;
  subjects?: Array<SubjectDtoRes>;
};
