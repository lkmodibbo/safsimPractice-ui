/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentDto } from './StudentDto';
import type { StudentTraitAssessmentDto } from './StudentTraitAssessmentDto';

export type StudentEarlyYearsReportResponse = {
  student?: StudentDto;
  student_trait_assessments?: Array<StudentTraitAssessmentDto>;
};
