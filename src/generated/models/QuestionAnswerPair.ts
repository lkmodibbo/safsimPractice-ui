/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { WeeklyAssessmentAnswerOptionDto } from './WeeklyAssessmentAnswerOptionDto';
import type { WeeklyAssessmentQuestionDto } from './WeeklyAssessmentQuestionDto';

export type QuestionAnswerPair = {
  chapter_id?: string;
  check_box_selected?: boolean;
  check_list_options?: Array<WeeklyAssessmentAnswerOptionDto>;
  dropdown_option?: WeeklyAssessmentAnswerOptionDto;
  persona?: string;
  question?: WeeklyAssessmentQuestionDto;
  question_comments?: string;
  start_verse_number?: number;
  stop_verse_number?: number;
  text_area_value?: string;
  verse_number?: number;
};
