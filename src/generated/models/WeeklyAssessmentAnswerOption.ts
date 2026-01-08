/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { WeeklyAssessmentQuestion } from './WeeklyAssessmentQuestion';

export type WeeklyAssessmentAnswerOption = {
  color?: string;
  id: string;
  text: string;
  weekly_assessment_answer_option_order: number;
  weekly_assessment_question?: WeeklyAssessmentQuestion;
};
