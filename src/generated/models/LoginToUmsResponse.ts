/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassArmEvaluatorDto } from './ClassArmEvaluatorDto';
import type { ClassInformationDto } from './ClassInformationDto';
import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { ParentDto } from './ParentDto';
import type { StaffDto } from './StaffDto';
import type { StudentDto } from './StudentDto';
import type { SubCollaboratorDto } from './SubCollaboratorDto';
import type { SubjectTeacherDto } from './SubjectTeacherDto';
import type { UmsLoginResponse } from './UmsLoginResponse';

export type LoginToUmsResponse = {
  class_level_supervisor?: Array<ClassLevelLiteDto>;
  evaluator_roles?: Array<ClassArmEvaluatorDto>;
  form_teachers?: Array<ClassInformationDto>;
  login_count?: number;
  parent?: ParentDto;
  staff?: StaffDto;
  student?: StudentDto;
  sub_collaborators?: Array<SubCollaboratorDto>;
  subject_teachers?: Array<SubjectTeacherDto>;
  ums_login_response?: UmsLoginResponse;
  user_types?: Array<'PARENT' | 'STAFF' | 'STUDENT'>;
};
