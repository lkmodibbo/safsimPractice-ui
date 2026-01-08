/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { UserLiteResponse } from './UserLiteResponse';

export type FeedCommentThreadResponse = {
  comment?: string;
  date_created?: any;
  id?: string;
  replies?: Array<FeedCommentThreadResponse>;
  user?: UserLiteResponse;
};
