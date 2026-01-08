/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { WeeklyAssessmentQuestionRequest } from './WeeklyAssessmentQuestionRequest';

export type CreateWeeklyAssessmentQuestionRequest = {
  subject_id?: string;
  weekly_assessment_id?: string;
  weekly_assessment_question_requests?: Array<WeeklyAssessmentQuestionRequest>;
};
