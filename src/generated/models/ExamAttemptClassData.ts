/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ExamData } from './ExamData';
import type { FormTeacherData } from './FormTeacherData';

export type ExamAttemptClassData = {
  arm_id?: string;
  arm_name?: string;
  class_level_id?: string;
  class_level_name?: string;
  exams?: Array<ExamData>;
  form_teacher?: FormTeacherData;
};
