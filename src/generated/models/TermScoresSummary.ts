/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubjectScoresSummary } from './SubjectScoresSummary';

export type TermScoresSummary = {
  ca_average?: number;
  exam_average?: number;
  subject_scores_summaries?: Record<string, SubjectScoresSummary>;
};
