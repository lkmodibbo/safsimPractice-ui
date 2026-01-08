/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentLiteDto } from './StudentLiteDto';

export type SubjectTraitApprovalLogStatusResponse = {
  status?: 'APPROVED' | 'PENDING' | 'RECALLED';
  student?: StudentLiteDto;
};
