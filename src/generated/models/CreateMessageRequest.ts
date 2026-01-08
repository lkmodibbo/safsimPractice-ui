/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { LocalTimeReq } from './LocalTimeReq';
import type { MessageRecipient } from './MessageRecipient';

export type CreateMessageRequest = {
  attendance_alert_threshold?: number;
  body?: string;
  channels: Array<'EMAIL' | 'IN_APP' | 'SMS' | 'WHATSAPP'>;
  class_level_ids?: Array<string>;
  confirmation_number?: string;
  date: string;
  frequency?: 'BI_WEEKLY' | 'DAILY' | 'MONTHLY' | 'WEEKLY';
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
  recipients: Array<MessageRecipient>;
  template_id?: string;
  term_id?: string;
  time: LocalTimeReq;
  title?: string;
  type: 'INSTANT' | 'ONE_OFF' | 'RECURRING';
  year?: number;
};
