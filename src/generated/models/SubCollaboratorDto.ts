/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { CollaboratorDto } from './CollaboratorDto';
import type { StaffLiteDto } from './StaffLiteDto';
import type { StudentLiteDto } from './StudentLiteDto';

export type SubCollaboratorDto = {
  assistant_teacher_one?: StaffLiteDto;
  assistant_teacher_two?: StaffLiteDto;
  collaborator?: CollaboratorDto;
  color?: string;
  id?: string;
  main_teacher?: StaffLiteDto;
  student_count?: number;
  students?: Array<StudentLiteDto>;
  title?: string;
};
