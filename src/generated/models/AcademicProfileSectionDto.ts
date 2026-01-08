/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AcademicProfileQuestionDto } from './AcademicProfileQuestionDto';

export type AcademicProfileSectionDto = {
  id?: string;
  questions?: Array<AcademicProfileQuestionDto>;
  section_order?: number;
  title?: string;
};
