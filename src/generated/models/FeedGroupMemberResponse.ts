/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { FeedGroupMembers } from './FeedGroupMembers';
import type { FeedGroupResponse } from './FeedGroupResponse';

export type FeedGroupMemberResponse = {
  feed_group?: FeedGroupResponse;
  members?: Array<FeedGroupMembers>;
};
