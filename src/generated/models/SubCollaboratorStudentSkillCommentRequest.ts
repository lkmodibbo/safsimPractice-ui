/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentComment } from './StudentComment';

export type SubCollaboratorStudentSkillCommentRequest = {
  student_comments?: Array<StudentComment>;
  sub_collaborator_id?: string;
  term_id?: string;
};
