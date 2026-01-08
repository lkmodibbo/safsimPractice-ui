/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type ChatRoomResponse = {
  chat_type?: 'GROUP' | 'ONE_ON_ONE';
  created_by?: string;
  date_created?: any;
  date_updated?: any;
  description?: string;
  id?: string;
  is_active?: boolean;
  latest_message?: string;
  member_ids?: Array<string>;
  name?: string;
  organisation_name?: string;
  platform_id?: string;
  unread_count?: number;
};
