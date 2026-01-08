/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { DiscountItemDto } from './DiscountItemDto';
import type { InvoiceItemDto } from './InvoiceItemDto';
import type { PayableItemDto } from './PayableItemDto';
import type { StudentCollectibleDto } from './StudentCollectibleDto';
import type { StudentLiteDto } from './StudentLiteDto';
import type { TermLiteDto } from './TermLiteDto';

export type StudentBillItemDto = {
  collectible_dto?: StudentCollectibleDto;
  comments?: string;
  created_by?: string;
  date_created?: string;
  date_modified?: string;
  deleted?: boolean;
  discount?: number;
  discount_data?: DiscountItemDto;
  invoice_item?: InvoiceItemDto;
  item_type?: 'COMPULSORY' | 'OPTIONAL' | 'SPECIAL_BILL';
  modified_by?: string;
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
  payable_item?: PayableItemDto;
  quantity?: number;
  student?: StudentLiteDto;
  term?: TermLiteDto;
  total_amount?: number;
  unit_price?: number;
  year?: number;
};
