/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { UserRequest } from './UserRequest';

export type DeviceTokenRequest = {
  device_type?: 'ANDROID' | 'IOS' | 'WEB';
  token?: string;
  user?: UserRequest;
};
