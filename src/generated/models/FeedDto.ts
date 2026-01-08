/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { FeedAttachmentResponse } from './FeedAttachmentResponse';
import type { FeedCreatorResponse } from './FeedCreatorResponse';
import type { FeedGroupLiteResponse } from './FeedGroupLiteResponse';

export type FeedDto = {
  attachments?: Array<FeedAttachmentResponse>;
  comments_count?: number;
  content?: string;
  creator?: FeedCreatorResponse;
  date_created?: any;
  date_modified?: any;
  feed_group?: FeedGroupLiteResponse;
  has_reacted?: boolean;
  id?: string;
  reactions_count?: number;
};
