/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { StaffLiteDto } from './StaffLiteDto';

export type MadrasaExaminerResponse = {
  class_level?: ClassLevelLiteDto;
  examiners?: Array<StaffLiteDto>;
};
