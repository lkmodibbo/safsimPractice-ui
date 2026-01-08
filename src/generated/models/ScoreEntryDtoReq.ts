/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassAndSubjectsReq } from './ClassAndSubjectsReq';
import type { StudentAssessmentScores } from './StudentAssessmentScores';

export type ScoreEntryDtoReq = {
  arm_id: string;
  class_and_subjects?: Array<ClassAndSubjectsReq>;
  class_level_id: string;
  students_assessments_scores?: Array<StudentAssessmentScores>;
  term_id: string;
};
