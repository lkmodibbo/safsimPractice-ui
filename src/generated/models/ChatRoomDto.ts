/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ChatRoomMemberResponse } from './ChatRoomMemberResponse';

export type ChatRoomDto = {
  chat_type?: 'GROUP' | 'ONE_ON_ONE';
  created_by?: string;
  date_created?: any;
  date_updated?: any;
  description?: string;
  id?: string;
  is_active?: boolean;
  latest_message?: string;
  members?: Array<ChatRoomMemberResponse>;
  name?: string;
  organisation_name?: string;
  platform_id?: string;
  unread_count?: number;
};
