/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { BasicStudentInfo } from './BasicStudentInfo';
import type { InvoiceItemData } from './InvoiceItemData';
import type { StudentParentRelationshipDto } from './StudentParentRelationshipDto';
import type { TermLiteDto } from './TermLiteDto';

export type StudentInvoiceSummaryAndItemsDto = {
  amount_expected?: number;
  amount_paid?: number;
  balance?: number;
  discount?: number;
  items?: Array<InvoiceItemData>;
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
  parents?: Array<StudentParentRelationshipDto>;
  payment_failure_reason?: string;
  payment_type?: 'ALL' | 'FULL' | 'OVER_PAID' | 'PART' | 'UNPAID';
  student_info?: BasicStudentInfo;
  term?: TermLiteDto;
  total_bill?: number;
};
