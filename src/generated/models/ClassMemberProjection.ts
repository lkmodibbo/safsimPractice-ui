/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmProjection } from './ArmProjection';
import type { ClassLevelProjection } from './ClassLevelProjection';
import type { StudentProjection } from './StudentProjection';
import type { TermProjection } from './TermProjection';

export type ClassMemberProjection = {
  arm_projection?: ArmProjection;
  class_level_projection?: ClassLevelProjection;
  student_projection?: StudentProjection;
  term_projection?: TermProjection;
};
