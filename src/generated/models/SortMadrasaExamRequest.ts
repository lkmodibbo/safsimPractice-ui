/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamOrder } from './ExamOrder';

export type SortMadrasaExamRequest = {
  exam_orders: Array<ExamOrder>;
  subject_id: string;
};
