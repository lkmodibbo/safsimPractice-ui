/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ChatRoomMemberResponse } from './ChatRoomMemberResponse';
import type { ChatRoomResponse } from './ChatRoomResponse';

export type ChatMessageDto = {
  attachment_urls?: Array<string>;
  chat_room?: ChatRoomResponse;
  date_created?: any;
  deleted_at?: any;
  id?: string;
  message?: string;
  organisation_name?: string;
  platform_id?: string;
  sender?: ChatRoomMemberResponse;
  type?: string;
};
