/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelDtoRes } from './ClassLevelDtoRes';
import type { SubjectTeacherDtoRes } from './SubjectTeacherDtoRes';

export type ClassLevelSubjectTeachersResponse = {
  class_level_dto?: ClassLevelDtoRes;
  subject_teachers?: Array<SubjectTeacherDtoRes>;
};
