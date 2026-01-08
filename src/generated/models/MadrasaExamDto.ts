/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { MadrasaExamSectionDto } from './MadrasaExamSectionDto';
import type { SubjectDto } from './SubjectDto';

export type MadrasaExamDto = {
  class_levels?: Array<ClassLevelLiteDto>;
  id?: string;
  order?: number;
  sections?: Array<MadrasaExamSectionDto>;
  subject?: SubjectDto;
  title?: string;
};
