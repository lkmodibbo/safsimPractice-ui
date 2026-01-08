/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type StudentTraitAiCommentRequest = {
  include_unapproved?: boolean;
  role?: 'CLASS_TEACHER' | 'HEAD_TEACHER';
  student_id?: string;
  term_id?: string;
  trait_group_id?: string;
};
