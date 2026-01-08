/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { CollaboratorDto } from './CollaboratorDto';
import type { SkillDto } from './SkillDto';
import type { SkillRatingDefinitionDto } from './SkillRatingDefinitionDto';
import type { StaffLiteDto } from './StaffLiteDto';
import type { StudentLiteDto } from './StudentLiteDto';
import type { SubCollaboratorDto } from './SubCollaboratorDto';

export type SubCollaboratorSkillAssessmentResponse = {
  collaborator?: CollaboratorDto;
  comment?: string;
  main_teacher?: StaffLiteDto;
  skill?: SkillDto;
  skill_rating_definition?: SkillRatingDefinitionDto;
  student?: StudentLiteDto;
  sub_collaborator?: SubCollaboratorDto;
};
