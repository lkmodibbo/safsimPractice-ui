/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SkillProjection } from './SkillProjection';
import type { SkillRatingDefinitionProjection } from './SkillRatingDefinitionProjection';
import type { StudentSkillAssessmentPK } from './StudentSkillAssessmentPK';

export type StudentSkillAssessmentProjection = {
  skill_projection?: SkillProjection;
  skill_rating_definition_projection?: SkillRatingDefinitionProjection;
  student_skill_assessment_pk?: StudentSkillAssessmentPK;
};
