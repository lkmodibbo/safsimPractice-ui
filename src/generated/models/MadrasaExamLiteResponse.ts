/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassData } from './ClassData';

export type MadrasaExamLiteResponse = {
  classes?: Array<ClassData>;
  date_created?: string;
  id?: string;
  order?: number;
  question_count?: number;
  section_count?: number;
  title?: string;
};
