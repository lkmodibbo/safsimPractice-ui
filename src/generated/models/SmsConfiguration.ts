/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SmsConfiguration = {
  account_sid?: string;
  active?: boolean;
  api_key: string;
  balance?: number;
  cost_per_sms: string;
  date_created: string;
  default?: boolean;
  id: string;
  sender_id: string;
  sms_provider: 'CLICK_SEND' | 'MULTITEXTER' | 'TWILIO' | 'VOODOO';
  sms_provider_id: string;
};
