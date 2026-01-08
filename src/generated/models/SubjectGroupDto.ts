/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SubjectLiteDto0 } from './SubjectLiteDto0';
import type { TermLiteDto } from './TermLiteDto';

export type SubjectGroupDto = {
  id?: string;
  name?: string;
  requires_subject_weight?: boolean;
  subjects?: Array<SubjectLiteDto0>;
  term?: TermLiteDto;
};
