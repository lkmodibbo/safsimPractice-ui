/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamSection } from './ExamSection';
import type { UpdateMadrasaExamSection } from './UpdateMadrasaExamSection';

export type UpdateMadrasaExamRequest = {
  class_level_ids: Array<string>;
  exam_id: string;
  new_sections?: Array<ExamSection>;
  title: string;
  updated_sections: Array<UpdateMadrasaExamSection>;
};
