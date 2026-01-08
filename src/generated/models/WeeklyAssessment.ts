/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevel } from './ClassLevel';
import type { Subject } from './Subject';
import type { WeeklyAssessmentQuestion } from './WeeklyAssessmentQuestion';

export type WeeklyAssessment = {
  class_level?: ClassLevel;
  deleted: boolean;
  id: string;
  order: number;
  subject?: Subject;
  title: string;
  weekly_assessment_questions?: Array<WeeklyAssessmentQuestion>;
};
