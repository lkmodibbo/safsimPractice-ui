/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StudentInvoiceSummaryDto } from './StudentInvoiceSummaryDto';
import type { TermDto } from './TermDto';

export type StudentTermInvoiceSummaryDto = {
  invoice_summary?: StudentInvoiceSummaryDto;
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
  term?: TermDto;
  year?: number;
};
