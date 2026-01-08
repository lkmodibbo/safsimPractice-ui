/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevel } from './ClassLevel';
import type { SubjectTeacherDtoRes } from './SubjectTeacherDtoRes';

export type SubjectDtoRes = {
  abbreviation?: string;
  class_levels?: Array<ClassLevel>;
  id?: string;
  short_name?: string;
  subject_alias?: string;
  subject_code?: string;
  subject_name?: string;
  subject_order?: number;
  subject_teachers?: Array<SubjectTeacherDtoRes>;
  tags?: string;
  units?: number;
};
