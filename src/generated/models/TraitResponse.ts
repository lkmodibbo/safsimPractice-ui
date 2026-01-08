/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TraitDefinitionResponse } from './TraitDefinitionResponse';

export type TraitResponse = {
  id?: string;
  trait_definitions?: Array<TraitDefinitionResponse>;
  trait_name?: string;
};
