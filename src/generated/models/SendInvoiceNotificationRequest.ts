/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SendInvoiceNotificationRequest = {
  class_level_ids: Array<string>;
  selected_methods?: Array<'EMAIL' | 'IN_APP' | 'SMS' | 'WHATSAPP'>;
  term_id: string;
};
