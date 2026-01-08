/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { WeeklyProjectionRequest } from './WeeklyProjectionRequest';

export type UpdateWeeklyProjectionRequest = {
  class_level_id?: string;
  subject_id?: string;
  weekly_projection_requests?: Array<WeeklyProjectionRequest>;
};
