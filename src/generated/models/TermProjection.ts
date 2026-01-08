/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SchoolTermDefinitionProjection } from './SchoolTermDefinitionProjection';
import type { SessionProjection } from './SessionProjection';

export type TermProjection = {
  end_date?: string;
  mid_term_date?: string;
  next_term_start_date?: string;
  school_term_definition_projection?: SchoolTermDefinitionProjection;
  session_projection?: SessionProjection;
  start_date?: string;
  term_id?: string;
  term_order?: number;
};
