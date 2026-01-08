/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ClassLevel } from './ClassLevel';
import type { Subject } from './Subject';

export type WeeklyProjection = {
  class_level?: ClassLevel;
  created_by?: string;
  date_created?: string;
  end: number;
  id: string;
  revision_week: boolean;
  start: number;
  subject?: Subject;
  title: string;
  week_order: number;
};
