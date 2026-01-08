/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { LocalTimeReq } from './LocalTimeReq';
import type { MessageAttachmentDto } from './MessageAttachmentDto';
import type { MessageRecipient } from './MessageRecipient';

export type UpdateMessageRequest = {
  attachments_to_remove?: Array<MessageAttachmentDto>;
  attendance_alert_threshold?: number;
  body?: string;
  channels?: Array<'EMAIL' | 'IN_APP' | 'SMS' | 'WHATSAPP'>;
  frequency?: 'BI_WEEKLY' | 'DAILY' | 'MONTHLY' | 'WEEKLY';
  id: string;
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
  next_send_date?: string;
  recipients?: Array<MessageRecipient>;
  status?: 'ACTIVE' | 'INACTIVE' | 'SENT';
  template_id?: string;
  term_id?: string;
  time?: LocalTimeReq;
  title?: string;
  year?: number;
};
