/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { QuestionNote } from './QuestionNote';
import type { SelectedQuestionOption } from './SelectedQuestionOption';

export type AcademicProfileAssessmentRequest = {
  profile_template_id: string;
  question_notes?: Array<QuestionNote>;
  selected_options?: Array<SelectedQuestionOption>;
  student_id: string;
};
