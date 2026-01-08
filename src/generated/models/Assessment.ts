/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AssessmentBreakdown } from './AssessmentBreakdown';
import type { AssessmentFormat } from './AssessmentFormat';

export type Assessment = {
  assessment_breakdowns?: Array<AssessmentBreakdown>;
  assessment_format?: AssessmentFormat;
  assessment_id: string;
  assessment_name: string;
  assessment_order: number;
  assessment_type: 'CA' | 'EXAM';
  percentage: number;
};
