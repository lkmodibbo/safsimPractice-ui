/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { TermLiteDto } from './TermLiteDto';

export type AttendanceConfigDto = {
  class_level?: ClassLevelLiteDto;
  days?: Array<'FRIDAY' | 'MONDAY' | 'SATURDAY' | 'SUNDAY' | 'THURSDAY' | 'TUESDAY' | 'WEDNESDAY'>;
  term?: TermLiteDto;
  type?: 'AFTERNOON' | 'BOTH' | 'MORNING';
};
