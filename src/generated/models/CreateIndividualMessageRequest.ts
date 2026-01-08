/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { LocalTimeReq } from './LocalTimeReq';

export type CreateIndividualMessageRequest = {
  attendance_alert_threshold?: number;
  body?: string;
  channel: 'EMAIL' | 'IN_APP' | 'SMS' | 'WHATSAPP';
  confirmation_number?: string;
  date?: string;
  frequency?: 'BI_WEEKLY' | 'DAILY' | 'MONTHLY' | 'WEEKLY';
  template_id?: string;
  time?: LocalTimeReq;
  title?: string;
  type: 'INSTANT' | 'ONE_OFF' | 'RECURRING';
};
