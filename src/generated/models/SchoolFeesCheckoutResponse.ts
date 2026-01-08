/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { BasicStudentInfo } from './BasicStudentInfo';
import type { CheckoutItem } from './CheckoutItem';
import type { InvoiceItemDto } from './InvoiceItemDto';
import type { PaymentProviderCharge } from './PaymentProviderCharge';
import type { PurchasableItem } from './PurchasableItem';
import type { TermDto } from './TermDto';

export type SchoolFeesCheckoutResponse = {
  compulsory_items?: Array<CheckoutItem>;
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
  optional_items?: Array<InvoiceItemDto>;
  part_payment_allowed?: boolean;
  payment_provider_charges?: Array<PaymentProviderCharge>;
  purchasable_items?: Array<PurchasableItem>;
  student_info?: BasicStudentInfo;
  term?: TermDto;
  total_amount_expected?: number;
  total_amount_paid?: number;
  total_balance?: number;
  total_discount?: number;
  year?: number;
};
