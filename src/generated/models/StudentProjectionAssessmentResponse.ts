/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { QuestionAnswerPair } from './QuestionAnswerPair';
import type { WeeklyAssessmentDto } from './WeeklyAssessmentDto';

export type StudentProjectionAssessmentResponse = {
  general_comments?: string;
  lines?: number;
  pages?: number;
  question_answer_pairs?: Array<QuestionAnswerPair>;
  revision?: boolean;
  weekly_assessment?: WeeklyAssessmentDto;
};
