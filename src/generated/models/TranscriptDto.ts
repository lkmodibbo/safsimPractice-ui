/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassInformation_ } from './ClassInformation_';
import type { GradeDto } from './GradeDto';
import type { StudentCumulativeResultLiteDto } from './StudentCumulativeResultLiteDto';
import type { SubjectDto0 } from './SubjectDto0';
import type { Term_ } from './Term_';

export type TranscriptDto = {
  class_information?: ClassInformation_;
  grades?: Array<GradeDto>;
  student_results?: Array<StudentCumulativeResultLiteDto>;
  subjects_offered?: Array<SubjectDto0>;
  term?: Term_;
};
