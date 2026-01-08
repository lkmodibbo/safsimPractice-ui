/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmProjection } from './ArmProjection';
import type { ClassLevelProjection } from './ClassLevelProjection';
import type { StudentProjection } from './StudentProjection';
import type { TermProjection } from './TermProjection';

export type ClassMemberLiteProjection = {
  arm?: ArmProjection;
  class_level?: ClassLevelProjection;
  deleted?: boolean;
  student?: StudentProjection;
  term?: TermProjection;
};
