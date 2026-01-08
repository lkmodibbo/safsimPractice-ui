/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type UpdateSmsProviderKeyRequest = {
  account_sid?: string;
  api_key?: string;
  sms_config_id?: string;
  sms_provider?: 'CLICK_SEND' | 'MULTITEXTER' | 'TWILIO' | 'VOODOO';
};
