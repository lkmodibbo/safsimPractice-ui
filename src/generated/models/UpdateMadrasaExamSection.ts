/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamSectionQuestion } from './ExamSectionQuestion';
import type { UpdateMadrasaExamQuestion } from './UpdateMadrasaExamQuestion';

export type UpdateMadrasaExamSection = {
  new_questions?: Array<ExamSectionQuestion>;
  order: number;
  section_id: string;
  title: string;
  updated_questions: Array<UpdateMadrasaExamQuestion>;
};
