/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Student } from './Student';
import type { Subject } from './Subject';
import type { Term } from './Term';
import type { Verse } from './Verse';
import type { VerseRange } from './VerseRange';
import type { WeeklyAssessment } from './WeeklyAssessment';
import type { WeeklyAssessmentAnswerOption } from './WeeklyAssessmentAnswerOption';

export type StudentProjectionAssessment = {
  check_box_values?: Record<string, boolean>;
  check_list_values?: Array<WeeklyAssessmentAnswerOption>;
  date_recorded: string;
  dropdown_options?: Array<WeeklyAssessmentAnswerOption>;
  general_comments?: string;
  id: string;
  is_revision: boolean;
  personas?: Record<string, string>;
  question_comments?: Record<string, string>;
  selected_verse_ranges?: Array<VerseRange>;
  selected_verses?: Record<string, Verse>;
  student: Student;
  subject: Subject;
  term: Term;
  text_area_values?: Record<string, string>;
  weekly_assessment: WeeklyAssessment;
};
