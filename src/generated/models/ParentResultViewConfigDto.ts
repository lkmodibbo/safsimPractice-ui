/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { TermLiteDto } from './TermLiteDto';

export type ParentResultViewConfigDto = {
  term?: TermLiteDto;
  type?: 'CLASS_ARM' | 'CLASS_ARM_AND_CLASS_LEVEL' | 'CLASS_LEVEL';
};
