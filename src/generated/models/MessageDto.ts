/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevelLiteDto } from './ClassLevelLiteDto';
import type { LocalTimeRes } from './LocalTimeRes';
import type { MessageAttachmentDto } from './MessageAttachmentDto';
import type { MessageChannelDto } from './MessageChannelDto';
import type { MessageRecipient } from './MessageRecipient';

export type MessageDto = {
  attachments?: Array<MessageAttachmentDto>;
  attendance_alert_threshold?: number;
  batch_id?: string;
  body?: string;
  channels?: Array<MessageChannelDto>;
  class_levels?: Array<ClassLevelLiteDto>;
  confirmation_number?: string;
  date_created?: string;
  delivery_day?: 'FRIDAY' | 'MONDAY' | 'SATURDAY' | 'SUNDAY' | 'THURSDAY' | 'TUESDAY' | 'WEDNESDAY';
  frequency?: 'BI_WEEKLY' | 'DAILY' | 'MONTHLY' | 'WEEKLY';
  id?: string;
  last_sent_date?: string;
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
  start_date?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SENT';
  template_id?: string;
  term_id?: string;
  time?: LocalTimeRes;
  title?: string;
  type?: 'INSTANT' | 'ONE_OFF' | 'RECURRING';
  year?: number;
};
