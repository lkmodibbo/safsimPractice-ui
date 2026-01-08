/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentLiteDto } from './StudentLiteDto';
import type { SubjectDto } from './SubjectDto';

export type ProjectionCommentDto = {
  comments?: string;
  month?:
    | 'APRIL'
    | 'AUGUST'
    | 'DECEMBER'
    | 'FEBRUARY'
    | 'JANUARY'
    | 'JULY'
    | 'JUNE'
    | 'MARCH'
    | 'MAY'
    | 'NOVEMBER'
    | 'OCTOBER'
    | 'SEPTEMBER';
  student?: StudentLiteDto;
  subject?: SubjectDto;
  year?: number;
};
