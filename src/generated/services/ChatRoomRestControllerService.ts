/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ChatMessageDto } from '../models/ChatMessageDto';
import type { ChatRoomDto } from '../models/ChatRoomDto';
import type { ChatRoomMemberResponse } from '../models/ChatRoomMemberResponse';
import type { ChatRoomRequest } from '../models/ChatRoomRequest';
import type { PaginatedLiteResponse_ChatRoomDto_ } from '../models/PaginatedLiteResponse_ChatRoomDto_';
import type { UpdateChatRoomRequest } from '../models/UpdateChatRoomRequest';

import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class ChatRoomRestControllerService {
  /**
   * createChatRoom
   * @returns ChatRoomDto OK
   * @returns any Created
   * @throws ApiError
   */
  public static createChatRoomUsingPost({
    request,
    xTenantId,
  }: {
    /**
     * request
     */
    request: ChatRoomRequest;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<ChatRoomDto | any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/chat-room',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * searchAndFilterChatRooms
   * @returns PaginatedLiteResponse_ChatRoomDto_ OK
   * @throws ApiError
   */
  public static searchAndFilterChatRoomsUsingGet({
    end,
    limit,
    offset,
    search,
    start,
    xTenantId,
  }: {
    /**
     * end
     */
    end: string;
    /**
     * limit
     */
    limit: number;
    /**
     * offset
     */
    offset: number;
    /**
     * search
     */
    search: string;
    /**
     * start
     */
    start: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<PaginatedLiteResponse_ChatRoomDto_> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/chat-room/search-filter',
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      query: {
        end: end,
        limit: limit,
        offset: offset,
        search: search,
        start: start,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getChatRoomsByUser
   * @returns ChatRoomDto OK
   * @throws ApiError
   */
  public static getChatRoomsByUserUsingGet({
    userId,
    xTenantId,
  }: {
    /**
     * userId
     */
    userId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<Array<ChatRoomDto>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/chat-room/user/{userId}',
      path: {
        userId: userId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * getChatRoom
   * @returns ChatRoomDto OK
   * @throws ApiError
   */
  public static getChatRoomUsingGet({
    roomId,
    xTenantId,
  }: {
    /**
     * roomId
     */
    roomId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<ChatRoomDto> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/chat-room/{roomId}',
      path: {
        roomId: roomId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * updateChatRoom
   * @returns any OK
   * @throws ApiError
   */
  public static updateChatRoomUsingPut({
    request,
    roomId,
    xTenantId,
  }: {
    /**
     * request
     */
    request: UpdateChatRoomRequest;
    /**
     * roomId
     */
    roomId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/chat-room/{roomId}',
      path: {
        roomId: roomId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      body: request,
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteChatRoom
   * @returns any OK
   * @throws ApiError
   */
  public static deleteChatRoomUsingDelete({
    roomId,
    xTenantId,
  }: {
    /**
     * roomId
     */
    roomId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/chat-room/{roomId}',
      path: {
        roomId: roomId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }

  /**
   * getMessages
   * @returns ChatMessageDto OK
   * @throws ApiError
   */
  public static getMessagesUsingGet({
    limit,
    roomId,
    xTenantId,
    startAfterMessageId,
  }: {
    /**
     * limit
     */
    limit: number;
    /**
     * roomId
     */
    roomId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
    /**
     * startAfterMessageId
     */
    startAfterMessageId?: string;
  }): CancelablePromise<Array<ChatMessageDto>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/chat-room/{roomId}/messages',
      path: {
        roomId: roomId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      query: {
        limit: limit,
        startAfterMessageId: startAfterMessageId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * sendMessageWithAttachments
   * @returns any OK
   * @throws ApiError
   */
  public static sendMessageWithAttachmentsUsingPost({
    roomId,
    xTenantId,
    file,
  }: {
    /**
     * roomId
     */
    roomId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
    file?: Blob;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/chat-room/{roomId}/messages',
      path: {
        roomId: roomId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      formData: {
        file: file,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * deleteMessage
   * @returns any OK
   * @throws ApiError
   */
  public static deleteMessageUsingDelete({
    messageId,
    roomId,
  }: {
    /**
     * messageId
     */
    messageId: string;
    /**
     * roomId
     */
    roomId: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/chat-room/{roomId}/messages/{messageId}',
      path: {
        messageId: messageId,
        roomId: roomId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
      },
    });
  }

  /**
   * getUsersInChatRoom
   * @returns ChatRoomMemberResponse OK
   * @throws ApiError
   */
  public static getUsersInChatRoomUsingGet({
    roomId,
    xTenantId,
  }: {
    /**
     * roomId
     */
    roomId: string;
    /**
     * X-TENANT-ID
     */
    xTenantId: string;
  }): CancelablePromise<Array<ChatRoomMemberResponse>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/chat-room/{roomId}/users',
      path: {
        roomId: roomId,
      },
      headers: {
        'X-TENANT-ID': xTenantId,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
