/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { LinkedStudentResponse } from './LinkedStudentResponse';

export type ParentLinkedStudentsResponse = {
  email?: string;
  first_name?: string;
  linked_students?: Array<LinkedStudentResponse>;
  other_names?: string;
  parent_id?: string;
  phone?: string;
  profile_pic?: string;
  surname?: string;
};
