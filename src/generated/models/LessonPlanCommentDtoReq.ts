/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffLiteDtoReq } from './StaffLiteDtoReq';

export type LessonPlanCommentDtoReq = {
  comment?: string;
  commenter?: StaffLiteDtoReq;
  date_created?: string;
  id?: string;
};
