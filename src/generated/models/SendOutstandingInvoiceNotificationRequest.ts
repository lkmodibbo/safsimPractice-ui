/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SendOutstandingInvoiceNotificationRequest = {
  class_level_ids?: Array<string>;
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
  selected_methods?: Array<'EMAIL' | 'IN_APP' | 'SMS' | 'WHATSAPP'>;
  session_id?: string;
  student_ids?: Array<string>;
  term_id?: string;
  year?: number;
};
