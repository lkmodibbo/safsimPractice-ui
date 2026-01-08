/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamAttemptData } from './ExamAttemptData';

export type ExamData = {
  attempts?: Array<ExamAttemptData>;
  exam_name?: string;
  exam_order?: number;
};
