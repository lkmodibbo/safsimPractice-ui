/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type FeedGroupMemberRequest = {
  member_role: 'ADMIN' | 'PARENT' | 'STAFF';
  user_ids?: Array<string>;
};
