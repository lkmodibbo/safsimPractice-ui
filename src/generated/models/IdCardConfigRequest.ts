/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { InfoData } from './InfoData';

export type IdCardConfigRequest = {
  back_color?: string;
  back_info?: Array<InfoData>;
  front_color?: string;
  front_info?: Array<InfoData>;
  type: 'STAFF' | 'STUDENT';
};
