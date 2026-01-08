/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { InfoData } from './InfoData';

export type UpdateIdCardConfigRequest = {
  back_color?: string;
  back_info?: Array<InfoData>;
  front_color?: string;
  front_info?: Array<InfoData>;
  id?: string;
};
