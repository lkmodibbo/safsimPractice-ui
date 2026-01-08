/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { LocalTimeReq } from './LocalTimeReq';

export type LatenessPeriodDto = {
  auto_mark_late?: boolean;
  lateness_duration?: LocalTimeReq;
};
