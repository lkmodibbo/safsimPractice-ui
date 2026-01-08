/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubjectAndComment } from './SubjectAndComment';

export type UpdateSubjectCommentRequest = {
  arm_id: string;
  class_level_id: string;
  staff_id: string;
  student_id: string;
  subjects_and_comments: Array<SubjectAndComment>;
  term_id: string;
};
