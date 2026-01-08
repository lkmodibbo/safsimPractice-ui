/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { CheckoutItem } from './CheckoutItem';
import type { InvoiceItemDto } from './InvoiceItemDto';
import type { PurchasableItem } from './PurchasableItem';
import type { TermDto } from './TermDto';

export type StudentPaymentTermBreakdown = {
  compulsory_items?: Array<CheckoutItem>;
  optional_items?: Array<InvoiceItemDto>;
  purchasable_items?: Array<PurchasableItem>;
  term?: TermDto;
  total_amount_expected?: number;
  total_amount_paid?: number;
  total_balance?: number;
  total_discount?: number;
};
