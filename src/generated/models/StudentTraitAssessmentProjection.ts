/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TraitDefinitionProjection } from './TraitDefinitionProjection';
import type { TraitRatingDefinitionProjection } from './TraitRatingDefinitionProjection';

export type StudentTraitAssessmentProjection = {
  comments?: string;
  group_comments?: string;
  trait_definition?: TraitDefinitionProjection;
  trait_rating_definition?: TraitRatingDefinitionProjection;
};
