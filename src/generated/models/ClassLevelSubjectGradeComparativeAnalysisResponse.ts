/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassArmSubjectGradeComparativeAnalysisResponse } from './ClassArmSubjectGradeComparativeAnalysisResponse';
import type { ClassLevelDto } from './ClassLevelDto';

export type ClassLevelSubjectGradeComparativeAnalysisResponse = {
  class_arm_subject_grades?: Array<ClassArmSubjectGradeComparativeAnalysisResponse>;
  class_level?: ClassLevelDto;
};
