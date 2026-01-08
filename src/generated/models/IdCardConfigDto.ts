/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { IdCardInfoData } from './IdCardInfoData';

export type IdCardConfigDto = {
  back_color?: string;
  back_info_data?: Array<IdCardInfoData>;
  front_color?: string;
  front_info_data?: Array<IdCardInfoData>;
  id?: string;
  type?: 'STAFF' | 'STUDENT';
};
