/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentLiteDto } from './StudentLiteDto';

export type StudentTraitApprovalLogStatusResponse = {
  status?: 'APPROVED' | 'PENDING' | 'RECALLED';
  student?: StudentLiteDto;
};
