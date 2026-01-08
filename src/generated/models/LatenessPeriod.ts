/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { LocalTimeRes } from './LocalTimeRes';

export type LatenessPeriod = {
  auto_mark_late: boolean;
  date_created?: string;
  id: string;
  lateness_duration: LocalTimeRes;
};
