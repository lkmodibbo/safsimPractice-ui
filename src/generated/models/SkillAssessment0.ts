/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Skill } from './Skill';
import type { SkillRatingDefinitionDto } from './SkillRatingDefinitionDto';
import type { SubCollaboratorDto } from './SubCollaboratorDto';

export type SkillAssessment0 = {
  assessment_date?: string;
  assessor_id?: string;
  skill?: Skill;
  skill_rating_definition?: SkillRatingDefinitionDto;
  sub_collaborator_dto?: SubCollaboratorDto;
};
