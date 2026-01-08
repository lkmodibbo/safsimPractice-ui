/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { UpdateQuestionRequest } from './UpdateQuestionRequest';

export type UpdateWeeklyAssessmentQuestionRequest = {
  questions?: Array<UpdateQuestionRequest>;
  subject_id?: string;
  weekly_assessment_id?: string;
};
