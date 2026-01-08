/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffLiteDtoRes } from './StaffLiteDtoRes';

export type LessonPlanCommentDtoRes = {
  comment?: string;
  commenter?: StaffLiteDtoRes;
  date_created?: string;
  id?: string;
};
