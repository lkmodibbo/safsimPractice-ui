/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { DefaultClassLevelRequest } from './DefaultClassLevelRequest';
import type { DefaultTermRequest } from './DefaultTermRequest';

export type SchoolDefaultSetupRequest = {
  arm_names?: Array<string>;
  class_level_requests: Array<DefaultClassLevelRequest>;
  create_arms?: boolean;
  term_request: DefaultTermRequest;
};
