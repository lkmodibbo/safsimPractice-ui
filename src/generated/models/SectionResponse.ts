/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SectionQuestionAnswerPair } from './SectionQuestionAnswerPair';
import type { WeeklyAssessmentDto } from './WeeklyAssessmentDto';

export type SectionResponse = {
  question_answer_pairs?: Array<SectionQuestionAnswerPair>;
  weekly_assessment?: WeeklyAssessmentDto;
};
