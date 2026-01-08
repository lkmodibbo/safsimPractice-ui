/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SmsConfigurationProjection = {
  account_sid?: string;
  active?: boolean;
  api_key?: string;
  balance?: number;
  cost_per_sms?: string;
  default?: boolean;
  id?: string;
  sms_provider_id?: string;
  sms_provider_name?: 'CLICK_SEND' | 'MULTITEXTER' | 'TWILIO' | 'VOODOO';
};
