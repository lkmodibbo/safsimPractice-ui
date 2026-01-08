/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { NHFItem } from './NHFItem';

export type NHFReport = {
  nhf_items?: Array<NHFItem>;
  payroll_run_id?: string;
  period?: string;
  total_nhfcontribution?: number;
  total_staff?: number;
};
