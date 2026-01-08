/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmGradeComparativeAnalysis } from './ArmGradeComparativeAnalysis';
import type { ClassLevelProjection } from './ClassLevelProjection';

export type ClassArmGradeComparativeAnalysisResponse = {
  arm_grade_comparative_analysis?: Array<ArmGradeComparativeAnalysis>;
  class_level?: ClassLevelProjection;
};
