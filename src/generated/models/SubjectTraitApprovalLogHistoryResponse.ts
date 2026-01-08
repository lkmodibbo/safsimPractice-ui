/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffLiteDto } from './StaffLiteDto';
import type { StudentLiteDto } from './StudentLiteDto';

export type SubjectTraitApprovalLogHistoryResponse = {
  all_students?: boolean;
  recall_reason?: string;
  staff?: StaffLiteDto;
  status?: 'APPROVED' | 'PENDING' | 'RECALLED';
  students?: Array<StudentLiteDto>;
  time?: string;
};
