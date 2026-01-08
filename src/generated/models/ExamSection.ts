/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamSectionQuestion } from './ExamSectionQuestion';

export type ExamSection = {
  order: number;
  questions: Array<ExamSectionQuestion>;
  title: string;
};
