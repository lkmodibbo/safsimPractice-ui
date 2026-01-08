/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { MadrasaExamQuestionDto } from './MadrasaExamQuestionDto';

export type MadrasaExamSectionDto = {
  id?: string;
  questions?: Array<MadrasaExamQuestionDto>;
  section_order?: number;
  title?: string;
};
