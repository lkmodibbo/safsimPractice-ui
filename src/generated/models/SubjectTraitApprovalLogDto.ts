/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ArmDto } from './ArmDto';
import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { StaffLiteDto } from './StaffLiteDto';
import type { StudentLiteDto } from './StudentLiteDto';
import type { SubjectTraitGroupDto } from './SubjectTraitGroupDto';
import type { TermLiteDto } from './TermLiteDto';

export type SubjectTraitApprovalLogDto = {
  arm?: ArmDto;
  class_level?: ClassLevelLiteDto;
  log_timestamp?: string;
  logged_by?: StaffLiteDto;
  recall_reason?: string;
  status?: 'APPROVED' | 'PENDING' | 'RECALLED';
  student?: StudentLiteDto;
  subject_trait_group?: SubjectTraitGroupDto;
  term?: TermLiteDto;
};
