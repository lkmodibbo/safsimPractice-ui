/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentLiteDto } from './StudentLiteDto';

export type AdminProjectionCommentResponse = {
  comment?: string;
  status?: 'READY' | 'WAITING';
  student?: StudentLiteDto;
};
