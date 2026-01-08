/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamSection } from './ExamSection';

export type CreateMadrasaExamRequest = {
  class_level_ids: Array<string>;
  sections: Array<ExamSection>;
  subject_id: string;
  title: string;
};
