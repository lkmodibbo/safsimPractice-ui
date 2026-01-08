/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassAndSubjectsRes } from './ClassAndSubjectsRes';
import type { StudentAssessmentScores } from './StudentAssessmentScores';

export type ScoreEntryDtoRes = {
  arm_id: string;
  class_and_subjects?: Array<ClassAndSubjectsRes>;
  class_level_id: string;
  students_assessments_scores?: Array<StudentAssessmentScores>;
  term_id: string;
};
