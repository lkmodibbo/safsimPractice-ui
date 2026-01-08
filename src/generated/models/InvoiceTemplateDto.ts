/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { InvoiceItemDto } from './InvoiceItemDto';
import type { StaffProjection } from './StaffProjection';
import type { TermLiteDto } from './TermLiteDto';

export type InvoiceTemplateDto = {
  apply?: boolean;
  class_level?: ClassLevelLiteDto;
  date_modified?: string;
  has_payment?: boolean;
  invoice_items?: Array<InvoiceItemDto>;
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
  notes?: string;
  staff?: StaffProjection;
  term?: TermLiteDto;
  year?: number;
};
