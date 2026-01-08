/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AcademicProfileQuestionAnswerPair } from './AcademicProfileQuestionAnswerPair';

export type AcademicProfileSectionResponse = {
  id?: string;
  question_answer_pairs?: Array<AcademicProfileQuestionAnswerPair>;
  section_order?: number;
  title?: string;
};
